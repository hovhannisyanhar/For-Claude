// Хук целиком на экране с первого кадра (решение пользователя после «Настоящей боли»):
// зритель без звука решает за 1–2 с, листать или нет, поэтому вся фраза хука стоит крупно сразу,
// а через `seconds` уплывает вверх, и дальше идёт обычная кинетическая типографика.
import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

const F = 'Montserrat Var';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Кадров, пока виден хук (вместе с уходом) */
export const hookCardFrames = (seconds: number, fps: number) => Math.round(seconds * fps) + 10;

export const HookCard: React.FC<{text: string; accent: string; top: number; seconds: number}> = ({text, accent, top, seconds}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const out = interpolate(frame, [seconds * fps, seconds * fps + 10], [0, 1], clamp);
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
