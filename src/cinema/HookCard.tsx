// Хук сцены 1 крупным блоком (решение пользователя после «Настоящей боли»), держится всю первую сцену (или `hookSeconds`), затем уплывает вверх.
// Подача (решение пользователя, «Конклав»: «целый текст хука на первом кадре не нравится»): по умолчанию — порциями по 3–5 слов
// под голос, крупнее и длиннее, чем обычный кинетический текст; первая порция — с первых кадров. `hookMode: 'full'` — вся фраза сразу (старые ролики).
// Под хуком, по центру — полупрозрачная строка рубрики «ФИЛЬМ НА ВЕЧЕР №31» (script.series), стоит всю сцену.
import React, {useMemo} from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {AUDIO_DELAY} from '../timing';
import type {Word} from '../types';

const F = 'Montserrat Var';
const FPS = 30;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const SHADOW = '0 8px 0 rgba(0,0,0,0.55), 0 10px 40px rgba(0,0,0,0.75)';
const norm = (w: string) => w.toLowerCase().replace(/́/g, '').replace(/[^a-zа-яё0-9]/gi, '');

/** Кадр, с которого хук уходит: hookSeconds или конец первой сцены */
export const hookHold = (frames: number, fps: number, seconds?: number) => (seconds ? Math.round(seconds * fps) : frames - 10);

type Tok = {text: string; key: boolean};
/** «Он признаётся, что *разучился молиться*, …» → слова с пометкой accent */
const tokens = (text: string): Tok[] => {
	const out: Tok[] = [];
	text.split(/(\*[^*]+\*)/g).filter(Boolean).forEach((p) => {
		const key = p.startsWith('*');
		(key ? p.slice(1, -1) : p).split(/\s+/).filter(Boolean).forEach((w) => {
			// знак препинания отдельно («*молиться*,») — к предыдущему слову
			if (/^[,.;:!?…]+$/.test(w) && out.length) out[out.length - 1].text += w;
			// разряды числа («10 000») — одно слово, неразрывно («Анора»)
			else if (/^\d{3}[,.;:!?…]*$/.test(w) && out.length && /\d$/.test(out[out.length - 1].text)) out[out.length - 1].text += ' ' + w;
			else out.push({text: w, key});
		});
	});
	return out;
};
/** Порции: по знакам препинания, длинные — пополам, не больше 5 слов */
const chunk = (toks: Tok[]): Tok[][] => {
	const groups: Tok[][] = [[]];
	toks.forEach((t) => {
		groups[groups.length - 1].push(t);
		if (/[,.;:!?—…]$/.test(t.text)) groups.push([]);
	});
	const out: Tok[][] = [];
	groups.filter((g) => g.length).forEach((g) => {
		const n = Math.ceil(g.length / 5);
		const size = Math.ceil(g.length / n);
		for (let i = 0; i < g.length; i += size) out.push(g.slice(i, i + size));
	});
	// одиночное слово приклеить к соседу
	for (let i = out.length - 1; i > 0; i--) if (out[i].length === 1 && out[i - 1].length < 6) { out[i - 1].push(...out[i]); out.splice(i, 1); }
	return out;
};

const Line: React.FC<{toks: Tok[]; accent: string; size: number}> = ({toks, accent, size}) => (
	<div style={{fontSize: size, lineHeight: 1.08}}>
		{toks.map((t, i) => <span key={i} style={{color: t.key ? accent : undefined}}>{t.text}{i < toks.length - 1 ? ' ' : ''}</span>)}
	</div>
);

