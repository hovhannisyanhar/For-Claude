// «Тайна Коко» (Coco, 2017) — 9 сцен в 2D-векторе. Имя плана = set сцены в videos/coco/script.json.
// Мир живых: тёплые сумерки мексиканского городка, бархатцы, свечи, бумажные гирлянды.
// Мир мёртвых: ночь в фиолетовом и бирюзовом, многоярусный город в огнях, мост из светящихся лепестков.
// Спойлеры не рисуем: ни правды об Экторе, ни де ла Круса, ни финала с Коко.
import { run, person, setProportions, V, R, grad, glow, rnd, reseed, shade, lerp, ease, clamp, wave, def, flame } from './core.js';

const PROPS = { head: 0.66, legs: 1.3, torso: 1.12, slim: 0.86, hand: 0.74 };
setProportions(PROPS);

// Мигель: 12 лет, крупная голова, красная толстовка нараспашку, белая майка
const MIG = { head: 0.9, legs: 0.95, torso: 0.86, slim: 0.82, hand: 0.82, shirt: '#b8242c', pants: '#3a4a6a', skin: '#b87a52', hair: '#1a1210', iris: '#3a2010', beard: false, frown: -0.1, hoodie: true };
// абуэлита: седой пучок, тёмное платье, шаль, тапок в руке
const ABU = { shirt: '#3a2c46', pants: '#3a2c46', skin: '#a8704c', hair: '#d8d4ce', beard: false, frown: 0.55, bun: true, shawl: '#6a3a5a', robe: '#3a2c46' };
// прабабушка Коко: крошечная, белые косички, шаль, морщины
const COCO = { head: 0.82, torso: 0.8, slim: 0.8, shirt: '#6a5a7a', pants: '#4a3a5a', skin: '#b88a68', hair: '#f2f0ea', beard: false, frown: -0.15, braids: true, wrinkles: true, shawl: '#c8a0b8' };
// родные-сапожники
const TIO = { shirt: '#e8e2d4', pants: '#3a3a44', skin: '#a8724e', hair: '#1a1410', beard: false, moustache: true, apron: '#6a4a30', frown: 0.2 };
const TIA = { shirt: '#3a7a6a', pants: '#2a3a3a', skin: '#b8805a', hair: '#2a1a14', beard: false, longHair: true, apron: '#6a4a30', frown: 0.1 };

const D = 4 / 30; // AUDIO_DELAY
const ORANGE = '#ff8a1f';
const at = (w) => D + w;
const blink = (t, ph = 0) => ((t + ph) % 3.7) < 0.13;
const topShade = (h = 900, a = 0.6) => `<rect width="1080" height="${h}" fill="${grad([[0, '#000', a], [0.6, '#000', a * 0.4], [1, '#000', 0]])}"/>`;
const grade = (c, op) => `<rect width="1080" height="1920" fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;
const camG = (cam, els, op = 1) => `<g opacity="${op}" transform="translate(${540 + (cam.x || 0)} ${960 + (cam.y || 0)}) scale(${cam.z || 1}) translate(-540 -960)">${els.join('\n')}</g>`;
const SILM = () => (def(`<filter id="silM"><feFlood flood-color="#120818"/><feComposite in2="SourceAlpha" operator="in"/></filter>`), 'url(#silM)');
const floorShadow = (x, y, w, op = 0.45) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.16}" fill="#000" opacity="${op}"/>`;

// ---------- люди ----------
function geo(x, y, s, o = {}) {
  const p = { ...PROPS, ...o };
  const hs = s * p.head, hr = 90 * hs;
  const pose = o.pose || 'stand';
  const legH = (pose === 'crouch' ? 90 : pose === 'sit' ? 0 : 210) * p.legs;
  const ty = y - legH * s, top = ty - 210 * s * p.torso;
  return { hs, hr, top, ty, legH, headY: top - hr * 0.8 + (o.nod || 0) * 6 * hs, sl: p.slim ?? 1, sy: top + 40 * s };
}
function dress(x, y, s, o) {
  const { hr, hs, top, ty, headY } = geo(x, y, s, o);
  const ey = headY + 2 * hs;
  let b = '', front = '', back = '';
  if (o.hoodie) {
    const c = o.shirt;
    b += `<path d="M${x - 30 * s},${top - 4 * s} L${x + 30 * s},${top - 4 * s} L${x + 24 * s},${ty} L${x - 24 * s},${ty} Z" fill="#f4f0e8"/>`;
    [-1, 1].forEach((sd) => {
      b += `<path d="M${x + sd * 30 * s},${top - 4 * s} L${x + sd * 104 * s},${top + 30 * s} L${x + sd * 98 * s},${ty} L${x + sd * 26 * s},${ty} Z" fill="${V(c, 0.25, 0.2)}"/>`;
      b += `<path d="M${x + sd * 28 * s},${top} L${x + sd * 24 * s},${ty}" stroke="#e8e0d0" stroke-width="${5 * s}" stroke-dasharray="${4 * s} ${4 * s}"/>`;
      b += `<rect x="${x + sd * 104 * s - (sd > 0 ? 8 * s : 0)}" y="${top + 60 * s}" width="${8 * s}" height="${ty - top - 70 * s}" fill="#f4f0e8" opacity="0.9"/>`;
    });
    b += `<path d="M${x - 74 * s},${top - 6 * s} Q${x},${top + 36 * s} ${x + 74 * s},${top - 6 * s} Q${x + 60 * s},${top - 34 * s} ${x},${top - 30 * s} Q${x - 60 * s},${top - 34 * s} ${x - 74 * s},${top - 6 * s} Z" fill="${shade(c, -0.2)}"/>`;
    b += `<rect x="${x - 100 * s}" y="${ty - 22 * s}" width="${200 * s}" height="${22 * s}" fill="${shade(c, -0.15)}"/>`;
  }
  if (o.shawl) b += `<path d="M${x - 108 * s},${top + 34 * s} Q${x},${top + 150 * s} ${x + 108 * s},${top + 34 * s} L${x + 100 * s},${top - 2 * s} Q${x},${top + 40 * s} ${x - 100 * s},${top - 2 * s} Z" fill="${V(o.shawl, 0.2, 0.25)}"/><path d="M${x - 60 * s},${top + 80 * s} l-6,${30 * s} M${x - 30 * s},${top + 96 * s} l-4,${30 * s} M${x + 30 * s},${top + 96 * s} l4,${30 * s} M${x + 60 * s},${top + 80 * s} l6,${30 * s}" stroke="${shade(o.shawl, -0.2)}" stroke-width="${4 * s}"/>`;
  if (o.apron) b += `<path d="M${x - 70 * s},${top + 70 * s} L${x + 70 * s},${top + 70 * s} L${x + 80 * s},${ty + 60 * s} L${x - 80 * s},${ty + 60 * s} Z" fill="${V(o.apron, 0.15, 0.25)}"/><path d="M${x - 70 * s},${top + 70 * s} L${x - 40 * s},${top}" stroke="${o.apron}" stroke-width="${8 * s}"/><path d="M${x + 70 * s},${top + 70 * s} L${x + 40 * s},${top}" stroke="${o.apron}" stroke-width="${8 * s}"/>`;
  if (o.bun) back += `<circle cx="${x}" cy="${headY - hr * 1.05}" r="${hr * 0.5}" fill="${V(o.hair, 0.15, 0.2)}"/>`;
  if (o.braids) [-1, 1].forEach((sd) => { back += ''; front += `<path d="M${x + sd * hr * 0.85},${headY + hr * 0.2} Q${x + sd * hr * 1.05},${headY + hr * 1.2} ${x + sd * hr * 0.8},${top + 110 * s}" stroke="${o.hair}" stroke-width="${hr * 0.28}" fill="none" stroke-linecap="round" stroke-dasharray="${hr * 0.2} ${hr * 0.06}"/><circle cx="${x + sd * hr * 0.8}" cy="${top + 118 * s}" r="${hr * 0.1}" fill="#c84a6a"/>`; });
  if (o.wrinkles) front += `<path d="M${x - 62 * hs},${ey - 8 * hs} q-12,10 -6,22 M${x + 62 * hs},${ey - 8 * hs} q12,10 6,22 M${x - 30 * hs},${ey - 46 * hs} q30,-8 60,0 M${x - 24 * hs},${ey - 56 * hs} q24,-6 48,0 M${x - 40 * hs},${ey + 44 * hs} q-8,16 4,28 M${x + 40 * hs},${ey + 44 * hs} q8,16 -4,28" stroke="${shade(o.skin, -0.35)}" stroke-width="${3.5 * hs}" fill="none" stroke-linecap="round"/>`;
  if (o.glasses) front += `<circle cx="${x - 34 * hs}" cy="${ey}" r="${24 * hs}" fill="none" stroke="#3a2a20" stroke-width="${4 * hs}"/><circle cx="${x + 34 * hs}" cy="${ey}" r="${24 * hs}" fill="none" stroke="#3a2a20" stroke-width="${4 * hs}"/><path d="M${x - 10 * hs},${ey} L${x + 10 * hs},${ey}" stroke="#3a2a20" stroke-width="${4 * hs}"/>`;
  if (o.bones) { // Мигель превращается: белые полосы-кости на щеке и подбородке
    front += `<g opacity="${o.bones}"><path d="M${x - 70 * hs},${ey + 10 * hs} q10,20 30,24 M${x - 74 * hs},${ey + 28 * hs} q14,16 34,16 M${x - 18 * hs},${ey + 76 * hs} L${x + 18 * hs},${ey + 76 * hs}" stroke="#f4efe4" stroke-width="${7 * hs}" fill="none" stroke-linecap="round"/><ellipse cx="${x - 34 * hs}" cy="${ey}" rx="${26 * hs}" ry="${26 * hs}" fill="none" stroke="#3a1a2a" stroke-width="${5 * hs}" opacity="0.5"/></g>`;
  }
  if (o.open) front += `<ellipse cx="${x}" cy="${ey + 58 * hs}" rx="${14 * hs}" ry="${14 * hs * o.open}" fill="#4a1a14"/>`;
  return { b, front, back };
}
function human(x, y, s, o) {
  const { b, front, back } = dress(x, y, s, o);
  const body = person(x, y, s, { ...o, overlay: b });
  const tr = [o.lean ? `rotate(${o.lean} ${x} ${y})` : '', o.rot ? `rotate(${o.rot} ${o.rx ?? x} ${o.ry ?? y})` : ''].filter(Boolean).join(' ');
  return `<g${tr ? ` transform="${tr}"` : ''}>${back}</g>${body}<g${tr ? ` transform="${tr}"` : ''}>${front}</g>`;
}

