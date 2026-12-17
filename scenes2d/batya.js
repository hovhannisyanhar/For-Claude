// «Батя» (2021) — 7 сцен в 2D-векторе. Имя плана = set сцены в videos/batya/script.json.
// Режиссура — videos/batya/storyboard.md: у каждой сцены свой план, ракурс и движение камеры, события — на словах озвучки.
// Батя 90-х — тёмно-русый пробор набок, щетина, без бороды; примета во всех сценах — синяя олимпийка с белыми полосками поверх белой майки.
// Батя сейчас — седой, морщины, та же олимпийка. Макс — тёмные кудри, короткая борода, серая толстовка. Маленький Макс — светло-русый, свитер красно-синий.
// Свет: холодное настоящее (1–3, 7) → тёплые 90-е (4–6).
// Зона текста y≈290–700 — лица ниже 720; ниже 1500 — только земля/пол; правые ~150 px — без главного.
import { run, person, setProportions, V, R, grad, glow, rnd, reseed, shade, lerp, clamp, wave } from './core.js';

const PROPS = { head: 0.64, legs: 1.35, torso: 1.15, slim: 0.84, hand: 0.72 };
setProportions(PROPS);
const D = 4 / 30; // AUDIO_DELAY
const at = (w) => w + D; // секунда слова озвучки в клипе
const io = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const blink = (t, ph = 0) => ((t + ph) % 3.7) < 0.13;
const grade = (c, op) => `<rect x="-600" y="-600" width="2280" height="3120" fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;
const tint = (c, op) => `<rect x="-600" y="-600" width="2280" height="3120" fill="${c}" opacity="${op}"/>`;
const topShade = (h = 820, a = 0.55) => `<rect x="-600" y="-600" width="2280" height="${h + 600}" fill="${grad([[0, '#000', a], [0.6, '#000', a * 0.4], [1, '#000', 0]])}"/>`;
const shadow = (x, y, rx = 160, op = 0.3) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.12}" fill="#000" opacity="${op}"/>`;
const par = (dx, dy, svg) => `<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})">${svg}</g>`;
const txt = (x, y, s, size, c, op = 1, rot = 0, weight = 700, font = 'Montserrat, Manrope, sans-serif', ls = 2) => `<text x="${x}" y="${y}" font-family="${font}" font-weight="${weight}" font-size="${size}" letter-spacing="${ls}" fill="${c}" opacity="${op}" text-anchor="middle"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}>${s}</text>`;
const camTo = (z, fx, fy, sx, sy) => ({ z, x: sx - 540 - z * (fx - 540), y: sy - 960 - z * (fy - 960) });
const screen = (cam, svg) => `<g transform="translate(540 960) scale(${1 / cam.z}) translate(${-540 - cam.x} ${-960 - cam.y})">${svg}</g>`;

