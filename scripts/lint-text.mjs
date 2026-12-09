// Проверка текста рассказа по регламенту «Кино» (скилл cinema, text.md).
//   npm run lint-text -- <slug>                 — сцены из videos/<slug>/script.json (+ posts.md, если есть)
//   npm run lint-text -- --text=<файл.txt>      — черновик: одна строка = одна сцена,
//                                                 «1. » в начале можно, «(onPoster)» помечает сцену на постере
// Ошибки (✗) — нарушение правила, предупреждения (!) — посмотреть глазами.
import fs from 'node:fs';
import path from 'node:path';

const WPS = 3.0; // слов в секунду при tempo 1.2 (по «Одиссее»: 20 слов ≈ 6,8 с)
const args = process.argv.slice(2);
const textArg = args.find((a) => a.startsWith('--text='));
let scenes;
let posts = null;
let title = null;
if (textArg) {
	const lines = fs.readFileSync(textArg.slice(7), 'utf8').split('\n').map((l) => l.trim()).filter(Boolean);
	scenes = lines.map((l) => {
		l = l.replace(/^\d+[.)]\s*/, '');
		const onPoster = /^\(onPoster\)\s*/i.test(l);
		return {voice: l.replace(/^\(onPoster\)\s*/i, ''), onPoster};
	});
} else {
	const slug = args.find((a) => !a.startsWith('--'));
	if (!slug) {
		console.error('Использование: npm run lint-text -- <slug> | --text=<файл>');
		process.exit(2);
	}
	const script = JSON.parse(fs.readFileSync(path.join('videos', slug, 'script.json'), 'utf8'));
	scenes = script.scenes;
	title = script.poster?.titleRu ?? null;
	const pp = path.join('videos', slug, 'posts.md');
	if (fs.existsSync(pp)) posts = fs.readFileSync(pp, 'utf8');
}

const errs = [];
const warns = [];
const words = (s) => s.replace(/[«»"“”—–,.!?:;…()]/g, ' ').split(/\s+/).filter(Boolean);
const story = scenes.filter((s) => !s.onPoster);
const total = scenes.reduce((n, s) => n + words(s.voice).length, 0);
const STOP = [/ч[её]рно-бел/i, /субтитр/i, /авторск/i, /хронометраж/i, /спойлер/i];

if (total < 90 || total > 150) errs.push(`всего ${total} слов, нужно 90–150 (короче — лучше, если держит один момент)`);
if (!scenes.at(-1)?.onPoster) errs.push('последняя сцена должна быть onPoster (название, год, призыв)');
const fin = scenes.at(-1)?.voice ?? '';
if (scenes.at(-1)?.onPoster && !/^(Фильм|Сериал|Мини-сериал) «/.test(fin)) errs.push('сцена на постере начинается не с «Фильм «…» / «Сериал «…»');
const cta = (fin.match(/сохрани|отправь|перешли|подпишись|спорим/gi) ?? []).length;
if (cta > 2) errs.push(`в финале ${cta} призыва, нужно один-два`);
const hook = words(scenes[0]?.voice ?? '').length;
if (hook < 10 || hook > 15) errs.push(`хук ${hook} слов, нужно 10–15`);
const dots = scenes.reduce((n, s) => n + (s.voice.match(/…|\.\.\./g) ?? []).length, 0);
if (dots > 1) errs.push(`многоточий ${dots}, на ролик не больше одного`);

scenes.forEach((s, i) => {
	const n = i + 1;
	const v = s.voice;
	const w = words(v).length;
	const sec = w / WPS;
	if (!s.onPoster && sec > 7.2) errs.push(`сцена ${n}: ${w} слов ≈ ${sec.toFixed(1)} с, максимум ~7 с — разделить`);
	if (!s.onPoster && sec < 2.5 && i > 0) warns.push(`сцена ${n}: ${w} слов ≈ ${sec.toFixed(1)} с — коротковато (3–6 с)`);
	if (/\d/.test(v)) errs.push(`сцена ${n}: цифры в озвучке — писать прописью`);
	const stops = (v.replace(/…|\.\.\./g, '').match(/[.!?](?=\s|$)/g) ?? []).length;
	if (!s.onPoster && stops > 2) warns.push(`сцена ${n}: ${stops} фразы — связать запятыми, «и», «а», «но»`);
	for (const re of STOP) if (re.test(v)) errs.push(`сцена ${n}: «${v.match(re)[0]}» — может оттолкнуть зрителя`);
	if (/сначала|потом|после этого/i.test(v)) warns.push(`сцена ${n}: пересказ по порядку («сначала/потом»)?`);
});
// Упоминать кино в начале можно, если это делает начало интереснее (решение пользователя, «Кликбейт») — только напоминание
const META = /(^|[^а-яё])(фильм|сериал|кино|актёр|актер|актрис|режисс|снима|снят|экраниз|роль|роли|кадр|сезон|нетфликс|netflix|оскар|глобус|премьер)/i;
const half = Math.ceil(story.length / 2);
story.slice(0, half).forEach((s, i) => {
	const m = s.voice.match(META);
	if (m) warns.push(`сцена ${i + 1}: «${m[2]}» в первой половине — ок, если это делает начало интереснее, а не объявление «это фильм»`);
});
if (story.length < 6) warns.push(`сцен до постера ${story.length} — мало для ~60 с`);

if (posts) {
	if (posts.includes('—')) errs.push('posts.md: длинное тире «—»');
	const body = posts.split('\n').filter((l) => !l.startsWith('#') || /^#[^\s#]/.test(l)).join('\n');
	if (title && new RegExp(`(^|[^а-яёa-z])${title.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=[^а-яёa-z]|$)`).test(body.toLowerCase())) errs.push(`posts.md: название «${title}»`);
	if (/спойлер/i.test(posts)) errs.push('posts.md: упоминание спойлеров');
}

const est = scenes.reduce((n, s) => n + words(s.voice).length / WPS + 0.33, 0);
console.log(`Слов: ${total} · сцен: ${scenes.length} · речь ≈ ${est.toFixed(0)} с (оценка при tempo 1.2)`);
for (const e of errs) console.log(`✗ ${e}`);
for (const w of warns) console.log(`! ${w}`);
if (!errs.length) console.log(warns.length ? 'Ошибок нет, предупреждения посмотреть.' : '✓ Всё по регламенту.');
console.log('Не проверяется автоматически: спойлеры, живость речи, моменты вместо справки, петли напряжения — читать глазами.');
process.exit(errs.length ? 1 : 0);
