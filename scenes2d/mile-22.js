// «22 мили» (Mile 22, 2018) — 7 сцен в 2D-векторе. Имя плана = set сцены в videos/mile-22/script.json.
// Режиссура — videos/mile-22/storyboard.md. Зона текста y≈290–700, лица ниже 720; ниже 1500 — только пол и мебель.
import { run, person, arm2d, handPath, setProportions, V, R, grad, glow, rnd, reseed, shade, lerp, clamp, wave, silFilter, smoke } from './core.js';

const PROPS = { head: 0.64, legs: 1.3, torso: 1.15, slim: 0.86, hand: 0.72 };
setProportions(PROPS);
const D = 4 / 30; // AUDIO_DELAY
const at = (w) => w + D;
const io = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const on = (t, w, d = 0.4) => io((t - at(w)) / d);
const blink = (t, ph = 0) => ((t + ph) % 3.7) < 0.13;
const full = (f, op = 1) => `<rect x="-900" y="-900" width="4600" height="3720" fill="${f}" opacity="${op}"/>`;
const grade = (c, op) => `<rect x="-900" y="-900" width="4600" height="3720" fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;
const topShade = (h = 760, a = 0.5) => `<rect x="-900" y="-900" width="4600" height="${h + 900}" fill="${grad([[0, '#000', a], [0.7, '#000', a * 0.7], [1, '#000', 0]])}"/>`;
const shadow = (x, y, rx = 150, op = 0.35) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.12}" fill="#000" opacity="${op}"/>`;
const par = (dx, dy, svg) => `<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})">${svg}</g>`;
const fade = (op, svg) => op <= 0 ? '' : `<g opacity="${op}">${svg}</g>`;
const rect = (x, y, w, h, f, rx = 0, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${e}/>`;
const txt = (x, y, s, size, c, op = 1, weight = 800, ls = 2) => `<text x="${x}" y="${y}" font-family="Montserrat, Manrope, sans-serif" font-weight="${weight}" font-size="${size}" letter-spacing="${ls}" fill="${c}" opacity="${op}" text-anchor="middle">${s}</text>`;
const camTo = (z, fx, fy, sx, sy) => ({ z, x: sx - 540 - z * (fx - 540), y: sy - 960 - z * (fy - 960) });
const wrap = (z, fx, fy, sx, sy, s, op = 1, r = 0) => `<g opacity="${op}" transform="translate(${sx} ${sy}) rotate(${r}) scale(${z}) translate(${-fx} ${-fy})">${s}</g>`;

// ---------- персонажи ----------
const NOOR0 = { skin: '#c98f64', hair: '#14100f', iris: '#2a1a10', beard: false, frown: 0.45, messy: true, cut: true, id: 'noor' };
const PATIENT = { ...NOOR0, shirt: '#9fc0cc', pants: '#8fb0bc', gown: true, cut: false };
const NOOR = { ...NOOR0, shirt: '#727a80', pants: '#cbbd9a', jacket: '#1b1a1d', cut: false };
const SILVA = { shirt: '#262a31', pants: '#26324a', skin: '#e2ae8a', hair: '#33241a', iris: '#4a5a4a', beard: false, frown: 0.6, jacket: '#a8322e', plaid: true, goatee: true, slim: 0.92, id: 'silva' };
const KERR = { shirt: '#30343f', pants: '#23262e', skin: '#efc6a8', hair: '#33201a', iris: '#4a6a5a', beard: false, frown: 0.2, jacket: '#2c4668', bob: true, slim: 0.8, id: 'kerr' };
const DOCS = [
  { shirt: '#eef2f3', pants: '#4f8a86', skin: '#c08a60', hair: '#1a1412', iris: '#1a1210', beard: false, frown: 0.9, squint: true, coat: '#5fa39c', mask: true, cap: '#5fa39c', id: 'd0' },
  { shirt: '#eef2f3', pants: '#4a6f94', skin: '#b57c52', hair: '#1a1412', iris: '#1a1210', beard: false, frown: 1, squint: true, coat: '#5b86b0', mask: true, cap: '#5b86b0', slim: 0.94, id: 'd1' },
];
const MARINE = { shirt: '#8a8460', pants: '#7a7454', vest: '#5a583e', helmet: '#6a6648', skin: '#dba584', hair: '#2a1e16', beard: false, frown: 0.5, id: 'mar' };

function geo(x, y, s, o = {}) {
  const p = { ...PROPS, ...o }, hs = s * p.head, hr = 90 * hs;
  const legH = (o.pose === 'sit' ? 0 : 210) * p.legs, ty = y - legH * s, top = ty - 210 * s * p.torso;
  return { hs, hr, top, ty, headY: top - hr * 0.8 + (o.nod || 0) * 6 * hs, sy: top + 38 * s };
}
function dress(x, y, s, o) {
  const { hs, hr, top, ty, headY } = geo(x, y, s, o), dk = shade(o.shirt, -0.38);
  let b = '', f = '', k = '';
  if (o.gown) {
    for (let r = 0; r < 6; r++) for (let i = -3; i <= 3; i++) b += `<circle cx="${x + (i * 28 + (r % 2) * 14) * s}" cy="${top + (52 + r * 34) * s}" r="${3.4 * s}" fill="#5f8a9c" opacity="0.6"/>`;
    b += `<path d="M${x - 38 * s},${top - 6 * s} L${x},${top + 62 * s} L${x + 38 * s},${top - 6 * s} Z" fill="${o.skin}"/><path d="M${x - 44 * s},${top - 6 * s} L${x},${top + 68 * s} L${x + 44 * s},${top - 6 * s}" stroke="${dk}" stroke-width="${6 * s}" fill="none"/>`;
  }
  if (o.jacket) { // расстёгнутая куртка: рубашка под ней, борта, воротник-стойка
    const w = 46, c = `M${x - 40 * s},${top - 8 * s} L${x - w * s},${ty} L${x + w * s},${ty} L${x + 40 * s},${top - 8 * s} Z`;
    b += `<path d="${c}" fill="${V(o.jacket, 0.12, 0.2)}"/>`;
    if (o.plaid) { for (const i of [-30, -8, 16, 38]) b += rect(x + (i - 5) * s, top + 2 * s, 9 * s, ty - top - 2 * s, '#1c2238', 0, 'opacity="0.6"') + rect(x + (i + 8) * s, top + 2 * s, 2.5 * s, ty - top - 2 * s, '#f0e4dc', 0, 'opacity="0.6"'); for (let i = 0; i < 6; i++) b += rect(x - w * s, top + (14 + i * 38) * s, 2 * w * s, 9 * s, '#1c2238', 0, 'opacity="0.5"'); }
    b += `<path d="M${x - 22 * s},${top - 8 * s} L${x},${top + 34 * s} L${x + 22 * s},${top - 8 * s} Z" fill="${o.skin}"/>`;
    [-1, 1].forEach((d) => { b += `<path d="M${x + d * 22 * s},${top - 14 * s} L${x + d * 66 * s},${top - 2 * s} L${x + d * 56 * s},${top + 58 * s} L${x + d * 36 * s},${top + 42 * s} Z" fill="${shade(o.shirt, 0.1)}" stroke="${dk}" stroke-width="${2.5 * s}"/><path d="M${x + d * 44 * s},${top + 48 * s} L${x + d * (w + 1) * s},${ty}" stroke="${dk}" stroke-width="${7 * s}"/><path d="M${x + d * 62 * s},${ty - 62 * s} l${d * 26 * s},${-8 * s}" stroke="${dk}" stroke-width="${5 * s}" stroke-linecap="round"/>`; });
    b += rect(x + 58 * s, top + 74 * s, 34 * s, 30 * s, shade(o.shirt, 0.06), 3, `stroke="${dk}" stroke-width="${2 * s}"`);
  }
  if (o.coat) { // белый халат: полы ниже пояса, костюм в вырезе, карман и бейдж
    b += `<path d="M${x - 40 * s},${top - 6 * s} L${x},${top + 128 * s} L${x + 40 * s},${top - 6 * s} Z" fill="${o.coat}"/><path d="M${x - 18 * s},${top - 6 * s} L${x},${top + 34 * s} L${x + 18 * s},${top - 6 * s} Z" fill="${o.skin}"/>`;
    [-1, 1].forEach((d) => b += `<path d="M${x + d * 26 * s},${top - 8 * s} L${x + d * 70 * s},${top + 6 * s} L${x + d * 54 * s},${top + 66 * s} L${x},${top + 134 * s} Z" fill="#fbfdfd" stroke="#a8b6bc" stroke-width="${2.5 * s}"/>`);
    if (o.pose !== 'sit') b += `<path d="M${x - 98 * s},${ty - 6 * s} L${x + 98 * s},${ty - 6 * s} L${x + 116 * s},${ty + 150 * s} L${x + 14 * s},${ty + 156 * s} L${x},${ty + 20 * s} L${x - 14 * s},${ty + 156 * s} L${x - 116 * s},${ty + 150 * s} Z" fill="${V('#e4eaec', 0.2, 0.16)}" stroke="#a8b6bc" stroke-width="${2.5 * s}"/>`;
    b += `<path d="M${x},${top + 134 * s} L${x},${ty + 20 * s}" stroke="#a8b6bc" stroke-width="${3 * s}"/>` + rect(x + 40 * s, top + 96 * s, 40 * s, 28 * s, '#fff', 3, `stroke="#7a8a92" stroke-width="${2 * s}"`) + rect(x + 45 * s, top + 102 * s, 12 * s, 15 * s, '#5a86b0') + rect(x - 82 * s, ty - 50 * s, 44 * s, 46 * s, '#e6ecee', 4, `stroke="#a8b6bc" stroke-width="${2 * s}"`);
  }
  if (o.mask) { const m = `M${x - hr * 0.86},${headY + hr * 0.18} Q${x},${headY + hr * 0.06} ${x + hr * 0.86},${headY + hr * 0.18} Q${x + hr * 0.8},${headY + hr * 0.95} ${x},${headY + hr * 1.06} Q${x - hr * 0.8},${headY + hr * 0.95} ${x - hr * 0.86},${headY + hr * 0.18} Z`; f += `<path d="${m}" fill="${V('#b8d8e4', 0.25, 0.12)}" stroke="#7a9cac" stroke-width="${2.5 * hs}"/>` + [0.42, 0.64].map((q) => `<path d="M${x - hr * 0.66},${headY + q * hr} Q${x},${headY + (q + 0.1) * hr} ${x + hr * 0.66},${headY + q * hr}" stroke="#7a9cac" stroke-width="${2.5 * hs}" fill="none" opacity="0.7"/>`).join(''); }
  if (o.messy || o.goatee) f += `<path d="M${x - hr * 0.97},${headY + hr * 0.02} Q${x - hr * 1.08},${headY - hr * 1.12} ${x + hr * 0.1},${headY - hr * 1.08} L${x + hr * 0.2},${headY - hr * 0.8} Q${x - hr * 0.6},${headY - hr * 0.72} ${x - hr * 0.84},${headY - hr * 0.12} Z" fill="${o.hair}"/>`;
  if (o.messy) f += [-0.75, -0.45, -0.12, 0.2, 0.5, 0.78].map((u, i) => `<path d="M${x + (u - 0.2) * hr},${headY - hr * (0.72 + 0.2 * (1 - u * u))} L${x + (u + (i % 2 ? 0.12 : -0.1)) * hr},${headY - hr * (1.0 + 0.24 * (1 - u * u))} L${x + (u + 0.24) * hr},${headY - hr * (0.7 + 0.2 * (1 - u * u))} Z" fill="${o.hair}"/>`).join('') + `<path d="M${x - hr * 0.5},${headY - hr * 0.7} L${x - hr * 0.3},${headY - hr * 0.4} L${x - hr * 0.1},${headY - hr * 0.68} L${x + hr * 0.14},${headY - hr * 0.42} L${x + hr * 0.4},${headY - hr * 0.7} Z" fill="${o.hair}"/>`;
  if (o.cut) f += `<path d="M${x + hr * 0.42},${headY + hr * 0.3} l${hr * 0.2},${hr * 0.14} M${x + hr * 0.5},${headY + hr * 0.2} l${hr * 0.16},${hr * 0.12}" stroke="#9a2a22" stroke-width="${5 * hs}" stroke-linecap="round"/>`;
  if (o.goatee) f += `<path d="M${x - hr * 0.88},${headY + hr * 0.25} Q${x - hr * 0.8},${headY + hr} ${x},${headY + hr} Q${x + hr * 0.8},${headY + hr} ${x + hr * 0.88},${headY + hr * 0.25} Q${x + hr * 0.5},${headY + hr * 0.52} ${x},${headY + hr * 0.46} Q${x - hr * 0.5},${headY + hr * 0.52} ${x - hr * 0.88},${headY + hr * 0.25} Z" fill="${o.hair}" opacity="0.26"/><path d="M${x - hr * 0.26},${headY + hr * 0.8} Q${x},${headY + hr * 0.7} ${x + hr * 0.26},${headY + hr * 0.8} Q${x + hr * 0.2},${headY + hr * 1.03} ${x},${headY + hr * 1.03} Q${x - hr * 0.2},${headY + hr * 1.03} ${x - hr * 0.26},${headY + hr * 0.8} Z" fill="${o.hair}" opacity="0.75"/>`;
  if (o.bob) {
    const c = o.hair, d = shade(c, -0.35);
    k += `<path d="M${x - hr * 0.7},${headY + hr * 0.92} Q${x - hr * 1.4},${headY + hr * 1.12} ${x - hr * 1.26},${headY + hr * 0.6} Q${x - hr * 1.36},${headY - hr * 1.24} ${x},${headY - hr * 1.26} Q${x + hr * 1.36},${headY - hr * 1.24} ${x + hr * 1.26},${headY + hr * 0.6} Q${x + hr * 1.4},${headY + hr * 1.12} ${x + hr * 0.7},${headY + hr * 0.92} Z" fill="${V(c, 0.05, 0.4)}"/>`;
    f += `<path d="M${x - hr * 0.98},${headY + hr * 0.05} Q${x - hr * 1.14},${headY - hr * 1.22} ${x},${headY - hr * 1.22} Q${x + hr * 1.14},${headY - hr * 1.22} ${x + hr * 0.98},${headY + hr * 0.05} Q${x + hr * 0.8},${headY - hr * 0.5} ${x - hr * 0.2},${headY - hr * 0.72} Q${x - hr * 0.8},${headY - hr * 0.5} ${x - hr * 0.98},${headY + hr * 0.05} Z" fill="${V(c, 0.24, 0.12)}"/>`;
    [-1, 1].forEach((q) => f += `<path d="M${x + q * hr * 0.86},${headY - hr * 0.5} Q${x + q * hr * 1.32},${headY - hr * 0.2} ${x + q * hr * 1.24},${headY + hr * 0.62} Q${x + q * hr * 1.2},${headY + hr * 1.02} ${x + q * hr * 0.82},${headY + hr * 0.9} Q${x + q * hr * 0.98},${headY + hr * 0.4} ${x + q * hr * 0.86},${headY - hr * 0.5} Z" fill="${V(c, 0.18, 0.22)}" stroke="${d}" stroke-width="${2 * hs}"/>`);
  }
  return { b, f, k };
}
function arm(x, y, s, o, side, target, item) {
  const sl = o.slim ?? PROPS.slim, sy = geo(x, y, s, o).sy;
  return arm2d({ S: [x + side * 96 * s * sl, sy], target: target || [x + side * 106 * s * sl, sy + 226 * s], s, side, w: 50 * s * sl, sleeve: o.shirt, skin: o.gloves || o.skin, cuff: shade(o.shirt, -0.2), id: o.id, item, elbowUp: o.elbowUp });
}
// L/R — цели кистей, LH/RH — предметы в них, mid — между телом и руками
function figure(x, y, s, o) {
  const { b, f, k } = dress(x, y, s, o);
  const g = k + person(x, y, s, { ...o, rot: 0, overlay: b, hideArm: 'both' }) + f + (o.mid || '') + `<g filter="url(#soft)">${o.noL ? '' : arm(x, y, s, o, -1, o.L, o.LH)}${o.noR ? '' : arm(x, y, s, o, 1, o.R, o.RH)}</g>`;
  const w = o.dark ? `<g filter="${silFilter(o.dark)}">${g}</g>` : g;
  return o.rot ? `<g transform="rotate(${o.rot} ${o.rx ?? x} ${o.ry ?? y})">${w}</g>` : w;
}
const who = (base) => (x, y, s, o = {}) => figure(x, y, s, { ...base, ...o });
const patient = who(PATIENT), noor = who(NOOR), silva = who(SILVA), kerr = who(KERR), marine = who(MARINE), doc = (i, x, y, s, o = {}) => figure(x, y, s, { ...DOCS[i], ...o });
const lit = (F, k, c, x, y, s, o) => fade(k < 1 ? 1 : 0, F(x, y, s, { ...o, id: o.id + 'd', dark: c })) + fade(k, F(x, y, s, o));

// ---------- предметы ----------
// наручники: браслет на запястье (x0,y0), цепь, браслет на поручне (x1,y1)
function cuffs(x0, y0, x1, y1, s = 1) {
  const ring = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#39424a" stroke-width="${13 * s}"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#dfe6ec" stroke-width="${7 * s}"/>`;
  const d = Math.hypot(x1 - x0, y1 - y0) || 1, n = Math.max(2, Math.round(d / (17 * s))), a = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI; let g = '';
  for (let i = 0; i <= n; i++) { const k = i / n; g += `<ellipse cx="${lerp(x0, x1, k)}" cy="${lerp(y0, y1, k)}" rx="${11 * s}" ry="${(i % 2 ? 4 : 7) * s}" fill="none" stroke="#c4ccd4" stroke-width="${4.5 * s}" transform="rotate(${a} ${lerp(x0, x1, k)} ${lerp(y0, y1, k)})"/>`; }
  return g + ring(x0, y0, 25 * s) + ring(x1, y1, 23 * s);
}
const syringe = (s = 1, rot = 0, liq = '#8aff5a') => `<g transform="rotate(${rot}) scale(${s})">` + glow(0, -60, 90, liq, 0.4) + rect(-13, -78, 26, 78, '#e8f4f8', 4, 'opacity="0.9" stroke="#4a5a64" stroke-width="3"') + rect(-10, -56, 20, 53, liq, 2) + rect(-4, 0, 8, 34, '#aab6be') + rect(-18, 32, 36, 8, '#8a969e', 3) + rect(-20, -4, 40, 7, '#8a969e', 3) + `<path d="M0,-78 V-132" stroke="#f4f8fa" stroke-width="4"/></g>`;
const gun = (s = 1, rot = 0) => `<g transform="rotate(${rot}) scale(${s})">${rect(-14, -34, 92, 26, V('#2a2e34', 0.25, 0.2), 4)}<path d="M-12,-10 L14,-10 L6,36 L-20,36 Z" fill="#1c1f24"/></g>`;
const hit = (x, y, k, c = '#ffe27a') => k <= 0 || k >= 1 ? '' : `<g opacity="${1 - k}" transform="translate(${x} ${y}) scale(${0.6 + k * 0.9})">` + glow(0, 0, 150, '#fff', 0.7) + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M0,-46 L11,-112 L-11,-112 Z" fill="${c}" transform="rotate(${i * 45 + 12})"/>`).join('') + '</g>';
const cone = (x, y0, y1, w0, w1, c, op) => `<path d="M${x - w0},${y0} L${x + w0},${y0} L${x + w1},${y1} Q${x},${y1 + w1 * 0.16} ${x - w1},${y1} Z" fill="${grad([[0, c, op], [1, c, op * 0.12]])}" filter="url(#blur20)"/>`;
const planeTop = (x, y, s, rot, c = '#e8edf2') => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0,-90 Q13,-74 13,-40 L100,4 V24 L13,6 L10,56 L38,78 V90 L0,80 L-38,90 V78 L-10,56 L-13,6 L-100,24 V4 L-13,-40 Q-13,-74 0,-90 Z" fill="${c}" stroke="#4a5a66" stroke-width="4" stroke-linejoin="round"/>${[-62, -36, 36, 62].map((d) => rect(d - 5, -26 + Math.abs(d) * 0.42, 10, 26, '#7a8a96', 4)).join('')}</g>`;
// капельница
const drip = (x, y, s, sw = 0) => `<g transform="rotate(${sw} ${x} ${y})">` + rect(x - 5 * s, y - 640 * s, 10 * s, 640 * s, '#b8c4cc', 4) + `<path d="M${x - 50 * s},${y} H${x + 50 * s} M${x - 42 * s},${y - 636 * s} H${x + 42 * s}" stroke="#9aa8b2" stroke-width="${10 * s}" stroke-linecap="round"/>` + rect(x + 14 * s, y - 624 * s, 56 * s, 96 * s, '#d8f0f4', 14, 'opacity="0.85" stroke="#8ab0bc" stroke-width="3"') + rect(x + 18 * s, y - 580 * s, 48 * s, 48 * s, '#8ad0e0', 10, 'opacity="0.8"') + '</g>';
// больничная кровать сбоку: x0..x1, матрас на высоте y, колёса на полу fl
function bed(x0, x1, y, fl) {
  let g = `<ellipse cx="${(x0 + x1) / 2}" cy="${fl}" rx="${(x1 - x0) * 0.55}" ry="18" fill="#000" opacity="0.4"/>`;
  g += [x0 + 40, x1 - 40].map((x) => rect(x - 8, y + 40, 16, fl - y - 62, '#8a98a2') + `<circle cx="${x}" cy="${fl - 16}" r="17" fill="#22282e"/><circle cx="${x}" cy="${fl - 16}" r="6" fill="#8a98a2"/>`).join('');
  g += rect(x0, y + 26, x1 - x0, 26, V('#a8b6c0', 0.2, 0.25), 6) + rect(x0 + 4, y - 18, x1 - x0 - 8, 48, V('#dfe8ec', 0.2, 0.15), 16) + rect(x1 - 14, y - 150, 16, 200, V('#a8b6c0', 0.2, 0.2), 6) + rect(x0 - 4, y - 60, 14, 110, V('#a8b6c0', 0.2, 0.2), 6);
  return g + rect(x1 - 140, y - 62, 120, 50, V('#f6fafb', 0.1, 0.12), 22);
}
const rail = (x0, x1, y) => `<path d="M${x0},${y + 86} V${y + 12} Q${x0},${y} ${x0 + 12},${y} H${x1 - 12} Q${x1},${y} ${x1},${y + 12} V${y + 86}" fill="none" stroke="#5c6a74" stroke-width="17"/><path d="M${x0},${y + 86} V${y + 12} Q${x0},${y} ${x0 + 12},${y} H${x1 - 12} Q${x1},${y} ${x1},${y + 12} V${y + 86} M${x0},${y + 44} H${x1}" fill="none" stroke="#c8d4dc" stroke-width="9"/>`;
// палата: стена, плитка, пол от fl, окно-жалюзи
function ward(x0, x1, fl, c = '#5f8088') {
  const w = x1 - x0; let g = rect(x0, -900, w, fl + 900, V(c, 0.1, 0.4)) + rect(x0, fl - 330, w, 14, shade(c, -0.35)) + rect(x0, fl - 316, w, 316, V(shade(c, -0.18), 0.05, 0.25));
  for (let x = x0; x < x1; x += 92) g += `<path d="M${x},${fl - 316} V${fl}" stroke="${shade(c, -0.5)}" stroke-width="3" opacity="0.5"/>`;
  g += rect(x0, fl - 160, w, 3, shade(c, -0.5), 0, 'opacity="0.5"') + rect(x0, fl, w, 1900, V('#8fa3a6', 0.02, 0.6)) + rect(x0, fl - 14, w, 16, shade(c, -0.55));
  for (let i = -8; i < 18; i++) g += `<path d="M${x0 + w / 2 + (i - 5) * 80},${fl} L${x0 + w / 2 + (i - 5) * 300},${fl + 800}" stroke="#42565c" stroke-width="3" opacity="0.4"/>`;
  return g + `<path d="M${x0},${fl + 70} H${x1} M${x0},${fl + 190} H${x1}" stroke="#42565c" stroke-width="3" opacity="0.4"/>`;
}
const monitor = (x, y, s, t, fast = 1) => { let p = ''; for (let i = 0; i <= 40; i++) { const u = ((i / 40) * 3 - t * fast) % 1, v = (u + 9) % 1, h = v < 0.08 ? -v * 500 : v < 0.16 ? (v - 0.12) * 700 : 0; p += `${i ? 'L' : 'M'}${x + (-84 + i * 4.2) * s},${y + h * s}`; } return rect(x - 104 * s, y - 74 * s, 208 * s, 148 * s, '#20282e', 12) + rect(x - 92 * s, y - 62 * s, 184 * s, 116 * s, '#06161a', 6) + `<path d="${p}" stroke="#4aff9a" stroke-width="${5 * s}" fill="none" stroke-linejoin="round"/>`; };

