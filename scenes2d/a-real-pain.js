// «Настоящая боль» (A Real Pain, 2024) — 9 сцен в 2D-векторе. Имя плана = set сцены в videos/a-real-pain/script.json.
// Осенняя Польша: серо-голубое небо, кирпич и охра Старого города, тёплые лампы вагона, ночная синева Варшавы.
// Зона текста y≈290–700 — лица и главное ниже 720; ниже 1500 — только фон, ноги, пол.
import { run, person, setProportions, V, R, grad, glow, rnd, reseed, shade, lerp, ease, clamp, wave, def } from './core.js';

const PROPS = { head: 0.64, legs: 1.35, torso: 1.15, slim: 0.84, hand: 0.72 };
setProportions(PROPS);
const D = 4 / 30; // AUDIO_DELAY
const at = (w) => w + D; // секунда слова озвучки в клипе

// Бенджи: тёмно-русые растрёпанные волосы, борода, ржавый свитер, тёмные джинсы
const BENJI = { shirt: '#9a4a2c', pants: '#2c3444', skin: '#e6b496', hair: '#5a3c26', iris: '#5a4a2a', beard: true, frown: 0.1, messy: true, sweater: true };
// Дэвид: тёмные кудри, круглые очки, синяя толстовка на молнии, тёмная рубашка, серые брюки
const DAVID = { shirt: '#3e5f92', pants: '#5a5e66', skin: '#ecc0a0', hair: '#2a1c14', iris: '#3a2a1a', beard: false, frown: 0.25, curly: true, glasses: true, hoodie: true };
const GUIDE = { shirt: '#4a5a4a', pants: '#2a2a30', skin: '#d8a880', hair: '#141210', iris: '#2a1a10', beard: false, frown: 0, glasses: true, jacket: '#3a4a3c' };
const TOUR = [
  { shirt: '#c8a060', pants: '#4a4a52', skin: '#eac4a8', hair: '#c8c4bc', beard: false, frown: -0.1, jacket: '#a88850' }, // Марк
  { shirt: '#8a5a7a', pants: '#3a3440', skin: '#eec8ac', hair: '#b8a890', beard: false, frown: -0.1, longHair: true }, // Дайан
  { shirt: '#c85a4a', pants: '#2a2a34', skin: '#f0c8aa', hair: '#d8b070', beard: false, frown: -0.1, longHair: true }, // Марша
  { shirt: '#3a5a4a', pants: '#2a2a2a', skin: '#7a4a30', hair: '#141010', beard: false, frown: 0, jacket: '#2e4a3a' }, // Элож
];

