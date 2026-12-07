// «Все деньги мира» (All the Money in the World, 2017) — 9 сцен в 2D-векторе. Имя плана = set сцены в videos/all-the-money-in-the-world/script.json.
// Рим 1973 ночью: янтарные фонари, охра стен, холодная бирюзовая тень; поместье Гетти — серо-зелёный и тусклое золото; Калабрия — синие сумерки.
// Зона текста y≈290–700 — лица и главное ниже 720; ниже 1500 — только фон, ноги, пол.
import { run, person, setProportions, V, R, grad, glow, rnd, reseed, shade, lerp, ease, clamp, wave, def, flame, smoke } from './core.js';

const PROPS = { head: 0.64, legs: 1.35, torso: 1.15, slim: 0.84, hand: 0.72 };
setProportions(PROPS);
const D = 4 / 30; // AUDIO_DELAY
const at = (w) => w + D; // секунда слова озвучки в клипе

// Гетти: лысый, седая кайма, без бороды, тёмный костюм, вязаный жилет, сутулый
const GETTY = { shirt: '#2c2e34', pants: '#24252a', skin: '#e2bba0', hair: '#d6d2ca', iris: '#4a4a3a', beard: false, frown: 0.6, bald: true, vest: false, cardigan: '#6a6450', tie: '#3a2a2a' };
// Гейл: волнистое каре, рыжевато-русая, пальто цвета карамели
const GAIL = { shirt: '#b8703a', pants: '#5a3a2a', skin: '#f0c8ac', hair: '#a8683a', iris: '#4a3a2a', beard: false, frown: -0.2, longHair: true, wavy: true, coat: '#b8703a', worried: true };
// Чейз: тёмные зачёсанные волосы, чёрные массивные очки, серая тройка
const CHACE = { shirt: '#6a6e74', pants: '#5a5e64', skin: '#e2b494', hair: '#2a1e16', iris: '#3a2a1a', beard: false, frown: 0.35, specs: true, jacket: '#6a6e74', tie: '#1a1c24' };
// Пол: длинные светлые волосы до плеч, бордовая кожаная куртка
const PAUL = { shirt: '#6a2a2a', pants: '#4a4a5a', skin: '#f2cdb0', hair: '#d8b060', iris: '#3a5a7a', beard: false, frown: 0, longHair: true, jacket: '#6a2a2a' };
// похитители: балаклавы, тёмные куртки
const THUG = { shirt: '#2a2a26', pants: '#1e1e22', skin: '#c89070', hair: '#141210', beard: false, frown: 0.5, mask: '#151515' };

