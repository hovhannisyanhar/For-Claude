// «Вторая жизнь Уве» (2015) — 9 сцен в 2D-векторе. Имя плана = set сцены в videos/a-man-called-ove/script.json.
// Режиссура — videos/a-man-called-ove/storyboard.md: у каждой сцены свой план, ракурс и движение камеры, события — на словах озвучки.
// Уве — крупный, седой, без бороды, хмурый; примета во всех сценах — серая кепка-восьмиклинка и тёмно-зелёная куртка на молнии
// (в сц. 4 и 6 — синий костюм, белая рубашка, тёмный галстук, без кепки). Парване — смуглая, тёмные кудри, красная кофта, серый кардиган, беременна.
// Свет: холодное утро (1) → серый день (2) → туман и луч (3) → тёплый закат в комнате (4) → яркий день (5–7) → золото флешбэка (8) → золотой закат (9).
// Зона текста y≈290–700 — лица ниже 720; ниже 1500 — только земля/пол; правые ~150 px — без главного.
import { run, person, setProportions, V, R, grad, glow, rnd, reseed, shade, lerp, clamp, wave } from './core.js';

const PROPS = { head: 0.64, legs: 1.3, torso: 1.15, slim: 0.9, hand: 0.72 };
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
const xfade = (a, b, k) => `<g opacity="${(1 - k).toFixed(3)}">${a}</g><g opacity="${k.toFixed(3)}">${b}</g>`;

// ---------- персонажи ----------
const OVE = { shirt: '#2f4a3a', pants: '#3a3c40', skin: '#e8b294', hair: '#d4d0c8', iris: '#5a7088', beard: false, frown: 0.6, worried: true, jacket: true, flatcap: '#7a7a76', slim: 0.98, big: true };
const OVE_SUIT = { ...OVE, shirt: '#253a66', pants: '#22325a', jacket: false, flatcap: false, suit: true };
const PARV = { shirt: '#c8323a', pants: '#2a2a34', skin: '#c88a64', hair: '#1a1210', iris: '#2a1a10', beard: false, frown: 0.05, curly: true, cardigan: '#8a8a90', belly: true, slim: 0.86 };
const PATRICK = { shirt: '#5a7aa0', skin: '#f0c4a4', hair: '#e8d08a', iris: '#4a6a8a', beard: false, frown: 0.1, glasses: true };
const GIRL1 = { shirt: '#f0a020', pants: '#3a3a5a', skin: '#d09a74', hair: '#1a1210', iris: '#2a1a10', beard: false, frown: 0, smile: true, curly: true };
const GIRL2 = { shirt: '#3ab0a0', pants: '#5a3a5a', skin: '#d09a74', hair: '#24160e', iris: '#2a1a10', beard: false, frown: 0, smile: true, curly: true };
const BOSS = { shirt: '#f2f2ee', pants: '#3a3e48', skin: '#f0c0a0', hair: '#5a3a20', iris: '#3a4a5a', beard: false, frown: -0.2, smile: true, tie: '#3a4a7a', slim: 0.82 };
const YOUNG = { shirt: '#2a4a7a', pants: '#2a2c34', skin: '#ecbc9c', hair: '#3a2a1c', iris: '#5a7088', beard: false, frown: 0.2, jacket: true, slim: 0.86 };
const SONJA = { shirt: '#f2c840', pants: '#e8b830', skin: '#f2c8a8', hair: '#e0b868', iris: '#4a6a8a', beard: false, frown: -0.2, smile: true, longHair: true, slim: 0.82, dress: '#f2c840' };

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
  if (o.big) b += `<path d="M${x - 104 * s},${ty} Q${x - 122 * s},${top + 140 * s} ${x - 106 * s},${top + 40 * s} L${x + 106 * s},${top + 40 * s} Q${x + 122 * s},${top + 140 * s} ${x + 104 * s},${ty} Z" fill="${V(o.shirt, 0.2, 0.25)}"/>`; // живот
  if (o.jacket) { // куртка на молнии, светлый воротник рубашки, карманы
    b += `<path d="M${x - 30 * s},${top - 4 * s} L${x},${top + 34 * s} L${x + 30 * s},${top - 4 * s} Z" fill="#e8e4d8"/>`;
    [-1, 1].forEach((sd) => b += `<path d="M${x + sd * 34 * s},${top - 8 * s} L${x + sd * 58 * s},${top + 30 * s} L${x + sd * 8 * s},${top + 40 * s} Z" fill="${shade(o.shirt, -0.18)}" stroke="${shade(o.shirt, 0.2)}" stroke-width="${2 * s}"/>`);
    b += `<path d="M${x},${top + 36 * s} L${x},${ty}" stroke="${shade(o.shirt, -0.45)}" stroke-width="${5 * s}"/><path d="M${x},${top + 36 * s} L${x},${ty}" stroke="#b8b8b0" stroke-width="${1.5 * s}" stroke-dasharray="${3 * s} ${3 * s}"/>`;
    [-1, 1].forEach((sd) => b += `<path d="M${x + sd * 30 * s},${ty - 90 * s} L${x + sd * 84 * s},${ty - 96 * s}" stroke="${shade(o.shirt, -0.35)}" stroke-width="${4 * s}"/>`);
    b += `<rect x="${x - 104 * s}" y="${ty - 20 * s}" width="${208 * s}" height="${20 * s}" fill="${shade(o.shirt, -0.25)}"/>`;
  }
  if (o.suit) { // синий костюм, белая рубашка, тёмный галстук
    b += `<path d="M${x - 40 * s},${top} L${x + 40 * s},${top} L${x + 20 * s},${ty - 40 * s} L${x - 20 * s},${ty - 40 * s} Z" fill="#f4f2ec"/>`;
    const knot = o.tieY ?? 0;
    b += `<path d="M${x - 11 * s},${top + 18 * s + knot} L${x + 11 * s},${top + 18 * s + knot} L${x + 15 * s},${top + 150 * s} L${x},${top + 172 * s} L${x - 15 * s},${top + 150 * s} Z" fill="#2a1e2a"/><path d="M${x - 13 * s},${top + 4 * s + knot} L${x + 13 * s},${top + 4 * s + knot} L${x + 9 * s},${top + 22 * s + knot} L${x - 9 * s},${top + 22 * s + knot} Z" fill="#3a2a3a"/>`;
    [-1, 1].forEach((sd) => b += `<path d="M${x + sd * 40 * s},${top - 2 * s} L${x + sd * 70 * s},${top + 40 * s} L${x + sd * 44 * s},${top + 74 * s} L${x + sd * 22 * s},${ty - 40 * s} L${x + sd * 46 * s},${ty} L${x + sd * 104 * s},${ty} L${x + sd * 110 * s},${top + 30 * s} Z" fill="${shade(o.shirt, -0.06)}" stroke="${shade(o.shirt, 0.2)}" stroke-width="${2 * s}"/>`);
    b += `<circle cx="${x + 22 * s}" cy="${ty - 30 * s}" r="${5 * s}" fill="#1a1a2a"/><path d="M${x - 84 * s},${top + 92 * s} l${36 * s},0" stroke="#f4f2ec" stroke-width="${6 * s}"/>`;
  }
  if (o.cardigan) { // длинный серый кардиган поверх красной кофты
    [-1, 1].forEach((sd) => b += `<path d="M${x + sd * 40 * s},${top - 2 * s} L${x + sd * 104 * s},${top + 30 * s} L${x + sd * 112 * s},${ty + 60 * s} L${x + sd * 62 * s},${ty + 60 * s} Q${x + sd * 50 * s},${top + 120 * s} ${x + sd * 40 * s},${top - 2 * s} Z" fill="${V(o.cardigan, 0.15, 0.2)}"/>`);
  }
  if (o.belly) b += `<ellipse cx="${x}" cy="${ty - 44 * s}" rx="${64 * s}" ry="${58 * s}" fill="${V(o.shirt, 0.22, 0.25)}"/><path d="M${x - 50 * s},${ty - 100 * s} Q${x - 20 * s},${ty - 116 * s} ${x + 10 * s},${ty - 110 * s}" stroke="#fff" stroke-width="${5 * s}" fill="none" opacity="0.25"/>`;
  if (o.dress) b += `<path d="M${x - 98 * s},${ty} L${x - 140 * s},${ty + 180 * s} L${x + 140 * s},${ty + 180 * s} L${x + 98 * s},${ty} Z" fill="${V(o.dress, 0.2, 0.25)}"/><path d="M${x - 98 * s},${ty} L${x + 98 * s},${ty}" stroke="${shade(o.dress, -0.3)}" stroke-width="${6 * s}"/>`;
  if (o.tie) b += `<path d="M${x - 9 * s},${top + 14 * s} L${x + 9 * s},${top + 14 * s} L${x + 12 * s},${top + 130 * s} L${x},${top + 148 * s} L${x - 12 * s},${top + 130 * s} Z" fill="${o.tie}"/>`;
  // лицо Уве: седые виски, тяжёлые брови, мешки; кепка-восьмиклинка
  if (o.big) {
    front += `<path d="M${x - hr * 0.95},${headY + 4 * hs} Q${x - hr * 1.02},${headY - hr * 0.6} ${x - hr * 0.7},${headY - hr * 0.85} M${x + hr * 0.95},${headY + 4 * hs} Q${x + hr * 1.02},${headY - hr * 0.6} ${x + hr * 0.7},${headY - hr * 0.85}" stroke="${o.hair}" stroke-width="${16 * hs}" fill="none" stroke-linecap="round"/>`;
    front += `<path d="M${x - 50 * hs},${headY + 22 * hs} q12,7 24,0 M${x + 26 * hs},${headY + 22 * hs} q12,7 24,0" stroke="${shade(o.skin, -0.3)}" stroke-width="${3 * hs}" fill="none"/>`;
    front += `<path d="M${x - 30 * hs},${headY + 70 * hs} Q${x},${headY + 76 * hs} ${x + 30 * hs},${headY + 70 * hs}" stroke="${shade(o.skin, -0.2)}" stroke-width="${3 * hs}" fill="none"/>`;
    front += `<ellipse cx="${x}" cy="${headY + 30 * hs}" rx="${15 * hs}" ry="${12 * hs}" fill="${shade(o.skin, -0.1)}"/>`;
  }
  if (o.flatcap && !o.capOff) {
    const c = o.flatcap;
    front += `<path d="M${x - hr * 1.02},${headY - hr * 0.34} Q${x - hr * 1.1},${headY - hr * 1.16} ${x - hr * 0.1},${headY - hr * 1.14} Q${x + hr * 1.08},${headY - hr * 1.1} ${x + hr * 1.06},${headY - hr * 0.44} Q${x + hr * 0.2},${headY - hr * 0.58} ${x - hr * 1.02},${headY - hr * 0.34} Z" fill="${V(c, 0.2, 0.25)}"/>`;
    front += `<path d="M${x - hr * 0.78},${headY - hr * 0.42} Q${x},${headY - hr * 0.6} ${x + hr * 0.9},${headY - hr * 0.48} Q${x + hr * 0.2},${headY - hr * 0.24} ${x - hr * 0.78},${headY - hr * 0.42} Z" fill="${shade(c, -0.25)}"/>`;
    front += `<circle cx="${x - hr * 0.05}" cy="${headY - hr * 1.12}" r="${6 * hs}" fill="${shade(c, -0.2)}"/><path d="M${x - hr * 0.05},${headY - hr * 1.12} L${x - hr * 0.6},${headY - hr * 0.5} M${x - hr * 0.05},${headY - hr * 1.12} L${x + hr * 0.5},${headY - hr * 0.52}" stroke="${shade(c, -0.15)}" stroke-width="${2 * hs}"/>`;
  }
  if (o.curly) { for (let i = 0; i < 9; i++) { const a = Math.PI * (0.95 + i * 0.14); front += `<circle cx="${x + Math.cos(a) * hr * 1.0}" cy="${headY - 10 * hs + Math.sin(a) * hr * 0.95}" r="${hr * 0.26}" fill="${o.hair}"/>`; } if (!o.short) for (const sd of [-1, 1]) for (let j = 0; j < 3; j++) front += `<circle cx="${x + sd * hr * (1.02 + j * 0.04)}" cy="${headY + j * hr * 0.35}" r="${hr * 0.24}" fill="${o.hair}"/>`; }
  if (o.glasses) {
    [-1, 1].forEach((sd) => front += `<rect x="${x + sd * 34 * hs - 24 * hs}" y="${headY + 2 * hs - 18 * hs}" width="${48 * hs}" height="${36 * hs}" rx="${10 * hs}" fill="#c8e0f0" fill-opacity="0.15" stroke="#141414" stroke-width="${5 * hs}"/>`);
    front += `<path d="M${x - 10 * hs},${headY - 4 * hs} L${x + 10 * hs},${headY - 4 * hs}" stroke="#141414" stroke-width="${4 * hs}"/>`;
  }
  if (o.grin) front += `<path d="M${x - 22 * hs},${headY + 56 * hs} Q${x},${headY + 66 * hs} ${x + 22 * hs},${headY + 54 * hs}" stroke="#8a3a30" stroke-width="${5 * hs}" fill="none" stroke-linecap="round" opacity="${o.grin}"/>`;
  if (o.blush) front += `<ellipse cx="${x - 55 * hs}" cy="${headY + 34 * hs}" rx="${20 * hs}" ry="${11 * hs}" fill="#ff6a5a" opacity="${0.4 * o.blush}"/><ellipse cx="${x + 55 * hs}" cy="${headY + 34 * hs}" rx="${20 * hs}" ry="${11 * hs}" fill="#ff6a5a" opacity="${0.4 * o.blush}"/>`;
  if (o.shout) front += `<ellipse cx="${x}" cy="${headY + 60 * hs}" rx="${17 * hs}" ry="${13 * hs * o.shout}" fill="#5a1a18"/>`;
  return { b, front };
}
// руки: двухзвенные, с обводкой, без растяжения (как в «Покерфейсе» / «Бате»)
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
  const sleeve = o.cardigan || o.sleeve || o.shirt, w = 50 * s * sl;
  const line = `M${Sx},${Sy} L${Ex},${Ey} L${Hx},${Hy}`;
  const cx = Hx + (Ex - Hx) * 0.2, cy = Hy + (Ey - Hy) * 0.2, cx2 = Hx + (Ex - Hx) * 0.1, cy2 = Hy + (Ey - Hy) * 0.1;
  let g = `<path d="${line}" stroke="${shade(sleeve, -0.5)}" stroke-width="${w + 7}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  g += `<path d="${line}" stroke="${shade(sleeve, 0.06)}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  g += `<path d="M${Sx + (Ex - Sx) * 0.15},${Sy + (Ey - Sy) * 0.15 - 6 * s} L${Ex},${Ey - 6 * s}" stroke="${shade(sleeve, 0.25)}" stroke-width="${w * 0.25}" fill="none" stroke-linecap="round" opacity="0.5"/>`;
  g += `<path d="M${cx},${cy} L${cx2},${cy2}" stroke="${o.suit ? '#f4f2ec' : o.jacket ? shade(sleeve, -0.3) : shade(sleeve, -0.2)}" stroke-width="${w * 0.86}" stroke-linecap="butt"/>`;
  g += `<circle cx="${Hx}" cy="${Hy}" r="${22 * s}" fill="${R(o.skin)}" stroke="${shade(o.skin, -0.35)}" stroke-width="${2.5 * s}"/>`;
  if (item) g += item(Hx, Hy);
  return g;
}
function figure(x, y, s, o) {
  const { b, front } = dress(x, y, s, o);
  const body = person(x, y, s, { ...o, overlay: b, hideArm: 'both', cap: false, lean: 0 });
  const arms = (o.noL ? '' : arm(x, y, s, o, -1, o.L, o.LH)) + (o.noR ? '' : arm(x, y, s, o, 1, o.R, o.RH));
  const g = body + (front ? `<g>${front}</g>` : '') + `<g filter="url(#soft)">${arms}</g>` + (o.over || '');
  const tr = [o.lean ? `rotate(${o.lean} ${x} ${y})` : ''].filter(Boolean).join(' ');
  return tr ? `<g transform="${tr}">${g}</g>` : g;
}
const who = (base) => (x, y, s, o = {}) => figure(x, y, s, { ...base, ...o });
const ove = who(OVE), oveSuit = who(OVE_SUIT), parv = who(PARV), patrick = who(PATRICK), girl1 = who(GIRL1), girl2 = who(GIRL2), boss = who(BOSS), young = who(YOUNG), sonja = who(SONJA);
const down = (x, y, s, o, side) => { const g = geo(x, y, s, o); return [x + side * 106 * s * (o.slim ?? PROPS.slim), g.sy + 215 * s]; };

