// «Покерфейс» (2022) — 8 сцен в 2D-векторе. Имя плана = set сцены в videos/poker-face/script.json.
// Режиссура — videos/poker-face/storyboard.md: у каждой сцены свой план, ракурс и движение камеры, события — на словах озвучки.
// Джейк — пепельно-русые волосы назад, короткая седая борода; примета во всех сценах — тёмный костюм, чёрная рубашка и галстук, золотой перстень.
// Майки — зелёный бомбер с бордовой вставкой, русая борода. Дрю — смуглый, бирюзовый пиджак, цепочка. Алекс — очки. Пол — лысый, бородка.
// Свет: закат → холод (1) → сумерки (2) → тёплый вечер (3–4) → зелёный яд (4–5) → красный (6) → синяя ночь (7) → тёплая лампа (8).
// Зона текста y≈290–700 — лица ниже 720; ниже 1500 — только стол/пол; правые ~150 px — без главного.
import { run, person, setProportions, V, R, grad, glow, rnd, reseed, shade, lerp, clamp, wave, silFilter } from './core.js';

const PROPS = { head: 0.64, legs: 1.35, torso: 1.15, slim: 0.84, hand: 0.72 };
setProportions(PROPS);
const D = 4 / 30; // AUDIO_DELAY
const at = (w) => w + D; // секунда слова озвучки в клипе
const io = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const blink = (t, ph = 0) => ((t + ph) % 3.7) < 0.13;
const grade = (c, op) => `<rect x="-900" y="-900" width="2880" height="3720" fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;
const tint = (c, op) => `<rect x="-900" y="-900" width="2880" height="3720" fill="${c}" opacity="${op}"/>`;
const topShade = (h = 820, a = 0.55) => `<rect x="-900" y="-900" width="2880" height="${h + 900}" fill="${grad([[0, '#000', a], [0.6, '#000', a * 0.4], [1, '#000', 0]])}"/>`;
const par = (dx, dy, svg) => `<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})">${svg}</g>`;
const txt = (x, y, s, size, c, op = 1, rot = 0, weight = 700, font = 'Montserrat, Manrope, sans-serif', ls = 2) => `<text x="${x}" y="${y}" font-family="${font}" font-weight="${weight}" font-size="${size}" letter-spacing="${ls}" fill="${c}" opacity="${op}" text-anchor="middle"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}>${s}</text>`;
const camTo = (z, fx, fy, sx, sy) => ({ z, x: sx - 540 - z * (fx - 540), y: sy - 960 - z * (fy - 960) });
const screen = (cam, svg) => `<g transform="translate(540 960) scale(${1 / cam.z}) translate(${-540 - cam.x} ${-960 - cam.y})">${svg}</g>`;

// ---------- персонажи ----------
const JAKE = { shirt: '#30323a', pants: '#24262c', skin: '#e2ad8c', hair: '#a8906c', iris: '#4a6a8a', beard: false, frown: 0.45, suit: true, greyBeard: '#d8d2c8', sweep: true };
const MIKEY = { shirt: '#4e6c4a', pants: '#2c2a28', skin: '#e6b292', hair: '#6a4a2c', iris: '#4a6a7a', beard: true, frown: 0.25, bomber: true };
const DREW = { shirt: '#1f6070', pants: '#22262a', skin: '#8a5a40', hair: '#16100c', iris: '#2a1a10', beard: true, frown: 0.3, chain: true, blazer: true, buzz: true };
const ALEX = { shirt: '#5c6068', pants: '#2a2c30', skin: '#e8b898', hair: '#2a2018', iris: '#3a2a1a', beard: false, frown: 0.3, glasses: true, blazer: true };
const PAUL = { shirt: '#5e4232', pants: '#2a2420', skin: '#d8a07c', hair: '#3a2a20', iris: '#3a2a1a', beard: true, shaved: true, frown: 0.35, blazer: true };