const blink = (t, ph = 0) => ((t + ph) % 3.7) < 0.13;
const topShade = (h = 950, a = 0.6) => `<rect width="1080" height="${h}" fill="${grad([[0, '#000', a], [0.6, '#000', a * 0.4], [1, '#000', 0]])}"/>`;
const shadow = (x, y, rx = 160, op = 0.3) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.12}" fill="#000" opacity="${op}"/>`;
const grade = (c, op) => `<rect width="1080" height="1920" fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;
const BRONZE = () => { const id = 'brz' + Math.floor(rnd() * 1e9); def(`<filter id="${id}"><feColorMatrix type="matrix" values="0.26 0.5 0.1 0 0.04  0.2 0.38 0.08 0 0.03  0.12 0.23 0.05 0 0.01  0 0 0 1 0"/><feComponentTransfer><feFuncR type="gamma" exponent="0.8"/><feFuncG type="gamma" exponent="0.8"/><feFuncB type="gamma" exponent="0.8"/></feComponentTransfer></filter>`); return `url(#${id})`; };
const fade = (a) => `<rect width="1080" height="1920" fill="#000" opacity="${a}"/>`;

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
  if (o.sweater) {
    // вырез с футболкой, резинка внизу, вязка
    b += `<path d="M${x - 44 * s},${top - 4 * s} Q${x},${top + 34 * s} ${x + 44 * s},${top - 4 * s} L${x + 30 * s},${top + 12 * s} Q${x},${top + 40 * s} ${x - 30 * s},${top + 12 * s} Z" fill="#d8d2c4"/>`;
    b += `<rect x="${x - 100 * s}" y="${ty - 26 * s}" width="${200 * s}" height="${26 * s}" fill="${shade(o.shirt, -0.15)}"/>`;
    for (let k = -84; k <= 84; k += 14) b += `<path d="M${x + k * s},${ty - 24 * s} L${x + k * s},${ty - 2 * s}" stroke="${shade(o.shirt, -0.32)}" stroke-width="${3 * s}"/>`;
    for (let r = 0; r < 6; r++) b += `<path d="M${x - 80 * s},${top + (50 + r * 30) * s} q${20 * s},${8 * s} ${40 * s},0 t${40 * s},0 t${40 * s},0 t${40 * s},0" stroke="${shade(o.shirt, 0.12)}" stroke-width="${3 * s}" fill="none" opacity="0.45"/>`;
  }
  if (o.hoodie) {
    // тёмная рубашка внутри, молния, капюшон за плечами, карманы-кенгуру
    b += `<path d="M${x - 40 * s},${top - 6 * s} L${x + 40 * s},${top - 6 * s} L${x + 34 * s},${ty + 6 * s} L${x - 34 * s},${ty + 6 * s} Z" fill="${V('#26324a', 0.12, 0.15)}"/>`;
    for (let i = 0; i < 4; i++) b += `<circle cx="${x}" cy="${top + (40 + i * 48) * s}" r="${4 * s}" fill="#9aa0aa"/>`;
    b += `<path d="M${x - 70 * s},${top - 14 * s} Q${x},${top + 30 * s} ${x + 70 * s},${top - 14 * s} Q${x + 40 * s},${top + 6 * s} ${x},${top + 10 * s} Q${x - 40 * s},${top + 6 * s} ${x - 70 * s},${top - 14 * s} Z" fill="${shade(o.shirt, -0.18)}"/>`;
    [-1, 1].forEach((sd) => {
      b += `<path d="M${x + sd * 36 * s},${top - 8 * s} L${x + sd * 104 * s},${top + 26 * s} L${x + sd * 100 * s},${ty + 30 * s} L${x + sd * 34 * s},${ty + 30 * s} Z" fill="${V(o.shirt, 0.15, 0.25)}"/>`;
      b += `<path d="M${x + sd * 36 * s},${top - 8 * s} L${x + sd * 34 * s},${ty + 30 * s}" stroke="${shade(o.shirt, -0.35)}" stroke-width="${5 * s}"/>`;
      b += `<path d="M${x + sd * 40 * s},${ty - 70 * s} L${x + sd * 90 * s},${ty - 50 * s} L${x + sd * 92 * s},${ty + 10 * s} L${x + sd * 40 * s},${ty + 10 * s}" stroke="${shade(o.shirt, -0.25)}" stroke-width="${3 * s}" fill="none"/>`;
    });
    b += `<rect x="${x - 100 * s}" y="${ty + 18 * s}" width="${200 * s}" height="${16 * s}" fill="${shade(o.shirt, -0.12)}"/>`;
  }
  if (o.jacket) {
    const c = o.jacket;
    [-1, 1].forEach((sd) => b += `<path d="M${x + sd * 30 * s},${top - 8 * s} L${x + sd * 104 * s},${top + 26 * s} L${x + sd * 100 * s},${ty + 36 * s} L${x + sd * 22 * s},${ty + 36 * s} L${x + sd * 20 * s},${top + 80 * s} Z" fill="${V(c, 0.14, 0.25)}"/><path d="M${x + sd * 30 * s},${top - 8 * s} L${x + sd * 14 * s},${top + 70 * s} L${x + sd * 50 * s},${top + 50 * s} Z" fill="${shade(c, -0.25)}"/>`);
  }
  if (o.curly) {
    // кудри: шапка из кружков по контуру головы
    reseed(5);
    for (let a = 190; a <= 350; a += 13) { const r = (a * Math.PI) / 180, rr = hr * (0.98 + rnd() * 0.1); front += `<circle cx="${x + Math.cos(r) * rr}" cy="${headY - 14 * hs + Math.sin(r) * rr * 0.98}" r="${(22 + rnd() * 8) * hs}" fill="${V(o.hair, 0.22, 0.15)}"/>`; }
    for (let a = 215; a <= 325; a += 22) { const r = (a * Math.PI) / 180; front += `<circle cx="${x + Math.cos(r) * hr * 0.72}" cy="${headY - 26 * hs + Math.sin(r) * hr * 0.72}" r="${20 * hs}" fill="${V(o.hair, 0.25, 0.1)}"/>`; }
    front += `<circle cx="${x - hr * 0.98}" cy="${headY - 4 * hs}" r="${18 * hs}" fill="${o.hair}"/><circle cx="${x + hr * 0.98}" cy="${headY - 4 * hs}" r="${18 * hs}" fill="${o.hair}"/>`;
  }
  if (o.messy) {
    // растрёпанная чёлка назад, пряди торчат
    front += `<path d="M${x - hr * 0.95},${headY - 10 * hs} Q${x - hr * 0.9},${headY - hr * 1.3} ${x + hr * 0.1},${headY - hr * 1.18} Q${x + hr * 1.05},${headY - hr * 1.1} ${x + hr * 0.95},${headY - 10 * hs} Q${x + hr * 0.6},${headY - hr * 0.72} ${x},${headY - hr * 0.7} Q${x - hr * 0.6},${headY - hr * 0.66} ${x - hr * 0.95},${headY - 10 * hs} Z" fill="${V(o.hair, 0.2, 0.15)}"/>`;
  }
  if (o.glasses) {
    const lk = o.look || 0;
    [-1, 1].forEach((sd) => { const ex = x + sd * 34 * hs + lk * 8 * hs; front += `<circle cx="${ex}" cy="${headY + 2 * hs}" r="${24 * hs}" fill="#fff" fill-opacity="0.08" stroke="#b8a070" stroke-width="${3.5 * hs}"/>`; });
    front += `<path d="M${x - 10 * hs + lk * 8 * hs},${headY} q${10 * hs},${-6 * hs} ${20 * hs},0" stroke="#b8a070" stroke-width="${3.5 * hs}" fill="none"/>`;
  }
  if (o.facepalm) {
    // правая рука закрывает глаза (поверх головы)
    const sx = x + 100 * s, sy = top + 40 * s, hx = x + 30 * hs, hy = headY - 6 * hs;
    front += `<path d="M${sx},${sy} Q${x + 170 * s},${sy + 140 * s} ${hx + 30 * s},${hy + 40 * s}" stroke="${V(o.shirt, 0.2, 0.2)}" stroke-width="${60 * s}" fill="none" stroke-linecap="round"/>`;
    front += `<ellipse cx="${hx}" cy="${hy}" rx="${34 * s}" ry="${26 * s}" fill="${R(o.skin)}" transform="rotate(-20 ${hx} ${hy})"/>`;
    for (let i = 0; i < 3; i++) front += `<path d="M${hx - 30 * s},${hy - 14 * s + i * 12 * s} l${-22 * s},${-4 * s}" stroke="${R(o.skin)}" stroke-width="${12 * s}" stroke-linecap="round"/>`;
  }
  if (o.phoneUp) {
    // держит телефон обеими руками перед грудью — фотографирует
    const px = x, py = top + 120 * s;
    front += `<rect x="${px - 34 * s}" y="${py - 56 * s}" width="${68 * s}" height="${112 * s}" rx="${10 * s}" fill="#151515" stroke="#444" stroke-width="${2 * s}"/><rect x="${px - 28 * s}" y="${py - 48 * s}" width="${56 * s}" height="${92 * s}" rx="${6 * s}" fill="#4a7ab0" opacity="0.6"/>`;
  }
  if (o.cig) {
    // сигарета в поднятой руке
    const cx = x + 150 * s, cy = top + 10 * s;
    front += `<rect x="${cx - 4 * s}" y="${cy - 40 * s}" width="${8 * s}" height="${36 * s}" fill="#f0ece0"/><circle cx="${cx}" cy="${cy - 42 * s}" r="${5 * s}" fill="#ff7a30"/>`;
  }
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
const SKY_DAY = () => grad([[0, '#8fa6bc'], [0.6, '#c8d0d4'], [1, '#e2dccc']]);
function clouds(t, y0 = 200, op = 0.7) {
  reseed(31);
  let g = '';
  for (let i = 0; i < 6; i++) { const x = ((rnd() * 1400 + t * (8 + rnd() * 10)) % 1500) - 200, y = y0 + rnd() * 300, w = 160 + rnd() * 220; g += `<g opacity="${op}"><ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.22}" fill="#eef0ee"/><ellipse cx="${x + w * 0.3}" cy="${y - w * 0.12}" rx="${w * 0.5}" ry="${w * 0.22}" fill="#f6f6f2"/></g>`; }
  return g;
}
// узкий дом Старого города: фасад, фронтон, окна в 3–4 этажа
function townhouse(x, base, w, h, c, o = {}) {
  let g = `<rect x="${x}" y="${base - h}" width="${w}" height="${h}" fill="${V(c, 0.1, 0.22)}"/>`;
  // фронтон
  const gt = base - h;
  if (o.gable === 'step') g += `<path d="M${x},${gt} L${x},${gt - 30} L${x + w * 0.2},${gt - 30} L${x + w * 0.2},${gt - 70} L${x + w * 0.4},${gt - 70} L${x + w * 0.4},${gt - 100} L${x + w * 0.6},${gt - 100} L${x + w * 0.6},${gt - 70} L${x + w * 0.8},${gt - 70} L${x + w * 0.8},${gt - 30} L${x + w},${gt - 30} L${x + w},${gt} Z" fill="${V(c, 0.1, 0.2)}"/>`;
  else if (o.gable === 'roof') g += `<path d="M${x - 8},${gt} L${x + w / 2},${gt - w * 0.45} L${x + w + 8},${gt} Z" fill="${V('#7a3a28', 0.12, 0.3)}"/>`;
  else g += `<path d="M${x},${gt} Q${x + w / 2},${gt - 90} ${x + w},${gt} Z" fill="${V(c, 0.12, 0.2)}"/><circle cx="${x + w / 2}" cy="${gt - 30}" r="14" fill="${shade(c, -0.35)}"/>`;
  g += `<rect x="${x - 4}" y="${gt - 6}" width="${w + 8}" height="10" fill="${shade(c, 0.2)}"/>`;
  const floors = o.floors || 4, cols = w > 170 ? 3 : 2, fh = (h - 120) / floors;
  for (let f = 0; f < floors; f++) for (let k = 0; k < cols; k++) {
    const wx = x + (w / cols) * (k + 0.5) - 20, wy = gt + 30 + f * fh;
    g += `<rect x="${wx - 6}" y="${wy - 6}" width="52" height="${fh * 0.62 + 12}" fill="${shade(c, 0.22)}"/><rect x="${wx}" y="${wy}" width="40" height="${fh * 0.62}" fill="${o.lit && (f + k) % 2 ? '#ffd08a' : grad([[0, '#3a4a5a'], [1, '#1a2430']])}"/><rect x="${wx + 18}" y="${wy}" width="4" height="${fh * 0.62}" fill="${shade(c, 0.25)}"/>`;
  }
  g += `<rect x="${x + w / 2 - 28}" y="${base - 110}" width="56" height="110" rx="26" fill="${V('#3a2418', 0.15, 0.3)}"/>`;
  return g;
}
function cobbles(y0, c = '#8a7e70', t = 0, dx = 0) {
  let g = `<rect y="${y0}" width="1080" height="${1920 - y0}" fill="${V(c, 0.1, 0.35)}"/>`;
  let yy = y0, h = 14;
  while (yy < 1920) { const sc = 1 + (yy - y0) / 400; for (let xx = -100 + ((yy / h) % 2) * 20 - (dx * sc) % (40 * sc); xx < 1180; xx += 40 * sc) g += `<rect x="${xx}" y="${yy}" width="${36 * sc}" height="${h - 3}" rx="${4 * sc}" fill="${shade(c, ((xx * 7 + yy) % 5) * 0.03 - 0.06)}" opacity="0.8"/>`; yy += h; h *= 1.1; }
  return g;
}
function cityNight(base, t, o = {}) {
  // ночные крыши Варшавы и Дворец культуры с огнями
  let g = `<rect width="1080" height="1920" fill="${grad([[0, '#0a1024'], [0.55, '#1a2448'], [1, '#2a2a40']])}"/>`;
  reseed(8);
  for (let i = 0; i < 60; i++) g += `<circle cx="${rnd() * 1080}" cy="${rnd() * base * 0.55}" r="${rnd() < 0.1 ? 2.4 : 1.2}" fill="#fff" opacity="${(0.3 + rnd() * 0.5) * (0.7 + 0.3 * wave(t, 0.3 + rnd() * 0.4, rnd() * 6))}"/>`;
  // Дворец культуры (силуэт со шпилем)
  const px = o.palaceX ?? 760, pb = base;
  g += `<g fill="#10142a"><rect x="${px - 120}" y="${pb - 300}" width="240" height="300"/><rect x="${px - 80}" y="${pb - 420}" width="160" height="130"/><rect x="${px - 50}" y="${pb - 520}" width="100" height="110"/><rect x="${px - 30}" y="${pb - 590}" width="60" height="80"/><path d="M${px - 8},${pb - 590} L${px},${pb - 720} L${px + 8},${pb - 590} Z"/><rect x="${px - 220}" y="${pb - 160}" width="440" height="160"/></g>`;
  for (let i = 0; i < 12; i++) g += `<rect x="${px - 100 + (i % 6) * 36}" y="${pb - 280 + Math.floor(i / 6) * 60}" width="10" height="16" fill="#ffcf7a" opacity="0.7"/>`;
  g += `<circle cx="${px}" cy="${pb - 600}" r="6" fill="#ff5040" opacity="${0.6 + 0.4 * wave(t, 0.8)}"/>`;
  // ряды домов с окнами
  for (let row = 0; row < 2; row++) {
    reseed(20 + row);
    let xx = -40;
    while (xx < 1100) { const w = 90 + rnd() * 120, h = 80 + rnd() * 160 + row * 60; g += `<rect x="${xx}" y="${base - h + row * 70}" width="${w}" height="${h + 400}" fill="${row ? '#0a0e1e' : '#141a32'}"/>`; for (let k = 0; k < 6; k++) if (rnd() < 0.5) g += `<rect x="${xx + 10 + rnd() * (w - 30)}" y="${base - h + row * 70 + 20 + rnd() * (h - 40)}" width="12" height="16" fill="#ffc870" opacity="${0.5 + rnd() * 0.4}"/>`; xx += w + 4; }
  }
  return g;
}

// ---------- сцены ----------
const shots = {
  // 1. Купе первого класса: Бенджи вскочил и возмущается, Дэвид закрыл лицо рукой; за окном поля, на «товарных вагонах» проходит старый товарняк
  train(t, T) {
    const k = ease(t / T);
    const fx = t * 420; // поля бегут
    const freight = clamp((t - at(2.0)) / 2.6); // товарный вагон проезжает в окне
    // схема: стена купе 0–1920, окно x120–960 y760–1180, под окном столик y1250 (x380–700), кресла по бокам, пол y1560
    let fields = `<rect x="120" y="760" width="840" height="420" fill="${grad([[0, '#9ab0c4'], [0.55, '#dcd8c8'], [1, '#dcd8c8']])}"/>`;
    fields += `<path d="M120,1010 Q400,980 700,1000 T960,990 L960,1180 L120,1180 Z" fill="#9aa86a"/>`;
    for (let i = 0; i < 8; i++) { const x = 1000 - ((fx * 0.4 + i * 220) % 1100); fields += `<circle cx="${x}" cy="1000" r="${30 + (i % 3) * 10}" fill="#5e7444"/><rect x="${x - 3}" y="1000" width="6" height="30" fill="#4a3424"/>`; }
    for (let i = 0; i < 5; i++) { const x = 1000 - ((fx + i * 260) % 1200); fields += `<rect x="${x}" y="860" width="8" height="300" fill="#4a3a2a"/><path d="M${x - 300},${880} Q${x - 150},${900} ${x},${880}" stroke="#333" stroke-width="2" fill="none"/>`; }
    fields += `<path d="M120,1100 L960,1080 L960,1180 L120,1180 Z" fill="#a8b47a"/>`;
    if (freight > 0 && freight < 1) {
      const wx = lerp(1100, -900, freight);
      fields += `<g><rect x="${wx}" y="900" width="720" height="210" rx="6" fill="${V('#6a3a26', 0.1, 0.3)}"/>${[...Array(12)].map((_, i) => `<rect x="${wx + 20 + i * 58}" y="915" width="6" height="180" fill="#4a2618"/>`).join('')}<rect x="${wx + 280}" y="930" width="160" height="150" fill="#3a1e14"/><circle cx="${wx + 120}" cy="1120" r="26" fill="#1a1a1a"/><circle cx="${wx + 600}" cy="1120" r="26" fill="#1a1a1a"/></g>`;
    }
    def(`<clipPath id="trwin"><rect x="120" y="760" width="840" height="420" rx="30"/></clipPath>`);
    const benjiArm = t > at(0.5) ? 'raise' : 'down';
    return {
      cam: { z: lerp(1.0, 1.06, k), y: lerp(0, -20, k) },
      els: [
        `<rect width="1080" height="1920" fill="${V('#b8a88a', 0.08, 0.3)}"/>`,
        `<rect y="0" width="1080" height="700" fill="${V('#8a7a62', 0.05, 0.3)}"/>`,
        // багажная полка
        `<rect x="60" y="560" width="960" height="18" fill="#9a9a9a"/>${[...Array(16)].map((_, i) => `<rect x="${80 + i * 58}" y="578" width="4" height="60" fill="#8a8a8a"/>`).join('')}<rect x="60" y="636" width="960" height="10" fill="#9a9a9a"/>`,
        `<rect x="160" y="500" width="260" height="60" rx="10" fill="${V('#3a4a6a', 0.2, 0.3)}"/><rect x="640" y="510" width="200" height="50" rx="10" fill="${V('#8a5a2a', 0.2, 0.3)}"/>`,
        `<rect x="96" y="736" width="888" height="468" rx="44" fill="${V('#d8d0c0', 0.15, 0.25)}"/>`,
        `<g clip-path="url(#trwin)">${fields}</g>`,
        `<rect x="120" y="760" width="840" height="420" rx="30" fill="#fff" opacity="0.08"/>`,
        // шторки
        `<path d="M110,740 L230,740 Q210,960 240,1190 L110,1190 Z" fill="${V('#7a2a2a', 0.15, 0.3)}"/><path d="M970,740 L850,740 Q870,960 840,1190 L970,1190 Z" fill="${V('#7a2a2a', 0.15, 0.3)}"/>`,
        // кресла (спинки) у окна
        `<rect x="10" y="1060" width="300" height="520" rx="60" fill="${V('#8a2a2a', 0.18, 0.3)}"/><rect x="40" y="1040" width="240" height="90" rx="40" fill="${V('#e8e0d0', 0.1, 0.2)}"/>`,
        `<rect x="770" y="1060" width="300" height="520" rx="60" fill="${V('#8a2a2a', 0.18, 0.3)}"/><rect x="800" y="1040" width="240" height="90" rx="40" fill="${V('#e8e0d0', 0.1, 0.2)}"/>`,
        // пол
        `<rect y="1560" width="1080" height="360" fill="${V('#4a3e36', 0.1, 0.4)}"/>`,
        // столик со скатертью, чашки, билет с пасхалкой
        `<rect x="380" y="1250" width="320" height="26" rx="6" fill="#f4f0e6"/><path d="M390,1276 L690,1276 L670,1340 L410,1340 Z" fill="#ece6d8"/><rect x="530" y="1340" width="20" height="220" fill="#6a6a6a"/>`,
        `<rect x="420" y="1210" width="44" height="42" rx="6" fill="#fff"/><path d="M464,1220 q16,4 0,22" stroke="#fff" stroke-width="5" fill="none"/><rect x="610" y="1214" width="44" height="38" rx="6" fill="#fff"/><ellipse cx="632" cy="1214" rx="20" ry="6" fill="#6a3a1a"/>`,
        `<g transform="rotate(-6 540 1240)"><rect x="488" y="1226" width="100" height="22" rx="3" fill="#e8d8a8"/><text x="538" y="1242" font-size="11" text-anchor="middle" fill="#7a5a2a" font-family="Manrope, sans-serif" opacity="0.8">kinoplot.film</text></g>`,
        // Дэвид сидит справа, закрыл лицо рукой (ноги видны)
        `<rect x="640" y="1400" width="300" height="70" rx="22" fill="${V('#9a3030', 0.2, 0.3)}"/><rect x="660" y="1468" width="260" height="92" fill="${V('#6a2020', 0.1, 0.3)}"/>`,
        shadow(790, 1616, 130, 0.3),
        man(790, 1420, 0.95, { ...DAVID, pose: 'sit', sitLegs: true, shin: 190, arms: 'down', hideArm: t > at(1.6) ? 1 : 0, facepalm: t > at(1.6), look: -0.6, frown: 0.6, worried: true, blink: blink(t, 0.4) }),
        // Бенджи стоит слева, машет рукой
        shadow(300, 1830, 170, 0.35),
        man(300, 1830, 1.08, { ...BENJI, arms: benjiArm, look: 0.5, frown: 0.9, lean: 2 * wave(t, 0.6), nod: wave(t, 1.6) * 0.8, blink: blink(t) }),
        glow(540, 960, 600, '#fff2cc', 0.18),
        grade('#ffd8a0', 0.18),
        topShade(900, 0.55),
      ],
    };
  },

  // 2. Рыночная площадь Старого города Варшавы: гид с флажком ведёт группу, братья в хвосте; камера плывёт вправо
  tour(t, T) {
    const k = ease(t / T), pan = lerp(0, 160, k);
    const walk = (ph) => wave(t, 0.9, ph);
    const cols = ['#d8a24a', '#b8523a', '#e0c890', '#6a8a6a', '#c86a4a', '#e8d4a0', '#7a9ab0'];
    let houses = '';
    for (let i = 0; i < 8; i++) houses += townhouse(-120 + i * 190 - pan * 0.5, 1260, 186, 520 + (i % 3) * 60, cols[i % cols.length], { gable: ['step', 'arch', 'roof'][i % 3] });
    return {
      cam: { z: 1.02 },
      els: [
        `<rect width="1080" height="1920" fill="${SKY_DAY()}"/>`,
        clouds(t, 120, 0.8),
        houses,
        cobbles(1260, '#8a8070', t, pan),
        // фонари
        ...[200, 880].map((x) => `<g transform="translate(${x - pan * 0.9} 0)"><rect x="-6" y="980" width="12" height="300" fill="#2a2a2a"/><rect x="-22" y="950" width="44" height="40" rx="6" fill="#2a2a2a"/><rect x="-16" y="956" width="32" height="28" fill="#f8e0a0" opacity="0.7"/></g>`),
        // гид с флажком и группа (средний план)
        man(760 - pan * 0.7, 1480, 0.62, { ...GUIDE, arms: 'raise', look: -0.6, nod: walk(0), step: walk(0) }),
        `<g transform="translate(${760 - pan * 0.7} 0)"><rect x="${128 * 0.62 + 4}" y="${1480 - 900 * 0.62}" width="5" height="160" fill="#3a3a3a"/><path d="M${128 * 0.62 + 9},${1480 - 900 * 0.62} l70,${14 + 6 * wave(t, 1.2)} l-70,26 Z" fill="#e8c24a"/></g>`,
        ...TOUR.map((o, i) => man(560 + i * 80 - pan * 0.75, 1500 + (i % 2) * 20, 0.56, { ...o, arms: 'down', look: 0.5, nod: walk(i), step: walk(i + 1) })),
        // братья в хвосте (передний план): Бенджи оборачивается к зрителю, Дэвид с рюкзаком
        shadow(270, 1830, 150, 0.3), shadow(520, 1830, 150, 0.3),
        man(520 - pan * 0.2, 1830, 0.9, { ...DAVID, arms: 'down', look: 0.6, frown: 0.3, step: walk(2), blink: blink(t, 1) }),
        man(270 - pan * 0.2, 1830, 0.95, { ...BENJI, arms: 'down', look: lerp(0.5, -0.2, ease(clamp((t - 1) / 0.6))), frown: -0.2, smile: true, beard: true, step: walk(3), blink: blink(t, 2) }),
        grade('#ffe0b0', 0.15),
        topShade(900, 0.55),
      ],
    };
  },

  // 3. Нижний ракурс: бронзовые повстанцы под наклонной плитой, группа в «боевых» позах хохочет, Дэвид фотографирует →
  //    растворение на «вечером»: крыша отеля, огни ночной Варшавы, братья сидят молча (ноги видны), дымок
  monument(t, T) {
    const sw = ease(clamp((t - at(2.2)) / 0.6));
    const k = ease(t / T);
    const day = () => {
      const laugh = wave(t, 2.4) * 0.6;
      let g = `<rect width="1080" height="1920" fill="${SKY_DAY()}"/>` + clouds(t, 150, 0.7);
      // наклонная бетонная плита и колонны
      g += `<path d="M-40,620 L1120,820 L1120,900 L-40,700 Z" fill="${V('#8a8a84', 0.15, 0.3)}"/><rect x="900" y="840" width="60" height="560" fill="${V('#7a7a74', 0.1, 0.3)}"/>`;
      // бронзовые повстанцы: каски, винтовки, один выбирается из-под плиты
      const bronze = '#5a4a2e';
      [[180, 1380, 0.85, 'rifle', -6], [420, 1360, 0.8, 'raise', 4], [660, 1400, 0.9, 'rifle', 8], [860, 1340, 0.7, 'point', -4]].forEach(([x, y, s, arms, lean]) => {
        g += `<g filter="${BRONZE()}">${person(x, y, s, { shirt: '#8a8a7a', pants: '#7a7a6a', skin: '#c8a888', hair: '#5a5040', helmet: '#6a6a5a', beard: false, arms, lean, frown: 0.8, iris: '#6a5a4a' })}</g>`;
      });
      g += `<rect width="1080" height="1420" fill="#6a5434" opacity="0.12" style="mix-blend-mode:multiply"/>`;
      g += `<rect y="1400" width="1080" height="520" fill="${V('#a8a090', 0.1, 0.35)}"/>`;
      // группа в «боевых» позах
      g += man(140, 1700, 0.6, { ...TOUR[0], arms: 'raise', smile: true, lean: -6 + laugh });
      g += man(300, 1720, 0.58, { ...TOUR[2], arms: 'point', smile: true, lean: 4 });
      g += man(900, 1700, 0.6, { ...TOUR[3], arms: 'raise', smile: true, lean: 6 - laugh });
      g += man(620, 1820, 0.85, { ...BENJI, arms: 'raise', smile: true, beard: true, look: -0.3, lean: -8 + laugh * 2, blink: blink(t) });
      g += man(400, 1880, 0.92, { ...DAVID, arms: 'hold', phoneUp: true, look: 0.4, frown: 0, smile: false, blink: blink(t, 1.3) });
      return g;
    };
    const night = () => {
      let g = cityNight(1150, t, { palaceX: 760 });
      // парапет крыши
      g += `<rect y="1150" width="1080" height="770" fill="${V('#1e2030', 0.1, 0.35)}"/>`;
      g += `<rect x="-20" y="1318" width="1120" height="250" fill="${V('#4a4656', 0.12, 0.3)}"/><rect x="-20" y="1300" width="1120" height="26" fill="#5e5a6a"/>${[...Array(9)].map((_, i) => `<path d="M${i * 130},1326 L${i * 130},1568" stroke="#3a3646" stroke-width="3"/>`).join('')}<path d="M-20,1446 L1100,1446" stroke="#3a3646" stroke-width="3"/>`;
      g += `<rect y="1568" width="1080" height="360" fill="${V('#2a2a36', 0.1, 0.35)}"/>`;
      g += glow(820, 1260, 260, '#ffb060', 0.15);
      // братья сидят на парапете, лица к зрителю, молчат
      g += man(380, 1320, 0.95, { ...DAVID, pose: 'sit', sitLegs: true, shin: 200, arms: 'table', look: 0.2, lookUp: 0.2, frown: 0.4, worried: true, blink: blink(t, 0.8) });
      g += man(700, 1320, 0.98, { ...BENJI, pose: 'sit', sitLegs: true, shin: 200, arms: 'cheers', cig: true, look: -0.2, frown: 0.3, blink: blink(t, 2.2) });
      g += smokeWisp(700 + 150 * 0.98, 1320 - 0.98 * 241 * 1.15 - 50, t);
      g += grade('#4060a0', 0.3);
      return g;
    };
    return {
      cam: { z: lerp(1.04, 1.0, k), y: lerp(10, -10, k) },
      els: [
        sw < 1 ? day() : '',
        sw > 0 ? `<g opacity="${sw}">${night()}</g>` : '',
        topShade(900, 0.55),
      ],
    };
  },

  // 4. Крупно: рояль, руки пианиста на клавишах, ноты уплывают в окно над ночной Варшавой; на «сжимает горло» свет холодеет
  chopin(t, T) {
    const k = ease(t / T), cold = ease(clamp((t - at(3.2)) / 0.8));
    // клавиатура в перспективе: y 1250–1520
    let keys = '';
    const kx = (i, y) => 540 + (i - 13) * 64 * (0.7 + (y - 1250) / 900);
    for (let i = 0; i < 26; i++) { const pressed = Math.floor(t * 6 + i * 7) % 9 === 0; keys += `<path d="M${kx(i, 1250)},1250 L${kx(i + 1, 1250)},1250 L${kx(i + 1, 1520)},1520 L${kx(i, 1520)},1520 Z" fill="${pressed ? '#d8d4c8' : '#f6f3ea'}" stroke="#9a968a" stroke-width="2"/>`; }
    for (let i = 0; i < 26; i++) if ([0, 1, 3, 4, 5].includes(i % 7)) keys += `<path d="M${kx(i + 0.65, 1250)},1250 L${kx(i + 1.35, 1250)},1250 L${kx(i + 1.3, 1400)},1400 L${kx(i + 0.7, 1400)},1400 Z" fill="#141414"/>`;
    // руки: две кисти бегают по клавишам
    const hand = (cx, ph) => { const x = cx + wave(t, 0.5, ph) * 120, y = 1300 + Math.abs(wave(t, 3, ph)) * -16; return `<path d="M${x - 40},${y + 260} Q${x - 30},${y + 80} ${x},${y + 30}" stroke="${V('#1a1a22', 0.2, 0.2)}" stroke-width="80" fill="none" stroke-linecap="round"/><rect x="${x - 26}" y="${y + 50}" width="56" height="30" fill="#f0ece4"/><ellipse cx="${x}" cy="${y}" rx="62" ry="40" fill="${R('#e6b896')}"/>${[-40, -20, 0, 20, 40].map((d, j) => `<rect x="${x + d - 8}" y="${y - 10 + (Math.floor(t * 8 + j + ph) % 3 === 0 ? 14 : 0)}" width="16" height="50" rx="8" fill="${R('#e6b896')}"/>`).join('')}`; };
    // ноты в воздухе
    let notes = '';
    for (let i = 0; i < 10; i++) { reseed(40 + i); const f = (t * 0.22 + rnd()) % 1, x = 200 + rnd() * 600 + wave(t, 0.4, i) * 40, y = 1200 - f * 700; notes += `<g transform="translate(${x} ${y}) rotate(${wave(t, 0.5, i) * 15})" opacity="${Math.sin(f * Math.PI) * 0.9}"><ellipse cx="0" cy="0" rx="16" ry="12" fill="#ffe2a0" transform="rotate(-20)"/><rect x="12" y="-60" width="5" height="60" fill="#ffe2a0"/>${i % 2 ? '<path d="M17,-60 q20,10 14,34" stroke="#ffe2a0" stroke-width="5" fill="none"/>' : ''}</g>`; }
    return {
      cam: { z: lerp(1.0, 1.08, k), y: lerp(0, -30, k) },
      els: [
        `<rect width="1080" height="1920" fill="#1a1410"/>`,
        // окно с ночным городом
        `<g><rect x="140" y="560" width="800" height="620" fill="#0a0e1e"/></g>`,
        `<svg x="140" y="560" width="800" height="620" viewBox="140 600 800 620">${cityNight(1150, t, { palaceX: 640 })}</svg>`,
        `<rect x="140" y="860" width="800" height="14" fill="#3a2a1e"/><rect x="532" y="560" width="14" height="620" fill="#3a2a1e"/><rect x="120" y="540" width="840" height="660" fill="none" stroke="#4a3424" stroke-width="40"/>`,
        // рояль: лакированная крышка и пюпитр
        `<path d="M-40,1180 L1120,1180 L1120,1260 L-40,1260 Z" fill="${V('#0e0c0c', 0.3, 0.2)}"/><rect x="300" y="1060" width="480" height="120" rx="6" fill="${V('#141010', 0.35, 0.2)}"/><rect x="330" y="1078" width="420" height="88" fill="#e8e0cc" opacity="0.9"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M345,${1094 + i * 14} L735,${1094 + i * 14}" stroke="#7a6a50" stroke-width="1.5"/>`).join('')}`,
        keys,
        `<rect y="1520" width="1080" height="400" fill="${V('#0e0c0c', 0.25, 0.3)}"/>`,
        hand(380, 0), hand(700, 2),
        notes,
        glow(540, 1100, 700, mixC('#ffcf8a', '#7a9ad8', cold), 0.3),
        grade(mixC('#ffd8a0', '#5070b0', cold), 0.35),
        topShade(900, 0.55),
      ],
    };
  },

  // 5. Улица маленького польского городка, старый двухэтажный дом с облупленной штукатуркой; на «Айзенберга» — стикер
  house(t, T) {
    const k = ease(t / T), pan = lerp(0, 90, k);
    // облупленная штукатурка: пятна кирпича
    reseed(9);
    let peel = '';
    for (let i = 0; i < 7; i++) { const x = 620 + rnd() * 400 - pan, y = 760 + rnd() * 560, w = 34 + rnd() * 50; if ((x > 640 && x < 800) || (x > 940 && y < 1000) || (x > 940 && y > 1060)) continue; peel += `<path d="M${x},${y} q${w * 0.4},${-14} ${w},${4} q${-8},${w * 0.4} ${-w * 0.6},${w * 0.5} q${-w * 0.4},${-6} ${-w * 0.4},${-w * 0.54} Z" fill="#b87a5a" opacity="0.55"/>${[0, 1, 2].map((r) => `<path d="M${x + 6},${y + 10 + r * 12} l${w * 0.7},0" stroke="#7a3a24" stroke-width="2"/>`).join('')}`; }
    const H = 600 - pan; // левый край дома
    return {
      cam: { z: lerp(1.0, 1.05, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#9aaec0'], [0.7, '#d8d4c4']])}"/>`,
        clouds(t, 160, 0.6),
        // соседние домики и деревья вдали
        `<rect x="${-60 - pan * 0.4}" y="1000" width="300" height="400" fill="${V('#c8b89a', 0.1, 0.25)}"/><path d="M${-80 - pan * 0.4},1000 L${90 - pan * 0.4},880 L${260 - pan * 0.4},1000 Z" fill="#6a3a2a"/>`,
        `<circle cx="${300 - pan * 0.5}" cy="980" r="120" fill="#7a8a4a"/><circle cx="${380 - pan * 0.5}" cy="1040" r="90" fill="#8a9a5a"/><rect x="${330 - pan * 0.5}" y="1040" width="18" height="360" fill="#4a3424"/>`,
        // дом: 2 этажа, x H..H+560, y 720..1420, крыша
        `<path d="M${H - 40},740 L${H + 280},560 L${H + 600},740 Z" fill="${V('#5a3a2e', 0.12, 0.3)}"/><rect x="${H + 380}" y="560" width="50" height="120" fill="#6a4a3a"/>`,
        `<rect x="${H}" y="730" width="560" height="690" fill="${V('#d8c8a4', 0.08, 0.25)}"/>`,
        peel,
        ...[[H + 60, 800], [H + 380, 800], [H + 60, 1080]].map(([x, y]) => `<rect x="${x - 12}" y="${y - 12}" width="144" height="204" fill="#efe6d0"/><rect x="${x}" y="${y}" width="120" height="180" fill="#2a3442"/><path d="M${x},${y} L${x + 120},${y} L${x + 120},${y + 90} Q${x + 60},${y + 120} ${x},${y + 90} Z" fill="#f4f0e4" opacity="0.8"/><rect x="${x + 57}" y="${y}" width="6" height="180" fill="#efe6d0"/><rect x="${x - 20}" y="${y + 192}" width="160" height="14" fill="#cfc4aa"/>`),
        // дверь с номером
        `<rect x="${H + 360}" y="1100" width="150" height="320" fill="${V('#6a3a24', 0.15, 0.35)}"/><rect x="${H + 374}" y="1116" width="54" height="130" fill="${shade('#6a3a24', -0.15)}"/><rect x="${H + 442}" y="1116" width="54" height="130" fill="${shade('#6a3a24', -0.15)}"/><circle cx="${H + 490}" cy="1270" r="8" fill="#c8a24a"/><rect x="${H + 400}" y="1040" width="70" height="44" rx="6" fill="#2a4a7a"/><text x="${H + 435}" y="1072" text-anchor="middle" font-size="30" font-weight="700" fill="#fff" font-family="Manrope, sans-serif">14</text>`,
        `<rect x="${H + 340}" y="1416" width="190" height="20" fill="#9a9a90"/>`,
        // тротуар и брусчатка
        cobbles(1430, '#8a8478', t, pan),
        `<rect y="1420" width="1080" height="20" fill="#a8a498"/>`,
        // фонарь
        `<g transform="translate(${960 - pan * 1.2} 0)"><rect x="-7" y="900" width="14" height="540" fill="#2a2a2a"/><path d="M-30,900 L30,900 L20,850 L-20,850 Z" fill="#2a2a2a"/></g>`,
        `<defs>${STICKER_FILTER}</defs>`,
        sticker(STICKERS.eisenberg, t, 0),
        grade('#ffe0b0', 0.18),
        topShade(900, 0.55),
      ],
    };
  },

  // 6. Плавная панорама: кинокамера на штативе и хлопушка → Варшава → ворота Гродзка в Люблине → на «Майданек» вдали серые бараки и вышка
  shoot(t, T) {
    // три «зоны» по ширине 1080 каждая; камера едет с x=0 до x=-2160 под слова
    const p1 = ease(clamp((t - at(0.6)) / 1.3)), p2 = ease(clamp((t - at(2.3)) / 1.3));
    const X = -(p1 + p2) * 1080;
    const grey = ease(clamp((t - at(2.6)) / 1.4));
    const sky = `<rect width="1080" height="1920" fill="${grad([[0, mixC('#8fa6bc', '#8a9098', grey)], [0.7, mixC('#d8d4c4', '#b8b8b4', grey)]])}"/>`;
    let world = '';
    // зона 1: Варшава — Замковая площадь: колонна Сигизмунда и фасады
    world += `<rect x="740" y="520" width="34" height="760" fill="${V('#9a8a7a', 0.15, 0.3)}"/><rect x="726" y="500" width="62" height="30" fill="#7a6a5a"/><circle cx="757" cy="470" r="26" fill="#3a3a30"/><path d="M757,444 l0,-50 M757,420 l40,-20" stroke="#3a3a30" stroke-width="10"/>`;
    for (let i = 0; i < 5; i++) world += townhouse(-60 + i * 170, 1280, 166, 420 + (i % 2) * 70, ['#d8a24a', '#b8523a', '#e0c890', '#c86a4a', '#e8d4a0'][i], { gable: ['arch', 'step', 'roof'][i % 3], floors: 3 });
    world += `<rect x="860" y="860" width="440" height="420" fill="${V('#c8603a', 0.1, 0.25)}"/><path d="M850,860 L1080,720 L1310,860 Z" fill="#7a3a28"/><rect x="1040" y="620" width="80" height="240" fill="${V('#c8603a', 0.1, 0.25)}"/><path d="M1030,620 L1080,520 L1130,620 Z" fill="#3a4a3a"/>`;
    // зона 2: Люблин — ворота Гродзка (арка в белой башне)
    const g2 = 1080;
    world += `<rect x="${g2 + 320}" y="640" width="440" height="640" fill="${V('#ece4d0', 0.08, 0.2)}"/><path d="M${g2 + 300},640 L${g2 + 540},470 L${g2 + 780},640 Z" fill="${V('#8a3a28', 0.12, 0.3)}"/><rect x="${g2 + 500}" y="420" width="80" height="80" fill="#ece4d0"/><path d="M${g2 + 490},420 L${g2 + 540},340 L${g2 + 590},420 Z" fill="#8a3a28"/>`;
    world += `<path d="M${g2 + 440},1280 L${g2 + 440},1020 Q${g2 + 540},920 ${g2 + 640},1020 L${g2 + 640},1280 Z" fill="${V('#3a2e26', 0.1, 0.3)}"/><circle cx="${g2 + 540}" cy="760" r="44" fill="#f8f4e8" stroke="#3a3a3a" stroke-width="6"/><path d="M${g2 + 540},760 l0,-30 M${g2 + 540},760 l22,8" stroke="#2a2a2a" stroke-width="5"/>`;
    world += townhouse(g2 - 40, 1280, 200, 480, '#e0b86a', { gable: 'roof', floors: 3 }) + townhouse(g2 + 160, 1280, 160, 420, '#c87a5a', { gable: 'arch', floors: 3 }) + townhouse(g2 + 780, 1280, 180, 460, '#9ab07a', { gable: 'step', floors: 3 }) + townhouse(g2 + 960, 1280, 170, 400, '#d89a6a', { gable: 'roof', floors: 3 });
    // зона 3: Майданек — поле, ряды серых бараков, ограда, сторожевая вышка (тихо, без людей)
    const g3 = 2160;
    world += `<rect x="${g3 - 80}" y="1080" width="1240" height="220" fill="${V('#8a8e78', 0.1, 0.3)}"/>`;
    for (let i = 0; i < 6; i++) world += `<g opacity="${0.75 - i * 0.08}"><rect x="${g3 + 60 + i * 150}" y="${1040 + i * 6}" width="130" height="70" fill="#6a6660"/><path d="M${g3 + 52 + i * 150},${1040 + i * 6} L${g3 + 125 + i * 150},${1000 + i * 6} L${g3 + 198 + i * 150},${1040 + i * 6} Z" fill="#4a4844"/></g>`;
    for (let i = 0; i < 14; i++) world += `<rect x="${g3 - 40 + i * 84}" y="1150" width="6" height="140" fill="#5a5a56"/>`;
    for (let r = 0; r < 4; r++) world += `<path d="M${g3 - 40},${1170 + r * 30} L${g3 + 1100},${1170 + r * 30}" stroke="#5a5a56" stroke-width="2"/>`;
    world += `<g transform="translate(${g3 + 820} 0)"><path d="M-60,1290 L-30,820 M60,1290 L30,820 M-50,1100 L50,1000 M50,1100 L-50,1000" stroke="#4a4844" stroke-width="12"/><rect x="-80" y="760" width="160" height="80" fill="#5a5650"/><path d="M-100,760 L0,690 L100,760 Z" fill="#3a3834"/></g>`;
    world += `<rect x="-200" y="1280" width="3600" height="640" fill="${V(mixC('#9a9080', '#7a7a72', grey), 0.1, 0.35)}"/>`;
    // передний план: кинокамера на штативе и хлопушка с пасхалкой (уезжает быстрее — параллакс)
    const fg = X * 1.25;
    const cam = `<g transform="translate(${180 + fg} 0)"><path d="M0,1500 L-110,1880 M0,1500 L110,1880 M0,1500 L0,1880" stroke="#1a1a1a" stroke-width="16"/><rect x="-140" y="1360" width="260" height="150" rx="16" fill="${V('#2a2a2e', 0.25, 0.3)}"/><rect x="120" y="1390" width="110" height="90" rx="10" fill="#1e1e22"/><circle cx="240" cy="1435" r="46" fill="#111" stroke="#444" stroke-width="10"/><circle cx="240" cy="1435" r="22" fill="#2a3a5a"/><circle cx="-60" cy="1330" r="60" fill="none" stroke="#2a2a2e" stroke-width="18"/><circle cx="60" cy="1330" r="60" fill="none" stroke="#2a2a2e" stroke-width="18"/></g>`;
    const clap = ease(clamp((t - 0.2) / 0.25));
    const board = `<g transform="translate(${720 + fg} 1560) rotate(-8)"><rect x="-150" y="0" width="300" height="200" rx="8" fill="#141414"/><g transform="rotate(${lerp(-24, 0, clap)} -150 0)"><rect x="-150" y="-44" width="300" height="44" fill="#141414"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${-140 + i * 60},-44 l30,0 l-20,44 l-30,0 Z" fill="#f2f2f2"/>`).join('')}</g><text x="-130" y="60" font-size="26" fill="#f2f2f2" font-family="Manrope, sans-serif" font-weight="700">СЦЕНА 1 · ДУБЛЬ 1</text><path d="M-150,80 L150,80 M-150,140 L150,140 M0,80 L0,200" stroke="#f2f2f2" stroke-width="2"/><text x="-130" y="120" font-size="22" fill="#f2f2f2" font-family="Manrope, sans-serif">ПОЛЬША</text><text x="20" y="190" font-size="16" fill="#f2f2f2" opacity="0.55" font-family="Manrope, sans-serif">kinoplot.film</text></g>`;
    return {
      cam: { z: 1.02 },
      els: [
        sky, clouds(t, 160, lerp(0.7, 0.4, grey)),
        `<g transform="translate(${X} 0)">${world}</g>`,
        cam, board,
        `<rect width="1080" height="1920" fill="#7a7a80" opacity="${grey * 0.25}" style="mix-blend-mode:saturation"/>`,
        grade(mixC('#ffe0b0', '#8090a0', grey), 0.2),
        topShade(900, 0.55),
      ],
    };
  },

  // 7. Сцена в золотом свете, статуэтка; на «Калкин» — стикер Калкина с «Оскаром»; на «Польши» сзади разворачивается бело-красный флаг
  oscar(t, T) {
    const k = ease(t / T), flag = ease(clamp((t - at(4.3)) / 0.9));
    let fl = '';
    if (flag > 0) {
      // флаг на древке, волна
      const w = 760 * flag, x0 = 160, y0 = 760;
      const path = (y, h) => { let d = `M${x0},${y}`; for (let i = 0; i <= 20; i++) { const xx = x0 + (w * i) / 20; d += ` L${xx},${y + wave(t, 0.8, i * 0.5) * 18 * (i / 20)}`; } for (let i = 20; i >= 0; i--) { const xx = x0 + (w * i) / 20; d += ` L${xx},${y + h + wave(t, 0.8, i * 0.5) * 18 * (i / 20)}`; } return d + ' Z'; };
      fl = `<g opacity="${0.85 * flag}"><rect x="${x0 - 14}" y="${y0 - 30}" width="14" height="1100" fill="#8a7a5a"/><path d="${path(y0, 200)}" fill="#f4f2ee"/><path d="${path(y0 + 200, 200)}" fill="#d0243a"/></g>`;
    }
    return {
      cam: { z: lerp(1.0, 1.05, k) },
      els: [
        `<defs>${STICKER_FILTER}</defs>`,
        `<rect width="1080" height="1920" fill="${grad([[0, '#0a0806'], [0.6, '#1e140a'], [1, '#0a0806']])}"/>`,
        ...[...Array(10)].map((_, i) => `<rect x="${i * 108}" y="0" width="108" height="1920" fill="${grad([[0, '#3a0e0e'], [0.5, '#5a1616'], [1, '#2a0808']], false)}" opacity="0.6"/>`),
        ...[-1, 1].map((s) => `<path d="M${540 + s * 640},0 L${540 + s * 40},1900 L${540 + s * 300},1900 Z" fill="#ffe2a0" opacity="${0.07 + 0.02 * wave(t, 0.3, s)}"/>`),
        glow(540, 1200, 700, '#e0a84a', 0.35),
        fl,
        // большая статуэтка в глубине справа
        `<g transform="translate(880 1060) scale(1.1)" filter="url(#soft)" opacity="0.8"><rect x="-70" y="380" width="140" height="70" fill="${V('#1a1410', 0.2, 0.3)}"/><rect x="-50" y="350" width="100" height="34" fill="${V('#c8a24a', 0.35, 0.35)}"/><path d="M-22,350 L-26,120 Q-46,90 -30,40 L-34,0 Q-20,-30 0,-34 Q20,-30 34,0 L30,40 Q46,90 26,120 L22,350 Z" fill="${V('#e0b85a', 0.4, 0.4)}"/><circle cx="0" cy="-56" r="26" fill="${V('#e8c060', 0.4, 0.3)}"/></g>`,
        `<rect y="1480" width="1080" height="440" fill="${V('#1a120a', 0.15, 0.3)}"/>`,
        ...[...Array(24)].map((_, i) => { reseed(70 + i); const f = (t * 0.15 + rnd()) % 1; return `<circle cx="${rnd() * 1080}" cy="${1800 - f * 1400}" r="${2 + rnd() * 3}" fill="#ffd98a" opacity="${0.5 * Math.sin(f * Math.PI)}"/>`; }),
        sticker(STICKERS.culkin, t, 1),
        topShade(900, 0.55),
      ],
    };
  },

  // 8. Крупно: рука держит телефон, на экране вызов «Брат»; за окном вечерние огни
  call(t, T) {
    const k = ease(t / T), ring = Math.max(0, wave(t, 1.2));
    return {
      cam: { z: lerp(1.0, 1.06, k), y: lerp(0, -20, k) },
      els: [
        `<rect width="1080" height="1920" fill="#14141c"/>`,
        `<svg x="0" y="300" width="1080" height="1300" viewBox="0 400 1080 1300" opacity="0.9" filter="url(#blur4)">${cityNight(1200, t, { palaceX: 300 })}</svg>`,
        `<rect x="0" y="300" width="1080" height="1300" fill="none" stroke="#2a2420" stroke-width="40"/><rect x="530" y="300" width="20" height="1300" fill="#2a2420"/>`,
        `<rect y="1560" width="1080" height="360" fill="${V('#3a2a1e', 0.15, 0.35)}"/>`,
        glow(560, 1150, 500, '#8ab0ff', 0.18 + ring * 0.1),
        // рука с телефоном: рукав снизу, ладонь под телефоном, пальцы обхватывают правый край, большой палец слева
        `<path d="M700,1960 Q640,1720 580,1580" stroke="${V('#3e5f92', 0.2, 0.25)}" stroke-width="200" fill="none" stroke-linecap="round"/>`,
        `<ellipse cx="560" cy="1500" rx="190" ry="110" fill="${R('#ecc0a0')}"/>`,
        `<g transform="translate(540 1130) rotate(${-6 + wave(t, 0.3) * 1.5})">
          <rect x="-190" y="-380" width="380" height="760" rx="56" fill="#0e0e10" stroke="#3a3a40" stroke-width="6"/>
          <rect x="-170" y="-360" width="340" height="720" rx="42" fill="${grad([[0, '#1e2a3a'], [1, '#0e141e']])}"/>
          <circle cx="0" cy="-150" r="${86 + ring * 6}" fill="#3a4a5a"/><text x="0" y="-122" text-anchor="middle" font-size="84" font-weight="800" fill="#e8ecf2" font-family="Manrope, sans-serif">Б</text>
          <text x="0" y="-10" text-anchor="middle" font-size="58" font-weight="800" fill="#ffffff" font-family="Manrope, sans-serif">Брат</text>
          <text x="0" y="40" text-anchor="middle" font-size="30" fill="#9aa8b8" font-family="Manrope, sans-serif">вызов…</text>
          <circle cx="-90" cy="230" r="52" fill="#e04848"/><circle cx="90" cy="230" r="${52 + ring * 8}" fill="#3ac060"/>
          <path d="M70,232 q20,-22 40,0" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M-110,236 q20,-14 40,0" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round"/>
          ${[0, 1, 2, 3].map((i) => `<rect x="160" y="${40 + i * 78}" width="74" height="58" rx="29" fill="${R('#ecc0a0')}"/>`).join('')}
          <rect x="-232" y="170" width="70" height="150" rx="35" fill="${R('#ecc0a0')}" transform="rotate(18 -197 245)"/>
        </g>`,
        grade('#6080c0', 0.2),
        topShade(900, 0.55),
      ],
    };
  },

  // 9. Сумерки, перрон: братья на скамейке с чемоданами, фонарь, вдали огни поезда
  platform(t, T) {
    const k = ease(t / T), lights = ease(clamp((t - 0.6) / 2));
    return {
      cam: { z: lerp(1.08, 1.0, k), y: lerp(-20, 10, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#2a3456'], [0.45, '#7a6a8a'], [0.7, '#e0a070'], [1, '#e0a070']])}"/>`,
        // навес перрона
        `<path d="M-40,560 L1120,560 L1120,620 L-40,640 Z" fill="${V('#2a2a34', 0.15, 0.3)}"/>${[120, 540, 960].map((x) => `<rect x="${x - 10}" y="620" width="20" height="800" fill="#2a2a34"/>`).join('')}`,
        // рельсы и уходящий вдаль поезд с огнями
        `<rect y="1180" width="1080" height="80" fill="#3a3436"/><path d="M0,1200 L1080,1190 M0,1240 L1080,1232" stroke="#8a8a90" stroke-width="5"/>`,
        `<g opacity="${0.4 + 0.6 * lights}"><rect x="660" y="1100" width="300" height="100" rx="20" fill="#2a2a3a"/>${[0, 1, 2, 3].map((i) => `<rect x="${680 + i * 70}" y="1120" width="50" height="34" fill="#ffd890" opacity="0.8"/>`).join('')}<circle cx="950" cy="1170" r="14" fill="#fff6d0"/>${glow(950, 1170, 120, '#fff0c0', 0.5)}</g>`,
        // перрон
        `<rect y="1260" width="1080" height="660" fill="${V('#6a6066', 0.1, 0.4)}"/><rect y="1260" width="1080" height="20" fill="#e8d26a" opacity="0.8"/>`,
        // фонарь
        `<rect x="868" y="760" width="14" height="760" fill="#1e1e24"/><path d="M845,760 L905,760 L890,720 L860,720 Z" fill="#1e1e24"/>${glow(875, 790, 300, '#ffd890', 0.45)}`,
        // скамейка: спинка за братьями
        `<rect x="170" y="1180" width="680" height="30" rx="6" fill="${V('#6a4a2e', 0.2, 0.3)}"/><rect x="170" y="1230" width="680" height="30" rx="6" fill="${V('#6a4a2e', 0.2, 0.3)}"/>`,
        // чемоданы у ног
        `<rect x="60" y="1500" width="140" height="190" rx="18" fill="${V('#7a2a2a', 0.2, 0.3)}"/><rect x="104" y="1470" width="52" height="34" rx="10" fill="none" stroke="#3a1a1a" stroke-width="8"/>`,
        `<rect x="860" y="1520" width="130" height="170" rx="16" fill="${V('#2a3a5a', 0.2, 0.3)}"/><rect x="900" y="1490" width="50" height="34" rx="10" fill="none" stroke="#1a2232" stroke-width="8"/>`,
        `<rect x="150" y="1376" width="720" height="30" rx="6" fill="${V('#7a5636', 0.2, 0.3)}"/><rect x="190" y="1406" width="16" height="200" fill="#2a2a2a"/><rect x="814" y="1406" width="16" height="200" fill="#2a2a2a"/>`,
        man(370, 1390, 0.95, { ...DAVID, pose: 'sit', sitLegs: true, shin: 230, arms: 'down', look: 0.3, frown: 0.4, worried: true, blink: blink(t, 0.6) }),
        man(660, 1390, 0.98, { ...BENJI, pose: 'sit', sitLegs: true, shin: 230, arms: 'down', look: -0.3, frown: 0.2, blink: blink(t, 1.9) }),
        grade('#ffb070', 0.18),
        topShade(900, 0.55),
      ],
    };
  },
};

