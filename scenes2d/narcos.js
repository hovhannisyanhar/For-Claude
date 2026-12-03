// «Нарко» (Narcos, 2015) — 8 сцен в 2D-векторе. Имя плана = set сцены в videos/narcos/script.json.
// Медельин 80-х: жаркая терракота и зелёные холмы днём → ночь с огнями города и красно-синими мигалками.
// Спойлеры не рисуем: ни тюрьмы «Ла Катедраль», ни побега, ни крыши, ни судьбы Пабло.
import { run, person, setProportions, V, R, grad, glow, rnd, reseed, shade, lerp, ease, clamp, wave, def } from './core.js';

const PROPS = { head: 0.64, legs: 1.35, torso: 1.15, slim: 0.86, hand: 0.72 };
setProportions(PROPS);
const KID = { head: 0.92, legs: 0.95, torso: 0.85, slim: 0.8, hand: 0.8 };
const GOLD = '#f5c542';

// Пабло: плотный, тёмные кудри, усы, серо-бежевая рубашка с коротким рукавом и карманами, джинсы
const PABLO = { shirt: '#c9c0aa', pants: '#3a4660', skin: '#c99c78', hair: '#1c1410', beard: false, moustache: true, curls: true, pockets: true, collar: true, slim: 1.02, frown: 0.12, iris: '#2a1a10' };
// Мёрфи: худой блондин с усами, голубая рубашка, кобура
const MURPHY = { shirt: '#9ab8cc', pants: '#5a4e40', skin: '#e2b08a', hair: '#c8a060', beard: false, moustache: true, iris: '#4f7aa8', collar: true, holster: true, slim: 0.82, frown: 0.3 };
// Пенья: тёмные волосы, усы, кожаная куртка
const PENA = { shirt: '#e8dcc4', pants: '#2a2e38', skin: '#c08a62', hair: '#1a1410', beard: false, moustache: true, leather: '#5a3a22', frown: 0.35 };
// полицейский: оливковая форма, фуражка
const COP = { shirt: '#5a6a42', pants: '#4a5838', skin: '#b98260', hair: '#1a1410', beard: false, moustache: true, cap: '#3a4628', collar: true, belt: true, frown: 0.2 };
// Роберто, брат: пожилой, очки, седина, светлая рубашка
const ROB = { shirt: '#e8e2d2', pants: '#4a4a52', skin: '#c49a7a', hair: '#9a948c', beard: false, glasses: true, collar: true, frown: 0.55, slim: 0.92 };
// семья у телевизора
const MOM = { shirt: '#c8506a', pants: '#3a3040', skin: '#c48c66', hair: '#2a1a12', beard: false, longHair: true, frown: 0.2, worried: true };
const DAD = { shirt: '#e8d8b0', pants: '#4a4038', skin: '#b98260', hair: '#1c1612', beard: false, moustache: true, collar: true, frown: 0.3 };
const KIDS = [
  { ...KID, shirt: '#f0b83a', pants: '#30425e', skin: '#c48c66', hair: '#1a1410', beard: false, smile: true, frown: -0.1 },
  { ...KID, shirt: '#3a9a8a', pants: '#30425e', skin: '#bd8762', hair: '#2a1a12', beard: false, smile: true, frown: -0.1, longHair: true },
  { ...KID, shirt: '#e85a4a', pants: '#4a3a2a', skin: '#a8724e', hair: '#1a1410', beard: false, smile: true, frown: -0.1 },
];
const SICARIO = { shirt: '#2a2a30', pants: '#1e2028', skin: '#a8724e', hair: '#141010', beard: false, frown: 0.5, squint: true };

const D = 4 / 30; // AUDIO_DELAY
const at = (w) => D + w;
const io = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const blink = (t, ph = 0) => ((t + ph) % 3.7) < 0.13;
const topShade = (h = 900, a = 0.55) => `<rect x="-400" y="-300" width="1880" height="${h + 300}" fill="${grad([[0, '#000', a], [0.6, '#000', a * 0.4], [1, '#000', 0]])}"/>`;
const grade = (c, op) => `<rect x="-400" y="-400" width="1880" height="2720" fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;
const camG = (cam, els, op = 1) => `<g opacity="${op}" transform="translate(${540 + (cam.x || 0)} ${960 + (cam.y || 0)}) scale(${cam.z || 1}) translate(-540 -960)">${els.join('\n')}</g>`;
const floorShadow = (x, y, w, op = 0.4) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.16}" fill="#000" opacity="${op}"/>`;
const par = (dx, dy, svg) => `<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})">${svg}</g>`;

// ---------- персонажи ----------
function geo(x, y, s, o = {}) {
  const p = { ...PROPS, ...o };
  const hs = s * p.head, hr = 90 * hs;
  const pose = o.pose || 'stand';
  const legH = (pose === 'crouch' ? 90 : pose === 'sit' ? 0 : 210) * p.legs;
  const ty = y - legH * s, top = ty - 210 * s * p.torso;
  return { hs, hr, top, ty, legH, headY: top - hr * 0.8 + (o.nod || 0) * 6 * hs, sl: p.slim ?? 1, sy: top + 40 * s };
}
function dress(x, y, s, o) {
  const { hr, hs, top, ty, headY } = geo(x, y, s, o);
  const sk = o.skin, ey = headY + 2 * hs;
  let b = '', front = '';
  if (o.collar) b += [-1, 1].map((sd) => `<path d="M${x + sd * 4 * s},${top + 2 * s} L${x + sd * 62 * s},${top - 4 * s} L${x + sd * 46 * s},${top + 58 * s} Z" fill="${shade(o.shirt, 0.12)}" stroke="${shade(o.shirt, -0.25)}" stroke-width="${2 * s}"/>`).join('') + `<path d="M${x - 14 * s},${top + 2 * s} L${x},${top + 56 * s} L${x + 14 * s},${top + 2 * s} Z" fill="${sk}"/>`;
  if (o.pockets) {
    b += [-1, 1].map((sd) => `<rect x="${x + sd * 52 * s - 28 * s}" y="${top + 80 * s}" width="${56 * s}" height="${58 * s}" rx="${4 * s}" fill="none" stroke="${shade(o.shirt, -0.22)}" stroke-width="${3 * s}"/><path d="M${x + sd * 52 * s - 30 * s},${top + 80 * s} L${x + sd * 52 * s + 30 * s},${top + 80 * s} L${x + sd * 52 * s + 28 * s},${top + 98 * s} L${x + sd * 52 * s - 28 * s},${top + 98 * s} Z" fill="${shade(o.shirt, -0.06)}" stroke="${shade(o.shirt, -0.22)}" stroke-width="${2 * s}"/>`).join('');
    b += [0, 1, 2, 3].map((i) => `<circle cx="${x}" cy="${top + 70 * s + i * 44 * s}" r="${5 * s}" fill="${shade(o.shirt, -0.3)}"/>`).join('');
  }
  if (o.leather) b += [-1, 1].map((sd) => `<path d="M${x + sd * 20 * s},${top} L${x + sd * 104 * s},${top + 26 * s} L${x + sd * 96 * s},${ty + 6 * s} L${x + sd * 30 * s},${ty + 6 * s} Z" fill="${V(o.leather, 0.2, 0.3)}"/><path d="M${x + sd * 20 * s},${top} L${x + sd * 70 * s},${top - 6 * s} L${x + sd * 40 * s},${top + 80 * s} Z" fill="${shade(o.leather, 0.12)}"/>`).join('');
  if (o.belt || o.holster) b += `<rect x="${x - 98 * s}" y="${ty - 18 * s}" width="${196 * s}" height="${18 * s}" fill="#2a1e16"/><rect x="${x - 14 * s}" y="${ty - 20 * s}" width="${28 * s}" height="${22 * s}" rx="${3 * s}" fill="#c8b070"/>`;
  if (o.holster) b += `<path d="M${x + 70 * s},${ty - 10 * s} l${26 * s},0 l${4 * s},${70 * s} l${-30 * s},${6 * s} Z" fill="#3a2414"/><rect x="${x + 72 * s}" y="${ty - 30 * s}" width="${22 * s}" height="${26 * s}" rx="${4 * s}" fill="#1a1a1c"/>`;
  // кудри поверх волос
  if (o.curls) {
    reseed(77);
    for (let i = 0; i < 11; i++) { const a = Math.PI * (1.08 + i * 0.084), cx = x + Math.cos(a) * hr * 0.9, cy = headY - 14 * hs + Math.sin(a) * hr * 0.86; front += `<circle cx="${cx}" cy="${cy}" r="${hr * (0.24 + rnd() * 0.06)}" fill="${shade(o.hair, 0.06 * (i % 2))}"/>`; }
    front += `<path d="M${x - hr * 0.7},${headY - hr * 0.55} q${hr * 0.25},${-hr * 0.3} ${hr * 0.5},0 q${hr * 0.25},${-hr * 0.32} ${hr * 0.5},0 q${hr * 0.22},${-hr * 0.3} ${hr * 0.45},0" stroke="${shade(o.hair, 0.15)}" stroke-width="${6 * hs}" fill="none" stroke-linecap="round"/>`;
  }
  if (o.glasses) front += [-1, 1].map((sd) => `<rect x="${x + sd * 34 * hs - 25 * hs}" y="${ey - 20 * hs}" width="${50 * hs}" height="${40 * hs}" rx="${10 * hs}" fill="#cfe0f0" fill-opacity="0.18" stroke="#2a2420" stroke-width="${5 * hs}"/>`).join('') + `<path d="M${x - 9 * hs},${ey - 4 * hs} L${x + 9 * hs},${ey - 4 * hs}" stroke="#2a2420" stroke-width="${5 * hs}"/>`;
  if (o.sweat) front += [[-58, -30], [62, -10], [-66, 20]].map(([dx, dy], i) => `<path d="M${x + dx * hs},${ey + dy * hs + o.sweat * (i + 1) * 6 * hs} q${-6 * hs},${12 * hs} 0,${16 * hs} q${6 * hs},${-4 * hs} 0,${-16 * hs} Z" fill="#dff4ff" opacity="0.85"/>`).join('');
  if (o.smirk) front += `<path d="M${x - 22 * hs},${ey + 58 * hs} Q${x + 4 * hs},${ey + 66 * hs} ${x + 28 * hs},${ey + 50 * hs}" stroke="#7a2a24" stroke-width="${6 * hs}" fill="none" stroke-linecap="round"/>`;
  return { b, front };
}
function man(x, y, s, o) {
  const { b, front } = dress(x, y, s, o);
  const body = person(x, y, s, { ...o, overlay: b, smile: o.smirk ? false : o.smile });
  if (!front) return body;
  const sl = o.slim ?? PROPS.slim;
  const tr = [o.lean ? `rotate(${o.lean} ${x} ${y})` : '', o.rot ? `rotate(${o.rot} ${o.rx ?? x} ${o.ry ?? y})` : ''].filter(Boolean).join(' ');
  return `${body}<g${tr ? ` transform="${tr}"` : ''}>${front}</g>`;
}
// рука от плеча к точке
function armTo(x, y, s, o, side, px, py) {
  const g = geo(x, y, s, o), sx = x + side * 100 * s * g.sl;
  return `<g filter="url(#soft)"><path d="M${sx},${g.sy} Q${lerp(sx, px, 0.5) + side * 40 * s},${lerp(g.sy, py, 0.7)} ${px},${py}" stroke="${V(o.shirt, 0.25, 0.2)}" stroke-width="${58 * s * g.sl}" fill="none" stroke-linecap="round"/><circle cx="${px}" cy="${py}" r="${27 * s * (o.hand ?? PROPS.hand)}" fill="${R(o.skin)}"/></g>`;
}

