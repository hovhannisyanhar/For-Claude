// 3D-сцены фильма (scenes3d/<slug>.js) или 2D-вектор (scenes2d/<slug>.js, если в сценарии "art": "vector") → видеоклипы public/generated/<slug>/clips/scene-N.mp4
// Длина клипа = длина сцены в ролике (озвучка + паузы + растворение), берётся из manifest.json.
//   npm run scenes3d -- <slug> [--only=1,3] [--w=1080 --h=1920] [--fps=30]
//   npm run scenes3d -- <slug> --stills [--at=0.5] [--w=540 --h=960]  → out/<slug>/scenes3d/scene-N.png (черновые кадры)
//   npm run scenes3d -- <slug> --stills --at=0.1,0.5,0.9                → по нескольку моментов на сцену (доли длины) + листы
//   npm run scenes3d -- <slug> --stills --at="1:0.2,1.6 3:2.0"          → моменты в секундах по сценам (под слова озвучки) + листы
//   листы sheet-N.jpg: строка — сцена, столбцы — моменты, кадры 540×960, до 2 сцен на лист
// 2D-клипы рисуются в несколько потоков (ядра − 1; --jobs=N), каждый поток — свой браузер. 3D — по одному.
// В облаке WebGL идёт через SwiftShader (медленно); на Mac/с видеокартой — через GPU (SCENES3D_GPU=1 или автоматически на macOS).
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {execFileSync, spawn, spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {ROOT, flag, paths, readJson, slugArg} from './lib.mjs';

const require = createRequire(import.meta.url);
const {chromium} = require('playwright');
const slug = slugArg();
const P = paths(slug);
const script = readJson(P.script);
const man = readJson(P.manifest);
const W = +flag('w', flag('stills', false) ? 540 : 1080), H = +flag('h', flag('stills', false) ? 960 : 1920);
const FPS = +flag('fps', 30);
const stills = flag('stills', false);
const atArg = String(flag('at', 0.55)).trim();
const bySec = atArg.includes(':'); // «сцена:секунды», иначе доли длины сцены
const secs = bySec ? Object.fromEntries(atArg.split(/\s+/).map((x) => { const [n, l] = x.split(':'); return [n, l.split(',').map(Number)]; })) : null;
const fracs = bySec ? null : atArg.split(',').map(Number);
if ([...(fracs ?? []), ...Object.values(secs ?? {}).flat()].some((x) => !Number.isFinite(x))) { console.error(`--at: не понял «${atArg}»`); process.exit(1); }
const only = bySec ? Object.keys(secs).map(Number) : String(flag('only', '')).split(',').filter(Boolean).map(Number);
const multi = stills && (bySec || fracs.length > 1);
// те же константы, что в src/cinema/CinemaVideo.tsx и src/timing.ts
const AUDIO_DELAY = 4, DISSOLVE = 24, TAIL = 10;
const flat = script.art === 'vector'; // 2D-вектор: scenes2d/<slug>.js (SVG), рендерится быстро без видеокарты
const gpu = process.env.SCENES3D_GPU === '1' || process.platform === 'darwin';
const args = flat ? ['--disable-gpu'] : gpu ? ['--ignore-gpu-blocklist', '--enable-gpu-rasterization'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const types = {'.js': 'text/javascript', '.html': 'text/html', '.png': 'image/png', '.jpg': 'image/jpeg'};

const clipsDir = path.join(P.genDir, 'clips');
const stillsDir = path.join(P.outDir, flat ? 'scenes2d' : 'scenes3d');
fs.mkdirSync(stills ? stillsDir : clipsDir, {recursive: true});
// Ошибка в файле сцены (синтаксис, нет картинки, исключение) раньше оставляла скрипт ждать до 10 минут; теперь — сразу выход с её текстом
const LIMIT = flat ? 60000 : stills ? 180000 : 600000;
const files = new Map(); // сцена → кадры для листа
async function renderScene(browser, i) {
	const sc = script.scenes[i];
	const dur = man.scenes[i]?.duration ?? 5;
	const frames = AUDIO_DELAY + Math.ceil(dur * FPS) + (sc.pause ?? TAIL) + DISSOLVE;
	const T = frames / FPS;
	const times = !stills ? [0] : bySec ? secs[i + 1].map((t) => Math.min(t, T)) : fracs.map((a) => T * a);
	for (const [k, time] of times.entries()) {
		const page = await browser.newPage({viewport: {width: W, height: H}});
		let fail, done = false;
		const failed = new Promise((_, no) => { fail = (m) => no(new Error(`сцена ${i + 1} (${sc.set}): ${m}`)); });
		failed.catch(() => {});
		page.on('pageerror', (e) => {
			// у синтаксической ошибки браузер не говорит строку — спросим у node
			const src = path.join(ROOT, flat ? 'scenes2d' : 'scenes3d', `${slug}.js`);
			const where = e.name === 'SyntaxError' ? spawnSync(process.execPath, ['--check', src], {encoding: 'utf8'}).stderr.split('\n').slice(0, 3).join('\n') : (e.stack ?? '').split('\n').find((l) => l.includes('http://local'))?.trim() ?? '';
			if (done) console.log(`[${i + 1}] ERR ${e.message} ${where}`);
			fail(`${e.message}\n${where.slice(0, 600)}`);
		});
		page.on('console', (m) => m.type() === 'error' && console.log(`[${i + 1}]`, m.text().slice(0, 300)));
		await page.route('http://local/**', (r) => {
			const p = path.join(ROOT, decodeURIComponent(new URL(r.request().url()).pathname));
			if (!fs.existsSync(p)) {
				if (!p.endsWith('favicon.ico')) console.log(`[${i + 1}] нет файла ${path.relative(ROOT, p)}`);
				return r.fulfill({status: 404});
			}
			r.fulfill({body: fs.readFileSync(p), contentType: types[path.extname(p)] || 'application/octet-stream'});
		});
		const t0 = Date.now();
		await page.goto(`http://local/${flat ? 'scenes2d' : 'scenes3d'}/index.html?film=${slug}&shot=${sc.set}&dur=${T}&w=${W}&h=${H}&t=${time}`);
		await Promise.race([failed, page.waitForFunction(() => window.__done === true, null, {timeout: LIMIT})]);
		done = true;
		if (stills) {
			const f = path.join(stillsDir, multi ? `scene-${i + 1}-${k + 1}.png` : `scene-${i + 1}.png`);
			await page.screenshot({path: f});
			files.set(i + 1, [...(files.get(i + 1) ?? []), f]);
			if (!multi) console.log(`сцена ${i + 1} (${sc.set}): кадр ${time.toFixed(1)} с → ${path.relative(ROOT, f)}  ${((Date.now() - t0) / 1000).toFixed(1)} с`);
		} else {
			const out = path.join(clipsDir, `scene-${i + 1}.mp4`);
			const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', '-preset', 'medium', out], {stdio: ['pipe', 'inherit', 'inherit']});
			const closed = new Promise((r) => ff.on('close', r));
			for (let f = 0; f < frames; f++) {
				await page.evaluate((t) => window.renderAt(t), f / FPS);
				const buf = await page.screenshot({type: 'png'});
				if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
				if (process.stdout.isTTY && f % 30 === 0) process.stdout.write(`\rсцена ${i + 1} (${sc.set}): ${f}/${frames} кадров, ${((Date.now() - t0) / 1000 / (f + 1)).toFixed(2)} с/кадр   `);
			}
			ff.stdin.end();
			const code = await closed;
			if (code) throw new Error(`сцена ${i + 1}: ffmpeg завершился с кодом ${code}`);
			console.log(`${process.stdout.isTTY ? '\r' : ''}сцена ${i + 1} (${sc.set}): ${frames} кадров за ${((Date.now() - t0) / 1000).toFixed(0)} с → ${path.relative(ROOT, out)}`);
		}
		await page.close();
	}
}

// сцена на постере идёт поверх него, клип не нужен; длинные сцены — первыми, чтобы потоки закончили вместе
const queue = script.scenes.map((_, i) => i).filter((i) => !script.scenes[i].onPoster && (!only.length || only.includes(i + 1)));
if (!stills) queue.sort((a, b) => (man.scenes[b]?.duration ?? 5) - (man.scenes[a]?.duration ?? 5));
const jobs = Math.max(1, Math.min(queue.length, flat ? +flag('jobs', Math.max(1, os.availableParallelism() - 1)) : 1));
try {
	await Promise.all(Array.from({length: jobs}, async () => {
		const browser = await chromium.launch({args, headless: true});
		try {
			while (queue.length) await renderScene(browser, queue.shift());
		} finally {
			queue.length = 0; // при ошибке остальные потоки не берут новые сцены
			await browser.close();
		}
	}));
} catch (e) {
	console.error(`❌ ${e.message}`);
	process.exit(1);
}

// Листы: строка — сцена, столбцы — моменты; по 2 сцены, кадры без уменьшения
if (multi) {
	for (const f of fs.readdirSync(stillsDir)) if (/^sheet-\d+\.jpg$/.test(f)) fs.rmSync(path.join(stillsDir, f));
	const nums = [...files.keys()].sort((a, b) => a - b);
	for (let k = 0; k < nums.length; k += 2) {
		const rows = nums.slice(k, k + 2).map((n) => files.get(n));
		const sheet = path.join(stillsDir, `sheet-${k / 2 + 1}.jpg`);
		execFileSync('python3', ['-I', '-c', `
import sys,json
from PIL import Image
rows=[[Image.open(f).convert('RGB') for f in r] for r in json.loads(sys.argv[1])]
w,h=rows[0][0].size
o=Image.new('RGB',((w+4)*max(map(len,rows)),(h+4)*len(rows)),'white')
for y,r in enumerate(rows):
  for x,i in enumerate(r): o.paste(i,(x*(w+4),y*(h+4)))
o.save(sys.argv[2],quality=90)`, JSON.stringify(rows), sheet]);
		console.log(`сцены ${nums.slice(k, k + 2).join(', ')} → ${path.relative(ROOT, sheet)}`);
	}
}
