import fs from 'node:fs';
import path from 'node:path';
import {execFileSync, spawnSync} from 'node:child_process';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

export const slugArg = () => {
	const slug = process.argv.slice(2).find((a) => !a.startsWith('--'));
	if (!slug) {
		console.error('Укажите slug видео, например: npm run make -- octopus');
		process.exit(1);
	}
	return slug;
};

export const flag = (name, def) => {
	const a = process.argv.find((x) => x.startsWith(`--${name}=`));
	if (a) return a.split('=').slice(1).join('=');
	if (process.argv.includes(`--${name}`)) return true;
	return def;
};

export const paths = (slug) => ({
	script: path.join(ROOT, 'videos', slug, 'script.json'),
	genDir: path.join(ROOT, 'public', 'generated', slug),
	genRel: `generated/${slug}`,
	manifest: path.join(ROOT, 'public', 'generated', slug, 'manifest.json'),
	outDir: path.join(ROOT, 'out', slug),
});

export const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
export const writeJson = (p, d) => {
	fs.mkdirSync(path.dirname(p), {recursive: true});
	fs.writeFileSync(p, JSON.stringify(d, null, 2));
};

export const probeDuration = (file) =>
	parseFloat(
		execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], {
			encoding: 'utf8',
		}).trim(),
	);

/** Браузер для рендера: системный Chromium, если есть, иначе Remotion скачает свой */
export const browserArgs = () => {
	const candidates = [
		process.env.REMOTION_BROWSER,
		'/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell',
	].filter(Boolean);
	const found = candidates.find((p) => fs.existsSync(p));
	return found ? [`--browser-executable=${found}`] : [];
};

const SCENE_TYPES = ['hook', 'stat', 'fact', 'list', 'compare', 'outro'];

/** Проверка сценария до трат на озвучку */
export const validateScript = (s) => {
	const errors = [];
	const warn = [];
	if (!s.title) errors.push('нет title');
	if (!Array.isArray(s.scenes) || !s.scenes.length) errors.push('нет scenes');
	(s.scenes ?? []).forEach((sc, i) => {
		const n = `сцена ${i + 1} (${sc.type})`;
		if (!['chronicle', 'cinema'].includes(s.style) && !SCENE_TYPES.includes(sc.type)) errors.push(`${n}: неизвестный type`);
		for (const c of sc.clips ?? [])
			if (!fs.existsSync(path.join(ROOT, 'public', c.src))) errors.push(`${n}: нет файла public/${c.src}`);
		if (!sc.voice?.trim()) errors.push(`${n}: пустой voice`);
		if (sc.type === 'hook' && sc.text?.split(/\s+/).length > 7) warn.push(`${n}: хук длиннее 7 слов`);
		if (sc.type === 'stat' && (sc.value + (sc.suffix ?? '')).length > 9)
			warn.push(`${n}: длинное число — лучше "500" + suffix " млн"`);
		if (sc.type === 'list' && sc.items?.length > 4) warn.push(`${n}: больше 4 пунктов не влезет красиво`);
		if (/\d/.test(sc.voice ?? '')) warn.push(`${n}: цифры в voice — лучше прописью, чтобы голос правильно склонял`);
	});
	if (!['chronicle', 'cinema'].includes(s.style) && s.scenes?.[0]?.type !== 'hook') warn.push('первая сцена не hook — первые 2 секунды решают всё');
	const words = (s.scenes ?? []).reduce((a, sc) => a + (sc.voice ?? '').split(/\s+/).length, 0);
	const est = words / 2.6;
	const maxSec = s.style === 'chronicle' ? 65 : s.style === 'cinema' ? 70 : 50;
	if (est > maxSec) warn.push(`оценка длительности ${est.toFixed(0)} с — для Reels/TikTok лучше до ${maxSec} с`);
	if (!s.sources?.length) warn.push('нет sources — факты должны быть проверены');
	return {errors, warn, estSeconds: est};
};

/**
 * Приводит файл к целевой громкости (LUFS): усиление + лимитер.
 * maxGain — не поднимать почти тишину сильнее, чем на столько дБ.
 */