// ---------- скелеты мира мёртвых ----------
// o: dress (длинное платье), jacket, pants, hat (соломенная шляпа), bun (высокая причёска), scarf, paint (цвет узора), look, wink, arms: down|hips|offer|wave, step
const BONE = '#f4efe4', BONE_D = '#c8bfae';
function skull(x, y, r, o = {}) {
  const lk = o.look || 0, paint = o.paint || '#ff5aa8';
  let g = '';
  g += `<path d="M${x - r * 0.95},${y} Q${x - r * 1.0},${y - r * 1.15} ${x},${y - r * 1.12} Q${x + r * 1.0},${y - r * 1.15} ${x + r * 0.95},${y} Q${x + r * 0.9},${y + r * 0.5} ${x + r * 0.55},${y + r * 0.62} L${x + r * 0.5},${y + r * 0.95} Q${x},${y + r * 1.08} ${x - r * 0.5},${y + r * 0.95} L${x - r * 0.55},${y + r * 0.62} Q${x - r * 0.9},${y + r * 0.5} ${x - r * 0.95},${y} Z" fill="${R(BONE, 0.08, 0.18)}"/>`;
  // узор: лепестки вокруг глазниц и цветок на лбу
  [-1, 1].forEach((sd) => {
    const ex = x + sd * r * 0.4, ey = y - r * 0.05;
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g += `<circle cx="${ex + Math.cos(a) * r * 0.42}" cy="${ey + Math.sin(a) * r * 0.42}" r="${r * 0.06}" fill="${paint}" opacity="0.85"/>`; }
  });
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - Math.PI / 2; g += `<ellipse cx="${x + Math.cos(a) * r * 0.14}" cy="${y - r * 0.68 + Math.sin(a) * r * 0.14}" rx="${r * 0.1}" ry="${r * 0.06}" transform="rotate(${a * 57.3} ${x + Math.cos(a) * r * 0.14} ${y - r * 0.68 + Math.sin(a) * r * 0.14})" fill="${o.paint2 || '#3ac8d8'}"/>`; }
  g += `<circle cx="${x}" cy="${y - r * 0.68}" r="${r * 0.06}" fill="#ffd040"/>`;
  // глазницы и зрачки-огоньки
  [-1, 1].forEach((sd) => {
    const ex = x + sd * r * 0.4, ey = y - r * 0.05;
    if (o.wink && sd === 1) g += `<path d="M${ex - r * 0.28},${ey} Q${ex},${ey + r * 0.14} ${ex + r * 0.28},${ey}" stroke="#1a1018" stroke-width="${r * 0.1}" fill="none" stroke-linecap="round"/>`;
    else g += `<ellipse cx="${ex}" cy="${ey}" rx="${r * 0.3}" ry="${r * 0.32}" fill="#1a1018"/><circle cx="${ex + lk * r * 0.1}" cy="${ey + r * 0.03}" r="${r * 0.11}" fill="#fff"/><circle cx="${ex + lk * r * 0.1 + r * 0.04}" cy="${ey - r * 0.02}" r="${r * 0.035}" fill="#1a1018"/>`;
    g += `<path d="M${ex - sd * r * 0.05 - r * 0.28},${ey - r * 0.42 - (o.brow || 0) * sd * r * 0.06} L${ex + r * 0.28},${ey - r * 0.42 + (o.brow || 0) * sd * r * 0.06}" stroke="${BONE_D}" stroke-width="${r * 0.08}" stroke-linecap="round"/>`;
  });
  g += `<path d="M${x},${y + r * 0.22} L${x - r * 0.1},${y + r * 0.4} L${x + r * 0.1},${y + r * 0.4} Z" fill="#1a1018"/>`;
  // зубы / улыбка
  const sm = o.smile ?? 0.5;
  g += `<path d="M${x - r * 0.42},${y + r * 0.6} Q${x},${y + r * (0.62 + sm * 0.25)} ${x + r * 0.42},${y + r * 0.6}" stroke="#1a1018" stroke-width="${r * 0.05}" fill="none"/>`;
  for (let i = -3; i <= 3; i++) g += `<path d="M${x + i * r * 0.11},${y + r * (0.5 + 0.0)} L${x + i * r * 0.11},${y + r * (0.72 + sm * 0.08 * (1 - Math.abs(i) / 4))}" stroke="${BONE_D}" stroke-width="${r * 0.03}"/>`;
  if (o.goldTooth) g += `<rect x="${x + r * 0.12}" y="${y + r * 0.56}" width="${r * 0.1}" height="${r * 0.14}" fill="#e8b830"/>`;
  return g;
}
function boneLimb(x1, y1, x2, y2, x3, y3, w) {
  return `<path d="M${x1},${y1} L${x2},${y2} L${x3},${y3}" stroke="${BONE}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${x2}" cy="${y2}" r="${w * 0.75}" fill="${BONE}"/><circle cx="${x3}" cy="${y3}" r="${w * 0.8}" fill="${BONE}"/>`;
}
function skeleton(x, y, s, o = {}) {
  const st = o.step || 0;
  const legH = 230 * s, ty = y - legH, top = ty - 220 * s, r = 66 * s * (o.head || 1);
  const headY = top - r * 0.95 + (o.nod || 0) * 4 * s;
  let g = '';
  if (o.bun) g += `<path d="M${x - r * 0.7},${headY - r * 0.6} Q${x - r * 0.9},${headY - r * 2.2} ${x},${headY - r * 2.1} Q${x + r * 0.9},${headY - r * 2.2} ${x + r * 0.7},${headY - r * 0.6} Z" fill="${V('#2a1a24', 0.2, 0.2)}"/><circle cx="${x + r * 0.6}" cy="${headY - r * 1.1}" r="${r * 0.22}" fill="#ff5aa8"/><circle cx="${x + r * 0.6}" cy="${headY - r * 1.1}" r="${r * 0.08}" fill="#ffd040"/>`;
  // ноги
  if (o.dress) {
    g += `<path d="M${x - 4 * s},${ty} L${x - 18 * s + st * 10 * s},${y - 10 * s} M${x + 4 * s},${ty} L${x + 18 * s - st * 10 * s},${y - 10 * s}" stroke="${BONE}" stroke-width="${12 * s}" stroke-linecap="round"/>`;
    g += `<ellipse cx="${x - 26 * s + st * 10 * s}" cy="${y - 6 * s}" rx="${24 * s}" ry="${9 * s}" fill="#2a1a20"/><ellipse cx="${x + 26 * s - st * 10 * s}" cy="${y - 6 * s}" rx="${24 * s}" ry="${9 * s}" fill="#2a1a20"/>`;
    g += `<path d="M${x - 66 * s},${top + 40 * s} L${x - 130 * s},${y - 40 * s} Q${x},${y - 10 * s} ${x + 130 * s},${y - 40 * s} L${x + 66 * s},${top + 40 * s} Z" fill="${V(o.dress, 0.2, 0.3)}"/>`;
    g += `<path d="M${x - 120 * s},${y - 60 * s} Q${x},${y - 30 * s} ${x + 120 * s},${y - 60 * s}" stroke="${shade(o.dress, 0.35)}" stroke-width="${8 * s}" fill="none"/>`;
    for (let i = -2; i <= 2; i++) g += `<circle cx="${x + i * 46 * s}" cy="${y - 90 * s + Math.abs(i) * 6 * s}" r="${9 * s}" fill="#ffd040" opacity="0.8"/>`;
  } else {
    const pants = o.pants || '#4a3a30';
    [-1, 1].forEach((sd) => {
      const sw = sd * st * 40 * s;
      g += `<path d="M${x + sd * 26 * s},${ty} L${x + sd * 30 * s + sw},${ty + legH * 0.55}" stroke="${V(pants, 0.2, 0.25)}" stroke-width="${44 * s}" stroke-linecap="round"/>`;
      g += `<path d="M${x + sd * 30 * s + sw},${ty + legH * 0.55} L${x + sd * 32 * s + sw * 1.3},${y - 14 * s}" stroke="${BONE}" stroke-width="${13 * s}" stroke-linecap="round"/>`;
      g += `<path d="M${x + sd * 32 * s + sw * 1.3},${y - 10 * s} l${sd * 36 * s},0" stroke="${BONE}" stroke-width="${14 * s}" stroke-linecap="round"/>`;
      g += `<path d="M${x + sd * 10 * s + sw},${ty + legH * 0.5} L${x + sd * 52 * s + sw},${ty + legH * 0.6}" stroke="${shade(pants, -0.3)}" stroke-width="${5 * s}" stroke-dasharray="${8 * s} ${6 * s}"/>`;
    });
  }
  // торс
  const c = o.jacket || o.dress || '#5a4030';
  g += `<path d="M${x - 70 * s},${ty} L${x - 84 * s},${top + 22 * s} Q${x},${top - 12 * s} ${x + 84 * s},${top + 22 * s} L${x + 70 * s},${ty} Z" fill="${V(c, 0.22, 0.25)}"/>`;
  if (o.jacket) {
    g += `<path d="M${x - 26 * s},${top} L${x + 26 * s},${top} L${x + 18 * s},${ty} L${x - 18 * s},${ty} Z" fill="#2a1e1a"/>`;
    for (let i = 0; i < 4; i++) g += `<path d="M${x - 16 * s},${top + 40 * s + i * 30 * s} Q${x},${top + 50 * s + i * 30 * s} ${x + 16 * s},${top + 40 * s + i * 30 * s}" stroke="${BONE}" stroke-width="${8 * s}" fill="none"/>`;
    g += `<path d="M${x + 50 * s},${top + 100 * s} l18,${30 * s} l-22,${6 * s} Z" fill="#2a1e1a" opacity="0.6"/><rect x="${x - 70 * s}" y="${top + 140 * s}" width="${30 * s}" height="${24 * s}" fill="${shade(c, 0.25)}" transform="rotate(-8 ${x - 55 * s} ${top + 152 * s})"/>`;
  }
  if (o.dress) g += `<path d="M${x - 50 * s},${top + 2 * s} Q${x},${top + 60 * s} ${x + 50 * s},${top + 2 * s}" fill="${BONE}"/><path d="M${x - 40 * s},${top + 30 * s} Q${x},${top + 74 * s} ${x + 40 * s},${top + 30 * s}" stroke="#ffd040" stroke-width="${5 * s}" fill="none" stroke-dasharray="${4 * s} ${6 * s}"/>`;
  if (o.scarf) g += `<path d="M${x - 40 * s},${top - 4 * s} Q${x},${top + 30 * s} ${x + 40 * s},${top - 4 * s} L${x + 10 * s},${top + 70 * s} L${x - 6 * s},${top + 30 * s} Z" fill="${V(o.scarf, 0.2, 0.2)}"/>`;
  // руки
  const sy = top + 30 * s;
  const arm = (sd) => {
    const m = o.arms || 'down', sx = x + sd * 82 * s;
    let ex = sx + sd * 14 * s, eyy = sy + 110 * s, hx = sx + sd * 10 * s, hy = sy + 210 * s;
    if (m === 'hips') { ex = sx + sd * 70 * s; eyy = sy + 90 * s; hx = x + sd * 64 * s; hy = sy + 160 * s; }
    if (m === 'run') { const sw = -sd * (o.step || 0); ex = sx + sd * 30 * s + sw * 40 * s; eyy = sy + 80 * s; hx = sx + sw * 70 * s; hy = sy + 30 * s; }
    if (m === 'offer' && sd === 1) { ex = sx + 70 * s; eyy = sy + 80 * s; hx = sx + 150 * s; hy = sy + 20 * s; }
    if (m === 'offer' && sd === -1) { ex = sx - 70 * s; eyy = sy + 90 * s; hx = x - 64 * s; hy = sy + 160 * s; }
    if (m === 'wave' && sd === 1) { ex = sx + 70 * s; eyy = sy - 10 * s; hx = sx + 90 * s + wave(o.t || 0, 1.5) * 20 * s; hy = sy - 120 * s; }
    let a = `<path d="M${sx},${sy} L${sx + sd * 6 * s},${sy + 40 * s}" stroke="${V(c, 0.2, 0.2)}" stroke-width="${40 * s}" stroke-linecap="round"/>`;
    a += boneLimb(sx + sd * 6 * s, sy + 30 * s, ex, eyy, hx, hy, 12 * s);
    for (let f = -1; f <= 1; f++) a += `<path d="M${hx},${hy} l${(f * 8 + sd * 6) * s},${16 * s}" stroke="${BONE}" stroke-width="${6 * s}" stroke-linecap="round"/>`;
    if (m === 'offer' && sd === 1) a += marigold(hx + 6 * s, hy - 10 * s, 26 * s, o.t || 0, 1.2);
    return a;
  };
  g += arm(-1) + arm(1);
  g += `<rect x="${x - 12 * s}" y="${headY + r * 0.8}" width="${24 * s}" height="${top - headY - r * 0.6}" fill="${BONE_D}"/>`;
  g += skull(x, headY, r, o);
  if (o.hat) g += `<ellipse cx="${x}" cy="${headY - r * 0.72}" rx="${r * 1.9}" ry="${r * 0.36}" fill="${V('#d8a858', 0.25, 0.35)}"/><path d="M${x - r * 0.85},${headY - r * 0.72} Q${x - r * 0.9},${headY - r * 1.75} ${x},${headY - r * 1.7} Q${x + r * 0.9},${headY - r * 1.75} ${x + r * 0.85},${headY - r * 0.72} Z" fill="${V('#e0b468', 0.25, 0.3)}"/><path d="M${x - r * 0.86},${headY - r * 0.9} Q${x},${headY - r * 0.78} ${x + r * 0.86},${headY - r * 0.9}" stroke="#8a2a2a" stroke-width="${r * 0.14}" fill="none"/><path d="M${x - r * 1.6},${headY - r * 0.66} l${r * 0.2},${r * 0.3} M${x + r * 1.4},${headY - r * 0.6} l${-r * 0.1},${r * 0.34}" stroke="#b08440" stroke-width="${r * 0.06}"/>`;
  const tr = o.lean ? ` transform="rotate(${o.lean} ${x} ${y})"` : '';
  return `<g filter="url(#soft)"${tr}>${g}</g>`;
}


