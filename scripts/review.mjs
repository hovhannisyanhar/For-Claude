// Покадровая проверка: режет mp4 на 4 кадра в секунду и складывает листы out/<slug>/review/list-NN.jpg (24 кадра на лист, слева направо).
//   npm run review -- <slug>               — готовый ролик out/<slug>/<slug>.mp4
//   npm run review -- <slug> --file=x.mp4  — любой другой mp4 (напр. клип одной сцены)
// Первый кадр листа N — секунда (N-1)*6.
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {ROOT, flag, paths, slugArg} from './lib.mjs';

const slug = slugArg(), P = paths(slug);
const file = path.resolve(ROOT, String(flag('file', path.join(P.outDir, `${slug}.mp4`))));
if (!fs.existsSync(file)) { console.error(`Нет файла ${path.relative(ROOT, file)} — сначала рендер`); process.exit(1); }
const dir = path.join(P.outDir, 'review');
fs.rmSync(dir, {recursive: true, force: true});
fs.mkdirSync(dir, {recursive: true});
const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', file, '-vf', 'fps=4,scale=300:-2,tile=8x3:padding=4', '-q:v', '3', path.join(dir, 'list-%02d.jpg')], {stdio: 'inherit'});
if (r.status) process.exit(r.status);
const n = fs.readdirSync(dir).length;
console.log(`${n} лист(ов) по 6 с → ${path.relative(ROOT, dir)}/. Смотреть: субтитры, руки, обрезанные тела, ноги.`);
