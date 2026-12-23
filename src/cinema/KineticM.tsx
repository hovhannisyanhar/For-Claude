// Кинетическая типографика на Montserrat переменной толщины (ось wght 100–900).
// Пять вариантов (script.textStyle): weight · slide · pop · title · stack — выбирается один на ролик.
import React, {useMemo} from 'react';
import {Easing, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {AUDIO_DELAY} from '../timing';
import type {Word} from '../types';
import {STOP, norm, toPhrases, type Phrase} from './Kinetic';

export type TextStyle = 'weight' | 'slide' | 'pop' | 'title' | 'stack';
const F = 'Montserrat Var';
const CREAM = '#f6f1e7';
const SIDE_L = 80;
const SIDE_R = 150;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const SHADOW = '0 6px 30px rgba(0,0,0,0.85), 0 2px 6px rgba(0,0,0,0.6)';
const clean = (w: string) => w.replace(/́/g, '').replace(/[.,;:!?…]+$/g, '').replace(/^—$/, '');
type Kind = 'key' | 'main' | 'stop';

/** Фразы → блоки до maxWords слов */
export const toBlocksM = (p: Phrase[], m: number) => toBlocks(p, m);
const toBlocks = (phrases: Phrase[], maxWords: number): Phrase[] => {
	const out: Phrase[] = [];
	let cur: Phrase | null = null;
	for (const ph of phrases) {
		// через конец предложения не склеиваем: «день. | Ну, покажи», а не «день ну покажи» («Рядовой Чээрин»)
		if (cur && !/[.!?…]»?$/.test(cur.words[cur.words.length - 1].text) && cur.words.length + ph.words.length <= maxWords) {
			cur = {words: [...cur.words, ...ph.words], start: cur.start, end: ph.end};
			continue;
		}
		if (cur) out.push(cur);
		// фраза длиннее лимита — режем
		// предлог/союз (≤ 2 буквы) не оставляем в конце куска: он уходит в следующий вместе со своим словом («уйти | к ней»)
		for (let i = 0; i < ph.words.length; ) {
			let n = Math.min(maxWords, ph.words.length - i);
			if (i + n < ph.words.length && n > 1 && clean(ph.words[i + n - 1].text).length <= 2) n--;
			const ws = ph.words.slice(i, i + n);
			const b = {words: ws, start: ws[0].start, end: ws[ws.length - 1].end};
			i += n;
			if (i < ph.words.length) out.push(b);
			else cur = b;
		}
	}
	if (cur) out.push(cur);
	return tieForward(out, maxWords);
};
// Предлог/союз/притяжательное слово в конце блока уходит в следующий блок вместе со своим словом:
// «на ярмарку без | гроша» → «на ярмарку | без гроша», «и её | муж: тайный код» → «и её муж: | тайный код» («Аллея кошмаров»)
const TIE = new Set(['без', 'для', 'под', 'над', 'при', 'про', 'через', 'из', 'от', 'до', 'за', 'на', 'в', 'во', 'к', 'ко', 'с', 'со', 'о', 'об', 'у', 'по', 'и', 'а', 'но', 'или', 'ни', 'не', 'её', 'его', 'их', 'свой', 'своя', 'своё', 'свои', 'мой', 'твой', 'этот', 'эта', 'тот', 'та', 'самый', 'чтобы', 'что', 'как', 'весь', 'вся', 'всё', 'всю', 'все', 'только', 'очень', 'две', 'тысячи', 'двадцать', 'тридцать', 'сорок', 'пятьдесят', 'шестьдесят', 'семьдесят', 'восемьдесят', 'девяносто']);
const isTie = (w: Word) => !/[.,;:!?…—]»?$/.test(w.text) && TIE.has(clean(w.text).toLowerCase());
const mk = (ws: Word[]): Phrase => ({words: ws, start: ws[0].start, end: ws[ws.length - 1].end});
const tieForward = (blocks: Phrase[], maxWords: number): Phrase[] => {
	const b = blocks.map((x) => [...x.words]);
	for (let i = 0; i < b.length - 1; i++) {
		let k = b[i].length;
		while (k > 0 && isTie(b[i][k - 1])) k--;
		if (k === b[i].length) continue;
		const run = b[i].splice(k);
		const next = [...run, ...b[i + 1]];
		if (next.length <= maxWords) b[i + 1] = next;
		else {
			const head = next.slice(0, Math.max(run.length + 1, Math.min(maxWords, next.length)));
			// голова не длиннее нужного: связки + своё слово, дальше до знака препинания
			let h = run.length + 1;
			while (h < head.length && !/[.,;:!?…—]»?$/.test(next[h - 1].text)) h++;
			b[i + 1] = next.slice(0, h);
			if (h < next.length) b.splice(i + 2, 0, next.slice(h));
		}
		if (!b[i].length) {
			b.splice(i, 1);
			i--;
		}
	}
	return b.filter((x) => x.length).map(mk);
};
const MAX: Record<TextStyle, number> = {weight: 8, slide: 8, pop: 3, title: 7, stack: 4};

type Item = {w: Word; text: string; kind: Kind; i: number; st: number};

/* ---------- 1. «Вес»: тонкое слово набирает толщину, разрядка сжимается ---------- */
const WeightWord: React.FC<{it: Item; accent: string; out: number}> = ({it, accent, out}) => {
	const f = useCurrentFrame();
	const p = interpolate(f, [it.st, it.st + 14], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	const target = it.kind === 'key' ? 900 : it.kind === 'stop' ? 300 : 700;
	const wght = 100 + (target - 100) * p * out + 0 * (1 - out);
	return (
		<span
			style={{
				display: 'inline-block',
				whiteSpace: 'nowrap',
				fontVariationSettings: `'wght' ${wght}`,
				fontWeight: wght,
				fontSize: it.kind === 'key' ? 108 : it.kind === 'stop' ? 46 : 82,
				textTransform: it.kind === 'stop' ? 'uppercase' : 'none',
				letterSpacing: `${(1 - p) * 0.35 + (it.kind === 'stop' ? 0.18 : -0.01)}em`,
				color: it.kind === 'key' ? accent : CREAM,
				opacity: Math.min(1, p * 2),
			}}
		>
			{it.text}
		</span>
	);
};

/* ---------- 2. «Шторка»: слово выезжает из-под маски, ключевое — на плашке цвета акцента ---------- */
const SlideWord: React.FC<{it: Item; accent: string}> = ({it, accent}) => {
	const f = useCurrentFrame();
	const p = interpolate(f, [it.st, it.st + 12], [0, 1], {...clamp, easing: Easing.out(Easing.exp)});
	const bar = interpolate(f, [it.st + 4, it.st + 16], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
	const key = it.kind === 'key';
	return (
		<span style={{display: 'inline-block', position: 'relative', overflow: 'hidden', padding: '0.02em 0.12em 0.1em', verticalAlign: 'bottom'}}>
			{key && <span style={{position: 'absolute', left: 0, top: '8%', bottom: '4%', width: `${bar * 100}%`, background: accent}} />}
			<span
				style={{
					position: 'relative',
					display: 'inline-block',
					whiteSpace: 'nowrap',
					transform: `translateY(${(1 - p) * 110}%)`,
					fontVariationSettings: `'wght' ${key ? 900 : it.kind === 'stop' ? 400 : 700}`,
					fontWeight: key ? 900 : it.kind === 'stop' ? 400 : 700,
					fontSize: it.kind === 'stop' ? 60 : 80,
					fontStyle: key ? 'italic' : 'normal',
					color: CREAM,
				}}
			>
				{it.text}
			</span>
		</span>
	);
};

/* ---------- 3. «Поп»: 1–3 крупных слова, каждое выпрыгивает под голос, звучащее — акцентом ---------- */
const PopWord: React.FC<{it: Item; accent: string; next?: number}> = ({it, accent, next}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const k = Math.max(0, f - it.st);
	const raw = f < it.st ? 0 : 1 - Math.exp(-k / 3.2) * Math.cos(k / 2.6);
	// перелёт пружины у длинного слова «съедает» пробел до соседнего («ВСКОРОСТНОМ»): гасим его пропорционально длине
	const spring = raw > 1 ? 1 + (raw - 1) * Math.min(1, 4 / Math.max(1, [...it.text].length)) : raw;
	const speaking = f >= it.st && (next === undefined || f < next);
	const key = it.kind === 'key';
	return (
		<span
			style={{
				display: 'inline-block',
				whiteSpace: 'nowrap',
				transform: `scale(${spring}) rotate(${(1 - Math.min(1, spring)) * -6}deg)`,
				opacity: f < it.st ? 0 : 1,
				fontVariationSettings: `'wght' ${key ? 900 : 800}`,
				fontWeight: key ? 900 : 800,
				// не шире ~65% кадра: длинное слово уменьшается (Montserrat 800 капслок ≈ 0,78 em на букву)
				fontSize: Math.min(key ? 86 : 70, 700 / ([...it.text].length * 0.78)),
				paddingRight: key ? 8 : 0, // курсив выносит последнюю букву вправо
				fontStyle: key ? 'italic' : 'normal',
				textTransform: 'uppercase',
				letterSpacing: '-0.02em',
				color: speaking || key ? accent : CREAM,
				WebkitTextStroke: key ? 'none' : `0px`,
				transition: 'none',
			}}
			data-fps={fps}
		>
			{it.text}
		</span>
	);
};

/* ---------- 4. «Титр»: строка проявляется из размытия, разрядка сжимается, под блоком тянется линия ---------- */
const TitleWord: React.FC<{it: Item; accent: string; out: number}> = ({it, accent, out}) => {
	const f = useCurrentFrame();
	const p = interpolate(f, [it.st, it.st + 20], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	const key = it.kind === 'key';
	const w = key ? 800 : it.kind === 'stop' ? 200 : 300;
	return (
		<span
			style={{
				display: 'inline-block',
				whiteSpace: 'nowrap',
				fontVariationSettings: `'wght' ${w}`,
				fontWeight: w,
				fontSize: key ? 96 : 76,
				textTransform: 'uppercase',
				letterSpacing: `${0.04 + (1 - p) * 0.4 + (1 - out) * 0.5}em`,
				filter: `blur(${(1 - p) * 10}px)`,
				opacity: p,
				color: key ? accent : CREAM,
			}}
		>
			{it.text}
		</span>
	);
};

/* ---------- 5. «Лесенка»: каждое слово своей строкой, разный вес и кегль, влетают с боков ---------- */
const StackWord: React.FC<{it: Item; accent: string; n: number}> = ({it, accent, n}) => {
	const f = useCurrentFrame();
	const p = interpolate(f, [it.st, it.st + 10], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.4))});
	const side = n % 2 ? 1 : -1;
	const key = it.kind === 'key';
	const w = key ? 900 : it.kind === 'stop' ? 200 : n % 2 ? 600 : 300;
	return (
		<div
			style={{
				whiteSpace: 'nowrap',
				fontVariationSettings: `'wght' ${w}`,
				fontWeight: w,
				fontSize: key ? 150 : it.kind === 'stop' ? 56 : 92,
				lineHeight: 0.98,
				textTransform: key ? 'uppercase' : 'none',
				letterSpacing: key ? '-0.03em' : '0',
				color: key ? accent : CREAM,
				transform: `translateX(${(1 - p) * side * 160}px)`,
				opacity: Math.min(1, p * 1.5),
				filter: `blur(${Math.max(0, 1 - p) * 6}px)`,
				alignSelf: n % 2 ? 'flex-end' : 'flex-start',
			}}
		>
			{it.text}
		</div>
	);
};

export const KineticM: React.FC<{
	words: Word[];
	emphasis: string[];
	accent: string;
	frames: number;
	top: number;
	seed: string;
	variant: TextStyle;
}> = ({words, emphasis, accent, frames, top, seed, variant}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const emph = useMemo(() => new Set(emphasis.map(norm)), [emphasis]);
	const blocks = useMemo(() => toBlocks(toPhrases(words), MAX[variant]), [words, variant]);
	const t = (frame - AUDIO_DELAY) / fps;
	const lastEnd = frames - 2;
	const idx = blocks.findIndex((b, i) => {
		const next = blocks[i + 1];
		return t >= b.start - 0.12 && (next ? t < next.start - 0.06 : frame < lastEnd);
	});
	if (variant === 'pop') {
		// уходящий блок плавно уплывает вверх и растворяется (10 кадров), пока новый уже выпрыгивает на его месте
		const EXIT = 10;
		const endOf = (i: number) => (blocks[i + 1] ? AUDIO_DELAY + (blocks[i + 1].start - 0.06) * fps : lastEnd - EXIT);
		const mk = (bl: Phrase) =>
			bl.words
				.map((w, i) => {
					const n = norm(w.text);
					const kind: Kind = emph.has(n) ? 'key' : STOP.has(n) || n.length <= 2 ? 'stop' : 'main';
					return {w, text: clean(w.text), kind, i, st: AUDIO_DELAY + (w.start - 0.06) * fps};
				})
				.filter((x) => x.text);
		const shown = blocks
			.map((bl, i) => ({bl, i, s: AUDIO_DELAY + (bl.start - 0.12) * fps, e: endOf(i)}))
			.filter(({s: st, e}) => frame >= st && frame < e + EXIT);
		return (
			<>
				{shown.map(({bl, i, e}) => {
					const x = interpolate(frame, [e, e + EXIT], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
					const its = mk(bl);
					return (
						<div
							key={i}
							style={{position: 'absolute', top: top + 120, left: 189, right: 189, fontFamily: F, color: CREAM, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'baseline', columnGap: 40, lineHeight: 1.0, textAlign: 'center', opacity: 1 - x, filter: `blur(${x * 8}px)`, transform: `translateY(${-x * 60}px) scale(${1 - x * 0.08})`, textShadow: '0 8px 0 rgba(0,0,0,0.55), 0 10px 40px rgba(0,0,0,0.7)'}}
						>
							{its.map((it, k) => (
								<PopWord key={it.i} it={it} accent={accent} next={its[k + 1]?.st ?? (x > 0 ? -1 : undefined)} />
							))}
						</div>
					);
				})}
			</>
		);
	}
	if (idx < 0) return null;
	const b = blocks[idx];
	const next = blocks[idx + 1];
	const startF = AUDIO_DELAY + (b.start - 0.12) * fps;
	const endF = next ? AUDIO_DELAY + (next.start - 0.06) * fps : lastEnd;
	const items: Item[] = b.words
		.map((w, i) => {
			const n = norm(w.text);
			const kind: Kind = emph.has(n) ? 'key' : STOP.has(n) || n.length <= 2 ? 'stop' : 'main';
			return {w, text: clean(w.text), kind, i, st: AUDIO_DELAY + (w.start - 0.06) * fps};
		})
		.filter((x) => x.text);
	const exitLen = variant === 'title' ? 14 : 10;
	const out = interpolate(frame, [endF - exitLen, endF], [1, 0], {...clamp, easing: Easing.in(Easing.quad)});
	const life = interpolate(frame, [startF, endF], [0, 1], clamp);
	const base: React.CSSProperties = {position: 'absolute', top, left: SIDE_L, right: SIDE_R, fontFamily: F, color: CREAM, textShadow: SHADOW};

	if (variant === 'weight') {
		const align = random(`${seed}-${idx}`) > 0.5 ? 'flex-start' : 'center';
		return (
			<div style={{...base, display: 'flex', flexWrap: 'wrap', justifyContent: align, alignItems: 'baseline', columnGap: 22, rowGap: 0, lineHeight: 1.08, opacity: Math.min(1, out * 1.3), transform: `translateY(${(1 - out) * -30}px) scale(${1 + life * 0.03})`}}>
				{items.map((it) => (
					<WeightWord key={it.i} it={it} accent={accent} out={out} />
				))}
			</div>
		);
	}
	if (variant === 'slide') {
		// уход: весь блок уезжает вверх под маску
		return (
			<div style={{...base, overflow: 'hidden', paddingBottom: 10}}>
				<div style={{display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 6, lineHeight: 1.02, transform: `translateY(${(1 - out) * -110}%)`}}>
					{items.map((it) => (
						<SlideWord key={it.i} it={it} accent={accent} />
					))}
				</div>
			</div>
		);
	}
	if (variant === 'title') {
		const line = interpolate(frame, [startF + 6, startF + 30], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
		return (
			<div style={{...base, textAlign: 'center', opacity: out}}>
				<div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'baseline', columnGap: 28, lineHeight: 1.12}}>
					{items.map((it) => (
						<TitleWord key={it.i} it={it} accent={accent} out={out} />
					))}
				</div>
				<div style={{margin: '24px auto 0', height: 3, width: 260 * line * out, background: accent}} />
			</div>
		);
	}
	// stack
	return (
		<div style={{...base, display: 'flex', flexDirection: 'column', opacity: out, transform: `translateX(${(1 - out) * -80}px)`}}>
			{items.map((it, n) => (
				<StackWord key={it.i} it={it} accent={accent} n={n} />
			))}
		</div>
	);
};
