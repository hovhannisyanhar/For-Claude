// «Ход королевы» (2020) — 8 сцен в 2D-векторе. Имя плана = set сцены в videos/the-queens-gambit/script.json.
// Режиссура — videos/the-queens-gambit/storyboard.md. Зона текста y≈290–700, лица ниже 720; ниже 1500 — только пол и мебель.
import { run, person, arm2d, handPath, setProportions, V, R, grad, glow, rnd, reseed, shade, lerp, clamp, wave, silFilter } from './core.js';

const PROPS = { head: 0.64, legs: 1.3, torso: 1.15, slim: 0.86, hand: 0.72 };
setProportions(PROPS);
const D = 4 / 30; // AUDIO_DELAY
const at = (w) => w + D;
const io = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const on = (t, w, d = 0.4) => io((t - at(w)) / d);
const blink = (t, ph = 0) => ((t + ph) % 3.7) < 0.13;
const full = (f, op = 1) => `<rect x="-900" y="-900" width="2880" height="3720" fill="${f}" opacity="${op}"/>`;
const grade = (c, op) => `<rect x="-900" y="-900" width="2880" height="3720" fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;
const topShade = (h = 760, a = 0.5) => `<rect x="-900" y="-900" width="2880" height="${h + 900}" fill="${grad([[0, '#000', a], [0.7, '#000', a * 0.7], [1, '#000', 0]])}"/>`;
const shadow = (x, y, rx = 150, op = 0.35) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.12}" fill="#000" opacity="${op}"/>`;
const par = (dx, dy, svg) => `<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})">${svg}</g>`;
const fade = (op, svg) => op <= 0 ? '' : `<g opacity="${op}">${svg}</g>`;
const rect = (x, y, w, h, f, rx = 0, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${e}/>`;
const txt = (x, y, s, size, c, op = 1, weight = 800, ls = 2) => `<text x="${x}" y="${y}" font-family="Montserrat, Manrope, sans-serif" font-weight="${weight}" font-size="${size}" letter-spacing="${ls}" fill="${c}" opacity="${op}" text-anchor="middle">${s}</text>`;
const camTo = (z, fx, fy, sx, sy) => ({ z, x: sx - 540 - z * (fx - 540), y: sy - 960 - z * (fy - 960) });
const wrap = (z, fx, fy, sx, sy, s, op = 1, r = 0) => `<g opacity="${op}" transform="translate(${sx} ${sy}) rotate(${r}) scale(${z}) translate(${-fx} ${-fy})">${s}</g>`;

// ---------- персонажи ----------
const BETH = { shirt: '#8fb8d6', pants: '#ece6da', skirt: '#4a5468', skin: '#f3cdb2', hair: '#b8481c', iris: '#5a4030', beard: false, bob: true, frown: 0.1, cardigan: true, id: 'beth' };
const KID = { ...BETH, shirt: '#e6e4dc', pants: '#dcd6c8', cardigan: false, skirt: null, pinafore: '#6a7688', id: 'kid' };
const NIGHT = { ...BETH, shirt: '#e4e6ee', cardigan: false, skirt: null, gown: true, id: 'night' };
const SHAIBEL = { shirt: '#5a6c7c', pants: '#4a5a68', skin: '#dba584', hair: '#8c857c', iris: '#4a4a48', beard: false, shaved: true, sides: true, stubble: true, frown: 0.12, overall: true, slim: 0.98, id: 'shaibel' };
const BELTIK = { shirt: '#6a4a3a', pants: '#2e2a2c', skin: '#eec2a4', hair: '#2c1e16', iris: '#3a2a1c', beard: false, frown: 0.35, suit: '#d8d2c4', tie: '#7a2a2c', id: 'beltik' };
const MEN = [
  { shirt: '#5c6470', pants: '#3a4048', skin: '#e2b494', hair: '#6a6660', iris: '#4a5a6a', beard: false, moustache: true, glasses: true, frown: 0.5, suit: '#ece8de', tie: '#2c4a6a', id: 'm0' },
  { shirt: '#7a5c34', pants: '#463828', skin: '#d8a27e', hair: '#1e1814', iris: '#3a2a1c', beard: false, frown: 0.3, suit: '#e4dccb', tie: '#4a5a34', id: 'm1' },
  { shirt: '#37404e', pants: '#282c36', skin: '#eab99a', hair: '#9a7a52', iris: '#5a6a7a', beard: false, stubble: true, frown: 0.6, suit: '#dfe4ea', tie: '#8a5a2a', slim: 0.96, id: 'm2' },
];
const ORG = [
  { shirt: '#a85a3c', pants: '#3a3430', skin: '#ecc0a0', hair: '#4a3220', iris: '#4a3a2a', beard: false, frown: -0.1, plaid: '#5c2a20', id: 'o1' },
  { shirt: '#4c7a62', pants: '#2e3634', skin: '#ecc0a0', hair: '#4a3220', iris: '#4a3a2a', beard: false, glasses: true, frown: -0.1, plaid: '#244436', id: 'o2' },
];
const GIRLS = ['#4a3020', '#c49a5a', '#1c1614'].map((hair, i) => ({ ...KID, hair, skin: ['#eabf9f', '#f2d0b6', '#8a5a3c'][i], id: 'g' + i }));

function geo(x, y, s, o = {}) {
  const p = { ...PROPS, ...o }, hs = s * p.head, hr = 90 * hs;
  const legH = (o.pose === 'sit' ? 0 : 210) * p.legs, ty = y - legH * s, top = ty - 210 * s * p.torso;
  return { hs, hr, top, ty, headY: top - hr * 0.8 + (o.nod || 0) * 6 * hs, sy: top + 38 * s };
}
// одежда поверх торса (b) и причёска, очки поверх головы (f), каре за головой (k)
function dress(x, y, s, o) {
  const { hs, hr, top, ty, headY } = geo(x, y, s, o), dk = shade(o.shirt, -0.38);
  const torso = (c, a = 98, w = 108) => `<path d="M${x - a * s},${ty} L${x - w * s},${top + 30 * s} Q${x},${top - 10 * s} ${x + w * s},${top + 30 * s} L${x + a * s},${ty} Z" fill="${c}"/>`;
  let b = '', f = '', k = '';
  const collar = (c) => [-1, 1].forEach((d) => b += `<path d="M${x},${top + 20 * s} Q${x + d * 20 * s},${top - 14 * s} ${x + d * 62 * s},${top + 2 * s} Q${x + d * 84 * s},${top + 40 * s} ${x + d * 48 * s},${top + 58 * s} Q${x + d * 14 * s},${top + 56 * s} ${x},${top + 20 * s} Z" fill="${c}" stroke="${shade(c, -0.25)}" stroke-width="${2 * s}"/>`);
  if (o.cardigan) {
    b += `<path d="M${x},${top + 30 * s} L${x},${ty}" stroke="${dk}" stroke-width="${3 * s}"/>`;
    for (let i = 0; i < 5; i++) b += `<circle cx="${x + 9 * s}" cy="${top + (76 + i * 34) * s}" r="${5.5 * s}" fill="#f4f2ea" stroke="${dk}" stroke-width="${1.5 * s}"/>`;
    b += rect(x - 99 * s, ty - 18 * s, 198 * s, 18 * s, shade(o.shirt, -0.12)); collar('#f8f6ee');
  }
  if (o.pinafore) {
    b += `<path d="M${x - 99 * s},${ty + 6 * s} L${x - 74 * s},${top + 88 * s} L${x - 62 * s},${top + 14 * s} L${x - 36 * s},${top + 10 * s} L${x - 40 * s},${top + 88 * s} L${x + 40 * s},${top + 88 * s} L${x + 36 * s},${top + 10 * s} L${x + 62 * s},${top + 14 * s} L${x + 74 * s},${top + 88 * s} L${x + 99 * s},${ty + 6 * s} Z" fill="${V(o.pinafore, 0.18, 0.2)}" stroke="${shade(o.pinafore, -0.35)}" stroke-width="${2.5 * s}"/>`;
    collar('#f8f6ee');
    if (o.pose === 'sit') f += `<path d="M${x - 92 * s},${ty - 16 * s} L${x + 92 * s},${ty - 16 * s} L${x + 112 * s},${ty + 66 * s} Q${x},${ty + 90 * s} ${x - 112 * s},${ty + 66 * s} Z" fill="${V(o.pinafore, 0.14, 0.22)}" stroke="${shade(o.pinafore, -0.35)}" stroke-width="${2.5 * s}"/>`;
    if (o.pose !== 'sit') b += `<path d="M${x - 99 * s},${ty} L${x + 99 * s},${ty} L${x + 132 * s},${ty + 130 * s} Q${x},${ty + 146 * s} ${x - 132 * s},${ty + 130 * s} Z" fill="${V(o.pinafore, 0.1, 0.28)}"/>` + [-60, -20, 20, 60].map((d) => `<path d="M${x + d * s},${ty + 8 * s} L${x + d * 1.3 * s},${ty + 134 * s}" stroke="${shade(o.pinafore, -0.3)}" stroke-width="${3 * s}"/>`).join('');
  }
  if (o.skirt) b += `<path d="M${x - 98 * s},${ty - 2 * s} L${x + 98 * s},${ty - 2 * s} L${x + 128 * s},${ty + 164 * s} Q${x},${ty + 182 * s} ${x - 128 * s},${ty + 164 * s} Z" fill="${V(o.skirt, 0.12, 0.25)}"/>` + [-60, -20, 20, 60].map((d) => `<path d="M${x + d * s},${ty + 6 * s} L${x + d * 1.3 * s},${ty + 168 * s}" stroke="${shade(o.skirt, -0.3)}" stroke-width="${3 * s}"/>`).join('');
  if (o.gown) { collar('#f4f4f8'); b += `<path d="M${x},${top + 60 * s} v${130 * s}" stroke="#b8bccc" stroke-width="${3 * s}"/>`; }
  if (o.overall) {
    b += `<path d="M${x - 40 * s},${top - 4 * s} L${x},${top + 62 * s} L${x + 40 * s},${top - 4 * s} Z" fill="#d8d0c0"/><path d="M${x},${top + 60 * s} L${x},${ty}" stroke="${dk}" stroke-width="${4 * s}"/>`;
    [-1, 1].forEach((d) => b += `<path d="M${x + d * 14 * s},${top - 8 * s} L${x + d * 60 * s},${top + 8 * s} L${x + d * 42 * s},${top + 58 * s} L${x},${top + 66 * s} Z" fill="${shade(o.shirt, 0.08)}" stroke="${dk}" stroke-width="${2.5 * s}"/>` + rect(x + d * 54 * s - 26 * s, top + 84 * s, 52 * s, 56 * s, shade(o.shirt, 0.05), 5 * s, `stroke="${dk}" stroke-width="${2.5 * s}"`));
    b += rect(x - 99 * s, ty - 22 * s, 198 * s, 20 * s, shade(o.shirt, -0.25)) + rect(x + 34 * s, top + 72 * s, 5 * s, 34 * s, '#d8b04a', 2);
  }
  if (o.suit) {
    b += `<path d="M${x - 44 * s},${top - 6 * s} L${x},${top + 150 * s} L${x + 44 * s},${top - 6 * s} Z" fill="${o.suit}"/><path d="M${x - 11 * s},${top + 14 * s} h${22 * s} l${-5 * s},${16 * s} l${9 * s},${88 * s} l${-15 * s},${20 * s} l${-15 * s},${-20 * s} l${9 * s},${-88 * s} Z" fill="${o.tie}"/>`;
    [-1, 1].forEach((d) => b += `<path d="M${x + d * 34 * s},${top - 8 * s} L${x + d * 78 * s},${top + 12 * s} L${x + d * 66 * s},${top + 78 * s} L${x + d * 2 * s},${top + 158 * s} Z" fill="${shade(o.shirt, 0.1)}" stroke="${dk}" stroke-width="${2.5 * s}"/>`);
    b += `<path d="M${x},${top + 156 * s} L${x},${ty}" stroke="${dk}" stroke-width="${3 * s}"/><circle cx="${x + 12 * s}" cy="${top + 178 * s}" r="${5 * s}" fill="${dk}"/>` + `<path d="M${x + 48 * s},${top + 104 * s} l${34 * s},${-6 * s} l${-4 * s},${-14 * s} l${-24 * s},${2 * s} Z" fill="${o.suit}"/>`;
  }
  if (o.plaid) {
    for (let i = -2; i <= 2; i++) b += rect(x + i * 40 * s - 5 * s, top + 16 * s, 10 * s, ty - top - 16 * s, o.plaid, 0, 'opacity="0.55"');
    for (let i = 0; i < 5; i++) b += rect(x - 100 * s, top + (44 + i * 42) * s, 200 * s, 9 * s, o.plaid, 0, 'opacity="0.45"');
    [-1, 1].forEach((d) => b += `<path d="M${x},${top + 34 * s} L${x + d * 12 * s},${top - 10 * s} L${x + d * 58 * s},${top + 4 * s} L${x + d * 40 * s},${top + 48 * s} Z" fill="${shade(o.shirt, 0.15)}" stroke="${dk}" stroke-width="${2.5 * s}"/>`);
  }
  if (o.bob) { // каре с чёлкой: масса за головой, чёлка и боковые пряди поверх ушей
    const c = o.hair, d = shade(c, -0.35), sw = (o.sway || 0) * hr * 0.05;
    k += `<path d="M${x - hr * 0.7},${headY + hr * 0.92} Q${x - hr * 1.5 + sw},${headY + hr * 1.12} ${x - hr * 1.36 + sw},${headY + hr * 0.6} Q${x - hr * 1.42},${headY - hr * 1.28} ${x},${headY - hr * 1.3} Q${x + hr * 1.42},${headY - hr * 1.28} ${x + hr * 1.36 + sw},${headY + hr * 0.6} Q${x + hr * 1.5 + sw},${headY + hr * 1.12} ${x + hr * 0.7},${headY + hr * 0.92} Z" fill="${V(c, 0.05, 0.4)}"/>`;
    f += `<path d="M${x - hr * 0.98},${headY - hr * 0.1} Q${x - hr * 1.16},${headY - hr * 1.26} ${x},${headY - hr * 1.26} Q${x + hr * 1.16},${headY - hr * 1.26} ${x + hr * 0.98},${headY - hr * 0.1} Q${x + hr * 0.7},${headY - hr * 0.44} ${x},${headY - hr * 0.42} Q${x - hr * 0.7},${headY - hr * 0.44} ${x - hr * 0.98},${headY - hr * 0.1} Z" fill="${V(c, 0.24, 0.12)}"/>`;
    for (let i = -3; i <= 3; i++) f += `<path d="M${x + i * hr * 0.12},${headY - hr * 1.18} Q${x + i * hr * 0.27},${headY - hr * 0.9} ${x + i * hr * 0.24},${headY - hr * 0.5}" stroke="${i % 2 ? d : shade(c, 0.35)}" stroke-width="${3 * hs}" fill="none" opacity="0.4" stroke-linecap="round"/>`;
    [-1, 1].forEach((q) => f += `<path d="M${x + q * hr * 0.9},${headY - hr * 0.5} Q${x + q * hr * 1.42},${headY - hr * 0.2} ${x + q * hr * 1.32 + sw},${headY + hr * 0.62} Q${x + q * hr * 1.26 + sw},${headY + hr * 1.02} ${x + q * hr * 0.82 + sw},${headY + hr * 0.86} Q${x + q * hr * 0.98},${headY + hr * 0.4} ${x + q * hr * 0.86},${headY - hr * 0.2} Z" fill="${V(c, 0.18, 0.22)}" stroke="${d}" stroke-width="${2 * hs}"/>`);
  }
  if (o.sides) { [-1, 1].forEach((q) => f += `<path d="M${x + q * hr * 0.82},${headY - hr * 0.62} Q${x + q * hr * 1.18},${headY - hr * 0.5} ${x + q * hr * 1.08},${headY + hr * 0.14} L${x + q * hr * 0.9},${headY + hr * 0.1} Q${x + q * hr * 0.94},${headY - hr * 0.3} ${x + q * hr * 0.82},${headY - hr * 0.62} Z" fill="${o.hair}"/>`); f += [-0.62, -0.75].map((q) => `<path d="M${x - hr * 0.4},${headY + q * hr} Q${x},${headY + (q - 0.07) * hr} ${x + hr * 0.4},${headY + q * hr}" stroke="${shade(o.skin, -0.25)}" stroke-width="${3 * hs}" fill="none" stroke-linecap="round"/>`).join('') + `<path d="M${x - hr * 0.34},${headY + hr * 0.42} q${-hr * 0.12},${hr * 0.12} ${-hr * 0.06},${hr * 0.26} M${x + hr * 0.34},${headY + hr * 0.42} q${hr * 0.12},${hr * 0.12} ${hr * 0.06},${hr * 0.26}" stroke="${shade(o.skin, -0.25)}" stroke-width="${3 * hs}" fill="none" stroke-linecap="round"/>`; }
  if (o.stubble) f += `<path d="M${x - hr * 0.88},${headY + hr * 0.25} Q${x - hr * 0.8},${headY + hr} ${x},${headY + hr} Q${x + hr * 0.8},${headY + hr} ${x + hr * 0.88},${headY + hr * 0.25} Q${x + hr * 0.5},${headY + hr * 0.52} ${x},${headY + hr * 0.46} Q${x - hr * 0.5},${headY + hr * 0.52} ${x - hr * 0.88},${headY + hr * 0.25} Z" fill="${o.hair}" opacity="0.3"/>`;
  if (o.glasses) { const lk = (o.look || 0) * 8 * hs; f += [-1, 1].map((q) => `<circle cx="${x + q * 34 * hs + lk}" cy="${headY + 3 * hs}" r="${25 * hs}" fill="#dff0ff" fill-opacity="0.16" stroke="#2a2420" stroke-width="${5 * hs}"/>`).join('') + `<path d="M${x - 10 * hs + lk},${headY + 2 * hs} h${20 * hs}" stroke="#2a2420" stroke-width="${5 * hs}"/>`; }
  return { b, f, k };
}
// открытая ладонь к зрителю, предмет лежит на ней: пальцы влево, большой сверху
const palm = (skin, item) => (X, Y) => { const e = `fill="${skin}" stroke="${shade(skin, -0.35)}" stroke-width="2"`; return `<g transform="translate(${X} ${Y})">` + [[-22, 3, -4], [-24, -4, 4], [-21, -11, 12]].map(([a, b, q]) => `<rect x="${a - 16}" y="${b - 5}" width="32" height="11" rx="5.5" ${e} transform="rotate(${q} ${a} ${b})"/>`).join('') + `<ellipse cx="2" cy="-2" rx="24" ry="16" ${e}/><rect x="6" y="-24" width="27" height="12" rx="6" ${e} transform="rotate(-28 18 -18)"/><path d="M-12,5 Q4,12 18,4" stroke="${shade(skin, -0.2)}" stroke-width="2" fill="none"/>${item}</g>`; };
function arm(x, y, s, o, side, target, item, hand) {
  const sl = o.slim ?? PROPS.slim, sy = geo(x, y, s, o).sy;
  return arm2d({ S: [x + side * 96 * s * sl, sy], target: target || [x + side * 106 * s * sl, sy + 226 * s], s, side, w: 50 * s * sl, sleeve: o.shirt, skin: o.skin, cuff: o.suit || shade(o.shirt, -0.2), id: o.id, item, hand });
}
// L/R — цели кистей, LH/RH — предметы в них, back — за фигурой, mid — между телом и руками
function figure(x, y, s, o) {
  const { b, f, k } = dress(x, y, s, o);
  const g = (o.back || '') + k + person(x, y, s, { ...o, rot: 0, overlay: b, hideArm: 'both' }) + f + (o.mid || '') + `<g filter="url(#soft)">${o.noL ? '' : arm(x, y, s, o, -1, o.L, o.LH)}${o.noR ? '' : arm(x, y, s, o, 1, o.R, o.RH, o.RP)}</g>`;
  const w = o.dark ? `<g filter="${silFilter(o.dark)}">${g}</g>` : g;
  return o.rot ? `<g transform="rotate(${o.rot} ${x} ${y})">${w}</g>` : w;
}
const who = (base) => (x, y, s, o = {}) => figure(x, y, s, { ...base, ...o });
const beth = who(BETH), kid = who(KID), night = who(NIGHT), shaibel = who(SHAIBEL), beltik = who(BELTIK), man = (i, x, y, s, o = {}) => figure(x, y, s, { ...MEN[i], ...o }), org = (i, x, y, s, o = {}) => figure(x, y, s, { ...ORG[i], ...o });
// силуэт, который «включают» светом: k 0 → тёмный, 1 → в цвете
const lit = (F, k, c, x, y, s, o) => fade(k < 1 ? 1 : 0, F(x, y, s, { ...o, id: o.id + 'd', dark: c })) + fade(k, F(x, y, s, o));

// ---------- шахматы ----------
const LIGHT = '#efd9ae', DARK = '#4a2416';
// фигура: (x, y) — середина основания, s=1 → король 120 px
function piece(k, x, y, s, c, o = {}) {
  const e = `fill="${o.flat ? c : V(c, 0.22, 0.3)}" stroke="${shade(c, c === DARK ? 0.25 : -0.45)}" stroke-width="3" stroke-linejoin="round"`;
  const base = `<ellipse cx="0" cy="-5" rx="31" ry="9" ${e}/><path d="M-27,-8 Q-26,-20 -16,-24 L16,-24 Q26,-20 27,-8 Z" ${e}/>`;
  const stem = (h, a = 14, b = 9) => `<path d="M${-a},-22 Q${-b},${-h * 0.55} ${-b},${-h} L${b},${-h} Q${b},${-h * 0.55} ${a},-22 Z" ${e}/>`, ring = (h, w) => `<ellipse cx="0" cy="${-h}" rx="${w}" ry="6" ${e}/>`;
  let g = base;
  if (k === 'P') g += stem(46) + ring(46, 16) + `<circle cx="0" cy="-60" r="15" ${e}/>`;
  if (k === 'R') g += stem(56, 18, 14) + `<path d="M-22,-54 L-22,-82 h9 v8 h8 v-8 h10 v8 h8 v-8 h9 v28 Z" ${e}/>`;
  if (k === 'N') g += `<path d="M-18,-22 Q-14,-46 -4,-54 L-24,-48 Q-34,-54 -28,-64 L-8,-86 L-4,-98 L6,-88 Q28,-76 24,-44 Q22,-32 18,-22 Z" ${e}/><circle cx="-6" cy="-74" r="3.5" fill="${shade(c, c === DARK ? 0.5 : -0.7)}"/>`;
  if (k === 'B') g += stem(62) + ring(60, 17) + `<path d="M0,-102 Q20,-82 14,-64 L-14,-64 Q-20,-82 0,-102 Z" ${e}/><path d="M3,-92 L10,-78" stroke="${shade(c, -0.6)}" stroke-width="4"/><circle cx="0" cy="-104" r="5" ${e}/>`;
  if (k === 'Q') g += stem(74, 17, 9) + ring(74, 19) + `<path d="M-12,-76 L-23,-106 L-11,-96 L-7,-112 L0,-98 L7,-112 L11,-96 L23,-106 L12,-76 Z" ${e}/><circle cx="0" cy="-114" r="6" ${e}/>`;
  if (k === 'K') g += stem(78, 18, 10) + ring(78, 20) + `<path d="M-12,-80 L-20,-104 Q0,-114 20,-104 L12,-80 Z" ${e}/><path d="M-4,-128 h8 v7 h7 v8 h-7 v8 h-8 v-8 h-7 v-8 h7 Z" ${e}/>`;
  return `<g transform="translate(${x} ${y}) rotate(${o.rot || 0}) scale(${s} ${o.hang ? -s : s})" opacity="${o.op ?? 1}">${g}</g>`;
}
// доска в перспективе: v=0 — дальний край (yf, ширина wf), v=8 — ближний (yn, wn)
function board(cx, yf, yn, wf, wn, o = {}) {
  const p = (u, v) => { const k = v / 8, w = lerp(wf, wn, k); return [cx + (u / 8 - 0.5) * w, lerp(yf, yn, k)]; };
  const pts = (a) => a.map((q) => p(...q).join(',')).join(' ');
  let g = o.frame === false ? '' : `<polygon points="${pts([[-0.45, -0.45], [8.45, -0.45], [8.5, 8.5], [-0.5, 8.5]])}" fill="${V(o.rim || '#5c3018', 0.12, 0.3)}"/>`;
  for (let v = 0; v < 8; v++) for (let u = 0; u < 8; u++) g += `<polygon points="${pts([[u, v], [u + 1, v], [u + 1, v + 1], [u, v + 1]])}" fill="${(u + v) % 2 ? o.d || '#7a4426' : o.l || '#e6c998'}" opacity="${o.op ?? 1}"/>`;
  const cell = (v) => lerp(wf, wn, v / 8) / 8;
  // расставить: [тип, 'l'|'d', u, v, доп]
  const put = (list, sc = 1, extra = {}) => [...list].sort((a, b) => a[3] - b[3]).map(([k, c, u, v, e = {}]) => { const [x, y] = p(u + 0.5, v + 0.6); return piece(k, x + (e.dx || 0), y + (e.dy || 0), cell(v) / 78 * sc, c === 'l' ? o.lc || LIGHT : o.dc || DARK, { ...extra, ...e }); }).join('');
  return { g, p, cell, put };
}
const GAME = [['K', 'd', 6, 0], ['R', 'd', 5, 0], ['R', 'd', 0, 0], ['P', 'd', 7, 1], ['P', 'd', 6, 1], ['P', 'd', 5, 2], ['Q', 'd', 3, 2], ['N', 'd', 4, 3], ['P', 'd', 1, 2], ['P', 'l', 3, 4], ['N', 'l', 5, 5], ['B', 'l', 2, 5], ['P', 'l', 0, 6], ['P', 'l', 6, 6], ['P', 'l', 7, 6], ['Q', 'l', 3, 7], ['R', 'l', 5, 7]];
const clock = (x, y, s, t, sp = 0.1) => `<g transform="translate(${x} ${y}) scale(${s})">` + rect(-74, -84, 148, 84, V('#7a4a28', 0.2, 0.3), 10, 'stroke="#3a2010" stroke-width="4"') + [-34, 34].map((d, i) => `<circle cx="${d}" cy="-42" r="28" fill="#f6f0de" stroke="#3a2010" stroke-width="4"/><path d="M${d},-42 L${d + Math.sin(t * sp * (i ? 1 : 0.1) * 6.3) * 21},${-42 - Math.cos(t * sp * (i ? 1 : 0.1) * 6.3) * 21} M${d},-42 l10,8" stroke="#1c1410" stroke-width="4" stroke-linecap="round"/>`).join('') + rect(-44, -94, 20, 12, '#c8a050', 3) + rect(24, -96, 20, 14, '#c8a050', 3) + '</g>';
const pill = (x, y, s, gl = 0) => (gl ? glow(x, y, 90 * s, '#7aff8a', 0.7 * gl) : '') + `<g transform="translate(${x} ${y}) rotate(-22) scale(${s})">${rect(-26, -12, 52, 24, V('#3fa85a', 0.35, 0.25), 12, 'stroke="#1c5a2e" stroke-width="2.5"')}<path d="M0,-12 V12" stroke="#1c5a2e" stroke-width="2.5"/><path d="M-16,-6 h12" stroke="#d8ffe0" stroke-width="4" stroke-linecap="round" opacity="0.8"/></g>`;

// ---------- фото-стикер героини (кадр роли, без имени) ----------
const IMG = {}, SIZE = {};
for (const k of ['hero-cut']) {
  const b = await (await fetch(`/public/assets/the-queens-gambit/${k}.png`)).blob();
  IMG[k] = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
  const im = new Image(); im.src = IMG[k]; await im.decode(); SIZE[k] = im.naturalHeight / im.naturalWidth;
}
const STICKER_FILTER = `<filter id="stk" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="9" result="dil"/><feFlood flood-color="#ffffff"/><feComposite in2="dil" operator="in" result="outline"/><feGaussianBlur in="dil" stdDeviation="12" result="blur"/><feOffset in="blur" dx="8" dy="16" result="sh"/><feFlood flood-color="#000" flood-opacity="0.55"/><feComposite in2="sh" operator="in" result="shadow"/><feMerge><feMergeNode in="shadow"/><feMergeNode in="outline"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
function sticker(k, t, x, y, w, word, tilt) {
  const f = (t - at(word)) * 30, h = w * SIZE[k]; if (f < 0) return '';
  const pop = f < 6 ? lerp(0.2, 1.12, f / 6) : f < 10 ? lerp(1.12, 0.96, (f - 6) / 4) : f < 14 ? lerp(0.96, 1, (f - 10) / 4) : 1;
  return `<defs>${STICKER_FILTER}</defs><g transform="translate(${x} ${y + wave(t, 0.25) * 6}) rotate(${tilt + wave(t, 0.35) * 2}) scale(${pop})" opacity="${clamp(f / 3)}"><image href="${IMG[k]}" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" filter="url(#stk)"/></g>`;
}

// ---------- окружение ----------
// зал школы: стена, высокие окна, паркет от y=fl; sun 1 — день, 0 — вечер
function hall(t, fl, sun = 1) {
  const day = (a, b) => sun >= 1 ? a : b;
  let g = full(V(day('#b89a72', '#8a6248'), 0.12, 0.35));
  for (let i = -2; i < 6; i++) { const x = i * 250 - 40; g += rect(x - 12, 160, 174, 800, '#5a3a24', 6) + rect(x, 172, 150, 776, grad(sun >= 1 ? [[0, '#dcecf4'], [1, '#fff4d8']] : [[0, '#5a4a78'], [0.6, '#e07a4a'], [1, '#ffc070']])) + rect(x + 71, 172, 8, 776, '#5a3a24') + [330, 520, 720].map((y) => rect(x, y, 150, 8, '#5a3a24')).join(''); }
  g += rect(-900, fl - 200, 2880, 200, V('#6e4428', 0.12, 0.25)) + rect(-900, fl - 206, 2880, 14, '#8a5a36');
  for (let i = -8; i < 22; i++) g += rect(i * 90 + 8, fl - 176, 74, 150, V('#7c5032', 0.08, 0.2), 4);
  g += rect(-900, fl, 2880, 2000, V('#9a6a42', 0.12, 0.5));
  for (let i = -12; i < 24; i++) g += `<path d="M${540 + (i - 6) * 70},${fl} L${540 + (i - 6) * 260},2100" stroke="#5a3a22" stroke-width="3" opacity="0.45"/>`;
  return g;
}
// стол со скатертью до пола: верх yt..yb, низ до y1
const table = (x0, x1, yt, yb, y1, c = '#7a2430', inset = 60) => {
  let g = `<ellipse cx="${(x0 + x1) / 2}" cy="${y1}" rx="${(x1 - x0) * 0.56}" ry="30" fill="#000" opacity="0.4"/>` + rect(x0, yb - 6, x1 - x0, y1 - yb + 6, V(c, 0.02, 0.45));
  for (let i = 1; i < 12; i++) { const x = lerp(x0, x1, i / 12); g += `<path d="M${x},${yb} Q${x + (i % 2 ? 8 : -8)},${(yb + y1) / 2} ${x + (i % 2 ? 14 : -10)},${y1}" stroke="${shade(c, i % 2 ? -0.35 : 0.1)}" stroke-width="7" fill="none" opacity="0.45"/>`; }
  return g + `<polygon points="${x0 + inset},${yt} ${x1 - inset},${yt} ${x1},${yb} ${x0},${yb}" fill="${V(shade(c, 0.14), 0.12, 0.08)}"/><path d="M${x0},${yb} H${x1}" stroke="${shade(c, 0.35)}" stroke-width="5"/>`;
};
const cone = (x, y0, y1, w0, w1, c, op) => `<path d="M${x - w0},${y0} L${x + w0},${y0} L${x + w1},${y1} Q${x},${y1 + w1 * 0.16} ${x - w1},${y1} Z" fill="${grad([[0, c, op], [1, c, op * 0.12]])}" filter="url(#blur20)"/>`;

// ================= ПЛАНЫ =================
const shots = {
  // 1. ХУК. Тёмная сцена: уборщик (205, пол 1480) и чемпион (868) за спиной Бет (540, 1800). Конверт в её руках y≈1330.
  five(t, T) {
    const a = on(t, 1.33, 0.35), b = on(t, 2.4, 0.35), k = io(t / T);
    let g = full(grad([[0, '#1c0c14'], [0.55, '#3c1822'], [0.75, '#241016'], [1, '#10070a']]));
    // клетчатый пол и дышащая шахматная тень на стене
    const fl = board(540, 1400, 2300, 1500, 4600, { l: '#5c2c34', d: '#1e0c12', frame: false }); g += fl.g;
    [[90, 'R'], [330, 'K'], [745, 'Q'], [990, 'N']].forEach(([x, p], i) => g += piece(p, x - k * 40 + wave(t, 0.15, i) * 6, 1400, 5.2, '#2a1018', { flat: true, op: 0.55 }));
    g += fade(a, cone(205, 300, 1480, 60, 260, '#ffc070', 0.75) + glow(205, 1000, 380, '#ffb050', 0.5)) + fade(b, cone(868, 300, 1480, 60, 260, '#9ac8ff', 0.7) + glow(868, 1000, 380, '#7ab0ff', 0.45));
    const broom = `<g transform="rotate(-5 90 1200)">${rect(84, 930, 13, 480, V('#b08a54', 0.2, 0.2), 6)}<path d="M52,1396 h78 l20,84 h-118 Z" fill="${V('#c8a050', 0.1, 0.3)}"/></g>`;
    const sh = { nod: -a * 0.6 + wave(t, 0.4) * 0.3, look: 0.6, blink: blink(t, 1.2), id: 'shaibel', mid: broom, L: [96, 1140] };
    g += shadow(205, 1478, 130) + lit(shaibel, a, '#12070b', 205, 1480, 0.98, sh);
    const toss = clamp((t - at(2.55)) / 0.9), ky = Math.sin(toss * Math.PI) * 110;
    g += shadow(868, 1478, 130) + lit(beltik, b, '#0b0a12', 868, 1480, 0.98, { look: -0.7, smile: b > 0.6, nod: -b * 0.5, blink: blink(t, 0.4), id: 'beltik', R: [958, 1210 - Math.sin(toss * Math.PI) * 14] });
    g += fade(clamp(0.15 + b), piece('K', 958, 1196 - ky, 0.62, LIGHT, { rot: toss * 360 }));
    const up = io(t / 0.55), bill = on(t, 0.5, 0.45), ex = 540, ey = lerp(1480, 1370, up);
    const bl = `<g transform="translate(${ex} ${ey - 40 - bill * 92}) rotate(${bill * -3 + wave(t, 0.5) * 1.5}) scale(0.86)">${rect(-122, -56, 244, 112, V('#b8c8a0', 0.2, 0.1), 5, 'stroke="#4a6040" stroke-width="4"')}${rect(-108, -43, 216, 86, 'none', 3, 'stroke="#6a805a" stroke-width="3"')}<ellipse cx="0" cy="0" rx="32" ry="38" fill="#90a87c" stroke="#4a6040" stroke-width="3"/><circle cx="0" cy="-8" r="12" fill="#5a7050"/><path d="M-20,26 Q0,-2 20,26" fill="#5a7050"/>${txt(-76, 16, '5', 46, '#33482c', 1, 900, 0)}${txt(76, 16, '5', 46, '#33482c', 1, 900, 0)}</g>`;
    const env = `<g transform="translate(${ex} ${ey})">${rect(-172, -70, 344, 150, V('#e8dcc0', 0.15, 0.15), 6, 'stroke="#8a7448" stroke-width="4"')}<path d="M-172,-70 L0,24 L172,-70" fill="none" stroke="#a89060" stroke-width="4"/>${rect(84, 24, 38, 42, '#b04038', 2)}</g>`;
    const gl = clamp(bill) * 0.55;
    g += glow(540, 1200, 460, '#ffdfa8', 0.28 + gl * 0.3) + beth(540, 1810, 1.5, { look: 0, lookUp: lerp(-1, 0.1, on(t, 1.7, 0.5)), nod: lerp(1.4, 0, on(t, 1.7, 0.5)), frown: lerp(-0.4, 0.35, on(t, 2.1, 0.5)), blink: t > 1.75 && t < 1.88, sway: wave(t, 0.4), mid: bl + env, L: [ex - 172, ey + 22], R: [ex + 172, ey + 22] });
    return { cam: camTo(lerp(1.0, 1.12, k), 540, lerp(1120, 1080, k), 540, 1110), els: [g, grade('#ffb080', 0.12), topShade(720, 0.45)] };
  },

  // 2. Зал (пол 1330). Стикер Бет (262, 1130). Стол регистрации x 500–1130, верх 1235–1300, до 1610. Организаторы (650) и (905), талия 1265. Табличка «НОВИЧКИ» (905, 845).
  register(t, T) {
    const k = io(t / T);
    let g = par(lerp(24, -30, k), 0, hall(t, 1330) + [[40, 1390, 0], [400, 1375, 1]].map(([x, y, i]) => shadow(x, y, 60) + man(i, x + wave(t, 0.12, i) * 26, y, 0.44, { id: 'bg' + i, step: wave(t, 0.8, i), look: wave(t, 0.2, i) }) ).join(''));
    g += glow(300, 760, 640, '#fff2d0', 0.35);
    const sg = on(t, 5.07, 0.35);
    let q2 = ''; q2 += par(lerp(10, -10, k), 0, rect(896, 860, 14, 420, '#4a3020') + glow(903, 838, 230, '#ffd070', 0.7 * sg) + `<g transform="translate(903 838) scale(${1 + 0.08 * Math.sin(clamp((t - at(5.2)) / 0.5) * Math.PI)})">` + rect(-148, -46, 296, 92, V(sg > 0.5 ? '#f0c050' : '#d8c8a0', 0.15, 0.12), 10, 'stroke="#4a3020" stroke-width="6"') + txt(0, 15, 'НОВИЧКИ →', 38, '#3a2414', 1, 900, 0) + '</g>');
    const S = 1.0, y1 = 1538, y2 = 1538, card = on(t, 2.5, 0.4), cardOff = on(t, 4.5, 0.4), q = geo(650, y1, S), pt = on(t, 5.0, 0.4);
    const nope = on(t, 3.6, 0.25) * (1 - on(t, 4.8, 0.3)), hs = nope * wave(t, 1.5);
    const cardSvg = (x, y) => `<g transform="translate(${x} ${y - 40}) rotate(-6)">${rect(-92, -62, 184, 110, V('#fbf6e6', 0.1, 0.06), 6, 'stroke="#8a7448" stroke-width="4"')}${txt(0, -20, 'РЕЙТИНГ', 27, '#5a4630', 1, 800, 1)}${rect(-46, 6, 92, 12, '#b0302c', 4)}</g>`;
    const hx = (a, b, c) => lerp(lerp(a, b, card), c, cardOff);
    q2 += org(1, 905, y2, S, { look: lerp(-0.8, hs * 1.2, nope), nod: wave(t, 0.5) * 0.4, frown: -0.3 - nope * 0.2, blink: blink(t, 0.7), worried: true, rot: hs * 1.2, L: handPath(t, [[0, [845, 1262]], [at(3.55), [845, 1262]], [at(4.0), [800, 1150]], [at(4.7), [800, 1150]], [at(5.1), [845, 1262]]]), R: handPath(t, [[0, [985, 1262]], [at(3.55), [985, 1262]], [at(4.0), [1030, 1150]], [at(4.9), [1040, 930], { dur: 0.45 }]]) });
    q2 += org(0, 650, y1, S, { look: lerp(-0.9, 0.9, pt * (1 - on(t, 5.6, 0.3))), smile: t > at(1.9) && t < at(2.6) || pt > 0.6, nod: wave(t, 0.6, 1) * 0.5, blink: blink(t, 2), L: [hx(592, 548, 592), hx(1262, 1165, 1262)], LH: card > 0.05 && cardOff < 0.95 ? (x, y) => fade(card * (1 - cardOff), cardSvg(x, y)) : null, R: [716, 1262] });
    q2 += table(480, 1140, 1240, 1300, 1620, '#34506a', 40);
    q2 += rect(610, 1252, 130, 26, '#f4eeda', 2) + rect(618, 1246, 122, 24, '#fffaf0', 2) + rect(770, 1246, 54, 24, '#7a2a24', 4) + rect(786, 1222, 22, 28, '#3a1a14', 5) + piece('N', 1010, 1276, 0.75, DARK) + piece('P', 1062, 1282, 0.7, LIGHT);
    q2 += rect(560, 1356, 420, 96, V('#f2ead2', 0.1, 0.08), 6, 'stroke="#8a7448" stroke-width="4"') + txt(770, 1418, 'РЕГИСТРАЦИЯ', 44, '#24384c', 1, 900, 1) + txt(770, 1486, 'kinoplot.film', 22, '#8fa6bc', 0.7, 700, 1);
    g += par(-62, 0, q2);
    g += sticker('hero-cut', t, 222, 1160, 372, 0.05, -3);
    return { cam: camTo(lerp(1.0, 1.07, k), lerp(528, 552, k), 1120, 540, 1120), els: [g, grade('#ffe0b0', 0.12), topShade(740, 0.62)] };
  },

  // 3. Два игрока у концов стола (верх 1195–1420, до 1640): соперник (222), Бет (862). Доска между ними. Табличка «СТОЛ» у стены (540, 880).
  games(t, T) {
    const k = io(t / T), ev = clamp((t - 1.6) / 2.2);
    let g = par(lerp(-30, 30, k), 0, hall(t, 1330) + fade(ev, hall(t, 1330, 0)) + [[380, 1370, 1], [700, 1365, 0]].map(([x, y, i]) => shadow(x, y, 50) + man(i, x + (i ? -1 : 1) * t * 14, y, 0.42, { id: 'v' + i, step: wave(t, 0.8, i), look: i ? -0.5 : 0.6 })).join(''));
    g += glow(540, 800, 620, ev > 0.5 ? '#ff9a5a' : '#fff2d0', 0.3);
    const fl = clamp((t - at(1.05)) / 0.4), sx = Math.abs(Math.cos(fl * Math.PI)), n = fl < 0.5 ? '40' : '1';
    g += rect(536, 740, 6, 90, '#3a2414') + `<g transform="translate(540 870) scale(${Math.max(0.05, sx)} 1)">${rect(-104, -52, 208, 104, V(n === '1' ? '#e8b040' : '#d0c4a4', 0.15, 0.15), 10, 'stroke="#3a2414" stroke-width="6"')}${txt(0, 18, 'СТОЛ ' + n, 48, '#2e1c10', 1, 900, 0)}</g>`;
    // соперники: сменяются растворением, каждый кладёт короля
    const cuts = [0, 2.72, 3.5, 99], falls = [2.05, 3.0, 3.85], S = 1.1, Y = 1548;
    const kx = 262, ky = 1346; let hands = '';
    for (let i = 0; i < 3; i++) {
      const op = (i ? io((t - at(cuts[i])) / 0.35) : 1) * (i < 2 ? 1 - io((t - at(cuts[i + 1])) / 0.35) : 1);
      if (op <= 0) continue;
      const f = on(t, falls[i], 0.32), pre = on(t, falls[i] - 0.4, 0.35);
      g += fade(op, man(i, 215, Y, S, { look: lerp(0.9, 0.3, f), nod: f * 1.8, worried: true, frown: lerp(0.5, -0.8, pre), closed: f > 0.8, blink: blink(t, i), noL: true, noR: true }));
      hands += fade(op, `<g filter="url(#soft)">${arm(215, Y, S, MEN[i], -1, [128, 1300])}${arm(215, Y, S, MEN[i], 1, [lerp(312, 262, pre), lerp(1300, 1268, pre) + f * 30])}</g>`);
    }
    const won = falls.map((f) => on(t, f + 0.05, 0.3)), pr = won.reduce((s, w, i) => s + Math.sin(clamp((t - at(falls[i] - 0.45)) / 0.5) * Math.PI), 0);
    g += beth(862, Y, S, { look: -0.8, frown: lerp(0.4, 0.05, won[0]), nod: 0.4 + wave(t, 0.4) * 0.3, blink: blink(t, 1.7), sway: wave(t, 0.4), noL: true, noR: true });
    hands += `<g filter="url(#soft)">${arm(862, Y, S, BETH, -1, [lerp(770, 690, clamp(pr)), lerp(1300, 1262, clamp(pr))])}${arm(862, Y, S, BETH, 1, [952, 1304])}</g>`;
    g += table(60, 1020, 1200, 1420, 1650, '#2e4a3a', 60);
    const B = board(560, 1222, 1376, 400, 500); g += B.g + B.put(GAME.filter(([p, c]) => !(p === 'K')), 1.05);
    // короли соперников на краю стола
    for (let i = 0; i < 3; i++) { const op = (i ? io((t - at(cuts[i])) / 0.35) : 1), f = on(t, falls[i], 0.32), done = i < 2 ? io((t - at(cuts[i + 1])) / 0.4) : 0; g += fade(op, piece('K', lerp(kx - 42, 640 + i * 90, done), lerp(ky, 1412, done), 0.86, LIGHT, { rot: f * -86 })); }
    g += clock(872, 1396, 0.72, t, 0.6) + hands;
    return { cam: camTo(lerp(1.05, 1.0, k), lerp(566, 536, k), 1130, 540, 1130), els: [g, grade(ev > 0.5 ? '#ff9a50' : '#ffe0b0', 0.14), topShade(720, 0.6)] };
  },

  // 4. Кран вниз на 1500: зал (пол 1530) → перекрытие 1530–1760 → подвал (местные координаты +1500: потолок 260, пол 1530). Уборщик (262) и Бет (815) сидят, стол 400–680, верх 1215.
  basement(t, T) {
    const c = io((t - at(1.35)) / 1.35), off = -1500 * c;
    let g = '';
    if (c < 1) {
      let a = hall(t, 1530);
      const w = (i, x, o) => shadow(x, 1528, 130) + man(i, x, 1532, 1.06, { nod: wave(t, 0.6, i) * 0.6, blink: blink(t, i), ...o });
      const shr = Math.sin(clamp((t - at(0.55)) / 0.9) * Math.PI);
      a += w(1, 200, { look: 0.9, frown: -0.4 }) + w(2, 880, { look: -0.9, frown: -0.3 }) + w(0, 540, { look: wave(t, 0.7) * 0.9, frown: -0.6, worried: true, L: [430 - shr * 22, 1200 + 30 - shr * 70], R: [650 + shr * 22, 1200 + 30 - shr * 70] });
      g += a;
    }
    if (c > 0) {
      let b = rect(-900, 30, 2880, 2600, V('#4a3a34', 0.05, 0.4));
      reseed(4); for (let r = 0; r < 32; r++) for (let i = -2; i < 12; i++) if (rnd() < 0.55) b += rect(i * 104 + (r % 2) * 52, 262 + r * 40, 98, 34, shade('#6a4a3e', (rnd() - 0.6) * 0.3), 3, 'opacity="0.75"');
      b += rect(-900, 30, 2880, 230, V('#3a281c', 0.1, 0.2)) + rect(-900, 30, 2880, 26, '#9a6a42'); for (let i = -4; i < 14; i++) b += rect(i * 130, 60, 44, 200, V('#5a3e2a', 0.1, 0.3));
      b += rect(-900, 330, 2880, 34, V('#7a5a48', 0.3, 0.3)) + rect(-900, 385, 2880, 20, V('#5a6a6a', 0.3, 0.3)) + rect(930, 330, 34, 720, V('#7a5a48', 0.3, 0.3));
      // котёл слева, полки справа
      b += rect(-60, 800, 200, 730, V('#4a5450', 0.15, 0.35), 40) + rect(-20, 1210, 120, 130, '#1c1412', 12) + glow(40, 1280, 150, '#ff7a2a', 0.65 + 0.15 * wave(t, 1.3)) + rect(-4, 1240, 88, 74, grad([[0, '#ffb040'], [1, '#c83a14']]), 8) + [0, 1, 2].map((i) => rect(12 + i * 26, 1236, 7, 82, '#1c1412')).join('');
      b += rect(915, 850, 240, 16, '#7a5232') + rect(915, 1020, 240, 16, '#7a5232') + [[930, 790, '#a83a30'], [985, 806, '#c8a050'], [1036, 782, '#4a7a8a'], [940, 968, '#5a8a5a'], [1000, 950, '#d8d0b8']].map(([x, y, q]) => rect(x, y, 44, (y < 900 ? 850 : 1020) - y, V(q, 0.2, 0.3), 5)).join('');
      b += rect(-900, 1530, 2880, 1200, V('#5e5048', 0.08, 0.5)) + [1560, 1620, 1720].map((y) => `<path d="M-300,${y} H1400" stroke="#3a302a" stroke-width="4" opacity="0.6"/>`).join('');
      const sw = wave(t, 0.22) * 14, gl = on(t, 3.4, 0.5);
      b += `<path d="M540,260 L${540 + sw},742" stroke="#1c1412" stroke-width="6"/>` + cone(540 + sw, 790, 1540, 60, 470, '#ffd890', 0.75) + glow(540 + sw, 812, 300, '#ffdf9a', 0.85) + `<path d="M${470 + sw},800 Q${540 + sw},700 ${610 + sw},800 Z" fill="${V('#2e4a44', 0.25, 0.2)}"/><circle cx="${540 + sw}" cy="808" r="22" fill="#fffbe0"/>`;
      b += glow(262, 1050, 330, '#ffc878', 0.4 * gl);
      // табурет и ящик под сидящими
      b += shadow(262, 1528, 170, 0.5) + shadow(815, 1528, 130, 0.5) + rect(150, 1312, 226, 214, V('#7a5634', 0.12, 0.35), 5, 'stroke="#3e2814" stroke-width="5"') + `<path d="M150,1384 H376 M150,1455 H376" stroke="#3e2814" stroke-width="5"/>`;
      b += [745, 885].map((x) => `<path d="M${x},1340 L${x + (x < 800 ? -16 : 16)},1526" stroke="#4a3220" stroke-width="18" stroke-linecap="round"/>`).join('') + `<path d="M738,1450 H892" stroke="#4a3220" stroke-width="10"/>` + rect(722, 1322, 186, 26, V('#8a6038', 0.2, 0.25), 10);
      const mv = handPath(t, [[0, [372, 1196]], [at(3.3), [372, 1196]], [at(3.75), [474, 1196]], [at(4.05), [500, 1190]], [at(4.55), [385, 1200]]]), slid = on(t, 3.8, 0.3);
      const S1 = 1.1, S2 = 0.86;
      b += shaibel(262, 1294, S1, { pose: 'sit', sitLegs: true, shin: 172, look: lerp(0.2, 0.95, on(t, 4.0, 0.3)), nod: lerp(1, 0.1, on(t, 4.1, 0.3)), blink: blink(t, 0.6), L: [168, 1262], R: mv });
      b += kid(815, 1300, S2, { pose: 'sit', sitLegs: true, shin: 158, shoes: '#3a2a22', look: -0.8, nod: lerp(0.9, 0, on(t, 4.0, 0.3)), smile: t > at(4.05), frown: -0.2, blink: blink(t, 2.1), sway: wave(t, 0.35), L: [702, 1204], R: [872, 1262] });
      b += [424, 656].map((x) => rect(x - 9, 1240, 18, 288, V('#6a4628', 0.1, 0.35))).join('') + rect(392, 1216, 296, 28, V('#8a6038', 0.18, 0.25), 6);
      const B = board(540, 1168, 1218, 214, 258); b += B.g + B.put([['K', 'd', 7, 2], ['R', 'd', 6, 1], ['P', 'd', 6, 4], ['Q', 'l', 0, 3], ['K', 'l', 1, 6], ['N', 'l', lerp(1, 3, slid), lerp(5, 5, slid)], ['P', 'l', 2, 6], ['B', 'd', 5, 3]], 1.9);
      g += par(0, 1500, b);
    }
    return { cam: camTo(lerp(1.06, lerp(1.0, 1.1, clamp((t - 2.8) / 2.3)), c), 540, 1130, 540, 1130), els: [par(0, off, g), grade('#ffb060', 0.14), topShade(720, 0.62)] };
  },

  // 5. А (0–3.1): вид сверху, кровать x 300–780, подушка 800–985, голова Бет (540, 900), одеяло с 1150. Б: взгляд вверх — доска на потолке 60→1130, внизу стена и рука Бет.
  ceiling(t, T) {
    const cut = io((t - at(2.85)) / 0.55), els = [];
    if (cut < 1) {
      let a = full(V('#26304a', 0.05, 0.3)); for (let i = -6; i < 18; i++) a += `<path d="M${i * 96},-300 V2300" stroke="#141a2c" stroke-width="5"/>`;
      const bed = (x, F, o = {}) => { const w = 240;
        let b = rect(x - w - 24, 730, w * 2 + 48, 1300, '#0c101c', 30, 'opacity="0.5"') + rect(x - w, 760, w * 2, 1240, V('#c4cadc', 0.05, 0.25), 22) + rect(x - w - 10, 738, w * 2 + 20, 26, V('#7a8498', 0.3, 0.3), 12) + rect(x - 178, 800, 356, 200, V('#eef0f8', 0.1, 0.16), 60, 'stroke="#9aa4bc" stroke-width="4"');
        b += F; b += `<path d="M${x - w - 6},1176 Q${x},${1150 + wave(t, 0.25) * 5} ${x + w + 6},1176 V2010 H${x - w - 6} Z" fill="${V(o.c || '#4a5a7c', 0.12, 0.3)}"/><path d="M${x - w - 6},1176 Q${x},${1150 + wave(t, 0.25) * 5} ${x + w + 6},1176 v52 Q${x},1202 ${x - w - 6},1228 Z" fill="#dfe4f0"/>`;
        for (let i = 0; i < 4; i++) b += `<path d="M${x - 150 + i * 96},1260 Q${x - 170 + i * 104},1500 ${x - 140 + i * 90},1800" stroke="#2e3a58" stroke-width="7" fill="none" opacity="0.45"/>`; return b; };
      const S = 1.16, Y = 1560;
      a += bed(-40, figure(-40, Y, S, { ...GIRLS[0], ...{ pinafore: null, gown: true }, closed: true, noL: true, noR: true, look: 0.3 }), { c: '#5a5274' }) + bed(1120, figure(1120, Y, S, { ...GIRLS[1], pinafore: null, gown: true, closed: true, noL: true, noR: true, look: -0.3 }), { c: '#4a6a6a' });
      const dr = wave(t, 0.45), dc = Math.cos(t * 0.45 * 2 * Math.PI);
      a += bed(540, night(540, Y, S, { noL: true, noR: true, lookUp: 0.5, look: dr * 0.5, frown: -0.3, blink: blink(t, 0.9) }));
      // лунный свет через переплёт окна: клетки, как доска
      const m = lerp(0.25, 0.6, on(t, 1.6, 1.2)); for (let r = 0; r < 6; r++) for (let i = 0; i < 5; i++) if ((r + i) % 2) a += `<polygon points="${[[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => `${190 + (i + u) * 140 + (r + v) * 26},${1240 + (r + v) * 118}`).join(' ')}" fill="#c8dcff" opacity="${m * 0.55}"/>`;
      const q = geo(540, Y, S), Sx = 96 * S * 0.86;
      const arms = arm2d({ S: [540 - Sx, q.sy], target: [440, 1262], s: S, side: -1, w: 50, sleeve: NIGHT.shirt, skin: NIGHT.skin, id: 'nl' }) + arm2d({ S: [540 + Sx, q.sy], target: [700 + dc * 46, 1190 + dr * 34], s: S, side: 1, w: 50, sleeve: NIGHT.shirt, skin: NIGHT.skin, id: 'nr' });
      a += `<g filter="url(#soft)">${arms}</g>`;
      els.push(wrap(lerp(1.0, 1.1, t / 3.2), 540, 1130, 540, 1130, a, 1, lerp(-4, 3, io(t / 3.4))) );
    }
    if (cut > 0) {
      const u = t - at(2.85), z = io(u / 4.2);
      let b = full(grad([[0, '#0c1024'], [0.6, '#1a2442'], [1, '#0a0e1c']]));
      const B = board(540, 1130, 60, 640, 1900, { l: '#c8a868', d: '#2a2a4e', rim: '#0a0c1a', op: 0.85, hang: true, lc: '#ffd890', dc: '#4a3a72' });
      b += glow(540, 900, 760, '#ffb860', 0.35) + B.g;
      // дальняя стена с окном и кроватями
      b += rect(-900, 1130, 2880, 1200, V('#1e2844', 0.05, 0.5)) + rect(-900, 1124, 2880, 20, '#0c1020') + glow(540, 1290, 330, '#a8c4ff', 0.5) + rect(440, 1190, 200, 250, '#0c1020', 6) + rect(452, 1202, 176, 226, grad([[0, '#8aa8e8'], [1, '#d8e6ff']])) + rect(536, 1202, 8, 226, '#0c1020') + rect(452, 1310, 176, 8, '#0c1020') + `<circle cx="590" cy="1250" r="20" fill="#fffbe8"/>`;
      const s1 = on(t, 4.5, 0.6), s2 = on(t, 5.3, 0.55), s3 = on(t, 5.85, 0.6), hop = Math.sin(clamp((t - at(5.3)) / 0.55) * Math.PI);
      const list = [['K', 'd', 6, 0], ['R', 'd', 4, 0], ['P', 'd', 6, 1], ['P', 'd', 0, 1], ['P', 'd', 7, 1], ['B', 'l', lerp(1, 3, s1), lerp(3, 1, s1)], ['N', 'l', lerp(5, 6, s2), lerp(4, 2, s2), { dy: hop * 60 }], ['Q', 'l', lerp(2, 5, s3), lerp(2, 2, s3)], ['K', 'l', 1, 5], ['P', 'l', 4, 3], ['P', 'd', 3, 3]];
      list.forEach((p) => { const [x, y] = B.p(p[2] + 0.5, p[3] + 0.6); b += glow(x, y + 40, 90, p[1] === 'l' ? '#ffcf70' : '#9a7aff', 0.28); });
      b += B.put(list, 1.1, { hang: true });
      // Бет: подушка, рыжая макушка, рука дирижирует фигурами
      b += [300, 380, 640, 720].map((x) => `<path d="M${x},1500 V1900" stroke="#0a0e1c" stroke-width="14"/>`).join('') + `<path d="M318,1640 L408,1452 Q520,1424 632,1452 L722,1640 Z" fill="${V('#5a6c94', 0.18, 0.25)}"/><path d="M470,1446 L440,1640 M572,1446 L604,1640" stroke="#38486c" stroke-width="7" opacity="0.6"/>` + rect(230, 1590, 580, 260, V('#b8c4e0', 0.15, 0.3), 80, 'stroke="#7888ac" stroke-width="4"');
      b += `<path d="M396,1640 Q400,1560 520,1556 Q640,1560 644,1640 Z" fill="${NIGHT.shirt}"/><path d="M384,1760 Q360,1580 520,1572 Q680,1580 656,1760 Q600,1800 520,1790 Q440,1800 384,1760 Z" fill="${V(BETH.hair, 0.14, 0.4)}"/>` + [-3, -2, -1, 0, 1, 2, 3].map((i) => `<path d="M${520 + i * 9},1580 Q${520 + i * 34},1630 ${520 + i * 38},1770" stroke="${shade(BETH.hair, i % 2 ? 0.25 : -0.3)}" stroke-width="6" fill="none" opacity="0.45"/>`).join('');
      const hand = handPath(t, [[0, [560, 1500]], [at(3.3), [560, 1480]], [at(4.4), [500, 1400]], [at(5.1), [640, 1365]], [at(5.35), [650, 1400]], [at(5.85), [735, 1360]], [at(6.4), [810, 1375]], [T + 0.5, [800, 1385]]]);
      b += `<g filter="url(#soft)">${arm2d({ S: [628, 1606], target: hand, s: 1.25, side: 1, w: 62, sleeve: NIGHT.shirt, skin: NIGHT.skin, id: 'cond' })}</g>`;
      els.push(wrap(lerp(1.16, 1.0, z), 540, 1000, 540, 1000, b, cut));
    }
    return { cam: {}, els: [...els, grade('#8aa8ff', 0.12), topShade(740, 0.6)] };
  },

  // 6. Шеренга девочек на полу 1560: 150, 345, Бет 540, 735; тележка с банкой x 850–1060. Ладонь Бет с таблеткой ≈(560, 1262): с неё начинается кадр.
  pill(t, T) {
    const out = io((t - at(1.95)) / 1.7), q = on(t, 4.35, 0.5), gr = on(t, 1.1, 0.4);
    let g = full(V('#a8b8a4', 0.08, 0.3));
    for (let r = 0; r < 9; r++) for (let i = -3; i < 13; i++) g += rect(i * 100 + 4, 760 + r * 74, 92, 66, V(shade('#7fa08c', ((i * 7 + r * 5) % 4 - 1.5) * 0.04), 0.12, 0.12), 4);
    g += rect(-900, 738, 2880, 18, '#4a6a58') + rect(-900, 1426, 2880, 1400, V('#6a5a4a', 0.12, 0.5)); for (let i = -10; i < 20; i++) g += `<path d="M${540 + (i - 5) * 90},1426 L${540 + (i - 5) * 300},2100" stroke="#3e342a" stroke-width="4" opacity="0.5"/>`;
    g += rect(60, 180, 200, 500, '#e8f0e0', 8, 'opacity="0.5"') + cone(300, 200, 1560, 80, 520, '#f4ffe8', 0.35);
    const girl = (i, x, s) => shadow(x, 1558, 120) + figure(x, 1560, s, { ...GIRLS[i], nod: q * 2.4 + wave(t, 0.3, i) * 0.3, closed: q > 0.5, frown: -0.3, worried: true, blink: blink(t, i), look: lerp(0.4, 0, q), sway: wave(t, 0.3, i), L: [x - 56, 1290], R: [x + 34, 1276], RH: (X, Y) => `<path d="M${X - 26},${Y - 48} h52 l-8,50 h-36 Z" fill="${V('#f8f6ee', 0.1, 0.12)}" stroke="#a8a48e" stroke-width="3"/>` });
    g += girl(0, 150, 0.98) + girl(1, 345, 0.94) + girl(2, 735, 0.98);
    // тележка с банкой таблеток
    g += shadow(960, 1558, 130) + rect(850, 1290, 220, 20, V('#d8dcd8', 0.2, 0.2), 6) + rect(850, 1440, 220, 14, '#a8b0ac', 6) + [862, 1046].map((x) => rect(x, 1300, 12, 240, '#98a09c') + `<circle cx="${x + 6}" cy="1546" r="14" fill="#2a2a28"/>`).join('');
    reseed(8); let ps = ''; for (let i = 0; i < 46; i++) ps += `<ellipse cx="${902 + rnd() * 116}" cy="${1278 - rnd() * 130}" rx="13" ry="8" fill="${shade('#3fa85a', (rnd() - 0.5) * 0.4)}" stroke="#1c5a2e" stroke-width="2" transform="rotate(${rnd() * 160} 960 1220)"/>`;
    g += `<defs><clipPath id="jar"><rect x="884" y="1140" width="152" height="146" rx="16"/></clipPath></defs>` + glow(960, 1210, 170, '#7aff8a', 0.35) + `<g clip-path="url(#jar)">${ps}</g>` + rect(880, 1100, 160, 190, '#dff4ee', 18, 'opacity="0.25" stroke="#fff" stroke-width="6"') + rect(892, 1078, 136, 30, V('#8a8a84', 0.3, 0.3), 8);
    // Бет: ладонь к зрителю, на ней таблетка и призрачные фигуры
    const hx = 566, hy = 1268;
    const ghosts = ['N', 'Q', 'K', 'B'].map((p, i) => { const u = i - 1.5, e = clamp(t * 4 - i * 0.4) * (1 - gr); return fade(e * 0.9, piece(p, hx - 14 + u * 62 * (1 - gr), hy - 34 - (64 - u * u * 13) * (1 - gr) + wave(t, 0.6, i) * 5, 0.5, '#ffe2a0', { rot: u * 9 })); }).join('');
    g += shadow(540, 1558, 130) + kid(540, 1562, 1.04, { look: lerp(0, 0.9, q), nod: lerp(0.8, 0.1, out), frown: lerp(-0.2, 0.3, q), blink: blink(t, 0.5) && q < 0.3, sway: wave(t, 0.35), L: [456, 1300], R: [hx, hy], RP: palm(KID.skin, pill(0, -6, 0.6, 0.35 + gr * 0.65 * (1 - out * 0.4))) });
    g += ghosts;
    const z = lerp(lerp(1.88, 1.7, io(t / 2.2)), 1.0, out);
    return { cam: camTo(z, lerp(hx, 556, out), lerp(hy - 30, 1140, out), 540, lerp(1350, 1140, out)), els: [g, full('#5a7868', 0.2 * q), grade('#c0ffd0', 0.14), topShade(720 , 0.62)] };
  },

  // 7. Тёмный зал, луч на столе x 300–790, верх 1262–1322, до 1470. Бет (675), пустой стул (400). Часы на стене (540, 860). Внизу затылки зрителей.
  final(t, T) {
    const k = io((t - 0.6) / 4.6), late = on(t, 1.75, 0.4), pl = on(t, 4.35, 0.45);
    let g = full(grad([[0, '#0c0a14'], [0.55, '#231a2a'], [1, '#0a070c']]));
    for (let i = -1; i < 6; i++) g += rect(i * 230 - 30, 220, 130, 760, grad([[0, '#1c2444'], [1, '#3a3a64']]), 4, 'opacity="0.8"') + rect(i * 230 + 31, 220, 7, 760, '#120e18');
    g += rect(-900, 1330, 2880, 1300, V('#4a3026', 0.05, 0.6)); for (let i = -10; i < 20; i++) g += `<path d="M${540 + (i - 5) * 70},1330 L${540 + (i - 5) * 280},2100" stroke="#1c100c" stroke-width="3" opacity="0.5"/>`;
    // настенные часы: стрелка бежит, пока ждут
    const sp = t * 0.5 + late * 1.5, ha = sp * 2.4;
    g += '<g transform="translate(-40 70)">' + fade(1 - io((t - 2.3) / 0.6), glow(540, 860, 190, '#ffe6b0', 0.4) + `<circle cx="540" cy="860" r="84" fill="#f2ead4" stroke="#4a3020" stroke-width="12"/>` + Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<path d="M${540 + Math.sin(a) * 62},${860 - Math.cos(a) * 62} L${540 + Math.sin(a) * 72},${860 - Math.cos(a) * 72}" stroke="#2a1a10" stroke-width="5"/>`; }).join('') + `<path d="M540,860 L${540 + Math.sin(ha / 6 + 5) * 36},${860 - Math.cos(ha / 6 + 5) * 36}" stroke="#2a1a10" stroke-width="9" stroke-linecap="round"/><path d="M540,860 L${540 + Math.sin(ha) * 58},${860 - Math.cos(ha) * 58}" stroke="#2a1a10" stroke-width="6" stroke-linecap="round"/>`) + '</g>';
    // зрители вдоль стены
    [[60, 0], [170, 1], [915, 2], [1025, 0]].forEach(([x, i], n) => g += man(i, x, 1420, 0.6, { id: 'w' + n, look: x < 540 ? 0.9 : -0.9, nod: wave(t, 0.4, n) * 0.6, blink: blink(t, n) }));
    g += `<rect x="-900" y="-900" width="2880" height="3700" fill="#0c0812" opacity="0.42"/>`;
    g += cone(540, 240, 1480, 90, 400, '#ffe2ac', 0.62) + `<ellipse cx="540" cy="1475" rx="430" ry="60" fill="#ffd898" opacity="0.22"/>`;
    // пустой стул чемпиона
    const cx = 395; g += glow(cx, 1180, 220, '#9ac0ff', 0.55 * late) + rect(cx - 62, 1080, 124, 200, 'none', 14, `stroke="${shade('#8a5a34', late * 0.25)}" stroke-width="16"`) + [-24, 0, 24].map((d) => rect(cx + d - 5, 1090, 10, 180, '#7a4c2a')).join('') + rect(cx - 70, 1262, 140, 26, '#8a5a34', 8);
    const S = 0.7, bx = 675, by = 1480;
    const L = handPath(t, [[0, [622, 1284]], [at(3.9), [622, 1284]], [at(4.4), [606, 1240]], [T + 1, [606, 1236]]]), Rr = [742, 1288];
    g += beth(bx, by, S, { look: lerp(-0.8, -0.35, pl), lookUp: -0.6 * pl, nod: lerp(0, 1.2, pl) + wave(t, 0.35) * 0.3, frown: lerp(0.2, -0.5, on(t, 2.7, 0.5)), worried: true, blink: blink(t, 1.1), sway: wave(t, 0.3), noL: true, R: Rr });
    g += table(290, 800, 1264, 1330, 1494, '#7a2430', 34);
    const B = board(530, 1272, 1322, 190, 226); g += B.g + B.put([['K', 'd', 4, 0], ['Q', 'd', 3, 0], ['R', 'd', 0, 0], ['R', 'd', 7, 0], ['P', 'd', 1, 1], ['P', 'd', 2, 1], ['P', 'd', 5, 1], ['P', 'd', 6, 1], ['P', 'l', 1, 6], ['P', 'l', 2, 6], ['P', 'l', 4, 4], ['P', 'l', 5, 6], ['K', 'l', 4, 7], ['Q', 'l', 3, 7], ['N', 'l', 6, 7], ['R', 'l', 0, 7]], 1.25) + clock(722, 1322, 0.4, t, 0.8);
    g += rect(450, 1366, 180, 58, V('#f0e4c0', 0.1, 0.1), 5, 'stroke="#8a6a30" stroke-width="3"') + txt(540, 1407, 'ФИНАЛ', 34, '#5a1c22', 1, 900, 1);
    // ладонь с таблеткой поверх стола
    g += `<g filter="url(#soft)">${pl < 0.5 ? arm(bx, by, S, BETH, -1, L) : arm(bx, by, S, BETH, -1, L, null, (X, Y) => `<g transform="translate(${X} ${Y}) scale(0.82) translate(${-X} ${-Y})">${palm(BETH.skin, pill(0, -6, 0.62, pl))(X, Y)}</g>`)}</g>`;
    // затылки зрителей на переднем плане уезжают быстрее
    g += par(0, k * 260, [[-10, 1640, 1.2], [190, 1700, 1.35], [430, 1735, 1.4], [680, 1720, 1.35], [900, 1680, 1.25], [1090, 1640, 1.2]].map(([x, y, s], i) => `<g transform="translate(${x} ${y + wave(t, 0.25, i) * 5}) scale(${s})"><path d="M-130,220 Q-120,60 0,56 Q120,60 130,220 Z" fill="#0c080e"/><ellipse cx="0" cy="0" rx="58" ry="66" fill="#120c14"/></g>`).join(''));
    return { cam: camTo(lerp(1.0, 1.95, k), lerp(540, 610, k), lerp(1130, 1190, k), 540, lerp(1130, 1090, k)), els: [g, grade('#ffb878', 0.12), topShade(760, 0.68)] };
  },

  // 8. Крупно: Бет (540, лицо y≈1000, s 2.1), за левым плечом уборщик (175). Стол с 1370, доска на нём; ферзь (385, 1500) и таблетка (705, 1490), рука между ними.
  question(t, T) {
    const k = io(t / T), sh = on(t, 1.2, 0.5) * (1 - on(t, 3.35, 0.6)), gr = on(t, 4.1, 0.5), Q = on(t, 2.95, 0.4);
    let g = full(grad([[0, '#140a10'], [0.5, '#3a1a24'], [0.75, '#1c0c12'], [1, '#0a0508']]));
    [[960, 'K', 6.4], [800, 'R', 5.2]].forEach(([x, p, s], i) => g += piece(p, x + k * 26 + wave(t, 0.15, i) * 6, 1420, s, '#22101a', { flat: true, op: 0.6 }));
    g += glow(140, 1000, 560, '#ffb050', 0.18 + 0.45 * sh) + glow(960, 1100, 560, '#4aff7a', 0.05 + 0.4 * gr);
    g += par(-k * 26, 0, fade(sh, cone(190, 300, 1500, 70, 240, '#ffc070', 0.6) + shaibel(172, 1560, 1.12, { look: 0.7, nod: 0.6 - on(t, 1.67, 0.4) * 1.2, blink: blink(t, 0.3) })));
    const hand = handPath(t, [[0, [440, 1400]], [at(0.5), [400, 1372]], [at(1.9), [410, 1376]], [at(2.95), [420, 1366]], [at(3.6), [430, 1360]], [at(4.4), [600, 1352]], [at(4.9), [548, 1350]], [T + 1, [540, 1352]]]);
    const look = lerp(-0.55, 0.55, on(t, 4.15, 0.4)) * 1;
    g += beth(540, 2176, 2.1, { look, lookUp: -0.75, nod: lerp(1.0, 0.4, Q), frown: lerp(0.1, -0.45, gr) , worried: gr > 0.5, blink: (t > at(2.5) && t < at(2.63)) || (t > at(3.98) && t < at(4.1)), sway: wave(t, 0.35), noL: true, noR: true });
    // свет на лице: слева тёплый, справа зелёный
    g += `<ellipse cx="655" cy="1010" rx="90" ry="150" fill="#5aff8a" opacity="${0.2 * gr}" filter="url(#blur20)" style="mix-blend-mode:screen"/>`;
    g += rect(-900, 1395, 2880, 1500, V('#4a2416', 0.12, 0.6)) + rect(-900, 1388, 2880, 14, '#8a5230');
    const B = board(540, 1410, 2060, 1050, 2100, { l: '#d8b888', d: '#6a341e' }); g += B.g;
    g += glow(385, 1470, 230, '#ffd890', 0.5 * Q * (1 - gr * 0.5)) + `<ellipse cx="392" cy="1520" rx="66" ry="14" fill="#000" opacity="0.4"/>` + piece('Q', 385, 1522, 1.5, LIGHT) + piece('P', 150, 1500, 1.3, DARK) + piece('N', 945, 1505, 1.35, DARK);
    g += `<ellipse cx="712" cy="1514" rx="46" ry="10" fill="#000" opacity="0.4"/>` + pill(705, 1498, 1.35, 0.25 + gr * (0.75 + 0.15 * wave(t, 1)));
    g += `<g filter="url(#soft)">` + arm(540, 2176, 2.1, BETH, -1, [272, 1500]) + arm2d({ S: [540 + 96 * 2.1 * 0.86, geo(540, 2176, 2.1).sy], target: [hand[0] + 60, hand[1]], s: 2.1, side: 1, w: 90, sleeve: BETH.shirt, skin: BETH.skin, id: 'choose' }) + '</g>';
    return { cam: camTo(lerp(1.0, 1.1, k), 540, 1130, 540, 1130), els: [g, grade(gr > 0.5 ? '#c0ffd0' : '#ffb080', 0.1), topShade(700, 0.5)] };
  },
};

run(shots);