// ---------- фото-стикеры ----------
const IMG = {}, SIZE = {};
for (const k of ['noor-cut', 'silva-sticker']) {
  const b = await (await fetch(`/public/assets/mile-22/${k}.png`)).blob();
  IMG[k] = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
  const im = new Image(); im.src = IMG[k]; await im.decode(); SIZE[k] = im.naturalHeight / im.naturalWidth;
}
const STICKER_FILTER = `<filter id="stk" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="9" result="dil"/><feFlood flood-color="#ffffff"/><feComposite in2="dil" operator="in" result="outline"/><feGaussianBlur in="dil" stdDeviation="12" result="blur"/><feOffset in="blur" dx="8" dy="16" result="sh"/><feFlood flood-color="#000" flood-opacity="0.55"/><feComposite in2="sh" operator="in" result="shadow"/><feMerge><feMergeNode in="shadow"/><feMergeNode in="outline"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
function sticker(k, t, x, y, w, word, tilt) {
  const f = (t - at(word)) * 30, h = w * SIZE[k]; if (f < 0) return '';
  const pop = f < 6 ? lerp(0.2, 1.12, f / 6) : f < 10 ? lerp(1.12, 0.96, (f - 6) / 4) : f < 14 ? lerp(0.96, 1, (f - 10) / 4) : 1;
  return `<defs>${STICKER_FILTER}</defs><g transform="translate(${x} ${y + wave(t, 0.25) * 6}) rotate(${tilt + wave(t, 0.35) * 2}) scale(${pop})" opacity="${clamp(f / 3)}"><image href="${IMG[k]}" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" filter="url(#stk)"/></g>`;
}

