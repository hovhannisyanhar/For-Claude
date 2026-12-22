// Ядро 2D-векторных сцен «Кино» (SVG): градиенты, свечение, персонажи, камера, виньетка.
// Сцена фильма — модуль scenes2d/<slug>.js: run({имя: (t, T) => ({els: [...svg], cam: {z, x, y}})}).
// Страница: scenes2d/index.html?film=<slug>&shot=<имя>&dur=<сек>&t=<сек>  → window.renderAt(t), window.__done
import { animateArm, minJerk, handPath, PROBES } from '../rig/arm.js';
export { minJerk, handPath };
export const P = new URLSearchParams(location.search);
export const W = +(P.get('w') || 1080), H = +(P.get('h') || 1920);

// детерминированный случайный генератор: каждый кадр начинается с того же зерна
let seed = 11;
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const reseed = (s = 11) => { seed = s; };

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ease = (k) => (k = clamp(k), k * k * (3 - 2 * k));
export const wave = (t, f = 1, ph = 0) => Math.sin(t * f * Math.PI * 2 + ph);

export function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const t = k > 0 ? 255 : 0, a = Math.abs(k);
  r = Math.round(r + (t - r) * a); g = Math.round(g + (t - g) * a); b = Math.round(b + (t - b) * a);
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

let defs = [], gid = 0;
const BASE_DEFS = `<filter id="blur4"><feGaussianBlur stdDeviation="4"/></filter><filter id="blur8"><feGaussianBlur stdDeviation="8"/></filter><filter id="blur20"><feGaussianBlur stdDeviation="20"/></filter>
<filter id="soft"><feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#000" flood-opacity="0.35"/></filter>
<radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></radialGradient>`;
export function def(s) { defs.push(s); }
// вертикальный градиент: светлее сверху
export function V(c, k = 0.18, d = 0.28) { const id = 'v' + gid++; defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(c, k)}"/><stop offset="1" stop-color="${shade(c, -d)}"/></linearGradient>`); return `url(#${id})`; }
export function R(c, k = 0.2, d = 0.3) { const id = 'r' + gid++; defs.push(`<radialGradient id="${id}" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stop-color="${shade(c, k)}"/><stop offset="0.6" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -d)}"/></radialGradient>`); return `url(#${id})`; }
export function grad(stops, vertical = true) { const id = 'l' + gid++; defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`); return `url(#${id})`; }
export function glow(cx, cy, r, c, op = 1) { const id = 'g' + gid++; defs.push(`<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${op}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`); return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id})"/>`; }
// силуэт одним цветом (контровой свет)
export function silFilter(c) { const id = 's' + gid++; defs.push(`<filter id="${id}"><feFlood flood-color="${c}"/><feComposite in2="SourceAlpha" operator="in"/></filter>`); return `url(#${id})`; }

// ---- горы, звёзды, огонь, дым ----
export const mtn = (pts, fill, op = 1) => `<path d="M${pts}" fill="${fill}" opacity="${op}"/>`;
export function stars(n, h, t = 0) { let s = ''; for (let i = 0; i < n; i++) { const tw = 0.6 + 0.4 * wave(t, 0.3 + rnd() * 0.5, rnd() * 6); s += `<circle cx="${rnd() * 1080}" cy="${rnd() * h}" r="${rnd() < 0.1 ? 2.6 : 1.3}" fill="#fff" opacity="${(0.3 + rnd() * 0.6) * tw}"/>`; } return s; }
export function moon(x, y, r = 62) { return glow(x, y, r * 5, '#c8d4ff', 0.5) + `<circle cx="${x}" cy="${y}" r="${r}" fill="#f2f0e6"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.25}" r="${r * 0.2}" fill="#dcd8cc"/><circle cx="${x + r * 0.35}" cy="${y + r * 0.3}" r="${r * 0.13}" fill="#dcd8cc"/>`; }
export function flame(x, y, s, t, ph = 0) {
  const f = (k) => 1 + 0.12 * wave(t, 2.3 + k, ph + k * 2) + 0.08 * wave(t, 5.1, ph + k);
  const tongue = (c, w, h, k) => `<path d="M${x - w * s},${y} Q${x - w * 0.9 * s},${y - h * 0.5 * s * f(k)} ${x + wave(t, 1.7, ph + k) * 12 * s},${y - h * s * f(k)} Q${x + w * 0.9 * s},${y - h * 0.5 * s * f(k + 1)} ${x + w * s},${y} Z" fill="${c}"/>`;
  return glow(x, y - 60 * s, 260 * s * f(0), '#ff8a30', 0.55) + tongue('#c2361a', 70, 230, 0) + tongue('#ff7a1a', 50, 170, 1) + tongue('#ffd060', 28, 100, 2);
}
export function smoke(x, y, s, t, n = 7, c = '#3a3230') {
  let o = '';
  for (let i = 0; i < n; i++) { const k = ((t * 0.18 + i / n) % 1); o += `<circle cx="${x + Math.sin(k * 4 + i) * 40 * s + k * 120 * s}" cy="${y - k * 700 * s}" r="${(50 + k * 150) * s}" fill="${c}" opacity="${0.55 * (1 - k)}"/>`; }
  return `<g filter="url(#blur8)">${o}</g>`;
}
export function dust(t, n = 30, c = '#fff1d0', y0 = 600, y1 = 1600) { let o = ''; for (let i = 0; i < n; i++) { const x = (rnd() * 1080 + t * (20 + rnd() * 30)) % 1080, y = y0 + rnd() * (y1 - y0) + wave(t, 0.2 + rnd() * 0.2, rnd() * 6) * 20; o += `<circle cx="${x}" cy="${y}" r="${1.5 + rnd() * 2.5}" fill="${c}" opacity="${0.15 + rnd() * 0.3}"/>`; } return o; }

// ---- руки: общий риг (суставы и движение — rig/arm.js, здесь только рисунок) ----
// arm2d({S: [x, y] плеча, target: [x, y] кисти, s, side, sleeve, skin, …}) → svg руки от кисти.
//   L1, L2 — длина плеча и предплечья; w — ширина рукава у плеча; r — радиус кисти; cuff — манжета (null — без неё)
//   elbowUp — локти в стороны (руки к лицу/на затылок); deco(r, line) — нашивки, лампасы поверх рукава
//   hand(hx, hy, ex, ey) — своя кисть вместо штатной; item(hx, hy, r) — предмет в руке, поверх кисти; id — имя руки, если в кадре двойники
let probing = false, seen = new Map(), order = {}, history = null;
export function arm2d(o) {
  const { S, target, s, side, sleeve, skin, elbowUp = false } = o;
  const L1 = o.L1 ?? 120 * s, L2 = o.L2 ?? 116 * s;
  const who = `${side}|${o.id ?? sleeve + skin}`, key = `${who}|${order[who] = (order[who] ?? -1) + 1}`;
  const here = { S, H: target, s, elbowUp };
  if (probing) { seen.set(key, here); return ''; }
  const r = animateArm((dt) => dt === 0 ? here : history?.(dt)?.get(key), { L1, L2, side });
  return drawArm(r, { ...o, w: o.w ?? 50 * s, r: o.r ?? 22 * s });
}
function drawArm({ S, E, H, angle }, o) {
  const { s, side, sleeve, skin, w } = o, line = shade(sleeve, -0.5), skinD = shade(skin, -0.35);
  const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  const fill = 'url(#a' + gid + ')'; // свет сверху, как на торсе; общий на оба звена, чтобы на локте не было шва
  defs.push(`<linearGradient id="a${gid++}" gradientUnits="userSpaceOnUse" x1="0" y1="${S[1] - 40 * s}" x2="0" y2="${S[1] + 210 * s}"><stop offset="0" stop-color="${shade(sleeve, 0.22)}"/><stop offset="1" stop-color="${shade(sleeve, -0.14)}"/></linearGradient>`);
  const near = 1 + clamp((H[2] - S[2]) / (400 * s)) * 0.15; // кисть, поданная к зрителю, чуть крупнее
  const hr = o.r * near, W = mix(E, H, 0.86), C = mix(E, H, 0.74);
  // звено, сужающееся от a к b, с круглыми суставами
  const bone = (a, b, wa, wb, at) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
    return `<path d="M${a[0] + nx * wa / 2},${a[1] + ny * wa / 2} L${b[0] + nx * wb / 2},${b[1] + ny * wb / 2} A${wb / 2},${wb / 2} 0 0 0 ${b[0] - nx * wb / 2},${b[1] - ny * wb / 2} L${a[0] - nx * wa / 2},${a[1] - ny * wa / 2} A${wa / 2},${wa / 2} 0 0 0 ${a[0] + nx * wa / 2},${a[1] + ny * wa / 2} Z" ${at}/>`;
  };
  const wS = w * 1.08, wE = w * 0.96, wW = w * 0.8 * (0.5 + near / 2);
  const both = (at) => bone(S, E, wS, wE, at) + bone(E, W, wE, wW, at);
  let g = both(`fill="${line}" stroke="${line}" stroke-width="${clamp(7 * s, 2, 7)}" stroke-linejoin="round"`) + both(`fill="${fill}"`);
  const a = mix(S, E, 0.15), up = 6 * s;
  if (o.deco) g += o.deco({ S, E, W, C }, `M${S[0]},${S[1]} L${E[0]},${E[1]} L${C[0]},${C[1]}`);
  if (o.gloss !== false) g += `<path d="M${a[0]},${a[1] - up} L${E[0]},${E[1] - up}" stroke="${shade(sleeve, 0.25)}" stroke-width="${w * 0.22}" stroke-linecap="round" opacity="0.3"/>`;
  // складки на сгибе локтя
  const fold = clamp((130 - angle) / 60);
  if (fold > 0) { const m = mix(S, H, 0.5), d = Math.hypot(m[0] - E[0], m[1] - E[1]) || 1, u = [(m[0] - E[0]) / d, (m[1] - E[1]) / d], k = Math.min(1, d / (30 * s)); g += `<path d="M${E[0] + u[0] * w * 0.42},${E[1] + u[1] * w * 0.42} L${E[0] + u[0] * w * 0.02},${E[1] + u[1] * w * 0.02}" stroke="${line}" stroke-width="${3 * s}" stroke-linecap="round" opacity="${0.55 * fold * k}"/>`; }
  if (o.cuff !== null) { const c0 = mix(E, H, 0.76), c1 = mix(E, H, 0.88); g += `<path d="M${c0[0]},${c0[1]} L${c1[0]},${c1[1]}" stroke="${o.cuff || shade(sleeve, -0.2)}" stroke-width="${wW * 0.98}"/>`; }
  if (o.hand) g += o.hand(H[0], H[1], E[0], E[1]);
  else if (hr > 2) g += handShape(H, E, hr, side, skin, skinD, s);
  if (o.item) g += o.item(H[0], H[1], hr);
  return g;
}
// кисть: ладонь по направлению предплечья, сложенные пальцы, большой палец выглядывает из-за ладони со стороны тела
function handShape(H, E, r, side, skin, line, s) {
  const l = Math.hypot(H[0] - E[0], H[1] - E[1]) || 1, ux = (H[0] - E[0]) / l, uy = (H[1] - E[1]) / l;
  const deg = Math.atan2(uy, ux) * 180 / Math.PI, k = clamp((uy * side - ux * 0.45) * 1.4, -1, 1); // k: с какой стороны большой палец (плавно, без перескока)
  const st = `stroke="${line}" stroke-width="${2.5 * s}"`, f = R(skin);
  return `<g transform="translate(${H[0]} ${H[1]}) rotate(${deg})"><ellipse cx="${r * 0.22}" cy="${k * r * 0.86}" rx="${r * 0.66}" ry="${r * 0.32}" fill="${f}" ${st} transform="rotate(${k * 20} ${r * 0.22} ${k * r * 0.86})"/>`
    + `<ellipse cx="${r * 0.12}" cy="0" rx="${r * 1.14}" ry="${r * 0.94}" fill="${f}" ${st}/>`
    + [-0.36, 0, 0.36].map((y) => `<path d="M${r * 0.66},${y * r} L${r * (1.1 - Math.abs(y) * 0.3)},${y * r * 0.95}" stroke="${line}" stroke-width="${2 * s}" stroke-linecap="round" opacity="0.6"/>`).join('') + '</g>';
}

