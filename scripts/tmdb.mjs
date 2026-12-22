// Кадры из фильмов, постеры и фото актёров через официальный API TMDB (themoviedb.org).
// Токен хранится как секрет облачной среды «For-Claude»: прокси сам подставляет его в запросы к api.themoviedb.org.
// Локально (не в облаке) — переменная TMDB_TOKEN (API Read Access Token).
//
//   npm run tmdb -- search "A Real Pain" [--year=2024] [--tv]    → id фильма (сериала)
//   npm run tmdb -- stills <slug> <id> [--tv]                    → кадры (backdrops) + контакт-лист out/<slug>/tmdb/stills-sheet.jpg
//   npm run tmdb -- posters <slug> <id> [--tv]                   → постеры (сначала русские, потом английские, потом без текста) + контакт-лист
//   npm run tmdb -- cast <slug> <id> [--tv]                      → актёры с ролями (id персоны)
//   npm run tmdb -- person <slug> <personId> [--movie=<id>]      → фото актёра: кадры, где он отмечен (из этого фильма — первыми), + портреты
//   npm run tmdb -- get <slug> <номер|путь /abc.jpg> --as=имя [--from=stills|posters|person-<id>] → оригинал в public/assets/<slug>/имя.jpg (номер — из последнего списка или из --from)
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {ROOT} from './lib.mjs';

const API = 'https://api.themoviedb.org/3';
const IMG = 'https://image.tmdb.org/t/p';
const args = process.argv.slice(2);
const opt = Object.fromEntries(args.filter((x) => x.startsWith('--')).map((x) => { const [k, v] = x.slice(2).split('='); return [k, v ?? true]; }));
const [cmd, a1, a2] = args.filter((x) => !x.startsWith('--'));
const kind = opt.tv ? 'tv' : 'movie';
const headers = {Authorization: `Bearer ${process.env.TMDB_TOKEN || 'proxy-injected'}`, Accept: 'application/json'};

async function api(p, q = {}) {
	const u = new URL(API + p);
	for (const [k, v] of Object.entries(q)) if (v !== undefined) u.searchParams.set(k, v);
	const r = await fetch(u, {headers});
	if (!r.ok) throw new Error(`TMDB ${r.status}: ${await r.text()}`);
	return r.json();
}

// список последнего вывода — чтобы `get` брал картинку по номеру
// имя списка: stills | posters | person-<id>; last — последний. --from=stills берёт номер из нужного списка без повторного запроса
const listFile = (slug, name = 'last') => path.join(ROOT, 'out', slug, 'tmdb', `${name}.json`);
function saveList(slug, items, name) {
	fs.mkdirSync(path.dirname(listFile(slug)), {recursive: true});
	for (const n of ['last', name]) fs.writeFileSync(listFile(slug, n), JSON.stringify(items, null, 2));
}

async function sheet(slug, name, items) {
	const dir = path.join(ROOT, 'out', slug, 'tmdb', name);
	fs.mkdirSync(dir, {recursive: true});
	for (const [i, it] of items.entries()) {
		const f = path.join(dir, `${String(i + 1).padStart(3, '0')}.jpg`);
		if (!fs.existsSync(f)) fs.writeFileSync(f, Buffer.from(await (await fetch(`${IMG}/w300${it.path}`)).arrayBuffer()));
	}
	const out = path.join(ROOT, 'out', slug, 'tmdb', `${name}-sheet.jpg`);
	execFileSync('python3', ['-I', '-c', `
import sys,glob
from PIL import Image, ImageDraw, ImageFont
fs=sorted(glob.glob(sys.argv[1]+'/*.jpg')); W=300; cols=6
ims=[Image.open(f).convert('RGB') for f in fs]; ims=[i.resize((W,int(i.height*W/i.width))) for i in ims]
H=max(i.height for i in ims); rows=(len(ims)+cols-1)//cols
o=Image.new('RGB',(W*cols,(H+4)*rows),'white'); d=ImageDraw.Draw(o)
try: ft=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26)
except Exception: ft=None
for k,i in enumerate(ims):
  x,y=(k%cols)*W,(k//cols)*(H+4); o.paste(i,(x,y)); d.rectangle((x,y,x+54,y+34),fill='black'); d.text((x+5,y+2),str(k+1),fill='white',font=ft)
o.save(sys.argv[2],quality=85)`, dir, out]);
	console.log('контакт-лист: ' + path.relative(ROOT, out));
}
// Компактно: подряд идущие картинки с одним размером и пометкой — одной строкой («4–17. 3840×2160 без текста»).
// Ссылки не печатаем: get берёт картинку по номеру, сами пути — в out/<slug>/tmdb/<список>.json (--urls — показать).
const show = (items) => {
	const line = (it) => `${it.w}×${it.h}  ${it.note || ''}`;
	if (opt.urls) return items.forEach((it, i) => console.log(`${i + 1}. ${line(it)}  ${IMG}/original${it.path}`));
	for (let i = 0; i < items.length; ) {
		let j = i;
		while (j + 1 < items.length && line(items[j + 1]) === line(items[i])) j++;
		console.log(`${j > i ? `${i + 1}–${j + 1}` : i + 1}. ${line(items[i])}`);
		i = j + 1;
	}
};