function geo(x, y, s, o = {}) {
  const p = { ...PROPS, ...o };
  const hs = s * p.head, hr = 90 * hs;
  const pose = o.pose || 'stand';
  const legH = (pose === 'crouch' ? 90 : pose === 'sit' ? 0 : 210) * p.legs;
  const ty = y - legH * s, top = ty - 210 * s * p.torso;
  return { hs, hr, top, ty, headY: top - hr * 0.8 + (o.nod || 0) * 6 * hs, sy: top + 38 * s };
}
// одежда фильма поверх торса (под руками и головой) + детали лица (поверх головы)
function dress(x, y, s, o) {
  const { hs, hr, top, ty, headY } = geo(x, y, s, o);
  let b = '', front = '';
  if (o.suit) { // тёмный пиджак, чёрная рубашка, тёмный галстук
    b += `<path d="M${x - 44 * s},${top + 2 * s} L${x + 44 * s},${top + 2 * s} L${x + 22 * s},${ty} L${x - 22 * s},${ty} Z" fill="${V('#141416', 0.08, 0.1)}"/>`;
    b += `<path d="M${x - 11 * s},${top + 18 * s} L${x + 11 * s},${top + 18 * s} L${x + 15 * s},${top + 150 * s} L${x},${top + 172 * s} L${x - 15 * s},${top + 150 * s} Z" fill="#202026"/><path d="M${x - 13 * s},${top + 6 * s} L${x + 13 * s},${top + 6 * s} L${x + 9 * s},${top + 22 * s} L${x - 9 * s},${top + 22 * s} Z" fill="#2a2a30"/>`;
    [-1, 1].forEach((sd) => b += `<path d="M${x + sd * 40 * s},${top - 2 * s} L${x + sd * 70 * s},${top + 40 * s} L${x + sd * 44 * s},${top + 74 * s} L${x + sd * 26 * s},${top + 170 * s} L${x + sd * 50 * s},${ty} L${x + sd * 96 * s},${ty} L${x + sd * 102 * s},${top + 30 * s} Z" fill="${shade(o.shirt, -0.12)}" stroke="${shade(o.shirt, 0.18)}" stroke-width="${2 * s}"/>`);
    b += `<path d="M${x - 70 * s},${top + 120 * s} l30,0" stroke="${shade(o.shirt, 0.2)}" stroke-width="${3 * s}"/>`;
  }
  if (o.blazer) { // пиджак поверх тёмной футболки/рубашки
    b += `<path d="M${x - 40 * s},${top + 2 * s} L${x + 40 * s},${top + 2 * s} L${x + 20 * s},${ty} L${x - 20 * s},${ty} Z" fill="${V(o.tee || '#1c1c20', 0.1, 0.1)}"/>`;
    [-1, 1].forEach((sd) => b += `<path d="M${x + sd * 36 * s},${top - 2 * s} L${x + sd * 62 * s},${top + 46 * s} L${x + sd * 34 * s},${top + 80 * s} L${x + sd * 22 * s},${ty} L${x + sd * 96 * s},${ty} L${x + sd * 102 * s},${top + 30 * s} Z" fill="${shade(o.shirt, -0.08)}" stroke="${shade(o.shirt, 0.2)}" stroke-width="${2 * s}"/>`);
  }
  if (o.chain) b += `<path d="M${x - 30 * s},${top + 4 * s} Q${x},${top + 110 * s} ${x + 30 * s},${top + 4 * s}" stroke="#d8d0b8" stroke-width="${4 * s}" fill="none"/><path d="M${x},${top + 80 * s} l-8,10 l8,24 l8,-24 Z" fill="#e8e0c8"/>`;
  if (o.bomber) { // зелёный бомбер с бордовой вставкой на груди и рёбрами
    b += `<path d="M${x - 98 * s},${top + 70 * s} L${x + 98 * s},${top + 70 * s} L${x + 98 * s},${top + 120 * s} L${x - 98 * s},${top + 120 * s} Z" fill="${V('#7a2a30', 0.12, 0.2)}"/>`;
    b += `<path d="M${x - 40 * s},${top} Q${x},${top + 26 * s} ${x + 40 * s},${top}" stroke="#7a2a30" stroke-width="${14 * s}" fill="none"/><path d="M${x},${top + 16 * s} L${x},${ty}" stroke="${shade(o.shirt, -0.35)}" stroke-width="${4 * s}"/>`;
    b += `<rect x="${x - 98 * s}" y="${ty - 24 * s}" width="${196 * s}" height="${24 * s}" fill="#7a2a30"/>`;
  }
  // лицо: седая борода (у Джейка), волосы назад, очки, стрижка
  if (o.greyBeard) {
    const c = o.greyBeard;
    front += `<path d="M${x - hr * 0.86},${headY + 8 * hs} Q${x - hr * 0.82},${headY + hr * 1.18} ${x},${headY + hr * 1.16} Q${x + hr * 0.82},${headY + hr * 1.18} ${x + hr * 0.86},${headY + 8 * hs} Q${x + hr * 0.55},${headY + hr * 0.5} ${x},${headY + hr * 0.52} Q${x - hr * 0.55},${headY + hr * 0.5} ${x - hr * 0.86},${headY + 8 * hs} Z" fill="${V(c, 0.08, 0.18)}"/>`;
    front += `<path d="M${x - 32 * hs},${headY + 50 * hs} Q${x - 14 * hs},${headY + 36 * hs} ${x},${headY + 44 * hs} Q${x + 14 * hs},${headY + 36 * hs} ${x + 32 * hs},${headY + 50 * hs} Q${x},${headY + 46 * hs} ${x - 32 * hs},${headY + 50 * hs} Z" fill="${shade(c, -0.12)}"/>`;
    front += `<path d="M${x - 14 * hs},${headY + 60 * hs} Q${x},${headY + 63 * hs} ${x + 14 * hs},${headY + 60 * hs}" stroke="#8a4a3a" stroke-width="${4 * hs}" fill="none" stroke-linecap="round"/>`;
  }
  if (o.sweep) { // волосы зачёсаны назад, с сединой
    front += `<path d="M${x - hr * 0.96},${headY - 2 * hs} Q${x - hr * 0.98},${headY - hr * 1.18} ${x},${headY - hr * 1.12} Q${x + hr * 0.98},${headY - hr * 1.18} ${x + hr * 0.96},${headY - 2 * hs} Q${x + hr * 0.8},${headY - hr * 0.62} ${x},${headY - hr * 0.7} Q${x - hr * 0.8},${headY - hr * 0.62} ${x - hr * 0.96},${headY - 2 * hs} Z" fill="${V(o.hair, 0.22, 0.12)}"/>`;
    for (const dx of [-0.5, -0.2, 0.15, 0.45]) front += `<path d="M${x + dx * hr},${headY - hr * 0.72} Q${x + dx * hr * 1.1},${headY - hr * 0.98} ${x + dx * hr * 0.8},${headY - hr * 1.1}" stroke="${shade(o.hair, -0.3)}" stroke-width="${3 * hs}" fill="none"/>`;
    front += `<path d="M${x - hr * 0.9},${headY - hr * 0.1} Q${x - hr * 0.92},${headY - hr * 0.5} ${x - hr * 0.7},${headY - hr * 0.62}" stroke="#d8d4cc" stroke-width="${8 * hs}" fill="none" opacity="0.7"/><path d="M${x + hr * 0.9},${headY - hr * 0.1} Q${x + hr * 0.92},${headY - hr * 0.5} ${x + hr * 0.7},${headY - hr * 0.62}" stroke="#d8d4cc" stroke-width="${8 * hs}" fill="none" opacity="0.7"/>`;
  }
  if (o.buzz) front += `<path d="M${x - hr * 0.92},${headY - hr * 0.2} Q${x - hr * 0.9},${headY - hr * 1.05} ${x},${headY - hr * 1.02} Q${x + hr * 0.9},${headY - hr * 1.05} ${x + hr * 0.92},${headY - hr * 0.2} Q${x + hr * 0.7},${headY - hr * 0.68} ${x},${headY - hr * 0.72} Q${x - hr * 0.7},${headY - hr * 0.68} ${x - hr * 0.92},${headY - hr * 0.2} Z" fill="${o.hair}"/>`;
  if (o.glasses && !o.glassesOff) {
    [-1, 1].forEach((sd) => front += `<rect x="${x + sd * 34 * hs - 24 * hs}" y="${headY + 2 * hs - 18 * hs}" width="${48 * hs}" height="${36 * hs}" rx="${10 * hs}" fill="#c8e0f0" fill-opacity="0.15" stroke="#141414" stroke-width="${6 * hs}"/>`);
    front += `<path d="M${x - 10 * hs},${headY - 4 * hs} L${x + 10 * hs},${headY - 4 * hs}" stroke="#141414" stroke-width="${5 * hs}"/>`;
  }
  if (o.sweat) front += `<path d="M${x + hr * 0.55},${headY - hr * 0.4} q-6,12 0,18 q6,-6 0,-18 Z" fill="#cfe8ff" opacity="${o.sweat}"/>`;
  if (o.browUp) front += `<path d="M${x + 14 * hs},${headY - 34 * hs} Q${x + 34 * hs},${headY - 46 * hs} ${x + 56 * hs},${headY - 36 * hs}" stroke="${shade(o.hair, -0.2)}" stroke-width="${11 * hs}" fill="none" stroke-linecap="round" opacity="${o.browUp}"/>`;
  return { b, front };
}
// руки: двухзвенные, с обводкой, без растяжения (как в «Бате» / «Операции „Фортуна“»)
function arm(x, y, s, o, side, target, item) {
  const { top } = geo(x, y, s, o);
  const sl = o.slim ?? PROPS.slim;
  const Sx = x + side * 96 * s * sl, Sy = top + 38 * s;
  const L1 = 120 * s * (o.armK ?? 1), L2 = 116 * s * (o.armK ?? 1);
  let [Hx, Hy] = target || [x + side * 104 * s * sl, Sy + 230 * s];
  let dx = Hx - Sx, dy = Hy - Sy, d = Math.hypot(dx, dy);
  const dmax = L1 + L2 - 2, dmin = Math.abs(L1 - L2) + 30 * s;
  if (d > dmax) { Hx = Sx + dx * dmax / d; Hy = Sy + dy * dmax / d; d = dmax; }
  if (d < dmin) { Hx = Sx + dx * dmin / (d || 1); Hy = Sy + dy * dmin / (d || 1); d = dmin; }
  const ux = (Hx - Sx) / d, uy = (Hy - Sy) / d, a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const Px = Sx + ux * a, Py = Sy + uy * a;
  const c1 = [Px - uy * h, Py + ux * h], c2 = [Px + uy * h, Py - ux * h];
  const score = (E) => 0.45 * side * (E[0] - Sx) + (E[1] - Sy);
  const [Ex, Ey] = (o.elbowUp ? score(c1) < score(c2) : score(c1) >= score(c2)) ? c1 : c2;
  const sleeve = o.sleeve || o.shirt, w = 50 * s * sl;
  const line = `M${Sx},${Sy} L${Ex},${Ey} L${Hx},${Hy}`;
  const cx = Hx + (Ex - Hx) * 0.2, cy = Hy + (Ey - Hy) * 0.2, cx2 = Hx + (Ex - Hx) * 0.1, cy2 = Hy + (Ey - Hy) * 0.1;
  let g = `<path d="${line}" stroke="${shade(sleeve, -0.5)}" stroke-width="${w + 7}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  g += `<path d="${line}" stroke="${shade(sleeve, 0.06)}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  g += `<path d="M${Sx + (Ex - Sx) * 0.15},${Sy + (Ey - Sy) * 0.15 - 6 * s} L${Ex},${Ey - 6 * s}" stroke="${shade(sleeve, 0.25)}" stroke-width="${w * 0.25}" fill="none" stroke-linecap="round" opacity="0.5"/>`;
  g += `<path d="M${cx},${cy} L${cx2},${cy2}" stroke="${o.cuff || (o.bomber ? '#7a2a30' : o.suit ? '#141416' : shade(sleeve, -0.2))}" stroke-width="${w * 0.86}" stroke-linecap="butt"/>`;
  g += `<circle cx="${Hx}" cy="${Hy}" r="${22 * s}" fill="${R(o.skin)}" stroke="${shade(o.skin, -0.35)}" stroke-width="${2.5 * s}"/>`;
  if (o.ring === side) g += `<circle cx="${Hx + side * 8 * s}" cy="${Hy + 10 * s}" r="${7 * s}" fill="none" stroke="#f2c14e" stroke-width="${4 * s}"/>`;
  if (item) g += item(Hx, Hy);
  return g;
}
function figure(x, y, s, o) {
  const { b, front } = dress(x, y, s, o);
  const body = person(x, y, s, { ...o, overlay: b, hideArm: 'both' });
  const arms = (o.noL ? '' : arm(x, y, s, o, -1, o.L, o.LH)) + (o.noR ? '' : arm(x, y, s, o, 1, o.R, o.RH));
  const g = body + (front ? `<g>${front}</g>` : '') + `<g filter="url(#soft)">${arms}</g>` + (o.over || '');
  const tr = [o.lean ? `rotate(${o.lean} ${x} ${y})` : ''].filter(Boolean).join(' ');
  return tr ? `<g transform="${tr}">${g}</g>` : g;
}
const who = (base) => (x, y, s, o = {}) => figure(x, y, s, { ...base, ...o });
const jake = who({ ...JAKE, ring: 1 }), mikey = who(MIKEY), drew = who(DREW), alex = who(ALEX), paul = who(PAUL);
const down = (x, y, s, o, side) => { const g = geo(x, y, s, o); return [x + side * 104 * s * (o.slim ?? PROPS.slim), g.sy + 215 * s]; };
// сцепленные руки на столе (как на постере)
const clasp = (x, y, s, o, tableY) => ({ L: [x + 14 * s, tableY - 6 * s], R: [x - 14 * s, tableY + 4 * s] });

