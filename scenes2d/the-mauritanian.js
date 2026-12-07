// «Мавританец» (The Mauritanian, 2021) — 9 сцен в 2D-векторе. Имя плана = set сцены в videos/the-mauritanian/script.json.
// Мавритания: ночная свадьба в шатре на берегу океана; Гуантанамо: бетон, колючая проволока, зной и белый свет.
// Палитра: тёплый янтарь и ржавчина (свадьба, закат) против холодного серо-зелёного (тюрьма).
// Мохаммед: смуглый, без бороды (лёгкая щетина), короткая тёмная стрижка, густые брови (примета во всех сценах); на свадьбе — голубое дараа,
//   в тюрьме — бежевая роба.
// Мама: цветная мелхфа (покрывало) терракотового цвета с узором.
// Нэнси: серебристое каре до подбородка и ярко-синий шарф (примета), серый твидовый жакет.
// Прокурор: форма морпеха цвета хаки, галстук, короткая светлая стрижка.
import { run, person, setProportions, V, R, grad, glow, rnd, reseed, shade, lerp, ease, clamp, wave } from './core.js';

const PROPS = { head: 0.64, legs: 1.35, torso: 1.15, slim: 0.84, hand: 0.72 };
setProportions(PROPS);

const MOH_BASE = { skin: '#b07a52', hair: '#16100c', iris: '#2a1a0e', beard: false, stubble: true, frown: 0.15 };
const MOH_WED = { ...MOH_BASE, shirt: '#8fbbe0', pants: '#8fbbe0', robe: '#8fbbe0', daraa: true };
const MOH_JAIL = { ...MOH_BASE, shirt: '#cdb894', pants: '#c2ac86', jail: true };
const MOM = { skin: '#a8714c', hair: '#1a120c', iris: '#2a1a0e', beard: false, frown: -0.2, shirt: '#b8452c', robe: '#b8452c', veil: '#c4512e', melhfa: true, worried: true };
const NANCY = { skin: '#f0d2c0', hair: '#dcdcd6', iris: '#4a6a8a', beard: false, frown: 0.25, shirt: '#6e6c6a', pants: '#3a3a3c', nancy: true };
const PROS = { skin: '#eac2a6', hair: '#8a6a48', iris: '#4a6a8a', beard: false, frown: 0.45, shirt: '#b49a6c', pants: '#8a7450', marine: true };
const COP = { skin: '#9a6644', hair: '#14100c', iris: '#2a1a0e', beard: false, frown: 0.5, shirt: '#5c6a42', pants: '#4a5636', cap: '#4a5636' };

