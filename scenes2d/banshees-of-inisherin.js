// «Банши Инишерина» (2022) — 8 сцен в 2D-векторе. Имя плана = set сцены в videos/banshees-of-inisherin/script.json.
// Палитра: пасмурная Ирландия — серо-зелёное небо, изумрудные холмы, серые каменные изгороди, белёные хижины с соломой,
// красная дверь Колма, тёплый янтарь паба и очага. Зона текста y≈290–700 — лица ниже 720; ниже 1500 — только земля; правые ~150 px не занимать главным.
import { run, person, setProportions, V, R, grad, glow, rnd, reseed, shade, lerp, ease, clamp, wave, def, silFilter } from './core.js';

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
// Падрайк (Фаррелл): тёмно-каштановые короткие волосы, гладко выбрит, брови «домиком», коричневый твидовый пиджак, бордовая рубашка без воротника, тёмный жилет
const PADRAIC = { shirt: '#4a3a2c', pants: '#2c2620', skin: '#e2b08e', hair: '#3a2416', iris: '#4a3420', beard: false, jacket: '#4a3a2c', inner: '#7a2a30', waistcoat: '#262220', frown: -0.5, short: true };
// Колм (Глисон): крупный, седые волосы зачёсаны назад до воротника, седая короткая борода, бордовый полосатый пиджак, оливковая рубашка
const COLM = { shirt: '#5e2430', pants: '#2a2422', skin: '#d99a7e', hair: '#a8a298', iris: '#3a4a5a', beard: true, longHair: true, jacket: '#5e2430', inner: '#6a6a3c', stripes2: true, frown: 0.45, slim: 0.95 };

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
  let b = '', front = '';
  // рубашка в вырезе
  b += `<path d="M${x - 44 * s},${top - 6 * s} L${x},${top + 150 * s} L${x + 44 * s},${top - 6 * s} Z" fill="${o.inner}"/>`;
  b += `<path d="M${x - 26 * s},${top - 4 * s} Q${x},${top + 12 * s} ${x + 26 * s},${top - 4 * s}" stroke="${shade(o.inner, -0.35)}" stroke-width="${4 * s}" fill="none"/>`;
  b += [0, 1, 2].map((i) => `<circle cx="${x}" cy="${top + (30 + i * 30) * s}" r="${3.5 * s}" fill="${shade(o.inner, -0.45)}"/>`).join('');
  if (o.waistcoat) b += [-1, 1].map((sd) => `<path d="M${x + sd * 30 * s},${top + 30 * s} L${x + sd * 4 * s},${top + 150 * s} L${x + sd * 6 * s},${ty} L${x + sd * 60 * s},${ty} L${x + sd * 62 * s},${top + 30 * s} Z" fill="${V(o.waistcoat, 0.12, 0.2)}"/>`).join('') + [0, 1, 2].map((i) => `<circle cx="${x + 10 * s}" cy="${top + (160 + i * 30) * s}" r="${4 * s}" fill="#8a7a5a"/>`).join('');
  if (o.stripes2) for (let k = -90; k <= 90; k += 18) b += `<rect x="${x + (k - 1.5) * s}" y="${top + 10 * s}" width="${3 * s}" height="${ty - top - 10 * s}" fill="#2a0e14" opacity="0.35"/>`;
  // лацканы
  [-1, 1].forEach((sd) => b += `<path d="M${x + sd * 44 * s},${top - 6 * s} L${x + sd * 10 * s},${top + 140 * s} L${x + sd * 22 * s},${top + 170 * s} L${x + sd * 80 * s},${top + 34 * s} Z" fill="${V(shade(o.jacket, 0.06), 0.15, 0.2)}" stroke="${shade(o.jacket, -0.4)}" stroke-width="${2.5 * s}"/>`);
  if (!o.waistcoat) b += `<circle cx="${x + 8 * s}" cy="${top + 200 * s}" r="${6 * s}" fill="${shade(o.jacket, -0.45)}"/>`;
  b += `<path d="M${x + 50 * s},${top + 110 * s} l${44 * s},${-2 * s}" stroke="${shade(o.jacket, -0.4)}" stroke-width="${3 * s}"/>`;
  if (o.short) { // короткая стрижка с прядью на лоб
    front += `<path d="M${x - hr * 0.96},${headY - 2 * hs} Q${x - hr * 0.92},${headY - hr * 1.22} ${x + hr * 0.1},${headY - hr * 1.12} Q${x + hr * 1.02},${headY - hr * 0.98} ${x + hr * 0.96},${headY - 2 * hs} Q${x + hr * 0.75},${headY - hr * 0.6} ${x + hr * 0.2},${headY - hr * 0.62} Q${x - hr * 0.2},${headY - hr * 0.42} ${x - hr * 0.5},${headY - hr * 0.62} Q${x - hr * 0.8},${headY - hr * 0.5} ${x - hr * 0.96},${headY - 2 * hs} Z" fill="${V(o.hair, 0.2, 0.15)}"/>`;
  }
  if (o.longHair) { // седые волосы зачёсаны назад: гладкий верх с бороздками от гребня
    front += `<path d="M${x - hr * 0.95},${headY - 8 * hs} Q${x - hr * 0.9},${headY - hr * 1.2} ${x},${headY - hr * 1.14} Q${x + hr * 0.9},${headY - hr * 1.2} ${x + hr * 0.95},${headY - 8 * hs} Q${x + hr * 0.7},${headY - hr * 0.72} ${x},${headY - hr * 0.76} Q${x - hr * 0.7},${headY - hr * 0.72} ${x - hr * 0.95},${headY - 8 * hs} Z" fill="${V(o.hair, 0.2, 0.2)}"/>`;
    for (const k of [-0.5, -0.2, 0.15, 0.45]) front += `<path d="M${x + k * hr},${headY - hr * 0.8} Q${x + k * hr * 1.2},${headY - hr * 1.05} ${x + k * hr * 1.6},${headY - hr * 0.98}" stroke="${shade(o.hair, -0.3)}" stroke-width="${3 * hs}" fill="none" opacity="0.6"/>`;
  }
  return { b, front };
}
// Руки: двухзвенные (плечо → локоть → кисть) с обводкой, без растяжения («Операция „Фортуна“»).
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
  const score = (E) => 0.45 * side * (E[0] - Sx) + (E[1] - Sy);
  const [Ex, Ey] = score(c1) >= score(c2) ? c1 : c2;
  const sleeve = o.jacket || o.shirt, w = 50 * s * sl;
  const line = `M${Sx},${Sy} L${Ex},${Ey} L${Hx},${Hy}`;
  const cx = Hx + (Ex - Hx) * 0.2, cy = Hy + (Ey - Hy) * 0.2, cx2 = Hx + (Ex - Hx) * 0.1, cy2 = Hy + (Ey - Hy) * 0.1;
  let g = `<path d="${line}" stroke="${shade(sleeve, -0.5)}" stroke-width="${w + 7}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  g += `<path d="${line}" stroke="${shade(sleeve, 0.06)}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  g += `<path d="M${Sx + (Ex - Sx) * 0.15},${Sy + (Ey - Sy) * 0.15 - 6 * s} L${Ex},${Ey - 6 * s}" stroke="${shade(sleeve, 0.25)}" stroke-width="${w * 0.25}" fill="none" stroke-linecap="round" opacity="0.5"/>`;
  g += `<path d="M${cx},${cy} L${cx2},${cy2}" stroke="${o.inner || '#f2efe6'}" stroke-width="${w * 0.86}" stroke-linecap="butt"/>`;
  if (o.palm === side) g += openHand(Hx, Hy, s, o.skin);
  else g += `<circle cx="${Hx}" cy="${Hy}" r="${22 * s}" fill="${R(o.skin)}" stroke="${shade(o.skin, -0.35)}" stroke-width="${2.5 * s}"/>`;
  if (item) g += item(Hx, Hy);
  return g;
}
// раскрытая ладонь с пятью пальцами (угроза Колма)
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
function figure(x, y, s, o) {
  const { b, front } = dress(x, y, s, o);
  const body = person(x, y, s, { ...o, overlay: b, hideArm: 'both' });
  const tr = [o.lean ? `rotate(${o.lean} ${x} ${y})` : '', o.rot ? `rotate(${o.rot} ${o.rx ?? x} ${o.ry ?? y})` : ''].filter(Boolean).join(' ');
  const wrap = (g) => g ? `<g filter="url(#soft)"${tr ? ` transform="${tr}"` : ''}>${g}</g>` : '';
  const arms = (o.noL ? '' : arm(x, y, s, o, -1, o.L, o.LH)) + (o.noR ? '' : arm(x, y, s, o, 1, o.R, o.RH));
  return body + wrap(front) + wrap(arms);
}
const padraic = (x, y, s, o = {}) => figure(x, y, s, { ...PADRAIC, ...o });
const colm = (x, y, s, o = {}) => figure(x, y, s, { ...COLM, ...o });

