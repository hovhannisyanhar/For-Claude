// «Быстрее пули» (Bullet Train, 2022) — 9 сцен в 2D-векторе. Имя плана = set сцены в videos/bullet-train/script.json.
// Режиссура — videos/bullet-train/storyboard.md: у каждой сцены свой план, ракурс и движение камеры, события — на словах озвучки.
// Божья коровка — светлые волосы до плеч, светлые усы и бородка; примета во всех сценах — бежевая панамка и чёрные очки в толстой оправе,
// синяя куртка-рубашка поверх белой футболки, серебристый чемоданчик. Волк — белый пиджак с чёрной вышивкой, тёмные очки, кудри, нож.
// Лимон — темнокожий, обесцвеченные кудри, бородка, джинсовая куртка, рыжий галстук. Мандарин — тёмные волосы, густые усы, синяя тройка в полоску.
// Свет: ночной неон (1) → холодный свет камеры хранения (2) → рассвет (3) → день за дверью (4) → салон днём (5–7) → оранжевый буфет (8) → золотой вечер (9).
// Зона текста y≈290–700 — лица ниже 720; ниже 1500 — только пол; правые ~150 px — без главного. Поезд всегда идёт слева направо.
import { run, person, setProportions, V, R, grad, glow, rnd, reseed, shade, lerp, clamp, wave } from './core.js';

const PROPS = { head: 0.64, legs: 1.3, torso: 1.15, slim: 0.9, hand: 0.72 };
setProportions(PROPS);
const D = 4 / 30; // AUDIO_DELAY
const at = (w) => w + D; // секунда слова озвучки в клипе
const io = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const on = (t, w, d = 0.3) => io(clamp((t - at(w)) / d));
const blink = (t, ph = 0) => ((t + ph) % 3.7) < 0.13;
const grade = (c, op) => `<rect x="-900" y="-900" width="2880" height="3720" fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;
const tint = (c, op) => `<rect x="-900" y="-900" width="2880" height="3720" fill="${c}" opacity="${op}"/>`;
const topShade = (h = 820, a = 0.55) => `<rect x="-900" y="-900" width="2880" height="${h + 900}" fill="${grad([[0, '#000', a], [0.6, '#000', a * 0.4], [1, '#000', 0]])}"/>`;
const par = (dx, dy, svg) => `<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})">${svg}</g>`;
const txt = (x, y, s, size, c, op = 1, rot = 0, weight = 700, font = 'Montserrat, Manrope, sans-serif', ls = 2) => `<text x="${x}" y="${y}" font-family="${font}" font-weight="${weight}" font-size="${size}" letter-spacing="${ls}" fill="${c}" opacity="${op}" text-anchor="middle"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}>${s}</text>`;
const camTo = (z, fx, fy, sx, sy) => ({ z, x: sx - 540 - z * (fx - 540), y: sy - 960 - z * (fy - 960) });
const screen = (cam, svg) => `<g transform="translate(540 960) scale(${1 / cam.z}) translate(${-540 - cam.x} ${-960 - cam.y})">${svg}</g>`;
const xfade = (a, b, k) => `<g opacity="${(1 - k).toFixed(3)}">${a}</g><g opacity="${k.toFixed(3)}">${b}</g>`;

