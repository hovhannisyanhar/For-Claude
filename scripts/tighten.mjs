// Ужать озвучку без перегенерации в ElevenLabs: обрезать тишину после последнего слова
// и ускорить речь (ffmpeg atempo, тон не меняется). Тайминги слов пересчитываются.
//   npm run tighten -- <slug> [--tempo=1.1]   (по умолчанию script.tts.tempo или 1.0)
// После повторного npm run tts запускать снова.
// Печатает начало каждого слова (для событий в сценах, как --at="1:0.2" в scenes3d: +0,13 с — задержка голоса в сцене)
// и собирает склейку голоса с паузами ролика: out/<slug>/voice-preview.mp3.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {ROOT, flag, paths, probeDuration, readJson, slugArg, writeJson} from './lib.mjs';

const slug = slugArg();
const P = paths(slug);
const script = readJson(P.script);
const man = readJson(P.manifest);
const tempo = Number(flag('tempo', script.tts?.tempo ?? 1));
const TAIL = 0.12; // запас после последнего слова, с
const SR = 16000, WIN = 0.02;

// Громкость по окнам 20 мс (дБ)
function levels(file) {
	const buf = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-f', 'f32le', '-ac', '1', '-ar', String(SR), '-'], {maxBuffer: 1 << 28});
	const a = new Float32Array(buf.buffer, buf.byteOffset, Math.floor(buf.length / 4));
	const w = SR * WIN, out = [];
	for (let k = 0; k + w <= a.length; k += w) {
		let e = 0;
		for (let j = k; j < k + w; j++) e += a[j] * a[j];
		out.push(10 * Math.log10(e / w + 1e-12));
	}
	return out;
}

// Шум/щелчок в хвосте ElevenLabs: после конца речи ≥0,2 с тишины, затем короткий всплеск.
// Возвращает время начала этой тишины (где резать) или null.
function tailNoise(db) {
	const LOUD = -50, QUIET = -60;
	let i = db.length - 1;
	while (i >= 0 && db[i] < LOUD) i--;            // с конца — до последнего громкого окна
	if (i < 0) return null;
	const burstEnd = i;
	while (i >= 0 && db[i] >= QUIET) i--;          // назад через всплеск
	const burstLen = (burstEnd - i) * WIN;
	let gap = 0;
	while (i >= 0 && db[i] < QUIET) { gap++; i--; } // назад через тишину
	if (i < 0 || gap * WIN < 0.2 || burstLen > 0.5) return null;
	return (i + 1) * WIN;
}
for (const [i, sc] of man.scenes.entries()) {
	if (!sc.audio) continue;
	const raw = sc.rawAudio ?? sc.audio;
	const rawWords = sc.rawWords ?? sc.words;
	let end = Math.min(probeDuration(path.join(ROOT, 'public', raw)), rawWords.at(-1).end + TAIL);
	const cut = tailNoise(levels(path.join(ROOT, 'public', raw)));
	if (cut !== null && cut + TAIL < end) {
		end = cut + TAIL;
		console.log(`сцена ${i + 1}: шум в конце обрезан (с ${cut.toFixed(2)} с)`);
	}
	const out = raw.replace(/\.mp3$/, `.t${Math.round(tempo * 100)}.mp3`);
	execFileSync('ffmpeg', ['-v', 'error', '-y', '-t', String(end), '-i', path.join(ROOT, 'public', raw), '-af', `atempo=${tempo},afade=t=out:st=${Math.max(0, end / tempo - 0.04).toFixed(3)}:d=0.04`, '-c:a', 'libmp3lame', '-q:a', '2', path.join(ROOT, 'public', out)]);
	Object.assign(sc, {
		rawAudio: raw,
		rawWords,
		audio: out,
		tempo,
		duration: probeDuration(path.join(ROOT, 'public', out)),
		words: rawWords.map((w) => ({...w, start: Math.min(w.start, end) / tempo, end: Math.min(w.end, end) / tempo})),
	});
	const left = tailNoise(levels(path.join(ROOT, 'public', out)));
	console.log(`сцена ${i + 1}: ${sc.duration.toFixed(2)} с${left !== null ? '  ⚠ в конце остался шум — проверить на слух' : ''}`);
}
writeJson(P.manifest, man);
console.log(`Итого речи: ${man.scenes.reduce((a, s) => a + s.duration, 0).toFixed(1)} с (темп ×${tempo})`);

// Тайминги слов от начала речи сцены
for (const [i, sc] of man.scenes.entries()) if (sc.words?.length) console.log(`${i + 1}: ${sc.words.map((w) => `${w.text}@${w.start.toFixed(2)}`).join(' ')}`);
// Склейка без видео: те же паузы, что в ролике (задержка голоса 4 кадра + pause сцены)
if (man.scenes.every((sc) => sc.audio)) {
	const FPS = 30, AUDIO_DELAY = 4, PAUSE = 10;
	const preview = path.join(P.outDir, 'voice-preview.mp3');
	fs.mkdirSync(P.outDir, {recursive: true});
	const chain = man.scenes.map((sc, i) => {
		const len = (AUDIO_DELAY + Math.ceil(sc.duration * FPS) + (script.scenes[i].pause ?? PAUSE)) / FPS;
		return `[${i}:a]aresample=44100,aformat=channel_layouts=mono,adelay=${Math.round((AUDIO_DELAY / FPS) * 1000)},apad,atrim=duration=${len.toFixed(3)}[a${i}]`;
	});
	execFileSync('ffmpeg', ['-v', 'error', '-y', ...man.scenes.flatMap((sc) => ['-i', path.join(ROOT, 'public', sc.audio)]), '-filter_complex', `${chain.join(';')};${man.scenes.map((_, i) => `[a${i}]`).join('')}concat=n=${man.scenes.length}:v=0:a=1[o]`, '-map', '[o]', '-c:a', 'libmp3lame', '-q:a', '2', preview]);
	console.log(`Склейка голоса: ${path.relative(ROOT, preview)} (${probeDuration(preview).toFixed(1)} с)`);
}
