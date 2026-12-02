// «Одиссея» (The Odyssey, 2026) — 8 сцен в 2D-векторе. Имя плана = set сцены в videos/the-odyssey/script.json.
// Палитра: бронзово-золотой закат Трои → штормовая сине-зелёная ночь → тёплые факелы дворца Итаки.
// Спойлеры не рисуем: ни возвращения, ни расправы с женихами, ни судьбы спутников.
import { run, person, setProportions, V, R, grad, glow, rnd, reseed, shade, lerp, ease, clamp, wave, def, flame } from './core.js';

const PROPS = { head: 0.66, legs: 1.3, torso: 1.12, slim: 0.86, hand: 0.74 };
setProportions(PROPS);

const BRONZE = '#e8a33d';
// Одиссей: лет 50, борода с проседью, обветренное лицо, бронзовый нагрудник, красный плащ
const ODY = { shirt: '#b5805c', tunic: '#c8b48c', pants: '#a8724e', skin: '#b5805c', hair: '#4a3a30', iris: '#3a2a1a', frown: 0.45, armor: true, cloak: '#8a1e1a', grey: true };
// Телемах: юноша, тёмные кудри, светлый хитон
const TEL = { shirt: '#e4dccb', pants: '#c08a64', skin: '#c08a64', hair: '#1e1410', beard: false, frown: 0.35, chiton: true, curls: true, cloak: '#2a4a6a' };
// Пенелопа: тёмные волосы, синий пеплос
const PEN = { shirt: '#2a4a7a', pants: '#2a4a7a', robe: '#2a4a7a', skin: '#c89070', hair: '#1a1210', beard: false, longHair: true, frown: 0.1, worried: true, diadem: true };
// женихи
const SUIT = [
  { shirt: '#6a2a5a', pants: '#b07a58', skin: '#c08a64', hair: '#141010', beard: false, frown: 0.6, squint: true, chiton: true, cloak: '#3a1a3a', lead: true },
  { shirt: '#3a6a5a', pants: '#a87454', skin: '#a87454', hair: '#3a2418', frown: 0.2, chiton: true, smile: true },
  { shirt: '#a8742a', pants: '#b88060', skin: '#b88060', hair: '#2a1a12', beard: false, frown: 0.3, chiton: true, smile: true },
  { shirt: '#5a3a7a', pants: '#9a6848', skin: '#9a6848', hair: '#1a1410', frown: 0.4, chiton: true },
];
// воины Одиссея
const MEN = [
  { shirt: '#a8724e', tunic: '#a89878', pants: '#a8724e', skin: '#a8724e', hair: '#2a1c14', frown: 0.3, armor: true, helm: true, crest: '#9a2a1a' },
  { shirt: '#c08a64', tunic: '#a89878', pants: '#c08a64', skin: '#c08a64', hair: '#4a3020', frown: 0.2, armor: true, helm: true, crest: '#2a2a2a' },
  { shirt: '#9a6848', tunic: '#a89878', pants: '#9a6848', skin: '#9a6848', hair: '#1a1410', frown: 0.35, armor: true, helm: true, crest: '#9a2a1a' },
];

const D = 4 / 30; // AUDIO_DELAY
const at = (w) => D + w;
const io = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const blink = (t, ph = 0) => ((t + ph) % 3.7) < 0.13;
const topShade = (h = 900, a = 0.6) => `<rect x="-400" y="-300" width="1880" height="${h + 300}" fill="${grad([[0, '#000', a], [0.6, '#000', a * 0.4], [1, '#000', 0]])}"/>`;
const grade = (c, op) => `<rect x="-400" y="-400" width="1880" height="2720" fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;
const camG = (cam, els, op = 1) => `<g opacity="${op}" transform="translate(${540 + (cam.x || 0)} ${960 + (cam.y || 0)}) scale(${cam.z || 1}) translate(-540 -960)">${els.join('\n')}</g>`;
const floorShadow = (x, y, w, op = 0.45) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.16}" fill="#000" opacity="${op}"/>`;
const par = (dx, dy, svg) => `<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})">${svg}</g>`;

