// «Братья по оружию» (Band of Brothers, HBO, 2001) — 8 сцен в 2D-векторе. Имя плана = set сцены в videos/band-of-brothers/script.json.
// Режиссура — videos/band-of-brothers/storyboard.md: у каждой сцены свой план, ракурс и движение камеры, события — на словах озвучки.
// Уинтерс — рыжие брови и виски, веснушки, гладко выбрит; каска с сеткой и белой «пикой» 506-го полка (примета во всех сценах).
// Зона текста y≈290–700 — лица ниже 720; ниже 1500 — только земля; правые ~150 px — без главного.
import { run, person, setProportions, V, R, grad, glow, rnd, reseed, shade, lerp, ease, clamp, wave } from './core.js';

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
const label = (x, y, txt, size, c, op, rot = 0, font = 'Montserrat, Manrope, sans-serif', weight = 700) => `<text x="${x}" y="${y}" font-family="${font}" font-weight="${weight}" font-size="${size}" letter-spacing="2" fill="${c}" opacity="${op}" text-anchor="middle"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}>${txt}</text>`;

// ---------- персонажи ----------
const KHAKI = '#8c8060', OLIVE = '#6e6a44', HELM = '#596040';
const WIN = { shirt: KHAKI, pants: '#77704f', skin: '#f2c6a6', hair: '#c4622c', iris: '#5a7a8a', beard: false, helmet: HELM, uni: true, winters: true, frown: 0.1 };
const MEN = [
  { shirt: KHAKI, pants: '#77704f', skin: '#d9a07a', hair: '#2a1c14', iris: '#3a2414', beard: false, helmet: HELM, uni: true, frown: 0.3 },
  { shirt: '#857a58', pants: '#6f6848', skin: '#e8b892', hair: '#6a4a2a', iris: '#4a5a6a', beard: false, helmet: '#5e6444', uni: true, frown: 0.5 },
  { shirt: '#90845f', pants: '#7a7252', skin: '#c88e66', hair: '#1a1410', iris: '#2a1a10', beard: false, helmet: '#545a3a', uni: true, frown: 0.2 },
  { shirt: KHAKI, pants: '#736c4c', skin: '#efc29e', hair: '#b08a50', iris: '#4a6a7a', beard: false, helmet: HELM, uni: true, frown: 0.4 },
];

function geo(x, y, s, o = {}) {
  const p = { ...PROPS, ...o };
  const hs = s * p.head, hr = 90 * hs;
  const pose = o.pose || 'stand';
  const legH = (pose === 'crouch' ? 90 : pose === 'sit' ? 0 : 210) * p.legs;
  const ty = y - legH * s, top = ty - 210 * s * p.torso;
  return { hs, hr, top, ty, headY: top - hr * 0.8 + (o.nod || 0) * 6 * hs, sy: top + 38 * s };
}
// пика 506-го полка — белая «пиковая масть» на боку каски
const spade = (cx, cy, r) => `<path d="M${cx},${cy - r} C${cx + r * 0.2},${cy - r * 0.5} ${cx + r},${cy - r * 0.1} ${cx + r * 0.75},${cy + r * 0.45} C${cx + r * 0.5},${cy + r * 0.8} ${cx + r * 0.1},${cy + r * 0.55} ${cx + r * 0.05},${cy + r * 0.35} L${cx + r * 0.25},${cy + r} L${cx - r * 0.25},${cy + r} L${cx - r * 0.05},${cy + r * 0.35} C${cx - r * 0.1},${cy + r * 0.55} ${cx - r * 0.5},${cy + r * 0.8} ${cx - r * 0.75},${cy + r * 0.45} C${cx - r},${cy - r * 0.1} ${cx - r * 0.2},${cy - r * 0.5} ${cx},${cy - r} Z" fill="#f4f2ea"/>`;
// форма M42: воротник, накладные карманы, лямки подвесной системы, ремень; спереди — сетка на каске, пика, рыжие виски у Уинтерса
function dress(x, y, s, o) {
  const { hs, hr, top, ty, headY } = geo(x, y, s, o);
  let b = '', front = '';
  if (o.uni) {
    const dk = shade(o.shirt, -0.35);
    b += `<path d="M${x - 50 * s},${top - 4 * s} L${x},${top + 60 * s} L${x + 50 * s},${top - 4 * s} L${x + 30 * s},${top - 14 * s} L${x},${top + 30 * s} L${x - 30 * s},${top - 14 * s} Z" fill="${shade(o.shirt, -0.12)}" stroke="${dk}" stroke-width="${2 * s}"/>`;
    [-1, 1].forEach((sd) => {
      b += `<rect x="${x + sd * 52 * s - 26 * s}" y="${top + 62 * s}" width="${52 * s}" height="${50 * s}" rx="${6 * s}" fill="${shade(o.shirt, 0.06)}" stroke="${dk}" stroke-width="${2 * s}"/><path d="M${x + sd * 52 * s - 26 * s},${top + 74 * s} L${x + sd * 52 * s + 26 * s},${top + 74 * s}" stroke="${dk}" stroke-width="${2 * s}"/>`;
      b += `<rect x="${x + sd * 56 * s - 30 * s}" y="${ty - 96 * s}" width="${60 * s}" height="${64 * s}" rx="${7 * s}" fill="${shade(o.shirt, 0.04)}" stroke="${dk}" stroke-width="${2 * s}"/>`;
      b += `<path d="M${x + sd * 74 * s},${top + 4 * s} L${x + sd * 40 * s},${ty - 30 * s}" stroke="${shade(OLIVE, -0.15)}" stroke-width="${12 * s}"/>`; // лямки
    });
    b += `<rect x="${x - 98 * s}" y="${ty - 30 * s}" width="${196 * s}" height="${22 * s}" fill="${V('#5e5a3a', 0.15, 0.2)}"/><rect x="${x - 14 * s}" y="${ty - 32 * s}" width="${28 * s}" height="${26 * s}" rx="${3 * s}" fill="#a89a6a"/>`;
    for (let k = 0; k < 4; k++) b += `<circle cx="${x}" cy="${top + (78 + k * 40) * s}" r="${4 * s}" fill="${dk}"/>`;
  }
  if (o.helmet && !o.noHelmet) {
    // сетка на каске
    for (let k = -3; k <= 3; k++) front += `<path d="M${x + k * hr * 0.3},${headY - hr * 1.3} L${x + k * hr * 0.3 + hr * 0.35},${headY - 8 * hs}" stroke="${shade(o.helmet, -0.35)}" stroke-width="${2.2 * hs}" opacity="0.7"/><path d="M${x + k * hr * 0.3},${headY - hr * 1.3} L${x + k * hr * 0.3 - hr * 0.35},${headY - 8 * hs}" stroke="${shade(o.helmet, -0.35)}" stroke-width="${2.2 * hs}" opacity="0.7"/>`;
    front += `<rect x="${x - 26 * hs}" y="${headY - hr * 1.17}" width="${52 * hs}" height="${30 * hs}" fill="${shade(o.helmet, 0.12)}"/>`; // закрыть кокарду ядра
    front += spade(x + hr * 0.72, headY - hr * 0.72, hr * 0.2);
    if (o.winters) {
      front += `<path d="M${x - hr * 1.0},${headY - 6 * hs} Q${x - hr * 0.96},${headY + hr * 0.35} ${x - hr * 0.86},${headY + hr * 0.3} L${x - hr * 0.88},${headY - 6 * hs} Z" fill="${o.hair}"/><path d="M${x + hr * 1.0},${headY - 6 * hs} Q${x + hr * 0.96},${headY + hr * 0.35} ${x + hr * 0.86},${headY + hr * 0.3} L${x + hr * 0.88},${headY - 6 * hs} Z" fill="${o.hair}"/>`;
      reseed(91); for (let k = 0; k < 14; k++) front += `<circle cx="${x + (rnd() - 0.5) * hr * 1.1}" cy="${headY + hr * (0.12 + rnd() * 0.25)}" r="${(1.6 + rnd() * 1.6) * hs}" fill="#b8704a" opacity="0.45"/>`;
    }
  }
  if (o.camo) front += `<path d="M${x - hr * 0.6},${headY + hr * 0.2} L${x - hr * 0.2},${headY + hr * 0.1} M${x + hr * 0.25},${headY + hr * 0.15} L${x + hr * 0.6},${headY + hr * 0.25}" stroke="#2a2a1a" stroke-width="${7 * hs}" stroke-linecap="round" opacity="0.55"/>`;
  return { b, front };
}
// руки: двухзвенные, с обводкой, без растяжения («Операция „Фортуна“», «Кунг-фу жеребец»)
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
  const sleeve = o.sleeve || o.shirt, w = 50 * s * sl;
  const line = `M${Sx},${Sy} L${Ex},${Ey} L${Hx},${Hy}`;
  const cx = Hx + (Ex - Hx) * 0.2, cy = Hy + (Ey - Hy) * 0.2, cx2 = Hx + (Ex - Hx) * 0.1, cy2 = Hy + (Ey - Hy) * 0.1;
  let g = `<path d="${line}" stroke="${shade(sleeve, -0.5)}" stroke-width="${w + 7}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  g += `<path d="${line}" stroke="${shade(sleeve, 0.06)}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  g += `<path d="M${Sx + (Ex - Sx) * 0.15},${Sy + (Ey - Sy) * 0.15 - 6 * s} L${Ex},${Ey - 6 * s}" stroke="${shade(sleeve, 0.25)}" stroke-width="${w * 0.25}" fill="none" stroke-linecap="round" opacity="0.5"/>`;
  g += `<path d="M${cx},${cy} L${cx2},${cy2}" stroke="${shade(sleeve, -0.2)}" stroke-width="${w * 0.86}" stroke-linecap="butt"/>`;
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
// винтовка M1 за спиной (рисуется до фигуры): ствол торчит над левым плечом
function slungRifle(x, y, s, o) {
  const { top } = geo(x, y, s, o);
  return `<g transform="rotate(-14 ${x - 60 * s} ${top})"><rect x="${x - 76 * s}" y="${top - 120 * s}" width="${16 * s}" height="${330 * s}" rx="${5 * s}" fill="#2a2620"/><rect x="${x - 82 * s}" y="${top + 60 * s}" width="${28 * s}" height="${170 * s}" rx="${9 * s}" fill="${V('#6a4428', 0.2, 0.3)}"/></g>`;
}
function figure(x, y, s, o) {
  const { b, front } = dress(x, y, s, o);
  const body = person(x, y, s, { ...o, overlay: b, hideArm: 'both' });
  const arms = (o.noL ? '' : arm(x, y, s, o, -1, o.L, o.LH)) + (o.noR ? '' : arm(x, y, s, o, 1, o.R, o.RH));
  let g = (o.rifle ? slungRifle(x, y, s, o) : '') + body + (front ? `<g>${front}</g>` : '') + `<g filter="url(#soft)">${arms}</g>`;
  const tr = [o.lean ? `rotate(${o.lean} ${x} ${y})` : '', o.rot ? `rotate(${o.rot} ${o.rx ?? x} ${o.ry ?? y})` : ''].filter(Boolean).join(' ');
  return tr ? `<g transform="${tr}">${g}</g>` : g;
}
const winters = (x, y, s, o = {}) => figure(x, y, s, { ...WIN, ...o });
const man = (i, x, y, s, o = {}) => figure(x, y, s, { ...MEN[i % MEN.length], ...o });
const down = (x, y, s, o, side) => { const g = geo(x, y, s, o); return [x + side * 110 * s, g.sy + 210 * s]; };