// ---------- персонажи ----------
const LADY = { shirt: '#2f5f92', pants: '#34363e', skin: '#ecbc98', hair: '#dcbc78', iris: '#4a6a8a', beard: false, moustache: true, frown: 0.05, longHair: true, hat: '#d6c9aa', specs: true, tee: true, goatee: true, slim: 0.9 };
const WOLF = { shirt: '#f2eee4', pants: '#1a1a1e', skin: '#d8a07a', hair: '#1a1210', iris: '#2a1a10', beard: false, frown: 0.7, curly: true, shades: true, embroid: true, slim: 0.88 };
const TANG = { shirt: '#1e2c4e', pants: '#1e2c4e', skin: '#efc2a2', hair: '#2a1a10', iris: '#3a2a1a', beard: false, moustache: true, bigMous: true, frown: 0.55, vest3: true, stripes: '#6a7aa0', slim: 0.88 };
const LEMON = { shirt: '#3e6288', pants: '#2a3a52', skin: '#6e4632', hair: '#ead8a0', iris: '#2a1a10', beard: false, frown: 0.25, curly: true, short: true, goateeDark: true, tie: '#e8883a', denim: true, slim: 0.95 };
const GIRL = { shirt: '#f0a0b8', pants: '#a8283a', skin: '#f0c8a8', hair: '#3a2418', iris: '#3a2418', beard: false, frown: 0.2, longHair: true, slim: 0.8 };
const COND = { shirt: '#22305a', pants: '#22305a', skin: '#f0c8a8', hair: '#d8b060', iris: '#3a2a1a', beard: false, frown: 0.1, conductorCap: '#22305a', slim: 0.82 };
const HATMAN = { shirt: '#5a4a3a', pants: '#3a3028', skin: '#e0b090', hair: '#3a2a1a', iris: '#2a1a10', beard: false, moustache: true, frown: 0.5, fedora: '#3a3a3e', slim: 0.9 };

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
  if (o.tee) { // куртка-рубашка нараспашку, белая футболка, карманы на груди
    b += `<path d="M${x - 34 * s},${top - 2 * s} L${x + 34 * s},${top - 2 * s} L${x + 30 * s},${ty} L${x - 30 * s},${ty} Z" fill="${V('#f2f0ea', 0.05, 0.15)}"/>`;
    [-1, 1].forEach((sd) => {
      b += `<path d="M${x + sd * 36 * s},${top - 8 * s} L${x + sd * 70 * s},${top + 46 * s} L${x + sd * 30 * s},${top + 30 * s} Z" fill="${shade(o.shirt, -0.15)}" stroke="${shade(o.shirt, 0.2)}" stroke-width="${2 * s}"/>`;
      b += `<rect x="${x + sd * 66 * s - 22 * s}" y="${top + 70 * s}" width="${44 * s}" height="${48 * s}" rx="${4 * s}" fill="none" stroke="${shade(o.shirt, -0.3)}" stroke-width="${3 * s}"/><path d="M${x + sd * 66 * s - 22 * s},${top + 82 * s} l${44 * s},0" stroke="${shade(o.shirt, -0.3)}" stroke-width="${3 * s}"/>`;
    });
    b += `<path d="M${x + 34 * s},${top} L${x + 34 * s},${ty}" stroke="${shade(o.shirt, -0.35)}" stroke-width="${4 * s}"/>`;
  }
  if (o.embroid) { // белый пиджак с чёрной вышивкой, чёрная рубашка
    b += `<path d="M${x - 30 * s},${top - 2 * s} L${x + 30 * s},${top - 2 * s} L${x + 12 * s},${ty - 20 * s} L${x - 12 * s},${ty - 20 * s} Z" fill="#141416"/>`;
    [-1, 1].forEach((sd) => {
      b += `<path d="M${x + sd * 32 * s},${top - 4 * s} L${x + sd * 68 * s},${top + 50 * s} L${x + sd * 20 * s},${ty - 30 * s}" stroke="${shade(o.shirt, -0.2)}" stroke-width="${5 * s}" fill="none"/>`;
      for (let i = 0; i < 4; i++) b += `<path d="M${x + sd * (56 + i * 6) * s},${top + (50 + i * 34) * s} q${sd * 18 * s},${-14 * s} ${sd * 30 * s},${4 * s} q${-sd * 10 * s},${16 * s} ${-sd * 26 * s},${6 * s}" stroke="#1a1a1a" stroke-width="${3 * s}" fill="none"/>`;
    });
    b += `<circle cx="${x - 62 * s}" cy="${top + 60 * s}" r="${12 * s}" fill="#b8202a"/>`; // роза в петлице
  }
  if (o.vest3) { // тройка в полоску: жилет, галстук, рубашка
    b += `<path d="M${x - 30 * s},${top - 2 * s} L${x + 30 * s},${top - 2 * s} L${x},${top + 60 * s} Z" fill="#e8eef4"/><path d="M${x - 8 * s},${top + 6 * s} L${x + 8 * s},${top + 6 * s} L${x + 10 * s},${top + 110 * s} L${x},${top + 124 * s} L${x - 10 * s},${top + 110 * s} Z" fill="#7a1a2a"/>`;
    b += `<path d="M${x - 70 * s},${top + 20 * s} L${x},${top + 74 * s} L${x + 70 * s},${top + 20 * s} L${x + 74 * s},${ty} L${x - 74 * s},${ty} Z" fill="${V('#26365e', 0.12, 0.2)}"/>`;
    for (let i = 0; i < 3; i++) b += `<circle cx="${x}" cy="${top + (100 + i * 34) * s}" r="${4 * s}" fill="#c8c8c8"/>`;
    [-1, 1].forEach((sd) => b += `<path d="M${x + sd * 34 * s},${top - 6 * s} L${x + sd * 78 * s},${top + 40 * s} L${x + sd * 72 * s},${ty}" stroke="${shade(o.shirt, 0.2)}" stroke-width="${3 * s}" fill="none"/>`);
  }
  if (o.denim) { // джинсовая куртка, белая рубашка, рыжий галстук
    b += `<path d="M${x - 32 * s},${top - 2 * s} L${x + 32 * s},${top - 2 * s} L${x + 22 * s},${ty} L${x - 22 * s},${ty} Z" fill="#f0ece4"/>`;
    b += `<path d="M${x - 9 * s},${top + 8 * s} L${x + 9 * s},${top + 8 * s} L${x + 12 * s},${top + 140 * s} L${x},${top + 156 * s} L${x - 12 * s},${top + 140 * s} Z" fill="${o.tie}"/>`;
    [-1, 1].forEach((sd) => { b += `<path d="M${x + sd * 34 * s},${top - 8 * s} L${x + sd * 72 * s},${top + 40 * s} L${x + sd * 28 * s},${top + 40 * s} Z" fill="${shade(o.shirt, -0.12)}"/>`; b += `<path d="M${x + sd * 34 * s},${top + 40 * s} L${x + sd * 34 * s},${ty}" stroke="#d8a050" stroke-width="${2.5 * s}" stroke-dasharray="${5 * s} ${4 * s}"/><path d="M${x + sd * 40 * s},${top + 96 * s} l${sd * 56 * s},0" stroke="#d8a050" stroke-width="${2.5 * s}" stroke-dasharray="${5 * s} ${4 * s}"/>`; });
  }
  if (o.conductorCap) b += `<path d="M${x - 26 * s},${top - 2 * s} L${x + 26 * s},${top - 2 * s} L${x},${top + 50 * s} Z" fill="#f4f2ec"/><circle cx="${x - 50 * s}" cy="${top + 60 * s}" r="${8 * s}" fill="#e8c84a"/>`;
  // лицо: волосы, очки, панамка
  if (o.longHair && o.hat) front += `<path d="M${x - hr * 1.0},${headY - hr * 0.2} Q${x - hr * 1.18},${headY + hr * 0.6} ${x - hr * 0.98},${headY + hr * 1.05} L${x - hr * 0.8},${headY + hr * 0.4} Z M${x + hr * 1.0},${headY - hr * 0.2} Q${x + hr * 1.18},${headY + hr * 0.6} ${x + hr * 0.98},${headY + hr * 1.05} L${x + hr * 0.8},${headY + hr * 0.4} Z" fill="${o.hair}"/>`;
  if (o.goatee) front += `<path d="M${x - 16 * hs},${headY + 70 * hs} Q${x},${headY + 96 * hs} ${x + 16 * hs},${headY + 70 * hs} Q${x},${headY + 78 * hs} ${x - 16 * hs},${headY + 70 * hs} Z" fill="${shade(o.hair, -0.1)}" opacity="0.9"/><path d="M${x - hr * 0.78},${headY + 30 * hs} Q${x - hr * 0.7},${headY + hr * 0.95} ${x},${headY + hr * 1.02} Q${x + hr * 0.7},${headY + hr * 0.95} ${x + hr * 0.78},${headY + 30 * hs}" stroke="${o.hair}" stroke-width="${7 * hs}" fill="none" opacity="0.35"/>`;
  if (o.goateeDark) front += `<path d="M${x - 22 * hs},${headY + 66 * hs} Q${x},${headY + 104 * hs} ${x + 22 * hs},${headY + 66 * hs} Q${x},${headY + 76 * hs} ${x - 22 * hs},${headY + 66 * hs} Z" fill="#1a1210"/><path d="M${x - 28 * hs},${headY + 48 * hs} Q${x},${headY + 38 * hs} ${x + 28 * hs},${headY + 48 * hs}" stroke="#1a1210" stroke-width="${8 * hs}" fill="none" stroke-linecap="round"/>`;
  if (o.bigMous) front += `<path d="M${x - 44 * hs},${headY + 58 * hs} Q${x - 30 * hs},${headY + 34 * hs} ${x},${headY + 42 * hs} Q${x + 30 * hs},${headY + 34 * hs} ${x + 44 * hs},${headY + 58 * hs} Q${x + 24 * hs},${headY + 50 * hs} ${x},${headY + 52 * hs} Q${x - 24 * hs},${headY + 50 * hs} ${x - 44 * hs},${headY + 58 * hs} Z" fill="${o.hair}"/>` + `<path d="M${x - hr * 0.95},${headY - 8 * hs} Q${x - hr * 1.15},${headY + hr * 0.4} ${x - hr * 0.9},${headY + hr * 0.6} M${x + hr * 0.95},${headY - 8 * hs} Q${x + hr * 1.15},${headY + hr * 0.4} ${x + hr * 0.9},${headY + hr * 0.6}" stroke="${o.hair}" stroke-width="${20 * hs}" fill="none" stroke-linecap="round"/>`;
  if (o.curly) { for (let i = 0; i < 9; i++) { const a = Math.PI * (0.95 + i * 0.14); front += `<circle cx="${x + Math.cos(a) * hr * 1.0}" cy="${headY - 10 * hs + Math.sin(a) * hr * 0.95}" r="${hr * 0.26}" fill="${o.hair}"/>`; } if (!o.short) for (const sd of [-1, 1]) for (let j = 0; j < 2; j++) front += `<circle cx="${x + sd * hr * (1.0 + j * 0.03)}" cy="${headY - hr * 0.1 + j * hr * 0.3}" r="${hr * 0.22}" fill="${o.hair}"/>`; }
  if (o.specs) { // чёрные очки в толстой оправе
    [-1, 1].forEach((sd) => front += `<rect x="${x + sd * 34 * hs - 27 * hs}" y="${headY + 2 * hs - 21 * hs}" width="${54 * hs}" height="${40 * hs}" rx="${12 * hs}" fill="#cfe0ee" fill-opacity="0.12" stroke="#111" stroke-width="${8 * hs}"/>`);
    front += `<path d="M${x - 8 * hs},${headY - 4 * hs} L${x + 8 * hs},${headY - 4 * hs}" stroke="#111" stroke-width="${6 * hs}"/><path d="M${x - 61 * hs},${headY - 6 * hs} L${x - hr * 0.96},${headY - 10 * hs} M${x + 61 * hs},${headY - 6 * hs} L${x + hr * 0.96},${headY - 10 * hs}" stroke="#111" stroke-width="${6 * hs}"/>`;
    front += `<path d="M${x - 50 * hs},${headY - 12 * hs} l${14 * hs},${-4 * hs} M${x + 18 * hs},${headY - 12 * hs} l${14 * hs},${-4 * hs}" stroke="#fff" stroke-width="${3 * hs}" opacity="0.7"/>`;
  }
  if (o.shades) { // тёмные очки
    [-1, 1].forEach((sd) => front += `<path d="M${x + sd * 10 * hs},${headY - 14 * hs} L${x + sd * 64 * hs},${headY - 16 * hs} Q${x + sd * 62 * hs},${headY + 22 * hs} ${x + sd * 38 * hs},${headY + 22 * hs} Q${x + sd * 12 * hs},${headY + 20 * hs} ${x + sd * 10 * hs},${headY - 14 * hs} Z" fill="#141418" stroke="#c8a040" stroke-width="${3 * hs}"/>`);
    front += `<path d="M${x - 50 * hs},${headY - 8 * hs} l${18 * hs},0" stroke="#fff" stroke-width="${3 * hs}" opacity="0.5"/>`;
  }
  if (o.hat && !o.hatOff) { // бежевая панамка
    const c = o.hat, tilt = o.hatTilt || 0;
    front += `<g transform="rotate(${tilt} ${x} ${headY - hr * 0.6})"><path d="M${x - hr * 1.42},${headY - hr * 0.28} Q${x},${headY - hr * 0.62} ${x + hr * 1.42},${headY - hr * 0.28} Q${x + hr * 1.1},${headY - hr * 0.6} ${x + hr * 0.86},${headY - hr * 0.66} L${x - hr * 0.86},${headY - hr * 0.66} Q${x - hr * 1.1},${headY - hr * 0.6} ${x - hr * 1.42},${headY - hr * 0.28} Z" fill="${V(c, 0.1, 0.25)}"/>`;
    front += `<path d="M${x - hr * 0.88},${headY - hr * 0.62} Q${x - hr * 0.92},${headY - hr * 1.38} ${x},${headY - hr * 1.4} Q${x + hr * 0.92},${headY - hr * 1.38} ${x + hr * 0.88},${headY - hr * 0.62} Q${x},${headY - hr * 0.74} ${x - hr * 0.88},${headY - hr * 0.62} Z" fill="${V(c, 0.18, 0.2)}"/>`;
    front += `<path d="M${x - hr * 0.88},${headY - hr * 0.72} Q${x},${headY - hr * 0.86} ${x + hr * 0.88},${headY - hr * 0.72}" stroke="${shade(c, -0.25)}" stroke-width="${6 * hs}" fill="none"/>`;
    front += `<path d="M${x - hr * 1.3},${headY - hr * 0.33} Q${x},${headY - hr * 0.64} ${x + hr * 1.3},${headY - hr * 0.33}" stroke="${shade(c, -0.12)}" stroke-width="${2 * hs}" stroke-dasharray="${5 * hs} ${4 * hs}" fill="none"/></g>`;
  }
  if (o.conductorCap) { const c = o.conductorCap; front += `<path d="M${x - hr * 0.95},${headY - hr * 0.45} L${x - hr * 0.85},${headY - hr * 1.2} L${x + hr * 0.85},${headY - hr * 1.2} L${x + hr * 0.95},${headY - hr * 0.45} Z" fill="${V(c, 0.2, 0.2)}"/><path d="M${x - hr * 1.0},${headY - hr * 0.45} Q${x},${headY - hr * 0.2} ${x + hr * 1.0},${headY - hr * 0.45}" stroke="#111" stroke-width="${12 * hs}" fill="none"/><circle cx="${x}" cy="${headY - hr * 0.85}" r="${12 * hs}" fill="#e8c84a"/>`; }
  if (o.bandaid) front += `<g transform="rotate(-30 ${x + 40 * hs} ${headY - 34 * hs})"><rect x="${x + 14 * hs}" y="${headY - 44 * hs}" width="${54 * hs}" height="${20 * hs}" rx="${8 * hs}" fill="#f2c8a0"/><rect x="${x + 32 * hs}" y="${headY - 42 * hs}" width="${18 * hs}" height="${16 * hs}" fill="#e8b088"/></g>`;
  if (o.bruise) front += `<ellipse cx="${x - 36 * hs}" cy="${headY + 18 * hs}" rx="${26 * hs}" ry="${16 * hs}" fill="#6a3a8a" opacity="0.4"/>`;
  if (o.grin) front += `<path d="M${x - 26 * hs},${headY + 58 * hs} Q${x},${headY + 72 * hs} ${x + 26 * hs},${headY + 56 * hs}" stroke="#8a3a30" stroke-width="${5 * hs}" fill="none" stroke-linecap="round" opacity="${o.grin}"/>`;
  if (o.shout) front += `<ellipse cx="${x}" cy="${headY + 64 * hs}" rx="${16 * hs}" ry="${13 * hs * o.shout}" fill="#5a1a18"/>`;
  if (o.earpiece) front += `<circle cx="${x - hr * 0.98}" cy="${headY + 14 * hs}" r="${9 * hs}" fill="#f4f4f4" stroke="#888" stroke-width="${2 * hs}"/>`;
  return { b, front };
}
// руки: двухзвенные, с обводкой, без растяжения (как в «Уве» / «Покерфейсе»)
function arm(x, y, s, o, side, target, item) {
  const { top } = geo(x, y, s, o);
  const sl = o.slim ?? PROPS.slim;
  const Sx = x + side * 98 * s * sl, Sy = top + 38 * s;
  const L1 = 120 * s * (o.armK ?? 1), L2 = 116 * s * (o.armK ?? 1);
  let [Hx, Hy] = target || [x + side * 106 * s * sl, Sy + 230 * s];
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
  g += `<path d="M${cx},${cy} L${cx2},${cy2}" stroke="${o.embroid ? '#141416' : o.vest3 ? '#e8eef4' : shade(sleeve, -0.25)}" stroke-width="${w * 0.86}" stroke-linecap="butt"/>`;
  g += `<circle cx="${Hx}" cy="${Hy}" r="${22 * s}" fill="${R(o.skin)}" stroke="${shade(o.skin, -0.35)}" stroke-width="${2.5 * s}"/>`;
  if (item) g += item(Hx, Hy, s, o);
  return g;
}
function figure(x, y, s, o) {
  const { b, front } = dress(x, y, s, o);
  const body = person(x, y, s, { ...o, overlay: b, hideArm: 'both', cap: false, lean: 0, stripes: o.stripes && !o.vest3Only ? o.stripes : undefined });
  const arms = (o.noL ? '' : arm(x, y, s, o, -1, o.L, o.LH)) + (o.noR ? '' : arm(x, y, s, o, 1, o.R, o.RH));
  const g = (o.under || '') + body + (front ? `<g>${front}</g>` : '') + `<g filter="url(#soft)">${arms}</g>` + (o.over || '');
  const tr = [o.lean ? `rotate(${o.lean} ${x} ${y})` : ''].filter(Boolean).join(' ');
  return tr ? `<g transform="${tr}">${g}</g>` : g;
}
const who = (base) => (x, y, s, o = {}) => figure(x, y, s, { ...base, ...o });
const lady = who(LADY), wolf = who(WOLF), tang = who(TANG), lemon = who(LEMON), girl = who(GIRL), cond = who(COND), hatman = who(HATMAN);
const down = (x, y, s, o, side) => { const g = geo(x, y, s, o); return [x + side * 106 * s * (o.slim ?? PROPS.slim), g.sy + 215 * s]; };