// ---------- люди ----------
function geo(x, y, s, o = {}) {
  const p = { ...PROPS, ...o };
  const hs = s * p.head, hr = 90 * hs;
  const pose = o.pose || 'stand';
  const legH = (pose === 'crouch' ? 90 : pose === 'sit' ? 0 : 210) * p.legs;
  const ty = y - legH * s, top = ty - 210 * s * p.torso;
  return { hs, hr, top, ty, legH, headY: top - hr * 0.8 + (o.nod || 0) * 6 * hs, sl: p.slim ?? 1 };
}
// плащ за спиной (рисовать ДО фигуры)
function cloakBack(x, y, s, o, t = 0) {
  if (!o.cloak) return '';
  const { top, ty } = geo(x, y, s, o);
  const fl = wave(t, 0.35, x) * 18 * s + (o.wind || 0) * 60 * s;
  const bot = Math.min(y - 30 * s, ty + 200 * s);
  return `<path d="M${x - 100 * s},${top + 10 * s} Q${x - 150 * s + fl * 0.3},${(top + bot) / 2} ${x - 140 * s + fl},${bot} Q${x},${bot + 30 * s} ${x + 140 * s + fl},${bot} Q${x + 150 * s + fl * 0.3},${(top + bot) / 2} ${x + 100 * s},${top + 10 * s} Z" fill="${V(o.cloak, 0.15, 0.35)}"/>`;
}
function dress(x, y, s, o) {
  const { hr, hs, top, ty, headY } = geo(x, y, s, o);
  const ey = headY + 2 * hs;
  let b = '', front = '';
  // юбка хитона / птеруги ниже пояса
  if (o.armor || o.chiton) {
    b += `<path d="M${x - 100 * s},${ty - 6 * s} L${x + 100 * s},${ty - 6 * s} L${x + 112 * s},${ty + 86 * s} Q${x},${ty + 98 * s} ${x - 112 * s},${ty + 86 * s} Z" fill="${V(o.tunic || o.shirt, 0.15, 0.25)}"/>`;
  }
  if (o.armor) {
    // кожаные полосы-птеруги
    for (let k = -4; k <= 4; k++) b += `<rect x="${x + k * 22 * s - 9 * s}" y="${ty - 4 * s}" width="${18 * s}" height="${72 * s}" rx="${4 * s}" fill="${V('#6a4428', 0.15, 0.3)}" stroke="#3a2414" stroke-width="${1.5 * s}"/>`;
    // бронзовый нагрудник с рельефом
    b += `<path d="M${x - 96 * s},${ty + 4 * s} L${x - 104 * s},${top + 34 * s} Q${x},${top + 4 * s} ${x + 104 * s},${top + 34 * s} L${x + 96 * s},${ty + 4 * s} Q${x},${ty + 20 * s} ${x - 96 * s},${ty + 4 * s} Z" fill="${V('#b8823a', 0.3, 0.35)}" stroke="#6a4418" stroke-width="${3 * s}"/>`;
    b += `<path d="M${x - 70 * s},${top + 80 * s} Q${x - 36 * s},${top + 112 * s} ${x - 4 * s},${top + 84 * s} M${x + 70 * s},${top + 80 * s} Q${x + 36 * s},${top + 112 * s} ${x + 4 * s},${top + 84 * s} M${x},${top + 96 * s} L${x},${ty - 10 * s} M${x - 50 * s},${top + 150 * s} Q${x},${top + 162 * s} ${x + 50 * s},${top + 150 * s}" stroke="#7a4e1e" stroke-width="${4 * s}" fill="none" stroke-linecap="round"/>`;
    b += `<path d="M${x - 96 * s},${ty - 4 * s} Q${x},${ty + 12 * s} ${x + 96 * s},${ty - 4 * s}" stroke="#4a2c12" stroke-width="${12 * s}" fill="none"/>`;
    b += `<ellipse cx="${x - 40 * s}" cy="${top + 60 * s}" rx="${18 * s}" ry="${8 * s}" fill="#ffe2a0" opacity="0.35"/>`;
    // пряжка плаща на плечах
    if (o.cloak) [-1, 1].forEach((sd) => b += `<path d="M${x + sd * 104 * s},${top + 26 * s} Q${x + sd * 80 * s},${top + 4 * s} ${x + sd * 50 * s},${top + 6 * s}" stroke="${o.cloak}" stroke-width="${22 * s}" fill="none" stroke-linecap="round"/><circle cx="${x + sd * 62 * s}" cy="${top + 10 * s}" r="${9 * s}" fill="${R('#e8b85a', 0.3, 0.3)}"/>`);
  } else if (o.chiton) {
    b += `<path d="M${x - 70 * s},${top + 4 * s} Q${x},${top + 60 * s} ${x + 70 * s},${top + 4 * s}" stroke="${shade(o.shirt, -0.25)}" stroke-width="${4 * s}" fill="none"/>`;
    for (let k = -2; k <= 2; k++) b += `<path d="M${x + k * 34 * s},${top + 60 * s} L${x + k * 40 * s},${ty + 80 * s}" stroke="${shade(o.shirt, -0.18)}" stroke-width="${3 * s}" opacity="0.6"/>`;
    b += `<path d="M${x - 96 * s},${ty - 30 * s} Q${x},${ty - 14 * s} ${x + 96 * s},${ty - 30 * s}" stroke="${o.lead ? '#d8a840' : '#5a3a20'}" stroke-width="${10 * s}" fill="none"/>`;
    if (o.cloak) b += `<path d="M${x - 104 * s},${top + 30 * s} Q${x - 40 * s},${top + 120 * s} ${x + 40 * s},${top + 4 * s} L${x - 20 * s},${top - 6 * s} Q${x - 70 * s},${top + 40 * s} ${x - 104 * s},${top + 30 * s} Z" fill="${V(o.cloak, 0.2, 0.3)}"/><circle cx="${x + 34 * s}" cy="${top + 8 * s}" r="${8 * s}" fill="${R('#e8b85a', 0.3, 0.3)}"/>`;
  }
  // седина и морщины Одиссея
  if (o.grey) {
    front += `<path d="M${x - hr * 0.5},${headY + hr * 0.75} q${hr * 0.1},${hr * 0.25} ${hr * 0.2},${hr * 0.35} M${x + hr * 0.5},${headY + hr * 0.75} q${-hr * 0.1},${hr * 0.25} ${-hr * 0.2},${hr * 0.35} M${x - hr * 0.1},${headY + hr * 1.05} l${hr * 0.04},${hr * 0.12}" stroke="#b8aca0" stroke-width="${hr * 0.07}" fill="none" stroke-linecap="round" opacity="0.85"/>`;
    front += [-1, 1].map((sd) => `<path d="M${x + sd * hr * 0.93},${headY - hr * 0.3} q${sd * hr * 0.05},${hr * 0.2} 0,${hr * 0.38}" stroke="#a89c90" stroke-width="${hr * 0.08}" fill="none" stroke-linecap="round" opacity="0.8"/>`).join('');
    front += `<path d="M${x - 26 * hs},${ey - 52 * hs} Q${x},${ey - 58 * hs} ${x + 26 * hs},${ey - 52 * hs} M${x - 22 * hs},${ey - 62 * hs} Q${x},${ey - 67 * hs} ${x + 22 * hs},${ey - 62 * hs}" stroke="${shade(o.skin, -0.3)}" stroke-width="${3 * hs}" fill="none" opacity="0.6"/>`;
    front += [-1, 1].map((sd) => `<path d="M${x + sd * 62 * hs},${ey - 6 * hs} l${sd * 10 * hs},${-4 * hs} M${x + sd * 62 * hs},${ey + 2 * hs} l${sd * 11 * hs},${2 * hs}" stroke="${shade(o.skin, -0.3)}" stroke-width="${2.5 * hs}" opacity="0.6"/>`).join('');
  }
  if (o.wet) {
    reseed(Math.round(x));
    for (let i = 0; i < 7; i++) front += `<ellipse cx="${x + (rnd() - 0.5) * hr * 1.4}" cy="${headY + (rnd() - 0.4) * hr * 1.2}" rx="${3 * hs}" ry="${5 * hs}" fill="#e8f4ff" opacity="0.7"/>`;
  }
  if (o.curls) for (let i = -3; i <= 3; i++) front += `<circle cx="${x + i * hr * 0.27}" cy="${headY - hr * (0.82 - Math.abs(i) * 0.03) + (Math.abs(i) > 2 ? hr * 0.25 : 0)}" r="${hr * 0.2}" fill="${o.hair}"/>`;
  if (o.diadem) front += `<path d="M${x - hr * 0.8},${headY - hr * 0.55} Q${x},${headY - hr * 0.85} ${x + hr * 0.8},${headY - hr * 0.55}" stroke="#d8b050" stroke-width="${6 * hs}" fill="none"/>`;
  if (o.helm) {
    // открытый бронзовый шлем: купол, нащёчники, гребень
    front += `<path d="M${x - hr * 1.08},${headY + hr * 0.1} Q${x - hr * 1.15},${headY - hr * 1.3} ${x},${headY - hr * 1.32} Q${x + hr * 1.15},${headY - hr * 1.3} ${x + hr * 1.08},${headY + hr * 0.1} L${x + hr * 0.92},${headY + hr * 0.55} L${x + hr * 0.72},${headY + hr * 0.5} L${x + hr * 0.8},${headY - hr * 0.35} Q${x},${headY - hr * 0.62} ${x - hr * 0.8},${headY - hr * 0.35} L${x - hr * 0.72},${headY + hr * 0.5} L${x - hr * 0.92},${headY + hr * 0.55} Z" fill="${V('#b8823a', 0.3, 0.35)}" stroke="#5a3a14" stroke-width="${3 * hs}"/>`;
    front += `<path d="M${x - hr * 0.9},${headY - hr * 1.25} Q${x},${headY - hr * 2.0} ${x + hr * 0.9},${headY - hr * 1.25} Q${x},${headY - hr * 1.55} ${x - hr * 0.9},${headY - hr * 1.25} Z" fill="${V(o.crest || '#9a2a1a', 0.2, 0.3)}"/>`;
  }
  if (o.open) front += `<ellipse cx="${x}" cy="${ey + 56 * hs}" rx="${13 * hs}" ry="${13 * hs * o.open}" fill="#3a1410"/>`;
  return { b, front };
}
function human(x, y, s, o, t = 0) {
  const { b, front } = dress(x, y, s, o);
  const body = person(x, y, s, { ...o, overlay: b });
  const tr = [o.lean ? `rotate(${o.lean} ${x} ${y})` : '', o.rot ? `rotate(${o.rot} ${o.rx ?? x} ${o.ry ?? y})` : ''].filter(Boolean).join(' ');
  return `<g${tr ? ` transform="${tr}"` : ''}>${cloakBack(x, y, s, o, t)}</g>${body}<g${tr ? ` transform="${tr}"` : ''}>${front}</g>`;
}
// герой со спины (через плечо): плащ, плечи, затылок
function backView(x, y, s, o, t = 0) {
  const fl = wave(t, 0.4) * 30 * s + 40 * s;
  const sh = y - 520 * s, hy = sh - 120 * s;
  let g = `<path d="M${x - 200 * s},${sh + 40 * s} Q${x - 260 * s + fl * 0.4},${y - 200 * s} ${x - 230 * s + fl},${y} L${x + 260 * s + fl},${y} Q${x + 270 * s + fl * 0.4},${y - 200 * s} ${x + 200 * s},${sh + 40 * s} Q${x},${sh - 30 * s} ${x - 200 * s},${sh + 40 * s} Z" fill="${V(o.cloak, 0.2, 0.4)}"/>`;
  g += `<path d="M${x - 200 * s},${sh + 40 * s} Q${x},${sh - 30 * s} ${x + 200 * s},${sh + 40 * s}" stroke="${shade(o.cloak, 0.15)}" stroke-width="${8 * s}" fill="none"/>`;
  for (let k = -2; k <= 2; k++) g += `<path d="M${x + k * 60 * s},${sh + 40 * s} Q${x + k * 80 * s + fl * 0.3},${y - 250 * s} ${x + k * 90 * s + fl * 0.8},${y}" stroke="${shade(o.cloak, -0.3)}" stroke-width="${5 * s}" fill="none" opacity="0.6"/>`;
  g += `<rect x="${x - 40 * s}" y="${hy + 40 * s}" width="${80 * s}" height="${70 * s}" fill="${shade(o.skin, -0.2)}"/>`;
  g += `<ellipse cx="${x - 92 * s}" cy="${hy + 10 * s}" rx="${16 * s}" ry="${24 * s}" fill="${shade(o.skin, -0.1)}"/>`;
  g += `<ellipse cx="${x}" cy="${hy}" rx="${92 * s}" ry="${100 * s}" fill="${V(o.hair, 0.15, 0.3)}"/>`;
  g += `<path d="M${x - 60 * s},${hy - 40 * s} q20,30 10,70 M${x + 30 * s},${hy - 60 * s} q20,40 0,90 M${x - 10 * s},${hy - 80 * s} q10,40 -10,80" stroke="#a89c90" stroke-width="${6 * s}" fill="none" opacity="0.6"/>`;
  g += `<path d="M${x - 88 * s},${hy + 40 * s} Q${x - 70 * s},${hy + 110 * s} ${x - 30 * s},${hy + 100 * s}" stroke="${o.hair}" stroke-width="${18 * s}" fill="none"/>`;
  return `<g filter="url(#soft)">${g}</g>`;
}