const blink = (t, ph = 0) => ((t + ph) % 3.7) < 0.13;
const topShade = (h = 950, a = 0.6) => `<rect width="1080" height="${h}" fill="${grad([[0, '#000', a], [0.6, '#000', a * 0.4], [1, '#000', 0]])}"/>`;
const shadow = (x, y, rx = 160, op = 0.3) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.12}" fill="#000" opacity="${op}"/>`;
const grade = (c, op) => `<rect width="1080" height="1920" fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;
const pop = (dt) => { const f = dt * 30; return f <= 0 ? 0 : f < 6 ? lerp(0.2, 1.12, f / 6) : f < 10 ? lerp(1.12, 0.96, (f - 6) / 4) : f < 14 ? lerp(0.96, 1, (f - 10) / 4) : 1; };
const W_ = (s) => s + 4 / 30; // слово озвучки → секунда клипа (AUDIO_DELAY 4 кадра)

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
  const ey = headY + 2 * hs;
  let b = '', front = '';
  if (o.daraa) {
    // дараа: широкий голубой балахон, вышивка на груди золотой нитью
    b += `<path d="M${x - 44 * s},${top - 2 * s} L${x},${top + 60 * s} L${x + 44 * s},${top - 2 * s}" stroke="#e8c46a" stroke-width="${9 * s}" fill="none" stroke-linejoin="round"/>`;
    b += `<rect x="${x - 28 * s}" y="${top + 80 * s}" width="${56 * s}" height="${120 * s}" rx="${6 * s}" fill="none" stroke="#e8c46a" stroke-width="${4 * s}" opacity="0.8"/><path d="M${x - 18 * s},${top + 110 * s} l${18 * s},${-14 * s} l${18 * s},${14 * s} l${-18 * s},${14 * s} Z M${x - 18 * s},${top + 160 * s} l${18 * s},${-14 * s} l${18 * s},${14 * s} l${-18 * s},${14 * s} Z" fill="none" stroke="#e8c46a" stroke-width="${3 * s}"/>`;
    b += `<path d="M${x - 120 * s},${top + 40 * s} L${x - 150 * s},${ty + 40 * s} M${x + 120 * s},${top + 40 * s} L${x + 150 * s},${ty + 40 * s}" stroke="${shade('#8fbbe0', -0.15)}" stroke-width="${10 * s}" opacity="0.5"/>`;
  }
  if (o.jail) {
    // бежевая роба: V-вырез, нагрудный карман
    b += `<path d="M${x - 40 * s},${top - 4 * s} L${x},${top + 70 * s} L${x + 40 * s},${top - 4 * s}" stroke="${shade('#cdb894', -0.3)}" stroke-width="${5 * s}" fill="${shade(o.skin, -0.05)}"/>`;
    b += `<rect x="${x - 80 * s}" y="${top + 80 * s}" width="${46 * s}" height="${40 * s}" rx="${4 * s}" fill="none" stroke="${shade('#cdb894', -0.25)}" stroke-width="${3 * s}"/>`;
  }
  if (o.melhfa) {
    // мелхфа: узор из точек и ромбов по покрывалу
    reseed(31);
    for (let i = 0; i < 26; i++) b += `<circle cx="${x + (rnd() * 200 - 100) * s}" cy="${top + rnd() * (y - top) * 0.95}" r="${(4 + rnd() * 4) * s}" fill="#f2c86a" opacity="0.55"/>`;
    for (let i = 0; i < 6; i++) b += `<path d="M${x - 90 * s + i * 36 * s},${top + 160 * s} l${10 * s},${-14 * s} l${10 * s},${14 * s} l${-10 * s},${14 * s} Z" fill="#2a1a3a" opacity="0.5"/>`;
  }
  if (o.nancy) {
    // серый твидовый жакет, ярко-синий шарф
    b += `<path d="M${x - 66 * s},${top - 10 * s} L${x - 4 * s},${top + 150 * s} L${x - 30 * s},${top + 160 * s} L${x - 100 * s},${top + 40 * s} Z M${x + 66 * s},${top - 10 * s} L${x + 4 * s},${top + 150 * s} L${x + 30 * s},${top + 160 * s} L${x + 100 * s},${top + 40 * s} Z" fill="${V('#7c7a78', 0.15, 0.25)}"/>`;
    for (let k = 0; k < 9; k++) b += `<path d="M${x - 96 * s},${top + (30 + k * 26) * s} L${x + 96 * s},${top + (40 + k * 26) * s}" stroke="#5a5856" stroke-width="${2 * s}" opacity="0.4"/>`;
    b += `<path d="M${x - 70 * s},${top + 2 * s} Q${x},${top + 56 * s} ${x + 70 * s},${top + 2 * s} Q${x + 60 * s},${top - 26 * s} ${x},${top - 20 * s} Q${x - 60 * s},${top - 26 * s} ${x - 70 * s},${top + 2 * s} Z" fill="${V('#1f5fd8', 0.25, 0.25)}"/><path d="M${x + 18 * s},${top + 26 * s} L${x + 26 * s},${top + 200 * s} L${x + 62 * s},${top + 196 * s} L${x + 46 * s},${top + 22 * s} Z" fill="${V('#1a52c0', 0.2, 0.3)}"/>`;
    b += `<path d="M${x - 30 * s},${top + 20 * s} Q${x},${top + 46 * s} ${x + 30 * s},${top + 20 * s}" stroke="#2a9a9a" stroke-width="${7 * s}" fill="none" stroke-dasharray="${2 * s} ${8 * s}" stroke-linecap="round"/>`;
  }
  if (o.marine) {
    // форма хаки: галстук, погоны, нашивки, «крылья»
    b += `<path d="M${x - 34 * s},${top - 6 * s} L${x},${top + 40 * s} L${x + 34 * s},${top - 6 * s} Z" fill="#c8b084"/>`;
    b += `<path d="M${x - 10 * s},${top + 24 * s} L${x + 10 * s},${top + 24 * s} L${x + 14 * s},${top + 200 * s} L${x},${top + 220 * s} L${x - 14 * s},${top + 200 * s} Z" fill="${V('#7a6440', 0.15, 0.25)}"/>`;
    b += `<rect x="${x - 86 * s}" y="${top + 78 * s}" width="${54 * s}" height="${22 * s}" fill="#2a4a8a"/><rect x="${x - 86 * s}" y="${top + 78 * s}" width="${18 * s}" height="${22 * s}" fill="#c8302a"/><rect x="${x - 50 * s}" y="${top + 78 * s}" width="${18 * s}" height="${22 * s}" fill="#e8c040"/>`;
    b += `<path d="M${x + 34 * s},${top + 80 * s} q${24 * s},${-10 * s} ${50 * s},0 q${-24 * s},${6 * s} ${-50 * s},0" fill="#d8d8d0"/>`;
    b += [-1, 1].map((sd) => `<rect x="${x + sd * 78 * s - 22 * s}" y="${top + 2 * s}" width="${44 * s}" height="${14 * s}" rx="${4 * s}" fill="${shade('#b49a6c', -0.15)}"/>`).join('');
    b += [0, 1, 2].map((i) => `<circle cx="${x + 20 * s}" cy="${top + (120 + i * 50) * s}" r="${5 * s}" fill="#6a5434"/>`).join('');
  }
  if (o.nancy) {
    // серебристое каре до подбородка (поверх головы)
    front += `<path d="M${x - hr * 1.08},${headY + hr * 0.72} Q${x - hr * 1.28},${headY - hr * 0.3} ${x - hr * 0.7},${headY - hr * 1.02} Q${x},${headY - hr * 1.32} ${x + hr * 0.7},${headY - hr * 1.02} Q${x + hr * 1.28},${headY - hr * 0.3} ${x + hr * 1.08},${headY + hr * 0.72} Q${x + hr * 0.98},${headY + hr * 0.84} ${x + hr * 0.82},${headY + hr * 0.7} Q${x + hr * 0.92},${headY - hr * 0.2} ${x + hr * 0.2},${headY - hr * 0.62} Q${x - hr * 0.5},${headY - hr * 0.5} ${x - hr * 0.82},${headY + hr * 0.1} L${x - hr * 0.82},${headY + hr * 0.7} Q${x - hr * 0.98},${headY + hr * 0.84} ${x - hr * 1.08},${headY + hr * 0.72} Z" fill="${V(o.hair, 0.2, 0.25)}"/>`;
    front += `<path d="M${x - hr * 0.5},${headY - hr * 0.95} Q${x - hr * 1.05},${headY - hr * 0.3} ${x - hr * 0.98},${headY + hr * 0.55}" stroke="#fff" stroke-width="${hr * 0.05}" fill="none" opacity="0.35"/>`;
    front += `<path d="M${x - 20 * hs},${ey + 56 * hs} Q${x},${ey + 60 * hs} ${x + 20 * hs},${ey + 56 * hs}" stroke="#a8303a" stroke-width="${6 * hs}" fill="none" stroke-linecap="round"/>`;
  }
  if (o.marine) {
    // короткая светлая стрижка, пробор
    front += `<path d="M${x - hr * 0.92},${headY - hr * 0.2} Q${x - hr * 0.9},${headY - hr * 1.12} ${x},${headY - hr * 1.08} Q${x + hr * 0.9},${headY - hr * 1.12} ${x + hr * 0.92},${headY - hr * 0.2} Q${x + hr * 0.7},${headY - hr * 0.62} ${x - hr * 0.3},${headY - hr * 0.7} Q${x - hr * 0.7},${headY - hr * 0.6} ${x - hr * 0.92},${headY - hr * 0.2} Z" fill="${V(o.hair, 0.2, 0.2)}"/>`;
  }
  if (o.daraa || o.jail) {
    front += `<path d="M${x - hr * 0.95},${headY - hr * 0.28} Q${x - hr * 0.98},${headY - hr * 1.02} ${x},${headY - hr * 1.06} Q${x + hr * 0.98},${headY - hr * 1.02} ${x + hr * 0.95},${headY - hr * 0.28} Q${x + hr * 0.86},${headY - hr * 0.7} ${x + hr * 0.3},${headY - hr * 0.76} Q${x - hr * 0.4},${headY - hr * 0.8} ${x - hr * 0.95},${headY - hr * 0.28} Z" fill="${o.hair}"/>`;
    for (let i = -3; i <= 3; i++) front += `<path d="M${x + i * hr * 0.22},${headY - hr * 1.0 + Math.abs(i) * hr * 0.03} l${hr * 0.08},${hr * 0.16}" stroke="#3a2a20" stroke-width="${3 * hs}" opacity="0.7"/>`;
  }
  if (o.stubble) front += `<path d="M${x - hr * 0.82},${headY + hr * 0.15} Q${x - hr * 0.78},${headY + hr * 0.95} ${x},${headY + hr * 0.98} Q${x + hr * 0.78},${headY + hr * 0.95} ${x + hr * 0.82},${headY + hr * 0.15} Q${x + hr * 0.5},${headY + hr * 0.62} ${x},${headY + hr * 0.64} Q${x - hr * 0.5},${headY + hr * 0.62} ${x - hr * 0.82},${headY + hr * 0.15} Z" fill="#2a1a10" opacity="0.22"/>`;
  if (o.melhfa) front += `<path d="M${x - hr * 0.9},${headY - hr * 0.62} Q${x},${headY - hr * 0.78} ${x + hr * 0.9},${headY - hr * 0.62}" stroke="#f2c86a" stroke-width="${6 * hs}" fill="none" opacity="0.7"/>`;
  if (o.smileM) front += `<path d="M${x - 26 * hs},${ey + 54 * hs} Q${x},${ey + 70 * hs} ${x + 26 * hs},${ey + 54 * hs}" stroke="#f4ece0" stroke-width="${6 * hs}" fill="none" stroke-linecap="round"/>`;
  return { b, front };
}
function figure(x, y, s, o) {
  const { b, front } = dress(x, y, s, o);
  const body = person(x, y, s, { ...o, overlay: b, beard: o.beard });
  const tr = [o.lean ? `rotate(${o.lean} ${x} ${y})` : '', o.rot ? `rotate(${o.rot} ${o.rx ?? x} ${o.ry ?? y})` : ''].filter(Boolean).join(' ');
  return `${body}<g filter="url(#soft)"${tr ? ` transform="${tr}"` : ''}>${front}</g>`;
}
const moh = (x, y, s, o = {}) => figure(x, y, s, { ...(o.wed ? MOH_WED : MOH_JAIL), ...o });
const mom = (x, y, s, o = {}) => figure(x, y, s, { ...MOM, ...o });
const nancy = (x, y, s, o = {}) => figure(x, y, s, { ...NANCY, ...o });
const pros = (x, y, s, o = {}) => figure(x, y, s, { ...PROS, ...o });
const cop = (x, y, s, o = {}) => figure(x, y, s, { ...COP, ...o });

// ---------- окружение ----------
function nightSky(t, c0 = '#05081a', c1 = '#141c3a', c2 = '#2a2440') {
  reseed(17);
  let g = `<rect width="1080" height="1920" fill="${grad([[0, c0], [0.5, c1], [1, c2]])}"/>`;
  for (let i = 0; i < 90; i++) g += `<circle cx="${rnd() * 1080}" cy="${rnd() * 1000}" r="${rnd() < 0.1 ? 2.4 : 1.2}" fill="#fff" opacity="${(0.3 + rnd() * 0.5) * (0.7 + 0.3 * wave(t, 0.3 + rnd(), rnd() * 6))}"/>`;
  return g;
}
function ocean(t, y0, y1, c = '#0e1c34', hi = '#6a8ac8', moonX = 780) {
  let g = `<rect y="${y0}" width="1080" height="${y1 - y0}" fill="${grad([[0, shade(c, 0.15)], [1, shade(c, -0.2)]])}"/>`;
  for (let i = 0; i < 12; i++) { const yy = y0 + 12 + i * (y1 - y0) / 12, ph = (t * 40 * (1 + i * 0.1)) % 160; g += `<path d="M${-160 + ph},${yy} q40,-8 80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0" stroke="${hi}" stroke-width="${2 + i * 0.3}" fill="none" opacity="${0.12 + i * 0.015}"/>`; }
  for (let i = 0; i < 10; i++) g += `<rect x="${moonX - 60 + wave(t, 0.4, i) * 30 - i * 4}" y="${y0 + 8 + i * (y1 - y0) / 10}" width="${120 + i * 8}" height="5" rx="2.5" fill="#fff4d8" opacity="${0.35 - i * 0.025}"/>`;
  return g;
}
function moon(x, y, r = 46) { return glow(x, y, r * 6, '#ffe8c0', 0.45) + `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff6e2"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.2}" r="${r * 0.2}" fill="#efe2c8"/>`; }
// шатёр-хайма: тёмные полосы ткани, столбы, свет изнутри
function tent(x, y, w, h, t, lit = 1, flap = 0) {
  let g = `<path d="M${x - w / 2},${y} L${x - w / 2 + 30},${y - h * 0.62} Q${x - w * 0.25},${y - h} ${x},${y - h * 0.94} Q${x + w * 0.25},${y - h} ${x + w / 2 - 30},${y - h * 0.62} L${x + w / 2},${y} Z" fill="${V('#5a3a26', 0.2, 0.3)}"/>`;
  for (let i = 1; i < 9; i++) { const sx = x - w / 2 + 30 + i * (w - 60) / 9; g += `<path d="M${sx},${y - h * 0.62 - (1 - Math.abs(i - 4.5) / 4.5) * h * 0.34} L${sx + (i - 4.5) * 4},${y}" stroke="${i % 2 ? '#7a4e30' : '#3a2416'}" stroke-width="16" opacity="0.6"/>`; }
  g += `<path d="M${x - w * 0.34},${y} L${x - w * 0.3},${y - h * 0.5} L${x + w * 0.3},${y - h * 0.5} L${x + w * 0.34},${y} Z" fill="${grad([[0, '#ffb860', 0.9 * lit], [1, '#ff8a2a', 0.75 * lit]])}"/>`;
  if (lit > 0.3) g += `<path d="M${x - w * 0.3},${y - h * 0.5} Q${x - w * 0.2 + flap * 20},${y - h * 0.32} ${x - w * 0.26 + flap * 30},${y - h * 0.08}" stroke="#4a2c1a" stroke-width="22" fill="none"/>`;
  if (lit > 0.3) g += `<path d="M${x + w * 0.3},${y - h * 0.5} Q${x + w * 0.2 - flap * 20},${y - h * 0.32} ${x + w * 0.26 - flap * 30},${y - h * 0.08}" stroke="#4a2c1a" stroke-width="22" fill="none"/>`;
  g += [x - w / 2 + 30, x, x + w / 2 - 30].map((px) => `<rect x="${px - 6}" y="${y - h * 0.94}" width="12" height="${h * 0.94}" fill="#2a1a10"/>`).join('');
  return glow(x, y - h * 0.3, w * 0.7, '#ffa040', 0.35 * lit) + `<g filter="url(#soft)">${g}</g>`;
}
function lanterns(t, x0, y0, x1, y1, sag, n, sd = 5) {
  let g = `<path d="M${x0},${y0} Q${(x0 + x1) / 2},${(y0 + y1) / 2 + sag} ${x1},${y1}" stroke="#2a1a10" stroke-width="3" fill="none"/>`;
  for (let i = 1; i < n; i++) {
    const k = i / n, bx = (1 - k) * (1 - k) * x0 + 2 * k * (1 - k) * (x0 + x1) / 2 + k * k * x1, by = (1 - k) * (1 - k) * y0 + 2 * k * (1 - k) * ((y0 + y1) / 2 + sag) + k * k * y1;
    const c = ['#ffd27a', '#ff9a4a', '#ffe8a8', '#ff7a5a'][(i + sd) % 4];
    g += glow(bx, by + 10, 34, c, 0.6 * (0.8 + 0.2 * wave(t, 1.2, i))) + `<circle cx="${bx}" cy="${by + 10}" r="8" fill="${c}"/>`;
  }
  return g;
}
function dancers(t, y, n, sd = 3, s = 0.38) {
  reseed(sd);
  let g = '';
  for (let i = 0; i < n; i++) {
    const x = 120 + i * (840 / (n - 1)) + rnd() * 40, ph = rnd() * 6, cols = ['#2a1a10', '#3a2416', '#1e1410'];
    const yy = y + wave(t, 1.6, ph) * 6;
    g += `<g opacity="0.92"><path d="M${x - 30 * s * 3},${yy} L${x - 22 * s * 3},${yy - 160 * s * 3} L${x + 22 * s * 3},${yy - 160 * s * 3} L${x + 30 * s * 3},${yy} Z" fill="${cols[i % 3]}"/><circle cx="${x}" cy="${yy - 190 * s * 3}" r="${30 * s * 3}" fill="${cols[i % 3]}"/><path d="M${x - 20 * s * 3},${yy - 140 * s * 3} L${x - 60 * s * 3 + wave(t, 1.6, ph) * 20},${yy - 230 * s * 3}" stroke="${cols[i % 3]}" stroke-width="${16 * s * 3}" stroke-linecap="round"/><path d="M${x + 20 * s * 3},${yy - 140 * s * 3} L${x + 60 * s * 3 - wave(t, 1.6, ph + 1) * 20},${yy - 230 * s * 3}" stroke="${cols[i % 3]}" stroke-width="${16 * s * 3}" stroke-linecap="round"/></g>`;
  }
  return g;
}
// полицейский джип с мигалкой; lights — фары, flash — мигалка
function jeep(x, y, s, t, lights = 1, flash = 1, flip = false) {
  const blue = (t * 4) % 1 < 0.5;
  const tr = `translate(${x} ${y}) scale(${flip ? -s : s} ${s})`;
  return `<g transform="${tr}" filter="url(#soft)">${lights ? `<path d="M290,-70 L1100,-220 L1100,90 Z" fill="${grad([[0, '#fff4d0', 0.55], [1, '#fff4d0', 0]], false)}"/>` : ''}<path d="M-250,-20 L-250,-170 Q-250,-200 -210,-200 L110,-200 Q150,-200 170,-160 L210,-100 L280,-90 Q300,-80 298,-20 Z" fill="${V('#d8d2c2', 0.2, 0.3)}"/><rect x="-250" y="-120" width="548" height="22" fill="#2a5a3a"/><path d="M-210,-185 L-60,-185 L-60,-115 L-210,-115 Z M-40,-185 L100,-185 Q130,-185 160,-120 L-40,-115 Z" fill="#2a3446" opacity="0.9"/><rect x="-260" y="-40" width="568" height="22" fill="#141414"/><circle cx="-150" cy="-10" r="50" fill="#0c0c0c"/><circle cx="-150" cy="-10" r="22" fill="#5a5a5a"/><circle cx="180" cy="-10" r="50" fill="#0c0c0c"/><circle cx="180" cy="-10" r="22" fill="#5a5a5a"/><rect x="270" y="-84" width="28" height="18" rx="5" fill="#fff6d8"/><rect x="-120" y="-222" width="150" height="24" rx="8" fill="#1a1a1a"/><rect x="-116" y="-219" width="68" height="18" rx="6" fill="${blue && flash ? '#4a8aff' : '#1a2a5a'}"/><rect x="-42" y="-219" width="68" height="18" rx="6" fill="${!blue && flash ? '#ff3a3a' : '#5a1a1a'}"/>${flash ? glow(blue ? -82 : -8, -210, 160, blue ? '#4a8aff' : '#ff3a3a', 0.7) : ''}</g>`;
}
// забор с колючей проволокой: стойки, сетка, спирали сверху
function fence(x0, x1, yb, h, sd = 2, op = 1) {
  let g = `<g opacity="${op}">`;
  for (let x = x0; x <= x1; x += 120) g += `<rect x="${x - 5}" y="${yb - h}" width="10" height="${h}" fill="#5a5e60"/>`;
  g += `<rect x="${x0}" y="${yb - h + 20}" width="${x1 - x0}" height="${h - 20}" fill="url(#mesh)" opacity="0.7"/>`;
  for (let x = x0; x < x1; x += 34) g += `<ellipse cx="${x}" cy="${yb - h - 12}" rx="22" ry="18" fill="none" stroke="#8a9094" stroke-width="3"/>`;
  return g + '</g>';
}
const MESH = `<pattern id="mesh" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0,0 L0,26 M0,0 L26,0" stroke="#9aa2a6" stroke-width="2.2" fill="none"/></pattern>`;
function tower(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#soft)"><path d="M-60,0 L-40,-320 M60,0 L40,-320 M-55,-80 L50,-160 M55,-80 L-50,-160 M-48,-200 L44,-270 M48,-200 L-44,-270" stroke="#4a4e50" stroke-width="10"/><rect x="-80" y="-420" width="160" height="110" fill="${V('#7a7e78', 0.15, 0.3)}"/><rect x="-66" y="-400" width="132" height="50" fill="#1a2024"/><path d="M-100,-420 L0,-470 L100,-420 Z" fill="#4a4e50"/></g>`;
}
function usFlag(x, y, s, t) {
  let st = '';
  for (let i = 0; i < 7; i++) st += `<path d="M0,${i * 16} q40,${wave(t, 0.8, i * 0.3) * 6} 80,0 t80,0" stroke="#c8302a" stroke-width="8" fill="none"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-6" y="0" width="6" height="320" fill="#8a8a8a"/><rect x="0" y="-4" width="160" height="110" fill="#f2f2f2"/>${st}<rect x="0" y="-4" width="66" height="58" fill="#2a3a7a"/></g>`;
}
function camp(y, sc = 1) {
  // блоки лагеря: длинные бараки с жестяными крышами в ряд
  let g = '';
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) {
    const bx = 60 + i * 170 + r * 40, by = y + r * 90 * sc, w = 140 * sc;
    g += `<path d="M${bx},${by} L${bx + w},${by} L${bx + w + 16},${by - 26 * sc} L${bx + 16},${by - 26 * sc} Z" fill="#c8ccc6"/><rect x="${bx}" y="${by}" width="${w}" height="${44 * sc}" fill="${shade('#8a8e84', -r * 0.06)}"/>`;
  }
  return g;
}
function table(x, y, w, d = 60, c = '#8a9094') {
  return `<g filter="url(#soft)"><path d="M${x - w / 2},${y} L${x + w / 2},${y} L${x + w / 2 + 30},${y + d} L${x - w / 2 - 30},${y + d} Z" fill="${V(c, 0.25, 0.15)}"/><rect x="${x - w / 2 - 30}" y="${y + d}" width="${w + 60}" height="18" fill="${shade(c, -0.3)}"/><rect x="${x - w / 2 - 20}" y="${y + d + 18}" width="14" height="420" fill="${shade(c, -0.35)}"/><rect x="${x + w / 2 + 6}" y="${y + d + 18}" width="14" height="420" fill="${shade(c, -0.35)}"/></g>`;
}
function chair(x, y, s, c = '#3a3e42') {
  return `<g filter="url(#soft)"><rect x="${x - 110 * s}" y="${y - 10 * s}" width="${220 * s}" height="${26 * s}" rx="${6 * s}" fill="${V(c, 0.2, 0.2)}"/><rect x="${x - 100 * s}" y="${y + 16 * s}" width="${12 * s}" height="${200 * s}" fill="${shade(c, -0.2)}"/><rect x="${x + 88 * s}" y="${y + 16 * s}" width="${12 * s}" height="${200 * s}" fill="${shade(c, -0.2)}"/></g>`;
}
function lamp(x, y, t, sway = 1) {
  const a = wave(t, 0.25) * 4 * sway;
  return `<g transform="rotate(${a} ${x} 0)"><path d="M${x},0 L${x},${y - 40}" stroke="#1a1a1a" stroke-width="4"/><path d="M${x - 90},${y + 20} L${x - 30},${y - 40} L${x + 30},${y - 40} L${x + 90},${y + 20} Z" fill="#2a2e2a"/><ellipse cx="${x}" cy="${y + 20}" rx="90" ry="14" fill="#fff6d0"/><path d="M${x - 90},${y + 20} L${x - 420},${y + 1300} L${x + 420},${y + 1300} L${x + 90},${y + 20} Z" fill="${grad([[0, '#fff2c0', 0.35], [1, '#fff2c0', 0]])}"/></g>`;
}
function tallies(x, y, n, s = 1) {
  let g = '';
  for (let i = 0; i < n; i++) {
    const grp = Math.floor(i / 5), j = i % 5, gx = x + (grp % 6) * 74 * s, gy = y + Math.floor(grp / 6) * 92 * s;
    g += j < 4 ? `<path d="M${gx + j * 13 * s},${gy} L${gx + j * 13 * s + 3 * s},${gy + 62 * s}" stroke="#20201c" stroke-width="${5 * s}" stroke-linecap="round" opacity="0.75"/>` : `<path d="M${gx - 6 * s},${gy + 50 * s} L${gx + 50 * s},${gy + 12 * s}" stroke="#20201c" stroke-width="${5 * s}" stroke-linecap="round" opacity="0.75"/>`;
  }
  return g;
}
function chain(x0, y0, x1, y1, sag = 40, n = 12) {
  let g = '';
  for (let i = 0; i <= n; i++) { const k = i / n, x = lerp(x0, x1, k), y = lerp(y0, y1, k) + Math.sin(k * Math.PI) * sag; g += `<ellipse cx="${x}" cy="${y}" rx="${i % 2 ? 9 : 5}" ry="${i % 2 ? 5 : 9}" fill="none" stroke="#9aa0a4" stroke-width="4"/>`; }
  return g;
}
function cinderWall(c = '#8e968a', y1 = 1500) {
  let g = `<rect width="1080" height="${y1}" fill="${V(c, 0.05, 0.25)}"/>`;
  for (let r = 0; r * 80 < y1; r++) { g += `<path d="M0,${r * 80} L1080,${r * 80}" stroke="${shade(c, -0.15)}" stroke-width="3"/>`; for (let i = 0; i < 7; i++) g += `<path d="M${(i * 180 + (r % 2) * 90)},${r * 80} L${(i * 180 + (r % 2) * 90)},${r * 80 + 80}" stroke="${shade(c, -0.15)}" stroke-width="3"/>`; }
  return g;
}
// лист письма с рукописными строками
function letterLines(x, y, w, n, lh, t0, t) {
  reseed(23);
  let g = '';
  for (let i = 0; i < n; i++) {
    const ly = y + i * lh, len = w * (0.7 + rnd() * 0.28);
    let d = `M${x},${ly}`;
    for (let k = 0; k < len; k += 18) d += ` q6,${-10 - rnd() * 8} 9,0 t9,0`;
    g += `<path d="${d}" stroke="#1e2a5a" stroke-width="3" fill="none" opacity="0.85"/>`;
  }
  return g;
}

