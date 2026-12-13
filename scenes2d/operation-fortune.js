// «Операция „Фортуна“: Искусство побеждать» (2023) — 6 сцен в 2D-векторе. Имя плана = set сцены в videos/operation-fortune/script.json.
// Палитра: глянец шпионского кино — тёплое золото ламп, глубокий синий бархат, закат над Средиземным морем, ночные вспышки Канн.
// Зона текста y≈290–700 — лица ниже 720; ниже 1500 — только пол и ноги; правые ~150 px не занимать главным.
import { run, person, setProportions, V, R, grad, glow, rnd, reseed, shade, lerp, ease, clamp, wave } from './core.js';

const PROPS = { head: 0.64, legs: 1.35, torso: 1.15, slim: 0.84, hand: 0.72 };
setProportions(PROPS);
const D = 4 / 30; // AUDIO_DELAY
const at = (w) => w + D; // секунда слова озвучки в клипе
const io = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const blink = (t, ph = 0) => ((t + ph) % 3.7) < 0.13;
const grade = (c, op) => `<rect x="-400" y="-400" width="1880" height="2720" fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;
const topShade = (h = 820, a = 0.55) => `<rect x="-400" y="-400" width="1880" height="${h + 400}" fill="${grad([[0, '#000', a], [0.6, '#000', a * 0.4], [1, '#000', 0]])}"/>`;
const shadow = (x, y, rx = 160, op = 0.3) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.12}" fill="#000" opacity="${op}"/>`;
const dissolve = (t, a, d = 0.5) => io((t - a) / d);
const par = (dx, dy, svg) => `<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})">${svg}</g>`;

// ---------- персонажи ----------
// Фортуна (Стейтем): бритая голова, тёмная щетина, тёмно-синий костюм, рубашка без галстука (поло под пиджак) — во всех сценах
const FORTUNE = { shirt: '#1e2c4e', pants: '#1a2644', skin: '#d8a482', hair: '#3a302a', iris: '#5a6a5a', shaved: true, beard: false, stubble: '#3a302a', jacket: '#1e2c4e', inner: '#14182a', frown: 0.35 };
// Грег (Хью Грант): седеющие зачёсанные волосы, очки с розовыми стёклами, синий бархатный смокинг с чёрными лацканами, бабочка
const GREG = { shirt: '#1d3fa8', pants: '#14141a', skin: '#e8b898', hair: '#8a8680', iris: '#4a5a6a', beard: false, jacket: '#1d3fa8', lapel: '#121218', inner: '#f4f2ec', bowtie: '#121218', tinted: true, frown: -0.2 };
// Дэнни (Хартнетт): тёмные волосы, короткая бородка, белый смокинг с шалевым воротником, чёрная бабочка
const DANNY = { shirt: '#ece4d2', pants: '#141418', skin: '#e2b090', hair: '#2a1e16', iris: '#4a3a2a', jacket: '#ece4d2', lapel: '#f6f0e2', inner: '#ffffff', bowtie: '#101014', frown: -0.1, short: true, beard: false, stubble: '#4a3424' };
// охрана: чёрные костюмы, наушник
const GUARD = { shirt: '#1a1a1e', pants: '#141416', skin: '#d6a07c', hair: '#2a2420', beard: false, jacket: '#1a1a1e', inner: '#e8e8ea', tie: '#101012', frown: 0.5 };