// ---------- небо, море, огонь ----------
function sky(c0, c1, c2, c3) { return `<rect x="-400" y="-300" width="1880" height="2600" fill="${grad([[0, c0], [0.4, c1], [0.62, c2], [1, c3 || c2]])}"/>`; }
function clouds(t, y, c, op, n = 9, drift = 12, seed = 5, h = 260) {
  reseed(seed); let g = '';
  for (let i = 0; i < n; i++) { const x = ((rnd() * 1600 + t * drift * (0.6 + rnd())) % 1700) - 300, yy = y + rnd() * h, r = 90 + rnd() * 140; g += `<ellipse cx="${x}" cy="${yy}" rx="${r * 2.2}" ry="${r * 0.55}" fill="${c}" opacity="${op * (0.5 + rnd() * 0.5)}"/>`; }
  return `<g filter="url(#blur20)">${g}</g>`;
}
function sea(t, y0, c, f, rough = 1, y1 = 2200, seed = 0) {
  let g = `<rect x="-400" y="${y0}" width="1880" height="${y1 - y0 + 300}" fill="${grad([[0, shade(c, 0.15)], [0.35, c], [1, shade(c, -0.4)]])}"/>`;
  for (let r = 0; r < 24; r++) {
    const k = r / 23, y = y0 + Math.pow(k, 1.7) * (y1 - y0), amp = (3 + k * 26) * rough, len = 60 + k * 260, sp = 20 + k * 60;
    let d = `M-400,${y}`;
    for (let x = -400; x <= 1480; x += len / 4) d += ` L${x.toFixed(0)},${(y + Math.sin((x + t * sp + r * 97) / len * Math.PI * 2) * amp).toFixed(1)}`;
    g += `<path d="${d}" stroke="${shade(c, -0.25)}" stroke-width="${2 + k * 8}" fill="none" opacity="0.45"/>`;
    reseed(100 + r + seed);
    for (let i = 0; i < 3 + k * 4; i++) { const fx = ((rnd() * 1900 + t * sp * 0.8) % 1900) - 400, fw = (18 + k * 110) * (0.5 + rnd()); g += `<path d="M${fx - fw},${y - amp * 0.4} Q${fx},${y - amp * 1.3} ${fx + fw},${y - amp * 0.4}" stroke="${f}" stroke-width="${1.5 + k * 6}" fill="none" stroke-linecap="round" opacity="${(0.25 + rnd() * 0.45) * Math.min(1, rough)}"/>`; }
  }
  return g;
}
function sunGlitter(t, x, y0, y1, c = '#ffd890', n = 40, seed = 7) {
  reseed(seed); let g = '';
  for (let i = 0; i < n; i++) { const k = rnd(), yy = lerp(y0, y1, k * k), w = lerp(20, 140, k) * (0.4 + rnd()), xx = x + (rnd() - 0.5) * lerp(80, 700, k); g += `<rect x="${xx - w / 2}" y="${yy}" width="${w}" height="${lerp(2, 8, k)}" rx="3" fill="${c}" opacity="${(0.3 + 0.5 * (0.5 + 0.5 * wave(t, 0.6 + rnd(), i))) * (1 - k * 0.3)}"/>`; }
  return g;
}
function rain(t, n = 90, op = 0.5, seed = 31, ang = 0.25) {
  reseed(seed); let g = '';
  for (let i = 0; i < n; i++) { const z = 0.5 + rnd(), x = ((rnd() * 1500 + t * 260 * z * ang * 4) % 1500) - 200, y = ((rnd() * 2400 + t * 1600 * z) % 2400) - 240, l = 40 * z; g += `<path d="M${x},${y} l${-l * ang},${l}" stroke="#cfe2f0" stroke-width="${1.2 * z}" opacity="${op * z * 0.7}"/>`; }
  return g;
}
function torch(x, y, s, t, ph = 0) {
  return `<rect x="${x - 7 * s}" y="${y}" width="${14 * s}" height="${120 * s}" fill="#4a2c16"/><path d="M${x - 14 * s},${y} L${x + 14 * s},${y} L${x + 10 * s},${y + 22 * s} L${x - 10 * s},${y + 22 * s} Z" fill="#2a1a10"/>` + flame(x, y, 0.32 * s, t, ph) + glow(x, y - 30 * s, 260 * s, '#ffa040', 0.35);
}
function smokeCol(x, y, s, t, c = '#2a1e1a', op = 0.6, seed = 3) {
  reseed(seed); let g = '';
  for (let i = 0; i < 8; i++) { const k = (t * 0.1 + i / 8) % 1; g += `<ellipse cx="${x + k * 220 * s + (rnd() - 0.5) * 40 * s}" cy="${y - k * 620 * s}" rx="${(40 + k * 180) * s}" ry="${(30 + k * 110) * s}" fill="${c}" opacity="${op * (1 - k)}"/>`; }
  return `<g filter="url(#blur8)">${g}</g>`;
}

// ---------- Троя ----------
function troyWalls(x, y, s, t, burn = 1, c = '#3a2420') {
  let g = `<path d="M${x - 520 * s},${y + 40 * s} Q${x},${y - 160 * s} ${x + 520 * s},${y + 40 * s} Z" fill="${shade(c, -0.25)}"/>`;
  g += `<rect x="${x - 380 * s}" y="${y - 170 * s}" width="${760 * s}" height="${120 * s}" fill="${c}"/>`;
  for (let i = 0; i < 20; i++) g += `<rect x="${x - 380 * s + i * 39 * s}" y="${y - 192 * s}" width="${22 * s}" height="${24 * s}" fill="${c}"/>`;
  [-340, -120, 140, 340].forEach((dx, i) => { g += `<rect x="${x + (dx - 40) * s}" y="${y - (250 + (i % 2) * 40) * s}" width="${80 * s}" height="${(200 + (i % 2) * 40) * s}" fill="${shade(c, 0.06)}"/><path d="M${x + (dx - 48) * s},${y - (250 + (i % 2) * 40) * s} L${x + dx * s},${y - (300 + (i % 2) * 40) * s} L${x + (dx + 48) * s},${y - (250 + (i % 2) * 40) * s} Z" fill="${shade(c, -0.1)}"/><rect x="${x + (dx - 8) * s}" y="${y - (210 + (i % 2) * 40) * s}" width="${16 * s}" height="${30 * s}" fill="#ffb050" opacity="${0.5 + 0.4 * burn}"/>`; });
  // дворец на холме
  g += `<rect x="${x - 120 * s}" y="${y - 330 * s}" width="${240 * s}" height="${170 * s}" fill="${shade(c, 0.05)}"/><path d="M${x - 140 * s},${y - 330 * s} L${x},${y - 400 * s} L${x + 140 * s},${y - 330 * s} Z" fill="${shade(c, -0.08)}"/>`;
  for (let k = -3; k <= 3; k++) g += `<rect x="${x + k * 32 * s - 6 * s}" y="${y - 320 * s}" width="${12 * s}" height="${150 * s}" fill="${shade(c, 0.18)}"/>`;
  if (burn > 0) {
    g += glow(x, y - 200 * s, 520 * s, '#ff7a20', 0.55 * burn);
    [-260, -40, 180, 300].forEach((dx, i) => g += `<g opacity="${burn}">${flame(x + dx * s, y - 160 * s, 0.5 * s, t, i * 1.7)}</g>`);
    g += smokeCol(x - 60 * s, y - 260 * s, s * 1.4, t, '#1a1210', 0.55 * burn, 5) + smokeCol(x + 200 * s, y - 220 * s, s, t, '#2a1a14', 0.45 * burn, 9);
  }
  return g;
}

// ---------- корабль ----------
// греческая галера сбоку, нос вправо; x,y — ватерлиния по центру; o: sail (0..1), rowers, oars, flip, dark
function galley(x, y, s, t, o = {}) {
  const hull = o.dark ? '#141418' : '#3a2418', sc = o.flip ? -1 : 1;
  let g = '';
  // вёсла
  const n = o.oars ?? 12;
  for (let i = 0; i < n; i++) {
    const ox = -300 + i * (560 / Math.max(1, n - 1)), ph = wave(t, 0.45, i * 0.1);
    g += `<path d="M${ox},${-40} L${ox - 50 + ph * 26},${110}" stroke="${o.dark ? '#18181c' : '#6a4a2a'}" stroke-width="7" stroke-linecap="round"/>`;
  }
  g += `<path d="M-430,-150 Q-470,-210 -430,-250 Q-410,-200 -380,-80 L380,-80 Q430,-110 470,-200 Q480,-150 450,-70 Q420,20 340,30 L-330,30 Q-400,10 -430,-150 Z" fill="${V(hull, 0.18, 0.35)}"/>`;
  g += `<path d="M-385,-70 L400,-70" stroke="${o.dark ? '#22222a' : '#a8402a'}" stroke-width="12"/><path d="M-360,-40 L380,-40" stroke="${shade(hull, -0.3)}" stroke-width="3"/>`;
  if (!o.dark) g += `<ellipse cx="380" cy="-40" rx="22" ry="12" fill="#f0e8d8"/><circle cx="384" cy="-40" r="7" fill="#1a1010"/>`;
  // гребцы
  const rw = o.rowers ?? 0;
  for (let i = 0; i < rw; i++) { const rx = -260 + i * (520 / Math.max(1, rw - 1)) + wave(t, 0.45, i * 0.1) * 8; g += `<circle cx="${rx}" cy="-96" r="18" fill="${o.dark ? '#141418' : '#5a3a28'}"/><rect x="${rx - 16}" y="-86" width="32" height="20" fill="${o.dark ? '#141418' : '#7a6a58'}"/>`; }
  // мачта и парус
  g += `<rect x="-8" y="-560" width="16" height="490" fill="${o.dark ? '#18181c' : '#4a3020'}"/><rect x="-200" y="-540" width="400" height="12" rx="5" fill="${o.dark ? '#18181c' : '#4a3020'}"/>`;
  if ((o.sail ?? 1) > 0) {
    const bil = 40 + wave(t, 0.3) * 10, tear = o.torn ? 1 : 0;
    g += `<path d="M-196,-530 L196,-530 Q${200 + bil},-380 196,-230 ${tear ? 'L120,-260 L80,-220 L40,-250' : ''} L-196,-230 Q${-190 + bil * 0.6},-380 -196,-530 Z" fill="${o.dark ? '#22242a' : V('#e8dcc0', 0.1, 0.25)}" opacity="${o.sail ?? 1}"/>`;
    if (!o.dark) for (let k = -2; k <= 2; k++) g += `<path d="M${k * 78 - 14},-530 Q${k * 78 - 14 + bil * 0.7},-380 ${k * 78 - 14},-230 L${k * 78 + 14},-230 Q${k * 78 + 14 + bil * 0.7},-380 ${k * 78 + 14},-530 Z" fill="#a8402a" opacity="${0.85 * (o.sail ?? 1)}"/>`;
    g += `<path d="M-196,-530 L-60,-70 M196,-530 L60,-70" stroke="${o.dark ? '#18181c' : '#3a2a1a'}" stroke-width="2" opacity="0.7"/>`;
  }
  const rock = wave(t, 0.25) * (o.rock ?? 2);
  return `<g transform="translate(${x} ${y}) rotate(${rock}) scale(${s * sc} ${s})">${g}</g>`;
}

