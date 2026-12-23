// «Форд против Феррари» (2019) — 10 сцен в 2D-векторе. Имя плана = set сцены в videos/ford-v-ferrari/script.json.
// Режиссура и мизансцены — videos/ford-v-ferrari/storyboard.md. Кен — голубой комбинезон, Шелби — чёрная ковбойская шляпа.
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
const KEN = { shirt: '#86aac4', pants: '#7c9fb8', skin: '#d9a27c', hair: '#33251b', iris: '#4a3a24', beard: false, overall: 'KEN', lines: true, frown: 0.3, slim: 0.78 };
const SHELBY = { shirt: '#262b36', pants: '#cfc5b0', skin: '#e2ad88', hair: '#6a4427', iris: '#4a6a8a', beard: false, cowboy: '#17181c', open: true, frown: 0.1 };
const BEEBE = { shirt: '#26324c', pants: '#26324c', skin: '#e8b896', hair: '#4a3020', iris: '#4a6a80', beard: false, suit: '#a8323a', frown: 0.5, slim: 0.82 };
const FORD = { shirt: '#5c6066', pants: '#5c6066', skin: '#e6ae92', hair: '#a8a6a2', iris: '#5a7a90', beard: false, suit: '#2c4a78', jowl: true, frown: 0.6, slim: 1.02, head: 0.7 };
const ENZO = { shirt: '#2c2a2c', pants: '#2c2a2c', skin: '#dca888', hair: '#e8e4dc', iris: '#2a1a10', beard: false, suit: '#5a2228', shades: true, lines: true, frown: 0.6, slim: 0.92 };
const RIVAL = { shirt: '#eeeae0', pants: '#e4dfd2', skin: '#eabc98', hair: '#c89a50', iris: '#5a86a8', beard: false, overall: '', frown: 0, slim: 0.8 };
const VIEWER = { shirt: '#c8783a', pants: '#3a4a6a', skin: '#e6b48e', hair: '#5a3a24', iris: '#4a6a4a', beard: false, tee: true, frown: -0.2 };

