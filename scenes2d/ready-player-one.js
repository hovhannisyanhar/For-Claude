// «Первому игроку приготовиться» (Ready Player One, 2018) — 8 сцен в 2D-векторе. Имя плана = set сцены в videos/ready-player-one/script.json.
// Палитра: тёплый неон «закат синтвейва» (маджента #ff3d9a, оранжевый #ff8a3d) на фиолетовой ночи — в игре;
// реальный мир — серо-ржавый, дождь, тусклые лампы. Все герои, машины и босс — собственные (не копии персонажей фильма).
import { run, person, setProportions, V, R, grad, glow, silFilter, rnd, reseed, shade, lerp, ease, clamp, wave } from './core.js';

const PROPS = { head: 0.64, legs: 1.35, torso: 1.15, slim: 0.84, hand: 0.72 };
setProportions(PROPS);
const D = 0.13; // AUDIO_DELAY: слова звучат на D позже начала клипа
const io = (k) => ease(clamp(k));
const blink = (t, ph = 0) => ((t + ph) % 3.7) < 0.13;
const grade = (c, op) => `<rect width="1080" height="1920" fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;
const topShade = (h = 900, a = 0.55) => `<rect width="1080" height="${h}" fill="${grad([[0, '#000', a], [0.6, '#000', a * 0.4], [1, '#000', 0]])}"/>`;
const shadow = (x, y, rx = 160, op = 0.3) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.12}" fill="#000" opacity="${op}"/>`;
const MAG = '#ff3d9a', ORA = '#ff8a3d', VIO = '#8a3dff', CY = '#4de8ff';
const font = (sz, w = 800) => `font-family="Manrope, Arial, sans-serif" font-weight="${w}" font-size="${sz}"`;