// ---------- фото-стикеры (Уве в роли, без имени) ----------
const IMG = {}, SIZE = {};
for (const k of ['s2', 's3']) {
  try {
    const b = await (await fetch(`/public/assets/a-man-called-ove/${k}-cut.png`)).blob();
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
  s2: stk('s2', 830, 1080, 300, 0.05, 4),  // сц. 2, «Уве»
  s3: stk('s3', 835, 1000, 240, 2.67, -4), // сц. 3, «цветы»
};

// ---------- мир квартала ----------
// рядовой дом: x — левый край, g — земля, w×h — стена; wall/roof — цвета; win — 0..1 шторы распахнуты (сосед в окне)
function townhouse(x, g, w, h, wall, roof, o = {}) {
  const rh = h * 0.62;
  let s = `<rect x="${x}" y="${g - h}" width="${w}" height="${h}" fill="${V(wall, 0.12, 0.25)}"/>`;
  for (let i = 1; i < 7; i++) s += `<path d="M${x},${g - h + i * h / 7} L${x + w},${g - h + i * h / 7}" stroke="${shade(wall, -0.15)}" stroke-width="2" opacity="0.5"/>`;
  s += `<path d="M${x - 14},${g - h + 4} L${x + w / 2},${g - h - rh} L${x + w + 14},${g - h + 4} Z" fill="${V(roof, 0.15, 0.3)}"/><path d="M${x - 14},${g - h + 4} L${x + w + 14},${g - h + 4}" stroke="#f0ece4" stroke-width="8"/>`;
  s += `<rect x="${x + w * 0.72}" y="${g - h - rh * 0.7}" width="${w * 0.08}" height="${rh * 0.5}" fill="${shade(wall, -0.3)}"/>`;
  // окно второго этажа (под крышей) и первого; дверь
  const win = (wx, wy, ww, wh, open, face) => {
    let r = `<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" fill="${o.lit ? V('#ffd88a', 0.2, 0.2) : V('#2a3448', 0.25, 0.2)}" stroke="#f4f2ec" stroke-width="7"/>`;
    if (face && open > 0) r += face(wx + ww / 2, wy + wh * 0.92, open);
    const cw = ww / 2 * (1 - open * 0.75);
    r += `<rect x="${wx + 4}" y="${wy + 4}" width="${cw}" height="${wh - 8}" fill="${V('#ece4d4', 0.1, 0.2)}"/><rect x="${wx + ww - 4 - cw}" y="${wy + 4}" width="${cw}" height="${wh - 8}" fill="${V('#ece4d4', 0.1, 0.2)}"/>`;
    return r + `<path d="M${wx + ww / 2},${wy} L${wx + ww / 2},${wy + wh}" stroke="#f4f2ec" stroke-width="5" opacity="${1 - open}"/>`;
  };
  s += win(x + w * 0.12, g - h * 0.86, w * 0.42, h * 0.32, o.open || 0, o.face);
  s += win(x + w * 0.38, g - h - rh * 0.5, w * 0.24, rh * 0.36, 0);
  s += `<rect x="${x + w * 0.66}" y="${g - h * 0.62}" width="${w * 0.22}" height="${h * 0.62}" fill="${V(o.door || '#3a4a5a', 0.15, 0.25)}"/><circle cx="${x + w * 0.84}" cy="${g - h * 0.3}" r="4" fill="#e8d8a0"/>`;
  s += `<path d="M${x + w * 0.62},${g - h * 0.64} L${x + w * 0.92},${g - h * 0.64}" stroke="#f0ece4" stroke-width="10"/>`;
  return s;
}
// голова соседа в окне
const peeker = (skin, hair, ph) => (cx, by, k) => { const y = by - 40 * k; return `<g opacity="${k}"><path d="M${cx - 34},${by} Q${cx},${y + 20} ${cx + 34},${by} Z" fill="#5a6a7a"/><circle cx="${cx}" cy="${y}" r="24" fill="${R(skin)}"/><path d="M${cx - 24},${y - 4} Q${cx},${y - 34} ${cx + 24},${y - 4} Q${cx},${y - 16} ${cx - 24},${y - 4} Z" fill="${hair}"/><circle cx="${cx - 8 + ph}" cy="${y}" r="3.5" fill="#1a1a1a"/><circle cx="${cx + 8 + ph}" cy="${y}" r="3.5" fill="#1a1a1a"/></g>`; };
function thuja(x, g, s, c = '#2a5a3a') { return `<path d="M${x},${g - 260 * s} Q${x + 70 * s},${g - 120 * s} ${x + 56 * s},${g} L${x - 56 * s},${g} Q${x - 70 * s},${g - 120 * s} ${x},${g - 260 * s} Z" fill="${V(c, 0.2, 0.3)}"/><path d="M${x - 10 * s},${g - 220 * s} Q${x + 20 * s},${g - 120 * s} ${x + 10 * s},${g - 20 * s}" stroke="${shade(c, 0.25)}" stroke-width="${6 * s}" fill="none" opacity="0.5"/>`; }
function hedge(x0, x1, g, h, c = '#3a6a3a') { let s = `<rect x="${x0}" y="${g - h}" width="${x1 - x0}" height="${h}" rx="${h * 0.3}" fill="${V(c, 0.2, 0.3)}"/>`; reseed(31); for (let x = x0 + 20; x < x1 - 10; x += 34) s += `<circle cx="${x}" cy="${g - h + 6 + rnd() * 10}" r="${18 + rnd() * 8}" fill="${shade(c, 0.08 + rnd() * 0.1)}"/>`; return s; }
function lampPost(x, g, s, on = 0) { return `<rect x="${x - 5 * s}" y="${g - 330 * s}" width="${10 * s}" height="${330 * s}" fill="#3a3e44"/>` + (on > 0 ? glow(x, g - 350 * s, 110 * s, '#ffe2a0', 0.8 * on) : '') + `<circle cx="${x}" cy="${g - 350 * s}" r="${28 * s}" fill="${on > 0 ? '#fff2c8' : '#e8ecf0'}" stroke="#3a3e44" stroke-width="${3 * s}"/>`; }
function mailbox(x, g, s, bend = 0, label = false) {
  let m = `<g transform="rotate(${-bend * 38} ${x} ${g})"><rect x="${x - 6 * s}" y="${g - 150 * s}" width="${12 * s}" height="${150 * s}" fill="#4a4e54"/><g transform="rotate(${bend * 14} ${x} ${g - 150 * s})"><rect x="${x - 44 * s}" y="${g - 200 * s}" width="${88 * s}" height="${56 * s}" rx="${8 * s}" fill="${V('#2a5a8a', 0.25, 0.3)}"/><path d="M${x - 44 * s},${g - 186 * s} Q${x},${g - 214 * s} ${x + 44 * s},${g - 186 * s}" fill="${shade('#2a5a8a', 0.15)}"/><rect x="${x - 26 * s}" y="${g - 176 * s}" width="${52 * s}" height="${8 * s}" rx="3" fill="#0e1e2e"/>`;
  if (label) m += txt(x, g - 152 * s, 'kinoplot.film', 8 * s, '#e8eef4', 0.55, 0, 700, 'Manrope, sans-serif', 0);
  return m + `</g></g>`;
}
function bicycle(x, g, s, c = '#c83a3a', tilt = 0) {
  const w = (cx) => `<circle cx="${cx}" cy="${g - 58 * s}" r="${56 * s}" fill="none" stroke="#1a1a1e" stroke-width="${9 * s}"/><circle cx="${cx}" cy="${g - 58 * s}" r="${8 * s}" fill="#888"/>` + [0, 1, 2, 3].map((i) => `<path d="M${cx + Math.cos(i * 0.8) * 50 * s},${g - 58 * s + Math.sin(i * 0.8) * 50 * s} L${cx - Math.cos(i * 0.8) * 50 * s},${g - 58 * s - Math.sin(i * 0.8) * 50 * s}" stroke="#aaa" stroke-width="${2 * s}"/>`).join('');
  return `<g transform="rotate(${tilt} ${x} ${g})">${w(x - 80 * s)}${w(x + 80 * s)}<path d="M${x - 80 * s},${g - 58 * s} L${x - 20 * s},${g - 150 * s} L${x + 50 * s},${g - 150 * s} L${x + 80 * s},${g - 58 * s} M${x - 20 * s},${g - 150 * s} L${x},${g - 58 * s} L${x + 50 * s},${g - 150 * s} M${x - 80 * s},${g - 58 * s} L${x},${g - 58 * s}" stroke="${c}" stroke-width="${10 * s}" fill="none" stroke-linejoin="round"/><path d="M${x - 34 * s},${g - 172 * s} l40,0" stroke="#1a1a1e" stroke-width="${12 * s}" stroke-linecap="round"/><path d="M${x + 50 * s},${g - 150 * s} L${x + 56 * s},${g - 190 * s} l26,-4" stroke="#1a1a1e" stroke-width="${7 * s}" fill="none" stroke-linecap="round"/></g>`;
}
// кошка: рыже-белая, пушистая; dir 1 — мордой вправо; pose: walk|sit
function cat(x, g, s, t, o = {}) {
  const d = o.dir ?? 1, c = '#d8864a', w = '#f4ece0', step = o.walk ? wave(t, 2.2) : 0;
  let k = `<g transform="translate(${x} ${g}) scale(${d * s} ${s})">`;
  k += `<path d="M-60,-40 Q-110,-60 -${100 - wave(t, 0.8) * 10},-${120 + wave(t, 0.8) * 14}" stroke="${c}" stroke-width="18" fill="none" stroke-linecap="round"/>`;
  if (o.sit) k += `<ellipse cx="-14" cy="-46" rx="50" ry="48" fill="${R(c, 0.2, 0.2)}"/><ellipse cx="6" cy="-34" rx="24" ry="34" fill="${w}"/><ellipse cx="-4" cy="-4" rx="20" ry="8" fill="${w}"/>`;
  else { k += `<ellipse cx="0" cy="-52" rx="72" ry="34" fill="${R(c, 0.2, 0.2)}"/><ellipse cx="18" cy="-40" rx="40" ry="18" fill="${w}"/>`; for (const [lx, ph] of [[-44, 0], [-24, Math.PI], [30, Math.PI], [50, 0]]) k += `<rect x="${lx - 8}" y="-30" width="16" height="${30 + Math.sin(ph) * step * 4}" rx="7" fill="${lx > 0 ? w : c}" transform="rotate(${Math.cos(ph) * step * 14} ${lx} -30)"/>`; }
  const hx = o.sit ? 20 : 62, hy = o.sit ? -100 : -76;
  k += `<path d="M${hx - 26},${hy - 14} L${hx - 22},${hy - 46} L${hx - 4},${hy - 22} Z M${hx + 26},${hy - 14} L${hx + 22},${hy - 46} L${hx + 4},${hy - 22} Z" fill="${c}"/><circle cx="${hx}" cy="${hy}" r="30" fill="${R(c, 0.2, 0.2)}"/><path d="M${hx - 14},${hy + 6} Q${hx},${hy - 10} ${hx + 14},${hy + 6} Q${hx},${hy + 26} ${hx - 14},${hy + 6} Z" fill="${w}"/>`;
  k += o.squint ? `<path d="M${hx - 16},${hy - 4} l10,3 M${hx + 16},${hy - 4} l-10,3" stroke="#1a1a1a" stroke-width="4"/>` : `<ellipse cx="${hx - 11}" cy="${hy - 4}" rx="5" ry="7" fill="#2a5a1a"/><ellipse cx="${hx + 11}" cy="${hy - 4}" rx="5" ry="7" fill="#2a5a1a"/><circle cx="${hx - 11}" cy="${hy - 4}" r="2.4" fill="#000"/><circle cx="${hx + 11}" cy="${hy - 4}" r="2.4" fill="#000"/>`;
  k += `<path d="M${hx - 3},${hy + 6} l6,0 l-3,4 Z" fill="#e87a8a"/><path d="M${hx + 8},${hy + 8} l30,-4 M${hx + 8},${hy + 12} l30,4 M${hx - 8},${hy + 8} l-30,-4 M${hx - 8},${hy + 12} l-30,4" stroke="#fff" stroke-width="1.5" opacity="0.7"/>`;
  return k + `</g>`;
}
// старый синий «сааб» сбоку, носом вправо; x — центр, g — земля
function saab(x, g, s, inner = '') {
  let c = `<ellipse cx="${x}" cy="${g + 4}" rx="${300 * s}" ry="${16 * s}" fill="#000" opacity="0.35"/>`;
  c += `<path d="M${x - 290 * s},${g - 50 * s} L${x - 296 * s},${g - 130 * s} Q${x - 290 * s},${g - 150 * s} ${x - 250 * s},${g - 152 * s} L${x - 170 * s},${g - 156 * s} L${x - 110 * s},${g - 250 * s} Q${x - 100 * s},${g - 262 * s} ${x - 80 * s},${g - 262 * s} L${x + 90 * s},${g - 262 * s} Q${x + 110 * s},${g - 262 * s} ${x + 122 * s},${g - 248 * s} L${x + 190 * s},${g - 160 * s} L${x + 270 * s},${g - 148 * s} Q${x + 300 * s},${g - 140 * s} ${x + 300 * s},${g - 100 * s} L${x + 296 * s},${g - 50 * s} Z" fill="${V('#5a7aa8', 0.25, 0.35)}"/>`;
  c += `<path d="M${x - 152 * s},${g - 160 * s} L${x - 100 * s},${g - 244 * s} L${x + 86 * s},${g - 244 * s} L${x + 160 * s},${g - 160 * s} Z" fill="${V('#cfe4f4', 0.1, 0.3)}" opacity="0.55"/>`;
  c += `<g>${inner}</g>`;
  c += `<path d="M${x - 152 * s},${g - 160 * s} L${x - 100 * s},${g - 244 * s} L${x + 86 * s},${g - 244 * s} L${x + 160 * s},${g - 160 * s} Z" fill="none" stroke="#2a3a5a" stroke-width="${10 * s}" stroke-linejoin="round"/><path d="M${x - 8 * s},${g - 244 * s} L${x - 8 * s},${g - 160 * s}" stroke="#2a3a5a" stroke-width="${12 * s}"/>`;
  c += `<path d="M${x - 280 * s},${g - 110 * s} L${x + 286 * s},${g - 108 * s}" stroke="#fff" stroke-width="${3 * s}" opacity="0.3"/><path d="M${x - 8 * s},${g - 156 * s} L${x - 8 * s},${g - 60 * s}" stroke="#3a5a80" stroke-width="${3 * s}"/><rect x="${x + 30 * s}" y="${g - 130 * s}" width="${36 * s}" height="${8 * s}" rx="3" fill="#cfd6de"/>`;
  [-180, 180].forEach((dx) => c += `<circle cx="${x + dx * s}" cy="${g - 44 * s}" r="${54 * s}" fill="#121214"/><circle cx="${x + dx * s}" cy="${g - 44 * s}" r="${28 * s}" fill="${R('#b8bcc4', 0.3, 0.3)}"/>`);
  c += `<rect x="${x + 284 * s}" y="${g - 120 * s}" width="${16 * s}" height="${22 * s}" fill="#fff4d0"/><rect x="${x - 300 * s}" y="${g - 122 * s}" width="${12 * s}" height="${22 * s}" fill="#c82a2a"/><rect x="${x - 304 * s}" y="${g - 66 * s}" width="${608 * s}" height="${16 * s}" rx="${6 * s}" fill="#2a2c30"/>`;
  return c;
}
// трейлер-прицеп сбоку
function trailer(x, g, s) {
  let c = `<ellipse cx="${x}" cy="${g + 4}" rx="${260 * s}" ry="${14 * s}" fill="#000" opacity="0.35"/>`;
  c += `<rect x="${x - 250 * s}" y="${g - 290 * s}" width="${500 * s}" height="${240 * s}" rx="${50 * s}" fill="${V('#f2efe6', 0.05, 0.25)}"/><rect x="${x - 250 * s}" y="${g - 150 * s}" width="${500 * s}" height="${26 * s}" fill="#d8783a"/>`;
  c += `<rect x="${x - 170 * s}" y="${g - 250 * s}" width="${130 * s}" height="${70 * s}" rx="${14 * s}" fill="#2a3a4a"/><rect x="${x + 60 * s}" y="${g - 260 * s}" width="${70 * s}" height="${200 * s}" rx="${8 * s}" fill="#e2ddd2" stroke="#b8b0a0" stroke-width="3"/>`;
  c += `<circle cx="${x}" cy="${g - 40 * s}" r="${44 * s}" fill="#121214"/><circle cx="${x}" cy="${g - 40 * s}" r="${20 * s}" fill="#9aa0a8"/><path d="M${x + 250 * s},${g - 80 * s} L${x + 330 * s},${g - 70 * s}" stroke="#3a3a3e" stroke-width="${12 * s}"/>`;
  return c;
}
function birch(x, g, s, t, ph = 0) {
  let b = `<path d="M${x},${g} Q${x + 14 * s},${g - 400 * s} ${x - 6 * s},${g - 820 * s}" stroke="#f0eee8" stroke-width="${26 * s}" fill="none"/>`;
  for (let i = 1; i < 9; i++) b += `<path d="M${x - 10 * s},${g - i * 92 * s} l${18 * s},${-4 * s}" stroke="#2a2a2a" stroke-width="${6 * s}"/>`;
  reseed(50 + ph); for (let i = 0; i < 14; i++) b += `<circle cx="${x + (rnd() - 0.5) * 300 * s + wave(t, 0.3, i + ph) * 6}" cy="${g - 560 * s - rnd() * 360 * s}" r="${(50 + rnd() * 50) * s}" fill="${shade('#8aa860', (rnd() - 0.5) * 0.3)}" opacity="0.85"/>`;
  return b;
}
function fir(x, g, s, c = '#1e3a2c') { let f = `<rect x="${x - 10 * s}" y="${g - 60 * s}" width="${20 * s}" height="${60 * s}" fill="#3a2a1c"/>`; for (let i = 0; i < 5; i++) { const y = g - 60 * s - i * 110 * s, w = (200 - i * 34) * s; f += `<path d="M${x - w},${y} L${x},${y - 200 * s} L${x + w},${y} Z" fill="${shade(c, i * 0.04)}"/>`; } return f; }
function birds(t, n, x0, y0, t0, sp = 120, c = '#2a2a2e') {
  let g = ''; reseed(88);
  for (let i = 0; i < n; i++) { const k = Math.max(0, t - t0 - i * 0.08), x = x0 + i * 40 + k * sp * (0.8 + rnd() * 0.5), y = y0 - k * (60 + rnd() * 40) + wave(t, 0.5, i) * 8, f = wave(t, 3, i) * 9; g += `<path d="M${x - 20},${y + f} Q${x - 8},${y - 7} ${x},${y} Q${x + 8},${y - 7} ${x + 20},${y + f}" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>`; }
  return g;
}
// улица квартала (сц. 1 и 9): дальний ряд домов, изгороди, фонари
const ROW = [['#b8392e', '#2a2a30'], ['#f0ece2', '#3a3a40'], ['#c84a3a', '#2a2a30'], ['#ece6d8', '#2e3036'], ['#a8322a', '#2a2a30'], ['#f2eee4', '#3a3a40']];
function street(g, opens, lamps = 0, lit = false) {
  let s = '';
  ROW.forEach(([wall, roof], i) => {
    const x = -260 + i * 280;
    const face = [peeker('#f0c0a0', '#8a5a2a', 2), peeker('#e8b090', '#d8c8a0', -2), peeker('#c89070', '#2a1a10', 3), peeker('#f0c8a8', '#6a4a2a', -3), peeker('#e0a888', '#a8a8a8', 0), peeker('#f0c0a0', '#3a2a1a', 1)][i];
    s += townhouse(x, g, 260, 300, wall, roof, { open: opens[i] || 0, face, lit, door: ['#2a4a6a', '#3a5a3a', '#5a3a2a', '#2a4a6a', '#4a4a5a', '#3a5a3a'][i] });
  });
  s += hedge(-300, 1400, g + 40, 70) ;
  [-60, 500, 1060].forEach((lx, i) => s += lampPost(lx, g + 60, 1.0, lamps));
  return s;
}

// ================= ПЛАНЫ =================
const shots = {
  // 1. ХУК. Средний → крупный, нижний ракурс. Улица квартала, холодное утро.
  // Схема (дальний → ближний): небо (y < 820, затемнено под текст); ряд таунхаусов, земля g=1180 (крыши y 700–880, окна y 930–1030);
  // изгородь y 1150–1220, фонари-шары; асфальт y 1220+; Уве (x 600, ноги за кадром y 1940, s 1.7, лицо y≈950) лицом к нам, взгляд влево;
  // велосипед брошен у изгороди слева на переднем плане (x 190, земля 1560). Руки: левая тычет в велосипед (t 0–2.1), потом берёт ручку и
  // пишет в блокноте, правая держит блокнот у груди. «мелочь» (2.07) — пишет; «а теперь» (2.83) — шторы в окнах распахиваются, соседи выглядывают;
  // «умереть» (4.0) — Уве поворачивает голову к нам. Свет: голубой → чуть теплее. Камера: наезд 1.0 → 1.35, подъём.
  street(t, T) {
    const k = io(clamp(t / (T * 0.95)));
    const write = io(clamp((t - at(1.9)) / 0.35)), turn = io(clamp((t - at(3.95)) / 0.35)), warm = io(clamp((t - at(2.8)) / 1.6));
    const opens = [0, 1, 2, 3, 4, 5].map((i) => io(clamp((t - at(2.83) - [0.3, 0, 0.5, 0.15, 0.4, 0.6][i]) / 0.35)) * (i === 1 || i === 3 || i === 4 ? 1 : 0.6));
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${grad([[0, '#2a3a5a'], [0.35, '#6a8ab8'], [0.5, '#c8d8e8'], [1, '#c8d0d8']])}"/>`;
    g += glow(900, 640, 420, '#ffe0a8', 0.25 + 0.35 * warm);
    reseed(3); for (let i = 0; i < 5; i++) g += `<ellipse cx="${(rnd() * 1300 + t * 12) % 1400 - 200}" cy="${200 + rnd() * 400}" rx="${120 + rnd() * 80}" ry="30" fill="#fff" opacity="0.35"/>`;
    g += par(-k * 20, 0, street(1180, opens));
    g += `<rect x="-900" y="1220" width="2880" height="900" fill="${V('#5a5e66', 0.12, 0.3)}"/><path d="M-900,1260 L1980,1260" stroke="#8a8e96" stroke-width="6"/>`;
    g += par(-k * 60, 0, mailbox(820, 1300, 1.0) + thuja(990, 1320, 1.2));
    // Уве
    const ox = 600, oy = 1940, os = 1.7, og = geo(ox, oy, os, OVE);
    const nb = [ox + 70, og.sy + 150]; // блокнот у груди (правая рука)
    const point = [lerp(ox - 330, ox - 300, wave(t, 2.2) * 0.5 + 0.5), og.sy + 230 + wave(t, 2.2) * 14]; // тычет вниз-влево, в велосипед
    const L = write > 0 ? [lerp(point[0], nb[0] - 30, write) + wave(t, 6) * 8 * write, lerp(point[1], nb[1] - 16, write)] : point;
    const notebook = (hx, hy) => `<g transform="rotate(-12 ${hx} ${hy})"><rect x="${hx - 46}" y="${hy - 70}" width="92" height="120" rx="6" fill="#f2ead4" stroke="#8a7a5a" stroke-width="3"/>${[0, 1, 2, 3].map((i) => `<path d="M${hx - 34},${hy - 46 + i * 22} l${i < 2 + write * 2 ? 66 : 20},0" stroke="#5a6a8a" stroke-width="3"/>`).join('')}<rect x="${hx - 48}" y="${hy - 74}" width="96" height="12" fill="#8a3a2a"/></g>`;
    const pen = (hx, hy) => write > 0.2 ? `<path d="M${hx + 6},${hy - 20} l-26,40" stroke="#1a2a4a" stroke-width="7" stroke-linecap="round"/>` : `<path d="M${hx - 24},${hy - 6} l-34,-6" stroke="#e8b294" stroke-width="14" stroke-linecap="round"/>`;
    g += ove(ox, oy, os, { look: lerp(-0.9, 0, turn), frown: lerp(0.75, 0.6, turn), shout: write < 1 ? (0.6 + 0.4 * Math.abs(wave(t, 2.6))) * (1 - write) : 0, blink: blink(t, 0.8), R: nb, RH: notebook, L, LH: pen, elbowUp: false });
    // велосипед — передний план
    g += par(-k * 120, k * 40, bicycle(280, 1620, 1.5, '#c83a3a', -8) + hedge(-300, 120, 1700, 160, '#2e5a32'));
    const cam = camTo(lerp(1.0, 1.35, k), lerp(540, ox - 40, k), lerp(980, og.headY + 120, k), 540, lerp(980, 1010, k));
    return { cam, els: [g, grade(warm > 0.5 ? '#ffc890' : '#8ab0e0', 0.2), topShade(830, 0.7)] };
  },

  // 2. Общий, уровень глаз. Проезд вбок слева направо за Уве. Железнодорожное депо, серый день.
  // Схема мира (x −200…1600): кирпичная стена (y 300–1480), пол-перрон g=1480; слева дверь (проём x 120–330, y 860–1480), над ней табличка
  // «ДЕПО» (kinoplot.film мелко внизу); в проёме начальник в белой рубашке (x 225); на стене справа от двери отрывной календарь (x 470, y 920);
  // дальше — открытые ворота (x 900–1500, y 760–1480), в них локомотив (x 1250) с паром; Уве с коробкой идёт x 360 → 760.
  // «Уве» (0) — стикер; «сорок три года» (1.6–2.07) — календарь листает 1972 → 2015; «выставили» (4.4) — начальник жестом «на выход»;
  // «дверь» (4.97) — дверь захлопывается, из коробки вылетает кружка. Камера: x 60 → −220.
  depot(t, T) {
    const walk = io(clamp(t / (T * 0.92))), flip = clamp((t - at(1.55)) / 0.9), gesture = io(clamp((t - at(4.35)) / 0.3)), slam = io(clamp((t - at(4.8)) / 0.25)), mug = clamp((t - at(4.97)) / 0.7);
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${grad([[0, '#4a5058'], [0.4, '#8a9098'], [1, '#6a6e74']])}"/>`;
    // кирпичная стена
    g += `<rect x="-400" y="300" width="2200" height="1180" fill="${V('#8a4a34', 0.1, 0.25)}"/>`;
    for (let r = 0; r < 30; r++) for (let c = 0; c < 26; c++) g += `<rect x="${-400 + c * 86 + (r % 2) * 43}" y="${300 + r * 40}" width="82" height="36" fill="${shade('#8a4a34', ((r * 7 + c * 13) % 9 - 4) * 0.02)}"/>`;
    // ворота и локомотив
    g += `<rect x="900" y="760" width="600" height="720" fill="${V('#b8c0c8', 0.1, 0.3)}"/><path d="M900,1380 L1500,1380" stroke="#5a5a5a" stroke-width="10"/>`;
    g += `<rect x="1000" y="900" width="560" height="440" rx="30" fill="${V('#b8302a', 0.2, 0.3)}"/><rect x="1060" y="960" width="160" height="120" rx="12" fill="#2a3a4a"/><rect x="1000" y="1180" width="560" height="40" fill="#e8c84a"/><circle cx="1110" cy="1360" r="44" fill="#1a1a1a"/><circle cx="1400" cy="1360" r="44" fill="#1a1a1a"/>`;
    for (let i = 0; i < 6; i++) { const k2 = (t * 0.4 + i / 6) % 1; g += `<circle cx="${1180 + wave(t, 0.3, i) * 30 + k2 * 60}" cy="${880 - k2 * 300}" r="${40 + k2 * 90}" fill="#f4f4f4" opacity="${0.5 * (1 - k2)}"/>`; }
    g += `<rect x="880" y="740" width="20" height="740" fill="#3a3a3e"/><rect x="1500" y="740" width="20" height="740" fill="#3a3a3e"/><rect x="880" y="730" width="640" height="24" fill="#3a3a3e"/>`;
    // календарь: годы
    const yr = Math.round(lerp(1972, 2015, io(flip)));
    g += `<rect x="400" y="860" width="150" height="170" rx="6" fill="#f4f0e6" stroke="#5a5a5a" stroke-width="3"/><rect x="400" y="860" width="150" height="36" fill="#c8323a"/>` + txt(475, 990, String(yr), 44, '#1a1a1a', 1, 0, 800, 'Montserrat, sans-serif', 0);
    if (flip > 0 && flip < 1) for (let i = 0; i < 3; i++) { const p = (flip * 6 + i / 3) % 1; g += `<rect x="${420 + p * 120}" y="${900 + p * 260}" width="110" height="110" fill="#f4f0e6" opacity="${1 - p}" transform="rotate(${p * 90} ${475 + p * 120} ${950 + p * 260})"/>`; }
    // дверь, табличка
    g += `<rect x="100" y="840" width="250" height="640" fill="#2a2a2e"/><rect x="120" y="860" width="210" height="620" fill="${V('#3a3428', 0.1, 0.3)}"/>` + glow(225, 1100, 200, '#ffe8b0', 0.3);
    g += `<rect x="90" y="760" width="270" height="64" rx="6" fill="#1e3a5a"/>` + txt(225, 806, 'ДЕПО', 40, '#f4f0e6', 1, 0, 800, 'Montserrat, sans-serif', 6) + txt(225, 818, 'kinoplot.film', 9, '#f4f0e6', 0.5, 0, 700, 'Manrope, sans-serif', 0);
    // начальник в проёме
    const bx = 225, by = 1480, bs = 1.0;
    if (slam < 1) g += boss(bx, by, bs, { look: 0.8, R: gesture > 0 ? [lerp(bx + 100, bx + 230, gesture), lerp(geo(bx, by, bs, BOSS).sy + 210, geo(bx, by, bs, BOSS).sy + 40, gesture)] : undefined, blink: blink(t, 2) });
    // дверь закрывается: полотно из распахнутого (узкая полоска слева) в закрытое
    const dw = lerp(36, 210, slam);
    g += `<rect x="120" y="860" width="${dw}" height="620" fill="${V('#4a6a5a', 0.15, 0.25)}" stroke="#2a3a30" stroke-width="4"/>` + (slam > 0.6 ? `<circle cx="${120 + dw - 30}" cy="1180" r="9" fill="#d8c890"/>` : '');
    // перрон
    g += `<rect x="-900" y="1480" width="2880" height="800" fill="${V('#7a7c80', 0.1, 0.3)}"/><path d="M-900,1490 L1980,1490" stroke="#e8d070" stroke-width="10"/>`;
    // Уве с коробкой
    const ox = lerp(360, 600, walk), oy = 1800, os = 1.25, og = geo(ox, oy, os, OVE), step = wave(t, 1.6);
    const boxC = [ox + 6, og.sy + 150];
    const box = `<g transform="rotate(${wave(t, 1.6) * 1.5} ${boxC[0]} ${boxC[1]})"><rect x="${boxC[0] - 120}" y="${boxC[1] - 90}" width="240" height="150" fill="${V('#c8a06a', 0.15, 0.25)}"/><path d="M${boxC[0] - 120},${boxC[1] - 90} l-30,-30 l60,0 Z M${boxC[0] + 120},${boxC[1] - 90} l30,-30 l-60,0 Z" fill="#b8905a"/>` +
      `<rect x="${boxC[0] - 80}" y="${boxC[1] - 150}" width="70" height="90" fill="#5a3a2a" stroke="#d8c8a0" stroke-width="5"/><rect x="${boxC[0] + 20}" y="${boxC[1] - 170}" width="30" height="110" rx="10" fill="#2a5a7a"/>` + (mug <= 0 ? `<rect x="${boxC[0] + 60}" y="${boxC[1] - 130}" width="44" height="50" rx="6" fill="#f4f0e6"/>` : '') + `</g>`;
    g += ove(ox, oy, os, { look: 0.6, step: step * 0.6, L: [boxC[0] - 112, boxC[1] - 10], R: [boxC[0] + 112, boxC[1] - 10], frown: 0.75, blink: blink(t, 1.4), over: box });
    if (mug > 0) { // кружка: синяя, с белой полосой, ободком и ушком; падает и ложится на бок, брызги кофе
      const m = Math.min(1, mug), mx = boxC[0] + 82 + m * 150, my = Math.min(1452, boxC[1] - 105 - Math.sin(m * Math.PI) * 120 + m * m * 300);
      const cup = (x, y) => `<path d="M${x + 26},${y - 16} q26,0 26,18 q0,18 -26,18" stroke="#2a5a9a" stroke-width="9" fill="none"/><rect x="${x - 28}" y="${y - 32}" width="56" height="64" rx="8" fill="#2f6ab0"/><rect x="${x - 28}" y="${y - 6}" width="56" height="12" fill="#f4f0e6"/><ellipse cx="${x}" cy="${y - 32}" rx="28" ry="8" fill="#1a3a6a"/>`;
      g += `<g transform="rotate(${m * 450} ${mx} ${my})">${cup(mx, my)}</g>`;
      if (m > 0.85) for (let i = 0; i < 5; i++) { const q = clamp((mug - 0.85) / 0.4); g += `<circle cx="${mx + 50 + i * 18 * q}" cy="${my + 30 - Math.sin(q * Math.PI) * (20 + i * 8)}" r="${7 - i}" fill="#5a3a1a" opacity="${1 - q * 0.5}"/>`; }
      if (m >= 1) g += `<ellipse cx="${mx + 80}" cy="${my + 30}" rx="${60 * clamp((mug - 1) / 0.3)}" ry="10" fill="#4a2e14" opacity="0.8"/>`;
    }
    const cam = { z: 1.08, x: lerp(60, -90, walk), y: -30 };
    return { cam, els: [g, grade('#a8b8d0', 0.2), topShade(840, 0.7), screen(cam, sticker(STICKERS.s2, t, 0))] };
  },

  // 3. Сверхобщий, верхний ракурс. Кран вниз от берёз к Уве. Кладбище в утреннем тумане.
  // Схема: небо и верхушки берёз (y −400…400, видно в начале); трава y 700+ с рядами камней по диагонали (перспектива, вдаль меньше);
  // дорожка из левого низа к центру; Уве (x 520, g 1300, s 0.75) в кепке у камня «СОНЯ» (x 640, g 1300); берёзы слева/справа, ели по краям;
  // передний план — еловые лапы сверху и снизу. t0 — птицы с берёзы; «каждое утро» (1.13) — наклоняется, кладёт цветы; «цветы» (2.67) — стикер;
  // «больше нет» (3.4) — луч сквозь туман на камень, Уве снимает кепку. Камера: y −420 → 0, z 1.0 → 1.08.
  grave(t, T) {
    const k = io(clamp(t / (T * 0.92)));
    const bend = io(clamp((t - at(1.1)) / 0.6)) * (1 - io(clamp((t - at(2.4)) / 0.5))), placed = clamp((t - at(1.6)) / 0.3), ray = io(clamp((t - at(3.35)) / 0.7)), capOff = io(clamp((t - at(3.5)) / 0.4));
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${grad([[0, '#8a98a8'], [0.3, '#c8d0d4'], [0.5, '#9aa890'], [1, '#5a7048']])}"/>`;
    g += `<rect x="-900" y="700" width="2880" height="1500" fill="${V('#6a8a4a', 0.15, 0.3)}"/>`;
    // туман
    for (let i = 0; i < 6; i++) g += `<ellipse cx="${(i * 260 + t * 18) % 1500 - 200}" cy="${760 + i * 40}" rx="300" ry="50" fill="#e8ecee" opacity="${0.35 - ray * 0.15}"/>`;
    // берёзы и ели (дальний план)
    g += fir(-60, 820, 1.2) + birch(140, 840, 1.0, t, 1) + birch(940, 830, 1.05, t, 2) + fir(1120, 820, 1.3);
    g += birds(t, 5, 900, 120, D, 140);
    // дорожка
    g += `<path d="M-200,1920 Q300,1500 520,1320 L600,1300 Q420,1520 160,1920 Z" fill="#b8ae98" opacity="0.8"/>`;
    // камни рядами по диагонали
    for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) {
      const y = 820 + r * r * 22 + r * 60, x = -80 + c * 190 + r * 40 - (r % 2) * 60, s = 0.4 + r * 0.14;
      if (Math.abs(x - 640) < 90 && Math.abs(y - 1260) < 80) continue;
      g += `<path d="M${x - 40 * s},${y} L${x - 40 * s},${y - 70 * s} Q${x},${y - 100 * s} ${x + 40 * s},${y - 70 * s} L${x + 40 * s},${y} Z" fill="${V('#9a9a98', 0.2, 0.3)}"/><ellipse cx="${x}" cy="${y + 4}" rx="${50 * s}" ry="${8 * s}" fill="#2a3a1a" opacity="0.3"/>`;
    }
    // камень Сони + цветы
    g += `<path d="M590,1300 L590,1180 Q640,1140 690,1180 L690,1300 Z" fill="${V('#8a8a8c', 0.25, 0.3)}"/>` + txt(640, 1230, 'СОНЯ', 20, '#3a3a3a', 0.9, 0, 800, 'Montserrat, sans-serif', 2);
    if (ray > 0) g += `<path d="M900,-200 L1100,-200 L720,1320 L560,1320 Z" fill="${grad([[0, '#fff4d0', 0], [0.6, '#fff4d0', 0.35 * ray], [1, '#fff4d0', 0.5 * ray]])}"/>` + glow(640, 1240, 140, '#fff4c8', 0.6 * ray);
    const bouquet = (hx, hy) => `<g>${[[-14, -40], [0, -52], [14, -38], [-6, -30], [10, -26]].map(([dx, dy], i) => `<path d="M${hx},${hy} L${hx + dx},${hy + dy}" stroke="#3a6a2a" stroke-width="3"/><circle cx="${hx + dx}" cy="${hy + dy}" r="9" fill="${['#f08aa8', '#f4b0c4', '#e86a8a', '#f8c8d4', '#f08aa8'][i]}"/>`).join('')}</g>`;
    if (placed >= 1) g += bouquet(640, 1300);
    const ox = 520, oy = 1300, os = 0.75, og = geo(ox, oy, os, OVE);
    const hand = placed < 1 ? [lerp(ox + 70, 625, bend), lerp(og.sy + 150, 1290, bend)] : [lerp(625, ox + 70, 1 - bend), lerp(1290, og.sy + 170, 1 - bend)];
    const capHand = [lerp(ox - 80, ox - 30, capOff), lerp(og.sy + 170, og.headY - 30, capOff * (1 - capOff) * 4 * 0.6 + capOff * 0.4)];
    g += ove(ox, oy, os, { lean: bend * 7, nod: bend * 3, look: 0.8, frown: 0.2, worried: true, capOff: capOff > 0.5, R: hand, RH: placed < 1 ? bouquet : undefined, L: capOff > 0 ? capHand : undefined, LH: capOff > 0.5 ? (hx, hy) => `<ellipse cx="${hx}" cy="${hy}" rx="32" ry="16" fill="#7a7a76"/>` : undefined, closed: ray > 0.6 });
    // ели — передний план
    g += par(0, -k * 120, `<path d="M-200,1700 Q100,1600 380,1760 L380,2200 L-200,2200 Z" fill="#1a2e1e"/><path d="M800,1760 Q1000,1640 1300,1700 L1300,2200 L800,2200 Z" fill="#1a2e1e"/>` + fir(-40, 2100, 1.6, '#142a1a') + fir(1140, 2120, 1.5, '#142a1a'));
    const cam = { z: lerp(1.0, 1.08, k), x: lerp(20, -30, k), y: lerp(420, 0, k) };
    return { cam, els: [g, grade(ray > 0.3 ? '#ffe0b0' : '#b0c0d0', 0.22), topShade(820, 0.6), screen(cam, sticker(STICKERS.s3, t, 1))] };
  },

  // 4. Крупный → средний, уровень глаз. Медленный наезд + сдвиг к фото Сони и обратно. Гостиная Уве, тёплый закат.
  // Схема: стена с обоями (полосы), ковёр-вышивка (x 140–380, y 760–1000); справа окно (x 800–1120, y 640–1360) с белыми занавесками,
  // за окном закат; слева комод (x 20–360, верх y 1360) с фото Сони в рамке (x 150, y 1260) и часами (x 290); Уве (x 600, g 1980, s 1.75,
  // лицо y≈920) в синем костюме; передний план — спинка кресла (x 100–420, y 1580+). Руки: затягивает галстук (t 0–1.6) → одёргивает пиджак (1.83)
  // → вдоль тела; «к ней» (2.69) — голову к фото, рамка светится; «грохот» (4.13) — вспышка в окне, рамка подпрыгивает, голова к окну.
  suit(t, T) {
    const k = io(clamp(t / (T * 0.95)));
    const tie = clamp(t / 1.5), tug = io(clamp((t - at(1.75)) / 0.35)), toPhoto = io(clamp((t - at(2.55)) / 0.45)), bang = clamp((t - at(4.1)) / 0.25), back = io(clamp((t - at(4.05)) / 0.25));
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${V('#6a5a44', 0.1, 0.3)}"/>`;
    for (let i = 0; i < 16; i++) g += `<rect x="${-300 + i * 110}" y="-900" width="40" height="3000" fill="#7a6a50" opacity="0.5"/>`;
    g += `<rect x="140" y="760" width="240" height="240" fill="${V('#8a3a2a', 0.15, 0.25)}" stroke="#d8b878" stroke-width="10"/><path d="M180,960 L260,800 L340,960 Z" fill="#d8b878" opacity="0.6"/>`;
    // окно
    g += `<rect x="800" y="640" width="320" height="720" fill="${grad([[0, '#ff9a5a'], [0.6, '#ffd08a'], [1, '#c8783a']])}"/>` + glow(960, 1000, 300, '#fff0c0', 0.5);
    if (bang > 0) g += glow(960, 1000, 600, '#ffffff', 0.9 * Math.max(0, 1 - bang * 0.8)) + `<rect x="800" y="640" width="320" height="720" fill="#fff" opacity="${0.7 * Math.max(0, 1 - bang)}"/>`;
    g += `<path d="M960,640 L960,1360 M800,1000 L1120,1000" stroke="#f4f0e6" stroke-width="14"/><rect x="786" y="626" width="348" height="748" fill="none" stroke="#f4f0e6" stroke-width="16"/>`;
    g += `<path d="M770,600 Q${820 + wave(t, 0.3) * 10},1000 790,1400 L860,1400 Q${880 + wave(t, 0.3) * 8},1000 850,600 Z" fill="#f8f4ea" opacity="0.92"/><path d="M1150,600 Q${1100 + wave(t, 0.3, 1) * 10},1000 1130,1400 L1060,1400 Q${1040 + wave(t, 0.3, 1) * 8},1000 1070,600 Z" fill="#f8f4ea" opacity="0.92"/>`;
    // комод, часы, фото Сони
    g += `<g transform="translate(130 0)"><rect x="0" y="1360" width="380" height="600" fill="${V('#5a3a24', 0.2, 0.3)}"/><rect x="-10" y="1340" width="400" height="30" fill="#6a4a2c"/>`;
    const jump = bang > 0 ? Math.sin(Math.min(1, bang * 2) * Math.PI) * 30 : 0;
    g += glow(280, 1250, 240, '#ffd890', 0.95 * toPhoto * (1 - back));
    g += `<g transform="rotate(${-jump * 0.3} 150 1340) translate(0 ${-jump})"><rect x="85" y="1170" width="130" height="170" fill="#c8a050"/><rect x="97" y="1182" width="106" height="146" fill="#e8dcc0"/><circle cx="150" cy="1240" r="30" fill="#f2c8a8"/><path d="M118,1250 Q112,1200 150,1196 Q188,1200 182,1250 Q176,1222 150,1222 Q124,1222 118,1250 Z" fill="#e0b868"/><path d="M114,1328 Q150,1270 186,1328 Z" fill="#f2c840"/><path d="M138,1252 Q150,1262 162,1252" stroke="#8a3a30" stroke-width="3" fill="none"/></g>`;
    g += `<circle cx="300" cy="1290" r="44" fill="#f4f0e6" stroke="#8a6a3a" stroke-width="8"/><path d="M300,1290 L300,1260 M300,1290 L${300 + Math.cos(t * 0.6) * 22},${1290 + Math.sin(t * 0.6) * 22}" stroke="#1a1a1a" stroke-width="4"/></g>`;
    // Уве
    const ox = 660, oy = 1980, os = 1.75, og = geo(ox, oy, os, OVE_SUIT);
    const knot = [ox + (tie < 1 ? wave(t, 1.8) * 10 : 0), og.top + 80];
    const Lt = tug > 0 ? [lerp(knot[0] - 26, ox - 90, tug), lerp(knot[1] + 20, og.ty - 20, tug)] : [knot[0] - 26, knot[1] + 20];
    const Rt = tug > 0 ? [lerp(knot[0] + 10, ox + 90, tug), lerp(knot[1] - 6, og.ty - 20, tug)] : [knot[0] + 10, knot[1] - 6 + wave(t, 1.8) * 12];
    const rel = io(clamp((t - at(2.4)) / 0.5));
    const dL = down(ox, oy, os, OVE_SUIT, -1), dR = down(ox, oy, os, OVE_SUIT, 1);
    const L = rel > 0 ? [lerp(Lt[0], dL[0], rel), lerp(Lt[1], dL[1], rel)] : Lt, Rr = rel > 0 ? [lerp(Rt[0], dR[0], rel), lerp(Rt[1], dR[1], rel)] : Rt;
    const look = bang > 0 || back > 0 ? lerp(-0.9, 0.9, back) : lerp(0, -0.9, toPhoto);
    g += oveSuit(ox, oy, os, { look, frown: lerp(0.55, 0.15, toPhoto) + back * 0.4, worried: toPhoto < 0.5 || back > 0.5, tieY: (1 - tie) * 18, L, R: Rr, elbowUp: false, blink: blink(t, 1.1) && back === 0, browUp: back, shout: back * 0.55, nod: toPhoto * (1 - back) * 4 });
    // спинка кресла — передний план
    g += par(-k * 50, 0, `<path d="M-60,1920 L-40,1640 Q-30,1560 60,1560 L330,1560 Q420,1560 430,1640 L450,1920 Z" fill="${V('#6a2a2a', 0.2, 0.35)}"/><path d="M-20,1600 Q190,1580 400,1600" stroke="#8a3a3a" stroke-width="8" fill="none"/>`);
    const fx = lerp(ox - 40, 470, toPhoto * (1 - back)) + back * 200, fy = og.headY + 150;
    const cam = camTo(lerp(1.15, 1.3, k), fx, fy, 540, 1000);
    const flash = bang > 0 ? Math.max(0, 1 - bang * 0.7) : 0; // «грохот»: белая вспышка из окна на весь кадр
    return { cam, els: [g, grade('#ffb070', 0.26), topShade(820, 0.7), flash > 0 ? `<rect x="-200" y="-200" width="1480" height="2320" fill="${grad([[0, '#ffffff', 0.15 * flash], [1, '#fff4d8', 0.15 * flash]])}"/>` + glow(1080, 1000, 700, '#ffffff', 0.85 * flash) : ''] };
  },

  // 5. Общий, верхний ракурс через окно Уве. Панорама справа налево: от машины к почтовому ящику.
  // Схема: рама окна и занавеска по краям кадра (передний план, x < 80 и x > 1000, верх y < 380); асфальт и газон сверху вниз;
  // дорожка к дому Уве, его почтовый ящик (x 330, g 1240); машина с прицепом носом вправо: прицеп x 760 → 520, машина x 1250 → 1010 (сдаёт назад);
  // в машине Патрик в очках; Парване (x 640, g 1500) на тротуаре машет «стоп»; девочки у изгороди (x 180, 260, g 1520).
  // «трейлером» (1.23) — прицеп въезжает в ящик; «прямо» (1.8) — ящик гнётся, письма летят по дугам; «ящик» (2.87) — Парване хватается за голову.
  trailer(t, T) {
    const k = io(clamp(t / (T * 0.92)));
    const back = io(clamp(t / at(1.23))), hit = clamp((t - at(1.23)) / 0.25), letters = clamp((t - at(1.6)) / 1.2), head = io(clamp((t - at(2.8)) / 0.3));
    const jolt = hit > 0 && hit < 1 ? Math.sin(hit * Math.PI * 3) * 8 * (1 - hit) : 0;
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${V('#7aa05a', 0.15, 0.25)}"/>`;
    // дома напротив (верх кадра — уходит под текст)
    g += `<rect x="-900" y="300" width="2880" height="420" fill="${V('#c84a3a', 0.1, 0.3)}"/><rect x="-900" y="260" width="2880" height="60" fill="#2a2a30"/>`;
    for (let i = 0; i < 8; i++) g += `<rect x="${-300 + i * 260}" y="440" width="120" height="120" fill="#2a3448" stroke="#f4f2ec" stroke-width="6"/><rect x="${-220 + i * 260}" y="600" width="60" height="120" fill="#3a4a5a"/>`;
    g += hedge(-900, 1980, 800, 70);
    // асфальт, тротуар
    g += `<rect x="-900" y="820" width="2880" height="560" fill="${V('#6a6e74', 0.1, 0.2)}"/><path d="M-900,1080 L1980,1080" stroke="#e8e8e0" stroke-width="6" stroke-dasharray="60 50"/>`;
    g += `<rect x="-900" y="1380" width="2880" height="90" fill="#b4b2aa"/><path d="M-900,1380 L1980,1380" stroke="#8a8a86" stroke-width="6"/>`;
    g += `<rect x="190" y="1470" width="150" height="800" fill="#c8c0b0"/>`;
    // почтовый ящик Уве (kinoplot.film мелко на стойке)
    g += mailbox(270, 1420, 1.9, hit > 0 ? Math.min(1, hit * 1.2) : 0, true);
    if (letters > 0) for (let i = 0; i < 7; i++) { const a = -2.6 + i * 0.42, d = letters * (200 + i * 34); const lx = 280 + Math.cos(a) * d, ly = 1040 + Math.sin(a) * d * 0.7 + letters * letters * 300; g += `<rect x="${lx - 30}" y="${ly - 20}" width="60" height="40" fill="#f8f4ea" stroke="#b8b0a0" stroke-width="2" transform="rotate(${letters * (120 + i * 60)} ${lx} ${ly})"/>`; }
    if (hit > 0 && hit < 1) g += `<g opacity="${1 - hit}">${[0, 1, 2, 3, 4].map((i) => `<path d="M${360 + Math.cos(i * 1.3) * 40},${1200 + Math.sin(i * 1.3) * 40} l${Math.cos(i * 1.3) * 60},${Math.sin(i * 1.3) * 60}" stroke="#fff6c8" stroke-width="8" stroke-linecap="round"/>`).join('')}</g>`;
    // прицеп и машина (сдают назад справа налево)
    const ts = 1.15, tx = lerp(1000, 560, back) + jolt, cx = tx + 640 * ts;
    g += trailer(tx, 1370, ts);
    const ws = 1.15, wy = 1370, clip = 'cw5';
    const win = `M${cx - 152 * ws},${wy - 160 * ws} L${cx - 100 * ws},${wy - 244 * ws} L${cx + 86 * ws},${wy - 244 * ws} L${cx + 160 * ws},${wy - 160 * ws} Z`;
    const inner = `<clipPath id="${clip}"><path d="${win}"/></clipPath><g clip-path="url(#${clip})">${figure(cx + 70, wy - 60, 0.62, { ...PATRICK, pose: 'sit', look: -0.9, worried: true, noL: true, noR: true })}</g>`;
    g += saab(cx, wy, ws, inner).replace(/#5a7aa8/g, '#8a8e94');
    // девочки — у газона слева внизу
    const g1 = geo(240, 1860, 0.62, GIRL1);
    g += girl1(240, 1860, 0.62, { look: 0.6, smile: head < 0.5, L: head > 0 ? [240 - 34, g1.headY + 50] : undefined, R: head > 0 ? [240 + 34, g1.headY + 50] : undefined });
    g += girl2(335, 1880, 0.58, { look: 0.7, smile: head < 0.5, R: head > 0 ? [335 + 10, geo(335, 1880, 0.58, GIRL2).headY + 48] : undefined });
    // Парване: «стоп» двумя руками в стороны → за голову
    const px = 820, py = 1800, ps = 1.15, pg = geo(px, py, ps, PARV);
    const wv = wave(t, 2.6) * 26;
    const PL = [lerp(px - 210 + wv * 0.4, px - pg.hr * 1.25, head), lerp(pg.headY - 70 + wv, pg.headY - 20, head)];
    const PR = [lerp(px + 210 - wv * 0.4, px + pg.hr * 1.25, head), lerp(pg.headY - 70 - wv, pg.headY - 20, head)];
    g += parv(px, py, ps, { look: lerp(0.9, -0.7, clamp((t - at(1.4)) / 0.4)), L: PL, R: PR, smile: false, worried: true, blink: blink(t, 0.4) });
    // рама окна Уве — тонкая, передний план в экранных координатах; край занавески слева
    let fr = `<rect x="-900" y="-900" width="930" height="3720" fill="${V('#f4f0e6', 0.05, 0.25)}"/><rect x="1050" y="-900" width="930" height="3720" fill="${V('#f4f0e6', 0.05, 0.25)}"/>`;
    fr += `<path d="M-60,-200 Q${30 + wave(t, 0.4) * 12},900 -10,2100 L90,2100 Q${100 + wave(t, 0.4) * 8},900 60,-200 Z" fill="#f8f4ea" opacity="0.9"/>`;
    const cam = { z: 1.0, x: lerp(-110, 60, k), y: -60 };
    return { cam, els: [g, grade('#ffe8b0', 0.16), topShade(800, 0.65), screen(cam, fr)] };
  },

  // 6. Средний, нижний ракурс с крыльца. Кран вверх: от стучащей руки к лицам. Крыльцо Уве, тёплый день.
  // Схема: фасад (стена бело-серая, доски), дверь Уве (x 210–470, y 700–1560) с номером «12», косяк с отрывным календарём (x 520, y 900);
  // горшок с геранью (x 600, g 1580); коврик; Парване (x 780, g 1900, s 1.55, лицо y≈960) — профиль к двери, левая рука стучит, правая на животе;
  // ступени — передний план снизу. t0 — стук (дуги-звук), листки календаря слетают; «беременная» (0.87) — ладонь на живот, улыбка;
  // «каждый раз» (2.47) — второй стук; «уйти» (4.2) — дверь распахивается: Уве в синем костюме, хмурый; Парване протягивает тарелку с печеньем.
  door(t, T) {
    const k = io(clamp(t / (T * 0.92)));
    const knockA = t < 0.7 ? Math.abs(Math.sin(t * 14)) : 0, knockB = t > at(2.45) && t < at(3.1) ? Math.abs(Math.sin((t - at(2.45)) * 14)) : 0, knock = Math.max(knockA, knockB);
    const belly = io(clamp((t - at(0.8)) / 0.4)), open = io(clamp((t - at(4.1)) / 0.4)), plate = io(clamp((t - at(4.3)) / 0.35)), cal = clamp(t / 0.8) + clamp((t - at(2.47)) / 0.8);
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${V('#dcdad2', 0.05, 0.2)}"/>`;
    for (let i = 0; i < 40; i++) g += `<path d="M-900,${-400 + i * 70} L1980,${-400 + i * 70}" stroke="#b8b4aa" stroke-width="3"/>`;
    g += glow(900, 500, 600, '#fff0c0', 0.4);
    // дверь и проём
    g += `<rect x="190" y="680" width="300" height="900" fill="#2a2a2e"/>`;
    if (open > 0) g += `<rect x="210" y="700" width="260" height="880" fill="${V('#4a3a2c', 0.1, 0.3)}"/>` + glow(340, 1100, 220, '#ffd8a0', 0.4 * open);
    // Уве в проёме (за полотном)
    if (open > 0) { const ox = 345, oy = 1980, os = 1.4; g += `<g opacity="${clamp(open * 1.4)}">${oveSuit(ox, oy, os, { look: 0.9, frown: 0.85, worried: true, blink: false })}</g>`; }
    const dw = lerp(260, 40, open);
    g += `<rect x="210" y="700" width="${dw}" height="880" fill="${V('#2a4a6a', 0.15, 0.3)}" stroke="#1a2a3a" stroke-width="4"/>`;
    if (open < 0.5) g += `<rect x="250" y="760" width="180" height="300" fill="none" stroke="#1a3048" stroke-width="6"/><rect x="250" y="1120" width="180" height="380" fill="none" stroke="#1a3048" stroke-width="6"/>` + txt(340, 740, '12', 34, '#e8d8a0', 1, 0, 800) + `<circle cx="440" cy="1180" r="12" fill="#d8c890"/>`;
    g += `<rect x="180" y="670" width="320" height="24" fill="#f4f2ec"/><rect x="180" y="670" width="22" height="920" fill="#f4f2ec"/><rect x="480" y="670" width="22" height="920" fill="#f4f2ec"/>`;
    // календарь на косяке
    g += `<rect x="520" y="880" width="110" height="130" fill="#f4f0e6" stroke="#5a5a5a" stroke-width="3"/><rect x="520" y="880" width="110" height="28" fill="#c8323a"/>` + txt(575, 980, String(Math.min(30, 12 + Math.floor(cal * 4))), 50, '#1a1a1a', 1, 0, 800);
    for (let i = 0; i < 2; i++) { const p = ((cal * 2 + i * 0.5) % 1); if (cal > 0 && cal < 2) g += `<rect x="${530 + p * 100}" y="${910 + p * 300}" width="90" height="90" fill="#f4f0e6" opacity="${1 - p}" transform="rotate(${p * 120} ${575 + p * 100} ${955 + p * 300})"/>`; }
    // герань
    g += `<path d="M560,1580 L580,1490 L700,1490 L720,1580 Z" fill="${V('#b8583a', 0.2, 0.3)}"/>`;
    reseed(12); for (let i = 0; i < 9; i++) g += `<circle cx="${590 + rnd() * 100}" cy="${1440 + rnd() * 50 + wave(t, 0.5, i) * 3}" r="${16 + rnd() * 8}" fill="${i % 3 ? '#3a7a3a' : '#e83a4a'}"/>`;
    // крыльцо
    g += `<rect x="-900" y="1580" width="2880" height="700" fill="${V('#a8a49a', 0.1, 0.3)}"/>`;
    // звук стука
    if (knock > 0.5) for (let i = 1; i < 4; i++) g += `<path d="M${500 + i * 22},${1080 - i * 20} q18,30 0,60" stroke="#2a2a2a" stroke-width="5" fill="none" opacity="${0.6 - i * 0.12}"/>`;
    // Парване
    const px = 790, py = 1900, ps = 1.55, pgo = geo(px, py, ps, PARV);
    const knockHand = [lerp(520 + knock * 26, px - 220, plate), lerp(1100, pgo.sy + 120, plate)];
    const cookies = (hx, hy) => `<ellipse cx="${hx - 40}" cy="${hy - 10}" rx="90" ry="22" fill="#f4f0e6" stroke="#c8c0b0" stroke-width="3"/>` + [[-80, -20], [-50, -26], [-20, -18], [-60, -36], [-30, -38]].map(([dx, dy]) => `<circle cx="${hx + dx}" cy="${hy + dy}" r="16" fill="#c8884a"/><circle cx="${hx + dx - 4}" cy="${hy + dy - 3}" r="3" fill="#5a3a1a"/>`).join('');
    g += parv(px, py, ps, { look: -0.9, smile: belly > 0.5 && open < 0.5, L: knockHand, LH: plate > 0.3 ? cookies : undefined, R: [lerp(px + 110, px + 30, belly), lerp(pgo.sy + 230, pgo.ty - 60, belly)], blink: blink(t, 0.6), elbowUp: false });
    // ступенька — передний план
    g += par(0, -k * 60, `<rect x="-900" y="1820" width="2880" height="60" fill="#8a867c"/><rect x="-900" y="1880" width="2880" height="400" fill="#6a665e"/>`);
    const cam = { z: 1.12, x: 0, y: lerp(-300, 20, k) };
    return { cam, els: [g, grade('#ffe0b0', 0.2), topShade(800, 0.65)] };
  },

  // 7. Общий, уровень глаз сбоку дороги. Проезд вбок вместе с машиной (фон уезжает влево, ближний план быстрее).
  // Схема: небо (y < 820), дальний лес и поле (y 820–1100), дорога g=1420; указатели проплывают справа налево: «H БОЛЬНИЦА →» (x 1400 → −300 к слову
  // «больницу»), знак «Учебная» на «водить»; «сааб» (x 540, g 1420, s 1.25) едет вправо: в салоне Уве ближе к нам (кепка), Парване за рулём дальше,
  // на заднем сиденье кот. «больницу» (0.53) — указатель H мимо; «научи водить» (1.47) — машина подпрыгивает, Уве хватается за ручку, Парване
  // вцепляется в руль; «кота» (2.83) — кот прыгает с заднего сиденья Уве на плечо. Передний план — трава и столбики (быстрый параллакс).
  car(t, T) {
    const v = t * 420;
    const jolt = t > at(1.45) && t < at(2.3) ? Math.sin((t - at(1.45)) * 18) * 14 * Math.exp(-(t - at(1.45)) * 3) : 0, grab = io(clamp((t - at(1.45)) / 0.2)) * (1 - io(clamp((t - at(2.6)) / 0.3))), jump = io(clamp((t - at(2.8)) / 0.4));
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${grad([[0, '#3a7ac8'], [0.45, '#a8d0f0'], [0.55, '#e8f0f0'], [1, '#e8f0f0']])}"/>`;
    reseed(5); for (let i = 0; i < 5; i++) g += `<ellipse cx="${((rnd() * 1400 - t * 20) % 1400 + 1400) % 1400 - 200}" cy="${200 + rnd() * 500}" rx="${120 + rnd() * 80}" ry="34" fill="#fff" opacity="0.6"/>`;
    // дальний лес — медленно
    let far = ''; for (let i = 0; i < 22; i++) { const x = ((i * 110 - v * 0.15) % 2420 + 2420) % 2420 - 600; far += `<path d="M${x - 60},1000 L${x},${820 + (i % 4) * 20} L${x + 60},1000 Z" fill="${shade('#2a4a32', (i % 3) * 0.05)}"/>`; }
    g += far + `<rect x="-900" y="990" width="2880" height="300" fill="${V('#8ab05a', 0.1, 0.2)}"/>`;
    // указатели — средний план
    const signX = 850 - v * 0.9; // H проходит центр на «больницу»
    g += `<rect x="${signX - 6}" y="900" width="12" height="420" fill="#6a6e74"/><rect x="${signX - 160}" y="800" width="320" height="116" rx="10" fill="#1e5aa8" stroke="#fff" stroke-width="6"/><rect x="${signX - 140}" y="822" width="72" height="72" rx="8" fill="#fff"/>` + txt(signX - 104, 880, 'H', 58, '#1e5aa8', 1, 0, 900) + txt(signX + 44, 872, 'БОЛЬНИЦА', 30, '#fff', 1, 0, 800, 'Montserrat, sans-serif', 1);
    const sign2 = 1500 - v * 0.9; // «У» — на «научи водить»
    g += `<rect x="${sign2 - 6}" y="900" width="12" height="420" fill="#6a6e74"/><path d="M${sign2 - 96},900 L${sign2},750 L${sign2 + 96},900 Z" fill="#fff" stroke="#d82a2a" stroke-width="14" stroke-linejoin="round"/>` + txt(sign2, 878, 'У', 58, '#1a1a1a', 1, 0, 900);
    // дорога
    g += `<rect x="-900" y="1290" width="2880" height="300" fill="${V('#5a5e64', 0.1, 0.2)}"/>`;
    for (let i = 0; i < 12; i++) { const x = ((i * 240 - v) % 2880 + 2880) % 2880 - 900; g += `<rect x="${x}" y="1560" width="120" height="10" fill="#f4f4ea"/>`; }
    // машина: в окне передней двери Парване (за рулём, дальше) и Уве (ближе), в заднем окне кот
    const cx = 540, cy = 1520 + jolt, cs = 1.7;
    const win = `M${cx - 152 * cs},${cy - 160 * cs} L${cx - 100 * cs},${cy - 244 * cs} L${cx + 86 * cs},${cy - 244 * cs} L${cx + 160 * cs},${cy - 160 * cs} Z`;
    let inner = `<rect x="${cx - 160 * cs}" y="${cy - 250 * cs}" width="${330 * cs}" height="${100 * cs}" fill="#3a3430"/>`;
    inner += `<ellipse cx="${cx + 120 * cs}" cy="${cy - 186 * cs}" rx="${10 * cs}" ry="${34 * cs}" fill="none" stroke="#1a1a1a" stroke-width="${6 * cs}"/>`;
    inner += figure(cx + 60 * cs, cy - 139 + 40, 0.82, { ...PARV, pose: 'sit', look: grab > 0.3 ? 0.9 : -0.6, worried: grab > 0.3, smile: grab < 0.3, L: [cx + 112 * cs, cy - 170 * cs], R: [cx + 118 * cs, cy - 205 * cs], elbowUp: false });
    const og = geo(cx - 20 * cs + 30, cy - 100 + 50, 0.95, { ...OVE, pose: 'sit' });
    inner += figure(cx - 20 * cs + 30, cy - 100 + 50, 0.95, { ...OVE, pose: 'sit', look: jump > 0.5 ? -0.4 : 0.8, frown: 0.7 + grab * 0.2, squint: jump > 0.6, R: grab > 0 ? [lerp(cx + 20, cx + 40 * cs, grab), lerp(og.sy + 160, cy - 236 * cs, grab)] : undefined, noL: true });
    const cp = [lerp(cx - 100 * cs, cx - 20 * cs - 20, jump), lerp(cy - 170 * cs, og.top + 6, jump) - Math.sin(jump * Math.PI) * 50];
    inner += cat(cp[0], cp[1], 0.5, t, { sit: jump < 0.05 || jump > 0.9, dir: 1, squint: jump > 0.9 });
    g += saab(cx, cy, cs, `<clipPath id="cw7"><path d="${win}"/></clipPath><g clip-path="url(#cw7)">${inner}</g>`);
    // передний план — трава и столбики, быстро
    let fg = ''; for (let i = 0; i < 10; i++) { const x = ((i * 320 - v * 1.7) % 3200 + 3200) % 3200 - 900; fg += `<rect x="${x}" y="1640" width="22" height="160" fill="#f4f4ea"/><rect x="${x}" y="1660" width="22" height="20" fill="#2a2a2a"/>`; }
    for (let i = 0; i < 40; i++) { const x = ((i * 80 - v * 1.7) % 3200 + 3200) % 3200 - 900; fg += `<path d="M${x},1920 Q${x + 10},1760 ${x + 30},${1720 + (i % 5) * 20}" stroke="${shade('#4a7a3a', (i % 4) * 0.05)}" stroke-width="16" fill="none"/>`; }
    g += `<rect x="-900" y="1610" width="2880" height="700" fill="${V('#5a8a3a', 0.1, 0.3)}"/>` + fg;
    const cam = { z: 1.1, x: 0, y: -60 + jolt * 0.2 };
    return { cam, els: [g, grade('#ffe8b0', 0.14), topShade(780, 0.6)] };
  },

  // 8. Крупный (лицо Уве с котом на голове) → растворение во флешбэк: купе поезда в золотом свете.
  // План 1 (до «почему», 2.43): кухня, Уве (x 540, g 2050, s 1.95, лицо y≈930) сидит, на голове кот: шагает и садится; Уве сдувает шерсть,
  // закатывает глаза на «ворчуном» (0.93). План 2: купе — окно в центре (x 260–820, y 720–1160), за ним летят поля и столбы; молодой Уве (x 300, сидит,
  // ноги до пола) слева, Соня (x 780, сидит) справа, смеётся; между ними столик у окна; на «слёзы» (4.27) Соня касается его руки, он краснеет.
  // Камера: план 1 — наезд 1.0 → 1.2; план 2 — отъезд 1.15 → 1.0.
  train(t, T) {
    const mix = io(clamp((t - at(2.2)) / 0.6));
    const k1 = io(clamp(t / at(2.6))), k2 = io(clamp((t - at(2.2)) / (T - at(2.2))));
    let a = '';
    if (mix < 1) {
      const walk = clamp(t / 0.9), roll = io(clamp((t - at(0.9)) / 0.3)) * (1 - io(clamp((t - at(2.0)) / 0.3)));
      a += `<rect x="-900" y="-900" width="2880" height="3720" fill="${V('#c8b890', 0.1, 0.3)}"/>`;
      for (let i = 0; i < 12; i++) for (let j = 0; j < 30; j++) a += `<rect x="${-300 + i * 140}" y="${-200 + j * 70}" width="66" height="66" fill="#f4f0e4" opacity="${(i + j) % 2 ? 0.5 : 0.2}"/>`;
      a += `<rect x="740" y="700" width="300" height="340" fill="${V('#a8d0e8', 0.1, 0.2)}" stroke="#f4f0e6" stroke-width="14"/><rect x="-200" y="1500" width="1500" height="40" fill="#6a4a2c"/>`;
      a += `<rect x="100" y="1360" width="60" height="140" rx="10" fill="#e8e0d0"/><path d="M110,1350 q20,-40 40,0" stroke="#fff" stroke-width="6" fill="none" opacity="${0.4 + 0.3 * wave(t, 0.6)}"/>`;
      const ox = 540, oy = 1530, os = 1.95, og = geo(ox, oy, os, { ...OVE, pose: 'sit' });
      const cx = lerp(ox - 110, ox + 10, walk), cy = og.headY - og.hr * 1.0;
      a += ove(ox, oy, os, { pose: 'sit', look: 0, lookUp: roll ? -1 : 0, frown: 0.8, blink: blink(t, 2) && !roll, L: [ox - 150, 1520], R: [ox + 150, 1520] });
      if (t > 0.3) { const p = clamp((t - 0.3) / 0.9); a += `<g opacity="${(1 - p) * 0.8}"><path d="M${ox},${og.headY + 70} q${20 + p * 30},-${p * 70} ${-10 + p * 20},-${30 + p * 100}" stroke="#f4f4f4" stroke-width="6" fill="none"/></g>` + `<circle cx="${ox + 30 + p * 60}" cy="${og.headY - p * 120}" r="5" fill="#e8a060" opacity="${1 - p}"/>`; }
      a += cat(cx, cy, 0.75, t, { walk: walk < 1, sit: walk >= 1, dir: 1, squint: walk >= 1 });
      a += `<rect x="-900" y="1500" width="2880" height="800" fill="${V('#7a5a3a', 0.1, 0.3)}"/>`;
      const cam1 = camTo(lerp(1.0, 1.2, k1), 540, og.headY + 60, 540, 1010);
      a = `<g transform="translate(${540 + cam1.x} ${960 + cam1.y}) scale(${cam1.z}) translate(-540 -960)">${a}</g>`;
    }
    let b = '';
    if (mix > 0) {
      const touch = io(clamp((t - at(4.2)) / 0.4));
      b += `<rect x="-900" y="-900" width="2880" height="3720" fill="${V('#8a4a2a', 0.15, 0.35)}"/>`;
      for (let i = 0; i < 12; i++) b += `<rect x="${-300 + i * 140}" y="300" width="8" height="1300" fill="#6a3a20" opacity="0.5"/>`;
      // окно: поля, столбы
      b += `<rect x="250" y="720" width="580" height="440" rx="30" fill="${grad([[0, '#ffc870'], [0.55, '#ffe8b0'], [0.56, '#d8b050'], [1, '#a88a3a']])}"/>`;
      for (let i = 0; i < 4; i++) { const x = ((i * 220 - t * 600) % 880 + 880) % 880 + 200; b += `<rect x="${x}" y="860" width="10" height="200" fill="#6a4a2a" opacity="0.8"/>`; }
      b += glow(540, 900, 420, '#fff0c0', 0.5 + 0.2 * touch);
      b += `<rect x="236" y="706" width="608" height="468" rx="36" fill="none" stroke="#5a3420" stroke-width="26"/>`;
      // сиденья
      [[110, '#7a2a2a'], [970, '#7a2a2a']].forEach(([sx, c]) => b += `<rect x="${sx - 180}" y="1080" width="360" height="420" rx="40" fill="${V(c, 0.2, 0.3)}"/><rect x="${sx - 190}" y="1480" width="380" height="80" rx="20" fill="${shade(c, -0.1)}"/><rect x="${sx - 150}" y="1560" width="20" height="280" fill="#3a2a1a"/><rect x="${sx + 130}" y="1560" width="20" height="280" fill="#3a2a1a"/>`);
      b += `<rect x="-900" y="1840" width="2880" height="400" fill="#4a2c1a"/>`;
      // столик у окна
      b += `<rect x="410" y="1268" width="260" height="26" rx="6" fill="#8a5e36"/><rect x="410" y="1292" width="260" height="8" fill="#4a3220"/><rect x="528" y="1300" width="24" height="200" fill="#4a3220"/>`;
      const yx = 250, sx = 830, gy = 1500, s = 1.1;
      const yg = geo(yx, gy, s, { ...YOUNG, pose: 'sit' }), sg = geo(sx, gy, s, { ...SONJA, pose: 'sit' });
      b += young(yx, gy, s, { pose: 'sit', sitLegs: true, shin: 300, look: 0.9, frown: 0.1, blush: touch, grin: touch, L: [yx - 90, yg.sy + 250], R: [lerp(yx + 70, 500, touch), lerp(yg.sy + 250, 1262, touch)] }); // рука на колене до «слёзы»
      b += sonja(sx, gy, s, { pose: 'sit', sitLegs: true, shin: 300, look: -0.9, smile: true, L: [lerp(sx - 110, 548, touch), lerp(sg.sy + 220, 1258, touch)], R: [sx + 90, sg.sy + 250], nod: wave(t, 2.2) * 0.6 * (1 - touch) });
      const cam2 = camTo(lerp(1.15, 1.0, k2), 540, 1150, 540, 1000);
      b = `<g transform="translate(${540 + cam2.x} ${960 + cam2.y}) scale(${cam2.z}) translate(-540 -960)">${b}</g>`;
    }
    const g = xfade(a, b, mix);
    return { cam: { z: 1, x: 0, y: 0 }, els: [g, grade(mix > 0.5 ? '#ffc060' : '#ffd8a0', 0.22 + 0.1 * mix), topShade(820, 0.7)] };
  },

  // 9. Сверхобщий → общий, уровень глаз. Отъезд 1.3 → 1.0. Тот же квартал, что в хуке, золотой закат (рифма с постером).
  // Схема: небо-закат с солнцем за домами справа; тот же ряд таунхаусов (g 1180), соседи в окнах; дорога y 1220+; Уве (x 560, g 1640, s 0.95)
  // идёт к нам по дороге, рядом кот (x 690); слева у изгороди Парване (x 230, g 1560) машет, девочки (x 330, 400) бегут к Уве на «соседи».
  // «кто кого» — Уве шагает; «соседи» (1.8) — девочки бегут; «его» (2.27) — Парване машет; «он их» (3.0) — Уве останавливается и улыбается, фонари вспыхивают.
  'street-end'(t, T) {
    const k = io(clamp(t / (T * 0.95)));
    const walkK = 1 - io(clamp((t - at(2.9)) / 0.4)), run = io(clamp((t - at(1.75)) / 1.2)), wavP = clamp((t - at(2.2)) / 0.3), smile = io(clamp((t - at(3.0)) / 0.35)), lamps = io(clamp((t - at(3.0)) / 0.3));
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${grad([[0, '#3a2a5a'], [0.3, '#c8584a'], [0.45, '#ffb060'], [0.6, '#ffe0a0'], [1, '#c8a070']])}"/>`;
    g += glow(860, 900, 520, '#fff0b0', 0.8) + `<circle cx="860" cy="900" r="90" fill="#fff4c8"/>`;
    g += street(1180, [0.8, 1, 0.6, 1, 0.9, 0.7], lamps, true);
    g += `<rect x="-900" y="1220" width="2880" height="900" fill="${V('#8a7a6a', 0.15, 0.3)}"/><path d="M-900,1260 L1980,1260" stroke="#c8a880" stroke-width="6"/>` + glow(860, 1300, 500, '#ffd080', 0.3);
    g += mailbox(820, 1300, 1.0) + thuja(990, 1320, 1.2);
    // Парване и девочки
    g += parv(200, 1560, 0.85, { look: 0.8, smile: true, R: [200 + 190 + wave(t, 2.4) * 26 * wavP, geo(200, 1560, 0.85, PARV).headY - 30], L: down(200, 1560, 0.85, PARV, -1) });
    const gx1 = lerp(290, 380, run), gx2 = lerp(390, 500, run); // девочки не перекрывают друг друга, машут наружными руками
    g += girl1(gx1, 1580 + run * 30, 0.6, { look: 0.8, step: wave(t, 3) * run, L: [gx1 - 80, geo(gx1, 1580, 0.6, GIRL1).top - 30] });
    // Уве и кот
    const ox = 640, oy = 1660, os = 1.05;
    const step = wave(t, 1.6) * walkK;
    g += ove(ox, oy + Math.abs(step) * 4, os, { look: lerp(0, -0.5, run), step, frown: lerp(0.6, 0.2, smile), worried: smile < 0.4, grin: smile, blink: blink(t, 1.6) });
    g += cat(ox + 140, oy + 10, 0.45, t, { walk: walkK > 0.5, sit: walkK <= 0.5, dir: -1 });
    g += girl2(gx2, 1600 + run * 30, 0.56, { look: 0.6, step: wave(t, 3, 1) * run, R: [gx2 + 70, geo(gx2, 1600, 0.56, GIRL2).top - 20] });
    // передний план — изгородь снизу
    g += par(0, k * 60, hedge(-300, 1400, 2000, 160, '#3a5a2a'));
    const cam = camTo(lerp(1.3, 1.0, k), 540, lerp(1380, 1200, k), 540, 1010);
    return { cam, els: [g, grade('#ffb060', 0.24), topShade(920, 0.9)] };
  },
};

run(shots);
