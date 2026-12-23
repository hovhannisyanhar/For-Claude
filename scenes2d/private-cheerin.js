// «Рядовой Чээрин» (2021) — 9 сцен в 2D-векторе. Имя плана = set сцены в videos/private-cheerin/script.json.
// Режиссура (схемы кадров, слова-события) — videos/private-cheerin/storyboard.md. Егор целится вправо, Шульц влево.
// Зона текста y≈290–700 — лица ниже 720; ниже 1500 — только земля; правые ~150 px — без главного.
import { run, person, arm2d, handPath, setProportions, V, R, grad, glow, rnd, reseed, shade, lerp, clamp, wave, stars, silFilter } from './core.js';

const PROPS = { head: 0.64, legs: 1.3, torso: 1.15, slim: 0.86, hand: 0.72 };
setProportions(PROPS);
const D = 4 / 30; // AUDIO_DELAY
const at = (w) => w + D; // секунда слова озвучки в клипе
const io = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const on = (t, w, d = 0.4) => io((t - at(w)) / d);
const blink = (t, ph = 0) => ((t + ph) % 3.7) < 0.13;
const box = 'x="-900" y="-900" width="2880" height="3720"';
const full = (f, op = 1) => `<rect ${box} fill="${f}" opacity="${op}"/>`;
const grade = (c, op) => `<rect ${box} fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;
const topShade = (h = 760, a = 0.5) => `<rect x="-900" y="-900" width="2880" height="${h + 900}" fill="${grad([[0, '#000', a], [0.7, '#000', a * 0.7], [1, '#000', 0]])}"/>`;
const shadow = (x, y, rx = 150, op = 0.35) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.12}" fill="#000" opacity="${op}"/>`;
const par = (dx, dy, svg) => `<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})">${svg}</g>`;
const rect = (x, y, w, h, f, rx = 0, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${e}/>`;
const txt = (x, y, s, size, c, op = 1, weight = 800, ls = 2) => `<text x="${x}" y="${y}" font-family="Montserrat, Manrope, sans-serif" font-weight="${weight}" font-size="${size}" letter-spacing="${ls}" fill="${c}" opacity="${op}" text-anchor="middle">${s}</text>`;
// камера: точка (fx, fy) сцены стоит в точке (sx, sy) экрана при зуме z; wrap — то же для группы (у планов разные камеры)
const camTo = (z, fx, fy, sx, sy) => ({ z, x: sx - 540 - z * (fx - 540), y: sy - 960 - z * (fy - 960) });
const wrap = (z, fx, fy, sx, sy, s, op = 1) => `<g opacity="${op}" transform="translate(${sx} ${sy}) scale(${z}) translate(${-fx} ${-fy})">${s}</g>`;

// ---------- персонажи ----------
const TAN = '#c3a472';
const EGOR = { shirt: TAN, pants: '#8d7850', skin: '#dcaa7c', hair: '#14100e', iris: '#24160e', beard: false, squint: true, frown: 0.2, uni: true, pilotka: true };
const LEIT = { shirt: '#a8905e', pants: '#4c5468', skin: '#e2b08c', hair: '#4a3626', iris: '#5a6a5a', beard: false, frown: 0.5, uni: true, peak: true, stubble: true };
const RED = [
  { shirt: '#b0945f', pants: '#857048', skin: '#e6b894', hair: '#7a5a38', iris: '#5a7a90', beard: false, frown: -0.2, uni: true, helmet: '#4c5a44', red: true, worried: true },
  { shirt: '#a88c5a', pants: '#7d6a46', skin: '#d8a27c', hair: '#2e2018', iris: '#3a2a1c', beard: false, frown: 0.5, uni: true, pilotka: true, stubble: true },
  { shirt: '#b89a66', pants: '#867250', skin: '#e2ae88', hair: '#8a8078', iris: '#4a4a4a', beard: false, moustache: true, frown: 0.4, uni: true, helmet: '#526048', red: true },
];
const SCHULZ = { shirt: '#5d6558', pants: '#4c534a', skin: '#e4b698', hair: '#8a6a44', iris: '#6a8aa0', beard: false, squint: true, frown: 0.7, ger: true, helmet: '#535c46', camo: true };
const OBS = { shirt: '#646c60', pants: '#4e564c', skin: '#e8bda0', hair: '#6a4a30', iris: '#4a5a6a', beard: false, frown: 0.5, ger: true, helmet: '#56604e' };

function geo(x, y, s, o = {}) {
  const p = { ...PROPS, ...o }, hs = s * p.head, hr = 90 * hs, pose = o.pose || 'stand';
  const legH = (pose === 'crouch' ? 90 : pose === 'sit' ? 0 : 210) * p.legs, ty = y - legH * s, top = ty - 210 * s * p.torso;
  return { hs, hr, top, ty, headY: top - hr * 0.8 + (o.nod || 0) * 6 * hs, sy: top + 38 * s };
}
const star = (cx, cy, r, c = '#a8242a') => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.42 : r; d += `${i ? 'L' : 'M'}${cx + Math.cos(a) * q},${cy + Math.sin(a) * q} `; } return `<path d="${d}Z" fill="${c}" stroke="#e0b860" stroke-width="${r * 0.14}"/>`; };
function dress(x, y, s, o) {
  const { hs, hr, top, ty, headY } = geo(x, y, s, o), dk = shade(o.shirt, -0.38);
  let b = '', f = '';
  if (o.uni || o.ger) {
    const pipe = o.uni ? '#a02c30' : '#2c3428';
    b += `<path d="M${x - 44 * s},${top - 10 * s} L${x + 44 * s},${top - 10 * s} L${x + 42 * s},${top + 22 * s} L${x - 42 * s},${top + 22 * s} Z" fill="${o.uni ? shade(o.shirt, -0.08) : '#36402f'}" stroke="${dk}" stroke-width="${2.5 * s}"/>`;
    b += rect(x - 13 * s, top + 22 * s, 26 * s, (o.uni ? 100 : 190) * s, shade(o.shirt, 0.05), 3 * s, `stroke="${dk}" stroke-width="${2 * s}"`);
    for (let k = 0; k < (o.uni ? 3 : 5); k++) b += `<circle cx="${x}" cy="${top + (40 + k * 34) * s}" r="${4.5 * s}" fill="${o.uni ? '#8a7038' : '#b0b0a0'}" stroke="${dk}" stroke-width="${s}"/>`;
    [-1, 1].forEach((d) => {
      b += rect(x + d * 56 * s - 27 * s, top + 74 * s, 54 * s, 54 * s, shade(o.shirt, 0.04), 5 * s, `stroke="${dk}" stroke-width="${2 * s}"`) + `<path d="M${x + d * 56 * s - 29 * s},${top + 72 * s} h${58 * s} v${16 * s} l${-29 * s},${12 * s} l${-29 * s},${-12 * s} Z" fill="${shade(o.shirt, -0.05)}" stroke="${dk}" stroke-width="${2 * s}"/><circle cx="${x + d * 56 * s}" cy="${top + 90 * s}" r="${3.5 * s}" fill="#8a7038"/>`;
      b += `<path d="M${x + d * 48 * s},${top + 2 * s} L${x + d * 100 * s},${top + 14 * s} L${x + d * 103 * s},${top + 36 * s} L${x + d * 48 * s},${top + 22 * s} Z" fill="#3c3a34" stroke="${pipe}" stroke-width="${3 * s}"/>`;
    });
    b += rect(x - 98 * s, ty - 34 * s, 196 * s, 22 * s, V(o.uni ? '#5a3a22' : '#22201c', 0.15, 0.2)) + rect(x - 15 * s, ty - 37 * s, 30 * s, 28 * s, '#b09a5a', 3 * s);
    if (o.strap) b += `<path d="M${x - 84 * s},${top + 14 * s} L${x + 70 * s},${ty - 30 * s}" stroke="#5e4426" stroke-width="${13 * s}"/>`;
    if (o.ger) [-62, 62].forEach((d) => b += rect(x + d * s - 24 * s, ty - 50 * s, 48 * s, 42 * s, V('#2e2820', 0.15, 0.25), 5 * s));
  }
  if (o.fur) { // меховая куртка охотника
    b += `<path d="M${x - 98 * s},${ty} L${x - 104 * s},${top + 26 * s} Q${x},${top - 12 * s} ${x + 104 * s},${top + 26 * s} L${x + 98 * s},${ty} Z" fill="${V('#7a5234', 0.15, 0.25)}"/>` + rect(x - 18 * s, top, 36 * s, ty - top, '#e8dcc4', 8 * s) + rect(x - 102 * s, ty - 22 * s, 204 * s, 30 * s, '#e8dcc4', 14 * s) + `<ellipse cx="${x}" cy="${top + 8 * s}" rx="${70 * s}" ry="${26 * s}" fill="#e8dcc4"/>`;
    f += `<path d="M${x - hr * 1.15},${headY - hr * 0.1} Q${x - hr * 1.3},${headY - hr * 1.5} ${x},${headY - hr * 1.5} Q${x + hr * 1.3},${headY - hr * 1.5} ${x + hr * 1.15},${headY - hr * 0.1} Q${x},${headY - hr * 0.7} ${x - hr * 1.15},${headY - hr * 0.1} Z" fill="${V('#6a4428', 0.2, 0.25)}"/>`;
    [-1, 1].forEach((d) => f += `<ellipse cx="${x + d * hr * 1.06}" cy="${headY + hr * 0.3}" rx="${hr * 0.26}" ry="${hr * 0.66}" fill="${V('#7a5030', 0.2, 0.25)}"/>`);
    f += `<path d="M${x - hr * 1.08},${headY - hr * 0.34} Q${x},${headY - hr * 1.0} ${x + hr * 1.08},${headY - hr * 0.34}" stroke="#e8dcc4" stroke-width="${22 * hs}" fill="none" stroke-linecap="round"/>`;
  }
  if (o.stubble) f += `<path d="M${x - hr * 0.88},${headY + hr * 0.25} Q${x - hr * 0.8},${headY + hr} ${x},${headY + hr} Q${x + hr * 0.8},${headY + hr} ${x + hr * 0.88},${headY + hr * 0.25} Q${x + hr * 0.5},${headY + hr * 0.52} ${x},${headY + hr * 0.46} Q${x - hr * 0.5},${headY + hr * 0.52} ${x - hr * 0.88},${headY + hr * 0.25} Z" fill="${o.hair}" opacity="0.28"/>`;
  if (o.pilotka) { const c = shade(o.shirt, 0.12), d = shade(c, -0.42); // пилотка: «лодочка» с отворотом и звездой, чуть набок
    f += `<g transform="rotate(5 ${x} ${headY})"><path d="M${x - hr * 0.98},${headY - hr * 0.38} Q${x - hr * 0.8},${headY - hr * 1.28} ${x - hr * 0.1},${headY - hr * 1.5} Q${x + hr * 0.75},${headY - hr * 1.32} ${x + hr * 0.98},${headY - hr * 0.38} Q${x},${headY - hr * 0.78} ${x - hr * 0.98},${headY - hr * 0.38} Z" fill="${V(c, 0.2, 0.15)}" stroke="${d}" stroke-width="${2.5 * hs}"/><path d="M${x - hr * 1.02},${headY - hr * 0.34} Q${x - hr * 0.96},${headY - hr * 0.8} ${x},${headY - hr * 1.2} Q${x + hr * 0.96},${headY - hr * 0.8} ${x + hr * 1.02},${headY - hr * 0.34} Q${x},${headY - hr * 0.76} ${x - hr * 1.02},${headY - hr * 0.34} Z" fill="${V(c, 0.08, 0.2)}" stroke="${d}" stroke-width="${2.5 * hs}"/>${star(x, headY - hr * 0.86, hr * 0.16)}</g>`; }
  if (o.peak) f += `<path d="M${x - hr * 1.0},${headY - hr * 0.5} Q${x - hr * 1.42},${headY - hr * 1.05} ${x - hr * 0.9},${headY - hr * 1.26} Q${x},${headY - hr * 1.56} ${x + hr * 0.9},${headY - hr * 1.26} Q${x + hr * 1.42},${headY - hr * 1.05} ${x + hr * 1.0},${headY - hr * 0.5} Z" fill="${V('#8a7a50', 0.2, 0.2)}" stroke="#4a4028" stroke-width="${2.5 * hs}"/><path d="M${x - hr * 1.0},${headY - hr * 0.3} L${x - hr * 1.0},${headY - hr * 0.62} Q${x},${headY - hr * 0.98} ${x + hr * 1.0},${headY - hr * 0.62} L${x + hr * 1.0},${headY - hr * 0.3} Q${x},${headY - hr * 0.68} ${x - hr * 1.0},${headY - hr * 0.3} Z" fill="#8a2a2e"/><path d="M${x - hr * 0.84},${headY - hr * 0.38} Q${x},${headY - hr * 0.74} ${x + hr * 0.84},${headY - hr * 0.38} Q${x},${headY - hr * 0.08} ${x - hr * 0.84},${headY - hr * 0.38} Z" fill="${V('#1c1a18', 0.3, 0.1)}"/>${star(x, headY - hr * 0.78, hr * 0.15)}`;
  if (o.helmet) {
    f += rect(x - 26 * hs, headY - hr * 1.17, 52 * hs, 30 * hs, shade(o.helmet, 0.1));
    if (o.red) f += star(x, headY - hr * 0.86, hr * 0.17);
    else f += `<path d="M${x - hr * 1.2},${headY - 6 * hs} Q${x - hr * 1.32},${headY + hr * 0.25} ${x - hr * 1.12},${headY + hr * 0.32} L${x - hr},${headY + 6 * hs} Z M${x + hr * 1.2},${headY - 6 * hs} Q${x + hr * 1.32},${headY + hr * 0.25} ${x + hr * 1.12},${headY + hr * 0.32} L${x + hr},${headY + 6 * hs} Z" fill="${shade(o.helmet, -0.12)}"/>`;
    if (o.camo) [[-0.6, -0.8, 0.26, 0.13], [0.1, -1.08, 0.3, 0.12], [0.62, -0.66, 0.24, 0.15], [-0.12, -0.7, 0.18, 0.08], [0.95, -0.3, 0.12, 0.12]].forEach(([a, c, w, h]) => f += `<ellipse cx="${x + a * hr}" cy="${headY + c * hr}" rx="${w * hr}" ry="${h * hr}" fill="#a08a44" opacity="0.8" transform="rotate(${a * 40} ${x + a * hr} ${headY + c * hr})"/>`);
  }
  return { b, f };
}
function arm(x, y, s, o, side, target, item) {
  const sl = o.slim ?? PROPS.slim, sy = geo(x, y, s, o).sy, sleeve = o.sleeve || o.shirt;
  return arm2d({ S: [x + side * 96 * s * sl, sy], target: target || [x + side * 106 * s * sl, sy + 226 * s], s, side, w: 50 * s * sl, sleeve, skin: o.skin, cuff: shade(sleeve, -0.2), elbowUp: o.elbowUp, id: o.id, item });
}
// фигура: тело + одежда + винтовка (held) + руки поверх; L/R — цели кистей, LH/RH — предметы
function figure(x, y, s, o) {
  const { b, f } = dress(x, y, s, o);
  const g = (o.back || '') + person(x, y, s, { ...o, rot: 0, overlay: b, hideArm: 'both' }) + f + (o.held || '') + `<g filter="url(#soft)">${o.noL ? '' : arm(x, y, s, o, -1, o.L, o.LH)}${o.noR ? '' : arm(x, y, s, o, 1, o.R, o.RH)}</g>`;
  const w = o.dark ? `<g filter="${silFilter(o.dark)}">${g}</g>` : g;
  return o.rot ? `<g transform="rotate(${o.rot} ${o.rx ?? x} ${o.ry ?? y})">${w}</g>` : w;
}
const who = (base) => (x, y, s, o = {}) => figure(x, y, s, { ...base, ...o });
const egor = who(EGOR), leit = who(LEIT), schulz = who(SCHULZ), obs = who(OBS), red = (i, x, y, s, o = {}) => figure(x, y, s, { ...RED[i], id: 'r' + i, ...o });

// винтовка: начало — затыльник приклада, ствол вдоль +x, длина ≈ 480·s; scope — прицел, wrap — мешковина
function rifle(x, y, s, ang, o = {}) {
  let g = `<path d="M0,-18 L0,26 L96,14 L150,12 L150,-10 L104,-10 Z" fill="${V('#7a4c2a', 0.2, 0.25)}" stroke="#3a2212" stroke-width="3"/>` + rect(140, -12, 236, 24, V('#7a4c2a', 0.2, 0.25), 8, 'stroke="#3a2212" stroke-width="3"') + rect(370, -8, 112, 9, '#2a2a28', 3) + rect(468, -20, 5, 13, '#2a2a28');
  g += rect(140, -16, 66, 14, '#34342f', 4) + `<path d="M186,-6 L196,20" stroke="#34342f" stroke-width="7" stroke-linecap="round"/><circle cx="197" cy="22" r="7" fill="#4a4a44"/><path d="M128,12 Q146,38 166,12" fill="none" stroke="#2a2a28" stroke-width="5"/>`;
  if (o.wrap !== false) { g += `<path d="M232,-17 Q300,-22 392,-14 L392,14 Q310,24 232,18 Z" fill="${V('#b09c74', 0.15, 0.25)}" stroke="#6e5e3e" stroke-width="3"/>`; for (let i = 0; i < 8; i++) g += `<path d="M${238 + i * 20},-17 L${250 + i * 19},17" stroke="#7e6c48" stroke-width="3.5"/>`; g += `<path d="M300,18 q4,16 -4,26 M350,16 q-4,12 4,22" stroke="#9a875f" stroke-width="4" fill="none"/>`; }
  if (o.scope) g += rect(146, -30, 8, 18, '#2a2a28') + rect(210, -30, 8, 18, '#2a2a28') + rect(118, -48, 136, 20, V('#2c2e2c', 0.25, 0.2), 6) + rect(238, -53, 32, 30, V('#2c2e2c', 0.25, 0.2), 6) + `<ellipse cx="270" cy="-38" rx="5" ry="13" fill="#9ac8d8"/>` + (o.glint ? glow(272, -38, 90 * o.glint, '#fff8d8', 0.95 * o.glint) + `<path d="M272,${-38 - 66 * o.glint} L277,-43 L${272 + 66 * o.glint},-38 L277,-33 L272,${-38 + 66 * o.glint} L267,-33 L${272 - 66 * o.glint},-38 L267,-43 Z" fill="#fffbe8" opacity="${o.glint}"/>` : '');
  if (o.flash) g += glow(500, -4, 150 * o.flash, '#ffd070', o.flash) + `<path d="M484,-4 L540,-34 L528,-10 L600,-4 L528,4 L540,28 Z" fill="#fff0b0" opacity="${o.flash}"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${s})">${g}</g>`;
}
// прицеливание вправо: приклад у плеча, левая кисть на спуске, правая — на цевье. kick — отдача 0..1
function aim(F, x, y, s, base, o = {}) {
  const q = geo(x, y, s, { ...base, ...o }), ang = o.ang ?? 0, a = ang * Math.PI / 180, k = (o.kick || 0) * 26 * s;
  const B = [x - 34 * s - Math.cos(a) * k, q.sy - 2 * s - Math.sin(a) * k + (o.dy || 0) * s], P = (d, n) => [B[0] + (Math.cos(a) * d - Math.sin(a) * n) * s, B[1] + (Math.sin(a) * d + Math.cos(a) * n) * s];
  return F(x, y, s, { ...o, held: rifle(B[0], B[1], s, ang, o), L: P(118, 16), R: P(246, 18) });
}
const clipY = (id, y, svg) => `<defs><clipPath id="${id}"><rect x="-900" y="-900" width="2880" height="${y + 900}"/></clipPath></defs><g clip-path="url(#${id})">${svg}</g>`; // всё ниже y скрыто (ноги за бревном)
const pulse = (t, w, d = 0.16) => { const k = (t - at(w)) / d; return k < 0 || k > 1 ? 0 : 1 - k; };

