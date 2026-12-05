// Хук целиком на экране с первого кадра (решение пользователя после «Настоящей боли»):
// зритель без звука решает за 1–2 с, листать или нет, поэтому вся фраза хука стоит крупно сразу,
// вместе с голосом и движением сцены; держится всю первую сцену (или `hookSeconds`), затем уплывает вверх.
// Внизу — полупрозрачная плашка рубрики «ФИЛЬМ НА ВЕЧЕР №31» (script.series).
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';

const F = 'Montserrat Var';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Кадр, с которого хук уходит: hookSeconds или конец первой сцены */
export const hookHold = (frames: number, fps: number, seconds?: number) => (seconds ? Math.round(seconds * fps) : frames - 10);

export const HookCard: React.FC<{text: string; accent: string; top: number; hold: number}> = ({text, accent, top, hold}) => {
	const frame = useCurrentFrame();
	const out = interpolate(frame, [hold, hold + 10], [0, 1], clamp);
	const pop = interpolate(frame, [0, 4, 8], [0.9, 1.04, 1], clamp);
	// *слово* — цветом accent
	const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
	const len = text.replace(/\*/g, '').length;
	const size = len > 60 ? 64 : len > 40 ? 76 : 92;
	return (
		<div style={{position: 'absolute', top, left: 80, right: 150, fontFamily: F, fontWeight: 850, fontSize: size, lineHeight: 1.08, textTransform: 'uppercase', textAlign: 'center', color: '#f6f1e7', textShadow: '0 8px 0 rgba(0,0,0,0.55), 0 10px 40px rgba(0,0,0,0.75)', opacity: 1 - out, filter: `blur(${out * 8}px)`, transform: `translateY(${-out * 60}px) scale(${pop})`}}>
			{parts.map((p, i) => (p.startsWith('*') ? <span key={i} style={{color: accent}}>{p.slice(1, -1)}</span> : <span key={i}>{p}</span>))}
		</div>
	);
};

/** Рубрика внизу кадра (выше зоны интерфейса соцсетей): полупрозрачный жирный капслок */
export const SeriesTag: React.FC<{name: string; number: number; hold: number}> = ({name, number, hold}) => {
	const frame = useCurrentFrame();
	const op = interpolate(frame, [hold, hold + 10], [1, 0], clamp);
	return (
		<div style={{position: 'absolute', top: 1405, left: 80, right: 150, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 50, letterSpacing: 2, textTransform: 'uppercase', color: '#ffffff', opacity: 0.5 * op, textShadow: '0 4px 18px rgba(0,0,0,0.6)'}}>
			{name} №{number}
		</div>
	);
};