export const HookCard: React.FC<{text: string; accent: string; top: number; hold: number; series?: {name: string; number: number}; words?: Word[]}> = ({text, accent, top, hold, series, words}) => {
	const frame = useCurrentFrame();
	const out = interpolate(frame, [hold, hold + 10], [0, 1], clamp);
	const toks = useMemo(() => tokens(text), [text]);
	const parts = useMemo(() => chunk(toks), [toks]);
	// начало каждой порции = время её первого слова в озвучке (ищем по порядку)
	const starts = useMemo(() => {
		if (!words?.length) return parts.map(() => 0);
		let wi = 0;
		return parts.map((p, pi) => {
			if (pi === 0) return 0;
			const target = norm(p[0].text);
			for (let j = wi; j < words.length; j++) if (norm(words[j].text) === target) { wi = j + 1; return AUDIO_DELAY + Math.round(words[j].start * FPS) - 2; }
			return null;
		}).map((s, i, arr) => s ?? (i ? (arr[i - 1] ?? 0) + 45 : 0));
	}, [parts, words]);
	const box: React.CSSProperties = {position: 'absolute', top, left: 115, right: 115, fontFamily: F, fontWeight: 850, textTransform: 'uppercase', textAlign: 'center', color: '#f6f1e7', textShadow: SHADOW, opacity: 1 - out, filter: `blur(${out * 8}px)`, transform: `translateY(${-out * 60}px)`};
	const seriesLine = series && <div style={{fontWeight: 900, fontSize: 46, letterSpacing: 2, color: 'rgba(255,255,255,0.5)', textShadow: '0 4px 18px rgba(0,0,0,0.6)'}}>{series.name} №{series.number}</div>;

	if (!words) {
		// вся фраза сразу (hookMode: 'full')
		const pop = interpolate(frame, [0, 4, 8], [0.9, 1.04, 1], clamp);
		const len = text.replace(/\*/g, '').length;
		return (
			<div style={{...box, transform: `${box.transform} scale(${pop})`}}>
				<Line toks={toks} accent={accent} size={len > 60 ? 64 : len > 40 ? 76 : 92} />
				{series && <div style={{marginTop: 34}}>{seriesLine}</div>}
			</div>
		);
	}
	// порциями: текущая выпрыгивает, предыдущая уплывает вверх с размытием
	const maxLen = Math.max(...parts.map((p) => p.map((t) => t.text).join(' ').length));
	const size = maxLen > 32 ? 84 : maxLen > 22 ? 96 : 108;
	// высота блока = самая длинная порция после переноса по словам (ширина 850 px, буква ≈0,78 кегля)
	const perLine = Math.floor(850 / (size * 0.78));
	const lines = (p: Tok[]) => p.reduce((acc, tk) => { const l = acc.cur ? acc.cur + 1 + tk.text.length : tk.text.length; return l > perLine && acc.cur ? {n: acc.n + 1, cur: tk.text.length} : {n: acc.n, cur: l}; }, {n: 1, cur: 0}).n;
	const area = Math.max(...parts.map(lines)) * size * 1.08;
	return (
		<div style={box}>
			<div style={{position: 'relative', height: area}}>
				{parts.map((p, i) => {
					const s = starts[i], e = i + 1 < parts.length ? starts[i + 1] : Infinity;
					if (frame < s - 1 || frame > e + 10) return null;
					const f = frame - s;
					const sc = i === 0 && s === 0 ? interpolate(frame, [0, 4, 8], [0.9, 1.04, 1], clamp) : interpolate(f, [0, 5, 9, 13], [0.55, 1.08, 0.97, 1], clamp);
					const inOp = i === 0 && s === 0 ? 1 : interpolate(f, [0, 3], [0, 1], clamp);
					const go = Number.isFinite(e) ? interpolate(frame, [e, e + 10], [0, 1], clamp) : 0;
					return (
						<div key={i} style={{position: 'absolute', left: 0, right: 0, top: 0, height: area, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: inOp * (1 - go), filter: `blur(${go * 8}px)`, transform: `translateY(${-go * 50}px) scale(${sc})`}}>
							<Line toks={p} accent={accent} size={size} />
						</div>
					);
				})}
			</div>
			{series && <div style={{marginTop: 30}}>{seriesLine}</div>}
		</div>
	);
};

/** Рубрика «Фильм на вечер №N» в первой сцене без hookCard: хук идёт обычным кинетическим текстом, рубрика — строкой ниже («Анора») */
export const SeriesLine: React.FC<{series: {name: string; number: number}; top: number; hold: number}> = ({series, top, hold}) => {
	const frame = useCurrentFrame();
	const inn = interpolate(frame, [0, 8], [0, 1], clamp);
	const out = interpolate(frame, [hold, hold + 10], [0, 1], clamp);
	return (
		<div style={{position: 'absolute', top, left: 115, right: 115, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 46, letterSpacing: 2, textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', textShadow: '0 4px 18px rgba(0,0,0,0.6)', opacity: inn * (1 - out), filter: `blur(${out * 8}px)`}}>
			{series.name} №{series.number}
		</div>
	);
};