function smokeWisp(x, y, t) {
  let g = '';
  for (let i = 0; i < 6; i++) { const f = (t * 0.35 + i / 6) % 1; g += `<circle cx="${x + wave(t, 0.4, i) * 20 + f * 30}" cy="${y - f * 240}" r="${8 + f * 30}" fill="#c8ccd8" opacity="${0.35 * (1 - f)}" filter="url(#blur8)"/>`; }
  return g;
}
function mixC(a, b, k) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join('');
}

// ---- фото-стикеры: Айзенберг (сцена 5, слово «Айзенберга» 1,40 с), Калкин с «Оскаром» (сцена 7, «Калкин» 0,33 с) ----
const IMG = {};
for (const [k, f] of [['eisenberg', 'eisenberg-cut.png'], ['culkin', 'culkin-cut.png']]) {
  try {
    const b = await (await fetch(`/public/assets/a-real-pain/${f}`)).blob();
    IMG[k] = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
  } catch { IMG[k] = ''; }
}
const STICKERS = {
  eisenberg: { k: 'eisenberg', x: 330, y: 1180, w: 470, h: 798, at: at(1.2), tilt: -3 },
  culkin: { k: 'culkin', x: 520, y: 1130, w: 860, h: 718, at: at(0.2), tilt: 3 },
};
const STICKER_FILTER = `<filter id="stk" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="10" result="dil"/><feFlood flood-color="#ffffff"/><feComposite in2="dil" operator="in" result="outline"/><feGaussianBlur in="dil" stdDeviation="12" result="blur"/><feOffset in="blur" dx="8" dy="16" result="sh"/><feFlood flood-color="#000" flood-opacity="0.55"/><feComposite in2="sh" operator="in" result="shadow"/><feMerge><feMergeNode in="shadow"/><feMergeNode in="outline"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
function sticker(s, t, i) {
  const dt = t - s.at;
  if (dt < 0 || !IMG[s.k]) return '';
  const f = dt * 30;
  const pop = f < 6 ? lerp(0.2, 1.12, f / 6) : f < 10 ? lerp(1.12, 0.96, (f - 6) / 4) : f < 14 ? lerp(0.96, 1, (f - 10) / 4) : 1;
  const wob = wave(t, 0.35, i * 2) * 2.4, bob = wave(t, 0.25, i * 1.3) * 7;
  return `<g transform="translate(${s.x} ${s.y + bob}) rotate(${s.tilt + wob}) scale(${pop})" opacity="${clamp(f / 3)}"><image href="${IMG[s.k]}" x="${-s.w / 2}" y="${-s.h / 2}" width="${s.w}" height="${s.h}" preserveAspectRatio="xMidYMid meet" filter="url(#stk)"/></g>`;
}

run(shots);