// ослица Дженни: маленькая, тёмно-серая, светлая морда, длинные уши; dir 1 — смотрит вправо
function donkey(x, y, s, t, dir = 1, ph = 0) {
  const ear = wave(t, 0.6, ph) * 6, nod = wave(t, 0.8, ph) * 4, step = wave(t, 1.4, ph) * 8;
  const c = '#4a4644';
  let g = `<g transform="translate(${x} ${y}) scale(${dir * s} ${s})">`;
  g += `<ellipse cx="0" cy="-8" rx="120" ry="14" fill="#000" opacity="0.25"/>`;
  [[-70, step], [-40, -step], [50, -step], [80, step]].forEach(([lx, st]) => g += `<rect x="${lx - 11 + st * 0.3}" y="-120" width="22" height="118" rx="9" fill="${shade(c, -0.15)}"/><rect x="${lx - 12 + st * 0.3}" y="-16" width="24" height="16" rx="5" fill="#1e1a18"/>`);
  g += `<ellipse cx="0" cy="-150" rx="110" ry="62" fill="${V(c, 0.18, 0.25)}"/><ellipse cx="10" cy="-122" rx="80" ry="26" fill="#8a8480" opacity="0.5"/>`;
  g += `<path d="M-108,-160 q-30,20 -24,70" stroke="${shade(c, -0.2)}" stroke-width="10" fill="none" stroke-linecap="round"/>`;
  g += `<g transform="rotate(${nod} 90 -190)"><path d="M70,-180 L110,-250 L150,-240 L120,-170 Z" fill="${V(c, 0.15, 0.2)}"/>`;
  g += `<path d="M100,-260 Q104,-300 120,-${330 + ear} Q130,-300 124,-255 Z" fill="${shade(c, -0.1)}"/><path d="M122,-258 Q140,-298 152,-${322 - ear} Q156,-292 140,-252 Z" fill="${shade(c, -0.05)}"/>`;
  g += `<ellipse cx="140" cy="-230" rx="44" ry="36" fill="${V(c, 0.2, 0.2)}"/><ellipse cx="172" cy="-212" rx="30" ry="24" fill="#d8d2c8"/><circle cx="182" cy="-212" r="4" fill="#3a3430"/><circle cx="134" cy="-240" r="8" fill="#f4f0e8"/><circle cx="136" cy="-240" r="5" fill="#141010"/><circle cx="138" cy="-242" r="2" fill="#fff"/>`;
  g += `<path d="M110,-262 L96,-200" stroke="#2a2624" stroke-width="12" stroke-linecap="round"/></g></g>`;
  return g;
}

