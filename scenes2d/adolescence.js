// «Переходный возраст» (Adolescence, 2025) — 8 сцен в 2D-векторе. Имя плана = set сцены в videos/adolescence/script.json.
// Северная Англия: холодный сине-серый рассвет, мигалки (синий/красный), мёртвый свет ламп участка, синее свечение телефона в детской.
import { run, person, setProportions, V, R, grad, glow, silFilter, def, rnd, reseed, shade, lerp, ease, clamp, wave } from './core.js';

const PROPS = { head: 0.64, legs: 1.35, torso: 1.15, slim: 0.84, hand: 0.72 };
setProportions(PROPS);

// ---------- персонажи ----------
const EDDIE = { shirt: '#5c616b', pants: '#2c3038', skin: '#e6b496', hair: '#6a645c', iris: '#3a4a5a', beard: false, frown: 0.25, bald: true, stubble: true };
const JAMIE = { shirt: '#5a7294', pants: '#4a6080', skin: '#f2d2bc', hair: '#7a5634', iris: '#4a3a2a', beard: false, frown: 0.1, fringe: true, pyjama: true, head: 0.72 };
const JAMIE_GREY = { ...JAMIE, shirt: '#9a9ca2', pants: '#7e8088', pyjama: false };
const DET = { shirt: '#2a2c34', pants: '#22242a', skin: '#7a4e36', hair: '#1a1210', iris: '#2a1a10', beard: true, frown: 0.2, suit: true, tie: '#3a4a6a' };
const COP = { shirt: '#1c2026', pants: '#1a1d22', skin: '#e0b090', beard: false, helmet: '#16181c', vest: '#23272e', arms: 'rifle', frown: 0.5 };

