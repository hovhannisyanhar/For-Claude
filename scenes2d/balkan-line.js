// «Балканский рубеж» (2019) — 10 сцен в 2D-векторе. Имя плана = set сцены в videos/balkan-line/script.json.
// Режиссура и мизансцены (схемы кадров, слова-события) — videos/balkan-line/storyboard.md.
// Шаталов — чёрная кепка козырьком назад, усы и бородка, оливковая куртка с разгрузкой. Лица ниже y 720, ниже 1500 — только пол.
import { run, person, arm2d, handPath, setProportions, V, R, grad, glow, rnd, reseed, shade, lerp, clamp, wave, silFilter } from './core.js';

const PROPS = { head: 0.64, legs: 1.3, torso: 1.15, slim: 0.86, hand: 0.72 };
setProportions(PROPS);
const D = 4 / 30; // AUDIO_DELAY
const at = (w) => w + D; // секунда слова озвучки в клипе
const io = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const on = (t, w, d = 0.4) => io((t - at(w)) / d);
const blink = (t, ph = 0) => ((t + ph) % 3.7) < 0.13;
const box = 'x="-900" y="-900" width="2880" height="3720"';
const grade = (c, op) => `<rect ${box} fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;
const topShade = (h = 760, a = 0.5) => `<rect x="-900" y="-900" width="2880" height="${h + 900}" fill="${grad([[0, '#000', a], [0.6, '#000', a * 0.6], [1, '#000', 0]])}"/>`;
const shadow = (x, y, rx = 150, op = 0.35) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.12}" fill="#000" opacity="${op}"/>`;
const par = (dx, dy, svg) => `<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})">${svg}</g>`;
const rect = (x, y, w, h, f, rx = 0, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${e}/>`;
const txt = (x, y, s, size, c, op = 1, weight = 800, ls = 2) => `<text x="${x}" y="${y}" font-family="Montserrat, Manrope, sans-serif" font-weight="${weight}" font-size="${size}" letter-spacing="${ls}" fill="${c}" opacity="${op}" text-anchor="middle">${s}</text>`;
// камера: точка (fx, fy) сцены стоит в точке (sx, sy) экрана при зуме z
const camTo = (z, fx, fy, sx, sy) => ({ z, x: sx - 540 - z * (fx - 540), y: sy - 960 - z * (fy - 960) });

// ---------- персонажи ----------
const SHAT = { shirt: '#5d6a48', pants: '#2c3036', skin: '#dba67e', hair: '#1c1512', iris: '#4a5a4a', beard: false, moustache: true, goatee: true, backcap: '#1d2126', rig: '#39422c', frown: 0.45 };
const VERA = { shirt: '#4a4a3c', pants: '#2a2c2e', skin: '#d9a07c', hair: '#1a1210', iris: '#2a1a12', beard: false, longHair: true, peak: '#24262a', frown: 0.4, slim: 0.76, rig: '#33362a' };
const SLASH = { shirt: '#6a6a5c', pants: '#34363c', skin: '#e6b08c', hair: '#a8622e', iris: '#4a6a7a', beard: true, backcap: '#74767a', frown: 0.1, slim: 0.94, rig: '#4a4a38' };
const BEK = { shirt: '#2a2c30', pants: '#3a3c40', skin: '#d8a684', hair: '#6a5a50', iris: '#5a86a8', beard: false, shaved: true, stubble: true, frown: 0.5, rig: '#6a6440', slim: 0.92 };
const BARIA = { shirt: '#565e48', pants: '#33363a', skin: '#d2a080', hair: '#8a8884', iris: '#4a4a4a', beard: false, stubble: true, frown: 0.4, rig: '#3a4030' };
const GIREY = { shirt: '#5a6048', pants: '#2e3034', skin: '#c08a66', hair: '#15100e', iris: '#2a1a10', beard: true, frown: 0.3, rig: '#3c4230' };
const JASNA = { shirt: '#4a78a0', pants: '#3a4254', skin: '#f0c8aa', hair: '#6a4226', iris: '#5a4a30', beard: false, longHair: true, worried: true, frown: -0.35, slim: 0.74, collar: true };
const GIRL = { shirt: '#c88a8a', pants: '#5a4a5a', skin: '#f0caae', hair: '#7a4e2c', iris: '#4a3424', beard: false, longHair: true, worried: true, frown: -0.5, slim: 0.72, head: 0.85 };
const PRIS = { shirt: '#6c7078', pants: '#3c3e44', skin: '#c89474', hair: '#6e6a66', iris: '#3a3a3a', beard: true, frown: -0.5, zip: true };
const SOMOV = { shirt: '#5c6650', pants: '#5c6650', skin: '#dea888', hair: '#8e8a86', iris: '#4a4a4a', beard: false, frown: 0.9, tunic: '#d8b050', slim: 0.95 };
const BRIT = { shirt: '#7c7a58', pants: '#6a6848', skin: '#e0ac90', hair: '#9a948c', iris: '#5a7a8c', beard: false, frown: 0.5, beret: '#6e2230', tunic: '#a83a3a', bags: true, slim: 0.92 };
const CIV = [
  { shirt: '#8a7a5a', pants: '#4a4a50', skin: '#e0b090', hair: '#8a8078', beard: false, moustache: true, worried: true, frown: -0.3 },
  { shirt: '#6a4a5a', pants: '#3a3a44', skin: '#ecc4a4', hair: '#3a2a20', beard: false, longHair: true, worried: true, frown: -0.5, slim: 0.76 },
  { shirt: '#4a6a5a', pants: '#44403a', skin: '#d8a482', hair: '#2a201a', beard: false, worried: true, frown: -0.4 },
  { shirt: '#9a9488', pants: '#4a3a34', skin: '#e8bc9c', hair: '#c8c4bc', beard: false, longHair: true, worried: true, frown: -0.4, slim: 0.8 },
];

function geo(x, y, s, o = {}) {
  const p = { ...PROPS, ...o }, hs = s * p.head, hr = 90 * hs, pose = o.pose || 'stand';
  const legH = (pose === 'crouch' ? 90 : pose === 'sit' ? 0 : 210) * p.legs, ty = y - legH * s, top = ty - 210 * s * p.torso;
  return { hs, hr, top, ty, headY: top - hr * 0.8 + (o.nod || 0) * 6 * hs, sy: top + 38 * s };
}
function dress(x, y, s, o) {
  const { hs, hr, top, ty, headY } = geo(x, y, s, o), dk = shade(o.shirt, -0.35);
  let b = '', f = '';
  if (o.rig) { // куртка + разгрузка с подсумками, ремень
    b += `<path d="M${x - 46 * s},${top - 4 * s} L${x},${top + 48 * s} L${x + 46 * s},${top - 4 * s} L${x + 26 * s},${top - 12 * s} L${x},${top + 22 * s} L${x - 26 * s},${top - 12 * s} Z" fill="${shade(o.shirt, -0.18)}" stroke="${dk}" stroke-width="${2 * s}"/>`;
    b += `<path d="M${x - 84 * s},${top + 6 * s} L${x - 46 * s},${top} L${x - 40 * s},${top + 88 * s} L${x + 40 * s},${top + 88 * s} L${x + 46 * s},${top} L${x + 84 * s},${top + 6 * s} L${x + 92 * s},${ty - 40 * s} L${x - 92 * s},${ty - 40 * s} Z" fill="${V(o.rig, 0.14, 0.25)}" stroke="${shade(o.rig, -0.4)}" stroke-width="${2 * s}"/>`;
    [-66, -22, 22, 66].forEach((d) => b += rect(x + (d - 19) * s, ty - 118 * s, 38 * s, 66 * s, V(shade(o.rig, 0.1), 0.15, 0.25), 5 * s, `stroke="${shade(o.rig, -0.4)}" stroke-width="${2 * s}"`) + rect(x + (d - 19) * s, ty - 118 * s, 38 * s, 20 * s, shade(o.rig, -0.12), 5 * s));
    b += rect(x - 97 * s, ty - 26 * s, 194 * s, 20 * s, '#26241e') + rect(x - 14 * s, ty - 28 * s, 28 * s, 24 * s, '#8a8470', 3 * s);
  }
  if (o.zip) { b += `<path d="M${x},${top} L${x},${ty}" stroke="${dk}" stroke-width="${5 * s}"/><path d="M${x - 44 * s},${top - 6 * s} L${x - 6 * s},${top + 44 * s} L${x - 60 * s},${top + 34 * s} Z M${x + 44 * s},${top - 6 * s} L${x + 6 * s},${top + 44 * s} L${x + 60 * s},${top + 34 * s} Z" fill="${shade(o.shirt, -0.2)}"/>`; [-1, 1].forEach((d) => b += rect(x + d * 54 * s - 24 * s, ty - 84 * s, 48 * s, 46 * s, 'none', 5 * s, `stroke="${dk}" stroke-width="${3 * s}"`)); }
  if (o.collar) b += `<path d="M${x - 40 * s},${top - 4 * s} L${x},${top + 40 * s} L${x + 40 * s},${top - 4 * s} L${x + 56 * s},${top + 30 * s} L${x},${top + 62 * s} L${x - 56 * s},${top + 30 * s} Z" fill="${shade(o.shirt, 0.2)}"/><path d="M${x},${top + 60 * s} L${x},${ty}" stroke="${dk}" stroke-width="${3 * s}"/>`;
  if (o.tunic) { // китель: рубашка, галстук, погоны, пуговицы, планки
    b += `<path d="M${x - 34 * s},${top - 4 * s} L${x + 34 * s},${top - 4 * s} L${x},${top + 92 * s} Z" fill="#dcd8c4"/><path d="M${x - 8 * s},${top + 8 * s} L${x + 8 * s},${top + 8 * s} L${x + 9 * s},${top + 72 * s} L${x},${top + 86 * s} L${x - 9 * s},${top + 72 * s} Z" fill="#3a3a2c"/>`;
    [-1, 1].forEach((d) => { b += `<path d="M${x + d * 36 * s},${top - 6 * s} L${x + d * 64 * s},${top + 40 * s} L${x + d * 42 * s},${top + 48 * s} L${x},${top + 98 * s} Z" fill="${shade(o.shirt, -0.14)}"/>` + rect(x + d * 80 * s - 24 * s, top + 8 * s, 48 * s, 16 * s, o.tunic, 4 * s) + rect(x + d * 54 * s - 25 * s, top + 84 * s, 50 * s, 44 * s, 'none', 4 * s, `stroke="${dk}" stroke-width="${2.5 * s}"`); });
    ['#a83a3a', '#d8b050', '#4a6a9a'].forEach((c, i) => b += rect(x + (32 + i * 16) * s, top + 66 * s, 14 * s, 11 * s, c));
    for (let i = 0; i < 3; i++) b += `<circle cx="${x}" cy="${top + (118 + i * 36) * s}" r="${5 * s}" fill="#d8b050"/>`;
  }
  if (o.stubble) f += `<path d="M${x - hr * 0.88},${headY + hr * 0.25} Q${x - hr * 0.8},${headY + hr} ${x},${headY + hr} Q${x + hr * 0.8},${headY + hr} ${x + hr * 0.88},${headY + hr * 0.25} Q${x + hr * 0.5},${headY + hr * 0.52} ${x},${headY + hr * 0.46} Q${x - hr * 0.5},${headY + hr * 0.52} ${x - hr * 0.88},${headY + hr * 0.25} Z" fill="${o.hair}" opacity="0.32"/>`;
  if (o.goatee) f += `<path d="M${x - hr * 0.9},${headY + hr * 0.2} Q${x - hr * 0.82},${headY + hr} ${x},${headY + hr * 1.02} Q${x + hr * 0.82},${headY + hr} ${x + hr * 0.9},${headY + hr * 0.2} Q${x + hr * 0.62},${headY + hr * 0.72} ${x},${headY + hr * 0.74} Q${x - hr * 0.62},${headY + hr * 0.72} ${x - hr * 0.9},${headY + hr * 0.2} Z" fill="${o.hair}" opacity="0.6"/><path d="M${x - hr * 0.2},${headY + hr * 0.78} Q${x},${headY + hr * 0.7} ${x + hr * 0.2},${headY + hr * 0.78} L${x + hr * 0.12},${headY + hr * 1.06} Q${x},${headY + hr * 1.12} ${x - hr * 0.12},${headY + hr * 1.06} Z" fill="${o.hair}"/>`;
  if (o.bags) f += [-1, 1].map((d) => `<path d="M${x + d * 34 * hs - 16 * hs},${headY + 22 * hs} q${16 * hs},${12 * hs} ${32 * hs},0" stroke="${shade(o.skin, -0.28)}" stroke-width="${4 * hs}" fill="none"/><path d="M${x + d * 26 * hs},${headY + 34 * hs} q${d * 14 * hs},${10 * hs} ${d * 14 * hs},${26 * hs}" stroke="${shade(o.skin, -0.25)}" stroke-width="${3.5 * hs}" fill="none"/>`).join('');
  const dome = (c) => `<path d="M${x - hr * 1.04},${headY - hr * 0.28} Q${x - hr * 1.1},${headY - hr * 1.22} ${x},${headY - hr * 1.2} Q${x + hr * 1.1},${headY - hr * 1.22} ${x + hr * 1.04},${headY - hr * 0.28} Q${x},${headY - hr * 0.62} ${x - hr * 1.04},${headY - hr * 0.28} Z" fill="${V(c, 0.25, 0.25)}" stroke="${shade(c, -0.4)}" stroke-width="${2 * hs}"/>`;
  if (o.backcap) f += dome(o.backcap) + `<path d="M${x - hr * 0.36},${headY - hr * 0.5} Q${x},${headY - hr * 0.98} ${x + hr * 0.36},${headY - hr * 0.5} Q${x},${headY - hr * 0.6} ${x - hr * 0.36},${headY - hr * 0.5} Z" fill="${o.hair}"/><path d="M${x - hr * 0.42},${headY - hr * 0.47} Q${x},${headY - hr * 0.58} ${x + hr * 0.42},${headY - hr * 0.47}" stroke="${shade(o.backcap, 0.18)}" stroke-width="${10 * hs}" fill="none"/>`;
  if (o.peak) f += dome(o.peak) + `<path d="M${x - hr * 0.9},${headY - hr * 0.42} Q${x},${headY - hr * 0.84} ${x + hr * 0.9},${headY - hr * 0.42} Q${x + hr * 0.7},${headY - hr * 0.16} ${x},${headY - hr * 0.26} Q${x - hr * 0.7},${headY - hr * 0.16} ${x - hr * 0.9},${headY - hr * 0.42} Z" fill="${V(o.peak, 0.35, 0.1)}" stroke="${shade(o.peak, -0.4)}" stroke-width="${2 * hs}"/>`;
  if (o.beret) f += `<path d="M${x - hr * 1.02},${headY - hr * 0.34} Q${x - hr * 1.1},${headY - hr * 1.2} ${x},${headY - hr * 1.22} Q${x + hr * 1.5},${headY - hr * 1.2} ${x + hr * 1.42},${headY - hr * 0.34} Q${x + hr * 1.2},${headY - hr * 0.2} ${x + hr * 1.0},${headY - hr * 0.42} Q${x},${headY - hr * 0.62} ${x - hr * 1.02},${headY - hr * 0.34} Z" fill="${V(o.beret, 0.25, 0.25)}"/><path d="M${x - hr * 1.0},${headY - hr * 0.32} Q${x},${headY - hr * 0.62} ${x + hr * 1.0},${headY - hr * 0.38}" stroke="#1a1416" stroke-width="${9 * hs}" fill="none"/><circle cx="${x - hr * 0.42}" cy="${headY - hr * 0.72}" r="${hr * 0.13}" fill="#d8c070"/>`;
  if (o.phones) f += `<path d="M${x - hr * 1.02},${headY} Q${x - hr * 1.15},${headY - hr * 1.38} ${x},${headY - hr * 1.36} Q${x + hr * 1.15},${headY - hr * 1.38} ${x + hr * 1.02},${headY}" stroke="#14161a" stroke-width="${11 * hs}" fill="none"/>` + [-1, 1].map((d) => rect(x + d * hr * 1.04 - 17 * hs, headY - 28 * hs, 34 * hs, 62 * hs, V('#3a4048', 0.2, 0.3), 13 * hs)).join('') + `<path d="M${x - hr * 1.02},${headY + 26 * hs} Q${x - hr * 0.8},${headY + hr * 0.86} ${x - hr * 0.35},${headY + hr * 0.72}" stroke="#14161a" stroke-width="${5 * hs}" fill="none"/>`;
  return { b, f };
}
function arm(x, y, s, o, side, target, item, open) {
  const sl = o.slim ?? PROPS.slim, sy = geo(x, y, s, o).sy, sleeve = o.sleeve || o.shirt;
  return arm2d({ S: [x + side * 96 * s * sl, sy], target: target || [x + side * 106 * s * sl, sy + 226 * s], s, side, w: 50 * s * sl, sleeve, skin: o.skin, cuff: shade(sleeve, -0.2), elbowUp: o.elbowUp, id: o.id,
    hand: open ? (hx, hy) => openHand(hx, hy, s, o.skin) : undefined, item });
}
// фигура: тело ядра + одежда + детали головы + руки поверх; L/R — цели кистей, LH/RH — предметы, openL/openR — раскрытая ладонь
function figure(x, y, s, o) {
  const { b, f } = dress(x, y, s, o);
  const L = arm(x, y, s, o, -1, o.L, o.LH, o.openL), Rr = arm(x, y, s, o, 1, o.R, o.RH, o.openR);
  const g = (o.back || '') + person(x, y, s, { ...o, overlay: b, hideArm: 'both' }) + f + `<g filter="url(#soft)">${o.noL ? '' : L}${o.noR ? '' : Rr}</g>`;
  const w = o.dark ? `<g filter="${silFilter(o.dark)}">${g}</g>` : g;
  return o.rot ? `<g transform="rotate(${o.rot} ${o.rx ?? x} ${o.ry ?? y})">${w}</g>` : w;
}
const who = (base) => (x, y, s, o = {}) => figure(x, y, s, { ...base, ...o });
const shat = who(SHAT), vera = who(VERA), slash = who(SLASH), bek = who(BEK), baria = who(BARIA), girey = who(GIREY), jasna = who(JASNA), girl = who(GIRL), pris = who(PRIS);
const ak = (s, rot) => (hx, hy) => `<g transform="translate(${hx} ${hy}) rotate(${rot}) scale(${s})">${rect(-90, -12, 90, 24, '#4a3020', 6)}${rect(-10, -14, 100, 26, '#1c1e20', 5)}${rect(80, -8, 130, 10, '#26282a', 3)}${rect(70, -12, 60, 20, '#5a3a24', 5)}<path d="M36,10 Q44,60 74,82 L94,72 Q68,48 64,10 Z" fill="#2a2c2e"/>${rect(196, -22, 6, 16, '#26282a')}</g>`;
function openHand(x, y, s, skin) {
  let g = '';
  const fingers = [[-40, -8, 30, -62], [-20, -40, 34, -10], [0, -46, 38, 0], [20, -42, 35, 8], [36, -30, 28, 20]];
  fingers.forEach(([dx, dy, L, ang]) => {
    const a = (ang - 90) * Math.PI / 180, fx = x + dx * s * 0.7, fy = y + dy * s * 0.5;
    g += `<path d="M${fx},${fy} L${fx + Math.cos(a) * L * s},${fy + Math.sin(a) * L * s}" stroke="${shade(skin, -0.35)}" stroke-width="${15 * s}" stroke-linecap="round"/><path d="M${fx},${fy} L${fx + Math.cos(a) * L * s},${fy + Math.sin(a) * L * s}" stroke="${skin}" stroke-width="${11 * s}" stroke-linecap="round"/>`;
  });
  g += `<ellipse cx="${x}" cy="${y}" rx="${30 * s}" ry="${28 * s}" fill="${R(skin)}" stroke="${shade(skin, -0.35)}" stroke-width="${2.5 * s}"/>`;
  return g;
}

// ---------- фото-стикеры (кадры промо, без имён) ----------
const IMG = {}, SIZE = {};
for (const k of ['duo-cut', 'cover-cut']) {
  const b = await (await fetch(`/public/assets/balkan-line/${k}.png`)).blob();
  IMG[k] = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
  const im = new Image(); im.src = IMG[k]; await im.decode(); SIZE[k] = im.naturalHeight / im.naturalWidth;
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

// ---------- окружение ----------
function sky(c0, c1, c2) { return `<rect x="-600" y="-600" width="2280" height="3120" fill="${grad([[0, c0], [0.55, c1], [1, c2]])}"/>`; }
function clouds(t, y, c, op, n = 8, drift = 10, seed = 5, w = 1500) {
  reseed(seed); let g = '';
  for (let i = 0; i < n; i++) { const cx = ((rnd() * (w + 400) + t * drift * (0.6 + rnd())) % (w + 600)) - 500, cy = y + rnd() * 260, r = 90 + rnd() * 130; g += `<g opacity="${op * (0.6 + rnd() * 0.4)}" filter="url(#blur8)"><ellipse cx="${cx}" cy="${cy}" rx="${r * 1.8}" ry="${r * 0.42}" fill="${c}"/><ellipse cx="${cx + r * 0.4}" cy="${cy - r * 0.2}" rx="${r}" ry="${r * 0.4}" fill="${c}"/></g>`; }
  return g;
}
function mountains(y, h, c, seed, x0 = -900, x1 = 2000, step = 150) {
  reseed(seed); let d = `M${x0},${y + 900} L${x0},${y}`;
  for (let x = x0; x <= x1; x += step) d += ` L${x + step * 0.5},${y - h * (0.35 + rnd() * 0.65)} L${x + step},${y - h * rnd() * 0.3}`;
  return `<path d="${d} L${x1 + step},${y + 900} Z" fill="${c}"/>`;
}
function wheel(cx, cy, r) { return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${R('#1c1e20', 0.14, 0.2)}"/><circle cx="${cx}" cy="${cy}" r="${r * 0.55}" fill="${V('#4a5240', 0.2, 0.3)}"/><circle cx="${cx}" cy="${cy}" r="${r * 0.18}" fill="#22261e"/>`; }
// БТР-80 в профиль, нос вправо; (x, y) — середина низа, длина ≈ 760·s
function btr(x, y, s, bounce = 0) {
  const c = '#5a6446';
  let g = `<g transform="translate(${x} ${y}) scale(${s})"><g transform="translate(0 ${bounce})">`;
  g += `<path d="M-370,-90 L-360,-210 L-300,-250 L180,-250 L300,-196 L384,-140 L340,-70 L-340,-70 Z" fill="${V(c, 0.2, 0.32)}" stroke="#2a3020" stroke-width="4"/><path d="M-364,-160 L384,-142" stroke="#2e3424" stroke-width="4"/>`;
  g += `<path d="M20,-250 L44,-300 L140,-300 L168,-250 Z" fill="${V(c, 0.25, 0.25)}" stroke="#2a3020" stroke-width="4"/>` + rect(150, -288, 180, 13, '#2a2e24', 5);
  [-280, -180, -80].forEach((d) => g += rect(d, -226, 60, 40, shade(c, -0.15), 6, 'stroke="#2a3020" stroke-width="3"'));
  g += txt(-20, -116, 'KFOR', 42, '#eef0e6', 0.92, 800, 6) + `<circle cx="322" cy="-172" r="13" fill="#fff4c8"/>` + glow(322, -172, 130, '#fff0c0', 0.7) + '</g>';
  [-270, -110, 80, 240].forEach((d) => g += wheel(d, -48, 56));
  return g + '</g>';
}
// британская гусеничная машина, нос влево; длина ≈ 620·s
function scimitar(x, y, s, bounce = 0) {
  const c = '#7a7652';
  let g = `<g transform="translate(${x} ${y}) scale(${s})"><g transform="translate(0 ${bounce})"><path d="M-310,-120 L-210,-210 L270,-214 L300,-180 L300,-80 L-280,-80 Z" fill="${V(c, 0.2, 0.32)}" stroke="#38361f" stroke-width="4"/><path d="M-60,-212 L-30,-296 L140,-300 L190,-212 Z" fill="${V(c, 0.28, 0.25)}" stroke="#38361f" stroke-width="4"/>${rect(-290, -266, 240, 14, '#2e2c1e', 5)}`;
  g += txt(120, -112, 'KFOR', 42, '#eef0e6', 0.92, 800, 6) + `<circle cx="-262" cy="-150" r="12" fill="#fff4c8"/>` + glow(-262, -150, 120, '#fff0c0', 0.6) + '</g>';
  g += rect(-300, -88, 600, 88, '#1e1e1a', 44); [-230, -115, 0, 115, 230].forEach((d) => g += wheel(d, -42, 36));
  return g + '</g>';
}
function flag(x, y, w, h, t, kind, k = 1) { // флаг на древке, полотно вправо; k — раскрытие
  let g = rect(x - 4, y, 8, h * 2.38, '#c8c8c0', 4), n = 14;
  const cols = kind === 'ru' ? ['#f4f4f2', '#2f55b0', '#c8303a'] : ['#1f3f8c'];
  cols.forEach((c, i) => {
    const y0 = y + 6 + h * i / cols.length, y1 = y + 6 + h * (i + 1) / cols.length, wv = (j) => Math.sin(t * 6 - j * 0.55) * 9 * (j / n);
    let a = '', b = ''; for (let j = 0; j <= n; j++) { a += `${j ? 'L' : 'M'}${x + w * k * j / n},${y0 + wv(j)} `; b = `L${x + w * k * j / n},${y1 + wv(j)} ` + b; }
    g += `<path d="${a}${b}Z" fill="${c}"/>`;
  });
  if (kind === 'nato' && k > 0.6) { const cx = x + w * k * 0.5, cy = y + 6 + h / 2 + Math.sin(t * 6 - 3.8) * 4, r = h * 0.36; g += `<circle cx="${cx}" cy="${cy}" r="${r * 0.8}" fill="none" stroke="#fff" stroke-width="3"/><path d="M${cx},${cy - r * 1.2} L${cx + r * 0.2},${cy - r * 0.2} L${cx + r * 1.2},${cy} L${cx + r * 0.2},${cy + r * 0.2} L${cx},${cy + r * 1.2} L${cx - r * 0.2},${cy + r * 0.2} L${cx - r * 1.2},${cy} L${cx - r * 0.2},${cy - r * 0.2} Z" fill="#fff"/>`; }
  return g;
}
// терминал с вышкой; (x, y) — левый низ, ширина ≈ 900·s; lit — свет в окнах 0..1
function terminalB(x, y, s, wall, lit, t, sign = '#e8e4d4') {
  let g = `<g transform="translate(${x} ${y}) scale(${s})">` + rect(0, -190, 760, 190, V(wall, 0.12, 0.25)) + rect(-16, -206, 792, 24, shade(wall, 0.1));
  for (let i = 0; i < 12; i++) g += rect(24 + i * 61, -150, 44, 78, lit > 0 ? '#ffc878' : shade(wall, -0.45), 3, `opacity="${lit > 0 ? 0.35 + 0.5 * lit * (0.7 + 0.3 * wave(t, 0.4, i * 2)) : 1}"`);
  g += rect(330, -56, 100, 56, shade(wall, -0.5)) + (sign ? txt(380, -222, 'AERODROM PRIŠTINA', 38, sign, 0.9, 800, 4) : '');
  g += `<path d="M800,0 L812,-330 L872,-330 L884,0 Z" fill="${V(wall, 0.15, 0.3)}"/><path d="M776,-330 L792,-400 L892,-400 L908,-330 Z" fill="${lit > 0 ? '#ffd89a' : '#4a6470'}" stroke="${shade(wall, -0.3)}" stroke-width="6"/>` + rect(784, -416, 116, 18, shade(wall, 0.05)) + rect(840, -470, 5, 56, '#444');
  return g + '</g>';
}
function bulb(x, y, r, t) { const a = wave(t, 0.28) * 3; return `<g transform="rotate(${a} ${x} ${y - 900})"><path d="M${x},${y - 900} L${x},${y - 40}" stroke="#101214" stroke-width="6"/><path d="M${x - 90},${y} Q${x - 60},${y - 62} ${x},${y - 64} Q${x + 60},${y - 62} ${x + 90},${y} Z" fill="${V('#2e4a44', 0.25, 0.3)}"/>${glow(x, y + 14, r, '#ffdf9a', 0.75)}<ellipse cx="${x}" cy="${y + 4}" rx="52" ry="14" fill="#fff4cc"/></g>`; }
const crumple = (x, y, w, h, c, rot, inner = '') => `<g transform="translate(${x} ${y}) rotate(${rot})">${rect(-w / 2, -h / 2, w, h, c, 6, 'filter="url(#soft)"')}${inner}</g>`;
const STK = {
  duo: stk('duo-cut', 728, 1030, 536, 0.40, 1),
  trio: stk('cover-cut', 772, 1010, 440, 0.45, 3),
};