// ---------- персонажи ----------
const TRACK = '#22388c'; // синяя олимпийка
const BATYA = { shirt: TRACK, pants: '#1e2440', skin: '#e2b08e', hair: '#5a3a22', iris: '#4a3020', beard: false, frown: 0.45, track: true, stubble: true, part: true };
const OLD = { ...BATYA, shirt: '#34488c', hair: '#d4d0c8', skin: '#dcaa8c', old: true, frown: 0.55 };
const MAX = { shirt: '#6c7078', pants: '#2c3440', skin: '#e4b294', hair: '#241a14', iris: '#3a2618', beard: true, frown: 0.2, hoodie: true, curls: true };
const KID = { shirt: '#2a3478', pants: '#5a7ab4', skin: '#f2c8a8', hair: '#c49a62', iris: '#5a7890', beard: false, frown: 0.05, sweater: true, head: 0.92, legs: 0.85, torso: 0.82, slim: 0.82 };
const IRA = { shirt: '#c8b090', pants: '#3a3430', skin: '#f0c6aa', hair: '#6a3a22', iris: '#4a3020', beard: false, frown: 0.25, longHair: true, coat: true };
const DIMA = { shirt: '#3a4a3a', pants: '#2a2a30', skin: '#eec09e', hair: '#4a3020', iris: '#3a2a20', beard: false, frown: 0.2, hood: '#3a4a3a', phones: true, head: 0.8, legs: 1.1, torso: 1.0 };
const NASTYA = { shirt: '#e8b838', pants: '#4a5a8a', skin: '#f4caa8', hair: '#8a5a32', iris: '#4a3020', beard: false, frown: 0, tails: true, head: 0.9, legs: 0.9, torso: 0.85 };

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
  const sl = o.slim ?? PROPS.slim;
  let b = '', front = '';
  if (o.track) { // олимпийка нараспашку, белая майка, белые полоски по краю молнии и воротнику
    b += `<path d="M${x - 46 * s},${top + 2 * s} L${x + 46 * s},${top + 2 * s} L${x + 40 * s},${ty} L${x - 40 * s},${ty} Z" fill="${V('#f4f2ec', 0.05, 0.12)}"/>`;
    b += `<path d="M${x - 40 * s},${top + 14 * s} Q${x},${top + 44 * s} ${x + 40 * s},${top + 14 * s}" stroke="${shade(o.skin, -0.1)}" stroke-width="${10 * s}" fill="none"/>`;
    [-1, 1].forEach((sd) => {
      b += `<path d="M${x + sd * 46 * s},${top + 2 * s} L${x + sd * 40 * s},${ty}" stroke="#f2f0ea" stroke-width="${6 * s}"/>`;
      b += `<path d="M${x + sd * 20 * s},${top - 14 * s} L${x + sd * 92 * s},${top + 6 * s} L${x + sd * 62 * s},${top + 60 * s} Z" fill="${shade(o.shirt, -0.12)}" stroke="#f2f0ea" stroke-width="${4 * s}"/>`; // воротник
      b += `<path d="M${x + sd * 98 * s * 0.98},${top + 40 * s} L${x + sd * 94 * s},${ty - 6 * s}" stroke="#f2f0ea" stroke-width="${5 * s}" opacity="0.8"/>`;
    });
    b += `<rect x="${x - 98 * s}" y="${ty - 26 * s}" width="${196 * s}" height="${26 * s}" fill="${shade(o.shirt, -0.2)}"/>`; // резинка
  }
  if (o.hoodie) {
    b += `<path d="M${x - 80 * s},${top + 6 * s} Q${x},${top + 70 * s} ${x + 80 * s},${top + 6 * s} Q${x},${top - 20 * s} ${x - 80 * s},${top + 6 * s} Z" fill="${shade(o.shirt, -0.15)}"/>`; // капюшон за шеей
    b += `<path d="M${x - 18 * s},${top + 40 * s} L${x - 22 * s},${top + 130 * s} M${x + 18 * s},${top + 40 * s} L${x + 22 * s},${top + 130 * s}" stroke="#e8e8ea" stroke-width="${4 * s}" stroke-linecap="round"/>`;
    b += `<path d="M${x - 70 * s},${ty - 90 * s} L${x + 70 * s},${ty - 90 * s} L${x + 82 * s},${ty - 20 * s} L${x - 82 * s},${ty - 20 * s} Z" fill="${shade(o.shirt, -0.08)}" stroke="${shade(o.shirt, -0.3)}" stroke-width="${2.5 * s}"/>`;
  }
  if (o.sweater) {
    b += `<path d="M${x},${top} L${x + 104 * s},${top + 28 * s} L${x + 96 * s},${ty} L${x},${ty} Z" fill="${V('#c43a32', 0.15, 0.2)}"/>`;
    b += `<path d="M${x - 40 * s},${top - 4 * s} Q${x},${top + 20 * s} ${x + 40 * s},${top - 4 * s}" stroke="${shade(o.shirt, -0.3)}" stroke-width="${10 * s}" fill="none"/>`;
  }
  if (o.coat) {
    [-1, 1].forEach((sd) => b += `<path d="M${x + sd * 10 * s},${top + 10 * s} L${x + sd * 70 * s},${top - 6 * s} L${x + sd * 40 * s},${top + 90 * s} Z" fill="${shade(o.shirt, -0.12)}"/>`);
    b += `<path d="M${x},${top + 30 * s} L${x},${ty}" stroke="${shade(o.shirt, -0.3)}" stroke-width="${3 * s}"/><path d="M${x - 60 * s},${top + 4 * s} Q${x},${top + 40 * s} ${x + 60 * s},${top + 4 * s}" stroke="#7a2a3a" stroke-width="${16 * s}" fill="none"/>`;
  }
  if (o.yellow) b += `<path d="M${x},${top + 10 * s} L${x},${ty}" stroke="${shade(o.shirt, -0.3)}" stroke-width="${4 * s}"/>`;
  // лицо и волосы
  if (o.stubble) front += `<path d="M${x - hr * 0.82},${headY + 14 * hs} Q${x - hr * 0.8},${headY + hr * 0.98} ${x},${headY + hr * 0.99} Q${x + hr * 0.8},${headY + hr * 0.98} ${x + hr * 0.82},${headY + 14 * hs} Q${x + hr * 0.5},${headY + hr * 0.5} ${x},${headY + hr * 0.52} Q${x - hr * 0.5},${headY + hr * 0.5} ${x - hr * 0.82},${headY + 14 * hs} Z" fill="#3a2a20" opacity="0.2"/>`;
  if (o.part) { // пробор набок: чёлка зачёсана вправо
    front += `<path d="M${x - hr * 0.98},${headY - 4 * hs} Q${x - hr * 0.95},${headY - hr * 1.12} ${x - hr * 0.1},${headY - hr * 1.02} Q${x + hr * 0.8},${headY - hr * 0.95} ${x + hr * 1.0},${headY - hr * 0.2} Q${x + hr * 0.4},${headY - hr * 0.62} ${x - hr * 0.3},${headY - hr * 0.58} Q${x - hr * 0.7},${headY - hr * 0.5} ${x - hr * 0.98},${headY - 4 * hs} Z" fill="${V(o.hair, 0.2, 0.1)}"/>`;
    front += `<path d="M${x - hr * 0.45},${headY - hr * 1.0} Q${x - hr * 0.5},${headY - hr * 0.8} ${x - hr * 0.3},${headY - hr * 0.6}" stroke="${shade(o.hair, -0.35)}" stroke-width="${3 * hs}" fill="none"/>`;
  }
  if (o.old) front += `<path d="M${x - hr * 0.5},${headY - hr * 0.45} q${hr * 0.25},-6 ${hr * 0.5},0 M${x - hr * 0.45},${headY - hr * 0.33} q${hr * 0.2},-5 ${hr * 0.4},0 M${x - hr * 0.62},${headY + hr * 0.25} q-6,${hr * 0.2} 2,${hr * 0.4} M${x + hr * 0.62},${headY + hr * 0.25} q6,${hr * 0.2} -2,${hr * 0.4}" stroke="${shade(o.skin, -0.3)}" stroke-width="${3 * hs}" fill="none" stroke-linecap="round"/>`;
  if (o.curls) { reseed(19); for (let k = 0; k < 11; k++) { const a = Math.PI * (1.05 + k * 0.09); front += `<circle cx="${x + Math.cos(a) * hr * 0.92}" cy="${headY - 14 * hs + Math.sin(a) * hr * 0.86}" r="${hr * (0.2 + rnd() * 0.06)}" fill="${shade(o.hair, 0.05)}"/>`; } }
  if (o.kidHair) front += `<path d="M${x - hr * 0.95},${headY - hr * 0.2} Q${x - hr * 0.6},${headY - hr * 1.15} ${x + hr * 0.2},${headY - hr * 1.0} Q${x + hr * 0.95},${headY - hr * 0.8} ${x + hr * 0.95},${headY - hr * 0.2} Q${x + hr * 0.5},${headY - hr * 0.55} ${x + hr * 0.1},${headY - hr * 0.45} Q${x - hr * 0.3},${headY - hr * 0.6} ${x - hr * 0.95},${headY - hr * 0.2} Z" fill="${shade(o.hair, 0.1)}"/>` +
    [[-0.3, 0.3], [0.35, 0.28], [-0.45, 0.15]].map(([dx, dy]) => `<circle cx="${x + dx * hr}" cy="${headY + dy * hr}" r="${3 * hs}" fill="#c87a52" opacity="0.6"/>`).join('');
  if (o.hood) { // капюшон на голове
    front += `<path d="M${x - hr * 1.15},${headY + hr * 0.9} Q${x - hr * 1.3},${headY - hr * 1.35} ${x},${headY - hr * 1.3} Q${x + hr * 1.3},${headY - hr * 1.35} ${x + hr * 1.15},${headY + hr * 0.9} L${x + hr * 0.92},${headY + hr * 0.3} Q${x + hr * 0.95},${headY - hr * 0.95} ${x},${headY - hr * 0.98} Q${x - hr * 0.95},${headY - hr * 0.95} ${x - hr * 0.92},${headY + hr * 0.3} Z" fill="${V(o.hood, 0.2, 0.25)}"/>`;
  }
  if (o.phones) { // наушники
    const off = o.phoneOff || 0;
    front += `<path d="M${x - hr * 1.02},${headY} Q${x - hr},${headY - hr * 1.45} ${x},${headY - hr * 1.45} Q${x + hr},${headY - hr * 1.45} ${x + hr * 1.02},${headY}" stroke="#1a1a1e" stroke-width="${9 * hs}" fill="none"/>`;
    front += `<rect x="${x - hr * 1.18}" y="${headY - hr * 0.3}" width="${hr * 0.36}" height="${hr * 0.62}" rx="${hr * 0.14}" fill="#e83a4a"/>`;
    front += `<rect x="${x + hr * 0.82 + off * hr * 0.5}" y="${headY - hr * 0.3 + off * hr * 0.9}" width="${hr * 0.36}" height="${hr * 0.62}" rx="${hr * 0.14}" fill="#e83a4a"/>`;
  }
  if (o.tails) [-1, 1].forEach((sd) => front += `<ellipse cx="${x + sd * hr * 1.2}" cy="${headY - hr * 0.2}" rx="${hr * 0.28}" ry="${hr * 0.5}" fill="${o.hair}" transform="rotate(${sd * 25} ${x + sd * hr * 1.2} ${headY - hr * 0.2})"/><circle cx="${x + sd * hr * 1.0}" cy="${headY - hr * 0.55}" r="${hr * 0.1}" fill="#e83a6a"/>`);
  if (o.laugh) front += `<path d="M${x - 26 * hs},${headY + 50 * hs} Q${x},${headY + 92 * hs} ${x + 26 * hs},${headY + 50 * hs} Z" fill="#6a2020"/>`;
  if (o.mouthO) front += `<ellipse cx="${x}" cy="${headY + 60 * hs}" rx="${9 * hs}" ry="${(6 + 5 * o.mouthO) * hs}" fill="#5a1e1a"/>`;
  return { b, front };
}
// руки: двухзвенные, с обводкой, без растяжения; у олимпийки — белая полоска вдоль рукава
function arm(x, y, s, o, side, target, item) {
  const { top } = geo(x, y, s, o);
  const sl = o.slim ?? PROPS.slim;
  const Sx = x + side * 96 * s * sl, Sy = top + 38 * s;
  const L1 = 120 * s * (o.armK ?? 1), L2 = 116 * s * (o.armK ?? 1);
  let [Hx, Hy] = target || [x + side * 104 * s * sl, Sy + 230 * s];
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
  if (o.track) g += `<path d="M${Sx},${Sy} L${Ex},${Ey} L${cx},${cy}" stroke="#f2f0ea" stroke-width="${w * 0.14}" fill="none" stroke-linejoin="round" transform="translate(${side * w * 0.22} 0)"/>`;
  else g += `<path d="M${Sx + (Ex - Sx) * 0.15},${Sy + (Ey - Sy) * 0.15 - 6 * s} L${Ex},${Ey - 6 * s}" stroke="${shade(sleeve, 0.25)}" stroke-width="${w * 0.25}" fill="none" stroke-linecap="round" opacity="0.5"/>`;
  g += `<path d="M${cx},${cy} L${cx2},${cy2}" stroke="${o.cuff || shade(sleeve, -0.2)}" stroke-width="${w * 0.86}" stroke-linecap="butt"/>`;
  if (o.palm === side) g += openHand(Hx, Hy, s, o.skin);
  else if (o.point === side) g += pointHand(Hx, Hy, s, o.skin, Hx - Ex, Hy - Ey);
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
// кулак с вытянутым указательным пальцем по направлению (dx, dy)
function pointHand(x, y, s, skin, dx, dy) {
  const d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, L = 46 * s;
  const fx = x + ux * 16 * s, fy = y + uy * 16 * s;
  return `<path d="M${fx},${fy} L${fx + ux * L},${fy + uy * L}" stroke="${shade(skin, -0.35)}" stroke-width="${17 * s}" stroke-linecap="round"/><path d="M${fx},${fy} L${fx + ux * L},${fy + uy * L}" stroke="${skin}" stroke-width="${12 * s}" stroke-linecap="round"/>` +
    `<circle cx="${x}" cy="${y}" r="${23 * s}" fill="${R(skin)}" stroke="${shade(skin, -0.35)}" stroke-width="${2.5 * s}"/>`;
}
function figure(x, y, s, o) {
  const { b, front } = dress(x, y, s, o);
  const body = person(x, y, s, { ...o, overlay: b + (o.overlay2 || ''), hideArm: 'both' });
  const arms = (o.noL ? '' : arm(x, y, s, o, -1, o.L, o.LH)) + (o.noR ? '' : arm(x, y, s, o, 1, o.R, o.RH));
  const g = body + (front ? `<g>${front}</g>` : '') + `<g filter="url(#soft)">${arms}</g>` + (o.over || '');
  const tr = [o.lean ? `rotate(${o.lean} ${x} ${y})` : '', o.rot ? `rotate(${o.rot} ${o.rx ?? x} ${o.ry ?? y})` : ''].filter(Boolean).join(' ');
  return tr ? `<g transform="${tr}">${g}</g>` : g;
}
const who = (base) => (x, y, s, o = {}) => figure(x, y, s, { ...base, ...o });
const batya = who(BATYA), oldBatya = who(OLD), max = who(MAX), kid = who({ ...KID, kidHair: true }), ira = who(IRA), dima = who(DIMA), nastya = who({ ...NASTYA, yellow: true });
const down = (x, y, s, o, side) => { const g = geo(x, y, s, o); return [x + side * 104 * s * (o.slim ?? PROPS.slim), g.sy + 215 * s]; };
// скрещённые руки (как на постере): кисти у локтей другой руки
const crossed = (x, y, s, o) => { const g = geo(x, y, s, o); return { L: [x + 70 * s, g.sy + 150 * s], R: [x - 70 * s, g.sy + 165 * s], elbowUp: false }; };

// ---------- фото-стикеры (батя в роли, без имени) ----------
const IMG = {}, SIZE = {};
for (const k of ['s2', 's7']) {
  try {
    const b = await (await fetch(`/public/assets/batya/${k}-cut.png`)).blob();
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
  s2: stk('s2', 815, 860, 250, 2.87, 4),   // сц. 3, «к нему»
  s7: stk('s7', 875, 1070, 270, 4.5, -4),  // сц. 6, «своего отца»
};

// ---------- окружение ----------
const sky = (c0, c1, c2) => `<rect x="-600" y="-600" width="2280" height="3120" fill="${grad([[0, c0], [0.55, c1], [1, c2]])}"/>`;
function clouds(t, y, c, op, n = 8, drift = 10, seed = 5, w = 1500) {
  reseed(seed); let g = '';
  for (let i = 0; i < n; i++) { const cx = ((rnd() * (w + 400) + t * drift * (0.6 + rnd())) % (w + 600)) - 500, cy = y + rnd() * 260, r = 90 + rnd() * 130; g += `<g opacity="${op * (0.6 + rnd() * 0.4)}" filter="url(#blur8)"><ellipse cx="${cx}" cy="${cy}" rx="${r * 1.8}" ry="${r * 0.42}" fill="${c}"/><ellipse cx="${cx + r * 0.4}" cy="${cy - r * 0.2}" rx="${r}" ry="${r * 0.4}" fill="${c}"/></g>`; }
  return g;
}
function tree(x, y, s, c = '#3a5a3a', trunk = '#4a3a2a') { return `<rect x="${x - 8 * s}" y="${y - 120 * s}" width="${16 * s}" height="${120 * s}" fill="${trunk}"/><ellipse cx="${x}" cy="${y - 200 * s}" rx="${70 * s}" ry="${120 * s}" fill="${V(c, 0.15, 0.2)}"/>`; }
function birch(x, y, h, t, ph = 0, leaf = '#e0a83a') {
  let g = `<path d="M${x},${y} L${x + 4},${y - h}" stroke="#f2efe6" stroke-width="18"/>`;
  for (let k = 0; k < 7; k++) g += `<rect x="${x - 7 + (k % 2) * 6}" y="${y - h * (0.1 + k * 0.12)}" width="9" height="4" fill="#2a2420"/>`;
  reseed(31 + ph * 7);
  for (let k = 0; k < 16; k++) { const a = rnd() * Math.PI * 2, r = rnd() * 120; g += `<ellipse cx="${x + Math.cos(a) * r * 0.8 + wave(t, 0.4, k + ph) * 4}" cy="${y - h + 40 + Math.sin(a) * r * 0.7}" rx="${30 + rnd() * 20}" ry="${20 + rnd() * 14}" fill="${shade(leaf, (rnd() - 0.5) * 0.25)}" opacity="0.92"/>`; }
  return g;
}
// карточка «ковёр на стене»: красный с ромбом-медальоном и каймой
function carpet(x, y, w, h, c = '#9a2a24') {
  let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${V(c, 0.08, 0.2)}"/><rect x="${x + 16}" y="${y + 16}" width="${w - 32}" height="${h - 32}" fill="none" stroke="#e8d2a0" stroke-width="10" opacity="0.8"/><rect x="${x + 34}" y="${y + 34}" width="${w - 68}" height="${h - 68}" fill="none" stroke="#1e2a4a" stroke-width="8" opacity="0.7"/>`;
  const cx = x + w / 2, cy = y + h / 2;
  g += `<path d="M${cx},${cy - h * 0.32} L${cx + w * 0.3},${cy} L${cx},${cy + h * 0.32} L${cx - w * 0.3},${cy} Z" fill="#1e2a4a" opacity="0.85"/><path d="M${cx},${cy - h * 0.2} L${cx + w * 0.18},${cy} L${cx},${cy + h * 0.2} L${cx - w * 0.18},${cy} Z" fill="#e8c890" opacity="0.85"/><circle cx="${cx}" cy="${cy}" r="${Math.min(w, h) * 0.06}" fill="#9a2a24"/>`;
  for (const [ax, ay] of [[0.18, 0.18], [0.82, 0.18], [0.18, 0.82], [0.82, 0.82]]) g += `<circle cx="${x + w * ax}" cy="${y + h * ay}" r="${Math.min(w, h) * 0.07}" fill="#e8c890" opacity="0.6"/><circle cx="${x + w * ax}" cy="${y + h * ay}" r="${Math.min(w, h) * 0.035}" fill="#1e2a4a" opacity="0.8"/>`;
  return g;
}

// ================= ПЛАНЫ =================
const shots = {
  // 1. ХУК. Средний → крупный, уровень глаз, через лобовое стекло (камера на капоте). Холодное серое утро, морось.
  // Схема (дальний → ближний): за задним стеклом машины — дорога убегает назад, ели по сторонам (y 700–1000);
  // заднее сиденье: подголовники, Настя (x 450, сиденье 1200, s 0.62) и Дима (x 560, s 0.7) в наушниках — между передними креслами;
  // передние кресла: Ирина слева (пассажир, x 300, сиденье 1440, s 1.2) отвернулась к окну, руки скрещены; Макс справа (водитель, x 700, s 1.25)
  // держит руль (центр 700, 1330); приборная панель y 1360–1430 закрывает ноги; зеркало заднего вида вверху по центру (540, 790);
  // рамка лобового стекла: верх y 650, низ 1380; капот ниже 1430 до низа кадра (передний план), дворник по стеклу.
  // t 0–0.7 — Макс крутит руль, машину качает; «клялся» (0.77) — сжимает руль, хмурится; «батя» (2.13) — в зеркале проступает лицо
  // бати 90-х; «везёт их к нему» (3.2) — Дима снимает наушник, Настя поднимает глаза на отца. Камера: наезд 1.0 → 1.35 к лицу Макса.
  car(t, T) {
    const k = io(clamp(t / (T * 0.95)));
    const steer = Math.sin(clamp(t / 0.8) * Math.PI) * 14, sway = Math.sin(clamp(t / 0.8) * Math.PI) * 1.4;
    const grip = clamp((t - at(0.77)) / 0.3), ghost = io(clamp((t - at(2.13)) / 0.6)), turn = io(clamp((t - at(3.2)) / 0.4));
    let g = sky('#8a98a8', '#a8b4c0', '#c4ccd4');
    // вид за задним стеклом: дорога и ели, бегут назад (вглубь)
    let back = `<rect x="-200" y="860" width="1480" height="400" fill="${V('#7a8478', 0.05, 0.2)}"/><path d="M380,1260 L520,880 L560,880 L700,1260 Z" fill="#5a5e62"/>`;
    for (let i = 0; i < 5; i++) { const p = ((t * 0.6 + i / 5) % 1), y = lerp(1250, 890, p), w = lerp(10, 2, p); back += `<rect x="${540 - w / 2}" y="${y}" width="${w}" height="${lerp(40, 6, p)}" fill="#e8e8e0" opacity="0.8"/>`; }
    for (let i = 0; i < 8; i++) { const p = ((t * 0.35 + i / 8) % 1), sd = i % 2 ? 1 : -1, x = 540 + sd * lerp(520, 60, p), y = lerp(1180, 900, p), s = lerp(1.1, 0.18, p); back += tree(x, y, s, '#2e4434', '#3a3028'); }
    g += par(-sway * 6, 0, back);
    // салон: потолок, задние подголовники, заднее стекло-рамка
    let cab = `<path d="M-200,520 L1280,520 L1280,700 L-200,700 Z" fill="#3a3c42"/><path d="M160,700 Q540,660 920,700 L940,880 L140,880 Z" fill="none" stroke="#2a2c30" stroke-width="40"/>`;
    cab += `<path d="M-200,700 L160,700 L140,1500 L-200,1500 Z M1280,700 L920,700 L940,1500 L1280,1500 Z" fill="${V('#4a4c54', 0.1, 0.3)}"/>`;
    cab += `<rect x="150" y="1080" width="780" height="420" rx="40" fill="${V('#34363e', 0.1, 0.3)}"/>`; // заднее сиденье
    // дети на заднем сиденье
    const dg = geo(560, 1215, 0.7, { ...DIMA, pose: 'sit' }), ng = geo(440, 1215, 0.62, { ...NASTYA, pose: 'sit' });
    cab += nastya(440, 1215, 0.62, { pose: 'sit', look: turn > 0 ? 0.9 : -0.4, lookUp: turn > 0 ? 0.6 : -0.6, blink: blink(t, 1.1), L: [440 - 40, ng.sy + 150 * 0.62], R: [440 + 40, ng.sy + 150 * 0.62] });
    cab += dima(560, 1215, 0.7, { pose: 'sit', phoneOff: turn, look: turn > 0 ? 0.6 : -0.2, lookUp: turn > 0 ? 0.3 : -1, blink: blink(t, 0.3), frown: 0.35,
      R: turn > 0 ? [lerp(600, 640, turn), lerp(dg.sy + 120 * 0.7, dg.headY + 10, turn)] : [600, dg.sy + 150 * 0.7], L: [520, dg.sy + 150 * 0.7],
      LH: (hx, hy) => turn > 0.5 ? '' : `<rect x="${hx - 2}" y="${hy - 40}" width="44" height="74" rx="8" fill="#16161a"/><rect x="${hx + 3}" y="${hy - 34}" width="34" height="58" rx="4" fill="#5ac8ff" opacity="0.8"/>` });
    // передние кресла: спинки
    cab += `<rect x="170" y="1000" width="260" height="500" rx="50" fill="${V('#2a2c32', 0.15, 0.3)}"/><rect x="570" y="1000" width="260" height="500" rx="50" fill="${V('#2a2c32', 0.15, 0.3)}"/>`;
    cab += `<rect x="220" y="930" width="160" height="90" rx="30" fill="#2e3036"/><rect x="620" y="930" width="160" height="90" rx="30" fill="#2e3036"/>`;
    // Ирина
    const cr = crossed(300, 1450, 1.2, { ...IRA, pose: 'sit' });
    cab += ira(300, 1450, 1.2, { pose: 'sit', look: -1, blink: blink(t, 2.2), frown: 0.45, L: cr.L, R: cr.R });
    // Макс за рулём
    const mx = 700, my = 1450, ms = 1.25, mg = geo(mx, my, ms, { ...MAX, pose: 'sit' });
    const wa = steer * Math.PI / 180, wheel = (r, a) => [mx + Math.cos(a + wa) * r, 1330 + Math.sin(a + wa) * r * 0.55];
    cab += max(mx, my, ms, { pose: 'sit', frown: lerp(0.15, 0.6, grip), blink: blink(t, 0.9), look: lerp(0, -0.2, ghost), lookUp: ghost * 0.5,
      L: wheel(150, Math.PI * 1.12), R: wheel(150, -Math.PI * 0.12), nod: -grip * 1 });
    // руль поверх рук-основания, кисти поверх руля
    cab += `<g filter="url(#soft)"><ellipse cx="${mx}" cy="1330" rx="170" ry="92" fill="none" stroke="#1a1a1e" stroke-width="26"/><path d="M${mx - 160},1340 L${mx + 160},1340" stroke="#1a1a1e" stroke-width="20" transform="rotate(${steer} ${mx} 1330)"/><circle cx="${mx}" cy="1340" r="40" fill="#222226"/></g>`;
    [wheel(150, Math.PI * 1.12), wheel(150, -Math.PI * 0.12)].forEach(([hx, hy]) => cab += `<circle cx="${hx}" cy="${hy}" r="${22 * ms * (1 + grip * 0.08)}" fill="${R(MAX.skin)}" stroke="${shade(MAX.skin, -0.35)}" stroke-width="3"/>`);
    // приборная панель
    cab += `<path d="M-200,1370 Q540,1330 1280,1370 L1280,1520 L-200,1520 Z" fill="${V('#26282e', 0.12, 0.3)}"/><rect x="${mx - 90}" y="1384" width="180" height="40" rx="12" fill="#14161a"/><circle cx="${mx - 40}" cy="1404" r="12" fill="#5ac8ff" opacity="0.5"/><circle cx="${mx + 40}" cy="1404" r="12" fill="#ffb04a" opacity="0.5"/>`;
    // зеркало заднего вида: отражение — лицо бати 90-х
    let mir = `<path d="M540,650 L540,760" stroke="#1a1a1e" stroke-width="14"/><rect x="380" y="755" width="320" height="110" rx="26" fill="#121316"/>`;
    mir += `<clipPath id="mclip"><rect x="392" y="767" width="296" height="86" rx="18"/></clipPath><g clip-path="url(#mclip)"><rect x="380" y="755" width="320" height="110" fill="#8a94a0"/>`;
    mir += `<g opacity="${ghost}">${batya(540, 1323, 0.9, { noL: true, noR: true, frown: 0.6, look: 0, blink: false })}</g>`;
    mir += `<rect x="380" y="755" width="320" height="110" fill="#c8d4e0" opacity="${0.35 - ghost * 0.2}"/></g>`;
    cab += mir;
    g += `<g transform="rotate(${sway} 540 1500)">${cab}</g>`;
    // лобовое стекло: блик и капли, дворник (передний план, быстрее всего)
    let fg = `<path d="M-200,620 L180,650 L80,1430 L-200,1430 Z M1280,620 L900,650 L1000,1430 L1280,1430 Z" fill="${V('#5a606a', 0.1, 0.35)}"/><path d="M-200,520 L1280,520 L1280,650 L-200,650 Z" fill="${V('#6a707a', 0.1, 0.3)}"/>`;
    const sweep = Math.sin(clamp((t - 1.2) / 1.6) * Math.PI);
    reseed(8); for (let i = 0; i < 26; i++) { const x = 160 + rnd() * 760, y = 670 + rnd() * 700; if (!(sweep > 0.05 && x < 540 + sweep * 400)) fg += `<circle cx="${x}" cy="${y}" r="${2 + rnd() * 4}" fill="#e8f0f8" opacity="0.5"/>`; }
    fg += `<path d="M${lerp(-200, 900, (t * 0.18) % 1)},650 l220,0 l-420,780 l-120,0 Z" fill="#ffffff" opacity="0.06"/>`;
    fg += `<path d="M300,1410 L${300 + Math.cos(Math.PI * (1 - sweep * 0.7)) * -420},${1410 - Math.sin(Math.PI * sweep * 0.7) * 420 - 10}" stroke="#16161a" stroke-width="10" stroke-linecap="round"/>`;
    fg += `<path d="M-200,1430 Q540,1400 1280,1430 L1280,2100 L-200,2100 Z" fill="${V('#9aa2ac', 0.2, 0.35)}"/><path d="M-200,1440 Q540,1412 1280,1440" stroke="#d8e0e8" stroke-width="5" opacity="0.6"/>`;
    g += par(sway * 4, 0, fg);
    const cam = camTo(lerp(1.0, 1.35, k), lerp(540, mx, k), lerp(960, mg.headY + 110, k), lerp(540, 520, k), 960);
    return { cam, els: [g, grade('#8ab0e0', 0.22), topShade(760, 0.6)] };
  },

  // 2. Сплит: два средних плана в одном кадре, разрез по диагонали. Панорама-связка слева направо (x +200 → −200).
  // Схема мира (x −200…1280): слева — московская кухня Макса (белый кафель, окно на высотки, шарики «70»), стол y 1230 с тортом
  // (x 470); Макс (x 250, ноги 1480, s 1.05) с телефоном у уха. Шов: тёмная полоса от (650, 0) до (520, 1920).
  // Справа — кухня бати: зелёная масляная краска, ковёр на стене, настенный дисковый телефон (x 690, y 900), батя-70 (x 850, ноги 1480,
  // s 1.05) с трубкой у уха (левая рука), гвоздики на столе. «семьдесят» (0.93) — свечи загораются; «Москву» (2.51) — Макс показывает на торт;
  // «звонит» (4.33) — батя у телефона; «передумал» (5.0) — кладёт трубку; «не берёт» (6.5) — телефон бати дрожит от звонка,
  // батя отворачивается, руки скрещены; у Макса гаснут свечи, он смотрит на экран.
  phone(t, T) {
    const pan = lerp(200, -200, io(clamp((t - 0.3) / (T * 0.8))));
    const lit = clamp((t - at(0.93)) / 0.4), show = io(clamp((t - at(2.51)) / 0.4)), hang = io(clamp((t - at(5.0)) / 0.45)), ring = t > at(6.3), out = clamp((t - at(6.6)) / 0.3);
    // --- левая половина: Москва ---
    let L = `<rect x="-400" y="-600" width="1100" height="3120" fill="${V('#e4e6ea', 0.05, 0.12)}"/>`;
    for (let r = 0; r < 14; r++) for (let c = 0; c < 9; c++) L += `<rect x="${-380 + c * 110}" y="${1000 + r * 60}" width="106" height="56" fill="#f4f6f8" stroke="#d0d4da" stroke-width="2"/>`;
    L += `<rect x="-120" y="720" width="360" height="300" rx="8" fill="${V('#8ab4dc', 0.2, 0.1)}" stroke="#ffffff" stroke-width="14"/>`;
    for (let i = 0; i < 5; i++) L += `<rect x="${-100 + i * 70}" y="${820 - (i % 3) * 40}" width="50" height="${200 + (i % 3) * 40}" fill="#a8bcd0" opacity="0.8"/>`;
    // шарики «7» «0»
    [['#ff6a8a', 380, 0], ['#5ab0ff', 470, 1.4]].forEach(([c, x, ph], i) => { const y = 820 + wave(t, 0.4, ph) * 12; L += `<path d="M${x},${y + 70} q-10,60 6,130" stroke="#999" stroke-width="2" fill="none"/><ellipse cx="${x}" cy="${y}" rx="52" ry="64" fill="${R(c, 0.3, 0.2)}"/>${txt(x, y + 22, i ? '0' : '7', 62, '#fff', 0.95, 0, 900)}`; });
    L += `<rect x="-400" y="1230" width="1100" height="40" fill="#b8a48a"/><rect x="-400" y="1270" width="1100" height="700" fill="${V('#9a8670', 0.05, 0.3)}"/>`;
    let cake = '';
    // торт со свечами «70»
    cake += `<rect x="400" y="1160" width="150" height="72" rx="10" fill="${V('#f0d8e0', 0.1, 0.15)}"/><path d="M400,1170 q18,16 37,0 q18,16 37,0 q18,16 38,0 q18,16 38,0" stroke="#ff8ab0" stroke-width="8" fill="none"/><ellipse cx="475" cy="1232" rx="96" ry="12" fill="#e8e8ec"/>`;
    [455, 495].forEach((x, i) => { cake += `<rect x="${x - 7}" y="1112" width="14" height="50" fill="${i ? '#5ab0ff' : '#ff6a8a'}"/>`; if (lit > 0 && out < 1) cake += glow(x, 1100, 40, '#ffd070', 0.8 * lit * (1 - out)) + `<ellipse cx="${x}" cy="${1100 + wave(t, 3, i) * 2}" rx="6" ry="${12 * lit * (1 - out)}" fill="#ffcf5a"/>`; else if (out >= 1) cake += `<path d="M${x},1108 q-8,-20 4,-40 q10,-20 -2,-44" stroke="#bbb" stroke-width="4" fill="none" opacity="${clamp(1.5 - (t - at(6.9)))}"/>`; });
    L += par(0, 108, cake);
    const mx = 220, my = 1560, ms = 1.35, mg = geo(mx, my, ms, MAX);
    const happy = hang < 0.5;
    const onEar = out <= 0;
    L += max(mx, my, ms, { smile: happy && !ring, frown: happy ? 0.05 : 0.5, worried: !happy, look: onEar ? 0.6 : 0.3, lookUp: onEar ? 0 : -0.8, blink: blink(t, 0.4),
      R: onEar ? [mx + 92, mg.headY + 24] : [mx + 70, mg.sy + 120], L: show > 0 && hang < 1 ? [lerp(mx - 100, mx + 175, show), lerp(mg.sy + 215, mg.sy + 120, show)] : down(mx, my, ms, MAX, -1),
      point: show > 0 && hang < 1 ? -1 : 0, elbowUp: false,
      RH: (hx, hy) => onEar ? `<rect x="${hx - 22}" y="${hy - 54}" width="30" height="74" rx="7" fill="#16161a"/>` : `<rect x="${hx - 22}" y="${hy - 70}" width="44" height="82" rx="8" fill="#16161a"/><rect x="${hx - 17}" y="${hy - 64}" width="34" height="66" rx="4" fill="#5ac8ff" opacity="0.85"/>${txt(hx, hy - 26, 'Батя', 10, '#08202a', 1, 0, 800, 'Manrope, sans-serif', 0)}${txt(hx, hy - 10, '•••', 10, '#08202a', 1, 0, 800, 'Manrope, sans-serif', 0)}` });
    L += `<rect x="-400" y="1340" width="1100" height="700" fill="${V('#7a6650', 0.08, 0.3)}"/><rect x="-400" y="1336" width="1100" height="12" fill="#c8b49a"/>`; // столешница-передний план закрывает ноги
    // --- правая половина: кухня бати ---
    let Rr = `<rect x="380" y="-600" width="1100" height="3120" fill="${V('#6a8a74', 0.08, 0.25)}"/><rect x="380" y="1180" width="1100" height="800" fill="${V('#5a7464', 0.02, 0.3)}"/><path d="M380,1180 L1480,1180" stroke="#3a4a3e" stroke-width="6"/>`;
    Rr += carpet(880, 700, 520, 420, '#8a2420');
    // настенный дисковый телефон
    const shake = ring ? wave(t, 9) * 3 : 0;
    let ph = `<g transform="translate(${shake} -90)"><rect x="630" y="880" width="130" height="150" rx="18" fill="${V('#c8c0a8', 0.15, 0.25)}"/><circle cx="695" cy="965" r="44" fill="#e8e2d0" stroke="#8a8270" stroke-width="4"/>`;
    for (let i = 0; i < 10; i++) { const a = -Math.PI * 0.4 + i * 0.5; ph += `<circle cx="${695 + Math.cos(a) * 30}" cy="${965 + Math.sin(a) * 30}" r="6" fill="#8a8270"/>`; }
    ph += `<circle cx="695" cy="965" r="12" fill="#c8c0a8"/></g>`;
    if (ring) for (let i = 0; i < 3; i++) { const p = ((t * 1.6 + i / 3) % 1); ph += `<path d="M${640 - p * 60},${810 - p * 30} q-20,40 0,80 M${750 + p * 60},${900 - p * 30} q20,40 0,80" stroke="#ffe8a0" stroke-width="5" fill="none" opacity="${1 - p}"/>`; }
    Rr += ph;
    const bx = 860, by = 1560, bs = 1.35, bg = geo(bx, by, bs, OLD);
    const recEar = [bx - 96, bg.headY + 24], recHook = [700, 780];
    const turned = out > 0 || t > at(6.3);
    const rec = hang < 1 ? [lerp(recEar[0], recHook[0], hang), lerp(recEar[1], recHook[1], hang)] : recHook;
    const cr = crossed(bx, by, bs, OLD);
    Rr += oldBatya(bx, by, bs, { look: turned ? 0.9 : -0.5, frown: turned ? 0.75 : 0.5, blink: blink(t, 1.7), closed: turned && t < at(6.7) ? false : false,
      L: turned ? cr.L : [rec[0] + 8, rec[1] + 10], R: turned ? cr.R : down(bx, by, bs, OLD, 1) });
    // трубка + витой провод
    const rx = hang >= 1 || turned ? recHook[0] : rec[0], ry = hang >= 1 || turned ? recHook[1] : rec[1];
    let cord = `M695,940 `; for (let i = 1; i <= 10; i++) { const kx = lerp(695, rx, i / 10), ky = lerp(940, ry + 40, i / 10) + Math.sin(i / 10 * Math.PI) * 120; cord += `L${kx + (i % 2 ? 6 : -6)},${ky}`; }
    Rr += `<path d="${cord}" stroke="#6a6250" stroke-width="5" fill="none"/>`;
    Rr += `<g transform="rotate(${hang >= 1 || turned ? 0 : -70} ${rx} ${ry})"><rect x="${rx - 70}" y="${ry - 18}" width="140" height="36" rx="16" fill="${V('#c8c0a8', 0.2, 0.25)}"/><ellipse cx="${rx - 60}" cy="${ry}" rx="22" ry="26" fill="#c8c0a8"/><ellipse cx="${rx + 60}" cy="${ry}" rx="22" ry="26" fill="#c8c0a8"/></g>`;
    Rr += par(0, 40, `<rect x="380" y="1300" width="1100" height="700" fill="${V('#6a4a32', 0.1, 0.35)}"/><rect x="380" y="1296" width="1100" height="12" fill="#8a6a4a"/><path d="M420,1296 l20,-60 l14,60 M450,1296 l8,-70 l16,70" stroke="#3a6a2a" stroke-width="4" fill="none"/><circle cx="440" cy="1232" r="14" fill="#c42a3a"/><circle cx="460" cy="1222" r="14" fill="#d43a4a"/><rect x="420" y="1250" width="50" height="46" rx="6" fill="#d8e0e8" opacity="0.6"/>`);
    // шов-диагональ
    const clipL = `<clipPath id="cl"><path d="M-600,-600 L650,-600 L520,2600 L-600,2600 Z"/></clipPath>`, clipR = `<clipPath id="cr"><path d="M650,-600 L1700,-600 L1700,2600 L520,2600 Z"/></clipPath>`;
    let g = `<defs>${clipL}${clipR}</defs><g clip-path="url(#cl)">${L}${tint('#fff4e0', 0.05)}</g><g clip-path="url(#cr)">${Rr}${tint('#1a2a20', 0.15)}</g><path d="M650,-600 L520,2600" stroke="#0e0e12" stroke-width="16"/><path d="M650,-600 L520,2600" stroke="#ffffff" stroke-width="3" opacity="0.5"/>`;
    return { cam: { z: 1.0, x: pan, y: 0 }, els: [g, grade('#a8c0e0', 0.12), topShade(760, 0.55)] };
  },

  // 3. Общий, сбоку, уровень дороги. Проезд вправо вместе с машиной: фон уходит влево с параллаксом.
  // Схема: серое небо; дальний лес (y 1000–1130) и ЛЭП (опоры через 700 px) — медленно; поле y 1130–1300; асфальт y 1300–1560
  // с прерывистой разметкой y 1440 (быстро); машина в профиль (кузов x 120–960, крыша 1130, окна 1170–1290, колёса центр 1440 r 60)
  // едет вправо, лёгкое покачивание; в переднем окне — Ирина (ближе, x 640, руки скрещены) и Макс за рулём (дальше, x 780, руль);
  // в заднем окне — Дима в капюшоне с телефоном (x 330) и Настя лбом к стеклу (x 450). Передний план: трава и столбики (самые быстрые).
  // t=0 хлопает дверь (кузов качнулся), трогаемся; «к нему сам» (2.73) — указатель «Москва 412» уходит назад + стикер бати в небе;
  // «никто…не хочет» (3.83) — Ирина отворачивается к нам спиной-профилем, Дима натягивает капюшон, у Насти пятно пара на стекле.
  road(t, T) {
    const v = lerp(0.3, 1, io(clamp(t / 1.2))), dist = t * v; // разгон
    const slam = Math.exp(-t * 6) * Math.sin(t * 30) * 3, bob = wave(t, 2.4) * 2 * v;
    const no = io(clamp((t - at(3.83)) / 0.5)), fog = clamp((t - at(4.4)) / 0.4);
    let g = sky('#7e8a98', '#a4aebb', '#c8ced6') + clouds(t, 160, '#e8ecf0', 0.5, 6, 6, 2);
    let far = `<path d="M-400,1130 L1480,1130 L1480,1010 ${Array.from({ length: 30 }, (_, i) => `L${1480 - i * 66},${1000 + (i % 3) * 22 - (i % 2) * 30}`).join(' ')} L-400,1010 Z" fill="#3e5244"/>`;
    g += par(-(dist * 60) % 660, 0, far + par(660, 0, far));
    let pylon = ''; for (let i = -1; i < 4; i++) { const x = i * 700; pylon += `<path d="M${x},1130 L${x + 40},820 L${x + 80},1130 M${x + 8},1050 L${x + 72},1050 M${x + 20},960 L${x + 60},960 M${x - 20},870 L${x + 100},870" stroke="#2a3030" stroke-width="5" fill="none"/><path d="M${x + 100},872 Q${x + 450},940 ${x + 680},872" stroke="#2a3030" stroke-width="2" fill="none"/>`; }
    g += par(-(dist * 160) % 700, 0, pylon);
    g += `<rect x="-400" y="1130" width="1880" height="180" fill="${V('#7a8a5a', 0.08, 0.2)}"/><rect x="-400" y="1300" width="1880" height="300" fill="${V('#4a4e54', 0.05, 0.25)}"/><rect x="-400" y="1600" width="1880" height="600" fill="${V('#5a6a3a', 0.05, 0.4)}"/>`;
    let marks = ''; for (let i = -1; i < 8; i++) marks += `<rect x="${i * 220}" y="1530" width="120" height="10" fill="#e8e8e0" opacity="0.8"/>`;
    g += par(-(dist * 900) % 220, 0, marks);
    // указатель
    const signX = 1250 - Math.max(0, t - 1.2) * 600;
    if (signX > -300) g += `<g><rect x="${signX}" y="1180" width="10" height="200" fill="#8a8a8a"/><rect x="${signX - 110}" y="1150" width="230" height="64" rx="6" fill="#1a6a3a" stroke="#fff" stroke-width="4"/>${txt(signX + 5, 1194, 'Москва 412', 30, '#fff', 1, 0, 700, 'Manrope, sans-serif', 0)}</g>`;
    // машина
    const cx = 0, cy = bob + slam;
    let car = `<ellipse cx="540" cy="1500" rx="460" ry="24" fill="#000" opacity="0.3"/>`;
    car += `<path d="M110,1450 L110,1330 Q120,1300 200,1290 L300,1170 Q330,1132 420,1130 L760,1130 Q820,1132 860,1180 L920,1290 Q980,1300 990,1340 L990,1450 Z" fill="${V('#a8b0ba', 0.25, 0.3)}" stroke="#4a5058" stroke-width="5"/>`;
    car += `<path d="M110,1360 L990,1360" stroke="#7a828c" stroke-width="4"/><rect x="960" y="1340" width="30" height="20" rx="4" fill="#ffe8a0"/><rect x="110" y="1330" width="22" height="24" rx="4" fill="#c83a3a"/>`;
    // окна (клип) и пассажиры
    const winB = `M318,1176 Q340,1146 420,1146 L520,1146 L520,1294 L250,1294 Z`, winF = `M540,1146 L760,1146 Q800,1148 830,1186 L888,1294 L540,1294 Z`;
    let ppl = `<rect x="200" y="1130" width="720" height="180" fill="#3a4450"/>`;
    const ng = geo(450, 1430, 0.55, { ...NASTYA, pose: 'sit' });
    ppl += nastya(450, 1430, 0.55, { pose: 'sit', look: -0.8, frown: no > 0 ? 0.4 : 0.1, blink: blink(t, 0.6), worried: no > 0, L: [420, ng.sy + 90], R: [480, ng.sy + 90] });
    const dg = geo(330, 1440, 0.6, { ...DIMA, pose: 'sit' });
    ppl += dima(330, 1440, 0.6, { pose: 'sit', look: 0.3, lookUp: -1, frown: 0.4, blink: blink(t, 0.2), L: [330 - 10 + no * -6, lerp(dg.sy + 100, dg.headY - 20, no)], R: [360, dg.sy + 100],
      RH: (hx, hy) => `<rect x="${hx - 14}" y="${hy - 40}" width="28" height="48" rx="6" fill="#16161a"/><rect x="${hx - 10}" y="${hy - 36}" width="20" height="38" rx="3" fill="#5ac8ff" opacity="0.8"/>` });
    const mxg = geo(780, 1470, 0.66, { ...MAX, pose: 'sit' });
    ppl += max(780, 1470, 0.66, { pose: 'sit', look: 1, frown: 0.5, blink: blink(t, 1.3), L: [800, mxg.sy + 70], R: [840, mxg.sy + 80] });
    ppl += `<ellipse cx="850" cy="1262" rx="16" ry="40" fill="none" stroke="#16161a" stroke-width="10"/>`;
    const icr = crossed(640, 1480, 0.7, { ...IRA, pose: 'sit' });
    ppl += ira(640, 1480, 0.7, { pose: 'sit', look: lerp(-0.2, 1, no), frown: 0.5, blink: blink(t, 2.4), L: icr.L, R: icr.R });
    car += `<clipPath id="wb"><path d="${winB}"/></clipPath><clipPath id="wf"><path d="${winF}"/></clipPath><g clip-path="url(#wb)">${ppl}${fog > 0 ? `<ellipse cx="420" cy="1200" rx="${36 * fog}" ry="${24 * fog}" fill="#ffffff" opacity="0.45"/>` : ''}<rect x="200" y="1130" width="720" height="180" fill="#c8d4e0" opacity="0.18"/></g><g clip-path="url(#wf)">${ppl}<rect x="200" y="1130" width="720" height="180" fill="#c8d4e0" opacity="0.18"/></g>`;
    car += `<path d="${winB}" fill="none" stroke="#3a4048" stroke-width="7"/><path d="${winF}" fill="none" stroke="#3a4048" stroke-width="7"/>`;
    car += `<path d="M530,1300 L530,1440" stroke="#5a626c" stroke-width="4"/><rect x="440" y="1320" width="46" height="10" rx="4" fill="#5a626c"/><rect x="700" y="1320" width="46" height="10" rx="4" fill="#5a626c"/>`;
    [280, 830].forEach((wx) => { const a = dist * 400; car += `<circle cx="${wx}" cy="1450" r="64" fill="#1a1a1e"/><circle cx="${wx}" cy="1450" r="36" fill="#9aa2ac"/>` + [0, 72, 144, 216, 288].map((d) => `<path d="M${wx},1450 L${wx + Math.cos((a + d) * Math.PI / 180) * 32},${1450 + Math.sin((a + d) * Math.PI / 180) * 32}" stroke="#5a626c" stroke-width="6"/>`).join(''); });
    g += par(cx, cy, car);
    // передний план: трава и столбики
    let fg = ''; reseed(4);
    for (let i = -1; i < 9; i++) { const x = i * 180; fg += `<rect x="${x}" y="1620" width="14" height="110" fill="#e8e8e0"/><rect x="${x}" y="1640" width="14" height="18" fill="#1a1a1a"/>`; }
    for (let i = 0; i < 40; i++) { const x = rnd() * 1800 - 200; fg += `<path d="M${x},1800 q${6 + rnd() * 10},-${60 + rnd() * 60} ${16 + rnd() * 20},-${100 + rnd() * 60}" stroke="#4a5a2a" stroke-width="6" fill="none"/>`; }
    g += par(-(dist * 1500) % 180, 0, fg);
    const cam = { z: 1.0, x: 0, y: 0 };
    return { cam, els: [g, screen(cam, sticker(STICKERS.s2, t, 0)), grade('#8aa8d0', 0.2), topShade(760, 0.55)] };
  },

  // 4. Деталь → средний, сверху-сбоку на стол. Тёплая кухня 1992. Отъезд z 1.65 → 1.0 от пальца на газете.
  // Схема: стена с обоями (y до 1240), слева ковёр (x −120…520, y 700–1180), справа календарь «1992» (x 800–910, y 760–900),
  // абажур над столом (540, 250); стол: столешница с клеёнкой в клетку y 1290–1320, ножки до пола 1500;
  // маленький Макс сидит на табурете (x 400, сиденье 1350, s 0.7, ноги до пола) и держит газету двумя руками перед грудью
  // (x 270–560, y 1205–1360); батя-90-х сидит справа (x 720, сиденье 1350, s 1.0) и указывает пальцем на заголовок (520, 1245).
  // t=0 палец стучит по газете; «девяностые» (2.57) — холодный синий свет уходит, кухня тёплая, календарь «1992» проступает;
  // «читать» (4.37) — мальчик ведёт пальцем по строке, шевелит губами; «Верховный Совет» (5.23) — заголовок вспыхивает, батя кивает.
  kitchen(t, T) {
    const k = io(clamp((t - 0.2) / (T * 0.85)));
    const warm = io(clamp((t - at(2.3)) / 0.8)), read = clamp((t - at(4.37)) / 1.0), flash = clamp(1 - Math.abs(t - at(5.4)) / 0.5), tap = Math.max(0, Math.sin(clamp(t / 0.9) * Math.PI * 3)) * (t < 0.9);
    let g = `<rect x="-600" y="-600" width="2280" height="3120" fill="${V('#c8a878', 0.05, 0.2)}"/>`;
    for (let i = 0; i < 18; i++) g += `<path d="M${-200 + i * 90},-200 L${-200 + i * 90},1300" stroke="#b08e60" stroke-width="18" opacity="0.35"/>`;
    g += carpet(-120, 700, 640, 480, '#8a2420');
    g += `<rect x="790" y="760" width="130" height="150" fill="#f4efe2" stroke="#8a7a60" stroke-width="3"/><rect x="790" y="760" width="130" height="34" fill="#c43a32"/>${txt(855, 786, '1992', 26, '#fff', 1, 0, 900, 'Manrope, sans-serif', 1)}`;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) g += `<rect x="${802 + c * 22}" y="${808 + r * 22}" width="14" height="12" fill="#8a7a60" opacity="0.4"/>`;
    g += `<path d="M540,-200 L540,240" stroke="#2a2018" stroke-width="5"/><path d="M430,330 Q540,220 650,330 Z" fill="${V('#e08a3a', 0.2, 0.2)}"/>` + glow(540, 420, 700, '#ffc070', 0.35 * (0.4 + warm * 0.6));
    g += `<rect x="-600" y="1240" width="2280" height="900" fill="${V('#6a4a30', 0.05, 0.3)}"/>`;
    // стол (за ним сидят), ножки
    g += `<rect x="140" y="1320" width="20" height="180" fill="#5a3a22"/><rect x="900" y="1320" width="20" height="180" fill="#5a3a22"/>`;
    // мальчик на табурете
    const kx = 400, ky = 1330, ks = 0.8, kg = geo(kx, ky, ks, { ...KID, pose: 'sit' });
    g += `<rect x="${kx - 70}" y="${ky + 4}" width="140" height="14" rx="4" fill="#8a5a32"/><path d="M${kx - 60},${ky + 18} L${kx - 70},1500 M${kx + 60},${ky + 18} L${kx + 70},1500" stroke="#6a4224" stroke-width="10"/>`;
    // батя на табурете
    const bx = 730, by = 1350, bs = 1.15, bg = geo(bx, by, bs, { ...BATYA, pose: 'sit' });
    g += `<rect x="${bx - 80}" y="${by + 4}" width="160" height="14" rx="4" fill="#8a5a32"/><path d="M${bx - 70},${by + 18} L${bx - 80},1500 M${bx + 70},${by + 18} L${bx + 80},1500" stroke="#6a4224" stroke-width="10"/>`;
    const nod = flash > 0 ? Math.sin(flash * Math.PI) * 3 : 0;
    const tip = [592, 1250 - tap * 14];
    g += batya(bx, by, bs, { pose: 'sit', sitLegs: true, shin: 85, look: -0.8, lookUp: -0.6, frown: 0.5, nod, blink: blink(t, 1.2), point: -1,
      L: tip, R: [bx + 40, bg.sy + 170] });
    // газета в руках мальчика
    let np = `<g transform="rotate(-4 415 1280)"><rect x="270" y="1205" width="290" height="160" fill="#efe9d8" stroke="#b8ae94" stroke-width="2"/>`;
    np += txt(415, 1228, 'ГАЗЕТА', 16, '#2a2420', 1, 0, 900, 'Georgia, serif', 3) + `<path d="M280,1234 L550,1234" stroke="#2a2420" stroke-width="2"/>`;
    np += `<rect x="282" y="1238" width="266" height="34" fill="#ffd870" opacity="${flash * 0.6}"/>` + txt(412, 1263, 'ВЕРХОВНЫЙ СОВЕТ', 21, '#1a1410', 1, 0, 900, 'Montserrat, sans-serif', 0);
    for (let c = 0; c < 3; c++) for (let l = 0; l < 6; l++) np += `<rect x="${284 + c * 90}" y="${1282 + l * 11}" width="${78 - (l === 5 ? 30 : 0)}" height="4" fill="#5a5448" opacity="0.6"/>`;
    np += txt(520, 1360, 'kinoplot.film', 8, '#5a5448', 0.8, 0, 600, 'Manrope, sans-serif', 0) + `</g>`;
    const lineX = lerp(300, 520, read % 1);
    g += kid(kx, ky, ks, { pose: 'sit', sitLegs: true, shin: 160, look: 0.1, lookUp: -1, frown: 0.1, blink: blink(t, 0.5), mouthO: read > 0 ? Math.abs(wave(t, 3)) : 0,
      L: [290, 1300], R: read > 0 ? [lineX, 1290] : [545, 1300], point: read > 0 ? 1 : 0 , over: '' });
    // столешница (перед телами, под газетой)
    let tb = `<path d="M60,1290 L1020,1290 L1040,1330 L40,1330 Z" fill="${V('#e8e2d8', 0.05, 0.1)}"/>`;
    for (let i = 0; i < 24; i++) tb += `<rect x="${60 + i * 40}" y="1290" width="20" height="40" fill="#5a8ac8" opacity="0.35"/>`;
    tb += `<rect x="40" y="1330" width="1000" height="14" fill="#8a6a4a"/><ellipse cx="860" cy="1300" rx="40" ry="12" fill="#ffffff"/><rect x="835" y="1250" width="50" height="50" rx="6" fill="#c8d8e0" opacity="0.8"/>`;
    g += tb + np;
    // кисти мальчика и палец бати поверх газеты
    g += `<circle cx="290" cy="1300" r="${22 * ks}" fill="${R(KID.skin)}" stroke="${shade(KID.skin, -0.35)}" stroke-width="2"/>`;
    if (read > 0) g += pointHand(lineX, 1290, ks, KID.skin, 0.4, -1); else g += `<circle cx="545" cy="1300" r="${22 * ks}" fill="${R(KID.skin)}" stroke="${shade(KID.skin, -0.35)}" stroke-width="2"/>`;
    g += pointHand(tip[0], tip[1], bs * 0.9, BATYA.skin, -1, 0.15);
    // холод → тепло
    const cam = camTo(lerp(1.65, 1.2, k), lerp(450, 560, k), lerp(1250, 1180, k), 540, lerp(1150, 1060, k));
    return { cam, els: [g, tint('#2a4a7a', 0.38 * (1 - warm)), grade('#ffb060', 0.25 * warm), topShade(760, 0.5)] };
  },

  // 5. Деталь → общий, нижний ракурс. Золотая осень, сельское кладбище. Кран вверх от дат на памятнике к лицам.
  // Схема мира: небо тёплое (до y 1100); берёзы x 80, 900 (верх 420); оградки и кресты среднего плана y 1250–1480 с датами;
  // земля от y 1480 вниз до 2600; батя идёт слева направо (x 330 → 600, ноги 1530, s 0.85), сын сидит на плечах (голова ≈ y 880),
  // ноги сына свисают на грудь бати, батя держит его за голени; передний план — памятник со звездой и датами «1921 – 1990»
  // (x 120–420, y 1580–2000) и ветка берёзы справа. t=0 вороны срываются с оградки; «на плечах» (2.63) — сын подпрыгивает;
  // «даты» (4.07) — цифры на памятниках подсвечиваются; «сколько прожил» (5.2) — мальчик загибает пальцы, батя показывает вперёд.
  cemetery(t, T) {
    const k = io(clamp((t - 0.1) / (T * 0.8)));
    const bounce = Math.max(0, Math.sin(clamp((t - at(2.63)) / 0.6) * Math.PI * 2)) * 14, dates = clamp((t - at(4.07)) / 0.4), count = clamp((t - at(5.2)) / 0.3);
    const bx = lerp(330, 600, io(clamp(t / T))), by = 1530, bs = 0.85, stepPh = t * 3.2;
    let g = sky('#f0c070', '#f4d8a0', '#f8e8c8') + glow(860, 600, 600, '#fff0c0', 0.5) + clouds(t, 160, '#fff4e0', 0.6, 5, 8, 6);
    // дальний план: лес, берёзы
    let far = `<path d="M-400,1250 ${Array.from({ length: 24 }, (_, i) => `L${-400 + i * 80},${1150 + (i % 3) * 30}`).join(' ')} L1600,1250 Z" fill="#b07a3a" opacity="0.7"/>`;
    far += birch(80, 1320, 860, t, 0) + birch(940, 1340, 820, t, 2, '#e8b840') + birch(700, 1260, 600, t, 1, '#d89a30');
    g += par(-k * 20, 0, far);
    g += `<rect x="-400" y="1250" width="1880" height="1400" fill="${V('#8a7a3a', 0.05, 0.35)}"/>`;
    // средний план: оградки, кресты, памятники с датами
    let mid = '';
    const graves = [[90, 1330, '1914–1971'], [300, 1300, '1932–1988'], [600, 1310, '1919–1979'], [850, 1335, '1925–1990']];
    graves.forEach(([x, y, d], i) => {
      mid += `<rect x="${x - 70}" y="${y + 40}" width="140" height="6" fill="#3a4a5a"/>` + [0, 1, 2, 3, 4, 5].map((j) => `<rect x="${x - 70 + j * 28}" y="${y - 10}" width="5" height="90" fill="#3a4a5a"/>`).join('') + `<rect x="${x - 70}" y="${y - 10}" width="140" height="5" fill="#3a4a5a"/>`;
      if (i % 2) mid += `<rect x="${x - 6}" y="${y - 120}" width="12" height="150" fill="#5a4a3a"/><rect x="${x - 40}" y="${y - 90}" width="80" height="12" fill="#5a4a3a"/>`;
      else mid += `<path d="M${x - 36},${y + 30} L${x - 36},${y - 90} L${x},${y - 120} L${x + 36},${y - 90} L${x + 36},${y + 30} Z" fill="${V('#7a7a80', 0.2, 0.2)}"/><path d="M${x},${y - 104} l6,12 l13,1 l-10,8 l4,13 l-13,-7 l-12,7 l4,-13 l-10,-8 l13,-1 Z" fill="#c43a32"/>`;
      mid += `<rect x="${x - 50}" y="${y - 50}" width="100" height="28" rx="4" fill="#fff4c0" opacity="${dates * 0.6}"/>` + txt(x, y - 30, d, 16, dates > 0 ? '#2a2010' : '#e8e2d0', 0.9, 0, 800, 'Manrope, sans-serif', 0);
    });
    g += mid;
    // вороны
    reseed(12);
    for (let i = 0; i < 5; i++) { const x0 = 160 + rnd() * 760, y0 = 1290 + rnd() * 30, p = clamp((t - i * 0.08) / 2.4), x = x0 + p * (300 + rnd() * 200), y = y0 - p * (500 + rnd() * 300) - Math.sin(p * 3) * 30, f = wave(t, 4, i) * 14 * Math.min(1, p * 5);
      g += `<path d="M${x - 22},${y - f} Q${x - 8},${y - 6} ${x},${y} Q${x + 8},${y - 6} ${x + 22},${y - f}" stroke="#1a1614" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="${x}" cy="${y + 2}" rx="9" ry="6" fill="#1a1614"/>`; }
    // сын на плечах: сначала тело сына (за головой бати), потом батя, потом ноги сына и кисти бати
    const bg = geo(bx, by, bs, BATYA);
    const ky = bg.top + 4 - bounce, ks = 0.78;
    const kg = geo(bx, ky, ks, { ...KID, pose: 'sit' });
    const fingers = count > 0 ? 1 : -1;
    g += kid(bx, ky, ks, { pose: 'sit', look: 0.6, lookUp: dates > 0 ? 0.2 : 0.6, smile: dates <= 0, frown: count > 0 ? 0.3 : 0, blink: blink(t, 0.8), mouthO: count > 0 ? Math.abs(wave(t, 2.6)) : 0,
      L: [bx - 34, bg.headY - 40], R: count > 0 ? [bx + 120, kg.headY + 40] : [bx + 34, bg.headY - 42], palm: count > 0 ? 1 : 0, armK: 0.8 });
    const step = Math.sin(stepPh * Math.PI), pointing = count > 0;
    g += batya(bx, by, bs, { step, look: pointing ? 0.9 : 0.5, lookUp: 0.2, frown: 0.45, blink: blink(t, 1.6), nod: -1, point: pointing ? 1 : 0,
      L: [bx - 52, bg.sy + 108], R: pointing ? [bx + 230, bg.sy + 20] : [bx + 52, bg.sy + 110] });
    // ноги мальчика на груди бати
    [-1, 1].forEach((sd) => {
      const hx = bx + sd * 30, hy = ky + 4, fx = bx + sd * 50 + Math.sin(stepPh * Math.PI + sd) * 4, fy = bg.sy + 118;
      g += `<path d="M${hx},${hy} L${fx},${fy}" stroke="${shade(KID.pants, -0.3)}" stroke-width="40" stroke-linecap="round"/><path d="M${hx},${hy} L${fx},${fy}" stroke="${KID.pants}" stroke-width="34" stroke-linecap="round"/><ellipse cx="${fx + sd * 6}" cy="${fy + 18}" rx="24" ry="14" fill="#3a2a1c"/>`;
    });
    g += `<circle cx="${bx - 52}" cy="${bg.sy + 108}" r="${22 * bs}" fill="${R(BATYA.skin)}" stroke="${shade(BATYA.skin, -0.35)}" stroke-width="2.5"/>`;
    if (!pointing) g += `<circle cx="${bx + 52}" cy="${bg.sy + 110}" r="${22 * bs}" fill="${R(BATYA.skin)}" stroke="${shade(BATYA.skin, -0.35)}" stroke-width="2.5"/>`;
    g += shadow(bx, by, 120, 0.25);
    // передний план: памятник со звездой и датами, ветка
    let fg = `<path d="M90,2050 L90,1700 L270,1600 L450,1700 L450,2050 Z" fill="${V('#8a8a90', 0.25, 0.25)}" stroke="#5a5a60" stroke-width="5"/><path d="M270,1640 l14,28 l31,3 l-23,20 l8,30 l-30,-16 l-28,16 l8,-30 l-23,-20 l31,-3 Z" fill="#c43a32"/>`;
    fg += `<rect x="140" y="1780" width="260" height="70" rx="8" fill="#fff4c0" opacity="${0.2 + dates * 0.5}"/>` + txt(270, 1830, '1921 – 1990', 44, '#1a1612', 1, 0, 800, 'Manrope, sans-serif', 0);
    fg += `<path d="M1180,1500 Q1000,1560 880,1700" stroke="#4a3a2a" stroke-width="10" fill="none"/>`;
    reseed(44); for (let i = 0; i < 14; i++) { const p = rnd(); fg += `<ellipse cx="${lerp(1180, 880, p) + wave(t, 0.5, i) * 6}" cy="${lerp(1500, 1700, p) + (rnd() - 0.5) * 60}" rx="26" ry="16" fill="${shade('#e8a830', (rnd() - 0.5) * 0.3)}"/>`; }
    g += par(k * 30, 0, fg);
    // листья в воздухе
    reseed(9); for (let i = 0; i < 10; i++) { const x = (rnd() * 1200 + t * 60) % 1200 - 60, y = (rnd() * 1400 + t * 90) % 1500 + 300; g += `<ellipse cx="${x + wave(t, 0.6, i) * 20}" cy="${y}" rx="10" ry="6" fill="#e8a030" transform="rotate(${t * 90 + i * 30} ${x} ${y})" opacity="0.8"/>`; }
    const cam = camTo(lerp(1.3, 1.15, k), lerp(300, 560, k), lerp(1820, 1100, k), 540, lerp(1500, 1060, k));
    return { cam, els: [g, grade('#ffb050', 0.22), topShade(760, 0.45)] };
  },

  // 6. Сверхобщий, верхний ракурс через двор. Сумерки. Отъезд от балкона бати (z 1.55 → 1.0).
  // Схема: небо сумеречное (до y 300); панельная пятиэтажка x −100…1180, y 300–1300 (5 этажей по 200, 6 колонн окон по 200);
  // балкон бати — 3-й этаж, колонна 3 (x 540, y 860–940), батя-90-х (s 0.42) облокотился, курит; двор y 1300–1920:
  // слева перекладина с ковром (x 140–460, y 1240–1460), мужик с выбивалкой (x 300); справа гараж с «Жигулями» (x 640–940, y 1320–1480),
  // фонарь у подъезда (x 560, y 1220); передний план — ветки тополя сверху-слева и качели внизу. Стикер справа на «своего отца».
  // t=0 батя выдыхает дым; «смешно» (0.2) — выбивалка бьёт, облако пыли; «жутко» (1.07) — фонарь мигает; «каждый» (2.53) — окна
  // загораются одно за другим, в каждом силуэт отца в майке; «своего отца» (4.5) — стикер.
  yard(t, T) {
    const k = io(clamp(t / (T * 0.9)));
    const beat = t > at(0.2) ? Math.max(0, Math.sin((t - at(0.2)) * Math.PI * 2.2)) : 0, flick = t > at(1.07) && t < at(1.07) + 0.8 ? (Math.sin(t * 40) > 0 ? 1 : 0.2) : 1;
    let g = sky('#2a2a5a', '#7a5a8a', '#e8a070');
    // дом
    let h = `<rect x="-100" y="300" width="1280" height="1000" fill="${V('#9a9a96', 0.05, 0.25)}"/>`;
    for (let r = 1; r < 5; r++) h += `<path d="M-100,${300 + r * 200} L1180,${300 + r * 200}" stroke="#6a6a68" stroke-width="3"/>`;
    for (let c = 1; c < 6; c++) h += `<path d="M${-100 + c * 213},300 L${-100 + c * 213},1300" stroke="#7a7a78" stroke-width="2"/>`;
    const order = [7, 2, 12, 18, 4, 23, 9, 15, 0, 20, 27, 5, 13, 25, 1, 16, 22, 8, 28, 3, 11, 26, 19, 6, 29, 10, 24, 14, 21, 17];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) {
      const i = r * 6 + c, x = -50 + c * 213, y = 340 + r * 200;
      if (r === 2 && c === 3) continue; // балкон бати
      const on = i % 4 === 0 ? 1 : clamp((t - at(2.53) - order.indexOf(i) * 0.06) / 0.15);
      h += `<rect x="${x}" y="${y}" width="120" height="120" fill="${on > 0 ? '#ffd27a' : '#3a4460'}" opacity="${on > 0 ? 0.5 + on * 0.5 : 1}"/>`;
      if (on > 0 && i % 4 !== 0) h += `<g opacity="${on}" fill="#3a2a1a"><circle cx="${x + 60}" cy="${y + 58}" r="16"/><path d="M${x + 28},${y + 120} L${x + 30},${y + 88} Q${x + 60},${y + 72} ${x + 90},${y + 88} L${x + 92},${y + 120} Z"/><path d="M${x + 46},${y + 84} L${x + 50},${y + 120} M${x + 74},${y + 84} L${x + 70},${y + 120}" stroke="#ffe0a0" stroke-width="3" opacity="0.5"/></g>`;
      h += `<path d="M${x + 60},${y} L${x + 60},${y + 120}" stroke="#e8e4dc" stroke-width="6"/><rect x="${x}" y="${y}" width="120" height="120" fill="none" stroke="#e8e4dc" stroke-width="6"/>`;
    }
    // балкон бати: окно-дверь светится, батя облокотился на перила
    const BX = 589, BY = 740;
    h += `<rect x="${BX - 70}" y="${BY - 60}" width="140" height="180" fill="#ffd27a"/>` + glow(BX, BY + 40, 220, '#ffcf7a', 0.4);
    const bs = 0.42, bgo = geo(BX, BY + 150, bs, BATYA);
    h += batya(BX, BY + 150, bs, { look: -0.4, lookUp: 0.3, frown: 0.3, blink: blink(t, 0.8), L: [BX - 60, BY + 112], R: [BX + 36, bgo.headY + 40], elbowUp: false,
      RH: (hx, hy) => `<path d="M${hx},${hy} l18,-4" stroke="#f4f0e8" stroke-width="5"/>` + glow(hx + 20, hy - 4, 10, '#ff7a3a', 0.9) });
    reseed(3); for (let i = 0; i < 6; i++) { const p = ((t * 0.35 + i / 6) % 1); h += `<circle cx="${BX + 60 + p * 80 + wave(t, 0.5, i) * 10}" cy="${BY + 60 - p * 160}" r="${8 + p * 26}" fill="#e8e0f0" opacity="${0.35 * (1 - p)}" filter="url(#blur4)"/>`; }
    h += `<rect x="${BX - 100}" y="${BY + 110}" width="200" height="80" fill="${V('#7a8a9a', 0.1, 0.3)}" stroke="#4a5058" stroke-width="4"/>` + [0, 1, 2, 3, 4, 5].map((j) => `<path d="M${BX - 90 + j * 36},${BY + 110} L${BX - 90 + j * 36},${BY + 190}" stroke="#4a5058" stroke-width="3"/>`).join('');
    h += `<rect x="${BX - 110}" y="${BY + 104}" width="220" height="10" fill="#4a5058"/>`;
    g += par(0, 0, h);
    // двор
    g += `<rect x="-400" y="1300" width="1880" height="700" fill="${V('#5a5a50', 0.05, 0.3)}"/><path d="M-400,1300 L1480,1300" stroke="#3a3a34" stroke-width="6"/>`;
    // подъезд и фонарь
    g += `<rect x="470" y="1150" width="140" height="150" fill="#3a3028"/><path d="M450,1140 L630,1140 L620,1110 L460,1110 Z" fill="#6a6a68"/>` + glow(540, 1100, 160, '#ffe8a0', 0.6 * flick) + `<circle cx="540" cy="1100" r="10" fill="#fff4d0" opacity="${flick}"/>`;
    // перекладина с ковром и мужик с выбивалкой
    g += `<path d="M140,1460 L140,1250 M460,1460 L460,1250 M120,1250 L480,1250" stroke="#4a4a4a" stroke-width="10"/>` + `<g transform="skewX(${-beat * 2})">${carpet(170, 1256, 270, 190, '#7a2a3a')}</g>`;
    const mg = geo(300, 1560, 0.4, BATYA);
    g += figure(300, 1560, 0.4, { ...BATYA, shirt: '#f2f0ea', track: false, hair: '#2a2018', look: -0.5, palm: 0, R: [300 + 50 + beat * 30, mg.headY - 30 + beat * 60], L: down(300, 1560, 0.4, BATYA, -1),
      RH: (hx, hy) => `<path d="M${hx},${hy} L${hx - 40 - beat * 10},${hy - 50}" stroke="#8a6a3a" stroke-width="5"/><ellipse cx="${hx - 50 - beat * 10}" cy="${hy - 66}" rx="18" ry="24" fill="none" stroke="#8a6a3a" stroke-width="4"/>` });
    if (beat > 0.2) g += `<g filter="url(#blur8)" opacity="${beat * 0.7}"><circle cx="260" cy="1340" r="${40 + beat * 30}" fill="#d8c8a8"/><circle cx="220" cy="1300" r="${30 + beat * 20}" fill="#d8c8a8"/></g>`;
    // гараж и «Жигули» с открытым капотом
    g += `<rect x="640" y="1250" width="320" height="230" fill="${V('#6a6a5a', 0.05, 0.25)}"/><rect x="660" y="1280" width="280" height="200" fill="#2a2a28"/>`;
    g += `<path d="M600,1480 L600,1420 L650,1380 L860,1380 L900,1420 L900,1480 Z" fill="${V('#c8b47a', 0.2, 0.25)}"/><path d="M820,1380 L900,1300 L920,1312 L880,1390 Z" fill="#b8a46a"/><circle cx="660" cy="1490" r="24" fill="#1a1a1a"/><circle cx="850" cy="1490" r="24" fill="#1a1a1a"/>`;
    g += `<path d="M880,1470 L960,1490 M880,1488 L962,1508" stroke="#2a3058" stroke-width="18" stroke-linecap="round"/>`; // ноги под машиной
    // передний план: тополь, качели
    let fg = `<path d="M-120,200 Q160,300 340,250" stroke="#1e1a16" stroke-width="16" fill="none"/>`;
    reseed(5); for (let i = 0; i < 18; i++) fg += `<ellipse cx="${-100 + rnd() * 460 + wave(t, 0.4, i) * 5}" cy="${180 + rnd() * 160}" rx="30" ry="18" fill="#1e2a1e" opacity="0.9"/>`;
    fg += `<path d="M-60,1960 L60,1600 L180,1960 M60,1600 L520,1600 M400,1960 L520,1600 L640,1960" stroke="#5a2a2a" stroke-width="14" fill="none"/>`;
    const sw = wave(t, 0.5) * 10;
    fg += `<path d="M260,1600 L${260 + sw},1760 M340,1600 L${340 + sw},1760" stroke="#3a3a3a" stroke-width="4"/><rect x="${250 + sw}" y="1760" width="100" height="14" rx="4" fill="#8a3a2a"/>`;
    g += par(-k * 40, k * 40, fg);
    const cam = camTo(lerp(1.55, 1.0, k), lerp(BX, 540, k), lerp(BY + 100, 960, k), 540, lerp(1000, 960, k));
    return { cam, els: [g, screen(cam, sticker(STICKERS.s7, t, 1)), grade('#ffa060', 0.18), topShade(760, 0.55)] };
  },

  // 7. Средний → крупный, уровень глаз, лестничная клетка хрущёвки. Вечер. Наезд z 1.0 → 1.3 к лицу Макса.
  // Схема: стена — масляная краска (низ зелёный до y 1100, верх побелка), окно на площадке вверху справа (синее, x 760–960, y 380–640);
  // лампочка под потолком (540, 230); дверь бати слева (x 40–330, y 600–1480): коричневый дерматин с ромбами, номер «17», глазок (185, 960);
  // звонок справа от двери (370, 1000); пол-площадка y 1480; Макс (x 470, ноги 1480, s 1.0) лицом к двери; за ним ступени вниз вправо:
  // Дима (x 640, ноги 1540, s 0.8) в телефоне, Ирина (x 790, ноги 1580, s 0.92), Настя (x 880, ноги 1600, s 0.66); перила — передний план.
  // t=0 Макс тянется к звонку; «вопрос» (1.23) — Дима громко смеётся в телефон; «стал отцом» (3.2) — Макс оборачивается и указывает
  // пальцем на детей, как батя на газету; «лучше?» (3.67) — замирает, смотрит на свой палец; в глазке двери загорается свет.
  door(t, T) {
    const k = io(clamp(t / (T * 0.95)));
    const reach = io(clamp(t / 0.7)), laugh = t > at(1.23) && t < at(3.1), turn = io(clamp((t - at(3.0)) / 0.35)), freeze = t > at(3.67), peep = clamp((t - at(3.9)) / 0.3);
    let g = `<rect x="-600" y="-600" width="2280" height="3120" fill="${V('#e4e0d4', 0.05, 0.15)}"/><rect x="-600" y="1100" width="2280" height="400" fill="${V('#4a6a5a', 0.08, 0.2)}"/><path d="M-600,1100 L1680,1100" stroke="#2a3a30" stroke-width="6"/>`;
    g += `<rect x="760" y="380" width="200" height="260" fill="${V('#2a3a6a', 0.2, 0.1)}" stroke="#f0ece2" stroke-width="12"/><path d="M860,380 L860,640 M760,500 L960,500" stroke="#f0ece2" stroke-width="8"/>`;
    g += `<path d="M540,-200 L540,220" stroke="#2a2420" stroke-width="4"/><circle cx="540" cy="236" r="20" fill="#fff6d0"/>` + glow(540, 260, 640, '#ffe2a0', 0.35);
    g += `<rect x="-600" y="1480" width="2280" height="700" fill="${V('#7a6a5a', 0.05, 0.3)}"/>`;
    for (let i = 0; i < 4; i++) g += `<rect x="${560 + i * 120}" y="${1480 + i * 36}" width="900" height="36" fill="${shade('#8a7a6a', -i * 0.05)}"/>`;
    // дверь
    let d = `<rect x="30" y="590" width="310" height="900" fill="#5a3a26"/><rect x="40" y="600" width="290" height="880" rx="6" fill="${V('#7a4a2e', 0.12, 0.25)}"/>`;
    for (let r = 0; r < 7; r++) for (let c = 0; c < 3; c++) { const x = 85 + c * 100, y = 660 + r * 120; d += `<path d="M${x},${y} L${x + 50},${y + 60} L${x},${y + 120} L${x - 50},${y + 60} Z" fill="none" stroke="#4a2a1a" stroke-width="3"/><circle cx="${x}" cy="${y}" r="5" fill="#c8a860"/>`; }
    d += `<rect x="150" y="700" width="70" height="44" rx="4" fill="#c8a860"/>${txt(185, 734, '17', 30, '#3a2410', 1, 0, 900, 'Manrope, sans-serif', 0)}`;
    d += `<circle cx="185" cy="960" r="12" fill="#2a2a2a" stroke="#c8a860" stroke-width="4"/>` + (peep > 0 ? glow(185, 960, 50, '#ffe0a0', 0.9 * peep) + `<circle cx="185" cy="960" r="7" fill="#fff0c0" opacity="${peep}"/>` : '');
    d += `<rect x="280" y="1030" width="30" height="14" rx="5" fill="#c8a860"/><rect x="360" y="985" width="30" height="40" rx="5" fill="#2a2a2a"/><circle cx="375" cy="1005" r="8" fill="#c83a3a"/>`;
    g += d;
    // семья за Максом
    const dg = geo(640, 1540, 0.8, DIMA);
    g += nastya(890, 1600, 0.66, { look: -0.6, frown: 0.2, blink: blink(t, 1.9), L: down(890, 1600, 0.66, NASTYA, -1), R: down(890, 1600, 0.66, NASTYA, 1) });
    g += ira(790, 1580, 0.92, { look: -0.7, frown: freeze ? 0.1 : 0.35, worried: freeze, blink: blink(t, 0.6), ...crossed(790, 1580, 0.92, IRA) });
    g += dima(640, 1540, 0.8, { look: turn > 0.5 ? -0.8 : 0.2, lookUp: turn > 0.5 ? 0.3 : -1, laugh: laugh && turn < 0.5, frown: turn > 0.5 ? 0.6 : 0.1, blink: blink(t, 0.2),
      L: [610, dg.sy + 130], R: [660, dg.sy + 140], RH: (hx, hy) => `<rect x="${hx - 22}" y="${hy - 58}" width="38" height="66" rx="7" fill="#16161a"/><rect x="${hx - 17}" y="${hy - 52}" width="28" height="52" rx="3" fill="#5ac8ff" opacity="${turn > 0.5 ? 0.4 : 0.9}"/>` });
    // Макс
    const mx = 470, my = 1480, ms = 1.0, mg = geo(mx, my, ms, MAX);
    const bell = [375, 1005];
    const pointAt = [mx + 230, mg.sy + 10];
    g += max(mx, my, ms, { look: lerp(-0.9, freeze ? 0.6 : 0.9, turn), lookUp: freeze ? -0.2 : 0, frown: lerp(0.3, freeze ? -0.2 : 0.7, turn), worried: freeze, blink: blink(t, 1.4) && !freeze, point: turn > 0.3 ? 1 : 0,
      L: turn > 0.3 ? down(mx, my, ms, MAX, -1) : [lerp(mx - 100, bell[0] + 6, reach), lerp(mg.sy + 215, bell[1], reach)], R: turn > 0.3 ? [lerp(mx + 100, pointAt[0], turn), lerp(mg.sy + 215, pointAt[1], turn)] : down(mx, my, ms, MAX, 1) });
    // перила — передний план
    let fg = `<path d="M560,1380 L1180,1600" stroke="#4a2a1a" stroke-width="22" stroke-linecap="round"/>`;
    for (let i = 0; i < 7; i++) fg += `<path d="M${590 + i * 90},${1392 + i * 32} L${590 + i * 90},${1700}" stroke="#2a2a2a" stroke-width="7"/>`;
    g += par(k * 30, 0, fg);
    const cam = camTo(lerp(1.0, 1.3, k), lerp(540, mx + 60, k), lerp(960, mg.headY + 60, k), 540, lerp(960, 1000, k));
    return { cam, els: [g, grade('#a8b8d8', 0.16), topShade(760, 0.5)] };
  },
};

run(shots);