// ---------- фото-стикеры (Джейк в роли, без имени) ----------
const IMG = {}, SIZE = {};
for (const k of ['s3', 's6']) {
  try {
    const b = await (await fetch(`/public/assets/poker-face/${k}-cut.png`)).blob();
    IMG[k] = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
    const im = new Image(); im.src = IMG[k]; await im.decode(); SIZE[k] = im.naturalHeight / im.naturalWidth;
  } catch { IMG[k] = ''; SIZE[k] = 1; }
}
const STICKER_FILTER = `<filter id="stk" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="9" result="dil"/><feFlood flood-color="#ffffff"/><feComposite in2="dil" operator="in" result="outline"/><feGaussianBlur in="dil" stdDeviation="12" result="blur"/><feOffset in="blur" dx="8" dy="16" result="sh"/><feFlood flood-color="#000" flood-opacity="0.55"/><feComposite in2="sh" operator="in" result="shadow"/><feMerge><feMergeNode in="shadow"/><feMergeNode in="outline"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
const stk = (k, x, y, w, word, tilt) => ({ k, x, y, w, h: w * SIZE[k], at: at(word), tilt });
function sticker(s, t, i) {
  const dt = t - s.at;
  if (dt < 0 || !IMG[s.k]) return '';
  const f = dt * 30;
  const pop = f < 6 ? lerp(0.2, 1.12, f / 6) : f < 10 ? lerp(1.12, 0.96, (f - 6) / 4) : f < 14 ? lerp(0.96, 1, (f - 10) / 4) : 1;
  const wob = wave(t, 0.35, i * 2) * 2.2, bob = wave(t, 0.25, i * 1.3) * 6;
  return `<defs>${STICKER_FILTER}</defs><g transform="translate(${s.x} ${s.y + bob}) rotate(${s.tilt + wob}) scale(${pop})" opacity="${clamp(f / 3)}"><image href="${IMG[s.k]}" x="${-s.w / 2}" y="${-s.h / 2}" width="${s.w}" height="${s.h}" preserveAspectRatio="xMidYMid meet" filter="url(#stk)"/></g>`;
}
const STICKERS = {
  s3: stk('s3', 290, 1010, 330, 0.5, -4),  // сц. 2, «друзей детства»
  s6: stk('s6', 875, 920, 270, 1.07, 4),  // сц. 6, «правда»
};

// ---------- предметы ----------
const CHIP = ['#c8303a', '#1e3a8a', '#1a1a1e', '#e8e4da', '#2a7a3a'];
function chip(x, y, r, c, edge = true) {
  let g = `<ellipse cx="${x}" cy="${y + r * 0.16}" rx="${r}" ry="${r * 0.36}" fill="${shade(c, -0.35)}"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.36}" fill="${c}"/>`;
  if (edge) for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; g += `<ellipse cx="${x + Math.cos(a) * r * 0.82}" cy="${y + Math.sin(a) * r * 0.3}" rx="${r * 0.13}" ry="${r * 0.06}" fill="#f4f0e6" opacity="0.9"/>`; }
  g += `<ellipse cx="${x}" cy="${y}" rx="${r * 0.55}" ry="${r * 0.2}" fill="none" stroke="#f4f0e6" stroke-width="${r * 0.05}" opacity="0.7"/>`;
  return g;
}
function stack(x, y, n, c, r = 34, h = 9) { let g = ''; for (let i = 0; i < n; i++) g += chip(x, y - i * h, r, c, i === n - 1); for (let i = 0; i < n - 1; i++) g += `<rect x="${x - r}" y="${y - i * h + 2}" width="${2 * r}" height="${h - 3}" fill="${shade(c, -0.2)}" opacity="0"/>`; return g; }
function card(x, y, w, rot, face = false, label = 'A', suit = '♠', red = false) {
  const h = w * 1.4;
  return `<g transform="rotate(${rot} ${x} ${y})"><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${w * 0.1}" fill="${face ? '#fbf8f0' : '#8a1a24'}" stroke="${face ? '#c8c0b0' : '#f0e8d8'}" stroke-width="${w * 0.04}"/>` +
    (face ? txt(x, y + w * 0.22, suit, w * 0.6, red ? '#c8202a' : '#141414', 1, 0, 700, 'serif', 0) + txt(x - w * 0.3, y - h * 0.28, label, w * 0.24, red ? '#c8202a' : '#141414', 1, 0, 800, 'Manrope, sans-serif', 0)
      : `<rect x="${x - w * 0.36}" y="${y - h * 0.4}" width="${w * 0.72}" height="${h * 0.8}" rx="${w * 0.06}" fill="none" stroke="#e8c890" stroke-width="${w * 0.03}"/><path d="M${x},${y - h * 0.18} L${x + w * 0.18},${y} L${x},${y + h * 0.18} L${x - w * 0.18},${y} Z" fill="#e8c890" opacity="0.8"/>`) + `</g>`;
}
// бокал вина: level 0..1, c — цвет вина
function glass(x, y, s, level = 0.6, c = '#7a1020', glowOp = 0) {
  const bw = 34 * s, bh = 56 * s, top = y - 70 * s - bh;
  let g = `<ellipse cx="${x}" cy="${y}" rx="${26 * s}" ry="${7 * s}" fill="#e8eef4" opacity="0.7"/><path d="M${x},${y} L${x},${y - 70 * s}" stroke="#e8eef4" stroke-width="${4 * s}" opacity="0.8"/>`;
  if (glowOp > 0) g += glow(x, top + bh * 0.6, 90 * s, '#7cff6a', glowOp);
  if (level > 0) { const ly = top + bh * (1 - level); g += `<path d="M${x - bw * (0.5 + level * 0.5)},${ly} L${x + bw * (0.5 + level * 0.5)},${ly} Q${x + bw * 0.4},${y - 70 * s} ${x},${y - 70 * s} Q${x - bw * 0.4},${y - 70 * s} ${x - bw * (0.5 + level * 0.5)},${ly} Z" fill="${c}"/>`; }
  g += `<path d="M${x - bw},${top} Q${x - bw},${y - 72 * s} ${x},${y - 70 * s} Q${x + bw},${y - 72 * s} ${x + bw},${top}" fill="#e8f4ff" fill-opacity="0.12" stroke="#f0f6ff" stroke-width="${3 * s}" opacity="0.85"/><path d="M${x - bw * 0.6},${top + 8 * s} Q${x - bw * 0.7},${top + bh * 0.6} ${x - bw * 0.3},${top + bh * 0.85}" stroke="#fff" stroke-width="${4 * s}" fill="none" opacity="0.5"/>`;
  return g;
}
function envelope(x, y, w, rot, seal = 0) {
  const h = w * 0.62;
  return `<g transform="rotate(${rot} ${x} ${y})"><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="4" fill="${V('#efe4cc', 0.1, 0.15)}" stroke="#b8a888" stroke-width="2"/><path d="M${x - w / 2},${y - h / 2} L${x},${y + h * 0.08} L${x + w / 2},${y - h / 2}" stroke="#b8a888" stroke-width="3" fill="none"/>` +
    (seal > 0 ? glow(x, y + h * 0.05, w * 0.4, '#ff4a3a', 0.8 * seal) : '') + `<circle cx="${x}" cy="${y + h * 0.05}" r="${w * 0.1}" fill="${R('#9a1a1a', 0.3 + seal * 0.3, 0.3)}"/></g>`;
}
// спорткар сбоку, носом вправо; x — центр, y — земля
function sportsCar(x, y, s, c = '#b8bec8', lights = 1) {
  let g = `<ellipse cx="${x}" cy="${y + 4}" rx="${300 * s}" ry="${18 * s}" fill="#000" opacity="0.4"/>`;
  g += `<path d="M${x - 290 * s},${y - 50 * s} Q${x - 300 * s},${y - 110 * s} ${x - 220 * s},${y - 120 * s} L${x - 120 * s},${y - 130 * s} Q${x - 40 * s},${y - 210 * s} ${x + 60 * s},${y - 200 * s} Q${x + 140 * s},${y - 190 * s} ${x + 200 * s},${y - 125 * s} L${x + 280 * s},${y - 105 * s} Q${x + 305 * s},${y - 80 * s} ${x + 296 * s},${y - 44 * s} L${x + 280 * s},${y - 30 * s} L${x - 280 * s},${y - 30 * s} Z" fill="${V(c, 0.3, 0.35)}"/>`;
  g += `<path d="M${x - 90 * s},${y - 132 * s} Q${x - 30 * s},${y - 190 * s} ${x + 55 * s},${y - 186 * s} Q${x + 120 * s},${y - 178 * s} ${x + 165 * s},${y - 130 * s} Z" fill="${V('#1e2a3a', 0.3, 0.2)}"/><path d="M${x + 30 * s},${y - 188 * s} L${x + 24 * s},${y - 130 * s}" stroke="${c}" stroke-width="${8 * s}"/>`;
  g += `<path d="M${x - 260 * s},${y - 80 * s} L${x + 270 * s},${y - 78 * s}" stroke="#fff" stroke-width="${3 * s}" opacity="0.35"/>`;
  [-175, 175].forEach((dx) => g += `<circle cx="${x + dx * s}" cy="${y - 40 * s}" r="${52 * s}" fill="#121214"/><circle cx="${x + dx * s}" cy="${y - 40 * s}" r="${30 * s}" fill="${R('#c8ccd4', 0.3, 0.3)}"/><circle cx="${x + dx * s}" cy="${y - 40 * s}" r="${8 * s}" fill="#5a5e66"/>`);
  g += `<path d="M${x + 260 * s},${y - 100 * s} l34,6 l-4,16 l-34,-4 Z" fill="#fff6d8"/>` + (lights > 0 ? glow(x + 300 * s, y - 92 * s, 120 * s, '#fff2c8', 0.8 * lights) : '');
  g += `<path d="M${x - 292 * s},${y - 90 * s} l18,-4 l2,16 l-18,2 Z" fill="#e0303a"/>`;
  return g;
}
// внедорожник сбоку, носом вправо
function suv(x, y, s, lights = 1) {
  let g = `<ellipse cx="${x}" cy="${y + 4}" rx="${290 * s}" ry="${16 * s}" fill="#000" opacity="0.5"/>`;
  g += `<path d="M${x - 280 * s},${y - 40 * s} L${x - 280 * s},${y - 200 * s} Q${x - 276 * s},${y - 250 * s} ${x - 230 * s},${y - 252 * s} L${x + 120 * s},${y - 252 * s} L${x + 200 * s},${y - 160 * s} L${x + 270 * s},${y - 150 * s} Q${x + 290 * s},${y - 140 * s} ${x + 290 * s},${y - 100 * s} L${x + 290 * s},${y - 40 * s} Z" fill="${V('#1a1c22', 0.2, 0.3)}"/>`;
  g += `<path d="M${x - 250 * s},${y - 236 * s} L${x + 110 * s},${y - 236 * s} L${x + 175 * s},${y - 165 * s} L${x - 250 * s},${y - 165 * s} Z" fill="#0c1018"/><path d="M${x - 70 * s},${y - 236 * s} L${x - 70 * s},${y - 165 * s} M${x + 40 * s},${y - 236 * s} L${x + 40 * s},${y - 165 * s}" stroke="#1a1c22" stroke-width="${10 * s}"/>`;
  [-170, 170].forEach((dx) => g += `<circle cx="${x + dx * s}" cy="${y - 40 * s}" r="${50 * s}" fill="#0a0a0c"/><circle cx="${x + dx * s}" cy="${y - 40 * s}" r="${24 * s}" fill="#2a2c32"/>`);
  g += `<rect x="${x + 270 * s}" y="${y - 140 * s}" width="${20 * s}" height="${16 * s}" fill="#ffd890" opacity="${0.2 + 0.8 * lights}"/>` + (lights > 0 ? glow(x + 290 * s, y - 132 * s, 70 * s, '#ffd890', 0.7 * lights) : '');
  g += `<rect x="${x - 284 * s}" y="${y - 150 * s}" width="${12 * s}" height="${24 * s}" fill="#d02a2a" opacity="${0.2 + 0.8 * lights}"/>`;
  return g;
}
// подвесная лампа с зелёным абажуром
function lamp(x, y, s, swing = 0, c = '#1f6a3a', lightC = '#ffe2a0', op = 0.5) {
  return `<g transform="rotate(${swing} ${x} ${y - 600 * s})"><path d="M${x},${y - 600 * s} L${x},${y}" stroke="#1a1a1a" stroke-width="${4 * s}"/>` + glow(x, y + 60 * s, 420 * s, lightC, op) +
    `<path d="M${x - 130 * s},${y + 70 * s} Q${x - 120 * s},${y} ${x},${y - 6 * s} Q${x + 120 * s},${y} ${x + 130 * s},${y + 70 * s} Z" fill="${V(c, 0.25, 0.3)}"/><ellipse cx="${x}" cy="${y + 70 * s}" rx="${130 * s}" ry="${16 * s}" fill="#fff4d0"/></g>`;
}
function palm(x, y, s, t, ph = 0) {
  let g = `<path d="M${x},${y} Q${x + 30 * s},${y - 200 * s} ${x + 10 * s},${y - 420 * s}" stroke="#2a2018" stroke-width="${22 * s}" fill="none"/>`;
  for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.5 + wave(t, 0.3, ph + k) * 0.05, L = 230 * s, tx = x + 10 * s, ty = y - 420 * s; g += `<path d="M${tx},${ty} Q${tx + Math.cos(a) * L * 0.6},${ty + Math.sin(a) * L * 0.6 - 40 * s} ${tx + Math.cos(a) * L},${ty + Math.sin(a) * L + 50 * s}" stroke="#0e1a14" stroke-width="${26 * s}" fill="none" stroke-linecap="round"/>`; }
  return g;
}
// чайки по дугам
function gulls(t, n, x0, y0, sp = 60, c = '#f4f0f0', t0 = 0) {
  let g = ''; reseed(77);
  for (let i = 0; i < n; i++) { const k = Math.max(0, t - t0), x = x0 + i * 70 + k * sp * (0.8 + rnd() * 0.4), y = y0 - i * 30 - k * 40 + wave(t, 0.4, i) * 20, f = wave(t, 2.4, i) * 10; g += `<path d="M${x - 24},${y + f} Q${x - 10},${y - 8} ${x},${y} Q${x + 10},${y - 8} ${x + 24},${y + f}" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>`; }
  return g;
}