// ---------- фото-стикеры (Уинтерс в роли, без имени) ----------
const IMG = {}, SIZE = {};
for (const k of ['w18', 'w27']) {
  try {
    const b = await (await fetch(`/public/assets/band-of-brothers/${k}-cut.png`)).blob();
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
  w18: stk('w18', 255, 1190, 300, 3.03, -4), // сц. 2, «Дик Уинтерс»
  w27: stk('w27', 815, 930, 330, 2.0, 4),    // сц. 5, «ему решать»
};

// ---------- окружение ----------
function sky(c0, c1, c2) { return `<rect x="-600" y="-600" width="2280" height="3120" fill="${grad([[0, c0], [0.55, c1], [1, c2]])}"/>`; }
function clouds(t, y, c, op, n = 8, drift = 10, seed = 5, w = 1500) {
  reseed(seed); let g = '';
  for (let i = 0; i < n; i++) { const cx = ((rnd() * (w + 400) + t * drift * (0.6 + rnd())) % (w + 600)) - 500, cy = y + rnd() * 260, r = 90 + rnd() * 130; g += `<g opacity="${op * (0.6 + rnd() * 0.4)}" filter="url(#blur8)"><ellipse cx="${cx}" cy="${cy}" rx="${r * 1.8}" ry="${r * 0.42}" fill="${c}"/><ellipse cx="${cx + r * 0.4}" cy="${cy - r * 0.2}" rx="${r}" ry="${r * 0.4}" fill="${c}"/></g>`; }
  return g;
}
// живая изгородь бокажа: плотная масса листвы на земляном валу; y — низ вала
function hedge(x0, x1, y, h, c, t = 0, seed = 7, op = 1) {
  reseed(seed);
  let g = `<path d="M${x0},${y} L${x0},${y - h * 0.25} L${x1},${y - h * 0.25} L${x1},${y} Z" fill="${shade(c, -0.45)}"/>`;
  const n = Math.max(4, Math.round((x1 - x0) / (h * 0.45)));
  for (let i = 0; i < n; i++) {
    const cx = x0 + (i + 0.5) * (x1 - x0) / n + (rnd() - 0.5) * 30, r = h * (0.35 + rnd() * 0.25), cy = y - h * 0.45 - rnd() * h * 0.3 + wave(t, 0.2, i) * 2;
    g += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${R(shade(c, (rnd() - 0.5) * 0.2), 0.2, 0.35)}"/>`;
  }
  for (let i = 0; i < n * 3; i++) { const cx = x0 + rnd() * (x1 - x0), cy = y - h * (0.3 + rnd() * 0.7); g += `<circle cx="${cx}" cy="${cy}" r="${h * 0.05}" fill="${shade(c, 0.25)}" opacity="0.5"/>`; }
  return `<g opacity="${op}">${g}</g>`;
}
function tree(x, y, s, c, kind = 'leaf', t = 0) {
  let g = `<path d="M${x - 10 * s},${y} L${x - 5 * s},${y - 260 * s} L${x + 5 * s},${y - 260 * s} L${x + 10 * s},${y} Z" fill="${shade(c, -0.55)}"/>`;
  if (kind === 'leaf') { reseed(Math.round(x)); for (let i = 0; i < 6; i++) g += `<circle cx="${x + (rnd() - 0.5) * 140 * s + wave(t, 0.2, i) * 3}" cy="${y - (260 + rnd() * 120) * s}" r="${(60 + rnd() * 40) * s}" fill="${R(c, 0.2, 0.3)}"/>`; }
  if (kind === 'bare') g += `<path d="M${x},${y - 200 * s} L${x - 70 * s},${y - 330 * s} M${x},${y - 230 * s} L${x + 80 * s},${y - 350 * s} M${x - 30 * s},${y - 280 * s} L${x - 40 * s},${y - 380 * s} M${x + 40 * s},${y - 300 * s} L${x + 30 * s},${y - 400 * s}" stroke="${shade(c, -0.55)}" stroke-width="${8 * s}" stroke-linecap="round"/>`;
  if (kind === 'pine') for (let k = 0; k < 4; k++) g += `<path d="M${x - (110 - k * 22) * s},${y - (150 + k * 70) * s} L${x},${y - (300 + k * 70) * s} L${x + (110 - k * 22) * s},${y - (150 + k * 70) * s} Z" fill="${V(c, 0.15, 0.25)}"/><path d="M${x - (90 - k * 20) * s},${y - (160 + k * 70) * s} L${x},${y - (250 + k * 70) * s} L${x + (90 - k * 20) * s},${y - (160 + k * 70) * s}" stroke="#f4f6fa" stroke-width="${10 * s}" fill="none" opacity="${kind === 'pine' ? 0.8 : 0}"/>`;
  return g;
}
// «Дакота» C-47 силуэтом (вид снизу-сбоку), летит вправо
function dakota(x, y, s, c = '#2a3448', fire = 0, t = 0) {
  let g = `<g transform="translate(${x} ${y}) scale(${s})" stroke="#8a9ac0" stroke-width="3" stroke-opacity="0.6">`;
  g += `<path d="M-260,0 Q-250,-30 -160,-34 L200,-30 Q270,-24 290,0 Q270,24 200,26 L-160,30 Q-250,28 -260,0 Z" fill="${c}"/>`;
  g += `<path d="M-40,-10 L-120,-250 L-60,-250 L60,-8 Z M-40,10 L-120,250 L-60,250 L60,8 Z" fill="${c}"/>`;
  g += `<path d="M-230,-6 L-290,-90 L-250,-90 L-200,-6 Z M-230,6 L-290,90 L-250,90 L-200,6 Z" fill="${c}"/>`;
  g += `<ellipse cx="-30" cy="-120" rx="70" ry="22" fill="${c}"/><ellipse cx="-30" cy="120" rx="70" ry="22" fill="${c}"/>`;
  g += `<circle cx="40" cy="-120" r="6" fill="#ff6a4a" opacity="0.7"/><circle cx="40" cy="120" r="6" fill="#6aff8a" opacity="0.7"/>`;
  if (fire > 0) g += glow(-30, -120, 160 * fire, '#ff7a20', 0.9) + `<path d="M-60,-120 Q-160,${-140 + wave(t, 3) * 10} -260,-110 Q-160,-100 -60,-110 Z" fill="#ffb040" opacity="${fire}"/>`;
  return g + '</g>';
}
function flak(t, x, y, k, s = 1) { // разрыв зенитного снаряда: вспышка → чёрное облачко
  if (k < 0 || k > 1.6) return '';
  const fl = k < 0.15 ? k / 0.15 : Math.max(0, 1 - (k - 0.15) * 3);
  return glow(x, y, 160 * s, '#ffb050', 0.9 * fl) + `<g filter="url(#blur4)"><circle cx="${x}" cy="${y}" r="${(30 + k * 40) * s}" fill="#14161a" opacity="${0.85 * (1 - k / 1.6)}"/><circle cx="${x + 26 * s}" cy="${y - 14 * s}" r="${(22 + k * 30) * s}" fill="#1c1e22" opacity="${0.7 * (1 - k / 1.6)}"/></g>`;
}
function tracers(t, x0, y0, n = 4, ang = -70, seed = 3, c = '#ffcf6a') { // очереди трассеров снизу вверх
  reseed(seed); let g = '';
  for (let i = 0; i < n; i++) {
    const a = (ang + (rnd() - 0.5) * 30) * Math.PI / 180, ox = x0 + (rnd() - 0.5) * 500, ph = rnd();
    for (let j = 0; j < 5; j++) {
      const k = ((t * 0.9 + ph + j * 0.08) % 1), d = k * 1500;
      const x = ox + Math.cos(a) * d, y = y0 + Math.sin(a) * d;
      g += `<path d="M${x},${y} L${x + Math.cos(a) * 46},${y + Math.sin(a) * 46}" stroke="${c}" stroke-width="5" stroke-linecap="round" opacity="${0.9 * (1 - k)}"/>`;
    }
  }
  return `<g>${g}</g>` + `<g filter="url(#blur4)" opacity="0.6">${g}</g>`;
}
function puff(x, y, k, s = 1, c = '#8a8a86') { // дым выстрела
  if (k < 0 || k > 2.5) return '';
  let g = '';
  for (let i = 0; i < 4; i++) g += `<circle cx="${x + i * 26 * s + k * 50 * s}" cy="${y - i * 12 * s - k * 60 * s}" r="${(26 + k * 40 + i * 8) * s}" fill="${c}" opacity="${0.6 * (1 - k / 2.5)}"/>`;
  return `<g filter="url(#blur4)">${g}</g>`;
}
// 105-мм гаубица в профиль, ствол вверх-влево (к морю); k — время после выстрела
function howitzer(x, y, s, k) {
  const rec = k > 0 && k < 0.6 ? Math.sin(k / 0.6 * Math.PI) * 28 : 0;
  let g = `<g transform="translate(${x} ${y}) scale(${s})">`;
  g += `<path d="M10,-40 L190,10 L182,24 L0,-22 Z" fill="#2c2e26"/>`; // станины
  g += `<g transform="translate(${rec * 0.9} ${rec * 0.4}) rotate(-24)"><rect x="-230" y="-78" width="250" height="22" rx="6" fill="${V('#4a4c3e', 0.2, 0.3)}"/><rect x="-40" y="-92" width="110" height="46" rx="8" fill="#3c3e32"/></g>`;
  g += `<path d="M-60,-130 L40,-118 L46,-20 L-52,-30 Z" fill="${V('#55574a', 0.2, 0.3)}"/>`; // щит
  g += `<circle cx="0" cy="-12" r="44" fill="#1c1c18"/><circle cx="0" cy="-12" r="22" fill="#4a4c40"/>`;
  if (k > 0 && k < 0.35) g += glow(-215, -175, 150, '#ffd27a', 1 - k / 0.35) + `<path d="M-215,-175 L-300,-215 L-250,-160 L-320,-150 L-230,-140 Z" fill="#fff0b0" opacity="${1 - k / 0.35}"/>`;
  return g + '</g>' + puff(x - 215 * s, y - 175 * s, k - 0.05, s * 1.4);
}
function german(x, y, s, c = '#3a3e3a', pose = 0) { // силуэт немецкого артиллериста в каске-«угольнике»
  return `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><rect x="-16" y="-120" width="32" height="70" rx="10"/><path d="M-14,-52 L-20,0 L-6,0 L0,-40 L6,0 L20,0 L14,-52 Z"/><circle cx="0" cy="-136" r="15"/><path d="M-22,-138 Q0,-166 22,-138 L26,-128 L-26,-128 Z"/><path d="M-14,-110 L${-40 + pose * 20},${-70 - pose * 30}" stroke="${c}" stroke-width="12" stroke-linecap="round"/><path d="M14,-110 L${36 - pose * 10},-74" stroke="${c}" stroke-width="12" stroke-linecap="round"/></g>`;
}
// маленький силуэт идущего/бегущего солдата (сц. 5Б, 7): ноги и руки маятником
function walker(x, y, s, t, o = {}) {
  const sp = o.run ? 2.4 : 1.3, ph = t * sp * Math.PI * 2 + (o.ph || 0), sw = Math.sin(ph) * (o.run ? 34 : 20);
  const c = o.c || '#141418', shirt = o.shirt || c, lean = o.run ? 10 : 2;
  const r = (d) => d * Math.PI / 180;
  const leg = (a) => { const kx = Math.sin(r(a)) * 70, ky = -80 + Math.cos(r(a)) * 70, fx = kx + Math.sin(r(a - Math.abs(a) * 0.6)) * 72, fy = Math.min(0, ky + 74); return `<path d="M0,-150 L${kx},${ky} L${fx},${fy}" stroke="${o.pants || c}" stroke-width="22" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; };
  const armp = (a) => `<path d="M0,-250 L${Math.sin(r(a)) * 60},${-250 + Math.cos(r(a)) * 60} L${Math.sin(r(a * 1.4 + 20)) * 110},${-250 + Math.cos(r(a * 1.4 + 20)) * 108}" stroke="${shirt}" stroke-width="18" fill="none" stroke-linecap="round"/>`;
  let g = leg(-sw) + armp(sw) + `<path d="M-30,-272 L30,-272 L24,-150 L-24,-150 Z" fill="${shirt}"/>` + (o.pack ? `<rect x="-52" y="-262" width="30" height="70" rx="8" fill="${c}"/>` : '') + leg(sw) + armp(-sw);
  g += o.helmet !== false ? `<circle cx="4" cy="-298" r="24" fill="${o.skinC || c}"/><path d="M-26,-298 Q0,-342 30,-298 Z" fill="${c}"/>` : `<circle cx="4" cy="-298" r="24" fill="${o.skinC || c}"/>`;
  if (o.hairC) g += `<path d="M-22,-306 Q2,-334 30,-304 Q6,-316 -22,-306 Z" fill="${o.hairC}"/>`;
  if (o.rifle) g += `<path d="M-18,-180 L30,-330" stroke="${c}" stroke-width="7"/>`;
  return `<g transform="translate(${x} ${y + Math.abs(Math.cos(ph)) * -6 * s}) scale(${s}) rotate(${lean})">${g}</g>`;
}

// ================= ПЛАНЫ =================
const shots = {
  // 1. ХУК. Средний → крупный, чуть снизу. Салон «Дакоты» вдоль, точка схода в хвосте (580, 900).
  // Схема (от дальнего к ближнему): торец салона (тёмный), шпангоуты-арки, трос над головами y≈820; правый борт — лавка, 3 десантника сидят
  // (x 700/800/900, сиденье y 1300/1340/1390, ноги до пола); левый борт — открытая дверь x 70–300, y 760–1330 (ночь, вспышки зениток);
  // Уинтерс стоит у двери (x 440, ноги 1490, s 1.0), правой рукой держит карабин вытяжного фала на тросе.
  // t=0 вспышка зенитки освещает лицо; «ротой» (2.63) — поворачивает голову от двери к нам; «врага» (3.20) — лампа красная → зелёная,
  // десантники поднимают руки к тросу. Камера: наезд z 1.0 → 1.28 к лицу.
  plane(t, T) {
    const k = io(clamp(t / T)), green = clamp((t - at(3.2)) / 0.15), turn = io(clamp((t - at(2.5)) / 0.5));
    const flash = Math.max(0, 1 - Math.abs(t - 0.25) * 2.2) + Math.max(0, 1 - Math.abs(t - 1.9) * 3) * 0.7 + Math.max(0, 1 - Math.abs(t - 3.0) * 3) * 0.6;
    const lamp = green > 0.5 ? '#40ff70' : '#ff3a2a';
    let g = `<rect x="-600" y="-600" width="2280" height="3120" fill="#0c0d0c"/>`;
    // салон: пол, потолок, борта сходятся к хвосту
    g += `<path d="M-200,1520 L1280,1520 L700,960 L460,960 Z" fill="${V('#3a3626', 0.12, 0.5)}"/>`;
    g += `<path d="M-200,600 L1280,600 L700,860 L460,860 Z" fill="${V('#2a2c22', -0.1, 0.2)}"/>`;
    g += `<path d="M-200,600 L460,860 L460,960 L-200,1520 Z" fill="${V('#3c4030', 0.1, 0.4)}"/><path d="M1280,600 L700,860 L700,960 L1280,1520 Z" fill="${V('#3a3e2e', 0.1, 0.45)}"/>`;
    g += `<rect x="460" y="860" width="240" height="100" fill="#141510"/>`;
    for (let i = 0; i < 6; i++) { const q = Math.pow(0.72, i), x0 = lerp(580, -200, q), x1 = lerp(580, 1360, q), y0 = lerp(910, 600, q), y1 = lerp(910, 1520, q); g += `<path d="M${x0},${y1} L${x0},${y0 + 40 * q} Q${580},${y0 - 90 * q} ${x1},${y0 + 40 * q} L${x1},${y1}" stroke="#4a4e3a" stroke-width="${16 * q}" fill="none" opacity="0.8"/>`; }
    // трос и фалы
    g += `<path d="M-100,800 L580,885" stroke="#9a9a8a" stroke-width="5"/><path d="M1180,800 L580,885" stroke="#9a9a8a" stroke-width="5" opacity="0.6"/>`;
    // иллюминаторы правого борта
    [[1010, 760], [860, 800], [760, 828]].forEach(([x, y], i) => g += `<ellipse cx="${x}" cy="${y}" rx="${30 - i * 7}" ry="${24 - i * 5}" fill="#1a2440"/>` + glow(x, y, 40, '#ffb050', 0.6 * flash));
    // открытая дверь: ночь, зенитки, трассеры
    g += `<defs><clipPath id="door1"><rect x="70" y="760" width="230" height="570" rx="12"/></clipPath></defs>`;
    let night = sky('#060a18', '#0e1a34', '#1a2a40') + tracers(t, 200, 1400, 3, -75, 4);
    night += flak(t, 160, 950, (t - 0.1) / 0.6, 0.8) + flak(t, 250, 1150, (t - 1.75) / 0.6, 0.6) + flak(t, 130, 1220, (t - 2.85) / 0.6, 0.5);
    g += `<g clip-path="url(#door1)">${night}</g><rect x="70" y="760" width="230" height="570" rx="12" fill="none" stroke="#2a2c22" stroke-width="18"/>`;
    // лампа прыжка над дверью
    g += `<rect x="320" y="720" width="60" height="44" rx="8" fill="#1a1a16"/><circle cx="350" cy="742" r="16" fill="${lamp}"/>` + glow(350, 742, 220, lamp, 0.55);
    // десантники на правой лавке (дальний → ближний)
        [[900, 1330, 0.62, 1], [790, 1345, 0.7, 2], [700, 1360, 0.78, 3]].forEach(([x, y, s, i], n) => {
      const up = io(clamp((t - at(3.25) - n * 0.08) / 0.4));
      const gg = geo(x, y, s, { pose: 'sit' });
      g += `<rect x="${x - 90 * s}" y="${y - 10 * s}" width="${200 * s}" height="${24 * s}" fill="${V('#6a6040', 0.2, 0.3)}"/><rect x="${x + 80 * s}" y="${y}" width="${10 * s}" height="${220 * s}" fill="#2a2818"/>`;
      g += man(i, x, y, s, { pose: 'sit', sitLegs: true, shin: 150, look: -1, rifle: false, blink: blink(t, n), nod: wave(t, 0.4, n) * 0.6,
        L: [x - 80 * s, gg.sy + 170 * s], R: [lerp(x + 40 * s, x - 20 * s, up), lerp(gg.sy + 180 * s, gg.headY - 150 * s, up)] });
    });
    // Уинтерс у двери
    const wx = 430, wy = 1580, ws = 1.3, wg = geo(wx, wy, ws, WIN);
    g += winters(wx, wy, ws, { look: lerp(-1, 0.25, turn), lookUp: 0.2, frown: lerp(0.5, 0.1, turn), blink: blink(t, 1.2) && turn > 0.9,
      R: [wx + 60, wg.headY - 150 + wave(t, 0.6) * 4], L: [wx - 70, wg.sy + 250] });
    g += `<path d="M${wx + 60},${wg.headY - 150} L${wx + 120},${840}" stroke="#c8c8b8" stroke-width="5"/>`;
    // свет: вспышка из двери (оранжевая) + лампа
    g += glow(wx - 40, wg.headY, 260, '#ff9040', 0.45 * flash) + glow(wx - 60, wg.headY - 60, 300, lamp, 0.16);
    g += `<rect x="-600" y="1490" width="2280" height="900" fill="#0c0d0a" opacity="0.4"/>`;
    const z = lerp(1.0, 1.3, k), fx = 450, fy = 900;
    return { cam: { z, x: lerp(0, 500 - 540 - z * (fx - 540), k), y: lerp(0, 1040 - 960 - z * (fy - 960), k) }, els: [g, grade(green > 0.5 ? '#40ff70' : '#ff4030', 0.12), topShade(700, 0.5)] };
  },

  // 2. План А (0–2.6): общий, взгляд снизу в ночное небо. Строй из 4 «Дакот» по диагонали (слева-снизу вправо-вверх), трассеры и прожектор
  // снизу; на «сбивают» (0.73) левая машина вспыхивает и уходит вниз со шлейфом. Камера — панорама вниз (tilt).
  // Растворение на «и лейтенант» (2.53) → План Б: нижний ракурс с земли: Уинтерс под куполом (x 650) опускается к нам на фоне луны,
  // внизу линия изгородей; стикер Уинтерса (x 255, y 1190) на «Дик» (3.03). На «главный теперь он» (5.5) — лицо крупнее, смотрит вниз.
  jump(t, T) {
    const cut = dissolve(t, at(2.5), 0.5);
    const A = (() => {
      const hit = clamp((t - at(0.73)) / 0.2), fall = clamp((t - at(0.9)) / 2.2);
      let g = sky('#0a1430', '#1c3058', '#34507a') + clouds(t, 900, '#5a6a90', 0.45, 6, 20, 8);
      g += glow(860, 520, 70, '#e8ecff', 0.6);
      g += `<path d="M300,2000 L180,400 L250,400 Z" fill="#c8d4ff" opacity="0.10"/><path d="M820,2000 L960,500 L1010,520 Z" fill="#c8d4ff" opacity="0.08"/>`;
      g += tracers(t, 540, 2000, 6, -80, 6);
      [[620, 1000, 0.62], [800, 860, 0.52], [930, 760, 0.44]].forEach(([x, y, s], i) => g += dakota(x + t * 30, y - t * 12, s));
      // подбитый самолёт
      const px = 300 + t * 30 + fall * 120, py = 1180 + fall * fall * 420, rot = fall * 28;
      if (fall > 0) g += `<path d="M${px - 100},${py - 30} Q${px - 300},${py - 220 * fall} ${px - 380},${py - 330 * fall}" stroke="#2a2a2e" stroke-width="${60 * fall + 10}" fill="none" opacity="0.6" filter="url(#blur8)"/>`;
      g += `<g transform="rotate(${rot} ${px} ${py})">${dakota(px, py, 0.72, '#2a3448', hit, t)}</g>`;
      g += flak(t, 420, 1060, (t - at(0.6)) / 0.6, 1.2) + flak(t, 760, 760, (t - 1.6) / 0.6, 0.8) + flak(t, 560, 1300, (t - 0.2) / 0.6, 0.9);
      g += `<path d="M-600,1640 Q200,1600 540,1630 T1680,1620 L1680,2600 L-600,2600 Z" fill="#05070a"/>`;
      return [g, grade('#3050a0', 0.15)];
    })();
    const B = (() => {
      const kb = clamp((t - at(2.5)) / (T - at(2.5)));
      let g = sky('#03050c', '#0a1428', '#1a2838') + glow(560, 760, 120, '#eef0ff', 0.7) + `<circle cx="560" cy="760" r="80" fill="#e8ecf8"/>`;
      g += clouds(t, 1000, '#24304a', 0.5, 5, 12, 12);
      g += tracers(t, 900, 2000, 3, -100, 9, '#ff9a5a');
      g += flak(t, 880, 900, (t - at(3.5)) / 0.6, 0.7) + flak(t, 200, 860, (t - at(4.8)) / 0.6, 0.6);
      // далёкие купола
      [[180, 980, 0.35], [860, 1080, 0.3], [960, 900, 0.25]].forEach(([x, y, s], i) => { const yy = y + kb * 60; g += `<path d="M${x - 90 * s},${yy} Q${x},${yy - 120 * s} ${x + 90 * s},${yy} Z" fill="#c8ccc0" opacity="0.5"/><path d="M${x - 80 * s},${yy} L${x},${yy + 160 * s} L${x + 80 * s},${yy}" stroke="#c8ccc0" stroke-width="2" opacity="0.4" fill="none"/><circle cx="${x}" cy="${yy + 170 * s}" r="${14 * s}" fill="#1a1c1a"/>`; });
      // Уинтерс под куполом: опускается и покачивается
      const wx = 650 + wave(t, 0.25) * 12, wy = lerp(1380, 1500, io(kb)), ws = 0.92, sw = wave(t, 0.3) * 4;
      const wg = geo(wx, wy, ws, WIN);
      const cy = wg.headY - 470;
      let p = `<path d="M${wx - 330},${cy + 60} Q${wx - 320},${cy - 190} ${wx},${cy - 200} Q${wx + 320},${cy - 190} ${wx + 330},${cy + 60} Q${wx + 220},${cy + 20} ${wx + 110},${cy + 60} Q${wx},${cy + 20} ${wx - 110},${cy + 60} Q${wx - 220},${cy + 20} ${wx - 330},${cy + 60} Z" fill="${V('#6a7288', 0.12, 0.35)}"/>`;
      for (let i = -2; i <= 2; i++) p += `<path d="M${wx + i * 120},${cy - 150 + Math.abs(i) * 30} Q${wx + i * 110},${cy} ${wx + i * 110},${cy + 40}" stroke="#a8a89a" stroke-width="3" fill="none" opacity="0.7"/>`;
      [-330, -110, 110, 330].forEach((dx) => p += `<path d="M${wx + dx},${cy + 50} L${wx + Math.sign(dx) * 55},${wg.headY - 70}" stroke="#d8d8cc" stroke-width="2.5" opacity="0.8"/>`);
      p += winters(wx, wy, ws, { look: 0.1, lookUp: lerp(0.6, -0.6, io(clamp((t - at(5.3)) / 0.6))), frown: 0.4, blink: blink(t, 0.6), rifle: true,
        L: [wx - 55, wg.headY - 70], R: [wx + 55, wg.headY - 70] });
      g += `<g transform="rotate(${sw} ${wx} ${cy})">${p}</g>`;
      // земля внизу: поля и изгороди в темноте, вспышки
      g += `<path d="M-600,1560 L1680,1540 L1680,2600 L-600,2600 Z" fill="#070a0a"/>` + hedge(-300, 1400, 1600, 90, '#0e1612', t, 12);
      g += glow(300, 1560, 140, '#ff8a3a', 0.5 * Math.max(0, wave(t, 0.5))) + glow(900, 1570, 120, '#ff8a3a', 0.4 * Math.max(0, wave(t, 0.4, 2)));
      return [g, grade('#3050a0', 0.12), sticker(STICKERS.w18, t, 0)];
    })();
    const ka = io(clamp(t / at(2.6))), kb = io(clamp((t - at(2.5)) / (T - at(2.5))));
    return {
      cam: cut < 0.01 ? { z: 1.06, x: lerp(30, -20, ka), y: lerp(380, 0, ka) } : { z: lerp(1.22, 1.0, kb), x: lerp(-40, 0, kb), y: lerp(-60, 0, kb) },
      els: cut >= 0.99 ? [...B, topShade(720, 0.45)] : [...A, `<g opacity="${cut}">${B.join('')}</g>`, topShade(720, 0.45)],
    };
  },

  // 3. Общий на уровне глаз. Деревенская дорога между изгородями в утреннем тумане, точка схода (540, 1060).
  // Уинтерс идёт к камере (x 540, ноги 1490, s 0.9) — камера отступает с его скоростью, поэтому он одного размера, а дорога и изгороди
  // уплывают назад (фон масштабируется от точки схода 1.18 → 1.0). Из кустов по одному выходят солдаты и пристраиваются колонной
  // (с «собирает» 0.47, к «десятка» 1.33 — их десять). На «приказ» (2.60) справа связной (x 860) поднимает руку с картой,
  // Уинтерс останавливается и поворачивает голову к нему.
  lane(t, T) {
    const stop = io(clamp((t - at(2.55)) / 0.4)), walkK = 1 - stop;
    const bz = lerp(1.18, 1.0, io(clamp(t / at(2.7))));
    let bg = sky('#c8a8b0', '#e8c8b8', '#f0dccb') + glow(700, 980, 420, '#ffe8c8', 0.7) + clouds(t, 500, '#f6e6e0', 0.5, 6, 8, 3);
    bg += `<path d="M-600,1040 L1680,1040 L1680,2600 L-600,2600 Z" fill="${V('#7a8a68', 0.1, 0.3)}"/>`;
    bg += `<path d="M470,1060 L610,1060 L1180,1600 L-100,1600 Z" fill="${V('#a8946e', 0.15, 0.2)}"/>`; // дорога
    bg += tree(180, 1000, 0.7, '#5a6a4a', 'leaf', t) + tree(900, 990, 0.8, '#56664a', 'leaf', t);
    for (let i = 5; i >= 0; i--) { const q = Math.pow(0.7, i), y = lerp(1060, 1680, q), h = lerp(30, 380, q); bg += hedge(lerp(470, -500, q), lerp(500, 40, q), y, h, '#4e6040', t, 20 + i) + hedge(lerp(580, 1040, q), lerp(610, 1600, q), y, h, '#4a5c3c', t, 40 + i); }
    let g = `<g transform="translate(540 1060) scale(${bz}) translate(-540 -1060)">${bg}</g>`;
    g += `<rect x="-600" y="900" width="2280" height="400" fill="${grad([[0, '#f4e8e0', 0], [0.5, '#f4e8e0', 0.45], [1, '#f4e8e0', 0]])}"/>`; // туман
    // колонна: 10 солдат, каждый выходит из изгороди и встаёт за Уинтерсом
    const col = [];
    for (let i = 0; i < 10; i++) {
      const ap = at(0.45 + i * 0.1), k = io(clamp((t - ap) / 0.45));
      if (k <= 0) continue;
      const row = Math.floor(i / 2), side = i % 2 ? 1 : -1;
      const s = lerp(0.62, 0.34, row / 4), yy = lerp(1340, 1150, row / 4) + walkK * Math.abs(wave(t, 1.3, i)) * -4;
      const xx = 540 + side * lerp(230, 90, row / 4), from = 540 + side * lerp(560, 260, row / 4);
      col.push([yy, man(i, lerp(from, xx, k), yy, s, { rifle: true, look: -side * (1 - k), blink: blink(t, i * 0.7), step: walkK * wave(t, 1.3, i) })]);
    }
    col.sort((a, b) => a[0] - b[0]).forEach(([, s]) => g += s);
    const wx = 540, wy = 1490 + walkK * Math.abs(wave(t, 1.3)) * -6, ws = 0.9, wg = geo(wx, wy, ws, WIN);
    g += shadow(wx, 1492, 120, 0.25) + winters(wx, wy, ws, { rifle: true, step: walkK * wave(t, 1.3), look: lerp(0, 1, stop), frown: lerp(0.2, 0.5, stop), blink: blink(t, 0.4),
      L: [wx - 100 * ws + walkK * wave(t, 1.3) * 25, wg.sy + 220 * ws], R: [wx + 100 * ws - walkK * wave(t, 1.3) * 25, wg.sy + 220 * ws] });
    // связной справа
    const rk = io(clamp((t - at(2.5)) / 0.45));
    if (rk > 0) {
      const rx = lerp(1100, 850, rk), ry = 1440, rs = 0.78, rg = geo(rx, ry, rs, MEN[1]);
      g += man(1, rx, ry, rs, { look: -1, frown: 0.6, rifle: true, R: [rx + 40, rg.sy + 170], L: [rx - 150, rg.headY - 60], LH: (hx, hy) => `<rect x="${hx - 70}" y="${hy - 50}" width="90" height="64" fill="#e8dcc0" stroke="#8a7a5a" stroke-width="2" transform="rotate(-10 ${hx} ${hy})"/><path d="M${hx - 60},${hy - 30} L${hx},${hy - 10}" stroke="#6a8a5a" stroke-width="3"/>` });
    }
    return { cam: { z: 1.04, x: lerp(0, -30, stop), y: 0 }, els: [g, grade('#ffd0c0', 0.12), topShade(700, 0.4)] };
  },

  // 4. Сверхобщий, «через изгородь»: кран вверх. Передний план — листва (тёмная, с y 340 до низа) уезжает вниз, открывая поле:
  // горизонт y≈980, полоса моря 860–980 с кораблями и дымом над пляжем; 4 гаубицы в ряд (x 230/430/620/790, y 1300→1200, слева
  // крупнее), у каждой 2 немца-силуэта. На «четыре» (0.87) пушки стреляют по очереди, на «пляжу» (2.37) у кромки воды разрывы,
  // на «тысячи» (3.80) к берегу идут десантные катера. Камера: подъём + панорама вправо.
  guns(t, T) {
    const k = io(clamp(t / T)), rise = io(clamp(t / at(2.0)));
    let g = sky('#9aa4a8', '#c4c8c0', '#d8d6c8') + clouds(t, 300, '#eef0ec', 0.6, 7, 10, 4);
    g += `<path d="M-600,860 L1680,860 L1680,990 L-600,990 Z" fill="${V('#6a8290', 0.1, 0.2)}"/>`;
    // корабли на горизонте
    [[60, 900, 1], [300, 880, 0.8], [760, 890, 1.2], [1000, 875, 0.7]].forEach(([x, y, s]) => g += `<path d="M${x - 60 * s},${y} L${x + 60 * s},${y} L${x + 45 * s},${y + 12 * s} L${x - 50 * s},${y + 12 * s} Z M${x - 10 * s},${y} L${x - 10 * s},${y - 30 * s} L${x + 10 * s},${y - 30 * s} L${x + 10 * s},${y} Z" fill="#4a5258" opacity="0.8"/>`);
    // десантные катера к берегу
    const lc = clamp((t - at(3.7)) / 1.2);
    if (lc > 0) for (let i = 0; i < 8; i++) { const x = -100 + i * 150, y = lerp(930, 970, lc) + (i % 2) * 8; g += `<rect x="${x}" y="${y}" width="34" height="10" rx="2" fill="#3a4246" opacity="${lc}"/><path d="M${x + 34},${y + 6} L${x + 70},${y + 8}" stroke="#e8f0f0" stroke-width="2" opacity="${0.6 * lc}"/>`; }
    // дым над пляжем и разрывы у кромки
    g += `<g filter="url(#blur8)" opacity="0.6">${[100, 420, 760].map((x, i) => `<ellipse cx="${x + wave(t, 0.1, i) * 20}" cy="${930 - i * 10}" rx="160" ry="50" fill="#8a8a86"/>`).join('')}</g>`;
    [[200, 0], [520, 0.35], [860, 0.7]].forEach(([x, d]) => { const e = (t - at(2.37) - d) / 0.5; if (e > 0 && e < 1.5) g += glow(x, 975, 80, '#ffc070', Math.max(0, 1 - e)) + `<path d="M${x - 20},980 Q${x},${980 - 90 * Math.min(1, e * 2)} ${x + 20},980 Z" fill="#e8ecea" opacity="${Math.max(0, 1 - e / 1.5)}"/>`; });
    // поле
    g += `<path d="M-600,990 L1680,990 L1680,2600 L-600,2600 Z" fill="${V('#7c8c58', 0.12, 0.35)}"/>`;
    g += hedge(-500, 1600, 1010, 70, '#55663c', t, 31);
    g += tree(980, 1010, 0.5, '#4e6040', 'leaf', t) + tree(120, 1015, 0.45, '#4e6040', 'leaf', t);
    // гаубицы и расчёты: слева направо (дальше — мельче)
    [[840, 1120, 0.62, 3], [640, 1180, 0.8, 2], [420, 1265, 1.0, 1], [180, 1370, 1.22, 0]].forEach(([x, y, s, i]) => {
      const fk = t - at(0.87) - i * 0.25;
      g += `<path d="M${x - 260 * s},${y + 30 * s} L${x + 260 * s},${y + 30 * s}" stroke="#5a5a3a" stroke-width="${40 * s}" opacity="0.4"/>`;
      g += german(x + 120 * s, y + 20 * s, s * 0.9, '#3a3e3a', fk > 0 && fk < 0.4 ? 1 : 0) + howitzer(x, y, s, fk) + german(x - 150 * s, y + 24 * s, s * 0.9, '#33372f', 0.3 + wave(t, 0.8, i) * 0.3);
    });
    // передний план: листва изгороди, уезжает вниз (кран вверх)
    const fy = lerp(-350, 560, rise) + k * 60;
    let fg = '';
    reseed(77);
    for (let i = 0; i < 16; i++) { const x = -100 + i * 85 + rnd() * 40, y = 1400 + rnd() * 160, r = 120 + rnd() * 90; fg += `<circle cx="${x + wave(t, 0.3, i) * 4}" cy="${y}" r="${r}" fill="${R(shade('#26341e', (rnd() - 0.5) * 0.3), 0.2, 0.4)}"/>`; }
    fg += `<rect x="-600" y="1500" width="2280" height="1400" fill="#1c2616"/>`;
    for (let i = 0; i < 40; i++) { const x = rnd() * 1200 - 60, y = 1260 + rnd() * 260; fg += `<ellipse cx="${x}" cy="${y}" rx="22" ry="10" fill="${shade('#4a6a34', (rnd() - 0.5) * 0.3)}" transform="rotate(${rnd() * 180} ${x} ${y})" opacity="0.9"/>`; }
    g += par(0, fy, fg);
    return { cam: { z: lerp(1.08, 1.0, k), x: lerp(60, -50, k), y: lerp(-120, 0, rise) }, els: [g, grade('#b0c0b0', 0.12), topShade(700, 0.45)] };
  },

  // 5. План А (0–3.8): крупный, ракурс через плечо. Канава под изгородью: стена листвы y 640–1220, вал. Уинтерс присел (x 330, ноги 1470, s 1.25,
  // лицо к нам); за ним вдоль канавы трое солдат (x 520/610/680, всё мельче) смотрят на него; в правом нижнем углу — спина и каска солдата
  // переднего плана (x 1000, обрезан кадром). На «больше» (1.0) над изгородью проносятся трассеры; на «решать» (2.0) Уинтерс поднимает
  // ладонь (жест «стоп»), солдаты замирают; стикер (кадр 27) справа вверху x 815, y 930 — на солдат не ложится. Камера: медленный наезд к лицу.
  // Растворение на «с которыми» (3.8) → План Б: солнечная Джорджия, профиль, рота в белых майках бежит в гору слева направо, Уинтерс первым;
  // сосны (передний план быстрее дальних), рыжая глина; на «в гору» (5.1) из-за вершины выходит солнце. Камера: боковой проезд с бегущими.
  ditch(t, T) {
    const cut = dissolve(t, at(3.8), 0.5);
    const A = (() => {
      const stopK = io(clamp((t - at(1.95)) / 0.35)), ka = io(clamp(t / at(3.9)));
      let g = sky('#8a9a9c', '#aab4ae', '#c0c4b4');
      g += `<path d="M-600,1180 L1680,1180 L1680,2600 L-600,2600 Z" fill="${V('#5a5a3c', 0.1, 0.35)}"/>`;
      g += hedge(-500, 1600, 1230, 560, '#3e5232', t, 52);
      g += tracers(t * 1.6, -200, 760, 3, -4, 15, '#ffd88a').replace(/<g>/, `<g opacity="${clamp((t - at(0.95)) / 0.2)}">`);
      g += `<path d="M-600,1300 Q540,1270 1680,1300 L1680,2600 L-600,2600 Z" fill="${V('#4a4430', 0.1, 0.4)}"/>`;
      // солдаты вдоль канавы (дальний → ближний)
      [[680, 1350, 0.62, 3], [610, 1385, 0.74, 2], [520, 1420, 0.88, 0]].forEach(([x, y, s, i], n) => {
        const bob = (1 - stopK) * wave(t, 0.7, n) * 0.8;
        g += man(i, x, y, s, { pose: 'crouch', rifle: true, look: -0.8, nod: bob, blink: blink(t, n + 0.5), frown: 0.5, worried: n === 0 });
      });
      const wx = 330, wy = 1470, ws = 1.25, wg = geo(wx, wy, ws, { ...WIN, pose: 'crouch' });
      const hand = [lerp(wx + 60, wx + 190, stopK), lerp(wg.sy + 160, wg.headY - 40, stopK)];
      g += winters(wx, wy, ws, { pose: 'crouch', camo: true, look: lerp(0.6, 0.15, stopK), frown: 0.55, blink: blink(t, 1.4), nod: wave(t, 0.4) * 0.5,
        palm: stopK > 0.4 ? 1 : 0, R: hand, L: [wx - 70, wg.sy + 170], LH: (hx, hy) => `<rect x="${hx - 12}" y="${hy - 140}" width="16" height="240" rx="5" fill="#2a2620" transform="rotate(14 ${hx} ${hy})"/>` });
      reseed(55); for (let i = 0; i < 60; i++) { const x = rnd() * 1200 - 60, y = 1500 + rnd() * 80, h = 50 + rnd() * 80; g += `<path d="M${x},${y} Q${x + wave(t, 0.5, i) * 6},${y - h * 0.6} ${x + 10},${y - h}" stroke="${shade('#5a6a34', (rnd() - 0.5) * 0.4)}" stroke-width="6" fill="none"/>`; }
      return { g: [g, sticker(STICKERS.w27, t, 1), grade('#a0b0a0', 0.1)], cam: { z: lerp(1.0, 1.12, ka), x: lerp(0, 40, ka), y: lerp(0, -40, ka) } };
    })();
    const B = (() => {
      const tb = t - at(3.8), kb = clamp(tb / (T - at(3.8))), scroll = tb * 260;
      const sun = io(clamp((t - at(5.0)) / 0.8));
      let g = sky('#7ab0e0', '#b8d8ee', '#fbe6c0');
      g += glow(880, 900, 360 + sun * 200, '#fff2c0', 0.5 + sun * 0.4) + `<circle cx="880" cy="${lerp(990, 880, sun)}" r="70" fill="#fff6d8"/>`;
      g += `<path d="M-600,1200 L300,1050 L700,900 L880,960 L1680,1180 L1680,2600 L-600,2600 Z" fill="${V('#6a8a5a', 0.1, 0.3)}"/>`; // гора Курахи
      // дальние сосны
      reseed(60); let far = ''; for (let i = 0; i < 14; i++) far += tree(-300 + i * 140 + rnd() * 40, 1160 - i * 10, 0.5, '#4a6a3a', 'pine'.replace('pine', 'leaf'), t);
      g += par(-((scroll * 0.25) % 140), 0, far);
      g += `<path d="M-600,1520 L1680,1250 L1680,2600 L-600,2600 Z" fill="${V('#c0643a', 0.15, 0.3)}"/>`; // дорога из рыжей глины в гору
      // бегущие: от Уинтерса (впереди, справа) назад
      const ys = (x) => 1560 - (x + 600) * (300 / 2280);
      let run = '';
      for (let i = 6; i >= 0; i--) { const x = 800 - i * 125, y = ys(x) + 4; run += walker(x, y, 0.95 - i * 0.03, tb, { run: true, ph: i * 1.1, c: '#3a3a2c', shirt: '#f2f0e6', pants: '#6a6448', skinC: i === 0 ? '#f2c6a6' : ['#d9a07a', '#e8b892', '#c88e66'][i % 3], helmet: false, hairC: i === 0 ? '#c4622c' : ['#2a1c14', '#6a4a2a', '#1a1410'][i % 3] }); }
      g += run;
      // рыжая голова Уинтерса впереди
      
      // ближние сосны — быстрее (параллакс)
      let near = ''; for (let i = 0; i < 4; i++) near += `<rect x="${i * 1800 - 40}" y="-200" width="70" height="2400" fill="${V('#3a2a1c', 0.1, 0.3)}"/>`;
      g += par(-((scroll * 1.5) % 1800) + 1150, 0, near);
      return { g: [g, grade('#ffd890', 0.15)], cam: { z: 1.04, x: 0, y: lerp(0, -30, kb) } };
    })();
    return { cam: cut < 0.01 ? A.cam : B.cam, els: cut >= 0.99 ? [...B.g, topShade(700, 0.4)] : [...A.g, `<g opacity="${cut}">${B.g.join('')}</g>`, topShade(700, 0.4)] };
  },

  // 6. План А (0–2.45): средний, сзади-сбоку. Класс Вест-Пойнта: доска x 140–940, y 760–1150; преподаватель у доски справа (x 840, ноги 1300)
  // указкой ведёт по схеме; курсанты за партами спиной к нам, 2 ряда (стулья с ножками, ботинки под стулом). Схема мелом: изгородь (волна),
  // 4 креста-пушки, стрелки атаки прорисовываются на «разбирают» (1.07); на «Вест-Пойнте» (1.58) курсанты поднимают головы. Пасхалка
  // kinoplot.film мелом в углу доски. Камера: наезд к доске.
  // Растворение на «а в начале» (2.45) → План Б: седой ветеран в кресле анфас (x 520, сиденье 1300, ноги до пола), торшер слева, на столике
  // справа фото молодого десантника в каске с пикой; на «ветераны» (4.23) поднимает глаза от фото к нам. Камера: медленный наезд к лицу.
  westpoint(t, T) {
    const cut = dissolve(t, at(2.45), 0.5);
    const A = (() => {
      const ka = io(clamp(t / at(2.6)));
      let g = `<rect x="-600" y="-600" width="2280" height="3120" fill="${V('#8a6e52', 0.1, 0.4)}"/>`;
      g += `<rect x="-600" y="1250" width="2280" height="1400" fill="${V('#5a4030', 0.1, 0.3)}"/>`;
      // окно с флагом и светом
      g += `<rect x="-40" y="520" width="150" height="300" fill="#e8e0c8" opacity="0.8"/>` + glow(30, 700, 300, '#fff2d0', 0.4);
      g += `<rect x="130" y="750" width="820" height="420" rx="8" fill="#6a4a2a"/><rect x="146" y="766" width="788" height="388" fill="${V('#2a3a30', 0.05, 0.15)}"/>`;
      const chalk = '#eef0e8', dr = clamp((t - at(1.0)) / 0.9);
      g += `<path d="M190,1000 Q240,975 290,1000 T390,1000 T490,1000 T590,1000 T690,1000" stroke="#a8d0a0" stroke-width="7" fill="none" opacity="0.9"/>`;
      [[300, 860], [420, 850], [540, 860], [660, 852]].forEach(([x, y]) => g += `<path d="M${x - 16},${y - 16} L${x + 16},${y + 16} M${x + 16},${y - 16} L${x - 16},${y + 16}" stroke="${chalk}" stroke-width="6"/>`);
      [[230, 1110, 300, 900], [420, 1120, 430, 905], [620, 1110, 560, 905]].forEach(([x0, y0, x1, y1], i) => { const L = Math.hypot(x1 - x0, y1 - y0) + 40, p = clamp(dr * 1.6 - i * 0.3); g += `<path d="M${x0},${y0} Q${(x0 + x1) / 2 + 40},${(y0 + y1) / 2} ${x1},${y1 + 20}" stroke="${chalk}" stroke-width="6" fill="none" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - p)}"/>`; if (p > 0.95) g += `<path d="M${x1 - 18},${y1 + 40} L${x1},${y1 + 18} L${x1 + 18},${y1 + 42}" stroke="${chalk}" stroke-width="6" fill="none"/>`; });
      g += label(540, 800, 'BRÉCOURT · 6 JUNE 1944', 26, chalk, 0.85, 0, 'Caveat, cursive', 700);
      g += label(850, 1140, 'kinoplot.film', 17, chalk, 0.45, -3, 'Caveat, cursive', 400);
      g += `<rect x="130" y="1166" width="820" height="16" fill="#4a3220"/>`;
      // преподаватель
      const px = 845, py = 1300, ps = 0.7, pg = geo(px, py, ps, MEN[3]);
      const point = lerp(0, 1, io(clamp((t - at(0.9)) / 0.4))) * (0.5 + 0.5 * wave(t, 0.4));
      g += figure(px, py, ps, { ...MEN[3], helmet: false, noHelmet: true, uni: true, shirt: '#5a5a48', pants: '#3a3a30', hair: '#8a8a84', look: -1, frown: 0.2, blink: blink(t, 0.3),
        L: [lerp(px - 190, px - 230, point), lerp(pg.sy - 40, pg.sy - 120, point)], LH: (hx, hy) => `<path d="M${hx},${hy} L${hx - 120},${hy - 70}" stroke="#c8a870" stroke-width="5"/>`, R: down(px, py, ps, MEN[3], 1) });
      // курсанты со спины: 2 ряда
      const look = io(clamp((t - at(1.55)) / 0.4));
      const back = (x, y, s, hair, i) => {
        const sway = wave(t, 0.3, i) * 3, hy = y - 300 * s - look * 10 * s;
        let b = `<rect x="${x - 70 * s}" y="${y + 40 * s}" width="${10 * s}" height="${180 * s}" fill="#3a2a1a"/><rect x="${x + 60 * s}" y="${y + 40 * s}" width="${10 * s}" height="${180 * s}" fill="#3a2a1a"/>`;
        b += `<ellipse cx="${x - 36 * s}" cy="${y + 214 * s}" rx="${30 * s}" ry="${12 * s}" fill="#141210"/><ellipse cx="${x + 36 * s}" cy="${y + 214 * s}" rx="${30 * s}" ry="${12 * s}" fill="#141210"/>`;
        b += `<path d="M${x - 95 * s},${y + 30 * s} L${x - 100 * s},${y - 230 * s} Q${x},${y - 270 * s} ${x + 100 * s},${y - 230 * s} L${x + 95 * s},${y + 30 * s} Z" fill="${V('#4a4a3e', 0.15, 0.3)}"/>`;
        b += `<rect x="${x - 80 * s}" y="${y}" width="${160 * s}" height="${50 * s}" rx="${6 * s}" fill="${V('#5a3a22', 0.2, 0.3)}"/>`; // спинка стула
        b += `<rect x="${x - 16 * s}" y="${hy + 40 * s}" width="${32 * s}" height="${40 * s}" fill="#e0b090"/><ellipse cx="${x + sway}" cy="${hy}" rx="${52 * s}" ry="${60 * s}" fill="${hair}"/><ellipse cx="${x - 52 * s + sway}" cy="${hy + 10 * s}" rx="${9 * s}" ry="${15 * s}" fill="#d8a080"/><ellipse cx="${x + 52 * s + sway}" cy="${hy + 10 * s}" rx="${9 * s}" ry="${15 * s}" fill="#d8a080"/>`;
        return b;
      };
      g += `<rect x="-600" y="1380" width="2280" height="34" fill="${V('#7a5432', 0.2, 0.3)}"/>`; // парты 1-го ряда
      [[200, 1300, 0.7, '#3a2a1c'], [470, 1310, 0.72, '#6a4a2a'], [740, 1300, 0.7, '#1c1612']].forEach(([x, y, s, h], i) => g += back(x, y, s, h, i));
      g += `<rect x="-600" y="1560" width="2280" height="40" fill="${V('#6a4a2a', 0.2, 0.3)}"/>`;
      [[110, 1520, 0.95, '#2a1e14'], [560, 1530, 0.98, '#8a5a30'], [960, 1520, 0.95, '#1a1410']].forEach(([x, y, s, h], i) => g += back(x, y, s, h, i + 3));
      return { g: [g, grade('#ffd8a0', 0.12)], cam: { z: lerp(1.0, 1.12, ka), x: lerp(0, 20, ka), y: lerp(0, 40, ka) } };
    })();
    const B = (() => {
      const kb = io(clamp((t - at(2.45)) / (T - at(2.45)))), up = io(clamp((t - at(4.1)) / 0.5));
      let g = `<rect x="-600" y="-600" width="2280" height="3120" fill="${V('#2a1e18', 0.08, 0.3)}"/>`;
      // книжные полки
      reseed(70); for (let r = 0; r < 3; r++) { g += `<rect x="560" y="${700 + r * 170}" width="600" height="12" fill="#4a3424"/>`; for (let i = 0; i < 12; i++) { const h = 110 + rnd() * 40; g += `<rect x="${580 + i * 46}" y="${700 + r * 170 - h}" width="${36 + rnd() * 8}" height="${h}" fill="${['#5a2a20', '#2a3a4a', '#4a4a2a', '#6a4a2a'][i % 4]}" opacity="0.8"/>`; } }
      // торшер
      g += `<rect x="96" y="820" width="10" height="680" fill="#2a2018"/><path d="M40,820 L160,820 L130,720 L70,720 Z" fill="#e8c890"/>` + glow(100, 820, 520, '#ffcf80', 0.5);
      g += `<rect x="-600" y="1500" width="2280" height="1100" fill="${V('#4a2e22', 0.1, 0.3)}"/>`;
      // кресло
      g += `<path d="M300,1350 L300,960 Q520,880 740,960 L740,1350 Z" fill="${V('#6a2a22', 0.15, 0.35)}"/><rect x="250" y="1150" width="80" height="230" rx="30" fill="${V('#7a3228', 0.2, 0.3)}"/><rect x="710" y="1150" width="80" height="230" rx="30" fill="${V('#7a3228', 0.2, 0.3)}"/><rect x="300" y="1290" width="440" height="80" rx="12" fill="${V('#7a3228', 0.2, 0.3)}"/><rect x="310" y="1370" width="20" height="130" fill="#2a1a12"/><rect x="710" y="1370" width="20" height="130" fill="#2a1a12"/>`;
      // ветеран
      const vx = 520, vy = 1300, vs = 1.15, vg = geo(vx, vy, vs, { pose: 'sit' });
      const VET = { shirt: '#6a6a72', pants: '#4a4440', skin: '#e2b49a', hair: '#e8e6e0', iris: '#4a5a6a', beard: false, frown: -0.1, squint: true };
      g += figure(vx, vy, vs, { ...VET, pose: 'sit', sitLegs: true, shin: 160, look: lerp(0.8, 0, up), lookUp: lerp(-1, 0, up), nod: lerp(1.2, 0, up), blink: blink(t, 2.1),
        L: [vx - 70 * vs, vg.ty + 20 * vs], R: [vx + 70 * vs, vg.ty + 20 * vs] });
      const hr = 90 * vs * PROPS.head;
      const ey = vg.headY + 2 * vs * PROPS.head, lk = lerp(0.8, 0, up) * 8 * vs * PROPS.head, gl = 22 * vs * PROPS.head;
      g += [-1, 1].map((sd) => `<circle cx="${vx + sd * 34 * vs * PROPS.head + lk}" cy="${ey}" r="${gl}" fill="#fff" fill-opacity="0.12" stroke="#3a3430" stroke-width="3.5"/>`).join('') + `<path d="M${vx - 12 * vs * PROPS.head + lk},${ey} L${vx + 12 * vs * PROPS.head + lk},${ey}" stroke="#3a3430" stroke-width="3"/>`;
      g += `<path d="M${vx - hr * 0.95},${vg.headY - hr * 0.1} Q${vx - hr * 1.15},${vg.headY - hr * 0.7} ${vx - hr * 0.6},${vg.headY - hr * 0.95} M${vx + hr * 0.95},${vg.headY - hr * 0.1} Q${vx + hr * 1.15},${vg.headY - hr * 0.7} ${vx + hr * 0.6},${vg.headY - hr * 0.95}" stroke="#f2f0ea" stroke-width="${14 * vs * PROPS.head}" fill="none" stroke-linecap="round"/>`;
      g += `<path d="M${vx - hr * 0.6},${vg.headY - hr * 0.55} q${hr * 0.3},-6 ${hr * 0.5},0 M${vx + hr * 0.1},${vg.headY - hr * 0.55} q${hr * 0.3},-6 ${hr * 0.5},0 M${vx - hr * 0.7},${vg.headY + hr * 0.35} q8,10 18,8 M${vx + hr * 0.52},${vg.headY + hr * 0.35} q8,-2 16,-10" stroke="#a06a58" stroke-width="4" fill="none" opacity="0.85"/>`; // морщины
      // столик с фото
      g += `<rect x="790" y="1240" width="220" height="16" fill="#5a3a22"/><rect x="880" y="1256" width="18" height="250" fill="#4a3020"/>`;
      g += `<g transform="rotate(-6 880 1170)"><rect x="830" y="1100" width="110" height="140" fill="#3a2a1a"/><rect x="842" y="1112" width="86" height="116" fill="#d8ccb0"/><circle cx="885" cy="1175" r="22" fill="#9a8a6a"/><path d="M859,1172 Q885,1128 911,1172 Z" fill="#5a5a40"/>${spade(898, 1155, 6)}<path d="M862,1228 Q885,1195 908,1228 Z" fill="#7a7050"/></g>`;
      g += glow(vx - 120, vg.headY, 300, '#ffcf80', 0.2);
      return { g: [g, grade('#ffb070', 0.12)], cam: { z: lerp(1.0, 1.14, kb), x: lerp(0, 20, kb), y: lerp(0, -20, kb) } };
    })();
    return { cam: cut < 0.01 ? A.cam : B.cam, els: cut >= 0.99 ? [...B.g, topShade(700, 0.45)] : [...A.g, `<g opacity="${cut}">${B.g.join('')}</g>`, topShade(700, 0.45)] };
  },

  // 7. Сверхобщий проезд. Гребень холма y≈1250, на нём цепочка из 10 силуэтов идёт слева направо (как на постере). Камера едет вправо
  // вместе с ними: три слоя (небо, дальний лес, ближний склон) с разной скоростью. Время года меняется по ходу: летнее золото →
  // голые деревья («вторая», 0.47) → снег («десяти», 1.53) → снежные ели и пар дыхания («весь сериал», 3.33).
  ridge(t, T) {
    const k = clamp(t / T), win = io(clamp((t - at(1.4)) / 1.6)), bare = io(clamp((t - at(0.45)) / 1.0));
    const c = (a, b) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); const m = (s) => Math.round(lerp((A >> s) & 255, (B >> s) & 255, win)); return '#' + ((1 << 24) + (m(16) << 16) + (m(8) << 8) + m(0)).toString(16).slice(1); };
    let g = sky(c('#d89a5a', '#6a7684'), c('#f0c888', '#a4acb4'), c('#f6dcae', '#c8ccd0'));
    g += glow(300, 1150, 500, c('#ffd890', '#dfe4ea'), 0.6) + clouds(t, 400, c('#ffe8c8', '#d0d4d8'), 0.5, 6, 14, 2);
    const scroll = t * 150;
    // дальний лес: листва → голые → ели в снегу
    reseed(30); let far = '';
    for (let i = 0; i < 18; i++) { const x = -400 + i * 120 + rnd() * 30, kind = win > 0.5 ? 'pine' : bare > 0.5 ? 'bare' : 'leaf'; far += tree(x, 1180 + rnd() * 20, 0.55 + rnd() * 0.15, c('#5a6a3a', '#3a4a40'), kind, t); }
    g += par(-((scroll * 0.3) % 120), 0, far);
    g += `<path d="M-600,1260 Q100,1200 540,1240 T1680,1230 L1680,2600 L-600,2600 Z" fill="${c('#3a3020', '#e8ecf0')}"/>`;
    g += `<path d="M-600,1260 Q100,1200 540,1240 T1680,1230 L1680,2600 L-600,2600 Z" fill="${grad([[0, '#000', 0], [1, '#000', 0.45]])}"/>`;
    // колонна силуэтов
    for (let i = 0; i < 10; i++) {
      const x = 40 + i * 100 + t * 16, y = 1250 - Math.sin((x - 540) / 900) * 20;
      g += walker(x, y, 0.55, t, { ph: i * 0.9, c: '#121214', rifle: i % 3 === 0, pack: true });
      if (win > 0.6 && ((t * 0.8 + i * 0.37) % 1) < 0.5) { const p = (t * 0.8 + i * 0.37) % 1; g += `<circle cx="${x + 20 + p * 40}" cy="${y - 130 - p * 20}" r="${8 + p * 16}" fill="#f4f6f8" opacity="${0.5 * (1 - p * 2)}" filter="url(#blur4)"/>`; }
    }
    // снег
    if (win > 0) { reseed(41); let sn = ''; for (let i = 0; i < 90; i++) { const x = (rnd() * 1300 - 100 + t * 30 + wave(t, 0.3, i) * 20) % 1200, y = ((rnd() * 1700 + t * (90 + rnd() * 60)) % 1700) + 200; sn += `<circle cx="${x}" cy="${y}" r="${2 + rnd() * 3.5}" fill="#fff" opacity="${(0.5 + rnd() * 0.4) * win}"/>`; } g += sn; }
    return { cam: { z: lerp(1.12, 1.0, io(k)), x: lerp(-60, 60, io(k)), y: 0 }, els: [g, grade(c('#ffb060', '#a0b8d0'), 0.14), topShade(700, 0.4)] };
  },

  // 8. Посадка-выстрел. Нижний ракурс: камера у земли, отъезд с подъёмом z 1.25 → 1.0. Рассвет, солнце за спиной героя справа (x 820,
  // y 1120), изгородь на горизонте. Уинтерс (x 540, ноги 1500, s 1.12) стоит в высокой траве; на «ни разу» (0.93) смотрит на свои руки,
  // на «тем» (2.73) поднимает голову к нам; на «идут» (3.20) из травы по бокам поднимаются солдаты (x 220/350/730/860, s 0.82) и делают шаг
  // к нему. Трава переднего плана (y > 1440) закрывает низ ног — герои стоят в поле.
  dawn(t, T) {
    const k = io(clamp(t / T)), look = io(clamp((t - at(0.85)) / 0.4)) * (1 - io(clamp((t - at(2.6)) / 0.45)));
    let g = sky('#3a4a6a', '#d89a7a', '#ffd8a0') + glow(820, 1120, 600, '#ffe0a0', 0.8) + `<circle cx="820" cy="1130" r="80" fill="#fff4d0"/>`;
    g += clouds(t, 520, '#ffd0b0', 0.4, 6, 8, 9);
    g += `<path d="M-600,1160 L1680,1160 L1680,2600 L-600,2600 Z" fill="${V('#7a7a4a', 0.1, 0.4)}"/>` + hedge(-500, 1600, 1180, 110, '#3e4a2a', t, 81);
    for (let i = 0; i < 9; i++) g += `<path d="M820,1130 L${-400 + i * 300},2600" stroke="#fff0c0" stroke-width="40" opacity="0.05"/>`;
    // солдаты встают из травы (ниже y 1470 — трава, их не видно)
    g += `<defs><clipPath id="grass8"><rect x="-600" y="-600" width="2280" height="2070"/></clipPath></defs>`;
    const rise = (i) => io(clamp((t - at(3.15) - i * 0.12) / 0.5));
    [[220, 1430, 0.8, 1, 0], [860, 1430, 0.8, 2, 1], [350, 1450, 0.86, 3, 2], [730, 1450, 0.86, 0, 3]].forEach(([x, y, s, i, n]) => {
      const r = rise(n), dy = (1 - r) * 720 * s;
      g += `<g clip-path="url(#grass8)">` + man(i, x + (x < 540 ? 1 : -1) * r * 20, y + dy, s, { rifle: true, look: x < 540 ? 0.7 : -0.7, frown: 0.3, blink: blink(t, n), L: down(x, y + dy, s, MEN[i], -1), R: down(x, y + dy, s, MEN[i], 1) }) + '</g>';
    });
    const wx = 540, wy = 1500, ws = 1.12, wg = geo(wx, wy, ws, WIN);
    const hands = [[lerp(wx - 105 * ws, wx - 45 * ws, look), lerp(wg.sy + 222 * ws, wg.sy + 130 * ws, look)], [lerp(wx + 105 * ws, wx + 45 * ws, look), lerp(wg.sy + 222 * ws, wg.sy + 130 * ws, look)]];
    g += glow(wx + 120, wg.headY, 260, '#ffd890', 0.35);
    g += winters(wx, wy, ws, { rifle: true, look: 0, lookUp: lerp(0, -1, look), nod: lerp(0, 1.5, look), frown: lerp(0.1, 0.6, look), blink: blink(t, 0.9) && look < 0.1,
      L: hands[0], R: hands[1] });
    // трава переднего плана
    reseed(88); let gr = `<rect x="-600" y="1500" width="2280" height="1200" fill="${V('#4a5228', 0.1, 0.4)}"/>`;
    for (let i = 0; i < 120; i++) { const x = rnd() * 1300 - 110, y = 1440 + rnd() * 120, h = 60 + rnd() * 90, sw = wave(t, 0.4, i) * 8; gr += `<path d="M${x},${y + h * 0.4} Q${x + sw},${y - h * 0.4} ${x + sw * 2 + 6},${y - h * 0.6}" stroke="${shade('#7a8a3a', (rnd() - 0.5) * 0.4)}" stroke-width="5" fill="none"/>`; }
    g += gr;
    return { cam: { z: lerp(1.25, 1.0, k), x: 0, y: lerp(-160, 0, k) }, els: [g, grade('#ffc890', 0.14), topShade(700, 0.45)] };
  },
};

run(shots);