// ---------- фото-стикер героя (кадр промо, без имени) ----------
const IMG = {}, SIZE = {};
for (const k of ['hero-cut']) {
  const b = await (await fetch(`/public/assets/private-cheerin/${k}.png`)).blob();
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
const sky = (a, b, c) => `<rect x="-900" y="-900" width="2880" height="3000" fill="${grad([[0.3, a], [0.55, b], [0.72, c]])}"/>`;
function clouds(t, y, c, op, n = 8, drift = 10, seed = 5) {
  reseed(seed); let g = '';
  for (let i = 0; i < n; i++) { const cx = ((rnd() * 1900 + t * drift * (0.6 + rnd())) % 2100) - 500, cy = y + rnd() * 260, r = 90 + rnd() * 130; g += `<g opacity="${op * (0.6 + rnd() * 0.4)}" filter="url(#blur8)"><ellipse cx="${cx}" cy="${cy}" rx="${r * 1.8}" ry="${r * 0.42}" fill="${c}"/><ellipse cx="${cx + r * 0.4}" cy="${cy - r * 0.2}" rx="${r}" ry="${r * 0.4}" fill="${c}"/></g>`; }
  return g;
}
function fir(x, y, h, c, snow = 0) {
  let g = rect(x - h * 0.02, y - h * 0.12, h * 0.04, h * 0.12, shade(c, -0.4));
  for (let i = 0; i < 5; i++) { const w = h * (0.23 - i * 0.036), b = y - h * (0.08 + i * 0.17), p = b - h * 0.27; g += `<path d="M${x},${p} L${x + w},${b} Q${x + w * 0.4},${b - h * 0.03} ${x},${b + h * 0.015} Q${x - w * 0.4},${b - h * 0.03} ${x - w},${b} Z" fill="${shade(c, i * 0.035)}"/>`; if (snow) g += `<path d="M${x},${p} L${x + w * 0.62},${b - h * 0.09} Q${x + w * 0.2},${b - h * 0.12} ${x},${b - h * 0.08} Q${x - w * 0.2},${b - h * 0.12} ${x - w * 0.62},${b - h * 0.09} Z" fill="#eef4fa" opacity="${snow}"/>`; }
  return g;
}
function forest(y, h, c, seed, step = 60, snow = 0) { reseed(seed); let g = ''; for (let x = -500; x < 1700; x += step) g += fir(x + rnd() * step, y + rnd() * 14, h * (0.65 + rnd() * 0.5), shade(c, (rnd() - 0.5) * 0.12), snow); return g; }
function grass(t, y, c, seed, n = 46, h = 110, step = 34, w = 9) { reseed(seed); let g = ''; for (let i = 0; i < n; i++) { const x = -260 + i * step + rnd() * 16, hh = h * (0.6 + rnd() * 0.6), sw = wave(t, 0.4, i * 0.5) * 12; g += `<path d="M${x},${y + 60} Q${x + sw * 0.4},${y - hh * 0.4} ${x + 12 + sw},${y - hh}" stroke="${shade(c, (rnd() - 0.5) * 0.25)}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`; } return g; }
function log(x0, x1, y, h, snow = 0) { let g = rect(x0, y, x1 - x0, h, V('#6a4c32', 0.18, 0.45), h * 0.4); for (let i = 0; i < 7; i++) g += `<path d="M${x0 + 40 + i * (x1 - x0) / 8},${y + h * (0.2 + (i % 3) * 0.25)} h${(x1 - x0) / 11}" stroke="#3e2a1a" stroke-width="6" stroke-linecap="round"/>`; if (snow) g += `<path d="M${x0 + 20},${y + 12} Q${x0 + 40},${y - 24 * snow} ${(x0 + x1) / 2},${y - 20 * snow} T${x1 - 20},${y + 12} Q${(x0 + x1) / 2},${y + 28} ${x0 + 20},${y + 12} Z" fill="#f0f5fb" opacity="${snow}"/>`; return g; }
function bags(x0, y, n, rows, c, s = 1) { let g = ''; for (let r = rows - 1; r >= 0; r--) for (let i = 0; i < n; i++) g += `<ellipse cx="${x0 + (i * 104 + (r % 2) * 52) * s}" cy="${y + r * 46 * s}" rx="${58 * s}" ry="${29 * s}" fill="${V(shade(c, ((i * 7 + r * 3) % 5 - 2) * 0.03), 0.15, 0.3)}" stroke="${shade(c, -0.5)}" stroke-width="${3 * s}"/><path d="M${x0 + (i * 104 + (r % 2) * 52 - 34) * s},${y + r * 46 * s} h${68 * s}" stroke="${shade(c, -0.25)}" stroke-width="${2.5 * s}"/>`; return g; }
// взрыв: огонь → столб земли и дым; k — секунды от начала
function boom(x, y, s, k) {
  if (k < 0 || k > 2.6) return '';
  const f = clamp(1 - k / 0.45), r = io(clamp(k / 0.5)), fade = clamp((2.6 - k) / 1.4); reseed(Math.round(x + y)); let g = '';
  for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.18 + 0.64 * rnd()), d = r * (90 + rnd() * 170) * s; g += `<circle cx="${x + Math.cos(a) * d + k * 12}" cy="${y + Math.sin(a) * d - k * 14}" r="${(30 + rnd() * 46) * s * (0.5 + r * 0.7)}" fill="${i % 3 ? '#3c3228' : '#5c4c3a'}" opacity="${0.75 * fade}"/>`; }
  for (let i = 0; i < 10; i++) { const a = -Math.PI * rnd(), v = (220 + rnd() * 260) * s; const px = x + Math.cos(a) * v * k, py = y + Math.sin(a) * v * k * 1.6 + 420 * s * k * k; if (py < y) g += `<circle cx="${px}" cy="${py}" r="${(5 + rnd() * 7) * s}" fill="#2a2018"/>`; }
  return `<g filter="url(#blur4)">${g}</g>` + glow(x, y - 30 * s, 320 * s * (0.6 + r * 0.6), '#ffb04a', f) + (f > 0 ? `<circle cx="${x}" cy="${y - 40 * s}" r="${90 * s * r}" fill="#fff0b8" opacity="${f}"/>` : '');
}
// самолёт в профиль, нос вправо, изломанное крыло
function plane(x, y, s, rot, t, c = '#4c565a') {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M-190,-6 Q-60,-34 60,-32 Q130,-28 156,-4 Q130,22 40,22 Q-80,18 -190,4 Z" fill="${V(c, 0.25, 0.3)}" stroke="#20282a" stroke-width="4"/><path d="M-184,-4 L-206,-66 L-168,-66 L-136,-14 Z" fill="${c}" stroke="#20282a" stroke-width="4"/><path d="M-20,-30 Q-6,-60 34,-58 Q64,-54 74,-30 Z" fill="#9ab8c4" stroke="#20282a" stroke-width="4"/><path d="M24,-57 V-31" stroke="#20282a" stroke-width="4"/><path d="M-40,2 L70,2 L40,34 L-6,64 L-60,58 L-34,30 Z" fill="${shade(c, -0.15)}" stroke="#20282a" stroke-width="4"/><path d="M26,34 L36,70 M36,70 l-18,0" stroke="#20282a" stroke-width="7"/><ellipse cx="38" cy="76" rx="20" ry="12" fill="#22282a"/><path d="M150,-14 L176,-4 L150,8 Z" fill="#b83a2c"/><ellipse cx="172" cy="-4" rx="5" ry="${62 * (0.7 + 0.3 * Math.abs(wave(t, 7)))}" fill="#dfe6e8" opacity="0.4"/><path d="M-112,-16 h30 M-97,-28 v24" stroke="#e8e8e0" stroke-width="7"/></g>`;
}
// грузовик-полуторка в профиль, нос вправо; (x, y) — низ колёс, длина ≈ 620·s
function truck(x, y, s, bounce = 0, tent = true) {
  const c = '#5c6844', dk = '#2a3020', wh = (cx) => `<circle cx="${cx}" cy="-46" r="46" fill="#1c1e1c"/><circle cx="${cx}" cy="-46" r="25" fill="${V(c, 0.1, 0.3)}"/><circle cx="${cx}" cy="-46" r="8" fill="${dk}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})"><g transform="translate(0 ${bounce})">` + rect(-300, -92, 560, 20, dk) + rect(-310, -176, 330, 88, V('#77643c', 0.15, 0.3), 4, 'stroke="#3c301a" stroke-width="4"') + [0, 1, 2].map((i) => `<path d="M-310,${-152 + i * 24} H20" stroke="#4e4022" stroke-width="3"/>`).join('')
    + (tent ? `<path d="M-306,-176 V-296 Q-300,-326 -260,-328 H-30 Q12,-326 16,-296 V-176 Z" fill="${V('#6e7450', 0.18, 0.3)}" stroke="${dk}" stroke-width="4"/><path d="M-200,-328 V-176 M-94,-328 V-176" stroke="#4c5236" stroke-width="5"/>` : '')
    + `<path d="M34,-92 V-262 Q36,-280 56,-280 H150 Q166,-278 168,-262 L172,-184 L288,-172 Q306,-168 306,-150 V-92 Z" fill="${V(c, 0.2, 0.3)}" stroke="${dk}" stroke-width="4"/><path d="M66,-254 H142 L146,-190 H66 Z" fill="#a8c0c4" stroke="${dk}" stroke-width="4"/><path d="M196,-160 v50 M218,-158 v48 M240,-156 v46" stroke="${dk}" stroke-width="5"/><circle cx="302" cy="-146" r="15" fill="#fff2c0" stroke="${dk}" stroke-width="4"/>${rect(296, -108, 26, 16, dk)}<path d="M172,-92 Q190,-118 236,-118 Q284,-116 292,-84" stroke="${shade(c, -0.25)}" stroke-width="14" fill="none"/></g>` + wh(-220) + wh(-112) + wh(232) + '</g>';
}
const road = (c0, c1, y) => rect(-900, y, 2880, 1800, V(c0, 0.1, 0.45)) + `<path d="M-900,${y + 210} Q400,${y + 150} 1980,${y + 220} V2820 H-900 Z" fill="${V(c1, 0.12, 0.45)}"/>`;