export const normalizeLoudness = (src, dst, target, maxGain = 18) => {
	const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', src, '-af', 'ebur128', '-f', 'null', '-'], {encoding: 'utf8'});
	const m = [...(r.stderr ?? '').matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop();
	const cur = m ? parseFloat(m[1]) : target;
	const gain = Math.max(-30, Math.min(maxGain, target - (Number.isFinite(cur) ? cur : target)));
	const tmp = dst + '.tmp.mp3';
	execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-af', `volume=${gain.toFixed(2)}dB,alimiter=limit=0.95:level=false`, '-ar', '44100', '-b:a', '160k', tmp]);
	fs.renameSync(tmp, dst);
	return {from: cur, gain};
};

/** Баланс ElevenLabs: {used, limit, left, tier} или null, если ключ не может читать подписку. Сразу после генерации отстаёт на минуты */
export const elevenCredits = async () => {
	try {
		const r = await fetch('https://api.elevenlabs.io/v1/user/subscription', {headers: {'xi-api-key': process.env.ELEVENLABS_API_KEY || 'injected-by-proxy'}});
		if (!r.ok) return null;
		const j = await r.json();
		return {used: j.character_count, limit: j.character_limit, left: j.character_limit - j.character_count, tier: j.tier};
	} catch {
		return null;
	}
};

/** Последние генерации ElevenLabs (новые первыми): у каждой точное списание character_count_change_from/to */
export const elevenHistory = async (n = 100) => {
	try {
		const r = await fetch(`https://api.elevenlabs.io/v1/history?page_size=${n}`, {headers: {'xi-api-key': process.env.ELEVENLABS_API_KEY || 'injected-by-proxy'}});
		return r.ok ? ((await r.json()).history ?? []) : null;
	} catch {
		return null;
	}
};

/**
 * Печатает фактический расход генераций, начатых не раньше since (мс).
 * Берём из истории, а не из счётчика подписки: тот обновляется с задержкой и показывал «потрачено 0».
 * before — баланс до генерации; expected — сколько генераций сделано; если в истории их пока меньше, немного ждём.
 */
export const reportSpent = async (before, since, expected, what) => {
	if (!expected) return;
	let items = [];
	for (let k = 0; k < 4; k++) {
		if (k) await new Promise((r) => setTimeout(r, 3000));
		const h = await elevenHistory(100);
		if (!h) break;
		items = h.filter((x) => x.date_unix * 1000 >= since - 2000);
		if (items.length >= expected) break;
	}
	const spent = items.reduce((a, x) => a + (x.character_count_change_to - x.character_count_change_from), 0);
	const bal = await elevenCredits();
	const used = Math.max(bal?.used ?? 0, (before?.used ?? 0) + spent);
	const left = before ? `, осталось ${before.limit - used} из ${before.limit}` : '';
	if (items.length < expected) console.log(`💳 ${what}: в истории ElevenLabs пока ${items.length} из ${expected} генераций, по ним ${spent} кредитов${left}`);
	else console.log(`💳 ${what}: потрачено ${spent} кредитов ElevenLabs (по истории генераций)${left}`);
};

/**
 * Сборка Remotion только с файлами этого ролика. Обычная сборка копирует весь public/ (сотни МБ чужих роликов).
 * Берём всё из public/, кроме assets/ и generated/, а из них — папку slug и те, на которые ссылаются props.
 * Возвращает {serveUrl, cleanup}.
 */
export const bundleFor = async (slug, ...props) => {
	const {bundle} = await import('@remotion/bundler');
	const os = await import('node:os');
	const pub = path.join(ROOT, 'public');
	const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'video-public-'));
	const link = (src, dst) => {
		if (fs.statSync(src).isDirectory()) {
			fs.mkdirSync(dst, {recursive: true});
			for (const f of fs.readdirSync(src)) link(path.join(src, f), path.join(dst, f));
			return;
		}
		try {
			fs.linkSync(src, dst);
		} catch {
			fs.copyFileSync(src, dst);
		}
	};
	const heavy = ['assets', 'generated'];
	const need = new Set(heavy.map((d) => `${d}/${slug}`));
	for (const m of JSON.stringify(props).matchAll(/"\/?(assets|generated)\/([^/"]+)\//g)) need.add(`${m[1]}/${m[2]}`);
	let serveUrl;
	const cleanup = () => [tmp, serveUrl].filter(Boolean).forEach((d) => fs.rmSync(d, {recursive: true, force: true}));
	try {
		for (const f of fs.readdirSync(pub)) if (!heavy.includes(f)) link(path.join(pub, f), path.join(tmp, f));
		for (const d of need) if (fs.existsSync(path.join(pub, d))) link(path.join(pub, d), path.join(tmp, d));
		serveUrl = await bundle({entryPoint: path.join(ROOT, 'src/index.ts'), publicDir: tmp, rootDir: ROOT});
	} catch (e) {
		cleanup();
		throw e;
	}
	return {serveUrl, cleanup};
};