// ---------- деревянный конь ----------
function plank(x, y, w, h, c = '#7a5230', rot = 0) { return `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${V(c, 0.18, 0.3)}"/>${[...Array(Math.max(1, Math.floor(h / 28)))].map((_, i) => `<path d="M${x + 4},${y + 14 + i * 28} L${x + w - 4},${y + 14 + i * 28}" stroke="${shade(c, -0.35)}" stroke-width="2.5"/>`).join('')}</g>`; }
function woodHorse(x, y, s, t, hatch = 0) {
  const W = '#8a5c32';
  let g = '';
  // платформа на колёсах
  g += `<rect x="-420" y="-80" width="840" height="60" rx="8" fill="${V('#5a3a20', 0.15, 0.3)}"/>`;
  [-320, -110, 110, 320].forEach((wx) => g += `<circle cx="${wx}" cy="-6" r="56" fill="${V('#4a2e18', 0.2, 0.3)}" stroke="#2a1a0c" stroke-width="8"/><circle cx="${wx}" cy="-6" r="14" fill="#2a1a0c"/>${[0, 1, 2, 3].map((k) => `<path d="M${wx},-6 l${Math.cos(k * 0.785) * 50},${Math.sin(k * 0.785) * 50} M${wx},-6 l${-Math.cos(k * 0.785) * 50},${-Math.sin(k * 0.785) * 50}" stroke="#2a1a0c" stroke-width="7"/>`).join('')}`);
  // ноги
  [-300, -170, 170, 300].forEach((lx, i) => g += plank(lx - 34, -400, 68, 330, shade(W, i % 2 ? -0.08 : 0)) + `<rect x="${lx - 44}" y="-110" width="88" height="34" rx="6" fill="#3a2414"/>`);
  // туловище
  g += `<path d="M-400,-620 Q-420,-420 -330,-380 L330,-380 Q430,-420 420,-600 Q380,-700 200,-700 L-260,-700 Q-390,-700 -400,-620 Z" fill="${V(W, 0.2, 0.35)}"/>`;
  for (let i = 0; i < 10; i++) g += `<path d="M-400,${-690 + i * 34} Q0,${-700 + i * 34 + 10} 420,${-690 + i * 34}" stroke="${shade(W, -0.35)}" stroke-width="3" fill="none" opacity="0.8"/>`;
  for (let i = -3; i <= 3; i++) g += `<path d="M${i * 110},-700 L${i * 110},-380" stroke="${shade(W, -0.4)}" stroke-width="5"/>`;
  // люк в брюхе
  g += `<rect x="-90" y="-388" width="180" height="16" fill="#140c06"/>`;
  if (hatch > 0) g += `<rect x="-90" y="-386" width="180" height="${hatch * 10}" fill="#ffb050" opacity="0.5"/><g transform="rotate(${hatch * 78} -90 -380)">${plank(-90, -392, 180, 24, '#6a4426')}</g><path d="M30,-380 Q${36 + wave(t, 0.6) * 8},${-380 + 200 * hatch} 24,${-380 + 300 * hatch}" stroke="#c8a870" stroke-width="7" fill="none"/>`;
  else g += plank(-90, -392, 180, 24, '#6a4426');
  // шея и голова
  g += `<path d="M250,-660 L330,-1000 L480,-990 L420,-640 Z" fill="${V(W, 0.25, 0.3)}"/>`;
  for (let i = 0; i < 8; i++) g += `<path d="M${262 + i * 9},${-700 - i * 40} L${430 + i * 6},${-690 - i * 40}" stroke="${shade(W, -0.35)}" stroke-width="3"/>`;
  g += `<path d="M300,-1000 Q300,-1080 380,-1090 L600,-1010 Q640,-960 600,-930 L470,-940 L440,-900 Z" fill="${V(W, 0.25, 0.3)}"/>`;
  g += `<circle cx="470" cy="-1010" r="16" fill="#1a1008"/><path d="M380,-1090 L360,-1150 L410,-1100 Z" fill="${shade(W, -0.1)}"/>`;
  // грива
  for (let i = 0; i < 9; i++) g += `<path d="M${306 + i * 4},${-990 + i * 40} q-40,10 -50,40" stroke="#4a2c14" stroke-width="16" fill="none" stroke-linecap="round"/>`;
  // хвост
  g += `<path d="M-400,-620 Q-500,-560 -470,-420" stroke="#4a2c14" stroke-width="30" fill="none" stroke-linecap="round"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#soft)">${g}</g>`;
}

// ---------- дворец Итаки ----------
function column(x, y0, y1, w, c = '#c8b89a') {
  return `<rect x="${x - w / 2}" y="${y0}" width="${w}" height="${y1 - y0}" fill="${grad([[0, shade(c, -0.35)], [0.35, shade(c, 0.1)], [0.6, c], [1, shade(c, -0.4)]], false)}"/><rect x="${x - w * 0.7}" y="${y0 - 26}" width="${w * 1.4}" height="30" rx="6" fill="${shade(c, -0.1)}"/><rect x="${x - w * 0.65}" y="${y1 - 6}" width="${w * 1.3}" height="24" fill="${shade(c, -0.2)}"/>`;
}
function meander(x0, x1, y, h, c, bg) {
  let g = `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="${h}" fill="${bg}"/>`;
  for (let x = x0; x < x1; x += h * 1.2) g += `<path d="M${x},${y + h * 0.85} L${x},${y + h * 0.15} L${x + h * 0.8},${y + h * 0.15} L${x + h * 0.8},${y + h * 0.6} L${x + h * 0.35},${y + h * 0.6} L${x + h * 0.35},${y + h * 0.4}" stroke="${c}" stroke-width="${h * 0.1}" fill="none"/>`;
  return g;
}
function amphora(x, y, s, c = '#b8582a', brand = false) {
  let g = `<path d="M${x - 30 * s},${y - 300 * s} L${x + 30 * s},${y - 300 * s} L${x + 26 * s},${y - 250 * s} Q${x + 120 * s},${y - 210 * s} ${x + 110 * s},${y - 110 * s} Q${x + 90 * s},${y - 20 * s} ${x + 20 * s},${y} L${x - 20 * s},${y} Q${x - 90 * s},${y - 20 * s} ${x - 110 * s},${y - 110 * s} Q${x - 120 * s},${y - 210 * s} ${x - 26 * s},${y - 250 * s} Z" fill="${V(c, 0.2, 0.35)}"/>`;
  g += `<path d="M${x - 28 * s},${y - 280 * s} Q${x - 90 * s},${y - 280 * s} ${x - 70 * s},${y - 210 * s} M${x + 28 * s},${y - 280 * s} Q${x + 90 * s},${y - 280 * s} ${x + 70 * s},${y - 210 * s}" stroke="${shade(c, -0.2)}" stroke-width="${12 * s}" fill="none"/>`;
  g += `<rect x="${x - 104 * s}" y="${y - 175 * s}" width="${208 * s}" height="${44 * s}" fill="#1a1410" opacity="0.85"/>`;
  g += `<path d="M${x - 100 * s},${y - 120 * s} Q${x},${y - 112 * s} ${x + 100 * s},${y - 120 * s}" stroke="#1a1410" stroke-width="${4 * s}" fill="none"/>`;
  if (brand) g += `<text x="${x}" y="${y - 146 * s}" font-family="Georgia, serif" font-size="${21 * s}" letter-spacing="${1.5 * s}" fill="#d8a060" opacity="0.6" text-anchor="middle">kinoplot.film</text>`;
  else for (let i = -2; i <= 2; i++) g += `<circle cx="${x + i * 36 * s}" cy="${y - 153 * s}" r="${7 * s}" fill="#d8a060" opacity="0.7"/>`;
  return `<g filter="url(#soft)">${g}</g>`;
}
function feastTable(x0, x1, y, t) {
  let g = `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="40" rx="6" fill="${V('#6a3e20', 0.2, 0.3)}"/><rect x="${x0}" y="${y + 36}" width="${x1 - x0}" height="200" fill="${V('#7a2a1e', 0.1, 0.4)}"/>`;
  for (let x = x0 + 30; x < x1; x += 60) g += `<path d="M${x},${y + 40} Q${x + 15},${y + 140} ${x},${y + 236}" stroke="#4a1410" stroke-width="3" fill="none" opacity="0.6"/>`;
  g += meander(x0, x1, y + 190, 30, '#2a1410', '#d8a048');
  // угощения
  g += `<ellipse cx="${(x0 + x1) / 2}" cy="${y + 4}" rx="140" ry="26" fill="#b8a070"/><path d="M${(x0 + x1) / 2 - 100},${y} Q${(x0 + x1) / 2},${y - 110} ${(x0 + x1) / 2 + 100},${y} Z" fill="${V('#9a4a1a', 0.3, 0.3)}"/><path d="M${(x0 + x1) / 2 - 60},${y - 40} q60,-20 120,0" stroke="#ffd080" stroke-width="6" fill="none" opacity="0.5"/>`;
  [x0 + 120, x1 - 160].forEach((gx, i) => { for (let k = 0; k < 9; k++) g += `<circle cx="${gx + (k % 3) * 16 - 16 + (Math.floor(k / 3) % 2) * 8}" cy="${y - 10 - Math.floor(k / 3) * 14}" r="10" fill="${i ? '#6a2a5a' : '#8aa040'}"/>`; });
  [x0 + 280, x1 - 320].forEach((bx) => g += `<ellipse cx="${bx}" cy="${y - 14}" rx="46" ry="24" fill="${V('#c8903a', 0.3, 0.3)}"/>`);
  return g;
}
function cup(x, y, s = 1) { return `<path d="M${x - 26 * s},${y - 30 * s} L${x + 26 * s},${y - 30 * s} Q${x + 24 * s},${y} ${x},${y + 4 * s} Q${x - 24 * s},${y} ${x - 26 * s},${y - 30 * s} Z" fill="${V('#d8a848', 0.35, 0.3)}"/><rect x="${x - 4 * s}" y="${y}" width="${8 * s}" height="${20 * s}" fill="#b8882a"/><ellipse cx="${x}" cy="${y + 22 * s}" rx="${16 * s}" ry="${5 * s}" fill="#b8882a"/>`; }
function spearShadow(x, y, s, op) {
  return `<g opacity="${op}" filter="url(#blur8)"><path d="M${x},${y} l${-60 * s},${-520 * s} l${-30 * s},${-20 * s} l${-20 * s},${60 * s} l${40 * s},${-10 * s} L${x - 160 * s},${y}" fill="#000"/><circle cx="${x - 150 * s}" cy="${y - 640 * s}" r="${70 * s}" fill="#000"/><path d="M${x - 230 * s},${y - 560 * s} L${x - 70 * s},${y - 560 * s} L${x - 40 * s},${y} L${x - 260 * s},${y} Z" fill="#000"/><path d="M${x - 40 * s},${y - 900 * s} L${x - 20 * s},${y}" stroke="#000" stroke-width="${10 * s}"/><path d="M${x - 50 * s},${y - 900 * s} L${x - 40 * s},${y - 980 * s} L${x - 30 * s},${y - 900 * s} Z" fill="#000"/></g>`;
}