const blink = (t, ph = 0) => ((t + ph) % 3.7) < 0.13;
const topShade = (h = 950, a = 0.6) => `<rect width="1080" height="${h}" fill="${grad([[0, '#000', a], [0.6, '#000', a * 0.4], [1, '#000', 0]])}"/>`;
const shadow = (x, y, rx = 160, op = 0.3) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.12}" fill="#000" opacity="${op}"/>`;
const grade = (c, op) => `<rect width="1080" height="1920" fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;

// ---------- персонажи ----------
function geo(x, y, s, o = {}) {
  const p = { ...PROPS, ...o };
  const hs = s * p.head, hr = 90 * hs;
  const pose = o.pose || 'stand';
  const legH = (pose === 'crouch' ? 90 : pose === 'sit' ? 0 : 210) * p.legs;
  const ty = y - legH * s, top = ty - 210 * s * p.torso;
  return { hs, hr, top, ty, headY: top - hr * 0.8 + (o.nod || 0) * 6 * hs };
}
function dress(x, y, s, o) {
  const { hs, hr, top, ty, headY } = geo(x, y, s, o);
  let b = '', front = '';
  const lapels = (c, len = 36) => [-1, 1].map((sd) => `<path d="M${x + sd * 30 * s},${top - 8 * s} L${x + sd * 104 * s},${top + 26 * s} L${x + sd * 100 * s},${ty + len * s} L${x + sd * 22 * s},${ty + len * s} L${x + sd * 20 * s},${top + 80 * s} Z" fill="${V(c, 0.14, 0.25)}"/><path d="M${x + sd * 30 * s},${top - 8 * s} L${x + sd * 14 * s},${top + 74 * s} L${x + sd * 52 * s},${top + 52 * s} Z" fill="${shade(c, -0.25)}"/>`).join('');
  if (o.tie) {
    b += `<path d="M${x - 34 * s},${top - 8 * s} L${x},${top + 30 * s} L${x + 34 * s},${top - 8 * s} L${x + 26 * s},${top + 120 * s} L${x - 26 * s},${top + 120 * s} Z" fill="#e8e4dc"/>`;
    b += `<path d="M${x - 9 * s},${top + 6 * s} L${x + 9 * s},${top + 6 * s} L${x + 14 * s},${top + 110 * s} L${x},${top + 130 * s} L${x - 14 * s},${top + 110 * s} Z" fill="${o.tie}"/>`;
  }
  if (o.cardigan) {
    // вязаный жилет-кардиган с пуговицами поверх рубашки
    [-1, 1].forEach((sd) => b += `<path d="M${x + sd * 24 * s},${top + 40 * s} L${x + sd * 96 * s},${top + 20 * s} L${x + sd * 98 * s},${ty + 20 * s} L${x + sd * 4 * s},${ty + 20 * s} Z" fill="${V(o.cardigan, 0.12, 0.25)}"/>`);
    for (let i = 0; i < 4; i++) b += `<circle cx="${x + 10 * s}" cy="${top + (80 + i * 36) * s}" r="${5 * s}" fill="${shade(o.cardigan, -0.4)}"/>`;
  }
  if (o.jacket) b += lapels(o.jacket);
  if (o.coat) {
    b += lapels(o.coat, 70);
    [-1, 1].forEach((sd) => b += `<rect x="${x + sd * 60 * s - 22 * s}" y="${ty - 40 * s}" width="${44 * s}" height="${8 * s}" fill="${shade(o.coat, -0.3)}"/>`);
    for (let i = 0; i < 3; i++) b += `<circle cx="${x - 14 * s}" cy="${top + (100 + i * 50) * s}" r="${7 * s}" fill="${shade(o.coat, -0.35)}"/>`;
  }
  if (o.bald) {
    // лысина: кожа поверх волос, седая кайма по бокам и сзади
    front += `<path d="M${x - hr * 0.97},${headY - 6 * hs} Q${x - hr * 0.95},${headY - hr * 1.08} ${x},${headY - hr * 1.06} Q${x + hr * 0.95},${headY - hr * 1.08} ${x + hr * 0.97},${headY - 6 * hs} Q${x + hr * 0.6},${headY - hr * 0.5} ${x},${headY - hr * 0.52} Q${x - hr * 0.6},${headY - hr * 0.5} ${x - hr * 0.97},${headY - 6 * hs} Z" fill="${R(o.skin, 0.2, 0.12)}"/>`;
    front += `<ellipse cx="${x - hr * 0.2}" cy="${headY - hr * 0.8}" rx="${hr * 0.3}" ry="${hr * 0.12}" fill="#fff" opacity="0.22"/>`;
    [-1, 1].forEach((sd) => front += `<path d="M${x + sd * hr * 0.98},${headY - hr * 0.35} Q${x + sd * hr * 1.08},${headY} ${x + sd * hr * 0.92},${headY + hr * 0.3}" stroke="${o.hair}" stroke-width="${16 * hs}" fill="none" stroke-linecap="round"/>`);
    // морщины
    front += `<path d="M${x - 30 * hs},${headY - hr * 0.42} q${30 * hs},${-6 * hs} ${60 * hs},0 M${x - 22 * hs},${headY - hr * 0.3} q${22 * hs},${-5 * hs} ${44 * hs},0" stroke="${shade(o.skin, -0.25)}" stroke-width="${3 * hs}" fill="none"/>`;
    front += `<path d="M${x - 50 * hs},${headY + 40 * hs} q${8 * hs},${22 * hs} ${4 * hs},${40 * hs} M${x + 50 * hs},${headY + 40 * hs} q${-8 * hs},${22 * hs} ${-4 * hs},${40 * hs}" stroke="${shade(o.skin, -0.22)}" stroke-width="${3 * hs}" fill="none"/>`;
  }
  if (o.wavy) {
    // волнистое каре: локоны по краю причёски
    for (let i = -1; i <= 1; i += 2) for (let k = 0; k < 3; k++) front += `<circle cx="${x + i * hr * (1.0 - k * 0.04)}" cy="${headY + hr * (0.25 + k * 0.28)}" r="${hr * 0.2}" fill="${V(o.hair, 0.2, 0.15)}"/>`;
    front += `<path d="M${x - hr * 0.95},${headY - 10 * hs} Q${x - hr * 0.4},${headY - hr * 1.25} ${x + hr * 0.5},${headY - hr * 0.95} Q${x + hr * 1.0},${headY - hr * 0.6} ${x + hr * 0.96},${headY - 4 * hs} Q${x + hr * 0.5},${headY - hr * 0.7} ${x - hr * 0.2},${headY - hr * 0.62} Q${x - hr * 0.7},${headY - hr * 0.5} ${x - hr * 0.95},${headY - 10 * hs} Z" fill="${V(o.hair, 0.25, 0.1)}"/>`;
  }
  if (o.specs) {
    // чёрные массивные очки
    const lk = o.look || 0;
    [-1, 1].forEach((sd) => { const ex = x + sd * 34 * hs + lk * 8 * hs; front += `<rect x="${ex - 26 * hs}" y="${headY - 18 * hs}" width="${52 * hs}" height="${40 * hs}" rx="${10 * hs}" fill="#fff" fill-opacity="0.1" stroke="#111" stroke-width="${7 * hs}"/>`; });
    front += `<path d="M${x - 8 * hs + lk * 8 * hs},${headY - 6 * hs} h${16 * hs}" stroke="#111" stroke-width="${6 * hs}"/>`;
  }
  if (o.mask) {
    // балаклава с прорезью для глаз
    front += `<path d="M${x - hr * 1.02},${headY + hr * 0.9} Q${x - hr * 1.15},${headY - hr * 1.2} ${x},${headY - hr * 1.12} Q${x + hr * 1.15},${headY - hr * 1.2} ${x + hr * 1.02},${headY + hr * 0.9} Q${x},${headY + hr * 1.25} ${x - hr * 1.02},${headY + hr * 0.9} Z M${x - hr * 0.72},${headY - 20 * hs} L${x + hr * 0.72},${headY - 20 * hs} L${x + hr * 0.7},${headY + 22 * hs} L${x - hr * 0.7},${headY + 22 * hs} Z" fill="${V(o.mask, 0.18, 0.2)}" fill-rule="evenodd"/>`;
  }
  if (o.blindfold) front += `<path d="M${x - hr * 1.02},${headY - 16 * hs} Q${x},${headY - 28 * hs} ${x + hr * 1.02},${headY - 16 * hs} L${x + hr * 1.0},${headY + 22 * hs} Q${x},${headY + 12 * hs} ${x - hr * 1.0},${headY + 22 * hs} Z" fill="${V('#d8d0c0', 0.15, 0.2)}"/><path d="M${x + hr * 0.95},${headY} l${30 * hs},${40 * hs} l${-14 * hs},${6 * hs} Z" fill="#c8c0b0"/>`;
  return { b, front };
}
function man(x, y, s, o) {
  const { b, front } = dress(x, y, s, o);
  const body = person(x, y, s, { ...o, overlay: b });
  if (!front) return body;
  const tr = [o.lean ? `rotate(${o.lean} ${x} ${y})` : '', o.rot ? `rotate(${o.rot} ${o.rx ?? x} ${o.ry ?? y})` : ''].filter(Boolean).join(' ');
  return `${body}<g filter="url(#soft)"${tr ? ` transform="${tr}"` : ''}>${front}</g>`;
}

// ---------- окружение ----------
function cobbles(y0, c = '#5a5048', dx = 0, wet = true) {
  let g = `<rect y="${y0}" width="1080" height="${1920 - y0}" fill="${V(c, 0.1, 0.35)}"/>`;
  let yy = y0, h = 14;
  while (yy < 1920) { const sc = 1 + (yy - y0) / 400; for (let xx = -100 + ((yy / h) % 2) * 20 - (dx * sc) % (40 * sc); xx < 1180; xx += 40 * sc) g += `<rect x="${xx}" y="${yy}" width="${36 * sc}" height="${h - 3}" rx="${4 * sc}" fill="${shade(c, ((xx * 7 + yy) % 5) * 0.03 - 0.06)}" opacity="0.8"/>`; yy += h; h *= 1.1; }
  return g;
}
// римский палаццо: охра, арочные окна, карниз, ставни
function palazzo(x, base, w, h, c, o = {}) {
  let g = `<rect x="${x}" y="${base - h}" width="${w}" height="${h}" fill="${V(c, 0.08, 0.3)}"/>`;
  g += `<rect x="${x - 10}" y="${base - h - 16}" width="${w + 20}" height="22" fill="${shade(c, 0.15)}"/><rect x="${x}" y="${base - 150}" width="${w}" height="14" fill="${shade(c, 0.1)}"/>`;
  const cols = Math.max(2, Math.round(w / 120)), floors = o.floors || 3, fh = (h - 200) / floors;
  for (let f = 0; f < floors; f++) for (let k = 0; k < cols; k++) {
    const wx = x + (w / cols) * (k + 0.5) - 24, wy = base - h + 40 + f * fh, wh = fh * 0.62;
    const lit = o.lit && (f * 3 + k * 7) % 5 === 1;
    g += `<path d="M${wx - 6},${wy + wh + 6} L${wx - 6},${wy + 16} Q${wx + 24},${wy - 22} ${wx + 54},${wy + 16} L${wx + 54},${wy + wh + 6} Z" fill="${shade(c, 0.18)}"/>`;
    g += `<path d="M${wx},${wy + wh} L${wx},${wy + 18} Q${wx + 24},${wy - 12} ${wx + 48},${wy + 18} L${wx + 48},${wy + wh} Z" fill="${lit ? '#ffcf86' : grad([[0, '#22303a'], [1, '#121a22']])}"/>`;
    if (!lit) g += `<rect x="${wx - 14}" y="${wy + 10}" width="12" height="${wh - 10}" fill="${o.shutter || '#3a4a3a'}"/><rect x="${wx + 50}" y="${wy + 10}" width="12" height="${wh - 10}" fill="${o.shutter || '#3a4a3a'}"/>`;
  }
  if (o.door) g += `<path d="M${x + w / 2 - 50},${base} L${x + w / 2 - 50},${base - 120} Q${x + w / 2},${base - 180} ${x + w / 2 + 50},${base - 120} L${x + w / 2 + 50},${base} Z" fill="${V('#2a1c14', 0.15, 0.3)}"/>`;
  return g;
}
function streetLamp(x, base, h, t) {
  return glow(x, base - h, 150, '#ffc070', 0.5) + `<rect x="${x - 5}" y="${base - h}" width="10" height="${h}" fill="#1a1a1a"/><path d="M${x},${base - h} q30,-30 60,0" stroke="#1a1a1a" stroke-width="7" fill="none"/><path d="M${x + 44},${base - h - 4} L${x + 76},${base - h - 4} L${x + 70},${base - h + 24} L${x + 50},${base - h + 24} Z" fill="#ffd590"/>` + glow(x + 60, base - h + 14, 60, '#fff0c8', 0.9);
}
// фургон 70-х (бежевый), вид сбоку; doorK — сдвижная дверь открыта (0..1)
function van(x, y, s, doorK = 0, lights = 1, dir = -1) {
  const c = '#c8b48a';
  let g = `<g transform="translate(${x} ${y}) scale(${s * dir} ${s})">`;
  g += `<ellipse cx="0" cy="8" rx="260" ry="24" fill="#000" opacity="0.4"/>`;
  g += `<path d="M-250,-40 L-250,-250 Q-248,-270 -228,-270 L150,-270 Q190,-270 205,-230 L250,-130 Q262,-110 262,-80 L262,-40 Z" fill="${V(c, 0.18, 0.3)}"/>`;
  g += `<path d="M162,-250 L196,-246 L236,-140 L162,-140 Z" fill="${grad([[0, '#9ab0bc'], [1, '#3a4a54']])}"/>`;
  g += `<rect x="-250" y="-120" width="512" height="16" fill="${shade(c, -0.2)}"/>`;
  // сдвижная дверь
  g += `<rect x="${-90 - doorK * 150}" y="-250" width="150" height="210" fill="${V(shade(c, -0.04), 0.15, 0.3)}" stroke="${shade(c, -0.35)}" stroke-width="3"/>`;
  if (doorK > 0.05) g += `<rect x="-90" y="-250" width="${150 * doorK}" height="210" fill="#0c0c0e"/>`;
  g += `<rect x="-220" y="-240" width="110" height="80" rx="8" fill="${grad([[0, '#7a8a94'], [1, '#2a3640']])}"/>`;
  [-160, 170].forEach((wx) => g += `<circle cx="${wx}" cy="-40" r="52" fill="#141414"/><circle cx="${wx}" cy="-40" r="26" fill="#8a8a84"/>`);
  g += `<rect x="248" y="-110" width="18" height="26" rx="4" fill="#fff6d0"/>` + (lights ? glow(262, -98, 120, '#fff0c0', 0.5 * lights) : '');
  g += `<rect x="-258" y="-120" width="14" height="30" rx="3" fill="#c02020"/>`;
  return g + '</g>';
}
// тёмный седан 70-х; dir 1 — капотом вправо
function sedan(x, y, s, c = '#141820', dir = 1) {
  let g = `<g transform="translate(${x} ${y}) scale(${s * dir} ${s})">`;
  g += `<ellipse cx="0" cy="6" rx="300" ry="22" fill="#000" opacity="0.45"/>`;
  g += `<path d="M-290,-40 L-290,-120 Q-280,-140 -240,-145 L-150,-150 L-90,-230 Q-80,-240 -60,-240 L110,-240 Q130,-240 145,-225 L205,-150 L280,-140 Q300,-135 302,-110 L302,-40 Z" fill="${V(c, 0.3, 0.3)}"/>`;
  g += `<path d="M-74,-224 L-6,-224 L-6,-155 L-130,-155 Z" fill="${grad([[0, '#6a7c88'], [1, '#1a242c']])}"/><path d="M8,-224 L120,-224 L180,-155 L8,-155 Z" fill="${grad([[0, '#6a7c88'], [1, '#1a242c']])}"/>`;
  g += `<path d="M-290,-100 L302,-100" stroke="#b8bcc0" stroke-width="5"/>`;
  [-180, 190].forEach((wx) => g += `<circle cx="${wx}" cy="-40" r="50" fill="#0e0e0e"/><circle cx="${wx}" cy="-40" r="28" fill="#a8acb0"/><circle cx="${wx}" cy="-40" r="8" fill="#5a5e62"/>`);
  g += `<rect x="290" y="-118" width="16" height="24" rx="4" fill="#fff6d0"/><circle cx="296" cy="-136" r="10" fill="#d8dce0"/>`;
  return g + '</g>';
}
// крупная монета
function coin(x, y, r, tilt = 0.35) {
  return `<ellipse cx="${x}" cy="${y + r * tilt * 0.25}" rx="${r}" ry="${r * tilt}" fill="#6a5420"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * tilt}" fill="${R('#d8b04a', 0.35, 0.3)}"/><ellipse cx="${x}" cy="${y}" rx="${r * 0.72}" ry="${r * tilt * 0.72}" fill="none" stroke="#a88430" stroke-width="${r * 0.07}"/>`;
}
function oldHand(hx, hy) {
  const sk = '#dcb498', dk = '#b88a6a';
  let g = `<g filter="url(#soft)">`;
  g += `<path d="M1180,1620 Q${hx + 330},${hy + 200} ${hx + 190},${hy + 70}" stroke="${V('#2c2e34', 0.25, 0.3)}" stroke-width="170" fill="none" stroke-linecap="round"/>`;
  g += `<ellipse cx="${hx + 170}" cy="${hy + 60}" rx="36" ry="78" fill="#ece8e0" transform="rotate(-40 ${hx + 170} ${hy + 60})"/><circle cx="${hx + 150}" cy="${hy + 30}" r="9" fill="#c8a24a"/>`;
  // пальцы (под ладонью): четыре, слегка согнуты
  [[-150, -30, 0], [-160, 8, 1], [-150, 44, 2], [-120, 76, 3]].forEach(([dx, dy, i]) => {
    g += `<path d="M${hx - 10},${hy + dy * 0.6} Q${hx + dx * 0.6},${hy + dy - 10} ${hx + dx},${hy + dy + 6}" stroke="${sk}" stroke-width="${36 - i * 3}" fill="none" stroke-linecap="round"/>`;
    g += `<path d="M${hx + dx * 0.55},${hy + dy - 14} q6,6 0,14" stroke="${dk}" stroke-width="3" fill="none"/>`;
    g += `<ellipse cx="${hx + dx + 6}" cy="${hy + dy + 4}" rx="11" ry="8" fill="#ecd2c0"/>`;
  });
  // ладонь (тыльная сторона) с венами и пятнами
  g += `<path d="M${hx - 40},${hy - 50} Q${hx + 60},${hy - 80} ${hx + 150},${hy - 10} Q${hx + 190},${hy + 60} ${hx + 140},${hy + 110} Q${hx + 40},${hy + 120} ${hx - 30},${hy + 80} Q${hx - 70},${hy + 20} ${hx - 40},${hy - 50} Z" fill="${R(sk, 0.15, 0.2)}"/>`;
  g += `<path d="M${hx + 120},${hy + 20} q-40,-10 -90,-30 M${hx + 120},${hy + 50} q-50,0 -100,-6" stroke="#a8889a" stroke-width="5" fill="none" opacity="0.5"/>`;
  g += `<circle cx="${hx + 60}" cy="${hy - 20}" r="8" fill="#b8865a" opacity="0.5"/><circle cx="${hx + 100}" cy="${hy + 70}" r="6" fill="#b8865a" opacity="0.5"/>`;
  // перстень на мизинце
  g += `<ellipse cx="${hx - 40}" cy="${hy + 86}" rx="16" ry="12" fill="${R('#c8a24a', 0.4, 0.3)}" stroke="#7a5a1a" stroke-width="3"/><circle cx="${hx - 40}" cy="${hy + 84}" r="6" fill="#2a4a8a"/>`;
  // большой палец и монета
  g += coin(hx - 150, hy - 60, 58, 0.45);
  g += `<path d="M${hx + 10},${hy - 40} Q${hx - 60},${hy - 90} ${hx - 120},${hy - 70}" stroke="${sk}" stroke-width="38" fill="none" stroke-linecap="round"/><ellipse cx="${hx - 124}" cy="${hy - 72}" rx="13" ry="10" fill="#ecd2c0"/>`;
  return g + `</g>`;
}
function coinStack(x, y, r, n) { let g = ''; for (let i = 0; i < n; i++) g += coin(x + ((i * 7) % 5 - 2) * 0.8, y - i * r * 0.18, r); return g; }
function flash(x, y, k) { return k > 0 ? glow(x, y, 260 * k, '#ffffff', 0.95 * k) + glow(x, y, 60, '#ffffff', k) : ''; }
function sticker(s, t, i) {
  const dt = t - s.at;
  if (dt < 0 || !IMG[s.k]) return '';
  const f = dt * 30;
  const pop = f < 6 ? lerp(0.2, 1.12, f / 6) : f < 10 ? lerp(1.12, 0.96, (f - 6) / 4) : f < 14 ? lerp(0.96, 1, (f - 10) / 4) : 1;
  const wob = wave(t, 0.35, i * 2) * 2.4, bob = wave(t, 0.25, i * 1.3) * 7;
  return `<defs>${STICKER_FILTER}</defs><g transform="translate(${s.x} ${s.y + bob}) rotate(${s.tilt + wob}) scale(${pop})" opacity="${clamp(f / 3)}"><image href="${IMG[s.k]}" x="${-s.w / 2}" y="${-s.h / 2}" width="${s.w}" height="${s.h}" preserveAspectRatio="xMidYMid meet" filter="url(#stk)"/></g>`;
}