// ---- персонаж: солдат / переводчик / женщина ----
// x,y — середина низа фигуры; s — масштаб (голова r=90*s)
// shaved: true — бритая голова без волос («Операция „Фортуна“»)
// o: shirt, pants, vest, helmet, scarf, skin, hair, iris, frown, squint, closed, look (-1..1), beard (true),
//    arms: down|rifle|pull|raise|phone|hold|point|salute, pose: stand|crouch|sit, veil, robe (длинная одежда), blink
// пропорции по умолчанию для всех person() фильма: {head, legs, torso, slim} (1 — как в «Переводчике»)
let PROP = {};
export const setProportions = (p) => { PROP = p || {}; };

export function person(x, y, s, o) {
  o = { ...PROP, ...o };
  const hs = s * (o.head ?? 1);
  const hr = 90 * hs, skin = o.skin || '#d9a07a', sh = o.shirt, pants = o.pants || shade(sh, -0.2);
  const hairC = o.hair || '#1e1814';
  let b = '';
  const pose = o.pose || 'stand';
  const legH = (pose === 'crouch' ? 90 : pose === 'sit' ? 0 : 210) * (o.legs ?? 1);
  const ty = y - legH * s, top = ty - 210 * s * (o.torso ?? 1);
  // ноги
  if (o.robe) {
    b += `<path d="M${x - 110 * s},${y} L${x - 96 * s},${ty} L${x + 96 * s},${ty} L${x + 110 * s},${y} Q${x},${y + 14 * s} ${x - 110 * s},${y} Z" fill="${V(o.robe, 0.15, 0.3)}"/>`;
  } else if (pose === 'crouch') {
    [-1, 1].forEach(side => b += `<path d="M${x + side * 40 * s},${ty} L${x + side * 95 * s},${y - 60 * s} L${x + side * 60 * s},${y}" stroke="${V(pants)}" stroke-width="${56 * s}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="${x + side * 70 * s}" cy="${y - 6 * s}" rx="${40 * s}" ry="${16 * s}" fill="#3a2a1c"/>`);
  } else if (pose === 'stand') {
    const st = o.step || 0;
    b += `<rect x="${x - 64 * s}" y="${ty - 10 * s + Math.max(0, st) * 14 * s}" width="${56 * s}" height="${legH * s}" rx="${20 * s}" fill="${V(pants)}"/><rect x="${x + 8 * s}" y="${ty - 10 * s + Math.max(0, -st) * 14 * s}" width="${56 * s}" height="${legH * s}" rx="${20 * s}" fill="${V(pants)}"/>`;
    b += `<ellipse cx="${x - 36 * s}" cy="${y - 8 * s - Math.max(0, st) * 0 * s}" rx="${42 * s}" ry="${18 * s}" fill="#3a2a1c"/><ellipse cx="${x + 36 * s}" cy="${y - 8 * s}" rx="${42 * s}" ry="${18 * s}" fill="#3a2a1c"/>`;
  }
  // торс
  b += `<path d="M${x - 98 * s},${ty} L${x - 108 * s},${top + 30 * s} Q${x},${top - 10 * s} ${x + 108 * s},${top + 30 * s} L${x + 98 * s},${ty} Z" fill="${V(o.robe || sh, 0.25, 0.2)}"/>`;
  if (o.stripes) { for (let k = -80; k <= 80; k += 32) b += `<rect x="${x + (k - 6) * s}" y="${top + 8 * s}" width="${12 * s}" height="${ty - top - 8 * s}" fill="${o.stripes}" opacity="0.55"/>`; if (pose === 'stand') for (const k of [-52, -26, 20, 46]) b += `<rect x="${x + (k - 4) * s}" y="${ty}" width="${8 * s}" height="${legH * s - 30 * s}" fill="${o.stripes}" opacity="0.5"/>`; }
  if (o.vest) {
    b += `<path d="M${x - 92 * s},${ty + 10 * s} L${x - 98 * s},${top + 55 * s} L${x + 98 * s},${top + 55 * s} L${x + 92 * s},${ty + 10 * s} Z" fill="${V(o.vest, 0.15, 0.25)}"/>`;
    [-60, 0, 60].forEach(dx => b += `<rect x="${x + (dx - 24) * s}" y="${ty - 95 * s}" width="${48 * s}" height="${62 * s}" rx="${8 * s}" fill="${V(shade(o.vest, 0.08), 0.2, 0.2)}" stroke="${shade(o.vest, -0.3)}" stroke-width="${2 * s}"/>`);
    b += `<rect x="${x - 70 * s}" y="${top + 72 * s}" width="${40 * s}" height="${26 * s}" rx="${4 * s}" fill="#5c5a48"/>`;
  }
  if (o.overlay) b += o.overlay; // одежда фильма поверх торса, под руками и головой
  // ноги сидящего (opt-in, «Бойцовский клуб»): sitLegs: true — на стуле/диване (колени к зрителю, голени вниз, shin — длина голени), 'ground' — на земле, колени вверх
  if (pose === 'sit' && o.sitLegs) {
    const ground = o.sitLegs === 'ground', shin = (o.shin ?? 170) * s, shoe = o.shoes || '#2a201a';
    if (!ground) b += `<path d="M${x - 100 * s},${ty - 16 * s} L${x + 100 * s},${ty - 16 * s} L${x + 108 * s},${ty + 44 * s} Q${x},${ty + 66 * s} ${x - 108 * s},${ty + 44 * s} Z" fill="${V(pants, 0.22, 0.15)}"/><path d="M${x},${ty - 4 * s} L${x},${ty + 50 * s}" stroke="${shade(pants, -0.3)}" stroke-width="${4 * s}"/>`;
    [-1, 1].forEach(side => {
      const hx = x + side * 52 * s, hy = ty;
      const kx = ground ? x + side * 100 * s : x + side * 58 * s, ky = ground ? ty - 80 * s : ty + 40 * s;
      const fx = ground ? x + side * 120 * s : x + side * 64 * s, fy = ground ? ty + 30 * s : ky + shin;
      b += `<path d="M${ground ? `${hx},${hy} L${kx},${ky} ` : `${kx},${ky} `}L${fx},${fy - 14 * s}" stroke="${shade(pants, -0.08)}" stroke-width="${58 * s}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
      b += `<ellipse cx="${kx}" cy="${ky}" rx="${31 * s}" ry="${26 * s}" fill="${shade(pants, 0.1)}"/>`;
      b += `<path d="M${fx - 36 * s},${fy} Q${fx - 34 * s},${fy - 30 * s} ${fx},${fy - 30 * s} Q${fx + 40 * s},${fy - 28 * s} ${fx + 42 * s},${fy} Z" fill="${V(shoe, 0.3, 0.2)}"/><rect x="${fx - 38 * s}" y="${fy - 4 * s}" width="${82 * s}" height="${8 * s}" rx="${3 * s}" fill="${shade(shoe, -0.3)}"/>`;
    });
  }
  // руки
  const sy = top + 40 * s;
  const hand = (hx, hy) => `<circle cx="${hx}" cy="${hy}" r="${27 * s * (o.hand ?? 1)}" fill="${o.glove ? R(o.glove, 0.35, 0.2) : R(skin)}"/>`; // glove: цвет перчаток («Лучшее предложение»)
  const arm = (side) => {
    if (o.hideArm === side || o.hideArm === 'both') return ''; // hideArm: -1|1 — рука рисуется отдельно поверх (напр. закрывает лицо, «Настоящая боль»)
    const sx = x + side * 108 * s, mode = o.arms || 'down';
    let hx = x + side * 128 * s, hy = sy + 250 * s;
    if (mode === 'pull') { hx = x + side * 150 * s; hy = sy + 210 * s; }
    if (mode === 'rifle') { hx = side < 0 ? x - 60 * s : x + 30 * s; hy = side < 0 ? sy + 210 * s : sy + 150 * s; }
    if (mode === 'hold') { hx = x + side * 40 * s; hy = sy + 170 * s; }
    if (mode === 'raise' && side === 1) { hx = x + 210 * s; hy = sy - 230 * s; }
    // показывает: рука почти выпрямлена; pointTo: [dx, dy] от плеча в долях s — если кисть должна попасть в предмет или чужую руку
    if (mode === 'point' && side === 1) { const [dx, dy] = o.pointTo ?? [196, -52]; hx = sx + dx * s; hy = sy + dy * s; }
    if (mode === 'cheers' && side === 1) { hx = x + 160 * s; hy = sy - 130 * s; } // рука с бокалом: локоть вниз, кисть у головы
    if (mode === 'phone' && side === 1) { hx = x + 95 * s; hy = top - hr * 0.7; }
    if (mode === 'salute' && side === 1) { hx = x + hr * 0.92; hy = top - hr * 1.25; }
    if (mode === 'table') { hx = x + side * 70 * s; hy = sy + 175 * s; }
    const r = arm2d({ S: [sx, sy], target: [hx, hy], s, side, L1: 132 * s, L2: 126 * s, w: 54 * s, r: 25 * s * (o.hand ?? 1), sleeve: o.robe || sh, skin: o.glove || skin, elbowUp: o.elbowUp, id: o.id,
      // handItem: предмет в кисти, svg вокруг (0,0) — едет вместе с рукой и не сплющивается от slim
      item: o.handItem && side === 1 ? (ix, iy) => `<g transform="translate(${ix} ${iy}) scale(${1 / (o.slim ?? 1)} 1)">${o.handItem}</g>` : null });
    if (mode === 'salute' && side === 1) { phoneArm = r; return ''; } // рука у виска — поверх головы
    if (mode === 'phone' && side === 1) { phoneArm = r + `<rect x="${hx - 34 * s}" y="${hy - 70 * s}" width="${36 * s}" height="${84 * s}" rx="${8 * s}" fill="#151515"/>` + hand(hx, hy); return ''; }
    return r;
  };
  let phoneArm = '';
  b += arm(-1) + arm(1);
  if (o.arms === 'rifle') b += `<g transform="rotate(-28 ${x} ${top + 210 * s})"><rect x="${x - 190 * s}" y="${top + 195 * s}" width="${380 * s}" height="${28 * s}" rx="${8 * s}" fill="#1c1d1c"/><rect x="${x - 20 * s}" y="${top + 215 * s}" width="${28 * s}" height="${70 * s}" rx="4" fill="#1c1d1c"/><rect x="${x + 40 * s}" y="${top + 172 * s}" width="${70 * s}" height="${24 * s}" rx="5" fill="#2a2c2a"/></g>` + hand(x + 30 * s, top + 190 * s) + hand(x - 60 * s, top + 250 * s);
  if (o.baby) b += `<ellipse cx="${x}" cy="${sy + 140 * s}" rx="${95 * s}" ry="${55 * s}" fill="${V('#d8cdb8', 0.2, 0.2)}" transform="rotate(-15 ${x} ${sy + 140 * s})"/><circle cx="${x - 55 * s}" cy="${sy + 120 * s}" r="${34 * s}" fill="${R('#c99a74')}"/><path d="M${x - 66 * s},${sy + 118 * s} q5,4 10,0 M${x - 50 * s},${sy + 118 * s} q5,4 10,0" stroke="#5a3a28" stroke-width="${3 * s}" fill="none"/>` + hand(x - 40 * s, sy + 175 * s) + hand(x + 40 * s, sy + 160 * s);
  if (o.scarf) b += `<path d="M${x - 80 * s},${top + 10 * s} Q${x},${top + 70 * s} ${x + 80 * s},${top + 10 * s} Q${x + 60 * s},${top - 30 * s} ${x},${top - 20 * s} Q${x - 60 * s},${top - 30 * s} ${x - 80 * s},${top + 10 * s} Z" fill="${V(o.scarf, 0.2, 0.2)}"/>`;
  // голова
  const headY = top - hr * 0.8 + (o.nod || 0) * 6 * hs;
  let hd = '';
  if (o.veil) hd += `<path d="M${x - hr * 1.25},${top + 60 * hs} Q${x - hr * 1.35},${headY - hr * 1.4} ${x},${headY - hr * 1.3} Q${x + hr * 1.35},${headY - hr * 1.4} ${x + hr * 1.25},${top + 60 * hs} Z" fill="${V(o.veil, 0.15, 0.25)}"/>`;
  else if (!o.helmet && !o.shaved) hd += `<ellipse cx="${x}" cy="${headY - 18 * hs}" rx="${hr * 1.02}" ry="${hr * 0.92}" fill="${hairC}"/>`;
  if (o.longHair && !o.veil) hd += `<path d="M${x - hr * 1.12},${headY + hr * 0.95} Q${x - hr * 1.3},${headY - hr * 1.2} ${x},${headY - hr * 1.12} Q${x + hr * 1.3},${headY - hr * 1.2} ${x + hr * 1.12},${headY + hr * 0.95} Q${x + hr * 0.6},${headY + hr * 1.1} ${x + hr * 0.7},${headY + hr * 0.3} L${x - hr * 0.7},${headY + hr * 0.3} Q${x - hr * 0.6},${headY + hr * 1.1} ${x - hr * 1.12},${headY + hr * 0.95} Z" fill="${V(hairC, 0.15, 0.2)}"/>`;
  if (!o.veil) hd += `<ellipse cx="${x - hr}" cy="${headY + 10 * hs}" rx="${16 * hs}" ry="${24 * hs}" fill="${shade(skin, -0.1)}"/><ellipse cx="${x + hr}" cy="${headY + 10 * hs}" rx="${16 * hs}" ry="${24 * hs}" fill="${shade(skin, -0.1)}"/>`;
  hd += `<ellipse cx="${x}" cy="${headY}" rx="${hr * 0.95}" ry="${hr}" fill="${R(skin, 0.15, 0.18)}"/>`;
  if (!o.helmet && !o.veil && !o.shaved) hd += `<path d="M${x - hr * 0.95},${headY - 5 * hs} Q${x - hr * 0.6},${headY - hr * 1.15} ${x + hr * 0.3},${headY - hr * 0.95} Q${x + hr * 0.95},${headY - hr * 0.7} ${x + hr * 0.95},${headY - 5 * hs} Q${x + hr * 0.5},${headY - hr * 0.5} ${x},${headY - hr * 0.55} Q${x - hr * 0.6},${headY - hr * 0.5} ${x - hr * 0.95},${headY - 5 * hs} Z" fill="${hairC}"/>`;
  if (o.veil) hd += `<path d="M${x - hr * 0.98},${headY + 20 * hs} Q${x - hr},${headY - hr * 1.05} ${x},${headY - hr * 1.02} Q${x + hr},${headY - hr * 1.05} ${x + hr * 0.98},${headY + 20 * hs} Q${x + hr * 0.8},${headY - hr * 0.62} ${x},${headY - hr * 0.68} Q${x - hr * 0.8},${headY - hr * 0.62} ${x - hr * 0.98},${headY + 20 * hs} Z" fill="${V(o.veil, 0.25, 0.1)}"/>`;
  if (o.beard !== false) hd += `<path d="M${x - hr * 0.88},${headY + 5 * hs} Q${x - hr * 0.85},${headY + hr * 1.25} ${x},${headY + hr * 1.22} Q${x + hr * 0.85},${headY + hr * 1.25} ${x + hr * 0.88},${headY + 5 * hs} Q${x + hr * 0.6},${headY + hr * 0.45} ${x},${headY + hr * 0.5} Q${x - hr * 0.6},${headY + hr * 0.45} ${x - hr * 0.88},${headY + 5 * hs} Z" fill="${hairC}"/>`;
  const ey = headY + 2 * hs, lk = o.look || 0;
  const closed = o.closed || o.blink;
  [-1, 1].forEach(side => {
    const ex = x + side * 34 * hs + lk * 8 * hs;
    if (closed || (o.wink && side === 1)) hd += `<path d="M${ex - 14 * hs},${ey + 2 * hs} Q${ex},${ey + 9 * hs} ${ex + 14 * hs},${ey + 2 * hs}" stroke="${shade(skin, -0.45)}" stroke-width="${4 * hs}" fill="none" stroke-linecap="round"/>`;
    else hd += `<ellipse cx="${ex}" cy="${ey}" rx="${17 * hs}" ry="${(o.squint ? 12 : 17) * hs}" fill="#fbfaf3"/><ellipse cx="${ex + lk * 5 * hs}" cy="${ey + 2 * hs + (o.lookUp || 0) * -5 * hs}" rx="${11 * hs}" ry="${(o.squint ? 9 : 12) * hs}" fill="${o.iris || '#3a2414'}"/><circle cx="${ex + lk * 5 * hs}" cy="${ey + 2 * hs + (o.lookUp || 0) * -5 * hs}" r="${6 * hs}" fill="#120a06"/><circle cx="${ex + 4 * hs + lk * 5 * hs}" cy="${ey - 4 * hs}" r="${3.5 * hs}" fill="#fff"/>`;
    const fr = o.frown ?? 0.3;
    hd += `<path d="M${ex + side * 22 * hs},${ey - 28 * hs - fr * 15 * hs} L${ex - side * 18 * hs},${ey - 28 * hs + fr * 15 * hs}" stroke="${o.veil ? '#2a1a12' : hairC}" stroke-width="${(o.veil ? 5 : 8) * hs}" stroke-linecap="round"/>`;
  });
  hd += `<ellipse cx="${x}" cy="${ey + 30 * hs}" rx="${10 * hs}" ry="${8 * hs}" fill="${shade(skin, -0.15)}"/>`;
  if (o.beard !== false) hd += `<path d="M${x - 28 * hs},${ey + 50 * hs} Q${x},${ey + 40 * hs} ${x + 28 * hs},${ey + 50 * hs}" stroke="${shade(hairC, 0.1)}" stroke-width="${11 * hs}" fill="none" stroke-linecap="round"/>`;
  else if (o.smile) hd += `<path d="M${x - 30 * hs},${ey + 48 * hs} Q${x},${ey + 84 * hs} ${x + 30 * hs},${ey + 48 * hs} Z" fill="#7a2a24"/><path d="M${x - 24 * hs},${ey + 50 * hs} Q${x},${ey + 56 * hs} ${x + 24 * hs},${ey + 50 * hs}" stroke="#fff" stroke-width="${5 * hs}" fill="none"/><ellipse cx="${x - 55 * hs}" cy="${ey + 32 * hs}" rx="${16 * hs}" ry="${9 * hs}" fill="#ff7c74" opacity="0.3"/><ellipse cx="${x + 55 * hs}" cy="${ey + 32 * hs}" rx="${16 * hs}" ry="${9 * hs}" fill="#ff7c74" opacity="0.3"/>`;
  else hd += `<path d="M${x - 16 * hs},${ey + 56 * hs} Q${x},${ey + (o.worried ? 50 : 62) * hs} ${x + 16 * hs},${ey + 56 * hs}" stroke="#8a3a30" stroke-width="${5 * hs}" fill="none" stroke-linecap="round"/><ellipse cx="${x - 55 * hs}" cy="${ey + 32 * hs}" rx="${16 * hs}" ry="${9 * hs}" fill="#ff7c74" opacity="0.25"/><ellipse cx="${x + 55 * hs}" cy="${ey + 32 * hs}" rx="${16 * hs}" ry="${9 * hs}" fill="#ff7c74" opacity="0.25"/>`;
  if (o.helmet) {
    hd += `<path d="M${x - hr * 1.18},${headY - 8 * hs} Q${x - hr * 1.2},${headY - hr * 1.35} ${x},${headY - hr * 1.38} Q${x + hr * 1.2},${headY - hr * 1.35} ${x + hr * 1.18},${headY - 8 * hs} L${x + hr * 1.05},${headY + 10 * hs} Q${x},${headY - hr * 0.6} ${x - hr * 1.05},${headY + 10 * hs} Z" fill="${V(o.helmet, 0.25, 0.3)}"/>`;
    hd += `<rect x="${x - 22 * hs}" y="${headY - hr * 1.15}" width="${44 * hs}" height="${26 * hs}" rx="${5 * hs}" fill="#2a2a28"/>`;
    hd += `<path d="M${x - hr * 0.95},${headY + 15 * hs} L${x - hr * 0.7},${headY + hr * 0.9}" stroke="#2a2a28" stroke-width="${6 * hs}"/><path d="M${x + hr * 0.95},${headY + 15 * hs} L${x + hr * 0.7},${headY + hr * 0.9}" stroke="#2a2a28" stroke-width="${6 * hs}"/>`;
  }
  if (o.moustache) hd += `<path d="M${x - 34 * hs},${ey + 46 * hs} Q${x - 16 * hs},${ey + 32 * hs} ${x},${ey + 42 * hs} Q${x + 16 * hs},${ey + 32 * hs} ${x + 34 * hs},${ey + 46 * hs} Q${x},${ey + 40 * hs} ${x - 34 * hs},${ey + 46 * hs} Z" fill="${hairC}"/>`;
  if (o.fedora) hd += `<ellipse cx="${x}" cy="${headY - hr * 0.62}" rx="${hr * 1.45}" ry="${hr * 0.26}" fill="${V(o.fedora, 0.2, 0.35)}"/><path d="M${x - hr * 0.86},${headY - hr * 0.62} Q${x - hr * 0.95},${headY - hr * 1.5} ${x - hr * 0.2},${headY - hr * 1.42} Q${x},${headY - hr * 1.3} ${x + hr * 0.2},${headY - hr * 1.42} Q${x + hr * 0.95},${headY - hr * 1.5} ${x + hr * 0.86},${headY - hr * 0.62} Z" fill="${V(o.fedora, 0.25, 0.3)}"/><path d="M${x - hr * 0.88},${headY - hr * 0.78} Q${x},${headY - hr * 0.68} ${x + hr * 0.88},${headY - hr * 0.78} L${x + hr * 0.86},${headY - hr * 0.64} Q${x},${headY - hr * 0.54} ${x - hr * 0.86},${headY - hr * 0.64} Z" fill="${shade(o.fedora, -0.45)}"/>`;
  if (o.cap) hd += `<path d="M${x - hr * 0.98},${headY - hr * 0.3} Q${x - hr},${headY - hr * 1.15} ${x},${headY - hr * 1.12} Q${x + hr},${headY - hr * 1.15} ${x + hr * 0.98},${headY - hr * 0.3} Q${x},${headY - hr * 0.55} ${x - hr * 0.98},${headY - hr * 0.3} Z" fill="${V(o.cap, 0.2, 0.25)}"/>`;
  if (o.bandage) hd += `<path d="M${x - hr * 0.95},${headY - hr * 0.35} Q${x},${headY - hr * 0.75} ${x + hr * 0.95},${headY - hr * 0.35}" stroke="#f0ece2" stroke-width="${22 * hs}" fill="none"/><circle cx="${x + hr * 0.3}" cy="${headY - hr * 0.55}" r="${8 * hs}" fill="#a3302a" opacity="0.8"/>`;
  hd += phoneArm;
  const tr = [];
  if (o.lean) tr.push(`rotate(${o.lean} ${x} ${y})`);
  if (o.rot) tr.push(`rotate(${o.rot} ${o.rx ?? x} ${o.ry ?? y})`);
  const filt = o.sil ? `filter="${o.sil}"` : 'filter="url(#soft)"';
  const sl = o.slim ?? 1;
  if (sl !== 1) b = `<g transform="translate(${x} 0) scale(${sl} 1) translate(${-x} 0)">${b}</g>`;
  return `<g ${filt}${tr.length ? ` transform="${tr.join(' ')}"` : ''}>${b}${hd}</g>`;
}

// ---- запуск сцены ----
export function run(shots) {
  const name = P.get('shot');
  const T = +(P.get('dur') || 6);
  const shot = shots[name];
  const root = document.getElementById('root');
  window.TOTAL = T;
  // руки помнят движение: для каждого кадра сцена спрашивается о соседних моментах (rig/arm.js), рисуется только сам кадр
  const cache = new Map();
  const armsAt = (t) => {
    t = Math.round(clamp(t, 0, T) * 1e4) / 1e4;
    if (!cache.has(t)) {
      if (cache.size > 40) cache.delete(cache.keys().next().value);
      probing = true; seen = new Map(); order = {}; defs = []; gid = 0; reseed(11);
      try { shot(t, T); } finally { probing = false; }
      cache.set(t, seen);
    }
    return cache.get(t);
  };
  window.renderAt = (t) => {
    if (shot) { PROBES.forEach((dt) => armsAt(t + dt)); history = (dt) => armsAt(t + dt); }
    defs = []; gid = 0; order = {}; reseed(11);
    if (!shot) { root.innerHTML = `<svg width="${W}" height="${H}"><rect width="100%" height="100%" fill="#300"/><text x="40" y="200" fill="#fff" font-size="60">нет сцены «${name}»</text></svg>`; return; }
    const { els, cam = {} } = shot(t, T);
    const z = cam.z ?? 1, cx = cam.x ?? 0, cy = cam.y ?? 0;
    const body = `<g transform="translate(${540 + cx} ${960 + cy}) scale(${z}) translate(-540 -960)">${els.join('\n')}</g>`;
    root.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 1080 1920"><defs>${BASE_DEFS}${defs.join('')}</defs>${body}<rect width="1080" height="1920" fill="url(#vig)"/></svg>`;
  };
  window.renderAt(+(P.get('t') || 0));
  window.__done = true;
}