// ---------- ткацкий станок и песочные часы ----------
function loom(x, y, s, prog = 0.5) {
  let g = `<rect x="${x - 230 * s}" y="${y - 900 * s}" width="${26 * s}" height="${900 * s}" fill="${V('#6a4428', 0.2, 0.3)}"/><rect x="${x + 204 * s}" y="${y - 900 * s}" width="${26 * s}" height="${900 * s}" fill="${V('#6a4428', 0.2, 0.3)}"/><rect x="${x - 250 * s}" y="${y - 900 * s}" width="${500 * s}" height="${30 * s}" rx="8" fill="#5a3a20"/>`;
  const ch = (900 - 120) * s * prog;
  g += `<rect x="${x - 200 * s}" y="${y - 870 * s}" width="${400 * s}" height="${ch}" fill="${V('#e0d0b0', 0.1, 0.2)}"/>`;
  g += meander(x - 200 * s, x + 200 * s, y - 870 * s + ch * 0.4, 26 * s, '#2a4a7a', '#e0d0b0') + meander(x - 200 * s, x + 200 * s, y - 870 * s + ch * 0.8, 20 * s, '#a8402a', '#e0d0b0');
  for (let i = 0; i < 24; i++) { const tx = x - 196 * s + i * 17 * s; g += `<path d="M${tx},${y - 870 * s + ch} L${tx + (i % 2) * 4},${y - 200 * s}" stroke="#d8c8a8" stroke-width="${1.6 * s}" opacity="0.8"/><path d="M${tx + (i % 2) * 4},${y - 200 * s} L${tx + (i % 2) * 4},${y - 160 * s}" stroke="#d8c8a8" stroke-width="${1.6 * s}"/>`; if (i % 2 === 0) g += `<path d="M${tx - 12 * s},${y - 160 * s} L${tx + 16 * s},${y - 160 * s} L${tx + 8 * s},${y - 110 * s} L${tx - 4 * s},${y - 110 * s} Z" fill="#8a6a50"/>`; }
  g += `<rect x="${x - 210 * s}" y="${y - 870 * s + ch}" width="${420 * s}" height="${14 * s}" rx="5" fill="#7a5430"/>`;
  return g;
}
function hourglass(x, y, s, k, t) {
  // k: 0 — песок сверху, 1 — весь внизу
  const hw = 120 * s, hh = 230 * s;
  let g = `<ellipse cx="${x}" cy="${y + 8 * s}" rx="${200 * s}" ry="${30 * s}" fill="#000" opacity="0.4"/>`;
  g += `<rect x="${x - 170 * s}" y="${y - 30 * s}" width="${340 * s}" height="${34 * s}" rx="${8 * s}" fill="${V('#6a4026', 0.3, 0.35)}"/><rect x="${x - 170 * s}" y="${y - 2 * hh - 64 * s}" width="${340 * s}" height="${34 * s}" rx="${8 * s}" fill="${V('#6a4026', 0.3, 0.35)}"/>`;
  [-1, 1].forEach((sd) => g += `<rect x="${x + sd * 150 * s - 11 * s}" y="${y - 2 * hh - 34 * s}" width="${22 * s}" height="${2 * hh + 8 * s}" fill="${V('#7a4a2a', 0.25, 0.3)}"/>`);
  const cy = y - 30 * s - hh, top = cy - hh;
  const glass = `M${x - hw},${top} L${x + hw},${top} Q${x + hw},${cy - hh * 0.35} ${x + 10 * s},${cy} Q${x + hw},${cy + hh * 0.35} ${x + hw},${cy + hh} L${x - hw},${cy + hh} Q${x - hw},${cy + hh * 0.35} ${x - 10 * s},${cy} Q${x - hw},${cy - hh * 0.35} ${x - hw},${top} Z`;
  def(`<clipPath id="hgc"><path d="${glass}"/></clipPath>`);
  const SAND = '#e8b860';
  const upH = hh * 0.8 * (1 - k), lowH = hh * 0.8 * k + 20 * s;
  g += `<g clip-path="url(#hgc)"><rect x="${x - hw}" y="${cy - upH}" width="${2 * hw}" height="${upH}" fill="${V(SAND, 0.15, 0.25)}"/><path d="M${x - hw},${cy + hh} L${x - hw},${cy + hh - lowH * 0.6} Q${x},${cy + hh - lowH * 1.4} ${x + hw},${cy + hh - lowH * 0.6} L${x + hw},${cy + hh} Z" fill="${V(SAND, 0.15, 0.25)}"/>`;
  if (k < 0.99) g += `<rect x="${x - 3 * s}" y="${cy - 4 * s}" width="${6 * s}" height="${hh - lowH * 0.9}" fill="${SAND}"/>${[0, 1, 2, 3].map((i) => `<circle cx="${x + wave(t, 3, i) * 2 * s}" cy="${cy + ((t * 1.6 + i / 4) % 1) * (hh - lowH)}" r="${3 * s}" fill="#fff0c0" opacity="0.8"/>`).join('')}`;
  g += `</g><path d="${glass}" fill="#c8e0f0" opacity="0.12" stroke="#e8f4ff" stroke-width="${4 * s}" stroke-opacity="0.5"/><path d="M${x - hw * 0.7},${top + 20 * s} Q${x - hw * 0.75},${cy - hh * 0.5} ${x - 30 * s},${cy - 20 * s}" stroke="#fff" stroke-width="${8 * s}" fill="none" opacity="0.35" stroke-linecap="round"/>`;
  return g;
}