const shots = {
  // 1. Кабинет Гетти вечером: старик за высоким бюро у телетайпа читает записку «$17 000 000», на «ни цента» комкает её и отворачивается.
  // Слои: стена с панелями (0–1920) → окно слева (80–420 × 380–1000) → лампа с зелёным абажуром (x 820) → Гетти стоит за бюро (x 560, ноги скрыты бюро) → бюро (y 1180–1560) с телетайпом и стопками монет → тень сверху.
  telex(t, T) {
    const k = ease(t / T);
    const crush = ease(clamp((t - at(5.15)) / 0.45));
    const g = { ...GETTY, arms: 'hold', look: lerp(0, -0.9, crush), frown: lerp(0.55, 0.95, crush), blink: blink(t, 0.8), nod: lerp(1, -1, crush) };
    const gx = 560, gy = 1820, s = 1.75;
    const { top } = geo(gx, gy, s, g);
    const px = gx, py = top + 175 * s; // записка в руках
    const tape = (t * 60) % 40;
    let tapeG = '';
    for (let i = 0; i < 7; i++) tapeG += `<text x="${150 + i * 40 - tape}" y="1150" font-family="Courier New, monospace" font-size="20" fill="#3a342a" opacity="0.8">${['OXY', '+2⅛', 'GTY', '+½', 'TEX', '−⅜', 'MOB'][i]}</text>`;
    return {
      cam: { z: lerp(1.0, 1.13, k), y: lerp(0, -40, k) },
      els: [
        `<rect width="1080" height="1920" fill="${V('#3a2c20', 0.1, 0.4)}"/>`,
        ...[0, 1, 2, 3].map((i) => `<rect x="${40 + i * 260}" y="1000" width="220" height="400" fill="none" stroke="#2a1e14" stroke-width="6" opacity="0.7"/>`),
        `<rect x="80" y="360" width="340" height="640" fill="${grad([[0, '#2a3a5a'], [1, '#4a5a70']])}"/>`,
        `<path d="M80,360 h340 M250,360 v640 M80,680 h340" stroke="#2a1e14" stroke-width="12"/>`,
        `<rect x="60" y="340" width="380" height="680" fill="none" stroke="#4a3624" stroke-width="20"/>`,
        `<path d="M60,340 L-20,340 L-20,1060 L80,1060 Z" fill="${V('#4a1c1c', 0.2, 0.3)}"/>`,
        // портрет в раме
        `<rect x="680" y="380" width="280" height="340" fill="#5a4020"/><rect x="700" y="400" width="240" height="300" fill="${grad([[0, '#3a3424'], [1, '#1a160e']])}"/>`,
        glow(860, 1020, 380, '#ffd590', 0.45),
        man(gx, gy, s, g),
        // записка $17 000 000 — сминается в комок
        crush < 1 ? `<g transform="translate(${px} ${py}) scale(${1 - crush * 0.75}) rotate(${crush * 25})"><rect x="-120" y="-80" width="240" height="160" rx="${crush * 60}" fill="#f2ead6" stroke="#b8ac90" stroke-width="3"/><text x="0" y="-18" text-anchor="middle" font-family="Georgia, serif" font-size="34" font-weight="700" fill="#3a2a1a" opacity="${1 - crush}">$17 000 000</text><path d="M-80,25 h160 M-80,50 h110" stroke="#8a7a60" stroke-width="5" opacity="${1 - crush}"/></g>` : `<circle cx="${px - 30}" cy="${py}" r="34" fill="${R('#ece2c8', 0.2, 0.3)}"/>`,
        // бюро
        `<rect x="60" y="1300" width="960" height="44" fill="${V('#4a2e1a', 0.3, 0.3)}"/><rect x="80" y="1342" width="920" height="600" fill="${V('#3a2414', 0.12, 0.35)}"/>`,
        `<rect x="140" y="1400" width="360" height="260" fill="none" stroke="#2a180c" stroke-width="8"/><rect x="580" y="1400" width="360" height="260" fill="none" stroke="#2a180c" stroke-width="8"/>`,
        // телетайп с лентой
        `<rect x="60" y="1200" width="250" height="110" rx="12" fill="${V('#5a5a50', 0.2, 0.3)}"/><rect x="40" y="1248" width="300" height="34" fill="#efe6cc"/><g transform="translate(-90 120)">${tapeG}</g>`,
        // лампа
        `<rect x="900" y="1180" width="12" height="120" fill="#a88430"/><path d="M824,1190 L988,1190 L954,1130 L858,1130 Z" fill="${V('#2a6a4a', 0.3, 0.3)}"/><ellipse cx="906" cy="1292" rx="60" ry="10" fill="#a88430"/>`,
        coinStack(770, 1292, 38, 7), coinStack(850, 1300, 32, 4),
        grade('#ffcf86', 0.2),
        topShade(820, 0.45),
      ],
    };
  },

  // 2. Ночная римская площадь: охристые палаццо, фонтан, фонари, мокрая брусчатка. Пол идёт слева; фургон въезжает справа и тормозит;
  // на «хватают» из двери тянется похититель, Пол исчезает в фургоне, дверь закрывается, фургон уезжает. Стикер Пола — справа над фургоном.
  piazza(t, T) {
    const k = ease(t / T);
    const vanIn = ease(clamp(t / 1.15)), grab = ease(clamp((t - at(1.2)) / 0.9)), shut = ease(clamp((t - at(2.6)) / 0.4)), off = ease(clamp((t - at(3.4)) / 1.6));
    const vx = lerp(-400, 430, vanIn) + off * 1100;
    const door = grab > 0 ? 1 - shut : 0;
    const walk = clamp(t / 1.2);
    const px = lerp(860, 660, walk) - grab * 140, pin = shut < 0.6;
    return {
      cam: { z: lerp(1.0, 1.07, k), x: lerp(10, -20, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#0a1420'], [0.5, '#16283a'], [1, '#22303a']])}"/>`,
        palazzo(-60, 1220, 460, 820, '#a8743a', { lit: true, shutter: '#2e3e34' }),
        palazzo(400, 1180, 380, 760, '#b88a4a', { lit: true, door: true }),
        palazzo(780, 1220, 420, 840, '#9a6a3a', { lit: true, shutter: '#3a2e24' }),
        // фонтан (Фарнезе: гранитная чаша)
        `<ellipse cx="540" cy="1250" rx="200" ry="40" fill="${V('#6a6a62', 0.2, 0.3)}"/><rect x="520" y="1120" width="40" height="120" fill="#7a7a70"/><ellipse cx="540" cy="1120" rx="90" ry="20" fill="${V('#8a8a80', 0.2, 0.3)}"/>`,
        ...[0, 1, 2].map((i) => `<path d="M540,1100 q${(i - 1) * 60},-40 ${(i - 1) * 110},60" stroke="#bcd8e8" stroke-width="5" fill="none" opacity="${0.5 + 0.2 * wave(t, 1.5, i)}"/>`),
        streetLamp(200, 1300, 520, t), streetLamp(900, 1300, 500, t),
        cobbles(1240, '#4a4440'),
        // отражения фонарей в лужах
        `<ellipse cx="260" cy="1600" rx="90" ry="18" fill="#ffc070" opacity="0.25"/><ellipse cx="960" cy="1640" rx="80" ry="16" fill="#ffc070" opacity="0.2"/>`,
        van(vx, 1520, 1.05, door, 1, 1),
        // похититель в двери
        grab > 0 && shut < 0.6 ? man(vx - 10 + (1 - grab) * 40, 1500, 0.95, { ...THUG, arms: 'pull', lean: 6 }) : '',
        pin ? shadow(px, 1500, 90, 0.4) + man(px, 1500, 0.95, { ...PAUL, step: grab > 0 ? 0 : wave(t, 1.8) * 1, arms: grab > 0 ? 'pull' : 'down', look: grab > 0 ? -1 : -0.4, frown: grab > 0 ? -0.4 : 0, worried: grab > 0, blink: blink(t), lean: grab * -8 }) : '',
        sticker(STICKERS.paul, t, 0),
        grade('#ffb060', 0.12),
        topShade(900, 0.55),
      ],
    };
  },

  // 3. Нижний ракурс: Гетти у кованых ворот поместья (тюдоровский особняк за ним), вспышки и микрофоны снизу;
  // на «остальных внуков» в окнах особняка загораются детские силуэты.
  press(t, T) {
    const k = ease(t / T), kids = ease(clamp((t - at(4.8)) / 0.7));
    const flashes = [[0.3, 160, 1400], [1.1, 900, 1350], [1.9, 260, 1300], [2.7, 820, 1420], [3.5, 120, 1500], [4.3, 960, 1300], [5.2, 200, 1380]];
    let fl = '';
    for (const [ft, fx, fy] of flashes) { const d = t - ft; if (d > 0 && d < 0.35) fl += flash(fx, fy, 1 - d / 0.35); }
    const win = (x, y, i) => `<rect x="${x}" y="${y}" width="70" height="100" fill="${kids > 0 ? `rgb(${lerp(30, 255, kids)},${lerp(40, 210, kids)},${lerp(50, 140, kids)})` : '#1e2830'}"/>` + (kids > 0.2 ? `<g opacity="${kids}"><circle cx="${x + 35}" cy="${y + 52}" r="${12 + (i % 2) * 3}" fill="#2a1c14"/><path d="M${x + 15},${y + 100} Q${x + 35},${y + 60} ${x + 55},${y + 100} Z" fill="#2a1c14"/></g>` : '') + `<path d="M${x + 35},${y} v100 M${x},${y + 50} h70" stroke="#3a3a3a" stroke-width="5"/>`;
    return {
      cam: { z: lerp(1.04, 1.12, k), y: lerp(20, -10, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#4a5a5e'], [0.5, '#8a9690'], [1, '#a8aaa0']])}"/>`,
        // особняк (Саттон-Плейс): кирпич, фронтоны, много окон
        `<rect x="-40" y="720" width="1160" height="560" fill="${V('#8a6a52', 0.1, 0.3)}"/>`,
        ...[-40, 360, 760].map((x) => `<path d="M${x},720 L${x + 160},560 L${x + 320},720 Z" fill="${V('#7a5a44', 0.12, 0.3)}"/>`),
        `<rect x="-40" y="710" width="1160" height="18" fill="#c8b8a0"/>`,
        ...[30, 170, 310, 700, 840, 980].map((x, i) => win(x, 780, i)),
        ...[30, 170, 310, 700, 840, 980].map((x, i) => win(x, 960, i + 3)),
        // ворота
        ...Array.from({ length: 24 }, (_, i) => `<rect x="${-20 + i * 48}" y="${1080 + Math.abs(i - 11.5) * 6}" width="8" height="${500 - Math.abs(i - 11.5) * 6}" fill="#1a1a1a"/><path d="M${-16 + i * 48},${1076 + Math.abs(i - 11.5) * 6} l-10,20 h20 Z" fill="#c8a24a"/>`),
        `<rect x="-20" y="1260" width="1120" height="12" fill="#1a1a1a"/><rect x="-20" y="1460" width="1120" height="12" fill="#1a1a1a"/>`,
        `<rect y="1560" width="1080" height="360" fill="${V('#5a5a52', 0.1, 0.4)}"/>`,
        shadow(540, 1640, 150, 0.4),
        man(540, 1640, 1.42, { ...GETTY, coat: '#2a2c30', cardigan: false, arms: 'down', frown: 0.7, look: wave(t, 0.25) * 0.5, blink: blink(t, 1.4), lean: -2 }),
        // микрофоны и руки журналистов снизу
        ...[[230, 1500, 30, '#d8a882'], [860, 1480, -28, '#c89070'], [390, 1580, 12, '#e0b090']].map(([mx, my, r, sk], i) => `<g transform="rotate(${r + wave(t, 0.4, i) * 3} ${mx} ${my + 420})"><rect x="${mx - 18}" y="${my}" width="36" height="460" rx="12" fill="#1c1c1c"/><ellipse cx="${mx}" cy="${my}" rx="34" ry="46" fill="${V('#4a4a4a', 0.4, 0.3)}"/><rect x="${mx - 40}" y="${my + 60}" width="80" height="40" fill="${['#c8302a', '#2a5ac8', '#e8e8e8'][i]}"/></g>`),
        fl,
        grade('#9ab8a8', 0.18),
        topShade(880, 0.55),
      ],
    };
  },

  // 4. Римская квартира, полупустая (коробки), телефон на стене. Гейл говорит по телефону, рядом двое младших детей;
  // на «денег нет» из раскрытого кошелька на столе выкатываются последние монеты. Стикер Гейл — слева сверху.
  gail(t, T) {
    const k = ease(t / T), spill = ease(clamp((t - at(3.0)) / 0.8));
    return {
      cam: { z: lerp(1.0, 1.08, k), x: lerp(-20, 10, k) },
      els: [
        `<rect width="1080" height="1920" fill="${V('#c8b490', 0.1, 0.35)}"/>`,
        // окно со ставнями, Рим за окном
        `<rect x="620" y="420" width="300" height="520" fill="${grad([[0, '#8ab0c8'], [1, '#e8d8b0']])}"/><rect x="640" y="760" width="260" height="180" fill="#c8945a" opacity="0.6"/><path d="M770,420 v520 M620,680 h300" stroke="#e8dcc4" stroke-width="12"/><rect x="560" y="420" width="60" height="520" fill="#4a6a4a"/><rect x="920" y="420" width="60" height="520" fill="#4a6a4a"/>`,
        `<rect y="1420" width="1080" height="500" fill="${V('#7a5a3a', 0.1, 0.35)}"/>`,
        // коробки
        `<rect x="820" y="1260" width="200" height="170" fill="${V('#b8925a', 0.15, 0.3)}"/><rect x="860" y="1130" width="150" height="130" fill="${V('#c8a26a', 0.15, 0.3)}"/><path d="M820,1300 h200" stroke="#8a6a3a" stroke-width="5"/>`,
        // телефон на стене
        `<rect x="470" y="880" width="90" height="140" rx="10" fill="${V('#e8e0d0', 0.2, 0.3)}"/><circle cx="515" cy="960" r="30" fill="#d8d0c0" stroke="#8a8478" stroke-width="4"/>`,
        `<path d="M515,1020 q-20,${120 + wave(t, 0.5) * 10} 110,90" stroke="#2a2a2a" stroke-width="5" fill="none"/>`,
        shadow(640, 1460, 140, 0.3),
        man(640, 1460, 1.15, { ...GAIL, arms: 'phone', look: -0.4 + wave(t, 0.3) * 0.2, blink: blink(t, 0.4), nod: wave(t, 0.6) }),
        man(470, 1470, 0.62, { shirt: '#4a6a9a', pants: '#3a3a4a', skin: '#f2cdb0', hair: '#c89a5a', beard: false, frown: -0.2, look: 0.6, lookUp: 1, blink: blink(t, 2) }),
        man(800, 1480, 0.55, { shirt: '#c85a5a', pants: '#3a3a4a', skin: '#f2cdb0', hair: '#d8b070', beard: false, frown: -0.3, longHair: true, look: -0.6, lookUp: 1, blink: blink(t, 1.1) }),
        // стол на переднем плане с кошельком
        `<rect x="-20" y="1380" width="420" height="30" fill="${V('#5a3a22', 0.3, 0.3)}"/><rect x="20" y="1410" width="24" height="300" fill="#4a2e1a"/><rect x="330" y="1410" width="24" height="300" fill="#4a2e1a"/>`,
        `<path d="M120,1384 Q120,1320 200,1320 Q280,1320 280,1384 Z" fill="${V('#6a2a3a', 0.3, 0.3)}"/><rect x="150" y="1312" width="100" height="10" rx="4" fill="#c8a24a"/>`,
        coin(160 - spill * 80, 1386, 18, 0.3), coin(240 + spill * 60, 1388, 16, 0.3), spill > 0.5 ? coin(200, 1388 + 0, 14, 0.3) : '',
        sticker(STICKERS.gail, t, 1),
        grade('#ffd8a0', 0.15),
        topShade(900, 0.55),
      ],
    };
  },

  // 5. Через плечо Гейл (тёмный силуэт справа на переднем плане): к подъезду подкатывает тёмный «Мерседес», выходит Чейз в очках и тройке;
  // на «подстроил сам» он поднимает фото Пола и щурится. Стикер Чейза — слева сверху, над машиной.
  chace(t, T) {
    const k = ease(t / T), carIn = ease(clamp(t / 1.1)), out = ease(clamp((t - at(1.0)) / 0.7)), photo = ease(clamp((t - at(4.1)) / 0.5));
    const cx = lerp(-500, 330, carIn);
    const chx = lerp(430, 600, out);
    return {
      cam: { z: lerp(1.0, 1.07, k), x: lerp(0, -20, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#8a9aa8'], [1, '#d8c8a8']])}"/>`,
        palazzo(-80, 1300, 640, 1000, '#c89a5a', { door: false, shutter: '#4a5a44' }),
        palazzo(560, 1300, 600, 960, '#b8844a', { door: true, shutter: '#4a5a44' }),
        `<rect y="1300" width="1080" height="80" fill="#9a9086"/>`,
        cobbles(1380, '#7a7068'),
        out > 0 ? man(chx, 1520, 1.05, { ...CHACE, arms: photo > 0 ? 'hold' : 'down', squint: photo > 0.5, frown: lerp(0.35, 0.8, photo), look: lerp(0.5, 0, photo), blink: blink(t, 0.3) }) : '',
        photo > 0 ? `<g transform="translate(${chx} ${geo(chx, 1520, 1.05, CHACE).top + 175 * 1.05}) scale(${photo})"><rect x="-50" y="-64" width="100" height="128" fill="#f4f0e6" stroke="#ccc" stroke-width="3"/><rect x="-40" y="-54" width="80" height="90" fill="#8aa0b0"/><circle cx="0" cy="-16" r="16" fill="#f2cdb0"/><path d="M-20,-24 Q0,-46 20,-24 L22,0 L-22,0 Z" fill="#d8b060"/><path d="M-26,36 Q0,6 26,36 Z" fill="#6a2a2a"/></g>` : '',
        sedan(cx, 1560, 1.0, '#161a22', 1),
        // плечо и затылок Гейл на переднем плане справа
        shadow(880, 1470, 110, 0.3), man(880, 1470, 0.95, { ...GAIL, look: -0.9, arms: 'hold', frown: 0.1, blink: blink(t, 1.7) }),
        sticker(STICKERS.chace, t, 2),
        grade('#ffd8a0', 0.14),
        topShade(900, 0.55),
      ],
    };
  },

  // 6. Синие сумерки, горы Калабрии; каменная хижина в разрезе: Пол сидит на матрасе с повязкой на глазах;
  // справа у костра двое похитителей в балаклавах, на «теряют терпение» один смотрит на часы, другой встаёт.
  mountains(t, T) {
    const k = ease(t / T), imp = ease(clamp((t - at(4.3)) / 0.6));
    reseed(7);
    let stars = '';
    for (let i = 0; i < 40; i++) stars += `<circle cx="${rnd() * 1080}" cy="${rnd() * 700}" r="${rnd() < 0.15 ? 2.4 : 1.2}" fill="#fff" opacity="${0.3 + rnd() * 0.5}"/>`;
    return {
      cam: { z: lerp(1.0, 1.1, k), x: lerp(20, -10, k), y: lerp(0, -30, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#0c1428'], [0.45, '#2a3a62'], [0.7, '#5a5a7a']])}"/>`, stars,
        `<path d="M-50,900 L120,640 L260,760 L420,560 L600,780 L760,600 L940,760 L1130,620 L1130,1100 L-50,1100 Z" fill="${V('#2a3456', 0.1, 0.3)}"/>`,
        `<path d="M-50,1000 L160,820 L360,920 L560,800 L780,960 L1000,840 L1130,920 L1130,1200 L-50,1200 Z" fill="${V('#1e2640', 0.1, 0.3)}"/>`,
        `<rect y="1180" width="1080" height="740" fill="${V('#20283a', 0.1, 0.4)}"/>`,
        // каменная хижина в разрезе
        `<path d="M60,1540 L60,1060 L330,900 L620,1060 L620,1540 Z" fill="${V('#3a3a40', 0.1, 0.3)}"/>`,
        `<path d="M100,1520 L100,1090 L330,960 L580,1090 L580,1520 Z" fill="${V('#4a3a2c', 0.15, 0.35)}"/>`,
        ...Array.from({ length: 10 }, (_, i) => `<rect x="${70 + (i % 2) * 10}" y="${1080 + i * 46}" width="30" height="40" rx="6" fill="#5a5a60"/><rect x="${590 - (i % 2) * 10}" y="${1080 + i * 46}" width="30" height="40" rx="6" fill="#5a5a60"/>`),
        `<path d="M40,1070 L330,880 L640,1070" stroke="${V('#4a3a2a', 0.2, 0.3)}" stroke-width="40" fill="none"/>`,
        glow(340, 1300, 260, '#ffb060', 0.25),
        // свеча
        `<rect x="500" y="1430" width="14" height="40" fill="#f0e6c8"/>` + flame(507, 1428, 0.5, t),
        // матрас и Пол
        `<rect x="150" y="1460" width="330" height="60" rx="20" fill="${V('#8a8470', 0.2, 0.3)}"/>`,
        man(320, 1470, 0.9, { ...PAUL, jacket: '#5a2626', pose: 'sit', sitLegs: 'ground', blindfold: true, arms: 'down', nod: 1 + wave(t, 0.4) * 0.6, frown: 0.2 }),
        // костёр и похитители снаружи
        smoke(860, 1440, 1, t),
        `<path d="M800,1500 l120,-20 M810,1480 l110,24" stroke="#3a2a1a" stroke-width="14"/>` + flame(860, 1480, 1.1, t) + glow(860, 1440, 280, '#ff9040', 0.45),
        man(740, 1560, 0.95, { ...THUG, arms: imp > 0 ? 'raise' : 'down', look: 0.5 + imp * 0.4, lookUp: imp }),
        man(980, 1580, 0.95, { ...THUG, shirt: '#3a3426', pose: imp > 0.5 ? 'stand' : 'crouch', look: -0.6 }),
        imp > 0 ? `<circle cx="${740 + 210 * 0.95}" cy="${geo(740, 1560, 0.95, THUG).top + 40 * 0.95 - 230 * 0.95 + 28}" r="10" fill="#d8dce0" stroke="#333" stroke-width="3"/>` : '',
        grade('#4a6aa8', 0.15),
        topShade(880, 0.5),
      ],
    };
  },

  // 7. Монтажный стол: газета «RAPITO» (реальная история) → киноплёнка на световом столе, ножницы вырезают кадр — в нём остаётся пустой силуэт;
  // на «Ридли Скотта» снизу въезжает хлопушка (пасхалка kinoplot.film).
  cut(t, T) {
    const k = ease(t / T), slide = ease(clamp((t - at(1.3)) / 1.2)), clap = ease(clamp((t - at(2.8)) / 0.5)), snip = clamp((t - at(3.5)) / 0.5), drop = ease(clamp((t - at(3.95)) / 0.9));
    const fx = 130 + 270 * 1; // вырезаемый кадр — второй
    let film = '';
    const fy = 980;
    film += `<rect x="-40" y="${fy - 30}" width="1160" height="360" fill="#1a1410" opacity="0.95"/>`;
    for (let i = 0; i < 30; i++) film += `<rect x="${-30 + i * 40}" y="${fy - 18}" width="22" height="16" rx="3" fill="#f4e8c8" opacity="0.8"/><rect x="${-30 + i * 40}" y="${fy + 306}" width="22" height="16" rx="3" fill="#f4e8c8" opacity="0.8"/>`;
    for (let i = 0; i < 4; i++) {
      const x = 130 + i * 270 - 270 + slide * 0;
      const cutF = i === 1;
      const dy = cutF ? drop * 700 : 0, rot = cutF ? drop * 25 : 0;
      const frame = `<rect x="${x}" y="${fy + 10}" width="230" height="280" fill="${grad([[0, '#c89a5a'], [1, '#5a3a22']])}"/><ellipse cx="${x + 115}" cy="${fy + 120}" rx="34" ry="40" fill="#e2bba0"/><path d="M${x + 60},${fy + 290} Q${x + 115},${fy + 150} ${x + 170},${fy + 290} Z" fill="#2a2c30"/>`;
      if (cutF) {
        // на месте кадра — пустой силуэт (дыра)
        film += `<rect x="${x}" y="${fy + 10}" width="230" height="280" fill="#f8f2e0" opacity="${drop}"/><g opacity="${drop}"><ellipse cx="${x + 115}" cy="${fy + 120}" rx="34" ry="40" fill="none" stroke="#9a8a70" stroke-width="4" stroke-dasharray="10 8"/><path d="M${x + 60},${fy + 290} Q${x + 115},${fy + 150} ${x + 170},${fy + 290}" fill="none" stroke="#9a8a70" stroke-width="4" stroke-dasharray="10 8"/></g>`;
        film += `<g transform="translate(0 ${dy}) rotate(${rot} ${x + 115} ${fy + 150})" opacity="${1 - drop * 0.6}">${frame}</g>`;
      } else film += frame;
    }
    // ножницы: смыкаются на «вырезали»
    const sa = snip < 1 ? Math.abs(Math.sin(snip * Math.PI * 2)) * 22 : 0;
    const scis = `<g transform="translate(${fx + 230} ${fy + 150}) rotate(-90)" filter="url(#soft)" opacity="${clamp((t - at(3.0)) / 0.3) * (1 - drop)}"><g transform="rotate(${-sa})"><path d="M0,0 L-14,-260 L8,-250 Z" fill="${V('#c8ccd0', 0.4, 0.3)}"/><circle cx="34" cy="70" r="40" fill="none" stroke="#c8302a" stroke-width="18"/></g><g transform="rotate(${sa})"><path d="M0,0 L14,-260 L-8,-250 Z" fill="${V('#b8bcc0', 0.4, 0.3)}"/><circle cx="-34" cy="70" r="40" fill="none" stroke="#c8302a" stroke-width="18"/></g><circle r="8" fill="#555"/></g>`;
    return {
      cam: { z: lerp(1.0, 1.06, k), x: lerp(-30, 20, k) },
      els: [
        `<rect width="1080" height="1920" fill="${V('#1a1612', 0.05, 0.3)}"/>`,
        // световой стол
        `<rect x="-20" y="860" width="1120" height="560" fill="${grad([[0, '#f8f0d8'], [1, '#d8c8a0']])}"/>`, glow(540, 1140, 700, '#fff6d8', 0.5),
        // газета
        `<g transform="translate(${lerp(560, -260, slide)} 1260) rotate(-6)" opacity="${1 - slide * 0.9}" filter="url(#soft)"><rect x="-300" y="-560" width="600" height="760" fill="#ece4d0"/><text x="0" y="-470" text-anchor="middle" font-family="Georgia, serif" font-size="46" font-weight="700" fill="#1a1a1a">IL MESSAGGERO</text><path d="M-270,-440 h540" stroke="#1a1a1a" stroke-width="4"/><text x="0" y="-360" text-anchor="middle" font-family="Georgia, serif" font-size="74" font-weight="900" fill="#1a1a1a">RAPITO</text><text x="0" y="-300" text-anchor="middle" font-family="Georgia, serif" font-size="34" fill="#2a2a2a">il nipote di Getty</text><rect x="-250" y="-260" width="230" height="280" fill="#8a8478"/><circle cx="-135" cy="-160" r="50" fill="#c8c0b0"/><path d="M-195,-80 Q-135,-150 -75,-80 Z" fill="#c8c0b0"/>${Array.from({ length: 9 }, (_, i) => `<path d="M10,${-250 + i * 30} h240" stroke="#6a6a6a" stroke-width="7"/>`).join('')}<text x="0" y="120" text-anchor="middle" font-family="Georgia, serif" font-size="28" fill="#3a3a3a">Roma, luglio 1973</text></g>`,
        `<g opacity="${slide}">${film}</g>`,
        scis,
        // хлопушка с пасхалкой
        `<g transform="translate(${lerp(-400, 300, clap)} 1460) rotate(${-8 + (t > at(3.2) ? 0 : 0)})" filter="url(#soft)"><rect x="-200" y="-20" width="400" height="250" fill="#141414"/><g transform="rotate(${-14 * (1 - clamp((t - at(3.3)) / 0.15))} -200 -20)"><rect x="-200" y="-74" width="400" height="54" fill="#141414"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${-180 + i * 80},-74 l40,0 l-30,54 l-40,0 Z" fill="#f0f0f0"/>`).join('')}</g>${[0, 1, 2, 3, 4].map((i) => `<path d="M${-180 + i * 80},-20 l40,0 l-30,40 l-40,0 Z" fill="#f0f0f0" transform="translate(0 0)"/>`).join('')}<text x="-180" y="70" font-family="Courier New, monospace" font-size="30" fill="#e8e8e8">PROD. kinoplot.film</text><text x="-180" y="115" font-family="Courier New, monospace" font-size="30" fill="#e8e8e8">DIR. R. SCOTT</text><text x="-180" y="160" font-family="Courier New, monospace" font-size="30" fill="#e8e8e8">SCENE 1  TAKE 2</text><path d="M-200,80 h400 M-200,125 h400 M-200,170 h400" stroke="#555" stroke-width="2"/></g>`,
        grade('#ffd8a0', 0.12),
        topShade(880, 0.6),
      ],
    };
  },

  // 8. Съёмочная площадка: прожектор, кинокамера на штативе слева, отрывной календарь справа — листы 1…9 слетают на «девять дней»;
  // стикер Пламмера по центру на имя, на «Оскар» справа снизу золотая статуэтка с сиянием.
  reshoot(t, T) {
    const k = ease(t / T), day = Math.min(9, 1 + Math.floor(clamp((t - at(0.9)) / 1.0) * 8.99)), oscar = ease(clamp((t - at(3.95)) / 0.5));
    const flip = ((t - at(0.9)) / 1.0 * 8) % 1;
    const flying = t > at(0.9) && t < at(1.9) ? `<g transform="translate(${880 + flip * 120} ${820 - flip * 160}) rotate(${flip * 70})" opacity="${1 - flip}"><rect x="-90" y="-80" width="180" height="170" fill="#f4f0e6"/></g>` : '';
    return {
      cam: { z: lerp(1.0, 1.07, k), y: lerp(0, -30, k) },
      els: [
        `<rect width="1080" height="1920" fill="${V('#121418', 0.05, 0.3)}"/>`,
        glow(540, 300, 900, '#ffe8b0', 0.18),
        `<path d="M380,0 L700,0 L1000,1500 L80,1500 Z" fill="#fff4d0" opacity="0.07"/>`,
        `<rect y="1460" width="1080" height="460" fill="${V('#1e1e22', 0.1, 0.4)}"/>`,
        ...[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${-40 + i * 230},1920 L${300 + i * 90},1460" stroke="#2a2a30" stroke-width="4"/>`),
        // прожектор на стойке
        `<rect x="140" y="760" width="12" height="720" fill="#2a2a2a"/><path d="M146,1480 l-80,60 M146,1480 l80,60 M146,1480 v60" stroke="#2a2a2a" stroke-width="10"/><g transform="rotate(20 146 760)"><rect x="80" y="690" width="140" height="130" rx="18" fill="${V('#3a3a3a', 0.2, 0.3)}"/><ellipse cx="220" cy="755" rx="20" ry="60" fill="#fff6d8"/></g>` + glow(230, 790, 140, '#fff6d8', 0.6),
        // кинокамера на штативе
        `<g transform="translate(250 1180)"><path d="M0,0 L-90,300 M0,0 L90,300 M0,0 L0,300" stroke="#2a2a2a" stroke-width="12"/><rect x="-110" y="-150" width="220" height="140" rx="14" fill="${V('#2c2c2e', 0.2, 0.3)}"/><circle cx="-50" cy="-200" r="60" fill="none" stroke="#3a3a3a" stroke-width="16"/><circle cx="50" cy="-200" r="60" fill="none" stroke="#3a3a3a" stroke-width="16"/><rect x="110" y="-120" width="70" height="80" fill="#1c1c1c"/><circle cx="180" cy="-80" r="30" fill="${R('#4a6a8a', 0.4, 0.3)}"/></g>`,
        // календарь
        `<g transform="translate(880 820)" filter="url(#soft)"><rect x="-100" y="-120" width="200" height="230" rx="6" fill="#c8302a"/><rect x="-90" y="-80" width="180" height="180" fill="#f4f0e6"/><text x="0" y="-92" text-anchor="middle" font-family="Montserrat, Arial" font-size="26" font-weight="800" fill="#fff">ДЕНЬ</text><text x="0" y="60" text-anchor="middle" font-family="Montserrat, Arial" font-size="150" font-weight="900" fill="#1a1a1a">${day}</text></g>`, flying,
        // «Оскар»
        oscar > 0 ? `<g transform="translate(880 1300) scale(${1.2 * oscar})" opacity="${oscar}">${glow(0, -100, 300, '#ffd870', 0.55)}<rect x="-60" y="140" width="120" height="60" fill="${V('#1a1410', 0.2, 0.3)}"/><rect x="-44" y="114" width="88" height="30" fill="${V('#c8a24a', 0.35, 0.35)}"/><path d="M-20,114 L-24,-80 Q-40,-106 -26,-150 L-30,-184 Q-18,-210 0,-214 Q18,-210 30,-184 L26,-150 Q40,-106 24,-80 L20,114 Z" fill="${V('#e0b85a', 0.4, 0.4)}"/><circle cx="0" cy="-232" r="22" fill="${V('#e8c060', 0.4, 0.3)}"/></g>` : '',
        sticker(STICKERS.plummer, t, 3),
        topShade(880, 0.55),
      ],
    };
  },

  // 9. Крупно: старческая рука под лампой пересчитывает монеты на зелёном сукне; монеты по дуге перелетают в стопку; за окном огни поместья.
  coins(t, T) {
    const k = ease(t / T);
    const per = 0.75, idx = Math.floor(t / per), f = ease((t % per) / per);
    const hx = lerp(620, 380, f), hy = 1240 - Math.sin(f * Math.PI) * 60;
    let moved = '';
    const n = Math.min(idx, 6);
    moved += coinStack(330, 1300, 70, 3 + n);
    const left = 6 - n;
    let pile = '';
    for (let i = 0; i < left; i++) pile += coin(660 + (i % 3) * 110, 1330 + Math.floor(i / 3) * 70, 64);
    return {
      cam: { z: lerp(1.04, 1.12, k), y: lerp(0, -30, k) },
      els: [
        `<rect width="1080" height="1920" fill="${V('#14100c', 0.05, 0.3)}"/>`,
        // окно с огнями поместья
        `<rect x="140" y="320" width="420" height="560" fill="${grad([[0, '#0a1020'], [1, '#1a2438']])}"/>${[[220, 700], [300, 720], [460, 690], [520, 730]].map(([x, y]) => `<rect x="${x}" y="${y}" width="22" height="30" fill="#ffcf86" opacity="0.8"/>`).join('')}<path d="M350,320 v560 M140,600 h420" stroke="#2a1e14" stroke-width="14"/>`,
        glow(820, 1000, 520, '#ffd590', 0.5),
        `<rect x="806" y="860" width="16" height="300" fill="#a88430"/><path d="M700,880 L940,880 L900,790 L740,790 Z" fill="${V('#2a6a4a', 0.3, 0.3)}"/>`,
        // стол с сукном
        `<rect y="1120" width="1080" height="800" fill="${V('#1e4a32', 0.15, 0.4)}"/><rect y="1110" width="1080" height="20" fill="#5a3a1e"/>`,
        moved, pile,
        // рука: рукав пиджака справа, манжета, кисть ладонью вниз, пальцы держат монету, перстень на мизинце
        oldHand(hx, hy),
        grade('#ffcf86', 0.18),
        topShade(820, 0.55),
      ],
    };
  },
};

// ---- фото-стикеры: Пол (сц. 2, «Пола» 0,93 с), Гейл (сц. 4, «Гейл» 0,80 с), Чейз (сц. 5, «переговорщика» 1,00 с), Пламмер (сц. 8, «Пламмер» 0,53 с) ----
const IMG = {};
const SIZE = {};
for (const k of ['paul', 'gail', 'chace', 'plummer']) {
  try {
    const b = await (await fetch(`/public/assets/all-the-money-in-the-world/${k}-cut.png`)).blob();
    IMG[k] = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
    const im = new Image(); im.src = IMG[k]; await im.decode(); SIZE[k] = im.naturalHeight / im.naturalWidth;
  } catch { IMG[k] = ''; SIZE[k] = 1.3; }
}
const stk = (k, x, y, w, word, tilt) => ({ k, x, y, w, h: w * SIZE[k], at: at(word), tilt });
const STICKERS = {
  paul: stk('paul', 860, 930, 300, 0.93, 4),
  gail: stk('gail', 220, 930, 340, 0.8, -3),
  chace: stk('chace', 270, 960, 380, 1.0, -3),
  plummer: stk('plummer', 540, 1120, 470, 0.53, 2),
};
const STICKER_FILTER = `<filter id="stk" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="10" result="dil"/><feFlood flood-color="#ffffff"/><feComposite in2="dil" operator="in" result="outline"/><feGaussianBlur in="dil" stdDeviation="12" result="blur"/><feOffset in="blur" dx="8" dy="16" result="sh"/><feFlood flood-color="#000" flood-opacity="0.55"/><feComposite in2="sh" operator="in" result="shadow"/><feMerge><feMergeNode in="shadow"/><feMergeNode in="outline"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

run(shots);