if (cmd === 'search') {
	const r = await api(`/search/${kind}`, {query: a1, year: kind === 'movie' ? opt.year : undefined, first_air_date_year: kind === 'tv' ? opt.year : undefined, language: 'ru-RU'});
	for (const m of r.results.slice(0, 8)) console.log(`${m.id}  ${m.title || m.name} (${(m.release_date || m.first_air_date || '').slice(0, 4)})  ${m.original_title || m.original_name}`);
} else if (cmd === 'stills' || cmd === 'posters') {
	const slug = a1;
	const r = await api(`/${kind}/${a2}/images`, {include_image_language: 'ru,en,null'});
	// кадры: сначала без надписей; постеры: ru → en → без текста; внутри — по размеру
	const rank = cmd === 'stills' ? {null: 0, en: 1, ru: 1} : {ru: 0, en: 1, null: 2};
	const items = (cmd === 'stills' ? r.backdrops : r.posters)
		.sort((a, b) => (rank[a.iso_639_1] ?? 3) - (rank[b.iso_639_1] ?? 3) || b.width - a.width)
		.map((b) => ({path: b.file_path, w: b.width, h: b.height, note: b.iso_639_1 ? `текст:${b.iso_639_1}` : 'без текста'}));
	show(items); saveList(slug, items, cmd);
	if (items.length) await sheet(slug, cmd, items);
} else if (cmd === 'cast') {
	const r = await api(`/${kind}/${a2}/${kind === 'tv' ? 'aggregate_credits' : 'credits'}`, {language: 'ru-RU'});
	for (const c of r.cast.slice(0, 15)) console.log(`${c.id}  ${c.name} — ${c.character || c.roles?.map((x) => x.character).join(', ')}`);
} else if (cmd === 'person') {
	const slug = a1;
	const [prof, tagged] = await Promise.all([api(`/person/${a2}/images`), api(`/person/${a2}/tagged_images`).catch(() => ({results: []}))]);
	const items = [
		...tagged.results.sort((a, b) => (String(b.media?.id) === String(opt.movie)) - (String(a.media?.id) === String(opt.movie))).map((t) => ({path: t.file_path, w: t.width, h: t.height, note: `${String(t.media?.id) === String(opt.movie) ? '★ ' : ''}кадр/съёмки: ${t.media?.title || t.media?.name || ''}`})),
		...prof.profiles.map((p) => ({path: p.file_path, w: p.width, h: p.height, note: 'портрет'})),
	];
	show(items); saveList(slug, items, `person-${a2}`);
	if (items.length) await sheet(slug, `person-${a2}`, items);
} else if (cmd === 'get') {
	const slug = a1;
	let p = a2;
	if (/^\d+$/.test(p)) p = JSON.parse(fs.readFileSync(listFile(slug, opt.from), 'utf8'))[+p - 1].path;
	p = p.replace(/^.*\/t\/p\/[a-z0-9_]+/, '');
	const name = opt.as || path.basename(p, path.extname(p));
	const dir = path.join(ROOT, 'public', 'assets', slug);
	fs.mkdirSync(dir, {recursive: true});
	const buf = Buffer.from(await (await fetch(`${IMG}/original${p}`)).arrayBuffer());
	const file = path.join(dir, name + path.extname(p));
	fs.writeFileSync(file, buf);
	const cf = path.join(dir, 'credits.json');
	const credits = fs.existsSync(cf) ? JSON.parse(fs.readFileSync(cf, 'utf8')) : {};
	credits[path.basename(file)] = {source: `${IMG}/original${p}`, via: 'TMDB API', note: 'кадр/промо-фото правообладателя фильма'};
	fs.writeFileSync(cf, JSON.stringify(credits, null, 2) + '\n');
	console.log(`✓ ${path.relative(ROOT, file)} (${Math.round(buf.length / 1024)} КБ)`);
} else {
	console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(0, 10).join('\n'));
}