function geo(x, y, s, o = {}) {
  const p = { ...PROPS, ...o }, hs = s * p.head, hr = 90 * hs, pose = o.pose || 'stand';
  const legH = (pose === 'crouch' ? 90 : pose === 'sit' ? 0 : 210) * p.legs, ty = y - legH * s, top = ty - 210 * s * p.torso;
  return { hs, hr, top, ty, headY: top - hr * 0.8 + (o.nod || 0) * 6 * hs, sy: top + 38 * s };
}
function dress(x, y, s, o) {
  const { hs, hr, top, ty, headY } = geo(x, y, s, o), dk = shade(o.shirt, -0.35);
  let b = '', f = '';
  if (o.overall !== undefined) { // гоночный комбинезон: белая футболка, стойка, молния, карманы, пояс, имя
    b += `<path d="M${x - 34 * s},${top - 6 * s} L${x + 34 * s},${top - 6 * s} L${x},${top + 62 * s} Z" fill="#f0ece2"/>`;
    [-1, 1].forEach((d) => b += `<path d="M${x + d * 30 * s},${top - 14 * s} L${x + d * 58 * s},${top - 2 * s} L${x + d * 34 * s},${top + 46 * s} L${x},${top + 66 * s} Z" fill="${shade(o.shirt, 0.16)}" stroke="${dk}" stroke-width="${2 * s}"/>` + rect(x + d * 54 * s - 23 * s, top + 92 * s, 46 * s, 44 * s, shade(o.shirt, -0.07), 5 * s, `stroke="${dk}" stroke-width="${2 * s}"`));
    b += `<path d="M${x},${top + 64 * s} L${x},${ty}" stroke="${dk}" stroke-width="${4 * s}"/>` + rect(x - 99 * s, ty - 26 * s, 198 * s, 20 * s, shade(o.shirt, -0.16));
    if (o.overall) b += txt(x + 48 * s, top + 84 * s, 'Ken Miles', 12.5 * s, '#a8323a', 1, 700, 0);
  }
  if (o.suit) { // костюм: рубашка, галстук, лацканы, платок, пуговицы
    b += `<path d="M${x - 36 * s},${top - 6 * s} L${x + 36 * s},${top - 6 * s} L${x},${top + 120 * s} Z" fill="#f4f1ea"/><path d="M${x - 11 * s},${top + 8 * s} L${x + 11 * s},${top + 8 * s} L${x + 13 * s},${top + 84 * s} L${x},${top + 108 * s} L${x - 13 * s},${top + 84 * s} Z" fill="${V(o.suit, 0.15, 0.2)}"/>`;
    [-1, 1].forEach((d) => b += `<path d="M${x + d * 38 * s},${top - 9 * s} L${x + d * 72 * s},${top + 46 * s} L${x + d * 50 * s},${top + 58 * s} L${x},${top + 126 * s} Z" fill="${shade(o.shirt, 0.09)}" stroke="${dk}" stroke-width="${2 * s}"/>`);
    b += `<path d="M${x},${top + 126 * s} L${x},${ty}" stroke="${dk}" stroke-width="${3 * s}"/><path d="M${x + 44 * s},${top + 84 * s} l${9 * s},${-15 * s} l${8 * s},${9 * s} l${9 * s},${-10 * s} l${6 * s},${16 * s} Z" fill="#f4f1ea"/><circle cx="${x + 9 * s}" cy="${top + 150 * s}" r="${5 * s}" fill="${dk}"/><circle cx="${x + 9 * s}" cy="${top + 190 * s}" r="${5 * s}" fill="${dk}"/>`;
  }
  if (o.open) b += `<path d="M${x - 24 * s},${top - 8 * s} L${x + 24 * s},${top - 8 * s} L${x},${top + 52 * s} Z" fill="${o.skin}"/>` + [-1, 1].map((d) => `<path d="M${x + d * 24 * s},${top - 14 * s} L${x + d * 60 * s},${top + 10 * s} L${x + d * 30 * s},${top + 46 * s} Z" fill="${shade(o.shirt, 0.14)}"/>`).join('') + `<path d="M${x},${top + 50 * s} L${x},${ty}" stroke="${dk}" stroke-width="${3 * s}"/>` + rect(x - 98 * s, ty - 22 * s, 196 * s, 20 * s, '#16171a') + rect(x - 16 * s, ty - 25 * s, 32 * s, 26 * s, '#c8b070', 4 * s);
  if (o.tee) b += `<path d="M${x - 40 * s},${top - 8 * s} Q${x},${top + 44 * s} ${x + 40 * s},${top - 8 * s} Z" fill="${o.skin}" stroke="${dk}" stroke-width="${4 * s}"/>`;
  if (o.lines) f += [-1, 1].map((d) => `<path d="M${x + d * 30 * hs},${headY + 34 * hs} q${d * 16 * hs},${14 * hs} ${d * 8 * hs},${36 * hs}" stroke="${shade(o.skin, -0.28)}" stroke-width="${4 * hs}" fill="none" stroke-linecap="round"/>`).join('');
  if (o.jowl) f += `<path d="M${x - 44 * hs},${headY + 78 * hs} Q${x},${headY + 104 * hs} ${x + 44 * hs},${headY + 78 * hs}" stroke="${shade(o.skin, -0.25)}" stroke-width="${5 * hs}" fill="none"/>`;
  if (o.shades) f += [-1, 1].map((d) => rect(x + d * 37 * hs - 30 * hs + (o.look || 0) * 6 * hs, headY - 20 * hs, 60 * hs, 42 * hs, V('#1a1614', 0.3, 0), 14 * hs, `stroke="#0c0a0a" stroke-width="${5 * hs}"`)).join('') + `<path d="M${x - 24 * hs},${headY - 8 * hs} l${18 * hs},${20 * hs}" stroke="#fff" stroke-width="${5 * hs}" opacity="0.25"/>`;
  if (o.red) f += `<ellipse cx="${x}" cy="${headY + 6 * hs}" rx="${hr * 0.94}" ry="${hr * 0.98}" fill="#d8281c" opacity="${0.2 * o.red}"/>`;
  if (o.scream) f += `<ellipse cx="${x}" cy="${headY + 60 * hs}" rx="${(16 + 12 * o.scream) * hs}" ry="${(6 + 24 * o.scream) * hs}" fill="#5a1614"/><path d="M${x - 17 * hs * o.scream - 4},${headY + (60 - 15 * o.scream) * hs} q${17 * hs * o.scream + 4},${-7 * hs} ${34 * hs * o.scream + 8},0" stroke="#fff" stroke-width="${8 * hs * o.scream}" fill="none"/>`;
  if (o.cowboy) { const by = headY - hr * 0.52; f += `<path d="M${x - hr * 0.86},${by} Q${x - hr * 0.86},${by - hr * 1.12} ${x - hr * 0.34},${by - hr * 1.1} Q${x},${by - hr * 0.86} ${x + hr * 0.34},${by - hr * 1.1} Q${x + hr * 0.86},${by - hr * 1.12} ${x + hr * 0.86},${by} Z" fill="${V(o.cowboy, 0.24, 0.1)}"/><path d="M${x - hr * 0.88},${by - hr * 0.2} Q${x},${by - hr * 0.02} ${x + hr * 0.88},${by - hr * 0.2} L${x + hr * 0.88},${by + 4 * hs} Q${x},${by + hr * 0.18} ${x - hr * 0.88},${by + 4 * hs} Z" fill="#3a2c20"/><path d="M${x - hr * 1.75},${by - hr * 0.26} Q${x - hr * 0.9},${by + hr * 0.12} ${x},${by + hr * 0.06} Q${x + hr * 0.9},${by + hr * 0.12} ${x + hr * 1.75},${by - hr * 0.26} Q${x + hr * 1.1},${by + hr * 0.42} ${x},${by + hr * 0.36} Q${x - hr * 1.1},${by + hr * 0.42} ${x - hr * 1.75},${by - hr * 0.26} Z" fill="${V(o.cowboy, 0.3, 0.1)}" stroke="#08080a" stroke-width="${2 * hs}"/>`; }
  if (o.lid) f += lid(x, headY, hr, o.lid);
  return { b, f };
}
// открытый гоночный шлем на голове радиуса hr
const lid = (x, y, hr, c) => `<path d="M${x - hr * 1.12},${y + hr * 0.42} Q${x - hr * 1.3},${y - hr * 1.3} ${x},${y - hr * 1.3} Q${x + hr * 1.3},${y - hr * 1.3} ${x + hr * 1.12},${y + hr * 0.42} L${x + hr * 0.84},${y + hr * 0.42} Q${x + hr * 0.96},${y - hr * 0.42} ${x},${y - hr * 0.48} Q${x - hr * 0.96},${y - hr * 0.42} ${x - hr * 0.84},${y + hr * 0.42} Z" fill="${V(c, 0.25, 0.25)}" stroke="${shade(c, -0.4)}" stroke-width="${hr * 0.04}"/><path d="M${x - hr * 0.9},${y + hr * 0.4} Q${x},${y + hr * 1.5} ${x + hr * 0.9},${y + hr * 0.4}" stroke="#1a1a1c" stroke-width="${hr * 0.09}" fill="none"/>`;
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
const ken = who(KEN), shelby = who(SHELBY), beebe = who(BEEBE), ford = who(FORD), enzo = who(ENZO), rival = who(RIVAL), viewer = who(VIEWER);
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
for (const k of ['ken-cut', 'shelby-cut']) {
  const b = await (await fetch(`/public/assets/ford-v-ferrari/${k}.png`)).blob();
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
  return `<defs>${STICKER_FILTER}</defs><g transform="translate(${s.x} ${s.y + bob}) rotate(${s.tilt + wob}) scale(${s.flip ? -pop : pop} ${pop})" opacity="${clamp(f / 3)}"><image href="${IMG[s.k]}" x="${-s.w / 2}" y="${-s.h / 2}" width="${s.w}" height="${s.h}" preserveAspectRatio="xMidYMid meet" filter="url(#stk)"/></g>`;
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
// ---------- машины: (x, y) — середина низа; габарит в профиль 800·s × 200·s, спереди 360·s ----------
function tyre(cx, cy, r, spin, rim = '#c8ccd0') {
  let g = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${R('#1c1d20', 0.16, 0.3)}"/><circle cx="${cx}" cy="${cy}" r="${r * 0.62}" fill="${V(rim, 0.2, 0.35)}"/>`;
  for (let i = 0; i < 6; i++) { const a = spin + i * Math.PI / 3; g += `<path d="M${cx},${cy} L${cx + Math.cos(a) * r * 0.56},${cy + Math.sin(a) * r * 0.56}" stroke="#3a3e44" stroke-width="${r * 0.13}"/>`; }
  return g + `<circle cx="${cx}" cy="${cy}" r="${r * 0.17}" fill="#d8a83a"/>`;
}
// GT40 в профиль, нос вправо. o: c, num, spin, driver (цвет шлема), lamp, bounce
function gt40(x, y, s, o = {}) {
  const c = o.c || '#8fbdd8', dk = shade(c, -0.45), sp = o.spin || 0;
  let g = `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="2" rx="410" ry="20" fill="#000" opacity="0.4"/><g transform="translate(0 ${o.bounce || 0})">`;
  const body = 'M-388,-44 L-398,-138 L-372,-158 Q-300,-170 -240,-174 Q-150,-182 -92,-200 Q-10,-212 44,-198 Q100,-176 150,-146 Q210,-158 262,-146 Q340,-124 384,-88 Q404,-70 398,-48 L384,-34 L-376,-34 Z';
  g += `<path d="${body}" fill="${V(c, 0.32, 0.22)}" stroke="${dk}" stroke-width="4" stroke-linejoin="round"/>`;
  g += `<path d="M-398,-138 L-372,-158 Q-320,-168 -290,-170 L-296,-120 L-394,-112 Z" fill="#d8402e"/><path d="M312,-132 Q352,-114 384,-88 Q400,-72 398,-56 L330,-66 Z" fill="#d8402e"/>`;
  g += `<path d="M-390,-62 L396,-62 L392,-44 L-388,-44 Z" fill="#f4f2ea" opacity="0.92"/>`;
  g += `<path d="M-74,-188 Q-10,-200 38,-188 Q84,-168 124,-142 L-84,-138 Z" fill="${V('#2a3a48', 0.25, 0.2)}" stroke="${dk}" stroke-width="4"/>`;
  if (o.driver) g += `<g><circle cx="14" cy="-160" r="21" fill="${o.driver}"/><path d="M18,-168 h17 v13 h-17 Z" fill="#e8b48e"/></g>`;
  g += `<path d="M-60,-150 L-30,-184 M20,-186 L74,-150" stroke="#fff" stroke-width="5" opacity="0.22"/><path d="M-84,-138 L-92,-46 M124,-142 L138,-46" stroke="${dk}" stroke-width="3" fill="none"/><path d="M-160,-150 L-112,-160 L-106,-112 L-150,-112 Z" fill="#1e262e"/>` + rect(96, -122, 26, 7, dk, 3);
  g += `<circle cx="14" cy="-94" r="37" fill="#f8f6ee" stroke="#1c1c20" stroke-width="3"/>` + txt(14, -74, o.num || '1', 56, '#1c1c20', 1, 900, 0);
  g += `<ellipse cx="350" cy="-98" rx="20" ry="11" fill="#fff8dc" stroke="${dk}" stroke-width="3" transform="rotate(28 350 -98)"/>`;
  if (o.lamp) g += glow(356, -96, 170, '#fff0c0', 0.8 * o.lamp);
  [-238, 252].forEach((d) => g += `<path d="M${d - 78},-34 A78,78 0 0 1 ${d + 78},-34 Z" fill="#101216"/>`);
  g += '</g>';
  [-238, 252].forEach((d) => g += tyre(d, -62, 63, sp));
  return g + '</g>';
}
// вид спереди: kind 'gt' (светло-голубой, №1) или 'red' (соперник)
function front(x, y, s, o = {}) {
  const red = o.kind === 'red', c = o.c || (red ? '#c8242a' : '#9cc6de'), dk = shade(c, -0.5), L = o.lamp || 0;
  let g = `<g transform="translate(${x} ${y}) scale(${s}) rotate(${o.roll || 0})"><ellipse cx="0" cy="0" rx="200" ry="18" fill="#000" opacity="0.45"/>` + [-1, 1].map((d) => rect(d * 138 - 34, -92, 68, 94, V('#1a1b1e', 0.15, 0.2), 14)).join('');
  g += `<g transform="translate(0 ${o.bounce || 0})"><path d="M-108,-128 Q-92,-206 0,-210 Q92,-206 108,-128 Z" fill="${V(c, 0.1, 0.3)}" stroke="${dk}" stroke-width="4"/><path d="M-90,-128 Q-78,-190 0,-194 Q78,-190 90,-128 Z" fill="${V('#2c3c4a', 0.25, 0.2)}"/>`;
  if (!o.empty) g += `<circle cx="${red ? 34 : -36}" cy="-150" r="24" fill="${o.lid || (red ? '#b8242a' : '#f0eee6')}"/><path d="M${red ? 18 : -52},-152 h32 v14 q-16,12 -32,0 Z" fill="#e0ac88"/>`;
  g += `<path d="M-70,-140 L-30,-188" stroke="#fff" stroke-width="7" opacity="0.2"/>`;
  g += `<path d="M-184,-36 Q-192,-126 -150,-142 Q-112,-152 -92,-128 Q0,-140 92,-128 Q112,-152 150,-142 Q192,-126 184,-36 Q0,-14 -184,-36 Z" fill="${V(c, 0.3, 0.25)}" stroke="${dk}" stroke-width="4"/>`;
  if (red) g += `<path d="M-92,-60 Q0,-76 92,-60 Q84,-34 0,-30 Q-84,-34 -92,-60 Z" fill="#140a0a"/>` + rect(-3, -66, 6, 34, '#5a5a5a') + [-1, 1].map((d) => `<ellipse cx="${d * 140}" cy="-96" rx="30" ry="25" fill="#e8f0f4" stroke="${dk}" stroke-width="4"/><circle cx="${d * 140}" cy="-94" r="16" fill="#fff8d8"/>`).join('') + `<circle cx="0" cy="-98" r="25" fill="#f8f6ee"/>` + txt(0, -84, '20', 34, '#1c1c20', 1, 900, 0);
  else g += `<path d="M-30,-134 L-24,-26 L-6,-24 L-8,-135 Z M30,-134 L24,-26 L6,-24 L8,-135 Z" fill="#f6f4ec"/>` + rect(-84, -58, 168, 24, '#12161a', 10) + [-1, 1].map((d) => `<path d="M${d * 164},-112 L${d * 112},-104 L${d * 112},-72 L${d * 160},-70 Z" fill="#fff8dc" stroke="${dk}" stroke-width="4"/><path d="M${d * 70},-116 L${d * 40},-122 L${d * 40},-98 L${d * 72},-96 Z" fill="#1c242c"/>`).join('') + `<circle cx="-84" cy="-104" r="0" fill="none"/>`;
  g += '</g>';
  if (L) [-1, 1].forEach((d) => g += glow(d * 138, -92, 190, '#fff2c4', 0.85 * L) + `<circle cx="${d * 138}" cy="-92" r="17" fill="#fff" opacity="${L}"/>`);
  return g + '</g>';
}
// новинка 1964 года спереди: длинная решётка, круглые фары, хромированный бампер
function mustang(x, y, s) {
  const c = '#f2ead6', dk = '#6a6250';
  let g = `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="200" ry="18" fill="#000" opacity="0.45"/>` + [-1, 1].map((d) => rect(d * 138 - 28, -66, 56, 68, '#17181b', 10)).join('');
  g += `<path d="M-128,-168 L-96,-246 Q0,-262 96,-246 L128,-168 Z" fill="${V(c, 0, 0.3)}" stroke="${dk}" stroke-width="4"/><path d="M-108,-168 L-84,-234 Q0,-246 84,-234 L108,-168 Z" fill="${V('#34485a', 0.3, 0.2)}"/><path d="M-70,-176 L-40,-232" stroke="#fff" stroke-width="8" opacity="0.25"/>`;
  g += `<path d="M-182,-50 L-186,-140 Q-180,-168 -130,-170 Q0,-184 130,-170 Q180,-168 186,-140 L182,-50 Z" fill="${V(c, 0.2, 0.2)}" stroke="${dk}" stroke-width="4"/><path d="M-60,-176 L-52,-138 M60,-176 L52,-138" stroke="#c8bea4" stroke-width="4"/>`;
  g += `<path d="M-108,-132 H108 L98,-78 H-98 Z" fill="#1c1e22" stroke="#d8d8d8" stroke-width="7"/>`; for (let i = -4; i <= 4; i++) g += `<path d="M${i * 22},-128 V-82" stroke="#4a4e54" stroke-width="3"/>`;
  g += rect(-24, -120, 48, 30, 'none', 4, 'stroke="#e4e4e4" stroke-width="6"') + [-1, 1].map((d) => `<circle cx="${d * 144}" cy="-108" r="31" fill="#d8d8d8"/><circle cx="${d * 144}" cy="-108" r="24" fill="${R('#fff8dc', 0.3, 0.12)}"/>`).join('') + rect(-192, -70, 384, 20, V('#d4d8dc', 0.5, 0.35), 8);
  return g + '</g>';
}
const puff = (x, y, s, t, t0, c = '#e8e8ea') => { const d = t - t0; if (d < 0) return ''; let o = ''; for (let i = 0; i < 9; i++) { const k = d * 0.55 - i * 0.12; if (k < 0) continue; const q = k % 1; o += `<circle cx="${x + Math.sin(i * 2.1) * 34 * s + q * 60 * s}" cy="${y - q * 330 * s}" r="${(26 + q * 88) * s}" fill="${c}" opacity="${0.6 * (1 - q) * clamp(k * 5)}"/>`; } return `<g filter="url(#blur8)">${o}</g>`; };
const wrench = (hx, hy, s = 1, rot = 20) => `<g transform="translate(${hx} ${hy}) rotate(${rot}) scale(${s})">${rect(-7, -86, 14, 116, V('#b8bec6', 0.3, 0.3), 5)}<path d="M-20,-112 Q-22,-82 0,-80 Q22,-82 20,-112 L9,-96 H-9 Z" fill="#b8bec6"/></g>`;
const mug = (hx, hy) => rect(hx - 20, hy - 42, 40, 48, V('#e8e2d2', 0.2, 0.2), 6) + `<path d="M${hx - 20},${hy - 30} q-20,4 0,26" stroke="#d0c8b4" stroke-width="7" fill="none"/>`;
const wrap = (z, fx, fy, sx, sy, s) => `<g transform="translate(${sx} ${sy}) scale(${z}) translate(${-fx} ${-fy})">${s}</g>`;
const plan = (o, s) => o <= 0 ? '' : `<g opacity="${o}">${s}</g>`;
const STK = { ken: stk('ken-cut', 772, 1080, 520, 0.42, 3), shelby: { ...stk('shelby-cut', 300, 1140, 430, -0.1, -1), flip: true } };

// ================= ПЛАНЫ =================
const shots = {
  // 1. ХУК. Слои: закат, горы → ангар слева → пилот за машиной (690, 1470) → GT40 (650, 1490) → Кен (225, 1590) в рост с тряпкой, потом ключ.
  reject(t, T) {
    const go = clamp((t - at(4.0)) / 1.15), dx = 1300 * go * go * go + 60 * go * go, z = lerp(1.24, 1.0, io(t / 2.6));
    let g = sky('#3c4a78', '#e88a4a', '#ffd48a') + glow(800, 1050, 520, '#fff0b8', 0.8) + clouds(t, 700, '#ffb070', 0.5, 8, 12, 5) + par(lerp(24, -14, t / T), 0, mountains(1180, 170, '#7a5468', 5) + mountains(1220, 90, '#5a4058', 9));
    g += rect(-300, 800, 660, 440, V('#6a5a68', 0.1, 0.35)) + `<path d="M-300,800 Q30,680 360,800 Z" fill="${V('#544858', 0.1, 0.2)}"/>` + rect(-60, 930, 340, 310, '#2a2230') + glow(110, 1080, 260, '#ffca78', 0.6) + rect(-30, 838, 330, 58, '#f0e6cc', 6) + txt(135, 878, 'SHELBY AMERICAN', 32, '#2a3a5a', 1, 900, 0);
    g += rect(-900, 1235, 2880, 1600, V('#6e6068', 0.12, 0.5)); for (let i = 0; i < 9; i++) g += rect(-300 + i * 220, 1262, 130, 7, '#e8d8b0', 0, 'opacity="0.5"');
    for (let i = 0; i < 5; i++) { const x = 420 + i * 150; g += rect(x, 1050, 6, 190, '#4a3a4a') + `<path d="M${x + 6},1054 q${26 + 8 * wave(t, 0.9, i)},${10 * wave(t, 1.1, i)} 62,4 v36 q-30,${8 * wave(t, 1, i)} -62,0 Z" fill="${['#d8402e', '#f4e8c8', '#3a6aa0'][i % 3]}"/>`; }
    const walk = io((t - at(2.0)) / 1.35), sink = io((t - at(3.5)) / 0.45), px = lerp(1230, 700, walk), ps = 1.12, q = geo(px, 1490, ps, RIVAL);
    if (sink < 1) g += `<defs><clipPath id="cl1"><rect x="-900" y="-900" width="2880" height="2310"/></clipPath></defs><g clip-path="url(#cl1)">${rival(px, 1490 + Math.abs(wave(t, 1.6)) * -8 * (walk > 0 && walk < 1 ? 1 : 0) + sink * 330, ps, { lid: '#f4f2ea', smile: true, look: -0.6, blink: blink(t, 1), L: [px - 100, q.sy + 230 + sink * 330], R: handPath(t, [[0, [px + 100, q.sy + 230 + sink * 330]], [at(3.3), [px + 118, q.sy + 40 + sink * 330], { dur: 0.35 }]]) })}</g>`;
    g += puff(330 + dx * 0.2, 1470, 1.0, t, at(4.0), '#f0dcc8') + gt40(650 + dx, 1490, 1.12, { spin: dx / 70, driver: sink >= 1 ? '#f4f2ea' : null, lamp: on(t, 3.95, 0.3), bounce: go > 0 ? 0 : wave(t, 2) * 0.8 * sink });
    const x = 205, y = 1605, s = 1.32, k = geo(x, y, s, KEN), pol = [x + 185 + wave(t, 0.9) * 26, 1290 + wave(t, 0.9, 1.5) * 6];
    const end = on(t, 4.75, 0.35), see = on(t, 2.6, 0.4), drop = on(t, 4.05, 0.45);
    const RG = [lerp(pol[0], x + 112, drop), lerp(pol[1], k.sy + 280, drop)];
    g += shadow(x, y - 6, 170) + ken(x, y, s, { look: lerp(lerp(0.7, 1, see), 0, end), frown: lerp(0, 0.75, on(t, 3.7)), worried: t > at(3.7), nod: lerp(0.8, 0, see), blink: blink(t, 1.2), L: [x - 108, k.sy + 282], LH: (hx, hy) => wrench(hx, hy + 20, 1.1, 175), R: RG, RH: (hx, hy) => `<path d="M${hx - 34},${hy - 4} q34,-22 66,2 l${lerp(10, -14, drop)},${lerp(22, 62, drop)} q-34,14 -62,-2 Z" fill="#c8483a"/>` });
    return { cam: camTo(z, lerp(330, 540, io(t / 2.6)), 1060, lerp(400, 540, io(t / 2.6)), 1060), els: [g, grade('#ffb060', 0.14), topShade(760, 0.55)] };
  },

  // 2. А: крупный Кен (280) + стикер справа. Б (растворение на «новый»): сцена премьеры, машина на подиуме (540, 1400), Кен слева (185), начальник справа (890), оба в рост на полу 1610.
  mustang(t, T) {
    const cut = io((t - at(2.1)) / 0.5);
    const hall = (far) => { let g = rect(-900, -900, 2880, 3720, V('#1a2348', 0.05, 0.4)); for (let i = -4; i < 12; i++) g += `<path d="M${i * 120},-300 Q${i * 120 + 30},500 ${i * 120 + wave(t, 0.15, i) * 6},1400 h64 Q${i * 120 + 70},500 ${i * 120 + 70},-300 Z" fill="#2c3a78" opacity="0.7"/>`; [[-100, 14], [540, 0], [1180, -14]].forEach(([x, a], i) => g += `<g transform="rotate(${a + wave(t, 0.14, i) * 5} ${x} -100)"><path d="M${x - 26},-100 h52 L${x + 240},1600 H${x - 240} Z" fill="${grad([[0, '#fff0c8', 0.4], [1, '#fff0c8', 0.02]])}"/></g>`); return g; };
    const A = () => {
      let g = hall(); reseed(7); for (let i = 0; i < 12; i++) g += glow(rnd() * 1080, 850 + rnd() * 500, 40 + rnd() * 50, '#ffd890', 0.35);
      const x = 285, y = 2010, s = 1.85, q = geo(x, y, s, KEN);
      const sp = on(t, 1.3, 0.4);
      g += ken(x, y, s, { look: lerp(-0.6, 0.6, on(t, 0.75)), frown: lerp(0.1, 0.55, sp), blink: blink(t, 2.9), scream: sp * (0.35 + 0.25 * wave(t, 2.2)), nod: wave(t, 0.5), L: [x - 150, q.sy + 400], R: handPath(t, [[0, [x + 150, q.sy + 400]], [at(1.2), [x + 128, q.sy + 214], { dur: 0.5 }]]), openR: sp > 0.5 });
      return g + sticker(STK.ken, t, 0);
    };
    const B = () => {
      let g = hall() + rect(-900, 1420, 2880, 1400, V('#3a2c50', 0.1, 0.5));
      g += `<ellipse cx="540" cy="1428" rx="420" ry="62" fill="#1c1838"/><ellipse cx="540" cy="1404" rx="420" ry="62" fill="${V('#d8c8a0', 0.1, 0.2)}"/>` + glow(540, 1200, 480, '#fff4d0', 0.4);
      g += rect(300, 770, 480, 84, '#f4ead0', 10) + txt(540, 828, 'NEW 1965', 50, '#b8302c', 1, 900, 10) + mustang(540, 1408, 1.32);
      const kick = on(t, 2.95, 0.35), kx = 190, ky = 1625, s = 1.25, q = geo(kx, ky, s, KEN), mad = on(t, 4.2, 0.7), bx = 890, bq = geo(bx, ky, s, BEEBE);
      g += shadow(kx, ky - 5, 160) + shadow(bx, ky - 5, 160);
      g += ken(kx, ky, s, { look: t > at(4.35) ? 0.9 : 0.5, frown: 0.6, scream: t < at(4.4) ? 0.35 + 0.25 * wave(t, 2.4) : 0, blink: blink(t, 0.4), L: [kx - 104, q.sy + 266], R: handPath(t, [[0, [kx + 112, q.sy + 262]], [at(2.95), [kx + 268, q.sy + 116], { dur: 0.45 }], [at(3.75), [kx + 246, q.sy + 34], { dur: 0.4 }], [at(4.6), [kx + 116, q.sy + 262], { dur: 0.5 }]]) });
      const gl = (hx, hy) => `<path d="M${hx - 15},${hy - 62} h30 l-9,44 h-12 Z" fill="#f4e4a0" opacity="0.85"/><path d="M${hx},${hy - 18} v28 m-14,0 h28" stroke="#fff" stroke-width="4" opacity="0.8"/>`;
      g += beebe(bx, ky, s, { look: lerp(-0.8, 0, on(t, 5.0, 0.4)), smile: mad < 0.3, frown: lerp(-0.2, 1, mad), worried: true, red: mad, blink: blink(t, 1.7), R: [bx + 104, bq.sy + 266], L: handPath(t, [[0, [bx - 90, bq.sy + 120]], [at(4.4), [bx - 100, bq.sy + 190], { dur: 0.5 }]]), LH: gl });
      reseed(9); for (let i = 0; i < 6; i++) { const f = ((t * 0.9 + i * 0.37) % 1.6); if (f < 0.12) g += glow(120 + i * 170, 900 + rnd() * 100, 190, '#ffffff', 0.8 * (1 - f / 0.12)); }
      return g;
    };
    const kb = io((t - at(2.1)) / (T - at(2.1))), els = [];
    if (cut < 1) els.push(wrap(lerp(1, 1.07, clamp(t / at(2.6))), 540, 1050, 540, 1050, A()));
    els.push(plan(cut, cut > 0 ? wrap(lerp(1.0, 1.07, kb), lerp(530, 556, kb), 1130, 540, 1130, B()) : ''));
    return { cam: {}, els: [...els, topShade(760, 0.5)] };
  },

  // 3. Полиэкран в духе гоночных фильмов 60-х: слева Форд за столом с трубкой, справа (с «Феррари») старик за своим столом. Столешницы y 1300.
  enzo(t, T) {
    const inn = io((t - at(1.35)) / 0.5), fx = lerp(540, 262, inn), desk = 1300;
    const table = (c) => rect(-900, desk, 2880, 34, shade(c, 0.2)) + rect(-900, desk + 34, 2880, 1300, V(c, 0.08, 0.45));
    let a = rect(-900, -900, 2880, 3720, V('#2c3a50', 0.1, 0.35)); for (let i = -2; i < 10; i++) a += rect(i * 150, -300, 6, 1700, '#1e2a3c');
    a += rect(fx - 420, 720, 300, 400, '#8aa4b8', 4, 'stroke="#141c28" stroke-width="14"') + rect(fx + 150, 720, 300, 400, '#8aa4b8', 4, 'stroke="#141c28" stroke-width="14"');
    [fx - 380, fx - 290, fx + 200, fx + 300].forEach((x, i) => { a += rect(x, 860, 34, 260, '#4a5866') + puff(x + 17, 860, 0.5, t + 5, i * 0.3, '#d8dce0'); });
    const s = 1.5, y = 1810, q = geo(fx, y, s, FORD), hit = clamp((t - at(3.95)) / 0.14), mad = on(t, 3.7, 0.4);
    const hs = (hx, hy) => `<g transform="translate(${hx} ${hy}) rotate(${lerp(8, 80, hit)})">${rect(-13, -56, 26, 106, '#14161a', 12)}${rect(-26, -68, 38, 32, '#14161a', 10)}${rect(-26, 28, 38, 32, '#14161a', 10)}</g>`;
    const RF = handPath(t, [[0, [fx + q.hr * 1.18, q.headY + 34]], [at(3.75), [fx + 130, desk - 24], { dur: 0.28 }]]);
    a += ford(fx, y, s, { look: lerp(0.1, 0.6, inn), frown: lerp(0.3, 1, mad), red: mad, worried: true, blink: blink(t, 1.4), noR: true, noL: true }) + table('#5a3a26') + `<g filter="url(#soft)">${arm(fx, y, s, FORD, -1, [fx - 120, desk - 14 + hit * 6])}${arm(fx, y, s, FORD, 1, RF, hs)}</g>`;
    a += par(fx - 150, desk + 6, `<g transform="scale(.27)">${gt40(0, 0, 1, { c: '#f0ece0' })}</g>`);
    let b = '';
    if (inn > 0) {
      const ex = 812, es = 1.42, ey = 1765, e = geo(ex, ey, es, ENZO), tear = on(t, 2.2, 0.35), fly = clamp((t - at(2.75)) / 1.1);
      b = rect(-900, -900, 2880, 3720, V('#d8a850', 0.08, 0.3)) + rect(880, 720, 260, 380, '#f0e4c0', 4, 'stroke="#5a3a20" stroke-width="14"') + rect(560, 760, 120, 300, 'none');
      b += `<g transform="translate(1010 1060) scale(.34)">${front(0, 0, 1.5, { kind: 'red' })}</g>` + rect(585, 830, 130, 100, '#f6ecd0', 3, 'stroke="#5a3a20" stroke-width="8"') + txt(650, 890, '1947', 34, '#a82a2a', 1, 900, 0);
      const pl = [lerp(ex - 60, ex - 150, tear), lerp(1240, 1150, tear)], pr = [lerp(ex + 20, ex + 120, tear), lerp(1240, 1160, tear)];
      const Lh = handPath(t, [[0, [ex - 60, 1240]], [at(2.05), pl, { dur: 0.35 }], [at(3.45), [ex - 226, e.sy + 40], { dur: 0.4 }]]), Rh = handPath(t, [[0, [ex + 40, 1240]], [at(2.05), pr, { dur: 0.35 }], [at(3.0), [ex + 100, desk - 14], { dur: 0.45 }]]);
      b += enzo(ex, ey, es, { look: -0.5, frown: lerp(0.4, 1, tear), scream: t > at(3.5) ? 0.55 + 0.25 * wave(t, 2.4) : 0, worried: true, noL: true, noR: true }) + table('#7a4a28');
      const half = (hx, hy, d, r) => `<g transform="translate(${hx + d * 10} ${hy - 78}) rotate(${r})">${rect(d < 0 ? -60 : -4, -66, 64, 132, '#fbf6e6', 2, 'filter="url(#soft)"')}${[0, 1, 2, 3].map((i) => rect(d < 0 ? -52 : 4, -48 + i * 24, 46, 6, '#9a9484')).join('')}</g>`;
      const pf = fly * fly;
      b += half(lerp(Lh[0], 690, 0) * (1 - fly) + 640 * fly, (fly ? lerp(pl[1], 1500, pf) - Math.sin(fly * 3.1) * 90 : Lh[1]), -1, -10 * tear - 200 * fly) + half((1 - fly) * Rh[0] + 980 * fly, (fly ? lerp(pr[1], 1500, pf) - Math.sin(fly * 3.1) * 120 : Rh[1]), 1, 10 * tear + 170 * fly);
      const finger = (hx, hy) => `<path d="M${hx - 14},${hy} L${hx - 62},${hy - 6}" stroke="${shade(ENZO.skin, -0.35)}" stroke-width="22" stroke-linecap="round"/><path d="M${hx - 14},${hy} L${hx - 62},${hy - 6}" stroke="${ENZO.skin}" stroke-width="16" stroke-linecap="round"/>`;
      b += `<g filter="url(#soft)">${arm(ex, ey, es, ENZO, -1, Lh, t > at(3.6) ? finger : null)}${arm(ex, ey, es, ENZO, 1, Rh)}</g>`;
    }
    const X = (yy) => 590 - yy * 0.045, off = (1 - inn) * 700, k = io(t / T);
    const L = (yy) => X(yy) + off;
    let g = a + `<defs><clipPath id="sp"><path d="M${L(-900)},-900 H2500 V2820 H${L(2820)} Z"/></clipPath></defs>` + (inn > 0 ? `<g clip-path="url(#sp)">${par(off, 0, b)}</g><path d="M${L(-900)},-900 L${L(2820)},2820" stroke="#fff8e8" stroke-width="14"/>` : '');
    return { cam: camTo(lerp(1.0, 1.06, k), 540, 1080, 540, 1080), els: [g, topShade(740, 0.6)] };
  },

  // 4. Сверхобщий с дороги, камера едет перед машинами: сутки проносятся (день → закат → ночь → дождь). Горизонт y 1010, точка схода (540, 1010).
  rain(t, T) {
    const dusk = on(t, 1.7, 0.9), night = on(t, 2.75, 0.8), wet = on(t, 3.45, 0.6), v = t * 1.1;
    let g = sky('#5a9ad0', '#a8d0e4', '#f0ead0') + `<g opacity="${dusk}">${sky('#4a3a78', '#e8703a', '#ffc870')}</g><g opacity="${night}">${sky('#050a1c', '#0e1a3a', '#243860')}${stars2(night * (1 - wet))}</g>`;
    const sk = clamp(t / at(2.9)); g += glow(lerp(200, 900, sk), 760 + 260 * sk * sk, 330, dusk > 0.5 ? '#ffb050' : '#fff6d0', 0.9 * (1 - night)) + `<circle cx="${lerp(200, 900, sk)}" cy="${760 + 260 * sk * sk}" r="46" fill="#fff4c8" opacity="${1 - night}"/>` + clouds(t, 700, night > 0.5 ? '#1c2848' : '#fff0e0', lerp(0.5, 0.9, wet), 9, 60, 5);
    const dim = (c) => shade(c, -0.55 * night);
    g += rect(-900, 1010, 2880, 1900, V(dim('#6a8a4a'), 0.05, 0.4)) + mountains(1012, 60, dim('#4a6a48'), 7, -900, 1980, 90);
    // трибуна слева
    g += `<path d="M-700,560 L420,950 L420,1012 L-700,1290 Z" fill="${dim('#c8bca4')}"/><path d="M-700,520 L430,938 L430,956 L-700,600 Z" fill="${dim('#b8302c')}"/>`; reseed(4);
    for (let i = 0; i < 260; i++) { const k = rnd(), x = lerp(400, -500, k * k), h = (420 - x) / 1120, y0 = lerp(966, 640, h), y1 = lerp(1000, 1180, h); g += `<circle cx="${x}" cy="${lerp(y0, y1, rnd())}" r="${3 + 13 * h}" fill="${dim(['#e8b890', '#d8402e', '#f0e8d0', '#3a6aa0', '#e8c050'][Math.floor(rnd() * 5)])}"/>`; }
    g += `<path d="M500,1010 H580 L1700,1960 V2800 H-620 V1960 Z" fill="${V(dim('#6a6c72'), 0.05, 0.3)}"/>`;
    const near = (k) => Math.pow(1 - (k % 1), 3); // 1 — у камеры, 0 — у горизонта; предметы уходят вдаль
    for (let i = 0; i < 9; i++) { const p = near(v + i / 9), y = 1010 + 900 * p; g += `<path d="M${540 - 3 - 9 * p},${y} h${6 + 18 * p} l${8 * p},${100 * p} h${-6 - 34 * p} Z" fill="#f4e8b0" opacity="0.85"/>`; }
    const posts = []; for (let i = 0; i < 6; i++) posts.push(near(v * 0.8 + i / 6)); posts.sort((a, b) => a - b);
    posts.forEach((p, i) => { const x = 600 + 900 * p, y = 1010 + 640 * p, h = 520 * p + 20; g += rect(x, y - h, 4 + 16 * p, h, dim('#4a4a50')) + rect(x - 60 * p, y - h, 130 * p, 24 * p, dim('#e8e0c8'), 3) + (night > 0 ? glow(x, y - h + 20 * p, 30 + 180 * p, '#ffe0a0', 0.8 * night) : ''); });
    if (wet) g += `<path d="M500,1010 H580 L1700,1960 V2800 H-620 V1960 Z" fill="#8ab0e0" opacity="${0.16 * wet}"/>`;
    const o = on(t, 0.05, 1.25), gx = lerp(505, 292, o), gy = lerp(1230, 1475, o) + wave(t, 0.4) * 6, gs = lerp(0.55, 1.22, o), rx = 760 + wave(t, 0.27) * 14, ry = 1440 + wave(t, 0.33, 2) * 8 - 34 * on(t, 3.0, 1.2), L = Math.max(0.15, night);
    const refl = (x, y, s) => wet ? [-1, 1].map((d) => `<ellipse cx="${x + d * 138 * s}" cy="${y + 95 * s}" rx="${30 * s}" ry="${110 * s}" fill="#fff0c0" opacity="${0.3 * wet}" filter="url(#blur8)"/>`).join('') : '';
    const fr = front(rx, ry, 1.1, { kind: 'red', lamp: L, bounce: wave(t, 3.1) * 2 }) + refl(rx, ry, 1.1), fg = front(gx, gy, gs, { lamp: L, bounce: wave(t, 3.4, 1) * 2 }) + refl(gx, gy, gs);
    g += o > 0.5 ? fr + fg : fg + fr;
    [[gx, gy, gs], [rx, ry, 1.1]].forEach(([x, y, s], n) => { reseed(20 + n); for (let i = 0; i < 12; i++) { const k = (t * 2.2 + rnd()) % 1, d = i % 2 ? 1 : -1; g += `<circle cx="${x + d * (170 + k * 70) * s}" cy="${y - (20 + k * 90 * rnd()) * s}" r="${(8 + 26 * k) * s}" fill="#dce8f8" opacity="${0.35 * wet * (1 - k)}"/>`; } });
    if (wet) { reseed(31); let d = ''; for (let i = 0; i < 110; i++) { const k = (t * 2.4 + rnd()) % 1, x = rnd() * 1300 - 60, y = -60 + k * 2050; d += `M${x},${y} l-14,${50 + rnd() * 50} `; } g += `<path d="${d}" stroke="#cfe0f8" stroke-width="3" opacity="${0.5 * wet}" fill="none"/>`; }
    return { cam: camTo(lerp(1.1, 1.0, io(t / T)), 540, 1120, 540, lerp(1080, 1120, io(t / T))), els: [g, topShade(780, 0.62)] };
  },

  // 5. Общий, ночной гараж: стена → пустое место под машину (след на стене) → верстак 575–1010 (верх 1215) с приёмником → Кен на табурете (330), ноги на полу 1575.
  radio(t, T) {
    let g = rect(-900, -900, 2880, 3720, V('#2a3440', 0.05, 0.35)); for (let i = -6; i < 18; i++) g += rect(i * 90, -300, 4, 1700, '#1e2731');
    g += rect(90, 740, 250, 210, '#0e1a30', 4, 'stroke="#161d26" stroke-width="14"') + `<circle cx="250" cy="810" r="28" fill="#f0ecd8"/>` + glow(250, 810, 130, '#c8d8ff', 0.5) + rect(208, 740, 10, 210, '#161d26');
    // инструменты и календарь
    g += rect(600, 800, 330, 250, '#5a4630', 6) + [0, 1, 2, 3, 4].map((i) => wrench(640 + i * 40, 930 + (i % 2) * 12, 0.62 + i * 0.05, 0)).join('') + rect(836, 822, 76, 110, '#e8e0cc', 3) + rect(836, 822, 76, 28, '#a8323a', 3) + txt(874, 890, '1965', 26, '#3a3a3a', 1, 900, 0) + txt(874, 920, 'kinoplot.film', 9, '#6a6458', 1, 700, 0);
    // мысль о гонке: свет фар и силуэт машины скользят по стене
    const k = clamp(t / at(2.0)); if (k < 1) g += `<g opacity="${0.75 * Math.sin(Math.min(1, k * 1.05) * Math.PI)}">${glow(lerp(-200, 1200, k), 1090, 460, '#ffdc98', 0.8)}<g filter="${silFilter('#141a22')}">${gt40(lerp(-200, 1200, k), 1190, 0.72, { spin: t * 20 })}</g></g>`;
    g += rect(-900, 1400, 2880, 1500, V('#3c4048', 0.08, 0.5)) + `<ellipse cx="640" cy="1650" rx="330" ry="36" fill="#1c1e24" opacity="0.6"/>`;
    for (let i = 0; i < 3; i++) g += `<ellipse cx="60" cy="${1420 - i * 62}" rx="92" ry="34" fill="#16181c"/><ellipse cx="60" cy="${1412 - i * 62}" rx="50" ry="16" fill="#30343a"/>`;
    // лампа
    const a = wave(t, 0.22) * 2.5; g += `<g transform="rotate(${a} 520 -200)"><path d="M520,-200 V730" stroke="#0e1216" stroke-width="6"/><path d="M448,775 Q470,722 520,720 Q570,722 592,775 Z" fill="${V('#3a5a4a', 0.25, 0.3)}"/><path d="M455,776 L20,1640 H1040 L585,776 Z" fill="${grad([[0, '#ffe2a0', 0.32], [1, '#ffe2a0', 0.02]])}"/>${glow(520, 784, 180, '#ffe6b0', 0.9)}</g>`;
    // верстак и приёмник
    const pul = 0.6 + 0.4 * wave(t, 1.3);
    let w = rect(600, 1240, 26, 330, '#4a3420') + rect(960, 1240, 26, 330, '#4a3420') + rect(620, 1440, 350, 18, '#3e2c1a') + rect(575, 1215, 436, 32, V('#8a6238', 0.2, 0.2), 4);
    w += rect(640, 1068, 270, 148, V('#7a3a22', 0.25, 0.25), 20, 'stroke="#3a1a10" stroke-width="5"') + rect(758, 1090, 130, 104, '#d8c090', 8) + [0, 1, 2, 3, 4].map((i) => rect(766, 1100 + i * 19, 114, 7, '#a88a58')).join('') + rect(660, 1088, 84, 34, '#fff0b8', 5) + rect(700 + wave(t, 0.2) * 14, 1088, 4, 34, '#c8302a') + glow(702, 1104, 130, '#ffd070', 0.55 * pul) + `<circle cx="700" cy="1162" r="22" fill="#e8d8b0" stroke="#3a1a10" stroke-width="4"/><path d="M890,1068 L950,930" stroke="#c8ccd0" stroke-width="5"/>`;
    for (let i = 0; i < 3; i++) { const r = ((t * 0.7 + i / 3) % 1); w += `<path d="M${926 + r * 80},${1142 - 26 - r * 40} q${16 + r * 14},${26 + r * 40} 0,${52 + r * 80}" stroke="#ffd890" stroke-width="6" fill="none" opacity="${0.7 * (1 - r) * on(t, 0.6, 0.6)}"/>`; }
    g += par(-85, 0, w);
    // Кен на табурете
    const x = 330, y = 1335, s = 1.2, q = geo(x, y, s, { ...KEN, pose: 'sit' });
    g += rect(x - 86, 1352, 172, 24, '#6a4a2c', 6) + `<path d="M${x - 66},1376 L${x - 92},1585 M${x + 66},1376 L${x + 92},1585" stroke="#5a3c22" stroke-width="16"/>` + shadow(x, 1588, 180);
    g += ken(x, y, s, { pose: 'sit', sitLegs: true, shin: 168, look: lerp(-0.3, 0.9, on(t, 1.7, 0.5)), nod: 0.6 + wave(t, 0.3) * 0.5, frown: lerp(0.1, 0.5, on(t, 2.9)), worried: true, blink: blink(t, 0.9), L: [x - 56, 1308], LH: mug, R: handPath(t, [[0, [x + 62, 1316]], [at(2.75), [612, 1172], { dur: 0.6 }]]) });
    const kk = io(t / T);
    return { cam: camTo(lerp(1.0, 1.14, kk), lerp(540, 480, kk), 1120, 540, 1120), els: [g, grade('#ffd090', 0.1), topShade(740, 0.5)] };
  },

  // 6. Боковой проезд вдоль трассы, хмурое утро: три машины замирают одна за другой. Дальняя (780, 1130), средняя (330, 1275), ближняя (640, 1500); пилот в рост (150, 1620).
  broken(t, T) {
    const pan = lerp(50, -50, io(t / T)); let g = sky('#56687a', '#a0b0b8', '#d8d4c4') + clouds(t, 690, '#7a8892', 0.7, 9, 14, 3) + par(pan * 0.3, 0, mountains(1050, 90, '#5a7068', 8, -900, 1980, 100));
    g += par(pan * 0.5, 0, (() => { let b = rect(-200, 900, 1500, 150, V('#b8b0a0', 0.1, 0.25)) + rect(-230, 880, 1560, 26, '#a8323a'); reseed(6); for (let i = 0; i < 80; i++) b += `<circle cx="${-180 + rnd() * 1460}" cy="${930 + rnd() * 100}" r="10" fill="${['#e0b490', '#d8d0c0', '#5a7a9a', '#a8483a', '#4a4a52'][Math.floor(rnd() * 5)]}"/>`; return b; })());
    g += rect(-900, 1045, 2880, 1900, V('#6a7a50', 0.1, 0.4)) + rect(-900, 1085, 2880, 560, V('#6c6e74', 0.1, 0.25)) + rect(-900, 1085, 2880, 9, '#e8e4d8'); for (let i = -4; i < 9; i++) g += rect(i * 260 + pan * 0.9, 1330, 140, 8, '#e8dcb0', 0, 'opacity="0.6"') + rect(i * 100 + pan * 0.5, 1052, 50, 26, i % 2 ? '#d8402e' : '#f0ece0');
    const car = (x, y, s, w, num) => { const k = 1 - Math.pow(1 - clamp((t + 0.6) / (at(w) + 0.6)), 2.2), X = x - (1 - k) * 1250 * s; return gt40(X, y, s, { num, spin: X / (62 * s), driver: '#f4f2ea' }) + puff(X - 150 * s, y - 160 * s, s * 1.3, t, at(w) - 0.25, '#c8c8ca') + puff(X - 230 * s, y - 150 * s, s * 1.5, t, at(w), '#4a4a50'); };
    g += par(pan * 0.6, 0, car(770, 1165, 0.5, 0.95, '3')) + par(pan * 0.85, 0, car(480, 1300, 0.74, 2.05, '2')) + par(pan * 0.7, 0, car(690, 1520, 1.06, 2.75, '1'));
    const x = 225 + pan * 0.5, y = 1650, s = 1.2, q = geo(x, y, s, RIVAL), up = [q.hr * 1.2, 10];
    g += shadow(x, y - 5, 150) + rival(x, y, s, { lid: null, look: 0.8, frown: -0.5, worried: true, scream: on(t, 3.0) * 0.45, blink: blink(t, 2), elbowUp: t > at(2.74), L: handPath(t, [[0, [x - 100, q.sy + 255]], [at(2.4), [x - 335, q.sy + 40], { dur: 0.35 }], [at(2.76), [x - up[0], q.headY - up[1]], { dur: 0.35 }]]), R: handPath(t, [[0, [x + 100, q.sy + 255]], [at(2.4), [x + 335, q.sy + 40], { dur: 0.35 }], [at(2.76), [x + up[0], q.headY - up[1]], { dur: 0.35 }]]) });
    return { cam: camTo(lerp(1.08, 1.02, io(t / T)), 540, 1160, 540, 1160), els: [g, grade('#90a8c0', 0.14), topShade(760, 0.45)] };
  },

  // 7. А: стена, дверь (570–960, 740–1520) со стеклом, за стеклом начальник; Шелби (325) в рост запирает. Б (растворение на «сажает»): лобовое стекло анфас, Шелби слева за рулём, Форд справа, ниже 1300 — капот.
  ride(t, T) {
    const cut = io((t - at(2.45)) / 0.45);
    const A = () => {
      let g = rect(-900, -900, 2880, 3720, V('#5a7c7a', 0.1, 0.3)) + rect(-900, 1180, 2880, 16, '#3a5250') + rect(-900, 1196, 2880, 330, V('#46605e', 0.05, 0.2)) + rect(-900, 1526, 2880, 1300, V('#8a7058', 0.1, 0.45));
      g += rect(60, 780, 170, 120, '#e8dcc0', 4, 'stroke="#3a2e22" stroke-width="10"') + `<g transform="translate(145 878) scale(.17)">${gt40(0, 0, 1)}</g>`;
      g += rect(548, 716, 434, 812, '#3a2a1c', 4) + rect(570, 740, 390, 786, V('#8a5a34', 0.12, 0.25)) + rect(606, 776, 318, 380, '#e8d8a8', 4) + `<defs><clipPath id="gls">${rect(606, 776, 318, 380, '#fff', 4)}</clipPath></defs>`;
      const bx = 765, by = 1530, bs = 1.2, q = geo(bx, by, bs, BEEBE), kn = t > at(1.6) ? Math.max(0, wave(t, 2.6)) * 14 : 0, up = on(t, 1.3, 0.35);
      g += `<g clip-path="url(#gls)">${beebe(bx, by, bs, { look: -0.4, frown: 1, scream: up * (0.5 + 0.3 * wave(t, 2.4)), red: up * 0.8, L: [bx - 96, lerp(q.sy + 240, q.sy + 40 - kn, up)], R: [bx + 96, lerp(q.sy + 240, q.sy + 40 + kn - 14, up)], openL: up > 0.4, openR: up > 0.4 })}${rect(606, 776, 318, 380, '#c8e0e0', 0, 'opacity="0.16"')}<path d="M640,1156 L800,776 h50 L690,1156 Z" fill="#fff" opacity="0.14"/></g>` + rect(606, 776, 318, 380, 'none', 4, 'stroke="#4a2e18" stroke-width="12"') + rect(650, 1200, 230, 60, '#e8dcc0', 4) + txt(765, 1241, 'OFFICE', 36, '#3a2a1c', 1, 900, 4);
      g += rect(590, 1240, 34, 80, '#c8a850', 8) + `<circle cx="607" cy="1262" r="15" fill="#e8d080"/><circle cx="607" cy="1300" r="7" fill="#2a1c10"/>`;
      const x = 330, y = 1620, s = 1.32, p = geo(x, y, s, SHELBY), key = t > at(0.5);
      const keys = (hx, hy) => `<g transform="translate(${hx + 8} ${hy}) rotate(${t > at(1.7) ? wave(t, 1.2) * 14 : -70})"><circle cx="0" cy="26" r="17" fill="none" stroke="#d8c070" stroke-width="5"/>${[-22, 4, 28].map((a) => `<g transform="rotate(${a} 0 40)">${rect(-5, 42, 10, 44, '#e0c878', 3)}${rect(0, 74, 14, 8, '#e0c878')}</g>`).join('')}</g>`;
      g += shadow(x, y - 5, 170) + shelby(x, y, s, { look: lerp(0.9, 0, on(t, 1.75, 0.35)), smile: t > at(1.65), frown: lerp(0.2, -0.3, on(t, 1.6)), blink: blink(t, 2.9), L: [x - 108, p.sy + 280], R: handPath(t, [[0, [x + 150, p.sy + 220]], [at(0.55), [598, 1296 - 60], { dur: 0.45 }], [at(1.55), [x + 178, p.sy + 90], { dur: 0.45 }]]), RH: keys });
      return g;
    };
    const B = () => {
      const gas = on(t, 4.75, 0.35), v = t * (1 + gas * 1.2);
      let g = sky('#4a78a0', '#b89880', '#f0d0a0') + mountains(1062, 150, '#8a7888', 5) + mountains(1066, 70, '#6a5c68', 9) + rect(-900, 1060, 2880, 1900, V('#7a7274', 0.1, 0.4)); reseed(14);
      for (let i = 0; i < 34; i++) { const k = (v * 0.9 + rnd()) % 1, p = 1 - k, d = i % 2 ? 1 : -1, y = 1075 + p * p * 520 * rnd(); g += `<path d="M${540 + d * (150 + p * 620)},${y} h${d * (60 + 260 * gas)}" stroke="${['#5a5256', '#f4e4c0', '#9a9094'][i % 3]}" stroke-width="${4 + rnd() * 10}" opacity="0.5" stroke-linecap="round"/>`; }
      g += `<path d="M196,800 Q230,722 540,716 Q850,722 884,800 Z" fill="${V('#1e4470', 0.25, 0.2)}" stroke="#12263c" stroke-width="6"/><path d="M462,718 h52 l-4,60 h-56 Z M566,718 h52 l8,60 h-56 Z" fill="#f4f0e4"/>`;
      g += `<defs><clipPath id="cab"><path d="M212,790 Q540,740 868,790 L930,1330 Q540,1370 150,1330 Z"/></clipPath></defs><g clip-path="url(#cab)">` + rect(100, 700, 900, 700, '#1a2026') + rect(230, 900, 250, 460, '#2e2628', 40) + rect(600, 900, 250, 460, '#2e2628', 40);
      const back = gas * 16, sx = 350, fx = 726, y = 1800, s = 1.42;
      const sp = geo(sx, y, s, SHELBY), fp = geo(fx, y, s, FORD), rim = [sx, 1262];
      g += shelby(sx, y + back * 0.4, s, { cowboy: null, hair: '#6a4427', smile: true, look: lerp(0.8, 0, on(t, 3.6)), frown: -0.2, blink: blink(t, 0.2), noL: true, noR: true });
      const w = on(t, 3.3, 0.6);
      g += ford(fx, y + back, s, { look: lerp(-0.7, 0, gas), frown: lerp(0.2, -1, w), scream: lerp(0.15, 1, Math.max(w * 0.6, gas)), red: gas * 0.6, lookUp: gas, L: handPath(t, [[0, [fx - 96, 1300]], [at(4.6), [fx - fp.hr * 0.98, fp.headY + 56], { dur: 0.35 }]]), R: handPath(t, [[0, [fx + 96, 1300]], [at(4.6), [fx + fp.hr * 0.98, fp.headY + 56], { dur: 0.35 }]]) });
      if (gas > 0.4) [-1, 1].forEach((d) => { for (let i = 0; i < 3; i++) { const k = (t * 2 + i / 3) % 1; g += `<ellipse cx="${fx + d * (34 + k * 60)}" cy="${fp.headY + 30 - k * 30}" rx="9" ry="6" fill="#bfe4ff" opacity="${1 - k}"/>`; } });
      g += `<ellipse cx="${rim[0]}" cy="${rim[1]}" rx="104" ry="62" fill="none" stroke="#7a4a26" stroke-width="17"/><path d="M${rim[0] - 96},${rim[1]} H${rim[0] + 96}" stroke="#b8bcc0" stroke-width="10"/>` + `<g filter="url(#soft)">${arm(sx, y, s, { ...SHELBY, id: 'dr' }, -1, [rim[0] - 98, rim[1] - 14 + wave(t, 0.5) * 12])}${arm(sx, y, s, { ...SHELBY, id: 'dr' }, 1, [rim[0] + 98, rim[1] - 14 - wave(t, 0.5) * 12])}</g></g>`;
      // рамка стекла, капот
      g += `<path d="M212,790 Q540,740 868,790 L930,1330 Q540,1370 150,1330 Z" fill="none" stroke="#16304a" stroke-width="44" stroke-linejoin="round"/><path d="M240,1300 L420,800 h70 L330,1310 Z" fill="#fff" opacity="0.08"/>`;
      g += `<path d="M128,1330 Q540,1374 952,1330 L1130,1560 L1180,2300 H-100 L-50,1560 Z" fill="${V('#1e4470', 0.22, 0.4)}"/><path d="M420,1352 L340,2300 H500 L520,1356 Z M660,1352 L740,2300 H580 L560,1356 Z" fill="#f4f0e4"/><path d="M-50,1560 Q60,1400 200,1430 L240,1700 H-80 Z M1130,1560 Q1020,1400 880,1430 L840,1700 H1160 Z" fill="${V('#2a5688', 0.25, 0.3)}"/>`;
      return g + `<rect ${box} fill="#000" opacity="0"/>`;
    };
    const els = [], kb = io((t - at(4.7)) / 0.8);
    if (cut < 1) els.push(wrap(lerp(1.0, 1.07, clamp(t / at(2.9))), 560, 1120, 540, 1120, A()));
    els.push(plan(cut, cut > 0 ? wrap(lerp(lerp(1.0, 1.04, clamp((t - 2.5) / 2)), 1.14, kb), 540, 1060, 540, 1060, B()) : ''));
    return { cam: {}, els: [...els, topShade(740, 0.5)] };
  },

  // 8. Деталь через стол (столешница 1260–1560): стикер Шелби слева за столом, Форд справа, большая рука двигает макет его мастерской.
  bet(t, T) {
    const s = 1.4, x = 800, y = 1770, k = on(t, 0.75, 0.75), q = geo(x, y, s, FORD);
    let g = rect(-900, -900, 2880, 3720, V('#3a2430', 0.1, 0.35)); for (let i = -2; i < 10; i++) g += rect(i * 150 + 20, -300, 90, 1700, '#482e3c', 0, 'opacity="0.6"');
    g += glow(540, 900, 620, '#ffca80', 0.35) + ford(x, y, s, { look: lerp(-0.7, -0.2, k), lookUp: -0.6 * k, frown: lerp(0.5, -0.4, k), worried: true, blink: blink(t, 1.9), noL: true, noR: true }) + sticker(STK.shelby, t + 0.05, 0);
    g += `<path d="M-200,1260 H1280 L1500,1700 H-420 Z" fill="${V('#7a4a2a', 0.18, 0.15)}"/>` + rect(-900, 1700, 2880, 1200, V('#4a2c1a', 0.05, 0.4));
    g += `<g filter="url(#soft)">${arm(x, y, s, FORD, -1, [x - 130, 1290])}${arm(x, y, s, FORD, 1, [x + 130, 1290])}</g>`;
    const mx = lerp(330, 640, k), my = 1500;
    g += `<ellipse cx="${mx}" cy="${my + 4}" rx="200" ry="24" fill="#000" opacity="0.4"/>` + rect(mx - 175, my - 130, 350, 130, V('#e8dcc0', 0.1, 0.2), 4) + `<path d="M${mx - 190},${my - 128} Q${mx},${my - 215} ${mx + 190},${my - 128} Z" fill="${V('#3a6a94', 0.2, 0.2)}"/>` + rect(mx - 160, my - 122, 320, 40, '#2a3a5a', 4) + txt(mx, my - 93, 'SHELBY AMERICAN', 27, '#fff4d8', 1, 900, 0) + rect(mx - 90, my - 72, 180, 72, '#2a2a30') + `<g transform="translate(${mx} ${my - 2}) scale(.2)">${front(0, 0, 1.3, {})}</g>`;
    const hand = [mx - 205, my - 20], out = on(t, 1.75, 0.6);
    g += arm2d({ S: [-160, 2080], target: [hand[0] - 190 * out, hand[1] + 90 * out], s: 2.3, side: -1, sleeve: SHELBY.skin, cuff: null, skin: SHELBY.skin, L1: 430, L2: 430, w: 130, r: 54, id: 'big' });
    const z = io(t / T); return { cam: camTo(lerp(1.0, 1.09, z), lerp(540, 600, z), 1180, 540, 1180), els: [g, topShade(740, 0.5)] };
  },

  // 9. Зритель на диване анфас (540, сиденье 1335), ноги на ковре; в руках карбюратор и клаксон, на «вожмёшься» его вдавливает, всё летит назад.
  speed(t, T) {
    const boom = on(t, 2.5, 0.35), drop = clamp((t - at(2.2)) / 0.6);
    let g = rect(-900, -900, 2880, 3720, V('#33406a', 0.08, 0.35)) + rect(120, 760, 230, 260, '#141c3a', 4, 'stroke="#5a4a3a" stroke-width="12"') + rect(730, 760, 230, 260, '#141c3a', 4, 'stroke="#5a4a3a" stroke-width="12"');
    [[180, 850], [260, 920], [310, 830], [790, 900], [870, 840], [920, 940]].forEach(([x, y], i) => g += `<circle cx="${x}" cy="${y}" r="9" fill="#ffd890" opacity="${0.6 + 0.3 * wave(t, 0.5, i)}"/>`);
    g += rect(-900, 1480, 2880, 1400, V('#5a4458', 0.08, 0.45)) + `<ellipse cx="540" cy="1640" rx="520" ry="66" fill="#8a4a4a"/><ellipse cx="540" cy="1640" rx="440" ry="48" fill="#a86050"/>`;
    const fl = 0.35 + 0.15 * wave(t, 0.8) + 0.3 * boom; g += glow(540, 1200, 800, '#a8d0ff', fl);
    // диван целиком
    const sf = '#3c7a72'; g += rect(170, 1000 + 8 * boom, 740, 400, V(sf, 0.12, 0.25), 60) + rect(110, 1190, 130, 330, V(sf, 0.2, 0.25), 46) + rect(840, 1190, 130, 330, V(sf, 0.2, 0.25), 46) + rect(220, 1350, 640, 150, V(shade(sf, 0.06), 0.15, 0.3), 26) + rect(160, 1505, 34, 50, '#3a2618') + rect(886, 1505, 34, 50, '#3a2618');
    if (boom > 0) { reseed(17); for (let i = 0; i < 90; i++) { const a = rnd() * 6.283, k = (t * 1.9 + rnd()) % 1, r0 = 430 + k * 560; g += `<path d="M${540 + Math.cos(a) * r0},${1080 + Math.sin(a) * r0} l${Math.cos(a) * 190},${Math.sin(a) * 190}" stroke="#e8f4ff" stroke-width="${4 + rnd() * 8}" stroke-linecap="round" opacity="${0.6 * boom * (1 - k)}"/>`; } }
    const x = 540, y = 1350 + boom * 6, s = 1.38 * (1 - 0.045 * boom), q = geo(x, y, s, { ...VIEWER, pose: 'sit' });
    const cl = [x - 205, q.sy + 50 + wave(t, 0.5) * 8], cr = [x + 205, q.sy + 50 - wave(t, 0.5) * 8];
    const LP = handPath(t, [[0, cl], [at(2.12), [x - 300, q.sy + 150], { dur: 0.2 }], [at(2.36), [x - 200, 1352], { dur: 0.25 }]]), RP = handPath(t, [[0, cr], [at(2.12), [x + 300, q.sy + 150], { dur: 0.2 }], [at(2.36), [x + 200, 1352], { dur: 0.25 }]]);
    const carb = (hx, hy) => `<g transform="translate(${hx} ${hy - 70})">${rect(-46, -8, 92, 64, V('#b8a070', 0.25, 0.25), 8)}${rect(-34, -48, 68, 44, V('#c8ccd0', 0.25, 0.3), 6)}<ellipse cx="0" cy="-48" rx="36" ry="11" fill="#2a2c30"/>${rect(44, 6, 34, 16, '#8a8e94', 4)}<circle cx="-26" cy="26" r="11" fill="#7a6438"/><circle cx="16" cy="28" r="8" fill="#7a6438"/></g>`;
    const horn = (hx, hy) => `<g transform="translate(${hx} ${hy - 26}) rotate(-24)"><circle cx="-4" cy="14" r="33" fill="${R('#2a2a2e', 0.3, 0.2)}"/><path d="M6,-12 Q14,-60 2,-88 L64,-104 Q44,-54 24,-4 Z" fill="${V('#e0b040', 0.3, 0.25)}"/><ellipse cx="33" cy="-98" rx="35" ry="13" fill="#8a6418" transform="rotate(-15 33 -98)"/></g>`;
    const held = t < at(2.2), lk = lerp(lerp(0, -1, on(t, 0.95, 0.3)), 1, on(t, 1.55, 0.3));
    g += viewer(x, y, s, { pose: 'sit', sitLegs: true, shin: 160, look: lerp(lk, 0, boom), frown: lerp(-0.5, -1, boom), worried: true, scream: boom * 0.75, nod: boom * -2, blink: blink(t, 3.1) && !boom, L: LP, R: RP, LH: held ? carb : null, RH: held ? horn : null });
    if (!held && drop < 1) g += `<g opacity="${clamp((1 - drop) * 3)}">` + `<g transform="translate(${-260 * drop} ${-190 * Math.sin(drop * 3) + 260 * drop * drop}) rotate(${-120 * drop} ${cl[0]} ${cl[1]})">${carb(cl[0], cl[1])}</g><g transform="translate(${260 * drop} ${-230 * Math.sin(drop * 3) + 260 * drop * drop}) rotate(${140 * drop} ${cr[0]} ${cr[1]})">${horn(cr[0], cr[1])}</g></g>`;
    const z = lerp(lerp(1.0, 1.06, clamp(t / at(2.4))), 1.17, io((t - at(2.4)) / 0.6));
    return { cam: camTo(z, 540, 1130, 540, 1130), els: [g, topShade(740, 0.5)] };
  },

  // 10. От первого лица: начальник крупно (370), палец к губам, другой рукой протягивает нам шлем; за ним справа та самая машина в закатном свете (как в сцене 1).
  question(t, T) {
    const dream = on(t, 2.0, 0.6), k = io(t / T);
    let g = sky('#3c4a78', '#e88a4a', '#ffd48a') + glow(800, 1050, 560, '#fff0b8', 0.85) + clouds(t, 700, '#ffb070', 0.5, 8, 12, 5) + par(lerp(20, -20, k), 0, mountains(1140, 170, '#7a5468', 5) + mountains(1170, 80, '#5a4058', 9)) + rect(-900, 1180, 2880, 1600, V('#6e6068', 0.12, 0.5));
    g += par(lerp(24, -24, k), 0, front(815, 1300, 0.98, { lamp: 0.1 + 0.9 * dream, empty: true }));
    const x = 345, y = 2020, s = 1.85, q = geo(x, y, s, BEEBE);
    const hush = handPath(t, [[0, [x - 150, q.sy + 400]], [at(0.3), [x - 12, q.headY + 146], { dur: 0.5 }]]);
    const give = handPath(t, [[0, [x + 220, q.sy + 330]], [at(1.95), [x + 330, q.sy + 262], { dur: 0.6 }]]);
    const helm = (hx, hy) => `<g transform="translate(${hx + 40} ${hy + 6}) scale(${1 + 0.22 * dream}) rotate(${wave(t, 0.3) * 3})"><path d="M-110,60 Q-128,-96 0,-104 Q128,-96 110,60 Q0,84 -110,60 Z" fill="${V('#1c2430', 0.35, 0.2)}" stroke="#0a0e14" stroke-width="5"/><path d="M-84,64 Q-88,-14 0,-18 Q88,-14 84,64 Q0,82 -84,64 Z" fill="#3a2c26"/><path d="M-78,-58 Q-40,-92 14,-90" stroke="#fff" stroke-width="9" opacity="0.35" fill="none" stroke-linecap="round"/>${txt(0, -36, 'KEN MILES', 27, '#f4ecd8', 1, 900, 1)}</g>`;
    const fing = (hx, hy) => `<path d="M${hx + 4},${hy - 14} L${hx + 12},${hy - 74}" stroke="${shade(BEEBE.skin, -0.35)}" stroke-width="29" stroke-linecap="round"/><path d="M${hx + 4},${hy - 14} L${hx + 12},${hy - 74}" stroke="${BEEBE.skin}" stroke-width="23" stroke-linecap="round"/>`;
    g += beebe(x, y, s, { look: 0.12, frown: lerp(0.2, 0.65, on(t, 0.5)), blink: blink(t, 2.3), nod: wave(t, 0.4) * 0.5, L: hush, LH: t > at(0.62) ? fing : null, R: give, RH: helm });
    return { cam: camTo(lerp(1.0, 1.1, k), 520, 1120, 540, 1120), els: [g, grade('#ffb060', 0.14), topShade(760, 0.55)] };
  },
};
function stars2(op) { reseed(3); let s = ''; for (let i = 0; i < 60; i++) s += `<circle cx="${rnd() * 1080}" cy="${rnd() * 950}" r="1.8" fill="#fff" opacity="${0.8 * op}"/>`; return s; }

run(shots);
