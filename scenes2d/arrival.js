// «Прибытие» (Arrival, 2016) — 7 сцен в 2D-векторе. Имя плана = set сцены в videos/arrival/script.json.
// Палитра: туманный рассвет над лугом, холодный серо-бирюзовый, тёмный камень корабля;
// акценты — оранжевые защитные костюмы и белый свет «экрана»-стекла. Пришельцы и корабль — свои силуэты по мотивам фильма.
import { run, person, setProportions, V, R, grad, glow, silFilter, rnd, reseed, shade, lerp, ease, clamp, wave } from './core.js';

const PROPS = { head: 0.64, legs: 1.35, torso: 1.15, slim: 0.84, hand: 0.72 };
setProportions(PROPS);
const D = 0.13; // AUDIO_DELAY: слова звучат на D позже начала клипа
const io = (k) => ease(clamp(k));
const blink = (t, ph = 0) => ((t + ph) % 3.7) < 0.13;
const grade = (c, op) => `<rect width="1080" height="1920" fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;
const topShade = (h = 900, a = 0.55) => `<rect width="1080" height="${h}" fill="${grad([[0, '#000', a], [0.6, '#000', a * 0.4], [1, '#000', 0]])}"/>`;
const shadow = (x, y, rx = 160, op = 0.3) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.12}" fill="#000" opacity="${op}"/>`;
const ORA = '#ff7a1a', FOG = '#dfe8ea', TEAL = '#5f8f98', INK = '#141618';