// ---- фото-стикер Уэйда (кадр фильма, вырезан BiRefNet) ----
const IMG = {};
await Promise.all(Object.entries({ wade: 'wade-cut.png' }).map(async ([k, f]) => {
  try {
    const b = await (await fetch(`/public/assets/ready-player-one/${f}`)).blob();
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
// Уэйд в жизни: тёмные волнистые волосы, очки в тонкой оправе, клетчатая рубашка поверх серой футболки, без бороды
const WADE = { shirt: '#3a5a4a', pants: '#2a3242', skin: '#e8bc98', hair: '#2a1e16', iris: '#4a3a2a', beard: false, frown: 0.2, curls: true, glasses: true, plaid: true };
// аватар в игре (свой дизайн): оранжевая гоночная куртка с неоновыми полосами, тёмно-синие волосы торчком, визор-полоса маджента
const AVA = { shirt: '#e8742a', pants: '#2a2440', skin: '#e8c0a0', hair: '#2a3a7a', beard: false, frown: 0.25, spiky: true, visor: true, racer: true };
const MERC = { shirt: '#5a6070', pants: '#3a3e48', skin: '#c8a080', hair: '#2a2a30', beard: false, frown: 0.4, armor: true, visor: true, visorC: '#ff3a3a' };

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
  const sh = o.shirt;
  let b = '', front = '';
  if (o.plaid) {
    // футболка в вырезе + клетка
    b += `<path d="M${x - 40 * s},${top - 6 * s} Q${x},${top + 40 * s} ${x + 40 * s},${top - 6 * s} L${x + 26 * s},${ty} L${x - 26 * s},${ty} Z" fill="#6a6e78"/>`;
    for (let k = -90; k <= 90; k += 30) b += `<rect x="${x + (k - 4) * s}" y="${top + 10 * s}" width="${8 * s}" height="${ty - top - 12 * s}" fill="#1e2a22" opacity="0.45"/>`;
    for (let k = top + 30 * s; k < ty; k += 34 * s) b += `<rect x="${x - 100 * s}" y="${k}" width="${200 * s}" height="${8 * s}" fill="#1e2a22" opacity="0.4"/>`;
    b += `<rect x="${x - 26 * s}" y="${top}" width="${52 * s}" height="${ty - top}" fill="#6a6e78"/>`;
  }
  if (o.racer) {
    b += `<path d="M${x - 40 * s},${top - 6 * s} L${x},${top + 60 * s} L${x + 40 * s},${top - 6 * s}" fill="#1e1a30"/>`;
    b += `<path d="M${x - 96 * s},${top + 90 * s} L${x + 96 * s},${top + 60 * s}" stroke="${MAG}" stroke-width="${10 * s}"/><path d="M${x - 96 * s},${top + 116 * s} L${x + 96 * s},${top + 86 * s}" stroke="#ffe08a" stroke-width="${5 * s}"/>`;
    b += `<path d="M${x},${top + 60 * s} L${x},${ty}" stroke="#1e1a30" stroke-width="${5 * s}"/>`;
  }
  if (o.armor) {
    b += `<path d="M${x - 92 * s},${top + 20 * s} L${x + 92 * s},${top + 20 * s} L${x + 84 * s},${top + 170 * s} L${x - 84 * s},${top + 170 * s} Z" fill="${V('#7a8090', 0.2, 0.3)}"/><rect x="${x - 22 * s}" y="${top + 60 * s}" width="${44 * s}" height="${44 * s}" rx="${6 * s}" fill="#ff3a3a" opacity="0.8"/>`;
  }
  if (o.curls) {
    front += `<path d="M${x - hr * 0.98},${headY - 6 * hs} Q${x - hr * 1.12},${headY - hr * 1.25} ${x - hr * 0.1},${headY - hr * 1.2} Q${x + hr * 1.1},${headY - hr * 1.18} ${x + hr * 0.98},${headY - 6 * hs} Q${x + hr * 0.86},${headY - hr * 0.6} ${x + hr * 0.3},${headY - hr * 0.62} Q${x - hr * 0.05},${headY - hr * 0.44} ${x - hr * 0.35},${headY - hr * 0.64} Q${x - hr * 0.8},${headY - hr * 0.58} ${x - hr * 0.98},${headY - 6 * hs} Z" fill="${V(o.hair, 0.2, 0.15)}"/>`;
    front += [-0.6, -0.2, 0.25, 0.6].map((k) => `<path d="M${x + k * hr},${headY - hr * 1.12} q${8 * hs},${18 * hs} ${-4 * hs},${34 * hs}" stroke="${shade(o.hair, 0.35)}" stroke-width="${4 * hs}" fill="none" opacity="0.6"/>`).join('');
  }
  if (o.spiky) {
    let p = `M${x - hr * 1.0},${headY - 4 * hs}`;
    for (let i = 0; i <= 6; i++) { const a = Math.PI * (1 - i / 6); p += ` L${x + Math.cos(a) * hr * 1.45},${headY - hr * 0.45 - Math.sin(a) * hr * 1.05} L${x + Math.cos(a - Math.PI / 12) * hr * 0.95},${headY - hr * 0.3 - Math.sin(a - Math.PI / 12) * hr * 0.75}`; }
    front += `<path d="${p} L${x + hr},${headY - 4 * hs} Q${x},${headY - hr * 0.55} ${x - hr},${headY - 4 * hs} Z" fill="${V(o.hair, 0.3, 0.2)}"/>`;
  }
  if (o.glasses) {
    front += [-1, 1].map((sd) => `<rect x="${x + sd * 34 * hs - 26 * hs}" y="${ey - 20 * hs}" width="${52 * hs}" height="${40 * hs}" rx="${12 * hs}" fill="#cfe4ff" fill-opacity="0.12" stroke="#2a2420" stroke-width="${4 * hs}"/>`).join('') + `<path d="M${x - 8 * hs},${ey - 4 * hs} L${x + 8 * hs},${ey - 4 * hs}" stroke="#2a2420" stroke-width="${4 * hs}"/>`;
  }
  if (o.visor && !o.visorOff) {
    const vc = o.visorC || MAG;
    front += glow(x, ey, hr * 1.3, vc, 0.35) + `<rect x="${x - hr * 1.02}" y="${ey - 26 * hs}" width="${hr * 2.04}" height="${52 * hs}" rx="${24 * hs}" fill="${grad([[0, shade(vc, 0.4)], [0.5, vc], [1, shade(vc, -0.4)]])}"/><rect x="${x - hr * 0.85}" y="${ey - 16 * hs}" width="${hr * 1.1}" height="${8 * hs}" rx="${4 * hs}" fill="#fff" opacity="0.55"/>`;
  }
  return { b, front };
}
function figure(x, y, s, o) {
  const { b, front } = dress(x, y, s, o);
  const body = person(x, y, s, { ...o, overlay: b });
  if (!front || o.sil) return body;
  const tr = [o.lean ? `rotate(${o.lean} ${x} ${y})` : '', o.rot ? `rotate(${o.rot} ${o.rx ?? x} ${o.ry ?? y})` : ''].filter(Boolean).join(' ');
  return `${body}<g${tr ? ` transform="${tr}"` : ''}>${front}</g>`;
}
const wade = (x, y, s, o = {}) => figure(x, y, s, { ...WADE, ...o });
const ava = (x, y, s, o = {}) => figure(x, y, s, { ...AVA, ...o });
const merc = (x, y, s, o = {}) => figure(x, y, s, { ...MERC, ...o });

// ---------- окружение ----------
// неоновый город-горизонт (силуэты башен с окнами-полосками)
function neonCity(t, base, h = 700, seed = 5, op = 1) {
  reseed(seed);
  let o = '';
  for (let i = 0; i < 18; i++) {
    const w = 60 + rnd() * 110, x = i * 64 - 40 + rnd() * 20, bh = h * (0.3 + rnd() * 0.7);
    o += `<rect x="${x}" y="${base - bh}" width="${w}" height="${bh}" fill="${V('#1e0e34', 0.1, 0.3)}" opacity="${op}"/>`;
    const c = [MAG, ORA, CY, VIO][i % 4];
    for (let k = 0; k < bh / 46; k++) if (rnd() < 0.55) o += `<rect x="${x + 10}" y="${base - bh + 20 + k * 46}" width="${w - 20}" height="6" fill="${c}" opacity="${(0.35 + 0.4 * rnd()) * op}"/>`;
    o += `<rect x="${x}" y="${base - bh}" width="${w}" height="4" fill="${c}" opacity="${0.8 * op}"/>`;
  }
  return o;
}
// закатное небо синтвейва
const synthSky = (y1 = 1100) => `<rect width="1080" height="1920" fill="${grad([[0, '#12052a'], [0.35, '#3a0a4a'], [0.55, '#8a1a5a'], [0.62, '#ff6a4a'], [0.7, '#2a0a3a']])}"/>`;
// неоновая сетка-дорога в перспективе
function grid(t, y0, y1, c = MAG, speed = 1) {
  let o = `<rect x="0" y="${y0}" width="1080" height="${y1 - y0}" fill="${grad([[0, '#1a0630'], [1, '#0a0216']])}"/>`;
  for (let i = -12; i <= 12; i++) o += `<path d="M540,${y0} L${540 + i * 140},${y1}" stroke="${c}" stroke-width="2" opacity="0.5"/>`;
  for (let i = 0; i < 12; i++) { const k = ((i + t * speed * 2) % 12) / 12, yy = y0 + (y1 - y0) * k * k; o += `<path d="M0,${yy} L1080,${yy}" stroke="${c}" stroke-width="${1 + k * 3}" opacity="${0.2 + k * 0.6}"/>`; }
  return o;
}
// гоночная машина (своя: клиновидный кузов, неоновая подсветка снизу), вид спереди-сверху
function racerFront(x, y, s, c = ORA, t = 0) {
  const hov = wave(t, 1.2) * 6;
  return `<g transform="translate(${x} ${y + hov}) scale(${s})">${glow(0, 170, 460, c, 0.5)}
    <ellipse cx="0" cy="190" rx="380" ry="34" fill="${c}" opacity="0.55"/>
    <path d="M-430,-40 Q-460,-170 -300,-160 L-360,-250 L-250,-170 L250,-170 L360,-250 L300,-160 Q460,-170 430,-40 Q420,140 0,160 Q-420,140 -430,-40 Z" fill="${V('#ff7a2a', 0.3, 0.45)}"/>
    <path d="M-330,-60 Q0,-120 330,-60 Q0,-20 -330,-60 Z" fill="#1a0e22"/>
    <rect x="-300" y="10" width="600" height="18" rx="9" fill="#fff4d8"/>${glow(0, 19, 320, '#fff0c0', 0.55)}
    <path d="M-380,80 Q0,130 380,80" stroke="${MAG}" stroke-width="10" fill="none"/>
    <circle cx="-250" cy="-120" r="16" fill="${CY}"/><circle cx="250" cy="-120" r="16" fill="${CY}"/></g>`;
}
// маленькая машина в перспективе (вид сзади)
function racerBack(x, y, s, c = ORA) {
  return `<g transform="translate(${x} ${y}) scale(${s})">${glow(0, 20, 160, c, 0.5)}<path d="M-120,0 L-100,-60 L100,-60 L120,0 L110,40 L-110,40 Z" fill="${V('#2a1e3a', 0.3, 0.3)}"/><path d="M-80,-60 L-60,-100 L60,-100 L80,-60 Z" fill="#3a2a4a"/><rect x="-110" y="-20" width="50" height="16" rx="4" fill="#ff3a4a"/><rect x="60" y="-20" width="50" height="16" rx="4" fill="#ff3a4a"/><path d="M-110,36 L110,36" stroke="${c}" stroke-width="8"/></g>`;
}
// босс игры: огромная пиксельная горилла из неоновых кубов (собственный дизайн)
function apeBoss(x, y, s, t, slam = 0) {
  const c = VIO, cl = shade(VIO, 0.35), cd = shade(VIO, -0.35);
  const vox = (cx, cy, w, h, f) => `<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" fill="${f}" stroke="${MAG}" stroke-width="3" stroke-opacity="0.6"/>`;
  const breathe = wave(t, 0.5) * 6;
  const armY = lerp(-120, 260, slam), armX = lerp(330, 220, slam);
  let o = `<g transform="translate(${x} ${y}) scale(${s})">${glow(0, -300, 700, MAG, 0.3)}`;
  // ноги
  o += vox(-140, 60, 150, 200, cd) + vox(140, 60, 150, 200, cd);
  // тело
  o += vox(0, -220 + breathe, 460, 420, V(c, 0.2, 0.3)) + vox(0, -200 + breathe, 240, 260, cl);
  // руки: левая опущена, правая — кулак замахивается и бьёт вниз
  o += vox(-300, -60, 140, 420, cd) + vox(-300, 170, 180, 140, c);
  o += vox(armX, armY - 200, 140, 360, cd) + vox(armX, armY, 200, 160, c);
  // голова
  o += vox(0, -520 + breathe, 260, 220, V(c, 0.25, 0.25)) + vox(0, -470 + breathe, 180, 90, cl);
  o += `<rect x="-90" y="${-560 + breathe}" width="60" height="30" fill="#ffe24a"/><rect x="30" y="${-560 + breathe}" width="60" height="30" fill="#ffe24a"/>${glow(-60, -545 + breathe, 70, '#ffe24a', 0.8)}${glow(60, -545 + breathe, 70, '#ffe24a', 0.8)}`;
  return o + '</g>';
}
// фургон изнутри: ржавые стенки, провода, окошко с дождём, лампа
function vanInterior(t, flick = 1) {
  reseed(9);
  let o = `<rect width="1080" height="1920" fill="${grad([[0, '#2a2622'], [1, '#141210']])}"/>`;
  o += `<path d="M0,240 Q540,120 1080,240 L1080,340 Q540,230 0,340 Z" fill="${V('#4a3e32', 0.15, 0.3)}"/>`;
  for (let i = 0; i < 12; i++) o += `<rect x="${i * 96}" y="300" width="6" height="1300" fill="#3a3028" opacity="0.6"/>`;
  for (let i = 0; i < 26; i++) o += `<circle cx="${rnd() * 1080}" cy="${300 + rnd() * 1200}" r="${10 + rnd() * 40}" fill="#7a4a26" opacity="${0.12 + rnd() * 0.15}"/>`;
  // окно с дождём
  o += `<rect x="620" y="560" width="380" height="320" rx="30" fill="${grad([[0, '#0e1a2a'], [1, '#1a2a3a']])}" stroke="#5a5048" stroke-width="16"/>`;
  for (let i = 0; i < 22; i++) { const x = 640 + rnd() * 340, y = 580 + ((rnd() * 300 + t * 220 * (0.6 + rnd())) % 280); o += `<path d="M${x},${y} l-4,${18 + rnd() * 14}" stroke="#9ac0e8" stroke-width="2" opacity="0.6"/>`; }
  o += glow(760, 700, 120, '#ffb060', 0.3) + glow(900, 640, 80, MAG, 0.3);
  // провода, вырезки на стене
  o += `<path d="M-20,420 Q300,520 600,430" stroke="#1a1614" stroke-width="8" fill="none"/><path d="M-20,470 Q250,600 520,480" stroke="#3a2a20" stroke-width="5" fill="none"/>`;
  for (let i = 0; i < 6; i++) o += `<rect x="${40 + i * 90}" y="${560 + (i % 2) * 60}" width="80" height="100" fill="#d8d0bc" opacity="0.55" transform="rotate(${(i % 3 - 1) * 6} ${80 + i * 90} ${610})"/>`;
  // лампа
  o += `<rect x="300" y="300" width="120" height="30" rx="8" fill="#e8e0c8"/>${glow(360, 330, 420, '#ffe4b0', 0.4 * flick)}`;
  o += `<rect x="0" y="1560" width="1080" height="360" fill="${V('#2a221c', 0.1, 0.4)}"/>`;
  return o;
}
// VR-визор в руке
const visorProp = (x, y, s, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${glow(0, 0, 120, MAG, 0.4)}<rect x="-110" y="-34" width="220" height="68" rx="30" fill="${grad([[0, '#ff8ac8'], [0.5, MAG], [1, '#8a1a5a']])}"/><rect x="-90" y="-22" width="110" height="10" rx="5" fill="#fff" opacity="0.6"/><path d="M-110,0 Q-150,0 -150,40" stroke="#2a2a30" stroke-width="12" fill="none"/></g>`;
// голограмма создателя (силуэт пожилого человека в кардигане, лица нет)
function holoMan(x, y, s, t, arm = 'down', op = 1) {
  const flick = 0.82 + 0.18 * wave(t, 3.1);
  const man = figure(x, y, s, { shirt: '#2a8ab0', pants: '#1a5a7a', skin: '#b8ecff', hair: '#eefaff', iris: '#1a4a6a', beard: false, glasses: true, curls: true, frown: 0.1, arms: arm });
  return `<g opacity="${op * flick}">${glow(x, y - 520 * s, 640 * s, CY, 0.35)}<g opacity="0.78" style="mix-blend-mode:screen">${man}</g>
    ${[...Array(14)].map((_, i) => `<rect x="${x - 220 * s}" y="${y - 1000 * s + i * 72 * s + ((t * 60) % 72) * s}" width="${440 * s}" height="${4 * s}" fill="#e8fbff" opacity="0.25"/>`).join('')}</g>`;
}
// ключ (copper / jade / crystal)
function key(x, y, s, c, rot = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${glow(0, 0, 140, c, 0.6)}<circle cx="-60" cy="0" r="44" fill="none" stroke="${c}" stroke-width="22"/><rect x="-18" y="-11" width="150" height="22" rx="6" fill="${c}"/><rect x="92" y="10" width="18" height="36" fill="${c}"/><rect x="118" y="10" width="14" height="26" fill="${c}"/><circle cx="-60" cy="0" r="12" fill="#fff" opacity="0.6"/></g>`;
}
// башни из фургонов на сваях
function stacks(t, seed = 4) {
  reseed(seed);
  let o = '';
  const cols = [[90, 1, 1700], [340, 0.85, 1620], [640, 1.05, 1720], [930, 0.9, 1650]];
  cols.forEach(([cx, sc, base], ci) => {
    // сваи
    o += [-90, 90].map((d) => `<rect x="${cx + d * sc - 8}" y="${base - 1500 * sc}" width="16" height="${1500 * sc}" fill="#2a2a2e"/>`).join('');
    for (let k = 0; k < 7; k++) {
      const y = base - (k + 1) * 210 * sc, w = (220 + rnd() * 60) * sc, off = (rnd() - 0.5) * 50;
      const col = ['#6a5a4a', '#5a6268', '#7a6a50', '#4a5258', '#6a4a40'][Math.floor(rnd() * 5)];
      o += `<rect x="${cx - w / 2 + off}" y="${y}" width="${w}" height="${170 * sc}" rx="${18 * sc}" fill="${V(col, 0.15, 0.35)}"/>`;
      // окно: свет + силуэт в визоре, машет руками
      const wx = cx + off - 40 * sc, wy = y + 40 * sc;
      const lit = rnd() < 0.75;
      o += `<rect x="${wx}" y="${wy}" width="${80 * sc}" height="${60 * sc}" fill="${lit ? '#ffcf8a' : '#1a1a22'}"/>`;
      if (lit) {
        const ph = rnd() * 6, arm = wave(t, 0.8, ph) * 14 * sc;
        o += glow(wx + 40 * sc, wy + 30 * sc, 90 * sc, '#ffb060', 0.35);
        o += `<circle cx="${wx + 40 * sc}" cy="${wy + 30 * sc}" r="${13 * sc}" fill="#2a1a20"/><rect x="${wx + 28 * sc}" y="${wy + 25 * sc}" width="${24 * sc}" height="${7 * sc}" fill="${MAG}"/><path d="M${wx + 26 * sc},${wy + 60 * sc} L${wx + 14 * sc},${wy + 34 * sc - arm}" stroke="#2a1a20" stroke-width="${7 * sc}"/><path d="M${wx + 54 * sc},${wy + 60 * sc} L${wx + 66 * sc},${wy + 34 * sc + arm}" stroke="#2a1a20" stroke-width="${7 * sc}"/>`;
      }
      o += `<rect x="${cx - w / 2 + off}" y="${y + 160 * sc}" width="${w}" height="${12 * sc}" fill="#1a1a1e"/>`;
    }
  });
  // провода между башнями
  for (let i = 0; i < 6; i++) o += `<path d="M0,${500 + i * 160} Q540,${580 + i * 160} 1080,${470 + i * 170}" stroke="#141418" stroke-width="3" fill="none"/>`;
  return o;
}
const rain = (t, n = 70, op = 0.35) => { reseed(17); let o = ''; for (let i = 0; i < n; i++) { const x = rnd() * 1100, y = ((rnd() * 1920 + t * 1400 * (0.8 + rnd() * 0.4)) % 1980) - 60; o += `<path d="M${x},${y} l-10,${40 + rnd() * 30}" stroke="#b8d0f0" stroke-width="2" opacity="${op}"/>`; } return o; };
// пиксельная надпись
const pixText = (x, y, txt, sz, c, op = 1) => `<text x="${x}" y="${y}" font-family="'Courier New', monospace" font-weight="700" font-size="${sz}" fill="${c}" text-anchor="middle" opacity="${op}" letter-spacing="6">${txt}</text>` ;

const shots = {
  // 1. План А (0–2.3): аватар за рулём своей неоновой машины, визор горит, город и трибуны несутся мимо (полосы скорости).
  //    Слои: небо-закат → неоновый город → полосы скорости → аватар (голова y≈900) → капот машины (y 1250–1700).
  //    План Б (2.3–конец, растворение 0.4 с) на «а в жизни»: тот же ракурс — Уэйд в очках в тесном фургоне, визор в руке, дождь в окне.
  race(t, T) {
    const cut = D + 2.2, b = io((t - cut) / 0.4), k = io(t / T);
    const shake = wave(t, 7) * 3;
    const A = [
      synthSky(),
      neonCity(t, 1150, 560, 5, 0.9),
      ...[...Array(16)].map((_, i) => { reseed(40 + i); const y = 300 + rnd() * 1300, x = ((rnd() * 1400 - t * 2600) % 1400 + 1400) % 1400 - 200; return `<rect x="${x}" y="${y}" width="${200 + rnd() * 300}" height="4" fill="${[MAG, ORA, CY][i % 3]}" opacity="0.6"/>`; }),
      // трибуны-огни по бокам
      ...[0, 1].map((sd) => `<rect x="${sd ? 900 : 0}" y="900" width="180" height="420" fill="#1a0a2a"/>${[...Array(30)].map((_, i) => { reseed(70 + i + sd * 40); return `<circle cx="${(sd ? 910 : 10) + rnd() * 160}" cy="${920 + rnd() * 380}" r="${6 + rnd() * 6}" fill="${[MAG, ORA, '#fff', CY][i % 4]}" opacity="${0.5 + 0.5 * wave(t, 2 + rnd() * 2, i)}"/>`; }).join('')}`),
      `<g transform="translate(0 ${shake})">`,
      ava(540, 2050, 2.1, { arms: 'hold', frown: 0.55 }),
      // руль (под кистями: hold → кисти на sy+170s)
      `<ellipse cx="540" cy="${geo(540, 2050, 2.1, AVA).sy + 170 * 2.1}" rx="170" ry="54" fill="none" stroke="#1a1422" stroke-width="30"/>`,
      ...[-1, 1].map((sd) => `<circle cx="${540 + sd * 40 * 2.1}" cy="${geo(540, 2050, 2.1, AVA).sy + 170 * 2.1}" r="${27 * 2.1 * 0.72}" fill="${R(AVA.skin)}"/>`),
      racerFront(540, 1700, 1.05, ORA, t),
      `</g>`,
      grade(MAG, 0.18),
    ];
    const Bs = [
      vanInterior(t),
      wade(500, 1680, 2.1, { pose: 'sit', arms: 'hold', blink: blink(t, 0.5), frown: 0.15, look: 0.3, worried: true }),
      `<rect x="-40" y="1640" width="1160" height="300" rx="40" fill="${V('#5a4a6a', 0.2, 0.4)}"/><path d="M-40,1700 Q540,1670 1120,1700" stroke="#3a2e48" stroke-width="8" fill="none"/>`,
      visorProp(500, geo(500, 1680, 2.1, { ...WADE, pose: 'sit' }).sy + 170 * 2.1 - 10, 1.05, -4),
      grade('#4a6a8a', 0.25),
    ];
    return {
      cam: { z: lerp(1.0, 1.15, k), y: lerp(0, -60, k) },
      els: [
        `<g opacity="${1 - b}">${A.join('')}</g>`,
        b > 0 ? `<g opacity="${b}">${Bs.join('')}</g>` : '',
        topShade(760, 0.55),
        `<rect width="1080" height="1920" fill="#fff" opacity="${(1 - io(t / 0.25)) * 0.7}"/>`,
      ],
    };
  },

  // 2. Нижний ракурс на «Стэки»: башни фургонов на сваях уходят в дождливое небо, в окнах люди в визорах машут руками.
  //    Камера плавно поднимается вверх. На «Уэйд» (0.3) в центре стикер-фото Уэйда, уходит к «миллионы» (2.4).
  //    На «ОАЗИС» (4.9) над башнями вспыхивает неоновое сияние.
  stacks(t, T) {
    const k = io(t / T), oasis = io((t - D - 4.6) / 0.6);
    return {
      cam: { z: lerp(1.08, 1.0, k), y: lerp(160, -60, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#141622'], [0.6, '#2a2a36'], [1, '#1a1a20']])}"/>`,
        glow(540, 300, 700, MAG, 0.15 + 0.35 * oasis), glow(300, 500, 400, ORA, 0.1 + 0.2 * oasis),
        stacks(t),
        rain(t),
        `<rect x="0" y="1700" width="1080" height="220" fill="${V('#1a1a1e', 0.1, 0.3)}"/>`,
        sticker({ k: 'wade', x: 540, y: 1060, w: 520, h: 560, at: D + 0.25, out: D + 2.4, tilt: -3 }, t),
        grade('#4a5a8a', 0.25),
        topShade(700, 0.5),
      ],
    };
  },

  // 3. Тёмный зал: огромная голограмма-силуэт создателя (без лица) в центре (ноги y 1650);
  //    на «три ключа» (1.7) из поднятой ладони вылетают медный, нефритовый и хрустальный ключи и расходятся по дугам над неоновым городом;
  //    на «всё состояние» (3.3) город внизу вспыхивает золотом.
  keys(t, T) {
    const k = io(t / T), fly = (t - D - 1.6), gold = io((t - D - 3.2) / 0.5);
    const KC = ['#d8874a', '#3ad88a', '#c8f0ff'];
    return {
      cam: { z: lerp(1.0, 1.1, k), y: lerp(0, -40, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#06040e'], [1, '#140a24']])}"/>`,
        neonCity(t, 1900, 520, 8, 0.7),
        glow(540, 1800, 700, '#ffc84a', 0.45 * gold),
        // пол-платформа с кольцами
        `<ellipse cx="540" cy="1660" rx="360" ry="70" fill="none" stroke="${CY}" stroke-width="6" opacity="0.7"/><ellipse cx="540" cy="1660" rx="260" ry="48" fill="${CY}" opacity="0.15"/>`,
        holoMan(540, 1660, 1.45, t, t > D + 1.3 ? 'raise' : 'down'),
        ...KC.map((c, i) => {
          if (fly < 0) return '';
          const q = io(fly / 1.4), ang = [-1, 1, 1][i], end = [[190, 980], [900, 960], [880, 1300]][i];
          const x = lerp(760, end[0], q), y = lerp(760, end[1], q) - Math.sin(q * Math.PI) * 120;
          return key(x, y, lerp(0.3, 0.75, q), c, wave(t, 0.4, i) * 15 + ang * 20);
        }),
        grade(VIO, 0.2),
        topShade(700, 0.5),
      ],
    };
  },

  // 4. План А (0–2.8): архив создателя в игре — аватар слева (x 330, ноги y 1720) перед стеной полок с кассетами и экранами,
  //    на «всё» поворачивает голову к экранам; на полке табличка kinoplot.film.
  //    План Б (2.8–конец, плавный сдвиг камеры вправо): огромное табло трассы «ФИНИШЕЙ 0 · 5 ЛЕТ», на «никто» ноль мигает.
  archive(t, T) {
    const pan = io((t - D - 2.7) / 0.8), k = io(t / T);
    reseed(23);
    let shelves = '';
    for (let r = 0; r < 6; r++) for (let c = 0; c < 9; c++) {
      const x = 480 + c * 62, y = 760 + r * 150;
      shelves += `<rect x="${x}" y="${y}" width="${40 + (c % 3) * 6}" height="110" rx="4" fill="${['#3a2a5a', '#5a2a4a', '#2a3a5a', '#4a3a2a'][(r + c) % 4]}"/><rect x="${x + 6}" y="${y + 20}" width="28" height="30" fill="#e8e0c8" opacity="0.5"/>`;
    }
    const zero = (t > D + 4.5) ? (((t * 4) % 1) < 0.5 ? 1 : 0.3) : 1;
    return {
      cam: { z: lerp(1.0, 1.08, k), x: lerp(0, -900, pan) },
      els: [
        `<rect x="-200" width="2400" height="1920" fill="${grad([[0, '#0e0818'], [1, '#1e1030']])}"/>`,
        // полки
        `<rect x="450" y="720" width="600" height="960" fill="${V('#2a1a2a', 0.1, 0.3)}"/>${shelves}`,
        ...[0, 1, 2, 3, 4, 5, 6].map((r) => `<rect x="450" y="${870 + r * 150}" width="600" height="14" fill="#4a3040"/>`),
        `<rect x="860" y="1324" width="150" height="30" rx="4" fill="#efe6d0" opacity="0.75"/><text x="935" y="1346" font-family="Caveat, cursive" font-size="20" fill="#5a3a50" text-anchor="middle" opacity="0.85">kinoplot.film</text>`,
        // экраны над полками
        ...[0, 1, 2].map((i) => `<rect x="${480 + i * 190}" y="${380 + (i % 2) * 40}" width="170" height="120" rx="8" fill="#140a24" stroke="${CY}" stroke-width="4"/>${glow(565 + i * 190, 440 + (i % 2) * 40, 120, CY, 0.25 + 0.1 * wave(t, 1, i))}`),
        `<rect x="-200" y="1700" width="2400" height="220" fill="${V('#1a1028', 0.1, 0.3)}"/>`,
        shadow(300, 1720, 190, 0.4),
        ava(300, 1720, 1.2, { arms: 'down', blink: blink(t, 0.3), look: t > D + 0.9 ? 0.9 : 0.2, frown: 0.3 }),
        // табло трассы справа (за кадром до сдвига)
        `<g transform="translate(900 0)"><rect x="180" y="760" width="900" height="640" rx="30" fill="#0a0612" stroke="${ORA}" stroke-width="10"/>${glow(630, 1080, 520, ORA, 0.25)}
          ${pixText(630, 900, 'ГОНКА №1', 64, ORA)}${pixText(630, 1010, 'ФИНИШЕЙ', 58, '#ffe0c0')}${pixText(630, 1210, '0', 220, MAG, zero)}${pixText(630, 1340, '5 ЛЕТ', 70, '#ffe0c0')}
          ${[...Array(9)].map((_, i) => `<rect x="${240 + i * 95}" y="1440" width="60" height="60" fill="${i % 2 ? '#fff' : '#111'}"/>`).join('')}</g>`,
        grade(VIO, 0.2),
        topShade(700, 0.5),
      ],
    };
  },

  // 5. Трасса-улица неонового города в перспективе: дорога уходит к горизонту, по бокам башни.
  //    В конце дороги — огромный босс-горилла из неоновых кубов. Машина Уэйда (ближняя, y≈1500) несётся к нему.
  //    На «гориллу» (2.1) кулак бьёт вниз, машину подбрасывает, белая вспышка → «RESTART» (2.7–3.6) → снова старт со светофором.
  crash(t, T) {
    const slam = io((t - D - 1.9) / 0.35), hit = t > D + 2.2;
    const flash = clamp(1 - Math.abs(t - D - 2.3) / 0.25);
    const restart = t > D + 2.5 && t < D + 3.5, again = t > D + 3.5;
    const carY = hit && !again ? 1500 - io((t - D - 2.2) / 0.4) * 500 : 1500;
    const carRot = hit && !again ? (t - D - 2.2) * 400 : 0;
    const carS = again ? 1.4 : lerp(1.3, 0.9, io(t / (D + 2.2)));
    return {
      cam: { z: lerp(1.0, 1.08, io(t / T)) },
      els: [
        synthSky(),
        neonCity(t, 1100, 700, 12, 0.85),
        grid(t, 1100, 1920, MAG, 1.5),
        // дорога
        `<path d="M500,1100 L580,1100 L1000,1920 L80,1920 Z" fill="#160828" opacity="0.85"/><path d="M540,1100 L540,1920" stroke="#ffe08a" stroke-width="10" stroke-dasharray="40 50" stroke-dashoffset="${-t * 600}"/>`,
        !again ? apeBoss(540, 1120, 0.62, t, slam) : '',
        // соперники вдали
        !again ? [0, 1, 2].map((i) => racerBack(380 + i * 160, 1230 + i * 30 - io(t / 2) * 60, 0.45 + i * 0.05, [CY, VIO, '#ffe24a'][i])).join('') : '',
        hit && !again ? glow(540, 1300, 360, '#fff', 0.8 * (1 - io((t - D - 2.2) / 0.6))) : '',
        `<g transform="rotate(${carRot} 540 ${carY})">${racerBack(540, carY, carS, ORA)}</g>`,
        again ? `<g>${[0, 1, 2].map((i) => `<circle cx="${420 + i * 120}" cy="1200" r="44" fill="${t > D + 3.7 + i * 0.25 ? (i === 2 ? '#3aff7a' : '#ff3a4a') : '#2a1a2a'}" stroke="#111" stroke-width="10"/>`).join('')}<rect x="80" y="1660" width="920" height="40" fill="url(#chk)"/></g>` : '',
        `<defs><pattern id="chk" width="80" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="20" fill="#fff"/><rect x="40" y="20" width="40" height="20" fill="#fff"/><rect x="40" width="40" height="20" fill="#111"/><rect y="20" width="40" height="20" fill="#111"/></pattern></defs>`,
        grade(MAG, 0.15),
        topShade(700, 0.5),
        restart ? `<rect width="1080" height="1920" fill="#000" opacity="0.55"/>${pixText(540, 1050, 'GAME OVER', 96, MAG)}${pixText(540, 1180, '▶ RESTART', 70, '#ffe08a', ((t * 3) % 1) < 0.6 ? 1 : 0.4)}` : '',
        `<rect width="1080" height="1920" fill="#fff" opacity="${flash * 0.9}"/>`,
      ],
    };
  },

  // 6. Крупно аватар в архиве (голова y≈1000, справа) — слева большой экран со старой записью: силуэт создателя и волна звука.
  //    На «слышит фразу» (1.7) волна вспыхивает, аватар замирает (перестаёт моргать), в визоре отражается экран; медленный наезд.
  clue(t, T) {
    const k = io(t / T), hear = io((t - D - 1.6) / 0.5);
    let wv = '';
    for (let i = 0; i < 40; i++) { const amp = (12 + 60 * hear * Math.abs(wave(t, 1.3, i * 0.7))) * (0.5 + 0.5 * Math.sin(i * 0.5)); wv += `<rect x="${110 + i * 12}" y="${1330 - amp}" width="6" height="${amp * 2}" fill="${CY}" opacity="0.8"/>`; }
    return {
      cam: { z: lerp(1.0, 1.18, k), x: lerp(0, -40, k), y: lerp(0, -60, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#0a0614'], [1, '#180c28']])}"/>`,
        // экран
        `<rect x="60" y="760" width="620" height="680" rx="24" fill="#08121c" stroke="#2a3a4a" stroke-width="14"/>`,
        glow(370, 1050, 420, CY, 0.3 + 0.3 * hear),
        `<g transform="translate(0 0)">${holoMan(370, 1260, 0.55, t, 'down', 0.85)}</g>`,
        wv,
        `<rect x="80" y="780" width="120" height="40" rx="6" fill="#ff3a4a" opacity="${((t * 1.5) % 1) < 0.6 ? 0.9 : 0.3}"/><text x="140" y="809" ${font(26)} fill="#fff" text-anchor="middle">REC</text>`,
        // аватар крупно справа
        ava(800, 2080, 1.7, { arms: 'down', blink: hear < 0.5 && blink(t, 0.7), look: -0.9, frown: lerp(0.25, -0.2, hear) }),
        // отражение экрана в визоре
        `<rect x="${800 - 70}" y="${1035}" width="60" height="18" rx="6" fill="${CY}" opacity="${0.6 * hear}"/>`,
        grade(VIO, 0.2),
        topShade(700, 0.5),
      ],
    };
  },

  // 7. Офис корпорации на вершине башни: стена мониторов (y 760–1200) с лицом аватара Уэйда и красными прицелами,
  //    свой абстрактный логотип (ромб, без надписей). На переднем плане ряды наёмников в серой броне,
  //    на «наёмников» (2.0) они разом опускают красные визоры. На «в жизни» (3.9) мониторы переключаются на карту трущоб с точкой.
  corp(t, T) {
    const k = io(t / T), down = io((t - D - 1.9) / 0.4), map = io((t - D - 3.8) / 0.4);
    let mons = '';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const x = 90 + c * 230, y = 780 + r * 150;
      mons += `<rect x="${x}" y="${y}" width="210" height="130" rx="6" fill="#0a0e14" stroke="#3a4048" stroke-width="5"/>`;
      mons += `<g opacity="${1 - map}"><rect x="${x + 5}" y="${y + 5}" width="200" height="120" fill="#1a1028"/><path d="M${x + 55},${y + 125} Q${x + 105},${y + 80} ${x + 155},${y + 125} Z" fill="${ORA}"/><path d="M${x + 72},${y + 50} l-8,-26 l18,14 l8,-24 l10,22 l14,-20 l2,26 l16,-12 l-6,24 Z" fill="#2a3a7a"/><circle cx="${x + 105}" cy="${y + 64}" r="30" fill="#e8c0a0"/><rect x="${x + 72}" y="${y + 52}" width="66" height="16" rx="8" fill="${MAG}"/><circle cx="${x + 105}" cy="${y + 58}" r="${34 + wave(t, 2, r + c) * 4}" fill="none" stroke="#ff3a3a" stroke-width="4"/></g>`;
      mons += `<g opacity="${map}"><rect x="${x + 5}" y="${y + 5}" width="200" height="120" fill="#141a14"/>${[0, 1, 2, 3].map((i) => `<rect x="${x + 20 + i * 45}" y="${y + 30 + (i % 2) * 20}" width="30" height="${60 - (i % 2) * 20}" fill="#3a4a3a"/>`).join('')}<circle cx="${x + 120}" cy="${y + 64}" r="${10 + 6 * wave(t, 3)}" fill="#ff3a3a"/></g>`;
    }
    return {
      cam: { z: lerp(1.0, 1.1, k), y: lerp(0, -40, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#1a1e24'], [1, '#0a0c10']])}"/>`,
        // окно-панорама с ночным городом сверху
        `<rect x="0" y="240" width="1080" height="480" fill="${grad([[0, '#0a0a18'], [1, '#1a1030']])}"/>${neonCity(t, 720, 400, 30, 0.5)}`,
        `<rect x="0" y="720" width="1080" height="560" fill="#14181e"/>`,
        // логотип корпорации (свой: ромб с разрезом)
        `<g transform="translate(540 750) scale(0.5)"><path d="M0,-50 L60,0 L0,50 L-60,0 Z" fill="#c8ccd4"/><path d="M-60,0 L60,0" stroke="#14181e" stroke-width="10"/></g>`,
        mons,
        glow(540, 1000, 600, '#ff3a3a', 0.12 + 0.1 * map),
        `<rect x="0" y="1360" width="1080" height="560" fill="${V('#22262e', 0.1, 0.4)}"/>`,
        // наёмники: дальний ряд и ближний ряд
        ...[0, 1, 2, 3, 4].map((i) => merc(140 + i * 200, 1640, 0.62, { visorOff: down < 0.5, arms: 'down', look: 0, blink: blink(t, i) })),
        ...[0, 1, 2].map((i) => merc(220 + i * 320, 1960, 0.95, { visorOff: down < 0.5 && i !== 1, arms: 'down', blink: blink(t, i + 0.5) })),
        grade('#ff3a3a', 0.08),
        topShade(700, 0.5),
      ],
    };
  },

  // 8. Ночь, фургон: Уэйд в очках снимает визор (визор в руке у плеча), смотрит в окно; за мутным окном фары скользят,
  //    к «ищут» (2.2) за окном появляется дрон с красным глазом и подлетает. Медленный наезд на лицо.
  van(t, T) {
    const k = io(t / T), drone = io((t - D - 1.6) / 0.8);
    const lights = 0.5 + 0.5 * wave(t, 0.6);
    return {
      cam: { z: lerp(1.0, 1.22, k), y: lerp(0, 70, k), x: lerp(0, -40, k) },
      els: [
        vanInterior(t, 0.6),
        // фары за окном
        `<rect x="636" y="576" width="348" height="288" rx="20" fill="#ffe8b0" opacity="${0.15 * lights}"/>`,
        // дрон
        `<g transform="translate(${lerp(1100, 820, drone)} ${lerp(600, 700, drone) + wave(t, 1.5) * 8})" opacity="${drone}"><rect x="-60" y="-14" width="120" height="28" rx="10" fill="#1a1a20"/><path d="M-60,-10 l-40,-20 M60,-10 l40,-20" stroke="#1a1a20" stroke-width="8"/><ellipse cx="-100" cy="-32" rx="40" ry="6" fill="#3a3a44"/><ellipse cx="100" cy="-32" rx="40" ry="6" fill="#3a3a44"/><circle cx="0" cy="8" r="14" fill="#ff2a2a"/>${glow(0, 8, 80, '#ff2a2a', 0.8)}</g>`,
        glow(820, 720, 300, '#ff2a2a', 0.18 * drone),
        wade(440, 1680, 2.1, { pose: 'sit', arms: 'hold', blink: blink(t, 1.1), look: 0.9, frown: lerp(0.1, 0.55, drone), worried: true }),
        `<rect x="-40" y="1640" width="1160" height="300" rx="40" fill="${V('#5a4a6a', 0.2, 0.4)}"/><path d="M-40,1700 Q540,1670 1120,1700" stroke="#3a2e48" stroke-width="8" fill="none"/>`,
        visorProp(440, geo(440, 1680, 2.1, { ...WADE, pose: 'sit' }).sy + 170 * 2.1 - 10, 1.05, 4),
        glow(420, 1200, 300, '#ff2a2a', 0.15 * drone),
        grade('#3a5a8a', 0.25),
        topShade(760, 0.55),
      ],
    };
  },
};
run(shots);