// ================= ПЛАНЫ =================
const shots = {
  // 1. ХУК. Небо → лес (горизонт 1230) → дорога → указатель (560,1440), грузовик (860,1440) → Егор в рост (330,1545). Самолёт: слева направо y 770 → падает за лес.
  shoot(t, T) {
    const hit = at(1.9), k = clamp(t / hit), f = clamp((t - hit) / 1.15);
    const px = t < hit ? lerp(-40, 720, k) : lerp(720, 985, f), py = t < hit ? 775 + wave(t, 0.8) * 8 : 775 + 470 * f * f, rot = t < hit ? 3 : lerp(3, 62, io(f));
    let g = sky('#46505c', '#c27a4c', '#f2b46a') + glow(760, 1170, 560, '#ffd08a', 0.75) + clouds(t, 620, '#5a4a48', 0.6, 9, 22, 5) + clouds(t, 860, '#f0b880', 0.4, 6, 14, 15);
    // дым за самолётом
    if (t > hit) for (let i = 0; i < 16; i++) { const q = f * i / 15, age = (f - q); g += `<circle cx="${lerp(720, 985, q)}" cy="${775 + 470 * q * q - age * 30}" r="${18 + age * 60}" fill="#241e1c" opacity="${0.7 - age * 0.35}"/>`; }
    if (f < 1) g += (t > hit ? glow(px, py, 90, '#ff8a30', 0.9) : '') + plane(px, py, 0.72, rot, t);
    g += glow(985, 1220, 380 * clamp((t - hit - 1.1) * 5), '#ff9a3a', clamp(1.5 - (t - hit - 1.1)) * (t > hit + 1.1 ? 0.9 : 0));
    g += par(lerp(16, -20, io(t / T)), 0, forest(1250, 190, '#2c3430', 7, 52)) + road('#5e5236', '#7c6a4a', 1236);
    g += rect(608, 1240, 14, 210, '#4a3420') + `<path d="M512,1226 H694 L732,1262 L694,1298 H512 Z" fill="${V('#b8a070', 0.15, 0.15)}" stroke="#4a3420" stroke-width="6"/>` + txt(608, 1273, 'НА ФРОНТ', 30, '#3a2818', 1, 900, 0);
    g += shadow(990, 1444, 260) + truck(990, 1446, 0.78, wave(t, 6) * 1.5);
    const x = 330, y = 1550, s = 1.16, q = geo(x, y, s, EGOR), low = on(t, 2.75, 0.55);
    const S = [x + 40, q.sy], track = Math.atan2(lerp(py, 775, clamp(f * 9)) - S[1], Math.max(60, lerp(px, 740, clamp(f * 9)) - S[0])) * 180 / Math.PI;
    const ang = lerp(clamp(track, -34, 0), 14, low), kick = pulse(t, 1.9, 0.3), sh = on(t, 1.95, 0.3);
    g += shadow(x, y - 6, 170) + aim(egor, x, y, s, EGOR, { ang, wrap: false, flash: pulse(t, 1.9), kick, dy: low * 40, look: lerp(0.8, 0.35, low), frown: lerp(0.6, -0.5, sh), squint: sh < 0.5, lookUp: lerp(0.9, -0.5, low), nod: lerp(-0.6, 0.5, low), blink: t > 2.6 && t < 2.72, strap: true, rot: -kick * 3 });
    if (t > hit) for (let i = 0; i < 4; i++) { const a = ang * Math.PI / 180, r = (t - hit) * 0.7 - i * 0.14; if (r > 0 && r < 1) g += `<circle cx="${x - 40 + Math.cos(a) * 545 + r * 20}" cy="${q.sy + low * 46 + Math.sin(a) * 545 - r * 150}" r="${10 + r * 34}" fill="#e8dcd0" opacity="${0.45 * (1 - r)}"/>`; }
    g += grass(t, 1640, '#5a4e30', 3, 48, 90);
    const z = lerp(lerp(1.04, 1.0, clamp(t / 1.2)), 1.2, on(t, 2.0, 1.5));
    return { cam: camTo(z, lerp(540, 480, on(t, 2.0, 1.5)), 1100, 540, 1100), els: [g, grade('#ffb060', 0.14), topShade(720, 0.6)] };
  },

  // 2. Сверхобщий: дорога уходит от (1080,1500) к (640,960); грузовики на трёх планах; стикер слева (290,1130), Егор у обочины (650,1560).
  convoy(t, T) {
    let g = sky('#3c4652', '#a86a4a', '#e0a066') + glow(860, 930, 420, '#ffc078', 0.6) + clouds(t, 640, '#4a4042', 0.7, 9, 26, 9) + forest(985, 130, '#2e3632', 21, 40);
    g += rect(-900, 975, 2880, 1900, V('#6a5e3c', 0.1, 0.45)) + `<path d="M690,975 L760,975 L1500,1900 L560,1900 Z" fill="${V('#8a7652', 0.12, 0.35)}"/>`;
    reseed(14); for (let i = 0; i < 24; i++) g += `<ellipse cx="${-100 + rnd() * 1300}" cy="${1040 + rnd() * 560}" rx="${30 + rnd() * 70}" ry="${6 + rnd() * 10}" fill="${rnd() < 0.5 ? '#4e4630' : '#84764c'}" opacity="0.6"/>`;
    // самолёты проходят под текстом
    [[0, 760, 0.3], [0.7, 815, 0.24], [1.5, 770, 0.27]].forEach(([d, y, s]) => { const k = (t * 0.33 + 0.28 - d * 0.3); g += plane(lerp(-150, 1250, k), y + k * 30, s, 5, t, '#3a4448'); });
    const jolt = (w) => { const k = t - at(w); return k > 0 ? Math.exp(-k * 5) * Math.sin(k * 34) : 0; };
    g += truck(735, 1040, 0.2, 0) + boom(860, 1050, 0.55, t - at(2.75)) + truck(800, 1120, 0.33, jolt(2.75) * 10) + boom(565, 1130, 0.7, t - at(3.15)) + boom(990, 1230, 0.85, t - at(1.5)) + truck(880, 1290, 0.52, jolt(1.5) * 12);
    // солдаты разбегаются
    [[700, 1190, -40], [780, 1240, 60], [1000, 1360, 40], [610, 1260, -60]].forEach(([x, y, dx], i) => { const k = clamp(t / 4), X = x + dx * k * 1.6, s = 0.26 + (y - 1190) * 0.0008; g += shadow(X, y, 36) + red(i % 3, X, y + Math.abs(wave(t, 2, i)) * -8, s, { id: 'run' + i, step: wave(t, 1.8, i), rot: (dx > 0 ? 9 : -9), look: dx > 0 ? 0.8 : -0.8 }); });
    g += boom(560, 1420, 0.8, t - at(3.75)) + sticker('hero-cut', t, 285, 1130, 470, 0.33, -3);
    const up = on(t, 3.55, 0.5), x = 648, y = 1560, s = 0.78, ang = lerp(28, -34, up);
    g += shadow(x, y - 4, 120) + aim(egor, x, y, s, EGOR, { legs: lerp(1.0, 1.3, up), ang, wrap: false, dy: (1 - up) * 50, flash: pulse(t, 4.8, 0.32), kick: pulse(t, 4.8, 0.3), look: 0.7, lookUp: lerp(-0.2, 1, up), frown: lerp(-0.4, 0.6, up), blink: blink(t, 1), strap: true });
    g += grass(t, 1680, '#4a4228', 6, 48, 100);
    const j = (jolt(2.75) + jolt(3.15)) * 0;
    return { cam: camTo(lerp(1.14, 1.0, io(t / T)), 540, lerp(1190, 1130, io(t / T)) + j, 540, 1130), els: [g, grade('#ff9a58', 0.12), topShade(720, 0.6)] };
  },

  // 3. А: силуэты четверых на гребне дороги. Б: окоп — земля напротив, бруствер (верх 930), стенка из досок 1010–1510, трое бойцов (190, 500, 960), винтовка без хозяина (735).
  trench(t, T) {
    const cut = io((t - at(1.6)) / 0.5), els = [];
    if (cut < 1) {
      const k = clamp(t / 2.3);
      let a = sky('#2a3448', '#7a5a5c', '#e09a68') + glow(700, 1180, 520, '#ffb878', 0.8) + clouds(t, 660, '#3a3a4c', 0.7, 9, 16, 9) + par(-k * 24, 0, forest(1260, 170, '#28282e', 11, 52)) + `<path d="M-900,1330 Q540,1250 1980,1340 V2820 H-900 Z" fill="${V('#26221f', 0.08, 0.5)}"/>`;
      [[180, 0.72], [395, 0.8], [625, 0.76], [850, 0.7]].forEach(([x, s], i) => { const X = x - 60 + k * 120, y = 1420 + (i % 2) * 14, st = wave(t, 0.95, i * 1.7), F = i === 1 ? egor : (...r) => red(i % 3, ...r); [['#f0a868', -4], ['#14110f', 0]].forEach(([c, d]) => a += par(d, d, F(X, y - Math.abs(st) * 6, s, { id: 'w' + i + d, dark: c, step: st, nod: 1.2 + st * 0.4, rot: 3, back: rifle(X - 86 * s, y - 130 * s, s * 0.95, -72, { wrap: false }), L: [X - 88 * s, geo(X, y, s, EGOR).sy + (214 + st * 14) * s], R: [X + 92 * s, geo(X, y, s, EGOR).sy + (214 - st * 14) * s] }))); });
      els.push(wrap(lerp(1, 1.06, k), 540, 1150, 540, 1150, a));
    }
    if (cut > 0) {
      let b = sky('#5a6468', '#8c9490', '#b8b4a4') + clouds(t, 640, '#4e5658', 0.7, 9, 14, 3) + forest(880, 120, '#4c5650', 31, 44) + rect(-900, 868, 2880, 400, V('#6e664c', 0.05, 0.3));
      for (let i = 0; i < 9; i++) b += `<path d="M${-60 + i * 150},872 v-56 M${-84 + i * 150},828 l48,34 M${-36 + i * 150},828 l-48,34" stroke="#3a3830" stroke-width="7"/>`; b += `<path d="M-300,838 Q540,856 1400,836" stroke="#3a3830" stroke-width="3" fill="none"/>`;
      b += rect(-900, 985, 2880, 1900, V('#5a4a34', 0.08, 0.4)); for (let i = -4; i < 16; i++) b += rect(i * 96, 1010, 90, 590, V(shade('#7a6242', ((i * 5) % 3 - 1) * 0.05), 0.08, 0.4), 3); [1120, 1400].forEach((y) => b += rect(-900, y, 2880, 22, '#4a3a26'));
      b += bags(-320, 945, 17, 2, '#8e7e58') + rect(-900, 1590, 2880, 1300, V('#4e4030', 0.08, 0.45)); for (let i = -4; i < 12; i++) b += rect(i * 150, 1604, 140, 30, '#6a5538', 4);
      // пули по брустверу: трасса справа, фонтанчик
      [[4.67, 250], [5.0, 860], [5.33, 420], [3.9, 640]].forEach(([w, x], i) => { const k = t - at(w); if (k > 0 && k < 0.09) b += `<path d="M1300,${780 + i * 16} L${x},930" stroke="#fff0b0" stroke-width="5" opacity="0.8"/>`; if (k > 0.03 && k < 0.8) for (let j = 0; j < 7; j++) b += `<circle cx="${x + (j - 3) * 16 * (1 + k * 2)}" cy="${925 - Math.sin(clamp(k / 0.8) * Math.PI) * (50 + (j * 37) % 60)}" r="${8 + k * 26}" fill="#b09c70" opacity="${0.7 * (1 - k / 0.8)}"/>`; });
      // осиротевшая винтовка снайпера
      const L = on(t, 3.05, 0.4); b += glow(742, 1330, 330, '#ffe2a0', 0.65 * L) + rifle(716, 1588, 1.0, -84, { scope: true, glint: 0.7 * Math.sin(clamp((t - at(3.2)) / 0.7) * Math.PI) }) + `<g transform="translate(806 1568)"><path d="M-62,18 Q-66,-58 0,-60 Q66,-58 62,18 Q0,4 -62,18 Z" fill="${V('#4c5a44', 0.25, 0.3)}"/>${star(0, -22, 13)}</g>`;
      const du = (w) => Math.exp(-Math.max(0, t - at(w)) * 5) * (t > at(w) ? 1 : 0), sink = du(4.67) + du(5.0) + du(5.33);
      const sol = (i, x, s, o) => { const y = 1615 + sink * 12, q = geo(x, y, s, { ...RED[i], ...o }); return shadow(x, 1613, 130) + red(i, x, y, s, { nod: 1 + sink * 0.8, blink: blink(t, i) || sink > 0.7, ...o, L: o.L?.(q), R: o.R?.(q), held: o.h?.(q) }); };
      b += sol(1, 175, 0.96, { legs: 1.02, look: 0.7, L: (q) => [130, q.sy + 175], R: (q) => [238, q.sy + 130], h: (q) => rifle(116, q.sy + 285, 0.85, -64, { wrap: false }) });
      const ping = t - at(5.6), stick = [486, 985 - 0], rise = on(t, 3.75, 0.7);
      const hy = lerp(1230, 905, rise), hel = (dx, dy, r) => `<g transform="translate(${604 + dx} ${hy + dy}) rotate(${r})"><path d="M-66,22 Q-70,-62 0,-64 Q70,-62 66,22 Q0,6 -66,22 Z" fill="${V('#4c5a44', 0.25, 0.3)}" stroke="#263024" stroke-width="4"/>${star(0, -24, 13)}</g>`;
      b += rect(599, hy, 10, 400, '#6a4a2a', 4) + (ping > 0 ? hel(-ping * 420, -Math.sin(clamp(ping / 0.8) * Math.PI) * 130 + ping * 90, -ping * 620) + glow(604, hy - 30, 130, '#fff0b0', clamp(1 - ping * 6)) : hel(wave(t, 0.9) * 3, 0, wave(t, 0.9) * 4));
      b += sol(0, 440, 1.0, { legs: 1.02, look: 0.5, lookUp: 0.6, L: (q) => [398, q.sy + 190], R: () => [604, hy + 335] });
      b += sol(2, 965, 0.98, { legs: 1.02, look: -0.8, L: (q) => [912, q.sy + 150], R: (q) => [1000, q.sy + 165], h: (q) => rifle(884, q.sy + 300, 0.85, -66, { wrap: false }) });
      const k = io((t - 1.6) / (T - 1.6));
      els.push(wrap(lerp(1.1, 1.14, k), lerp(470, 610, k), 1160, 540, 1130, b, cut));
    }
    return { els: [...els, grade('#c8d0c0', 0.08), topShade(720, 0.6)] };
  },

  // 4. А: блиндаж — брёвна, стол с лампой в центре сзади, лейтенант (300,1545), Егор (760,1560). Б: снежная тайга, Егор на лыжах (420,1500), белка на ветке справа.
  lieutenant(t, T) {
    const inB = io((t - at(1.7)) / 0.5) * (1 - io((t - at(4.45)) / 0.5)), els = [];
    if (inB < 1) {
      let a = full(V('#3a2a1c', 0.1, 0.4)); for (let i = 0; i < 12; i++) a += rect(-900, 560 + i * 84, 2880, 78, V(shade('#6a4a2e', ((i * 3) % 4 - 1.5) * 0.04), 0.1, 0.4), 30);
      [70, 1010].forEach((x) => a += rect(x - 32, -900, 64, 2430, V('#7a5636', 0.15, 0.35)));
      a += rect(400, 800, 290, 210, '#c4b48a', 3, 'stroke="#4a3420" stroke-width="7"') + `<path d="M420,930 Q490,850 560,900 T676,860" stroke="#7a8a60" stroke-width="10" fill="none"/><path d="M430,960 Q540,920 670,960" stroke="#a83a3a" stroke-width="5" stroke-dasharray="14 9" fill="none"/>`;
      a += rect(-900, 1512, 2880, 1300, V('#4a3624', 0.1, 0.45)) + rect(430, 1290, 220, 220, V('#6e5434', 0.12, 0.35), 4, 'stroke="#33241a" stroke-width="6"') + txt(540, 1420, 'kinoplot.film', 22, '#33241a', 0.75, 700, 0);
      const fl = 0.85 + 0.15 * wave(t, 2.1) * wave(t, 0.7); a += glow(540, 1200, 560, '#ffb850', 0.75 * fl) + rect(514, 1240, 52, 50, V('#b08a4a', 0.2, 0.3), 5) + `<path d="M526,1240 Q512,1190 532,1160 H548 Q568,1190 554,1240 Z" fill="#fff0c0" opacity="0.65"/><path d="M540,1234 Q526,1212 540,1186 Q554,1212 540,1234 Z" fill="#ffb030"/>`;
      const lx = 290, ly = 1548, ls = 1.2, lq = geo(lx, ly, ls, LEIT), ex = 770, ey = 1556, es = 1.16, eq = geo(ex, ey, es, EGOR);
      const give = on(t, 5.1, 0.6), take = on(t, 5.5, 0.45), rx = lerp(lx + 150, 556, give), ry = lerp(1500, 1440, give);
      const gun = rifle(rx, ry, 0.98, -88, { scope: true, glint: Math.sin(clamp((t - at(5.7)) / 0.6) * Math.PI) * 0.7 }), gy = (d) => ry - d;
      a += shadow(lx, ly - 6, 160) + shadow(ex, ey - 6, 160) + gun;
      a += leit(lx, ly, ls, { look: lerp(-0.2, 0.85, on(t, 0.4)), nod: wave(t, 0.4) * 0.5 - on(t, 4.8, 0.25) * 0.6, blink: blink(t, 1), strap: true, R: [rx - 2, gy(255)], L: handPath(t, [[0, [lx - 128, lq.sy + 268]], [at(0.5), [lx - 26, lq.headY + 112], { dur: 0.5 }], [at(4.7), [lx - 124, lq.sy + 262], { dur: 0.5 }]]) });
      a += egor(ex, ey, es, { look: lerp(-0.8, -0.55, take), frown: lerp(-0.1, 0.35, take), nod: wave(t, 0.3, 1) * 0.4, blink: blink(t, 2.4), strap: true, L: [lerp(ex - 120, rx + 4, take), lerp(eq.sy + 262, gy(170), take)], R: [ex + 118, eq.sy + 260] });
      const k = io(t / T); els.push(wrap(lerp(1.0, 1.13, k), 540, lerp(1120, 1080, k), 540, 1110, a));
    }
    if (inB > 0) {
      const k = clamp((t - at(1.7)) / 3.2);
      let b = sky('#5e86a8', '#bcd4e4', '#f4ead8') + glow(780, 940, 420, '#fff4d8', 0.9) + par(-k * 20, 0, forest(1130, 210, '#6a8898', 41, 60, 0.7)) + par(-k * 50, 0, forest(1240, 330, '#3e5a62', 43, 120, 0.85)) + `<path d="M-900,1220 Q300,1180 700,1240 T1980,1220 V2820 H-900 Z" fill="${V('#e8f0f8', 0.3, 0.2)}"/>`;
      b += `<path d="M-300,1580 Q400,1530 1500,1560" stroke="#b4c8da" stroke-width="10" fill="none"/>`;
      const x = lerp(330, 440, io(k)), y = 1505, s = 1.02, F = { ...EGOR, uni: false, pilotka: false, fur: true, shirt: '#7a5234', pants: '#5a4030' };
      b += shadow(x, y + 4, 150, 0.2) + `<path d="M${x - 200},${y + 8} H${x + 190} Q${x + 236},${y + 6} ${x + 250},${y - 26}" stroke="#7a4c2a" stroke-width="13" fill="none" stroke-linecap="round"/>` + aim(who(F), x, y, s, F, { ang: lerp(22, -24, on(t, 2.5, 0.7)), wrap: false, look: 0.7, frown: 0.4, lookUp: 0.4, blink: blink(t, 2.2) });
      // белка на ветке: замерла и прыгает на «первый день»
      const jump = io((t - at(3.7)) / 0.6), sx = lerp(820, 1010, jump), sy = 1010 - Math.sin(jump * Math.PI) * 130;
      b += fir(985, 1500, 780, '#2e4a50', 0.9) + `<path d="M1000,1050 Q880,1030 760,1052" stroke="#5a3e28" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M790,1036 Q880,1016 980,1034" stroke="#f0f6fc" stroke-width="12" fill="none" stroke-linecap="round"/>`;
      b += `<g transform="translate(${sx} ${sy}) rotate(${-14 * Math.sin(jump * Math.PI)})"><path d="M30,14 Q86,8 78,-54 Q70,-100 34,-84 Q58,-62 42,-30 Q34,-8 16,8 Z" fill="${V('#c4602a', 0.2, 0.2)}"/><ellipse cx="4" cy="-6" rx="28" ry="34" fill="${V('#b85626', 0.2, 0.2)}"/><ellipse cx="-6" cy="2" rx="14" ry="22" fill="#f4e4d0"/><circle cx="-14" cy="-46" r="22" fill="#b85626"/><path d="M-22,-62 l2,-24 l12,18 Z M-6,-64 l8,-20 l6,20 Z" fill="#8a3e18"/><circle cx="-22" cy="-48" r="4.5" fill="#140c08"/><circle cx="-36" cy="-42" r="3.5" fill="#40201a"/><ellipse cx="-20" cy="-14" rx="10" ry="6" fill="#8a3e18"/></g>`;
      reseed(5); for (let i = 0; i < 60; i++) { const q = (rnd() + t * (0.05 + rnd() * 0.05)) % 1; b += `<circle cx="${rnd() * 1200 - 60 + wave(t, 0.2, i) * 24}" cy="${560 + q * 1100}" r="${2 + rnd() * 5}" fill="#fff" opacity="0.8"/>`; }
      els.push(wrap(lerp(1.1, 1.0, io(k)), 560, 1130, 540, 1130, b, inB));
    }
    return { els: [...els, topShade(720, 0.58)] };
  },

  // 5. Прицел во весь кадр: круг (540,1144) r 445. Внутри: лес, бруствер с мешками, пулемётчик и второй номер за мешками, пулемёт влево-на нас.
  gun(t, T) {
    const hit = 1.87, dead = t > at(hit), kick = dead ? Math.exp(-(t - at(hit)) * 5) * Math.sin(Math.min(1, (t - at(hit)) * 12) * Math.PI / 2) : 0, set = on(t, 0.9, 0.8);
    const ox = lerp(wave(t, 0.5) * 34, wave(t, 0.4) * 5, set) + lerp(70, 0, io(t / at(1.5))), oy = lerp(wave(t, 0.7, 1) * 20, wave(t, 0.5, 1) * 4, set) - kick * 60, hide = on(t, hit + 0.08, 0.35);
    let g = sky('#8a9ea6', '#c8d2cc', '#e8e2cc') + clouds(t, 640, '#ffffff', 0.4, 6, 10, 2) + forest(1040, 260, '#5a6e64', 51, 66) + rect(-900, 1030, 2880, 1800, V('#7a7450', 0.1, 0.4));
    const man = (F, B, x, s, d) => { const y = 1650 + hide * d, q = geo(x, y, s, B); return F(x, y, s, { id: 'm' + x, look: -0.3, blink: false, frown: hide > 0.2 ? -0.6 : 0.7, nod: hide * 2, L: [x - 70, q.sy + 70], R: [x + 60, q.sy + 80] }); };
    g += man(obs, OBS, 690, 1.0, 230) + man(schulz, { ...SCHULZ, camo: false }, 500, 1.06, 250);
    const fire = !dead && (t * 11) % 1 < 0.55, rec = !dead ? wave(t, 11) * 5 : 0, tilt = dead ? 24 * io((t - at(hit)) / 0.4) : 0;
    const mg = `<g transform="translate(${500 + rec} 1172) rotate(${tilt})">` + rect(-190, -13, 250, 26, V('#2c2e2e', 0.25, 0.2), 6) + Array.from({ length: 8 }, (_, i) => `<circle cx="${-166 + i * 22}" cy="0" r="5" fill="#0e1010"/>`).join('') + rect(40, -24, 130, 46, V('#34363a', 0.2, 0.3), 6) + rect(-226, -7, 40, 14, '#1c1e1e', 3) + `<path d="M90,22 q-4,40 30,60" stroke="#c8a040" stroke-width="13" stroke-dasharray="6 5" fill="none"/></g>`;
    g += `<path d="M430,1186 L396,1270 M430,1186 L470,1270" stroke="#22242a" stroke-width="11"/>` + mg;
    if (fire) g += glow(262, 1172, 170, '#ffd070', 1) + `<path d="M276,1172 L230,1134 L236,1160 L150,1172 L236,1184 L228,1212 Z" fill="#fff2b8"/>`;
    if (dead) for (let i = 0; i < 6; i++) { const q = ((t - at(hit)) * 0.6 + i / 6) % 1; g += `<circle cx="${310 + q * 40 + wave(q, 1, i) * 20}" cy="${1080 - q * 260}" r="${12 + q * 46}" fill="#d8d8d0" opacity="${0.5 * (1 - q) * clamp((t - at(hit)) * 3)}"/>`; }
    if (dead && t < at(hit) + 0.5) { const k = (t - at(hit)) / 0.5; for (let j = 0; j < 9; j++) g += `<circle cx="${430 + (j - 4) * 26 * k}" cy="${1220 - Math.sin(k * Math.PI) * (40 + j * 17 % 90)}" r="${9 + k * 16}" fill="#b8a478" opacity="${0.8 * (1 - k)}"/>`; }
    g += bags(120, 1268, 10, 10, '#8e8258', 1) + grass(t, 1430, '#6a6a40', 8, 46, 120);
    const cx = 540, cy = 1144, r = 445, m = '#0a0c0c';
    let o = `<path fill-rule="evenodd" d="M-900,-900 H1980 V2820 H-900 Z M${cx - r},${cy} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 Z" fill="#050707"/><circle cx="${cx}" cy="${cy}" r="${r + 8}" fill="none" stroke="#23282a" stroke-width="26"/><circle cx="${cx}" cy="${cy}" r="${r - 26}" fill="none" stroke="#000" stroke-width="52" opacity="0.35" filter="url(#blur20)"/>`;
    o += `<path d="M${cx},${cy + r} V${cy + 12} M${cx - 13},${cy + r} V${cy + 60} L${cx},${cy + 12} L${cx + 13},${cy + 60} V${cy + r} Z M${cx - r},${cy + 34} H${cx - 86} M${cx + r},${cy + 34} H${cx + 86}" stroke="${m}" stroke-width="9" fill="${m}"/><path d="M${cx - 320},${cy - 300} Q${cx - 180},${cy - 400} ${cx},${cy - 405}" stroke="#fff" stroke-width="14" opacity="0.16" fill="none" stroke-linecap="round"/>`;
    const z = lerp(1.12, 1.3, io(t / T)); // мир под прицелом приближается, сетка стоит
    return { els: [wrap(z, 480, 1130, 540 + ox, 1164 + oy, g), par(0, kick * 14, o)] };
  },

  // 6. А: немцы в окопе: наблюдатель с биноклем (380), Шульц (760), мешки спереди с y 1330. Б: сверху — поле, Егор ползёт, чужой прицел ищет его.
  hunted(t, T) {
    const cut = io((t - at(2.0)) / 0.5), els = [];
    if (cut < 1) {
      let a = sky('#5e666c', '#9aa09a', '#c4bca8') + clouds(t, 640, '#50585c', 0.7, 9, 14, 13) + forest(1100, 250, '#48524e', 61, 64) + rect(-900, 1085, 2880, 1800, V('#5a5238', 0.05, 0.4));
      const x = 350, y = 1790, s = 1.4, q = geo(x, y, s, OBS), low = on(t, 1.0, 0.45), by = lerp(q.headY + 10, q.sy + 130, low);
      const bin = [-1, 1].map((d) => rect(x + d * 40 - 36, by - 40, 72, 92, V('#26282a', 0.25, 0.2), 10) + `<circle cx="${x + d * 40}" cy="${by + 6}" r="29" fill="#14181a"/><circle cx="${x + d * 40}" cy="${by + 6}" r="23" fill="#7a9aa8"/><path d="M${x + d * 40 - 12},${by - 4} q8,-8 18,-4" stroke="#e8f4f8" stroke-width="5" fill="none"/>`).join('') + rect(x - 14, by - 10, 28, 24, '#1c1e20');
      a += obs(x, y, s, { look: lerp(0, 0.8, low), frown: 0.6, blink: blink(t, 2.6), held: bin, elbowUp: true, L: [x - 92, by + 20], R: [x + 92, by + 20] });
      const X = 765, Y = 1800, S = 1.42, Q = geo(X, Y, S, SCHULZ), up = on(t, 1.3, 0.5);
      a += schulz(X, Y, S, { id: 'sA', look: lerp(-0.7, -0.05, up), nod: lerp(2.2, -0.2, up), frown: lerp(0.3, 0.95, up), held: rifle(X - 60, Y - 60, S * 0.95, -80, { scope: true }), L: [X - 34, Q.sy + 210], R: [X + 40, Q.sy + 270] });
      a += bags(-200, 1420, 14, 13, '#7e7452', 1.15) + grass(t, 1740, '#4c4830', 9, 48, 120);
      els.push(wrap(lerp(1.0, 1.1, io(t / 2.5)), 560, 1120, 540, 1110, a));
    }
    if (cut > 0) {
      const k = clamp((t - at(2.0)) / (T - at(2.0)));
      let b = full(V('#7c7a48', 0.05, 0.15)); reseed(71);
      for (let i = 0; i < 40; i++) b += `<ellipse cx="${-300 + rnd() * 1800}" cy="${100 + rnd() * 1900}" rx="${90 + rnd() * 170}" ry="${40 + rnd() * 80}" fill="${['#66683a', '#948e58', '#565c34', '#a49a62'][i % 4]}" opacity="0.4" filter="url(#blur20)"/>`;
      for (let i = 0; i < 420; i++) { const x = -300 + rnd() * 1800, y = 100 + rnd() * 1900, a = -0.9 + rnd() * 0.7 + wave(t, 0.35, x * 0.01) * 0.12, c = ['#5c6236', '#a49c60', '#4e5630', '#b4a870'][i % 4]; b += `<g stroke="${c}" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.8">` + [-0.35, 0, 0.35].map((j) => { const l = 26 + rnd() * 26; return `<path d="M${x},${y} Q${x + Math.cos(a + j) * l * 0.6},${y + Math.sin(a + j) * l * 0.4} ${x + Math.cos(a + j) * l},${y + Math.sin(a + j) * l}"/>`; }).join('') + '</g>'; }
      // следы лося
      for (let i = 0; i < 9; i++) { const a = on(t, 2.95 + i * 0.06, 0.25), x = 80 + i * 118, y = 1500 - i * 62 + (i % 2) * 54; b += `<g transform="translate(${x} ${y}) rotate(62)" opacity="${0.75 * a}"><path d="M-16,20 Q-24,-14 -4,-30 Q0,0 -4,22 Z M16,20 Q24,-14 4,-30 Q0,0 4,22 Z" fill="#3e3820"/></g>`; }
      // Егор сверху: тело вдоль ползка, голова вправо-вверх
      const ph = t * 0.55 * Math.PI * 2, mv = k * 130 + Math.sin(ph * 2) * 4, C = [400 + mv, 1225 - mv * 0.52], c = EGOR.shirt, st = Math.sin(ph) * 26, stop = 1 - on(t, 4.6, 0.3);
      const leg = (d, s2) => `<path d="M-120,${d * 34} L${-215 + s2 * stop},${d * 58} L${-330 + s2 * stop},${d * 44}" stroke="#7d6a46" stroke-width="54" fill="none" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="${-352 + s2 * stop}" cy="${d * 44}" rx="38" ry="22" fill="#2c2018"/>`;
      let e = `<ellipse cx="-90" cy="26" rx="290" ry="100" fill="#000" opacity="0.25" filter="url(#blur8)"/>` + leg(-1, st) + leg(1, -st) + rifle(70, 62, 0.72, -4, { scope: true });
      e += `<path d="M-150,-66 Q-20,-96 66,-84 Q96,0 66,84 Q-20,96 -150,66 Q-168,0 -150,-66 Z" fill="${V(c, 0.12, 0.22)}" stroke="${shade(c, -0.45)}" stroke-width="4"/><path d="M-132,-66 V66" stroke="#5a3a22" stroke-width="20"/><path d="M40,-80 L60,-34 M40,80 L60,34" stroke="#3c3a34" stroke-width="20" stroke-linecap="round"/><path d="M-110,-50 Q0,10 62,60" stroke="#5e4426" stroke-width="12" fill="none"/>`;
      e += arm2d({ S: [52, -78], target: [178 + st * stop * 0.7, -62], s: 1, side: -1, sleeve: c, skin: EGOR.skin, w: 44, L1: 90, L2: 88, id: 'top1' }) + arm2d({ S: [52, 78], target: [176 - st * stop * 0.7, 66], s: 1, side: 1, sleeve: c, skin: EGOR.skin, w: 44, L1: 90, L2: 88, id: 'top2' });
      e += `<circle cx="104" cy="0" r="50" fill="#14100e"/><path d="M50,0 Q80,-52 160,-12 Q168,0 160,12 Q80,52 50,0 Z" fill="${V(shade(c, 0.12), 0.15, 0.15)}" stroke="${shade(c, -0.4)}" stroke-width="4"/><path d="M58,0 H158" stroke="${shade(c, -0.35)}" stroke-width="5"/>`;
      b += `<g transform="translate(${C[0]} ${C[1]}) rotate(-27)">${e}</g>`;
      // чужой прицел
      const p = handPath(t, [[0, [1000, 860]], [at(3.0), [760, 1420], { dur: 0.9 }], [at(3.9), [330, 1010], { dur: 0.7 }], [at(4.6), [C[0] + 66, C[1] - 30], { dur: 0.45 }]]), X = t > at(5.05) ? [C[0] + 66, C[1] - 30] : p, lock = on(t, 4.95, 0.3), col = lock > 0.5 ? '#e0281e' : '#0c0e0c', r = lerp(250, 190, lock);
      b += `<path fill-rule="evenodd" d="M-900,-900 H1980 V2820 H-900 Z M${X[0] - r},${X[1]} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 Z" fill="#05080a" opacity="${0.3 + 0.28 * lock}"/><circle cx="${X[0]}" cy="${X[1]}" r="${r}" fill="none" stroke="${col}" stroke-width="13"/><path d="M${X[0] - r},${X[1]} h${r - 40} M${X[0] + 40},${X[1]} h${r - 40} M${X[0]},${X[1] - r} v${r - 40} M${X[0]},${X[1] + 40} v${r - 40}" stroke="${col}" stroke-width="7"/><circle cx="${X[0]}" cy="${X[1]}" r="6" fill="${col}"/>`;
      els.push(wrap(lerp(1.0, 1.16, io(k)), lerp(520, 560, k), 1130, 540, 1120, b, cut));
    }
    return { els: [...els, topShade(720, 0.6)] };
  },

  // 7. Диагональ от (640,560) к (440,1960). Слева-снизу Егор за бревном, справа-сверху Шульц за камнями; стволы навстречу. Птица садится на ствол Егора.
  duel(t, T) {
    const k = io(t / T), close = lerp(26, 0, k), hot = on(t, 1.75, 0.35), glA = Math.sin(clamp((t - at(4.05)) / 0.7) * Math.PI);
    // верх кадра — Шульц, низ — Егор: горизонтальная створка с наклоном
    let up = sky('#6a7a80', '#a8b0a4', '#c8c0a0') + clouds(t, 620, '#59666a', 0.6, 7, 12, 8) + forest(1010, 300, '#44544e', 72, 90) + rect(-900, 990, 2880, 900, V('#5c5a3c', 0.1, 0.4));
    const sx = 330, sy = 1500, ss = 1.3; // рисуется лицом вправо, затем зеркалится
    const S = aim(schulz, sx, sy, ss, SCHULZ, { ang: 3, scope: true, glint: glA, look: 0.75, frown: 0.9, nod: 0.3, id: 'sD', blink: false });
    up += par(-close, 0, `<g transform="translate(1080 0) scale(-1 1)">${S}</g>`) + `<path d="M-300,1080 Q200,1040 640,1062 T1400,1040 V1500 H-300 Z" fill="${V('#6a6a5c', 0.15, 0.35)}"/>` + grass(t, 1130, '#565a38', 12, 48, 80) + full('#ff5a30', 0.12 * hot);
    let dn = sky('#c88a4a', '#f0b468', '#ffd898') + rect(-900, 900, 2880, 900, grad([[0, '#ffc878'], [1, '#e8a45c']])) + glow(300, 1300, 520, '#ffe6a8', 0.8) + par(0, 0, forest(1420, 260, '#7a6a44', 74, 90)) + rect(-900, 1400, 2880, 1400, V('#6e6034', 0.1, 0.4));
    const ex = 290, ey = 1930, es = 1.2, eq = geo(ex, ey, es, EGOR);
    dn += par(close, 0, clipY('c7', 1640, aim(egor, ex, ey, es, EGOR, { ang: -3, scope: true, glint: Math.sin(clamp((t - at(4.35)) / 0.6) * Math.PI), look: 0.75, frown: 0.6, nod: 0.2, id: 'eD', lookUp: 0.1, blink: false }))) + log(-260, 1400, 1580, 150) + grass(t, 1790, '#5a5428', 13, 48, 110);
    // птица на стволе
    const fl = io((t - at(2.55)) / 0.85), bx = lerp(1180, ex + 540, fl) + close, by = lerp(1180, eq.sy - 52, fl) - Math.sin(fl * Math.PI) * 70, flap = fl < 1 ? wave(t, 5) * 34 : 0;
    dn += `<g transform="translate(${bx} ${by}) scale(${fl < 1 ? 1 : 1 + Math.exp(-(t - at(3.4)) * 6) * 0.05})"><path d="M22,-4 L62,6 L58,-8 Z" fill="#4a4238"/><ellipse cx="0" cy="-12" rx="32" ry="22" fill="${V('#8a7a60', 0.2, 0.2)}"/><ellipse cx="-8" cy="-4" rx="20" ry="13" fill="#e8a060"/><circle cx="-26" cy="-32" r="17" fill="#6a5c48"/><path d="M-42,-34 l-15,5 l15,5 Z" fill="#3a2a1a"/><circle cx="-31" cy="-35" r="3.5" fill="#0c0806"/><path d="M4,-20 Q24,${-30 - flap} 44,${-10 - flap * 1.4} Q24,-2 2,-6 Z" fill="#4e4436"/>${fl >= 1 ? '<path d="M-4,8 v14 M8,8 v14" stroke="#4a3020" stroke-width="4"/>' : ''}</g>`;
    const line = 'M-900,1214 L1980,966';
    const els = [`<defs><clipPath id="up7"><path d="M-900,-900 H1980 V966 L-900,1214 Z"/></clipPath><clipPath id="dn7"><path d="M-900,1214 L1980,966 V2820 H-900 Z"/></clipPath></defs><g clip-path="url(#up7)">${par(0, -10, up)}</g><g clip-path="url(#dn7)">${dn}</g><path d="${line}" stroke="#0e0c0a" stroke-width="20"/><path d="${line}" stroke="#ffc65c" stroke-width="5" opacity="${0.5 + 0.5 * hot}"/>`];
    return { cam: camTo(lerp(1.0, 1.05, k), 540, 1200, 540, 1200), els: [...els, topShade(720, 0.6)] };
  },

  // 8. Сверхобщий: лес, поляна, ель слева, Егор за бревном в центре (виден до пояса). День → закат → ночь → снег.
  silence(t, T) {
    const dusk = on(t, 1.6, 1.0), night = on(t, 2.8, 1.0), snow = on(t, 3.4, 1.5);
    const mix = (a, b, c, k1, k2) => { const h = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)), A = h(a), B = h(b), C = h(c); return '#' + A.map((v, i) => Math.round(lerp(lerp(v, B[i], k1), C[i], k2)).toString(16).padStart(2, '0')).join(''); };
    const M = (a, b, c) => mix(a, b, c, dusk, night);
    let g = sky(M('#7aa0b4', '#5a4a6a', '#0a1230'), M('#c4d4d0', '#d8785a', '#1a2a50'), M('#f0e8cc', '#ffb870', '#3a4c74'));
    g += `<g opacity="${night}">${par(0, 700, stars(110, 480, t))}${glow(800, 850, 300, '#c8d4ff', 0.5)}<circle cx="800" cy="850" r="44" fill="#f2f0e6"/></g>` + (night < 1 ? `<g opacity="${1 - night}">${glow(lerp(300, 760, dusk), lerp(820, 1130, dusk), 420, '#ffe8b0', 0.9)}<circle cx="${lerp(300, 760, dusk)}" cy="${lerp(820, 1130, dusk)}" r="46" fill="#fff4d0"/></g>` : '');
    const k = io(t / T);
    g += par(lerp(10, -10, k), 0, forest(1180, 220, M('#7a948c', '#6a5058', '#1e2c48'), 81, 58, snow * 0.5)) + par(lerp(24, -24, k), 0, forest(1290, 360, M('#4a665a', '#483a44', '#142038'), 83, 118, snow * 0.7));
    g += `<path d="M-900,1270 Q300,1230 700,1280 T1980,1260 V2820 H-900 Z" fill="${V(M('#8a8a58', '#6a5040', '#26324a'), 0.1, 0.35)}"/><path d="M-900,1270 Q300,1230 700,1280 T1980,1260 V2820 H-900 Z" fill="${V('#c0cfe4', 0.1, 0.35)}" opacity="${snow * 0.8}"/>`;
    g += par(lerp(40, -30, k), 0, fir(120, 1480, 780, M('#3a5648', '#3a3038', '#101a2c'), snow * 0.8) + fir(985, 1470, 660, M('#3e5a4a', '#3c323a', '#121c30'), snow * 0.8));
    const x = 470, y = 1775, s = 0.92, q = geo(x, y, s, EGOR), gl = Math.sin(clamp((t - at(2.65)) / 0.8) * Math.PI);
    g += clipY('c8', 1520, aim(egor, x, y, s, EGOR, { ang: -2, scope: true, glint: gl, look: 0.7, frown: 0.35, nod: wave(t, 0.25) * 0.3, blink: t > at(3.5) && t < at(3.68) }));
    if (snow > 0) g += `<path d="M${x - q.hr * 0.62},${q.headY - q.hr * 1.08} Q${x - 4},${q.headY - q.hr * (1.45 + 0.35 * snow)} ${x + q.hr * 0.56},${q.headY - q.hr * 1.12} Q${x},${q.headY - q.hr * 1.36} ${x - q.hr * 0.62},${q.headY - q.hr * 1.08} Z" fill="#f4f8fe" opacity="${snow}"/>`;
    // пар дыхания
    for (let i = 0; i < 3; i++) { const p = ((t * 0.5 + i / 3) % 1); g += `<circle cx="${x + 30 + p * 80}" cy="${q.headY + 32 - p * 30}" r="${8 + p * 26}" fill="#fff" opacity="${0.28 * (1 - p) * Math.max(dusk * 0.6, night)}"/>`; }
    g += log(130, 900, 1462, 118, snow) + grass(t, 1610, M('#6a6e3c', '#5a4434', '#1c2840'), 14, 48, 90);
    reseed(9); if (snow > 0) for (let i = 0; i < 110; i++) { const p = (rnd() + t * (0.06 + rnd() * 0.08)) % 1; g += `<circle cx="${rnd() * 1300 - 110 + wave(t, 0.2, i) * 30}" cy="${460 + p * 1300}" r="${2 + rnd() * 5}" fill="#fff" opacity="${0.85 * snow}"/>`; }
    return { cam: camTo(lerp(1.28, 1.0, k), lerp(500, 540, k), lerp(1240, 1140, k), 540, lerp(1160, 1140, k)), els: [g, topShade(720, 0.5)] };
  },

  // 9. Крупно: рассвет, вдали лес, дым и силуэт самолёта; ряд касок за спиной поднимается; Егор (330) за бревном (верх 1385), патрон стоит на бревне справа (800).
  question(t, T) {
    const k = io(t / T), mem = Math.sin(clamp((t - at(0)) / 1.8) * Math.PI);
    let g = sky('#3e4a5e', '#c8805a', '#ffc078') + glow(780, 1080, 560, '#ffdc9a', 0.85) + clouds(t, 640, '#54505c', 0.6, 8, 12, 6);
    const mk = clamp(t / 1.9), px = lerp(620, 960, mk), py = 760 + 250 * mk * mk;
    if (mem > 0) { g += `<g opacity="${mem * 0.8}">`; for (let i = 0; i < 12; i++) { const q = mk * i / 11; g += `<circle cx="${lerp(620, 960, q)}" cy="${760 + 250 * q * q}" r="${12 + (mk - q) * 40}" fill="#2c2428" opacity="0.6"/>`; } g += plane(px, py, 0.4, lerp(10, 45, mk), t, '#2c2a30') + '</g>'; }
    g += par(lerp(14, -14, k), 0, forest(1190, 170, '#3a3a40', 91, 50)) + rect(-900, 1180, 2880, 1800, V('#4e4634', 0.1, 0.4));
    // батальон
    const up = on(t, 3.6, 0.7); [[640, 0.46], [760, 0.5], [880, 0.48], [1000, 0.52], [60, 0.5]].forEach(([x, s], i) => { const y = 1590 + (1 - on(t, 3.55 + i * 0.09, 0.55)) * 190; g += red(i % 3, x, y, s, { id: 'b' + i, look: 0.5, frown: 0.3, helmet: '#4c5a44', pilotka: false, red: true, blink: blink(t, i), noL: true, noR: true }); });
    g += `<path d="M-900,1392 Q540,1350 1980,1388 V2820 H-900 Z" fill="${V('#5a4c34', 0.1, 0.4)}"/>`;
    const x = 330, y = 2010, s = 1.86, q = geo(x, y, s, EGOR), br = wave(t, 0.35);
    g += clipY('c9', 1600, aim(egor, x, y + br * 4, s, EGOR, { ang: -4, scope: true, glint: 0.6 * Math.sin(clamp((t - at(4.5)) / 0.7) * Math.PI), look: 0.75, frown: lerp(0.2, 0.8, on(t, 1.85, 0.5)), nod: br * 0.3, lookUp: lerp(0.8, 0, on(t, 1.3, 0.5)), blink: (t > at(1.35) && t < at(1.5)) }));
    g += log(-300, 1500, 1500, 230);
    // один патрон
    const one = on(t, 2.7, 0.35), gl = Math.sin(clamp((t - at(2.85)) / 0.9) * Math.PI);
    g += `<g transform="translate(720 1508) scale(${lerp(0.9, 1.12, one)})">${glow(0, -60, 190, '#ffe2a0', 0.4 * one + 0.5 * gl)}<path d="M-20,0 V-86 L-13,-104 H13 L20,-86 V0 Z" fill="${V('#d8a848', 0.3, 0.2)}" stroke="#6a4a1a" stroke-width="3"/><path d="M-12,-104 Q-10,-142 0,-156 Q10,-142 12,-104 Z" fill="${V('#b87a4a', 0.3, 0.2)}" stroke="#5a3418" stroke-width="3"/>${rect(-23, -9, 46, 9, '#b08434', 2)}<path d="M-9,-80 V-14" stroke="#fff4c8" stroke-width="6" opacity="${0.5 + 0.5 * gl}" stroke-linecap="round"/></g>`;
    g += grass(t, 1790, '#4e4428', 16, 48, 130);
    return { cam: camTo(lerp(1.0, 1.14, k), lerp(540, 500, k), 1130, 540, 1120), els: [g, grade('#ffb870', 0.14), topShade(720, 0.6)] };
  },
};

run(shots);