try { for (const [n, f] of [['Cav', 'caveat-cyrillic-700-normal'], ['Man', 'manrope-latin-700-normal']]) { const ff = new FontFace(n, `url(/public/fonts/${f}.woff2)`); await ff.load(); document.fonts.add(ff); } } catch {}
// ---- фото-стикер Луизы (кадр фильма, вырезан BiRefNet) ----
const IMG = {};
await Promise.all(Object.entries({ louise: 'louise-cut.png' }).map(async ([k, f]) => {
  try {
    const b = await (await fetch(`/public/assets/arrival/${f}`)).blob();
    IMG[k] = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
  } catch { IMG[k] = ''; }
}));
const STICKER_FILTER = `<filter id="stk" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="12" result="dil"/><feFlood flood-color="#ffffff"/><feComposite in2="dil" operator="in" result="outline"/><feGaussianBlur in="dil" stdDeviation="14" result="blur"/><feOffset in="blur" dx="8" dy="18" result="sh"/><feFlood flood-color="#000" flood-opacity="0.6"/><feComposite in2="sh" operator="in" result="shadow"/><feMerge><feMergeNode in="shadow"/><feMergeNode in="outline"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
function sticker(s, t, i = 0) {
  const dt = t - s.at;
  if (dt < 0 || !IMG[s.k]) return '';
  const f = dt * 30;
  let pop = f < 6 ? lerp(0.2, 1.12, f / 6) : f < 10 ? lerp(1.12, 0.96, (f - 6) / 4) : f < 14 ? lerp(0.96, 1, (f - 10) / 4) : 1;
  let op = clamp(f / 3);
  if (s.out !== undefined && t > s.out) { const q = io((t - s.out) / 0.35); pop *= 1 - 0.3 * q; op *= 1 - q; }
  if (op <= 0) return '';
  const wob = wave(t, 0.35, i * 2) * 2.0, bob = wave(t, 0.25, i * 1.3) * 7;
  return `<defs>${STICKER_FILTER}</defs><g transform="translate(${s.x} ${s.y + bob}) rotate(${s.tilt + wob}) scale(${pop})" opacity="${op}"><image href="${IMG[s.k]}" x="${-s.w / 2}" y="${-s.h / 2}" width="${s.w}" height="${s.h}" preserveAspectRatio="xMidYMid meet" filter="url(#stk)"/></g>`;
}

// ---------- персонажи ----------
// Луиза: светлая кожа, рыжевато-каштановые волосы, голубые глаза, без бороды. В костюме — оранжевый капюшон и прозрачное забрало.
const LOUISE = { shirt: '#2a3550', pants: '#2e3442', skin: '#f0c8aa', hair: '#a8502c', iris: '#4a7aa8', beard: false, frown: 0.15, longHair: true };
const SUIT = { shirt: ORA, pants: ORA, glove: '#1e1e22', hazmat: true };
// Иэн: короткие тёмно-русые волосы, голубые глаза, без бороды
const IAN = { skin: '#e8bc9a', hair: '#5a4028', iris: '#5a7a98', beard: false, frown: 0.35 };
// военный в костюме — тёмные волосы, смуглый
const SOLDIER = { skin: '#b07a58', hair: '#1e1814', iris: '#3a2414', beard: false, frown: 0.5 };

function geo(x, y, s, o = {}) {
  const p = { ...PROPS, ...o };
  const hs = s * p.head, hr = 90 * hs;
  const pose = o.pose || 'stand';
  const legH = (pose === 'crouch' ? 90 : pose === 'sit' ? 0 : 210) * p.legs;
  const ty = y - legH * s, top = ty - 210 * s * p.torso;
  const headY = top - hr * 0.8 + (o.nod || 0) * 6 * hs;
  return { hs, hr, top, ty, headY, ey: headY + 2 * hs, sy: top + 40 * s };
}
function dress(x, y, s, o) {
  const { hs, hr, top, ty, headY, ey } = geo(x, y, s, o);
  let b = '', front = '';
  if (o.hazmat) {
    // капюшон (за головой), складки на груди, молния
    b += `<ellipse cx="${x}" cy="${headY - hr * 0.05}" rx="${hr * 1.5}" ry="${hr * 1.55}" fill="${R(ORA, 0.25, 0.35)}"/>`;
    b += `<path d="M${x - hr * 1.2},${headY + hr * 0.9} Q${x},${headY + hr * 1.7} ${x + hr * 1.2},${headY + hr * 0.9}" stroke="${shade(ORA, -0.3)}" stroke-width="${6 * hs}" fill="none" opacity="0.6"/>`;
    for (const k of [-60, -20, 30, 70]) b += `<path d="M${x + k * s},${top + 40 * s} q${12 * s},${60 * s} ${-6 * s},${130 * s}" stroke="${shade(ORA, -0.28)}" stroke-width="${5 * s}" fill="none" opacity="0.55"/>`;
    b += `<path d="M${x},${top + 20 * s} L${x},${ty}" stroke="${shade(ORA, -0.4)}" stroke-width="${6 * s}"/>`;
    // забрало-купол перед лицом + микрофон гарнитуры
    const fog = o.visorFog || 0;
    front += `<ellipse cx="${x}" cy="${headY - hr * 0.05}" rx="${hr * 1.18}" ry="${hr * 1.25}" fill="#e8f6ff" fill-opacity="${0.1 + 0.35 * fog}" stroke="#2a2a2e" stroke-width="${9 * hs}"/>`;
    front += `<path d="M${x - hr * 0.95},${headY - hr * 0.5} Q${x - hr * 0.6},${headY - hr * 1.15} ${x + hr * 0.2},${headY - hr * 1.12}" stroke="#fff" stroke-width="${8 * hs}" fill="none" opacity="0.55" stroke-linecap="round"/>`;
  }
  return { b, front };
}
function figure(x, y, s, o) {
  const { b, front } = dress(x, y, s, o);
  const body = person(x, y, s, { ...o, overlay: b });
  if (!front) return body;
  const tr = [o.lean ? `rotate(${o.lean} ${x} ${y})` : '', o.rot ? `rotate(${o.rot} ${o.rx ?? x} ${o.ry ?? y})` : ''].filter(Boolean).join(' ');
  return `${body}<g${tr ? ` transform="${tr}"` : ''}>${front}</g>`;
}
// в костюме волосы прячутся под капюшон: цвет волос = цвет капюшона, без длинных прядей
const louise = (x, y, s, o = {}) => figure(x, y, s, { ...LOUISE, ...(o.suit ? { ...SUIT, hair: ORA, longHair: false } : {}), ...o });
const ian = (x, y, s, o = {}) => figure(x, y, s, { ...IAN, ...SUIT, hair: ORA, ...o });
const soldier = (x, y, s, o = {}) => figure(x, y, s, { ...SOLDIER, ...SUIT, hair: ORA, ...o });

// ---------- окружение ----------
// корабль-«ракушка»: вертикальная линза из тёмного камня; x,y — центр, h — высота
function shell(x, y, h, o = {}) {
  const w = h * 0.36;
  let s = `<g>${glow(x, y + h * 0.5, w * 1.6, '#0a0c10', 0.25)}`;
  s += `<path d="M${x},${y - h / 2} C${x + w * 0.78},${y - h * 0.3} ${x + w * 0.62},${y + h * 0.32} ${x},${y + h / 2} C${x - w * 0.62},${y + h * 0.32} ${x - w * 0.78},${y - h * 0.3} ${x},${y - h / 2} Z" fill="${grad([[0, '#2a2e32'], [0.45, '#3e4246'], [0.55, '#1e2024'], [1, '#0e1012']], false)}"/>`;
  // рябь камня
  reseed(31);
  for (let i = 0; i < 26; i++) { const yy = y - h * 0.42 + rnd() * h * 0.84, half = w * 0.55 * Math.sqrt(1 - ((yy - y) / (h / 2)) ** 2); s += `<path d="M${x - half * 0.8},${yy} Q${x},${yy + 6} ${x + half * 0.8},${yy}" stroke="#55595e" stroke-width="2" fill="none" opacity="${0.12 + rnd() * 0.12}"/>`; }
  s += `<path d="M${x - w * 0.18},${y - h * 0.44} C${x - w * 0.42},${y - h * 0.2} ${x - w * 0.42},${y + h * 0.2} ${x - w * 0.16},${y + h * 0.44}" stroke="#8a9096" stroke-width="${w * 0.03}" fill="none" opacity="0.35"/>`;
  return s + '</g>';
}
// туман: полупрозрачные полосы, плывут
function fogBands(t, y0, y1, n = 8, c = FOG, op = 0.5, seed = 3) {
  reseed(seed);
  let o = '';
  for (let i = 0; i < n; i++) { const y = y0 + rnd() * (y1 - y0), w = 500 + rnd() * 700, x = ((rnd() * 1600 + t * (20 + rnd() * 30)) % 1800) - 400; o += `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${50 + rnd() * 80}" fill="${c}" opacity="${op * (0.4 + rnd() * 0.6)}"/>`; }
  return `<g filter="url(#blur20)">${o}</g>`;
}
// луг с травой
function meadow(t, y, c = '#4a6a52', seed = 5) {
  reseed(seed);
  let o = `<rect x="-300" y="${y}" width="1680" height="${1920 - y + 300}" fill="${grad([[0, shade(c, 0.1)], [1, shade(c, -0.45)]])}"/>`;
  for (let i = 0; i < 160; i++) { const gx = -200 + rnd() * 1480, gy = y + 10 + rnd() * (1920 - y), k = (gy - y) / (1920 - y), hh = 8 + k * 40, sw = wave(t, 0.4, gx * 0.01) * 4 * k; o += `<path d="M${gx},${gy} q${sw},${-hh * 0.6} ${sw * 2},${-hh}" stroke="${shade(c, 0.15 + rnd() * 0.2)}" stroke-width="${1.5 + k * 3}" fill="none" opacity="0.7"/>`; }
  return o;
}
// горы-холмы на горизонте
const hills = (y, c, op = 1) => `<path d="M-300,${y} Q-50,${y - 120} 200,${y - 40} Q420,${y - 160} 640,${y - 60} Q860,${y - 150} 1080,${y - 50} Q1250,${y - 110} 1400,${y} L1400,${y + 400} L-300,${y + 400} Z" fill="${c}" opacity="${op}"/>`;
// вертолёт (силуэт двухвинтового транспортника)
function heli(x, y, s, t, c = '#22262a') {
  const r = Math.abs(wave(t, 6));
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-120,0 Q-130,-30 -90,-34 L90,-34 Q130,-30 120,0 L110,20 L-110,20 Z" fill="${c}"/><rect x="-100" y="-50" width="30" height="18" fill="${c}"/><rect x="70" y="-50" width="30" height="18" fill="${c}"/>
    <ellipse cx="-85" cy="-54" rx="${120 * r + 20}" ry="5" fill="${c}" opacity="0.7"/><ellipse cx="85" cy="-54" rx="${120 * (1 - r) + 20}" ry="5" fill="${c}" opacity="0.7"/><rect x="-80" y="20" width="12" height="16" fill="${c}"/><rect x="60" y="20" width="12" height="16" fill="${c}"/></g>`;
}
// гептапод в тумане: высокое тело-«луковица» и семь ног, расходящихся вниз
function heptapod(x, y, s, t, op = 1) {
  const sway = wave(t, 0.18) * 10;
  let o = `<g transform="translate(${x + sway} ${y}) scale(${s})" opacity="${op}" filter="url(#blur8)">`;
  o += `<path d="M-120,-900 Q-200,-1300 0,-1420 Q200,-1300 120,-900 Q150,-650 90,-420 L-90,-420 Q-150,-650 -120,-900 Z" fill="#5a6468"/>`;
  for (let i = 0; i < 7; i++) {
    const a = -1 + (2 * i) / 6, ph = i * 0.9;
    const kx = a * 260 + wave(t, 0.22, ph) * 14, fx = a * 420 + wave(t, 0.2, ph + 1) * 10;
    o += `<path d="M${a * 60},-430 Q${kx},${-260} ${fx},0" stroke="#5a6468" stroke-width="${46 - Math.abs(a) * 16}" fill="none" stroke-linecap="round"/>`;
    o += `<path d="M${fx},0 l${-18 + a * 10},40 M${fx},0 l${18 + a * 10},40" stroke="#5a6468" stroke-width="14" stroke-linecap="round"/>`;
  }
  return o + '</g>';
}
// «ладонь» гептапода: семь пальцев звездой, x,y — центр ладони
function heptaHand(x, y, s, spread = 1, c = '#3a4044') {
  let o = `<g transform="translate(${x} ${y}) scale(${s})">`;
  // предплечье уходит вверх в туман
  o += `<path d="M-70,-40 Q-90,-500 -40,-1100 L40,-1100 Q90,-500 70,-40 Z" fill="${V(c, 0.1, 0.2)}"/>`;
  for (let i = 0; i < 7; i++) {
    const a = (-150 + i * 50) * Math.PI / 180 * (0.75 + 0.25 * spread) + Math.PI / 2;
    const L = 260 * (0.8 + 0.2 * spread);
    const ex = Math.cos(a) * L, ey = Math.sin(a) * L;
    o += `<path d="M0,0 Q${ex * 0.5 + Math.sin(a) * 20},${ey * 0.5 - Math.cos(a) * 20} ${ex},${ey}" stroke="${c}" stroke-width="${38}" fill="none" stroke-linecap="round"/>`;
    o += `<circle cx="${ex}" cy="${ey}" r="14" fill="${shade(c, 0.15)}"/>`;
  }
  o += `<circle cx="0" cy="0" r="80" fill="${R(c, 0.15, 0.2)}"/>`;
  return o + '</g>';
}
// логограмма: чернильное кольцо неровной толщины (цепочка клякс), растёт по дуге (prog 0..1), с изогнутыми отростками-завитками
function logogram(cx, cy, r, prog, seed = 7, c = INK) {
  if (prog <= 0) return '';
  reseed(seed);
  const N = 120, thick = [];
  for (let i = 0; i < 9; i++) thick.push([rnd(), 0.5 + rnd() * 1.4]);
  let o = `<g filter="url(#blur4)" opacity="0.96">`;
  for (let i = 0; i <= N * prog; i++) {
    const q = i / N, a = -Math.PI / 2 + q * Math.PI * 2;
    let w = 0.045; for (const [p, m] of thick) w += 0.03 * m * Math.exp(-((((q - p + 1.5) % 1) - 0.5) ** 2) * 300);
    const rr = r * (1 + 0.03 * Math.sin(q * 23) + 0.02 * Math.sin(q * 57));
    o += `<circle cx="${cx + Math.cos(a) * rr}" cy="${cy + Math.sin(a) * rr}" r="${r * w}" fill="${c}"/>`;
  }
  // завитки наружу и внутрь
  for (let i = 0; i < 8; i++) {
    const q = rnd(), dir = rnd() < 0.6 ? 1 : -1, L = r * (0.18 + rnd() * 0.3), curl = (rnd() - 0.5) * 1.6;
    if (q > prog) continue;
    const a = -Math.PI / 2 + q * Math.PI * 2, bx = cx + Math.cos(a) * r, by = cy + Math.sin(a) * r;
    const nx = Math.cos(a) * dir, ny = Math.sin(a) * dir, tx = -ny, ty = nx;
    const grow = clamp((prog - q) * 4);
    const ex = bx + (nx * L + tx * L * curl) * grow, ey = by + (ny * L + ty * L * curl) * grow;
    o += `<path d="M${bx},${by} Q${bx + nx * L * 0.7 * grow},${by + ny * L * 0.7 * grow} ${ex},${ey}" stroke="${c}" stroke-width="${r * 0.035}" fill="none" stroke-linecap="round"/><circle cx="${ex}" cy="${ey}" r="${r * 0.03}" fill="${c}"/>`;
  }
  return o + '</g>';
}
// маркерная доска с надписью
function board(x, y, s, txt = '', rot = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" filter="url(#soft)"><rect x="-190" y="-130" width="380" height="260" rx="10" fill="#8a9098"/><rect x="-172" y="-112" width="344" height="224" rx="4" fill="#f6f7f4"/><rect x="150" y="-60" width="14" height="110" rx="4" fill="#3a3e44"/><rect x="-60" y="-142" width="120" height="22" rx="5" fill="#4a4e54"/>
    ${txt ? `<text x="-12" y="22" font-family="Cav, Caveat, cursive" font-weight="700" font-size="66" fill="#1e2a3a" text-anchor="middle">${txt}</text>` : ''}</g>`;
}
// контейнер лагеря (с надписью-пасхалкой)
function container(x, y, w, h, c, label = '') {
  let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${V(c, 0.12, 0.3)}"/>`;
  for (let k = x + 14; k < x + w - 6; k += 18) o += `<rect x="${k}" y="${y + 6}" width="5" height="${h - 12}" fill="${shade(c, -0.25)}" opacity="0.5"/>`;
  if (label) o += `<text x="${x + w / 2}" y="${y + h * 0.62}" font-family="Man, Manrope, Arial, sans-serif" font-weight="700" font-size="${h * 0.2}" fill="#e8e4d8" opacity="0.55" text-anchor="middle" letter-spacing="2">${label}</text>`;
  return o;
}
// палатка
const tent = (x, y, w, c = '#5a6650') => `<path d="M${x - w / 2},${y} L${x - w * 0.36},${y - w * 0.42} L${x + w * 0.36},${y - w * 0.42} L${x + w / 2},${y} Z" fill="${V(c, 0.15, 0.3)}"/><path d="M${x - w * 0.36},${y - w * 0.42} L${x + w * 0.36},${y - w * 0.42}" stroke="${shade(c, 0.3)}" stroke-width="4"/>`;
// пусковая установка: грузовик + пакет труб, tilt 0..1 (поднятие)
function launcher(x, y, s, tilt, c = '#3a4236') {
  const a = -lerp(0, 52, tilt);
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-150" y="-60" width="300" height="60" rx="6" fill="${c}"/><rect x="100" y="-110" width="70" height="70" rx="8" fill="${shade(c, 0.1)}"/><rect x="118" y="-98" width="40" height="26" fill="#9fb0b8" opacity="0.6"/>
    ${[-110, -40, 40, 120].map((wx) => `<circle cx="${wx}" cy="0" r="24" fill="#1a1c1a"/>`).join('')}
    <g transform="rotate(${a} -120 -60)"><rect x="-140" y="-112" width="230" height="52" rx="4" fill="${shade(c, -0.1)}"/>${[0, 1, 2].map((i) => `<circle cx="90" cy="${-102 + i * 16}" r="7" fill="#111"/>`).join('')}</g></g>`;
}
// подъёмник-ножницы
function lift(x, y, h, s = 1) {
  let o = `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-130" y="-20" width="260" height="30" rx="4" fill="#3a3e42"/>`;
  const n = 4, seg = h / n;
  for (let i = 0; i < n; i++) o += `<path d="M-110,${-20 - i * seg} L110,${-20 - (i + 1) * seg} M110,${-20 - i * seg} L-110,${-20 - (i + 1) * seg}" stroke="#d8b030" stroke-width="12"/>`;
  o += `<rect x="-150" y="${-40 - h}" width="300" height="22" rx="3" fill="#4a4e52"/><path d="M-150,${-40 - h} L-150,${-100 - h} M150,${-40 - h} L150,${-100 - h} M-150,${-100 - h} L150,${-100 - h}" stroke="#d8b030" stroke-width="6"/></g>`;
  return o;
}