// ночной город вдалеке: ряды домов с окнами; dark 0..1 — окна гаснут от центра к краям
function skyline(y, dark = 0, n = 3) {
  let g = ''; reseed(21);
  for (let l = 0; l < n; l++) for (let x = -300; x < 1400;) {
    const w = 70 + rnd() * 80, h = 130 + rnd() * 230 - l * 46, X = x, Y = y - h, c = ['#1a2c44', '#122238', '#0b182a'][l];
    g += rect(X, Y, w, h + 60, c);
    for (let wy = Y + 16; wy < y - 14; wy += 26) for (let wx = X + 10; wx < X + w - 14; wx += 22) { const on1 = rnd() < 0.5, d = Math.abs(wx - 540) / 700 + rnd() * 0.25; if (on1) g += rect(wx, wy, 11, 14, dark > 0 && dark * 1.4 > d ? '#0a1420' : '#ffcf78', 1); }
    x += w + 5;
  }
  return g;
}

// ================= ПЛАНЫ =================
const shots = {
  // 1. ХУК. Вид с ног кровати. Дальний→ближний: занавеска (y −900…1420), врачи (205 и 872, пол 1490), изголовье x 285–795 y 985, подушка, Ли Нур (540, s 1.5, пояс y≈1400),
  // одеяло от 1395 вниз, поручни по бокам: левый (250,1230)→(70,1440). Наручник на левом поручне (168,1326).
  cuffs(t, T) {
    const k = io(t / T), a = on(t, 2.2, 0.5), li = on(t, 2.73, 0.35), kill = on(t, 3.1, 0.3);
    let g = rect(-900, -900, 2880, 3700, V('#3c6670', 0.05, 0.5));
    for (let i = -8; i < 26; i++) { const x = i * 62 + wave(t, 0.18, i * 0.6) * 5; g += `<path d="M${x},-300 Q${x + 12},700 ${x + wave(t, 0.22, i) * 6},1440" stroke="${i % 2 ? '#6fa3ac' : '#2a4c56'}" stroke-width="${i % 2 ? 20 : 26}" fill="none" opacity="0.5"/>`; }
    g += rect(-900, 700, 2880, 12, '#a8bcc4') + rect(-900, 1440, 2880, 1500, V('#5a7078', 0, 0.6));
    g += glow(205, 1000, 420, '#d8fbff', 0.25 + 0.45 * a) + glow(872, 1000, 420, '#d8fbff', 0.25 + 0.45 * a);
    const D0 = (i, x, dir, o) => fade(clamp(0.15 + a * 2), lit((X, Y, S, q) => doc(i, X, Y, S, q), li, '#12252c', x - dir * (1 - a) * 190, 1500, 1.08, { id: 'd' + i, look: dir, nod: 1 + wave(t, 0.4, i) * 0.2, ...o }));
    g += D0(0, 196, 1, { frown: 1 });
    const sy = handPath(t, [[0, [930, 1190]], [at(2.95), [930, 1190]], [at(3.3), [982, 965]], [T + 1, [976, 972]]]);
    g += D0(1, 868, -1, { R: sy, RH: () => `<g transform="translate(${sy[0]} ${sy[1]})">${syringe(1, 6)}</g>` });
    // изголовье и подушка
    g += rect(285, 985, 510, 420, 'none', 34, 'stroke="#6a7a84" stroke-width="24"') + rect(285, 985, 510, 420, 'none', 34, 'stroke="#c8d4dc" stroke-width="12"') + [370, 455, 540, 625, 710].map((x) => rect(x - 5, 990, 10, 400, '#aab8c2')).join('') + rect(322, 1080, 436, 330, V('#eef4f6', 0.1, 0.2), 80, 'stroke="#9ab0ba" stroke-width="4"');
    // рывки: рука тянет цепь с первого кадра
    const j = (t < 1.5 ? Math.max(0, Math.sin(t * 7.2 + 0.9)) : 0) + 0.7 * Math.sin(clamp((t - at(2.95)) / 0.5) * Math.PI), sh = j * 7;
    const Lh = [214 + j * 40, 1284 - j * 34], RX = 168 + j * 7, RY = 1326 - j * 5;
    const Rh = handPath(t, [[0, [742, 1372]], [at(2.35), [742, 1372]], [at(2.85), [742, 1180]], [T + 1, [735, 1190]]]);
    g += patient(540, 1810, 1.5, { rot: -j * 2.2, ry: 1420, look: t < at(2.3) ? lerp(-0.9, 0, on(t, 1.6, 0.4)) : lerp(0, 0.95, a) * (kill > 0.1 ? 1 : 1), nod: lerp(1.2, 0, on(t, 1.5, 0.4)), frown: lerp(0.7, -0.6, a), worried: a > 0.5, blink: t > 1.75 && t < 1.88, noL: true, noR: true });
    // одеяло и поручни
    g += `<path d="M232,1404 Q540,1360 848,1404 L1080,2300 L0,2300 Z" fill="${V('#7f9fb0', 0.15, 0.4)}"/><path d="M232,1404 Q540,1360 848,1404 L862,1462 Q540,1416 218,1462 Z" fill="#e8f0f4"/>` + [[400, 380], [540, 545], [690, 720]].map(([p, q]) => `<path d="M${p},1450 Q${p - 20},1650 ${q},1900" stroke="#4a6878" stroke-width="8" fill="none" opacity="0.5"/>`).join('');
    const R0 = (d, dx) => { const X = (x) => 540 + d * (540 - x) + dx, p = `M${X(262)},1420 V1232 L${X(60)},1452 V1720 M${X(262)},1318 L${X(60)},1560 M${X(196)},1306 V1500 M${X(126)},1380 V1600`; return `<path d="${p}" stroke="#4a5862" stroke-width="24" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${p}" stroke="#d0dae0" stroke-width="13" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`; };
    g += R0(-1, sh) + R0(1, 0);
    g += `<g filter="url(#soft)">` + arm(540, 1810, 1.5, PATIENT, -1, Lh) + arm(540, 1810, 1.5, PATIENT, 1, Rh) + '</g>' + cuffs(Lh[0] + 22, Lh[1] - 30, RX, RY, 1.25);
    return { cam: camTo(lerp(1.0, 1.1, k), lerp(500, 540, k), 1100, 540, 1100), els: [g, full('#a01818', 0.16 * kill * (0.6 + 0.4 * wave(t, 1.2))), grade('#a0f0ff', 0.14), topShade(720, 0.6)] };
  },

  // 2. А (0–3.9): посольство (фасад x 330–1300, y 800–1400), ворота, пол 1450; морпех (930,1500), Ли Нур (625,1560); стикер (215,1180).
  // Б: ящик x 250–830, y 1190–1470 на столе 1470; за ним город y≈1130.
  embassy(t, T) {
    const cut = io((t - at(3.75)) / 0.55), els = [];
    if (cut < 1) {
      const k = io(t / 4.4), up = on(t, 1.15, 0.5);
      let g = rect(-900, -900, 2880, 2500, grad([[0, '#5a8ab0'], [0.55, '#a8c8d4'], [0.8, '#ffdca0'], [1, '#ffc888']])) + glow(190, 960, 520, '#fff0c0', 0.8);
      g += par(-k * 18, 0, `<g opacity="0.55">${[[-40, 330], [70, 250], [190, 380], [300, 290]].map(([x, h]) => rect(x, 1400 - h, 100, h, '#7f9aac') + [0, 1, 2, 3, 4].map((i) => rect(x + 14, 1420 - h + i * 44, 72, 16, '#a8c4d0')).join('')).join('')}</g>`);
      let b = rect(330, 850, 1000, 560, V('#ece6d8', 0.1, 0.16)) + rect(300, 826, 1060, 34, '#d6cebc') + rect(560, 780, 420, 50, V('#e4dccb', 0.1, 0.1)); 
      for (let i = 0; i < 9; i++) b += rect(366 + i * 108, 890, 62, 130, V('#4a6a80', 0.25, 0.2), 4) + rect(366 + i * 108, 1070, 62, 130, V('#4a6a80', 0.25, 0.2), 4);
      b += [620, 710, 830, 920].map((x) => rect(x - 13, 1000, 26, 400, V('#fbf7ec', 0.05, 0.18))).join('') + `<path d="M590,1000 L770,920 L950,1000 Z" fill="#f4eee0" stroke="#c4bca8" stroke-width="5"/>` + rect(735, 1190, 76, 210, '#3a2c24', 4) + `<circle cx="771" cy="1096" r="46" fill="#27406a" stroke="#d8b050" stroke-width="7"/><path d="M771,1062 l9,24 h25 l-20,16 l8,26 l-22,-16 l-22,16 l8,-26 l-20,-16 h25 Z" fill="#f4e6b0"/>`;
      // флаг
      const fx = 962, fy = 735; b += rect(fx - 6, 720, 9, 330, '#8a8f98'); for (let i = 0; i < 9; i++) { let p = '', q = ''; for (let u = 0; u <= 8; u++) { const x = fx + u * 21, y = fy + i * 12 + Math.sin(u * 0.8 - t * 5) * (u * 1.3); p += `${u ? 'L' : 'M'}${x},${y}`; q = `L${x},${y + 12.5}` + q; } b += `<path d="${p}${q}Z" fill="${i % 2 ? '#f6f2ea' : '#c0303a'}"/>`; if (i === 4) { } }
      b += `<path d="M${fx},${fy} L${fx + 72},${fy + Math.sin(2.7 - t * 5) * 4} V${fy + 58} L${fx},${fy + 60} Z" fill="#28407a"/>` + [0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${fx + 14 + (i % 3) * 21}" cy="${fy + 18 + (i > 2) * 24}" r="4.5" fill="#fff"/>`).join('');
      g += par(-k * 34, 0, b);
      // ограда, земля
      let f = rect(-900, 1405, 2880, 1800, V('#b8a88e', 0.08, 0.5)) + `<path d="M480,1405 L200,2300 M1000,1405 L1240,2300" stroke="#8a7a62" stroke-width="6" opacity="0.6"/>`;
      for (let x = -200; x < 1400; x += 34) if (x < 520 || x > 1010) f += rect(x, 1150, 8, 260, '#23303a') + `<path d="M${x - 4},1150 l8,-22 l8,22 Z" fill="#23303a"/>`;
      f += rect(-900, 1176, 1410, 10, '#23303a') + rect(1010, 1176, 900, 10, '#23303a') + [506, 1006].map((x) => rect(x - 22, 1090, 52, 320, V('#d8ccb4', 0.1, 0.25)) + rect(x - 30, 1076, 68, 20, '#c4b69a')).join('');
      f += rect(1026, 1215, 150, 92, '#28406a', 6, 'stroke="#d8b050" stroke-width="4"') + txt(1100, 1256, 'U.S.', 28, '#fff') + txt(1100, 1288, 'EMBASSY', 22, '#fff', 1, 800, 0);
      g += par(-k * 52, 0, f);
      const nx = lerp(520, 585, io(t / 1.3)), st = t < 1.3 ? wave(t, 1.6) : 0;
      let p = shadow(965, 1508, 130) + marine(965, 1510, 1.0, { arms: 'rifle', slim: 0.92, look: -0.8, nod: wave(t, 0.4) * 0.3, blink: blink(t, 2), frown: lerp(0.3, 0.8, up), noL: true, noR: true, mid: '' });
      const q = geo(nx, 1570, 1.14), up2 = (d) => handPath(t, [[0, [nx + d * 108, q.sy + 240]], [at(1.05), [nx + d * 108, q.sy + 240]], [at(1.65), [nx + d * 158, q.sy - 180]], [T + 1, [nx + d * 155, q.sy - 174]]]);
      p += shadow(nx, 1568, 150) + noor(nx, 1570, 1.14, { step: st, look: lerp(0.7, 0, on(t, 2.0, 0.4)), frown: lerp(0.5, 0.05, up), blink: blink(t, 0.8), L: up2(-1), R: up2(1) });
      g += par(-k * 70, 0, p) + sticker('noor-cut', t, 190, 1200, 320, 0.02, -3);
      els.push(wrap(lerp(1.0, 1.07, k), 560, 1120, 540, 1120, g + grade('#ffd890', 0.14)));
    }
    if (cut > 0) {
      const u = io((t - at(3.75)) / 4.0), op = on(t, 4.3, 0.7), dk = clamp((t - at(6.15)) / 1.0);
      let g = rect(-900, -900, 2880, 3700, '#0a1420') + rect(-900, -900, 2880, 2100, grad([[0, '#060c18'], [0.7, '#12304a'], [1, '#1c4a62']])) + glow(540, 1120, 700, '#3ad0ff', 0.12 + 0.4 * dk) + skyline(1160, dk);
      g += rect(-900, 1150, 2880, 60, '#0a1420') + rect(-900, 1400, 2880, 1500, V('#3a4650', 0.08, 0.6)) + rect(-900, 1394, 2880, 12, '#6a7a86');
      g += glow(540, 1240, 560 * (0.9 + 0.06 * wave(t, 0.9)), '#3ad8ff', 0.75 * op);
      // крышка откидывается назад
      const lh = lerp(4, 178, op);
      g += `<path d="M262,1262 L818,1262 L${818 - op * 26},${1262 - lh} L${262 + op * 26},${1262 - lh} Z" fill="${V('#4a565e', 0.15, 0.25)}" stroke="#1c262c" stroke-width="6"/>` + fade(op, `<path d="M300,1250 L780,1250 L${770 - op * 8},${1276 - lh} L${310 + op * 8},${1276 - lh} Z" fill="#1c3844"/>`);
      // колбы с цезием
      for (let i = 0; i < 4; i++) { const x = 360 + i * 120, y = 1300 - op * 62; g += glow(x, y - 20, 90, '#5ae8ff', 0.6 * op) + rect(x - 27, y - 74, 54, 150, V('#8af0ff', 0.4, 0.1), 16, `opacity="${op}" stroke="#d8fbff" stroke-width="4"`) + rect(x - 31, y - 88, 62, 24, '#a8b4bc', 5, `opacity="${op}"`); }
      g += rect(240, 1262, 600, 200, V('#5c6a74', 0.18, 0.3), 14, 'stroke="#1c262c" stroke-width="6"') + [270, 790].map((x) => rect(x, 1252, 22, 46, '#c8a040', 4)).join('') + rect(240, 1430, 600, 14, '#2a343a');
      g += `<g transform="translate(540 1364)"><circle r="66" fill="#ffc820" stroke="#1a1a14" stroke-width="6"/>${[0, 120, 240].map((r) => `<path d="M-9,-16 L-29,-50 A58,58 0 0 1 29,-50 L9,-16 A18,18 0 0 0 -9,-16 Z" fill="#1a1a14" transform="rotate(${r})"/>`).join('')}<circle r="10" fill="#1a1a14"/></g>` + txt(352, 1376, 'Cs-137', 40, '#e8f0f4', 0.85, 900, 0) + txt(738, 1374, 'kinoplot.film', 22, '#c8d4dc', 0.5, 700, 0);
      els.push(wrap(lerp(1.34, 1.0, u), 540, 1290, 540, lerp(1240, 1230, u), g + grade('#7ae0ff', 0.14), cut));
    }
    return { cam: {}, els: [...els, topShade(740, 0.62)] };
  },

  // 3. Допросная. Ли Нур (262) и Сильва (822) сидят за столом (столешница y 1330–1520, фасад до низа). Ноутбук: экран x 372–708, y 1090–1330. Диск (540, 1452).
  disk(t, T) {
    const k = io((t - 0.5) / 4.6), pw = on(t, 1.1, 0.35), pl = on(t, 2.85, 0.45), er = clamp((t - at(3.95)) / 1.95), dn = on(t, 3.75, 0.4), slam = Math.sin(clamp((t - at(2.0)) / 0.35) * Math.PI);
    let g = rect(-900, -900, 2880, 3700, grad([[0, '#0a1016'], [0.55, '#1c2e38'], [1, '#080c10']]));
    for (let i = -3; i < 9; i++) g += rect(i * 190, 740, 182, 600, V('#263c48', 0.05, 0.3), 4, 'opacity="0.7"');
    g += rect(300, 800, 480, 190, '#0c161c', 8, 'stroke="#3a525e" stroke-width="10"') + `<path d="M340,820 L460,820 L390,970 L310,970 Z" fill="#6a94a4" opacity="0.16"/>`;
    // за тёмным стеклом мелькают наблюдатели
    g += `<g opacity="0.4">${[420, 640].map((x, i) => `<g transform="translate(${x + wave(t, 0.12, i) * 22} 905)"><circle r="26" fill="#02060a"/><path d="M-52,82 Q-46,26 0,24 Q46,26 52,82 Z" fill="#02060a"/></g>`).join('')}</g>`;
    g += cone(540, 200, 1420, 60, 520, '#d0f0ff', 0.4) + `<g transform="translate(${wave(t, 0.2) * 8} 0)">${rect(400, 716, 280, 20, '#e8fbff', 8)}</g>` + glow(540, 730, 330, '#c8f0ff', 0.35);
    const S = 1.14, Y = 1390;
    const tap = handPath(t, [[0, [352, 1352]], [at(1.95), [352, 1352]], [at(2.45), [342, 1060]], [at(2.7), [342, 1056]], [at(3.1), [384, 905]], [at(3.75), [384, 905]], [at(4.3), [352, 1352]]]);
    g += noor(262, Y, S, { pose: 'sit', look: lerp(0.7, 0.2, dn), lookUp: pl * (1 - dn) * 0.9 - dn * 0.8, nod: dn * 0.8 + wave(t, 0.35) * 0.2, frown: 0.15, smile: false, blink: blink(t, 1.1), noL: true, noR: true });
    g += silva(822, Y - slam * 6, S, { pose: 'sit', look: lerp(-0.8, -0.35, dn), nod: 0.4 + slam * 1.2 + dn * 0.8, frown: lerp(0.75, -0.2, dn), worried: true, blink: blink(t, 2.5), noL: true, noR: true });
    // стол
    g += `<path d="M60,1340 L1020,1340 L1200,1540 L-120,1540 Z" fill="${V('#5a6a72', 0.16, 0.2)}"/>` + rect(-900, 1538, 2880, 1200, V('#2a353b', 0.1, 0.5)) + rect(-900, 1534, 2880, 10, '#8a9aa2') + `<ellipse cx="540" cy="1450" rx="430" ry="60" fill="#d8f4ff" opacity="0.14"/>`;
    // ноутбук
    const sc = (s) => `<g>${s}</g>`;
    g += rect(356, 1078, 368, 264, '#12181c', 16, 'stroke="#46565e" stroke-width="5"') + rect(374, 1096, 332, 218, grad([[0, '#0c2a3a'], [1, '#06141e']]), 4) + glow(540, 1200, 240, '#4ac8ff', 0.22);
    g += fade(1 - pl, sc(`<path d="M514,1160 v-16 a26,26 0 0 1 52,0 v16" stroke="#ffc23a" stroke-width="11" fill="none"/>` + rect(500, 1158, 80, 62, '#ffc23a', 9) + `<circle cx="540" cy="1184" r="9" fill="#3a2a08"/>` + fade(pw, txt(540, 1256, 'ПАРОЛЬ', 27, '#d8f4ff', 1, 800, 4) + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => rect(402 + i * 35, 1290, 26, 6, '#7ad8ff', 2)).join('') + (t % 0.6 < 0.3 ? rect(404, 1266, 4, 22, '#fff') : ''))));
    g += fade(pl * (1 - dn), sc(planeTop(540 + wave(t, 0.4) * 5, 1200 - io((t - at(2.9)) / 1.2) * 22, 0.82, 0) + `<path d="M540,1306 v-26" stroke="#7ad8ff" stroke-width="6" stroke-dasharray="8 8"/>`));
    if (dn > 0) { let c = ''; reseed(5); const N = 40; for (let i = 0; i < N; i++) { const th = rnd(), x = 392 + (i % 8) * 38, y = 1150 + Math.floor(i / 8) * 31, gone = clamp((er * 1.12 - th) / 0.08); c += rect(x, y, 31, 24, '#123040', 3) + fade(1 - gone, rect(x, y - gone * 14, 31, 24, gone > 0 ? '#ff5a3a' : '#5ae0a8', 3)); } g += fade(dn, sc(c + txt(540, 1134, er >= 1 ? 'ПУСТО' : 'СТИРАНИЕ', 25, '#ff7a5a', 0.6 + 0.4 * wave(t, 1.5), 900, 3))); }
    g += `<path d="M330,1342 L750,1342 L790,1392 L290,1392 Z" fill="${V('#2c363c', 0.15, 0.2)}" stroke="#12181c" stroke-width="4"/>` + [0, 1, 2].map((r) => `<path d="M${340 - r * 11},${1352 + r * 11} H${740 + r * 11}" stroke="#55646c" stroke-width="6" stroke-dasharray="22 6"/>`).join('');
    // диск: крупный, с кабелем и кольцом-таймером
    const jy = -slam * 16, rr = 0.5 + 0.5 * wave(t, lerp(0.8, 2, er));
    g += `<path d="M640,1452 Q790,1470 772,1390" stroke="#0c1012" stroke-width="10" fill="none"/>` + `<ellipse cx="540" cy="1502" rx="150" ry="18" fill="#000" opacity="0.45"/><g transform="translate(540 ${1452 + jy})">` + glow(0, 0, 220, '#ff4a2a', (0.2 + 0.35 * dn) * rr + 0.1) + rect(-128, -44, 256, 92, V('#20272c', 0.25, 0.25), 18, 'stroke="#ff8a3a" stroke-width="6"') + [-1, 1].map((d) => rect(d * 116 - 14, -50, 28, 104, '#e07a2a', 10)).join('') + txt(-28, 12, 'DATA', 34, '#c8d4da', 0.9, 900, 3) + `<circle cx="64" cy="2" r="28" fill="none" stroke="#3a454b" stroke-width="9"/><circle cx="64" cy="2" r="28" fill="none" stroke="#ff5a3a" stroke-width="9" stroke-dasharray="${176 * (1 - er)} 200" transform="rotate(-90 64 2)"/><circle cx="64" cy="2" r="8" fill="#ff5a3a" opacity="${0.4 + 0.6 * rr}"/></g>`;
    g += `<g filter="url(#soft)">` + arm(262, Y, S, { ...NOOR, pose: 'sit' }, -1, [150, 1400]) + arm(262, Y, S, { ...NOOR, pose: 'sit' }, 1, tap) + arm(822, Y - slam * 6, S, { ...SILVA, pose: 'sit', gloves: '#1a1c20' }, -1, handPath(t, [[0, [792, 1400]], [at(1.45), [772, 1270], { dur: 0.35 }], [at(1.88), [782, 1408], { dur: 0.16 }]])) + arm(822, Y - slam * 6, S, { ...SILVA, pose: 'sit', gloves: '#1a1c20' }, 1, [950, 1404]) + '</g>';
    return { cam: camTo(lerp(1.0, 1.5, k), 540, lerp(1120, 1290, k), 540, lerp(1120, 1110, k)), els: [g, grade('#90e0ff', 0.12), topShade(740, 0.62)] };
  },

  // 4. Разрез: комната A x −200…1080 (Сильва 300, Керр 770, пол 1500), стена 1080–1150, палата B 1150–2500 (дверь 1190–1420, врачи 1400 и 1600, кровать 1790–2190, Ли Нур 1945).
  doctors(t, T) {
    const c = io((t - at(1.95)) / 1.25), nv = on(t, 4.75, 0.45), w1 = io((t - at(2.35)) / 1.5), w2 = io((t - at(2.7)) / 1.5);
    let g = ward(1140, 2700, 1500, '#6a919a');
    // A: тёплый кабинет, экран с палатой
    if (c < 1) {
      let a = rect(-900, -900, 1990, 2400, V('#8a6a4c', 0.08, 0.45)) + rect(-900, 1500, 1990, 1500, V('#5a4434', 0.05, 0.6)) + rect(-900, 1488, 1990, 14, '#3a2a1e');
      for (let i = -4; i < 6; i++) a += `<path d="M${i * 190},700 V1488" stroke="#5a4230" stroke-width="5" opacity="0.6"/>`;
      a += glow(540, 760, 520, '#ffd8a0', 0.5) + rect(376, 780, 328, 214, '#14181c', 12, 'stroke="#3a3028" stroke-width="8"') + rect(392, 796, 296, 182, V('#4a7a86', 0.1, 0.4), 4) + `<g transform="translate(540 978) scale(0.62)"><path d="M-120,0 Q-110,-110 0,-116 Q110,-110 120,0 Z" fill="#9fc0cc"/><circle cy="-172" r="62" fill="#c98f64"/><path d="M-64,-176 Q-70,-246 0,-246 Q70,-246 64,-176 Q30,-214 -64,-176 Z" fill="#14100f"/><circle cx="-22" cy="-168" r="7" fill="#1a1210"/><circle cx="22" cy="-168" r="7" fill="#1a1210"/></g>` + `<circle cx="412" cy="814" r="7" fill="#ff3a2a" opacity="${t % 1 < 0.6 ? 1 : 0.2}"/>`;
      const q = geo(290, 1540, 1.12);
      const sh = on(t, 1.1, 0.4) * (1 - on(t, 1.7, 0.4));
      a += shadow(290, 1538, 150) + silva(290, 1540, 1.12, { gloves: '#1a1c20', look: lerp(0.8, 0.5, sh), nod: wave(t, 0.8) * 0.8, frown: 0.7, blink: blink(t, 0.4), R: handPath(t, [[0, [440, 1080]], [at(0.35), [470, 1020]], [at(0.8), [440, 1100]], [at(1.3), [474, 1030]], [at(1.9), [430, 1180]]]) });
      a += shadow(790, 1538, 140) + kerr(790, 1540, 1.08, { look: -0.8, nod: -sh * 0.8 + wave(t, 0.5, 1) * 0.3, frown: lerp(0.3, -0.4, sh), blink: blink(t, 1.9), L: [lerp(712, 660, sh), lerp(1250, 1120, sh)], R: [lerp(870, 926, sh), lerp(1250, 1120, sh)] });
      g += a;
    }
    // стена в разрезе
    g += rect(1078, -900, 70, 3700, V('#2a3034', 0.1, 0.3)) + rect(1078, -900, 6, 3700, '#4a5258') + rect(1142, -900, 6, 3700, '#4a5258');
    // палата: дверь, капельница, монитор
    g += rect(1186, 850, 250, 652, '#3a4e56', 6) + rect(1204, 868, 214, 632, grad([[0, '#f4fdff'], [1, '#b8d8de']])) + `<path d="M1204,868 L${lerp(1410, 1250, w1)},${lerp(868, 900, w1)} V${lerp(1500, 1540, w1)} L1204,1500 Z" fill="${V('#7fa4ae', 0.15, 0.2)}" stroke="#3a4e56" stroke-width="5"/>`;
    g += glow(1311, 1180, 330, '#e8fbff', 0.45) + rect(1560, 880, 170, 120, '#e8f0f2', 6, 'stroke="#3a4e56" stroke-width="6"') + rect(1630, 902, 30, 76, '#d03a34') + rect(1607, 925, 76, 30, '#d03a34') + monitor(2085, 960, 0.8, t, lerp(1, 2.2, nv)) + rect(2076, 1015, 18, 160, '#3a4e56');
    g += bed(1770, 2200, 1290, 1520) + drip(2190, 1520, 0.94, wave(t, 0.25) * 0.8);
    g += patient(1935, 1282, 1.06, { pose: 'sit', sitLegs: true, shin: 178, shoes: '#c98f64', look: lerp(-0.2, -0.95, on(t, 2.8, 0.4)), nod: lerp(1.6, 0, on(t, 2.8, 0.4)), frown: lerp(0.1, lerp(0.5, -0.3, nv), on(t, 3.4, 0.4)), blink: blink(t, 0.2), L: [1838, 1262], noR: true });
    g += rail(1995, 2160, 1196) + `<g filter="url(#soft)">` + arm(1935, 1282, 1.06, { ...PATIENT, pose: 'sit' }, 1, [2062, 1172 + wave(t, 0.5) * 3]) + '</g>' + cuffs(2052, 1160, 2096, 1200, 1);
    const x1 = lerp(1290, 1608, w1), x2 = lerp(1240, 1376, w2), wk = (w) => w > 0.02 && w < 0.98 ? wave(t, 1.7) : 0;
    const S = 1.12;
    if (w2 > 0) g += fade(clamp(w2 * 8), shadow(x2, 1548, 140) + doc(1, x2, 1550, S, { step: -wk(w2), look: 0.9, nod: wk(w2) * 0.4, blink: blink(t, 1.3), R: [x2 + 60, 1250], L: [x2 - 100, 1270] }));
    if (w1 > 0) { const h = handPath(t, [[0, [100, 1290]], [at(4.45), [100, 1290]], [at(5.0), [128, 1130]], [T + 1, [124, 1140]]]); g += fade(clamp(w1 * 8), shadow(x1, 1558, 140) + doc(0, x1, 1560, S, { step: wk(w1), look: lerp(0.9, 0.5, nv), nod: wk(w1) * 0.4, frown: lerp(0.2, 1, nv), blink: blink(t, 0.6), L: [x1 - 92, 1262], R: [x1 + h[0], h[1]], RH: (X, Y) => fade(on(t, 4.5, 0.25), `<g transform="translate(${X} ${Y})">${syringe(0.95, 14)}</g>`) })); }
    const fx = lerp(540, 1690, c);
    return { cam: camTo(lerp(1.0, lerp(1.0, 1.08, io((t - 3.2) / 2.8)), c), fx, 1130, 540, 1130), els: [g, `<rect x="1148" y="-900" width="1800" height="3700" fill="#0a3a5a" opacity="${0.2 * nv}"/>`, grade(c > 0.5 ? '#a0f0ff' : '#ffd090', 0.12), topShade(740, 0.6).replace('x="-900"', 'x="-900"').replace('width="2880"', 'width="3900"')] };
  },

  // 5. А (0–3.2): Ли Нур (520, пол 1550, s 1.12) прикован к кровати x 600–1060; врач 0 слева, врач 1 за кроватью справа. Б: Ли Нур сидит на кровати (235), дверь x 520–960, агенты, врачи на полу.
  fight(t, T) {
    const cut = io((t - at(3.2)) / 0.45), els = [];
    if (cut < 1) {
      const S = 1.12, k = io(t / 3.4), h1 = at(2.38), h2 = at(2.76), a1 = io((t - 0.5) / 1.5), a2 = io((t - at(1.2)) / 1.1), f1 = clamp((t - h1) / 0.45), f2 = clamp((t - h2) / 0.4), ram = Math.sin(clamp((t - h2 + 0.12) / 0.5) * Math.PI) * 90;
      let g = ward(-900, 1980, 1470, '#4f737c') + rect(80, 830, 150, 110, '#e8f0f2', 6) + monitor(860, 900, 0.85, t, 2.6) + glow(860, 900, 240, '#4aff9a', 0.25);
      g += cone(540, 100, 1500, 120, 620, '#dffaff', 0.32) + drip(1010, 1490, 1, lerp(0, 24, io((t - h2) / 0.5)) + wave(t, 0.6) * 1.2);
      // врач за кроватью
      const x2 = lerp(1230, 905, a2);
      const d2 = doc(1, x2, 1490, 1.06, { look: -0.9, blink: false, closed: f2 > 0.4, L: handPath(t, [[0, [x2 - 100, 1200]], [at(1.8), [x2 - 170, 1010]], [h2, [x2 - 210, 1000]], [h2 + 0.3, [x2 - 150, 860]]]), R: [x2 + 120, lerp(1200, 900, f2)] });
      g += `<g transform="translate(${io(f2) * 150} ${io(f2) * 20}) rotate(${io(f2) * 80} ${x2} 1490)">${d2}</g>`;
      g += par(ram, 0, bed(590, 1060, 1300, 1530)) + hit(890, 1080, (t - h2) / 0.4, '#fff0a0');
      // бумаги в воздухе, за спинами
      let PAPERS = ''; reseed(9); for (let i = 0; i < 10; i++) { const q = clamp((t - h1) / 1.3), a = i * 0.7 + rnd(); if (q > 0) PAPERS += `<g transform="translate(${330 + Math.cos(a) * (60 + q * 420)} ${990 + Math.sin(a) * 60 - Math.sin(q * 2.6) * 190 + q * 330}) rotate(${q * 400 + i * 40})" opacity="${clamp(q * 8) * (1 - q * 0.4)}">${rect(-20, -27, 40, 54, '#e4ecf0', 3, 'stroke="#9ab0ba" stroke-width="2"')}</g>`; }
      // врач слева
      const x1 = lerp(-120, 212, a1), fly = io(f1);
      const h = handPath(t, [[0, [x1 + 80, 1180]], [1.2, [x1 + 120, 1130]], [h1 - 0.5, [x1 + 170, 1085]], [h1, [x1 + 60, 880]]]);
      const d1 = doc(0, x1, 1560, S, { look: 0.9, step: a1 < 0.98 ? wave(t, 1.7) : 0, closed: f1 > 0.3, blink: false, L: [x1 - 110, lerp(1240, 960, f1)], R: h, RH: f1 > 0 ? null : (X, Y) => `<g transform="translate(${X} ${Y})">${syringe(0.9, 62)}</g>` });
      g += PAPERS + `<g transform="translate(${-fly * 190} ${-Math.sin(f1 * Math.PI) * 50 + fly * 40}) rotate(${-fly * 72} ${x1} 1560)">${d1}</g>`;
      if (f1 > 0) { const q = clamp((t - h1) / 0.9); g += `<g transform="translate(${388 - q * 90} ${1080 - Math.sin(q * Math.PI) * 230 + q * 420})">${syringe(0.9, 62 + q * 620)}</g>`; }
      // Ли Нур: дёргает пристёгнутую руку, уклон, удар свободной
      const dodge = Math.sin(clamp((t - 1.5) / 0.8) * Math.PI), pn = Math.sin(clamp((t - h1 + 0.2) / 0.55) * Math.PI);
      const rot = dodge * 7 - pn * 5 + clamp(ram / 90) * 6, jj = t < 1.3 ? Math.max(0, Math.sin(t * 8)) : 0;
      const Rr = [752 + ram * 0.8 - jj * 16, 1196 - jj * 14], cx = 806 + ram;
      const Lf = handPath(t, [[0, [425, 1150]], [1.0, [420, 1080]], [h1 - 0.62, [452, 1096], { dur: 0.35 }], [h1 - 0.2, [250, 975], { dur: 0.2, arc: 0.04 }], [h1 + 0.16, [420, 1110], { dur: 0.35 }]]);
      g += shadow(520, 1558, 170, 0.45) + `<g transform="rotate(${rot} 520 1560)">${patient(520, 1560, S, { shoes: '#c98f64', step: dodge * 0.6, look: lerp(-0.9, 0.9, on(t, 2.5, 0.2)), nod: pn * 0.6, frown: 0.95, cut: t > 2, blink: false, noL: true, noR: true })}</g>`;
      g += par(ram, 0, rail(690, 1010, 1210)) + `<g filter="url(#soft)">` + arm(520 + rot * 6, 1560, S, PATIENT, -1, Lf) + arm(520 + rot * 6, 1560, S, PATIENT, 1, Rr) + '</g>' + cuffs(Rr[0] - 6, Rr[1] - 12, cx, 1212, 1.05);
      g += hit(258, 960, (t - h1) / 0.4);
      els.push(wrap(lerp(1.1, 1.02, k), lerp(500, 560, k), 1150, 540, 1150, g, 1, lerp(3, -2.5, k)));
    }
    if (cut > 0) {
      const u = io((t - at(3.2)) / 3.0), r = io((t - at(3.3)) / 0.95), am = on(t, 4.95, 0.5);
      let g = ward(-900, 1980, 1440, '#4f737c');
      g += rect(500, 800, 470, 645, '#2c4048', 6) + rect(522, 822, 426, 620, grad([[0, '#fffdf0'], [1, '#ffe0a0']])) + glow(735, 1130, 620, '#ffe8b0', 0.6 * r) + `<path d="M522,1442 L948,1442 L1150,1900 L330,1900 Z" fill="#ffe8b0" opacity="${0.3 * r}"/>`;
      // Керр и морпех за Сильвой, все держат пистолеты, потом опускают
      const y0 = lerp(1420, 1460, r);
      g += fade(clamp(r * 3), marine(872, y0 - 20, 0.92, { look: -0.8, frown: lerp(0.5, -0.8, am), blink: blink(t, 1), L: [815, lerp(1080, 1190, am)], R: [930, lerp(1110, 1200, am)], id: 'mr' }));
      g += fade(clamp(r * 3), shadow(595, y0 + 6, 110) + kerr(lerp(690, 590, r), y0 + 10, 0.98, { look: -0.9, frown: lerp(0.5, -1, am), worried: true, blink: blink(t, 2.6), step: r < 0.95 ? wave(t, 1.8) : 0, L: am > 0.02 || r > 0.9 ? handPath(t, [[0, [510, 1160]], [at(4.95), [510, 1160]], [at(5.45), [556, 1010]], [T + 1, [556, 1010]]]) : [lerp(610, 510, r), 1160], R: [lerp(760, 662, r), 1240] }));
      const sx = lerp(760, 745, r), sY = lerp(1430, 1510, r), G = handPath(t, [[0, [610, 1080]], [at(4.9), [610, 1080]], [at(5.45), [650, 1290]], [T + 1, [650, 1290]]]);
      g += shadow(sx, sY, 140) + silva(sx, sY, 1.1, { gloves: '#1a1c20', step: r < 0.95 ? -wave(t, 1.8) : 0, look: -0.9, nod: wave(t, 0.4) * 0.2, frown: lerp(0.7, -1, am), worried: am > 0.5, blink: t > at(5.0) && t < at(5.13), L: G, LH: (X, Y) => `<g transform="translate(${X} ${Y}) scale(-1 1)">${gun(0.95, lerp(0, 62, am))}</g>`, R: [sx + 116, sY - 250] });
      // кровать и Ли Нур
      g += bed(20, 420, 1300, 1530);
      const br = wave(t, 0.8) * 4;
      g += patient(228, 1292 + br * 0.4, 1.14, { pose: 'sit', sitLegs: true, shin: 178, shoes: '#c98f64', cut: true, look: lerp(-0.1, 0.9, on(t, 3.7, 0.4)), nod: lerp(2.2, 0.2, on(t, 3.7, 0.4)) + br * 0.05, frown: 0.35, blink: blink(t, 0.4), noL: true, R: [322, 1270] });
      g += rail(30, 180, 1206) + `<g filter="url(#soft)">` + arm(228, 1292, 1.14, { ...PATIENT, pose: 'sit' }, -1, [104, 1176 + br]) + '</g>' + cuffs(112, 1164 + br, 72, 1210, 1.05);
      // врачи без сознания: один лежит на переднем плане, второй сидит у стены
      g += doc(1, 1000, 1440, 0.9, { pose: 'sit', sitLegs: 'ground', closed: true, nod: 3.2, rot: 9, L: [920, 1440], R: [1076, 1446] });
      g += `<ellipse cx="640" cy="1660" rx="420" ry="34" fill="#000" opacity="0.4"/>` + `<g transform="translate(330 1640) rotate(88)">${doc(0, 0, 0, 1.1, { closed: true, look: 0, frown: -0.2, L: [-112, -262], R: [128, -300] })}</g>`;
      els.push(wrap(lerp(1.12, 1.0, u), lerp(560, 540, u), 1160, 540, lerp(1165, 1160, u), g, cut));
    }
    return { cam: {}, els: [...els, full('#fff', 0.2 * Math.max(0, 1 - Math.abs(t - at(2.38)) / 0.08)), grade('#a0f0ff', 0.12), topShade(740, 0.62)] };
  },

  // 6. Вид сверху: ночной город. Маршрут от посольства (450,1455) к аэродрому (820,800). Стикер Сильвы (215,1250) поверх карты, вне камеры.
  route(t, T) {
    const RT = [[470, 1440], [600, 1440], [600, 1310], [760, 1310], [760, 1180], [560, 1180], [560, 1040], [720, 1040], [720, 920], [850, 920], [850, 845]];
    const seg = RT.slice(1).map((p, i) => Math.hypot(p[0] - RT[i][0], p[1] - RT[i][1])), L = seg.reduce((a, b) => a + b, 0);
    const pos = (d) => { d = clamp(d, 0, L - 0.01); let i = 0; while (d > seg[i]) d -= seg[i++]; const k = d / seg[i], a = RT[i], b = RT[i + 1]; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI + 90]; };
    const drw = io((t - at(1.0)) / 1.9), hunt = on(t, 4.2, 0.5), z = io((t - 0.25) / 2.5);
    let g = rect(-900, -900, 2880, 3700, '#0a1622');
    // кварталы: улицы через 160×~130, дома с огнями
    reseed(33);
    const XS = [-400, -240, -80, 80, 240, 400, 600, 760, 920, 1080, 1240, 1400], YS = [300, 420, 540, 660, 780, 920, 1040, 1180, 1310, 1440, 1580, 1720, 1860, 2000];
    for (let i = 0; i < XS.length - 1; i++) for (let j = 0; j < YS.length - 1; j++) {
      const x = XS[i] + 13, y = YS[j] + 13, w = XS[i + 1] - XS[i] - 26, h = YS[j + 1] - YS[j] - 26, air = x > 760 && y < 900 && y > 640;
      if (air) continue;
      const pk = rnd() < 0.1; g += rect(x, y, w, h, pk ? '#12342a' : '#132638', 6);
      const nx = 2 + (rnd() < 0.5), ny = 2;
      for (let a = 0; a < nx; a++) for (let b = 0; b < ny; b++) { const bw = w / nx - 10, bh = h / ny - 10, X = x + 5 + a * (w / nx), Y = y + 5 + b * (h / ny), c = ['#22405a', '#1c364e', '#2a4a62', '#304656'][Math.floor(rnd() * 4)], l = rnd(); if (pk) { g += `<circle cx="${X + bw / 2}" cy="${Y + bh / 2}" r="${bh * 0.38}" fill="#1c5240"/>`; continue; } g += rect(X + 5, Y + 7, bw, bh, '#04090f', 3, 'opacity="0.7"') + rect(X, Y, bw, bh, V(c, 0.12, 0.15), 3) + rect(X + bw * 0.25, Y + bh * 0.3, bw * 0.28, bh * 0.3, l < 0.4 ? '#ffcf78' : '#142a3c', 2, 'opacity="0.8"'); }
    }
    // уличные огни и трафик
    XS.forEach((x, i) => { for (let q = 0; q < 5; q++) { const y = 300 + ((q * 340 + t * (60 + i * 7) * (i % 2 ? 1 : -1) + i * 90) % 1700 + 1700) % 1700; g += `<circle cx="${x + (i % 2 ? 5 : -5)}" cy="${y}" r="3.6" fill="${i % 2 ? '#fff0c0' : '#ff6a5a'}" opacity="0.8"/>`; } });
    YS.forEach((y, i) => { for (let q = 0; q < 5; q++) { const x = -300 + ((q * 370 + t * (70 + i * 6) * (i % 2 ? 1 : -1) + i * 130) % 1800 + 1800) % 1800; g += `<circle cx="${x}" cy="${y + (i % 2 ? 5 : -5)}" r="3.6" fill="${i % 2 ? '#fff0c0' : '#ff6a5a'}" opacity="0.8"/>`; } });
    // аэродром
    g += rect(775, 655, 640, 252, '#17303c', 10) + rect(800, 752, 620, 60, '#2a3e4a', 4) + `<path d="M820,782 H1400" stroke="#e8f0f4" stroke-width="5" stroke-dasharray="34 22"/>` + [0, 1, 2, 3, 4, 5, 6].map((i) => `<circle cx="${810 + i * 60}" cy="744" r="4.5" fill="#6ae0ff" opacity="${0.4 + 0.6 * (Math.floor(t * 6) % 7 === i)}"/><circle cx="${810 + i * 60}" cy="820" r="4.5" fill="#6ae0ff" opacity="0.6"/>`).join('');
    const pp = on(t, 1.1, 0.5); g += glow(858, 788, 150, '#8ae8ff', 0.7 * pp) + planeTop(858, 790, lerp(0.5, 0.66, pp), 90);
    // посольство
    g += glow(470, 1500, 120, '#6aa8ff', 0.5) + rect(411, 1451, 178, 118, V('#e8e2d4', 0.1, 0.2), 4) + rect(424, 1464, 152, 92, '#d4ccba', 3) + rect(462, 1482, 76, 48, '#f4f0e6', 2) + rect(462, 1482, 34, 26, '#28407a') + [0, 1, 2].map((i) => rect(i ? 462 : 496, 1488 + i * 16, i ? 76 : 42, 7, '#c0303a')).join('');
    // маршрут
    const pts = 'M' + RT.map((p) => p.join(',')).join(' L');
    g += `<path d="${pts}" fill="none" stroke="#ff8a1a" stroke-width="26" opacity="0.3" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="${L * drw} ${L * 2}" filter="url(#blur4)"/><path d="${pts}" fill="none" stroke="#ffc04a" stroke-width="10" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="${L * drw} ${L * 2}"/>`;
    // охотники: полиция (синие мигалки) и банды (красные) сходятся к колонне
    const C = 70 + t * 78, me = pos(C);
    const H = [[930, 1440, 0], [920, 1180, 0], [400, 1040, 0], [600, 780, 0], [455, 1240, 1], [930, 1040, 1], [760, 1580, 1], [400, 920, 1]];
    H.forEach(([x, y, r], i) => { const s = clamp((t - at(r ? 5.35 : 4.4) - (i % 4) * 0.09) / 0.35); if (s <= 0) return; const m = clamp((t - at(4.5)) / 5) , X = lerp(x, me[0], m * 0.75), Y = lerp(y, me[1], m * 0.75), bl = Math.floor(t * 6 + i) % 2, c = r ? '#ff3a2a' : bl ? '#3a7aff' : '#9ac4ff';
      g += `<g transform="translate(${X} ${Y}) scale(${io(s)})">` + glow(0, 0, 74, c, 0.75) + `<circle r="${30 + ((t * 1.2 + i * 0.3) % 1) * 34}" fill="none" stroke="${c}" stroke-width="4" opacity="${1 - ((t * 1.2 + i * 0.3) % 1)}"/>` + (r ? `<path d="M0,-24 L22,16 L-22,16 Z" fill="#ff3a2a" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>` : `<path d="M0,-24 L20,-15 V4 Q18,18 0,26 Q-18,18 -20,4 V-15 Z" fill="${c}" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>`) + '</g>'; });
    // колонна: три машины с фарами
    [0, 1, 2].forEach((i) => { const [x, y, r] = pos(C - i * 34); g += `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-6,-12 L-22,-66 L22,-66 L6,-12 Z" fill="${grad([[0, '#fff4c8', 0], [1, '#fff4c8', 0.7]])}"/>${rect(-9, -14, 18, 28, '#f4f8fa', 4, 'stroke="#0a1622" stroke-width="2.5"')}${rect(-6, -7, 12, 7, '#1c3040', 1)}</g>`; });
    const w = wrap(lerp(2.5, 1.06, z), lerp(560, 580, z), lerp(1400, 1130, z), 540, lerp(1150, 1130, z), g + grade('#80c8ff', 0.1), 1, lerp(-9, 0, z));
    return { cam: {}, els: [w, fade(hunt, `<rect width="1080" height="1920" fill="${grad([[0, '#ff2a1a', 0], [1, '#ff2a1a', 0.22]])}"/>`), topShade(740, 0.66), sticker('silva-sticker', t, 212, 1235, 380, 0.45, -3)] };
  },

  // 7. Крупно сквозь лобовое стекло. Стекло: x 150–930 (верх 860), 70–1010 (низ 1230). Ли Нур (340), Сильва за рулём (735). Сзади ворота посольства и две машины (105 и 985).
  gates(t, T) {
    const k = io(t / T), op = io((t + 0.3) / 1.6), l1 = 1 - on(t, 2.35, 0.22), l2 = 1 - on(t, 2.72, 0.22), fl = (l, a) => l > 0.98 || l < 0.02 ? l : l * (0.5 + 0.5 * Math.sign(Math.sin(t * 60 + a)));
    let g = rect(-900, -900, 2880, 2300, grad([[0, '#060a14'], [0.6, '#14263a'], [1, '#2a4256']])) + glow(540, 900, 700, '#4a7a9a', 0.4);
    let b = rect(120, 800, 840, 420, V('#5a6470', 0.05, 0.4)); for (let i = 0; i < 8; i++) b += rect(160 + i * 98, 840, 48, 84, i % 3 ? '#1c2a36' : '#ffd890', 3); 
    b += [70, 1010].map((x) => rect(x - 40, 760, 80, 700, V('#6a7078', 0.08, 0.4)) + rect(x - 52, 744, 104, 24, '#7a828a') + glow(x, 740, 130, '#ffe0a0', 0.7) + `<circle cx="${x}" cy="738" r="18" fill="#fff2c8"/>`).join('');
    // створки ворот раскрыты
    b += [-1, 1].map((d) => `<g transform="translate(${540 + d * lerp(120, 460, op)} 0) scale(${d * lerp(1, 0.4, op)} 1)">` + [0, 1, 2, 3, 4, 5, 6].map((i) => rect(-120 + i * 50, 830, 10, 520, '#0c141a')).join('') + rect(-120, 860, 320, 12, '#0c141a') + rect(-120, 1200, 320, 12, '#0c141a') + '</g>').join('');
    g += wrap(lerp(1.0, 0.84, k), 540, 1000, 540, 1000, b) + rect(-900, 1330, 2880, 1600, V('#1e2a34', 0.05, 0.6));
    // машины сопровождения
    const car = (x, y, s, l) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="132" rx="190" ry="22" fill="#000" opacity="0.6"/><path d="M-120,-60 Q-110,-130 -70,-132 H70 Q110,-130 120,-60 Z" fill="#0e151c" stroke="#33424e" stroke-width="5"/>${rect(-160, -62, 320, 170, V('#1c262e', 0.15, 0.3), 22, 'stroke="#33424e" stroke-width="4"')}${rect(-70, -10, 140, 56, '#0a0f14', 8)}${[-1, 1].map((d) => rect(d * 112 - 30, -18, 60, 40, l > 0.4 ? '#fff6d0' : '#2a343c', 9) + (l > 0 ? glow(d * 112, 2, 230, '#fff0b8', 0.95 * l) : '')).join('')}${[-1, 1].map((d) => rect(d * 118 - 26, 96, 52, 40, '#05080a', 8)).join('')}</g>`;
    const L1 = fl(l1, 0), L2 = fl(l2, 2);
    g += car(lerp(190, 84, k), lerp(1190, 1230, k), lerp(0.7, 0.92, k), L1) + car(lerp(890, 996, k), lerp(1190, 1230, k), lerp(0.7, 0.92, k), L2);
    if (l1 < 0.5) g += smoke(60, 1200, 0.7, t, 5, '#4a525a'); if (l2 < 0.5) g += smoke(980, 1200, 0.7, t + 2, 5, '#4a525a');
    // наша машина
    const bob = wave(t, 1.1) * 4; let c = `<ellipse cx="540" cy="1660" rx="560" ry="40" fill="#000" opacity="0.6"/><path d="M96,1250 L196,832 Q206,798 250,796 H830 Q874,798 884,832 L984,1250 Z" fill="${V('#1a2128', 0.2, 0.2)}" stroke="#0a0e12" stroke-width="6"/>`;
    c += `<defs><clipPath id="ws"><path d="M142,1236 L226,858 Q230,842 250,842 H830 Q850,842 854,858 L938,1236 Z"/></clipPath></defs>`;
    const S = 1.24, Y = 1366, ny = [246, 916];
    let i = rect(0, 700, 1080, 700, grad([[0, '#1a2a36'], [1, '#0a1218']])) + rect(180, 1000, 300, 300, '#1c2226', 40) + rect(600, 1000, 300, 300, '#1c2226', 40) + glow(540, 1200, 420, '#6ac8ff', 0.28);
    i += kerr(540, 1330, 0.84, { pose: 'sit', look: wave(t, 0.4) * 0.8, frown: 0.4, blink: blink(t, 1.2), noL: true, noR: true });
    i += silva(740, Y, S, { pose: 'sit', look: lerp(0, -0.7, on(t, 2.2, 0.3)), nod: 0.3 + wave(t, 0.7) * 0.25, frown: 0.8, worried: true, blink: blink(t, 0.7), noL: true, noR: true });
    i += noor(340, Y, S, { pose: 'sit', cut: true, look: lerp(-0.4, 0.15, on(t, 2.1, 0.4)), nod: wave(t, 0.7, 1) * 0.25, frown: lerp(0.4, 0.1, on(t, 2.2, 0.4)), blink: blink(t, 2.9), noL: true, noR: true });
    // руль, ручка над дверью и наручник
    i += `<path d="M206,884 H296" stroke="#0a0e12" stroke-width="20" stroke-linecap="round"/><path d="M210,882 H292" stroke="#5a6872" stroke-width="10" stroke-linecap="round"/>`;
    i += `<g filter="url(#soft)">` + arm(340, Y, S, { ...NOOR, pose: 'sit' }, -1, [ny[0] - 2, ny[1] + 70 + bob * 0.6]) + '</g>' + cuffs(ny[0] + 4, ny[1] + 46 + bob * 0.6, 262, 890, 0.95);
    const st = wave(t, 0.5) * 5; i += `<g transform="rotate(${st} 740 1262)"><ellipse cx="740" cy="1262" rx="128" ry="98" fill="none" stroke="#0c1014" stroke-width="26"/><ellipse cx="740" cy="1262" rx="128" ry="98" fill="none" stroke="#3a464e" stroke-width="6"/></g>` + `<g filter="url(#soft)">` + arm(740, Y, S, { ...SILVA, pose: 'sit', gloves: '#14161a' }, -1, [640, 1196 + st]) + arm(740, Y, S, { ...SILVA, pose: 'sit', gloves: '#14161a' }, 1, [842, 1196 - st]) + '</g>';
    // блики фонарей бегут по стеклу
    const sw = ((t * 0.7) % 1); i += `<path d="M${lerp(-300, 1200, sw)},700 l140,0 l-260,700 l-140,0 Z" fill="#ffe8b0" opacity="0.13"/>` + `<path d="M226,858 L420,842 L250,1236 L142,1236 Z" fill="#d8f0ff" opacity="0.07"/>`;
    c += `<g clip-path="url(#ws)">${i}</g><path d="M142,1236 L226,858 Q230,842 250,842 H830 Q850,842 854,858 L938,1236 Z" fill="none" stroke="#05080a" stroke-width="12"/>`;
    // капот, решётка, фары, номер
    c += `<path d="M84,1244 H996 Q1040,1290 1042,1400 H38 Q40,1290 84,1244 Z" fill="${V('#27323b', 0.25, 0.15)}" stroke="#0a0e12" stroke-width="5"/><path d="M300,1262 L250,1392 M780,1262 L830,1392" stroke="#0e151a" stroke-width="7"/>` + rect(30, 1396, 1020, 200, V('#1c252c', 0.15, 0.3), 26, 'stroke="#0a0e12" stroke-width="5"') + rect(300, 1420, 480, 88, '#070b0e', 12) + [0, 1, 2, 3].map((q) => rect(310, 1430 + q * 20, 460, 7, '#4a5a64', 3)).join('') + [-1, 1].map((d) => rect(540 + d * 380 - 88, 1420, 176, 76, '#fff8dc', 22) + glow(540 + d * 380, 1458, 330, '#fff0b8', 0.85)).join('') + rect(440, 1522, 200, 48, '#f0c83a', 6, 'stroke="#1a1a14" stroke-width="4"') + txt(540, 1557, 'MILE 22', 30, '#1a1a14', 1, 900, 1) + rect(60, 1580, 960, 46, '#0a0f12', 10) + [150, 930].map((x) => rect(x - 70, 1600, 140, 80, '#040608', 16)).join('');
    g += wrap(lerp(0.74, 1.06, k), 540, 1150, 540, lerp(1180, 1150, k) + bob, c);
    return { cam: {}, els: [g, grade('#90d0ff', 0.12), topShade(740, 0.66)] };
  },
};

run(shots);
