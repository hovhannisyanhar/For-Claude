// Ужать озвучку без перегенерации в ElevenLabs: обрезать тишину после последнего слова
// и ускорить речь (ffmpeg atempo, тон не меняется). Тайминги слов пересчитываются.
//   npm run tighten -- <slug> [--tempo=1.1]   (по умолчанию script.tts.tempo или 1.0)
// После повторного npm run tts запускать снова.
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