const shots = {
  // 1. Нижний ракурс, наезд. Слои: рассветное небо → холмы → туман → корабль-линза (низ y≈880) → в его днище
  //    на «открывается» (0.7) растёт светлый проём → луг (y 1380) → Луиза в оранжевом костюме крупно по грудь
  //    (x 330, голова y≈1140), смотрит вверх. На «Луизы» (2.9) справа стикер-фото Луизы (x 790, y 1180), Луиза-рисунок слева, не перекрывает.
  door(t, T) {
    const k = io(t / T), open = io((t - D - 0.7) / 0.8);
    const hx = lerp(1180, -260, clamp(t / T));
    return {
      cam: { z: lerp(1.04, 1.16, k), y: lerp(40, -20, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#2a3a44'], [0.45, '#8aa2a8'], [0.62, '#e8d8c0'], [0.75, '#c8c0b0']])}"/>`,
        glow(820, 1250, 520, '#ffd8a0', 0.45),
        hills(1300, '#5a6a6c', 0.8),
        fogBands(t, 1150, 1400, 7, FOG, 0.55, 3),
        shell(540, 260, 1300),
        // проём в днище
        open > 0 ? `${glow(540, 860, 260 * open, '#fff6e0', 0.85)}<path d="M${540 - 40 * open},${830 - 30 * open} L${540 + 40 * open},${830 - 30 * open} L${540 + 30 * open},${880} L${540 - 30 * open},${880} Z" fill="#fffaf0"/><path d="M${540 - 30 * open},880 L${540 - 220 * open},1400 L${540 + 220 * open},1400 L${540 + 30 * open},880 Z" fill="#fff4dc" opacity="${0.12 * open}"/>` : '',
        heli(hx, 700, 0.55, t),
        meadow(t, 1380, '#4e6a54', 5),
        fogBands(t, 1380, 1560, 5, FOG, 0.35, 9),
        louise(330, 2560, 2.2, { suit: true, arms: 'down', lookUp: 1, look: 0.35, blink: blink(t, 0.4), frown: lerp(-0.1, -0.3, open), worried: true, visorFog: 0.1 }),
        glow(330, 1400, 300, '#fff4dc', 0.18 * open),
        sticker({ k: 'louise', x: 800, y: 1170, w: 430, h: 527, at: D + 2.85, tilt: 4 }, t),
        grade(TEAL, 0.2),
        topShade(760, 0.5),
        `<rect width="1080" height="1920" fill="#fff" opacity="${(1 - io(t / 0.25)) * 0.6}"/>`,
      ],
    };
  },

  // 2. План А (0–1.6): сбоку — днище корабля сверху (y 0–420), светлый проём; подъёмник поднимает троих в оранжевом (x 540)
  //    к проёму; внизу луг и лагерь. План Б (с «гравитация» 1.3, растворение 0.5 с): тёмный каменный тоннель в перспективе,
  //    в конце светлый прямоугольник; трое идут по полу, и весь кадр плавно поворачивается на 90° (1.9–3.0) — идут по стене.
  wall(t, T) {
    const up = io((t - D) / 1.4), b = io((t - D - 1.3) / 0.5), rot = io((t - D - 1.9) / 1.1) * 90;
    const liftH = lerp(200, 520, up);
    const A = [
      `<rect width="1080" height="1920" fill="${grad([[0, '#3a4a52'], [0.5, '#9ab0b4'], [1, '#c8c8b8']])}"/>`,
      hills(1460, '#5a6a6c', 0.7),
      fogBands(t, 1300, 1500, 6, FOG, 0.5, 4),
      // днище корабля
      `<path d="M-200,0 L1280,0 L1280,260 Q540,560 -200,260 Z" fill="${grad([[0, '#1a1c20'], [1, '#34383c']])}"/>`,
      glow(540, 400, 200, '#fff6e0', 0.8), `<path d="M500,330 L580,330 L570,410 L510,410 Z" fill="#fffaf0"/>`,
      meadow(t, 1500, '#4e6a54', 6),
      lift(540, 1560, liftH, 1.3),
      ...[-90, 0, 90].map((dx, i) => louise(540 + dx * 1.2, 1560 - liftH * 1.3 - 70, 0.55, { suit: true, arms: 'down', lookUp: 1, blink: blink(t, i) })),
      heli(lerp(-200, 1250, clamp(t / T)), 900, 0.4, t),
    ];
    // тоннель: перспектива к светлому прямоугольнику (500,760)-(580,860)
    const vx = 540, vy = 960;
    const walk = (t - D - 1.3) * 18;
    const Bs = [
      `<rect x="-500" y="-500" width="2080" height="2920" fill="#0c0e10"/>`,
      `<path d="M-500,-500 L${vx - 90},${vy - 120} L${vx + 90},${vy - 120} L1580,-500 Z" fill="${grad([[0, '#1a1c1e'], [1, '#2e3236']])}"/>`,
      `<path d="M-500,2420 L${vx - 90},${vy + 120} L${vx + 90},${vy + 120} L1580,2420 Z" fill="${grad([[0, '#3a3e42'], [1, '#202326']])}"/>`,
      `<path d="M-500,-500 L${vx - 90},${vy - 120} L${vx - 90},${vy + 120} L-500,2420 Z" fill="${grad([[0, '#16181a'], [1, '#2a2e32']], false)}"/>`,
      `<path d="M1580,-500 L${vx + 90},${vy - 120} L${vx + 90},${vy + 120} L1580,2420 Z" fill="${grad([[0, '#2a2e32'], [1, '#16181a']], false)}"/>`,
      // рёбра-кольца тоннеля бегут навстречу (масштаб от точки схода)
      ...[0, 1, 2, 3, 4, 5, 6].map((i) => { const q = ((i / 7 + Math.max(0, walk) * 0.012) % 1), f = 1 + q * q * 11; return `<rect x="${vx - 90 * f}" y="${vy - 120 * f}" width="${180 * f}" height="${240 * f}" fill="none" stroke="#5a5e62" stroke-width="${2 + q * 10}" opacity="${0.15 + q * 0.45}"/>`; }),
      glow(vx, vy, 340, '#fff6e0', 0.7), `<rect x="${vx - 90}" y="${vy - 120}" width="180" height="240" fill="#fffaf0"/>`,
      ...[-150, 0, 150].map((dx, i) => `<g>${shadow(540 + dx, 1392 - (i % 2) * 30, 60, 0.4)}${louise(540 + dx, 1390 - (i % 2) * 30, 0.5 - (i % 2) * 0.04, { suit: true, arms: 'down', step: wave(t, 1.6, i) > 0 ? 1 : -1, blink: blink(t, i) })}</g>`),
    ];
    return {
      cam: { z: lerp(1.0, 1.1, io(t / T)) },
      els: [
        `<g opacity="${1 - b}">${A.join('')}</g>`,
        b > 0 ? `<g opacity="${b}" transform="rotate(${rot} 540 960)">${Bs.join('')}</g>` : '',
        grade(TEAL, 0.2),
        topShade(760, 0.5),
      ],
    };
  },

  // 3. Общий план со спины: тёмный зал, во всю ширину светящееся стекло (x 60–1020, y 760–1480) с белым туманом;
  //    внизу (ноги y 1520) пятеро в оранжевом — маленькие силуэты. На «кто-то огромный» (2.8–3.8) в тумане проступает
  //    силуэт гептапода; на «молчит» (4.3) всё замирает, медленный наезд.
  glass(t, T) {
    const k = io(t / T), appear = io((t - D - 2.7) / 1.1);
    const SIL = silFilter('#1c1a18');
    return {
      cam: { z: lerp(1.0, 1.12, k), y: lerp(0, -30, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#08090a'], [1, '#121416']])}"/>`,
        // стекло со светом
        `<rect x="60" y="760" width="960" height="720" fill="${grad([[0, '#f2f6f6'], [0.6, '#dde6e8'], [1, '#c8d4d6']])}"/>`,
        `<g><clipPath id="gl"><rect x="60" y="760" width="960" height="720"/></clipPath><g clip-path="url(#gl)">${fogBands(t, 760, 1480, 10, '#ffffff', 0.7, 12)}${heptapod(560, 1440, 0.8, t, 0.9 * appear)}${fogBands(t * 1.3, 900, 1480, 6, '#f4f8f8', 0.55 * (0.6 + 0.4 * (1 - appear)), 14)}</g></g>`,
        glow(540, 1120, 760, '#ffffff', 0.25),
        // пол зала, отсвет
        `<rect x="0" y="1480" width="1080" height="440" fill="${grad([[0, '#2a2e30'], [1, '#0c0d0e']])}"/>`,
        `<path d="M60,1480 L1020,1480 L1240,1920 L-160,1920 Z" fill="#dfe8ea" opacity="0.12"/>`,
        ...[[300, 0.5], [420, 0.52], [540, 0.55], [660, 0.52], [790, 0.5]].map(([x, s], i) => `${shadow(x, 1562, 60, 0.5)}${louise(x, 1560, s, { suit: true, arms: 'down', sil: SIL, blink: blink(t, i), look: 0 })}`),
        // силуэты со спины: затемнение фигур (контровой свет)
        grade(TEAL, 0.15),
        topShade(760, 0.5),
      ],
    };
  },

  // 4. Крупно: Луиза в шлеме (x 560, голова y≈1060), в забрале отражается белый туман; за ней слева Иэн (x 190),
  //    справа военный (x 900) — оба в костюмах, переглядываются. На «поэтому» (3.3) руки Луизы поднимаются к застёжке шлема,
  //    Иэн поворачивается к ней. Медленный наезд.
  helmet(t, T) {
    const k = io(t / T), grab = io((t - D - 3.3) / 0.6);
    const L = geo(560, 2600, 2.3, LOUISE);
    return {
      cam: { z: lerp(1.0, 1.1, k), y: lerp(0, -40, k), x: lerp(0, -20, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#0a0b0c'], [1, '#16191b']])}"/>`,
        glow(540, 700, 900, '#e8f0f0', 0.35),
        `<rect x="-40" y="420" width="1160" height="560" fill="${grad([[0, '#f0f4f4'], [1, '#c8d2d4']])}" opacity="0.7"/>`,
        fogBands(t, 450, 950, 6, '#ffffff', 0.6, 21),
        ian(190, 2330, 1.6, { arms: 'down', look: lerp(-0.2, 0.9, io((t - D - 3.6) / 0.5)), blink: blink(t, 1.2) }),
        soldier(900, 2350, 1.6, { arms: 'down', look: -0.9, blink: blink(t, 2.1), frown: 0.2 }),
        louise(560, 2600, 2.3, { suit: true, arms: 'down', hideArm: grab > 0 ? 1 : 0, look: 0, lookUp: 0.3, blink: blink(t, 0.6), frown: lerp(-0.15, -0.35, grab), worried: true, visorFog: 0.25 }),
        // отражение тумана в забрале
        `<ellipse cx="${560 - L.hr * 0.4}" cy="${L.headY - L.hr * 0.4}" rx="${L.hr * 0.5}" ry="${L.hr * 0.3}" fill="#ffffff" opacity="0.18" transform="rotate(-25 ${560} ${L.headY})"/>`,
        // правая рука тянется к застёжке у подбородка (штатная скрыта)
        grab > 0 ? (() => { const s = 2.3, sx = 560 + 108 * s * 0.84, hx = lerp(560 + 128 * s * 0.84, 560 + L.hr * 0.75, grab), hy = lerp(L.sy + 250 * s, L.headY + L.hr * 1.25, grab), ex = lerp(560 + 125 * s * 0.84, 560 + 230 * s * 0.84, grab), ey = lerp(L.sy + 120 * s, L.sy + 150 * s, grab);
          return `<path d="M${sx},${L.sy} Q${ex},${ey} ${hx},${hy}" stroke="${V(ORA, 0.25, 0.2)}" stroke-width="${60 * s * 0.84}" fill="none" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="${27 * s * 0.72}" fill="${R('#1e1e22', 0.35, 0.2)}"/>`; })() : '',
        grade(TEAL, 0.15),
        topShade(760, 0.5),
      ],
    };
  },

  // 5. Средний план сбоку-спереди: слева светящееся стекло с туманом (x −40–380), Луиза без костюма (распущенные волосы, тёмная кофта),
  //    в начале ещё в костюме — на «костюм» (0.6–1.1) растворение в Луизу без костюма; на «подходит» (1.5) шагает к стеклу (x 700→560);
  //    на «показывает» (2.7) поднимает доску «ЧЕЛОВЕК» (центр y≈1180). Позади (x 880–1000) двое в оранжевом застыли.
  human(t, T) {
    const off = io((t - D - 0.55) / 0.5), step = io((t - D - 1.5) / 0.9), show = io((t - D - 2.6) / 0.5);
    const lx = lerp(680, 600, step), ly = 2120;
    const L = geo(lx, ly, 2.0, LOUISE);
    const bx = lerp(lx + 60, lx, show), by = lerp(L.sy + 400, L.sy + 290, show);
    return {
      cam: { z: lerp(1.04, 1.12, io(t / T)), x: lerp(20, -20, io(t / T)) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#0c0d0f'], [1, '#191c1f']])}"/>`,
        `<rect x="-40" y="620" width="420" height="1100" fill="${grad([[0, '#f4f8f8'], [1, '#c8d4d6']])}"/>`,
        `<g><clipPath id="gl5"><rect x="-40" y="620" width="420" height="1100"/></clipPath><g clip-path="url(#gl5)">${fogBands(t, 640, 1700, 8, '#ffffff', 0.7, 31)}</g></g>`,
        glow(200, 1150, 700, '#ffffff', 0.3),
        `<rect x="0" y="1720" width="1080" height="200" fill="#121416"/>`,
        soldier(1000, 1900, 1.0, { arms: 'down', look: -0.8, blink: blink(t, 0.9), frown: 0.6 }),
        ian(860, 1880, 1.05, { arms: 'down', look: -0.9, blink: blink(t, 1.7), frown: -0.3, worried: true }),
        `<g opacity="${1 - off}">${louise(lx, ly, 2.0, { suit: true, arms: 'down', look: -0.6, blink: blink(t, 0.3), frown: -0.2 })}</g>`,
        off > 0 ? `<g opacity="${off}">${louise(lx, ly, 2.0, { arms: show > 0.3 ? 'hold' : 'down', look: -0.7, blink: blink(t, 0.3), frown: -0.2, worried: true })}</g>` : '',
        off > 0 ? `<g opacity="${off}">${board(bx, by, lerp(0.75, 1.05, show), show > 0.4 ? 'ЧЕЛОВЕК' : '', lerp(-8, 3, show))}</g>` : '',
        // отсвет стекла на лице и доске
        glow(lx - 100, L.headY, 260, '#ffffff', 0.15 * off),
        grade(TEAL, 0.12),
        topShade(700, 0.5),
      ],
    };
  },

  // 6. Через плечо: Луиза со спины в левом нижнем углу (затылок y≈1500, x 240), впереди стекло с туманом во весь кадр.
  //    С 0.3 из тумана к стеклу опускается «ладонь» с семью пальцами (x 640); на «впервые» (1.1) касается стекла (y 1000);
  //    на «не звуком» (2.4) из ладони брызгают чернила, к «знаком» (3.2) складывается кольцо-логограмма (центр 620,1050, r 260).
  answer(t, T) {
    const k = io(t / T), come = io((t - D - 0.2) / 1.0), ink = io((t - D - 2.3) / 1.2), hand = 1 - io((t - D - 2.4) / 0.8);
    const L = geo(240, 2350, 2.4, LOUISE);
    return {
      cam: { z: lerp(1.0, 1.12, k), x: lerp(0, -30, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#eef3f3'], [0.6, '#dbe4e6'], [1, '#bfccce']])}"/>`,
        fogBands(t, 300, 1700, 12, '#ffffff', 0.75, 41),
        `<g opacity="${hand}">${heptaHand(640, lerp(380, 1000, come), 0.95, lerp(0.6, 1, come))}</g>`,
        come > 0.95 ? glow(640, 1000, 300, '#ffffff', 0.4 * hand) : '',
        logogram(620, 1050, 270, ink, 7),
        // брызги в момент выпуска
        ink > 0 && ink < 0.6 ? `<g opacity="${1 - ink / 0.6}">${[...Array(10)].map((_, i) => { reseed(60 + i); const a = rnd() * 6.28, d = 60 + ink * 300 * rnd(); return `<circle cx="${640 + Math.cos(a) * d}" cy="${1000 + Math.sin(a) * d}" r="${6 + rnd() * 10}" fill="${INK}"/>`; }).join('')}</g>` : '',
        fogBands(t * 1.2, 1300, 1700, 5, '#f8fbfb', 0.5, 43),
        // рама стекла
        `<rect x="-20" y="200" width="1120" height="1560" fill="none" stroke="#1a1c1e" stroke-width="30" opacity="0.6"/>`,
        // Луиза со спины: волосы, плечи
        `<g filter="url(#soft)"><path d="M${240 - 250},1920 Q${240 - 240},${L.top} ${240},${L.top - 10} Q${240 + 240},${L.top} ${240 + 250},1920 Z" fill="${V('#2a3550', 0.15, 0.3)}"/>
          <ellipse cx="240" cy="${L.headY}" rx="${L.hr * 1.05}" ry="${L.hr * 1.1}" fill="${V('#a8502c', 0.2, 0.25)}"/>
          <path d="M${240 - L.hr * 1.05},${L.headY} Q${240 - L.hr * 1.2},${L.headY + L.hr * 2.2} ${240 - L.hr * 0.4},${L.headY + L.hr * 2.6} L${240 + L.hr * 0.4},${L.headY + L.hr * 2.6} Q${240 + L.hr * 1.2},${L.headY + L.hr * 2.2} ${240 + L.hr * 1.05},${L.headY} Z" fill="${V('#9a4826', 0.1, 0.3)}"/>
          ${[-0.5, -0.15, 0.2, 0.55].map((q) => `<path d="M${240 + q * L.hr},${L.headY - L.hr * 0.9} q${10},${L.hr} ${-6},${L.hr * 2.6}" stroke="#c8683a" stroke-width="5" fill="none" opacity="0.5"/>`).join('')}</g>`,
        glow(260, L.headY - 40, 260, '#ffffff', 0.25 + 0.2 * come),
        grade(TEAL, 0.12),
        topShade(700, 0.45),
      ],
    };
  },

  // 7. Отъезд наружу: туманный луг на рассвете, корабль-линза в центре (низ y≈1240), под ним лагерь (палатки, контейнеры,
  //    на одном неброско kinoplot.film), прожекторы. На горизонте справа на «ракеты» (2.4–3.4) поднимают трубы пусковые
  //    установки; вертолёты пересекают кадр. Камера от z 1.3 к 1.0.
  missiles(t, T) {
    const k = io(t / T), tilt = io((t - D - 2.3) / 1.0);
    return {
      cam: { z: lerp(1.32, 1.0, k), y: lerp(-140, 0, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#3a4c56'], [0.45, '#90a6aa'], [0.62, '#e2d6c2'], [0.72, '#b8bcb2']])}"/>`,
        glow(860, 1260, 480, '#ffd8a0', 0.35),
        hills(1330, '#56666a', 0.85),
        fogBands(t, 1180, 1380, 8, FOG, 0.55, 51),
        shell(540, 860, 760),
        meadow(t, 1400, '#4e6a54', 7),
        // пусковые на горизонте справа
        launcher(820, 1395, 0.42, tilt), launcher(960, 1405, 0.46, tilt * 0.9),
        launcher(160, 1400, 0.38, tilt * 0.8),
        // лагерь
        container(300, 1420, 170, 70, '#6a6e66'), container(490, 1432, 150, 64, '#7a6a52', 'kinoplot.film'), container(660, 1418, 140, 72, '#56605a'),
        tent(380, 1520, 150), tent(560, 1530, 170, '#646e5a'), tent(740, 1515, 140),
        // прожекторы
        ...[300, 780].map((x, i) => `<rect x="${x}" y="1440" width="8" height="80" fill="#2a2c2e"/>${glow(x + 4, 1440, 90, '#fff4dc', 0.5 + 0.2 * wave(t, 1, i))}`),
        heli(lerp(-160, 1240, clamp(t / T)), 1080, 0.36, t), heli(lerp(1200, -200, clamp(t / T * 0.8)), 1180, 0.28, t),
        fogBands(t, 1480, 1700, 5, FOG, 0.25, 53),
        grade(TEAL, 0.18),
        topShade(760, 0.5),
      ],
    };
  },
};
run(shots);
