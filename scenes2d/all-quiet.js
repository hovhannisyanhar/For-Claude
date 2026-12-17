// «На западном фронте без перемен» (Im Westen nichts Neues, 2022) — 8 сцен в 2D-векторе. Имя плана = set сцены в videos/all-quiet/script.json.
// Режиссура — videos/all-quiet/storyboard.md: у каждой сцены свой план, ракурс и движение камеры, события — на словах озвучки.
// Пауль — светло-русый, гладко выбрит, голубые глаза; форма фельдграу со стоячим воротником; примета во всех сценах — штопка
// (белые стежки крестом) на груди слева. Свет: тёплое начало → холод и грязь фронта.
// Зона текста y≈290–700 — лица ниже 720; ниже 1500 — только земля/пол; правые ~150 px — без главного.
import { run, person, setProportions, V, R, grad, glow, rnd, reseed, shade, lerp, clamp, wave, dust } from './core.js';

const PROPS = { head: 0.64, legs: 1.35, torso: 1.15, slim: 0.84, hand: 0.72 };
setProportions(PROPS);
const D = 4 / 30; // AUDIO_DELAY
const at = (w) => w + D; // секунда слова озвучки в клипе
const io = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const blink = (t, ph = 0) => ((t + ph) % 3.7) < 0.13;
const grade = (c, op) => `<rect x="-600" y="-600" width="2280" height="3120" fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;
const topShade = (h = 820, a = 0.55) => `<rect x="-600" y="-600" width="2280" height="${h + 600}" fill="${grad([[0, '#000', a], [0.6, '#000', a * 0.4], [1, '#000', 0]])}"/>`;
const shadow = (x, y, rx = 160, op = 0.3) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.12}" fill="#000" opacity="${op}"/>`;
const dissolve = (t, a, d = 0.5) => io((t - a) / d);
const par = (dx, dy, svg) => `<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})">${svg}</g>`;
const txt = (x, y, s, size, c, op = 1, rot = 0, weight = 700, font = 'Montserrat, Manrope, sans-serif', ls = 2) => `<text x="${x}" y="${y}" font-family="${font}" font-weight="${weight}" font-size="${size}" letter-spacing="${ls}" fill="${c}" opacity="${op}" text-anchor="middle"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}>${s}</text>`;
// камера: точка мира (fx, fy) при зуме z оказывается в точке экрана (sx, sy)
const camTo = (z, fx, fy, sx, sy) => ({ z, x: sx - 540 - z * (fx - 540), y: sy - 960 - z * (fy - 960) });
// слой в экранных координатах поверх камеры (стикер не уезжает при наезде)
const screen = (cam, svg) => `<g transform="translate(540 960) scale(${1 / cam.z}) translate(${-540 - cam.x} ${-960 - cam.y})">${svg}</g>`;

// ---------- персонажи ----------
const FG = '#6c7360', FGN = '#7c836c'; // фельдграу (старая, новая)
const HELM = '#5a6052';
const SCHOOL = { shirt: '#3a3e4c', pants: '#2e3038', uni: false, darn: false, school: true };
const PAUL = { shirt: FGN, pants: '#626856', skin: '#f2cdb4', hair: '#cfa874', iris: '#6a8eb0', beard: false, frown: 0.1, uni: true, darn: true, paul: true };
const BOYS = [
  { shirt: FGN, pants: '#626856', skin: '#e2b08c', hair: '#2a1c14', iris: '#3a2414', beard: false, uni: true, frown: 0.2 },             // брюнет
  { shirt: '#788068', pants: '#5e6452', skin: '#efc4a2', hair: '#6a4a2a', iris: '#4a5a6a', beard: false, uni: true, frown: 0.3, glasses: true }, // шатен в очках
  { shirt: FGN, pants: '#626856', skin: '#f4caa8', hair: '#b4582a', iris: '#5a7a5a', beard: false, uni: true, frown: 0.15 },             // рыжий
];

function geo(x, y, s, o = {}) {
  const p = { ...PROPS, ...o };
  const hs = s * p.head, hr = 90 * hs;
  const pose = o.pose || 'stand';
  const legH = (pose === 'crouch' ? 90 : pose === 'sit' ? 0 : 210) * p.legs;
  const ty = y - legH * s, top = ty - 210 * s * p.torso;
  return { hs, hr, top, ty, headY: top - hr * 0.8 + (o.nod || 0) * 6 * hs, sy: top + 38 * s };
}
// штопка: грубо зашитая дыра, белые стежки крестом (k — сколько зашито 0..1)
function darn(cx, cy, r, k = 1, base = FGN) {
  let g = `<ellipse cx="${cx}" cy="${cy}" rx="${r * 1.15}" ry="${r}" fill="${shade(base, -0.22)}"/>`;
  if (k < 1) g += `<ellipse cx="${cx}" cy="${cy}" rx="${r * 0.6 * (1 - k)}" ry="${r * 0.5 * (1 - k)}" fill="#1a1612"/>`;
  const n = 5;
  for (let i = 0; i < n; i++) {
    if (i / n >= k) break;
    const dx = (i - (n - 1) / 2) * r * 0.42;
    g += `<path d="M${cx + dx - r * 0.22},${cy - r * 0.75} L${cx + dx + r * 0.22},${cy + r * 0.75} M${cx + dx + r * 0.22},${cy - r * 0.75} L${cx + dx - r * 0.22},${cy + r * 0.75}" stroke="#f4f0e2" stroke-width="${Math.max(1.6, r * 0.12)}" stroke-linecap="round"/>`;
  }
  return g;
}
// форма фельдграу: стоячий воротник с красным кантом, пуговицы, косые клапаны карманов, чёрный ремень с подсумками; каска M1916 с «рожками»
function dress(x, y, s, o) {
  const { hs, hr, top, ty, headY } = geo(x, y, s, o);
  let b = '', front = '';
  if (o.uni) {
    const dk = shade(o.shirt, -0.38);
    b += `<path d="M${x - 46 * s},${top - 8 * s} L${x + 46 * s},${top - 8 * s} L${x + 42 * s},${top + 22 * s} L${x - 42 * s},${top + 22 * s} Z" fill="${shade(o.shirt, -0.08)}" stroke="#a8302a" stroke-width="${3 * s}"/>`; // воротник
    b += `<path d="M${x},${top + 22 * s} L${x},${ty - 30 * s}" stroke="${dk}" stroke-width="${2.5 * s}"/>`;
    for (let k = 0; k < 5; k++) b += `<circle cx="${x + 6 * s}" cy="${top + (44 + k * 34) * s}" r="${5 * s}" fill="#b0b0a0" stroke="${dk}" stroke-width="${1.2 * s}"/>`;
    [-1, 1].forEach((sd) => {
      b += `<path d="M${x + sd * 30 * s},${ty - 92 * s} L${x + sd * 86 * s},${ty - 104 * s} L${x + sd * 88 * s},${ty - 78 * s} L${x + sd * 32 * s},${ty - 66 * s} Z" fill="${shade(o.shirt, 0.05)}" stroke="${dk}" stroke-width="${2 * s}"/>`; // клапаны
      b += `<rect x="${x + sd * 70 * s - 12 * s}" y="${top + 4 * s}" width="${24 * s}" height="${12 * s}" rx="${3 * s}" fill="${shade(o.shirt, -0.15)}" stroke="#a8302a" stroke-width="${1.5 * s}"/>`; // погоны
    });
    b += `<rect x="${x - 98 * s}" y="${ty - 40 * s}" width="${196 * s}" height="${22 * s}" fill="${V('#26221c', 0.15, 0.2)}"/><rect x="${x - 15 * s}" y="${ty - 42 * s}" width="${30 * s}" height="${26 * s}" rx="${3 * s}" fill="#9a9a8a"/>`;
    if (!o.noPouch) [-1, 1].forEach((sd) => { for (let k = 0; k < 2; k++) b += `<rect x="${x + sd * (40 + k * 30) * s - 13 * s}" y="${ty - 52 * s}" width="${26 * s}" height="${36 * s}" rx="${4 * s}" fill="${V('#3a3026', 0.15, 0.25)}"/>`; });
    if (o.darn) b += darn(x + 52 * s, top + 92 * s, 20 * s, 1, o.shirt);
  }
  if (o.school) b += `<path d="M${x - 40 * s},${top - 6 * s} L${x},${top + 46 * s} L${x + 40 * s},${top - 6 * s} Z" fill="#f2f0ea"/><path d="M${x - 10 * s},${top + 10 * s} L${x},${top + 90 * s} L${x + 10 * s},${top + 10 * s} Z" fill="#7a2a2a"/>`;
  if (o.helmet) {
    front += `<rect x="${x - 26 * hs}" y="${headY - hr * 1.17}" width="${52 * hs}" height="${30 * hs}" fill="${shade(o.helmet, 0.08)}"/>`; // закрыть кокарду ядра
    front += `<path d="M${x - hr * 1.2},${headY - 6 * hs} Q${x - hr * 1.32},${headY + hr * 0.25} ${x - hr * 1.12},${headY + hr * 0.32} L${x - hr * 1.0},${headY + 6 * hs} Z M${x + hr * 1.2},${headY - 6 * hs} Q${x + hr * 1.32},${headY + hr * 0.25} ${x + hr * 1.12},${headY + hr * 0.32} L${x + hr * 1.0},${headY + 6 * hs} Z" fill="${shade(o.helmet, -0.12)}"/>`; // назатыльник-«юбка»
    front += `<circle cx="${x - hr * 0.98}" cy="${headY - hr * 0.6}" r="${hr * 0.11}" fill="${shade(o.helmet, -0.3)}"/><circle cx="${x + hr * 0.98}" cy="${headY - hr * 0.6}" r="${hr * 0.11}" fill="${shade(o.helmet, -0.3)}"/>`; // «рожки»
  } else if (o.paul && !o.cap) {
    // светлая чёлка Пауля
    front += `<path d="M${x - hr * 0.9},${headY - hr * 0.35} Q${x - hr * 0.3},${headY - hr * 0.9} ${x + hr * 0.7},${headY - hr * 0.5} Q${x + hr * 0.2},${headY - hr * 0.55} ${x - hr * 0.9},${headY - hr * 0.35} Z" fill="${shade(o.hair, 0.12)}"/>`;
  }
  if (o.glasses) front += `<g fill="none" stroke="#2a2a2a" stroke-width="${3.5 * hs}"><circle cx="${x - 34 * hs}" cy="${headY + 2 * hs}" r="${22 * hs}"/><circle cx="${x + 34 * hs}" cy="${headY + 2 * hs}" r="${22 * hs}"/><path d="M${x - 12 * hs},${headY} L${x + 12 * hs},${headY}"/></g>`;
  if (o.dirt) { reseed(37); for (let k = 0; k < 10; k++) front += `<circle cx="${x + (rnd() - 0.5) * hr * 1.4}" cy="${headY + hr * (rnd() * 0.8 - 0.1)}" r="${(4 + rnd() * 6) * hs}" fill="#4a3a2a" opacity="${0.25 + rnd() * 0.25}"/>`; }
  if (o.smirk) front += `<path d="M${x - 16 * hs},${headY + 57 * hs} Q${x + 8 * hs},${headY + 60 * hs} ${x + 24 * hs},${headY + 46 * hs}" stroke="#7a3028" stroke-width="${5 * hs}" fill="none" stroke-linecap="round"/>`;
  if (o.singing) front += `<ellipse cx="${x}" cy="${headY + 60 * hs}" rx="${14 * hs}" ry="${(10 + 6 * o.singing) * hs}" fill="#5a1e1a"/>`;
  return { b, front };
}
// руки: двухзвенные, с обводкой, без растяжения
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
  const sleeve = o.sleeve || o.robe || o.shirt, w = 50 * s * sl;
  const line = `M${Sx},${Sy} L${Ex},${Ey} L${Hx},${Hy}`;
  const cx = Hx + (Ex - Hx) * 0.2, cy = Hy + (Ey - Hy) * 0.2, cx2 = Hx + (Ex - Hx) * 0.1, cy2 = Hy + (Ey - Hy) * 0.1;
  let g = `<path d="${line}" stroke="${shade(sleeve, -0.5)}" stroke-width="${w + 7}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  g += `<path d="${line}" stroke="${shade(sleeve, 0.06)}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  g += `<path d="M${Sx + (Ex - Sx) * 0.15},${Sy + (Ey - Sy) * 0.15 - 6 * s} L${Ex},${Ey - 6 * s}" stroke="${shade(sleeve, 0.25)}" stroke-width="${w * 0.25}" fill="none" stroke-linecap="round" opacity="0.5"/>`;
  g += `<path d="M${cx},${cy} L${cx2},${cy2}" stroke="${o.cuff || shade(sleeve, -0.2)}" stroke-width="${w * 0.86}" stroke-linecap="butt"/>`;
  if (o.palm === side) g += openHand(Hx, Hy, s, o.skin);
  else g += `<circle cx="${Hx}" cy="${Hy}" r="${22 * s}" fill="${R(o.skin)}" stroke="${shade(o.skin, -0.35)}" stroke-width="${2.5 * s}"/>`;
  if (item) g += item(Hx, Hy);
  return g;
}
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
// винтовка Mauser за спиной: ствол над левым плечом
function slungRifle(x, y, s, o) {
  const { top } = geo(x, y, s, o);
  return `<g transform="rotate(-12 ${x - 60 * s} ${top})"><rect x="${x - 74 * s}" y="${top - 130 * s}" width="${14 * s}" height="${340 * s}" rx="${5 * s}" fill="#24221e"/><rect x="${x - 80 * s}" y="${top + 50 * s}" width="${26 * s}" height="${180 * s}" rx="${9 * s}" fill="${V('#6a4428', 0.2, 0.3)}"/></g>`;
}
function figure(x, y, s, o) {
  const { b, front } = dress(x, y, s, o);
  const body = person(x, y, s, { ...o, overlay: b + (o.overlay2 || ''), hideArm: 'both' });
  const arms = (o.noL ? '' : arm(x, y, s, o, -1, o.L, o.LH)) + (o.noR ? '' : arm(x, y, s, o, 1, o.R, o.RH));
  let g = (o.rifle ? slungRifle(x, y, s, o) : '') + body + (front ? `<g>${front}</g>` : '') + `<g filter="url(#soft)">${arms}</g>` + (o.over || '');
  const tr = [o.lean ? `rotate(${o.lean} ${x} ${y})` : '', o.rot ? `rotate(${o.rot} ${o.rx ?? x} ${o.ry ?? y})` : ''].filter(Boolean).join(' ');
  return tr ? `<g transform="${tr}">${g}</g>` : g;
}
const paul = (x, y, s, o = {}) => figure(x, y, s, { ...PAUL, ...o });
const boy = (i, x, y, s, o = {}) => figure(x, y, s, { ...BOYS[i % BOYS.length], ...o });
const down = (x, y, s, o, side) => { const g = geo(x, y, s, o); return [x + side * 108 * s, g.sy + 215 * s]; };