function geo(x, y, s, o = {}) {
  const p = { ...PROPS, ...o };
  const hs = s * p.head, hr = 90 * hs;
  const pose = o.pose || 'stand';
  const legH = (pose === 'crouch' ? 90 : pose === 'sit' ? 0 : 210) * p.legs;
  const ty = y - legH * s, top = ty - 210 * s * p.torso;
  return { hs, hr, top, ty, headY: top - hr * 0.8 + (o.nod || 0) * 6 * hs, sy: top + 40 * s };
}
function dress(x, y, s, o) {
  const { hs, hr, top, ty, headY } = geo(x, y, s, o);
  let b = '', front = '', back = '';
  if (o.jacket) { // пиджак: рубашка/поло в вырезе, лацканы, пуговица, нагрудный платок
    b += `<path d="M${x - 40 * s},${top - 6 * s} L${x},${top + 120 * s} L${x + 40 * s},${top - 6 * s} Z" fill="${o.inner}"/>`;
    if (o.inner === '#14182a') b += `<path d="M${x - 22 * s},${top - 4 * s} L${x},${top + 30 * s} L${x + 22 * s},${top - 4 * s}" stroke="#262c44" stroke-width="${5 * s}" fill="none"/>` + [0, 1].map((i) => `<circle cx="${x}" cy="${top + (46 + i * 28) * s}" r="${4 * s}" fill="#3a405a"/>`).join('');
    const lap = o.lapel || shade(o.jacket, 0.1);
    [-1, 1].forEach((sd) => b += `<path d="M${x + sd * 40 * s},${top - 6 * s} L${x + sd * 6 * s},${top + 130 * s} L${x + sd * 20 * s},${top + 175 * s} L${x + sd * 78 * s},${top + 34 * s} Z" fill="${V(lap, 0.15, 0.2)}" stroke="${shade(o.jacket, -0.35)}" stroke-width="${2.5 * s}"/>`);
    b += `<path d="M${x},${top + 140 * s} L${x},${ty}" stroke="${shade(o.jacket, -0.3)}" stroke-width="${3 * s}"/><circle cx="${x + 6 * s}" cy="${top + 190 * s}" r="${6 * s}" fill="${shade(o.jacket, -0.4)}"/>`;
    b += `<path d="M${x + 48 * s},${top + 92 * s} l${40 * s},${-4 * s} l${-6 * s},${18 * s} Z" fill="${o.pocket || shade(o.jacket, 0.5)}" opacity="0.85"/>`;
    if (o.tie) b += `<path d="M${x - 8 * s},${top + 4 * s} L${x + 8 * s},${top + 4 * s} L${x + 12 * s},${top + 110 * s} L${x},${top + 124 * s} L${x - 12 * s},${top + 110 * s} Z" fill="${o.tie}"/>`;
  }
  if (o.bowtie) front += `<g><path d="M${x},${top + 8 * s} L${x - 34 * s},${top - 10 * s} L${x - 34 * s},${top + 26 * s} Z M${x},${top + 8 * s} L${x + 34 * s},${top - 10 * s} L${x + 34 * s},${top + 26 * s} Z" fill="${o.bowtie}"/><circle cx="${x}" cy="${top + 8 * s}" r="${8 * s}" fill="${shade(o.bowtie, 0.2)}"/></g>`;
  if (o.shaved) { // блик на бритой голове
    front += `<ellipse cx="${x - hr * 0.25}" cy="${headY - hr * 0.72}" rx="${hr * 0.32}" ry="${hr * 0.12}" fill="#fff" opacity="0.28"/>`;
    front += `<path d="M${x - hr * 0.93},${headY - 6 * hs} Q${x - hr * 0.9},${headY - hr * 0.4} ${x - hr * 0.78},${headY - hr * 0.58}" stroke="${o.stubble}" stroke-width="${10 * hs}" fill="none" opacity="0.22" stroke-linecap="round"/><path d="M${x + hr * 0.93},${headY - 6 * hs} Q${x + hr * 0.9},${headY - hr * 0.4} ${x + hr * 0.78},${headY - hr * 0.58}" stroke="${o.stubble}" stroke-width="${10 * hs}" fill="none" opacity="0.22" stroke-linecap="round"/>`;
  }
  if (o.stubble) { // щетина: полупрозрачная тень по челюсти и над губой
    front += `<path d="M${x - hr * 0.88},${headY + 5 * hs} Q${x - hr * 0.85},${headY + hr * 1.2} ${x},${headY + hr * 1.16} Q${x + hr * 0.85},${headY + hr * 1.2} ${x + hr * 0.88},${headY + 5 * hs} Q${x + hr * 0.6},${headY + hr * 0.42} ${x},${headY + hr * 0.46} Q${x - hr * 0.6},${headY + hr * 0.42} ${x - hr * 0.88},${headY + 5 * hs} Z" fill="${o.stubble}" opacity="0.42"/>`;
    front += `<path d="M${x - 16 * hs},${headY + 58 * hs} Q${x},${headY + 62 * hs} ${x + 16 * hs},${headY + 58 * hs}" stroke="#6a2a22" stroke-width="${5 * hs}" fill="none" stroke-linecap="round"/>`;
  }
  if (o.tinted) { // очки-авиаторы с розовыми стёклами
    const ey = headY + 2 * hs, lk = (o.look || 0) * 8 * hs;
    front += [-1, 1].map((sd) => `<path d="M${x + sd * 10 * hs + lk},${ey - 18 * hs} L${x + sd * 58 * hs + lk},${ey - 20 * hs} Q${x + sd * 62 * hs + lk},${ey + 22 * hs} ${x + sd * 34 * hs + lk},${ey + 24 * hs} Q${x + sd * 10 * hs + lk},${ey + 22 * hs} ${x + sd * 10 * hs + lk},${ey - 18 * hs} Z" fill="#f08a6a" fill-opacity="0.45" stroke="#c8a860" stroke-width="${3.5 * hs}"/>`).join('');
    front += `<path d="M${x - 10 * hs + lk},${ey - 14 * hs} L${x + 10 * hs + lk},${ey - 14 * hs}" stroke="#c8a860" stroke-width="${3.5 * hs}"/>`;
    // зачёс назад
    front += `<path d="M${x - hr * 0.95},${headY - 5 * hs} Q${x - hr * 0.9},${headY - hr * 1.2} ${x + hr * 0.1},${headY - hr * 1.12} Q${x + hr * 1.0},${headY - hr * 1.0} ${x + hr * 0.95},${headY - 5 * hs} Q${x + hr * 0.7},${headY - hr * 0.62} ${x},${headY - hr * 0.66} Q${x - hr * 0.7},${headY - hr * 0.62} ${x - hr * 0.95},${headY - 5 * hs} Z" fill="${V(o.hair, 0.25, 0.15)}"/>`;
    front += `<path d="M${x - hr * 0.5},${headY - hr * 0.8} Q${x},${headY - hr * 1.0} ${x + hr * 0.6},${headY - hr * 0.85}" stroke="#cac6c0" stroke-width="${4 * hs}" fill="none" opacity="0.6"/>`;
  }
  if (o.short) { // короткая укладка с чёлкой набок
    front += `<path d="M${x - hr * 0.96},${headY - 2 * hs} Q${x - hr * 0.9},${headY - hr * 1.2} ${x + hr * 0.2},${headY - hr * 1.12} Q${x + hr * 1.05},${headY - hr * 0.95} ${x + hr * 0.96},${headY - 2 * hs} Q${x + hr * 0.7},${headY - hr * 0.55} ${x + hr * 0.1},${headY - hr * 0.7} Q${x - hr * 0.4},${headY - hr * 0.5} ${x - hr * 0.96},${headY - 2 * hs} Z" fill="${V(o.hair, 0.2, 0.15)}"/>`;
  }
  if (o.earpiece) front += `<path d="M${x + hr * 0.98},${headY + 6 * hs} q${14 * hs},${30 * hs} ${-6 * hs},${80 * hs}" stroke="#e8e8ea" stroke-width="${3 * hs}" fill="none"/>`;
  return { b, front, back };
}
// Руки: двухзвенные (плечо → локоть → кисть) с обводкой, манжетой и кистью; длина звеньев фиксирована, кисть не улетает дальше вытянутой руки.
// o.L / o.R — точка кисти [x, y] в координатах сцены (по умолчанию — опущена вдоль тела); o.LH / o.RH — svg-предмет в кисти (функция (hx, hy) => svg).
function arm(x, y, s, o, side, target, item) {
  const { top } = geo(x, y, s, o);
  const sl = o.slim ?? PROPS.slim;
  const Sx = x + side * 96 * s * sl, Sy = top + 38 * s;
  const L1 = 120 * s, L2 = 116 * s;
  let [Hx, Hy] = target || [x + side * 104 * s * sl, Sy + 230 * s];
  let dx = Hx - Sx, dy = Hy - Sy, d = Math.hypot(dx, dy);
  const dmax = L1 + L2 - 2, dmin = Math.abs(L1 - L2) + 30 * s;
  if (d > dmax) { Hx = Sx + dx * dmax / d; Hy = Sy + dy * dmax / d; d = dmax; }
  if (d < dmin) { Hx = Sx + dx * dmin / (d || 1); Hy = Sy + dy * dmin / (d || 1); d = dmin; }
  const ux = (Hx - Sx) / d, uy = (Hy - Sy) / d, a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const Px = Sx + ux * a, Py = Sy + uy * a;
  const c1 = [Px - uy * h, Py + ux * h], c2 = [Px + uy * h, Py - ux * h];
  const score = (E) => 0.45 * side * (E[0] - Sx) + (E[1] - Sy); // локоть вниз и чуть наружу
  const [Ex, Ey] = score(c1) >= score(c2) ? c1 : c2;
  const sleeve = o.jacket || o.shirt, w = 50 * s * sl;
  const line = `M${Sx},${Sy} L${Ex},${Ey} L${Hx},${Hy}`;
  const cx = Hx + (Ex - Hx) * 0.2, cy = Hy + (Ey - Hy) * 0.2, cx2 = Hx + (Ex - Hx) * 0.1, cy2 = Hy + (Ey - Hy) * 0.1;
  let g = `<path d="${line}" stroke="${shade(sleeve, -0.5)}" stroke-width="${w + 7}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  g += `<path d="${line}" stroke="${shade(sleeve, 0.06)}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  g += `<path d="M${Sx + (Ex - Sx) * 0.15},${Sy + (Ey - Sy) * 0.15 - 6 * s} L${Ex},${Ey - 6 * s}" stroke="${shade(sleeve, 0.25)}" stroke-width="${w * 0.25}" fill="none" stroke-linecap="round" opacity="0.5"/>`;
  g += `<path d="M${cx},${cy} L${cx2},${cy2}" stroke="${o.cuff || '#f2efe6'}" stroke-width="${w * 0.86}" stroke-linecap="butt"/>`;
  g += `<circle cx="${Hx}" cy="${Hy}" r="${22 * s}" fill="${R(o.glove || o.skin)}" stroke="${shade(o.glove || o.skin, -0.35)}" stroke-width="${2.5 * s}"/>`;
  if (item) g += item(Hx, Hy);
  return g;
}
function figure(x, y, s, o) {
  const { b, front, back } = dress(x, y, s, o);
  const body = person(x, y, s, { ...o, overlay: b, hideArm: 'both' });
  const tr = [o.lean ? `rotate(${o.lean} ${x} ${y})` : '', o.rot ? `rotate(${o.rot} ${o.rx ?? x} ${o.ry ?? y})` : ''].filter(Boolean).join(' ');
  const wrap = (g) => g ? `<g filter="url(#soft)"${tr ? ` transform="${tr}"` : ''}>${g}</g>` : '';
  const arms = (o.noL ? '' : arm(x, y, s, o, -1, o.L, o.LH)) + (o.noR ? '' : arm(x, y, s, o, 1, o.R, o.RH));
  return wrap(back) + body + wrap(front) + wrap(arms);
}
const fortune = (x, y, s, o = {}) => figure(x, y, s, { ...FORTUNE, ...o });
const greg = (x, y, s, o = {}) => figure(x, y, s, { ...GREG, ...o });
const danny = (x, y, s, o = {}) => figure(x, y, s, { ...DANNY, ...o });
const guard = (x, y, s, o = {}) => figure(x, y, s, { ...GUARD, earpiece: true, ...o });