// ---------- предметы ----------
// знак «мир»: два пальца вверх
const peace = (hx, hy, s, o) => `<g><rect x="${hx - 16 * s}" y="${hy - 70 * s}" width="${13 * s}" height="${56 * s}" rx="${6 * s}" fill="${o.skin}" stroke="${shade(o.skin, -0.35)}" stroke-width="${2 * s}" transform="rotate(-12 ${hx - 10 * s} ${hy - 14 * s})"/><rect x="${hx + 2 * s}" y="${hy - 72 * s}" width="${13 * s}" height="${58 * s}" rx="${6 * s}" fill="${o.skin}" stroke="${shade(o.skin, -0.35)}" stroke-width="${2 * s}" transform="rotate(10 ${hx + 8 * s} ${hy - 14 * s})"/><circle cx="${hx}" cy="${hy - 4 * s}" r="${20 * s}" fill="${R(o.skin)}" stroke="${shade(o.skin, -0.35)}" stroke-width="${2 * s}"/></g>`;
// серебристый алюминиевый чемоданчик (рёбра, ручка, наклейка); cx,cy — центр; k — масштаб; label — kinoplot.film на бирке
function briefcase(cx, cy, k = 1, rot = 0, label = false) {
  const w = 200 * k, h = 140 * k;
  let c = `<g transform="rotate(${rot} ${cx} ${cy})"><path d="M${cx - 34 * k},${cy - h / 2} L${cx - 34 * k},${cy - h / 2 - 26 * k} Q${cx - 34 * k},${cy - h / 2 - 34 * k} ${cx - 26 * k},${cy - h / 2 - 34 * k} L${cx + 26 * k},${cy - h / 2 - 34 * k} Q${cx + 34 * k},${cy - h / 2 - 34 * k} ${cx + 34 * k},${cy - h / 2 - 26 * k} L${cx + 34 * k},${cy - h / 2}" stroke="#5a5e66" stroke-width="${9 * k}" fill="none"/>`;
  c += `<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${14 * k}" fill="${grad([[0, '#f4f6f8'], [0.45, '#b8bec6'], [0.55, '#d8dde2'], [1, '#8a9098']], false)}" stroke="#6a7078" stroke-width="${3 * k}"/>`;
  for (let i = 1; i < 6; i++) c += `<path d="M${cx - w / 2 + 8 * k},${cy - h / 2 + i * h / 6} L${cx + w / 2 - 8 * k},${cy - h / 2 + i * h / 6}" stroke="#8a9098" stroke-width="${2.5 * k}" opacity="0.7"/>`;
  c += `<rect x="${cx - w / 2 - 2 * k}" y="${cy - 8 * k}" width="${w + 4 * k}" height="${10 * k}" fill="#6a7078"/>`;
  c += `<rect x="${cx - 60 * k}" y="${cy - 14 * k}" width="${20 * k}" height="${20 * k}" rx="${3 * k}" fill="#3a3e44"/><rect x="${cx + 40 * k}" y="${cy - 14 * k}" width="${20 * k}" height="${20 * k}" rx="${3 * k}" fill="#3a3e44"/>`;
  c += `<circle cx="${cx + 56 * k}" cy="${cy + 40 * k}" r="${16 * k}" fill="#e8c83a"/><path d="M${cx + 50 * k},${cy + 40 * k} l${12 * k},0" stroke="#2a2a2a" stroke-width="${3 * k}"/>`; // наклейка
  if (label) c += `<rect x="${cx - 80 * k}" y="${cy + h / 2 - 4 * k}" width="${64 * k}" height="${26 * k}" rx="${4 * k}" fill="#f4eed8" transform="rotate(8 ${cx - 48 * k} ${cy + h / 2})"/>` + txt(cx - 48 * k, cy + h / 2 + 14 * k, 'kinoplot.film', 7 * k, '#3a3a3a', 0.8, 8, 700, 'Manrope, sans-serif', 0);
  return c + `</g>`;
}
function knife(hx, hy, s, dir = -1, glint = 0, rot = -20) {
  let k = `<g transform="translate(${hx} ${hy}) scale(${dir * s} ${s}) rotate(${rot})"><rect x="-6" y="-14" width="44" height="26" rx="8" fill="#2a2a2a"/><path d="M38,-10 L150,-4 Q160,0 150,6 L38,10 Z" fill="${grad([[0, '#dfe4ea'], [1, '#5a6068']])}" stroke="#1e2024" stroke-width="5"/>`;
  if (glint > 0) k += `<g opacity="${glint}"><path d="M120,-30 L124,-6 L148,0 L124,6 L120,30 L116,6 L92,0 L116,-6 Z" fill="#fff"/></g>`;
  return k + `</g>`;
}
function vial(x, y, k = 1) { return `<rect x="${x - 14 * k}" y="${y - 54 * k}" width="${28 * k}" height="${54 * k}" rx="${6 * k}" fill="#7ac8e8" opacity="0.85" stroke="#2a5a7a" stroke-width="${2 * k}"/><rect x="${x - 16 * k}" y="${y - 66 * k}" width="${32 * k}" height="${14 * k}" rx="${3 * k}" fill="#f4f4f4"/><rect x="${x - 10 * k}" y="${y - 40 * k}" width="${20 * k}" height="${16 * k}" fill="#fff" opacity="0.8"/>`; }
function pistol(x, y, k = 1) { return `<g transform="translate(${x} ${y}) scale(${k}) rotate(-8)"><path d="M-14,-18 L-2,8 Q8,18 22,14 L22,4" fill="none" stroke="#1e2024" stroke-width="7"/><path d="M-78,-48 L78,-48 L82,-20 L-6,-20 L-14,-16 L-22,44 Q-24,52 -34,52 L-64,52 Q-74,52 -72,42 L-58,-20 L-78,-20 Z" fill="#1e2024" stroke="#4a4e56" stroke-width="3"/><rect x="-70" y="-44" width="140" height="8" fill="#4a4e54"/><rect x="74" y="-42" width="8" height="10" fill="#0a0a0c"/><path d="M-58,-6 L-34,-6 M-60,10 L-36,10 M-62,26 L-38,26" stroke="#3a3e44" stroke-width="4"/><path d="M4,-20 Q6,-6 0,2" fill="none" stroke="#4a4e56" stroke-width="5"/></g>`; }
// шинкансэн сбоку, нос вправо: x0 — хвост слева, x1 — кончик носа, g — низ кузова; win(i, wx, wy, ww, wh) — содержимое окна
function shinkansen(x0, x1, g, s, win, o = {}) {
  const h = 250 * s, nose = 520 * s, body = x1 - nose;
  let c = `<path d="M${x0},${g} L${x0},${g - h * 0.86} Q${x0},${g - h} ${x0 + 30 * s},${g - h} L${body},${g - h} Q${body + nose * 0.55},${g - h * 0.92} ${x1},${g - h * 0.18} Q${x1 + 6 * s},${g - h * 0.02} ${x1 - 30 * s},${g} Z" fill="${V('#f4f6f8', 0.04, 0.22)}"/>`;
  c += `<path d="M${x0},${g - h * 0.34} L${body + nose * 0.62},${g - h * 0.34} Q${body + nose * 0.86},${g - h * 0.32} ${x1 - 6 * s},${g - h * 0.12}" stroke="${o.stripe || '#1e4ab0'}" stroke-width="${18 * s}" fill="none"/>`;
  c += `<path d="M${x0},${g - h * 0.24} L${body + nose * 0.66},${g - h * 0.24}" stroke="${o.stripe || '#1e4ab0'}" stroke-width="${5 * s}"/>`;
  // кабина
  c += `<path d="M${body + nose * 0.2},${g - h * 0.94} Q${body + nose * 0.5},${g - h * 0.9} ${body + nose * 0.66},${g - h * 0.66} L${body + nose * 0.3},${g - h * 0.66} Z" fill="${V('#1a2a3a', 0.25, 0.2)}"/>`;
  // окна
  const ww = 70 * s, wh = 64 * s, wy = g - h * 0.78;
  let i = 0;
  for (let wx = x0 + 60 * s; wx < body - 40 * s; wx += 110 * s, i++) {
    if (o.doorAt && Math.abs(wx - o.doorAt) < 60 * s) { c += `<rect x="${wx}" y="${g - h * 0.86}" width="${ww}" height="${h * 0.8}" rx="${8 * s}" fill="none" stroke="#b8c0c8" stroke-width="${3 * s}"/>`; continue; }
    c += `<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="${12 * s}" fill="${o.lit ? '#ffe6b0' : '#2a3a4e'}"/>`;
    if (win) c += win(i, wx, wy, ww, wh);
    c += `<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="${12 * s}" fill="none" stroke="#c8d0d8" stroke-width="${3 * s}"/>`;
  }
  c += `<rect x="${x0}" y="${g - 8 * s}" width="${body - x0 + nose * 0.8}" height="${16 * s}" fill="#3a3e44"/>`;
  return c;
}
// ряд мигающих неоновых вывесок (вертикальные, «иероглифы» штрихами)
function neonSign(x, y, w, h, c, t, ph = 0, glyphs = 4) {
  const fl = 0.75 + 0.25 * (Math.sin(t * 9 + ph) > 0.92 ? 0 : 1);
  let s = glow(x + w / 2, y + h / 2, Math.max(w, h) * 0.8, c, 0.35 * fl) + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#0e0a18" stroke="${c}" stroke-width="5" opacity="${fl}"/>`;
  reseed(70 + ph * 10);
  for (let i = 0; i < glyphs; i++) {
    const gy = y + 20 + i * (h - 30) / glyphs, gx = x + w / 2, gs = Math.min(w * 0.32, (h - 30) / glyphs * 0.36);
    s += `<path d="M${gx - gs},${gy + gs * 0.3} L${gx + gs},${gy + gs * 0.3} M${gx},${gy - gs * 0.2} L${gx},${gy + gs * 1.4} M${gx - gs * 0.8},${gy + gs * (0.8 + rnd() * 0.4)} L${gx + gs * (0.4 + rnd() * 0.5)},${gy + gs * 1.2}" stroke="${shade(c, 0.4)}" stroke-width="5" stroke-linecap="round" fill="none" opacity="${fl}"/>`;
  }
  return s;
}
// плюшевый маскот на полке — свой, придуманный: розовый зайчик-кошка
function mascot(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="48" ry="44" fill="${R('#f6d8e4', 0.2, 0.2)}"/><path d="M-36,-30 L-46,-96 L-10,-40 Z M36,-30 L46,-96 L10,-40 Z" fill="#e85a8a"/><path d="M-30,-36 L-38,-80 L-14,-40 Z M30,-36 L38,-80 L14,-40 Z" fill="#fbe8f0"/><ellipse cx="-16" cy="-4" rx="9" ry="12" fill="#2a1a2a"/><ellipse cx="16" cy="-4" rx="9" ry="12" fill="#2a1a2a"/><circle cx="-13" cy="-8" r="3" fill="#fff"/><circle cx="19" cy="-8" r="3" fill="#fff"/><path d="M-6,14 Q0,20 6,14" stroke="#c83a6a" stroke-width="3" fill="none"/><ellipse cx="0" cy="50" rx="40" ry="20" fill="#e85a8a"/></g>`;
}
// спинка кресла синкансэна анфас (вид из прохода): cx — центр, top — верх подголовника, k — масштаб
function seatBack(cx, top, k = 1, c = '#2a4a9a') {
  return `<path d="M${cx - 120 * k},${top + 60 * k} Q${cx - 124 * k},${top} ${cx - 60 * k},${top - 6 * k} L${cx + 60 * k},${top - 6 * k} Q${cx + 124 * k},${top} ${cx + 120 * k},${top + 60 * k} L${cx + 116 * k},${top + 420 * k} L${cx - 116 * k},${top + 420 * k} Z" fill="${V(c, 0.2, 0.3)}"/><rect x="${cx - 80 * k}" y="${top + 8 * k}" width="${160 * k}" height="${56 * k}" rx="${12 * k}" fill="#f2f2ee" opacity="0.95"/><path d="M${cx - 112 * k},${top + 130 * k} L${cx + 112 * k},${top + 130 * k}" stroke="${shade(c, -0.25)}" stroke-width="${4 * k}"/>`;
}
const IMG = {}, SIZE = {};
for (const k of ['ladybug', 'twins', 'leitch', 'pitt']) {
  try {
    const b = await (await fetch(`/public/assets/bullet-train/sticker-${k}.png`)).blob();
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
  ladybug: stk('ladybug', 820, 880, 330, 2.2, 4),  // сц. 3, «чемодан» (герой в роли, без имени)
  twins: stk('twins', 540, 790, 420, 1.43, -4),     // сц. 5, «британских» (без имён)
  leitch: stk('leitch', 840, 790, 230, 1.0, 5),     // сц. 8, «дублёр»
  pitt: stk('pitt', 230, 800, 230, 1.67, -5),       // сц. 8, «Питта»
};
// салон поезда (общий фон): светлые стены, полки, неоновые полосы, окна слева
function cabinBack(t, warm = 0) {
  let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${V(warm ? '#c8a88a' : '#c8ccd8', 0.1, 0.3)}"/>`;
  g += `<rect x="-900" y="-900" width="2880" height="1560" fill="${V('#e8eaf0', 0.05, 0.15)}"/>`;
  for (let i = 0; i < 5; i++) g += `<rect x="${-300 + i * 420}" y="560" width="300" height="12" rx="6" fill="#ff5fb0" opacity="0.85"/>` + glow(-150 + i * 420, 566, 160, '#ff5fb0', 0.25);
  return g;
}