const blink = (t, ph = 0) => ((t + ph) % 3.7) < 0.13;
const D = 0.13; // AUDIO_DELAY
const io = (k) => ease(clamp(k));
const grade = (c, op) => `<rect width="1080" height="1920" fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;
const topShade = (h = 950, a = 0.6) => `<rect width="1080" height="${h}" fill="${grad([[0, '#000', a], [0.6, '#000', a * 0.4], [1, '#000', 0]])}"/>`;
const shadow = (x, y, rx = 160, op = 0.3) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.12}" fill="#000" opacity="${op}"/>`;
// мигалки: 0..1 синий, чередуется с красным
const siren = (t, f = 2.2) => (t * f) % 1 < 0.5;
const flashA = (t, f = 2.2) => 0.55 + 0.45 * Math.abs(Math.sin(t * f * Math.PI * 2));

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
  const sh = o.shirt, dk = shade(sh, -0.4), lt = shade(sh, 0.18);
  let b = '', front = '';
  if (o.suit) {
    b += `<path d="M${x - 44 * s},${top - 6 * s} L${x},${top + 135 * s} L${x + 44 * s},${top - 6 * s} Z" fill="#e8eaee"/>`;
    b += `<path d="M${x - 14 * s},${top + 8 * s} L${x + 14 * s},${top + 8 * s} L${x + 20 * s},${top + 112 * s} L${x},${top + 134 * s} L${x - 20 * s},${top + 112 * s} Z" fill="${V(o.tie, 0.25, 0.25)}"/>`;
    b += `<path d="M${x - 66 * s},${top - 10 * s} L${x - 4 * s},${top + 150 * s} L${x - 30 * s},${top + 156 * s} L${x - 104 * s},${top + 40 * s} Z M${x + 66 * s},${top - 10 * s} L${x + 4 * s},${top + 150 * s} L${x + 30 * s},${top + 156 * s} L${x + 104 * s},${top + 40 * s} Z" fill="${V(lt, 0.15, 0.25)}"/>`;
    b += `<path d="M${x},${top + 150 * s} L${x},${ty}" stroke="${dk}" stroke-width="${3 * s}"/>` + [0, 1].map((i) => `<circle cx="${x + 8 * s}" cy="${top + (182 + i * 40) * s}" r="${6 * s}" fill="${dk}"/>`).join('');
    // бейдж полиции на поясе
    b += `<rect x="${x - 70 * s}" y="${ty - 60 * s}" width="${34 * s}" height="${44 * s}" rx="${4 * s}" fill="#c8b070"/>`;
  }
  if (o.pyjama) {
    // пижама: воротник с кантом, пуговицы, клетка
    for (let k = -90; k <= 90; k += 30) b += `<rect x="${x + (k - 3) * s}" y="${top + 10 * s}" width="${6 * s}" height="${ty - top - 10 * s}" fill="#8aa2c4" opacity="0.45"/>`;
    for (let k = top + 40 * s; k < ty; k += 36 * s) b += `<rect x="${x - 98 * s}" y="${k}" width="${196 * s}" height="${5 * s}" fill="#8aa2c4" opacity="0.35"/>`;
    b += `<path d="M${x - 50 * s},${top - 8 * s} L${x},${top + 50 * s} L${x + 50 * s},${top - 8 * s}" stroke="#dfe6f2" stroke-width="${12 * s}" fill="none" stroke-linejoin="round"/>`;
    b += [0, 1, 2].map((i) => `<circle cx="${x}" cy="${top + (80 + i * 45) * s}" r="${6 * s}" fill="#dfe6f2"/>`).join('');
  } else if (!o.suit && !o.vest) {
    // футболка / спортивный костюм: круглый ворот
    b += `<path d="M${x - 46 * s},${top - 6 * s} Q${x},${top + 40 * s} ${x + 46 * s},${top - 6 * s}" stroke="${dk}" stroke-width="${8 * s}" fill="none"/>`;
    if (o.zip) b += `<path d="M${x},${top + 30 * s} L${x},${ty}" stroke="${dk}" stroke-width="${4 * s}"/>`;
  }
  if (o.bald) {
    // лысая макушка поверх волос: короткие седые виски остаются
    front += `<path d="M${x - hr * 0.97},${headY - 4 * hs} Q${x - hr * 1.0},${headY - hr * 1.2} ${x},${headY - hr * 1.1} Q${x + hr * 1.0},${headY - hr * 1.2} ${x + hr * 0.97},${headY - 4 * hs} Q${x + hr * 0.6},${headY - hr * 0.42} ${x},${headY - hr * 0.48} Q${x - hr * 0.6},${headY - hr * 0.42} ${x - hr * 0.97},${headY - 4 * hs} Z" fill="${R(o.skin, 0.2, 0.12)}"/>`;
    front += `<ellipse cx="${x - hr * 0.25}" cy="${headY - hr * 0.85}" rx="${hr * 0.28}" ry="${hr * 0.12}" fill="#fff" opacity="0.22"/>`;
  }
  if (o.stubble) {
    front += `<path d="M${x - hr * 0.86},${headY + 8 * hs} Q${x - hr * 0.82},${headY + hr * 1.18} ${x},${headY + hr * 1.16} Q${x + hr * 0.82},${headY + hr * 1.18} ${x + hr * 0.86},${headY + 8 * hs} Q${x + hr * 0.62},${headY + hr * 0.5} ${x + 30 * hs},${ey + 44 * hs} Q${x},${ey + 38 * hs} ${x - 30 * hs},${ey + 44 * hs} Q${x - hr * 0.62},${headY + hr * 0.5} ${x - hr * 0.86},${headY + 8 * hs} Z" fill="#6a645c" opacity="0.38"/>`;
    front += `<path d="M${x - 16 * hs},${ey + 56 * hs} Q${x},${ey + (o.worried ? 50 : 62) * hs} ${x + 16 * hs},${ey + 56 * hs}" stroke="#8a3a30" stroke-width="${5 * hs}" fill="none" stroke-linecap="round"/>`;
  }
  if (o.fringe) {
    // чёлка набок
    front += `<path d="M${x - hr * 0.98},${headY - 2 * hs} Q${x - hr * 1.02},${headY - hr * 1.22} ${x + hr * 0.1},${headY - hr * 1.12} Q${x + hr * 1.0},${headY - hr * 1.05} ${x + hr * 0.98},${headY - 2 * hs} Q${x + hr * 0.7},${headY - hr * 0.55} ${x + hr * 0.25},${headY - hr * 0.5} Q${x - hr * 0.2},${headY - hr * 0.3} ${x - hr * 0.6},${headY - hr * 0.36} Q${x - hr * 0.85},${headY - hr * 0.3} ${x - hr * 0.98},${headY - 2 * hs} Z" fill="${V(o.hair, 0.15, 0.15)}"/>`;
    front += [-0.5, -0.1, 0.3].map((k) => `<path d="M${x + k * hr},${headY - hr * 1.05} Q${x + (k - 0.1) * hr},${headY - hr * 0.7} ${x + (k - 0.35) * hr},${headY - hr * 0.42}" stroke="${shade(o.hair, -0.3)}" stroke-width="${3 * hs}" fill="none" opacity="0.6"/>`).join('');
  }
  if (o.tears) {
    // слёзы: капли скатываются по щекам
    front += [-1, 1].map((sd) => { const k = o.tears; const ex = x + sd * 36 * hs; return `<path d="M${ex},${ey + 16 * hs} Q${ex + sd * 6 * hs},${ey + (16 + 40 * k) * hs} ${ex + sd * 4 * hs},${ey + (20 + 60 * k) * hs}" stroke="#bfe0ff" stroke-width="${5 * hs}" fill="none" opacity="0.8" stroke-linecap="round"/><ellipse cx="${ex + sd * 4 * hs}" cy="${ey + (24 + 60 * k) * hs}" rx="${5 * hs}" ry="${7 * hs}" fill="#d8eeff" opacity="0.9"/>`; }).join('');
    front += `<ellipse cx="${x}" cy="${ey + 58 * hs}" rx="${16 * hs}" ry="${10 * hs}" fill="#6a2420"/>`; // рот открыт — плачет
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
const eddie = (x, y, s, o = {}) => figure(x, y, s, { ...EDDIE, ...o });
const jamie = (x, y, s, o = {}) => figure(x, y, s, { ...JAMIE, ...o });
const det = (x, y, s, o = {}) => figure(x, y, s, { ...DET, ...o });
const cop = (x, y, s, o = {}) => figure(x, y, s, { ...COP, ...o });

// ---------- реквизит ----------
// стена из красного кирпича (узор)
let brickId = '';
function bricks(c = '#7a4234') {
  const id = 'br' + Math.floor(rnd() * 1e6);
  def(`<pattern id="${id}" width="64" height="32" patternUnits="userSpaceOnUse"><rect width="64" height="32" fill="${c}"/><rect x="0" y="0" width="64" height="2" fill="#4a2a22"/><rect x="0" y="16" width="64" height="2" fill="#4a2a22"/><rect x="0" y="0" width="2" height="16" fill="#4a2a22"/><rect x="32" y="16" width="2" height="16" fill="#4a2a22"/><rect x="4" y="3" width="24" height="11" fill="${shade(c, 0.08)}" opacity="0.5"/><rect x="38" y="19" width="22" height="11" fill="${shade(c, -0.08)}" opacity="0.5"/></pattern>`);
  return `url(#${id})`;
}
// ряд английских таунхаусов (x0 — левый край, base — линия тротуара)
function terrace(x0, base, n, w = 360, h = 760, lit = []) {
  const br = bricks();
  let o = `<rect x="${x0}" y="${base - h}" width="${n * w}" height="${h}" fill="${br}"/>`;
  o += `<path d="M${x0 - 20},${base - h} L${x0 + n * w + 20},${base - h} L${x0 + n * w},${base - h - 130} L${x0},${base - h - 130} Z" fill="${V('#2e323a', 0.15, 0.3)}"/>`;
  for (let i = 0; i < n; i++) {
    const x = x0 + i * w;
    o += `<rect x="${x + w - 70}" y="${base - h - 200}" width="54" height="90" fill="${V('#6a3a2e', 0.1, 0.3)}"/><rect x="${x + w - 64}" y="${base - h - 214}" width="16" height="20" fill="#8a5a3a"/><rect x="${x + w - 40}" y="${base - h - 214}" width="16" height="20" fill="#8a5a3a"/>`;
    o += `<rect x="${x}" y="${base - h}" width="6" height="${h}" fill="#4a2a22" opacity="0.6"/>`;
    // окна: верх и низ
    for (const [wy, wx] of [[base - h + 90, x + 60], [base - h + 90, x + 200], [base - 360, x + 200]]) {
      const on = lit.includes(i) && wy < base - 400;
      o += `<rect x="${wx - 8}" y="${wy - 8}" width="116" height="176" fill="#e8e4da"/><rect x="${wx}" y="${wy}" width="100" height="160" fill="${on ? '#ffd890' : '#1e2632'}"/><rect x="${wx + 47}" y="${wy}" width="6" height="160" fill="#e8e4da"/><rect x="${wx}" y="${wy + 77}" width="100" height="6" fill="#e8e4da"/><rect x="${wx - 14}" y="${wy + 166}" width="128" height="14" fill="#cfc8ba"/>`;
      if (on) o += glow(wx + 50, wy + 80, 120, '#ffd890', 0.35) + person(wx + 50, wy + 180, 0.32, { shirt: '#222', beard: false, sil: silFilter('#2a1e14') });
    }
    // дверь с номером
    o += `<rect x="${x + 50}" y="${base - 330}" width="110" height="330" fill="${V(['#1e3a5a', '#5a1e24', '#1e4a3a', '#2a2a2e'][i % 4], 0.2, 0.3)}"/><rect x="${x + 68}" y="${base - 310}" width="74" height="60" fill="#c8d8e8" opacity="0.5"/><circle cx="${x + 140}" cy="${base - 160}" r="6" fill="#d8b860"/><text x="${x + 105}" y="${base - 210}" font-family="Georgia, serif" font-size="30" fill="#d8b860" text-anchor="middle">${12 + i * 2}</text>`;
    o += `<rect x="${x + 36}" y="${base - 12}" width="138" height="14" fill="#9a958a"/>`;
  }
  return o;
}
// британская полицейская машина: белая, сине-жёлтая «шахматка», мигалка
function policeCar(x, y, s, t, flip = false) {
  const b = siren(t), on = flashA(t, 3);
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})" filter="url(#soft)">
    ${glow(-60, -250, 260, b ? '#3a7aff' : '#ff3a4a', 0.55 * on)}
    <path d="M-300,-40 L-290,-120 Q-280,-150 -230,-160 L-150,-170 L-90,-250 Q-80,-262 -60,-262 L120,-262 Q140,-262 155,-245 L220,-170 L280,-160 Q310,-150 310,-110 L310,-40 Z" fill="${V('#eef0f2', 0.1, 0.2)}"/>
    <path d="M-80,-240 L-140,-172 L10,-172 L10,-240 Z M30,-240 L30,-172 L200,-172 L140,-240 Z" fill="#26323e"/>
    ${[...Array(10)].map((_, i) => `<rect x="${-290 + i * 58}" y="-120" width="29" height="34" fill="${i % 2 ? '#f2d020' : '#1e4aa8'}"/><rect x="${-261 + i * 58}" y="-86" width="29" height="30" fill="${i % 2 ? '#1e4aa8' : '#f2d020'}"/>`).join('')}
    <text x="20" y="-130" font-family="Arial, sans-serif" font-weight="900" font-size="34" fill="#1e3a8a" text-anchor="middle">POLICE</text>
    <rect x="-60" y="-282" width="140" height="22" rx="6" fill="#1a1a1e"/><rect x="-56" y="-280" width="64" height="18" rx="5" fill="${b ? '#5a9aff' : '#2a3a6a'}"/><rect x="12" y="-280" width="64" height="18" rx="5" fill="${b ? '#6a2a2e' : '#ff4a5a'}"/>
    ${[-190, 190].map((wx) => `<circle cx="${wx}" cy="-40" r="58" fill="#14161a"/><circle cx="${wx}" cy="-40" r="28" fill="#8a8e96"/>`).join('')}
    <rect x="290" y="-110" width="24" height="20" rx="4" fill="#fff6c8"/>${glow(320, -100, 90, '#fff6c8', 0.6)}
  </g>`;
}
// смартфон с синим свечением
function phone(x, y, s, rot = 0, on = 1) {
  return `${glow(x, y, 200 * s, '#6ab0ff', 0.3 * on)}<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="-44" y="-84" width="88" height="168" rx="14" fill="#101218"/><rect x="-38" y="-74" width="76" height="148" rx="8" fill="${grad([[0, '#9ad0ff'], [1, '#4a80d0']])}" opacity="${on}"/>${[0, 1, 2, 3].map((i) => `<rect x="-28" y="${-60 + i * 30}" width="${56 - (i % 2) * 18}" height="18" rx="6" fill="#fff" opacity="${0.5 * on}"/>`).join('')}</g>`;
}
// постеры и звёзды в детской
function kidWall(x0, y0, x1, y1, night = 1) {
  let o = '';
  reseed(5);
  for (let i = 0; i < 26; i++) { const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0) * 0.6, r = 8 + rnd() * 8; o += `<path d="M${x},${y - r} L${x + r * 0.3},${y - r * 0.3} L${x + r},${y} L${x + r * 0.3},${y + r * 0.3} L${x},${y + r} L${x - r * 0.3},${y + r * 0.3} L${x - r},${y} L${x - r * 0.3},${y - r * 0.3} Z" fill="#c8ffb0" opacity="${0.55 * night}"/>`; }
  return o;
}
function poster(x, y, w, h, kind) {
  if (kind === 'ball') return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${V('#1e6a3a', 0.2, 0.3)}"/><rect x="${x + 10}" y="${y + 10}" width="${w - 20}" height="${h - 20}" fill="none" stroke="#e8f0e0" stroke-width="4"/><circle cx="${x + w / 2}" cy="${y + h * 0.55}" r="${w * 0.22}" fill="#f4f4f0"/><path d="M${x + w / 2 - 10},${y + h * 0.5} l10,-8 l10,8 l-4,12 l-12,0 Z" fill="#1a1a1a"/><text x="${x + w / 2}" y="${y + 40}" font-family="Arial, sans-serif" font-weight="900" font-size="${w * 0.14}" fill="#f2d020" text-anchor="middle">GOAL!</text>`;
  if (kind === 'game') return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${V('#3a1e5a', 0.2, 0.3)}"/><path d="M${x},${y + h} L${x + w * 0.5},${y + h * 0.3} L${x + w},${y + h} Z" fill="#ff4a8a" opacity="0.6"/><circle cx="${x + w * 0.5}" cy="${y + h * 0.3}" r="${w * 0.12}" fill="#6af0ff"/><text x="${x + w / 2}" y="${y + h - 20}" font-family="Arial, sans-serif" font-weight="900" font-size="${w * 0.12}" fill="#fff" text-anchor="middle">LEVEL 99</text>`;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${V('#8a2a2a', 0.2, 0.3)}"/><circle cx="${x + w / 2}" cy="${y + h * 0.45}" r="${w * 0.25}" fill="#f2c040"/><path d="M${x + w * 0.2},${y + h * 0.85} L${x + w * 0.8},${y + h * 0.85}" stroke="#fff" stroke-width="8"/>`;
}
// одеяло поверх фигуры
function duvet(x0, y0, x1, y1, c = '#5a6a8a') {
  return `<path d="M${x0},${y0 + 30} Q${(x0 + x1) / 2},${y0 - 30} ${x1},${y0 + 20} L${x1},${y1} L${x0},${y1} Z" fill="${V(c, 0.2, 0.35)}"/><path d="M${x0 + 80},${y0 + 60} Q${(x0 + x1) / 2},${y0 + 140} ${x1 - 60},${y0 + 90}" stroke="${shade(c, -0.25)}" stroke-width="6" fill="none" opacity="0.6"/>`;
}
// лучи фонарей
function beam(x, y, ang, len, w, op = 0.25, c = '#e8f0ff') {
  const a = ang * Math.PI / 180, ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len, nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
  return `<path d="M${x},${y} L${ex + nx},${ey + ny} L${ex - nx},${ey - ny} Z" fill="${grad([[0, c, op], [1, c, 0]], false)}" style="mix-blend-mode:screen"/>`;
}
// крупная рука следователя (ракурс на предмет)
function bigHand(x, y, s, rot = 0, sleeve = '#2a2c34', skin = '#7a4e36') {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" filter="url(#soft)">
    <path d="M-420,-70 L-120,-80 L-120,80 L-420,70 Z" fill="${V(sleeve, 0.2, 0.3)}"/><rect x="-140" y="-74" width="34" height="148" rx="6" fill="#e8eaee"/>
    <path d="M-110,-70 Q20,-90 90,-60 Q130,-40 120,-10 L40,0 Q60,40 30,70 L-110,70 Z" fill="${V(skin, 0.3, 0.3)}"/>
    ${[0, 1, 2, 3].map((i) => `<rect x="20" y="${-58 + i * 30}" width="${120 - i * 8}" height="30" rx="15" fill="${shade(skin, 0.1)}"/>`).join('')}</g>`;
}

// ---- фото-стикер: картинку грузим заранее в data URL ----
const IMG = {};
await Promise.all(Object.entries({ owen: 'owen-card.png' }).map(async ([k, f]) => {
  try {
    const b = await (await fetch(`/public/assets/adolescence/${f}`)).blob();
    IMG[k] = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
  } catch { IMG[k] = ''; }
}));
const STICKER_FILTER = `<filter id="stk" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="12" result="dil"/><feFlood flood-color="#ffffff"/><feComposite in2="dil" operator="in" result="outline"/><feGaussianBlur in="dil" stdDeviation="14" result="blur"/><feOffset in="blur" dx="8" dy="18" result="sh"/><feFlood flood-color="#000" flood-opacity="0.6"/><feComposite in2="sh" operator="in" result="shadow"/><feMerge><feMergeNode in="shadow"/><feMergeNode in="outline"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
function sticker(s, t, i = 0) {
  const dt = t - s.at;
  if (dt < 0 || !IMG[s.k]) return '';
  const f = dt * 30;
  const pop = f < 6 ? lerp(0.2, 1.12, f / 6) : f < 10 ? lerp(1.12, 0.96, (f - 6) / 4) : f < 14 ? lerp(0.96, 1, (f - 10) / 4) : 1;
  const wob = wave(t, 0.35, i * 2) * 2.0, bob = wave(t, 0.25, i * 1.3) * 7;
  return `<g transform="translate(${s.x} ${s.y + bob}) rotate(${s.tilt + wob}) scale(${pop})" opacity="${clamp(f / 3)}"><image href="${IMG[s.k]}" x="${-s.w / 2}" y="${-s.h / 2}" width="${s.w}" height="${s.h}" preserveAspectRatio="xMidYMid meet" filter="url(#stk)"/></g>`;
}
// статуэтка «Эмми»: крылатая фигура держит атом
function emmy(x, y, s, shine = 1) {
  const g = V('#e8c060', 0.35, 0.35);
  return `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#soft)">
    ${glow(0, -300, 360, '#ffd880', 0.4 * shine)}
    <path d="M-150,0 L150,0 L120,-90 L-120,-90 Z" fill="${V('#1a1a1e', 0.2, 0.3)}"/><rect x="-130" y="-104" width="260" height="20" rx="6" fill="${g}"/>
    <path d="M-50,-104 L50,-104 L30,-170 L-30,-170 Z" fill="${g}"/>
    <path d="M-16,-170 Q-26,-260 -12,-330 L12,-330 Q26,-260 16,-170 Z" fill="${g}"/>
    <path d="M-10,-320 Q-120,-380 -140,-560 Q-60,-440 -6,-380 Z M10,-320 Q120,-380 140,-560 Q60,-440 6,-380 Z" fill="${g}"/>
    <circle cx="0" cy="-350" r="22" fill="${g}"/>
    <path d="M-20,-370 L-40,-450 M20,-370 L40,-450" stroke="#d8b050" stroke-width="12" stroke-linecap="round"/>
    <g transform="translate(0 -520)">${[0, 60, 120].map((a) => `<ellipse rx="90" ry="34" fill="none" stroke="#f0cc6a" stroke-width="10" transform="rotate(${a})"/>`).join('')}<circle r="16" fill="#fff0c0"/></g>
    <path d="M-6,-560 L6,-560 L10,-180 L-10,-180 Z" fill="#fff" opacity="0.18"/>
  </g>`;
}

const shots = {
  // 1. Спальня, 6:00: Эдди спит, по стене ползут отсветы мигалок, он распахивает глаза и садится в постели
  bedroom(t, T) {
    // Схема кадра (вид от изножья кровати, ночь):
    //  стена → окно со шторами справа (x 640–980, y 380–900) → пятно мигалки ползёт по стене
    //  → изголовье (x 90–800, y 960–1230) → подушки → Эдди → одеяло → торец матраса, ножки, пол
    //  тумба справа у изножья (x 830–1010, y 1150–1500) с часами 6:00 и стаканом, стоит на полу (y 1640)
    //  Эдди лежит (видна голова, одеяло до подбородка) → «шесть утра» открывает глаза → «полиция пришла» садится, одеяло у пояса
    const k = ease(t / T), up = io((t - D - 2.2) / 0.9), wake = t > D + 1.55;
    const b = siren(t, 1.6), fa = flashA(t, 1.6), sc = b ? '#3a6aff' : '#ff3a4a';
    const ex = 330, s = 1.5;
    const ey = lerp(1611, 1430, up);              // низ фигуры (сидя)
    const g = geo(ex, ey, s, { ...EDDIE, pose: 'sit', torso: 0.95 });
    const chin = g.headY + g.hr * 1.05;
    const cover = lerp(chin - 6, 1385, up);         // верхний край одеяла
    const FL = 1640;                                // линия пола
    // трапеция верха матраса: у изголовья (y 1200) x 120–770, у изножья (y 1500) x 40–860
    const mat = (y) => { const q = (y - 1200) / 300; return [lerp(120, 40, q), lerp(770, 860, q)]; };
    const [cl, cr] = mat(cover);
    const patchX = lerp(-150, 420, (t * 0.35) % 1);
    return {
      cam: { z: lerp(1.0, 1.1, k), x: lerp(0, 40, k), y: lerp(0, 20, k) },
      els: [
        // стена и потолочный угол
        `<rect width="1080" height="1920" fill="${grad([[0, '#0a0e16'], [0.5, '#121a28'], [1, '#161e2c']])}"/>`,
        `<rect x="0" y="0" width="1080" height="240" fill="#080b12"/>`,
        // пятно мигалки: проекция окна ползёт по стене
        `<g opacity="${0.22 * fa}" style="mix-blend-mode:screen"><path d="M${patchX},420 l300,-40 l-30,520 l-300,40 Z" fill="${sc}"/><path d="M${patchX + 150},400 l-30,520" stroke="#0a0e16" stroke-width="16"/><path d="M${patchX - 15},670 l300,-40" stroke="#0a0e16" stroke-width="16"/></g>`,
        // окно
        `<rect x="660" y="390" width="300" height="500" fill="#0a1424"/><rect x="660" y="390" width="300" height="500" fill="${sc}" opacity="${0.4 * fa}"/>`,
        `<rect x="652" y="382" width="316" height="516" fill="none" stroke="#3a3e4a" stroke-width="14"/><rect x="804" y="390" width="12" height="500" fill="#3a3e4a"/><rect x="660" y="630" width="300" height="12" fill="#3a3e4a"/><rect x="640" y="890" width="340" height="18" fill="#4a4e5a"/>`,
        `<rect x="620" y="350" width="380" height="14" rx="7" fill="#5a5e6a"/>`,
        `<path d="M630,360 Q660,640 640,930 L700,930 Q700,640 690,360 Z" fill="${V('#3a4256', 0.15, 0.35)}"/><path d="M930,360 Q930,640 920,930 L990,930 Q970,640 1000,360 Z" fill="${V('#3a4256', 0.15, 0.35)}"/>`,
        // изголовье
        `<rect x="90" y="960" width="710" height="300" rx="28" fill="${V('#3e3238', 0.15, 0.35)}"/>${[0, 1, 2, 3].map((i) => `<rect x="${125 + i * 165}" y="990" width="145" height="240" rx="18" fill="${shade('#3e3238', 0.07)}"/>`).join('')}`,
        // тумба (стоит на полу) с часами и стаканом
        `<rect x="830" y="1150" width="180" height="${FL - 1150}" fill="${V('#4a3a30', 0.15, 0.4)}"/><rect x="822" y="1140" width="196" height="20" rx="4" fill="#5a483c"/><rect x="850" y="1260" width="140" height="8" rx="4" fill="#2e241e"/><rect x="850" y="1420" width="140" height="8" rx="4" fill="#2e241e"/><circle cx="920" cy="1300" r="9" fill="#b8a070"/>`,
        `<rect x="840" y="1050" width="124" height="90" rx="12" fill="#141414"/><text x="902" y="1112" font-family="'Courier New', monospace" font-weight="700" font-size="46" fill="#ff3a3a" text-anchor="middle">6:00</text>${glow(902, 1095, 130, '#ff3a3a', 0.35)}`,
        `<path d="M974,1078 L1002,1078 L998,1140 L978,1140 Z" fill="#9ab0c8" opacity="0.45"/>`,
        // подушки на матрасе у изголовья
        `<ellipse cx="${ex}" cy="1185" rx="190" ry="70" fill="${V('#c8ccd8', 0.1, 0.3)}"/><ellipse cx="600" cy="1190" rx="170" ry="64" fill="${V('#b8bccc', 0.1, 0.3)}"/><path d="M520,1180 Q600,1205 680,1180" stroke="#9aa0b0" stroke-width="5" fill="none"/>`,
        // Эдди
        `<clipPath id="bedclip"><rect x="0" y="0" width="1080" height="1500"/></clipPath>`,
        `<g clip-path="url(#bedclip)">` + eddie(ex, ey, s, { pose: 'sit', torso: 0.95, closed: !wake, look: wake ? lerp(0.6, 0.9, up) : 0, frown: wake ? 0.6 : 0.05, worried: wake, blink: wake && blink(t, 1.2), arms: up > 0.6 ? 'table' : 'down' }) + `</g>`,
        // свет мигалки на лице
        glow(ex + 60, g.headY, 160, sc, 0.18 * fa * clamp(up + 0.3)),
        // одеяло: от верхнего края до изножья, складки
        `<path d="M${cl - 10},${cover + 18} Q${ex},${cover - 22} ${cr + 10},${cover + 10} L870,1505 L30,1505 Z" fill="${V('#4a5672', 0.18, 0.35)}"/>`,
        `<path d="M${cl + 20},${cover + 26} Q${ex},${cover + 2} ${cr - 20},${cover + 20}" stroke="#6a7692" stroke-width="12" fill="none" stroke-linecap="round"/>`,
        `<path d="M200,${cover + 120} Q330,${cover + 180} 470,${cover + 130} M560,${lerp(cover, 1300, 0.5) + 90} Q680,${lerp(cover, 1300, 0.5) + 140} 800,1440" stroke="#38425a" stroke-width="7" fill="none" opacity="0.7"/>`,
        // торец матраса, свисающее одеяло, ножки, пол
        `<rect x="0" y="${FL}" width="1080" height="${1920 - FL}" fill="${V('#1e1a1e', 0.1, 0.4)}"/>`,
        `<rect x="40" y="1500" width="820" height="90" rx="10" fill="${V('#3a4460', 0.12, 0.35)}"/><path d="M30,1500 L870,1500 L870,1560 Q450,1600 30,1560 Z" fill="${V('#4a5672', 0.1, 0.3)}"/>`,
        `<rect x="70" y="1590" width="40" height="${FL - 1590 + 6}" fill="#2a2024"/><rect x="790" y="1590" width="40" height="${FL - 1590 + 6}" fill="#2a2024"/>`,
        shadow(450, FL + 8, 460, 0.45),
        grade('#4a6aa0', 0.28),
        topShade(700, 0.5),
      ],
    };
  },

  // 2. Вход и лестница: дверь вылетает, спецназ с фонарями → площадка: из детской выводят Джейми в пижаме, Эдди удерживают
  raid(t, T) {
    const sw = io((t - D - 2.9) / 0.6), bang = clamp((t - D - 1.4) / 0.25);
    const b = siren(t, 2), fa = flashA(t, 2);
    const inn = io((t - D - 1.6) / 1.4);
    const A = `<g opacity="${1 - sw}">
      <rect width="1080" height="1920" fill="${grad([[0, '#161a22'], [1, '#22262e']])}"/>
      <rect x="0" y="0" width="1080" height="1500" fill="${V('#4a4e5a', 0.05, 0.5)}"/>
      ${[0, 1, 2, 3].map((i) => `<rect x="${40 + i * 60}" y="${520 + i * 20}" width="40" height="70" fill="#2a2e36" opacity="0.6"/>`).join('')}
      <!-- дверной проём: свет снаружи -->
      <rect x="380" y="660" width="320" height="760" fill="${b ? '#9ab8ff' : '#ffb0b8'}" opacity="${bang}"/>
      ${glow(540, 1040, 600, b ? '#6a9aff' : '#ff6a7a', 0.6 * bang * fa)}
      <!-- дверь: распахивается внутрь -->
      <g transform="translate(380 660) scale(${lerp(1, 0.18, bang)} 1)"><rect width="320" height="760" fill="${V('#5a1e24', 0.2, 0.3)}"/><rect x="40" y="40" width="240" height="200" fill="#c8d8e8" opacity="0.45"/><rect x="40" y="300" width="100" height="380" fill="none" stroke="#3a1418" stroke-width="8"/><rect x="180" y="300" width="100" height="380" fill="none" stroke="#3a1418" stroke-width="8"/><rect x="140" y="440" width="40" height="16" fill="#d8b860"/></g>
      <rect x="360" y="640" width="360" height="22" fill="#e8e4da"/><rect x="360" y="640" width="20" height="790" fill="#e8e4da"/><rect x="700" y="640" width="20" height="790" fill="#e8e4da"/>
      <!-- щепки -->
      ${bang > 0 && bang < 1 ? [...Array(8)].map((_, i) => `<rect x="${700 + i * 20 + bang * 120}" y="${900 + i * 40 - bang * 80}" width="18" height="6" fill="#6a3a2a" transform="rotate(${i * 40} ${700 + i * 20} ${900 + i * 40})"/>`).join('') : ''}
      <!-- лестница справа -->
      ${[...Array(9)].map((_, i) => `<rect x="${760 + i * 36}" y="${1400 - i * 90}" width="${360 - i * 36}" height="90" fill="${V('#6a5a4c', 0.15, 0.3)}"/><rect x="${760 + i * 36}" y="${1400 - i * 90}" width="${360 - i * 36}" height="10" fill="#8a7a6a"/>`).join('')}
      <path d="M770,1380 L1080,560" stroke="#e8e4da" stroke-width="16"/>${[...Array(8)].map((_, i) => `<rect x="${790 + i * 36}" y="${1320 - i * 92}" width="8" height="70" fill="#e8e4da"/>`).join('')}
      <rect x="0" y="1420" width="1080" height="500" fill="${V('#4a4038', 0.1, 0.4)}"/><rect x="300" y="1440" width="420" height="300" fill="#6a2a2a" opacity="0.5"/>
      ${shadow(lerp(540, 420, inn), 1700, 160, 0.4 * bang)}
      ${bang > 0.5 ? cop(lerp(540, 650, inn), lerp(1420, 1720, inn), lerp(0.7, 1.05, inn), { sil: silFilter('#0a0c10'), step: wave(t, 1.6) }) : ''}
      ${bang > 0.5 ? cop(lerp(540, 330, inn), lerp(1420, 1760, inn), lerp(0.6, 1.1, inn), { sil: silFilter('#0e1014'), step: -wave(t, 1.6) }) : ''}
      ${bang > 0.5 ? beam(lerp(470, 280, inn), lerp(1100, 1180, inn), -20 + wave(t, 0.7) * 12, 900, 140, 0.35) + beam(lerp(610, 760, inn), lerp(1120, 1200, inn), -150 + wave(t, 0.6) * 12, 900, 140, 0.3) : ''}
      ${grade('#5a7ab0', 0.3)}
    </g>`;
    const kb = io((t - D - 3.2) / (T - 3.6));
    const B = `<g opacity="${sw}">
      <rect width="1080" height="1920" fill="${V('#3a3e4a', 0.08, 0.45)}"/>
      <!-- дверь детской открыта: внутри постеры и звёзды -->
      <rect x="300" y="600" width="420" height="860" fill="#0e1220"/>${kidWall(320, 620, 700, 1400)}${poster(360, 700, 150, 200, 'ball')}${poster(540, 760, 140, 190, 'game')}
      ${beam(340, 640, 50, 700, 120, 0.3)}
      <rect x="282" y="584" width="456" height="24" fill="#e8e4da"/><rect x="282" y="584" width="20" height="880" fill="#e8e4da"/><rect x="718" y="584" width="20" height="880" fill="#e8e4da"/>
      <path d="M738,600 L860,640 L860,1420 L738,1460 Z" fill="${V('#e8e4da', 0.05, 0.3)}"/><rect x="770" y="980" width="16" height="40" fill="#b8a060"/>
      ${[0, 1].map((i) => `<rect x="${60 + i * 120}" y="${760 + i * 40}" width="90" height="120" fill="${V('#8a7a6a', 0.2, 0.3)}"/><rect x="${70 + i * 120}" y="${770 + i * 40}" width="70" height="100" fill="#b8c8d8" opacity="0.6"/>`).join('')}
      <rect x="0" y="1460" width="1080" height="460" fill="${V('#5a5048', 0.1, 0.4)}"/>
      ${shadow(lerp(560, 380, kb), 1740, 220, 0.4)}
      ${cop(lerp(400, 230, kb), 1780, 1.0, { arms: 'hold', step: wave(t, 1.2), look: 0.8, frown: 0.5 })}
      ${jamie(lerp(580, 420, kb), 1740, 0.82, { arms: 'down', step: -wave(t, 1.2), look: 1, frown: -0.5, worried: true, blink: blink(t, 0.4) })}
      ${(() => { const g = geo(lerp(580, 420, kb), 1740, 0.82, JAMIE), cx = lerp(400, 230, kb), cg = geo(cx, 1780, 1.0, COP), hx = lerp(580, 420, kb) - 60, hy = g.top + 10; return `<path d="M${cx + 108},${cg.sy} Q${cx + 160},${cg.sy + 40} ${hx},${hy}" stroke="${V(COP.shirt, 0.25, 0.2)}" stroke-width="56" fill="none" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="20" fill="#1a1c20"/>`; })()}
      ${shadow(880, 1800, 170, 0.4)}
      ${eddie(880, 1800, 1.1, { arms: 'point', lean: -6, look: -1, frown: 0.7, worried: true, blink: blink(t, 1.3) })}
      ${cop(1075, 1880, 1.1, { arms: 'hold', look: -1, sil: silFilter('#0c0e12') })}
      ${glow(560, 400, 500, b ? '#3a6aff' : '#ff3a4a', 0.18 * fa)}
      ${grade('#5a7ab0', 0.25)}
    </g>`;
    return { cam: { z: lerp(1.0, 1.08, ease(t / T)) }, els: [A, B, topShade(720, 0.55)] };
  },

  // 3. Крупно: Джейми плачет за стеклом полицейской машины → улица таунхаусов на рассвете, соседи в окнах
  car(t, T) {
    const sw = io((t - D - 2.7) / 0.6), b = siren(t, 2), fa = flashA(t, 2);
    const tear = ((t * 0.6) % 1);
    const A = `<g opacity="${1 - sw}">
      <rect width="1080" height="1920" fill="#1a2230"/>
      <!-- салон: заднее стекло, Джейми внутри -->
      <rect x="0" y="0" width="1080" height="1920" fill="${grad([[0, '#2a3446'], [1, '#121820']])}"/>
      ${glow(540, 1100, 700, b ? '#3a6aff' : '#ff3a4a', 0.35 * fa)}
      <rect x="0" y="700" width="1080" height="200" fill="#0c1018"/><rect x="760" y="760" width="160" height="500" rx="30" fill="#1a1e26"/>
      ${jamie(560, 1780, 2.4, { pose: 'sit', arms: 'down', look: -0.2, frown: -0.7, worried: true, tears: tear, blink: blink(t, 0.7) })}
      <!-- кузов белой полицейской машины с окном двери, стекло с отражениями -->
      <path d="M0,0 L1080,0 L1080,1920 L0,1920 Z M180,760 Q190,720 240,720 L760,720 Q860,720 920,820 L1000,1480 L180,1480 Z" fill="${V('#e8eaee', 0.12, 0.3)}" fill-rule="evenodd"/>
      <path d="M180,760 Q190,720 240,720 L760,720 Q860,720 920,820 L1000,1480 L180,1480 Z" fill="none" stroke="#14161a" stroke-width="22"/>
      <path d="M${260 + tear * 300},730 l120,0 l-240,740 l-120,0 Z" fill="#fff" opacity="0.08"/>
      <rect x="760" y="1700" width="140" height="34" rx="14" fill="#b8bcc4"/>
      ${[...Array(10)].map((_, i) => `<rect x="${-20 + i * 116}" y="1560" width="58" height="70" fill="${i % 2 ? '#f2d020' : '#1e4aa8'}"/><rect x="${38 + i * 116}" y="1560" width="58" height="70" fill="${i % 2 ? '#1e4aa8' : '#f2d020'}"/>`).join('')}
      
      ${grade(b ? '#4a7aff' : '#ff5a6a', 0.28)}
    </g>`;
    const k2 = io((t - D - 2.7) / (T - 3));
    const B = `<g opacity="${sw}">
      <rect width="1080" height="1920" fill="${grad([[0, '#3a4a6a'], [0.45, '#8a92a8'], [0.6, '#c8a8a0']])}"/>
      ${terrace(-60, 1420, 4, 330, 820, [0, 2, 3])}
      <rect x="0" y="1420" width="1080" height="80" fill="#8a8a84"/><rect x="0" y="1500" width="1080" height="420" fill="${V('#3a3e44', 0.1, 0.35)}"/>
      ${[0, 1, 2].map((i) => `<rect x="${100 + i * 360}" y="1680" width="160" height="12" fill="#e8e4da" opacity="0.6"/>`).join('')}
      ${shadow(lerp(420, 700, k2), 1720, 320, 0.4)}
      ${policeCar(lerp(420, 760, k2), 1720, 1.0, t)}
      ${policeCar(-80, 1560, 0.7, t + 0.2, true)}
      ${shadow(160, 1640, 110, 0.4)}${cop(160, 1640, 0.7, { arms: 'down', look: 1 })}
      ${glow(540, 1400, 700, b ? '#3a6aff' : '#ff3a4a', 0.2 * fa)}
      ${grade('#6a8ac0', 0.25)}
    </g>`;
    return { cam: { z: lerp(1.04, 1.0, ease(t / T)), y: lerp(0, -20, ease(t / T)) }, els: [A, B, topShade(720, 0.55)] };
  },

  // 4. Допросная: Джейми и Эдди за столом, следователь с папкой → ночью: Джейми под одеялом, лицо в свете телефона
  interview(t, T) {
    const sw = io((t - D - 3.5) / 0.6), k = ease(t / T);
    const A = `<g opacity="${1 - sw}">
      <rect width="1080" height="1920" fill="${grad([[0, '#8a9088'], [1, '#6a7068']])}"/>
      <!-- лампа под потолком, зеркальное окно, камера в углу -->
      <rect x="0" y="0" width="1080" height="1450" fill="${V('#9aa098', 0.08, 0.35)}"/>
      <rect x="300" y="300" width="480" height="24" rx="6" fill="#e8f0e8"/>${glow(540, 312, 420, '#e8fff0', 0.35)}
      <rect x="560" y="640" width="460" height="300" fill="${grad([[0, '#2a3036'], [1, '#1a1e22']])}"/><rect x="552" y="632" width="476" height="316" fill="none" stroke="#5a6058" stroke-width="12"/><path d="M600,660 l140,0 l-120,260 l-60,0 Z" fill="#fff" opacity="0.06"/>
      <rect x="950" y="360" width="80" height="44" rx="8" fill="#2a2c30"/><circle cx="960" cy="382" r="14" fill="#1a1a1c"/><circle cx="1012" cy="372" r="5" fill="#ff3a3a"/>
      <rect x="0" y="1060" width="1080" height="10" fill="#7a8078"/>
      <rect x="0" y="1450" width="1080" height="470" fill="${V('#5a5e5a', 0.1, 0.4)}"/>
      ${shadow(170, 1760, 150, 0.35)}
      ${det(170, 1760, 1.0, { arms: 'hold', look: 1, frown: 0.3, blink: blink(t, 0.5), nod: wave(t, 0.4) })}
      <rect x="110" y="1395" width="130" height="90" rx="4" fill="#e8e0c8" transform="rotate(-8 175 1440)"/>
      <!-- стулья и сидящие -->
      ${[480, 800].map((x) => `<rect x="${x - 110}" y="1150" width="220" height="210" rx="14" fill="${V('#3a4a6a', 0.15, 0.3)}"/><rect x="${x - 115}" y="1360" width="230" height="30" rx="8" fill="#3a4a6a"/><rect x="${x - 100}" y="1390" width="12" height="200" fill="#2a2e34"/><rect x="${x + 88}" y="1390" width="12" height="200" fill="#2a2e34"/>`).join('')}
      ${jamie(480, 1380, 0.8, { ...JAMIE_GREY, pose: 'sit', sitLegs: true, shin: 120, arms: 'table', look: -0.4, frown: -0.3, worried: true, blink: blink(t, 1.1) })}
      ${eddie(800, 1380, 1.0, { pose: 'sit', sitLegs: true, shin: 165, arms: 'table', look: -0.9, lean: -4, frown: 0.4, worried: true, blink: blink(t, 2.2) })}
      <!-- стол перед ними, ножки видны -->
      <rect x="300" y="1400" width="700" height="34" rx="6" fill="${V('#c8c4b8', 0.1, 0.3)}"/><rect x="330" y="1434" width="14" height="200" fill="#4a4e54"/><rect x="956" y="1434" width="14" height="200" fill="#4a4e54"/>
      <rect x="560" y="1370" width="110" height="34" rx="6" fill="#1a1c20"/><circle cx="650" cy="1387" r="7" fill="#ff3a3a" opacity="${0.5 + 0.5 * wave(t, 1)}"/>
      ${grade('#a8c8a0', 0.25)}
    </g>`;
    // План B — схема: ночь, детская, вид от изножья односпальной кровати.
    //  стена со звёздами-наклейками и двумя постерами (y 480–820) → тумба слева (x 90–260, y 1260–1700) с выключенной лампой
    //  → изголовье (x 300–780, y 1060–1310) → подушка (540, 1270) → Джейми полусидит (лицо y≈1150), одеяло до груди (y 1400)
    //  → руки поверх одеяла держат телефон экраном к себе (видна задняя крышка), синий свет снизу на лице
    //  → торец матраса y 1560–1640, ножки, пол y 1700
    const jy = 1451, jg = geo(540, jy, 1.2, { ...JAMIE, pose: 'sit', torso: 0.95 });
    const ph = 0.6 + 0.4 * Math.abs(wave(t, 0.7));
    const B = `<g opacity="${sw}">
      <rect width="1080" height="1920" fill="#080c16"/>${kidWall(0, 150, 1080, 1100, 1)}
      ${poster(70, 500, 210, 290, 'ball')}${poster(800, 480, 210, 290, 'game')}
      <rect x="0" y="1700" width="1080" height="220" fill="${V('#141824', 0.1, 0.4)}"/>
      <rect x="90" y="1260" width="170" height="440" fill="${V('#2a2430', 0.15, 0.4)}"/><rect x="82" y="1250" width="186" height="18" rx="4" fill="#3a3240"/><rect x="140" y="1180" width="12" height="70" fill="#3a3a44"/><path d="M110,1180 L182,1180 L170,1120 L122,1120 Z" fill="#3a3e50"/>
      <rect x="300" y="1060" width="480" height="250" rx="24" fill="${V('#2e3650', 0.12, 0.35)}"/>
      <ellipse cx="540" cy="1275" rx="200" ry="62" fill="${V('#5a6684', 0.1, 0.3)}"/>
      <g clip-path="url(#jbed)">${jamie(540, jy, 1.2, { ...JAMIE, pose: 'sit', torso: 0.95, arms: 'down', look: 0, lookUp: -0.8, frown: 0.15, blink: blink(t, 0.4) })}</g>
      <clipPath id="jbed"><rect x="0" y="0" width="1080" height="1560"/></clipPath>
      ${glow(540, jg.headY + 40, 190, '#6ab0ff', 0.32 * ph)}
      <path d="M290,1408 Q540,1380 790,1404 L840,1565 L240,1565 Z" fill="${V('#2a3450', 0.18, 0.35)}"/>
      <path d="M310,1420 Q540,1396 770,1416" stroke="#3e4a6a" stroke-width="12" fill="none" stroke-linecap="round"/>
      <path d="M380,1480 Q470,1520 560,1490 M600,1500 Q680,1540 760,1520" stroke="#1e2640" stroke-width="6" fill="none"/>
      <rect x="240" y="1560" width="600" height="80" rx="10" fill="${V('#222a44', 0.1, 0.35)}"/>
      <rect x="262" y="1640" width="30" height="62" fill="#14161e"/><rect x="788" y="1640" width="30" height="62" fill="#14161e"/>
      ${shadow(540, 1708, 340, 0.5)}
      <!-- руки поверх одеяла держат телефон -->
      <rect x="496" y="1300" width="88" height="140" rx="14" fill="#14161c"/><rect x="508" y="1314" width="18" height="18" rx="5" fill="#2a2e38"/>
      ${glow(540, 1300, 120, '#8ac8ff', 0.4 * ph)}
      <circle cx="494" cy="1400" r="24" fill="${R(JAMIE.skin)}"/><circle cx="586" cy="1400" r="24" fill="${R(JAMIE.skin)}"/>
      <path d="M440,1430 Q470,1400 494,1400 M640,1430 Q610,1400 586,1400" stroke="${V(JAMIE.shirt, 0.2, 0.2)}" stroke-width="40" fill="none" stroke-linecap="round"/>
    </g>`;
    return { cam: { z: lerp(1.0, 1.07, k), x: lerp(10, -10, k) }, els: [A, B, topShade(700, 0.5)] };
  },

  // 5. Ноутбук разворачивается к Эдди (экран со спины) → наезд на лицо Эдди в свете экрана
  laptop(t, T) {
    const k = ease(t / T), turn = io((t - D - 1.0) / 0.8), stare = t > D + 2.6;
    const lit = turn;
    return {
      cam: { z: lerp(1.0, 1.25, k), y: lerp(0, -20, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#6a7068'], [1, '#3a3e3a']])}"/>`,
        `<rect x="0" y="0" width="1080" height="1300" fill="${V('#7a8078', 0.05, 0.45)}"/><rect x="300" y="240" width="480" height="20" rx="6" fill="#e8f0e8"/>${glow(540, 250, 380, '#e8fff0', 0.25)}`,
        `<rect x="40" y="420" width="300" height="420" fill="${grad([[0, '#2a3036'], [1, '#1a1e22']])}" opacity="0.8"/>`,
        eddie(540, 1460, 1.45, { pose: 'sit', arms: 'table', look: lerp(0.4, 0, turn), frown: stare ? 0.7 : 0.35, worried: true, blink: stare ? false : blink(t, 0.3), nod: stare ? 1.2 : 0 }),
        // холодный свет экрана на лице
        glow(540, 1000, 340, '#cfe6ff', 0.22 * lit),
        `<rect x="0" y="1420" width="1080" height="500" fill="${V('#c8c4b8', 0.12, 0.4)}"/>`,
        // ноутбук со спины, поворачивается к Эдди
        `<g transform="translate(${lerp(760, 540, turn)} 1520) scale(${lerp(0.35, 0.85, turn)} 0.6)">
          <path d="M-300,0 L300,0 L280,-380 L-280,-380 Z" fill="${V('#9aa0a8', 0.2, 0.35)}"/>
          <path d="M-300,0 L300,0 L280,-380 L-280,-380 Z" fill="none" stroke="#cfe6ff" stroke-width="6" opacity="${0.8 * lit}"/>
          <circle cx="0" cy="-200" r="26" fill="#b8bec6"/>
          <rect x="-330" y="0" width="660" height="40" rx="10" fill="#7a8088"/>
        </g>`,
        glow(540, 1150, 420, '#cfe6ff', 0.1 * lit),
        bigHand(lerp(1200, 900, io((t - D - 0.6) / 0.6)) - turn * 60, 1560, 1.0, 180, DET.shirt, DET.skin),
        `<rect x="140" y="1600" width="260" height="180" fill="#e8e0c8" transform="rotate(-6 270 1690)"/>${[0, 1, 2, 3].map((i) => `<rect x="170" y="${1630 + i * 34}" width="${180 - i * 30}" height="10" fill="#7a7468" opacity="0.6" transform="rotate(-6 270 1690)"/>`).join('')}`,
        grade('#90b0d0', 0.3),
        topShade(700, 0.55),
      ],
    };
  },

  // 6. Один дубль: непрерывный проезд улица → школьный коридор → коридор участка, REC и бегущий таймкод
  onetake(t, T) {
    const k = ease(clamp((t - 0.2) / (T - 0.6)));
    const camX = -k * 2160; // мир шириной 3240
    const walkX = 540 - camX; // Эдди идёт вместе с камерой
    const tcSec = Math.floor(lerp(0, 3599, clamp(t / (T - 0.4))));
    const tc = [Math.floor(tcSec / 3600), Math.floor(tcSec / 60) % 60, tcSec % 60].map((v) => String(v).padStart(2, '0')).join(':');
    const world = `
      <!-- 1: улица -->
      <rect x="0" y="0" width="1080" height="1920" fill="${grad([[0, '#4a5a7a'], [0.5, '#a8a8b8'], [0.6, '#c8b0a0']])}"/>
      ${terrace(-40, 1420, 4, 330, 800, [1])}
      <rect x="0" y="1420" width="1080" height="500" fill="${V('#6a6a66', 0.1, 0.4)}"/>
      <!-- 2: школьный коридор -->
      <rect x="1080" y="0" width="1080" height="1920" fill="${V('#d8d0b8', 0.05, 0.3)}"/>
      <rect x="1080" y="0" width="1080" height="420" fill="#c8c0a8"/>${[0, 1, 2].map((i) => `<rect x="${1200 + i * 340}" y="300" width="200" height="16" rx="5" fill="#fffff0"/>${glow(1300 + i * 340, 308, 200, '#fffff0', 0.3)}`).join('')}
      ${[...Array(14)].map((_, i) => `<rect x="${1100 + i * 76}" y="900" width="70" height="520" fill="${V(i % 3 === 0 ? '#2a5a8a' : '#3a6a9a', 0.15, 0.3)}"/><rect x="${1150 + i * 76}" y="1120" width="8" height="40" fill="#cfd8e0"/>${[0, 1, 2].map((j) => `<rect x="${1115 + i * 76}" y="${930 + j * 14}" width="40" height="5" fill="#1e3a5a"/>`).join('')}`).join('')}
      <!-- доска объявлений: пасхалка kinoplot.film -->
      <rect x="1500" y="600" width="420" height="260" fill="${V('#b8865a', 0.15, 0.3)}"/><rect x="1490" y="590" width="440" height="280" fill="none" stroke="#6a4a2a" stroke-width="12"/>
      <rect x="1530" y="630" width="150" height="110" fill="#fff6d8" transform="rotate(-4 1605 685)"/><rect x="1545" y="650" width="110" height="10" fill="#c84a4a" transform="rotate(-4 1605 685)"/>
      <rect x="1720" y="640" width="170" height="90" fill="#e8f0ff" transform="rotate(3 1805 685)"/><text x="1805" y="694" font-family="'Courier New', monospace" font-size="20" fill="#3a4a6a" text-anchor="middle" transform="rotate(3 1805 685)" opacity="0.85">kinoplot.film</text>
      <rect x="1600" y="760" width="200" height="80" fill="#d8f0d0" transform="rotate(-2 1700 800)"/>
      <rect x="1080" y="1420" width="1080" height="500" fill="${V('#9a9282', 0.1, 0.35)}"/>${[...Array(8)].map((_, i) => `<rect x="${1080 + i * 140}" y="1420" width="4" height="500" fill="#7a7262" opacity="0.5"/>`).join('')}
      <!-- 3: коридор участка -->
      <rect x="2160" y="0" width="1080" height="1920" fill="${V('#8a9488', 0.05, 0.35)}"/>
      ${[0, 1, 2].map((i) => `<rect x="${2240 + i * 340}" y="300" width="200" height="16" rx="5" fill="#e8fff0"/>${glow(2340 + i * 340, 308, 200, '#e8fff0', 0.3)}`).join('')}
      ${[0, 1].map((i) => `<rect x="${2260 + i * 500}" y="820" width="240" height="600" fill="${V('#3a4e6a', 0.15, 0.3)}"/><rect x="${2300 + i * 500}" y="880" width="160" height="90" fill="#c8d8e0" opacity="0.6"/><rect x="${2440 + i * 500}" y="1120" width="12" height="50" fill="#c8c8c8"/><rect x="${2290 + i * 500}" y="770" width="180" height="44" fill="#1e3a8a"/><text x="${2380 + i * 500}" y="802" font-family="Arial, sans-serif" font-weight="700" font-size="24" fill="#fff" text-anchor="middle">${['INTERVIEW 1', 'CUSTODY'][i]}</text>`).join('')}
      <rect x="2160" y="1420" width="1080" height="500" fill="${V('#5a6058', 0.1, 0.4)}"/>
    `;
    const step = wave(t, 1.4);
    const hud = `<g transform="translate(${-camX} 0)">
      <rect x="40" y="1312" width="360" height="64" rx="14" fill="#000" opacity="0.55"/>
      <circle cx="72" cy="1344" r="14" fill="#ff2a2a" opacity="${(t % 1) < 0.6 ? 1 : 0.2}"/>
      <text x="96" y="1357" font-family="'Courier New', monospace" font-weight="700" font-size="34" fill="#fff">REC</text>
      <text x="200" y="1357" font-family="'Courier New', monospace" font-weight="700" font-size="34" fill="#fff" opacity="0.9">${tc}</text>
      <path d="M60,1500 l0,50 l50,0 M1020,1500 l0,50 l-50,0" stroke="#fff" stroke-width="5" fill="none" opacity="0.5"/>
    </g>`;
    return {
      cam: { z: 1, x: camX },
      els: [
        world,
        shadow(walkX, 1720, 180, 0.35),
        eddie(walkX, 1720, 1.05, { step, look: wave(t, 0.3) * 0.6, frown: 0.45, worried: true, blink: blink(t, 0.8) }),
        grade('#7a90b0', 0.22),
        `<g transform="translate(${-camX} 0)">${topShade(700, 0.5)}</g>`,
        hud,
      ],
    };
  },

  // 7. Тёмная сцена, луч прожектора, золотая «Эмми»; под имя выпрыгивает фото Оуэна Купера
  emmy(t, T) {
    const k = ease(t / T), shine = 0.7 + 0.3 * wave(t, 0.5);
    reseed(9);
    const sparks = [...Array(40)].map(() => { const x = rnd() * 1080, y0 = rnd() * 1920, sp = 40 + rnd() * 60; const y = (y0 + t * sp) % 1920; return `<circle cx="${x}" cy="${y}" r="${2 + rnd() * 3}" fill="#ffe08a" opacity="${0.25 + 0.4 * Math.abs(wave(t, 0.5 + rnd(), rnd() * 6))}"/>`; }).join('');
    return {
      cam: { z: lerp(1.0, 1.06, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#0a0c16'], [1, '#141020']])}"/>`,
        `<path d="M440,0 L640,0 L1000,1700 L80,1700 Z" fill="${grad([[0, '#fff2c8', 0.35], [1, '#fff2c8', 0]])}"/>`,
        `<ellipse cx="540" cy="1700" rx="460" ry="80" fill="#3a2e20" opacity="0.6"/>`,
        sparks,
        emmy(860, 1700, 0.85, shine),
        `<defs>${STICKER_FILTER}</defs>`,
        sticker({ k: 'owen', x: 470, y: 1100, w: 700, h: 590, at: D + 0.95, tilt: -3 }, t),
        grade('#c8a060', 0.18),
        topShade(700, 0.5),
      ],
    };
  },

  // 8. Ночной коридор дома: закрытая дверь детской, под ней полоска синего света; медленный наезд
  door(t, T) {
    const k = ease(t / T), fl = 0.75 + 0.25 * Math.abs(wave(t, 1.3)) * (0.6 + 0.4 * wave(t, 3.1));
    return {
      cam: { z: lerp(1.0, 1.25, k), y: lerp(0, 90, k) },
      els: [
        `<rect width="1080" height="1920" fill="#0c1018"/>`,
        // обои в полоску
        ...[...Array(14)].map((_, i) => `<rect x="${i * 80}" y="0" width="40" height="1500" fill="#141a26"/>`),
        // семейные фото в рамках
        ...[[90, 760, 150, 190], [110, 1000, 120, 150], [880, 800, 140, 180]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#2a2a2e"/><rect x="${x + 10}" y="${y + 10}" width="${w - 20}" height="${h - 20}" fill="#1a2232"/>${person(x + w / 2, y + h - 12, 0.2, { shirt: '#3a4a6a', beard: false, sil: silFilter('#2a3448') })}`),
        // дверь
        `<rect x="300" y="560" width="480" height="940" fill="${V('#d8d2c4', 0.02, 0.6)}" opacity="0.55"/><rect x="340" y="610" width="400" height="300" fill="none" stroke="#2a2a30" stroke-width="8" opacity="0.6"/><rect x="340" y="960" width="400" height="480" fill="none" stroke="#2a2a30" stroke-width="8" opacity="0.6"/>`,
        `<circle cx="720" cy="1040" r="18" fill="#8a8478"/>`,
        `<rect x="420" y="690" width="240" height="130" rx="8" fill="#1a1a1e" transform="rotate(-3 540 755)"/><text x="540" y="740" font-family="Arial, sans-serif" font-weight="900" font-size="40" fill="#ff4a4a" text-anchor="middle" transform="rotate(-3 540 755)">KEEP</text><text x="540" y="792" font-family="Arial, sans-serif" font-weight="900" font-size="40" fill="#ff4a4a" text-anchor="middle" transform="rotate(-3 540 755)">OUT</text>`,
        `<rect x="280" y="540" width="520" height="24" fill="#3a3a40"/><rect x="280" y="540" width="22" height="970" fill="#3a3a40"/><rect x="778" y="540" width="22" height="970" fill="#3a3a40"/>`,
        // полоска света под дверью
        `<rect x="302" y="1494" width="476" height="10" fill="#8ac8ff" opacity="${fl}"/>`,
        `<path d="M302,1504 L778,1504 L900,1700 L180,1700 Z" fill="${grad([[0, '#6ab0ff', 0.45 * fl], [1, '#6ab0ff', 0]])}"/>`,
        `<rect x="0" y="1500" width="1080" height="420" fill="${V('#1a1e2a', 0.1, 0.4)}" opacity="0.85"/>`,
        `<path d="M302,1504 L778,1504 L900,1720 L180,1720 Z" fill="${grad([[0, '#6ab0ff', 0.35 * fl], [1, '#6ab0ff', 0]])}" style="mix-blend-mode:screen"/>`,
        grade('#3a5a9a', 0.3),
        topShade(700, 0.45),
      ],
    };
  },
};
run(shots);