// китель плашмя (спереди): x — центр, y — верх воротника, s — масштаб (ширина плеч ≈ 300·s)
function tunic(x, y, s, o = {}) {
  const c = o.c || FGN, dk = shade(c, -0.38), sw = o.sleeve ?? 0; // sw — развод рукавов (вид сверху)
  let g = `<g transform="translate(${x} ${y}) scale(${s})${o.rot ? ` rotate(${o.rot})` : ''}">`;
  g += `<path d="M-150,40 L${-210 - sw * 90},${300 - sw * 150} L${-160 - sw * 90},${320 - sw * 150} L-118,140 Z M150,40 L${210 + sw * 90},${300 - sw * 150} L${160 + sw * 90},${320 - sw * 150} L118,140 Z" fill="${shade(c, -0.06)}" stroke="${dk}" stroke-width="5" stroke-linejoin="round"/>`; // рукава
  g += `<path d="M-150,40 Q-150,18 -60,12 L60,12 Q150,18 150,40 L138,420 Q0,440 -138,420 Z" fill="${V(c, 0.18, 0.22)}" stroke="${dk}" stroke-width="5"/>`;
  g += `<path d="M-50,-14 L50,-14 L56,22 L-56,22 Z" fill="${shade(c, -0.1)}" stroke="#a8302a" stroke-width="5"/>`;
  g += `<path d="M0,22 L0,410" stroke="${dk}" stroke-width="4"/>`;
  for (let k = 0; k < 6; k++) g += `<circle cx="8" cy="${52 + k * 58}" r="8" fill="#b4b4a4" stroke="${dk}" stroke-width="2"/>`;
  [-1, 1].forEach((sd) => g += `<path d="M${sd * 30},300 L${sd * 118},284 L${sd * 120},322 L${sd * 32},336 Z" fill="${shade(c, 0.05)}" stroke="${dk}" stroke-width="4"/>`);
  if (o.blood) g += `<ellipse cx="70" cy="120" rx="${70 * o.blood}" ry="${90 * o.blood}" fill="#6a1a14" opacity="${0.75 * o.blood}"/>`;
  if (o.darn !== undefined) g += darn(70, 120, 30, o.darn, c);
  if (o.mud) g += `<path d="M-130,330 Q-60,300 0,350 Q60,310 130,340 L136,420 Q0,440 -136,420 Z" fill="#3a2e22" opacity="${0.6 * o.mud}"/>`;
  return g + '</g>';
}
// бирка с именем на шнурке
function nameTag(x, y, s, rot = 0, op = 1) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" opacity="${op}" filter="url(#soft)"><path d="M0,-34 L0,0" stroke="#e8e2d0" stroke-width="3"/><rect x="-62" y="0" width="124" height="44" rx="4" fill="#f4efe0" stroke="#8a826a" stroke-width="2"/>` +
    `<text x="0" y="30" font-family="'Courier New', monospace" font-weight="700" font-size="21" fill="#2a2420" text-anchor="middle">HEINRICH</text></g>`;
}