// ---------- чудовища ----------
function cyclopsEye(x, y, s, open, look, t) {
  const w = 300 * s, h = 150 * s * open;
  let g = glow(x, y, 520 * s, '#ff6a20', 0.18 * open);
  g += `<path d="M${x - w * 1.5},${y - 160 * s} Q${x},${y - 330 * s} ${x + w * 1.5},${y - 160 * s}" stroke="#2a1a14" stroke-width="${60 * s}" fill="none" stroke-linecap="round"/>`;
  g += `<ellipse cx="${x}" cy="${y}" rx="${w * 1.25}" ry="${210 * s}" fill="${R('#6a4a3a', 0.15, 0.45)}"/>`;
  def(`<clipPath id="eyec"><path d="M${x - w},${y} Q${x},${y - h * 1.6} ${x + w},${y} Q${x},${y + h * 1.6} ${x - w},${y} Z"/></clipPath>`);
  g += `<g clip-path="url(#eyec)"><rect x="${x - w}" y="${y - 260 * s}" width="${2 * w}" height="${520 * s}" fill="${R('#e8d8a8', 0.1, 0.35)}"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${x - w + i * 30 * s},${y + (i - 2) * 30 * s} q${60 * s},${10 * s} ${110 * s},${-6 * s}" stroke="#b83a2a" stroke-width="${3 * s}" fill="none" opacity="0.6"/>`).join('')}<circle cx="${x + look * 90 * s}" cy="${y + 6 * s}" r="${110 * s}" fill="${R('#a86a1a', 0.3, 0.4)}"/><circle cx="${x + look * 90 * s}" cy="${y + 6 * s}" r="${50 * s}" fill="#0a0604"/><circle cx="${x + look * 90 * s + 34 * s}" cy="${y - 26 * s}" r="${16 * s}" fill="#fff" opacity="0.85"/></g>`;
  g += `<path d="M${x - w},${y} Q${x},${y - h * 1.6} ${x + w},${y}" stroke="#3a2418" stroke-width="${14 * s}" fill="none"/><path d="M${x - w},${y} Q${x},${y + h * 1.6} ${x + w},${y}" stroke="#3a2418" stroke-width="${8 * s}" fill="none"/>`;
  for (let i = 0; i < 12; i++) { const k = (i + 0.5) / 12, ex = lerp(x - w, x + w, k), ey = y - h * 1.6 * 2 * k * (1 - k) * 2 * 0.5 * 2 * 0.5; g += `<path d="M${ex},${y - h * 1.6 * 4 * k * (1 - k) * 0.5} l${(k - 0.5) * 30 * s},${-30 * s}" stroke="#1a100a" stroke-width="${5 * s}" stroke-linecap="round"/>`; }
  return g;
}
function cliffRock(x, y, s, flip = false, c = '#1a2228') {
  const f = flip ? -1 : 1;
  return `<path d="M${x},${y} L${x + f * 40 * s},${y - 500 * s} L${x + f * 120 * s},${y - 760 * s} L${x + f * 180 * s},${y - 1100 * s} L${x + f * 240 * s},${y - 980 * s} L${x + f * 330 * s},${y - 1240 * s} L${x + f * 420 * s},${y - 900 * s} L${x + f * 470 * s},${y - 400 * s} L${x + f * 560 * s},${y} Z" fill="${grad([[0, shade(c, 0.12)], [1, shade(c, -0.3)]])}"/><path d="M${x + f * 180 * s},${y - 1100 * s} L${x + f * 200 * s},${y - 600 * s} M${x + f * 330 * s},${y - 1240 * s} L${x + f * 300 * s},${y - 700 * s}" stroke="${shade(c, 0.2)}" stroke-width="${6 * s}" opacity="0.5"/>`;
}
function fog(t, y, op = 0.5, seed = 9, c = '#a8b8c0') { return clouds(t, y, c, op, 10, 18, seed, 300); }
function tinyMan(x, y, s, c = '#140c08', torchOn = false, t = 0) {
  let g = `<circle cx="${x}" cy="${y - 92 * s}" r="${14 * s}" fill="${c}"/><path d="M${x - 16 * s},${y - 76 * s} L${x + 16 * s},${y - 76 * s} L${x + 14 * s},${y - 30 * s} L${x + 10 * s},${y} L${x + 2 * s},${y} L${x},${y - 28 * s} L${x - 2 * s},${y} L${x - 10 * s},${y} L${x - 14 * s},${y - 30 * s} Z" fill="${c}"/>`;
  if (torchOn) g += `<path d="M${x + 14 * s},${y - 70 * s} L${x + 34 * s},${y - 120 * s}" stroke="${c}" stroke-width="${5 * s}"/>` + flame(x + 34 * s, y - 120 * s, 0.12 * s, t) + glow(x + 34 * s, y - 130 * s, 200 * s, '#ffa040', 0.5);
  return g;
}

// ---------- берег Итаки ----------
function ithaca(x, y, s, lit = 1, t = 0) {
  let g = `<path d="M${x - 700 * s},${y} Q${x - 400 * s},${y - 160 * s} ${x - 100 * s},${y - 230 * s} Q${x + 200 * s},${y - 280 * s} ${x + 500 * s},${y - 120 * s} Q${x + 700 * s},${y - 40 * s} ${x + 900 * s},${y} Z" fill="#0c1218"/>`;
  g += `<rect x="${x - 60 * s}" y="${y - 330 * s}" width="${200 * s}" height="${110 * s}" fill="#121a22"/><path d="M${x - 76 * s},${y - 330 * s} L${x + 40 * s},${y - 380 * s} L${x + 156 * s},${y - 330 * s} Z" fill="#0e151c"/>`;
  for (let k = 0; k < 5; k++) g += `<rect x="${x - 50 * s + k * 44 * s}" y="${y - 320 * s}" width="${8 * s}" height="${96 * s}" fill="#1a242e"/>`;
  g += `<rect x="${x + 70 * s}" y="${y - 300 * s}" width="${22 * s}" height="${36 * s}" fill="#ffc060" opacity="${lit * (0.85 + 0.15 * wave(t, 1.3))}"/>` + glow(x + 81 * s, y - 282 * s, 120 * s, '#ffb040', 0.6 * lit);
  return g;
}


// рулевое весло: древко уходит за спину вниз-вправо (рисовать ДО фигуры), рукоять-румпель горизонтально в обеих руках (ПОСЛЕ фигуры с arms: 'hold')
function oarShaft(x, y, s, o) {
  const { top, sl } = geo(x, y, s, o);
  const sy = top + 40 * s, hy = sy + 170 * s;
  return `<path d="M${x + 110 * s},${hy} L${x + 420 * s},${hy + 700 * s}" stroke="${V('#6a4428', 0.25, 0.3)}" stroke-width="${34 * s}" stroke-linecap="round"/><path d="M${x + 360 * s},${hy + 560 * s} L${x + 470 * s},${hy + 760 * s} L${x + 560 * s},${hy + 700 * s} L${x + 440 * s},${hy + 520 * s} Z" fill="#5a3a22"/>`;
}
function tiller(x, y, s, o, t) {
  const { top, sl } = geo(x, y, s, o);
  const sy = top + 40 * s, hy = sy + 170 * s, hr = 27 * s * PROPS.hand;
  const xs = [x - 40 * s * sl, x + 40 * s * sl];
  let g = `<rect x="${xs[0] - 120 * s}" y="${hy - 14 * s}" width="${(xs[1] - xs[0]) + 170 * s}" height="${28 * s}" rx="${12 * s}" fill="${V('#7a5030', 0.3, 0.3)}"/>`;
  xs.forEach((hx) => g += `<circle cx="${hx}" cy="${hy}" r="${hr}" fill="${R(o.skin)}"/><path d="M${hx - hr * 0.55},${hy - hr * 0.35} l${hr * 1.1},0 M${hx - hr * 0.55},${hy + hr * 0.05} l${hr * 1.1},0 M${hx - hr * 0.5},${hy + hr * 0.45} l${hr},0" stroke="${shade(o.skin, -0.22)}" stroke-width="${3.5 * s}" stroke-linecap="round"/>`);
  return g;
}
// челнок с нитью в руках Пенелопы (arms: 'hold')
function shuttle(x, y, s, o, tx, ty) {
  const { top } = geo(x, y, s, o);
  const sy = top + 40 * s, cx = x, cy = sy + 165 * s;
  return `<path d="M${cx},${cy} Q${(cx + tx) / 2},${cy + 60 * s} ${tx},${ty}" stroke="#e0d0b0" stroke-width="${2.5 * s}" fill="none"/><path d="M${cx - 90 * s},${cy} Q${cx},${cy - 34 * s} ${cx + 90 * s},${cy} Q${cx},${cy + 34 * s} ${cx - 90 * s},${cy} Z" fill="${V('#8a5a30', 0.3, 0.3)}"/><ellipse cx="${cx}" cy="${cy}" rx="${30 * s}" ry="${11 * s}" fill="#e0d0b0"/>` + [-1, 1].map((sd) => `<circle cx="${x + sd * 40 * s}" cy="${sy + 170 * s}" r="${27 * s * PROPS.hand}" fill="${R(o.skin)}"/>`).join('');
}

const shots = {
  // 1. Хук. Крупно Одиссей на носу корабля, мокрое от брызг лицо, взгляд вдаль. Камера плавно отъезжает:
  //    позади на закате дымится Троя на холме, впереди — бескрайнее море.
  troy(t, T) {
    const k = ease(t / T), turn = io((t - at(2.6)) / 0.8);
    return {
      cam: { z: lerp(1.32, 1.0, k), x: lerp(60, 0, k), y: lerp(-150, 0, k) },
      els: [
        sky('#1a1a2e', '#6a3a3a', '#e8803a', '#ffb860'),
        glow(260, 1040, 520, '#ffd080', 0.7),
        clouds(t, 520, '#f0a060', 0.35, 8, 8, 3),
        clouds(t, 300, '#3a2a3a', 0.5, 7, 6, 4),
        par(lerp(-20, 30, k), 0, troyWalls(270, 1120, 0.62, t, 1)),
        sea(t, 1110, '#5a4a5a', '#ffc890', 0.7, 2200, 1),
        sunGlitter(t, 260, 1120, 1600, '#ffd890', 40),
        par(lerp(40, -40, k), 0, galley(820, 1500, 0.42, t, { rowers: 0, oars: 8, rock: 1 })),
        cloakBack(640, 2080, 1.85, { ...ODY, wind: 0.7 }, t),
        human(640, 2080, 1.85, { ...ODY, cloak: null, arms: 'down', wet: true, look: lerp(-0.6, 0.15, turn), frown: lerp(0.6, 0.3, turn), lookUp: 0.15, blink: blink(t, 0.4), nod: wave(t, 0.25) * 0.4 }),
        // борт корабля под героем
        `<path d="M-300,1640 Q540,1590 1380,1660 L1380,2300 L-300,2300 Z" fill="${V('#3a2418', 0.2, 0.4)}"/><path d="M-300,1650 Q540,1600 1380,1670" stroke="#a8402a" stroke-width="18" fill="none"/>`,
        grade('#ffb060', 0.18),
        topShade(820, 0.45),
      ],
    };
  },

  // 2. Нижний ракурс: ночь, огромный деревянный конь у ворот Трои. На «придумал» открывается люк, падает канат,
  //    воины спускаются; на «Троя пала» за стеной вспыхивает зарево. Потом камера наезжает на Одиссея.
  horse(t, T) {
    const k = ease(t / T), hatch = io((t - at(0.5)) / 0.8), fall = io((t - at(2.1)) / 1.0);
    const push = io((t - at(3.4)) / 1.8);
    const men = (i) => { const d = io((t - at(1.0 + i * 0.45)) / 0.7); return d; };
    const els = [
      sky('#07080f', '#141a2e', '#2a2030', '#1a1010'),
      `<g opacity="${fall}">${sky('#0a0808', '#2a1418', '#7a3420', '#2a1410')}</g>`,
      glow(540, 900, 900, '#ff6a20', 0.5 * fall),
      `<g transform="translate(0 0)">${troyWalls(540, 1180, 1.3, t, fall, '#2a1a1a')}</g>`,
      `<rect x="-400" y="1180" width="1880" height="900" fill="${V('#2a2018', 0.1, 0.5)}"/>`,
      glow(540, 1180, 700, '#ff8030', 0.25 * fall),
      woodHorse(560, 1560, 0.78, t, hatch),
    ];
    // воины по канату
    for (let i = 0; i < 3; i++) {
      const d = men(i), mx = 560 + 20 * 0.78 + i * 40, my = lerp(1560 - 300 * 0.78, 1560, d);
      if (d > 0) els.push(human(mx - 60 + i * 120 * d, my + 40, 0.42, { ...MEN[i], arms: d < 1 ? 'raise' : 'down', look: 0.3, blink: blink(t, i) }, t));
    }
    els.push(
      floorShadow(lerp(-260, 250, push), 1760, 150),
      human(lerp(-260, 250, push), 1760, 0.95, { ...ODY, arms: 'down', step: push < 0.98 ? wave(t, 1.6) : 0, look: 0.6, lookUp: 0.1, frown: lerp(0.5, 0.15, io((t - at(5.4)) / 0.6)), blink: blink(t, 0.9), nod: wave(t, 0.3) * 0.4 }, t),
      grade('#ff8040', 0.12 + 0.1 * fall),
      topShade(860, 0.5),
    );
    return { cam: { z: lerp(1.0, 1.08, k) + push * 0.08, x: lerp(0, 30, k) + push * 100, y: lerp(30, -30, k) - push * 40 }, els };
  },

  // 3. Шторм. Вид сверху: крошечный корабль, волна встаёт стеной, в пене угадывается лицо бога морей.
  //    На «топить» — растворение в крупный план: Одиссей под ливнем держит рулевое весло.
  storm(t, T) {
    const k = ease(t / T), rise = io((t - at(0.9)) / 1.6), face = io((t - at(1.2)) / 1.2), cut = io((t - at(3.3)) / 0.9);
    const A = [
      sky('#0a1418', '#14262c', '#1e3a40', '#0e2024'),
      sea(t * 1.8, 300, '#1e4048', '#cfe8e8', 2.2, 2300, 3),
      // волна-стена
      `<g transform="translate(0 ${lerp(500, 0, rise)})"><path d="M-400,900 Q100,${lerp(700, 380, rise)} 700,${lerp(760, 420, rise)} Q1100,${lerp(800, 500, rise)} 1480,${lerp(700, 480, rise)} L1480,1300 L-400,1300 Z" fill="${grad([[0, '#3a7078'], [0.5, '#1e4850'], [1, '#0e2a30']])}"/>
        <g opacity="${0.55 * face}" stroke="#e8f4f4" fill="none" stroke-linecap="round"><path d="M330,${lerp(800, 620, rise)} q70,-40 140,0" stroke-width="16"/><path d="M640,${lerp(810, 630, rise)} q70,-40 140,0" stroke-width="16"/><ellipse cx="400" cy="${lerp(840, 660, rise)}" rx="30" ry="14" fill="#e8f4f4" opacity="0.7"/><ellipse cx="710" cy="${lerp(850, 670, rise)}" rx="30" ry="14" fill="#e8f4f4" opacity="0.7"/><path d="M520,${lerp(880, 700, rise)} q20,60 0,90" stroke-width="10"/><path d="M380,${lerp(960, 780, rise)} q160,60 320,0" stroke-width="12"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${380 + i * 60},${lerp(990, 810, rise)} q${-30 + wave(t, 0.6, i) * 20},${60 + i * 12} ${(i % 2 ? 24 : -18)},${180 + (i % 3) * 40}" stroke-width="10"/>`).join('')}</g>
        ${[...Array(18)].map((_, i) => `<circle cx="${-300 + i * 100 + wave(t, 0.8, i) * 20}" cy="${lerp(820, 440, rise) + Math.sin(i) * 60}" r="${30 + (i % 3) * 14}" fill="#e8f4f4" opacity="0.5"/>`).join('')}</g>`,
      galley(560, lerp(1440, 1400, rise), 0.36, t * 2, { sail: 1, torn: true, rowers: 6, oars: 10, rock: 10 }),
      rain(t, 110, 0.55, 31, 0.3),
      grade('#3a8a9a', 0.15),
    ];
    const B = [
      sky('#0a1418', '#122228', '#1a3238'),
      sea(t * 1.8, 1100, '#1e4048', '#cfe8e8', 1.8, 2300, 4),
      `<path d="M-300,1560 Q540,1520 1380,1580 L1380,2300 L-300,2300 Z" fill="${V('#2a1c14', 0.15, 0.4)}"/>`,
      human(520, 2060, 1.65, { ...ODY, arms: 'hold', wet: true, look: 0.2, frown: 0.85, squint: true, blink: false, nod: wave(t, 0.8) * 0.5, wind: 1 }, t),
      oarShaft(520, 2060, 1.65, ODY),
      tiller(520, 2060, 1.65, ODY, t),
      rain(t, 150, 0.7, 33, 0.35),
      grade('#3a8a9a', 0.18),
    ];
    return {
      cam: {},
      els: [camG({ z: lerp(1.0, 1.1, k), y: lerp(0, -40, k) }, A, 1 - cut), camG({ z: lerp(1.12, 1.0, cut), x: 0, y: 0 }, B, cut), topShade(860, 0.5)],
    };
  },

  // 4. Дворец Итаки ночью: женихи пируют за длинным столом, главарь смотрит исподлобья;
  //    на «сына» в дверях справа — Телемах, женихи переглядываются. Пасхалка kinoplot.film на амфоре.
  feast(t, T) {
    const k = ease(t / T), tel = io((t - at(3.5)) / 0.9), turn = io((t - at(4.3)) / 0.6);
    return {
      cam: { z: lerp(1.04, 1.12, k), x: lerp(60, -60, k), y: lerp(0, -20, k) },
      els: [
        `<rect x="-400" y="-300" width="1880" height="2600" fill="${grad([[0, '#140c08'], [0.5, '#3a2214'], [1, '#1a0e08']])}"/>`,
        // фрески и меандр
        meander(-400, 1480, 760, 44, '#2a1a10', '#a8582a'),
        `<rect x="-400" y="804" width="1880" height="420" fill="${V('#6a3a22', 0.1, 0.3)}"/>`,
        `<g opacity="0.45">${[0, 1, 2, 3].map((i) => `<path d="M${-60 + i * 330},1080 q60,-120 140,-60 q60,40 120,-40" stroke="#d8a060" stroke-width="10" fill="none"/><circle cx="${40 + i * 330}" cy="980" r="26" fill="#2a4a6a"/>`).join('')}</g>`,
        column(-60, 600, 1300, 90), column(1140, 600, 1300, 90),
        // дверной проём справа
        `<rect x="820" y="820" width="260" height="480" fill="${grad([[0, '#0a0a12'], [1, '#141420']])}"/><rect x="806" y="800" width="288" height="26" fill="#5a3a22"/>`,
        glow(950, 1200, 200, '#6a8aaa', 0.18),
        `<g opacity="${tel}">${floorShadow(950, 1300, 80)}${human(950, 1300, 0.62, { ...TEL, arms: 'down', look: -0.6, frown: 0.5, blink: blink(t, 1.3) }, t)}</g>`,
        torch(80, 820, 1.1, t, 0), torch(760, 830, 1.0, t, 1.4),
        // женихи за столом
        human(170, 1560, 0.82, { ...SUIT[1], arms: 'cheers', look: lerp(0.3, 0.9, turn), blink: blink(t, 0.2), nod: wave(t, 0.7) * 0.6 }, t),
        cup(170 + 160 * 0.82, 1560 - 545 * 0.82, 0.9),
        human(640, 1560, 0.8, { ...SUIT[2], arms: 'table', look: lerp(-0.5, 0.9, turn), smile: turn < 0.5, blink: blink(t, 1.1) }, t),
        human(400, 1530, 0.92, { ...SUIT[0], arms: 'table', look: lerp(0.0, 0.9, turn), lookUp: -0.1, blink: blink(t, 2.1), nod: wave(t, 0.3) * 0.5 }, t),
        feastTable(-120, 860, 1420, t),
        cup(300, 1418, 1), cup(560, 1418, 1),
        amphora(70, 1800, 1.0, '#b8582a', true),
        glow(300, 1300, 600, '#ffa040', 0.2),
        grade('#ff9040', 0.16),
        topShade(860, 0.5),
      ],
    };
  },

  // 5. Крупно песочные часы — песок бежит. За ними у ткацкого станка Пенелопа смотрит в окно на море.
  //    На «убить» по стене ползёт тень человека с копьём.
  hourglass(t, T) {
    const k = ease(t / T), sh = io((t - at(2.9)) / 1.0);
    return {
      cam: { z: lerp(1.06, 1.0, k), x: lerp(-30, 20, k), y: lerp(20, 0, k) },
      els: [
        `<rect x="-400" y="-300" width="1880" height="2600" fill="${grad([[0, '#1a1410'], [0.5, '#4a3020'], [1, '#2a1a10']])}"/>`,
        spearShadow(1060, 1560, 1.0, 0.55 * sh),
        // окно с морем
        `<rect x="560" y="720" width="380" height="520" rx="10" fill="#0e1a24"/>`,
        `<svg x="560" y="720" width="380" height="520" viewBox="0 0 380 520" overflow="hidden"><rect width="380" height="520" fill="${grad([[0, '#1e3050'], [0.55, '#e8a060'], [1, '#5a4a5a']])}"/>${glow(190, 290, 200, '#ffd080', 0.7)}<g transform="translate(-350 -800) scale(1)">${sea(t, 1090, '#3a4a6a', '#ffd0a0', 0.4, 1400, 5)}</g></svg>`,
        `<rect x="550" y="710" width="400" height="540" rx="10" fill="none" stroke="#6a4428" stroke-width="22"/><path d="M750,720 L750,1240" stroke="#6a4428" stroke-width="10"/>`,
        glow(750, 980, 500, '#ffb060', 0.25),
        loom(330, 1560, 0.82, 0.55),
        floorShadow(420, 1560, 120),
        human(420, 1560, 0.88, { ...PEN, arms: 'hold', look: lerp(0.4, 0.9, k), lookUp: 0.15, blink: blink(t, 0.6), nod: wave(t, 0.25) * 0.4 }, t),
        shuttle(420, 1560, 0.88, PEN, 300, 1180),
        `<rect x="-400" y="1560" width="1880" height="700" fill="${V('#3a2414', 0.1, 0.4)}"/>`,
        // стол и часы на переднем плане
        `<rect x="-400" y="1760" width="1880" height="60" fill="${V('#5a3820', 0.2, 0.3)}"/><rect x="-400" y="1816" width="1880" height="400" fill="#1e120a"/>`,
        hourglass(760, 1770, 1.05, lerp(0.25, 0.75, k), t),
        grade('#ffa050', 0.15),
        topShade(820, 0.5),
      ],
    };
  },

  // 6. Мелькающие кадры без контекста: в тёмной пещере открывается огромный глаз, перед ним крошечные люди с факелом;
  //    на «острова» — растворение: корабль между острыми скалами в тумане, гребцов на вёслах мало.
  monsters(t, T) {
    const k = ease(t / T), open = io((t - at(1.6)) / 0.6), look = lerp(0.4, -0.3, io((t - at(2.0)) / 0.8)), cut = io((t - at(2.5)) / 0.9);
    const A = [
      `<rect x="-400" y="-300" width="1880" height="2600" fill="${grad([[0, '#050403'], [0.5, '#1a120c'], [1, '#0a0705']])}"/>`,
      cyclopsEye(540, 1000, 1.0, open, look, t),
      `<path d="M-400,1380 Q540,1320 1480,1400 L1480,2300 L-400,2300 Z" fill="${V('#1a120c', 0.1, 0.4)}"/>`,
      glow(560, 1480, 500, '#ffa040', 0.35),
      tinyMan(500, 1520, 1.3, '#120a06', true, t), tinyMan(600, 1530, 1.2, '#120a06'), tinyMan(430, 1540, 1.15, '#120a06'),
      grade('#ff8040', 0.1),
    ];
    const B = [
      sky('#3a4650', '#6a7880', '#8a989e'),
      sea(t, 1150, '#2a3a42', '#c8d4d8', 0.8, 2300, 6),
      cliffRock(-260, 1400, 1.0, false, '#1a2228'),
      cliffRock(1340, 1420, 1.0, true, '#1e262c'),
      fog(t, 900, 0.6, 11),
      galley(lerp(500, 600, k), 1360, 0.4, t, { rowers: 3, oars: 4, sail: 0, rock: 2 }),
      fog(t, 1250, 0.45, 13, '#c8d4d8'),
      grade('#8ab0c0', 0.12),
    ];
    return {
      cam: {},
      els: [camG({ z: lerp(1.0, 1.12, k), y: 0 }, A, 1 - cut), camG({ z: lerp(1.15, 1.02, cut), x: lerp(40, -20, k), y: 0 }, B, cut), topShade(840, 0.5)],
    };
  },

  // 7. Через плечо: Одиссей на скале над морем, плащ на ветру, на горизонте острова в рассветной дымке.
  //    Камера плавно едет вдоль берега.
  cliff(t, T) {
    const k = ease(t / T);
    return {
      cam: { z: lerp(1.0, 1.06, k), x: lerp(-70, 70, k), y: 0 },
      els: [
        sky('#2a3a5a', '#c88a7a', '#ffd0a0', '#e8b890'),
        glow(720, 1040, 500, '#fff0c0', 0.65),
        clouds(t, 600, '#ffd8c0', 0.35, 8, 6, 7),
        par(lerp(30, -30, k), 0, `<path d="M300,1080 q80,-60 160,-20 q60,30 120,0 L620,1090 Z" fill="#8a7a8a" opacity="0.6"/><path d="M820,1085 q60,-40 120,-10 q40,20 90,5 L1060,1090 Z" fill="#7a6a7a" opacity="0.55"/><path d="M-100,1090 q120,-90 260,-30 L200,1095 Z" fill="#8a7a8a" opacity="0.5"/>`),
        sea(t, 1080, '#4a6a8a', '#ffe0c0', 0.5, 2200, 7),
        sunGlitter(t, 720, 1090, 1500, '#fff0c8', 46, 9),
        par(lerp(60, -60, k), 0, galley(700, 1260, 0.2, t, { rowers: 0, oars: 6, rock: 1 })),
        // скала на переднем плане
        par(lerp(80, -80, k), 0, `<path d="M-400,1560 L-120,1380 L180,1420 L420,1500 L700,1560 L760,2300 L-400,2300 Z" fill="${grad([[0, '#5a4a40'], [1, '#1a1410']])}"/><path d="M-120,1380 L40,1500 M180,1420 L260,1560" stroke="#7a6a5a" stroke-width="6" opacity="0.6"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${-80 + i * 110},${1440 + (i % 3) * 20} q${6 + wave(t, 0.5, i) * 8},-40 ${14},-70" stroke="#6a7a3a" stroke-width="6" fill="none"/>`).join('')}`),
        par(lerp(110, -110, k), 0, backView(260, 2140, 1.3, { ...ODY, cloak: '#6a1612' }, t)),
        grade('#ffb080', 0.16),
        topShade(800, 0.45),
      ],
    };
  },

  // 8. Ночь, луна. Крупно Одиссей на корабле, лицо в лунном свете; на «дома» — растворение:
  //    вдали на тёмном берегу горит одинокое окно дворца.
  night(t, T) {
    const k = ease(t / T), cut = io((t - at(1.5)) / 0.9);
    const MOON = (x, y, r) => glow(x, y, r * 5, '#c8d8ff', 0.45) + `<circle cx="${x}" cy="${y}" r="${r}" fill="#f2f0e6"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.25}" r="${r * 0.2}" fill="#dcd8cc"/>`;
    const A = [
      sky('#05070f', '#0e1830', '#1a2a48'),
      (() => { reseed(5); let s = ''; for (let i = 0; i < 70; i++) s += `<circle cx="${rnd() * 1080}" cy="${rnd() * 1000}" r="${rnd() < 0.1 ? 2.6 : 1.3}" fill="#fff" opacity="${(0.3 + rnd() * 0.6) * (0.6 + 0.4 * wave(t, 0.3 + rnd() * 0.5, i))}"/>`; return s; })(),
      MOON(850, 560, 56),
      sea(t, 1100, '#14243a', '#9ab0d0', 0.6, 2200, 8),
      sunGlitter(t, 850, 1110, 1500, '#c8d8ff', 36, 12),
      cloakBack(540, 2140, 1.9, { ...ODY, wind: 0.4 }, t),
      human(540, 2140, 1.9, { ...ODY, cloak: null, arms: 'down', look: lerp(0.5, 0.2, k), lookUp: 0.2, frown: 0.55, blink: blink(t, 0.7), nod: wave(t, 0.25) * 0.4 }),
      `<path d="M-300,1700 Q540,1650 1380,1720 L1380,2300 L-300,2300 Z" fill="${V('#1a1418', 0.15, 0.4)}"/><path d="M-300,1710 Q540,1660 1380,1730" stroke="#3a2a3a" stroke-width="16" fill="none"/>`,
      glow(800, 900, 500, '#a8c0ff', 0.15),
      grade('#6a8ac8', 0.2),
    ];
    const B = [
      sky('#05070f', '#0e1830', '#1a2a48'),
      (() => { reseed(6); let s = ''; for (let i = 0; i < 80; i++) s += `<circle cx="${rnd() * 1080}" cy="${rnd() * 1100}" r="${rnd() < 0.1 ? 2.6 : 1.3}" fill="#fff" opacity="${(0.3 + rnd() * 0.6) * (0.6 + 0.4 * wave(t, 0.3 + rnd() * 0.5, i))}"/>`; return s; })(),
      MOON(220, 640, 46),
      ithaca(540, 1160, 1.0, 1, t),
      sea(t, 1160, '#101c2e', '#8aa0c0', 0.5, 2200, 9),
      `<rect x="${540 + 70}" y="1170" width="22" height="260" fill="#ffc060" opacity="0.22" filter="url(#blur8)"/>`,
      galley(lerp(220, 300, k), 1480, 0.3, t, { dark: true, rowers: 3, oars: 6, rock: 1 }),
      grade('#6a8ac8', 0.2),
    ];
    return {
      cam: {},
      els: [camG({ z: lerp(1.0, 1.06, k), y: 0 }, A, 1 - cut), camG({ z: lerp(1.0, 1.1, cut), x: 0, y: 0 }, B, cut), topShade(820, 0.45)],
    };
  },
};

run(shots);