// ---------- окружение ----------
function sky(c0, c1, c2, c3) { return `<rect x="-400" y="-300" width="1880" height="2600" fill="${grad([[0, c0], [0.4, c1], [0.62, c2], [1, c3 || c2]])}"/>`; }
function clouds(t, y, c, op, n = 8, sd = 5) { reseed(sd); let g = ''; for (let i = 0; i < n; i++) { const x = ((rnd() * 1500 + t * (8 + rnd() * 10)) % 1700) - 300, yy = y + rnd() * 240, w = 140 + rnd() * 200; g += `<ellipse cx="${x}" cy="${yy}" rx="${w}" ry="${w * 0.28}" fill="${c}" opacity="${op}"/><ellipse cx="${x + w * 0.3}" cy="${yy - w * 0.12}" rx="${w * 0.5}" ry="${w * 0.24}" fill="${c}" opacity="${op}"/>`; } return g; }
// зелёные Анды
function hills(y, c, amp = 120, sd = 3, op = 1) { reseed(sd); let d = `M-400,${y}`; for (let x = -400; x <= 1480; x += 120) d += ` Q${x + 60},${y - amp * (0.4 + rnd() * 0.8)} ${x + 120},${y - amp * rnd() * 0.5}`; return `<path d="${d} L1480,2400 L-400,2400 Z" fill="${c}" opacity="${op}"/>`; }
// Медельин: кирпичные дома по склонам; night — огни окон
function city(y0, band, sc, n, sd, night = false, lit = 1) {
  reseed(sd);
  const pal = night ? ['#1c1a24', '#221e2a', '#1a1e26'] : ['#b8573a', '#c8683e', '#a84a32', '#d88a5a', '#e8d8c0', '#c87a4a'];
  let g = '';
  const items = [];
  for (let i = 0; i < n; i++) items.push([rnd() * 1500 - 210, y0 + rnd() * band, (30 + rnd() * 40) * sc, (22 + rnd() * 30) * sc, pal[Math.floor(rnd() * pal.length)], rnd(), rnd()]);
  items.sort((a, b) => a[1] - b[1]);
  for (const [x, y, w, h, c, r, r2] of items) {
    g += `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${c}"/><rect x="${x - 2 * sc}" y="${y - h - 4 * sc}" width="${w + 4 * sc}" height="${5 * sc}" fill="${night ? '#121018' : shade(c, -0.3)}"/>`;
    if (night) { if (r < 0.6) g += `<rect x="${x + w * 0.25}" y="${y - h * 0.7}" width="${w * 0.22}" height="${h * 0.3}" fill="${r2 < 0.5 ? '#ffc870' : '#ffe2a0'}" opacity="${0.9 * lit}"/>`; if (r > 0.75) g += `<rect x="${x + w * 0.6}" y="${y - h * 0.65}" width="${w * 0.18}" height="${h * 0.26}" fill="#ffd890" opacity="${0.8 * lit}"/>`; }
    else g += `<rect x="${x + w * 0.3}" y="${y - h * 0.7}" width="${w * 0.2}" height="${h * 0.3}" fill="${shade(c, -0.45)}"/>`;
  }
  return g;
}
function palm(x, y, s, t, ph = 0, c = '#2a5a3a') {
  const sw = wave(t, 0.25, ph) * 4;
  let g = `<path d="M${x},${y} Q${x + 30 * s},${y - 260 * s} ${x + 10 * s},${y - 520 * s}" stroke="#6a5038" stroke-width="${22 * s}" fill="none"/>`;
  for (let i = 0; i < 7; i++) { const a = (-160 + i * 50 + sw) * Math.PI / 180, ex = x + 10 * s + Math.cos(a) * 230 * s, ey = y - 520 * s + Math.sin(a) * 120 * s + 60 * s; g += `<path d="M${x + 10 * s},${y - 520 * s} Q${lerp(x + 10 * s, ex, 0.5)},${y - 600 * s} ${ex},${ey}" stroke="${c}" stroke-width="${26 * s}" fill="none" stroke-linecap="round"/>`; }
  return g;
}
function bougainvillea(x, y, r, sd) { reseed(sd); let g = ''; for (let i = 0; i < 16; i++) g += `<circle cx="${x + (rnd() - 0.5) * r * 2}" cy="${y + (rnd() - 0.5) * r}" r="${r * (0.12 + rnd() * 0.14)}" fill="${rnd() < 0.7 ? '#e0408a' : '#3a7a3a'}" opacity="0.92"/>`; return g; }
function poles(pts, c = '#2a2018') {
  let g = '';
  pts.forEach(([x, y, h]) => g += `<rect x="${x - 6}" y="${y - h}" width="12" height="${h}" fill="${c}"/><rect x="${x - 40}" y="${y - h + 14}" width="80" height="8" fill="${c}"/>`);
  for (let i = 0; i < pts.length - 1; i++) { const [x0, y0, h0] = pts[i], [x1, y1, h1] = pts[i + 1]; [-30, 30].forEach((dx) => g += `<path d="M${x0 + dx},${y0 - h0 + 18} Q${(x0 + x1) / 2},${(y0 - h0 + y1 - h1) / 2 + 60} ${x1 + dx},${y1 - h1 + 18}" stroke="${c}" stroke-width="3" fill="none"/>`); }
  return g;
}
// пачка денег в бумажной ленте
function stack(x, y, w, h, n = 1, band = GOLD) {
  let g = '';
  for (let i = 0; i < n; i++) { const yy = y - i * h; g += `<rect x="${x - w / 2}" y="${yy - h}" width="${w}" height="${h}" rx="${h * 0.12}" fill="${V('#6f9a62', 0.2, 0.3)}" stroke="#3a5a34" stroke-width="${Math.max(1, h * 0.04)}"/><rect x="${x - w * 0.12}" y="${yy - h}" width="${w * 0.24}" height="${h}" fill="${band}"/><path d="M${x - w / 2 + 4},${yy - h * 0.5} L${x - w * 0.16},${yy - h * 0.5} M${x + w * 0.16},${yy - h * 0.5} L${x + w / 2 - 4},${yy - h * 0.5}" stroke="#a8c89a" stroke-width="${Math.max(1, h * 0.05)}" opacity="0.6"/>`; }
  return g;
}
function moneyWall(x0, x1, y0, y1, w = 70, h = 26) { let g = ''; reseed(9); for (let y = y1; y > y0; y -= h) { const off = ((y1 - y) / h) % 2 ? w / 2 : 0; for (let x = x0 - off; x < x1; x += w + 4) if (rnd() > 0.04) g += stack(x + w / 2, y, w, h, 1, rnd() > 0.5 ? GOLD : '#e8e0c8'); } return g; }
function bullet(x, y, s, rot = 0) { return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" filter="url(#soft)"><rect x="-14" y="-10" width="28" height="56" rx="3" fill="${V('#d8a848', 0.4, 0.3)}"/><path d="M-14,-10 Q-14,-52 0,-62 Q14,-52 14,-10 Z" fill="${V('#b8743a', 0.4, 0.3)}"/><rect x="-16" y="40" width="32" height="8" fill="#a8782a"/><rect x="-8" y="-4" width="5" height="40" fill="#fff" opacity="0.35"/></g>`; }
function bigHand(x, y, s, rot = 0, sleeve = '#c9c0aa', skin = '#c99c78') {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" filter="url(#soft)"><rect x="-500" y="-58" width="470" height="116" rx="50" fill="${V(sleeve, 0.2, 0.25)}"/><rect x="-60" y="-62" width="40" height="124" rx="14" fill="${shade(sleeve, -0.15)}"/><ellipse cx="40" cy="0" rx="86" ry="62" fill="${R(skin, 0.15, 0.2)}"/>${[-36, -12, 12, 36].map((dy) => `<rect x="70" y="${dy - 12}" width="90" height="24" rx="12" fill="${R(skin, 0.1, 0.2)}"/>`).join('')}<ellipse cx="20" cy="-54" rx="44" ry="20" fill="${R(skin, 0.1, 0.2)}" transform="rotate(-20 20 -54)"/><rect x="-6" y="-66" width="40" height="18" rx="6" fill="${GOLD}" opacity="0.9"/></g>`;
}
function desk(y, c = '#5a3420', h = 520) { return `<rect x="-400" y="${y}" width="1880" height="${h}" fill="${V(c, 0.2, 0.4)}"/><rect x="-400" y="${y}" width="1880" height="16" fill="${shade(c, 0.3)}"/>`; }
// авиалайнер сбоку с трапом
function airliner(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#soft)"><path d="M-900,-160 Q-880,-300 -600,-300 L700,-300 Q940,-300 1000,-200 Q1010,-120 900,-80 L-760,-80 Q-900,-90 -900,-160 Z" fill="${V('#f2efe8', 0.1, 0.3)}"/><rect x="-900" y="-200" width="1880" height="26" fill="#2a6a8a"/><rect x="-900" y="-174" width="1880" height="10" fill="${GOLD}"/>${[...Array(26)].map((_, i) => `<rect x="${-760 + i * 58}" y="-262" width="26" height="34" rx="10" fill="#1e2a36"/>`).join('')}<path d="M-860,-300 L-980,-560 L-860,-560 L-700,-300 Z" fill="${V('#2a6a8a', 0.2, 0.3)}"/><path d="M-200,-110 L-500,40 L-380,40 L40,-110 Z" fill="${V('#d8d4cc', 0.15, 0.3)}"/><ellipse cx="-260" cy="-40" rx="120" ry="48" fill="${V('#c8c4bc', 0.2, 0.3)}"/><rect x="300" y="-290" width="90" height="190" rx="8" fill="#e2ded4" stroke="#9a968c" stroke-width="5"/><rect x="306" y="-284" width="78" height="178" rx="6" fill="#1e2a36"/><circle cx="-500" cy="-40" r="34" fill="#222"/><circle cx="740" cy="-40" r="30" fill="#222"/></g>`;
}
function airstair(x0, y0, x1, y1) {
  // трап от двери (x0,y0) вниз к земле (x1,y1): ступени, перила, колёса у основания
  const n = 14; let g = `<g filter="url(#soft)"><path d="M${x0},${y0 + 10} L${x1},${y1} L${x1 + 30},${y1 + 50} L${x0 + 40},${y0 + 60} Z" fill="${V('#c8c4bc', 0.2, 0.35)}"/>`;
  for (let i = 0; i <= n; i++) { const k = i / n; g += `<rect x="${lerp(x0, x1, k) - 10}" y="${lerp(y0, y1, k) - 4}" width="70" height="8" fill="#8a867c"/>`; }
  g += `<path d="M${x0 + 10},${y0 - 110} L${x1 - 10},${y1 - 110}" stroke="#e8e4dc" stroke-width="10" stroke-linecap="round"/><path d="M${x1 - 10},${y1 - 110} L${x1 - 10},${y1}" stroke="#e8e4dc" stroke-width="8"/>`;
  g += `<rect x="${x1 - 40}" y="${y1 + 40}" width="${x0 - x1 + 80}" height="26" fill="#6a665c"/><circle cx="${x1}" cy="${y1 + 76}" r="18" fill="#222"/><circle cx="${x0}" cy="${y1 + 76}" r="18" fill="#222"/></g>`;
  return g;
}
function barrier(x, y, s, open = 0) { return `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#soft)"><rect x="-30" y="-180" width="60" height="180" fill="${V('#3a3e44', 0.2, 0.3)}"/><g transform="rotate(${-70 * open} 0 -150)"><rect x="0" y="-166" width="620" height="32" rx="10" fill="#f0ece2"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${40 + i * 120}" y="-166" width="60" height="32" fill="#d83a2a"/>`).join('')}</g></g>`; }
function envelope(x, y, s, rot = 0) { return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="-60" y="-38" width="120" height="76" rx="4" fill="${V('#e8dcb8', 0.2, 0.2)}"/><path d="M-60,-38 L0,8 L60,-38" stroke="#b8a878" stroke-width="4" fill="none"/>${stack(0, -30, 90, 14, 1)}</g>`; }
// пробковая доска с фото и нитками
function photo(x, y, w, rot, who, pin = '#d03030') {
  const h = w * 1.22, sk = who.skin, hc = who.hair, r = w * 0.2;
  return `<g transform="translate(${x} ${y}) rotate(${rot})" filter="url(#soft)"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="#f4f0e6"/><rect x="${-w * 0.42}" y="${-h * 0.44}" width="${w * 0.84}" height="${h * 0.7}" fill="#8a8a84"/><path d="M${-w * 0.36},${h * 0.26} Q0,${-r * 0.2} ${w * 0.36},${h * 0.26} Z" fill="${who.shirt}"/><ellipse cx="0" cy="${-h * 0.12}" rx="${r}" ry="${r * 1.1}" fill="${sk}"/><path d="M${-r * 1.1},${-h * 0.12} Q0,${-h * 0.12 - r * 1.8} ${r * 1.1},${-h * 0.12} Q0,${-h * 0.12 - r * 0.7} ${-r * 1.1},${-h * 0.12} Z" fill="${hc}"/>${who.moustache ? `<path d="M${-r * 0.45},${-h * 0.12 + r * 0.5} Q0,${-h * 0.12 + r * 0.3} ${r * 0.45},${-h * 0.12 + r * 0.5}" stroke="${hc}" stroke-width="${r * 0.22}" fill="none"/>` : ''}<circle cx="${-r * 0.35}" cy="${-h * 0.14}" r="${r * 0.1}" fill="#1a1410"/><circle cx="${r * 0.35}" cy="${-h * 0.14}" r="${r * 0.1}" fill="#1a1410"/><circle cx="0" cy="${-h / 2 + 6}" r="${w * 0.06}" fill="${pin}"/>${who.label ? `<text x="0" y="${h * 0.42}" text-anchor="middle" font-family="Courier New,monospace" font-weight="700" font-size="${w * 0.12}" fill="#2a2420">${who.label}</text>` : ''}</g>`;
}
function motorbike(x, y, s, t = 0) {
  return `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#soft)"><circle cx="-170" cy="-60" r="62" fill="#141414"/><circle cx="-170" cy="-60" r="26" fill="#7a7a7a"/><circle cx="190" cy="-60" r="62" fill="#141414"/><circle cx="190" cy="-60" r="26" fill="#7a7a7a"/><path d="M-170,-60 L-40,-170 L120,-170 L190,-60" stroke="#3a3a40" stroke-width="18" fill="none"/><path d="M-90,-200 Q20,-250 120,-200 L120,-160 L-90,-160 Z" fill="${V('#8a1e1e', 0.3, 0.3)}"/><rect x="-150" y="-210" width="120" height="30" rx="12" fill="#1a1a1a"/><path d="M150,-170 L200,-260 L240,-262" stroke="#2a2a2e" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="230" cy="-210" r="22" fill="#fff4c0"/>${glow(260, -210, 160, '#fff4c0', 0.35)}</g>`;
}
function house(x, y, w, h, lit = 1, c = '#c8683e') {
  return `<g filter="url(#soft)"><rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${V(c, 0.1, 0.4)}"/><path d="M${x - 30},${y - h} L${x + w / 2},${y - h - 160} L${x + w + 30},${y - h} Z" fill="${V('#7a3424', 0.2, 0.3)}"/><rect x="${x + w * 0.12}" y="${y - h * 0.78}" width="${w * 0.42}" height="${h * 0.42}" fill="${grad([[0, '#ffe0a0'], [1, '#e8a050']])}" opacity="${lit}"/><rect x="${x + w * 0.12}" y="${y - h * 0.78}" width="${w * 0.42}" height="${h * 0.42}" fill="none" stroke="#3a2418" stroke-width="10"/><path d="M${x + w * 0.33},${y - h * 0.78} L${x + w * 0.33},${y - h * 0.36} M${x + w * 0.12},${y - h * 0.57} L${x + w * 0.54},${y - h * 0.57}" stroke="#3a2418" stroke-width="6"/><rect x="${x + w * 0.66}" y="${y - h * 0.62}" width="${w * 0.24}" height="${h * 0.62}" fill="#3a2418"/><circle cx="${x + w * 0.85}" cy="${y - h * 0.3}" r="6" fill="${GOLD}"/>${glow(x + w * 0.33, y - h * 0.57, w * 0.6, '#ffc870', 0.4 * lit)}</g>`;
}
function silhouetteWoman(x, y, s, c = '#3a2418') { return `<g opacity="0.85"><ellipse cx="${x}" cy="${y - 150 * s}" rx="${34 * s}" ry="${40 * s}" fill="${c}"/><path d="M${x - 40 * s},${y - 160 * s} Q${x},${y - 230 * s} ${x + 40 * s},${y - 160 * s} L${x + 46 * s},${y - 90 * s} L${x - 46 * s},${y - 90 * s} Z" fill="${c}"/><path d="M${x - 70 * s},${y} L${x - 60 * s},${y - 110 * s} Q${x},${y - 130 * s} ${x + 60 * s},${y - 110 * s} L${x + 70 * s},${y} Z" fill="${c}"/></g>`; }
function policeCar(x, y, s, t, ph = 0) {
  const k = 0.5 + 0.5 * Math.sin(t * 7 + ph); // плавное чередование, без мигания
  return `${glow(x - 40 * s, y - 230 * s, 520 * s, '#ff3040', 0.38 * k)}${glow(x + 40 * s, y - 230 * s, 520 * s, '#3060ff', 0.38 * (1 - k))}<g transform="translate(${x} ${y}) scale(${s})" filter="url(#soft)"><rect x="-280" y="-130" width="560" height="110" rx="30" fill="${V('#eceae4', 0.15, 0.35)}"/><path d="M-170,-130 L-120,-210 L130,-210 L190,-130 Z" fill="${V('#2a5a3a', 0.2, 0.3)}"/><path d="M-150,-135 L-110,-198 L-10,-198 L-10,-135 Z M10,-135 L10,-198 L120,-198 L165,-135 Z" fill="#1a2430" opacity="0.9"/><rect x="-280" y="-90" width="560" height="34" fill="#2a5a3a"/><text x="0" y="-64" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="30" fill="#eceae4">POLICÍA</text><rect x="-70" y="-232" width="70" height="24" rx="6" fill="#ff4050" opacity="${0.4 + 0.6 * k}"/><rect x="0" y="-232" width="70" height="24" rx="6" fill="#4070ff" opacity="${0.4 + 0.6 * (1 - k)}"/><circle cx="-170" cy="-20" r="54" fill="#141414"/><circle cx="170" cy="-20" r="54" fill="#141414"/><circle cx="-170" cy="-20" r="22" fill="#8a8a8a"/><circle cx="170" cy="-20" r="22" fill="#8a8a8a"/></g>`;
}
function heli(x, y, s, t, beam = 1) {
  const bl = 260 * Math.abs(Math.cos(t * 9));
  return `<path d="M${x - 20 * s},${y + 30 * s} L${x - 420 * s},${y + 1400 * s} L${x + 300 * s},${y + 1400 * s} Z" fill="#fff8d8" opacity="${0.13 * beam}"/><g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="150" ry="70" fill="#14181c"/><rect x="100" y="-24" width="300" height="30" rx="14" fill="#14181c"/><path d="M380,-24 L420,-90 L440,-90 L420,0 Z" fill="#14181c"/><rect x="-${bl}" y="-86" width="${bl * 2}" height="10" rx="5" fill="#2a3036"/><rect x="-6" y="-86" width="12" height="20" fill="#14181c"/><path d="M-110,60 L110,60 M-70,60 L-80,80 M70,60 L80,80" stroke="#14181c" stroke-width="10"/><circle cx="-40" cy="44" r="14" fill="#fff8d8"/></g>`;
}
function armored(x, y, s) { return `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#soft)"><path d="M-320,-60 L-300,-260 L180,-260 L300,-160 L320,-60 Z" fill="${V('#4a5038', 0.2, 0.35)}"/>${[-200, -40, 120].map((x2) => `<rect x="${x2}" y="-230" width="90" height="50" rx="6" fill="#141818"/>`).join('')}<rect x="-80" y="-300" width="140" height="44" rx="10" fill="#3a402c"/>${[-220, 0, 220].map((x2) => `<circle cx="${x2}" cy="-40" r="58" fill="#141414"/><circle cx="${x2}" cy="-40" r="22" fill="#5a5a5a"/>`).join('')}</g>`; }
function puddle(x, y, w, inner) { const id = 'pd' + Math.round(x) + Math.round(y); def(`<clipPath id="${id}"><ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.18}"/></clipPath>`); return `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.18}" fill="#141a24"/><g clip-path="url(#${id})" opacity="0.55">${inner}</g>`; }
function sofa(x, y, w, c = '#7a5a3a') { return `<g filter="url(#soft)"><rect x="${x - w / 2}" y="${y - 330}" width="${w}" height="200" rx="40" fill="${V(c, 0.2, 0.3)}"/><rect x="${x - w / 2 - 50}" y="${y - 220}" width="90" height="200" rx="30" fill="${V(shade(c, 0.05), 0.2, 0.3)}"/><rect x="${x + w / 2 - 40}" y="${y - 220}" width="90" height="200" rx="30" fill="${V(shade(c, 0.05), 0.2, 0.3)}"/><rect x="${x - w / 2}" y="${y - 150}" width="${w}" height="110" rx="20" fill="${V(shade(c, 0.1), 0.2, 0.3)}"/><rect x="${x - w / 2}" y="${y - 50}" width="${w}" height="30" fill="${shade(c, -0.3)}"/><rect x="${x - w / 2 + 10}" y="${y - 20}" width="24" height="20" fill="#2a1a10"/><rect x="${x + w / 2 - 34}" y="${y - 20}" width="24" height="20" fill="#2a1a10"/></g>`; }
// ламповый телевизор; screen — содержимое экрана в координатах (0..w, 0..h)
function tv(x, y, w, h, screen, t, brand = false) {
  const id = 'tvc' + Math.round(x);
  def(`<clipPath id="${id}"><rect x="${x + 40}" y="${y + 40}" width="${w - 220}" height="${h - 80}" rx="40"/></clipPath>`);
  let g = `<g filter="url(#soft)"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="30" fill="${V('#6a4428', 0.25, 0.35)}"/><rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h - 12}" rx="26" fill="none" stroke="#8a5a34" stroke-width="4"/>`;
  g += `<rect x="${x + 30}" y="${y + 30}" width="${w - 200}" height="${h - 60}" rx="46" fill="#14161a"/>`;
  g += `<g clip-path="url(#${id})"><g transform="translate(${x + 40} ${y + 40})">${screen}</g>`;
  for (let i = 0; i < (h - 80) / 6; i++) g += `<rect x="${x + 40}" y="${y + 40 + i * 6}" width="${w - 220}" height="2" fill="#000" opacity="0.18"/>`;
  g += `<rect x="${x + 40}" y="${y + 40 + ((t * 120) % (h - 80))}" width="${w - 220}" height="26" fill="#fff" opacity="0.06"/></g>`;
  g += `<path d="M${x + 60},${y + 60} Q${x + 120},${y + 46} ${x + 200},${y + 56}" stroke="#fff" stroke-width="10" opacity="0.12" fill="none" stroke-linecap="round"/>`;
  // панель справа: ручки и решётка динамика
  const px = x + w - 150;
  g += `<rect x="${px}" y="${y + 40}" width="120" height="${h - 80}" rx="10" fill="${V('#3a2a1c', 0.15, 0.3)}"/>${[0, 1].map((i) => `<circle cx="${px + 60}" cy="${y + 110 + i * 110}" r="34" fill="${R('#c8b890', 0.3, 0.3)}"/><rect x="${px + 56}" y="${y + 80 + i * 110}" width="8" height="30" fill="#3a2a1c"/>`).join('')}${[...Array(6)].map((_, i) => `<rect x="${px + 20}" y="${y + 300 + i * 22}" width="80" height="8" rx="4" fill="#1a120c"/>`).join('')}`;
  if (brand) g += `<rect x="${x + w - 140}" y="${y + h - 34}" width="100" height="14" rx="3" fill="#8a6a44" opacity="0.7"/><text x="${x + w - 90}" y="${y + h - 23}" text-anchor="middle" font-family="Arial,Helvetica" font-weight="700" font-size="10" fill="#d8c8a0" opacity="0.85">kinoplot.film</text>`;
  g += `<rect x="${x + 80}" y="${y + h}" width="30" height="60" fill="#3a2a1c"/><rect x="${x + w - 110}" y="${y + h}" width="30" height="60" fill="#3a2a1c"/></g>`;
  return g;
}
// чёрно-белая «хроника»: трибуна, толпа, полицейские, логотип канала
function newsreel(w, h, t, k) {
  let g = `<rect width="${w}" height="${h}" fill="${grad([[0, '#8a8a86'], [1, '#3a3a38']])}"/>`;
  g += `<rect x="0" y="${h * 0.62}" width="${w}" height="${h * 0.38}" fill="#2a2a28"/>`;
  g += `<g transform="translate(${-k * 60} 0)">`;
  // трибуна с человеком (условный Пабло, серым)
  g += `<rect x="${w * 0.4}" y="${h * 0.5}" width="${w * 0.22}" height="${h * 0.3}" fill="#5a5a56"/><rect x="${w * 0.38}" y="${h * 0.48}" width="${w * 0.26}" height="${h * 0.04}" fill="#6a6a66"/>`;
  g += person(w * 0.51, h * 0.74, 0.3, { ...PABLO, shirt: '#b8b8b2', pants: '#4a4a48', skin: '#a8a8a2', hair: '#1a1a1a', arms: (Math.floor(t * 1.5) % 2) ? 'raise' : 'point', blink: blink(t), sil: null });
  g += `<rect x="${w * 0.49}" y="${h * 0.44}" width="8" height="${h * 0.1}" fill="#1a1a1a"/><circle cx="${w * 0.495}" cy="${h * 0.44}" r="10" fill="#1a1a1a"/>`;
  reseed(13);
  for (let i = 0; i < 16; i++) { const cx = rnd() * w * 1.1, cy = h * 0.82 + rnd() * h * 0.18, r = 26 + rnd() * 10, up = (i % 3 === 0) ? Math.abs(wave(t, 1.2, i)) : 0; g += `<ellipse cx="${cx}" cy="${cy + r * 1.6}" rx="${r * 1.4}" ry="${r * 1.4}" fill="#1e1e1c"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#2a2a28"/>${up > 0.2 ? `<rect x="${cx + r}" y="${cy - r * 2 * up}" width="12" height="${r * 2 * up}" fill="#2a2a28"/>` : ''}`; }
  g += `</g>`;
  // шум
  reseed(Math.floor(t * 12) + 3);
  for (let i = 0; i < 90; i++) g += `<rect x="${rnd() * w}" y="${rnd() * h}" width="${2 + rnd() * 4}" height="2" fill="${rnd() > 0.5 ? '#fff' : '#000'}" opacity="${0.25 + rnd() * 0.3}"/>`;
  g += `<rect x="20" y="20" width="150" height="46" rx="4" fill="#c82a24" opacity="0.9"/><text x="95" y="53" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="28" fill="#fff">EN VIVO</text>`;
  g += `<rect x="0" y="${h - 74}" width="${w}" height="54" fill="#111" opacity="0.75"/><text x="24" y="${h - 36}" font-family="Arial,Helvetica" font-weight="700" font-size="30" fill="#e8e8e2">MEDELLÍN · 1984</text>`;
  return `<g style="filter:grayscale(1)">${g}</g>`;
}
function armchair(x, y, s, c = '#6a2a24') { return `<g filter="url(#soft)" transform="translate(${x} ${y}) scale(${s})"><rect x="-180" y="-520" width="360" height="380" rx="60" fill="${V(c, 0.2, 0.35)}"/><rect x="-230" y="-260" width="90" height="230" rx="34" fill="${V(shade(c, 0.06), 0.2, 0.3)}"/><rect x="140" y="-260" width="90" height="230" rx="34" fill="${V(shade(c, 0.06), 0.2, 0.3)}"/><rect x="-150" y="-170" width="300" height="110" rx="20" fill="${V(shade(c, 0.12), 0.2, 0.3)}"/><rect x="-200" y="-40" width="400" height="30" fill="${shade(c, -0.35)}"/><rect x="-190" y="-12" width="26" height="12" fill="#2a1a10"/><rect x="164" y="-12" width="26" height="12" fill="#2a1a10"/></g>`; }
function newspaper(x, y, s, rot = 0) { return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" filter="url(#soft)"><rect x="-190" y="-130" width="380" height="260" fill="#ece6d6"/><text x="0" y="-86" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="40" fill="#1a1a1a">EL DIARIO</text><rect x="-170" y="-70" width="340" height="4" fill="#1a1a1a"/><text x="0" y="-26" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="34" fill="#1a1a1a">NARCOS</text><rect x="-170" y="-6" width="150" height="110" fill="#8a8a84"/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="0" y="${-4 + i * 18}" width="170" height="7" fill="#8a8680"/>`).join('')}</g>`; }
function letter(x, y, s, k = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#soft)"><rect x="-330" y="-430" width="660" height="860" fill="${V('#f6f2e8', 0.05, 0.12)}"/><text x="-270" y="-340" font-family="Georgia,serif" font-size="34" font-weight="700" fill="#2a2420">Re: «Narcos», Season 1</text>${[0, 1, 2, 3].map((i) => `<rect x="-270" y="${-290 + i * 34}" width="${i === 3 ? 300 : 540}" height="10" fill="#b8b0a0"/>`).join('')}<text x="0" y="${-50}" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="${92 * (0.85 + 0.15 * k)}" fill="#1e5a2a" opacity="${k}">$1 000 000 000</text><rect x="-280" y="0" width="560" height="6" fill="#c82a24" opacity="${k}"/>${[0, 1, 2].map((i) => `<rect x="-270" y="${60 + i * 34}" width="${i === 2 ? 260 : 540}" height="10" fill="#b8b0a0"/>`).join('')}<path d="M60,300 q40,-60 80,0 t80,0 t70,-20" stroke="#1a2a5a" stroke-width="6" fill="none"/><text x="140" y="360" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="28" fill="#2a2420">R. Escobar</text></g>`;
}
function balcony(x, y, w, c = '#e8e2d2') {
  let g = `<rect x="${x}" y="${y - 10}" width="${w}" height="22" fill="${V(c, 0.3, 0.3)}"/><rect x="${x}" y="${y + 150}" width="${w}" height="18" fill="${shade(c, -0.2)}"/>`;
  for (let i = 0; i <= w / 34; i++) g += `<path d="M${x + i * 34 + 6},${y + 12} q-12,34 0,68 q12,34 0,70" stroke="${shade(c, -0.1)}" stroke-width="14" fill="none"/>`;
  return g + `<rect x="${x - 10}" y="${y + 166}" width="${w + 20}" height="40" fill="${shade(c, -0.35)}"/>`;
}
function sedan(x, y, s, c = '#2a3a4a', lights = 1) { return `${glow(x + 290 * s, y - 70 * s, 260 * s, '#fff2c0', 0.35 * lights)}<g transform="translate(${x} ${y}) scale(${s})" filter="url(#soft)"><rect x="-300" y="-130" width="600" height="100" rx="26" fill="${V(c, 0.2, 0.35)}"/><path d="M-180,-130 L-120,-210 L140,-210 L200,-130 Z" fill="${V(c, 0.25, 0.3)}"/><path d="M-160,-136 L-110,-198 L-10,-198 L-10,-136 Z M10,-136 L10,-198 L130,-198 L180,-136 Z" fill="#1a2430"/><rect x="270" y="-110" width="30" height="24" rx="6" fill="#fff4c0" opacity="${lights}"/><circle cx="-180" cy="-24" r="52" fill="#141414"/><circle cx="180" cy="-24" r="52" fill="#141414"/><circle cx="-180" cy="-24" r="20" fill="#8a8a8a"/><circle cx="180" cy="-24" r="20" fill="#8a8a8a"/></g>`; }

const shots = {
  // 1. Хук. Крупно Пабло анфас за столом, ухмылка, перед ним пачки денег. Плавный отъезд: вся комната виллы
  //    в штабелях денег до потолка, за окном зелёные холмы и кирпичный Медельин. На «Америке» — ухмылка.
  money(t, T) {
    const k = io(t / T), sm = io((t - at(3.9)) / 0.5);
    return {
      cam: { z: lerp(1.38, 1.0, k), y: lerp(-170, 0, k) },
      els: [
        `<rect x="-400" y="-300" width="1880" height="2600" fill="${V('#c8a27a', 0.1, 0.4)}"/>`,
        // окно с видом на холмы
        `<rect x="330" y="460" width="420" height="560" fill="${grad([[0, '#8ac4e0'], [0.6, '#cfe4d8'], [1, '#e8d8a8']])}"/>`,
        `<g clip-path="url(#win1)">${hills(800, '#4a8a4a', 120, 3)}${hills(880, '#3a7a3a', 90, 5)}${city(860, 160, 0.5, 70, 4)}</g>`,
        `<rect x="330" y="460" width="420" height="560" fill="none" stroke="#f0e8d8" stroke-width="24"/><rect x="530" y="460" width="20" height="560" fill="#f0e8d8"/><rect x="330" y="730" width="420" height="16" fill="#f0e8d8"/>`,
        // штабеля денег до потолка слева и справа
        moneyWall(-420, 300, 120, 1500),
        moneyWall(780, 1500, 120, 1500),
        `<rect x="-400" y="1500" width="1880" height="900" fill="${V('#7a4a2a', 0.1, 0.4)}"/>`,
        floorShadow(540, 2150, 360, 0.3),
        man(540, 2160, 1.9, { ...PABLO, arms: 'table', look: lerp(0.15, 0, k), smirk: sm > 0.5, frown: lerp(0.2, 0.05, sm), blink: blink(t, 0.6), nod: wave(t, 0.25) * 0.4 }),
        // стол и деньги на нём
        desk(1660, '#5a3420'),
        stack(260, 1720, 200, 46, 4), stack(470, 1700, 200, 46, 2), stack(700, 1716, 200, 46, 3), stack(880, 1720, 200, 46, 5),
        `<g transform="translate(560 1760) rotate(-6)">${stack(0, 0, 220, 46, 1, '#e8e0c8')}</g>`,
        glow(540, 1000, 600, '#ffd890', 0.18),
        grade('#ffb060', 0.2),
        topShade(760, 0.4),
      ].concat([(def('<clipPath id="win1"><rect x="330" y="460" width="420" height="560"/></clipPath>'), '')]),
    };
  },

  // 2. План 1: новый кирпичный квартал на склоне, дети бегут к Пабло, он машет (на «строит бедным дома»).
  //    На «а полицейским» растворение → план 2: нижний ракурс над столом, рука кладёт пачку денег,
  //    на «пуля» рядом ставит пулю; за столом полицейский в поту.
  barrio(t, T) {
    const cut = at(2.9), mix = io((t - cut) / 0.6);
    const kA = io(t / (cut + 0.6)), run = t * 2.4;
    const A = [
      sky('#6ab0e0', '#a8d0e8', '#f0e0c0'),
      clouds(t, 260, '#fff', 0.7, 6, 2),
      hills(820, '#5a9a5a', 150, 2),
      city(760, 260, 0.7, 120, 3),
      hills(1060, '#4a8a4a', 80, 6),
      // новые дома: ряд кирпичных коробок с белыми окнами
      ...[0, 1, 2, 3, 4].map((i) => `<g filter="url(#soft)"><rect x="${-60 + i * 250}" y="1040" width="230" height="300" fill="${V(i % 2 ? '#c8683e' : '#b8573a', 0.15, 0.35)}"/><rect x="${-70 + i * 250}" y="1020" width="250" height="30" fill="#e8e0d0"/><rect x="${-20 + i * 250}" y="1110" width="70" height="80" fill="#f4f0e6"/><rect x="${80 + i * 250}" y="1200" width="70" height="140" fill="#5a3a2a"/></g>`),
      poles([[60, 1340, 420], [560, 1340, 420], [1060, 1340, 420]]),
      `<rect x="-400" y="1330" width="1880" height="700" fill="${V('#d8b890', 0.1, 0.35)}"/>`,
      palm(980, 1400, 0.9, t, 1),
      bougainvillea(120, 1320, 110, 4),
      floorShadow(640, 1770, 170),
      man(640, 1770, 1.15, { ...PABLO, arms: 'raise', smile: true, look: -0.5, blink: blink(t, 0.3), nod: wave(t, 0.5) * 0.5 }),
      ...[0, 1, 2].map((i) => { const x = lerp(-120 - i * 150, 330 - i * 130, kA); return floorShadow(x, 1800 + i * 20, 80) + man(x, 1800 + i * 20, 0.62, { ...KIDS[i], arms: i === 1 ? 'raise' : 'down', step: Math.sin(run * Math.PI + i), look: 0.8, blink: blink(t, i), nod: Math.abs(Math.sin(run * Math.PI + i)) * 0.6 }); }),
      grade('#ffb060', 0.2),
      topShade(820, 0.45),
    ];
    const tb = Math.max(0, t - cut), kB = io(tb / Math.max(0.1, T - cut));
    const slide = io((t - at(4.4)) / 0.7), put = io((t - at(5.7)) / 0.4);
    const B = [
      `<rect x="-400" y="-300" width="1880" height="2600" fill="${V('#3a2a22', 0.1, 0.4)}"/>`,
      glow(540, 700, 600, '#ffcf80', 0.4),
      `<path d="M440,520 L640,520 L760,760 L320,760 Z" fill="#2a2018"/><ellipse cx="540" cy="760" rx="220" ry="30" fill="#ffe2a0" opacity="0.6"/>`,
      `<path d="M320,760 L760,760 L1100,1500 L-20,1500 Z" fill="#ffe2a0" opacity="0.08"/>`,
      man(540, 1760, 1.55, { ...COP, arms: 'table', look: lerp(0.2, -0.1, slide), frown: lerp(0.2, -0.3, put), worried: true, sweat: kB, lookUp: -0.4, blink: blink(t, 1.2) }),
      desk(1330, '#4a2c1a', 800),
      `<rect x="-400" y="1330" width="1880" height="800" fill="${grad([[0, '#000', 0], [1, '#000', 0.5]])}"/>`,
      // рука с деньгами въезжает слева
      bigHand(lerp(-260, 400, slide), 1520, 1.05, -4),
      `<g transform="translate(${lerp(-80, 580, slide)} 1520)">${stack(0, 30, 240, 50, 2)}</g>`,
      `<g opacity="${put}">${bullet(820, lerp(1380, 1470, put), 1.6, 0)}</g>`,
      glow(820, 1460, 160, GOLD, 0.25 * put),
      grade('#ffa050', 0.15),
      topShade(760, 0.5),
    ];
    return {
      cam: { z: 1 },
      els: [
        mix > 0 ? camG({ z: lerp(1.0, 1.1, kB), y: lerp(0, -40, kB) }, B) : '',
        mix < 1 ? camG({ z: lerp(1.04, 1.12, kA), x: lerp(-20, 30, kA) }, A, 1 - mix) : '',
      ],
    };
  },

  // 3. Аэропорт Медельина, жара. На переднем плане полицейский у шлагбаума прячет конверт в нагрудный карман
  //    («почти все берут деньги»). Мёрфи спускается по трапу с сумкой («прилетает»), камера наезжает
  //    на его лицо: щурится, оглядывается («верить нельзя никому»).
  airport(t, T) {
    const k = io(t / T), tuck = io((t - at(0.4)) / 0.9), walk = io((t - at(1.4)) / 2.6), push = io((t - at(4.4)) / 2.0);
    const down = io((t - at(1.4)) / 2.0), fwd = io((t - at(3.4)) / 1.4);
    const sx = lerp(lerp(912, 700, down), 560, fwd), sy = lerp(lerp(1066, 1400, down), 1560, fwd);
    return {
      cam: { z: 1 + push * 0.55, x: push * 10, y: -push * 420 },
      els: [
        sky('#7ab8e0', '#b8d8e8', '#f4e4c0'),
        glow(860, 360, 500, '#fff6d0', 0.8),
        hills(1060, '#5a8a5a', 140, 8, 0.85),
        hills(1110, '#4a7a4a', 60, 9),
        `<rect x="-400" y="1100" width="1880" height="1000" fill="${V('#9a968a', 0.1, 0.3)}"/>`,
        `<rect x="-400" y="1100" width="1880" height="1000" fill="${grad([[0, '#fff', 0.15], [0.3, '#fff', 0]])}"/>`,
        ...[0, 1, 2, 3].map((i) => `<rect x="${-200 + i * 420}" y="1420" width="200" height="12" fill="#f0d060" opacity="0.7"/>`),
        airliner(600, 1160, 0.9),
        airstair(912, 1066, 700, 1400),
        floorShadow(sx, sy, 70, 0.35),
        man(sx, sy, lerp(lerp(0.4, 0.5, down), 0.62, fwd), { ...MURPHY, arms: 'hold', step: (down > 0 && down < 1) || (fwd > 0 && fwd < 1) ? Math.sin(t * 7) : 0, look: lerp(-0.5, push > 0.5 ? 0.4 : -0.6, push), squint: true, frown: lerp(0.3, 0.6, push), blink: blink(t, 0.5) }),
        bagAt(sx, sy, lerp(lerp(0.4, 0.5, down), 0.62, fwd), MURPHY),
        // шлагбаум и полицейский на переднем плане
        barrier(160, 1760, 0.9, 0),
        floorShadow(250, 1960, 160),
        man(250, 1960, 1.15, { ...COP, arms: 'hold', look: 1, frown: 0.1, smirk: true, blink: blink(t, 1.4) }),
        // конверт из рук уходит в нагрудный карман
        `<g opacity="${1 - io((tuck - 0.75) / 0.25)}">${envelope(lerp(250, 310, tuck), lerp(1560, 1450, tuck), 0.75 - tuck * 0.25, lerp(-8, 4, tuck))}</g>`,
        `<path d="M${310 - 34},1440 L${310 + 34},1440 L${310 + 32},1462 L${310 - 32},1462 Z" fill="${shade(COP.shirt, -0.08)}" stroke="${shade(COP.shirt, -0.3)}" stroke-width="2"/>`,
        heatHaze(t),
        grade('#ffc070', 0.25),
        topShade(820, 0.45),
      ],
    };
  },

  // 4. План 1: офис DEA, доска с фотографиями и красными нитками, Пабло в центре. Мёрфи показывает на доску,
  //    Пенья рядом, «начинает охоту». На «а Пабло» растворение → план 2: ночь, дом Мёрфи, в окне жена,
  //    на улице двое на мотоцикле смотрят на окно.
  hunt(t, T) {
    const cut = at(4.1), mix = io((t - cut) / 0.6), kA = io(t / (cut + 0.6));
    const strings = io((t - at(1.6)) / 1.6);
    const ppl = [[260, 820, -6, { ...PABLO, label: '' }], [540, 830, 2, { ...PABLO, label: 'ESCOBAR' }], [820, 820, 5, { ...SICARIO, label: '' }], [380, 1060, 4, { ...COP, label: '' }], [700, 1070, -3, { ...PENA, shirt: '#3a3a3a', label: '' }]];
    const A = [
      `<rect x="-400" y="-300" width="1880" height="2600" fill="${V('#7a8a8a', 0.1, 0.4)}"/>`,
      // окно с жалюзи
      `<rect x="860" y="560" width="400" height="640" fill="#f4e4b0"/>${[...Array(16)].map((_, i) => `<rect x="860" y="${570 + i * 40}" width="400" height="20" fill="#c8b890"/>`).join('')}`,
      `<path d="M860,560 L1260,560 L1400,1800 L560,1800 Z" fill="#fff4c0" opacity="0.08"/>`,
      // доска
      `<rect x="90" y="700" width="900" height="520" rx="10" fill="${V('#b88a5a', 0.15, 0.3)}" stroke="#5a3a22" stroke-width="18"/>`,
      ...[[260, 820, 540, 830], [540, 830, 820, 820], [540, 830, 380, 1060], [540, 830, 700, 1070], [380, 1060, 260, 820]].map(([x0, y0, x1, y1], i) => { const kk = clamp(strings * 5 - i); return kk > 0 ? `<path d="M${x0},${y0 - 70} L${lerp(x0, x1, kk)},${lerp(y0, y1, kk) - 70}" stroke="#c82a24" stroke-width="5"/>` : ''; }),
      ...ppl.map(([x, y, r, who], i) => photo(x, y, i === 1 ? 170 : 130, r, who)),
      `<rect x="60" y="1220" width="960" height="40" fill="#5a3a22"/>`,
      `<rect x="-400" y="1500" width="1880" height="700" fill="${V('#5a5048', 0.1, 0.35)}"/>`,
      floorShadow(360, 1840, 150),
      man(360, 1840, 1.12, { ...PENA, arms: 'down', look: 0.6, frown: 0.45, blink: blink(t, 0.9), nod: wave(t, 0.3) * 0.4 }),
      floorShadow(720, 1860, 150),
      man(720, 1860, 1.16, { ...MURPHY, arms: 'point', look: -0.4, frown: 0.5, blink: blink(t, 0.2), lean: -2 }),
      grade('#c8e0ff', 0.12),
      topShade(760, 0.45),
    ];
    const tb = Math.max(0, t - cut), kB = io(tb / Math.max(0.1, T - cut));
    const B = [
      sky('#05070f', '#0c1424', '#1a2236'),
      city(860, 260, 0.6, 140, 21, true),
      `<rect x="-400" y="1200" width="1880" height="900" fill="${V('#1a1c22', 0.05, 0.3)}"/>`,
      house(420, 1320, 560, 520, 1, '#8a4a30'),
      silhouetteWoman(570, 1150, 1.0),
      palm(1000, 1340, 0.9, t, 2, '#14281c'),
      `<rect x="-400" y="1320" width="1880" height="40" fill="#3a3a3e"/>`,
      `<rect x="-400" y="1360" width="1880" height="700" fill="${V('#202228', 0.05, 0.3)}"/>`,
      poles([[120, 1340, 560], [980, 1340, 560]], '#0e0e12'),
      glow(200, 600, 300, '#ffd890', 0.3),
      // мотоцикл с двумя на переднем плане
      motorbike(330, 1760, 0.9, t),
      floorShadow(140, 1800, 90), man(140, 1800, 0.78, { ...SICARIO, arms: 'down', look: 1, lookUp: 0.5, blink: blink(t, 0.4), nod: wave(t, 0.3) * 0.3 }),
      floorShadow(560, 1820, 90), man(560, 1820, 0.8, { ...SICARIO, shirt: '#3a2a20', hair: '#2a1a12', arms: 'down', look: 1, lookUp: 0.5, blink: blink(t, 1.1) }),
      grade('#4060c0', 0.2),
      topShade(760, 0.4),
    ];
    return {
      cam: { z: 1 },
      els: [
        mix > 0 ? camG({ z: lerp(1.0, 1.12, kB), x: lerp(0, 40, kB) }, B) : '',
        mix < 1 ? camG({ z: lerp(1.0, 1.1, kA), y: lerp(0, -30, kA) }, A, 1 - mix) : '',
      ],
    };
  },

  // 5. Ночной рейд: выбитая дверь, полицейская машина с мигалками, бронемашина, над холмами вертолёт с прожектором.
  //    Камера медленно наезжает на Мёрфи с пистолетом; на «похожи» лицо в красно-синих отсветах, взгляд жёсткий.
  raid(t, T) {
    const k = io(t / T), push = io((t - at(2.6)) / 2.4);
    const kk = 0.5 + 0.5 * Math.sin(t * 7);
    return {
      cam: { z: lerp(1.0, 1.06, k) + push * 0.5, x: -push * 40, y: -push * 380 },
      els: [
        sky('#04060c', '#0a1020', '#141a28'),
        city(900, 200, 0.5, 120, 31, true, 0.8),
        heli(lerp(880, 620, k), 420, 0.55, t, 1),
        `<rect x="-400" y="1140" width="1880" height="900" fill="${V('#18191e', 0.05, 0.3)}"/>`,
        // дом с выбитой дверью
        `<rect x="-60" y="620" width="620" height="760" fill="${V('#5a4a42', 0.1, 0.4)}"/><rect x="140" y="900" width="220" height="400" fill="#ffd890"/>${glow(250, 1100, 360, '#ffc870', 0.5)}<path d="M360,900 L470,880 L470,1320 L360,1300 Z" fill="#3a2418"/>`,
        `<path d="M140,1300 L360,1300 L560,1700 L-60,1700 Z" fill="#ffd890" opacity="0.12"/>`,
        armored(860, 1320, 0.7),
        policeCar(760, 1460, 0.75, t, 0),
        puddle(420, 1760, 300, `<rect x="0" y="1650" width="1080" height="200" fill="${grad([[0, '#ff3040', 0.6 * kk], [1, '#3060ff', 0.6 * (1 - kk)]], false)}"/>`),
        floorShadow(540, 1840, 150, 0.5),
        man(540, 1840, 1.1, { ...MURPHY, shirt: '#6a8090', arms: 'point', look: lerp(-0.2, 0, push), frown: lerp(0.4, 0.75, push), squint: push > 0.4, blink: blink(t, 0.7) }),
        gunAt(540, 1840, 1.1, MURPHY),
        glow(380, 960, 420, '#ff3040', 0.25 * kk),
        glow(700, 960, 420, '#3060ff', 0.25 * (1 - kk)),
        grade('#4060c0', 0.22),
        topShade(760, 0.35),
      ],
    };
  },

  // 6. Гостиная 80-х: семья на диване смотрит ламповый телевизор, на экране чёрно-белая «хроника»
  //    (Пабло на трибуне, толпа, «EN VIVO»). На «настоящая хроника» камера наезжает в экран.
  //    Пасхалка: шильдик kinoplot.film на телевизоре.
  tv(t, T) {
    const k = io(t / T), push = io((t - at(2.4)) / 2.6), z = 1 + push * 1.3;
    return {
      cam: { z, x: push * z * 270, y: push * (40 - z * 315) },
      els: [
        `<rect x="-400" y="-300" width="1880" height="2600" fill="${V('#8a6a3a', 0.1, 0.4)}"/>`,
        // обои в полоску
        ...[...Array(30)].map((_, i) => `<rect x="${-400 + i * 64}" y="-300" width="22" height="1700" fill="#a8844a" opacity="0.5"/>`),
        `<rect x="760" y="760" width="140" height="180" fill="#f0e8d8"/><rect x="772" y="772" width="116" height="156" fill="#6a8aa8"/><path d="M790,910 Q830,820 870,910 Z" fill="#c8a070"/>`,
        `<rect x="-400" y="1400" width="1880" height="900" fill="${V('#6a4a2a', 0.1, 0.35)}"/>`,
        `<rect x="420" y="1460" width="700" height="300" rx="20" fill="#8a3a2a" opacity="0.6"/>`,
        // диван с семьёй справа
        sofa(830, 1560, 440, '#3a6a5a'),
        man(740, 1460, 0.6, { ...DAD, pose: 'sit', sitLegs: true, shin: 150, arms: 'down', look: -1, frown: 0.45, blink: blink(t, 0.3) }),
        man(910, 1470, 0.48, { ...KIDS[0], pose: 'sit', sitLegs: true, shin: 120, smile: false, arms: 'down', look: -1, blink: blink(t, 2.1) }),
        // тумба и телевизор слева
        `<rect x="40" y="1550" width="600" height="260" rx="10" fill="${V('#5a3a22', 0.2, 0.35)}"/><rect x="70" y="1590" width="250" height="180" fill="#4a2e1a"/><rect x="360" y="1590" width="250" height="180" fill="#4a2e1a"/>`,
        tv(60, 1060, 560, 430, newsreel(340, 350, t, k), t, true),
        glow(270, 1275, 360, '#cfe0ff', 0.25 + 0.05 * wave(t, 2)),
        grade('#ffb060', 0.15),
        topShade(760, 0.4),
      ],
    };
  },

  // 7. Кабинет: пожилой Роберто в очках в кресле, на «потребовал» хлопает газетой по столику.
  //    На «миллиард» растворение → крупно письмо юристов с цифрой «$1 000 000 000».
  brother(t, T) {
    const slap = io((t - at(0.8)) / 0.3), cut = at(1.75), mix = io((t - cut) / 0.55), kA = io(t / (cut + 0.6));
    const A = [
      `<rect x="-400" y="-300" width="1880" height="2600" fill="${V('#4a3a2e', 0.1, 0.4)}"/>`,
      // книжные полки
      ...[0, 1, 2, 3].map((r) => `<rect x="-100" y="${640 + r * 200}" width="1280" height="16" fill="#3a2418"/>` + [...Array(22)].map((_, i) => `<rect x="${-80 + i * 58}" y="${660 + r * 200 - 0}" width="${40 + (i * 7) % 14}" height="${150 - (i * 13) % 40}" fill="${['#7a2a24', '#2a4a5a', '#5a6a3a', '#a8843a', '#3a2a4a'][(i + r) % 5]}" transform="translate(0 ${(i * 13) % 40})"/>`).join('')),
      `<rect x="-400" y="1480" width="1880" height="900" fill="${V('#5a3a24', 0.1, 0.35)}"/>`,
      armchair(500, 1600, 1.15),
      man(500, 1420, 0.95, { ...ROB, pose: 'sit', sitLegs: true, shin: 170, arms: 'hold', look: 0.4, frown: lerp(0.4, 0.8, slap), blink: blink(t, 0.5), nod: slap * 0.8 }),
      // столик с газетой справа
      `<rect x="700" y="1440" width="360" height="24" rx="6" fill="${V('#6a4428', 0.2, 0.3)}"/><rect x="730" y="1464" width="20" height="220" fill="#4a2e1a"/><rect x="1010" y="1464" width="20" height="220" fill="#4a2e1a"/>`,
      newspaper(500, 1300 - 40 * slap + Math.sin(t * 14) * 10 * slap * (1 - io((t - at(1.4)) / 0.4)), 0.62, lerp(0, -8, slap) + Math.sin(t * 12) * 3 * slap),
      `<rect x="-100" y="1250" width="160" height="440" fill="#1a1410" opacity="0.5"/>`,
      glow(300, 900, 500, '#ffd8a0', 0.3),
      grade('#ffb070', 0.15),
      topShade(760, 0.45),
    ];
    const tb = Math.max(0, t - cut), kB = io(tb / Math.max(0.1, T - cut)), num = io((t - at(1.9)) / 0.6);
    const B = [
      `<rect x="-400" y="-300" width="1880" height="2600" fill="${V('#5a3420', 0.15, 0.4)}"/>`,
      `<rect x="-400" y="1500" width="1880" height="800" fill="${V('#4a2c1a', 0.1, 0.4)}"/>`,
      `<g transform="rotate(-4 540 1200)">${letter(540, 1220, 1.15, num)}</g>`,
      `<g transform="translate(820 1600) rotate(28)"><rect x="-12" y="-220" width="24" height="300" rx="10" fill="#1a1a1c"/><path d="M-12,80 L12,80 L0,120 Z" fill="${GOLD}"/></g>`,
      glow(540, 1150, 520, '#fff0c8', 0.25),
      grade('#ffb070', 0.12),
      topShade(740, 0.45),
    ];
    return {
      cam: { z: 1 },
      els: [
        mix > 0 ? camG({ z: lerp(1.0, 1.1, kB), y: lerp(20, -20, kB) }, B) : '',
        mix < 1 ? camG({ z: lerp(1.0, 1.08, kA) }, A, 1 - mix) : '',
      ],
    };
  },

  // 8. Ночь: Пабло на террасе виллы над Медельином в огнях, плавный отъезд; внизу у машины крошечный Мёрфи смотрит вверх.
  terrace(t, T) {
    const k = io(t / T);
    return {
      cam: { z: lerp(1.35, 1.0, k), x: lerp(200, 0, k), y: lerp(-160, 0, k) },
      els: [
        sky('#03050c', '#0a1022', '#1a1a30'),
        ...[...Array(60)].map((_, i) => { reseed(i + 40); return `<circle cx="${rnd() * 1300 - 100}" cy="${rnd() * 700}" r="${rnd() < 0.1 ? 2.4 : 1.2}" fill="#fff" opacity="${0.3 + rnd() * 0.5}"/>`; }),
        hills(820, '#0c1220', 160, 12),
        city(760, 300, 0.55, 220, 41, true),
        city(980, 240, 0.8, 120, 42, true),
        glow(540, 1000, 700, '#ffb860', 0.18),
        // терраса справа-сверху
        // улица внизу справа: машина и Мёрфи смотрит вверх
        `<rect x="500" y="1380" width="1000" height="800" fill="#141418"/><rect x="500" y="1380" width="1000" height="10" fill="#3a3a40"/>`,
        poles([[620, 1390, 300], [1040, 1390, 300]], '#0a0a0e'),
        glow(620, 1100, 200, '#ffd890', 0.4),
        sedan(870, 1480, 0.42, '#2a3a4a', 1),
        floorShadow(700, 1480, 40),
        man(700, 1480, 0.4, { ...MURPHY, arms: 'down', look: -1, lookUp: 1, frown: 0.5, blink: blink(t, 0.2) }),
        // терраса слева
        `<rect x="-400" y="1240" width="900" height="900" fill="${V('#e8e2d2', 0.05, 0.6)}"/>`,
        bougainvillea(40, 1200, 140, 6),
        man(300, 1400, 0.9, { ...PABLO, arms: 'down', look: 0.6, lookUp: -0.2, frown: 0.25, blink: blink(t, 0.8), nod: wave(t, 0.2) * 0.3 }),
        balcony(-60, 1210, 560),
        grade('#4060c0', 0.15),
        topShade(760, 0.4),
      ],
    };
  },
};

function gunAt(x, y, s, o) { const g = geo(x, y, s, o), hx = x + 210 * s * g.sl, hy = g.sy - 40 * s; return `<g transform="translate(${hx} ${hy})"><rect x="-6" y="-${24 * s}" width="${90 * s}" height="${28 * s}" rx="${5 * s}" fill="#1a1a1c"/><rect x="${4 * s}" y="0" width="${26 * s}" height="${42 * s}" rx="${4 * s}" fill="#1a1a1c"/><circle cx="0" cy="0" r="${22 * s * 0.72}" fill="${R(o.skin)}"/></g>`; }
// дорожная сумка в руках у пояса (arms: 'hold'), ниже лица
function bagAt(x, y, s, o) { const g = geo(x, y, s, o), by = g.sy + 170 * s; return `<g filter="url(#soft)"><path d="M${x - 50 * s},${by - 20 * s} Q${x},${by - 80 * s} ${x + 50 * s},${by - 20 * s}" stroke="#3a2414" stroke-width="${8 * s}" fill="none"/><rect x="${x - 110 * s}" y="${by - 24 * s}" width="${220 * s}" height="${110 * s}" rx="${22 * s}" fill="${V('#6a4428', 0.2, 0.3)}"/><rect x="${x - 110 * s}" y="${by + 20 * s}" width="${220 * s}" height="${8 * s}" fill="#3a2414"/></g>${[-1, 1].map((sd) => `<circle cx="${x + sd * 40 * s}" cy="${by - 6 * s}" r="${27 * s * 0.72}" fill="${R(o.skin)}"/>`).join('')}`; }
function heatHaze(t) { let g = ''; for (let i = 0; i < 4; i++) g += `<path d="M-100,${1120 + i * 26} Q${270 + wave(t, 0.6, i) * 40},${1110 + i * 26} 540,${1120 + i * 26} T1180,${1120 + i * 26}" stroke="#fff" stroke-width="3" opacity="0.12" fill="none"/>`; return g; }

run(shots);