// ---------- фото-стикеры (Пауль в роли, без имени) ----------
const IMG = {}, SIZE = {};
for (const k of ['p39', 'p18']) {
  try {
    const b = await (await fetch(`/public/assets/all-quiet/${k}-cut.png`)).blob();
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
  p39: stk('p39', 850, 900, 300, 0.33, 4),  // сц. 4, «семнадцать»
  p18: stk('p18', 225, 1240, 330, 0.8, -4), // сц. 6, «ночь»
};

// ---------- окружение ----------
const sky = (c0, c1, c2) => `<rect x="-600" y="-600" width="2280" height="3120" fill="${grad([[0, c0], [0.55, c1], [1, c2]])}"/>`;
function clouds(t, y, c, op, n = 8, drift = 10, seed = 5, w = 1500) {
  reseed(seed); let g = '';
  for (let i = 0; i < n; i++) { const cx = ((rnd() * (w + 400) + t * drift * (0.6 + rnd())) % (w + 600)) - 500, cy = y + rnd() * 260, r = 90 + rnd() * 130; g += `<g opacity="${op * (0.6 + rnd() * 0.4)}" filter="url(#blur8)"><ellipse cx="${cx}" cy="${cy}" rx="${r * 1.8}" ry="${r * 0.42}" fill="${c}"/><ellipse cx="${cx + r * 0.4}" cy="${cy - r * 0.2}" rx="${r}" ry="${r * 0.4}" fill="${c}"/></g>`; }
  return g;
}
// имперский флаг (чёрный-белый-красный), колышется
function flag(x, y, w, h, t, ph = 0) {
  let g = `<rect x="${x - 4}" y="${y - 10}" width="8" height="${h + 60}" fill="#3a3028"/>`;
  const wv = (k) => wave(t, 0.7, ph + k * 3) * 10 * k;
  const band = (i, c) => `<path d="M${x},${y + i * h / 3} L${x + w},${y + i * h / 3 + wv(1)} L${x + w},${y + (i + 1) * h / 3 + wv(1)} L${x},${y + (i + 1) * h / 3} Z" fill="${c}"/>`;
  return g + `<g filter="url(#soft)">${band(0, '#1a1a1a')}${band(1, '#f2f0e8')}${band(2, '#c42a22')}</g>`;
}
function rain(t, n = 90, op = 0.35, seed = 4) {
  reseed(seed); let g = '';
  for (let i = 0; i < n; i++) { const x0 = rnd() * 1500 - 200, sp = 1.4 + rnd(), y = ((rnd() * 2400 + t * 1800 * sp) % 2600) - 500, x = x0 + (y + 500) * 0.18; g += `<path d="M${x},${y} L${x + 14},${y + 70}" stroke="#c8d0d8" stroke-width="2" opacity="${op * (0.5 + rnd() * 0.5)}"/>`; }
  return g;
}
function wire(x0, x1, y, t = 0) { // колючая проволока на кольях
  let g = '';
  for (let x = x0; x <= x1; x += 140) g += `<path d="M${x},${y} L${x + 10},${y - 90}" stroke="#2a2420" stroke-width="7"/>`;
  for (let k = 0; k < 3; k++) { let p = `M${x0},${y - 30 - k * 25}`; for (let x = x0; x <= x1; x += 35) p += ` Q${x + 17},${y - 45 - k * 25 + wave(t, 0.2, x) * 2} ${x + 35},${y - 30 - k * 25}`; g += `<path d="${p}" stroke="#3a3430" stroke-width="2.5" fill="none"/>`; }
  return g;
}
function stump(x, y, s, c = '#2a2420') { return `<path d="M${x - 14 * s},${y} L${x - 8 * s},${y - 200 * s} L${x - 30 * s},${y - 260 * s} L${x},${y - 215 * s} L${x + 6 * s},${y - 300 * s} L${x + 12 * s},${y - 190 * s} L${x + 16 * s},${y} Z" fill="${c}"/>`; }
function burst(x, y, k, s = 1) { // разрыв снаряда: вспышка → столб земли
  if (k < 0 || k > 2) return '';
  const fl = k < 0.12 ? k / 0.12 : Math.max(0, 1 - (k - 0.12) * 2.5);
  let g = glow(x, y, 300 * s, '#ffb050', 0.9 * fl);
  g += `<g filter="url(#blur4)" opacity="${clamp(1 - k / 2)}">`;
  for (let i = 0; i < 6; i++) g += `<circle cx="${x + (i - 2.5) * 30 * s}" cy="${y - (40 + i % 3 * 60) * s * Math.min(1, k * 3)}" r="${(40 + k * 50) * s}" fill="${i % 2 ? '#2a2420' : '#3a3028'}"/>`;
  return g + '</g>';
}
function plank(x, y, w, h, c) { let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${V(c, 0.1, 0.3)}"/>`; for (let yy = y; yy < y + h; yy += 46) g += `<path d="M${x},${yy} L${x + w},${yy}" stroke="${shade(c, -0.4)}" stroke-width="4"/>`; return g; }

// ================= ПЛАНЫ =================
const shots = {
  // 1. ХУК. Средний → крупный, чуть снизу. Солнечный школьный двор-призывной пункт.
  // Схема (дальний → ближний): небо; фасад школы (y 260–1240) с окнами и двумя флагами; брусчатка двора от y 1240;
  // одноклассники (x 190 и 880, ноги 1330, s 0.72) машут кепками; Пауль стоит за конторкой (x 560, ноги 1600, s 1.12),
  // конторка — передний план: верх-столешница y 1290–1350 с листом и чернильницей, фасад конторки до низа кадра.
  // t 0–1.0 — перо выводит подпись; «войну» (1.6) — штамп по листу, Пауль выпрямляется и улыбается; «форме» (2.67) — поднимает
  // китель к груди; «чужое имя» (3.13) — из-под воротника выпадает бирка HEINRICH, улыбка гаснет. Камера: наезд 1.0 → 1.32 к лицу.
  sign(t, T) {
    const k = io(clamp(t / (T * 0.95)));
    const write = clamp(t / 1.05), stamp = clamp((t - at(1.6)) / 0.12), lift = io(clamp((t - at(2.5)) / 0.45)), tag = clamp((t - at(3.13)) / 0.35);
    const px = 560, py = 1600, ps = 1.12, pg = geo(px, py, ps, PAUL);
    let g = sky('#7ab0e0', '#b8d4ea', '#f0e2c0') + clouds(t, 120, '#ffffff', 0.7, 6, 14, 3);
    // фасад школы (параллакс медленнее переднего плана)
    let f = `<rect x="-200" y="260" width="1480" height="1000" fill="${V('#d8b888', 0.1, 0.25)}"/><rect x="-200" y="250" width="1480" height="40" fill="#b8946a"/>`;
    for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) { const x = -120 + c * 240, y = 340 + r * 380; f += `<rect x="${x}" y="${y}" width="130" height="250" rx="65" ry="30" fill="${V('#3a4a5a', 0.3, 0.2)}" stroke="#a88a60" stroke-width="10"/><path d="M${x + 65},${y + 10} L${x + 65},${y + 250} M${x},${y + 120} L${x + 130},${y + 120}" stroke="#a88a60" stroke-width="6"/>`; }
    f += flag(80, 110, 150, 96, t, 0) + flag(820, 110, 150, 96, t, 1.5); // флаги на крыше — выше зоны текста
    f += `<rect x="-200" y="1240" width="1480" height="700" fill="${V('#9a8a72', 0.1, 0.3)}"/>`;
    for (let i = 0; i < 40; i++) f += `<path d="M${-200 + (i % 10) * 160 + (Math.floor(i / 10) % 2) * 80},${1260 + Math.floor(i / 10) * 40} l120,0" stroke="#7a6a56" stroke-width="3" opacity="0.5"/>`;
    g += par(lerp(0, 30, k), 0, f);
    // одноклассники машут кепками
    [[0, 190, 1.6], [2, 900, 0.4]].forEach(([i, x, ph]) => {
      const s = 0.72, bg = geo(x, 1330, s, BOYS[i]), sw = wave(t, 1.3, ph);
      g += boy(i, x, 1330, s, { ...SCHOOL, smile: true, look: x < 540 ? 0.6 : -0.6, blink: blink(t, ph), R: [x + 120 * s + sw * 30 * s, bg.headY - 120 * s], L: down(x, 1330, s, BOYS[i], -1),
        RH: (hx, hy) => `<ellipse cx="${hx}" cy="${hy - 18 * s}" rx="${34 * s}" ry="${16 * s}" fill="#3a3a44"/><path d="M${hx - 34 * s},${hy - 12 * s} L${hx + 50 * s},${hy - 8 * s}" stroke="#2a2a30" stroke-width="${8 * s}"/>` });
    });
    // Пауль
    const happy = stamp > 0 && tag < 0.5;
    const nod = lerp(3, 0, io(clamp((t - at(1.6)) / 0.3)));
    const tunicY = lerp(pg.ty + 60, pg.top + 26, lift), tx = px + 6;
    const handR = t < at(1.5) ? [lerp(px - 10, px + 150, write) + wave(t, 6) * 10 * (write < 1), 1318 - 30] : lift > 0 ? [tx + 118, tunicY + 255] : [px + 130, 1300];
    const handL = lift > 0 ? [tx - 118, tunicY + 255] : [px - 120, 1312];
    let tu = lift > 0 ? tunic(tx, tunicY, ps * 0.62, { darn: 1 }) : '';
    if (tag > 0) tu += nameTag(tx, tunicY + 20 + tag * 26, 1.0 * ps * 0.9, lerp(-30, wave(t, 1.2) * 6, io(tag)), clamp(tag * 3));
    g += paul(px, py, ps, { ...SCHOOL, nod, smile: happy, worried: tag > 0.4, frown: tag > 0.4 ? -0.35 : 0.05, lookUp: tag > 0.4 ? -0.6 : happy ? 0.2 : -1, look: tag > 0.4 ? 0.05 : 0, blink: blink(t, 0.4) && !happy,
      noPouch: true, L: handL, R: handR, overlay2: tu,
      RH: t < at(1.5) ? (hx, hy) => `<path d="M${hx - 4},${hy - 10} L${hx + 30},${hy - 70}" stroke="#2a201a" stroke-width="7" stroke-linecap="round"/>` : null });
    // конторка (передний план) с листом
    let fg = `<path d="M-100,1290 L1180,1290 L1220,1350 L-140,1350 Z" fill="${V('#7a5232', 0.25, 0.2)}"/><rect x="-140" y="1350" width="1360" height="700" fill="${V('#5a3a22', 0.1, 0.4)}"/>`;
    for (let i = 0; i < 6; i++) fg += `<path d="M${-140 + i * 260},1350 L${-140 + i * 260},2000" stroke="#3a2414" stroke-width="5"/>`;
    fg += `<g transform="rotate(-3 ${px + 40} 1318)"><path d="M${px - 140},1296 L${px + 220},1296 L${px + 240},1342 L${px - 150},1342 Z" fill="#f6f0dc" stroke="#c8bc9c" stroke-width="2"/>`;
    for (let i = 0; i < 4; i++) fg += `<path d="M${px - 120},${1304 + i * 7} L${px + 180},${1304 + i * 7}" stroke="#9a9080" stroke-width="2" opacity="0.6"/>`;
    const sig = `M${px - 10},1330 q20,-26 34,-4 t30,-2 q14,-22 26,0 t34,-6 q20,-14 26,6`;
    fg += `<path d="${sig}" stroke="#1a2a5a" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="260" stroke-dashoffset="${260 * (1 - write)}"/>`;
    if (stamp > 0) fg += `<g transform="translate(${px - 80} 1322) rotate(-8) scale(${lerp(1.6, 1, stamp)})" opacity="${stamp}"><rect x="-56" y="-16" width="112" height="30" rx="4" fill="none" stroke="#c02a22" stroke-width="4"/>${txt(0, 6, 'TAUGLICH', 18, '#c02a22', 1, 0, 800)}</g>`;
    fg += `</g><ellipse cx="${px - 260}" cy="1320" rx="40" ry="14" fill="#1a1a1a"/><rect x="${px - 290}" y="1282" width="60" height="38" rx="6" fill="#2a2a30"/>`;
    g += fg + shadow(px, 1290, 260, 0.15);
    g += glow(px + 220, 700, 600, '#fff0c0', 0.25);
    const cam = camTo(lerp(1.0, 1.32, k), lerp(540, px, k), lerp(960, pg.headY + 90, k), lerp(540, 520, k), lerp(960, 960, k));
    return { cam, els: [g, grade('#ffcf8a', 0.16), topShade(820, 0.72)] };
  },

  // 2. Средний двухшот через прилавок, уровень глаз. Склад-цейхгауз, тёплая лампа.
  // Схема: задняя стена со стеллажами (y 380–1240: стопки формы, ряды касок); пол от y 1240; прилавок поперёк кадра y 1300–2000
  // (передний план, на нём слева стопка сапог); Пауль слева (x 400, ноги 1700, s 1.08) в новой форме — штопка уже на груди;
  // интендант справа за прилавком (x 730, ноги 1700, s 1.02): очки, седые усы, бескозырка, нарукавники. Лампа покачивается над ними.
  // «ошибка» (1.13) — Пауль оттягивает воротник с биркой; «отрывает» (2.82) — интендант тянется и рвёт, бирка летит по дуге вправо-вниз;
  // «часто бывает» (5.3) — машет рукой «следующий», Пауль опускает глаза. Камера: панорама-связка x +110 → −110 → 0.
  counter(t, T) {
    const pan = t < at(3.0) ? lerp(110, -110, io(clamp(t / at(3.0)))) : lerp(-110, 0, io(clamp((t - at(3.4)) / 2.2)));
    const show = io(clamp((t - at(1.0)) / 0.35)), reach = io(clamp((t - at(2.3)) / 0.45)), torn = clamp((t - at(2.85)) / 0.9), wav = clamp((t - at(5.1)) / 0.3);
    let g = `<rect x="-600" y="-600" width="2280" height="3120" fill="#2a2018"/>`;
    // стеллажи
    let sh = `<rect x="-300" y="300" width="1680" height="960" fill="${V('#4a3626', 0.1, 0.3)}"/>`;
    for (let r = 0; r < 4; r++) {
      const y = 420 + r * 230;
      sh += `<rect x="-300" y="${y + 150}" width="1680" height="22" fill="#6a4a2c"/>`;
      for (let c = 0; c < 12; c++) {
        const x = -260 + c * 140;
        if (r === 0) sh += `<path d="M${x},${y + 150} Q${x},${y + 80} ${x + 50},${y + 78} Q${x + 100},${y + 80} ${x + 100},${y + 150} Z" fill="${V(HELM, 0.25, 0.3)}"/>`;
        else for (let k = 0; k < 4; k++) sh += `<rect x="${x}" y="${y + 150 - (k + 1) * 26}" width="110" height="24" rx="5" fill="${shade(r === 3 ? '#5a5048' : FG, (k % 2) * 0.06 - 0.04)}" stroke="${shade(FG, -0.4)}" stroke-width="2"/>`;
      }
    }
    sh += `<rect x="-300" y="1240" width="1680" height="400" fill="${V('#3a2a1e', 0.05, 0.3)}"/>`;
    g += par(pan * 0.5, 0, sh);
    // лампа
    const sway = wave(t, 0.35) * 6;
    g += par(pan * 0.7, 0, `<path d="M540,-100 L${540 + sway},560" stroke="#1a1410" stroke-width="4"/><path d="M${490 + sway},560 L${590 + sway},560 L${620 + sway},610 L${460 + sway},610 Z" fill="#2a3a2a"/>` + glow(540 + sway, 640, 520, '#ffd08a', 0.5));
    let mid = '';
    // Пауль
    const px = 370, py = 1800, ps = 1.32, pg = geo(px, py, ps, PAUL);
    const collar = [px + 10, pg.top + 2];
    mid += paul(px, py, ps, { look: 0.8, lookUp: wav > 0 ? -1 : 0.1, nod: wav > 0 ? 2 : 0, frown: show > 0 && torn < 0.5 ? -0.3 : 0.1, worried: torn > 0.3, blink: blink(t, 0.7),
      R: show > 0 && torn < 0.6 ? [lerp(px + 110, collar[0] + 46, show), lerp(pg.sy + 215, collar[1] + 10, show)] : down(px, py, ps, PAUL, 1), L: down(px, py, ps, PAUL, -1) });
    // бирка: у воротника → в руке интенданта → летит по дуге
    let tagSvg = '';
    if (torn <= 0) tagSvg = nameTag(collar[0] + 44, collar[1] + 34 + 12 * (1 - show), 0.62, lerp(20, -10, show) + wave(t, 1.5) * 4, 1);
    else { const a = io(torn), qx = lerp(collar[0] + 120, 820, a), qy = collar[1] + 20 - Math.sin(a * Math.PI) * 140 + a * 420; tagSvg = nameTag(qx, qy, 0.62, a * 260, clamp(1.6 - a * 1.4)); }
    // интендант
    const qx = 730, qy = 1800, qs = 1.26, QM = { shirt: '#5e6252', pants: '#4a4c40', skin: '#e2b496', hair: '#c8c4b8', iris: '#4a4030', beard: false, moustache: true, cap: '#4a5040', glasses: true, frown: 0.45, uni: true, noPouch: true, cuff: '#2a2a2a' };
    const qg = geo(qx, qy, qs, QM);
    const grab = [lerp(qx - 90, collar[0] + 70, reach), lerp(qg.sy + 200, collar[1] + 36, reach)];
    const R0 = torn > 0 ? [lerp(grab[0], qx + 160, io(torn)), lerp(grab[1], qg.headY + 40, io(torn))] : grab;
    const waveHand = wav > 0 ? [qx + 170 + wave(t, 2.2) * 26, qg.headY + 10] : null;
    mid += figure(qx, qy, qs, { ...QM, look: torn > 0 && wav <= 0 ? 0.5 : -0.7, blink: blink(t, 2.1), palm: waveHand ? 1 : 0,
      L: reach > 0 && wav <= 0 ? R0 : [qx - 80, 1350], R: waveHand || [qx + 90, 1350] });
    // нарукавники интенданта видны на руках — тёмные манжеты (cuff)
    g += par(pan, 0, mid + tagSvg);
    // прилавок (передний план, быстрее всего)
    let fg = `<path d="M-300,1340 L1380,1340 L1380,1380 L-300,1380 Z" fill="${V('#8a6238', 0.25, 0.2)}"/><rect x="-300" y="1380" width="1680" height="700" fill="${V('#5a3c22', 0.08, 0.45)}"/>`;
    for (let i = 0; i < 9; i++) fg += `<path d="M${-300 + i * 210},1380 L${-300 + i * 210},2000" stroke="#3a2414" stroke-width="5"/>`;
    // стопка сапог и журнал
    for (let i = 0; i < 3; i++) fg += `<path d="M${-60 + i * 70},1340 L${-60 + i * 70},1190 L${-10 + i * 70},1190 L${-4 + i * 70},1310 L${40 + i * 70},1320 L${40 + i * 70},1340 Z" fill="${V('#2a2018', 0.2, 0.2)}"/>`;
    fg += `<path d="M540,1336 L740,1336 L750,1358 L530,1358 Z" fill="#6a2a22"/><path d="M552,1332 L728,1332 L732,1340 L548,1340 Z" fill="#efe6cc"/>`;
    g += par(pan * 1.25, 0, fg);
    return { cam: { z: 1.0, x: 0, y: 0 }, els: [g, grade('#ffb070', 0.18), topShade(740, 0.5)] };
  },

  // 3. Вид сверху (верхний ракурс), общий. Холодный флешбэк. Конвейер сверху вниз в мире высотой 3200:
  // y −700..400 — товарный вагон (крыша) и гора шинелей с касками, двое солдат (вид сверху) кидают китель в тележку;
  // y 500..1500 — три чана, прачки мешают палками, вода красная → светлеет на «отстирывают» (3.33), пар;
  // y 1600..2500 — длинный стол, швея стягивает дыру на груди кителя белой ниткой на «зашивают дыру» (4.47–5.3).
  // Камера: кран вниз по вертикали — держит гору до 2.4, к чанам к 3.6, к столу к 4.8; z 1.1.
  laundry(t, T) {
    const c1 = io(clamp((t - at(2.3)) / 1.1)), c2 = io(clamp((t - at(3.9)) / 0.9));
    const fy = lerp(lerp(-100, 900, c1), 2000, c2);
    const clean = clamp((t - at(3.35)) / 1.0), sew = clamp((t - at(4.5)) / 0.85);
    let g = `<rect x="-600" y="-1200" width="2280" height="4600" fill="${V('#4a4e52', 0.05, 0.2)}"/>`;
    // доски пола/брусчатка двора сверху
    for (let i = 0; i < 70; i++) g += `<rect x="${-600 + (i % 7) * 330 + (Math.floor(i / 7) % 2) * 160}" y="${-1100 + Math.floor(i / 7) * 460}" width="320" height="450" fill="none" stroke="#3a3e42" stroke-width="5"/>`;
    // --- вагон и гора шинелей ---
    g += `<rect x="-300" y="-900" width="620" height="900" fill="${V('#5a3a2a', 0.1, 0.2)}"/>`;
    for (let i = 0; i < 7; i++) g += `<path d="M-300,${-900 + i * 130} L320,${-900 + i * 130}" stroke="#3a2418" stroke-width="6"/>`;
    reseed(21);
    let pile = '';
    for (let i = 0; i < 42; i++) { const x = 380 + rnd() * 520, y = -560 + rnd() * 600, r = 60 + rnd() * 50; pile += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.6}" transform="rotate(${rnd() * 180} ${x} ${y})" fill="${shade(FG, (rnd() - 0.6) * 0.35)}" stroke="${shade(FG, -0.45)}" stroke-width="3"/>`; }
    for (let i = 0; i < 9; i++) { const x = 420 + rnd() * 460, y = -520 + rnd() * 520; pile += `<circle cx="${x}" cy="${y}" r="38" fill="${R(HELM, 0.25, 0.35)}"/><circle cx="${x}" cy="${y}" r="38" fill="none" stroke="${shade(HELM, -0.4)}" stroke-width="6"/>`; }
    g += pile;
    // тележка
    g += `<rect x="560" y="160" width="300" height="200" rx="10" fill="${V('#6a4a30', 0.1, 0.25)}" stroke="#2a1a10" stroke-width="8"/>`;
    for (let i = 0; i < 5; i++) g += `<ellipse cx="${610 + i * 50}" cy="${230 + (i % 2) * 50}" rx="60" ry="34" fill="${shade(FG, -0.1 + (i % 2) * 0.08)}"/>`;
    // солдаты сверху: плечи, каска, руки
    const top = (x, y, rot, s, o = {}) => {
      let p = `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" filter="url(#soft)">`;
      p += `<ellipse cx="0" cy="0" rx="95" ry="46" fill="${V(o.c || FG, 0.2, 0.2)}"/>`;
      p += `<path d="M-80,0 L${-110 + (o.a || 0) * 30},${70 + (o.a || 0) * 20}" stroke="${o.c || FG}" stroke-width="34" stroke-linecap="round"/><path d="M80,0 L${110 - (o.a || 0) * 30},${70 + (o.a || 0) * 20}" stroke="${o.c || FG}" stroke-width="34" stroke-linecap="round"/>`;
      p += o.kerchief ? `<circle cx="0" cy="-6" r="44" fill="${R(o.kerchief, 0.25, 0.3)}"/><path d="M-10,30 L0,60 L10,30 Z" fill="${o.kerchief}"/>` : `<circle cx="0" cy="-6" r="48" fill="${R(HELM, 0.3, 0.35)}"/><circle cx="0" cy="-6" r="48" fill="none" stroke="${shade(HELM, -0.4)}" stroke-width="7"/>`;
      return p + (o.item || '') + '</g>';
    };
    const thr = clamp(t / 0.7);
    g += top(410, -20, 20, 1, { a: wave(t, 0.8) }) + top(860, 60, -30, 1, { a: wave(t, 0.8, 2) });
    if (thr < 1) g += tunic(lerp(380, 680, io(thr)), lerp(-180, 200, io(thr)) - Math.sin(thr * Math.PI) * 80, 0.42, { rot: thr * 200, sleeve: 0.6, blood: 1 });
    // --- чаны ---
    [[230, 820], [700, 760], [470, 1240]].forEach(([x, y], i) => {
      const w = lerp(1, 0.15, clean);
      const water = `rgb(${Math.round(lerp(150, 120, clean))},${Math.round(lerp(40, 118, clean))},${Math.round(lerp(36, 124, clean))})`;
      g += `<circle cx="${x}" cy="${y}" r="210" fill="${V('#5a3e28', 0.2, 0.3)}" stroke="#2a1a10" stroke-width="14"/><circle cx="${x}" cy="${y}" r="180" fill="${water}"/>`;
      g += `<circle cx="${x}" cy="${y}" r="${120 + wave(t, 0.6, i) * 10}" fill="none" stroke="#fff" stroke-width="4" opacity="${0.15 + 0.15 * w}"/>`;
      g += tunic(x + wave(t, 0.4, i) * 20, y - 90, 0.38, { rot: t * 40 + i * 70, sleeve: 0.5, blood: w * 0.6, c: shade(FG, -0.15) });
      const ang = t * 120 + i * 90, rx = x + Math.cos(ang * Math.PI / 180) * 110, ry = y + Math.sin(ang * Math.PI / 180) * 110;
      const wx = x + (i === 1 ? 250 : -250), wy = y + (i === 2 ? 120 : -60);
      g += `<path d="M${wx},${wy} L${rx},${ry}" stroke="#8a6a44" stroke-width="16" stroke-linecap="round"/>`;
      g += top(wx, wy, Math.atan2(ry - wy, rx - wx) * 180 / Math.PI - 90, 0.95, { kerchief: ['#c8b8a0', '#8a5a4a', '#a0a8b0'][i], c: ['#6a5a50', '#4a4a5a', '#5a4a3a'][i] });
      // пар
      g += `<g filter="url(#blur8)">${[0, 1, 2].map((j) => { const k = ((t * 0.3 + j / 3 + i * 0.2) % 1); return `<circle cx="${x + (j - 1) * 60 + k * 40}" cy="${y - k * 160}" r="${60 + k * 80}" fill="#e8ecf0" opacity="${0.35 * (1 - k)}"/>`; }).join('')}</g>`;
    });
    // --- стол швей ---
    g += `<rect x="-200" y="1640" width="1480" height="820" fill="${V('#7a5a3a', 0.12, 0.25)}" stroke="#3a2414" stroke-width="10"/>`;
    for (let i = 0; i < 5; i++) g += `<path d="M-200,${1640 + i * 164} L1280,${1640 + i * 164}" stroke="#5a3e24" stroke-width="3" opacity="0.6"/>`;
    g += tunic(130, 1720, 0.62, { sleeve: 0.7, darn: 1, c: shade(FGN, -0.05) }) + tunic(950, 1760, 0.62, { sleeve: 0.7, darn: 1, c: shade(FGN, -0.08), rot: 8 });
    const cx = 540, cy = 1840, ts = 0.95;
    g += tunic(cx, cy, ts, { sleeve: 0.7, darn: sew, c: FGN });
    // игла и нитка
    const dcx = cx + 70 * ts, dcy = cy + 120 * ts, nx = dcx + 40 + wave(t, 2.2) * 30 * (sew > 0 && sew < 1), ny = dcy + 60 - Math.abs(wave(t, 2.2)) * 60 * (sew > 0 && sew < 1);
    g += `<path d="M${dcx},${dcy} Q${(dcx + nx) / 2 + 30},${dcy - 40} ${nx},${ny}" stroke="#f4f0e2" stroke-width="3" fill="none"/><path d="M${nx},${ny} L${nx + 40},${ny + 26}" stroke="#c8c8d0" stroke-width="4" stroke-linecap="round"/>`;
    g += top(cx + 20, cy + 470, 180, 1.05, { kerchief: '#3a3a4a', c: '#4a3a3a', a: -0.6, item: '' });
    g += `<path d="M${cx - 50},${cy + 440} Q${cx - 10},${cy + 330} ${nx - 10},${ny + 20}" fill="none" stroke="#4a3a3a" stroke-width="30" stroke-linecap="round"/><circle cx="${nx - 6}" cy="${ny + 18}" r="20" fill="${R('#e8c0a0')}"/>`;
    g += `<path d="M${cx + 90},${cy + 440} Q${cx + 110},${cy + 330} ${dcx + 20},${dcy + 40}" fill="none" stroke="#4a3a3a" stroke-width="30" stroke-linecap="round"/><circle cx="${dcx + 20}" cy="${dcy + 40}" r="20" fill="${R('#e8c0a0')}"/>`;
    // ножницы и катушки
    g += `<circle cx="830" cy="2200" r="34" fill="#c8c0b0" stroke="#6a5a4a" stroke-width="10"/><circle cx="890" cy="2220" r="34" fill="#a8a090" stroke="#6a5a4a" stroke-width="10"/><path d="M200,2200 L300,2120 M210,2120 L300,2200" stroke="#9a9aa0" stroke-width="10" stroke-linecap="round"/>`;
    const cam = camTo(1.1, 540, fy, 540, 1060);
    return { cam, els: [g, grade('#7aa0c8', 0.22), `<rect x="-600" y="-1200" width="2280" height="4600" fill="#1a2a3a" opacity="0.12"/>`, topShade(760, 0.55)] };
  },

  // 4. Общий, нижний ракурс с обочины. Солнечный день, дорога с тополями.
  // Схема: небо и облака; дальние поля y 980–1200 (медленно); тополя у дороги (средне); дорога y 1260–1420; грузовик едет вправо
  // (кузов с решётчатыми бортами x 160–620, кабина 620–860, колёса с y 1400), в кузове 5 мальчишек поют (лица y 880–960, ноги скрыты бортом);
  // Пауль ближе к нам у переднего борта (x 520); передний план — трава y 1440+ (быстрее всего) и столб с указателем «PARIS →».
  // «семнадцать» (0.33) — стикер Пауля в роли справа; «песнями» (2.6) — рты открыты, качаются; «Парижа» (4.37) — указатель проплывает,
  // Пауль тянет руку к нему. Камера: проезд вправо вместе с грузовиком (фон уходит влево, параллакс).
  truck(t, T) {
    const run_ = t * 260, sing = t > at(2.5) ? 0.5 + 0.5 * Math.abs(wave(t, 1.6)) : 0;
    let g = sky('#5a9ad8', '#a8cce8', '#f2e4c4') + par(-run_ * 0.05, 0, clouds(t, 200, '#ffffff', 0.8, 9, 0, 9, 3000));
    let far = '';
    for (let i = 0; i < 6; i++) far += `<ellipse cx="${i * 520 - 200}" cy="1150" rx="420" ry="${120 + (i % 3) * 30}" fill="${['#9ab060', '#c8b860', '#88a050'][i % 3]}"/>`;
    far += `<rect x="-600" y="1150" width="4000" height="200" fill="#a8b468"/>`;
    g += par(-(run_ * 0.15) % 1560, 0, far + par(1560, 0, far));
    // тополя
    let pop = '';
    for (let i = 0; i < 14; i++) { const x = i * 300; pop += `<rect x="${x - 8}" y="1040" width="16" height="230" fill="#4a3a2a"/><ellipse cx="${x}" cy="${900 + (i % 2) * 20}" rx="58" ry="230" fill="${R('#5a7a3a', 0.2, 0.3)}"/>` ; }
    g += par(-(run_ * 0.5) % 1500 - 300, 0, pop + par(4200, 0, pop));
    // дорога
    g += `<rect x="-600" y="1260" width="2280" height="200" fill="${V('#c8b08a', 0.1, 0.25)}"/>`;
    for (let i = 0; i < 12; i++) g += `<ellipse cx="${((i * 220 - run_ * 1.0) % 2400 + 2400) % 2400 - 400}" cy="${1300 + (i % 3) * 40}" rx="40" ry="6" fill="#9a8460" opacity="0.6"/>`;
    // грузовик
    const bx = 200 + Math.sin(t * 0.6) * 10, by = wave(t, 3) * 3, wr = t * 6;
    let tr = '';
    // мальчишки в кузове (за передним бортом)
    [[0, bx + 70, 0.66, 0.2], [2, bx + 170, 0.7, 1.1], [1, bx + 260, 0.68, 0.6], [0, bx + 340, 0.7, 1.7]].forEach(([i, x, s, ph], n) => {
      const sw = wave(t, 0.8, ph) * 3 * (sing > 0);
      tr += boy(i, x, 1300 + by, s, { helmet: n % 2 ? HELM : null, cap: n % 2 ? null : '#4a5040', singing: sing ? 0.5 + 0.5 * Math.abs(wave(t, 2, ph)) : 0, smile: !sing, lean: sw, look: 0.4, blink: blink(t, ph),
        R: n === 3 ? [x + 120 * s, geo(x, 1300, s).headY - 60 * s + wave(t, 1.5) * 20] : down(x, 1300, s, BOYS[i], 1), L: down(x, 1300, s, BOYS[i], -1) });
    });
    const px = bx + 450, ps = 0.78, pg = geo(px, 1300 + by, ps, PAUL);
    const point = io(clamp((t - at(4.1)) / 0.4));
    tr += paul(px, 1300 + by, ps, { cap: '#4a5040', singing: sing ? 0.5 + 0.5 * Math.abs(wave(t, 2, 0.3)) : 0, smile: !sing, look: lerp(0.3, 1, point), blink: blink(t, 0.3),
      R: point > 0 ? [lerp(px + 100, px + 230, point), lerp(pg.sy + 200, pg.headY + 20, point)] : down(px, 1300 + by, ps, PAUL, 1), L: [px - 60, pg.sy + 190] });
    // кузов: решётчатый борт
    tr += `<rect x="${bx - 40}" y="${1120 + by}" width="${620}" height="210" fill="${V('#6a5034', 0.15, 0.25)}" stroke="#2a1c10" stroke-width="8"/>`;
    for (let i = 0; i < 9; i++) tr += `<path d="M${bx - 40 + i * 77},${1120 + by} L${bx - 40 + i * 77},${1330 + by}" stroke="#3a2818" stroke-width="7"/>`;
    tr += `<path d="M${bx - 40},${1190 + by} L${bx + 580},${1190 + by}" stroke="#3a2818" stroke-width="7"/>`;
    // кабина
    tr += `<path d="M${bx + 580},${1330 + by} L${bx + 580},${1000 + by} L${bx + 760},${1000 + by} L${bx + 790},${1130 + by} L${bx + 900},${1160 + by} L${bx + 910},${1330 + by} Z" fill="${V('#4a5a42', 0.2, 0.3)}" stroke="#1a2014" stroke-width="8"/>`;
    tr += `<rect x="${bx + 610}" y="${1030 + by}" width="120" height="90" fill="#9ab8c8" opacity="0.7"/><rect x="${bx + 870}" y="${1180 + by}" width="44" height="80" fill="#2a2a24"/>`;
    tr += `<rect x="${bx - 60}" y="${1320 + by}" width="${990}" height="34" fill="#2a2620"/>`;
    [bx + 80, bx + 430, bx + 760].forEach((wx) => { tr += `<circle cx="${wx}" cy="${1400}" r="78" fill="#1c1a16"/><circle cx="${wx}" cy="1400" r="54" fill="#5a4a36"/>`; for (let s2 = 0; s2 < 8; s2++) { const a = wr + s2 * Math.PI / 4; tr += `<path d="M${wx},1400 L${wx + Math.cos(a) * 52},${1400 + Math.sin(a) * 52}" stroke="#2a2218" stroke-width="7"/>`; } tr += `<circle cx="${wx}" cy="1400" r="14" fill="#2a2218"/>`; });
    // пыль за колёсами
    tr += `<g filter="url(#blur8)">${[0, 1, 2, 3].map((j) => { const k = ((t * 0.6 + j / 4) % 1); return `<circle cx="${bx - 80 - k * 400}" cy="${1420 - k * 90}" r="${40 + k * 90}" fill="#d8c49a" opacity="${0.5 * (1 - k)}"/>`; }).join('')}</g>`;
    g += `<g transform="translate(620 1440) scale(1.2) translate(-620 -1440)">${tr + shadow(bx + 430, 1470, 520, 0.25)}</g>`;
    // передний план: трава и указатель «PARIS →» (проплывает к «Парижа»)
    reseed(5); let gr = `<rect x="-600" y="1470" width="2280" height="900" fill="${V('#6a8a3a', 0.1, 0.4)}"/>`;
    for (let i = 0; i < 90; i++) { const x = ((rnd() * 2400 - run_ * 1.6) % 2400 + 2400) % 2400 - 600, y = 1460 + rnd() * 80, h = 70 + rnd() * 90, sw = wave(t, 0.5, i) * 6; gr += `<path d="M${x},${y + h * 0.4} Q${x + sw},${y - h * 0.4} ${x + sw * 2 - 10},${y - h * 0.6}" stroke="${shade('#7a9a3a', (rnd() - 0.5) * 0.4)}" stroke-width="6" fill="none"/>`; }
    const sx = lerp(1350, -250, clamp((t - at(3.4)) / 2.0));
    gr += `<rect x="${sx - 10}" y="1050" width="20" height="520" fill="#5a4228"/><path d="M${sx - 150},1070 L${sx + 110},1070 L${sx + 160},1120 L${sx + 110},1170 L${sx - 150},1170 Z" fill="${V('#f0e8d0', 0.1, 0.2)}" stroke="#4a3a28" stroke-width="5"/>` + txt(sx - 10, 1136, 'PARIS', 46, '#2a2420', 1, 0, 800);
    g += gr;
    return { cam: { z: 1.0, x: 0, y: 0 }, els: [g, grade('#ffd890', 0.16), topShade(720, 0.45), sticker(STICKERS.p39, t, 0)] };
  },

  // 5. Деталь → средний, нижний ракурс: кран вверх. Серый дождь, грязь.
  // Схема: небо низкое серое; изрытое поле y 1100–1500 (воронки, колья с колючей проволокой, обрубки деревьев); лужа и грязь y 1500+;
  // лейтенант (x 650, ноги 1600, s 1.12): шинель (длинная), фуражка, тонкие усы, стек в правой руке; новобранцы входят слева на «грязи»
  // (1.33): трое (x → 150, 290; Пауль ближе всех x → 400), s 0.86, шагают.
  // t=0 сапог в луже — брызги; «усмехается» (1.93) — ухмылка, стек в сторону поля; «Париж» (3.87) — вспышка разрыва на горизонте.
  // Камера: кран вверх от сапог к лицу (y −560 → 0).
  mud(t, T) {
    const k = io(clamp(t / (T * 0.7)));
    const enter = io(clamp((t - at(1.2)) / 1.6)), smirk = t > at(1.95), poke = io(clamp((t - at(2.2)) / 0.5));
    let g = sky('#5a6068', '#7a8086', '#8a8c88') + clouds(t, 300, '#4a4e54', 0.8, 10, 6, 13);
    // поле с воронками
    let f = `<rect x="-600" y="1080" width="2280" height="600" fill="${V('#5a5040', 0.05, 0.3)}"/>`;
    reseed(8);
    for (let i = 0; i < 9; i++) { const x = rnd() * 1500 - 200, y = 1120 + rnd() * 300, r = 80 + rnd() * 90; f += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.22}" fill="#3a3228"/><ellipse cx="${x}" cy="${y + 4}" rx="${r * 0.7}" ry="${r * 0.12}" fill="#7a8088" opacity="0.5"/>`; }
    f += stump(80, 1130, 0.8) + stump(930, 1110, 1.0) + stump(1040, 1140, 0.6) + wire(-120, 1200, 1190, t);
    f += burst(880, 1090, (t - at(3.87)) / 1.2, 1.1);
    g += par(0, k * 60, f);
    // лужа
    g += `<rect x="-600" y="1480" width="2280" height="1300" fill="${V('#4a3c2c', 0.05, 0.35)}"/><ellipse cx="640" cy="1600" rx="330" ry="46" fill="#6a7078" opacity="0.65"/>`;
    for (let i = 0; i < 6; i++) { const rr = ((t * 0.7 + i / 6) % 1); g += `<ellipse cx="${400 + i * 90}" cy="${1590 + (i % 2) * 20}" rx="${30 * rr}" ry="${6 * rr}" fill="none" stroke="#c0c8d0" stroke-width="2" opacity="${1 - rr}"/>`; }
    // брызги от сапога в начале
    if (t < 0.6) for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.15 + i * 0.08), d = t * 500; g += `<circle cx="${640 + Math.cos(a) * d}" cy="${1590 + Math.sin(a) * d + t * t * 900}" r="7" fill="#5a4a38" opacity="${1 - t / 0.6}"/>`; }
    // новобранцы
    [[0, 150, 0.3], [1, 290, 1.2]].forEach(([i, x, ph]) => {
      const xx = lerp(-250, x, enter), st = enter < 1 ? wave(t, 1.4, ph) : 0;
      g += boy(i, xx, 1640, 0.84, { helmet: HELM, rifle: true, step: st, look: 0.8, frown: 0.5, worried: true, blink: blink(t, ph), L: down(xx, 1640, 0.84, BOYS[i], -1), R: down(xx, 1640, 0.84, BOYS[i], 1) });
    });
    const pxx = lerp(-120, 420, enter);
    g += paul(pxx, 1650, 0.88, { helmet: HELM, rifle: true, step: enter < 1 ? wave(t, 1.4, 0.7) : 0, look: 0.9, lookUp: 0.2, frown: -0.2, worried: true, blink: blink(t, 0.9), L: down(pxx, 1650, 0.88, PAUL, -1), R: down(pxx, 1650, 0.88, PAUL, 1) });
    // лейтенант
    const lx = 690, ly = 1610, ls = 1.12;
    const LT = { robe: '#626a58', shirt: '#626a58', pants: '#4a4c40', skin: '#e4b898', hair: '#4a3a2a', iris: '#3a3020', beard: false, moustache: true, cap: '#4a5040', frown: smirk ? 0.6 : 0.3, smirk };
    const lg = geo(lx, ly, ls, LT);
    const stick = (hx, hy) => `<path d="M${hx},${hy} L${hx + lerp(10, 190, poke)},${hy + lerp(130, -40, poke)}" stroke="#2a1e14" stroke-width="8" stroke-linecap="round"/>`;
    let lt = figure(lx, ly, ls, { ...LT, look: lerp(-0.8, -0.4, enter), blink: blink(t, 1.7), L: [lx - 40, lg.sy + 150], R: [lerp(lx + 110, lx + 190, poke), lerp(lg.sy + 200, lg.sy + 40, poke)], RH: stick });
    // фуражка с козырьком и кокардой
    lt += `<path d="M${lx - lg.hr * 1.05},${lg.headY - lg.hr * 0.5} L${lx + lg.hr * 1.05},${lg.headY - lg.hr * 0.5} L${lx + lg.hr * 1.2},${lg.headY - lg.hr * 1.05} Q${lx},${lg.headY - lg.hr * 1.45} ${lx - lg.hr * 1.2},${lg.headY - lg.hr * 1.05} Z" fill="${V('#4a5040', 0.2, 0.25)}"/><rect x="${lx - lg.hr * 1.05}" y="${lg.headY - lg.hr * 0.66}" width="${lg.hr * 2.1}" height="${lg.hr * 0.18}" fill="#a8302a"/><path d="M${lx - lg.hr * 0.95},${lg.headY - lg.hr * 0.48} Q${lx},${lg.headY - lg.hr * 0.2} ${lx + lg.hr * 0.95},${lg.headY - lg.hr * 0.48}" stroke="#141414" stroke-width="${10 * lg.hs}" fill="none"/><circle cx="${lx}" cy="${lg.headY - lg.hr * 0.9}" r="${8 * lg.hs}" fill="#e8e0c0"/>`;
    // шинель ниже колен поверх ног — пола и сапоги в грязи
    lt += `<path d="M${lx - 100 * ls},${lg.ty} L${lx - 118 * ls},${ly - 90 * ls} L${lx + 118 * ls},${ly - 90 * ls} L${lx + 100 * ls},${lg.ty} Z" fill="${V('#5a6250', 0.12, 0.3)}"/><path d="M${lx},${lg.ty} L${lx},${ly - 90 * ls}" stroke="#3a4030" stroke-width="4"/>`;
    lt += `<rect x="${lx - 70 * ls}" y="${ly - 95 * ls}" width="${52 * ls}" height="${95 * ls}" fill="#1a1814"/><rect x="${lx + 18 * ls}" y="${ly - 95 * ls}" width="${52 * ls}" height="${95 * ls}" fill="#1a1814"/><path d="M${lx - 100 * ls},${ly - 20} Q${lx},${ly - 50} ${lx + 100 * ls},${ly - 20} L${lx + 110 * ls},${ly + 10} L${lx - 110 * ls},${ly + 10} Z" fill="#3a2e22" opacity="0.9"/>`;
    g += lt;
    g += rain(t, 110, 0.4);
    const z = lerp(2.2, 1.06, k), cam = camTo(z, lerp(690, 600, k), lerp(1570, 1100, k), 540, lerp(1420, 1000, k));
    return { cam, els: [g, grade('#8aa0b0', 0.2), topShade(760, 0.5)] };
  },

  // 6. Общий → крупный, уровень глаз в окопе. Ночь, белые осветительные ракеты.
  // Схема: тёмное небо y < 700; бруствер из мешков с песком y 700–860 по обе стороны; дощатые стенки окопа сходятся к точке схода (540, 980);
  // дно — лужа и доски y 1380+; Пауль (x 560, ноги 1640, s 1.12) прижался спиной к правой стенке, винтовка у плеча;
  // двое одноклассников дальше по окопу (x 330 и 760, ноги 1300, s 0.62) пригнулись; стикер Пауля в каске (экранный слой) слева на «ночь».
  // t=0 ракета взлетает, белый свет; «первую ночь» (0.4–0.8) — разрыв за бруствером, сыплется земля, все пригибаются;
  // «штопкой» (3.27) — Пауль кладёт ладонь на штопку и смотрит вниз. Камера: наезд 1.0 → 1.35 к лицу.
  trench(t, T) {
    const k = io(clamp(t / (T * 0.95)));
    const fl = clamp(t / 0.5) * clamp(1.2 - (t - 2.5) * 0.25), duck = Math.max(0, 1 - Math.abs(t - at(0.95)) * 1.4), hand = io(clamp((t - at(3.0)) / 0.45));
    const flx = 420 + t * 40, fly = lerp(260, 120, clamp(t / 0.8)) + Math.max(0, t - 1) * 40;
    let g = sky('#05070c', '#0c1018', '#141820');
    g += glow(flx, fly, 900, '#f4f6ff', 0.55 * fl) + `<circle cx="${flx}" cy="${fly}" r="12" fill="#fff" opacity="${fl}"/><path d="M${flx},${fly} L${flx - 20},${fly + 200}" stroke="#fff" stroke-width="3" opacity="${0.3 * fl}"/>`;
    g += burst(300, 760, (t - at(0.75)) / 1.3, 1.6);
    // стенки окопа: доски, сходятся к точке схода
    const vp = [540, 980];
    g += `<path d="M-200,700 L${vp[0] - 60},${vp[1] - 60} L${vp[0] - 60},${vp[1] + 60} L-200,1700 Z" fill="${V('#3a3026', 0.05, 0.35)}"/><path d="M1280,700 L${vp[0] + 60},${vp[1] - 60} L${vp[0] + 60},${vp[1] + 60} L1280,1700 Z" fill="${V('#342a20', 0.05, 0.35)}"/>`;
    for (let i = 0; i < 9; i++) { const q = i / 9; g += `<path d="M${lerp(-200, vp[0] - 60, q)},${lerp(700, vp[1] - 60, q)} L${lerp(-200, vp[0] - 60, q)},${lerp(1700, vp[1] + 60, q)}" stroke="#1a140e" stroke-width="${8 * (1 - q) + 2}"/><path d="M${lerp(1280, vp[0] + 60, q)},${lerp(700, vp[1] - 60, q)} L${lerp(1280, vp[0] + 60, q)},${lerp(1700, vp[1] + 60, q)}" stroke="#1a140e" stroke-width="${8 * (1 - q) + 2}"/>`; }
    // мешки бруствера
    for (let side of [-1, 1]) for (let i = 0; i < 8; i++) { const q = i / 8, x = side < 0 ? lerp(-260, vp[0] - 60, q) : lerp(1340, vp[0] + 60, q), y = lerp(680, vp[1] - 70, q), w = lerp(220, 40, q); g += `<ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="${w / 4}" fill="${R('#6a5a42', 0.2, 0.35)}"/>`; }
    // дно, лужа и доски
    g += `<path d="M-200,1700 L${vp[0] - 60},${vp[1] + 60} L${vp[0] + 60},${vp[1] + 60} L1280,1700 Z" fill="${V('#241c14', 0.05, 0.3)}"/><path d="M200,1700 L${vp[0] - 20},${vp[1] + 60} L${vp[0] + 20},${vp[1] + 60} L880,1700 Z" fill="#5a6070" opacity="0.35"/>`;
    for (let i = 0; i < 7; i++) { const q = Math.pow(0.78, i), y = lerp(vp[1] + 60, 1700, q), w = lerp(40, 700, q); g += `<rect x="${540 - w / 2}" y="${y - 10 * q}" width="${w}" height="${18 * q}" fill="#4a3a28" opacity="0.8"/>`; }
    // одноклассники дальше по окопу
    [[0, 360, 0.2], [2, 720, 1.4]].forEach(([i, x, ph]) => {
      g += boy(i, x, 1310, 0.6, { helmet: HELM, nod: 4 * duck + 1, lean: (x < 540 ? -6 : 6) * duck, frown: 0.5, worried: true, look: x < 540 ? 0.6 : -0.6, blink: blink(t, ph), L: down(x, 1310, 0.6, BOYS[i], -1), R: down(x, 1310, 0.6, BOYS[i], 1) });
    });
    // земля сыплется
    if (t > at(0.8)) { reseed(17); for (let i = 0; i < 40; i++) { const x = rnd() * 1080, d = (t - at(0.8)) * (400 + rnd() * 400), y = 700 + d + rnd() * 100; if (y < 1700) g += `<circle cx="${x}" cy="${y}" r="${3 + rnd() * 6}" fill="#4a3a2a" opacity="${clamp(1.5 - (t - at(0.8)))}"/>`; } }
    // Пауль
    const px = 560, py = 1660, ps = 1.12, pg = geo(px, py, ps, PAUL);
    const darnP = [px + 52 * ps, pg.top + 92 * ps];
    g += paul(px, py, ps, { helmet: HELM, dirt: true, nod: 3 * duck + hand * 4, lean: -4 * duck, lookUp: hand > 0.3 ? -1 : 0.9 * (1 - duck), look: hand > 0.3 ? 0.2 : -0.3, frown: -0.3, worried: true, blink: blink(t, 1.1) && hand < 0.3,
      L: down(px, py, ps, PAUL, -1), R: hand > 0 ? [lerp(px + 110, darnP[0] + 10, hand), lerp(pg.sy + 210, darnP[1] + 6, hand)] : down(px, py, ps, PAUL, 1) });
    g += glow(px - 60, pg.headY - 30, 320, '#e8eeff', 0.35 * fl);
    const cam = camTo(lerp(1.0, 1.35, k), lerp(540, px, k), lerp(960, pg.headY + 120, k), 540, lerp(960, 1000, k));
    return { cam, els: [g, grade('#a0b8e0', 0.2 + 0.2 * fl), topShade(760, 0.45), screen(cam, sticker(STICKERS.p18, t, 1))] };
  },

  // 7. Два плана. А (0–3.5): деталь, сверху-сбоку на стол под лампой: потёртая книга «Im Westen nichts Neues · 1929» (x 500, y 1150),
  // справа старая каска (x 860, y 1180), слева чернильница; на «сто лет» (0.4) обложка открывается, страницы листаются. Камера — сдвиг вправо.
  // Б (растворение на «а теперь», 3.4): тёмная комната, человек на диване анфас (x 540, сиденье y 1420, ноги до пола), синий свет
  // экрана (экран — за камерой), кружка в руке; на стене рамка с пасхалкой kinoplot.film; на «сняли» (3.77) — вспышка экрана,
  // на «молча» (5.83) — медленно опускает кружку на колено. Камера Б — отъезд z 1.22 → 1.0.
  book(t, T) {
    const b = dissolve(t, at(3.35), 0.55);
    let A = '', Bs = '';
    if (b < 1) {
      const open = io(clamp((t - at(0.35)) / 0.6)), dx = lerp(40, -40, io(clamp(t / 3.6)));
      A += `<rect x="-600" y="-600" width="2280" height="3120" fill="#140e0a"/>` + glow(260, 500, 1100, '#ffc070', 0.45);
      A += `<path d="M-300,980 L1380,980 L1380,2400 L-300,2400 Z" fill="${V('#6a4426', 0.2, 0.45)}"/>`;
      for (let i = 0; i < 8; i++) A += `<path d="M-300,${1000 + i * 70} L1380,${1010 + i * 70}" stroke="#4a2c16" stroke-width="3" opacity="0.6"/>`;
      // лампа сверху-слева
      A += `<path d="M120,600 L80,980" stroke="#2a2a26" stroke-width="12"/><path d="M40,560 L220,560 L180,640 L80,640 Z" fill="#2a4030"/>` + glow(130, 660, 300, '#ffd890', 0.6);
      // книга: нижний блок страниц + обложка (поворот вокруг корешка слева при открытии)
      const bx = 500, by = 1150;
      A += `<g transform="translate(${bx} ${by}) rotate(-6)" filter="url(#soft)"><rect x="-190" y="-120" width="380" height="250" rx="6" fill="#ede2c4"/>`;
      if (open > 0) {
        for (let i = 0; i < 4; i++) { const pk = clamp(((t - at(0.6)) * 1.4 - i * 0.35)), ang = pk * 180; if (pk > 0 && pk < 1) A += `<path d="M0,-118 Q${190 * Math.cos(ang * Math.PI / 180)},-130 ${190 * Math.cos(ang * Math.PI / 180)},-118 L${190 * Math.cos(ang * Math.PI / 180)},126 Q${100 * Math.cos(ang * Math.PI / 180)},120 0,126 Z" fill="#f6ecd4" stroke="#c8b890" stroke-width="2"/>`; }
        A += `<path d="M0,-118 L0,128" stroke="#a89870" stroke-width="3"/>`;
        for (let i = 0; i < 9; i++) A += `<path d="M${20},${-90 + i * 24} L${170},${-90 + i * 24}" stroke="#8a7a60" stroke-width="3" opacity="0.5"/><path d="M${-170},${-90 + i * 24} L${-20},${-90 + i * 24}" stroke="#8a7a60" stroke-width="3" opacity="0.5"/>`;
      }
      const cw = 380 * Math.cos(open * Math.PI);
      A += `<g transform="translate(-190 0) scale(${(cw / 380).toFixed(3)} 1) translate(190 0)"><rect x="-190" y="-124" width="380" height="256" rx="8" fill="${open < 0.5 ? V('#7a2a22', 0.15, 0.3) : '#5a1e18'}" stroke="#3a120e" stroke-width="5"/>`;
      if (open < 0.5) A += `<rect x="-150" y="-92" width="300" height="190" fill="none" stroke="#d8b878" stroke-width="3"/>` + txt(0, -30, 'IM WESTEN', 34, '#e8c888', 1, 0, 800) + txt(0, 10, 'NICHTS NEUES', 30, '#e8c888', 1, 0, 800) + txt(0, 70, '1929', 26, '#d8b878', 1, 0, 600);
      A += `</g></g>`;
      // каска и чернильница
      A += `<g filter="url(#soft)"><path d="M720,1260 Q720,1100 860,1090 Q1000,1100 1000,1260 L1040,1290 L680,1290 Z" fill="${V('#4a5046', 0.25, 0.35)}"/><circle cx="745" cy="1180" r="12" fill="#2a2e28"/></g>`;
      A += `<rect x="330" y="960" width="70" height="56" rx="10" fill="#1a1a22"/><path d="M365,960 L400,890" stroke="#e8e0d0" stroke-width="6"/>`;
      A = `<g transform="translate(${dx} 0)">${A}</g>` + grade('#ffb070', 0.18);
    }
    if (b > 0) {
      const tb = t - at(3.35), z = lerp(1.22, 1.0, io(clamp(tb / 3.2)));
      const flash = Math.max(0, 1 - Math.abs(t - at(3.8)) * 3), lower = io(clamp((t - at(5.7)) / 1.0));
      const fl = 0.55 + 0.1 * wave(t, 1.7) + 0.06 * wave(t, 4.3) + 0.4 * flash;
      let s = `<rect x="-600" y="-600" width="2280" height="3120" fill="#0a0d14"/>`;
      s += `<rect x="-600" y="300" width="2280" height="1200" fill="${V('#1a2230', 0.1, 0.3)}"/><rect x="-600" y="1500" width="2280" height="900" fill="${V('#141820', 0.05, 0.3)}"/>`;
      // рамка с пасхалкой на стене
      s += `<rect x="760" y="820" width="180" height="230" fill="#20283a" stroke="#3a4050" stroke-width="10"/>` + txt(850, 945, 'kinoplot.film', 20, '#8aa0c0', 0.55, -2, 600, 'Manrope, sans-serif', 0);
      s += `<rect x="140" y="760" width="160" height="300" fill="#141a26"/>`;
      // диван
      s += `<rect x="150" y="1180" width="780" height="260" rx="40" fill="${V('#3a3a4a', 0.15, 0.3)}"/><rect x="110" y="1260" width="100" height="280" rx="30" fill="${V('#34344a', 0.15, 0.3)}"/><rect x="870" y="1260" width="100" height="280" rx="30" fill="${V('#34344a', 0.15, 0.3)}"/><rect x="190" y="1400" width="700" height="130" rx="20" fill="${V('#3e3e50', 0.2, 0.3)}"/><rect x="200" y="1530" width="20" height="60" fill="#1a1a22"/><rect x="860" y="1530" width="20" height="60" fill="#1a1a22"/>`;
      // зритель
      const vx = 540, vy = 1430, vs = 1.0, V0 = { shirt: '#4a5a6a', pants: '#2a3040', skin: '#e0b494', hair: '#3a2a20', iris: '#3a2a1a', beard: false, frown: 0.25 };
      const vg = geo(vx, vy, vs, { pose: 'sit' });
      const mug = (hx, hy) => `<rect x="${hx - 26}" y="${hy - 56}" width="52" height="64" rx="8" fill="#d8d4c8"/><path d="M${hx + 26},${hy - 44} q26,4 0,34" stroke="#d8d4c8" stroke-width="8" fill="none"/>`;
      s += person(vx, vy, vs, { ...V0, pose: 'sit', sitLegs: true, shin: 150, hideArm: 'both', look: 0, blink: false, closed: false });
      s += `<g filter="url(#soft)">` + arm(vx, vy, vs, { ...V0, pose: 'sit' }, -1, [vx - 70, vg.sy + 190]) + arm(vx, vy, vs, { ...V0, pose: 'sit' }, 1, [lerp(vx + 70, vx + 60, lower), lerp(vg.sy + 60, vg.sy + 200, lower)], mug) + `</g>`;
      // синий свет экрана (из-за камеры)
      s += glow(540, 1050, 900, '#7ab0ff', 0.35 * fl) + `<rect x="-600" y="-600" width="2280" height="3120" fill="#5a8ad8" opacity="${0.08 * fl}" style="mix-blend-mode:screen"/>`;
      Bs = `<g opacity="${b}" transform="translate(540 1100) scale(${z}) translate(-540 -1100)">${s}</g>`;
    }
    return { cam: { z: 1, x: 0, y: 0 }, els: [A, Bs, topShade(740, 0.5)] };
  },

  // 8. Общий, нижний ракурс. Пустой склад на холодном рассвете.
  // Схема: задняя стена (y 300–1300) с высоким окном справа-вверху (x 720–960, y 380–760), луч из окна по диагонали к кителю;
  // пол от y 1300; в центре на крюке (540, 770) висит китель со штопкой (y 790–1240), покачивается; очередь новобранцев-силуэтов
  // уходит в глубину влево (от x 300 к 60, всё мельче); первый в очереди — мальчишка с лицом (x 830, ноги 1680, s 0.98), смотрит на форму.
  // t=0 китель покачивается, пылинки в луче; «вопрос» (1.13) — луч ярче, штопка в свете; «следующим» (3.13) — рука мальчишки
  // тянется и берётся за рукав. Камера: медленный кран вверх + наезд к штопке (z 1.0 → 1.12).
  hook(t, T) {
    const k = io(clamp(t / T)), beam = 0.5 + 0.5 * io(clamp((t - at(1.0)) / 0.8)), reach = io(clamp((t - at(2.9)) / 0.7));
    let g = `<rect x="-600" y="-600" width="2280" height="3120" fill="#1a1e24"/>`;
    g += `<rect x="-600" y="250" width="2280" height="1060" fill="${V('#3a3e44', 0.05, 0.3)}"/>`;
    for (let i = 0; i < 14; i++) g += `<path d="M${-600 + i * 170},250 L${-600 + i * 170},1310" stroke="#2a2e34" stroke-width="5"/>`;
    // окно
    g += `<rect x="720" y="380" width="240" height="380" fill="${V('#c8d4e0', 0.2, 0.1)}"/><path d="M840,380 L840,760 M720,570 L960,570" stroke="#2a2e34" stroke-width="12"/><rect x="720" y="380" width="240" height="380" fill="none" stroke="#2a2e34" stroke-width="16"/>`;
    // пол
    g += `<rect x="-600" y="1300" width="2280" height="1200" fill="${V('#2e2a26', 0.08, 0.3)}"/>`;
    for (let i = 0; i < 10; i++) g += `<path d="M540,1300 L${-1000 + i * 290},2400" stroke="#24201c" stroke-width="4"/>`;
    // очередь силуэтов в глубину
    for (let i = 6; i >= 0; i--) { const q = Math.pow(0.8, i), x = lerp(120, 380, q), y = lerp(1330, 1650, q), s = lerp(0.3, 0.75, q); g += `<g filter="url(#blur4)" opacity="${0.5 + 0.4 * q}">${figure(x, y, s, { ...BOYS[i % 3], sil: '#0e1014', helmet: HELM, L: down(x, y, s, BOYS[i % 3], -1), R: down(x, y, s, BOYS[i % 3], 1) })}</g>`; }
    // луч
    g += `<path d="M720,400 L960,400 L${700 + 260},1300 L${330},1300 Z" fill="${grad([[0, '#e8f0ff', 0.32 * beam], [1, '#e8f0ff', 0.04]])}" filter="url(#blur8)"/>`;
    g += `<g opacity="${beam}">${dust(t, 40, '#f4f8ff', 500, 1300)}</g>`;
    // крюк и китель
    const sw = wave(t, 0.4) * 3 + reach * 4;
    g += `<rect x="500" y="740" width="80" height="20" rx="4" fill="#4a4a48"/><path d="M540,760 q0,24 -14,30" stroke="#6a6a68" stroke-width="7" fill="none"/>`;
    g += `<g transform="rotate(${sw} 540 770)">` + tunic(540, 800, 0.9, { darn: 1, c: FG }) + glow(540 + 63, 908, 120, '#f4f8ff', 0.4 * beam) + `</g>`;
    // мальчишка — следующий
    const bx = 840, by = 1690, bs = 0.98, bg = geo(bx, by, bs, BOYS[2]);
    const sleeveEnd = [672, 1176]; // правый нижний угол полы кителя
    g += boy(2, bx, by, bs, { look: -0.9, lookUp: 0.6, frown: -0.2, worried: true, blink: blink(t, 0.6) && reach < 0.1, noPouch: true, shirt: '#6a5a4a', pants: '#3a3430', uni: false,
      R: down(bx, by, bs, BOYS[2], 1), L: reach > 0 ? [lerp(bx - 110, sleeveEnd[0] + 10, reach), lerp(bg.sy + 210, sleeveEnd[1], reach)] : down(bx, by, bs, BOYS[2], -1) });
    g += glow(bx - 120, bg.headY, 300, '#d8e4ff', 0.25 * beam);
    const cam = camTo(lerp(1.0, 1.12, k), lerp(540, 600, k), lerp(1060, 1000, k), 540, lerp(1060, 1080, k));
    return { cam, els: [g, grade('#9ab0d0', 0.2), topShade(740, 0.5)] };
  },
};

run(shots);