// ---------- фото-стикеры ----------
const IMG = {}, SIZE = {};
for (const k of ['farrell-role', 'gleeson-fiddle']) {
  try {
    const b = await (await fetch(`/public/assets/banshees-of-inisherin/${k}-cut.png`)).blob();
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
  farrell: stk('farrell-role', 200, 1010, 300, 0.05, -5),     // сц. 2, «Падрайк»
  gleeson: stk('gleeson-fiddle', 215, 880, 330, 1.13, -4),    // сц. 4, «музыку»
};

// ---------- окружение ----------
// пасмурное ирландское небо с плывущими облаками
function sky(t, c0 = '#8a9c98', c1 = '#c8d2c4', c2 = '#e8e4d0', w = 2900) {
  let g = `<rect x="-400" y="-400" width="${w}" height="2720" fill="${grad([[0, c0], [0.55, c1], [1, c2]])}"/>`;
  reseed(5);
  for (let i = 0; i < 9; i++) {
    const cx = ((rnd() * (w + 400) + t * (10 + i * 2)) % (w + 600)) - 600, cy = 120 + rnd() * 700, r = 120 + rnd() * 160;
    g += `<g opacity="${0.35 + rnd() * 0.3}" filter="url(#blur8)"><ellipse cx="${cx}" cy="${cy}" rx="${r * 1.8}" ry="${r * 0.5}" fill="#f4f2ea"/><ellipse cx="${cx + r * 0.6}" cy="${cy - r * 0.2}" rx="${r}" ry="${r * 0.45}" fill="#ffffff"/><ellipse cx="${cx - r * 0.4}" cy="${cy + r * 0.15}" rx="${r * 1.2}" ry="${r * 0.35}" fill="#9aa8a4" opacity="0.6"/></g>`;
  }
  return g;
}
// каменная изгородь (сухая кладка) от (x0,y0) до (x1,y1), высота h
function wall(x0, y0, x1, y1, h, c = '#8a8a84') {
  let g = `<path d="M${x0},${y0} L${x1},${y1} L${x1},${y1 - h * 0.7} L${x0},${y0 - h} Z" fill="${shade(c, -0.25)}"/>`;
  const n = Math.max(6, Math.round(Math.hypot(x1 - x0, y1 - y0) / (h * 0.55)));
  reseed(Math.round(x0 + y0));
  for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) {
    const k = (i + (r % 2) * 0.5) / n, hh = lerp(h, h * 0.7, k);
    const x = lerp(x0, x1, k), y = lerp(y0, y1, k) - hh * (r + 0.5) / 3.2;
    const sw = hh * 0.34 * (0.8 + rnd() * 0.4);
    g += `<ellipse cx="${x}" cy="${y}" rx="${sw}" ry="${hh * 0.15}" fill="${shade(c, (rnd() - 0.5) * 0.3)}" stroke="${shade(c, -0.45)}" stroke-width="${Math.max(1, hh * 0.02)}"/>`;
  }
  return g;
}
// белёная хижина с соломенной крышей; door — цвет двери, win — функция содержимого окна (x,y,w,h)
function cottage(x, y, w, h, { door = '#b02a22', winFill = '#2a2018', glowOn = false } = {}) {
  const roofH = h * 0.75;
  let g = `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${V('#ece6d8', 0.08, 0.18)}"/>`;
  for (let i = 0; i < 8; i++) g += `<rect x="${x + (i * 97) % w}" y="${y - h + (i * 53) % h}" width="${30 + (i * 7) % 20}" height="6" fill="#cfc8b6" opacity="0.6"/>`;
  g += `<path d="M${x - 30},${y - h + 10} L${x + w * 0.5},${y - h - roofH} L${x + w + 30},${y - h + 10} Z" fill="${V('#9a7a44', 0.2, 0.35)}"/>`;
  for (let i = 0; i < 14; i++) { const k = i / 13; g += `<path d="M${x - 30 + k * (w + 60)},${y - h + 10} L${x + w * 0.5},${y - h - roofH + 20}" stroke="#7a5a2e" stroke-width="3" opacity="0.5"/>`; }
  g += `<path d="M${x - 30},${y - h + 10} L${x + w + 30},${y - h + 10}" stroke="#6a4a24" stroke-width="12" stroke-linecap="round"/>`;
  g += `<rect x="${x + w * 0.72 - 20}" y="${y - h - roofH * 0.6}" width="44" height="${roofH * 0.5}" fill="${V('#d8d0c0', 0.1, 0.3)}"/>`;
  const dw = w * 0.2, dx = x + w * 0.16;
  g += `<rect x="${dx}" y="${y - h * 0.82}" width="${dw}" height="${h * 0.82}" fill="${V(door, 0.15, 0.3)}"/><rect x="${dx + dw * 0.12}" y="${y - h * 0.76}" width="${dw * 0.76}" height="${h * 0.3}" fill="none" stroke="${shade(door, -0.3)}" stroke-width="4"/><circle cx="${dx + dw * 0.82}" cy="${y - h * 0.4}" r="6" fill="#d8b860"/>`;
  return g;
}
function stoneFloor(y0, c = '#5a4a3a') {
  let g = `<rect x="-400" y="${y0}" width="1880" height="${2320 - y0}" fill="${V(c, 0.06, 0.35)}"/>`;
  for (let r = 0; r < 10; r++) { const y = y0 + Math.pow(r / 9, 1.5) * (1920 - y0 + 300); g += `<path d="M-400,${y} L1480,${y}" stroke="${shade(c, -0.3)}" stroke-width="${2 + r * 0.5}" opacity="0.6"/>`; }
  return g;
}
function gull(x, y, s, t, ph = 0) { const f = wave(t, 2.2, ph) * 14 * s; return `<path d="M${x - 30 * s},${y + f} Q${x - 14 * s},${y - 10 * s} ${x},${y} Q${x + 14 * s},${y - 10 * s} ${x + 30 * s},${y + f}" stroke="#f4f4f0" stroke-width="${4 * s}" fill="none" stroke-linecap="round"/>`; }
function hills(y, c, amp, ph, w = 2900) { let d = `M-400,${y}`; for (let x = -400; x <= w; x += 60) d += ` L${x},${y - amp * (0.5 + 0.5 * Math.sin(x / 260 + ph)) - amp * 0.3 * Math.sin(x / 90 + ph * 2)}`; return `<path d="${d} L${w},2320 L-400,2320 Z" fill="${c}"/>`; }
function pint(x, y, s = 1, full = 1) { return `<path d="M${x - 22 * s},${y - 90 * s} L${x + 22 * s},${y - 90 * s} L${x + 17 * s},${y} L${x - 17 * s},${y} Z" fill="#120a06" opacity="0.92"/><path d="M${x - 22 * s},${y - 90 * s} L${x + 22 * s},${y - 90 * s} L${x + 21 * s},${y - 72 * s} L${x - 21 * s},${y - 72 * s} Z" fill="#efe2c6"/><path d="M${x - 14 * s},${y - 64 * s} L${x - 11 * s},${y - 8 * s}" stroke="#fff" stroke-width="${3 * s}" opacity="0.25"/>`; }
// интерьер паба: тёмные панели, стойка, полки с бутылками, бочки, лампы
function pubRoom(t) {
  let g = `<rect x="-400" y="-400" width="1880" height="2720" fill="${grad([[0, '#1a120c'], [0.6, '#3a2616'], [1, '#1a100a']])}"/>`;
  for (let x = -380; x < 1480; x += 180) g += `<rect x="${x}" y="760" width="160" height="560" rx="6" fill="${V('#4a2e18', 0.1, 0.3)}" stroke="#24160c" stroke-width="5"/>`;
  // полки с бутылками
  for (let r = 0; r < 2; r++) { g += `<rect x="-400" y="${820 + r * 150}" width="1880" height="14" fill="#6a4426"/>`; for (let i = 0; i < 26; i++) { const bx = -380 + i * 72 + (r * 30), c = ['#2a4a2a', '#6a3a1a', '#3a2a1a', '#8a6a2a'][(i + r) % 4]; g += `<rect x="${bx}" y="${820 + r * 150 - 90}" width="26" height="90" rx="6" fill="${V(c, 0.3, 0.3)}"/><rect x="${bx + 8}" y="${820 + r * 150 - 118}" width="10" height="30" fill="${c}"/>`; } }
  // лампы
  [180, 540, 900].forEach((lx, i) => { const sw = wave(t, 0.3, i) * 4; g += `<path d="M${lx},300 L${lx + sw},640" stroke="#1a1208" stroke-width="4"/>` + glow(lx + sw, 670, 260, '#ffb860', 0.5) + `<path d="M${lx + sw - 50},680 L${lx + sw + 50},680 L${lx + sw + 30},640 L${lx + sw - 30},640 Z" fill="#3a2a16"/><circle cx="${lx + sw}" cy="684" r="14" fill="#fff0c0"/>`; });
  // стойка и бочки
  g += `<rect x="-400" y="1100" width="1880" height="60" fill="${V('#7a4a26', 0.2, 0.3)}"/><rect x="-400" y="1160" width="1880" height="260" fill="${V('#4a2c16', 0.1, 0.35)}"/>`;
  g += stoneFloor(1400, '#3a2c20');
  return g;
}
function table(x, y, w, h = 230, c = '#5a3a20') {
  return `<rect x="${x - w / 2 + 20}" y="${y}" width="18" height="${h}" fill="${shade(c, -0.3)}"/><rect x="${x + w / 2 - 38}" y="${y}" width="18" height="${h}" fill="${shade(c, -0.3)}"/><rect x="${x - w / 2}" y="${y - 22}" width="${w}" height="30" rx="4" fill="${V(c, 0.25, 0.3)}"/>`;
}
function stool(x, y, c = '#4a2e18') { return `<rect x="${x - 70}" y="${y - 8}" width="140" height="22" rx="6" fill="${V(c, 0.25, 0.3)}"/><rect x="${x - 60}" y="${y + 10}" width="14" height="${1720 - y - 10}" fill="${shade(c, -0.3)}"/><rect x="${x + 46}" y="${y + 10}" width="14" height="${1720 - y - 10}" fill="${shade(c, -0.3)}"/>`; }