// ---------- фото-стикеры ----------
const IMG = {}, SIZE = {};
for (const k of ['statham-tux', 'statham-polo', 'statham-tan', 'grant', 'hartnett']) {
  try {
    const b = await (await fetch(`/public/assets/operation-fortune/${k}-cut.png`)).blob();
    IMG[k] = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
    const im = new Image(); im.src = IMG[k]; await im.decode(); SIZE[k] = im.naturalHeight / im.naturalWidth;
  } catch { IMG[k] = ''; SIZE[k] = 1.8; }
}
const STICKER_FILTER = `<filter id="stk" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="9" result="dil"/><feFlood flood-color="#ffffff"/><feComposite in2="dil" operator="in" result="outline"/><feGaussianBlur in="dil" stdDeviation="12" result="blur"/><feOffset in="blur" dx="8" dy="16" result="sh"/><feFlood flood-color="#000" flood-opacity="0.55"/><feComposite in2="sh" operator="in" result="shadow"/><feMerge><feMergeNode in="shadow"/><feMergeNode in="outline"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
const stk = (k, x, y, w, word, tilt, num) => ({ k, x, y, w, h: w * SIZE[k], at: at(word), tilt, num });
function sticker(s, t, i) {
  const dt = t - s.at;
  if (dt < 0 || !IMG[s.k]) return '';
  const f = dt * 30;
  const pop = f < 6 ? lerp(0.2, 1.12, f / 6) : f < 10 ? lerp(1.12, 0.96, (f - 6) / 4) : f < 14 ? lerp(0.96, 1, (f - 10) / 4) : 1;
  const wob = wave(t, 0.35, i * 2) * 2.2, bob = wave(t, 0.25, i * 1.3) * 6;
  // номер образа: золотой кружок с цифрой у верхнего края стикера
  const badge = s.num ? `<g transform="translate(${-s.w / 2 + 50} ${s.h / 2 - 50})"><circle r="46" fill="#e8b84a" stroke="#fff" stroke-width="7"/><text y="20" font-family="Montserrat, sans-serif" font-weight="900" font-size="58" fill="#14182a" text-anchor="middle">${s.num}</text></g>` : '';
  return `<defs>${STICKER_FILTER}</defs><g transform="translate(${s.x} ${s.y + bob}) rotate(${s.tilt + wob}) scale(${pop})" opacity="${clamp(f / 3)}"><image href="${IMG[s.k]}" x="${-s.w / 2}" y="${-s.h / 2}" width="${s.w}" height="${s.h}" preserveAspectRatio="xMidYMid meet" filter="url(#stk)"/>${badge}</g>`;
}
const STICKERS = {
  tux: stk('statham-tux', 152, 1090, 210, 0.43, -5, 1),   // сц. 1, «стильный»
  polo: stk('statham-polo', 345, 1110, 215, 1.13, 3, 2),  // сц. 1, «кино»
  tan: stk('statham-tan', 548, 1100, 200, 1.87, -3, 3),   // сц. 1, «Бонд»
  grant: stk('grant', 800, 1110, 330, 0.63, 4),            // сц. 3, «Хью Грант»
  hartnett: stk('hartnett', 815, 1120, 290, 5.67, 4),      // сц. 4, «голливудскую звезду»
};

// ---------- окружение ----------
function sky(c0, c1, c2) { return `<rect x="-400" y="-400" width="2900" height="2720" fill="${grad([[0, c0], [0.55, c1], [1, c2]])}"/>`; }
function seaBand(t, y0, c, f, w = 2900, x0 = -400) {
  let g = `<rect x="${x0}" y="${y0}" width="${w}" height="${2300 - y0}" fill="${grad([[0, shade(c, 0.15)], [0.4, c], [1, shade(c, -0.35)]])}"/>`;
  for (let r = 0; r < 16; r++) {
    const k = r / 15, y = y0 + Math.pow(k, 1.7) * (2000 - y0), amp = 2 + k * 10, len = 80 + k * 200;
    let d = `M${x0},${y}`;
    for (let x = x0; x <= x0 + w; x += len / 4) d += ` L${x},${y + Math.sin((x + t * (14 + k * 30) + r * 97) / len * Math.PI * 2) * amp}`;
    g += `<path d="${d}" stroke="${f}" stroke-width="${1.5 + k * 4}" fill="none" opacity="${0.18 + k * 0.12}"/>`;
  }
  return g;
}
function palm(x, y, h, t, c = '#1a2a22', ph = 0) {
  const sw = wave(t, 0.25, ph) * 6;
  let g = `<path d="M${x},${y} Q${x + 30},${y - h * 0.5} ${x + 10 + sw},${y - h}" stroke="${c}" stroke-width="${h * 0.05}" fill="none" stroke-linecap="round"/>`;
  for (let i = 0; i < 7; i++) { const a = -Math.PI + i * (Math.PI / 6) + wave(t, 0.3, ph + i) * 0.05, L = h * 0.42; const ex = x + 10 + sw + Math.cos(a) * L, ey = y - h + Math.sin(a) * L * 0.5 + L * 0.35; g += `<path d="M${x + 10 + sw},${y - h} Q${(x + 10 + sw + ex) / 2},${y - h - L * 0.25} ${ex},${ey}" stroke="${c}" stroke-width="${h * 0.045}" fill="none" stroke-linecap="round"/>`; }
  return g;
}
// мечеть-силуэт: купол + два минарета
function mosque(x, y, s, c) {
  return `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><path d="M-160,0 L-160,-80 L160,-80 L160,0 Z"/><path d="M-110,-80 Q-110,-210 0,-220 Q110,-210 110,-80 Z"/><path d="M-50,-160 Q-50,-200 0,-205 Q50,-200 50,-160 Z" opacity="0.6"/><rect x="-2" y="-260" width="4" height="40"/>${[-220, 220].map((mx) => `<rect x="${mx - 12}" y="-380" width="24" height="380"/><path d="M${mx - 18},-380 L${mx},-450 L${mx + 18},-380 Z"/><rect x="${mx - 20}" y="-300" width="40" height="10"/>`).join('')}</g>`;
}
function heli(x, y, s, t, c = '#16141a') {
  const r = (t * 40) % 2;
  return `<g transform="translate(${x} ${y}) scale(${s}) rotate(-6)" fill="${c}"><ellipse cx="0" cy="0" rx="70" ry="30"/><path d="M50,-6 L190,-14 L196,0 L60,10 Z"/><path d="M186,-14 L200,-44 L208,-40 L200,-6 Z"/><rect x="-4" y="-44" width="8" height="16"/><rect x="${-150 + r * 10}" y="-48" width="${300 - r * 20}" height="6" rx="3" opacity="0.7"/><path d="M-50,30 L-60,46 M40,30 L50,46 M-70,46 L70,46" stroke="${c}" stroke-width="5"/><ellipse cx="-30" cy="-6" rx="28" ry="16" fill="#3a5068" opacity="0.6"/></g>`;
}
function flash(x, y, r, on) { return on ? glow(x, y, r * 3, '#ffd27a', 0.9) + `<path d="M${x - r},${y} L${x},${y - r * 0.35} L${x + r},${y} L${x},${y + r * 0.35} Z" fill="#fff6d0"/>` : ''; }
const blinkOn = (t, f, ph) => ((t * f + ph) % 1) < 0.18;

// гардеробная люкса: деревянные панели, зеркало в лампочках, штанга с плечиками, кресло, ковёр
function dressingRoom(t, mirrorX = 820) {
  let g = `<rect x="-400" y="-400" width="1880" height="2720" fill="${grad([[0, '#2a1a12'], [0.5, '#4a2e1c'], [1, '#1a100a']])}"/>`;
  for (let x = -380; x < 1480; x += 220) g += `<rect x="${x}" y="180" width="200" height="1260" rx="10" fill="${V('#5a3622', 0.12, 0.3)}" stroke="#2a180e" stroke-width="6"/><rect x="${x + 24}" y="210" width="152" height="560" rx="8" fill="none" stroke="#7a5236" stroke-width="3" opacity="0.6"/>`;
  g += `<rect x="-400" y="160" width="1880" height="30" fill="#7a5a34"/>`;
  // зеркало в лампочках за героем
  g += `<rect x="${mirrorX - 230}" y="700" width="460" height="720" rx="18" fill="${V('#c8b08a', 0.2, 0.3)}"/><rect x="${mirrorX - 200}" y="730" width="400" height="660" rx="10" fill="${grad([[0, '#6a7a86'], [1, '#2a323a']])}"/><path d="M${mirrorX - 160},760 L${mirrorX - 60},760 L${mirrorX - 190},1100 Z" fill="#fff" opacity="0.08"/>`;
  for (let i = 0; i < 6; i++) { const ly = 740 + i * 125; [mirrorX - 230, mirrorX + 230].forEach((lx) => g += glow(lx, ly, 40, '#ffd890', 0.6) + `<circle cx="${lx}" cy="${ly}" r="16" fill="#fff4d0"/>`); }
  for (let i = 0; i < 4; i++) { const lx = mirrorX - 150 + i * 100; g += glow(lx, 700, 40, '#ffd890', 0.6) + `<circle cx="${lx}" cy="700" r="16" fill="#fff4d0"/>`; }
  // штанга с костюмами слева
  g += `<rect x="-60" y="760" width="760" height="16" rx="8" fill="${V('#c8a050', 0.3, 0.3)}"/><rect x="-40" y="760" width="14" height="700" fill="#a08040"/><rect x="680" y="760" width="14" height="700" fill="#a08040"/>`;
  const suits = ['#1c1c22', '#22304e', '#8a7a5e', '#3a3a40', '#5a2a2a', '#1e2c4e', '#d8ccb4'];
  suits.forEach((c, i) => { const sx = -10 + i * 104, sw = wave(t, 0.4, i) * 2; g += `<g transform="rotate(${sw} ${sx + 50} 770)"><path d="M${sx + 50},770 l0,24 M${sx + 10},820 L${sx + 50},794 L${sx + 90},820" stroke="#c8a050" stroke-width="5" fill="none"/><path d="M${sx + 4},820 L${sx + 96},820 L${sx + 102},1200 L${sx - 2},1200 Z" fill="${V(c, 0.15, 0.3)}"/><path d="M${sx + 38},822 L${sx + 50},900 L${sx + 62},822" fill="${shade(c, 0.25)}"/></g>`; });
  // пол и ковёр
  g += `<rect x="-400" y="1440" width="1880" height="900" fill="${V('#3a2418', 0.1, 0.35)}"/><path d="M-100,1500 L1180,1500 L1400,1980 L-320,1980 Z" fill="${V('#6a1e22', 0.12, 0.3)}"/><path d="M-60,1525 L1140,1525 L1350,1960 L-280,1960 Z" fill="none" stroke="#c8a050" stroke-width="6" opacity="0.6"/>`;
  return g;
}
// гостиничный коридор в перспективе: точка схода (540, 980)
function corridor(t) {
  const vx = 540, vy = 980;
  let g = `<rect x="-400" y="-400" width="1880" height="2720" fill="#1a1012"/>`;
  g += `<path d="M-400,-400 L${vx - 120},${vy - 220} L${vx - 120},${vy + 140} L-400,2300 Z" fill="${grad([[0, '#5a2c26'], [1, '#2a1412']], false)}"/>`;
  g += `<path d="M1480,-400 L${vx + 120},${vy - 220} L${vx + 120},${vy + 140} L1480,2300 Z" fill="${grad([[0, '#2a1412'], [1, '#5a2c26']], false)}"/>`;
  g += `<path d="M-400,-400 L1480,-400 L${vx + 120},${vy - 220} L${vx - 120},${vy - 220} Z" fill="#2a1a16"/>`;
  g += `<rect x="${vx - 120}" y="${vy - 220}" width="240" height="360" fill="${grad([[0, '#3a2420'], [1, '#1a0e0c']])}"/>`;
  g += `<path d="M-400,2300 L${vx - 120},${vy + 140} L${vx + 120},${vy + 140} L1480,2300 Z" fill="${V('#3a1418', 0.05, 0.3)}"/>`;
  g += `<path d="M-60,2300 L${vx - 40},${vy + 140} L${vx + 40},${vy + 140} L1140,2300 Z" fill="${V('#8a2028', 0.1, 0.3)}"/><path d="M-20,2300 L${vx - 34},${vy + 140} M1100,2300 L${vx + 34},${vy + 140}" stroke="#c8a050" stroke-width="6" opacity="0.6"/>`;
  // двери и бра по стенам
  [[0.18, 1], [0.42, 1], [0.66, 1]].forEach(([k]) => {
    [-1, 1].forEach((sd) => {
      const x = lerp(sd < 0 ? -400 : 1480, vx + sd * 120, k), ytop = lerp(-400, vy - 220, k) + (1 - k) * 700, ybot = lerp(2300, vy + 140, k), w = (1 - k) * 260 + 30;
      g += `<path d="M${x},${ytop + (ybot - ytop) * 0.3} L${x - sd * w * 0.3},${ytop + (ybot - ytop) * 0.32} L${x - sd * w * 0.3},${ybot - (ybot - ytop) * 0.02} L${x},${ybot} Z" fill="${V('#3a1c12', 0.1, 0.3)}" stroke="#c8a050" stroke-width="${2 + (1 - k) * 4}" opacity="0.9"/>`;
      const lx = x + sd * w * 0.25, ly = ytop + (ybot - ytop) * 0.22;
      g += glow(lx, ly, 30 + (1 - k) * 90, '#ffcf80', 0.7) + `<circle cx="${lx}" cy="${ly}" r="${4 + (1 - k) * 12}" fill="#fff0c8"/>`;
    });
  });
  return g;
}
// терраса виллы на закате: балюстрада, море, минареты на горизонте
function terrace(t) {
  let g = sky('#3a2244', '#e07a4a', '#f8c070');
  g += glow(720, 1040, 420, '#ffd27a', 0.7) + `<circle cx="720" cy="1040" r="90" fill="#ffe8b0" opacity="0.9"/>`;
  g += mosque(260, 1090, 0.7, '#5a2c3a') + mosque(900, 1090, 0.45, '#6a3440');
  g += `<path d="M-400,1090 L-100,1060 L120,1080 L400,1050 L700,1075 L1000,1055 L1480,1080 L1480,1100 L-400,1100 Z" fill="#4a2430"/>`;
  g += seaBand(t, 1100, '#6a4a6a', '#ffd0a0', 1880);
  // балюстрада
  g += `<rect x="-400" y="1300" width="1880" height="30" fill="${V('#e8d8c0', 0.15, 0.25)}"/>`;
  for (let x = -380; x < 1480; x += 60) g += `<path d="M${x},1330 q-14,50 0,90 q14,40 0,80 L${x + 28},1500 q-14,-40 0,-80 q14,-40 0,-90 Z" fill="${V('#d8c8ae', 0.15, 0.3)}"/>`;
  g += `<rect x="-400" y="1490" width="1880" height="900" fill="${V('#c8a888', 0.1, 0.4)}"/>`;
  for (let i = -6; i < 12; i++) g += `<path d="M${540 + i * 140},1490 L${540 + i * 300},2300" stroke="#a88a6a" stroke-width="3" opacity="0.5"/>`;
  return g;
}

const shots = {
  // 1. ХУК. Гардеробная люкса. Слои: деревянные панели → штанга с костюмами слева (x −10…700, y 770–1200) → зеркало в лампочках справа (x 590–1050) →
  // ковёр (1500+) → Фортуна (x 800, ноги 1700) с t=0 поправляет манжету (правая рука к левому запястью), камера наезжает.
  // Стикеры трёх образов на «стильный», «кино», «Бонд» выпрыгивают на штанге слева с номерами 1·2·3 (x 165/385/600) — Фортуна правее, не перекрыт.
  dressing(t, T) {
    const k = ease(clamp(t / T));
    const cuff = wave(t, 1.6) * 6;
    const fx = 815, fy = 1700, fs = 1.32;
    const g = geo(fx, fy, fs, FORTUNE);
    const turn = io(clamp((t - at(2.4)) / 0.5)); // на «Джейсон Стейтем» поворачивает голову к зрителю
    return {
      cam: { z: lerp(1.0, 1.1, k), x: lerp(30, -10, k), y: lerp(60, 0, k) },
      els: [
        dressingRoom(t, 820),
        shadow(fx, fy, 150, 0.35),
        fortune(fx, fy, fs, { look: lerp(-0.7, 0, turn), nod: lerp(2, 0, turn), frown: lerp(0.5, 0.1, turn), blink: blink(t, 1.1), L: [fx - 20, g.sy + 205], R: [fx + 2 + cuff, g.sy + 190], RH: (hx, hy) => `<circle cx="${hx - 22}" cy="${hy + 14}" r="6" fill="#e8b84a" stroke="#8a6a20" stroke-width="2"/>` }),
        // левая рука согнута к поясу, правая поправляет на ней манжету
        sticker(STICKERS.tux, t, 1), sticker(STICKERS.polo, t, 2), sticker(STICKERS.tan, t, 3),
        grade('#ffcf80', 0.14),
        topShade(760, 0.55),
      ],
    };
  },

  // 2. Гостиничный коридор ночью, нижний ракурс (камера снизу, точка схода 540,980). Фортуна по центру (x 540, ноги 1760).
  // «дерётся» (0.27): левый охранник (x 230) получает удар и падает назад; «не помяв» — правый (x 860) отлетает (1.0);
  // «костюм» (1.13) — Фортуна одёргивает пиджак обеими руками; «под пулями» (3.27) — вспышки выстрелов в конце коридора, щепки у стены.
  corridor(t, T) {
    const k = ease(clamp(t / T));
    const fx = 540, fy = 1760, fs = 1.36;
    const g = geo(fx, fy, fs, FORTUNE);
    const hit1 = io(clamp((t - at(0.35)) / 0.5)), hit2 = io(clamp((t - at(0.95)) / 0.5));
    const adj = clamp((t - at(1.3)) / 0.9); const tug = Math.sin(adj * Math.PI) * 30;
    const punchL = Math.sin(clamp((t - at(0.15)) / 0.4) * Math.PI), punchR = Math.sin(clamp((t - at(0.75)) / 0.4) * Math.PI);
    const shots_ = t > at(3.2);
    return {
      cam: { z: lerp(1.04, 1.12, k), x: wave(t, 0.2) * 8, y: lerp(40, 0, k) },
      els: [
        corridor(t),
        shots_ ? flash(500, 1040, 30, blinkOn(t, 6, 0)) + flash(590, 1030, 26, blinkOn(t, 6, 0.5)) : '',
        // охранники падают назад (поворот вокруг ступней)
        shadow(230, 1720, 120, 0.3), shadow(870, 1720, 120, 0.3),
        guard(230, 1720, 1.18, { rot: -58 * hit1, rx: 230, ry: 1720, closed: hit1 > 0.4, look: 0.6, L: hit1 > 0.1 ? [230 - 190, geo(230, 1720, 1.18, GUARD).sy - 60] : undefined, R: hit1 > 0.1 ? [230 + 190, geo(230, 1720, 1.18, GUARD).sy - 40] : undefined }),
        guard(870, 1720, 1.18, { rot: 58 * hit2, rx: 870, ry: 1720, closed: hit2 > 0.4, look: -0.6, L: hit2 > 0.1 ? [870 - 190, geo(870, 1720, 1.18, GUARD).sy - 40] : undefined, R: hit2 > 0.1 ? [870 + 190, geo(870, 1720, 1.18, GUARD).sy - 60] : undefined }),
        shadow(fx, fy, 150, 0.35),
        fortune(fx, fy, fs, { look: lerp(-0.6, 0.6, io(clamp((t - at(0.6)) / 0.4))) * (1 - io(clamp((t - at(1.9)) / 0.4))), frown: 0.55, blink: blink(t, 0.5), lean: lerp(-6, 6, io(clamp((t - at(0.6)) / 0.3))) * (1 - adj), nod: wave(t, 0.6) * 1.2,
          L: adj > 0 && adj < 1 ? [fx - 60, g.sy + lerp(300, 222, Math.sin(adj * Math.PI)) + tug] : adj >= 1 ? undefined : [fx - lerp(150, 340, punchL), g.sy + lerp(300, 30, punchL)],
          R: adj > 0 && adj < 1 ? [fx + 60, g.sy + lerp(300, 222, Math.sin(adj * Math.PI)) + tug] : adj >= 1 ? undefined : [fx + lerp(150, 340, punchR), g.sy + lerp(300, 30, punchR)] }),
        // удары: левая рука выстреливает влево, правая — вправо; потом обе одёргивают полы пиджака
        // щепки от пуль в стене
        shots_ ? (() => { reseed(9); let s = ''; for (let i = 0; i < 10; i++) { const dt = ((t - at(3.2)) * 1.6 + i / 10) % 1, px = (i % 2 ? 960 : 120) + (rnd() - 0.5) * 60, py = 900 + rnd() * 300; s += `<rect x="${px + (i % 2 ? -1 : 1) * dt * 120}" y="${py - dt * 80 + dt * dt * 200}" width="10" height="5" fill="#c8a070" opacity="${1 - dt}"/>`; } return s; })() : '',
        grade('#ff9a60', 0.12),
        topShade(740, 0.5),
      ],
    };
  },

  // 3. Терраса виллы в Турции на закате. Слои: небо → солнце и минареты на горизонте (y 1090) → море → балюстрада (1300–1500) → плитка.
  // Грег (x 330, ноги 1720): бокал в правой руке поднят, сигара в левой; на «ты» (3.67) подмигивает зрителю. Столик с бутылкой справа от него (x 560).
  // Стикер Гранта на «Хью Грант» (0.63) справа (x 800) — Грег левее, не перекрыт. Камера медленно отъезжает вправо.
  terrace(t, T) {
    const k = ease(clamp(t / T));
    const gx = 330, gy = 1720, gs = 1.32;
    const g = geo(gx, gy, gs, GREG);
    const wink = t > at(3.67) && t < at(4.6);
    const raise = io(clamp((t - at(2.9)) / 0.6));
    return {
      cam: { z: lerp(1.1, 1.02, k), x: lerp(-30, 20, k), y: 0 },
      els: [
        par(lerp(30, -30, k), 0, terrace(t)),
        // столик: скатерть, бутылка, ваза с фруктами
        `<rect x="500" y="1470" width="16" height="250" fill="#4a3a2a"/><rect x="640" y="1470" width="16" height="250" fill="#4a3a2a"/><path d="M470,1440 L690,1440 L700,1490 L460,1490 Z" fill="${V('#f4ece0', 0.1, 0.2)}"/><rect x="600" y="1330" width="26" height="110" rx="8" fill="${V('#2a4a2a', 0.3, 0.3)}"/><rect x="606" y="1300" width="14" height="40" fill="#2a4a2a"/>` + [[520, 1420, '#e8a030'], [548, 1426, '#c84030'], [534, 1404, '#6a9a30']].map(([cx, cy, c]) => `<circle cx="${cx}" cy="${cy}" r="18" fill="${R(c)}"/>`).join(''),
        shadow(gx, gy, 150, 0.3),
        greg(gx, gy, gs, { look: lerp(0.3, 0, raise), frown: -0.35, smile: true, wink, blink: !wink && blink(t, 1.4), nod: wave(t, 0.5) * 1.5, lean: wave(t, 0.3) * 1.2,
          R: [gx + lerp(105, 150, raise), lerp(g.sy + 215, g.headY + 30, raise)],
          RH: (hx, hy) => `<path d="M${hx - 20},${hy - 58} l40,0 l-5,52 l-30,0 Z" fill="#f0c070" fill-opacity="0.55" stroke="#fff" stroke-width="3" stroke-opacity="0.8"/><circle cx="${hx}" cy="${hy}" r="${22 * gs}" fill="${R(GREG.skin)}" stroke="${shade(GREG.skin, -0.35)}" stroke-width="3"/>`,
          L: [gx - 60, g.sy + 200],
          LH: (hx, hy) => `<rect x="${hx - 66}" y="${hy - 8}" width="56" height="13" rx="5" fill="#7a4a2a"/><circle cx="${hx - 68}" cy="${hy - 2}" r="6" fill="#ff7a30"/>` + [0, 1, 2].map((i) => { const kk = (t * 0.4 + i / 3) % 1; return `<circle cx="${hx - 72 + Math.sin(kk * 6 + i) * 14}" cy="${hy - 10 - kk * 160}" r="${6 + kk * 16}" fill="#e8e0d8" opacity="${0.35 * (1 - kk)}"/>`; }).join('') }),
        // правая рука с бокалом виски поднимается; левая держит сигару у пояса, дымок
        sticker(STICKERS.grant, t, 1),
        grade('#ffb070', 0.16),
        topShade(740, 0.5),
      ],
    };
  },

  // 4. План А (0–2.9): сверху-крупно — стол из тёмного дерева, металлический кейс открывается (крышка поднимается к «разработку», 1.37),
  // внутри в поролоне светится голубой чип-разработка, руки в чёрных перчатках придерживают крышку. Камера наезжает.
  // План Б (с 2.9, растворение 0.5 с): ночь, Канны — красная дорожка, ступени с подсветкой, пальмы, фотографы-силуэты со вспышками.
  // Дэнни (x 300, белый смокинг) нервно улыбается и машет, Фортуна (x 540) держит его за локоть. Стикер Хартнетта на «голливудскую» (5.67) справа (x 815).
  deal(t, T) {
    const cut = dissolve(t, at(2.9), 0.5);
    const open = io(clamp((t - at(0.6)) / 0.9));
    const A = (() => {
      let g = `<rect x="-400" y="-400" width="1880" height="2720" fill="${grad([[0, '#1a1410'], [1, '#2a1c14']])}"/>`;
      for (let i = 0; i < 12; i++) g += `<path d="M-400,${300 + i * 140} Q540,${280 + i * 140 + wave(0, 1, i) * 10} 1480,${300 + i * 140}" stroke="#3a2a1e" stroke-width="18" opacity="0.5"/>`;
      g += glow(540, 1200, 520, '#ffd090', 0.25);
      // кейс: низ с поролоном и чипом, крышка поворачивается вверх
      const cx = 540, cy = 1260, w = 720, h = 420, lid = lerp(1, 0.08, open);
      g += `<rect x="${cx - w / 2 - 20}" y="${cy - 20}" width="${w + 40}" height="${h + 40}" rx="26" fill="#000" opacity="0.4" filter="url(#blur8)"/>`;
      g += `<rect x="${cx - w / 2}" y="${cy}" width="${w}" height="${h}" rx="22" fill="${V('#b8bcc2', 0.3, 0.35)}"/><rect x="${cx - w / 2 + 30}" y="${cy + 26}" width="${w - 60}" height="${h - 56}" rx="12" fill="#1a1a20"/>`;
      for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) g += `<circle cx="${cx - w / 2 + 70 + i * 116}" cy="${cy + 70 + j * 120}" r="22" fill="#24242c"/>`;
      g += glow(cx, cy + h / 2, 260 * open, '#5ac8ff', 0.8);
      g += `<rect x="${cx - 110}" y="${cy + h / 2 - 70}" width="220" height="140" rx="12" fill="${V('#1a3a5a', 0.4, 0.2)}" stroke="#5ac8ff" stroke-width="4"/>` + [0, 1, 2, 3].map((i) => `<path d="M${cx - 80 + i * 54},${cy + h / 2 - 70} v-30 M${cx - 80 + i * 54},${cy + h / 2 + 70} v30" stroke="#c8d8e8" stroke-width="6"/>`).join('') + `<rect x="${cx - 50}" y="${cy + h / 2 - 40}" width="100" height="80" rx="6" fill="#5ac8ff" opacity="${0.4 + 0.4 * open + wave(t, 1.2) * 0.1}"/>`;
      // крышка: изнутри видна, когда открывается (масштаб по вертикали вверх от петли)
      g += `<g transform="translate(0 ${cy}) scale(1 ${lid}) translate(0 ${-cy})"><rect x="${cx - w / 2}" y="${cy - h}" width="${w}" height="${h}" rx="22" fill="${V(open > 0.5 ? '#3a3a44' : '#c8ccd2', 0.25, 0.35)}"/><rect x="${cx - 60}" y="${cy - h + 30}" width="120" height="26" rx="8" fill="#8a8e94" opacity="${1 - open}"/></g>`;
      [-1, 1].forEach((sd) => g += `<rect x="${cx + sd * 220 - 30}" y="${cy - 14}" width="60" height="28" rx="6" fill="#d8dce0"/>`);
      // руки в перчатках по бокам кейса
      [-1, 1].forEach((sd) => g += `<path d="M${cx + sd * 700},${cy + 900} Q${cx + sd * 520},${cy + 500} ${cx + sd * 390},${cy + 220}" stroke="${V('#141418', 0.2, 0.2)}" stroke-width="110" fill="none" stroke-linecap="round"/><ellipse cx="${cx + sd * 380}" cy="${cy + 200}" rx="60" ry="46" fill="${R('#1c1c22', 0.3, 0.2)}"/>`);
      return [g, grade('#ffc890', 0.1), topShade(760, 0.55)];
    })();
    const B = (() => {
      const fl = (i) => blinkOn(t, 2.2 + i * 0.37, i * 0.29);
      let g = sky('#06081a', '#141a3a', '#2a1a3a');
      g += [[120, 520], [940, 560]].map(([x, h]) => palm(x, 1280, h, t, '#0a0e1a', x)).join('');
      // фасад дворца фестивалей: ступени с подсветкой и дорожка
      g += `<rect x="-400" y="820" width="1880" height="460" fill="${V('#2a2838', 0.1, 0.3)}"/>` + [0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${-300 + i * 240}" y="860" width="160" height="300" fill="#ffcf80" opacity="${0.12 + 0.05 * wave(t, 0.3, i)}"/>`).join('');
      for (let i = 0; i < 9; i++) g += `<rect x="${-400}" y="${1180 + i * 40}" width="1880" height="40" fill="${shade('#3a3644', -i * 0.03)}"/><rect x="-400" y="${1180 + i * 40}" width="1880" height="4" fill="#ffe0a0" opacity="0.25"/>`;
      g += `<path d="M260,1180 L820,1180 L1020,1960 L60,1960 Z" fill="${V('#b01a24', 0.12, 0.3)}"/>`;
      // фотографы-силуэты по бокам, вспышки
      [[-40, 1700, 0], [70, 1740, 1], [1010, 1700, 2], [1110, 1730, 3]].forEach(([x, y, i]) => {
        g += `<g transform="translate(${x} ${y}) scale(1.3)" fill="#07070c"><rect x="-40" y="-260" width="80" height="260" rx="30"/><circle cx="0" cy="-300" r="42"/><rect x="${x < 540 ? 20 : -80}" y="-330" width="60" height="44" rx="6"/></g>`;
        if (fl(i)) g += glow(x + (x < 540 ? 70 : -70), y - 410, 200, '#ffffff', 0.85);
      });
      const fx = 540, fy = 1740, fs = 1.3, dx = 300;
      const gf = geo(fx, fy, fs, FORTUNE), gd = geo(dx, fy + 10, fs, DANNY);
      const wv = wave(t, 1.3) * 26;
      g += shadow(dx, fy + 10, 140, 0.4) + shadow(fx, fy, 140, 0.4);
      g += fortune(fx, fy, fs, { look: -0.7, frown: 0.45, blink: blink(t, 0.8) });
      g += danny(dx, fy + 10, fs, { look: 0.3, frown: -0.5, smile: false, worried: true, blink: blink(t, 2.0), nod: wave(t, 0.7) * 1.5, L: [dx - 150 + wv * 0.3, gd.headY - 90 + Math.abs(wv) * 0.3] });
      // Дэнни машет фотографам правой рукой; Фортуна левой держит его за локоть
      return [g, sticker(STICKERS.hartnett, t, 2), grade('#8090ff', 0.08), topShade(760, 0.5)];
    })();
    return {
      cam: cut < 0.01 ? { z: lerp(1.0, 1.12, ease(clamp(t / at(2.9)))), x: 0, y: lerp(60, 0, ease(clamp(t / at(2.9)))) } : { z: lerp(1.0, 1.06, ease(clamp((t - at(2.9)) / 4))), x: lerp(-20, 20, ease(clamp((t - at(2.9)) / 4))), y: 0 },
      els: cut >= 0.99 ? B : [...A, `<g opacity="${cut}">${B.join('')}</g>`],
    };
  },

  // 5. Одна панорама вдоль моря (ширина 2500): слева Канны — белый отель с куполами, пальмы, яхты (на корме ближней — «kinoplot.film»);
  // справа Турция — мечети, вертолёт, вспышки перестрелки у причала. Камера плавно едет слева направо (0.2–2.6 с), дальше медленный наезд.
  riviera(t, T) {
    const pan = io(clamp((t - 0.2) / 2.6));
    const camX = lerp(0, -1300, pan);
    const z = lerp(1.0, 1.08, ease(clamp((t - 2.6) / 3.5)));
    let g = `<rect x="-400" y="-400" width="3300" height="2720" fill="${grad([[0, '#2a4a8a'], [0.45, '#e0906a'], [0.62, '#f8c88a'], [1, '#f8c88a']])}"/>`;
    g += glow(1650, 1000, 500, '#ffd8a0', 0.6) + `<circle cx="1650" cy="1010" r="80" fill="#fff0c8" opacity="0.9"/>`;
    // Канны: отель с двумя куполами, набережная, пальмы
    g += `<rect x="-200" y="760" width="900" height="320" fill="${V('#f4ece0', 0.1, 0.25)}"/>` + [80, 600].map((dx) => `<path d="M${dx - 70},760 Q${dx - 70},640 ${dx},630 Q${dx + 70},640 ${dx + 70},760 Z" fill="${V('#d8d0c8', 0.15, 0.3)}"/>`).join('');
    for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) g += `<rect x="${-170 + c * 72}" y="${790 + r * 70}" width="40" height="42" fill="${r === 3 ? '#e8b070' : '#8aa0c0'}" opacity="0.8"/>`;
    g += [-260, 760, 900].map((x, i) => palm(x, 1120, 420, t, '#1a2a22', i)).join('');
    // Турция: мечети и холмы
    g += `<path d="M1300,1080 Q1500,920 1700,1000 Q1900,900 2100,980 Q2300,920 2600,1000 L2600,1100 L1300,1100 Z" fill="#7a4a50"/>`;
    g += mosque(1800, 1080, 0.8, '#5a2c3a') + mosque(2250, 1090, 0.55, '#6a3440');
    g += `<rect x="-400" y="1080" width="3300" height="30" fill="#5a4a48"/>`;
    g += seaBand(t, 1100, '#2a5a8a', '#ffe0b0', 3300);
    // яхты у Канн: белые корпуса, надстройки; на корме ближней — пасхалка
    const yacht = (x, y, s, egg) => `<g transform="translate(${x} ${y + wave(t, 0.3, x) * 4}) scale(${s})"><path d="M-260,0 L240,-10 Q300,-12 320,-60 L300,30 Q260,60 200,62 L-230,60 Q-270,40 -260,0 Z" fill="${V('#f8f8f4', 0.1, 0.25)}"/><path d="M-160,-10 L-130,-90 L150,-90 L200,-12 Z" fill="${V('#f0f0ec', 0.1, 0.2)}"/><path d="M-110,-70 L120,-70" stroke="#2a3a4a" stroke-width="18"/><path d="M-60,-90 L-40,-150 L90,-150 L110,-90 Z" fill="#e8e8e4"/><rect x="-260" y="14" width="560" height="10" fill="#1a3a5a" opacity="0.7"/>${egg ? `<text x="-200" y="46" font-family="Montserrat, sans-serif" font-weight="700" font-size="20" fill="#1a3a5a" opacity="0.55" letter-spacing="1">kinoplot.film</text>` : ''}</g>`;
    g += yacht(300, 1240, 0.9, false) + yacht(620, 1330, 1.25, true);
    // Турция: катер у причала, вспышки перестрелки, дым; вертолёт летит над мечетями
    g += `<rect x="1500" y="1260" width="700" height="40" fill="#3a2a2a"/>` + [1540, 1700, 1860, 2020, 2160].map((x) => `<rect x="${x}" y="1300" width="16" height="120" fill="#2a1a1a"/>`).join('');
    if (t > at(1.27)) g += [[1675, 1172, 0], [1785, 1172, 0.4], [2115, 1172, 0.7]].map(([x, y, ph]) => flash(x, y, 22, blinkOn(t, 5, ph))).join('');
    g += (() => { let s = ''; for (let i = 0; i < 6; i++) { const kk = (t * 0.2 + i / 6) % 1; s += `<circle cx="${1900 + Math.sin(kk * 4 + i) * 60 + kk * 200}" cy="${1200 - kk * 500}" r="${40 + kk * 120}" fill="#3a2a2a" opacity="${0.45 * (1 - kk)}"/>`; } return `<g filter="url(#blur8)">${s}</g>`; })();
    g += heli(lerp(2500, 1500, ease(clamp(t / T))), 820 + wave(t, 0.5) * 14, 1.3, t);
    // катер у причала и стрелки-силуэты на причале
    g += `<g transform="translate(${lerp(2300, 2150, ease(clamp(t / T)))} ${1380 + wave(t, 0.4) * 5}) scale(1.1)"><path d="M-200,0 L160,-6 Q210,-8 230,-46 L210,20 Q180,40 140,42 L-180,40 Q-210,24 -200,0 Z" fill="${V('#e8e4dc', 0.1, 0.3)}"/><path d="M-60,-6 L-40,-60 L80,-60 L110,-6 Z" fill="#2a3a4a"/><path d="M-200,26 L220,22" stroke="#b02a2a" stroke-width="8"/></g>`;
    [[1620, 1260, 1], [1840, 1260, -1], [2060, 1260, 1]].forEach(([x, y, sd]) => g += `<g transform="translate(${x} ${y})" fill="#140c0e"><rect x="-16" y="-110" width="32" height="110" rx="12"/><circle cx="0" cy="-128" r="18"/><rect x="${sd > 0 ? 0 : -50}" y="-92" width="50" height="10" rx="3"/></g>`);
    return {
      cam: { z, x: 0, y: 0 },
      els: [par(camX, 0, g), grade('#ffb070', 0.12), topShade(740, 0.5)],
    };
  },

  // 6. Снова гардеробная из хука (посадка-выстрел), Фортуна по центру (x 540) поворачивается к зрителю, поднимает бровь
  // и на «пиши» (2.27) указывает в камеру. Камера мягко наезжает.
  dressing2(t, T) {
    const k = ease(clamp(t / T));
    const fx = 540, fy = 1720, fs = 1.36;
    const g = geo(fx, fy, fs, FORTUNE);
    const turn = io(clamp((t - 0.1) / 0.6)), point = io(clamp((t - at(2.1)) / 0.4));
    return {
      cam: { z: lerp(1.04, 1.14, k), x: 0, y: lerp(30, -10, k) },
      els: [
        par(lerp(-280, -300, k), 0, dressingRoom(t, 820)),
        shadow(fx, fy, 150, 0.35),
        fortune(fx, fy, fs, { look: lerp(0.8, 0, turn), frown: lerp(0.4, -0.3, io(clamp((t - at(0.7)) / 0.4))), blink: blink(t, 2.3), nod: wave(t, 0.5) * 1.2,
          R: [fx + lerp(118, 175, point), lerp(g.sy + 300, g.sy + 20, point)],
          RH: (hx, hy) => point > 0.5 ? `<rect x="${hx - 7}" y="${hy - 46}" width="14" height="34" rx="7" fill="${R(FORTUNE.skin)}" stroke="${shade(FORTUNE.skin, -0.35)}" stroke-width="2.5"/>` : '' }),
        grade('#ffcf80', 0.14),
        topShade(760, 0.55),
      ],
    };
  },
};

run(shots);