// ================= ПЛАНЫ =================
const shots = {
  // 1. ХУК. Крупный → средний, уровень глаз. Отъезд 1.45 → 1.0. Ночной перрон Токио, неон.
  // Схема (дальний → ближний): небо ночь (y < 700, затемнено под текст); неоновые вертикальные вывески (x −100…1180, y 640–1180);
  // путь и край противоположной платформы y 1180–1300; поезд (низ кузова g 1330) влетает слева на «поезде» (3.53), нос уходит за правый край;
  // в окнах поезда силуэты пассажиров поворачиваются к нам на «убийц» (4.33). Перрон y 1300+, жёлтая тактильная полоса y 1640.
  // Герой (x 540, ноги g 1830, s 1.6, лицо y≈930) лицом к нам: t0 — поправляет очки и улыбается; «никого не убивать» (1.07) — «мир» правой рукой;
  // «поезде» — ветер: волосы и панамка; «убийц» — улыбка сходит, взгляд в сторону поезда.
  platform(t, T) {
    const k = io(clamp(t / (T * 0.95)));
    const fix = 1 - io(clamp(t / 0.6)), pc = on(t, 1.0, 0.35) * (1 - on(t, 3.6, 0.4)), train = io(clamp((t - at(3.3)) / 0.9)), turn = on(t, 4.33, 0.3);
    const wind = train > 0 && train < 1 ? Math.sin(train * Math.PI) : train >= 1 ? 0.3 + 0.1 * wave(t, 2) : 0;
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${grad([[0, '#06040e'], [0.3, '#1a0c34'], [0.55, '#3a1450'], [1, '#120a1e']])}"/>`;
    g += glow(300, 900, 520, '#ff3d9a', 0.25) + glow(860, 820, 460, '#2ad0ff', 0.22);
    // дальние дома и вывески
    reseed(4); for (let i = 0; i < 9; i++) { const x = -200 + i * 160; g += `<rect x="${x}" y="${560 + rnd() * 120}" width="${130}" height="700" fill="${shade('#140e24', rnd() * 0.08)}"/>`; for (let r = 0; r < 8; r++) for (let c = 0; c < 3; c++) if (rnd() < 0.4) g += `<rect x="${x + 16 + c * 38}" y="${700 + r * 60}" width="20" height="26" fill="#ffd890" opacity="${0.3 + rnd() * 0.4}"/>`; }
    const NEON = ['#ff3d9a', '#2ad0ff', '#ffcf3a', '#ff6a3a', '#9a5aff', '#3aff9a'];
    g += par(-k * 30, 0, [0, 1, 2, 3, 4, 5, 6].map((i) => neonSign(-120 + i * 190, 650 + (i % 3) * 60, 90, 300 + (i % 2) * 120, NEON[i % 6], t, i)).join(''));
    // противоположная платформа и путь
    g += `<rect x="-900" y="1180" width="2880" height="160" fill="${V('#2a2438', 0.1, 0.3)}"/><path d="M-900,1300 L1980,1300" stroke="#8a8aa0" stroke-width="6"/><path d="M-900,1326 L1980,1326" stroke="#6a6a80" stroke-width="4"/>`;
    // поезд: влетает слева, окна с силуэтами
    if (train > 0) {
      const x1 = lerp(-1100, 1700, train), x0 = x1 - 3600;
      const sil = (i, wx, wy, ww, wh) => { const hx = wx + ww / 2, hy = wy + wh * 0.62; return `<circle cx="${hx}" cy="${hy}" r="${16}" fill="#1a1424"/><path d="M${hx - 24},${wy + wh} Q${hx},${hy + 8} ${hx + 24},${wy + wh} Z" fill="#1a1424"/>` + (turn > 0 ? `<circle cx="${hx + turn * 4}" cy="${hy - 2}" r="22" fill="#ff2a4a" opacity="${turn * 0.25}"/><circle cx="${hx - 7 + turn * 4}" cy="${hy - 2}" r="5" fill="#ff4a5a" opacity="${turn}"/><circle cx="${hx + 7 + turn * 4}" cy="${hy - 2}" r="5" fill="#ff4a5a" opacity="${turn}"/>` : ''); };
      g += shinkansen(x0, x1, 1300, 1.05, sil, { lit: true });
      // смазанные полосы скорости
      if (train < 1) for (let i = 0; i < 8; i++) g += `<rect x="${x1 - 1800 - i * 200}" y="${1040 + i * 30}" width="${600}" height="4" fill="#fff" opacity="${0.25 * Math.sin(train * Math.PI)}"/>`;
    }
    // перрон
    g += `<rect x="-900" y="1340" width="2880" height="900" fill="${V('#3a3448', 0.15, 0.35)}"/><rect x="-900" y="1340" width="2880" height="16" fill="#c8c8d8"/><rect x="-900" y="1640" width="2880" height="40" fill="#e8c83a"/>`;
    for (let i = 0; i < 30; i++) g += `<circle cx="${-880 + i * 100}" cy="1660" r="6" fill="#b89a1a"/>`;
    g += glow(540, 1700, 600, '#ff3d9a', 0.18);
    // герой
    const lx = 540, ly = 1830, ls = 1.6, lg = geo(lx, ly, ls, LADY);
    const specsHand = [lx - 70, lg.headY - 10];
    const dl = down(lx, ly, ls, LADY, -1), dr = down(lx, ly, ls, LADY, 1);
    const L = fix > 0 ? [lerp(dl[0], specsHand[0], fix), lerp(dl[1], specsHand[1], fix)] : dl;
    const Rh = [lerp(dr[0], lx + 210, pc), lerp(dr[1], lg.top - 30, pc)];
    g += lady(lx, ly, ls, { look: lerp(0, -0.85, turn), smile: turn < 0.5, grin: 0, frown: lerp(0.0, 0.45, turn), blink: blink(t, 1.1), hatTilt: -wind * 9, L, R: Rh, RH: pc > 0.5 ? peace : undefined, elbowUp: false });
    // волосы на ветру
    if (wind > 0) g += `<path d="M${lx + lg.hr * 0.9},${lg.headY + 20} q${40 * wind},${10} ${70 * wind},${-10} M${lx + lg.hr * 0.95},${lg.headY + 50} q${50 * wind},${12} ${90 * wind},${-4}" stroke="${LADY.hair}" stroke-width="14" fill="none" stroke-linecap="round"/>`;
    const cam = camTo(lerp(1.45, 1.0, k), lerp(lx, 540, k), lerp(lg.headY + 70, 1150, k), 540, lerp(1000, 1060, k));
    return { cam, els: [g, grade('#ff7ac8', 0.18), topShade(820, 0.75)] };
  },

  // 2. Средний, взгляд изнутри ячейки камеры хранения. Медленный наезд 1.0 → 1.15. Холодный люминесцентный свет.
  // Схема: стенки ячейки — рамка кадра (тёмный металл: слева x<150, справа x>930, сверху y<640, снизу y>1360); пол ячейки y 1360 (передний план):
  // на нём пистолет (x 380) и бутылочка снотворного (x 700). Сквозь проём: коридор с рядами ячеек, торговый автомат справа (x 820, y 720–1300),
  // лампа над героем (x 540, y 650). Герой (x 540, ноги g 2120 — скрыты полкой, s 1.5, лицо y≈900) с гарнитурой в ухе.
  // t0 — дверца ячейки (слева) распахивается; «психотерапевту» (0.53–1.4) — ладонь на груди, глаза закрыты, вдох; «несчастье» (2.53) — лампа искрит и
  // гаснет, из автомата сыплются банки; «пистолет» (4.3) — рука тянется к пистолету и отдёргивается; «не берёт» (5.3) — берёт бутылочку;
  // дверца захлопывается (тьма) к концу.
  locker(t, T) {
    const k = io(clamp(t / (T * 0.95)));
    const open = io(clamp(t / 0.45)), breath = on(t, 0.5, 0.3) * (1 - on(t, 1.6, 0.3)), spark = clamp((t - at(2.5)) / 0.6), dark = on(t, 2.75, 0.25);
    const reach = on(t, 4.2, 0.35) * (1 - on(t, 4.9, 0.3)), take = on(t, 5.2, 0.35), close = io(clamp((t - (T - 1.2)) / 0.55));
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${V('#9aa8b8', 0.1, 0.3)}"/>`;
    // коридор: ряды ячеек
    for (let c = 0; c < 9; c++) for (let r = 0; r < 7; r++) { const x = -100 + c * 150, y = 560 + r * 130; g += `<rect x="${x}" y="${y}" width="140" height="120" rx="6" fill="${V(['#4a7ab0', '#e8a83a', '#5aa86a', '#d85a5a'][(c + r) % 4], 0.15, 0.25)}" stroke="#2a3040" stroke-width="3" opacity="0.75"/><rect x="${x + 100}" y="${y + 50}" width="20" height="14" rx="3" fill="#2a3040" opacity="0.6"/>`; }
    // торговый автомат
    g += `<rect x="760" y="700" width="260" height="640" rx="10" fill="${V('#c8323a', 0.15, 0.3)}"/><rect x="780" y="730" width="220" height="380" fill="${V('#f4f8ff', 0.05, 0.2)}"/>`;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) g += `<rect x="${790 + c * 42}" y="${750 + r * 90}" width="30" height="56" rx="6" fill="${['#3a8ad8', '#e8c83a', '#5ac85a', '#ff7a3a', '#c83a8a'][(r + c) % 5]}"/>`;
    g += `<rect x="800" y="1200" width="180" height="60" fill="#1a1a1a"/>`;
    if (spark > 0) for (let i = 0; i < 4; i++) { const p = clamp((t - at(2.6) - i * 0.18) / 0.7); if (p > 0 && p < 1) g += `<g transform="rotate(${p * 500 + i * 40} ${840 + i * 40 + p * 60} ${1230 + p * 160})"><rect x="${825 + i * 40 + p * 60}" y="${1205 + p * 160}" width="30" height="56" rx="6" fill="${['#3a8ad8', '#e8c83a', '#5ac85a', '#ff7a3a'][i]}"/></g>`; else if (p >= 1) g += `<rect x="${830 + i * 50}" y="${1390}" width="56" height="30" rx="6" fill="${['#3a8ad8', '#e8c83a', '#5ac85a', '#ff7a3a'][i]}"/>`; }
    // лампа
    g += `<rect x="380" y="600" width="320" height="26" rx="10" fill="#e8eef4"/>` + (dark < 1 ? glow(540, 640, 420, '#f4fbff', 0.7 * (1 - dark)) : '');
    if (spark > 0 && spark < 1) for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3, r = 30 + spark * 160; g += `<path d="M${540 + Math.cos(a) * 20},${630 + Math.sin(a) * 10} L${540 + Math.cos(a) * r},${630 + Math.abs(Math.sin(a)) * r}" stroke="#ffe060" stroke-width="5" stroke-linecap="round" opacity="${1 - spark}"/>`; }
    // герой
    const lx = 540, ly = 1700, ls = 1.5, lg = geo(lx, ly, ls, LADY);
    const chest = [lx - 20, lg.sy + 110];
    const pist = [400, 1335], vl = [690, 1330];
    const dl = down(lx, ly, ls, LADY, -1);
    const Lh = breath > 0 ? [lerp(dl[0], chest[0], breath), lerp(dl[1], chest[1], breath)] : dl;
    let Rh = down(lx, ly, ls, LADY, 1);
    if (reach > 0) Rh = [lerp(Rh[0], pist[0] + 60, reach), lerp(Rh[1], pist[1] - 20, reach)];
    if (take > 0) { const dr = down(lx, ly, ls, LADY, 1), q = take < 0.5 ? take * 2 : 1 - (take - 0.5) * 1.2; Rh = take < 0.5 ? [lerp(dr[0], vl[0], q), lerp(dr[1], vl[1] - 30, q)] : [lerp(lx + 60, vl[0], q), lerp(lg.sy + 160, vl[1] - 30, q)]; }
    const holdVial = take > 0.5 ? (hx, hy, s) => vial(hx, hy + 10, 1.0) : undefined;
    g += lady(lx, ly, ls, { look: reach > 0.3 ? -0.5 : take > 0 ? 0.6 : 0, lookUp: dark > 0 && dark < 1 ? 1 : 0, closed: breath > 0.5, frown: reach > 0.3 ? 0.5 : 0.1, worried: reach > 0.3, earpiece: true, blink: blink(t, 0.5), L: Lh, R: Rh, RH: holdVial, elbowUp: false, noR: reach > 0 || (take > 0 && take < 1) });
    const frontArm = reach > 0 || (take > 0 && take < 1) ? `<g filter="url(#soft)">${arm(lx, ly, ls, LADY, 1, Rh, holdVial)}</g>` : '';
    g += tint('#000', 0.35 * dark);
    // ячейка — передний план (рамка кадра) и её пол с предметами
    let fr = `<path d="M70,1250 L1010,1250 L1010,1400 L70,1400 Z" fill="${V('#6a7078', 0.15, 0.3)}"/><path d="M70,1250 L1010,1250" stroke="#9aa0a8" stroke-width="6"/>`;
    fr += `<ellipse cx="400" cy="1372" rx="150" ry="18" fill="#000" opacity="0.35"/>` + pistol(400, 1340, 1.4);
    if (take < 0.5) fr += `<ellipse cx="690" cy="1372" rx="40" ry="10" fill="#000" opacity="0.3"/>` + vial(690, 1368, 1.5);
    fr += frontArm;
    fr += `<path d="M-900,-900 L1980,-900 L1980,2820 L-900,2820 Z M70,560 L70,1400 L1010,1400 L1010,560 Z" fill="${V('#2a2e36', 0.1, 0.3)}" fill-rule="evenodd"/>`;
    fr += `<path d="M70,560 L1010,560 L1010,1400 L70,1400 Z" fill="none" stroke="#5a6068" stroke-width="10"/>`;
    // дверца: открывается из закрытого, к концу закрывается
    const dw = lerp(940, 50, open) + close * 890;
    fr += `<rect x="70" y="560" width="${Math.min(940, dw)}" height="840" fill="${V('#4a7ab0', 0.15, 0.3)}" stroke="#2a3040" stroke-width="6"/>` + (dw > 400 ? `<rect x="${70 + Math.min(940, dw) - 80}" y="980" width="30" height="40" rx="5" fill="#2a3040"/>` : '');
    const cam = { z: lerp(1.0, 1.15, k), x: 0, y: lerp(0, 40, k) };
    return { cam, els: [g, fr, grade('#a8c8ff', 0.2), topShade(760, 0.6)] };
  },

  // 3. Сверхобщий сбоку. Проезд вбок вместе с поездом слева направо: поезд почти стоит в кадре, фон уплывает влево (параллакс).
  // Схема: розово-оранжевое рассветное небо, солнце у горизонта; дальний город и гора со снежной шапкой (x 300, y 980) — медленно;
  // эстакада: полотно y 1460, опоры каждые 360 px — быстро; поезд (x0 −2600, нос x1 1120, низ g 1440, s 1.2): в окне №5 (x≈330) герой в панамке
  // идёт с чемоданчиком. Табло маршрута над поездом (y 760–850): ТОКИО — ● ● ● — КИОТО; «чемодан» (2.2) — стикер героя с чемоданом (справа, над поездом);
  // «Киото» (3.43) — загорается КИОТО; «ближайшей станции» (4.53) — первая точка мигает «1 МИН».
  route(t, T) {
    const v = t * 520;
    const kyoto = on(t, 3.4, 0.3), near = on(t, 4.5, 0.3), sun = io(clamp(t / T));
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${grad([[0, '#2a1a4a'], [0.3, '#8a3a7a'], [0.48, '#ff7a6a'], [0.56, '#ffc07a'], [1, '#ffd8a0']])}"/>`;
    g += glow(860, 1060 - sun * 40, 420, '#fff0b0', 0.8) + `<circle cx="860" cy="${1060 - sun * 40}" r="70" fill="#fff4d0"/>`;
    // гора и город — медленно
    const mx = 300 - v * 0.05;
    g += `<path d="M${mx - 520},1240 L${mx},880 L${mx + 520},1240 Z" fill="${V('#6a4a8a', 0.1, 0.2)}"/><path d="M${mx - 120},963 L${mx},880 L${mx + 120},963 Q${mx + 60},990 ${mx + 20},970 Q${mx - 30},995 ${mx - 60},975 Q${mx - 90},990 ${mx - 120},963 Z" fill="#f8f2f4"/>`;
    reseed(9); let city = ''; for (let i = 0; i < 30; i++) { const w = 50 + rnd() * 70, h = 80 + rnd() * 220, x = ((i * 90 - v * 0.2) % 2700 + 2700) % 2700 - 800; city += `<rect x="${x}" y="${1260 - h}" width="${w}" height="${h + 40}" fill="${shade('#4a2a5a', rnd() * 0.1)}"/>`; }
    g += city + `<rect x="-900" y="1250" width="2880" height="300" fill="${V('#3a2048', 0.05, 0.2)}"/>`;
    // эстакада — быстро
    let via = `<rect x="-900" y="1440" width="2880" height="40" fill="${V('#8a8090', 0.1, 0.2)}"/>`;
    for (let i = 0; i < 10; i++) { const x = ((i * 360 - v * 1.2) % 3600 + 3600) % 3600 - 900; via += `<rect x="${x}" y="1480" width="70" height="500" fill="${V('#6a6070', 0.1, 0.3)}"/>`; }
    for (let i = 0; i < 30; i++) { const x = ((i * 120 - v * 1.2) % 3600 + 3600) % 3600 - 900; via += `<rect x="${x}" y="1400" width="8" height="44" fill="#4a4050"/>`; }
    g += via;
    // поезд с героем в окне
    const walk = clamp(t / T);
    const win = (i, wx, wy, ww, wh) => {
      let w = `<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="12" fill="#ffe6b0"/>`;
      if (i === 10) { // герой в окне: панамка, очки, чемоданчик
        const hx = wx + ww * (0.3 + walk * 0.4), hy = wy + wh * 0.55;
        w += `<clipPath id="w3"><rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="12"/></clipPath><g clip-path="url(#w3)"><path d="M${hx - 30},${wy + wh} Q${hx},${hy + 14} ${hx + 30},${wy + wh} Z" fill="#2f5f92"/><circle cx="${hx}" cy="${hy}" r="17" fill="#ecbc98"/><path d="M${hx - 26},${hy - 8} Q${hx},${hy - 20} ${hx + 26},${hy - 8} L${hx + 16},${hy - 14} Q${hx},${hy - 34} ${hx - 16},${hy - 14} Z" fill="#d6c9aa"/><rect x="${hx - 14}" y="${hy - 4}" width="12" height="8" rx="2" fill="none" stroke="#111" stroke-width="3"/><rect x="${hx + 2}" y="${hy - 4}" width="12" height="8" rx="2" fill="none" stroke="#111" stroke-width="3"/>${briefcase(hx + 26, wy + wh - 6, 0.16)}</g>`;
      } else if (i % 3 !== 1) w += `<circle cx="${wx + ww / 2}" cy="${wy + wh * 0.66}" r="13" fill="#5a4a5a" opacity="0.6"/><path d="M${wx + ww / 2 - 22},${wy + wh} Q${wx + ww / 2},${wy + wh * 0.7} ${wx + ww / 2 + 22},${wy + wh} Z" fill="#5a4a5a" opacity="0.6"/>`;
      return w;
    };
    const bob = wave(t, 3) * 1.5;
    g += shinkansen(-1700, 1400, 1440 + bob, 1.8, win);
    // табло маршрута
    let bd = `<rect x="50" y="740" width="580" height="150" rx="18" fill="#10121c" opacity="0.9" stroke="#3a4a6a" stroke-width="4"/>`;
    bd += txt(150, 798, 'ТОКИО', 30, '#f4f4f4', 1, 0, 800, 'Montserrat, sans-serif', 1) + txt(530, 798, 'КИОТО', 30, kyoto > 0 ? '#ffcf3a' : '#7a7e8a', 1, 0, 800, 'Montserrat, sans-serif', 1);
    if (kyoto > 0) bd += glow(530, 788, 110, '#ffcf3a', 0.4 * kyoto);
    bd += `<path d="M110,830 L570,830" stroke="#5a6a8a" stroke-width="8" stroke-linecap="round"/><path d="M110,830 L${lerp(110, 570, io(clamp(t / at(3.4))))},830" stroke="#2ad0ff" stroke-width="8" stroke-linecap="round"/>`;
    [110, 210, 320, 440, 570].forEach((dx, i) => { const blinkOn = i === 1 && near > 0 && Math.sin(t * 14) > -0.2; bd += `<circle cx="${dx}" cy="830" r="${i === 1 && near > 0 ? 16 : 11}" fill="${blinkOn ? '#ff4fa3' : i === 0 ? '#2ad0ff' : '#d8dce4'}" stroke="#10121c" stroke-width="4"/>`; });
    if (near > 0) bd += `<g opacity="${near}"><rect x="250" y="845" width="110" height="38" rx="10" fill="#ff4fa3"/>` + txt(305, 872, '1 МИН', 22, '#fff', 1, 0, 800, 'Montserrat, sans-serif', 1) + `</g>`;
    bd += txt(450, 878, 'kinoplot.film', 11, '#8a8e9a', 0.6, 0, 700, 'Manrope, sans-serif', 0);
    const cam = { z: 1.0, x: lerp(30, -30, io(clamp(t / T))), y: 0 };
    return { cam, els: [g, grade('#ffb0a0', 0.15), topShade(720, 0.6), screen(cam, bd), screen(cam, sticker(STICKERS.ladybug, t, 0))] };
  },

  // 4. Средний, нижний ракурс (угроза). Панорама слева направо от героя к двери + лёгкий наезд. Тамбур вагона, днём.
  // Схема: тамбур — серо-белые стены, потолок с лампами (y 380–560, виден снизу), пол y 1640; справа двери-створки (проём x 640–1000, y 760–1640)
  // разъезжаются с t0, за ними светлый перрон (табличка станции, колонна). Герой (x 330, g 1880, s 1.45) идёт вправо с чемоданом;
  // Волк (x 820, g 1900, s 1.5) входит в проём на «незнакомец» (1.2), нож в правой руке (к герою); «ножом» (1.87) — блеск лезвия;
  // «личные счёты» (3.53) — Волк тычет ножом, герой поднимает ладони, чемодан зажат под мышкой.
  doors(t, T) {
    const k = io(clamp(t / (T * 0.9)));
    const open = io(clamp(t / 0.6)), wolfIn = on(t, 1.1, 0.5), glint = clamp(1 - Math.abs(t - at(1.95)) / 0.25), jab = on(t, 3.5, 0.25), hands = on(t, 3.45, 0.3);
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${V('#d8dce4', 0.05, 0.25)}"/>`;
    // потолок — нижний ракурс
    g += `<path d="M-900,-900 L1980,-900 L1980,620 L-900,620 Z" fill="${V('#b8bcc8', 0.1, 0.2)}"/>`;
    for (let i = 0; i < 5; i++) g += `<rect x="${-200 + i * 320}" y="${520}" width="220" height="30" rx="10" fill="#f8fbff"/>` + glow(-90 + i * 320, 540, 160, '#f4fbff', 0.5);
    g += `<rect x="-900" y="620" width="2880" height="14" fill="#9aa0aa"/>`;
    // стена с поручнем и табличкой
    g += `<rect x="-900" y="634" width="1540" height="1010" fill="${V('#e4e6ec', 0.05, 0.2)}"/><rect x="40" y="1100" width="16" height="400" rx="8" fill="#a8b0b8"/>`;
    g += `<rect x="90" y="760" width="300" height="160" rx="10" fill="#f4f4f4" stroke="#9aa0aa" stroke-width="4"/>` + txt(240, 830, 'ВАГОН 4', 34, '#3a3e46', 1, 0, 800) + txt(240, 880, 'СТОП 1 МИН', 26, '#c8323a', 1, 0, 800);
    // проём и перрон за ним
    g += `<rect x="640" y="740" width="380" height="900" fill="${V('#f4f0e0', 0.05, 0.15)}"/>`;
    g += `<rect x="640" y="1480" width="380" height="160" fill="#c8c0b0"/><rect x="640" y="1470" width="380" height="18" fill="#e8c83a"/><rect x="900" y="740" width="60" height="740" fill="#d8d0c0"/>`;
    g += `<rect x="680" y="800" width="200" height="70" rx="6" fill="#1e5aa8"/>` + txt(780, 848, 'СИНАГАВА', 26, '#fff', 1, 0, 800, 'Montserrat, sans-serif', 1);
    g += glow(830, 1100, 400, '#fff8e0', 0.6);
    // Волк в проёме (входит справа)
    const wx = lerp(1200, 860, wolfIn), wy = 1900, ws = 1.5, wg = geo(wx, wy, ws, WOLF);
    const knifeHand = [lerp(wx - 130 * ws, wx - 175 * ws, jab) + wave(t, 3) * 6 * jab, lerp(wg.sy + 120 * ws, wg.sy + 40 * ws, jab)];
    const knifeSvg = wolfIn > 0 ? knife(knifeHand[0], knifeHand[1], ws * 0.9, -1, glint, lerp(-30, -12, jab)) : '';
    if (wolfIn > 0) g += wolf(wx, wy, ws, { look: -0.9, frown: 0.85, step: wolfIn < 1 ? wave(t, 2) : 0, L: knifeHand, R: down(wx, wy, ws, WOLF, 1), shout: jab * 0.7 });
    // створки дверей
    const dw = lerp(190, 14, open);
    g += `<rect x="640" y="740" width="${dw}" height="900" fill="${V('#c8ccd4', 0.1, 0.25)}" stroke="#8a9098" stroke-width="4"/><rect x="${1020 - dw}" y="740" width="${dw}" height="900" fill="${V('#c8ccd4', 0.1, 0.25)}" stroke="#8a9098" stroke-width="4"/>`;
    g += `<rect x="620" y="720" width="20" height="940" fill="#8a9098"/><rect x="1020" y="720" width="20" height="940" fill="#8a9098"/>`;
    // пол
    g += `<rect x="-900" y="1640" width="2880" height="700" fill="${V('#7a7e88', 0.1, 0.3)}"/>`;
    // герой: идёт вправо, на «счёты» — ладони вверх, чемодан прижат локтем
    const walk = 1 - on(t, 1.2, 0.4);
    const lx = lerp(250, 360, io(clamp(t / at(1.4)))), ly = 1880, ls = 1.45, lg = geo(lx, ly, ls, LADY);
    const caseHand = [lx + 60 * ls, lg.sy + 200 * ls], dl = down(lx, ly, ls, LADY, -1);
    const Lh = hands > 0 ? [lerp(dl[0], lx - 160 * ls, hands), lerp(dl[1], lg.headY + 10, hands)] : dl;
    const Rh = hands > 0 ? [lerp(caseHand[0], lx + 160 * ls, hands), lerp(caseHand[1], lg.headY + 10, hands)] : caseHand;
    const caseSvg = hands > 0.5 ? briefcase(lx + 20, lg.sy + 150 * ls, 0.75, -8) : '';
    g += lady(lx, ly + Math.abs(wave(t, 1.6)) * 4 * walk, ls, { look: lerp(0.3, 0.9, wolfIn), frown: hands > 0.5 ? -0.2 : 0.2, worried: hands > 0.5, step: wave(t, 1.6) * walk, blink: blink(t, 2.2), L: Lh, R: Rh, RH: hands <= 0.5 ? (hx, hy) => briefcase(hx + 10, hy + 66, 0.75, 0) : undefined, over: caseSvg });
    g += knifeSvg; // нож поверх героя, иначе его прячет тело
    const cam = camTo(lerp(1.05, 1.1, k), lerp(400, 600, k), 1180, 540, 1060);
    return { cam, els: [g, grade('#fff0d0', 0.12), topShade(760, 0.6)] };
  },

  // 5. Общий, верхний ракурс вдоль прохода. Кран: камера скользит вниз по проходу навстречу британцам.
  // Схема (перспектива, точка схода x 540, y 640): ряды кресел слева и справа уходят вдаль (дальние меньше), проход по центру;
  // слева на полке (y 700–760) пунктирный контур пропавшего чемодана; Мандарин (x 690, g 1720, s 1.2) справа у кресла сдёргивает газету со спящего;
  // Лимон (x 380, g 1700, s 1.2) наклоняется, заглядывает под кресло слева. Стикер — Лимон и Мандарин (кадр 3) слева вверху на «британских» (1.43).
  // «хозяева» (0.1) — пустая полка мигает контуром; «ищут» (2.8) — газета летит; «поезду» (3.73) — оба поднимают головы к нам.
  search(t, T) {
    const k = io(clamp(t / (T * 0.95)));
    const paper = on(t, 2.75, 0.4), look = on(t, 3.7, 0.3), bend = on(t, 2.6, 0.4) * (1 - look);
    let g = cabinBack(t);
    // полки сверху по бокам
    g += `<path d="M-200,620 L380,700 L380,760 L-200,700 Z" fill="${V('#b8c0cc', 0.1, 0.2)}" stroke="#8a929e" stroke-width="3"/><path d="M1280,620 L700,700 L700,760 L1280,700 Z" fill="${V('#b8c0cc', 0.1, 0.2)}" stroke="#8a929e" stroke-width="3"/>`;
    const pulse = 0.5 + 0.5 * Math.sin(t * 6);
    g += `<rect x="90" y="650" width="190" height="70" rx="8" fill="none" stroke="#ff4fa3" stroke-width="5" stroke-dasharray="14 10" opacity="${0.5 + 0.5 * pulse}" transform="skewY(8)"/>`;
    g += mascot(1020, 640, 0.7);
    // ряды кресел: дальние → ближние
    for (let r = 6; r >= 0; r--) {
      const kk = 0.35 + r * 0.0 + (6 - r) * 0.13, y = 700 + (6 - r) * 140, dx = 120 + (6 - r) * 70;
      [-1, 1].forEach((sd) => {
        const cx = 540 + sd * dx * 1.0, cx2 = 540 + sd * (dx + 230 * kk);
        g += seatBack(cx, y, kk * 0.8) + seatBack(cx2, y, kk * 0.8);
        reseed(r * 7 + sd + 20); if (rnd() < 0.3) { const hx = rnd() < 0.5 ? cx : cx2; g += `<circle cx="${hx}" cy="${y - 10 * kk}" r="${40 * kk}" fill="${['#2a1a10', '#5a3a1a', '#1a1a1a', '#8a8a8a'][Math.floor(rnd() * 4)]}"/>`; }
      });
    }
    // спящий пассажир справа и газета
    const px = 900, py = 1320;
    g += `<circle cx="${px}" cy="${py}" r="46" fill="${R('#e8b898')}"/><path d="M${px - 40},${py - 10} Q${px},${py - 60} ${px + 40},${py - 10}" fill="#3a2a1a"/><path d="M${px - 20},${py + 4} q8,4 16,0 M${px + 6},${py + 4} q8,4 16,0" stroke="#3a2a1a" stroke-width="3" fill="none"/>` + (paper < 0.2 ? '' : `<text x="${px + 40}" y="${py - 60}" font-family="Manrope" font-weight="800" font-size="34" fill="#3a3a5a" opacity="${clamp(paper * 2 - 1)}">z</text>`);
    const npx = lerp(px, 1060, paper), npy = lerp(py + 20, 980, paper) - Math.sin(paper * Math.PI) * 80;
    g += `<g transform="rotate(${paper * 40} ${npx} ${npy})"><rect x="${npx - 80}" y="${npy - 60}" width="160" height="110" fill="#f0ece0" stroke="#9a968a" stroke-width="3"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${npx - 66},${npy - 40 + i * 20} l${i % 2 ? 90 : 130},0" stroke="#6a6a6a" stroke-width="4"/>`).join('')}</g>`;
    // Лимон: заглядывает под кресло слева
    const mx = 380, my = 1800, ms = 1.2, mg = geo(mx, my, ms, LEMON);
    g += lemon(mx, my, ms, { lean: -6 * bend, look: look > 0.5 ? 0.2 : -0.8, lookUp: look, frown: 0.4, L: [mx - 190 * ms, mg.sy + (200 - bend * 20) * ms], R: down(mx, my, ms, LEMON, 1), step: wave(t, 1.4) * (1 - bend) * (1 - look) * 0.6, blink: blink(t, 1.9) });
    // Мандарин: сдёргивает газету
    const tx = 680, ty = 1820, ts = 1.2, tg = geo(tx, ty, ts, TANG);
    const tH = paper > 0 ? [lerp(tx + 170 * ts, npx - 40, Math.min(1, paper * 1.5)), lerp(tg.sy + 140 * ts, npy, Math.min(1, paper * 1.5))] : [tx + 180 * ts, tg.sy + 150 * ts];
    g += tang(tx, ty, ts, { look: look > 0.5 ? -0.2 : 0.8, lookUp: look, frown: 0.7, R: paper < 0.8 ? tH : down(tx, ty, ts, TANG, 1), L: down(tx, ty, ts, TANG, -1), step: wave(t, 1.4, 1) * (1 - paper) * 0.6, blink: blink(t, 0.7) });
    // ближние спинки — передний план снизу
    g += par(0, -k * 40, seatBack(120, 1640, 1.25) + seatBack(960, 1640, 1.25));
    const cam = camTo(lerp(1.0, 1.1, k), 540, lerp(1050, 1250, k), 540, 1060);
    return { cam, els: [g, grade('#c8d8ff', 0.12), topShade(780, 0.6), screen(cam, sticker(STICKERS.twins, t, 1))] };
  },

  // 6. Крупный, через плечо пассажира. Сдвиг вправо + наезд. Лимон и книжка наклеек.
  // Схема: размытый салон за спиной (окно справа, свет), Лимон (x 600, g 2060, s 2.0, лицо y≈930) смотрит влево, на пассажира;
  // пассажир — затылок и плечо слева на переднем плане (x 90, y 1100–1920, тёмный); книжка наклеек у груди Лимона (x 600, y 1320):
  // на развороте рисованные паровозики (без лиц). t0 — книжка открывается; «судит» (0.73) — прищур на пассажира; «паровозику» (1.47) — поднимает
  // наклейку синего паровозика к пассажиру; «Томасу» (2.03) — кивает: понял.
  lemon(t, T) {
    const k = io(clamp(t / (T * 0.95)));
    const openB = io(clamp(t / 0.4)), sq = on(t, 0.7, 0.25), lift = on(t, 1.4, 0.35), nod = on(t, 2.0, 0.2) * (1 - on(t, 2.5, 0.25));
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${V('#c8d0e0', 0.1, 0.3)}"/>`;
    g += `<g filter="url(#blur8)"><rect x="760" y="700" width="420" height="420" rx="40" fill="#fff4d8"/><rect x="-100" y="1000" width="400" height="500" rx="40" fill="#2a4a9a"/><rect x="780" y="1200" width="400" height="500" rx="40" fill="#2a4a9a"/><rect x="-300" y="560" width="1700" height="14" fill="#ff5fb0"/></g>` + glow(960, 900, 500, '#fff0c8', 0.5);
    const lx = 600, ly = 2060, ls = 2.0, lg = geo(lx, ly, ls, LEMON);
    const bookC = [lx + 10, lg.sy + 210];
    // книжка наклеек
    const bw = 170 * openB;
    let book = `<rect x="${bookC[0] - bw}" y="${bookC[1] - 110}" width="${bw * 2}" height="220" rx="8" fill="#f4f0e0" stroke="#c83a3a" stroke-width="8"/><path d="M${bookC[0]},${bookC[1] - 110} L${bookC[0]},${bookC[1] + 110}" stroke="#c8b8a0" stroke-width="4"/>`;
    const loco = (x, y, c, sc = 1) => `<g transform="translate(${x} ${y}) scale(${sc})"><rect x="-44" y="-26" width="70" height="40" rx="6" fill="${c}"/><rect x="18" y="-46" width="30" height="60" rx="5" fill="${shade(c, -0.15)}"/><rect x="-36" y="-40" width="14" height="16" fill="#3a3a3a"/><circle cx="-26" cy="18" r="10" fill="#2a2a2a"/><circle cx="2" cy="18" r="10" fill="#2a2a2a"/><circle cx="30" cy="18" r="10" fill="#2a2a2a"/><rect x="24" y="-38" width="18" height="16" fill="#cfe6f4"/></g>`;
    if (openB > 0.6) book += loco(bookC[0] - 110, bookC[1] - 50, '#3a9a4a') + loco(bookC[0] - 110, bookC[1] + 50, '#c83a3a') + loco(bookC[0] + 100, bookC[1] - 50, '#e8a83a') + (lift < 0.2 ? loco(bookC[0] - 110 + 220, bookC[1] + 50, '#2a6ad8') : `<rect x="${bookC[0] + 54}" y="${bookC[1] + 20}" width="92" height="64" rx="6" fill="none" stroke="#c8b8a0" stroke-width="3" stroke-dasharray="8 6"/>`);
    const stickerHand = [lerp(bookC[0] - 130, lx - 300, lift), lerp(bookC[1] + 30, lg.headY + 60, lift)];
    const lemO = { ...LEMON };
    const RH = lift > 0.1 ? (hx, hy) => `<rect x="${hx - 56}" y="${hy - 70}" width="112" height="78" rx="8" fill="#fff" stroke="#ddd" stroke-width="3"/>` + loco(hx, hy - 34, '#2a6ad8', 1.0) : undefined;
    g += lemon(lx, ly, ls, { look: -0.9, squint: sq > 0.5 && nod < 0.5, frown: lerp(0.25, 0.6, sq), nod: nod * 2, blink: blink(t, 2.4), noL: true, noR: true });
    g += book;
    g += `<g filter="url(#soft)">${arm(lx, ly, ls, lemO, -1, lift > 0.1 ? stickerHand : [bookC[0] - bw + 10, bookC[1] + 20], RH)}${arm(lx, ly, ls, lemO, 1, [bookC[0] + bw - 10, bookC[1] + 30])}</g>`;
    // пассажир — передний план слева, тёмный затылок и плечо
    g += par(-k * 60, 0, `<g filter="url(#blur4)"><path d="M-200,1920 L-200,1360 Q-60,1180 200,1330 L260,1920 Z" fill="#26283a"/><circle cx="60" cy="1080" r="170" fill="#1a1410"/><ellipse cx="200" cy="1110" rx="30" ry="50" fill="#c89a7a"/></g>`);
    const cam = camTo(lerp(1.0, 1.12, k), lerp(520, 600, k), 1080, 540, 1060);
    return { cam, els: [g, grade('#ffe0c0', 0.12), topShade(780, 0.65)] };
  },

  // 7. Деталь → общий. Отъезд 1.6 → 1.0 от чемодана к салону. Салон днём.
  // Схема: окно слева (x −60…260, y 760–1180) — за ним мелькают станции и табло; ряды кресел: ближний (герой) и два дальних, спинки анфас.
  // Герой (x 470, сидит, g 1600, s 1.25, ноги до пола) в кресле, чемодан на коленях; над спинками дальних рядов по одной вырастают головы:
  // школьница в розовом (x 220), проводница (x 790), мужчина в шляпе (x 930), Волк (x 640), Мандарин (x 120) — на «станцией» (0.53), «больше» (1.8),
  // «нужен» (2.67); на «чемодан» (3.23) все повернулись к чемодану, герой обнимает его.
  stations(t, T) {
    const k = io(clamp(t / (T * 0.92)));
    const v = t * 900, hug = on(t, 3.2, 0.3);
    let g = cabinBack(t);
    // окно со станциями
    let win = `<rect x="-60" y="760" width="320" height="420" rx="40" fill="${grad([[0, '#a8d8f8'], [1, '#e8f4ff']])}"/>`;
    for (let i = 0; i < 5; i++) { const x = ((i * 520 - v) % 2600 + 2600) % 2600 - 600; win += `<rect x="${x}" y="960" width="420" height="220" fill="#c8c0b0"/><rect x="${x}" y="950" width="420" height="14" fill="#e8c83a"/><rect x="${x + 100}" y="820" width="200" height="60" rx="6" fill="#1e5aa8"/>` + txt(x + 200, 862, ['ЙОКОГАМА', 'ОДАВАРА', 'АТАМИ', 'СИДЗУОКА', 'НАГОЯ'][i], 22, '#fff', 1, 0, 800, 'Montserrat, sans-serif', 1) + (i === 2 ? txt(x + 200, 912, 'kinoplot.film', 11, '#3a3a3a', 0.5, 0, 700, 'Manrope, sans-serif', 0) : ''); }
    g += `<clipPath id="w7"><rect x="-60" y="760" width="320" height="420" rx="40"/></clipPath><g clip-path="url(#w7)">${win}</g><rect x="-60" y="760" width="320" height="420" rx="40" fill="none" stroke="#9aa0aa" stroke-width="14"/>`;
    g += mascot(900, 640, 0.6);
    // головы над дальними рядами (дальний ряд y 960, средний y 1080)
    const pop = (w, d = 0.35) => on(t, w, d);
    const heads = [
      [girl, 230, 1080, 0.95, GIRL, 0.53], [cond, 810, 1080, 0.92, COND, 1.8], [hatman, 960, 960, 0.8, HATMAN, 1.9],
      [wolf, 650, 960, 0.82, WOLF, 2.67], [tang, 120, 960, 0.8, TANG, 2.75],
    ];
    const farRow = seatBack(120, 960, 0.8) + seatBack(380, 960, 0.8) + seatBack(650, 960, 0.8) + seatBack(960, 960, 0.8);
    const midRow = seatBack(230, 1080, 0.95) + seatBack(810, 1080, 0.95) + seatBack(1060, 1080, 0.95);
    let far = '', mid = '';
    heads.forEach(([f, x, rowTop, s, base, w], i) => {
      const p = pop(w);
      if (p <= 0) return;
      const hy0 = geo(x, 0, s, base).headY, y = rowTop - 20 - hy0 + (1 - p) * 200 * s;
      const fig = `<clipPath id="pc${i}"><rect x="${x - 300}" y="${rowTop - 400}" width="600" height="${440}"/></clipPath><g clip-path="url(#pc${i})">` + f(x, y, s, { look: hug > 0 ? (x < 470 ? 0.9 : -0.9) : (i % 2 ? -0.5 : 0.5), frown: 0.6, noL: true, noR: true, blink: blink(t, i) }) + `</g>`;
      if (rowTop < 1000) far += fig; else mid += fig;
    });
    g += far + farRow + mid + midRow;
    // кресло героя и сам герой (сидит, ноги до пола)
    const lx = 470, ly = 1560, ls = 1.25, lg = geo(lx, ly, ls, { ...LADY, pose: 'sit' });
    g += seatBack(lx, lg.headY - 140, 1.15) + `<rect x="${lx - 150}" y="${ly - 20}" width="300" height="70" rx="18" fill="${V('#2a4a9a', 0.2, 0.3)}"/><rect x="${lx - 140}" y="${ly + 40}" width="20" height="320" fill="#3a3e46"/><rect x="${lx + 120}" y="${ly + 40}" width="20" height="320" fill="#3a3e46"/>`;
    const cc = [lx, ly - 70];
    g += lady(lx, ly, ls, { pose: 'sit', sitLegs: true, shin: 230, look: hug > 0.5 ? 0 : wave(t, 0.6) * 0.6, frown: hug > 0.5 ? 0.5 : 0.1, worried: hug > 0.5, blink: blink(t, 1.3), noL: true, noR: true });
    g += briefcase(cc[0], cc[1] - hug * 30, 0.95, 0);
    g += `<g filter="url(#soft)">${arm(lx, ly, ls, { ...LADY, pose: 'sit' }, -1, [lerp(cc[0] - 90, cc[0] - 70, hug), lerp(cc[1] + 10, cc[1] - 30, hug)])}${arm(lx, ly, ls, { ...LADY, pose: 'sit' }, 1, [lerp(cc[0] + 90, cc[0] + 70, hug), lerp(cc[1] + 10, cc[1] - 30, hug)])}</g>`;
    g += `<rect x="-900" y="1900" width="2880" height="400" fill="#5a5e6a"/>`;
    const cam = camTo(lerp(1.6, 1.0, k), lerp(cc[0], 540, k), lerp(cc[1] - 40, 1180, k), 540, lerp(1100, 1080, k));
    return { cam, els: [g, grade('#d8e0ff', 0.12), topShade(780, 0.6)] };
  },

  // 8. Средний, проезд вбок справа налево (за ударом). Вагон-буфет, оранжевый свет.
  // Схема: задняя стена — стойка буфета с полками (бутылки, банки) y 760–1300, столешница y 1300–1360; пол y 1700.
  // Герой (x 330, g 1880, s 1.25) закрывается чемоданом; Мандарин (x 690, g 1880, s 1.25) замахивается правой. Стикеры вверху:
  // Лич справа (x 820, y 880) на «дублёр» (1.0), Питт слева (x 250, y 890) на «Питта» (1.67). «драки» (2.83) — удар о чемодан, вспышка,
  // банки летят с полки; «сам» (4.0) — герой толкает чемоданом, Мандарин отшатывается.
  fight(t, T) {
    const k = io(clamp(t / (T * 0.95)));
    const wind = io(clamp(t / 0.8)), hit = on(t, 2.8, 0.15), flash = clamp(1 - Math.abs(t - at(2.9)) / 0.25), push = on(t, 3.95, 0.3), cans = clamp((t - at(2.85)) / 0.9);
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${V('#8a4a2a', 0.15, 0.35)}"/>`;
    g += `<rect x="-900" y="740" width="2880" height="620" fill="${V('#5a3020', 0.1, 0.3)}"/>`;
    for (let r = 0; r < 3; r++) { g += `<rect x="-900" y="${880 + r * 140}" width="2880" height="12" fill="#c8a070"/>`; reseed(r + 3); for (let i = 0; i < 26; i++) { const x = -200 + i * 62; g += r === 2 ? `<rect x="${x}" y="${830 + r * 140 - 0}" width="36" height="50" rx="6" fill="${['#e83a3a', '#3a8ad8', '#e8c83a', '#5ac85a'][i % 4]}"/>` : `<rect x="${x}" y="${790 + r * 140}" width="22" height="90" rx="6" fill="${['#3a6a3a', '#8a3a2a', '#e8d8a0', '#2a3a6a'][Math.floor(rnd() * 4)]}" opacity="0.9"/>`; } }
    g += glow(540, 760, 600, '#ffb060', 0.45);
    for (let i = 0; i < 3; i++) g += `<rect x="${60 + i * 360}" y="640" width="200" height="40" rx="12" fill="#ffd890"/>` + glow(160 + i * 360, 660, 180, '#ffd890', 0.5);
    g += `<rect x="-900" y="1300" width="2880" height="70" fill="${V('#c8a070', 0.2, 0.2)}"/><rect x="-900" y="1370" width="2880" height="330" fill="${V('#6a3a22', 0.1, 0.3)}"/><rect x="-900" y="1700" width="2880" height="600" fill="${V('#4a3020', 0.1, 0.3)}"/>`;
    // банки летят
    if (cans > 0) for (let i = 0; i < 5; i++) { const p = clamp(cans - i * 0.08), x = 520 + i * 50 + p * (i - 2) * 160, y = 1110 - Math.sin(p * Math.PI) * 160 + p * p * 520; g += `<g transform="rotate(${p * 400 * (i % 2 ? 1 : -1)} ${x} ${y})"><rect x="${x - 18}" y="${y - 25}" width="36" height="50" rx="6" fill="${['#e83a3a', '#3a8ad8', '#e8c83a', '#5ac85a', '#ff7a3a'][i]}"/></g>`; }
    // Мандарин
    const tx = lerp(700, 770, push), ty = 1920, ts = 1.4, tg = geo(tx, ty, ts, TANG);
    const fist = hit > 0 ? [lerp(tx + 150 * ts, 500, hit), lerp(tg.top - 10, tg.sy + 90, hit)] : [lerp(tx + 120 * ts, tx + 150 * ts, wind), lerp(tg.sy + 200 * ts, tg.top - 10, wind)];
    g += tang(tx, ty, ts, { lean: push * 10 - hit * 6, look: -0.9, frown: 0.9, shout: wind * (1 - push) * 0.8, R: push > 0 ? [tx + 150 * ts, tg.sy + 80 * ts] : fist, L: [tx - 120 * ts, tg.sy + 150 * ts], elbowUp: false, blink: false, squint: flash > 0.3 });
    // герой с чемоданом-щитом
    const lx = 320 - hit * 20 + push * 50, ly = 1920, ls = 1.4, lg = geo(lx, ly, ls, LADY);
    const shield = [lx + 130 * ls, lg.sy + 80 * ls];
    g += lady(lx, ly, ls, { lean: -hit * 6 + push * 6, look: 0.9, frown: 0.5, worried: push < 0.5, squint: flash > 0.3, L: [shield[0] - 30, shield[1] + 50], R: [shield[0] + 10, shield[1] - 50], blink: false, over: briefcase(shield[0] + 20, shield[1], 1.05, 80 - push * 20) });
    if (flash > 0) g += `<g opacity="${flash}" transform="translate(${shield[0] + 90} ${shield[1] - 30})"><path d="M0,-90 L22,-24 L90,-30 L34,10 L60,80 L0,36 L-60,80 L-34,10 L-90,-30 L-22,-24 Z" fill="#fff4b0" stroke="#ff9a3a" stroke-width="6"/></g>`;
    const cam = { z: 1.06, x: lerp(-40, 50, k), y: -20 };
    return { cam, els: [g, grade('#ffa860', 0.2), topShade(780, 0.65), screen(cam, sticker(STICKERS.leitch, t, 2) + sticker(STICKERS.pitt, t, 3))] };
  },

  // 9. Средний → общий, уровень глаз; кран вверх + отъезд 1.35 → 1.05. Рифма с хуком: «мир» двумя пальцами, но в салоне на закате.
  // Схема: окно за героем (x 300–780, y 760–1150) — золотое небо и гора; герой (x 540, сидит, g 1600, s 1.4) в кресле, чемодан на коленях;
  // слева через проход Волк (x 150, сидит, g 1620, s 1.05) с пластырем; справа Мандарин (x 800, s 1.0) и Лимон (x 920, s 1.05), оба с пластырями;
  // лампа над героем (y 640) мигает на «не повезло» (0.8). t0 — улыбка и «мир»; «ему» (1.53) — пожимает плечами; «тем, кто едет» (2.2) — соседи
  // в кадре (отъезд); «вагоне» (3.27) — все трое вздыхают, опускают плечи.
  finale(t, T) {
    const k = io(clamp(t / (T * 0.92)));
    const shrug = on(t, 1.5, 0.25) * (1 - on(t, 2.1, 0.3)), lamp = t > at(0.8) && t < at(1.6) ? (Math.sin(t * 30) > 0 ? 1 : 0.2) : 1, sigh = on(t, 3.25, 0.4);
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${V('#d8b08a', 0.1, 0.3)}"/>`;
    for (let i = 0; i < 5; i++) g += `<rect x="${-300 + i * 420}" y="560" width="300" height="12" rx="6" fill="#ff5fb0" opacity="0.6"/>`;
    // окно: золотой вечер, гора
    let w = `<rect x="280" y="740" width="520" height="430" rx="50" fill="${grad([[0, '#ff9a5a'], [0.6, '#ffd890'], [1, '#ffe8b0']])}"/>`;
    const mx = 560 - t * 20;
    w += `<path d="M${mx - 300},1170 L${mx},900 L${mx + 300},1170 Z" fill="#8a5a7a"/><path d="M${mx - 70},962 L${mx},900 L${mx + 70},962 Q${mx + 30},980 ${mx},968 Q${mx - 30},980 ${mx - 70},962 Z" fill="#fff0f0"/>` + glow(700, 860, 200, '#fff4c8', 0.8);
    g += `<clipPath id="w9"><rect x="280" y="740" width="520" height="430" rx="50"/></clipPath><g clip-path="url(#w9)">${w}</g><rect x="280" y="740" width="520" height="430" rx="50" fill="none" stroke="#a88a6a" stroke-width="16"/>`;
    // лампа
    g += `<rect x="440" y="620" width="200" height="26" rx="10" fill="#fff4d8" opacity="${lamp}"/>` + glow(540, 640, 260, '#fff0c0', 0.5 * lamp);
    // соседи: Волк слева, Мандарин и Лимон справа (сидят за спинками своих кресел)
    const side = (f, x, y, s, base, o) => seatBack(x, geo(x, y, s, { ...base, pose: 'sit' }).headY - 110 * s, s * 0.95) + f(x, y, s, { pose: 'sit', sitLegs: true, shin: 200, bandaid: true, bruise: true, frown: 0.8, nod: sigh * 2, ...o });
    g += side(wolf, 150, 1640, 1.0, WOLF, { look: 0.9, L: [150 - 80, 1540], R: [150 + 80, 1540], blink: blink(t, 0.4) });
    g += side(tang, 820, 1620, 0.95, TANG, { look: -0.9, L: [820 - 80, 1520], R: [820 + 80, 1520], blink: blink(t, 1.7) });
    g += side(lemon, 960, 1660, 1.0, LEMON, { look: -0.9, L: [960 - 80, 1560], R: [960 + 80, 1560], blink: blink(t, 2.6) });
    // герой
    const lx = 540, ly = 1600, ls = 1.4, lg = geo(lx, ly, ls, { ...LADY, pose: 'sit' });
    g += seatBack(lx, lg.headY - 150, 1.25) + `<rect x="${lx - 170}" y="${ly - 20}" width="340" height="70" rx="18" fill="${V('#2a4a9a', 0.2, 0.3)}"/>`;
    const pc = 1 - on(t, 1.3, 0.3);
    const Rh = shrug > 0 ? [lx + 200, lg.sy + 40] : [lerp(lx + 100, lx + 190, pc), lerp(ly - 60, lg.top - 20, pc)];
    const Lh = shrug > 0 ? [lx - 200, lg.sy + 40] : [lx - 100, ly - 60];
    g += lady(lx, ly - shrug * 10, ls, { pose: 'sit', sitLegs: true, shin: 220, look: shrug > 0 ? 0 : 0.1, frown: shrug > 0 ? -0.3 : -0.1, grin: 1, blink: blink(t, 1.9), L: Lh, R: Rh, RH: pc > 0.5 && shrug <= 0 ? peace : undefined, nod: wave(t, 1.2) * 0.4, over: briefcase(lx, ly - 70, 1.0, 0) });
    g += `<rect x="-900" y="1900" width="2880" height="400" fill="#6a5040"/>`;
    const cam = camTo(lerp(1.35, 1.0, k), lerp(lx, 540, k), lerp(lg.headY + 80, 1240, k), 540, lerp(1020, 1080, k));
    return { cam, els: [g, grade('#ffb060', 0.24), topShade(820, 0.75)] };
  },
};

run(shots);