// кисти на столе (у сидящего за столом): свои кисти поверх столешницы, у основной фигуры кисти скрыты (hand ~0)
function handsOn(x, y, s, skin, cuffs = false, spread = 70) {
  let g = '';
  if (cuffs) g += `<path d="M${x - spread * s + 20 * s},${y} L${x + spread * s - 20 * s},${y}" stroke="#a8aeb2" stroke-width="${5 * s}" stroke-dasharray="${8 * s} ${4 * s}"/>`;
  [-1, 1].forEach((sd) => {
    g += `<ellipse cx="${x + sd * spread * s}" cy="${y}" rx="${30 * s}" ry="${22 * s}" fill="${R(skin)}"/>`;
    if (cuffs) g += `<rect x="${x + sd * spread * s - (sd > 0 ? 44 : -14) * s - 15 * s}" y="${y - 20 * s}" width="${14 * s}" height="${40 * s}" rx="${4 * s}" fill="#b8bec2" stroke="#6a7074" stroke-width="${2 * s}"/>`;
  });
  return `<g filter="url(#soft)">${g}</g>`;
}
// затылок с серебристым каре (Нэнси со спины): шея, плечи жакета, синий шарф
function nancyBack(x, y, s, body = true) {
  const r = 100 * s;
  let g = !body ? '' : `<path d="M${x - 260 * s},${y + 600 * s} L${x - 230 * s},${y + 180 * s} Q${x},${y + 110 * s} ${x + 230 * s},${y + 180 * s} L${x + 260 * s},${y + 600 * s} Z" fill="${V('#6e6c6a', 0.15, 0.3)}"/>`;
  if (body) for (let k = 0; k < 8; k++) g += `<path d="M${x - 240 * s},${y + (200 + k * 50) * s} L${x + 240 * s},${y + (210 + k * 50) * s}" stroke="#5a5856" stroke-width="${2 * s}" opacity="0.35"/>`;
  g += `<rect x="${x - 40 * s}" y="${y + 40 * s}" width="${80 * s}" height="${110 * s}" fill="${shade('#f0d2c0', -0.12)}"/>`;
  g += `<path d="M${x - 120 * s},${y + 150 * s} Q${x},${y + 110 * s} ${x + 120 * s},${y + 150 * s} L${x + 116 * s},${y + 200 * s} Q${x},${y + 170 * s} ${x - 116 * s},${y + 200 * s} Z" fill="${V('#1f5fd8', 0.25, 0.25)}"/>`;
  g += `<path d="M${x - r * 1.02},${y + r * 0.7} Q${x - r * 1.18},${y - r * 0.6} ${x - r * 0.6},${y - r * 1.05} Q${x},${y - r * 1.3} ${x + r * 0.6},${y - r * 1.05} Q${x + r * 1.18},${y - r * 0.6} ${x + r * 1.02},${y + r * 0.7} Q${x + r * 1.1},${y + r * 0.92} ${x + r * 0.9},${y + r * 0.9} Q${x},${y + r * 0.78} ${x - r * 0.9},${y + r * 0.9} Q${x - r * 1.1},${y + r * 0.92} ${x - r * 1.02},${y + r * 0.7} Z" fill="${V('#dcdcd6', 0.22, 0.3)}"/>`;
  for (let k = -3; k <= 3; k++) g += `<path d="M${x + k * r * 0.24},${y - r * 1.15 + Math.abs(k) * r * 0.08} Q${x + k * r * 0.34},${y} ${x + k * r * 0.3},${y + r * 0.8}" stroke="#b8b8b0" stroke-width="${3 * s}" fill="none" opacity="0.6"/>`;
  g += `<path d="M${x - r * 0.4},${y - r * 1.0} Q${x - r * 0.9},${y - r * 0.5} ${x - r * 0.9},${y + r * 0.4}" stroke="#fff" stroke-width="${6 * s}" fill="none" opacity="0.35"/>`;
  return `<g filter="url(#soft)">${g}</g>`;
}
// мама со спины, лицом к океану: мелхфа на голове и плечах, хвост покрывала треплет ветер
function momBack(x, y, s, t) {
  const wv = wave(t, 0.7) * 22 * s;
  let g = `<path d="M${x - 100 * s},${y - 470 * s} Q${x - 150 * s},${y - 200 * s} ${x - 135 * s},${y} Q${x},${y + 18 * s} ${x + 135 * s},${y} Q${x + 150 * s},${y - 200 * s} ${x + 100 * s},${y - 470 * s} Z" fill="${V('#b8452c', 0.12, 0.3)}"/>`;
  reseed(31);
  for (let i = 0; i < 34; i++) g += `<circle cx="${x + (rnd() * 240 - 120) * s}" cy="${y - rnd() * 460 * s}" r="${(4 + rnd() * 4) * s}" fill="#f2c86a" opacity="0.5"/>`;
  g += [...Array(5)].map((_, i) => `<path d="M${x - 80 * s + i * 40 * s},${y - 300 * s} l${10 * s},${-14 * s} l${10 * s},${14 * s} l${-10 * s},${14 * s} Z" fill="#2a1a3a" opacity="0.45"/>`).join('');
  // мелхфа: с головы на плечи накидкой, конец полощется на ветру
  g += `<path d="M${x + 80 * s},${y - 560 * s} Q${x + 190 * s},${y - 560 * s + wv} ${x + 290 * s},${y - 500 * s - wv} Q${x + 200 * s},${y - 470 * s + wv * 0.4} ${x + 96 * s},${y - 470 * s} Z" fill="${V('#c4512e', 0.2, 0.25)}"/>`;
  g += `<path d="M${x - 56 * s},${y - 660 * s} Q${x - 130 * s},${y - 560 * s} ${x - 128 * s},${y - 420 * s} Q${x},${y - 395 * s} ${x + 128 * s},${y - 420 * s} Q${x + 130 * s},${y - 560 * s} ${x + 56 * s},${y - 660 * s} Z" fill="${V('#c4512e', 0.18, 0.3)}"/>`;
  g += `<ellipse cx="${x}" cy="${y - 650 * s}" rx="${66 * s}" ry="${76 * s}" fill="${V('#c4512e', 0.22, 0.3)}"/><path d="M${x - 52 * s},${y - 700 * s} Q${x},${y - 722 * s} ${x + 52 * s},${y - 700 * s}" stroke="#f2c86a" stroke-width="${5 * s}" fill="none" opacity="0.6"/>`;
  g += `<path d="M${x - 120 * s},${y - 430 * s} Q${x},${y - 410 * s} ${x + 120 * s},${y - 430 * s}" stroke="#f2c86a" stroke-width="${5 * s}" fill="none" opacity="0.5"/>`;
  return `<g filter="url(#soft)">${g}</g>`;
}