// ================= ПЛАНЫ =================
const shots = {
  // 1. ХУК. Средний → крупный, нижний ракурс. Кабинет-стекло на закате.
  // Схема (дальний → ближний): небо-закат и солнце (y 300–1000), океан y 1000–1180, рамы окна (вертикали x 120, 960);
  // монитор на стойке слева (x 210, экран y 760–960) — покерная карта и график; Джейк (x 580, сидит, бёдра y 1330, s 1.3, лицо y≈960)
  // за столом; столешница y 1200–1250 (тёмное дерево), перед ней фасад стола до низа кадра; на столе: стопка фишек (x 330, y 1225),
  // планшет (x 760, лежит → в левой руке у груди), бокал виски (x 900). Руки: правая ставит фишку на стопку (t 0–0.5), левая на планшете.
  // «миллиард» (0.53) — монитор вспыхивает золотом, $1 000 000 000; «смертельный» (2.5) — Джейк поднимает планшет: снимок; «диагноз» (2.93) —
  // закат гаснет в холодный синий, верхняя фишка падает со стопки. Камера: наезд 1.0 → 1.3 к лицу, лёгкий подъём.
  office(t, T) {
    const k = io(clamp(t / (T * 0.95)));
    const put = io(clamp(t / 0.5)), bill = io(clamp((t - at(0.53)) / 0.35)), lift = io(clamp((t - at(2.3)) / 0.45)), cold = io(clamp((t - at(2.5)) / 0.9)), fall = clamp((t - at(2.93)) / 0.5);
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${grad([[0, '#140c22'], [0.4, '#5a2436'], [0.52, '#c8583a'], [0.62, '#f2a04a'], [1, '#3a2018']])}"/>`;
    g += glow(560, 1000 - cold * 60, 520, '#ffd080', 0.75 * (1 - cold)) + `<circle cx="560" cy="${990 + cold * 80}" r="110" fill="#ffe4a0" opacity="${1 - cold * 0.7}"/>`;
    g += `<rect x="-900" y="1060" width="2880" height="300" fill="${V('#2a3a5a', 0.15, 0.3)}"/>`;
    for (let i = 0; i < 8; i++) g += `<path d="M${200 + i * 60 + wave(t, 0.2, i) * 20},${1080 + i * 14} l${80 + i * 10},0" stroke="#ffd090" stroke-width="4" opacity="${(0.6 - i * 0.06) * (1 - cold)}"/>`;
    g += tint('#0c1830', 0.55 * cold);
    // рамы окна
    g += `<rect x="-900" y="-900" width="1020" height="3720" fill="#121216" opacity="0.92"/><rect x="960" y="-900" width="1020" height="3720" fill="#121216" opacity="0.92"/><rect x="-900" y="-900" width="2880" height="1100" fill="#121216" opacity="0.92"/><path d="M540,200 L540,1200" stroke="#1a1a20" stroke-width="16"/>`;
    // монитор слева
    let mon = `<rect x="200" y="960" width="20" height="420" fill="#222"/><rect x="60" y="740" width="300" height="230" rx="12" fill="#0a0a0e"/><rect x="72" y="752" width="276" height="206" rx="6" fill="${V('#0e2a1e', 0.2, 0.2)}"/>`;
    mon += card(130, 830, 60, -8, true, 'A', '♠') + card(170, 836, 60, 8, true, 'A', '♥', true);
    let pts = ''; for (let i = 0; i <= 12; i++) { const px = 220 + i * 10, py = 930 - Math.pow(i / 12, 2.2) * 150 * (0.3 + 0.7 * bill) + wave(t, 1, i) * 3; pts += `${i ? 'L' : 'M'}${px},${py} `; }
    mon += `<path d="${pts}" stroke="#5aff8a" stroke-width="5" fill="none"/>`;
    if (bill > 0) mon += `<rect x="72" y="752" width="276" height="206" fill="#f2c14e" opacity="${0.35 * bill * (1 - clamp((t - at(1.4)) / 0.6))}"/>` + txt(210, 950, '$1 000 000 000', 30, '#ffe08a', bill, 0, 900, 'Montserrat, sans-serif', 1);
    g += mon;
    // Джейк
    const jx = 580, jy = 1520, js = 1.75, jg = geo(jx, jy, js, { ...JAKE, pose: 'sit' });
    const stackTop = [300, 1392 - 6 * 9];
    const Rh = [lerp(jx + 200, stackTop[0] + 70, put) - put * 0, lerp(jg.sy + 200, stackTop[1] - 20, Math.sin(put * Math.PI) * 0.6 + put * 0.4)];
    const rest = put >= 1 ? [lerp(stackTop[0] + 60, jx - 60, io(clamp((t - 0.7) / 0.6))), lerp(stackTop[1] - 10, 1370, io(clamp((t - 0.7) / 0.6)))] : Rh;
    const tab = [lerp(800, jx + 150, lift), lerp(1395, jg.sy + 150, lift)];
    g += jake(jx, jy, js, { pose: 'sit', frown: lerp(0.4, 0.15, cold), worried: cold > 0.5, look: lerp(-0.6, 0.4, lift), lookUp: lift > 0.5 ? -0.6 : 0, blink: blink(t, 1.2),
      R: lift > 0 ? [tab[0] - 30, tab[1] + 40] : [jx + 190, 1370], L: rest, ring: 1 });
    // стол поверх
    g += `<rect x="-300" y="1372" width="1680" height="44" fill="${V('#5a3a26', 0.25, 0.2)}"/><rect x="-300" y="1416" width="1680" height="900" fill="${V('#2a1a12', 0.12, 0.3)}"/><path d="M-300,1376 L1380,1376" stroke="#c8905a" stroke-width="3" opacity="0.6"/>`;
    // стопка фишек (на ободке верхней — kinoplot.film мелко)
    let st = stack(300, 1392, 6, '#c8303a') + txt(300, 1392 - 5 * 9 + 4, 'kinoplot.film', 7, '#f4f0e6', 0.6, 0, 700, 'Manrope, sans-serif', 0);
    if (put > 0 && put < 1) st += chip(lerp(560, 300, put), lerp(1300, 1392 - 6 * 9, put) - Math.sin(put * Math.PI) * 80, 34, '#1a1a1e');
    else if (fall <= 0) st += chip(300, 1392 - 6 * 9, 34, '#1a1a1e');
    if (fall > 0) st += `<g transform="translate(${fall * 120} ${Math.pow(fall, 2) * 40 - Math.sin(fall * Math.PI) * 50}) rotate(${fall * 80} 300 1338)">${chip(300, 1338, 34, '#1a1a1e')}</g>`;
    g += st + stack(215, 1404, 4, '#1e3a8a') + stack(385, 1408, 3, '#e8e4da');
    // планшет со снимком
    g += `<g transform="translate(${tab[0]} ${tab[1]}) scale(1 ${lerp(0.3, 1, lift)}) skewX(${lerp(-40, 0, lift)}) translate(${-tab[0]} ${-tab[1]})"><rect x="${tab[0] - 80}" y="${tab[1] - 110}" width="160" height="220" rx="14" fill="#101014"/><rect x="${tab[0] - 70}" y="${tab[1] - 100}" width="140" height="200" rx="6" fill="#0a1424"/>`;
    if (lift > 0.3) { let sc = ''; for (let i = 0; i < 6; i++) sc += `<path d="M${tab[0] - 50},${tab[1] - 60 + i * 20} Q${tab[0]},${tab[1] - 72 + i * 20} ${tab[0] + 50},${tab[1] - 60 + i * 20}" stroke="#a8d0ff" stroke-width="5" fill="none" opacity="0.7"/>`; sc += `<rect x="${tab[0] - 4}" y="${tab[1] - 80}" width="8" height="140" fill="#a8d0ff" opacity="0.6"/>` + glow(tab[0] + 18, tab[1] + 30, 26, '#ff4a4a', 0.9) + `<circle cx="${tab[0] + 18}" cy="${tab[1] + 30}" r="9" fill="#ff5a5a"/>`; g += `<g opacity="${clamp((lift - 0.3) / 0.4)}">${sc}</g>`; }
    g += `</g>`;
    g += glass(950, 1395, 1.2, 0.3, '#c87a2a');
    g += `<g transform="translate(${jx + 120} ${jg.sy + 110 + (lift > 0 ? 0 : 0)})"></g>`;
    const cam = camTo(lerp(1.0, 1.3, k), lerp(540, jx, k), lerp(960, jg.headY + 160, k), 540, lerp(960, 1010, k));
    return { cam, els: [g, grade(cold > 0.5 ? '#6a8ad0' : '#ffb070', 0.22), topShade(860, 0.85)] };
  },

  // 2. Сверхобщий, верхний ракурс (птичий). Кран вниз: от неба к вилле.
  // Схема: небо сиреневые сумерки (y < 820), солнце село — оранжевая полоса над горизонтом y 820; океан y 820–1250;
  // скала с виллой справа: вилла (x 640–1000, y 980–1180, белые кубы, панорамное окно); серпантин от низа слева (x −100, y 1700)
  // через (380, 1450) к воротам виллы (820, 1220); по нему 4 машины слева направо; пальмы — передний план снизу (x 80, 1000).
  // t0 — чайки взлетают; «друзей детства» (0.5–0.9) — фары загораются по одной + стикер Джейка; «играть» (2.4) — в окне виллы зелёная лампа.
  villa(t, T) {
    const k = io(clamp(t / (T * 0.9)));
    const lit = (i) => clamp((t - at(0.5) - i * 0.18) / 0.2), play = io(clamp((t - at(2.4)) / 0.3));
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${grad([[0, '#1a1438'], [0.28, '#5a3a6a'], [0.4, '#e07a5a'], [0.46, '#2a3a6a'], [1, '#101a30']])}"/>`;
    g += glow(300, 820, 500, '#ff9a5a', 0.5);
    reseed(4); for (let i = 0; i < 30; i++) g += `<circle cx="${rnd() * 1080}" cy="${-300 + rnd() * 700}" r="${1 + rnd() * 2}" fill="#fff" opacity="${0.3 + rnd() * 0.5}"/>`;
    // океан
    g += `<rect x="-900" y="820" width="2880" height="700" fill="${V('#1e2c56', 0.12, 0.35)}"/>`;
    for (let i = 0; i < 14; i++) g += `<path d="M${((i * 170 + t * 30) % 1400) - 200},${860 + (i % 5) * 70} l90,0" stroke="#ffb08a" stroke-width="3" opacity="0.4"/>`;
    // скала и пляж
    g += `<path d="M500,1250 Q560,1000 700,960 L1300,940 L1300,2200 L-300,2200 L-300,1400 Q200,1300 500,1250 Z" fill="${V('#3a3428', 0.15, 0.35)}"/>`;
    for (let i = 0; i < 5; i++) g += `<path d="M${-260 + i * 70},${1330 + i * 20} q60,-20 120,0" stroke="#e8e0f0" stroke-width="5" fill="none" opacity="${0.5 + 0.3 * wave(t, 0.5, i)}"/>`;
    // вилла
    let v = `<rect x="640" y="1040" width="380" height="150" fill="${V('#ecebe6', 0.05, 0.3)}"/><rect x="720" y="960" width="260" height="90" fill="${V('#f4f2ee', 0.05, 0.25)}"/><rect x="700" y="1036" width="320" height="12" fill="#c8c4bc"/>`;
    v += `<rect x="662" y="1070" width="230" height="96" fill="${V('#ffcf7a', 0.2, 0.2)}"/><rect x="740" y="975" width="200" height="56" fill="#ffd890" opacity="0.85"/>`;
    v += `<rect x="910" y="1080" width="90" height="70" fill="${V('#3ac0d8', 0.3, 0.2)}"/>`;
    if (play > 0) v += glow(780, 1100, 120, '#5aff8a', 0.6 * play) + `<path d="M720,1110 Q780,1082 840,1110 Z" fill="#1f6a3a" opacity="${play}"/><rect x="700" y="1130" width="160" height="16" rx="8" fill="#1f7a40" opacity="${play}"/>`;
    for (let i = 0; i < 4; i++) v += `<path d="M${680 + i * 55},1166 l0,-38" stroke="#2a2018" stroke-width="22" stroke-linecap="round" opacity="0.6"/><circle cx="${680 + i * 55}" cy="1120" r="13" fill="#2a2018" opacity="0.6"/>`;
    g += v;
    // серпантин и машины
    const road = (p) => { const q = clamp(p); const x = q < 0.5 ? lerp(-140, 380, q * 2) : lerp(380, 820, (q - 0.5) * 2); const y = q < 0.5 ? lerp(1760, 1460, q * 2) : lerp(1460, 1220, (q - 0.5) * 2); return [x, y]; };
    g += `<path d="M-140,1760 Q120,1600 380,1460 Q600,1330 820,1220" stroke="#22222a" stroke-width="70" fill="none" stroke-linecap="round"/><path d="M-140,1760 Q120,1600 380,1460 Q600,1330 820,1220" stroke="#e8e0c8" stroke-width="3" fill="none" stroke-dasharray="20 22" opacity="0.6"/>`;
    for (let i = 0; i < 4; i++) {
      const p = clamp(0.12 + t * 0.12 - i * 0.16, 0, 0.95), [cx, cy] = road(p), [nx, ny] = road(p + 0.02), a = Math.atan2(ny - cy, nx - cx) * 180 / Math.PI, s = lerp(0.95, 0.55, p), cc = ['#b8bec8', '#1a1a20', '#7a1a20', '#e8e4da'][i];
      g += `<g transform="translate(${cx} ${cy}) rotate(${a}) scale(${s})"><rect x="-58" y="-26" width="116" height="52" rx="16" fill="${V(cc, 0.25, 0.3)}"/><rect x="-20" y="-20" width="44" height="40" rx="8" fill="#141a24"/><rect x="50" y="-20" width="8" height="12" fill="#fff6d0" opacity="${0.3 + 0.7 * lit(i)}"/><rect x="50" y="8" width="8" height="12" fill="#fff6d0" opacity="${0.3 + 0.7 * lit(i)}"/></g>`;
      if (lit(i) > 0) g += `<g transform="translate(${cx} ${cy}) rotate(${a})">${glow(120 * s, 0, 160 * s, '#fff2c8', 0.55 * lit(i))}</g>`;
    }
    g += gulls(t, 4, 140, 760, 70, '#f4eef0', 0);
    // пальмы — передний план
    g += par(-k * 40, k * 60, palm(60, 2050, 1.8, t, 0) + palm(1000, 2100, 1.5, t, 2));
    g += sticker(STICKERS.s3, t, 0);
    // кран вниз: начинаем выше (небо), опускаемся к вилле
    const cam = { z: lerp(1.0, 1.12, k), x: lerp(0, -70, k), y: lerp(520, -60, k) };
    return { cam, els: [g, grade('#b8a0e0', 0.16), topShade(800, 0.75)] };
  },

  // 3. Средний, уровень глаз. Панорама слева направо (x +280 → −300): машина (уехать) → стол (остаться).
  // Схема мира (x −300…1400): мраморный холл, пол y 1480; слева — открытые ворота в ночь (x −260…200, y 700–1480), перед ними
  // серебристый спорткар (центр x 90, земля 1480, s 0.85) с ключами на капоте; в центре друзья: Майки (x 470), Алекс (x 650), стоят;
  // справа — дверной проём (x 880–1320, y 640–1480) в тёплую комнату с зелёным столом (x 1100, y 1250); Джейк в проёме (x 980) со стопкой
  // фишек. «машину» (1.97) — ключи качаются, блик по кузову, Майки смотрит влево; «уехать» (2.93) — Алекс шагает к машине;
  // «стол» (4.27) — Джейк ставит башню фишек на стол, табличка «5 000 000»; «пять» (5.13) — друзья поворачиваются к столу.
  choice(t, T) {
    const pan = lerp(300, -375, io(clamp((t - 0.2) / (T * 0.85))));
    const blinkL = t < 0.5 ? (Math.floor(t * 8) % 2 ? 0.2 : 1) : 1, keys = clamp((t - at(1.97)) / 0.3), glint = clamp((t - at(2.1)) / 0.8), step = io(clamp((t - at(2.93)) / 0.5)), place = io(clamp((t - at(4.27)) / 0.4)), turn = io(clamp((t - at(5.13)) / 0.35));
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${V('#3a2c24', 0.05, 0.25)}"/>`;
    for (let i = 0; i < 10; i++) g += `<rect x="${-400 + i * 200}" y="300" width="6" height="1180" fill="#5a4434" opacity="0.6"/>`;
    g += glow(540, 1150, 520, '#ffd8a0', 0.18);
    // ворота в ночь
    g += `<rect x="-320" y="700" width="520" height="780" fill="${V('#0e1830', 0.15, 0.2)}"/>`;
    reseed(9); for (let i = 0; i < 14; i++) g += `<circle cx="${-300 + rnd() * 480}" cy="${720 + rnd() * 300}" r="${1 + rnd() * 2}" fill="#fff" opacity="0.6"/>`;
    g += `<path d="M-320,1200 Q-60,1150 200,1200 L200,1480 L-320,1480 Z" fill="#0a0e18"/>` + palm(-120, 1320, 0.9, t, 1);
    g += `<rect x="-330" y="690" width="540" height="20" fill="#8a7e6a"/><rect x="190" y="690" width="20" height="790" fill="#8a7e6a"/>`;
    // проём в игровую
    g += `<rect x="880" y="640" width="460" height="840" fill="${V('#4a2a1a', 0.2, 0.3)}"/>` + glow(1100, 900, 400, '#ffc870', 0.45);
    g += `<path d="M1000,640 L1000,900" stroke="#1a1a1a" stroke-width="3"/>` + `<g transform="translate(1100 900)"><path d="M-110,0 Q-100,-56 0,-60 Q100,-56 110,0 Z" fill="#1f6a3a"/><ellipse cx="0" cy="0" rx="110" ry="14" fill="#fff4d0"/></g>`;
    g += `<rect x="900" y="1150" width="440" height="40" rx="20" fill="${V('#1f7a40', 0.2, 0.2)}"/><rect x="900" y="1186" width="440" height="24" fill="#3a2214"/><rect x="930" y="1210" width="16" height="270" fill="#2a1a10"/><rect x="1300" y="1210" width="16" height="270" fill="#2a1a10"/>`;
    g += `<rect x="864" y="630" width="20" height="850" fill="#8a7e6a"/><rect x="864" y="624" width="490" height="20" fill="#8a7e6a"/>`;
    // пол
    g += `<rect x="-900" y="1480" width="2880" height="800" fill="${V('#b8ab96', 0.1, 0.35)}"/>`;
    for (let i = 0; i < 10; i++) g += `<path d="M${-400 + i * 220},1480 L${-700 + i * 300},2200" stroke="#9a8e7a" stroke-width="3"/>`;
    // машина + ключи на капоте + блик
    g += sportsCar(80, 1480, 0.9, '#b8bec8', blinkL);
    const kx = 210, ky = 1380, sw = keys > 0 ? Math.sin((t - at(1.97)) * 9) * 18 * Math.exp(-(t - at(1.97)) * 1.5) : 0;
    g += `<g transform="rotate(${sw} ${kx} ${ky - 6})"><circle cx="${kx}" cy="${ky}" r="12" fill="none" stroke="#e8e8e8" stroke-width="4"/><rect x="${kx - 16}" y="${ky + 8}" width="32" height="44" rx="10" fill="#141418"/><circle cx="${kx}" cy="${ky + 24}" r="6" fill="#c8202a"/></g>`;
    if (glint > 0 && glint < 1) g += `<path d="M${lerp(-200, 360, glint)},1290 l40,0 l-60,170 l-40,0 Z" fill="#fff" opacity="0.5"/>`;
    // друзья
    const mx = 470, my = 1480, ms = 1.0;
    g += mikey(mx, my, ms, { look: turn > 0.5 ? 0.9 : keys > 0 ? -1 : 0.3, frown: 0.3, blink: blink(t, 0.6), L: down(mx, my, ms, MIKEY, -1), R: down(mx, my, ms, MIKEY, 1) });
    const ax = lerp(660, 610, step), ag = geo(ax, my, 0.98, ALEX);
    g += alex(ax, my, 0.98, { step: step > 0 && step < 1 ? Math.sin(step * Math.PI) : 0, look: turn > 0.5 ? 0.9 : step > 0 ? -1 : -0.4, frown: 0.25, blink: blink(t, 2.1), L: down(ax, my, 0.98, ALEX, -1), R: down(ax, my, 0.98, ALEX, 1) });
    // Джейк в проёме: стопка фишек в руке → на стол
    const jx = 1010, jy = 1480, js = 1.0, jg = geo(jx, jy, js, JAKE);
    const hold = [lerp(jx + 60, 1150, place), lerp(jg.sy + 150, 1130, place)];
    g += jake(jx, jy, js, { look: lerp(-0.8, -0.4, place), frown: 0.35, blink: blink(t, 1.4), L: down(jx, jy, js, JAKE, -1), R: hold });
    const tower = (x, y) => stack(x, y, 10, '#f2c14e', 26, 8) + stack(x - 46, y + 6, 7, '#c8303a', 26, 8) + stack(x + 46, y + 6, 8, '#1a1a1e', 26, 8);
    g += place < 1 ? `<g transform="translate(${hold[0] - 1150} ${hold[1] - 1150})">${stack(1150, 1160, 10, '#f2c14e', 26, 8)}</g>` : tower(1150, 1160);
    if (place >= 1) { const pl = io(clamp((t - at(4.6)) / 0.3)); g += `<g opacity="${pl}" transform="translate(0 ${(1 - pl) * 20})"><rect x="1040" y="1176" width="220" height="56" rx="8" fill="#141416" stroke="#f2c14e" stroke-width="3"/>${txt(1150, 1214, '5 000 000', 30, '#f2c14e', 1, 0, 800, 'Montserrat, sans-serif', 1)}${txt(1150, 1228, 'kinoplot.film', 8, '#f2c14e', 0.5, 0, 600, 'Manrope, sans-serif', 0)}</g>`; }
    return { cam: { z: 1.22, x: pan, y: 45 }, els: [g, grade('#ffd0a0', 0.18), topShade(820, 0.7)] };
  },

  // 4. Общий, верхний ракурс (стол-циферблат), медленный поворот 10° и спуск (z 1.0 → 1.15).
  // Схема: тёмный пол; овал сукна в центре (540, 1240), rx 470, ry 250; дальний борт y≈990. За дальним бортом сидят 5 игроков
  // (бёдра y 1120, s 0.68, лица y≈920): Майки x 170, Дрю 355, Джейк 540 (во главе), Пол 725, Алекс 905. У каждого бокал (y≈1060)
  // и стопка фишек; в центре колода и банк. Лампа над столом (540, 520). «садятся» (0.33) — карты разлетаются по дугам к игрокам;
  // «выпили» (3.4) — бокалы поднимаются к лицам и опускаются пустыми; «яд» (4.07) — вино светится зелёным, свет зеленеет, все замирают.
  table(t, T) {
    const k = io(clamp(t / (T * 0.95)));
    const deal = (i) => io(clamp((t - at(0.33) - i * 0.12) / 0.45)), drink = clamp((t - at(3.2)) / 0.75), poison = io(clamp((t - at(4.07)) / 0.35));
    const lift = Math.sin(clamp(drink) * Math.PI), level = drink < 0.5 ? 0.6 : lerp(0.6, 0.15, clamp((drink - 0.5) * 2));
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${V('#1e1612', 0.06, 0.3)}"/>`;
    for (let i = 0; i < 12; i++) g += `<path d="M${-400 + i * 160},300 L${-200 + i * 140},2200" stroke="#2a201a" stroke-width="3" opacity="0.6"/>`;
    g += glow(540, 1150, 760, poison > 0.5 ? '#6aff7a' : '#ffd28a', 0.28 + 0.1 * poison);
    const P = [[250, MIKEY, mikey], [395, DREW, drew], [540, JAKE, jake], [685, PAUL, paul], [830, ALEX, alex]];
    let people = '';
    P.forEach(([px, base, fn], i) => {
      const py = 1120, ps = 0.68, pg = geo(px, py, ps, { ...base, pose: 'sit' });
      const gy = 1060, gx = px + (i < 2 ? 50 : -50);
      const gl = [lerp(gx, px + (i < 2 ? 30 : -30), lift), lerp(gy - 40, pg.headY + 50, lift)];
      const frozen = poison > 0.5;
      people += fn(px, py, ps, { pose: 'sit', look: frozen ? 0 : i === 2 ? 0 : (2 - i) * 0.35, frown: frozen && i !== 2 ? -0.2 : 0.35, worried: frozen && i !== 2, blink: blink(t, i * 0.7) && !frozen,
        R: i < 2 ? [px + 60, 1010] : gl, L: i < 2 ? gl : [px - 60, 1010] });
    });
    g += people;
    // стол: борт, сукно
    const ctr = [540, 1240];
    let tb = `<ellipse cx="540" cy="1252" rx="500" ry="272" fill="${V('#3a2214', 0.2, 0.3)}"/><ellipse cx="540" cy="1240" rx="470" ry="250" fill="${R(poison > 0.5 ? '#1e7a3a' : '#1f6a38', 0.15, 0.3)}"/><ellipse cx="540" cy="1240" rx="400" ry="196" fill="none" stroke="#f2e8c8" stroke-width="3" opacity="0.25"/>`;
    // бокалы и фишки игроков
    P.forEach(([px], i) => {
      const gx = px + (i < 2 ? 50 : -50), sy = 1050 + Math.abs(px - 540) * 0.25;
      tb += stack(px + (i < 2 ? -20 : 20) * 0, sy + 40, 3 + (i % 3), CHIP[i], 22, 7);
      if (lift < 0.05) tb += glass(gx, sy + 10, 0.9, level, poison > 0 ? (poison > 0.5 ? '#3ad04a' : '#7a1020') : '#7a1020', 0.7 * poison);
    });
    tb += stack(540, 1250, 6, '#f2c14e', 30, 8) + stack(490, 1262, 4, '#c8303a', 30, 8) + stack(590, 1262, 5, '#1a1a1e', 30, 8);
    tb += card(640, 1300, 56, 12) + card(650, 1296, 56, 16);
    // карты разлетаются
    P.forEach(([px], i) => { const d = deal(i); if (d > 0) { const tx = px, ty = 1110 + Math.abs(px - 540) * 0.2; const x = lerp(640, tx, d), y = lerp(1300, ty, d) - Math.sin(d * Math.PI) * 120; tb += card(x, y, 50, lerp(12, (i - 2) * 10, d) + (1 - d) * 360) + (d >= 1 ? card(x + 18, y + 4, 50, (i - 2) * 10 + 8) : ''); } });
    g += tb;
    // бокалы в руках — поверх (когда подняты)
    if (lift >= 0.05) P.forEach(([px, base], i) => { const pg = geo(px, 1120, 0.68, { ...base, pose: 'sit' }); const gx = lerp(px + (i < 2 ? 50 : -50), px + (i < 2 ? 30 : -30), lift); const gy = lerp(1020, pg.headY + 50, lift) + 90; g += glass(gx, gy, 0.9, level, '#7a1020'); });
    // лампа сверху
    g += lamp(540, 400, 1.1, wave(t, 0.25) * 2, '#1f6a3a', poison > 0.5 ? '#9aff8a' : '#ffe2a0', 0.15);
    g += tint('#20ff40', 0.08 * poison);
    const rot = lerp(-5, 5, k);
    const body = `<g transform="rotate(${rot} 540 1180)">${g}</g>`;
    const cam = camTo(lerp(1.3, 1.45, k), 540, 1120, 540, 1080);
    return { cam, els: [body, grade(poison > 0.5 ? '#80ff90' : '#ffc080', 0.2), topShade(780, 0.6)] };
  },

  // 5. Крупный ряд лиц, уровень глаз. Проезд вбок слева направо (x +260 → −280).
  // Схема мира (x −300…1400): тёмная стена с панелями и зелёный отсвет; лампа над столом качается (x 540, y 560);
  // за столом сидят Пол (x 120), Дрю (x 460), Алекс (x 800), Майки (x 1140); бёдра y 1420, s 1.2, лица y≈1080; столешница y 1270–1320,
  // ниже — сукно-передний план до низа с конвертами (y 1420–1600). «каждый» (0.47) — Пол вытирает лоб; «выложить» (1.13) — Дрю двигает
  // конверт к центру; «секрет» (1.83) — сургуч вспыхивает красным; «всю жизнь» (3.2) — Майки отводит глаза, Алекс снимает очки.
  secrets(t, T) {
    const pan = lerp(330, -420, io(clamp((t - 0.1) / (T * 0.9))));
    const wipe = Math.sin(clamp((t - at(0.47)) / 1.0) * Math.PI), push = io(clamp((t - at(1.13)) / 0.6)), seal = clamp((t - at(1.83)) / 0.3) * (1 - clamp((t - at(3.0)) / 1.2) * 0.5), life = io(clamp((t - at(3.2)) / 0.4));
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${V('#18221c', 0.06, 0.3)}"/>`;
    for (let i = 0; i < 9; i++) g += `<rect x="${-360 + i * 220}" y="420" width="190" height="640" rx="6" fill="none" stroke="#2a3a2e" stroke-width="5"/>`;
    const sw = wave(t, 0.45) * 9;
    g += lamp(540, 190, 1.3, sw, '#1f6a3a', '#c8ffb0', 0.15);
    const lx = 540 + Math.sin(sw * Math.PI / 180) * 900; g += glow(lx, 1100, 620, '#b0ff9a', 0.2);
    const Y = 1480, S = 1.45, tableY = 1300;
    const pg = geo(100, Y, S, { ...PAUL, pose: 'sit' });
    g += paul(100, Y, S, { pose: 'sit', look: 0.3, frown: 0.1, worried: true, sweat: clamp(wipe * 2), blink: blink(t, 0.3), L: [40, tableY], R: wipe > 0.02 ? [lerp(200, 150, wipe), lerp(tableY, pg.headY - 30, wipe)] : [180, tableY] });
    const dg = geo(500, Y, S, { ...DREW, pose: 'sit' });
    const env = [lerp(560, 660, push), lerp(tableY + 10, tableY + 150, push)];
    g += drew(500, Y, S, { pose: 'sit', look: 0.2, lookUp: -0.4, frown: 0.5, blink: blink(t, 1.6), L: [420, tableY], R: [env[0] - 10, env[1] - 30] });
    const ag = geo(900, Y, S, { ...ALEX, pose: 'sit' });
    const off = life > 0.5;
    g += alex(900, Y, S, { pose: 'sit', glassesOff: off, look: -0.3, frown: 0.2, worried: true, blink: blink(t, 2.6), L: [840, tableY], R: life > 0 ? [lerp(980, 960, life), lerp(tableY, off ? ag.sy + 90 : ag.headY + 10, life)] : [980, tableY],
      RH: off ? (hx, hy) => `<g transform="rotate(-20 ${hx} ${hy})"><rect x="${hx - 34}" y="${hy - 36}" width="30" height="22" rx="6" fill="none" stroke="#141414" stroke-width="4"/><rect x="${hx + 2}" y="${hy - 36}" width="30" height="22" rx="6" fill="none" stroke="#141414" stroke-width="4"/></g>` : null });
    g += mikey(1300, Y, S, { pose: 'sit', look: life > 0.5 ? -1 : -0.3, lookUp: life > 0.5 ? -0.8 : 0, frown: 0.4, blink: blink(t, 0.9), L: [1220, tableY], R: [1380, tableY] });
    // стол: столешница + сукно до низа
    g += `<rect x="-900" y="${tableY}" width="2880" height="40" fill="${V('#3a2214', 0.2, 0.2)}"/><rect x="-900" y="${tableY + 40}" width="2880" height="900" fill="${V('#1e5a32', 0.15, 0.35)}"/>`;
    // кисти поверх столешницы
    [[40, 0], [180, 0], [420, 0], [840, 0], [1220, 0], [1380, 0]].forEach(([hx]) => { if (hx === 840 && false) return; const sk = hx < 300 ? PAUL.skin : hx < 700 ? DREW.skin : hx < 1100 ? ALEX.skin : MIKEY.skin; if (!(hx === 180 && wipe > 0.02)) g += `<circle cx="${hx}" cy="${tableY + 6}" r="26" fill="${R(sk)}" stroke="${shade(sk, -0.35)}" stroke-width="3"/>`; });
    // конверты
    g += envelope(env[0], env[1], 170, lerp(-6, 4, push), seal);
    g += envelope(140, tableY + 140, 170, 8) + envelope(930, tableY + 150, 170, -5) + envelope(1300, tableY + 130, 170, 6);
    g += stack(330, tableY + 230, 5, '#c8303a', 34, 9) + stack(980, tableY + 240, 4, '#1e3a8a', 34, 9);
    g += tint('#30ff60', 0.06);
    return { cam: { z: 1.0, x: pan, y: 0 }, els: [g, grade('#a0ffb0', 0.2), topShade(800, 0.55)] };
  },

  // 6. Деталь (глаза Джейка) → средний, уровень глаз. Отъезд z 1.7 → 1.0.
  // Схема: тёмно-бордовая стена; на ней слева — тени трёх друзей (силуэты, x 120–420, y 700–1400) от лампы; Джейк (x 540, бёдра y 1440,
  // s 1.25, лицо y≈1060) за столом (столешница y 1300), карты веером у груди; стикер — справа (x 840). t0 — взгляд вправо;
  // «раздачей» (0.57) — карта скользит на стол; «страшнее» (1.53) — свет краснеет; «предал» (3.6–3.97) — тень за плечом поднимает нож.
  betrayal(t, T) {
    const k = io(clamp(t / (T * 0.9)));
    const deal = io(clamp((t - at(0.57)) / 0.5)), red = io(clamp((t - at(1.4)) / 0.6)), stab = io(clamp((t - at(3.55)) / 0.5));
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${V(red > 0.5 ? '#3a0e10' : '#2a1a14', 0.08, 0.3)}"/>`;
    g += glow(540, 900, 700, red > 0.5 ? '#ff3a2a' : '#ffb070', 0.3 + 0.15 * red);
    // тени друзей на стене (позади, слева)
    const SF = silFilter('#0a0204');
    const sil = (x, y, s, o) => `<g opacity="0.6">${person(x, y, s, { shirt: '#000', pants: '#000', skin: '#000', hair: '#000', beard: false, sil: SF, ...o })}</g>`;
    g += sil(140, 1500, 1.45, { look: 0 }) + sil(330, 1520, 1.5, { shaved: true });
    // тень с ножом за плечом Джейка
    const sx = 300, sy = 1560, ss = 1.6, sg = geo(sx, sy, ss, {});
    const hx = lerp(sx + 120, sx + 170, stab), hy = lerp(sg.sy + 220, sg.top - 150, stab);
    g += `<g opacity="0.7">${person(sx, sy, ss, { shirt: '#000', pants: '#000', skin: '#000', hair: '#000', beard: false, hideArm: 1, sil: SF })}<path d="M${sx + 96 * ss * 0.84},${sg.sy} Q${sx + 200},${lerp(sg.sy + 120, sg.sy - 40, stab)} ${hx},${hy}" stroke="#000" stroke-width="${50 * ss * 0.84}" fill="none" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="30" fill="#000"/><rect x="${hx - 20}" y="${hy - 40}" width="40" height="16" fill="#000" opacity="${stab}"/><path d="M${hx - 10},${hy - 40} L${hx},${hy - 190} L${hx + 14},${hy - 40} Z" fill="#000" opacity="${stab}"/></g>`;
    // Джейк
    const jx = 560, jy = 1450, js = 1.25, jg = geo(jx, jy, js, { ...JAKE, pose: 'sit' });
    const fan = [jx - 20, jg.sy + 140];
    g += jake(jx, jy, js, { pose: 'sit', look: t < at(1.5) ? 0.9 : stab > 0.3 ? -0.9 : 0.2, frown: 0.6, squint: red > 0.5, blink: blink(t, 0.8) && stab < 0.1, L: [fan[0] - 20, fan[1] + 20], R: [fan[0] + 40, fan[1] + 30],
      over: [-2, -1, 0, 1].map((i) => card(fan[0] + 10 + i * 22, fan[1] - 30, 70, i * 12, true, ['K', 'Q', 'J', 'A'][i + 2] || 'A', ['♠', '♥', '♦', '♣'][i + 2], i % 2 === 0)).join('') + `<circle cx="${fan[0] - 20}" cy="${fan[1] + 20}" r="27" fill="${R(JAKE.skin)}" stroke="${shade(JAKE.skin, -0.35)}" stroke-width="3"/><circle cx="${fan[0] + 40}" cy="${fan[1] + 30}" r="27" fill="${R(JAKE.skin)}" stroke="${shade(JAKE.skin, -0.35)}" stroke-width="3"/><circle cx="${fan[0] + 48}" cy="${fan[1] + 40}" r="9" fill="none" stroke="#f2c14e" stroke-width="5"/>` });
    // стол
    g += `<rect x="-900" y="1300" width="2880" height="40" fill="${V('#3a2214', 0.2, 0.2)}"/><rect x="-900" y="1340" width="2880" height="900" fill="${V('#1a4a2a', 0.1, 0.35)}"/>`;
    if (deal > 0) g += card(lerp(900, 640, deal), lerp(1480, 1420, deal), 90, lerp(40, -6, deal), deal > 0.7, 'A', '♠');
    g += stack(330, 1460, 6, '#c8303a', 40, 10) + stack(250, 1472, 4, '#f2c14e', 40, 10);
    g += tint('#ff1a1a', 0.1 * red);
    const cam = camTo(lerp(1.7, 1.12, k), lerp(jx, 520, k), lerp(jg.headY, 1000, k), 540, lerp(1080, 980, k));
    g += screen(cam, sticker(STICKERS.s6, t, 1));
    return { cam, els: [g, grade(red > 0.5 ? '#ff6050' : '#ffb080', 0.22), topShade(800, 0.6)] };
  },

  // 7. Сверхобщий → общий, нижний ракурс из травы. Проезд вбок вправо за внедорожником.
  // Схема мира (x −400…1700): синяя ночь, звёзды, луна; океан внизу-далеко y 1000–1100; дорога вдоль кадра y 1330; вилла справа
  // (x 1150–1600, y 900–1300) с горящим окном, в окне силуэты игроков у зелёной лампы; внедорожник едет слева направо (x −200 → 900);
  // передний план — трава и камни (y 1380–1920, быстрее всех). «время» (0.33) — силуэты в окне смеются; «чужие» (1.4) — габариты гаснут;
  // «оружием» (2.13) — в окне машины блестит ствол, рядом силуэт в маске.
  intruders(t, T) {
    const k = io(clamp(t / (T * 0.95)));
    const camX = lerp(0, -760, k);
    const cx = lerp(-160, 980, io(clamp(t / (T * 0.9)))), lights = 1 - clamp((t - at(1.4)) / 0.25), gun = io(clamp((t - at(2.13)) / 0.3)), laugh = t > at(0.33) && t < at(2.0);
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${grad([[0, '#060a1a'], [0.5, '#0e1a3a'], [1, '#08101e']])}"/>`;
    reseed(14); for (let i = 0; i < 60; i++) g += `<circle cx="${-400 + rnd() * 2200}" cy="${-200 + rnd() * 1000}" r="${1 + rnd() * 2}" fill="#fff" opacity="${0.3 + 0.6 * rnd() * (0.7 + 0.3 * wave(t, 0.5, i))}"/>`;
    let far = glow(200, 820, 260, '#c8d8ff', 0.35) + `<circle cx="200" cy="820" r="60" fill="#eef2ff"/>`;
    far += `<rect x="-900" y="1000" width="2880" height="200" fill="${V('#0e1a36', 0.1, 0.3)}"/><path d="M100,1010 l220,0" stroke="#c8d8ff" stroke-width="4" opacity="0.4"/>`;
    g += par(-camX * 0.7, 0, far);
    // вилла с окном
    let v = `<path d="M-900,1180 Q300,1120 900,1140 Q1300,1100 1900,1160 L1900,1400 L-900,1400 Z" fill="#0a1220"/>`;
    v += `<rect x="1150" y="980" width="470" height="300" fill="${V('#1a2236', 0.1, 0.3)}"/><rect x="1230" y="900" width="320" height="90" fill="${V('#1e2840', 0.1, 0.3)}"/>`;
    v += `<rect x="1180" y="1040" width="300" height="180" fill="${V('#ffcf7a', 0.2, 0.15)}"/>` + glow(1330, 1130, 300, '#ffcf7a', 0.35) + `<path d="M1280,1090 Q1330,1066 1380,1090 Z" fill="#1f6a3a"/>` + glow(1330, 1100, 70, '#7aff8a', 0.5);
    for (let i = 0; i < 4; i++) { const bob = laugh ? Math.abs(wave(t, 2.2, i)) * 8 : 0; v += `<circle cx="${1215 + i * 75}" cy="${1150 - bob}" r="20" fill="#1a1410"/><path d="M${1215 + i * 75},${1170 - bob} l0,50" stroke="#1a1410" stroke-width="44" stroke-linecap="round"/>`; }
    v += `<rect x="1180" y="1200" width="300" height="20" fill="#1f7a40"/>`;
    g += par(camX * 0.0, 0, v);
    // дорога
    g += `<rect x="-900" y="1300" width="2880" height="90" fill="#16181e"/><path d="M-900,1345 L1980,1345" stroke="#8a8a7a" stroke-width="3" stroke-dasharray="40 40" opacity="0.5"/>`;
    // внедорожник
    g += `<path d="M${cx + 280},${1230} L${cx + 900},${1150} L${cx + 900},${1360} Z" fill="#fff2c8" opacity="${0.18 * lights}"/>` + suv(cx, 1360, 0.95, lights);
    if (gun > 0) { const gx = cx + 20, gy = 1360 - 195; g += `<g opacity="${gun}"><circle cx="${gx - 70}" cy="${gy - 8}" r="30" fill="#3a3e48"/><rect x="${gx - 98}" y="${gy - 18}" width="56" height="14" rx="6" fill="#0a0a0c"/><circle cx="${gx - 82}" cy="${gy - 11}" r="4" fill="#c8d0e0"/><circle cx="${gx - 58}" cy="${gy - 11}" r="4" fill="#c8d0e0"/><path d="M${gx - 40},${gy + 14} L${gx + 120},${gy + 2}" stroke="#9aa4b8" stroke-width="13" stroke-linecap="round"/><path d="M${gx - 40},${gy + 14} L${gx + 120},${gy + 2}" stroke="#3a3e48" stroke-width="8" stroke-linecap="round"/></g>` + glow(gx + 120, gy + 2, 70, '#e0ecff', 0.9 * gun * (1 - clamp((t - at(2.7)) / 0.4))); }
    // трава и камни — передний план
    let fg = `<path d="M-900,1420 Q0,1380 900,1410 Q1500,1390 2000,1420 L2800,1420 L2800,2200 L-900,2200 Z" fill="#060a10"/>`;
    reseed(21); for (let i = 0; i < 80; i++) { const x = -800 + rnd() * 2700, h = 60 + rnd() * 120; fg += `<path d="M${x},1460 Q${x + 6 + wave(t, 0.5, i) * 8},${1460 - h * 0.6} ${x + 14 + wave(t, 0.5, i) * 14},${1460 - h}" stroke="#0e1a1a" stroke-width="7" fill="none"/>`; }
    fg += `<ellipse cx="200" cy="1520" rx="160" ry="70" fill="#0c1018"/><ellipse cx="1300" cy="1540" rx="200" ry="80" fill="#0c1018"/>`;
    g += par(camX * 0.6, 0, fg);
    return { cam: { z: lerp(1.0, 1.15, k), x: camX, y: lerp(0, -40, k) }, els: [g, `<rect x="-900" y="-900" width="2880" height="3720" fill="#5a7ad0" opacity="0.16" style="mix-blend-mode:screen"/>`, grade('#8aaaf0', 0.22), topShade(720, 0.45)] };
  },

  // 8. Средний → крупный, уровень глаз: зритель на пороге, перед ним пустое кресло. Наезд z 1.0 → 1.25 к лицу Джейка.
  // Схема: стена тёплая, слева картина, справа окно в синюю ночь (x 760–1060, y 700–1150), за окном фары машины; лампа сверху (540, 540);
  // Джейк напротив (x 540, бёдра y 1300, s 1.25, лицо y≈940) за столом (столешница y 1180–1220, сукно до 1500); на столе фишки Джейка;
  // слева на краю стола поднос с ключами (x 190, y 1240); на переднем плане — спинка пустого кресла (x 540, y 1430–1920).
  // t0 — Джейк двигает стопку фишек к зрителю; «сел за этот стол» (0.43–0.93) — кресло отъезжает (приглашение);
  // «забрал машину» (1.67–2.0) — ключи звенят, фары за окном мигают; «уехал?» (2.47) — Джейк поднимает бровь.
  seat(t, T) {
    const k = io(clamp(t / (T * 0.95)));
    const push = io(clamp(t / 0.7)), chair = io(clamp((t - at(0.43)) / 0.6)), keys = t > at(1.67) ? Math.sin((t - at(1.67)) * 10) * 14 * Math.exp(-(t - at(1.67)) * 1.6) : 0, flash = t > at(1.9) && t < at(2.6) ? (Math.floor((t - at(1.9)) * 6) % 2 ? 1 : 0.2) : 0.2, brow = io(clamp((t - at(2.47)) / 0.3));
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${V('#4a2e20', 0.1, 0.3)}"/>`;
    g += `<rect x="60" y="700" width="260" height="200" fill="${V('#6a5030', 0.1, 0.2)}" stroke="#c8a050" stroke-width="10"/><path d="M80,880 Q150,780 220,840 Q270,760 300,880 Z" fill="#2a4a3a" opacity="0.8"/>`;
    g += `<rect x="760" y="700" width="300" height="450" fill="${V('#0e1a3a', 0.15, 0.2)}" stroke="#2a1a10" stroke-width="16"/><path d="M910,700 L910,1150" stroke="#2a1a10" stroke-width="10"/>`;
    g += glow(860, 1080, 140, '#fff2c8', 0.6 * flash) + `<circle cx="850" cy="1080" r="12" fill="#fff6d8" opacity="${flash}"/><circle cx="890" cy="1080" r="12" fill="#fff6d8" opacity="${flash}"/>`;
    g += lamp(540, 210, 1.2, wave(t, 0.2) * 1.5, '#1f6a3a', '#ffe2a0', 0.15) + glow(540, 1150, 620, '#ffd8a0', 0.3);
    const jx = 540, jy = 1360, js = 1.55, jg = geo(jx, jy, js, { ...JAKE, pose: 'sit' });
    const chips = [lerp(560, 600, push), lerp(1205, 1300, push)];
    g += jake(jx, jy, js, { pose: 'sit', look: 0, frown: lerp(0.45, 0.3, brow), browUp: brow, blink: blink(t, 1.9) && brow < 0.1, L: [jx - 170, 1215], R: [chips[0] + 10, chips[1] - 30] });
    g += `<rect x="-900" y="1180" width="2880" height="40" fill="${V('#3a2214', 0.2, 0.2)}"/><rect x="-900" y="1220" width="2880" height="300" fill="${V('#1f6a38', 0.15, 0.3)}"/><rect x="-900" y="1500" width="2880" height="700" fill="${V('#2a1a10', 0.1, 0.3)}"/>`;
    g += `<circle cx="${jx - 170}" cy="1215" r="27" fill="${R(JAKE.skin)}" stroke="${shade(JAKE.skin, -0.35)}" stroke-width="3"/>`;
    g += stack(chips[0], chips[1], 8, '#f2c14e', 34, 9) + stack(chips[0] + 70, chips[1] + 8, 5, '#c8303a', 34, 9) + `<circle cx="${chips[0] + 10}" cy="${chips[1] - 30}" r="27" fill="${R(JAKE.skin)}" stroke="${shade(JAKE.skin, -0.35)}" stroke-width="3"/><circle cx="${chips[0] + 18}" cy="${chips[1] - 20}" r="9" fill="none" stroke="#f2c14e" stroke-width="5"/>`;
    g += stack(820, 1240, 6, '#1a1a1e', 30, 8) + glass(930, 1250, 1.0, 0.5, '#7a1020');
    // поднос с ключами
    g += `<ellipse cx="190" cy="1260" rx="110" ry="30" fill="${V('#c8b070', 0.3, 0.3)}"/><g transform="rotate(${keys} 190 1220)"><circle cx="190" cy="1220" r="14" fill="none" stroke="#eee" stroke-width="5"/><rect x="170" y="1232" width="40" height="52" rx="12" fill="#141418"/><circle cx="190" cy="1252" r="7" fill="#c8202a"/></g>`;
    // спинка пустого кресла — передний план
    const cxp = lerp(540, 440, chair), rot = lerp(0, -8, chair);
    g += `<g transform="rotate(${rot} ${cxp} 1900)"><path d="M${cxp - 230},1920 L${cxp - 220},1500 Q${cxp - 215},1420 ${cxp - 120},1420 L${cxp + 120},1420 Q${cxp + 215},1420 ${cxp + 220},1500 L${cxp + 230},1920 Z" fill="${V('#5a1a1e', 0.2, 0.35)}"/>`;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) g += `<circle cx="${cxp - 150 + i * 100}" cy="${1500 + j * 110}" r="8" fill="#2a0a0c"/>`;
    g += `</g>`;
    const cam = camTo(lerp(1.05, 1.45, k), lerp(540, jx, k), lerp(980, jg.headY + 150, k), 540, lerp(980, 1010, k));
    return { cam, els: [g, grade('#ffc080', 0.2), topShade(780, 0.6)] };
  },
};

run(shots);