// инвалидное кресло (вид спереди) под сидящую фигуру: x — центр, y — уровень сиденья (ty сидящего)
function wheelchair(x, y) {
  const m = '#8a8e98', md = '#4a4e58', up = '#6a2a3a';
  let g = '';
  // большие колёса по бокам
  [-1, 1].forEach((sd) => {
    const cx = x + sd * 118, cy = y + 100;
    g += `<ellipse cx="${cx}" cy="${cy}" rx="44" ry="170" fill="none" stroke="#1e1e24" stroke-width="20"/><ellipse cx="${cx}" cy="${cy}" rx="34" ry="152" fill="none" stroke="${m}" stroke-width="5"/>`;
    for (let k = 0; k < 6; k++) g += `<path d="M${cx},${cy} L${cx + Math.cos(k * 1.047) * 30},${cy + Math.sin(k * 1.047) * 148}" stroke="${m}" stroke-width="2.5" opacity="0.8"/>`;
    g += `<circle cx="${cx}" cy="${cy}" r="12" fill="${md}"/>`;
  });
  // спинка: стойки с ручками и обивка
  [-1, 1].forEach((sd) => { g += `<path d="M${x + sd * 92},${y + 20} L${x + sd * 92},${y - 330} L${x + sd * 118},${y - 330}" stroke="${m}" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="${x + sd * 118 - (sd > 0 ? 0 : 30)}" y="${y - 340}" width="30" height="20" rx="8" fill="#1e1e24"/>`; });
  g += `<rect x="${x - 88}" y="${y - 300}" width="176" height="290" rx="14" fill="${V(up, 0.2, 0.3)}"/>`;
  // подлокотники
  [-1, 1].forEach((sd) => { g += `<path d="M${x + sd * 96},${y - 90} L${x + sd * 96},${y + 10}" stroke="${m}" stroke-width="10"/><rect x="${x + sd * 112 - 34}" y="${y - 104}" width="68" height="18" rx="8" fill="#2a2a30"/>`; });
  // сиденье
  g += `<rect x="${x - 100}" y="${y - 14}" width="200" height="40" rx="10" fill="${V(up, 0.2, 0.3)}"/><rect x="${x - 104}" y="${y + 24}" width="208" height="10" rx="4" fill="${md}"/>`;
  // трубки к подножкам, подножки и передние колёсики
  [-1, 1].forEach((sd) => {
    g += `<path d="M${x + sd * 86},${y + 30} L${x + sd * 76},${y + 250}" stroke="${m}" stroke-width="10" stroke-linecap="round"/>`;
    g += `<rect x="${x + sd * 50 - 44}" y="${y + 244}" width="88" height="14" rx="4" fill="#2a2a30"/>`;
    g += `<path d="M${x + sd * 100},${y + 30} L${x + sd * 100},${y + 268}" stroke="${m}" stroke-width="8"/><circle cx="${x + sd * 100}" cy="${y + 282}" r="18" fill="#1e1e24"/><circle cx="${x + sd * 100}" cy="${y + 282}" r="6" fill="${m}"/>`;
  });
  return g;
}
// мировые координаты точки гитары (локальные lx, ly — как в guitar())
function gpt(gx, gy, gs, rot, lx, ly) { const a = rot * Math.PI / 180; return [gx + gs * (lx * Math.cos(a) - ly * Math.sin(a)), gy + gs * (lx * Math.sin(a) + ly * Math.cos(a))]; }
// руки Мигеля на гитаре: одна зажимает гриф, другая бьёт по струнам у розетки (рисовать ПОСЛЕ гитары)
function playArms(x, y, s, o, gx, gy, gs, rot, strum = 0) {
  const p = { ...PROPS, ...o };
  const { top, sl } = geo(x, y, s, o);
  const sy = top + 40 * s, sw = 60 * s * 0.9, hr = 27 * s * (p.hand ?? 1);
  const sleeve = V(o.shirt, 0.25, 0.2), skin = o.skin;
  const [nx, ny] = gpt(gx, gy, gs, rot, 0, -300); // гриф
  const [bx, by] = gpt(gx, gy, gs, rot, 8 * strum, 62); // между розеткой и подставкой
  const lsx = x - 96 * s * sl, rsx = x + 96 * s * sl;
  // правая (от зрителя) рука — к грифу: локоть вниз и наружу
  let g = `<path d="M${rsx},${sy} Q${rsx + 70 * s},${sy + 170 * s} ${nx - 6 * s},${ny + 10 * s}" stroke="${sleeve}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`;
  g += `<circle cx="${nx}" cy="${ny}" r="${hr}" fill="${R(skin)}"/>` + [0, 1, 2].map((k) => `<ellipse cx="${nx - 10 * s + k * 9 * s}" cy="${ny - hr * 0.75}" rx="${7 * s}" ry="${10 * s}" fill="${shade(skin, -0.05)}"/>`).join('');
  // левая рука — по струнам: предплечье лежит на корпусе
  g += `<path d="M${lsx},${sy} Q${lsx - 60 * s},${sy + 150 * s} ${bx - 30 * s},${by - 30 * s}" stroke="${sleeve}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`;
  g += `<circle cx="${bx}" cy="${by}" r="${hr}" fill="${R(skin)}"/><path d="M${bx + hr * 0.4},${by + hr * 0.6} l${8 * s},${12 * s}" stroke="${shade(skin, -0.1)}" stroke-width="${9 * s}" stroke-linecap="round"/>`;
  return g;
}