const shots = {
  // 1. ХУК. Дорога между каменными изгородями, холмы, пасмурное небо. Слои: небо → холмы (y 1000–1100) → дорога в перспективе
  // (точка схода 330,1080) с изгородями по краям → Колм вдали (x 330→300, ноги 1180, s 0.42) уходит, не оборачиваясь →
  // Падрайк крупно (x 690, ноги 1820, s 1.5) с t=0 поворачивает голову вслед (look −1), брови домиком; на «почему» поднимает ладонь. Наезд.
  road(t, T) {
    const k = ease(clamp(t / T));
    const px = 690, py = 1820, ps = 1.5;
    const g = geo(px, py, ps, PADRAIC);
    const turn = io(clamp(t / 0.6)), ask = io(clamp((t - at(3.6)) / 0.5));
    const cw = clamp(t / T);
    return {
      cam: { z: lerp(1.0, 1.12, k), x: lerp(-30, 10, k), y: lerp(50, 0, k) },
      els: [
        par(lerp(10, -10, k), 0, sky(t) + hills(1060, '#6a8a6a', 90, 1) + hills(1110, '#4e7a48', 60, 3)),
        // поля с изгородями
        `<rect x="-400" y="1100" width="1880" height="1300" fill="${V('#4e7a3e', 0.1, 0.3)}"/>`,
        wall(-400, 1300, 260, 1100, 40) + wall(1480, 1240, 420, 1100, 36) + wall(-400, 1700, 300, 1110, 90) + wall(1480, 1750, 380, 1110, 80),
        `<path d="M300,1105 L370,1105 L1000,1960 L-200,1960 Z" fill="${V('#a89a7c', 0.1, 0.25)}"/><path d="M335,1110 L400,1960" stroke="#5e8a46" stroke-width="16" opacity="0.6"/>`,
        // Колм уходит вдаль
        shadow(lerp(330, 312, cw), lerp(1185, 1160, cw), 34, 0.25),
        colm(lerp(330, 312, cw), lerp(1185, 1160, cw), lerp(0.44, 0.38, cw), { step: wave(t, 1.1), sil: silFilter('#3a3832') }),
        shadow(px, py, 170, 0.32),
        padraic(px, py, ps, { look: lerp(0.2, -1, turn), lookUp: 0.3, frown: lerp(-0.2, -0.7, turn), blink: blink(t, 1.6), nod: wave(t, 0.5) * 1.2, worried: true,
          L: [px - lerp(120, 230, ask), lerp(g.sy + 230 * ps, g.sy + 40, ask)], R: [px + 120, g.sy + 230 * ps] }),
        gull(lerp(900, 200, cw), 880 + wave(t, 0.4) * 30, 1, t, 0), gull(lerp(1000, 380, cw), 940, 0.7, t, 1),
        grade('#c8d8b0', 0.12),
        topShade(760, 0.45),
      ],
    };
  },

  // 2. Хижина Колма днём. Слои: небо → холмы → белёная хижина (x 460–1240, низ 1560, окно x 700–900 y 1060–1260) → тропинка →
  // Падрайк (x 520, ноги 1760, s 1.3) поднимает правую руку и стучит костяшками в окно на «стучит» (1.0); в окне — Колм в профиль
  // в тёплом полумраке, неподвижно, дымок из трубки. Стикер Фаррелла слева на «Падрайк» (x 200). Лёгкая панорама вправо.
  window(t, T) {
    const k = ease(clamp(t / T));
    const px = 520, py = 1760, ps = 1.3;
    const g = geo(px, py, ps, PADRAIC);
    const knock = t > at(1.0) && t < at(2.4) ? Math.abs(Math.sin((t - at(1.0)) * Math.PI * 3.2)) : 0;
    const raise = io(clamp((t - at(0.7)) / 0.4)) * (1 - io(clamp((t - at(3.3)) / 0.5)));
    def(`<clipPath id="win"><rect x="712" y="1072" width="176" height="176"/></clipPath>`);
    return {
      cam: { z: lerp(1.02, 1.08, k), x: lerp(20, -20, k), y: 0 },
      els: [
        par(lerp(20, -20, k), 0, sky(t) + hills(1100, '#6a8a6a', 80, 2) + `<rect x="-400" y="1100" width="1880" height="1300" fill="${V('#557e42', 0.1, 0.3)}"/>`),
        wall(-400, 1560, 420, 1520, 70),
        cottage(460, 1560, 780, 560),
        // окно: тёплый полумрак, Колм в профиль сидит неподвижно, дымок
        `<rect x="700" y="1060" width="200" height="200" fill="#6a4a24"/><rect x="712" y="1072" width="176" height="176" fill="${grad([[0, '#3a2414'], [1, '#160c06']])}"/>`,
        `<g clip-path="url(#win)">${glow(840, 1150, 160, '#ffb050', 0.5)}${colm(800, 1530, 0.62, { look: 0.9, frown: 0.6, blink: false, noL: true, noR: true })}${(() => { let s = ''; for (let i = 0; i < 4; i++) { const kk = (t * 0.25 + i / 4) % 1; s += `<circle cx="${860 + Math.sin(kk * 5 + i) * 14}" cy="${1190 - kk * 140}" r="${6 + kk * 14}" fill="#d8d0c4" opacity="${0.4 * (1 - kk)}"/>`; } return s; })()}</g>`,
        `<path d="M800,1072 L800,1248 M712,1160 L888,1160" stroke="#6a4a24" stroke-width="10"/><path d="M720,1080 L760,1080 L720,1150 Z" fill="#fff" opacity="0.15"/><rect x="690" y="1258" width="220" height="16" fill="#d8d0c0"/>`,
        `<path d="M200,1960 Q420,1700 560,1580 L700,1580 Q600,1760 640,1960 Z" fill="${V('#a8987a', 0.1, 0.25)}"/>`,
        shadow(px, py, 150, 0.3),
        padraic(px, py, ps, { look: lerp(0.4, 0.9, raise), frown: -0.4, blink: blink(t, 0.9), nod: wave(t, 0.5) * 1.2,
          R: [lerp(px + 120, 700 - knock * 16, raise), lerp(g.sy + 230 * ps, 1150, raise)], L: [px - 120, g.sy + 230 * ps] }),
        sticker(STICKERS.farrell, t, 1),
        grade('#d8e0b8', 0.12),
        topShade(760, 0.45),
      ],
    };
  },

  // 3. Паб. Слои: панели, полки с бутылками, лампы → стойка (y 1100–1420) → каменный пол. Левый стол (x 280): Падрайк сидит на табурете (x 280),
  // перед ним две пинты. Колм (с 0 сидит рядом, x 480) на «пересаживается» (0.73) встаёт и переходит к правому столу (x 770), садится (к 2.0);
  // на «ты мне» (3.27) поворачивает к Падрайку каменное лицо. Падрайк растерянно следит за ним. Общий план → медленный наезд.
  pub(t, T) {
    const k = ease(clamp(t / T));
    const mv = io(clamp((t - at(0.73)) / 1.2));
    const walking = mv > 0.02 && mv < 0.98;
    const cx = lerp(470, 770, mv);
    const look = io(clamp((t - at(3.2)) / 0.4));
    const pg = geo(280, 1450, 1.15, { ...PADRAIC, pose: 'sit' });
    return {
      cam: { z: lerp(1.0, 1.08, k), x: lerp(10, -30, k), y: 0 },
      els: [
        pubRoom(t),
        stool(280, 1500) + stool(770, 1500),
        walking ? shadow(cx, 1720, 130, 0.35) + colm(cx, 1720, 1.15, { look: 0.6, frown: 0.6, step: wave(t, 1.6), blink: blink(t, 0.3) })
          : colm(cx, 1500, 1.15, { pose: 'sit', sitLegs: true, shin: 200, look: mv < 0.5 ? -0.6 : lerp(0.3, -1, look), frown: lerp(0.5, 0.75, look), blink: blink(t, 0.3), R: mv > 0.5 ? [cx + 60, 1352] : undefined }),
        padraic(280, 1500, 1.15, { pose: 'sit', sitLegs: true, shin: 200, look: lerp(-0.2, 1, io(clamp((t - at(0.9)) / 0.5))), frown: lerp(-0.4, -0.8, look), worried: true, blink: blink(t, 1.7),
          R: [330, 1352], L: [220, pg.sy + 190] }),
        table(280, 1400, 300) + table(770, 1400, 260),
        pint(230, 1378, 1.05) + (mv < 0.1 ? pint(370, 1378, 1.05) : pint(330, 1378, 1.05)) + (mv > 0.5 ? pint(820, 1378, 1.05) : ''),
        grade('#ffb060', 0.14),
        topShade(760, 0.5),
      ],
    };
  },

  // 4. План А (0–2.6): дом Колма у очага. Слои: каменная стена, очаг с огнём (x 220), полка → Колм (x 400, ноги 1760) играет на скрипке:
  // скрипка у подбородка, левая кисть на грифе, правая водит смычком; ноты плывут вверх. Стикер Глисона со скрипкой справа на «музыку» (x 790).
  // План Б (растворение на «а не слушать», 2.6): дорога у изгороди. Колм впереди слева (x 260) уходит, морщится; Падрайк (x 600) увлечённо
  // болтает и жестикулирует, рядом ослица Дженни (x 850). Камера едет влево.
  music(t, T) {
    const cut = dissolve(t, at(2.55), 0.5);
    const A = (() => {
      let g = `<rect x="-400" y="-400" width="1880" height="2720" fill="${grad([[0, '#2a1e16'], [1, '#160e0a']])}"/>`;
      reseed(3); for (let r = 0; r < 14; r++) for (let i = 0; i < 9; i++) g += `<rect x="${-380 + i * 210 + (r % 2) * 100}" y="${700 + r * 70}" width="196" height="62" rx="16" fill="${shade('#4a3a2c', (rnd() - 0.5) * 0.2)}" opacity="0.8"/>`;
      g += `<rect x="40" y="1080" width="360" height="420" fill="#1a120c"/><rect x="20" y="1040" width="400" height="50" fill="${V('#6a5a48', 0.2, 0.3)}"/>`;
      g += glow(220, 1400, 420, '#ff8a30', 0.55) + `<g>${(() => { const f = (k) => 1 + 0.12 * wave(t, 2.3 + k, k * 2); return `<path d="M120,1500 Q140,${1500 - 160 * f(0)} 220,${1500 - 230 * f(1)} Q300,${1500 - 160 * f(2)} 320,1500 Z" fill="#e0501a"/><path d="M160,1500 Q180,${1500 - 110 * f(1)} 220,${1500 - 160 * f(2)} Q260,${1500 - 110 * f(0)} 280,1500 Z" fill="#ffb040"/>`; })()}</g>`;
      g += stoneFloor(1500, '#3a2e24');
      // Колм (x 600) играет: скрипка под подбородком справа от лица (на его левом плече), гриф уходит вправо-вверх,
      // правая кисть (экранная левая) водит смычком поперёк корпуса скрипки.
      const cx = 600, cy = 1760, cs = 1.32, cg = geo(cx, cy, cs, COLM);
      const bow = wave(t, 0.9) * 70;
      const fx = cx + 75, fy = cg.headY + 92, ang = -14, ca = Math.cos(ang * Math.PI / 180), sa = Math.sin(ang * Math.PI / 180);
      const neckEnd = [fx + 230 * ca, fy + 230 * sa];
      const violin = `<g transform="rotate(${ang} ${fx} ${fy})"><path d="M${fx + 60},${fy - 6} L${fx + 230},${fy - 7} L${fx + 230},${fy + 7} L${fx + 60},${fy + 6} Z" fill="#1a1008"/><path d="M${fx + 230},${fy - 12} q26,12 0,24" fill="#2a1a0c" stroke="#1a1008" stroke-width="6"/><ellipse cx="${fx - 28}" cy="${fy}" rx="50" ry="44" fill="${V('#b05a1e', 0.3, 0.3)}" stroke="#5a2a0c" stroke-width="3"/><ellipse cx="${fx + 34}" cy="${fy}" rx="40" ry="36" fill="${V('#b05a1e', 0.3, 0.3)}" stroke="#5a2a0c" stroke-width="3"/><rect x="${fx - 12}" y="${fy - 22}" width="22" height="44" fill="${V('#b05a1e', 0.3, 0.3)}"/><path d="M${fx - 6},${fy - 24} q-8,24 0,48 M${fx + 22},${fy - 24} q8,24 0,48" stroke="#2a1006" stroke-width="3" fill="none"/><path d="M${fx - 60},${fy - 4} L${fx + 230},${fy - 4} M${fx - 60},${fy + 4} L${fx + 230},${fy + 4}" stroke="#e8e0c8" stroke-width="1.5"/><rect x="${fx - 70}" y="${fy - 14}" width="12" height="28" rx="3" fill="#1a1008"/></g>`;
      const bh = [fx - 140 + bow, fy + 120 - bow * 0.25];
      g += shadow(cx, cy, 150, 0.35);
      g += colm(cx, cy, cs, { look: -0.3, frown: 0.2, closed: true, nod: 1 + wave(t, 0.9) * 1.2, lean: wave(t, 0.45) * 1.5, R: neckEnd, L: bh });
      g += violin;
      // смычок поверх скрипки, в экранной левой кисти
      g += `<path d="M${bh[0] - 40},${bh[1] + 8} L${bh[0] + 300},${bh[1] - 90}" stroke="#2a1a0c" stroke-width="6" stroke-linecap="round"/><path d="M${bh[0] - 36},${bh[1] + 14} L${bh[0] + 300},${bh[1] - 84}" stroke="#e8e0c8" stroke-width="2"/><circle cx="${bh[0]}" cy="${bh[1]}" r="${22 * cs}" fill="${R(COLM.skin)}" stroke="${shade(COLM.skin, -0.35)}" stroke-width="3"/>`;
      // ноты плывут вверх от скрипки
      for (let i = 0; i < 6; i++) { const kk = (t * 0.35 + i / 6) % 1, nx = fx + 60 + kk * 200 + Math.sin(kk * 6 + i) * 30, ny = fy - 60 - kk * 360; g += `<g opacity="${Math.sin(kk * Math.PI) * 0.9}" fill="#ffe0a0"><ellipse cx="${nx}" cy="${ny}" rx="14" ry="10" transform="rotate(-20 ${nx} ${ny})"/><rect x="${nx + 10}" y="${ny - 56}" width="4" height="56"/></g>`; }
      return [g, sticker(STICKERS.gleeson, t, 1), grade('#ffa050', 0.14), topShade(760, 0.55)];
    })();
    const B = (() => {
      const kb = ease(clamp((t - at(2.55)) / 3));
      let g = par(lerp(30, -30, kb), 0, sky(t) + hills(1080, '#6a8a6a', 80, 4) + `<rect x="-400" y="1080" width="1880" height="1300" fill="${V('#557e42', 0.1, 0.3)}"/>`);
      g += wall(-400, 1520, 1480, 1460, 90);
      g += `<rect x="-400" y="1520" width="1880" height="800" fill="${V('#a8987a', 0.1, 0.25)}"/>`;
      const talk = wave(t, 3.2) > 0;
      const pg = geo(600, 1780, 1.25, PADRAIC);
      g += shadow(260, 1760, 140, 0.3) + colm(lerp(280, 230, kb), 1760, 1.3, { look: -0.4, frown: 0.85, squint: true, step: wave(t, 1.3), blink: blink(t, 0.4) });
      g += shadow(600, 1780, 140, 0.3) + padraic(600, 1780, 1.25, { look: -0.7, frown: -0.6, smile: talk, blink: blink(t, 2.1), nod: wave(t, 1.5) * 2, step: wave(t, 1.3, 1),
        R: [600 + 160 + wave(t, 1.6) * 30, pg.sy + 40 + wave(t, 2.1) * 30], L: [600 - 120, pg.sy + 230 * 1.25] });
      if (t > at(2.7)) { const bo = io(clamp((t - at(2.7)) / 0.3)); g += `<g opacity="${bo}" transform="translate(780 820) scale(${bo})"><path d="M-110,-60 Q-110,-110 -50,-110 L60,-110 Q120,-110 120,-60 L120,0 Q120,40 60,40 L-10,40 L-60,90 L-50,40 Q-110,40 -110,0 Z" fill="#fffdf6" stroke="#3a3430" stroke-width="5"/>${[0, 1, 2].map((i) => `<circle cx="${-45 + i * 50}" cy="-35" r="${12 + 4 * Math.max(0, Math.sin(t * 8 - i))}" fill="#3a3430"/>`).join('')}</g>`; }
      g += donkey(860, 1800, 1.0, t, -1, 0);
      return [g, grade('#d8e0b8', 0.12), topShade(760, 0.45)];
    })();
    return {
      cam: cut < 0.01 ? { z: lerp(1.0, 1.1, ease(clamp(t / at(2.55)))), x: 0, y: lerp(40, 0, ease(clamp(t / at(2.55)))) } : { z: lerp(1.02, 1.08, ease(clamp((t - at(2.55)) / 3))), x: lerp(20, -20, ease(clamp((t - at(2.55)) / 3))), y: 0 },
      els: cut >= 0.99 ? B : [...A, `<g opacity="${cut}">${B.join('')}</g>`],
    };
  },

  // 5. Сумерки у хижины, нижний ракурс. Слои: лилово-серое небо → холмы → хижина (x 380–1160, низ 1560) с красной дверью
  // (x 505–660) → Колм на пороге (x 640, ноги 1720, s 1.4) → тропинка → Падрайк (x 230, ноги 1800, s 1.25) ниже, ошарашен.
  // На «условие» (2.67) Колм поднимает раскрытую левую ладонь — пять пальцев; на «палец» (6.17) — наезд на ладонь.
  threat(t, T) {
    const cx = 660, cy = 1720, cs = 1.4, cg = geo(cx, cy, cs, COLM);
    const raise = io(clamp((t - at(2.55)) / 0.5));
    const zoom = io(clamp((t - at(5.9)) / 0.8)) * 0.6;
    const hand = [cx + lerp(110, 150, raise), lerp(cg.sy + 230, cg.headY + 10, raise)];
    return {
      cam: { z: lerp(1.0, 1.06, ease(clamp(t / at(5.9)))) + zoom * 0.22, x: lerp(0, -(hand[0] - 540) * 0.9, zoom), y: lerp(0, -(hand[1] - 1000) * 0.6, zoom) },
      els: [
        sky(t, '#3a3448', '#7a6a7e', '#c89a7a') + glow(900, 1060, 360, '#ffb070', 0.35),
        hills(1100, '#3a4a40', 80, 2) + `<rect x="-400" y="1100" width="1880" height="1300" fill="${V('#34502e', 0.1, 0.3)}"/>`,
        cottage(380, 1560, 780, 560, { door: '#a8261e' }),
        glow(585, 1300, 220, '#ffb060', 0.35),
        `<path d="M-200,1960 Q200,1760 520,1600 L700,1600 Q520,1800 420,1960 Z" fill="${V('#8a7c64', 0.1, 0.3)}"/>`,
        shadow(cx, cy, 150, 0.35),
        colm(cx, cy, cs, { look: -0.8, frown: 0.85, blink: blink(t, 0.6), nod: wave(t, 0.4) * 1, palm: 1, R: hand, L: [cx - 120, cg.sy + 230 * cs] }),
        shadow(280, 1800, 140, 0.35),
        padraic(280, 1800, 1.25, { L: [280 - 120, geo(280, 1800, 1.25, PADRAIC).sy + 230 * 1.25], R: [280 + 120, geo(280, 1800, 1.25, PADRAIC).sy + 230 * 1.25], look: 0.9, lookUp: 0.6, frown: lerp(-0.4, -0.9, raise), worried: true, blink: blink(t, 1.3), lean: lerp(0, -4, raise) }),
        grade('#a080c0', 0.12),
        topShade(760, 0.5),
      ],
    };
  },

  // 6. Общий план острова, панорама слева направо (ширина 2300). Слои: небо → материк за проливом (y 960–1040) со вспышками и дымом пушек →
  // пролив → остров: поля в сетке каменных изгородей, хижины, гавань с лодками (на борту ближней — «kinoplot.film») → две крошечные
  // фигурки по разные стороны изгороди, спинами друг к другу (на «двое мужиков», 3.53). Чайки по дугам.
  island(t, T) {
    const pan = io(clamp((t - 0.1) / (T - 0.3)));
    const camX = lerp(0, -760, pan);
    let g = sky(t, '#7a8c8c', '#b8c4ba', '#e0dcc8', 2700);
    // материк за проливом
    g += `<path d="M900,1010 Q1100,930 1300,960 Q1500,900 1800,950 Q2100,920 2700,970 L2700,1040 L900,1040 Z" fill="#6a7a80"/>`;
    const boom = (bx, ph) => { const kk = ((t * 0.7 + ph) % 1); return `<g filter="url(#blur8)"><circle cx="${bx + kk * 40}" cy="${980 - kk * 120}" r="${30 + kk * 110}" fill="#5a5450" opacity="${0.8 * (1 - kk)}"/></g>` + (kk < 0.16 ? glow(bx, 990, 120, '#ffa040', 1) : ''); };
    if (t > at(1.8)) g += boom(1400, 0) + boom(1750, 0.45) + boom(2150, 0.75);
    g += `<rect x="-400" y="1030" width="3100" height="300" fill="${grad([[0, '#8aa0a4'], [1, '#4a6a74']])}"/>`;
    for (let r = 0; r < 8; r++) { const y = 1040 + r * 30; let d = `M-400,${y}`; for (let x = -400; x <= 2700; x += 60) d += ` L${x},${y + Math.sin((x + t * 30 + r * 80) / 90) * (2 + r)}`; g += `<path d="${d}" stroke="#e8f0ec" stroke-width="2" fill="none" opacity="0.3"/>`; }
    // остров
    g += `<path d="M-400,1180 Q200,1120 700,1150 Q1100,1170 1500,1140 Q1900,1120 2700,1160 L2700,2320 L-400,2320 Z" fill="${V('#5a8a46', 0.12, 0.3)}"/>`;
    for (let r = 0; r < 6; r++) { const y = 1220 + r * r * 28 + r * 40; g += wall(-400, y, 2700, y + 10, 12 + r * 7); }
    for (let i = 0; i < 7; i++) { const x = -200 + i * 420, y = 1300 + (i % 3) * 90; g += wall(x, y + 260, x + 60, y - 60, 14 + (i % 3) * 6); }
    g += cottage(80, 1330, 200, 140) + cottage(1180, 1290, 180, 120) + cottage(1900, 1360, 220, 150, { door: '#2a5a8a' });
    // гавань с лодками
    g += `<rect x="560" y="1170" width="320" height="26" fill="#6a6058"/>`;
    const boat = (x, y, s, c, egg) => `<g transform="translate(${x} ${y + wave(t, 0.4, x) * 4}) scale(${s})"><path d="M-110,0 L110,0 Q96,40 60,46 L-70,46 Q-104,36 -110,0 Z" fill="${V(c, 0.2, 0.3)}"/><rect x="-110" y="-6" width="220" height="10" fill="#f0ece0"/><rect x="-4" y="-150" width="8" height="150" fill="#3a2a1a"/>${egg ? `<text x="-60" y="30" font-family="Montserrat, sans-serif" font-weight="700" font-size="17" fill="#f0ece0" opacity="0.6" letter-spacing="1">kinoplot.film</text>` : ''}</g>`;
    g += boat(640, 1160, 0.8, '#2a4a6a', false) + boat(820, 1200, 1.1, '#8a2a22', true);
    // двое мужиков по разные стороны изгороди
    const fx = 1560, fy = 1560, show = io(clamp((t - at(3.3)) / 0.6));
    g += wall(fx - 30, fy + 40, fx + 30, fy - 160, 50);
    g += `<g opacity="${0.4 + 0.6 * show}">${padraic(fx - 110, fy + 40, 0.42, { look: -1, frown: -0.6, noL: false })}${colm(fx + 130, fy - 20, 0.42, { look: 1, frown: 0.8 })}</g>`;
    reseed(8); for (let i = 0; i < 6; i++) g += gull(200 + i * 360 + t * 40, 780 + (i % 3) * 70 + wave(t, 0.3, i) * 30, 0.9, t, i);
    return {
      cam: { z: lerp(1.0, 1.06, ease(clamp(t / T))), x: 0, y: 0 },
      els: [par(camX, 0, g), grade('#c8d8c0', 0.12), topShade(740, 0.45)],
    };
  },

  // 7. План А (0–2.1): паб, Падрайк крупно (x 500, сидит) смеётся с поднятой пинтой, глаза закрыты от смеха, плечи трясутся.
  // Растворение на «понимаешь» (2.1) → План Б: ночь, Колм крупно у окна (x 560, ноги 1800, s 1.5) при свече на подоконнике (x 820),
  // скрипка висит на стене слева, лицо серьёзное, взгляд в камеру. Медленный наезд.
  laugh(t, T) {
    const cut = dissolve(t, at(2.0), 0.6);
    const A = (() => {
      const shake = Math.abs(wave(t, 3.4)) * 6;
      const g = geo(500, 1560, 1.4, { ...PADRAIC, pose: 'sit' });
      return [pubRoom(t), table(500, 1500, 520), stool(500, 1600),
        padraic(500, 1600, 1.4, { pose: 'sit', sitLegs: true, shin: 140, closed: true, smile: true, frown: -0.3, nod: -1 - shake * 0.3, lean: wave(t, 3.4) * 1.5,
          R: [500 + 170, g.headY + 40 - shake], RH: (hx, hy) => pint(hx, hy + 40, 1.2), L: [500 - 130, 1480] }),
        grade('#ffb060', 0.14), topShade(760, 0.5)];
    })();
    const B = (() => {
      let g = `<rect x="-400" y="-400" width="1880" height="2720" fill="${grad([[0, '#140e0c'], [1, '#2a1c14']])}"/>`;
      reseed(4); for (let r = 0; r < 14; r++) for (let i = 0; i < 9; i++) g += `<rect x="${-380 + i * 210 + (r % 2) * 100}" y="${700 + r * 70}" width="196" height="62" rx="16" fill="${shade('#3a2c22', (rnd() - 0.5) * 0.2)}" opacity="0.7"/>`;
      g += `<rect x="700" y="820" width="300" height="380" fill="#0a1020"/><rect x="700" y="820" width="300" height="380" fill="none" stroke="#3a2a1a" stroke-width="18"/><path d="M850,820 L850,1200 M700,1010 L1000,1010" stroke="#3a2a1a" stroke-width="10"/><circle cx="940" cy="900" r="22" fill="#e8e8f0" opacity="0.7"/>`;
      // скрипка на стене
      g += `<g transform="rotate(-12 180 1000)"><rect x="173" y="770" width="14" height="200" fill="#1a1008"/><path d="M180,770 q-18,-14 0,-34 q18,14 0,34" fill="#3a2010"/><path d="M126,1000 Q120,950 150,940 Q140,980 180,985 Q220,980 210,940 Q240,950 234,1000 Q228,1030 214,1040 Q246,1060 240,1110 Q232,1160 180,1162 Q128,1160 120,1110 Q114,1060 146,1040 Q132,1030 126,1000 Z" fill="${V('#a85a20', 0.3, 0.3)}" stroke="#4a200a" stroke-width="3"/><path d="M160,1030 q-10,30 0,60 M200,1030 q10,30 0,60" stroke="#2a1006" stroke-width="4" fill="none"/><path d="M176,780 L176,1130 M184,780 L184,1130" stroke="#e8e0c8" stroke-width="1.5"/><rect x="160" y="1100" width="40" height="10" fill="#1a1008"/></g>`;
      const fl = 1 + wave(t, 2.6) * 0.08 + wave(t, 5.3) * 0.05;
      g += glow(830, 1260, 380 * fl, '#ffb050', 0.55);
      g += stoneFloor(1520, '#2a2018');
      g += colm(560, 1800, 1.5, { look: 0, frown: 0.9, blink: blink(t, 2.4), nod: wave(t, 0.3) * 0.8 });
      g += `<rect x="700" y="1215" width="300" height="20" fill="#4a3424"/><rect x="805" y="1150" width="30" height="70" fill="#f0e8d0"/>` + `<path d="M820,${1150 - 34 * fl} Q808,1132 820,1150 Q832,1132 820,${1150 - 34 * fl} Z" fill="#ffd070"/>`;
      return [g, grade('#ff9040', 0.12), topShade(760, 0.6)];
    })();
    const kb = ease(clamp((t - at(2.0)) / 2.4));
    return {
      cam: cut < 0.01 ? { z: lerp(1.0, 1.06, ease(clamp(t / 2.2))), x: 0, y: 0 } : { z: lerp(1.04, 1.16, kb), x: 0, y: lerp(0, 40, kb) },
      els: cut >= 0.99 ? B : [...A, `<g opacity="${cut}">${B.join('')}</g>`],
    };
  },

  // 8. Посадка-выстрел: красная дверь Колма крупно (x 560–880, y 860–1560), белёная стена, солома сверху.
  // Падрайк (x 390, ноги 1780, s 1.4) поднимает правую руку к двери; на «отступил» (0.33) поворачивает голову к зрителю, рука замирает
  // у двери, не постучав. Мягкий наезд.
  door(t, T) {
    const k = ease(clamp(t / T));
    const px = 390, py = 1780, ps = 1.4, g = geo(px, py, ps, PADRAIC);
    const raise = io(clamp(t / 0.5)), turn = io(clamp((t - at(0.3)) / 0.5));
    let bg = sky(t) + `<rect x="-400" y="760" width="1880" height="900" fill="${V('#ece6d8', 0.06, 0.2)}"/>`;
    bg += `<path d="M-400,800 L1480,800 L1480,700 L-400,700 Z" fill="${V('#9a7a44', 0.2, 0.3)}"/><path d="M-400,800 L1480,800" stroke="#6a4a24" stroke-width="16"/>`;
    bg += `<rect x="540" y="840" width="360" height="740" fill="#d8d0c0"/><rect x="560" y="860" width="320" height="720" fill="${V('#b02a22', 0.15, 0.3)}"/>`;
    bg += `<rect x="590" y="890" width="260" height="280" fill="none" stroke="#7a1a16" stroke-width="8"/><rect x="590" y="1220" width="260" height="320" fill="none" stroke="#7a1a16" stroke-width="8"/><circle cx="840" cy="1240" r="12" fill="#d8b860"/>`;
    bg += `<rect x="-400" y="1580" width="1880" height="800" fill="${V('#8a7c64', 0.1, 0.3)}"/>` + wall(-400, 1600, 520, 1590, 70);
    return {
      cam: { z: lerp(1.02, 1.12, k), x: lerp(0, 20, k), y: lerp(20, -10, k) },
      els: [bg, shadow(px, py, 150, 0.35),
        padraic(px, py, ps, { look: lerp(0.9, 0, turn), frown: lerp(-0.3, -0.7, turn), worried: true, blink: blink(t, 1.9), nod: wave(t, 0.5),
          R: [lerp(px + 120, 560, raise), lerp(g.sy + 230 * ps, g.sy + 40, raise)], L: [px - 120, g.sy + 230 * ps] }),
        grade('#d8e0b8', 0.12), topShade(760, 0.45)],
    };
  },
};

run(shots);