// небо и долина за дверью вертолёта (сцены 1 и 10): всё летит справа налево
function outside(t, y = 1180) {
  let g = sky('#5f8fae', '#a9cbd6', '#dfe9e2') + glow(820, 760, 340, '#fff6dc', 0.7);
  const run2 = (v, span, f) => par(-((t * v) % span), 0, f) + par(span - ((t * v) % span), 0, f);
  g += run2(40, 1500, mountains(y, 260, '#7f9fae', 5, 0, 1350));
  g += run2(90, 1500, mountains(y + 90, 200, '#5f8278', 9, 0, 1350));
  let field = rect(0, y + 110, 1500, 1500, V('#6f8a58', 0.1, 0.3)); reseed(4);
  for (let i = 0; i < 26; i++) field += `<ellipse cx="${130 + rnd() * 1240}" cy="${y + 150 + rnd() * 600}" rx="${40 + rnd() * 80}" ry="${10 + rnd() * 16}" fill="${rnd() < 0.5 ? '#567046' : '#a8a468'}" opacity="0.7"/>`;
  g += run2(230, 1500, field) + clouds(t, 640, '#ffffff', 0.55, 8, -260, 5);
  return g;
}

// ================= ПЛАНЫ =================
const shots = {
  // 1. ХУК. Слои: небо в проёме (x 430–985, y 600–1490) → пленный на пороге (700, 1484) → стенка кабины с проёмом → Шаталов (285, 1540).
  heli(t, T) {
    const heard = on(t, 1.35, 0.45), rel = on(t, 3.3, 0.22), fall = clamp((t - at(3.38)) / 1.0), end = on(t, 4.45, 0.5);
    const px = 712, py = 1484, ps = 1.14, pg = geo(px, py, ps, PRIS);
    let g = outside(t) + rect(400, 590, 620, 230, grad([[0, '#0c1a22', 0.6], [1, '#0c1a22', 0]]));
    if (fall < 1) {
      const k = fall * fall, sc = 1 - 0.86 * io(fall), sway = wave(t, 1.1) * 1.5 * (1 - fall);
      const p = pris(px, py, ps, { look: -0.8, frown: -0.7, worried: true, L: [px - 26, pg.sy + 150], R: [px + 22, pg.sy + 146], noR: false,
        lookUp: 0.2 });
      const rope = `<g transform="translate(${px} ${pg.sy + 148})"><path d="M-46,-14 L42,-16 M-46,0 L42,-2 M-46,13 L42,11" stroke="#c8b48a" stroke-width="9" stroke-linecap="round"/></g>`;
      g += `<g transform="translate(${px + 90 * k} ${1200 + 1000 * k}) rotate(${sway + 150 * k}) scale(${sc}) translate(${-px} -1200)">${p}${rope}</g>`;
    }
    // стенка кабины с проёмом
    let w = `<path fill-rule="evenodd" d="M-900,-900 H1980 V2820 H-900 Z M430,650 Q430,600 480,600 H935 Q985,600 985,650 V1490 H430 Z" fill="${V('#4c5a50', 0.12, 0.45)}"/>`;
    w += `<path d="M430,1490 V650 Q430,600 480,600 H935 Q985,600 985,650 V1490" fill="none" stroke="#2c362f" stroke-width="22"/><path d="M416,1490 V650" stroke="#8fa69a" stroke-width="5" opacity="0.6"/>`;
    for (let i = 0; i < 9; i++) w += `<circle cx="400" cy="${660 + i * 95}" r="6" fill="#2a332d"/><circle cx="1014" cy="${660 + i * 95}" r="6" fill="#2a332d"/>`;
    for (let i = -3; i < 3; i++) w += rect(i * 130 + 20, -200, 12, 1700, '#38443c', 0, 'opacity="0.6"');
    w += rect(-900, 1490, 2880, 1200, V('#3a3f3c', 0.1, 0.5)) + rect(430, 1486, 555, 16, '#d8b23a'); for (let i = 0; i < 9; i++) w += `<path d="M${438 + i * 62},1502 l26,-16 h22 l-26,16 Z" fill="#1c1c1a"/>`;
    // рация с лампой
    const lamp = t > at(0.95) && t < at(1.9) ? 0.5 + 0.5 * wave(t, 4) : 0.15;
    w += rect(40, 830, 104, 150, V('#2a302c', 0.15, 0.3), 10) + rect(56, 850, 72, 34, '#16201a', 5) + `<circle cx="70" cy="915" r="10" fill="#ff4a38" opacity="${0.4 + 0.6 * lamp}"/>` + glow(70, 915, 90, '#ff4a38', 0.7 * lamp) + `<path d="M92,980 Q100,1060 190,980" stroke="#14161a" stroke-width="7" fill="none"/>`;
    g += w;
    const x = 285, y = 1545, s = 1.24, q = geo(x, y, s, SHAT);
    const collar = [px - 62, pg.sy + 18];
    const R1 = handPath(t, [[0, collar], [at(3.3), [px - 110, pg.sy - 22], { dur: 0.35 }], [at(4.3), [x + 128, q.sy + 262], { dur: 0.55 }]]);
    const L1 = handPath(t, [[0, [x - q.hr * 1.12, q.headY + 26]], [at(1.35), [x - 122, q.sy + 268], { dur: 0.6 }]]);
    g += shadow(x, y - 6, 170, 0.4) + shat(x, y, s, { phones: true, look: lerp(lerp(-0.2, 1, heard), 0, end), frown: lerp(0.5, 0.15, end), blink: blink(t, 1.6), L: L1, R: R1, openR: t > at(3.34) && t < at(4.4), rot: wave(t, 0.5) * 0.6 });
    // тень лопастей и ветер
    g += `<rect ${box} fill="#000" opacity="${0.05 + 0.05 * wave(t, 5)}"/>`;
    reseed(8); for (let i = 0; i < 10; i++) { const k = (t * 1.6 + rnd()) % 1, yy = 700 + rnd() * 700; g += `<path d="M${1000 - k * 600},${yy} h-${60 + rnd() * 70}" stroke="#fff" stroke-width="3" opacity="${0.35 * (1 - k)}"/>`; }
    const z = lerp(1.0, 1.13, io(t / T));
    return { cam: camTo(z, 540, 1040, lerp(540, 510, io(t / T)), 1040), els: [g, grade('#a0c8d0', 0.14), topShade(760, 0.5)] };
  },

  // 2. Кабинет: окно (150–470), карта (560–1010) → генерал за столом (760, сиденье 1370) → стол 1290–1540 → Шаталов в рост слева (265, 1560).
  office(t, T) {
    let g = rect(-900, -900, 2880, 3720, V('#5e6a58', 0.1, 0.3)) + rect(-900, 1130, 2880, 24, '#3a2e22') + rect(-900, 1154, 2880, 340, V('#5a4632', 0.1, 0.25)) + rect(-900, 1494, 2880, 1300, V('#4a3a2c', 0.12, 0.4));
    for (let i = -6; i < 14; i++) g += rect(i * 120, 1154, 5, 340, '#3e3022');
    g += rect(90, 640, 330, 440, '#3a2e22', 6) + rect(108, 658, 294, 404, V('#cfe0e4', 0.1, 0.1)) + rect(250, 658, 12, 404, '#3a2e22') + glow(250, 860, 420, '#e8f4ff', 0.45);
    for (let i = 0; i < 13; i++) g += rect(100, 664 + i * 31, 310, 11, '#e4e0cc', 2, 'opacity="0.75"');
    g += rect(560, 700, 430, 300, '#c8b88e', 4, 'stroke="#3a2e22" stroke-width="12"') + `<path d="M600,820 Q680,730 760,790 T930,770 L950,900 Q850,960 760,920 T610,940 Z" fill="#8a9a6a" opacity="0.8"/><path d="M640,900 Q740,830 900,880" stroke="#a83a3a" stroke-width="6" stroke-dasharray="16 10" fill="none"/>`;
    const gx = 765, gy = 1390, gs = 1.2, q = geo(gx, gy, gs, { ...SOMOV, pose: 'sit' });
    const hit = clamp((t - at(2.63)) / 0.12), shake = hit > 0 ? Math.exp(-(t - at(2.63)) * 7) * Math.sin((t - at(2.63)) * 40) * 7 : 0;
    g += rect(gx - 135, q.top - 20, 270, 420, V('#3a2420', 0.2, 0.3), 40);
    const stamp = (hx, hy) => rect(hx - 13, hy - 10, 26, 44, '#5a2a1e', 8) + rect(hx - 32, hy + 30, 64, 24, '#2a1a16', 5);
    const RG = handPath(t, [[0, [gx + 70, 1262]], [at(1.95), [gx + 62, q.sy + 10], { dur: 0.5 }], [at(2.47), [gx + 20, 1258], { dur: 0.17 }]]);
    g += figure(gx, gy, gs, { ...SOMOV, pose: 'sit', look: lerp(-0.8, -0.1, on(t, 1.9)), frown: 1, nod: hit * 1.4 - 0.2, blink: blink(t, 0.4), L: [gx - 90, 1270], R: RG, RH: stamp });
    // стол
    g += par(0, shake, `<path d="M470,1286 H1070 L1110,1336 H430 Z" fill="${V('#7a5434', 0.2, 0.1)}"/>` + rect(446, 1336, 648, 214, V('#5e3e26', 0.12, 0.35), 4) + rect(480, 1366, 270, 150, 'none', 4, 'stroke="#432b1a" stroke-width="6"') + rect(790, 1366, 270, 150, 'none', 4, 'stroke="#432b1a" stroke-width="6"') + `<path d="M700,1296 H850 L862,1326 H690 Z" fill="#f0ead8"/>` + (hit > 0 ? `<g transform="translate(786 1313) scale(1 .5)">${rect(-62, -16, 124, 34, 'none', 4, 'stroke="#c02a2a" stroke-width="5"')}</g>` : ''));
    const x = 268, y = 1575, s = 1.25, p = geo(x, y, s, SHAT), up = on(t, 0.55, 0.5) * (1 - on(t, 2.4, 0.5));
    const sh = [lerp(130, 196, up), lerp(280, 120, up)];
    g += shadow(x, y - 6, 170) + shat(x, y, s, { look: lerp(0.8, 0.1, up), frown: lerp(0.3, -0.35, up), blink: blink(t, 2.2), nod: wave(t, 0.4) * 0.6 - up * 0.8, L: [x - sh[0] * 0.98, p.sy + sh[1]], R: [x + sh[0] * 0.98, p.sy + sh[1]], openL: up > 0.5, openR: up > 0.5 });
    // пять личных дел вылетают со стола на камеру
    const MEN = [SHAT, VERA, SLASH, BEK, BARIA];
    MEN.forEach((m, i) => {
      const k = clamp((t - at(2.66) - i * 0.12) / 1.5); if (k <= 0 || k >= 1) return;
      const e = 1 - Math.pow(1 - k, 1.7), X = lerp(770, [60, 1120, 330, 980, 620][i], e), Y = lerp(1290, [1330, 1150, 1450, 1520, 1360][i], e) - Math.sin(k * Math.PI) * 90, S = lerp(0.35, 1.15, e);
      g += `<g transform="translate(${X} ${Y}) rotate(${(i % 2 ? 1 : -1) * k * 60}) scale(${S})" opacity="${clamp((1 - k) * 4)}">${rect(-85, -110, 170, 220, '#d8c79a', 6, 'filter="url(#soft)"')}${rect(-68, -92, 78, 96, '#f4f0e2')}<ellipse cx="-29" cy="-42" rx="20" ry="24" fill="${m.skin}"/><path d="M-54,4 Q-29,-32 -4,4 Z" fill="${m.shirt}"/><path d="M-52,-50 Q-29,-86 -6,-50 Z" fill="${m.backcap || m.peak || m.hair}"/>${rect(20, -84, 50, 8, '#8a7a5a')}${rect(20, -64, 50, 8, '#8a7a5a')}${rect(20, -44, 40, 8, '#8a7a5a')}<g transform="rotate(-14)">${rect(-72, 28, 146, 42, 'none', 5, 'stroke="#c02a2a" stroke-width="6"')}${txt(1, 59, 'УВОЛЕН', 27, '#c02a2a', 1, 900, 1)}</g></g>`;
    });
    const k = io(t / T);
    return { cam: camTo(lerp(1.0, 1.07, k), lerp(515, 545, k), 1060, 540, 1060), els: [g, grade('#ffe0b0', 0.1), topShade(740, 0.55)] };
  },

  // 3. Ночная улица одним проездом. Мир 0–2500: клуб (Вера x 470, гость x 850) → бар-витрина 1130–1790 (Слащёв x 1450 за стойкой) → фонарь, Шаталов x 2200.
  // Тротуар y 1510 — одна линия для всех.
  exiles(t, T) {
    const cx = lerp(lerp(560, 1450, io((t - at(2.05)) / 0.95)), 2190, io((t - at(3.95)) / 1.0)) + wave(t, 0.12) * 14;
    const z = lerp(1.0, 1.16, io((t - at(4.8)) / 1.4));
    let g = par(cx - 540, 0, sky('#0a0c1c', '#1a1a38', '#3a3058')) + par(cx * 0.6 - 300, 0, (() => { reseed(6); let c = ''; for (let i = 0; i < 26; i++) { const w = 70 + rnd() * 90, h = 160 + rnd() * 340, x = -500 + i * 105; c += rect(x, 1200 - h, w, h + 100, '#191a30'); for (let j = 0; j < 5; j++) if (rnd() < 0.5) c += rect(x + 12 + rnd() * (w - 30), 1210 - h + rnd() * h * 0.7, 12, 16, '#e8b060', 0, 'opacity="0.6"'); } return c; })());
    // клуб
    g += rect(-300, 700, 1330, 812, V('#4a2438', 0.1, 0.35)); for (let r = 0; r < 20; r++) g += `<path d="M-300,${740 + r * 40} H1030" stroke="#341828" stroke-width="3"/>`;
    const fl = 0.85 + 0.15 * wave(t, 1.7);
    g += rect(330, 880, 280, 632, '#1a0a14', 8) + rect(350, 900, 240, 612, V('#7a1c40', 0.15, 0.3), 6) + `<circle cx="566" cy="1230" r="10" fill="#e8c070"/>`;
    g += glow(700, 850, 420, '#ff4a90', 0.5 * fl) + `<g opacity="${fl}">` + rect(655, 760, 260, 120, '#240a1a', 16, 'stroke="#ff6aa8" stroke-width="7"') + txt(785, 842, 'CLUB', 66, '#ffc0dc', 1, 900, 8) + `<path d="M740,930 Q765,905 785,922 Q805,905 830,930 Q785,975 740,930 Z M740,930 Q785,938 830,930" fill="#ff4a78" stroke="#ffb0c8" stroke-width="4"/></g>`;
    // бар
    g += rect(1080, 700, 760, 812, V('#3a4a48', 0.1, 0.35)) + rect(1130, 860, 660, 652, V('#8a5a2a', 0.2, 0.35));
    g += rect(1200, 730, 420, 96, '#1c2422', 12) + txt(1410, 800, 'BAR', 74, '#ffd890', 1, 900, 18) + glow(1410, 780, 300, '#ffb850', 0.4);
    for (let r = 0; r < 2; r++) { g += rect(1160, 1000 + r * 120, 600, 12, '#4a2c14'); for (let i = 0; i < 12; i++) if (i < 4 || i > 7) g += rect(1174 + i * 49, 940 + r * 120, 24, 60, ['#3a6a4a', '#7a3a2a', '#c89a4a'][i % 3], 7) + rect(1181 + i * 49, 922 + r * 120, 10, 22, '#2a3a2a', 3); }
    g += rect(1650, 1262, 0, 0, '#000');
    const sx = 1450, sy0 = 1410, ss = 1.2, q = geo(sx, sy0, ss, { ...SLASH, pose: 'sit' }), glassH = (hx, hy) => `<path d="M${hx - 24},${hy - 62} L${hx + 24},${hy - 62} L${hx + 18},${hy + 14} L${hx - 18},${hy + 14} Z" fill="#e8f0f0" opacity="0.45"/><path d="M${hx - 21},${hy - 28} L${hx + 21},${hy - 28} L${hx + 18},${hy + 12} L${hx - 18},${hy + 12} Z" fill="#e0a030" opacity="0.9"/>`;
    const drink = handPath(t, [[0, [sx + 120, 1262]], [at(2.75), [sx + 62, q.headY + 84], { dur: 0.5 }], [at(3.95), [sx + 120, 1262], { dur: 0.45 }]]);
    g += slash(sx, sy0, ss, { pose: 'sit', look: wave(t, 0.25) * 0.5, blink: blink(t, 0.2) || (t > at(3.2) && t < at(3.9)), nod: wave(t, 0.4) * 0.8, L: [sx - 100, 1270], R: drink, RH: glassH });
    g += rect(1130, 1282, 660, 26, V('#a8703a', 0.25, 0.1), 5) + rect(1140, 1308, 640, 204, V('#6a4222', 0.12, 0.35)); for (let i = 0; i < 7; i++) g += rect(1160 + i * 88, 1330, 70, 160, 'none', 5, 'stroke="#4a2c14" stroke-width="5"');
    [1200, 1236, 1700, 1738].forEach((x, i) => g += rect(x, 1236 - (i % 2) * 10, 24, 48 + (i % 2) * 10, '#4a7a5a', 6, 'opacity="0.85"'));
    g += rect(1116, 846, 688, 18, '#26302e') + rect(1116, 846, 18, 668, '#26302e') + rect(1786, 846, 18, 668, '#26302e');
    // забор с афишей и фонарь
    g += rect(1840, 800, 1300, 712, V('#2e3a48', 0.08, 0.35)); for (let i = 0; i < 16; i++) g += rect(1850 + i * 82, 800, 4, 712, '#222c38');
    g += crumple(1970, 1080, 150, 210, '#b8b09a', -3, txt(0, -60, 'KINO', 34, '#5a5040', 1, 900) + rect(-52, -40, 104, 86, '#8a8272') + txt(0, 82, 'kinoplot.film', 16, '#5a5040', 0.9, 700, 0));
    g += rect(2412, 760, 16, 752, '#15191f') + `<path d="M2420,764 Q2420,720 2350,720" stroke="#15191f" stroke-width="14" fill="none"/>` + rect(2306, 712, 70, 22, '#20262e', 8) + `<path d="M2310,734 L2030,1512 L2520,1512 L2372,734 Z" fill="${grad([[0, '#ffe0a0', 0.4], [1, '#ffe0a0', 0.03]])}"/>` + glow(2340, 740, 130, '#ffe8b8', 0.9);
    // тротуар
    g += rect(-600, 1510, 4000, 1200, V('#3c3a48', 0.1, 0.5)); for (let i = 0; i < 24; i++) g += `<path d="M${-500 + i * 160},1512 l-60,300" stroke="#2c2a38" stroke-width="4"/>`;
    g += `<ellipse cx="780" cy="1620" rx="260" ry="26" fill="#ff5a98" opacity="0.22"/><ellipse cx="1450" cy="1630" rx="300" ry="26" fill="#ffb850" opacity="0.22"/>`;
    // гость и Вера
    const stop = on(t, 1.35, 0.4), gx = lerp(790, 905, io((t - at(1.65)) / 0.7)), gq = geo(gx, 1528, 1.1, CIV[0]);
    g += shadow(gx, 1526, 130) + figure(gx, 1528, 1.1, { ...CIV[0], look: -0.8, zip: true, step: wave(t, 1.1) * 0.6, L: [gx - 100, gq.sy + 242], R: [gx + 102, gq.sy + 242] });
    const vq = geo(480, 1532, 1.2, VERA);
    g += shadow(480, 1530, 140) + vera(480, 1532, 1.2, { shirt: '#26262c', rig: null, zip: true, look: lerp(-0.2, 0.8, on(t, 0.8)), frown: lerp(0.3, 0.8, stop), blink: blink(t, 1), R: handPath(t, [[0, [574, vq.sy + 262]], [at(1.3), [728, vq.sy + 34], { dur: 0.45 }]]), openR: t > at(1.5), L: [480 - 98, vq.sy + 262] });
    // Шаталов с паспортом
    const x = 2190, y = 1535, s = 1.22, p = geo(x, y, s, SHAT), show = on(t, 5.05, 0.5);
    const pass = (hx, hy) => `<g transform="translate(${hx - 52} ${hy - 44}) rotate(${lerp(-4, 2, show)}) scale(${lerp(0.9, 1.35, show)})">${rect(-76, -52, 152, 104, '#1c3a6a', 6, 'filter="url(#soft)"')}${rect(-70, -47, 140, 94, '#ece6d2', 4)}${rect(-62, -36, 46, 58, '#b8c4c8')}<ellipse cx="-39" cy="-10" rx="12" ry="15" fill="${SHAT.skin}"/><path d="M-53,-14 Q-39,-36 -25,-14 Z" fill="#1c1512"/><path d="M-46,-3 h14" stroke="#1c1512" stroke-width="4"/><path d="M-58,22 Q-39,0 -20,22 Z" fill="#5a4a3a"/>${txt(26, -14, 'RADE', 20, '#1a2a4a', 1, 900, 0)}${txt(26, 8, 'TOMIĆ', 20, '#1a2a4a', 1, 900, 0)}${rect(-60, 32, 120, 5, '#8a8470')}</g>`;
    g += shadow(x, y - 4, 160) + shat(x, y, s, { shirt: '#6a5440', rig: null, zip: true, look: t > at(4.95) ? lerp(-0.9, 0, on(t, 5.0)) : -0.9 + 1.7 * on(t, 4.45, 0.3), frown: 0.35, blink: blink(t, 2.4), L: [x - 112, p.sy + 262], R: [lerp(x + 60, x + 118, show), lerp(p.sy + 178, p.sy + 160, show)], RH: pass });
    return { cam: camTo(z, cx, 1060, lerp(540, 520, io((t - at(4.8)) / 1.4)), 1060), els: [g, grade('#8060c0', 0.12), topShade(740, 0.5)] };
  },

  // 4. Склад ночью: стена с ящиками → стикер двоих и Бек (270) за столом → стол: столешница 1235–1420, перед до 1700 → лампа сверху.
  deal(t, T) {
    const k = io(t / T);
    let g = rect(-900, -900, 2880, 3720, V('#22302e', 0.1, 0.4)); for (let i = -4; i < 12; i++) g += rect(i * 130, -200, 8, 1600, '#1a2523');
    [[-40, 1230, 230], [840, 1230, 210], [900, 1040, 170]].forEach(([x, y, w]) => g += rect(x, y - w * 0.8, w, w * 0.8, V('#4a4a30', 0.12, 0.35), 4, 'stroke="#262818" stroke-width="6"') + `<path d="M${x},${y - w * 0.4} h${w}" stroke="#262818" stroke-width="5"/>`);
    g += rect(-900, 1230, 2880, 1600, V('#1a2220', 0.05, 0.4)) + bulb(400, 690, 260, t) + `<path transform="rotate(${wave(t, 0.28) * 3} 400 -210)" d="M330,700 L470,700 L900,1500 L-100,1500 Z" fill="${grad([[0, '#ffe0a0', 0.28], [1, '#ffe0a0', 0.02]])}"/>` + sticker(STK.duo, t, 0);
    const x = 292, y = 1640, s = 1.32, q = geo(x, y, s, BEK), pin = [560, 1296];
    const fl = (hx, hy) => `<path d="M${hx - 4},${hy + 34} L${hx + 4},${hy - 84}" stroke="#e8e4d4" stroke-width="7" stroke-linecap="round"/><path d="M${hx + 4},${hy - 84} L${hx + 78},${hy - 62} L${hx},${hy - 40} Z" fill="#e0483a"/>`;
    const set = t > at(2.62), book = on(t, 3.55, 0.45);
    const Rr = handPath(t, [[0, [x + 118, q.sy + 210]], [at(1.85), [pin[0] - 6, pin[1] - 38], { dur: 0.7, arc: 0.25 }], [at(2.7), [x + 150, q.sy + 230], { dur: 0.5 }]]);
    const Lr = handPath(t, [[0, [x - 96, 1262]], [at(3.45), [x - 20, 1330], { dur: 0.45 }]]);
    // тело Бека — за столом, кисти — над столом
    const body = bek(x, y, s, { look: lerp(0.9, 0.35, on(t, 1.8)), frown: 0.6, blink: blink(t, 0.7), nod: wave(t, 0.45) * 0.7, noL: true, noR: true });
    let tb = `<path d="M110,1236 H980 L1090,1424 H10 Z" fill="${V('#7a5c3a', 0.2, 0.15)}"/>` + rect(10, 1424, 1080, 900, V('#4e3a24', 0.1, 0.4)); for (let i = 0; i < 9; i++) tb += rect(24 + i * 120, 1436, 108, 860, 'none', 3, 'stroke="#35261a" stroke-width="5"');
    tb += `<path d="M250,1250 H900 L960,1408 H190 Z" fill="${V('#d8cfae', 0.1, 0.12)}"/><path d="M280,1300 Q400,1262 520,1290 T900,1276" stroke="#8a9a70" stroke-width="14" fill="none" opacity="0.7"/><path d="M230,1380 Q420,1330 620,1370 T930,1350" stroke="#6a8aa0" stroke-width="8" fill="none" opacity="0.8"/><path d="M470,1330 L700,1296" stroke="#3a3a34" stroke-width="16"/><path d="M480,1328 L690,1297" stroke="#f4f0e0" stroke-width="3" stroke-dasharray="14 10"/>` + txt(790, 1332, 'SLATINA', 28, '#3a3a34', 0.9, 900, 3);
    tb += `<ellipse cx="565" cy="1318" rx="${92 + 8 * wave(t, 0.8)}" ry="30" fill="none" stroke="#e0483a" stroke-width="7" opacity="${on(t, 2.45, 0.3)}"/>`;
    if (set) tb += fl(pin[0] - 6, pin[1] - 12);
    const books = (hx, hy, n) => { let b = ''; for (let i = 0; i < n; i++) b += `<g transform="translate(${hx + 22 + i * 50 * book} ${hy + 14 + i * 5 * book}) rotate(${-14 + i * 12 * book})">${rect(-34, -44, 68, 88, V('#a82430', 0.2, 0.2), 5, 'filter="url(#soft)"')}<circle cx="0" cy="-8" r="13" fill="none" stroke="#e8c060" stroke-width="4"/>${rect(-18, 16, 36, 5, '#e8c060')}</g>`; return b; };
    if (t > at(3.4)) tb += books(Lr[0] + 60, Lr[1] + 10, 5);
    g += body + tb + `<g filter="url(#soft)">` + arm(x, y, s, BEK, -1, Lr) + arm(x, y, s, BEK, 1, Rr, set ? null : fl) + '</g>';
    return { cam: camTo(lerp(1.0, 1.14, k), 540, lerp(1000, 1120, k), 540, lerp(1040, 1030, k)), els: [g, grade('#ffd080', 0.12), topShade(740, 0.45)] };
  },

  // 5. Деталь сверху: стол, фото отряда (центр 540, 1040; 800×640), пятеро в рост на фоне вертолёта; рука с маркером из правого нижнего угла.
  photo(t, T) {
    let g = rect(-900, -900, 2880, 3720, V('#6a4c30', 0.05, 0.25)); reseed(3); for (let i = 0; i < 30; i++) g += `<path d="M-900,${-300 + i * 90 + rnd() * 30} Q500,${-310 + i * 90 + rnd() * 60} 1980,${-300 + i * 90}" stroke="#4e3620" stroke-width="${3 + rnd() * 5}" fill="none" opacity="0.5"/>`;
    g += crumple(170, 1440, 520, 420, '#d0c6a2', 14, `<path d="M-200,-60 Q-60,-140 60,-40 T220,-60" stroke="#7a9068" stroke-width="12" fill="none"/><path d="M-220,90 Q0,20 220,110" stroke="#6a8aa0" stroke-width="8" fill="none"/>`) + crumple(930, 640, 260, 340, '#e4dcc4', -12, [0, 1, 2, 3, 4, 5].map((i) => rect(-100, -120 + i * 40, 180 - (i % 3) * 30, 7, '#8a8270')).join(''));
    g += `<circle cx="905" cy="1400" r="86" fill="${R('#3a4a44', 0.2, 0.3)}"/><circle cx="905" cy="1400" r="66" fill="#2a1408"/><path d="M860,1390 q30,-26 70,-8" stroke="#fff" stroke-width="5" opacity="0.25" fill="none"/>`;
    const fy = 1318;
    let ph = rect(120, 700, 840, 700, '#f2ecdc', 6, 'filter="url(#soft)"') + `<defs><clipPath id="phc">${rect(148, 728, 784, 610, '#fff', 0)}</clipPath></defs>`;
    let inn = rect(148, 728, 784, 610, V('#a8c4cc', 0.15, 0.1)) + mountains(1130, 170, '#7a968e', 12, 100, 1000, 120) + rect(148, 1130, 784, 220, V('#8a9464', 0.1, 0.25));
    inn += `<path d="M250,960 Q230,880 360,870 L700,874 Q800,880 815,960 Q815,1080 700,1092 L340,1092 Q250,1080 250,960 Z" fill="${V('#56634a', 0.15, 0.3)}"/>` + rect(440, 900, 160, 170, '#2a3228', 8) + `<path d="M272,950 Q280,896 372,894 L372,960 Z" fill="#5a7a84"/>` + rect(160, 842, 760, 10, '#3a4236', 5) + rect(520, 846, 40, 30, '#3a4236');
    [[GIREY, 238], [VERA, 386], [SHAT, 540], [BEK, 694], [SLASH, 842]].forEach(([m, x], i) => { const s = i === 2 ? 0.74 : 0.62; inn += figure(x, fy + (i % 2) * -6, s, { ...m, id: 'ph' + i, smile: i !== 2, frown: 0, look: 0 }); });
    ph += `<g clip-path="url(#phc)">${inn}${rect(148, 728, 784, 610, '#e8b870', 0, 'opacity="0.16"')}</g>` + txt(540, 1380, 'БОСНИЯ, 1995', 30, '#4a4238', 0.85, 700, 4);
    const c = [540, geo(540, fy, 0.74, SHAT).headY], r = 74, a = clamp((t - at(0.72)) / 0.22), b = clamp((t - at(1.05)) / 0.24);
    const seg = (x0, y0, x1, y1, k) => k > 0 ? `<path d="M${x0},${y0} L${lerp(x0, x1, k)},${lerp(y0, y1, k)}" stroke="#d8242c" stroke-width="17" stroke-linecap="round" opacity="0.92"/>` : '';
    ph += seg(c[0] - r, c[1] - r, c[0] + r, c[1] + r, a) + seg(c[0] + r, c[1] - r, c[0] - r, c[1] + r, b);
    g += `<g transform="rotate(-3 540 1040)">${ph}</g>`;
    const tip = a < 1 ? [lerp(c[0] - r, c[0] + r, a), lerp(c[1] - r, c[1] + r, a)] : t < at(1.05) ? [lerp(c[0] + r, c[0] + r, 1), lerp(c[1] + r, c[1] - r, io((t - at(0.94)) / 0.11))] : [lerp(c[0] + r, c[0] - r, b), lerp(c[1] - r, c[1] + r, b)];
    const inK = io(t / at(0.7)), out = io((t - at(1.5)) / 0.8), hand = [lerp(lerp(1250, tip[0] + 74, inK), 1330, out), lerp(lerp(1650, tip[1] + 96, inK), 1760, out)];
    g += arm2d({ S: [1290, 2080], target: hand, s: 2.5, side: 1, sleeve: '#4a4c40', skin: BEK.skin, L1: 640, L2: 640, w: 150, r: 60, id: 'big', item: (hx, hy) => `<path d="M${hx - 66},${hy - 88} L${hx + 40},${hy + 52}" stroke="#1c1c20" stroke-width="32" stroke-linecap="round"/><path d="M${hx - 74},${hy - 96} L${hx - 52},${hy - 68}" stroke="#d8242c" stroke-width="20" stroke-linecap="round"/><ellipse cx="${hx - 14}" cy="${hy + 2}" rx="30" ry="20" fill="${BEK.skin}" stroke="${shade(BEK.skin, -0.35)}" stroke-width="4" transform="rotate(40 ${hx - 14} ${hy + 2})"/>` });
    g += glow(540, 1000, 900, '#ffe0a0', 0.22);
    const k = io(t / T), z = lerp(1.0, 1.32, k);
    return { cam: camTo(z, 540, lerp(1040, 960, k), 540, lerp(1040, 1010, k)), els: [`<g transform="rotate(${lerp(-1.5, 2.5, k)} 540 1000)">${g}</g>`, topShade(720, 0.55)] };
  },

  // 6. А: крупный — бетонный блок (верх 1350) закрывает Шаталова ниже груди, вдали терминал; стикер справа.
  // Б (растворение на «держат»): зал, пол от y 1080, колонны, заложники сидят на полу двумя рядами, Ясна (520, 1400) и девочка (690, 1420), сзади двое часовых в рост.
  hostage(t, T) {
    const cut = io((t - at(1.62)) / 0.5);
    const A = () => {
      let g = sky('#07121c', '#10303c', '#2e5a5c') + glow(760, 1160, 520, '#ff9a4a', 0.4) + clouds(t, 640, '#24424c', 0.6, 7, 14, 8) + mountains(1190, 160, '#0c1e24', 14);
      g += terminalB(330, 1230, 0.72, '#30444a', 1, t, false) + rect(-900, 1228, 2880, 1600, V('#16262a', 0.08, 0.4));
      const x = 300, y = 2010 - 190 * on(t, 0.0, 0.8), s = 1.95, q = geo(x, y, s, SHAT);
      g += shat(x, y, s, { look: 0.7, frown: 0.7, blink: blink(t, 3), noR: true });
      let bl = `<path d="M-200,1236 H640 L690,1300 V2600 H-250 V1300 Z" fill="${V('#5a666a', 0.15, 0.4)}"/><path d="M-250,1300 H690" stroke="#7e8c90" stroke-width="6"/>`; reseed(5); for (let i = 0; i < 14; i++) bl += `<circle cx="${-150 + rnd() * 780}" cy="${1330 + rnd() * 330}" r="${4 + rnd() * 9}" fill="#465256"/>`;
      g += bl + `<g filter="url(#soft)">` + arm(x, y, s, { ...SHAT, id: 'A' }, 1, [x + 222, 1262]) + '</g>' + sticker(STK.trio, t, 0);
      reseed(12); for (let i = 0; i < 22; i++) { const bx = -60 + i * 56; g += `<path d="M${bx},1960 Q${bx + wave(t, 0.4, i) * 14},1760 ${bx + 24 + wave(t, 0.4, i) * 26},${1590 - rnd() * 60}" stroke="#0a1614" stroke-width="13" fill="none" stroke-linecap="round"/>`; }
      return g;
    };
    const B = () => {
      const lit = on(t, 3.3, 0.6);
      let g = rect(-900, -900, 2880, 3720, V('#33484a', 0.05, 0.35));
      for (let i = -3; i < 7; i++) g += rect(i * 210 - 40, 640, 170, 350, V('#5f8488', 0.1, 0.35), 4, 'stroke="#22302f" stroke-width="12"') + `<path d="M${i * 210 + 45},640 V990 M${i * 210 - 40},815 h170" stroke="#22302f" stroke-width="8"/>`;
      g += `<path d="M190,660 l60,90 l-20,60 l50,60" stroke="#dff0ee" stroke-width="4" fill="none" opacity="0.6"/>`;
      g += `<path d="M-900,1070 H1980 V2820 H-900 Z" fill="${V('#5a6a64', 0.1, 0.45)}"/>`; for (let i = -8; i < 10; i++) g += `<path d="M${540 + i * 90},1070 L${540 + i * 300},1900" stroke="#46544f" stroke-width="4"/>`; [1120, 1200, 1320, 1500].forEach((y) => g += `<path d="M-900,${y} H1980" stroke="#46544f" stroke-width="4"/>`);
      const gd = (x, ph) => { const s = 0.72, q = geo(x, 1150, s, GIREY); return shadow(x, 1148, 80) + girey(x, 1150, s, { id: 'g' + ph, dark: '#0f1819', noL: false, R: [x + 30, q.sy + 130], L: [x - 50, q.sy + 95], RH: ak(0.62, -32) }); };
      g += gd(232 + wave(t, 0.12) * 16, 1) + gd(828 - wave(t, 0.12) * 16, 2);
      [90, 960].forEach((x) => g += rect(x - 34, -900, 68, 2040, V('#7c8c88', 0.15, 0.35)) + rect(x - 46, 1120, 92, 30, '#5a6864'));
      const row = [[1, 300, 1235, 0.68], [0, 450, 1215, 0.66], [2, 640, 1220, 0.67], [3, 800, 1240, 0.68], [2, 215, 1360, 0.84], [1, 895, 1370, 0.84]];
      row.forEach(([i, x, y, s], n) => { const q = geo(x, y, s, { ...CIV[i], pose: 'sit' }); g += shadow(x, y + 26 * s, 130 * s) + figure(x, y, s, { ...CIV[i], id: 'c' + n, zip: i !== 3, pose: 'sit', sitLegs: 'ground', look: wave(t, 0.15, n) * 0.6, nod: 0.8 + wave(t, 0.3, n) * 0.6, blink: blink(t, n * 0.8), L: [x - 62 * s, q.sy + 128 * s], R: [x + 62 * s, q.sy + 128 * s] }); });
      g += `<path d="M450,-300 L600,-300 L900,1500 L230,1500 Z" fill="${grad([[0, '#fff0c8', 0.42 * lit], [1, '#fff0c8', 0.06 * lit]])}"/>`;
      const jx = 500, jy = 1432, js = 1.16, q = geo(jx, jy, js, { ...JASNA, pose: 'sit' }), gx = 690, gy = 1446, gs = 0.78, gq = geo(gx, gy, gs, { ...GIRL, pose: 'sit' });
      g += shadow(jx, jy + 32, 190) + shadow(gx, gy + 22, 110);
      g += girl(gx, gy, gs, { pose: 'sit', sitLegs: 'ground', look: -0.6, rot: -3, blink: blink(t, 1.9), L: [gx - 50, gq.sy + 118], R: [gx + 40, gq.sy + 122] });
      g += jasna(jx, jy, js, { pose: 'sit', sitLegs: 'ground', look: lerp(0.8, 0, lit), nod: lerp(1.6, -0.3, lit), lookUp: lerp(-0.4, 0.5, lit), blink: blink(t, 0.5), L: [jx - 60, q.sy + 160], R: [gx - 74, gq.sy + 34] });
      return g + `<rect ${box} fill="#04100f" opacity="${0.22 * (1 - lit)}"/>` + glow(520, 1150, 420, '#ffe8b8', 0.22 * lit);
    };
    const kb = io((t - at(1.6)) / (T - at(1.6)));
    // у планов разные камеры: каждая — внутри своей группы
    const wrap = (z, fx, fy, sx, sy, s) => `<g transform="translate(${sx} ${sy}) scale(${z}) translate(${-fx} ${-fy})">${s}</g>`;
    const els = [];
    if (cut < 1) els.push(wrap(lerp(1.0, 1.06, clamp(t / at(2.1))), 540, 1100, 540, 1100, A()));
    if (cut > 0) els.push(`<g opacity="${cut}">${wrap(lerp(1.0, 1.17, kb), 540, lerp(1020, 1130, kb), 540, lerp(1080, 1110, kb), B())}</g>`);
    return { els: [...els, topShade(740, 0.55)] };
  },

  // 7. Сверхобщий, силуэты: небо с заревом → горы → лётное поле с фарами → край крыши (парапет y 1450) и шестеро в рост на нём.
  terminal(t, T) {
    const k = io(t / T);
    let g = sky('#06121c', '#123038', '#c8642c') + glow(560, 1130, 560, '#ff8a3a', 0.6) + clouds(t, 720, '#1c343c', 0.7, 8, 16, 11) + clouds(t, 900, '#8a4a30', 0.35, 5, 10, 21) + mountains(1130, 150, '#14262a', 17);
    g += rect(-900, 1126, 2880, 1700, V('#1c2c2c', 0.12, 0.45)) + `<path d="M470,1130 L620,1130 L1100,1700 L-20,1700 Z" fill="#2a3a3a"/>`; for (let i = 0; i < 7; i++) { const q = Math.pow(0.68, i); g += rect(545 - 14 * q, 1130 + 420 * q, 28 * q, 60 * q, '#c8ccb8', 0, 'opacity="0.5"'); }
    reseed(29); // машины с фарами: 46 пар, зажигаются с «сотни» от горизонта к нам
    for (let i = 0; i < 70; i++) {
      const dep = rnd(), x = -260 + rnd() * 1600, on1 = clamp((t - at(2.2) - (dep * 0.9)) / 0.18); if (on1 <= 0) continue;
      const mv = clamp((t - at(2.2)) / 2.6), y = lerp(1142, 1350, dep * dep) + mv * 34 * (0.3 + dep), s = 0.35 + dep * 1.0;
      g += `<path d="M${x - 24 * s},${y} v${-16 * s} h${10 * s} l${6 * s},${-14 * s} h${22 * s} l${6 * s},${14 * s} v${16 * s} Z" fill="#0a1214"/>` + [-13, 13].map((d) => glow(x + d * s, y - 4 * s, 34 * s, '#fff0b0', 0.95 * on1) + `<circle cx="${x + d * s}" cy="${y - 4 * s}" r="${4.5 * s}" fill="#fffbe0" opacity="${on1}"/>`).join('');
    }
    g += rect(-900, 1450, 2880, 1400, '#0a1417') + rect(-900, 1436, 2880, 22, '#16242a'); for (let q = 0; q < 4; q++) for (let i = -2; i < 14; i++) g += `<ellipse cx="${i * 96 + (q % 2) * 48}" cy="${1620 + q * 52}" rx="54" ry="30" fill="${V('#1a2a2c', 0.1, 0.4)}" stroke="#060c0e" stroke-width="4"/>`;
    const dk = '#081012', rim = (x, y, s, f) => `<g transform="translate(-4 -3)">${f({ dark: '#e8803a' })}</g>${f({ dark: dk })}`;
    const st = (F, x, s, n, o = {}) => { const y = 1446, q = geo(x, y, s, o.b || SHAT); return rim(x, y, s, (e) => F(x, y, s, { id: 's' + n + (e.dark), nod: wave(t, 0.3, n) * 0.6, ...e, R: [x + 26 * s, q.sy + 150 * s], L: [x - 70 * s, q.sy + 112 * s], RH: ak(s * 1.0, -34), ...o.p })); };
    const wk = io(t / at(1.15)), sx = lerp(-80, 418, wk), step = wk < 1 ? wave(t, 1.5) : 0;
    g += st(girey, 96, 0.6, 1) + st(vera, 250, 0.57, 2) + st(shat, sx, 0.68, 3, { p: { step } }) + st(bek, 592, 0.66, 4) + st(slash, 762, 0.63, 5) + st(baria, 918, 0.6, 6);
    reseed(31); for (let i = 0; i < 16; i++) { const q = (t * 0.22 + rnd()) % 1; g += `<circle cx="${rnd() * 1080 + q * 90}" cy="${1500 - q * 800}" r="${2 + rnd() * 3}" fill="#ffa050" opacity="${0.8 * (1 - q)}"/>`; }
    return { cam: camTo(lerp(1.4, 1.0, k), lerp(480, 520, k), lerp(1240, 1080, k), 540, lerp(1120, 1080, k)), els: [g, topShade(720, 0.35)] };
  },

  // 8. Полоса на рассвете: терминал на горизонте 1150 → БТР слева и британская машина справа (низ 1475), в люках по солдату → передний план, трава.
  runway(t, T) {
    const inR = io(t / at(2.3)), inB = io((t - at(2.0)) / 1.15);
    const bx = lerp(-190, 292, inR), rx = lerp(1500, 806, inB), jr = inR < 1 ? wave(t, 3) * 4 : Math.exp(-(t - at(2.3)) * 4) * -14, jb = inB < 1 ? wave(t, 3.3, 1) * 4 : Math.exp(-(t - at(3.15)) * 4) * -16;
    let g = sky('#4f7894', '#d8a886', '#ffe2b4') + glow(560, 1080, 480, '#fff2c8', 0.9) + clouds(t, 660, '#ffe9d6', 0.6, 8, 14, 19) + mountains(1150, 170, '#8a9aa4', 23);
    g += par(lerp(30, -30, io(t / T)), 0, terminalB(150, 1180, 0.86, '#a8a294', 0, t, '#4a4438')) + rect(-900, 1178, 2880, 1700, V('#8c8878', 0.12, 0.4)) + rect(-900, 1178, 2880, 40, '#8a9464');
    for (let i = -4; i < 9; i++) g += `<path d="M${i * 230},1545 h130 l16,30 h-150 Z" fill="#f2eedc" opacity="0.8"/>`;
    const crew = (x, y, s, hat, col, skin, look) => `<g>${rect(x - 34 * s, y - 60 * s, 68 * s, 80 * s, V(col, 0.2, 0.2), 20 * s)}<circle cx="${x}" cy="${y - 88 * s}" r="${30 * s}" fill="${skin}"/><path d="M${x - 33 * s},${y - 96 * s} Q${x - 34 * s},${y - 136 * s} ${x},${y - 136 * s} Q${x + 34 * s},${y - 136 * s} ${x + 33 * s},${y - 96 * s} Q${x},${y - 108 * s} ${x - 33 * s},${y - 96 * s} Z" fill="${hat}"/><ellipse cx="${x - look * 24 * s}" cy="${y - 112 * s}" rx="${24 * s}" ry="${17 * s}" fill="${hat}" transform="rotate(${look * -24} ${x - look * 24 * s} ${y - 112 * s})"/><circle cx="${x + look * 10 * s}" cy="${y - 86 * s}" r="${4 * s}" fill="#1a1210"/><circle cx="${x + look * 24 * s}" cy="${y - 86 * s}" r="${4 * s}" fill="#1a1210"/><path d="M${x + look * 6 * s},${y - 70 * s} h${look * 16 * s}" stroke="#7a3a30" stroke-width="${4 * s}"/></g>`;
    const s = 0.62, s2 = 0.63;
    g += shadow(bx, 1478, 250) + shadow(rx, 1478, 210);
    const fr = on(t, 3.45, 0.4), fn = on(t, 4.0, 0.4);
    if (fr > 0) g += par(0, (1 - fr) * 24, flag(bx - 200, 1020, 190, 126, t, 'ru', 0.3 + 0.7 * fr));
    if (fn > 0) g += par(0, (1 - fn) * 24, flag(rx + 74, 1020, 156, 126, t, 'nato', 0.3 + 0.7 * fn));
    g += par(0, jr, crew(bx - 60, 1328, 1.1, '#3a78b8', '#6a7450', '#dba67e', 1)) + btr(bx, 1478, s, jr) + par(0, jb, crew(rx + 44, 1296, 1.1, '#6e2230', '#8a8460', '#e6b494', -1)) + scimitar(rx, 1478, s2, jb);
    [[bx - 250, inR < 1], [rx + 230, inB > 0 && inB < 1]].forEach(([x, v], j) => { if (v) for (let i = 0; i < 6; i++) { const q = (t * 1.2 + i / 6) % 1; g += `<circle cx="${x + (j ? 1 : -1) * q * 200}" cy="${1460 - q * 60}" r="${20 + q * 50}" fill="#d8c8a4" opacity="${0.45 * (1 - q)}"/>`; } });
    const sp = clamp((t - at(3.07)) / 0.5); if (sp > 0 && sp < 1) g += glow(556, 1400, 150 * sp + 50, '#ffe6a0', 0.8 * (1 - sp));
    g += `<path d="M-900,1740 Q540,1690 1980,1740 V2820 H-900 Z" fill="${V('#4e5a3a', 0.05, 0.4)}"/>`; reseed(41); for (let i = 0; i < 46; i++) { const x = -200 + i * 32; g += `<path d="M${x},1800 Q${x + wave(t, 0.5, i) * 8},1700 ${x + 10 + wave(t, 0.5, i) * 18},${1650 - rnd() * 60}" stroke="${i % 2 ? '#5a6640' : '#48543a'}" stroke-width="9" fill="none" stroke-linecap="round"/>`; }
    const k = io(t / T);
    return { cam: camTo(lerp(1.0, 1.06, k), lerp(510, 548, k), 1200, 540, lerp(1160, 1180, k)), els: [g, grade('#ffd8a0', 0.1), topShade(800, 0.62)] };
  },

  // 9. Штабная палатка: брезент → карта мира (130–950, 730–1130) с красными огнями → генерал (500, сиденье 1640) → стол от 1400, телефон (800, 1400).
  general(t, T) {
    let g = rect(-900, -900, 2880, 3720, V('#8a8258', 0.1, 0.4)); for (let i = -5; i < 14; i++) g += `<path d="M${i * 170},-300 Q${i * 170 + 30 + wave(t, 0.2, i) * 8},700 ${i * 170},1700" stroke="#6e6844" stroke-width="10" fill="none"/>`;
    g += rect(60, 720, 940, 470, '#26343a', 10, 'stroke="#4a4430" stroke-width="14"');
    [[230, 830, 110, 60], [290, 1000, 60, 100], [520, 810, 90, 50], [560, 980, 80, 110], [750, 830, 170, 80], [880, 1060, 70, 44]].forEach(([x, y, a, b]) => g += `<path d="M${x - a},${y} Q${x - a * 0.7},${y - b} ${x},${y - b * 0.8} T${x + a},${y - b * 0.1} Q${x + a * 0.5},${y + b} ${x},${y + b * 0.8} T${x - a},${y} Z" fill="#5e7e74"/>`);
    [[180, 840], [280, 800], [300, 1010], [860, 800], [780, 860], [900, 1060], [930, 850], [140, 930]].forEach(([x, y], i) => { const off = on(t, 3.1 + i * 0.09, 0.2), a = (1 - off) * (0.65 + 0.35 * wave(t, 1.6, i)); g += glow(x, y, 80, '#ff3a2a', a * 0.9) + `<circle cx="${x}" cy="${y}" r="10" fill="${off > 0.5 ? '#7ad890' : '#ff5a48'}"/>`; });
    const x = 480, y = 1520, s = 1.9, o = { ...BRIT, pose: 'sit' }, q = geo(x, y, s, o), phx = 790, phy = 1408;
    const ear = [x + q.hr * 1.22, q.headY + 44], put = on(t, 1.75, 0.6), done = t > at(2.42);
    const Rr = handPath(t, [[0, ear], [at(1.2), [x + 235, q.headY + 150], { dur: 0.45 }], [at(1.75), [phx, phy - 34], { dur: 0.6 }], [at(2.6), [x + 150, 1394], { dur: 0.5 }]]);
    const hsRot = lerp(76, 0, put), hs = (hx, hy) => `<g transform="translate(${hx} ${hy}) rotate(${hsRot})">${rect(-86, -15, 172, 30, V('#22241f', 0.25, 0.2), 15)}${rect(-98, -10, 52, 46, '#1a1c18', 12)}${rect(46, -10, 52, 46, '#1a1c18', 12)}</g>`;
    g += rect(x - 215, q.top + 20, 430, 700, V('#4a4632', 0.15, 0.3), 50);
    g += figure(x, y, s, { ...o, look: lerp(0.5, 0, on(t, 2.5)), frown: lerp(0.95, 0.35, on(t, 2.7)), nod: wave(t, 0.4) * 0.5 - on(t, 1.3) * 0.5, blink: blink(t, 0.9), noL: true, noR: true });
    let tb = rect(-900, 1420, 2880, 40, V('#8a6a42', 0.25, 0.05)) + rect(-900, 1460, 2880, 1200, V('#5e4428', 0.1, 0.45));
    tb += `<path d="M${phx - 96},1424 L${phx - 72},1366 H${phx + 72} L${phx + 96},1424 Z" fill="${V('#33362c', 0.2, 0.25)}"/>` + rect(phx - 84, 1424, 168, 46, '#26281f', 8) + `<circle cx="${phx}" cy="1412" r="26" fill="#14160f"/><circle cx="${phx}" cy="1412" r="9" fill="#8a8a70"/>`;
    tb += crumple(250, 1450, 330, 90, '#eee8d4', -3, rect(-140, -24, 190, 8, '#8a8270') + rect(-140, -4, 230, 8, '#8a8270') + rect(-140, 16, 150, 8, '#8a8270') + txt(105, -8, 'ORDER', 26, '#a83a3a', 1, 900, 1));
    g += tb + (done ? hs(phx, phy - 58) : '') + `<g filter="url(#soft)">` + arm(x, y, s, o, -1, [x - 262, 1392]) + arm(x, y, s, o, 1, Rr, done ? null : (hx, hy) => hs(hx + 6 * (1 - put), hy - 24 * put)) + '</g>';
    g += `<path d="M${phx + 90},1440 Q${phx + 170},1500 ${lerp(phx + 150, phx + 110, put)},1420" stroke="#1a1c18" stroke-width="8" fill="none"/>`;
    const k = io(t / T);
    return { cam: camTo(lerp(1.0, 1.12, k), 540, 1100, 540, 1090), els: [g, grade('#ffe0a0', 0.1), topShade(730, 0.55)] };
  },

  // 10. От первого лица: небо → пленный в проёме (570, порог 1790) → рамка двери по краям → наша рука из левого нижнего угла держит ворот.
  question(t, T) {
    const px = 575, py = 1764, s = 1.6, q = geo(px, py, s, PRIS), open = on(t, 1.6, 0.35), lean = 2 + wave(t, 0.8) * 1.4 + on(t, 1.0, 0.5) * 3 + open * 3;
    const rope = `<g transform="translate(${px} ${q.sy + 246})"><path d="M-66,-20 L60,-24 M-66,0 L60,-4 M-66,19 L60,15" stroke="#c8b48a" stroke-width="13" stroke-linecap="round"/></g>`;
    let g = outside(t + 2, 1240) + rect(60, 440, 960, 440, grad([[0, '#0c1a22', 0.78], [0.55, '#0c1a22', 0.5], [1, '#0c1a22', 0]])) + `<g transform="rotate(${lean} ${px} ${py})">` + pris(px, py, s, { look: -0.15, lookUp: 0.4 * (1 - open), frown: -0.9, worried: true, blink: blink(t, 2.9), L: [px - 34, q.sy + 248], R: [px + 30, q.sy + 242] }) + rope + '</g>';
    let w = `<path fill-rule="evenodd" d="M-900,-900 H1980 V2820 H-900 Z M110,560 Q110,480 190,480 H900 Q980,480 980,560 V1770 H110 Z" fill="${V('#3a463e', 0.05, 0.45)}"/>${rect(110, 1766, 870, 24, '#d8b23a')}<path d="M110,1770 V560 Q110,480 190,480 H900 Q980,480 980,560 V1770" fill="none" stroke="#1e2622" stroke-width="26"/>`;
    for (let i = 0; i < 12; i++) w += `<circle cx="70" cy="${560 + i * 110}" r="8" fill="#1e2622"/><circle cx="1020" cy="${560 + i * 110}" r="8" fill="#1e2622"/>`;
    g += w;
    const a = lean * Math.PI / 180, ax = px - 96, ay = q.sy + 36, col = [px + (ax - px) * Math.cos(a) - (ay - py) * Math.sin(a), py + (ax - px) * Math.sin(a) + (ay - py) * Math.cos(a)];
    g += arm2d({ S: [-60, 1990], target: [col[0] - open * 20, col[1] + open * 6], s: 2.1, side: -1, sleeve: SHAT.shirt, skin: SHAT.skin, L1: 560, L2: 560, w: 150, r: 56, id: 'pov', hand: open > 0.4 ? (hx, hy) => openHand(hx, hy, 2.0, SHAT.skin) : undefined });
    reseed(8); for (let i = 0; i < 12; i++) { const k = (t * 1.8 + rnd()) % 1, yy = 620 + rnd() * 900; g += `<path d="M${1000 - k * 900},${yy} h-${70 + rnd() * 90}" stroke="#fff" stroke-width="4" opacity="${0.4 * (1 - k)}"/>`; }
    g += `<rect ${box} fill="#000" opacity="${0.04 + 0.04 * wave(t, 5)}"/>`;
    const k = io(t / T);
    return { cam: camTo(lerp(1.0, 1.12, k), 560, 1050, 540, 1050), els: [`<g transform="rotate(${lerp(-1, 2, k)} 540 1000)">${g}</g>`, grade('#a0c8d0', 0.14), topShade(760, 0.5)] };
  },
};

run(shots);