// Мигель играет: гитара почти горизонтально на бедре (гриф вправо-вверх), правая рука героя (слева в кадре)
// лежит предплечьем на корпусе, кисть у розетки; левая (справа в кадре) снизу обхватывает гриф. Рисовать ПОСЛЕ фигуры.
function guitarPlay(x, y, s, o, strum = 0) {
  const p = { ...PROPS, ...o };
  const { top, ty, sl } = geo(x, y, s, o);
  const sit = o.pose === 'sit';
  const gs = 0.5 * s, rot = 70;
  // центр нижней деки (локально 0,90) — у бедра, чуть левее середины
  const tx = x - 34 * s, tyy = sit ? ty - 34 * s : ty - 6 * s;
  const a = rot * Math.PI / 180;
  const gx = tx - gs * (-90 * Math.sin(a)), gy = tyy - gs * (90 * Math.cos(a));
  const P = (lx, ly) => gpt(gx, gy, gs, rot, lx, ly);
  const sy = top + 40 * s, sw = 52 * s, hr = 25 * s * (p.hand ?? 1);
  const sleeve = V(o.shirt, 0.25, 0.2), skin = o.skin, knuckle = shade(skin, -0.12);
  let g = guitar(gx, gy, gs, rot, '#c87a3a');
  // левая рука героя (справа в кадре): плечо → локоть вниз → кисть под грифом
  const rsx = x + 92 * s * sl;
  const [nx, ny] = P(16, -330); // точка под грифом (сторона ладони)
  const [fx0, fy0] = P(-16, -350), [fx1, fy1] = P(-16, -310); // кончики пальцев сверху грифа
  g += `<path d="M${rsx},${sy} Q${rsx + 40 * s},${sy + 190 * s} ${nx},${ny + 6 * s}" stroke="${sleeve}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`;
  g += `<circle cx="${nx}" cy="${ny}" r="${hr}" fill="${R(skin)}"/>`;
  for (let k = 0; k < 4; k++) { const fx = lerp(fx0, fx1, k / 3), fy = lerp(fy0, fy1, k / 3); g += `<path d="M${lerp(nx, fx, 0.4)},${lerp(ny, fy, 0.4)} L${fx},${fy}" stroke="${knuckle}" stroke-width="${10 * s}" stroke-linecap="round"/>`; }
  // правая рука героя (слева в кадре): плечо → локоть над верхним краем нижней деки → кисть у розетки
  const lsx = x - 92 * s * sl;
  const [ex, ey] = P(-150, 110);
  const [hx, hy] = P(-6 + strum * 16, 30);
  g += `<path d="M${lsx},${sy} Q${lsx - 30 * s},${(sy + ey) / 2} ${ex},${ey}" stroke="${sleeve}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`;
  g += `<path d="M${ex},${ey} L${hx - 8 * s},${hy - 4 * s}" stroke="${sleeve}" stroke-width="${sw * 0.92}" fill="none" stroke-linecap="round"/>`;
  g += `<circle cx="${hx}" cy="${hy}" r="${hr}" fill="${R(skin)}"/><path d="M${hx + 6 * s},${hy + hr * 0.5} l${10 * s},${14 * s}" stroke="${knuckle}" stroke-width="${9 * s}" stroke-linecap="round"/>`;
  return g;
}