// ---------- фото-стикеры ----------
const IMG = {};
for (const [k, f] of [['moh', 'still14-cut.png']]) {
  try {
    const b = await (await fetch(`/public/assets/the-mauritanian/${f}`)).blob();
    IMG[k] = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
  } catch { IMG[k] = ''; }
}
const STICKER_FILTER = `<filter id="stk" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="10" result="dil"/><feFlood flood-color="#ffffff"/><feComposite in2="dil" operator="in" result="outline"/><feGaussianBlur in="dil" stdDeviation="12" result="blur"/><feOffset in="blur" dx="8" dy="16" result="sh"/><feFlood flood-color="#000" flood-opacity="0.55"/><feComposite in2="sh" operator="in" result="shadow"/><feMerge><feMergeNode in="shadow"/><feMergeNode in="outline"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
function sticker(s, t, i) {
  const dt = t - s.at;
  if (dt < 0 || !IMG[s.k]) return '';
  let sc = pop(dt);
  if (s.out != null && t > s.out) sc *= 1 - ease(clamp((t - s.out) / 0.3));
  if (sc <= 0.01) return '';
  const wob = wave(t, 0.35, i * 2) * 2.4, bob = wave(t, 0.25, i * 1.3) * 7;
  return `<defs>${STICKER_FILTER}</defs><g transform="translate(${s.x} ${s.y + bob}) rotate(${s.tilt + wob}) scale(${sc})" opacity="${clamp(dt * 10)}"><image href="${IMG[s.k]}" x="${-s.w / 2}" y="${-s.h / 2}" width="${s.w}" height="${s.h}" preserveAspectRatio="xMidYMid meet" filter="url(#stk)"/></g>`;
}

// ---------- сцены ----------
const shots = {
  // 1. Хук. Схема (от дальнего к ближнему): ночное небо с луной (y 0–1000) → океан (горизонт y=1060, до 1300) →
  // песок (y≥1300) → шатёр-хайма по центру (низ y=1420, ширина 760) со светом изнутри, гирлянды фонариков →
  // силуэты танцующих гостей у шатра (y=1420) → джип полиции въезжает справа с фарами и мигалкой на «подъезжает» (y=1560) →
  // Мохаммед крупно слева внизу (голова ≈ y 1150), в голубом дараа: с t=0 улыбается и хлопает, на «полиция» оборачивается к джипу, улыбка гаснет.
  // Камера с первого кадра наезжает.
  wedding(t, T) {
    const k = ease(t / T), arrive = ease(clamp((t - W_(1.87)) / 1.0)), turn = t > W_(2.4);
    return {
      cam: { z: lerp(1.04, 1.16, k), x: lerp(20, -30, k), y: lerp(0, -40, k) },
      els: [
        nightSky(t, '#04061a', '#141a3e', '#3a2a3a'),
        moon(800, 520, 44),
        ocean(t, 1060, 1320, '#0e1c34', '#6a8ac8', 800),
        `<rect y="1300" width="1080" height="620" fill="${V('#c8a272', 0.05, 0.4)}"/>`,
        ...[...Array(8)].map((_, i) => `<path d="M${i * 150 - 40},${1340 + (i % 3) * 30} q60,-10 120,0" stroke="#a88050" stroke-width="3" fill="none" opacity="0.4"/>`),
        tent(470, 1420, 760, 520, t, 1, wave(t, 0.6) * 0.5),
        lanterns(t, 60, 980, 900, 960, 90, 12, 1),
        lanterns(t, 120, 1060, 1040, 1080, 70, 10, 3),
        dancers(t, 1420, 9, 3, 0.36),
        `<g opacity="${clamp(arrive * 1.5)}">${jeep(lerp(1500, 860, arrive), 1580, 0.62, t, 1, 1, true)}</g>`,
        arrive > 0.6 ? cop(lerp(1060, 940, ease((arrive - 0.6) / 0.4)), 1600, 0.5, { arms: 'down', blink: blink(t, 0.2) }) : '',
        turn ? `<rect width="1080" height="1920" fill="#4a8aff" opacity="${0.06 + 0.06 * ((t * 4) % 1 < 0.5)}"/>` : '',
        shadow(330, 2280, 220, 0.4),
        moh(330, 2360, 1.75, { wed: true, arms: turn ? 'down' : 'hold', look: turn ? 0.9 : -0.2, smileM: !turn, frown: turn ? -0.35 : -0.05, worried: turn, nod: turn ? 0 : wave(t, 1.6) * 0.8, blink: blink(t, 0.7) }),
        grade('#ff9a4a', 0.16),
        topShade(950, 0.55),
      ],
    };
  },

  // 2. (а) Крупно у джипа ночью: синие отблески мигалки; мама в мелхфе слева, Мохаммед справа держит её руки и улыбается
  // («обещает маме скоро вернуться»), джип за ними. (б) на «оказывается» растворение: Гуантанамо сверху днём — синее море,
  // бараки с белыми крышами, заборы с колючей проволокой, вышка, флаг. Стикер Рахима — на «Гуантанамо», справа (героев в кадре нет).
  mother(t, T) {
    const cut = W_(1.93), mixB = ease(clamp((t - cut) / 0.5)), k = ease(t / T), flash = (t * 4) % 1 < 0.5;
    const A = [
      nightSky(t, '#03050f', '#0c1430', '#1a1a2a'),
      jeep(600, 1420, 1.15, t, 0, 1, false),
      `<rect y="1420" width="1080" height="500" fill="${V('#8a7050', 0.05, 0.4)}"/>`,
      `<rect width="1080" height="1920" fill="${flash ? '#4a8aff' : '#ff3a3a'}" opacity="0.08"/>`,
      shadow(300, 2320, 240, 0.4), shadow(790, 2320, 240, 0.4),
      mom(290, 2400, 1.9, { arms: 'down', hideArm: 1, look: 0.8, lookUp: 0.3, blink: blink(t, 0.4) }),
      moh(800, 2400, 1.95, { wed: true, arms: 'down', hideArm: -1, look: -0.8, smileM: t > W_(0.57), frown: -0.15, blink: blink(t, 1.1) }),
      // их руки тянутся друг к другу и сцеплены посередине (свои рукава, штатные руки этой стороны скрыты)
      (() => { const hy = 1730; return `<g filter="url(#soft)"><path d="M${290 + 108 * 1.9 * 0.84},${2400 - 1.9 * 210 * 1.35 - 1.9 * 210 * 1.15 + 46 * 1.9} Q${470},${hy + 60} ${528},${hy}" stroke="${V('#b8452c', 0.25, 0.2)}" stroke-width="${60 * 1.9 * 0.84}" fill="none" stroke-linecap="round"/><path d="M${800 - 108 * 1.95 * 0.84},${2400 - 1.95 * 210 * 1.35 - 1.95 * 210 * 1.15 + 46 * 1.95} Q${620},${hy + 70} ${566},${hy + 8}" stroke="${V('#8fbbe0', 0.25, 0.2)}" stroke-width="${60 * 1.95 * 0.84}" fill="none" stroke-linecap="round"/><circle cx="530" cy="${hy}" r="36" fill="${R('#a8714c')}"/><circle cx="562" cy="${hy + 10}" r="38" fill="${R('#b07a52')}"/></g>`; })(),
      grade('#4a6aff', 0.12),
    ].join('');
    const pz = lerp(1.0, 1.12, ease(clamp((t - cut) / 3)));
    const B = [
      `<rect width="1080" height="1920" fill="${grad([[0, '#9ac8e8'], [0.35, '#d8e8f0'], [0.36, '#2a78b8'], [0.55, '#4a98c8'], [0.56, '#c8b48a'], [1, '#a8946a']])}"/>`,
      `<g transform="translate(540 1300) scale(${pz}) translate(-540 -1300)">`,
      ...[...Array(6)].map((_, i) => `<path d="M${i * 200 - 60},${720 + i * 30} q50,-8 100,0" stroke="#fff" stroke-width="3" fill="none" opacity="0.5"/>`),
      camp(1210, 1),
      fence(0, 1080, 1170, 120, 2), fence(0, 1080, 1560, 150, 3),
      tower(160, 1180, 0.75), tower(940, 1240, 0.85),
      usFlag(560, 900, 0.9, t),
      `<rect y="1560" width="1080" height="360" fill="${V('#b8a47a', 0.05, 0.3)}"/>`,
      `</g>`,
      sticker({ k: 'moh', x: 700, y: 1330, w: 520, h: 522, at: W_(3.83), tilt: 4 }, t, 0),
      grade('#ffd8a0', 0.14),
    ].join('');
    return {
      cam: { z: lerp(1.05, 1.0, k) },
      els: [`<defs>${MESH}</defs>`, `<g opacity="${1 - mixB}">${A}</g>`, `<g opacity="${mixB}">${B}</g>`, topShade(900, 0.55)],
    };
  },

  // 3. Допросная. Схема: стена из шлакоблоков (y 0–1500) → слева на стене копятся чёрточки-дни (x 90–520, y 980–1300) →
  // пол (y≥1500), кольцо в полу → металлический стол по центру (верх y=1380) → Мохаммед сидит за столом лицом к нам
  // (сиденье y=1560, ноги видны под столом, цепь от щиколоток к кольцу) → лампа сверху качается →
  // следователь — тёмный силуэт со спины справа на переднем плане. На «обвиняют» он наклоняется вперёд.
  interrogation(t, T) {
    const k = ease(t / T), n = Math.floor(lerp(3, 58, ease(clamp((t - W_(0.53)) / 2.6)))), press = ease(clamp((t - W_(3.87)) / 0.4));
    return {
      cam: { z: lerp(1.0, 1.1, k), x: lerp(-20, 20, k) },
      els: [
        `<defs>${MESH}</defs>`,
        cinderWall('#7e887c', 1500),
        `<rect width="1080" height="1500" fill="#0a120e" opacity="0.45"/>`,
        tallies(90, 1000, n, 0.95),
        `<rect y="1500" width="1080" height="420" fill="${V('#5a605a', 0.05, 0.4)}"/>`,
        `<ellipse cx="540" cy="1810" rx="34" ry="12" fill="none" stroke="#9aa0a4" stroke-width="7"/>`,
        chair(540, 1560, 1.0),
        moh(540, 1560, 1.05, { pose: 'sit', sitLegs: true, arms: 'table', hand: 0.001, look: 0.3, lookUp: 0.2, frown: 0.45, worried: true, blink: blink(t, 0.5) }),
        chain(540 - 64 * 1.05, 1560 + 40 * 1.05 + 170 * 1.05 - 6, 520, 1806, 10, 6),
        chain(540 + 64 * 1.05, 1560 + 40 * 1.05 + 170 * 1.05 - 6, 560, 1806, 10, 6),
        table(540, 1490, 560, 60),
        handsOn(540, 1520, 1.05, '#b07a52', true, 62),
        `<rect x="680" y="1500" width="150" height="36" rx="3" fill="#c8b890" transform="rotate(-6 755 1518)"/>`,
        lamp(540, 760, t, 1),
        // следователь: силуэт со спины справа внизу
        `<g transform="translate(${lerp(940, 900, press)} ${lerp(1980, 1950, press)}) rotate(${lerp(0, -8, press)})"><path d="M-220,0 L-200,-420 Q0,-500 200,-420 L220,0 Z" fill="#101412"/><ellipse cx="0" cy="-540" rx="110" ry="120" fill="#0c0e0c"/></g>`,
        grade('#8ac8a0', 0.12),
        topShade(950, 0.6),
      ],
    };
  },

  // 4. Комната свиданий, через плечо Нэнси. Схема: стена из светлых блоков (y 0–1450), дверь с окошком справа (x 760–960),
  // часы на стене слева (y 860) → пол (y≥1450) → стол (верх y=1420) → Мохаммед за столом лицом к нам, чуть левее центра
  // (сиденье y=1580); на «позвонить» подносит ладонь к уху жестом «телефон», на «хорошее» мягко улыбается →
  // Нэнси на переднем плане справа: затылок и плечо, серебристое каре, синий шарф (не закрывает его лицо).
  visit(t, T) {
    const k = ease(t / T), phone = t > W_(3.3), soft = t > W_(4.67);
    return {
      cam: { z: lerp(1.0, 1.08, k), x: lerp(-10, 10, k) },
      els: [
        cinderWall('#c8c8bc', 1450),
        `<rect x="760" y="780" width="200" height="670" fill="${V('#7a8a8e', 0.1, 0.3)}"/><rect x="810" y="840" width="100" height="120" fill="#2a3438"/><rect x="900" y="1100" width="40" height="16" rx="6" fill="#c8c8c0"/>`,
        `<circle cx="200" cy="880" r="70" fill="#f4f2ea" stroke="#3a3a3a" stroke-width="8"/><path d="M200,880 L200,830 M200,880 L232,896" stroke="#1a1a1a" stroke-width="6"/>`,
        `<rect y="1450" width="1080" height="470" fill="${V('#8a8a80', 0.05, 0.35)}"/>`,
        chair(420, 1640, 1.3),
        moh(420, 1640, 1.4, { pose: 'sit', sitLegs: true, arms: 'table', hand: 0.001, hideArm: phone ? 1 : 0, look: 0.4, lookUp: 0.15, smileM: soft, frown: soft ? -0.15 : 0.1, worried: !soft, blink: blink(t, 0.8) }),
        table(470, 1580, 640, 50, '#9aa2a4'),
        handsOn(phone ? 360 : 420, 1610, 1.4, '#b07a52', false, phone ? 0.01 : 62),
        phone ? (() => { const s = 1.4, sx = 420 + 108 * s * 0.84, top = 1640 - 210 * s * 1.15, hy = top - 90 * s * 0.64 * 0.8 + 90 * s * 0.64 * 0.45; return `<g filter="url(#soft)"><path d="M${sx},${top + 40 * s} Q${sx + 70 * s},${top + 120 * s} ${420 + 78 * s},${hy + 10 * s}" stroke="${V('#cdb894', 0.25, 0.2)}" stroke-width="${60 * s * 0.84}" fill="none" stroke-linecap="round"/><ellipse cx="${420 + 78 * s}" cy="${hy}" rx="${24 * s}" ry="${30 * s}" fill="${R('#b07a52')}"/><path d="M${420 + 70 * s},${hy - 24 * s} L${420 + 62 * s},${hy - 52 * s}" stroke="#b07a52" stroke-width="${14 * s}" stroke-linecap="round"/><path d="M${420 + 84 * s},${hy + 24 * s} L${420 + 94 * s},${hy + 50 * s}" stroke="#b07a52" stroke-width="${14 * s}" stroke-linecap="round"/></g>`; })() : '',
        `<rect x="620" y="1590" width="150" height="34" rx="3" fill="#f2d65a" transform="rotate(4 695 1607)"/>`,
        nancyBack(900, 1560, 1.15),
        grade('#d8e8e0', 0.1),
        topShade(950, 0.55),
      ],
    };
  },

  // 5. Сбоку: слева Нэнси (сидит, профиль 3/4 вправо), справа Мохаммед (сидит, 3/4 влево), стол между ними (верх y=1400).
  // Схема: стена (y 0–1450), окно-бойница с решёткой по центру (x 440–640, y 860–1040) → пол → стулья (сиденья y=1580) →
  // оба сидят, ноги видны под столом → стол → на «напиши» Нэнси пододвигает жёлтый блокнот и ручку к нему; он смотрит на блокнот.
  notepad(t, T) {
    const k = ease(t / T), slide = ease(clamp((t - W_(3.2)) / 0.8));
    const px = lerp(400, 640, slide);
    return {
      cam: { z: lerp(1.04, 1.12, k), y: lerp(0, -20, k) },
      els: [
        cinderWall('#b8bcb0', 1450),
        `<rect x="440" y="860" width="200" height="180" fill="${grad([[0, '#fff8e0'], [1, '#e8f0f4']])}"/>${[0, 1, 2, 3].map((i) => `<rect x="${458 + i * 48}" y="860" width="10" height="180" fill="#3a3e40"/>`).join('')}`,
        glow(540, 950, 320, '#fff6d8', 0.35),
        `<rect y="1450" width="1080" height="470" fill="${V('#7e8278', 0.05, 0.35)}"/>`,
        chair(230, 1580, 0.95), chair(850, 1580, 0.95),
        nancy(230, 1580, 1.02, { pose: 'sit', sitLegs: true, arms: 'table', hand: 0.001, hideArm: 1, look: 0.7, frown: 0.3, blink: blink(t, 0.3) }),
        moh(850, 1580, 1.02, { pose: 'sit', sitLegs: true, arms: 'table', hand: 0.001, look: lerp(-0.6, -0.3, slide), lookUp: lerp(0.1, -0.6, slide), frown: 0.3, worried: true, blink: blink(t, 1.3) }),
        table(540, 1470, 640, 50, '#9aa2a4'),
        handsOn(800, 1500, 1.02, '#b07a52', false, 40),
        `<ellipse cx="270" cy="1500" rx="30" ry="22" fill="${R('#f0d2c0')}" filter="url(#soft)"/>`,
        // правая рука Нэнси толкает блокнот
        `<path d="M${230 + 108 * 1.02 * 0.84},${1580 - 210 * 1.02 * 1.15 + 42} Q${330},${1500} ${px - 100},${1500}" stroke="${V('#7c7a78', 0.2, 0.2)}" stroke-width="52" fill="none" stroke-linecap="round" filter="url(#soft)"/><ellipse cx="${px - 92}" cy="1502" rx="30" ry="22" fill="${R('#f0d2c0')}" filter="url(#soft)"/>`,
        // блокнот и ручка
        `<g transform="translate(${px} 1500) rotate(${lerp(-10, 4, slide)})"><rect x="-90" y="-26" width="180" height="56" rx="4" fill="${V('#f2d65a', 0.15, 0.2)}"/>${[0, 1, 2].map((i) => `<path d="M-80,${-12 + i * 14} L80,${-12 + i * 14}" stroke="#8ab0d8" stroke-width="2"/>`).join('')}<rect x="-94" y="-30" width="188" height="10" fill="#b83a2a"/><rect x="40" y="-6" width="110" height="10" rx="4" fill="#1a3a8a" transform="rotate(-20 40 -6)"/></g>`,
        grade('#e8e0c8', 0.1),
        topShade(950, 0.55),
      ],
    };
  },

  // 6. Вид сверху, во весь кадр: стол цензора, на нём рукописное письмо (лист x 170–910, y 760–1560). С «но письма»
  // рука цензора с чёрным маркером слева направо закрашивает строки одну за другой. Справа внизу конверт со штампом;
  // пасхалка: на конверте неброская печать «kinoplot.film». Красный штамп «CLEARED» на листе.
  letters(t, T) {
    const k = ease(t / T), t0 = W_(1.1), lines = 12, lh = 62;
    const per = 0.32;
    let bars = '', hand = '';
    for (let i = 0; i < lines; i++) {
      const ki = clamp((t - t0 - i * per * 0.55) / per);
      if (ki <= 0 || i % 4 === 3) continue;
      bars += `<rect x="210" y="${820 + i * lh - 22}" width="${640 * ease(ki)}" height="34" rx="6" fill="#0e0e0e" opacity="0.94"/>`;
      if (ki < 1) hand = `<g transform="translate(${210 + 640 * ease(ki)} ${820 + i * lh})" filter="url(#soft)"><path d="M300,40 L760,-60 L760,200 L320,160 Z" fill="${V('#3a4a3a', 0.15, 0.25)}"/><rect x="260" y="10" width="70" height="150" rx="20" fill="#e8e4da" transform="rotate(-12 295 85)"/><rect x="0" y="-12" width="200" height="30" rx="12" fill="#151515" transform="rotate(-24)"/><rect x="-6" y="-8" width="24" height="22" rx="5" fill="#2a2a2a" transform="rotate(-24)"/><path d="M120,-40 Q170,-110 260,-90 Q320,-70 320,10 Q320,110 220,120 Q130,120 110,50 Z" fill="${R('#e8c0a2')}"/><path d="M120,-30 Q90,-50 70,-40 Q60,-20 100,0 Z M140,40 Q100,60 80,50 Q76,30 120,20 Z" fill="${R('#e0b498')}"/><path d="M170,-60 Q220,-70 250,-40 M180,-30 Q230,-36 260,-6 M180,0 Q228,0 256,28" stroke="#c89878" stroke-width="5" fill="none"/></g>`;
    }
    return {
      cam: { z: lerp(1.02, 1.1, k), x: lerp(10, -10, k), y: lerp(-10, 20, k) },
      els: [
        `<rect width="1080" height="1920" fill="${V('#5a4636', 0.1, 0.35)}"/>`,
        ...[...Array(10)].map((_, i) => `<path d="M0,${i * 200 + 40} q540,${30 * wave(0, 1, i)} 1080,0" stroke="#4a3a2c" stroke-width="3" fill="none" opacity="0.5"/>`),
        // конверт под листом
        `<g transform="rotate(8 820 1600)"><rect x="620" y="1500" width="420" height="260" rx="6" fill="${V('#e8dcc0', 0.1, 0.2)}"/><path d="M620,1500 L830,1640 L1040,1500" stroke="#c8b898" stroke-width="4" fill="none"/><circle cx="960" cy="1580" r="44" fill="none" stroke="#8a3a2a" stroke-width="3" opacity="0.5"/><text x="960" y="1586" font-size="13" text-anchor="middle" fill="#8a3a2a" opacity="0.6" font-family="sans-serif" font-weight="700">kinoplot.film</text></g>`,
        `<g filter="url(#soft)" transform="rotate(-3 540 1160)"><rect x="170" y="740" width="740" height="840" fill="${V('#f6f2e6', 0.05, 0.12)}"/>${[...Array(lines)].map((_, i) => `<path d="M190,${840 + i * lh} L890,${840 + i * lh}" stroke="#a8c0d8" stroke-width="2" opacity="0.6"/>`).join('')}${letterLines(214, 820, 620, lines, lh)}${bars}<g transform="rotate(-12 720 1500)" opacity="${clamp((t - W_(2.67)) * 4)}"><rect x="600" y="1460" width="250" height="70" rx="8" fill="none" stroke="#c8302a" stroke-width="6"/><text x="725" y="1508" font-size="38" text-anchor="middle" fill="#c8302a" font-family="sans-serif" font-weight="900">CLEARED</text></g></g>`,
        hand,
        grade('#ffcc8a', 0.12),
        topShade(800, 0.55),
      ],
    };
  },

  // 7. Нижний ракурс: кабинет военного прокурора. Схема: стена с флагом США и гербом морской пехоты (y 0–1400) →
  // прокурор в форме хаки стоит за столом по центру, смотрит вниз в кадр (голова ≈ y 1000) → стол с папками (верх y=1520),
  // на «казнь» он бросает на стол толстую папку «760» → на «друг» камера наезжает на рамку с фото справа на столе:
  // друг в форме пилота и фуражке (без самолётов и башен).
  prosecutor(t, T) {
    const k = ease(t / T), drop = ease(clamp((t - W_(1.67)) / 0.35)), push = ease(clamp((t - W_(3.97)) / 1.4));
    const fy = lerp(1300, 1500, drop);
    return {
      cam: { z: lerp(1.0, 1.0, k) + push * 0.55, x: -push * 300, y: -push * 420 },
      els: [
        `<rect width="1080" height="1920" fill="${V('#5c4e40', 0.1, 0.35)}"/>`,
        ...[...Array(6)].map((_, i) => `<rect x="${i * 190}" y="0" width="8" height="1500" fill="#4a3e32"/>`),
        usFlag(90, 760, 1.2, t),
        `<g transform="translate(860 900)"><circle r="90" fill="${R('#c8a040', 0.3, 0.3)}"/><circle r="70" fill="#7a1a1a"/><path d="M-36,10 L0,-40 L36,10 Z M-46,20 L46,20" stroke="#e8c040" stroke-width="8" fill="none"/></g>`,
        shadow(540, 1880, 220, 0.4),
        pros(540, 1920, 1.25, { arms: drop > 0 && drop < 1 ? 'hold' : 'down', look: 0, lookUp: -0.5, frown: 0.6, blink: blink(t, 0.6) }),
        `<path d="M-40,1520 L1120,1520 L1120,1920 L-40,1920 Z" fill="${V('#4a3424', 0.15, 0.35)}"/><rect x="-40" y="1510" width="1160" height="22" fill="#6a4a32"/>`,
        // стопка папок и брошенная папка «760»
        `<rect x="150" y="1470" width="260" height="50" fill="#c8a868"/><rect x="160" y="1430" width="250" height="42" fill="#d8b878"/>`,
        `<g transform="translate(480 ${fy}) rotate(${lerp(-14, -3, drop)})" opacity="${drop > 0 ? 1 : 0}"><rect x="-150" y="-50" width="300" height="70" rx="4" fill="${V('#d8b878', 0.15, 0.25)}"/><rect x="-60" y="-40" width="120" height="40" fill="#f6f0e0"/><text x="0" y="-10" font-size="30" text-anchor="middle" font-family="sans-serif" font-weight="900" fill="#1a1a1a">760</text></g>`,
        // рамка с фото друга-пилота
        `<g transform="translate(850 1330)" filter="url(#soft)"><rect x="-120" y="-150" width="240" height="300" rx="6" fill="${V('#2a1e14', 0.2, 0.3)}"/><rect x="-100" y="-130" width="200" height="260" fill="${grad([[0, '#8ab0d8'], [1, '#d8e4ee']])}"/>
          <path d="M-90,130 L-80,40 Q0,0 80,40 L90,130 Z" fill="#1a2440"/><path d="M-14,40 L0,90 L14,40 Z" fill="#f2f2f2"/><rect x="-36" y="56" width="22" height="8" fill="#e8c040"/><rect x="14" y="56" width="22" height="8" fill="#e8c040"/>
          <ellipse cx="0" cy="-10" rx="46" ry="52" fill="${R('#e8c0a4')}"/><path d="M-62,-48 Q0,-90 62,-48 L56,-34 L-56,-34 Z" fill="#1a2440"/><rect x="-58" y="-38" width="116" height="10" fill="#0e0e0e"/><circle cx="0" cy="-62" r="8" fill="#e8c040"/>
          <circle cx="-16" cy="-8" r="5" fill="#2a1a10"/><circle cx="16" cy="-8" r="5" fill="#2a1a10"/><path d="M-16,20 Q0,30 16,20" stroke="#8a3a30" stroke-width="4" fill="none"/>
          <rect x="-100" y="-130" width="200" height="260" fill="#fff" opacity="0.08"/></g>`,
        grade('#d8a060', 0.14),
        topShade(950, 0.6),
      ],
    };
  },

  // 8. Зной у ворот Гуантанамо. Схема: выцветшее белое небо, солнце-блик справа (y 0–1100) → дальний забор и вышка (y 1100) →
  // дорога-перспектива к воротам (ворота x 380–700, y 900–1240, табличка «CAMP DELTA») → заборы с колючкой по сторонам
  // уходят в точку → Нэнси со спины-3/4 идёт к воротам с портфелем (y 1800, крупно, видны каре и синий шарф) →
  // дрожащий зной над дорогой. На «Золотой глобус» — тёплая золотая вспышка солнца.
  gates(t, T) {
    const k = ease(t / T), gold = ease(clamp((t - W_(3.5)) / 0.6));
    const walk = t * 1.6;
    return {
      cam: { z: lerp(1.0, 1.1, k), y: lerp(0, -40, k) },
      els: [
        `<defs>${MESH}</defs>`,
        `<rect width="1080" height="1920" fill="${grad([[0, '#e8e2d0'], [0.55, '#f6eed8'], [0.56, '#c8b48a'], [1, '#a08860']])}"/>`,
        glow(860, 500, 520 + gold * 200, '#fff2c0', 0.7 + gold * 0.3), glow(860, 500, 260, gold ? '#ffd040' : '#fffae0', 0.6 + gold * 0.4),
        tower(150, 1080, 0.6), tower(940, 1060, 0.55),
        fence(0, 1080, 1060, 70, 1, 0.8),
        // ворота
        `<g filter="url(#soft)"><rect x="380" y="900" width="320" height="200" fill="url(#mesh)" opacity="0.9"/><rect x="376" y="880" width="12" height="240" fill="#5a5e60"/><rect x="692" y="880" width="12" height="240" fill="#5a5e60"/><rect x="420" y="830" width="240" height="56" fill="#f4f2ea" stroke="#3a3a3a" stroke-width="3"/><text x="540" y="868" font-size="30" text-anchor="middle" font-family="sans-serif" font-weight="900" fill="#1a2a5a">CAMP DELTA</text></g>`,
        // дорога в перспективе
        `<path d="M480,1100 L600,1100 L1000,1920 L80,1920 Z" fill="${V('#b8a888', 0.05, 0.25)}"/><path d="M540,1110 L540,1920" stroke="#f2ead0" stroke-width="10" stroke-dasharray="40 50" opacity="0.6"/>`,
        // заборы по сторонам уходят в точку
        `<path d="M0,1000 L380,1090 L380,1110 L0,1600 Z" fill="url(#mesh)" opacity="0.8"/><path d="M1080,1000 L700,1090 L700,1110 L1080,1600 Z" fill="url(#mesh)" opacity="0.8"/>`,
        ...[...Array(7)].map((_, i) => { const kk = i / 6; return `<rect x="${lerp(0, 370, kk) - 4}" y="${lerp(980, 1080, kk)}" width="${lerp(12, 4, kk)}" height="${lerp(640, 40, kk)}" fill="#5a5e60"/><rect x="${lerp(1080, 710, kk) - 4}" y="${lerp(980, 1080, kk)}" width="${lerp(12, 4, kk)}" height="${lerp(640, 40, kk)}" fill="#5a5e60"/>`; }),
        ...[...Array(10)].map((_, i) => `<ellipse cx="${lerp(0, 370, i / 9)}" cy="${lerp(970, 1078, i / 9)}" rx="${lerp(30, 6, i / 9)}" ry="${lerp(24, 5, i / 9)}" fill="none" stroke="#8a9094" stroke-width="3"/><ellipse cx="${lerp(1080, 710, i / 9)}" cy="${lerp(970, 1078, i / 9)}" rx="${lerp(30, 6, i / 9)}" ry="${lerp(24, 5, i / 9)}" fill="none" stroke="#8a9094" stroke-width="3"/>`),
        // марево над дорогой
        ...[...Array(5)].map((_, i) => `<path d="M300,${1150 + i * 30} q60,${wave(t, 1.2, i) * 6} 120,0 t120,0 t120,0 t120,0" stroke="#fff" stroke-width="3" fill="none" opacity="0.18"/>`),
        shadow(540, 1880, 140, 0.35),
        // Нэнси со спины: каре, синий шарф, портфель
        `<g transform="translate(540 ${1880 + wave(walk, 1) * 6})" filter="url(#soft)"><rect x="-70" y="-300" width="56" height="300" rx="20" fill="#3a3a3c" transform="rotate(${wave(walk, 1) * 4} -42 -300)"/><rect x="14" y="-300" width="56" height="300" rx="20" fill="#3a3a3c" transform="rotate(${-wave(walk, 1) * 4} 42 -300)"/><path d="M-110,-280 L-120,-640 Q0,-690 120,-640 L110,-280 Z" fill="${V('#6e6c6a', 0.15, 0.3)}"/><path d="M-80,-650 Q0,-620 80,-650 L76,-610 Q0,-590 -76,-610 Z" fill="${V('#1f5fd8', 0.25, 0.25)}"/><path d="M120,-600 Q160,-480 150,-330" stroke="#6e6c6a" stroke-width="56" stroke-linecap="round" fill="none"/><rect x="100" y="-330" width="150" height="110" rx="10" fill="${V('#5a3420', 0.2, 0.3)}"/><rect x="150" y="-350" width="50" height="22" rx="8" fill="none" stroke="#3a2010" stroke-width="7"/></g>`,
        nancyBack(540, 1880 + wave(walk, 1) * 6 - 790, 0.8, false),
        `<rect width="1080" height="1920" fill="#ffd060" opacity="${gold * 0.12}"/>`,
        grade('#ffcc80', 0.16),
        topShade(900, 0.5),
      ],
    };
  },

  // 9. Тот же берег на закате: оранжевое небо, солнце садится в океан (горизонт y=1080), пустой шатёр слева без света,
  // полотнища треплет ветер, погасшие гирлянды; мама в мелхфе стоит одна справа у кромки воды, 3/4 к океану, ветер в покрывале.
  // Камера медленно отъезжает.
  shore(t, T) {
    const k = ease(t / T);
    return {
      cam: { z: lerp(1.14, 1.02, k), x: lerp(-20, 10, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#2a1a3a'], [0.3, '#8a3a3a'], [0.5, '#ff8a3a'], [0.56, '#ffc06a']])}"/>`,
        glow(560, 1060, 380, '#ffb050', 0.6), `<circle cx="560" cy="1070" r="100" fill="#ffd88a"/>`,
        ocean(t, 1080, 1320, '#5a3a4a', '#ffb070', 560),
        `<rect y="1300" width="1080" height="620" fill="${V('#b8865a', 0.05, 0.4)}"/>`,
        tent(250, 1440, 520, 380, t, 0.05, wave(t, 0.9) * 0.3),
        lanterns(t, 20, 1080, 480, 1100, 50, 6, 2).replace(/opacity="0\.\d+"/g, 'opacity="0.08"'),
        shadow(760, 1900, 150, 0.35),
        momBack(720, 1900, 1.25, t),
        grade('#ff9a4a', 0.18),
        topShade(950, 0.55),
      ],
    };
  },
};

run(shots);