// ---------- предметы и окружение ----------
function marigold(x, y, r, t = 0, ph = 0) {
  let g = '';
  for (let k = 0; k < 3; k++) { const rr = r * (1 - k * 0.28); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + k * 0.3 + wave(t, 0.2, ph) * 0.05; g += `<circle cx="${x + Math.cos(a) * rr * 0.6}" cy="${y + Math.sin(a) * rr * 0.6}" r="${rr * 0.42}" fill="${['#e86a10', '#ff8a1f', '#ffb030'][k]}"/>`; } }
  return g + `<circle cx="${x}" cy="${y}" r="${r * 0.22}" fill="#ffcf50"/>`;
}
function marigoldBed(y, n, sd, t, sc = 1) {
  reseed(sd); let g = '';
  for (let i = 0; i < n; i++) { const x = rnd() * 1120 - 20, yy = y + rnd() * 80 * sc; g += `<path d="M${x},${yy} l0,${60 * sc}" stroke="#3a6a2a" stroke-width="${6 * sc}"/>` + marigold(x, yy, (22 + rnd() * 14) * sc, t, i); }
  return g;
}
function candle(x, y, s, t, ph = 0) {
  return `<rect x="${x - 14 * s}" y="${y - 60 * s}" width="${28 * s}" height="${60 * s}" rx="${4 * s}" fill="${V('#f4ead0', 0.2, 0.2)}"/>` + flame(x, y - 60 * s, 0.18 * s, t, ph);
}
// бумажная гирлянда папель-пикадо
function picado(x1, y1, x2, y2, n, t, sag = 60, sc = 1, ph = 0) {
  const cols = ['#ff3a7a', '#ffb030', '#3ac8d8', '#9a5aff', '#6ad04a', '#ff6a3a'];
  let g = `<path d="M${x1},${y1} Q${(x1 + x2) / 2},${(y1 + y2) / 2 + sag * 2} ${x2},${y2}" stroke="#2a1a14" stroke-width="${2 * sc}" fill="none"/>`;
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n, bx = lerp(x1, x2, k), by = lerp(y1, y2, k) + sag * 4 * k * (1 - k), sw = wave(t, 0.5, i + ph) * 5;
    const w = 56 * sc, h = 72 * sc, c = cols[(i + Math.floor(ph)) % cols.length];
    g += `<g transform="translate(${bx} ${by}) rotate(${sw})"><path d="M${-w / 2},0 L${w / 2},0 L${w / 2},${h} L${w / 4},${h - 10 * sc} L0,${h} L${-w / 4},${h - 10 * sc} L${-w / 2},${h} Z" fill="${c}" opacity="0.92"/><circle cx="0" cy="${h * 0.42}" r="${10 * sc}" fill="#1a1020" opacity="0.55"/><path d="M${-w * 0.3},${h * 0.2} l${8 * sc},${8 * sc} M${w * 0.3},${h * 0.2} l${-8 * sc},${8 * sc}" stroke="#1a1020" stroke-width="${4 * sc}" opacity="0.5"/></g>`;
  }
  return g;
}
function guitar(x, y, s, rot = 0, c = '#c87a3a', white = false) {
  const body = white ? '#f4f0e6' : c, edge = white ? '#3a2a20' : shade(c, -0.4);
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="-14" y="-420" width="28" height="300" fill="${V(white ? '#2a2020' : '#5a3a20', 0.2, 0.2)}"/>${[...Array(6)].map((_, i) => `<rect x="-14" y="${-400 + i * 46}" width="28" height="3" fill="#d8c080"/>`).join('')}<path d="M-26,-470 L26,-470 L20,-410 L-20,-410 Z" fill="${white ? '#f4f0e6' : '#4a2a18'}"/>${white ? `<circle cx="0" cy="-448" r="12" fill="#2a1a14"/><circle cx="-6" cy="-450" r="3" fill="#f4f0e6"/><circle cx="6" cy="-450" r="3" fill="#f4f0e6"/>` : ''}<path d="M0,-130 C-110,-140 -100,-30 -70,0 C-130,40 -130,180 0,190 C130,180 130,40 70,0 C100,-30 110,-140 0,-130 Z" fill="${V(body, 0.25, 0.25)}" stroke="${edge}" stroke-width="5"/>${white ? `<path d="M-80,100 q40,-30 80,0 q40,30 80,0" stroke="#3a2a20" stroke-width="5" fill="none"/><path d="M-60,140 q30,-20 60,0 q30,20 60,0" stroke="#d0a040" stroke-width="4" fill="none"/>` : ''}<circle cx="0" cy="10" r="34" fill="#1a100a"/><rect x="-36" y="100" width="72" height="14" rx="4" fill="#2a1a10"/>${[-9, -5, -1, 3, 7, 11].map((d) => `<path d="M${d * 0.9},-460 L${d * 1.6},108" stroke="#f4e8c8" stroke-width="1.6" opacity="0.8"/>`).join('')}</g>`;
}
function stars(n, h, t, sd = 3) { reseed(sd); let s = ''; for (let i = 0; i < n; i++) { const tw = 0.6 + 0.4 * wave(t, 0.3 + rnd() * 0.5, rnd() * 6); s += `<circle cx="${rnd() * 1080}" cy="${rnd() * h}" r="${rnd() < 0.1 ? 2.6 : 1.3}" fill="#fff" opacity="${(0.3 + rnd() * 0.6) * tw}"/>`; } return s; }
// городок Санта-Сесилия: дома с плоскими крышами, колокольня
function town(y0, sd, sc, lit, tone = '#3a2430') {
  reseed(sd); let g = '', x = -60;
  const cols = ['#c86a4a', '#d8a050', '#5a8a9a', '#c84a6a', '#8a6aa8', '#e0c080'];
  while (x < 1140) {
    const w = (90 + rnd() * 110) * sc, h = (90 + rnd() * 120) * sc, c = shade(cols[Math.floor(rnd() * cols.length)], -0.45);
    g += `<rect x="${x}" y="${y0 - h}" width="${w}" height="${h + 300}" fill="${c}"/><rect x="${x - 4}" y="${y0 - h - 8 * sc}" width="${w + 8}" height="${10 * sc}" fill="${shade(c, -0.25)}"/>`;
    for (let wx = x + 16 * sc; wx < x + w - 30 * sc; wx += 40 * sc) if (rnd() < lit) g += `<rect x="${wx}" y="${y0 - h + 30 * sc}" width="${18 * sc}" height="${26 * sc}" rx="${8 * sc}" fill="#ffc870" opacity="${0.6 + rnd() * 0.4}"/>`;
    x += w;
  }
  return g;
}
function belltower(x, y, s, c = '#4a2a30') {
  return `<g fill="${c}"><rect x="${x - 50 * s}" y="${y - 380 * s}" width="${100 * s}" height="${380 * s + 300}"/><rect x="${x - 62 * s}" y="${y - 400 * s}" width="${124 * s}" height="${24 * s}"/><rect x="${x - 40 * s}" y="${y - 520 * s}" width="${80 * s}" height="${130 * s}"/><path d="M${x - 46 * s},${y - 520 * s} Q${x},${y - 620 * s} ${x + 46 * s},${y - 520 * s} Z"/><rect x="${x - 3 * s}" y="${y - 680 * s}" width="${6 * s}" height="${70 * s}"/><rect x="${x - 20 * s}" y="${y - 660 * s}" width="${40 * s}" height="${6 * s}"/></g><path d="M${x - 18 * s},${y - 430 * s} L${x - 18 * s},${y - 480 * s} Q${x},${y - 505 * s} ${x + 18 * s},${y - 480 * s} L${x + 18 * s},${y - 430 * s} Z" fill="#ffc870" opacity="0.8"/>`;
}
// многоярусный город мёртвых в огнях
function deadCity(cx, by, sc, t, sd = 9) {
  reseed(sd); let g = '';
  const lights = ['#ffd060', '#ff5aa8', '#3ad8e8', '#b07aff', '#ff8a3a'];
  for (let tier = 0; tier < 6; tier++) {
    const w = (1100 - tier * 150) * sc, yb = by - tier * 120 * sc, x0 = cx - w / 2;
    let x = x0;
    while (x < x0 + w) {
      const bw = (40 + rnd() * 60) * sc, bh = (90 + rnd() * 120) * sc, c = shade(['#3a2a6a', '#2a3a6a', '#4a2a5a', '#2a4a6a'][Math.floor(rnd() * 4)], rnd() * 0.15);
      g += `<rect x="${x}" y="${yb - bh}" width="${bw}" height="${bh + 20 * sc}" fill="${c}"/>`;
      if (rnd() < 0.3) g += `<path d="M${x - 4},${yb - bh} L${x + bw / 2},${yb - bh - 30 * sc} L${x + bw + 4},${yb - bh} Z" fill="${shade(c, -0.15)}"/>`;
      for (let wy = yb - bh + 12 * sc; wy < yb; wy += 22 * sc) for (let wx = x + 6 * sc; wx < x + bw - 8 * sc; wx += 14 * sc) if (rnd() < 0.42) g += `<rect x="${wx}" y="${wy}" width="${6 * sc}" height="${9 * sc}" fill="${lights[Math.floor(rnd() * lights.length)]}" opacity="${0.55 + 0.45 * (0.5 + 0.5 * wave(t, 0.2 + rnd() * 0.3, rnd() * 6))}"/>`;
      x += bw + 2 * sc;
    }
  }
  // центральная башня и гирлянды огней
  g += `<rect x="${cx - 40 * sc}" y="${by - 980 * sc}" width="${80 * sc}" height="${300 * sc}" fill="#4a3a7a"/><path d="M${cx - 50 * sc},${by - 980 * sc} L${cx},${by - 1080 * sc} L${cx + 50 * sc},${by - 980 * sc} Z" fill="#5a4a8a"/>${glow(cx, by - 1000 * sc, 160 * sc, '#ffe0a0', 0.6)}`;
  for (let k = 0; k < 4; k++) { const yy = by - (150 + k * 180) * sc; for (let i = 0; i < 26; i++) g += `<circle cx="${cx - 460 * sc + i * 36 * sc + k * 20 * sc}" cy="${yy + Math.sin(i * 0.6) * 12 * sc}" r="${3.5 * sc}" fill="${lights[(i + k) % 5]}" opacity="${0.6 + 0.4 * wave(t, 0.7, i)}"/>`; }
  return g + glow(cx, by - 300 * sc, 700 * sc, '#b07aff', 0.25);
}
// мост из лепестков бархатцев в перспективе: от низа кадра к городу
function petalBridge(t, x0, y0, wb, x1, y1, wt, sd = 4, n = 260) {
  reseed(sd);
  let g = `<path d="M${x0 - wb / 2},${y0} Q${(x0 + x1) / 2 - wb * 0.2},${(y0 + y1) / 2 - 60} ${x1 - wt / 2},${y1} L${x1 + wt / 2},${y1} Q${(x0 + x1) / 2 + wb * 0.2},${(y0 + y1) / 2 - 60} ${x0 + wb / 2},${y0} Z" fill="${grad([[0, '#ffb030'], [0.5, '#ff8a1f'], [1, '#ff6a10']])}"/>`;
  g += glow(x0, y0 - 200, wb * 0.8, '#ffb030', 0.35) + glow(x1, y1, wt * 3, '#ff8a1f', 0.4);
  for (let i = 0; i < n; i++) {
    const k = rnd(), u = rnd() - 0.5, w = lerp(wb, wt, k), px = lerp(x0, x1, k) + u * w * 0.95, py = lerp(y0, y1, k) + Math.sin(k * Math.PI) * -60 * 0;
    const r = lerp(14, 3, k);
    g += `<circle cx="${px}" cy="${py + (rnd() - 0.5) * 20 * (1 - k)}" r="${r}" fill="${['#ffcf50', '#ff9a20', '#e86a10'][Math.floor(rnd() * 3)]}" opacity="${0.6 + 0.4 * wave(t, 0.4, i)}"/>`;
  }
  // лепестки, слетающие с краёв
  for (let i = 0; i < 26; i++) { const k = ((t * 0.12 + rnd()) % 1), sx = lerp(x0, x1, rnd()) + (rnd() - 0.5) * 300; g += `<circle cx="${sx + wave(t, 0.3, i) * 30}" cy="${lerp(y1, 1960, k)}" r="${3 + rnd() * 4}" fill="#ffb030" opacity="${0.7 * (1 - k)}"/>`; }
  return g;
}

const shots = {
  // 1. Хук. Крупно Мигель на плоской крыше под звёздами, прижимает гитару, смотрит в камеру — растерян и упрям.
  //    Камера плавно отъезжает: слева внизу светится окно, где абуэлита грозит тапком; справа вдали площадь с музыкантами.
  rooftop(t, T) {
    const k = ease(t / T), choose = ease(clamp((t - at(2.0)) / 1.0));
    const lookSide = t < at(1.4) ? 0 : t < at(2.6) ? lerp(0, 0.8, ease((t - at(1.4)) / 0.4)) : lerp(0.8, -0.8, ease((t - at(2.6)) / 0.5));
    return {
      cam: { z: lerp(1.28, 1.0, k), x: lerp(0, 0, k), y: lerp(-230, 0, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#0e0a2a'], [0.5, '#3a1e4a'], [0.75, '#a84a4a'], [1, '#e88a4a']])}"/>`,
        stars(90, 900, t, 2),
        glow(820, 1100, 520, '#ffc870', 0.25),
        // площадь с беседкой и музыкантами справа вдали
        `<g transform="translate(0 0)">${town(1180, 3, 0.7, 0.5)}</g>`,
        belltower(260, 1180, 0.8, '#3a2030'),
        `<g><rect x="660" y="1060" width="280" height="14" fill="#5a3a3a"/><path d="M650,1060 Q800,960 950,1060 Z" fill="#7a3a3a"/>${[690, 760, 830, 900].map((xx) => `<rect x="${xx}" y="1074" width="6" height="90" fill="#5a3a3a"/>`).join('')}${glow(800, 1090, 240, '#ffd080', 0.55)}${[720, 790, 860].map((xx, i) => person(xx, 1160, 0.16, { shirt: '#1a1418', skin: '#1a1418', hair: '#1a1418', beard: false, fedora: '#1a1418', sil: SILM(), arms: i === 1 ? 'raise' : 'hold' })).join('')}</g>`,
        picado(560, 980, 1100, 940, 9, t, 30, 0.55, 0),
        // крыша и дом слева, окно с семьёй
        `<rect x="-40" y="1250" width="1160" height="700" fill="${V('#8a4a3a', 0.1, 0.35)}"/><rect x="-40" y="1236" width="1160" height="22" fill="#6a3426"/>`,
        `<rect x="-40" y="1330" width="460" height="640" fill="${V('#c8805a', 0.1, 0.35)}"/>`,
        `<rect x="60" y="1400" width="280" height="220" fill="${grad([[0, '#ffd890'], [1, '#e8a050']])}"/>${glow(200, 1510, 260, '#ffc870', 0.5)}`,
        // абуэлита в окне (обрезана рамой), грозит розовым тапком
        (def(`<clipPath id="win1"><rect x="60" y="1400" width="280" height="220"/></clipPath>`), `<g clip-path="url(#win1)">${human(190, 1745, 0.42, { ...ABU, arms: 'raise', look: 0.6, frown: 0.7 + 0.2 * wave(t, 1), blink: blink(t, 0.6) })}<g transform="rotate(${-30 + wave(t, 2) * 12} 264 1448)"><ellipse cx="264" cy="1436" rx="16" ry="34" fill="#e86a9a"/><path d="M252,1426 q12,-14 24,0" stroke="#fff" stroke-width="6" fill="none"/></g></g>`),
        `<rect x="52" y="1392" width="296" height="236" fill="none" stroke="#5a2a1e" stroke-width="16"/>`,
        picado(-40, 1300, 500, 1290, 8, t, 20, 0.6, 3),
        marigoldBed(1830, 12, 5, t, 0.9),
        // Мигель крупно
        floorShadow(600, 1780, 180),
        human(600, 1780, 1.05, { ...MIG, arms: 'hold', hand: 0.01, look: lookSide, frown: lerp(-0.1, 0.35, choose), worried: choose > 0.4, blink: blink(t, 0.4), nod: wave(t, 0.3) * 0.4 }),
        guitarPlay(600, 1780, 1.05, MIG, wave(t, 1.6)),
        grade('#ff9a50', 0.2),
        topShade(820, 0.45),
      ],
    };
  },

  // 2. Тайник на чердаке: свечи, самодельная гитара, пластинки, плакаты певца в белом костюме.
  //    Мигель сидит на ящике и играет; на «нельзя» замирает и испуганно косится на люк в полу.
  attic(t, T) {
    const k = ease(t / T), scare = ease(clamp((t - at(3.9)) / 0.5)), strum = scare > 0.5 ? 0 : wave(t, 2.2) * 8;
    return {
      cam: { z: lerp(1.0, 1.1, k) + 0.04 * scare, x: lerp(30, -30, k), y: lerp(0, -40, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#1a100c'], [1, '#3a2418']])}"/>`,
        // скат крыши и балки
        `<path d="M-40,300 L1120,700 L1120,1400 L-40,1400 Z" fill="${grad([[0, '#3a2618'], [1, '#5a3a24']])}"/>`,
        [...Array(7)].map((_, i) => `<path d="M${-40 + i * 180},${300 + i * 62} L${-40 + i * 180},1400" stroke="#2a1a10" stroke-width="22"/>`).join(''),
        // плакаты кумира — певец в белом с гитарой (силуэт без лица)
        [[150, 760, -4], [420, 820, 3], [760, 940, -2]].map(([px, py, r], i) => `<g transform="rotate(${r} ${px} ${py})"><rect x="${px - 110}" y="${py - 150}" width="220" height="300" fill="${['#e8d4a8', '#d8b878', '#e0c890'][i]}"/><rect x="${px - 96}" y="${py - 136}" width="192" height="200" fill="${['#8a2a2a', '#2a4a6a', '#6a2a4a'][i]}"/><circle cx="${px}" cy="${py - 80}" r="26" fill="#f4ead0"/><path d="M${px - 24},${py - 104} q24,-24 48,0 z" fill="#1a1010"/><path d="M${px - 40},${py - 50} L${px + 40},${py - 50} L${px + 34},${py + 60} L${px - 34},${py + 60} Z" fill="#f4f0e6"/><path d="M${px - 60},${py + 20} l120,-60" stroke="#c89a50" stroke-width="10"/><rect x="${px - 80}" y="${py + 80}" width="160" height="16" fill="#3a1a14" opacity="0.7"/><rect x="${px - 60}" y="${py + 106}" width="120" height="10" fill="#3a1a14" opacity="0.5"/></g>`).join(''),
        // полка с пластинками
        `<rect x="40" y="1080" width="300" height="16" fill="#2a1a10"/>${[0, 1, 2, 3, 4].map((i) => `<circle cx="${80 + i * 56}" cy="1040" r="40" fill="#141010"/><circle cx="${80 + i * 56}" cy="1040" r="12" fill="${['#ff8a1f', '#3ac8d8', '#c84a6a', '#ffd040', '#9a5aff'][i]}"/>`).join('')}`,
        // пол и люк
        `<rect x="-40" y="1400" width="1160" height="560" fill="${grad([[0, '#4a2e1a'], [1, '#2a1a10']])}"/>${[...Array(8)].map((_, i) => `<path d="M-40,${1440 + i * 70} L1120,${1440 + i * 70}" stroke="#2a1a10" stroke-width="3" opacity="0.6"/>`).join('')}`,
        `<g><path d="M720,1720 L960,1720 L1000,1840 L690,1840 Z" fill="#1a100a"/><path d="M720,1720 L960,1720 L1000,1840 L690,1840 Z" fill="none" stroke="#6a4a2a" stroke-width="8"/>${glow(845, 1780, 120, '#ffc870', 0.25 + 0.15 * scare)}</g>`,
        // свечи
        [[90, 1460, 0], [170, 1490, 1], [960, 1460, 2], [1010, 1500, 3], [380, 1100, 4]].map(([cx, cy, ph]) => candle(cx, cy, 0.9, t, ph)).join(''),
        // ящик и Мигель
        `<rect x="380" y="1520" width="320" height="200" fill="${V('#8a5a30', 0.15, 0.3)}"/><path d="M380,1580 L700,1580 M380,1650 L700,1650" stroke="#5a3a1a" stroke-width="5"/>`,
        floorShadow(540, 1730, 220),
        human(540, 1530, 0.95, { ...MIG, pose: 'sit', sitLegs: true, shin: 160, shoes: '#c8c0b0', arms: 'hold', hand: 0.01, look: lerp(-0.3, 1, scare), lookUp: lerp(0.3, -0.5, scare), frown: lerp(-0.2, 0.4, scare), worried: scare > 0.4, open: 0.6 * scare, smile: false, blink: blink(t, 0.8), nod: wave(t, 0.5) * 0.4 + (scare > 0.5 ? 0 : wave(t, 1.1) * 0.6) }),
        guitarPlay(540, 1530, 0.95, { ...MIG, pose: 'sit' }, strum / 8),
        glow(540, 1300, 520, '#ffb060', 0.22),
        grade('#ff9a50', 0.22),
        topShade(820, 0.5),
      ],
    };
  },

  // 3. Нижний ракурс: семейная мастерская — стены обуви, родные шьют сапоги; в центре алтарь с фото,
  //    где у мужчины оторвана голова. На «ушёл» камера поднимается к фото; на «ненавидит» тётя с силой бьёт молотком.
  workshop(t, T) {
    const k = ease(t / T), up = ease(clamp((t - at(1.0)) / 1.6)), back = ease(clamp((t - at(3.0)) / 1.4));
    const hit = Math.max(0, Math.sin(t * 5.2)) ** 6, bang = Math.max(0, Math.sin((t - at(5.0)) * 7)) * (t > at(5.0) ? 1 : 0);
    return {
      cam: { z: lerp(1.0, 1.08, k) + 0.18 * up * (1 - back), x: lerp(-20, 20, k), y: -200 * up * (1 - back) + lerp(0, -20, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#2a1a12'], [1, '#5a3a24']])}"/>`,
        // стены с полками обуви
        [...Array(6)].map((_, r) => `<rect x="-40" y="${560 + r * 150}" width="1160" height="14" fill="#3a2414"/>` + [...Array(14)].map((_, i) => { reseed(r * 20 + i); const c = ['#4a2a1a', '#6a3a20', '#2a1a14', '#8a5a30', '#c8a070'][Math.floor(rnd() * 5)]; const bx = -20 + i * 82; return (bx > 300 && bx < 700 && r < 3) ? '' : `<path d="M${bx},${560 + r * 150} l0,-60 q4,-12 18,-12 l14,0 l0,40 q30,4 36,32 Z" fill="${c}"/>`; }).join('')).join(''),
        // алтарь (офренда) в центре
        `<rect x="330" y="620" width="420" height="560" fill="${V('#7a3a2a', 0.15, 0.3)}"/><rect x="310" y="620" width="460" height="24" fill="#5a2a1e"/>${picado(320, 600, 760, 600, 6, t, 10, 0.55, 2)}`,
        // фото: женщина с девочкой, рядом мужчина с оторванной головой
        `<g transform="translate(540 815) scale(1.3) translate(-540 -815) rotate(-2 540 820)"><rect x="410" y="700" width="260" height="230" fill="#e8dcc0"/><rect x="424" y="714" width="232" height="190" fill="${grad([[0, '#a8987a'], [1, '#6a5a44']])}"/>` +
          `<circle cx="470" cy="780" r="22" fill="#5a4a3a"/><path d="M448,800 L492,800 L500,904 L440,904 Z" fill="#4a3a2e"/><circle cx="504" cy="840" r="14" fill="#6a5a48"/><path d="M490,852 L518,852 L522,904 L486,904 Z" fill="#5a4a3a"/>` +
          `<path d="M556,800 L620,800 L628,904 L548,904 Z" fill="#3a2e24"/><rect x="560" y="720" width="70" height="80" fill="#e8dcc0"/><path d="M560,800 l10,-8 l10,8 l10,-8 l10,8 l10,-8 l10,8 l10,-8" stroke="#c8b898" stroke-width="3" fill="none"/>` +
          `<path d="M600,840 l40,-40" stroke="#8a5a30" stroke-width="8"/><path d="M620,780 C590,780 590,820 610,830 C600,850 630,860 640,840 C660,830 650,790 620,780 Z" fill="#6a4a30" opacity="0.6"/></g>`,
        `${candle(380, 1170, 0.8, t, 1)}${candle(700, 1170, 0.8, t, 2)}${marigold(450, 1150, 30, t)}${marigold(630, 1150, 30, t, 1)}`,
        // верстаки и родные
        `<rect x="-40" y="1300" width="1160" height="660" fill="${grad([[0, '#6a4428'], [1, '#2a1a10']])}"/>`,
        human(170, 1720, 0.95, { ...TIO, arms: 'table', look: 0.4, blink: blink(t, 0.3), nod: hit * 1.2 }),
        human(910, 1720, 0.95, { ...TIA, arms: 'table', look: lerp(-0.4, -0.9, back), frown: lerp(0.1, 0.7, back), blink: blink(t, 1.3), nod: bang * 1.2 }),
        `<rect x="-40" y="1520" width="420" height="40" fill="${V('#8a5a30', 0.2, 0.3)}"/><rect x="0" y="1560" width="30" height="300" fill="#5a3a1a"/><rect x="320" y="1560" width="30" height="300" fill="#5a3a1a"/><path d="M130,1520 l0,-50 q4,-10 16,-10 l12,0 l0,36 q26,4 30,24 Z" fill="#6a3a20"/>`,
        `<rect x="700" y="1520" width="420" height="40" fill="${V('#8a5a30', 0.2, 0.3)}"/><rect x="720" y="1560" width="30" height="300" fill="#5a3a1a"/><rect x="1060" y="1560" width="30" height="300" fill="#5a3a1a"/><path d="M880,1520 l0,-60 q4,-12 18,-12 l14,0 l0,44 q30,4 36,28 Z" fill="#2a1a14"/>`,
        `<g transform="rotate(${-40 + bang * 50} 990 1500)"><rect x="984" y="1380" width="12" height="130" fill="#8a5a30"/><rect x="964" y="1370" width="52" height="26" rx="4" fill="#4a4a50"/></g>`,
        `<g transform="rotate(${-30 + hit * 40} 250 1500)"><rect x="244" y="1390" width="12" height="120" fill="#8a5a30"/><rect x="226" y="1380" width="48" height="24" rx="4" fill="#4a4a50"/></g>`,
        glow(540, 900, 600, '#ffc870', 0.2),
        grade('#ff9a50', 0.22),
        topShade(760, 0.5),
      ],
    };
  },

  // 4. Крупно: Коко в инвалидном кресле у окна, тёплый свет; Мигель сидит рядом и держит её руку.
  //    На коленях старое фото. На «никого не узнаёт» она смотрит мимо него, Мигель грустно опускает глаза.
  coco(t, T) {
    const k = ease(t / T), lost = ease(clamp((t - at(2.8)) / 0.8));
    return {
      cam: { z: lerp(1.04, 1.14, k), x: lerp(-30, 20, k), y: lerp(10, -40, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#3a2418'], [1, '#6a4028']])}"/>`,
        // окно с закатом и бархатцами на подоконнике
        `<rect x="140" y="560" width="520" height="640" fill="${grad([[0, '#f8c070'], [0.6, '#f09050'], [1, '#c86040']])}"/>${glow(400, 900, 500, '#ffd090', 0.5)}${town(1200, 7, 0.55, 0.3, '#6a3a30')}`,
        `<rect x="140" y="560" width="520" height="640" fill="none" stroke="#5a3420" stroke-width="30"/><rect x="392" y="560" width="16" height="640" fill="#5a3420"/><rect x="110" y="1190" width="580" height="30" fill="#7a4a2a"/>${marigold(200, 1160, 34, t)}${marigold(290, 1170, 28, t, 1)}${candle(600, 1190, 0.9, t, 2)}`,
        picado(-40, 520, 1120, 500, 12, t, 20, 0.5, 1),
        `<rect x="-40" y="1500" width="1160" height="460" fill="${grad([[0, '#5a3420'], [1, '#2a1a10']])}"/>`,
        // кресло-коляска
        wheelchair(700, 1320),
        human(700, 1320, 1.0, { ...COCO, pose: 'sit', sitLegs: true, shin: 200, shoes: '#3a2a2a', arms: 'table', look: lerp(-0.6, 0.5, lost), lookUp: lerp(0, 0.4, lost), closed: lost < 0.2 && blink(t, 0.5), squint: true, blink: blink(t, 0.5) }),
        // фото на коленях
        `<g transform="rotate(-8 700 1350)"><rect x="640" y="1300" width="120" height="96" fill="#e8dcc0"/><rect x="648" y="1308" width="104" height="72" fill="#8a7a62"/><circle cx="680" cy="1330" r="10" fill="#4a3a2e"/><circle cx="720" cy="1330" r="10" fill="#4a3a2e"/></g>`,
        // Мигель рядом на табурете, держит её руку
        `<rect x="370" y="1530" width="200" height="30" fill="#7a4a2a"/><rect x="390" y="1560" width="20" height="300" fill="#5a3a1a"/><rect x="530" y="1560" width="20" height="300" fill="#5a3a1a"/>`,
        // правая рука Мигеля вытянута к руке Коко (arms: 'point'), левая лежит вдоль тела
        human(470, 1530, 0.92, { ...MIG, pose: 'sit', sitLegs: true, shin: 160, shoes: '#c8c0b0', arms: 'point', look: 1, lookUp: lerp(0.4, -0.3, lost), frown: lerp(-0.2, 0.3, lost), worried: lost > 0.4, blink: blink(t, 1.4), nod: wave(t, 0.4) * 0.4 + lost * 1.5 }),
        glow(450, 1000, 700, '#ffc070', 0.25),
        grade('#ffa060', 0.25),
        topShade(760, 0.45),
      ],
    };
  },

  // 5. Ночное кладбище: склеп в бархатцах и свечах, на стене белая гитара. Мигель тянется к струнам;
  //    на «трогает» — вспышка, лепестки взлетают; на «скелетов» вокруг проходят скелеты, Мигель в ужасе.
  //    Пасхалка: табличка у склепа «kinoplot.film».
  crypt(t, T) {
    const k = ease(t / T), touch = at(1.7), flash = clamp(1 - Math.abs(t - touch - 0.3) / 0.35), after = ease(clamp((t - touch - 0.2) / 0.6));
    const sk = ease(clamp((t - at(3.9)) / 0.9)), walk = t * 1.2;
    return {
      cam: { z: lerp(1.0, 1.06, k) + 0.06 * after, x: lerp(20, -20, k), y: lerp(-10, -30, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#0a0a24'], [0.6, '#1a1a3a'], [1, '#2a1e2a']])}"/>`,
        stars(70, 800, t, 8),
        // дальние надгробия со свечами
        (() => { reseed(14); let g = ''; for (let i = 0; i < 9; i++) { const x = 40 + i * 120 + rnd() * 30, y = 1250 + rnd() * 40; g += `<path d="M${x - 30},${y} L${x - 30},${y - 70} Q${x},${y - 100} ${x + 30},${y - 70} L${x + 30},${y} Z" fill="#2a2638"/>${glow(x, y - 10, 60, '#ffb060', 0.5)}`; } return g; })(),
        // склеп
        `<path d="M220,1420 L220,700 L540,560 L860,700 L860,1420 Z" fill="${V('#6a6a7a', 0.15, 0.4)}"/><path d="M200,710 L540,540 L880,710 L860,730 L540,580 L220,730 Z" fill="#8a8a9a"/>`,
        `<rect x="320" y="800" width="440" height="560" fill="#1e1a28"/>${glow(540, 1000, 340, '#ffe0a0', 0.25 + 0.8 * flash)}`,
        // гитара на стене склепа
        guitar(540, 1080, 0.8, 0, '#f4f0e6', true),
        // табличка с пасхалкой
        `<rect x="420" y="740" width="240" height="44" rx="4" fill="#4a4a58"/><text x="540" y="770" text-anchor="middle" font-family="Georgia,serif" font-size="20" fill="#c8c8d8" opacity="0.7">kinoplot.film</text>`,
        // бархатцы и свечи у входа
        marigoldBed(1360, 18, 6, t, 1.0),
        [240, 300, 780, 840].map((cx, i) => candle(cx, 1440, 0.9, t, i)).join(''),
        `<rect x="-40" y="1440" width="1160" height="520" fill="${grad([[0, '#2a2030'], [1, '#141018']])}"/>`,
        // скелеты проходят мимо
        `<g opacity="${sk}">${skeleton(150 + walk * 30, 1760, 0.9, { dress: '#7a3a8a', arms: 'run', step: Math.sin(t * 6), paint: '#3ac8d8', look: 1, t })}${skeleton(960 - walk * 30, 1740, 0.85, { jacket: '#3a5a4a', pants: '#2a2a3a', arms: 'run', step: Math.sin(t * 6 + 1), paint: '#ffd040', paint2: '#ff5aa8', look: -1, t })}</g>`,
        // Мигель тянется к гитаре
        floorShadow(540, 1820, 170),
        human(540, 1820, 0.95, { ...MIG, arms: t < touch + 0.3 ? 'raise' : 'down', look: sk > 0.3 ? Math.sin(t * 2.4) : 0, lookUp: lerp(0.6, 0, after), frown: lerp(0, 0.4, sk), worried: sk > 0.3, open: 0.8 * sk, blink: blink(t, 0.4) }),
        // взлетающие лепестки
        (() => { if (after <= 0) return ''; reseed(21); let g = ''; for (let i = 0; i < 60; i++) { const a = rnd() * Math.PI * 2, d = (t - touch) * (200 + rnd() * 300); g += `<circle cx="${540 + Math.cos(a) * d}" cy="${1200 + Math.sin(a) * d * 0.7 - (t - touch) * 120}" r="${4 + rnd() * 6}" fill="${['#ffcf50', '#ff9a20', '#e86a10'][i % 3]}" opacity="${clamp(1.2 - (t - touch) / 3)}"/>`; } return g; })(),
        `<rect width="1080" height="1920" fill="#fff4d0" opacity="${0.7 * flash}"/>`,
        grade('#7a5aff', 0.22 * after),
        topShade(800, 0.5),
      ],
    };
  },

  // 6. План 1 — общий: мост из светящихся лепестков к многоярусному городу мёртвых, на горизонте розовеет небо.
  //    На «а семья ставит условие» растворение → план 2: прапрабабушка-скелет в фиолетовом, строго протягивает лепесток бархатца.
  bridge(t, T) {
    const cut = at(3.6), mix = ease(clamp((t - cut) / 0.6));
    const kA = ease(clamp(t / (cut + 0.6))), dawn = ease(clamp((t - at(2.6)) / 1.2));
    const A = [
      `<rect width="1080" height="1920" fill="${grad([[0, '#0e0828'], [0.5, '#2a1a5a'], [0.72, lerp(0, 1, dawn) > 0.5 ? '#8a4a8a' : '#4a2a6a'], [1, '#1a1430']])}"/>`,
      stars(80, 900, t, 5),
      `<rect x="-40" y="1060" width="1160" height="80" fill="${grad([[0, '#ff8aa8', 0], [0.5, '#ffa0a0', 0.6 * dawn], [1, '#ff8aa8', 0]], false)}"/>`,
      deadCity(560, 1120, 0.78, t, 9),
      `<rect x="-40" y="1110" width="1160" height="860" fill="${grad([[0, '#1a2a5a'], [1, '#080a1a']])}"/>`,
      [...Array(12)].map((_, i) => `<path d="M${-40 + i * 100 + wave(t, 0.2, i) * 20},${1200 + i * 50} l${60 + i * 6},0" stroke="#5ac8e8" stroke-width="3" opacity="0.3"/>`).join(''),
      petalBridge(t, 540, 1980, 900, 560, 1120, 140, 4, 300),
      // Мигель маленький на мосту, идёт к городу
      human(560, 1560 - kA * 60, 0.34, { ...MIG, arms: 'down', step: Math.sin(t * 5), look: 0, blink: false }),
      skeleton(680, 1420 - kA * 30, 0.32, { dress: '#7a3a8a', arms: 'down', step: Math.sin(t * 5 + 1) }),
      skeleton(420, 1380 - kA * 30, 0.3, { jacket: '#3a5a4a', arms: 'down', step: Math.sin(t * 5 + 2), paint: '#ffd040' }),
      grade('#b07aff', 0.15),
      topShade(820, 0.45),
    ];
    const tb = Math.max(0, t - cut), kB = ease(tb / Math.max(0.1, T - cut)), stern = ease(clamp((t - at(5.0)) / 0.8));
    const B = [
      `<rect width="1080" height="1920" fill="${grad([[0, '#1a0e3a'], [1, '#3a1a4a']])}"/>`,
      `<g opacity="0.6" transform="translate(0 120)">${deadCity(540, 1200, 0.9, t, 11)}</g>`,
      `<rect x="-40" y="1300" width="1160" height="680" fill="${grad([[0, '#ff9a20'], [1, '#c85a10']])}"/>${glow(540, 1400, 700, '#ffb030', 0.45)}`,
      (() => { reseed(31); let g = ''; for (let i = 0; i < 140; i++) g += `<circle cx="${rnd() * 1080}" cy="${1310 + rnd() * 650}" r="${3 + rnd() * 8}" fill="${['#ffcf50', '#ff9a20', '#e86a10'][i % 3]}" opacity="0.8"/>`; return g; })(),
      floorShadow(540, 1840, 220, 0.4),
      skeleton(540, 1840, 1.6, { dress: '#5a2a7a', bun: true, arms: tb > 0.3 ? 'offer' : 'hips', paint: '#ff5aa8', paint2: '#ffd040', look: lerp(0.3, 0, kB), brow: stern * 1.5, smile: lerp(0.2, -0.4, stern), nod: wave(t, 0.4) * 0.5, t }),
      glow(540 + 160 * 1.6, 1840 - 460 * 1.6, 120, ORANGE, 0.5 * clamp(tb / 0.5)),
      grade('#b07aff', 0.18),
      topShade(820, 0.5),
    ];
    return {
      cam: { z: 1 },
      els: [
        mix > 0 ? camG({ z: lerp(1.0, 1.08, kB), y: lerp(30, -30, kB) }, B) : '',
        mix < 1 ? camG({ z: lerp(1.0, 1.25, kA), y: lerp(0, 180, kA) }, A, 1 - mix) : '',
      ],
    };
  },

  // 7. Улица мира мёртвых: разноцветные дома ярусами, фонари, гирлянды. Мигель бежит к камере, на щеке проступают кости;
  //    рядом скелет Эктор в соломенной шляпе с шейным платком — на «Эктором» подмигивает, на «спешить» оглядывается.
  run(t, T) {
    const k = ease(t / T), runP = t * 8.5, wink = t > at(2.9) && t < at(3.6), look = ease(clamp((t - at(4.2)) / 0.4));
    const s = lerp(1.0, 1.2, k), bob = Math.abs(Math.sin(runP)) * 12;
    return {
      cam: { z: lerp(1.0, 1.08, k), x: wave(t, 0.3) * 8, y: 0 },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#0e0a2a'], [0.6, '#2a1a4a'], [1, '#1a1030']])}"/>`,
        stars(50, 600, t, 12),
        `<g opacity="0.85">${deadCity(540, 1100, 0.55, t, 12)}</g>`,
        // дома по сторонам улицы в перспективе
        `<path d="M-40,320 L330,860 L330,1260 L-40,1720 Z" fill="${grad([[0, '#5a2a6a'], [1, '#2a1a4a']], false)}"/><path d="M1120,320 L750,860 L750,1260 L1120,1720 Z" fill="${grad([[0, '#2a3a6a'], [1, '#4a2a6a']], false)}"/>`,
        [0, 1, 2, 3].map((i) => `<rect x="${30 + i * 70}" y="${880 + i * 60}" width="42" height="64" rx="18" fill="${['#ffd060', '#ff5aa8', '#3ad8e8', '#ffd060'][i]}" opacity="0.75" transform="skewY(-30)"/><rect x="${930 - i * 70}" y="${380 + i * 60}" width="42" height="64" rx="18" fill="${['#3ad8e8', '#ffd060', '#b07aff', '#ff5aa8'][i]}" opacity="0.7" transform="skewY(30)"/>`).join(''),
        picado(0, 700, 1080, 700, 12, t, 60, 0.7, 2),
        picado(120, 900, 960, 900, 9, t, 40, 0.5, 4),
        [[200, 1000], [880, 1000]].map(([lx, ly]) => `${glow(lx, ly, 140, '#ffd060', 0.55)}<circle cx="${lx}" cy="${ly}" r="22" fill="#ffe8a0"/>`).join(''),
        // мостовая
        `<path d="M-40,1720 L330,1260 L750,1260 L1120,1720 L1120,1960 L-40,1960 Z" fill="${grad([[0, '#3a2a4a'], [1, '#1a1020']])}"/>`,
        [...Array(9)].map((_, i) => `<path d="M${330 - i * 45},${1290 + i * 75} L${750 + i * 45},${1290 + i * 75}" stroke="#4a3a5a" stroke-width="3" opacity="0.6"/>`).join(''),
        (() => { reseed(41); let g = ''; for (let i = 0; i < 30; i++) { const kk = (rnd() + t * 0.3) % 1; g += `<circle cx="${540 + (rnd() - 0.5) * 900 * kk}" cy="${1280 + kk * 680}" r="${3 + kk * 6}" fill="#ffb030" opacity="${0.7 * kk}"/>`; } return g; })(),
        floorShadow(340, 1900, 150 * s), floorShadow(760, 1900, 150 * s),
        skeleton(760, 1900 - Math.abs(Math.sin(runP + 1.2)) * 12, s * 1.05, { jacket: '#6a4a30', pants: '#5a4a3a', scarf: '#d84a6a', hat: true, arms: 'run', step: Math.sin(runP + 1.2), lean: 4, wink, goldTooth: true, look: lerp(-0.8, 0.9, look), smile: 0.8, paint: '#3ac8d8', paint2: '#ff5aa8', t }),
        human(340, 1900 - bob, s * 0.92, { ...MIG, arms: 'pull', step: Math.sin(runP), lean: 5 + Math.sin(runP) * 2, look: 0.4, frown: 0.35, bones: lerp(0.5, 0.9, k), blink: false }),
        grade('#7a5aff', 0.2),
        topShade(820, 0.5),
      ],
    };
  },

  // 8. Мелькающий кадр без контекста: огромная сцена в огнях, прожекторы, толпа скелетов поднимает руки.
  //    На «после которого» растворение → две золотые статуэтки на бархате в гирляндах; тёплый свет домашнего алтаря.
  stage(t, T) {
    const cut = at(1.7), mix = ease(clamp((t - cut) / 0.5));
    const kA = ease(clamp(t / (cut + 0.5)));
    const A = [
      `<rect width="1080" height="1920" fill="${grad([[0, '#0a0620'], [1, '#2a1040']])}"/>`,
      // прожекторы
      [-1, 1].map((sd) => `<path d="M${540 + sd * 500},-40 L${540 + sd * 60 + wave(t, 0.4, sd) * 80},1280 L${540 + sd * 260 + wave(t, 0.4, sd) * 80},1280 Z" fill="#fff4d0" opacity="0.12"/>`).join(''),
      `<path d="M140,1260 L940,1260 L1040,1380 L40,1380 Z" fill="${V('#4a2a5a', 0.2, 0.3)}"/><rect x="140" y="760" width="800" height="500" fill="${grad([[0, '#3a1a5a'], [1, '#6a2a6a']])}"/>`,
      `<path d="M120,740 Q540,640 960,740 L960,780 Q540,700 120,780 Z" fill="#8a2a4a"/>${picado(140, 760, 940, 760, 10, t, 30, 0.7, 1)}`,
      glow(540, 1100, 500, '#ffe0a0', 0.6),
      // силуэт музыканта на сцене
      `<g filter="${SILM()}">${skeleton(540, 1260, 0.7, { jacket: '#f4f0e6', arms: 'wave', t })}</g>`,
      // толпа скелетов, руки вверх
      (() => { reseed(51); let g = ''; for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) { const x = 40 + i * 125 + row * 40 + (rnd() - 0.5) * 30, y = 1520 + row * 160 + Math.abs(wave(t, 1.2, i + row)) * 10, sc = 0.6 + row * 0.12; g += skull(x, y - 70 * sc, 50 * sc, { paint: ['#ff5aa8', '#3ac8d8', '#ffd040'][(i + row) % 3], smile: 0.8 }) + `<path d="M${x - 40 * sc},${y} L${x - 60 * sc},${y - 160 * sc - wave(t, 1.2, i) * 20}" stroke="${BONE}" stroke-width="${10 * sc}" stroke-linecap="round"/><path d="M${x - 70 * sc},${y + 10 * sc} Q${x},${y - 30 * sc} ${x + 70 * sc},${y + 10 * sc} L${x + 70 * sc},${y + 200 * sc} L${x - 70 * sc},${y + 200 * sc} Z" fill="${shade(['#5a2a7a', '#2a4a6a', '#6a2a4a'][(i + row) % 3], -0.2)}"/>`; } return g; })(),
      grade('#b07aff', 0.2),
      topShade(820, 0.5),
    ];
    const tb = Math.max(0, t - cut), kB = ease(tb / Math.max(0.1, T - cut));
    const statuette = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-60" y="0" width="120" height="70" fill="${V('#2a2020', 0.3, 0.3)}"/><rect x="-46" y="-20" width="92" height="20" fill="#e8b830"/><path d="M-18,-20 L-14,-190 Q-30,-210 -26,-250 L-10,-270 Q0,-300 10,-270 L26,-250 Q30,-210 14,-190 L18,-20 Z" fill="${grad([[0, '#fff2a0'], [0.4, '#e8b830'], [1, '#8a6a10']], false)}"/><circle cx="0" cy="-292" r="22" fill="${R('#f0c840', 0.4, 0.3)}"/><path d="M-26,-250 L-30,-200 L-16,-196 M26,-250 L30,-200 L16,-196" stroke="#c8a020" stroke-width="10" fill="none" stroke-linecap="round"/></g>`;
    const B = [
      `<rect width="1080" height="1920" fill="${grad([[0, '#2a1410'], [1, '#5a2a1a']])}"/>`,
      picado(-40, 760, 1120, 740, 12, t, 30, 0.7, 3),
      glow(540, 1200, 700, '#ffc070', 0.5),
      `<rect x="-40" y="1360" width="1160" height="600" fill="${V('#6a1a2a', 0.2, 0.35)}"/>`,
      statuette(400, 1360, 1.6), statuette(680, 1360, 1.6),
      marigoldBed(1420, 10, 9, t, 1.1),
      [140, 940].map((cx, i) => candle(cx, 1440, 1.1, t, i)).join(''),
      grade('#ffa060', 0.25),
      topShade(820, 0.45),
    ];
    return {
      cam: { z: 1 },
      els: [
        mix > 0 ? camG({ z: lerp(1.06, 1.0, kB), y: lerp(-20, 10, kB) }, B) : '',
        mix < 1 ? camG({ z: lerp(1.0, 1.12, kA), y: lerp(0, -40, kA) }, A, 1 - mix) : '',
      ],
    };
  },

  // 9. Мигель крупно на краю моста: за спиной город мёртвых в огнях, впереди розовеет рассвет; гитара в руке.
  //    Камера медленно обходит его, он переводит взгляд с города на рассвет.
  dawn(t, T) {
    const k = ease(t / T), turn = ease(clamp((t - at(1.6)) / 0.9));
    return {
      cam: { z: lerp(1.0, 1.12, k), x: lerp(-40, 40, k), y: lerp(0, -40, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#140a30'], [0.45, '#4a2a6a'], [0.65, '#d86a8a'], [0.8, '#ffb070'], [1, '#2a1430']])}"/>`,
        stars(50, 600, t, 21),
        glow(860, 1240, 520, '#ffd0a0', 0.6),
        `<g transform="translate(${lerp(-30, 30, k)} 0)">${deadCity(260, 1260, 0.6, t, 17)}</g>`,
        `<rect x="-40" y="1250" width="1160" height="720" fill="${grad([[0, '#2a2a5a'], [1, '#0a0a1a']])}"/>`,
        `<path d="M600,1270 L1120,1280" stroke="#ffd0a0" stroke-width="5" opacity="0.6"/>`,
        petalBridge(t, 380, 2000, 1100, 120, 1260, 160, 8, 200),
        floorShadow(560, 1880, 200),
        human(560, 1880, 1.25, { ...MIG, arms: 'hold', hand: 0.01, look: lerp(-0.8, 0.9, turn), lookUp: 0.2, frown: lerp(0.4, 0.1, turn), worried: turn < 0.5, bones: 0.6, blink: blink(t, 0.6), nod: wave(t, 0.3) * 0.4 }),
        guitarPlay(560, 1880, 1.25, MIG, 0),
        (() => { reseed(61); let g = ''; for (let i = 0; i < 30; i++) { const kk = (rnd() + t * 0.15) % 1; g += `<circle cx="${rnd() * 1080 + wave(t, 0.3, i) * 30}" cy="${lerp(900, 1900, kk)}" r="${3 + rnd() * 4}" fill="#ffb030" opacity="${0.7 * (1 - kk)}"/>`; } return g; })(),
        grade('#ff9a70', 0.2),
        topShade(820, 0.45),
      ],
    };
  },
};

run(shots);
