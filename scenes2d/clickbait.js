// «Кликбейт» (Clickbait, 2021) — 8 сцен в 2D-векторе. Имя плана = set сцены в videos/clickbait/script.json.
// Палитра: холодная ночь, синее свечение экранов (#35d0ff), чёрный полиэтилен за Ником; тёплый сад — только в сцене ссоры; акцент — красный REC #ff4d5e.
import { run, person, setProportions, V, R, grad, glow, silFilter, def, rnd, reseed, shade, lerp, ease, clamp, wave } from './core.js';

const PROPS = { head: 0.64, legs: 1.35, torso: 1.15, slim: 0.84, hand: 0.72 };
setProportions(PROPS);
const D = 0.13; // AUDIO_DELAY: слова звучат на D позже начала клипа
const io = (k) => ease(clamp(k));
const blink = (t, ph = 0) => ((t + ph) % 3.7) < 0.13;
const grade = (c, op) => `<rect width="1080" height="1920" fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;
const topShade = (h = 900, a = 0.55) => `<rect width="1080" height="${h}" fill="${grad([[0, '#000', a], [0.6, '#000', a * 0.4], [1, '#000', 0]])}"/>`;
const shadow = (x, y, rx = 160, op = 0.3) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.12}" fill="#000" opacity="${op}"/>`;
const SCREEN = '#35d0ff', RED = '#ff4d5e';

// ---- шрифт таблички (Caveat) и фото-стикеры грузим заранее ----
try { const f = new FontFace('Cav', 'url(/public/fonts/caveat-cyrillic-700-normal.woff2)'); await f.load(); document.fonts.add(f); } catch {}
const IMG = {};
await Promise.all(Object.entries({ nick: 'nick-cut.png', pia: 'pia-cut.png', sophie: 'sophie-cut.png', roshan: 'roshan-cut.png' }).map(async ([k, f]) => {
  try {
    const b = await (await fetch(`/public/assets/clickbait/${f}`)).blob();
    IMG[k] = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
  } catch { IMG[k] = ''; }
}));
const STICKER_FILTER = `<filter id="stk" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="12" result="dil"/><feFlood flood-color="#ffffff"/><feComposite in2="dil" operator="in" result="outline"/><feGaussianBlur in="dil" stdDeviation="14" result="blur"/><feOffset in="blur" dx="8" dy="18" result="sh"/><feFlood flood-color="#000" flood-opacity="0.6"/><feComposite in2="sh" operator="in" result="shadow"/><feMerge><feMergeNode in="shadow"/><feMergeNode in="outline"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
// s: {k, x, y, w, h, at, out?, tilt}
function sticker(s, t, i = 0) {
  const dt = t - s.at;
  if (dt < 0 || !IMG[s.k]) return '';
  const f = dt * 30;
  let pop = f < 6 ? lerp(0.2, 1.12, f / 6) : f < 10 ? lerp(1.12, 0.96, (f - 6) / 4) : f < 14 ? lerp(0.96, 1, (f - 10) / 4) : 1;
  let op = clamp(f / 3);
  if (s.out !== undefined && t > s.out) { const q = io((t - s.out) / 0.35); pop *= 1 - 0.3 * q; op *= 1 - q; }
  if (op <= 0) return '';
  const wob = wave(t, 0.35, i * 2) * 2.0, bob = wave(t, 0.25, i * 1.3) * 7;
  return `<g transform="translate(${s.x} ${s.y + bob}) rotate(${s.tilt + wob}) scale(${pop})" opacity="${op}"><image href="${IMG[s.k]}" x="${-s.w / 2}" y="${-s.h / 2}" width="${s.w}" height="${s.h}" preserveAspectRatio="xMidYMid meet" filter="url(#stk)"/></g>`;
}

// ---------- персонажи ----------
const NICK = { shirt: '#26324e', pants: '#1e2433', skin: '#e2b08e', hair: '#241a14', iris: '#4a6a80', beard: false, frown: 0.2, curls: true, jacket: true };
const NICK_TEE = { ...NICK, shirt: '#5a5f68', pants: '#2a2e36', jacket: false, bruise: true };
const PIA = { shirt: '#1c1c22', pants: '#24242c', skin: '#f0c8aa', hair: '#e2cf86', iris: '#3a5a6a', beard: false, frown: 0.35, bob: true, leather: true };
const SOPHIE = { shirt: '#3a2a40', pants: '#22202a', skin: '#6a4430', hair: '#14100e', iris: '#2a1a10', beard: false, frown: 0.3, bun: true };
const ROSHAN = { shirt: '#d6d6c6', pants: '#4a4636', skin: '#c08a66', hair: '#14100e', iris: '#2a1a10', beard: true, frown: 0.45, holster: true };
const MOM = { shirt: '#8a5a6a', pants: '#4a3a40', skin: '#e8bca0', hair: '#c8c4bc', beard: false, frown: 0.1, bob: true };
const GIRL = { shirt: '#3a4a5e', pants: '#2a3040', skin: '#e8bfa0', hair: '#4a2e20', iris: '#3a2a1a', beard: false, frown: 0.1, longHair: true, hood: true };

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
  if (o.jacket) {
    // синий пиджак поверх белой рубашки
    b += `<path d="M${x - 40 * s},${top - 6 * s} L${x},${top + 120 * s} L${x + 40 * s},${top - 6 * s} Z" fill="#eef0f2"/>`;
    b += `<path d="M${x - 66 * s},${top - 10 * s} L${x - 6 * s},${top + 150 * s} L${x - 30 * s},${top + 160 * s} L${x - 104 * s},${top + 40 * s} Z M${x + 66 * s},${top - 10 * s} L${x + 6 * s},${top + 150 * s} L${x + 30 * s},${top + 160 * s} L${x + 104 * s},${top + 40 * s} Z" fill="${V(lt, 0.15, 0.25)}"/>`;
    b += `<path d="M${x},${top + 150 * s} L${x},${ty}" stroke="${dk}" stroke-width="${3 * s}"/><circle cx="${x + 8 * s}" cy="${top + 200 * s}" r="${6 * s}" fill="${dk}"/><rect x="${x + 40 * s}" y="${top + 60 * s}" width="${40 * s}" height="${8 * s}" fill="${dk}"/>`;
  } else if (o.leather) {
    // чёрная косуха: молния наискосок, белая футболка, заклёпки
    b += `<path d="M${x - 40 * s},${top - 6 * s} Q${x},${top + 30 * s} ${x + 40 * s},${top - 6 * s} L${x + 30 * s},${top + 120 * s} L${x - 30 * s},${top + 120 * s} Z" fill="#e8e8e4"/>`;
    b += `<path d="M${x - 70 * s},${top - 10 * s} L${x - 20 * s},${top + 130 * s} L${x - 104 * s},${top + 60 * s} Z M${x + 70 * s},${top - 10 * s} L${x + 30 * s},${top + 110 * s} L${x + 104 * s},${top + 50 * s} Z" fill="${V('#34343c', 0.3, 0.2)}"/>`;
    b += `<path d="M${x + 30 * s},${top + 110 * s} L${x - 10 * s},${ty}" stroke="#a8a8b0" stroke-width="${4 * s}"/>` + [0, 1].map((i) => `<circle cx="${x + (i ? 60 : -62) * s}" cy="${top + (i ? 40 : 50) * s}" r="${5 * s}" fill="#c8c8d0"/>`).join('');
  } else if (o.holster) {
    // светлая рубашка с подвёрнутыми рукавами, ремень, кобура
    b += `<path d="M${x - 44 * s},${top - 6 * s} L${x},${top + 40 * s} L${x + 44 * s},${top - 6 * s}" stroke="${shade(sh, -0.25)}" stroke-width="${10 * s}" fill="none"/><path d="M${x},${top + 40 * s} L${x},${ty}" stroke="${shade(sh, -0.2)}" stroke-width="${3 * s}"/>`;
    b += [0, 1, 2].map((i) => `<circle cx="${x + 6 * s}" cy="${top + (80 + i * 45) * s}" r="${5 * s}" fill="${shade(sh, -0.25)}"/>`).join('');
    b += `<rect x="${x - 100 * s}" y="${ty - 26 * s}" width="${200 * s}" height="${22 * s}" fill="#3a2a1e"/><rect x="${x - 12 * s}" y="${ty - 28 * s}" width="${24 * s}" height="${26 * s}" fill="#b8a060"/>`;
    b += `<path d="M${x + 60 * s},${ty - 30 * s} l${40 * s},0 l${6 * s},${70 * s} l${-34 * s},${6 * s} Z" fill="#1a1a1c"/><rect x="${x - 82 * s}" y="${ty - 70 * s}" width="${30 * s}" height="${40 * s}" rx="${4 * s}" fill="#c8b070"/>`;
  } else {
    b += `<path d="M${x - 46 * s},${top - 6 * s} Q${x},${top + 40 * s} ${x + 46 * s},${top - 6 * s}" stroke="${dk}" stroke-width="${8 * s}" fill="none"/>`;
    if (o.hood) b += `<path d="M${x - 80 * s},${top + 4 * s} Q${x},${top + 60 * s} ${x + 80 * s},${top + 4 * s}" stroke="${shade(sh, 0.1)}" stroke-width="${26 * s}" fill="none"/><path d="M${x - 20 * s},${top + 40 * s} l0,${70 * s} M${x + 20 * s},${top + 40 * s} l0,${70 * s}" stroke="#e8e8e8" stroke-width="${5 * s}"/>`;
  }
  if (o.curls) {
    // тёмные волнистые волосы с пробором
    front += `<path d="M${x - hr * 0.98},${headY - 6 * hs} Q${x - hr * 1.08},${headY - hr * 1.2} ${x - hr * 0.1},${headY - hr * 1.18} Q${x + hr * 1.05},${headY - hr * 1.15} ${x + hr * 0.98},${headY - 6 * hs} Q${x + hr * 0.86},${headY - hr * 0.62} ${x + hr * 0.3},${headY - hr * 0.66} Q${x - hr * 0.05},${headY - hr * 0.5} ${x - hr * 0.35},${headY - hr * 0.68} Q${x - hr * 0.8},${headY - hr * 0.6} ${x - hr * 0.98},${headY - 6 * hs} Z" fill="${V(o.hair, 0.2, 0.15)}"/>`;
    front += [-0.6, -0.2, 0.25, 0.6].map((k) => `<path d="M${x + k * hr},${headY - hr * 1.1} q${8 * hs},${18 * hs} ${-4 * hs},${34 * hs}" stroke="${shade(o.hair, 0.3)}" stroke-width="${4 * hs}" fill="none" opacity="0.6"/>`).join('');
    // лёгкая щетина
    front += `<path d="M${x - hr * 0.84},${headY + 12 * hs} Q${x - hr * 0.8},${headY + hr * 1.12} ${x},${headY + hr * 1.12} Q${x + hr * 0.8},${headY + hr * 1.12} ${x + hr * 0.84},${headY + 12 * hs} Q${x + hr * 0.6},${headY + hr * 0.55} ${x},${headY + hr * 0.6} Q${x - hr * 0.6},${headY + hr * 0.55} ${x - hr * 0.84},${headY + 12 * hs} Z" fill="#3a2e28" opacity="0.18"/>`;
  }
  if (o.bob) {
    // каре с ровной чёлкой
    front += `<path d="M${x - hr * 1.1},${headY + hr * 0.75} Q${x - hr * 1.25},${headY - hr * 1.3} ${x},${headY - hr * 1.18} Q${x + hr * 1.25},${headY - hr * 1.3} ${x + hr * 1.1},${headY + hr * 0.75} L${x + hr * 0.78},${headY + hr * 0.75} L${x + hr * 0.8},${headY - hr * 0.1} L${x + hr * 0.82},${headY - hr * 0.42} L${x - hr * 0.82},${headY - hr * 0.42} L${x - hr * 0.8},${headY - hr * 0.1} L${x - hr * 0.78},${headY + hr * 0.75} Z" fill="${V(o.hair, 0.2, 0.18)}"/>`;
  }
  if (o.bun) {
    front += `<path d="M${x - hr * 0.97},${headY - 4 * hs} Q${x - hr * 1.0},${headY - hr * 1.16} ${x},${headY - hr * 1.1} Q${x + hr * 1.0},${headY - hr * 1.16} ${x + hr * 0.97},${headY - 4 * hs} Q${x + hr * 0.7},${headY - hr * 0.6} ${x},${headY - hr * 0.62} Q${x - hr * 0.7},${headY - hr * 0.6} ${x - hr * 0.97},${headY - 4 * hs} Z" fill="${V(o.hair, 0.25, 0.1)}"/><circle cx="${x + hr * 0.2}" cy="${headY - hr * 1.25}" r="${hr * 0.42}" fill="${V(o.hair, 0.25, 0.1)}"/>`;
  }
  if (o.bruise) {
    // синяк у левого глаза, ссадина и кровь из носа
    front += `<ellipse cx="${x + 36 * hs}" cy="${ey + 6 * hs}" rx="${30 * hs}" ry="${24 * hs}" fill="#6a3a7a" opacity="0.45"/><path d="M${x - 66 * hs},${headY - hr * 0.42} l${24 * hs},${10 * hs}" stroke="#a02a24" stroke-width="${5 * hs}" stroke-linecap="round"/>`;
    front += `<path d="M${x + 6 * hs},${ey + 36 * hs} q${3 * hs},${10 * hs} ${-2 * hs},${18 * hs}" stroke="#a02020" stroke-width="${6 * hs}" fill="none" stroke-linecap="round"/>`;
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
const nick = (x, y, s, o = {}) => figure(x, y, s, { ...NICK, ...o });
const nickTee = (x, y, s, o = {}) => figure(x, y, s, { ...NICK_TEE, ...o });
const pia = (x, y, s, o = {}) => figure(x, y, s, { ...PIA, ...o });
const sophie = (x, y, s, o = {}) => figure(x, y, s, { ...SOPHIE, ...o });
const roshan = (x, y, s, o = {}) => figure(x, y, s, { ...ROSHAN, ...o });
const mom = (x, y, s, o = {}) => figure(x, y, s, { ...MOM, ...o });
const girl = (x, y, s, o = {}) => figure(x, y, s, { ...GIRL, ...o });
// рука к лицу (ужас): рукав от плеча к подбородку + кисть
function handToMouth(x, y, s, o, side = 1) {
  const { top, ey, hs } = geo(x, y, s, o);
  const sx = x + side * 108 * s, sy = top + 40 * s, hx = x + side * 26 * hs, hy = ey + 64 * hs;
  return `<path d="M${sx},${sy} Q${x + side * 150 * s},${sy + 150 * s} ${hx},${hy}" stroke="${shade(o.shirt, 0.1)}" stroke-width="${50 * s}" fill="none" stroke-linecap="round"/><ellipse cx="${hx}" cy="${hy}" rx="${26 * s}" ry="${30 * s}" fill="${R(o.skin)}"/>`;
}

// ---------- реквизит ----------
// табличка из картона с надписью маркером
function sign(x, y, w, h, lines, rot = 0, blur = false) {
  const fs = h / (lines.length + 0.9);
  const txt = blur
    ? lines.map((l, i) => `<rect x="${x - w * 0.36}" y="${y - h / 2 + fs * (i + 0.45)}" width="${w * (0.72 - (i % 2) * 0.15)}" height="${fs * 0.55}" rx="${fs * 0.2}" fill="#1a1a1a" opacity="0.85"/>`).join('')
    : lines.map((l, i) => `<text x="${x}" y="${y - h / 2 + fs * (i + 1.15)}" font-family="Cav, 'Comic Sans MS', cursive" font-weight="700" font-size="${fs * 0.95}" fill="#15151a" text-anchor="middle">${l}</text>`).join('');
  return `<g transform="rotate(${rot} ${x} ${y})" filter="url(#soft)"><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" fill="${V('#f6f4ee', 0.05, 0.12)}"/>${txt}</g>`;
}
// Ник на стуле перед чёрным полиэтиленом с табличкой (общий для сцен 2 и 4)
function hostageRoom(t, cx, base, s, signLines, blur = false, lift = 1) {
  reseed(3);
  let o = `<rect width="1080" height="1920" fill="#0b0d10"/>`;
  // складки полиэтилена
  for (let i = 0; i < 16; i++) { const x = i * 72 + rnd() * 30; o += `<path d="M${x},0 Q${x + 40 + rnd() * 30},${700} ${x + rnd() * 50 - 20},${base}" stroke="#2a3036" stroke-width="${6 + rnd() * 18}" fill="none" opacity="${0.3 + rnd() * 0.4}"/>`; }
  for (let i = 0; i < 9; i++) { const y = 200 + i * 150 + rnd() * 60; o += `<path d="M0,${y} Q540,${y + rnd() * 80 - 40} 1080,${y + rnd() * 60}" stroke="#3a424a" stroke-width="3" fill="none" opacity="0.35"/>`; }
  o += glow(cx, base - 520 * s, 620 * s, '#c8dcff', 0.22);
  o += `<rect x="0" y="${base}" width="1080" height="${1920 - base}" fill="${V('#2a2c30', 0.1, 0.4)}"/>`;
  // стул
  o += `<rect x="${cx - 110 * s}" y="${base - 360 * s}" width="${220 * s}" height="${20 * s}" fill="#4a4a50"/>` + [-1, 1].map((d) => `<rect x="${cx + d * 100 * s - 8 * s}" y="${base - 360 * s}" width="${16 * s}" height="${360 * s}" fill="#3a3a40"/>`).join('');
  const o2 = { pose: 'sit', sitLegs: true, shin: 230, arms: 'hold', blink: blink(t, 0.4), frown: 0.55, worried: true };
  o += shadow(cx, base, 220 * s, 0.5) + nickTee(cx, base - 340 * s, s, o2);
  // табличка в руках: поднимается
  const { sy } = geo(cx, base - 340 * s, s, o2);
  const sw = 560 * s, shh = 330 * s, syy = sy + lerp(230, 150, lift) * s;
  o += sign(cx, syy, sw, shh, signLines, wave(t, 0.4) * 1.2, blur);
  o += [-1, 1].map((d) => `<circle cx="${cx + d * (sw / 2 - 18 * s)}" cy="${syy + wave(t, 0.4) * d * 4}" r="${28 * s}" fill="${R(NICK.skin)}" filter="url(#soft)"/>`).join('');
  return o;
}
// интерфейс видео вокруг кадра: «LIVE», счётчик, лайки
function videoUI(t, views, y0 = 1420, hearts = true) {
  let o = `<rect x="70" y="${y0}" width="940" height="8" rx="4" fill="#fff" opacity="0.25"/><rect x="70" y="${y0}" width="${940 * clamp(views / 5e6)}" height="8" rx="4" fill="${RED}"/>`;
  o += `<text x="70" y="${y0 + 70}" font-family="Manrope, Arial, sans-serif" font-weight="800" font-size="50" fill="#fff">👁 ${fmt(views)}</text>`;
  if (hearts) { reseed(21); for (let i = 0; i < 12; i++) { const ph = rnd(), sp = 0.6 + rnd() * 0.4, k = (t * sp * 0.5 + ph) % 1; const x = 840 + wave(t, 0.8, i) * 30 + rnd() * 60, y = y0 - k * 560; o += `<text x="${x}" y="${y}" font-size="${44 + rnd() * 24}" opacity="${(1 - k) * 0.9}">${['❤️', '👍', '😱', '💔'][i % 4]}</text>`; } }
  return o;
}
const fmt = (n) => Math.floor(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
// стилизованный портрет Ника для листовок/фото на доске
function nickMini(x, y, s) { return `<g>${nickTee(x, y, s, { jacket: false, bruise: false, shirt: '#2a3550', frown: 0.1, smile: true, beard: false })}</g>`; }
// гирлянда
function lights(y0, t, x0 = -40, x1 = 1120, sag = 80) {
  let o = `<path d="M${x0},${y0} Q${(x0 + x1) / 2},${y0 + sag * 2} ${x1},${y0}" stroke="#2a2018" stroke-width="3" fill="none"/>`;
  for (let i = 0; i <= 14; i++) { const k = i / 14, x = lerp(x0, x1, k), y = y0 + sag * 4 * k * (1 - k); const tw = 0.75 + 0.25 * wave(t, 0.6, i * 1.7); o += glow(x, y + 14, 46, '#ffd48a', 0.5 * tw) + `<circle cx="${x}" cy="${y + 14}" r="9" fill="#fff2c8" opacity="${tw}"/>`; }
  return o;
}
// крупная кисть с вытянутым указательным пальцем (вид сверху)
function fingerHand(x, y, s, skin = '#e8bfa0', sleeve = '#3a4a5e') {
  return `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#soft)">
    <path d="M-150,420 L-120,140 L120,140 L150,420 Z" fill="${V(sleeve, 0.2, 0.3)}"/><rect x="-128" y="120" width="256" height="40" rx="14" fill="${shade(sleeve, -0.2)}"/>
    <path d="M-110,130 Q-130,10 -80,-30 L80,-30 Q130,10 110,130 Z" fill="${V(skin, 0.25, 0.25)}"/>
    ${[-70, -25, 20].map((dx, i) => `<rect x="${dx + 20}" y="${-40 + i * 4}" width="44" height="70" rx="22" fill="${shade(skin, -0.06)}"/>`).join('')}
    <rect x="-58" y="-250" width="52" height="250" rx="26" fill="${V(skin, 0.3, 0.2)}"/><ellipse cx="-32" cy="-228" rx="16" ry="20" fill="#f6dcc8" opacity="0.8"/>
    <path d="M-110,60 Q-170,20 -150,-30 Q-130,-40 -100,0 Z" fill="${shade(skin, -0.04)}"/></g>`;
}
// автобусное окно с ночным городом (огни уезжают влево)
function busWindow(t, x0, y0, w, h) {
  reseed(7);
  let o = `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="${grad([[0, '#0a1424'], [1, '#14223a']])}"/>`;
  for (let i = 0; i < 26; i++) { const sp = 260 + rnd() * 420, x = ((rnd() * 1600 - t * sp) % 1600 + 1600) % 1600 - 200, y = y0 + 60 + rnd() * (h - 120), r = 10 + rnd() * 34; o += glow(x0 + x, y, r * 2.5, ['#ffcc7a', '#7ac8ff', '#ff7a8a', '#fff'][i % 4], 0.5); }
  // фонари проходят полосами
  const k = (t * 0.9) % 1; o += `<rect x="${x0 + w - k * (w + 300)}" y="${y0}" width="140" height="${h}" fill="${grad([[0, '#ffd48a', 0], [0.5, '#ffd48a', 0.18], [1, '#ffd48a', 0]], false)}"/>`;
  return o;
}

const shots = {
  // 1. Ночной автобус. Слои: окно с огнями (y 240–1180) → поручни → пассажиры сзади в свете телефонов (силуэты) →
  //    девушка крупно по центру (голова y≈980), телефон в руках у груди (y≈1530) светит ей в лицо.
  //    С t=0 наезд камеры; на «вирусного» (3.2) глаза распахиваются, она наклоняется к экрану; в конце свет экрана заливает кадр.
  bus(t, T) {
    const k = io(t / T), wide = t > D + 3.1, flash = io((t - (T - 0.7)) / 0.7);
    const lean = wide ? lerp(0, -4, io((t - D - 3.1) / 0.6)) : 0;
    const go = { arms: 'hold', blink: !wide && blink(t, 0.6), squint: !wide, frown: wide ? -0.35 : 0.1, worried: wide, lookUp: -0.4, lean };
    const pulse = 0.85 + 0.15 * wave(t, 1.6);
    return {
      cam: { z: lerp(1.0, 1.22, k), y: lerp(0, -120, k) },
      els: [
        `<rect width="1080" height="1920" fill="#06080e"/>`,
        busWindow(t, 0, 240, 1080, 940),
        `<rect x="0" y="1180" width="1080" height="80" fill="${V('#2a3040', 0.2, 0.3)}"/><rect x="0" y="220" width="1080" height="26" fill="#1a1e28"/>`,
        // поручни
        `<rect x="140" y="240" width="18" height="1400" fill="${V('#c8a83a', 0.3, 0.3)}"/><rect x="930" y="240" width="18" height="1400" fill="${V('#c8a83a', 0.3, 0.3)}"/>`,
        // пассажиры сзади в свете телефонов
        ...[[250, 1420, 0.62], [820, 1440, 0.6]].map(([x, y, s], i) => person(x, y, s, { shirt: '#1a1e26', beard: false, sil: silFilter('#121620') }) + glow(x, y - 330 * s * 2.2, 90, SCREEN, 0.35 + 0.1 * wave(t, 1.1, i))),
        // спинка сиденья
        `<rect x="200" y="1450" width="680" height="470" rx="60" fill="${V('#2c3a5a', 0.15, 0.4)}"/>${[...Array(9)].map((_, i) => `<rect x="${230 + i * 70}" y="1480" width="40" height="420" rx="16" fill="#344468" opacity="0.5"/>`).join('')}`,
        girl(540, 2270, 2.05, go),
        // телефон (спина) и свечение на лице
        `<g transform="rotate(${lean} 540 2270)"><rect x="470" y="1470" width="140" height="250" rx="22" fill="#14161c"/><circle cx="510" cy="1510" r="14" fill="#2a2e38"/></g>`,
        glow(540, 1150, 520, SCREEN, 0.28 * pulse) + `<rect width="1080" height="1920" fill="${SCREEN}" opacity="0.06" style="mix-blend-mode:screen"/>`,
        grade('#2a5aa0', 0.25),
        topShade(760, 0.55),
        `<rect width="1080" height="1920" fill="#dff6ff" opacity="${flash * 0.85}"/>`,
      ],
    };
  },

  // 2. Во весь кадр — экран телефона: Ник на стуле перед полиэтиленом, в синяках, табличка «НА 5 МЛН ПРОСМОТРОВ Я УМРУ».
  //    Под видео — красная полоса и счётчик, бегущий вверх; лайки всплывают справа. На «умру» — красная вспышка по краям.
  video(t, T) {
    const k = io(t / T), views = lerp(1_180_000, 1_460_000, t / T);
    const red = clamp(1 - Math.abs(t - D - 4.0) / 0.5);
    const intro = 1 - io(t / 0.4);
    return {
      cam: { z: lerp(1.0, 1.1, k), y: lerp(0, 40, k) },
      els: [
        hostageRoom(t, 540, 1500, 1.15, ['НА 5 МЛН', 'ПРОСМОТРОВ', 'Я УМРУ']),
        `<rect width="1080" height="1920" fill="${grad([[0, '#000', 0], [0.7, '#000', 0], [1, '#000', 0.85]])}"/>`,
        // плашка LIVE вверху справа под зоной текста
        `<rect x="760" y="760" width="200" height="66" rx="12" fill="${RED}"/><circle cx="800" cy="793" r="12" fill="#fff" opacity="${(t % 1) < 0.6 ? 1 : 0.3}"/><text x="824" y="808" font-family="Manrope, Arial, sans-serif" font-weight="800" font-size="40" fill="#fff">LIVE</text>`,
        videoUI(t, views, 1580),
        grade('#3a6aa0', 0.25),
        topShade(720, 0.5),
        `<rect width="1080" height="1920" fill="none" stroke="${RED}" stroke-width="${60 * red}" opacity="${0.6 * red}"/>`,
        `<rect width="1080" height="1920" fill="#dff6ff" opacity="${intro * 0.85}"/>`,
      ],
    };
  },

  // 3. Вечер накануне, задний двор: дом с тёплыми окнами (фон), гирлянда, стол с тортом и мамой (дальний план, y≈1330),
  //    Пиа слева (x 250) и Ник справа (x 820) на траве (низ y 1700). На «Ник Брюэр» по центру выпрыгивает фото Ника (y≈1050)
  //    и уходит к «поругался» (2.8), тогда Пиа тычет пальцем, Ник разводит руками.
  party(t, T) {
    const k = io(t / T), fight = t > D + 2.75, fk = io((t - D - 2.75) / 0.4);
    return {
      cam: { z: lerp(1.04, 1.12, k), x: lerp(20, -20, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#1a1830'], [0.45, '#3a2a48'], [0.7, '#5a3a40']])}"/>`,
        // дом
        `<rect x="-40" y="560" width="1160" height="780" fill="${V('#4a4a5a', 0.1, 0.35)}"/><path d="M-60,560 L540,330 L1140,560 Z" fill="${V('#2a2a36', 0.15, 0.3)}"/>`,
        ...[[80, 760], [380, 760], [760, 760]].map(([x, y]) => `<rect x="${x}" y="${y}" width="200" height="240" fill="#ffd48a"/>${glow(x + 100, y + 120, 220, '#ffcc7a', 0.35)}<rect x="${x + 97}" y="${y}" width="6" height="240" fill="#5a4a3a"/><rect x="${x}" y="${y + 117}" width="200" height="6" fill="#5a4a3a"/>`),
        // забор и кусты
        `<rect x="-40" y="1180" width="1160" height="170" fill="${V('#6a5040', 0.15, 0.35)}"/>${[...Array(24)].map((_, i) => `<rect x="${i * 48 - 20}" y="1170" width="40" height="180" fill="#7a5a46" opacity="0.6"/>`).join('')}`,
        ...[[-20, 1320, 160], [1100, 1300, 170], [300, 1350, 110]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${R('#2a4a34', 0.2, 0.3)}"/>`),
        lights(250, t),
        // трава
        `<rect x="0" y="1340" width="1080" height="580" fill="${V('#2e4a30', 0.1, 0.4)}"/>`,
        // стол, торт, мама (дальний план)
        shadow(540, 1400, 200, 0.3),
        `<rect x="420" y="1180" width="120" height="200" rx="10" fill="#6a5040"/><rect x="418" y="1430" width="124" height="14" fill="#5a4030"/><rect x="424" y="1440" width="10" height="96" fill="#4a3426"/><rect x="526" y="1440" width="10" height="96" fill="#4a3426"/>`,
        mom(480, 1440, 0.55, { pose: 'sit', sitLegs: true, shin: 140, arms: 'table', blink: blink(t, 1.1), look: fight ? -0.8 : 0, worried: fight }),
        `<path d="M330,1300 L750,1300 L760,1420 L320,1420 Z" fill="${V('#f2eee6', 0.05, 0.25)}"/>${[0,1,2,3,4,5,6].map((i) => `<path d="M${340 + i * 62},1310 l-4,108" stroke="#d8d0c4" stroke-width="3"/>`).join('')}`,
        `<rect x="560" y="1238" width="130" height="62" rx="8" fill="${V('#f6e8f0', 0.1, 0.2)}"/><rect x="560" y="1262" width="130" height="10" fill="#e87a9a"/>` + [0, 1, 2, 3].map((i) => `<rect x="${578 + i * 28}" y="1206" width="6" height="32" fill="#8ac8ff"/>${glow(581 + i * 28, 1200, 22, '#ffd48a', 0.9)}<ellipse cx="${581 + i * 28}" cy="${1198 + wave(t, 2, i) * 2}" rx="5" ry="9" fill="#ffe08a"/>`).join(''),
        // Пиа и Ник
        shadow(250, 1740, 170, 0.4), shadow(830, 1740, 170, 0.4),
        pia(250, 1740, 1.1, { arms: fight ? 'point' : 'down', look: 0.8, blink: blink(t, 0.2), frown: fight ? 0.75 : 0.4, lean: fight ? 4 * fk : 0 }),
        nick(830, 1740, 1.12, { arms: fight ? 'pull' : 'down', look: -0.8, blink: blink(t, 1.4), smile: !fight, frown: fight ? 0.5 : 0.1, worried: fight, lean: fight ? -3 * fk : 0 }),
        `<defs>${STICKER_FILTER}</defs>`,
        sticker({ k: 'nick', x: 545, y: 1000, w: 470, h: 450, at: D + 0.3, out: D + 2.6, tilt: -3 }, t),
        // пасхалка: табличка на калитке
        `<rect x="930" y="1210" width="120" height="44" rx="6" fill="#efe6d0" opacity="0.8"/><text x="990" y="1239" font-family="Caveat, cursive" font-size="20" fill="#5a4030" text-anchor="middle" opacity="0.8">kinoplot.film</text>`,
        grade('#ffb070', 0.18),
        topShade(700, 0.45),
      ],
    };
  },

  // 4. План А (0–2.5): гостиная ночью, Софи (x 380) и Пиа (x 700) на диване (сиденье y≈1500), в синем свете экрана, руки у рта.
  //    План Б (2.5–конец, растворение): экран ноутбука крупно — Ник поднимает вторую табличку, текст закрыт полосами.
  family(t, T) {
    const cut = D + 2.2, b = io((t - cut) / 0.45);
    const fl = 0.8 + 0.2 * wave(t, 2.4) * wave(t, 0.7);
    const so = { pose: 'sit', sitLegs: true, shin: 200, arms: 'down', hideArm: 1, frown: -0.45, worried: true, blink: blink(t, 0.3) };
    const po = { pose: 'sit', sitLegs: true, shin: 200, arms: 'down', hideArm: -1, frown: -0.45, worried: true, blink: blink(t, 1.7), look: -0.3 };
    const A = [
      `<rect width="1080" height="1920" fill="#0a0e18"/>`,
      // стена, картины, торшер
      `<rect x="0" y="240" width="1080" height="1160" fill="${V('#1a2236', 0.05, 0.3)}"/>`,
      `<rect x="160" y="800" width="230" height="170" fill="#2a2e3a"/><rect x="172" y="812" width="206" height="146" fill="#3a4a5e"/><rect x="700" y="760" width="180" height="230" fill="#2a2e3a"/><rect x="712" y="772" width="156" height="206" fill="#4a3a4e"/>`,
      `<rect x="960" y="900" width="10" height="560" fill="#2a2a30"/><path d="M910,900 L1020,900 L990,820 L940,820 Z" fill="#3a3640"/>`,
      `<rect x="0" y="1400" width="1080" height="520" fill="${V('#141824', 0.1, 0.4)}"/>`,
      // диван (спинка и сиденье — позади героинь; сиденье y 1500)
      `<rect x="60" y="1060" width="960" height="380" rx="50" fill="${V('#3a4458', 0.15, 0.4)}"/><rect x="60" y="1440" width="960" height="90" rx="30" fill="${V('#46526a', 0.2, 0.35)}"/>`,
      `<rect x="20" y="1200" width="100" height="360" rx="40" fill="${V('#323c50', 0.2, 0.3)}"/><rect x="960" y="1200" width="100" height="360" rx="40" fill="${V('#323c50', 0.2, 0.3)}"/>`,
      sophie(370, 1500, 1.12, so), handToMouth(370, 1500, 1.12, { ...SOPHIE, ...so }, 1),
      pia(710, 1500, 1.12, po), handToMouth(710, 1500, 1.12, { ...PIA, ...po }, -1),
      // журнальный столик и ноутбук спиной к нам
      `<rect x="200" y="1800" width="680" height="30" fill="#2a2420"/><path d="M420,1800 L660,1800 L640,1640 L440,1640 Z" fill="${V('#4a4e58', 0.2, 0.2)}"/><circle cx="540" cy="1720" r="18" fill="#6a6e78"/>`,
      glow(540, 1300, 560, SCREEN, 0.32 * fl),
      grade('#2a5ab0', 0.35),
      topShade(760, 0.5),
    ];
    const Bv = [
      `<g transform="translate(540 1040) scale(${lerp(0.92, 1, io((t - cut) / 2.5))}) translate(-540 -1040)">`,
      hostageRoom(t, 540, 1500, 1.1, ['', '', ''], true, io((t - D - 2.2) / 0.6)),
      `<rect x="0" y="0" width="1080" height="1920" fill="${grad([[0, '#000', 0], [0.75, '#000', 0], [1, '#000', 0.9]])}"/>`,
      videoUI(t, lerp(2_100_000, 2_350_000, t / T), 1580, false),
      `</g>`,
      grade('#3a6aa0', 0.25),
      topShade(720, 0.5),
    ];
    return {
      cam: { z: lerp(1.0, 1.08, io(t / T)) },
      els: [...A, `<g opacity="${b}">${Bv.join('')}</g>`],
    };
  },

  // 5. План А (0–2.9): участок. Доска с картой и фото Ника (x 560–1000, y 780–1280), Рошан слева (x 330) показывает на фото,
  //    на «угроза» поворачивает голову к нам. План Б (2.9–конец): огромный счётчик (y≈1050) бежит вверх,
  //    вокруг всплывают комментарии (сердца / «ФЕЙК?» / пальцы вниз) — на «жалеть» их становится больше.
  police(t, T) {
    const cut = D + 2.8, b = io((t - cut) / 0.45);
    const ro = { arms: t > D + 0.4 ? 'point' : 'down', look: t > D + 1.3 ? 0 : 0.9, blink: blink(t, 0.9) };
    const A = [
      `<rect width="1080" height="1920" fill="${V('#3a4a48', 0.05, 0.35)}"/>`,
      ...[0, 1, 2].map((i) => `<rect x="${120 + i * 320}" y="250" width="220" height="16" rx="5" fill="#e8fff0"/>${glow(230 + i * 320, 258, 220, '#e8fff0', 0.25)}`),
      // жалюзи
      `<rect x="40" y="760" width="250" height="360" fill="#9ab0b0"/>${[...Array(14)].map((_, i) => `<rect x="40" y="${770 + i * 25}" width="250" height="10" fill="#6a7a7a"/>`).join('')}`,
      // доска
      `<rect x="520" y="740" width="520" height="580" fill="#f0f2ee"/><rect x="510" y="730" width="540" height="600" fill="none" stroke="#7a7e80" stroke-width="12"/>`,
      `<rect x="560" y="780" width="300" height="230" fill="#cfe0d8"/>${[...Array(7)].map((_, i) => `<path d="M${560 + i * 45},780 l${20 - i * 3},230" stroke="#e88a8a" stroke-width="4"/>`).join('')}<path d="M560,900 Q700,860 860,940" stroke="#5aa0e0" stroke-width="10" fill="none"/>`,
      `<rect x="880" y="790" width="130" height="160" fill="#fff"/><g>${nickMini(945, 950, 0.26)}</g><circle cx="945" cy="790" r="9" fill="${RED}"/>`,
      `<path d="M945,795 L720,900 M945,795 L900,1100" stroke="${RED}" stroke-width="4"/><rect x="840" y="1060" width="140" height="100" fill="#fff6c0" transform="rotate(4 910 1110)"/><text x="910" y="1120" font-family="Cav, cursive" font-size="34" fill="#2a2a2a" text-anchor="middle" transform="rotate(4 910 1110)">5 000 000?</text>`,
      `<rect x="0" y="1460" width="1080" height="460" fill="${V('#4a524e', 0.1, 0.4)}"/>`,
      shadow(330, 1720, 160, 0.35),
      roshan(330, 1720, 1.0, ro),
      // стол с монитором на переднем плане справа
      `<rect x="600" y="1560" width="500" height="40" fill="#5a5448"/><rect x="760" y="1380" width="260" height="180" rx="8" fill="#1a1c20"/><rect x="772" y="1392" width="236" height="150" fill="#3a6a8a"/><rect x="880" y="1540" width="20" height="24" fill="#2a2a2e"/>`,
      grade('#6a9a90', 0.22),
      topShade(720, 0.5),
    ];
    // комментарии
    reseed(31);
    const msgs = ['❤️ держись!', 'ФЕЙК?', '👎👎👎', 'он заслужил', 'помогите ему', '😱'];
    const more = clamp((t - D - 5.3) / 0.8);
    let bubbles = '';
    msgs.forEach((m, i) => {
      const at = cut + 0.25 + i * 0.35 * (1 - 0.4 * more), dt = t - at; if (dt < 0) return;
      const x = [270, 830, 240, 790, 300, 860][i], y = [790, 860, 1310, 1320, 1450, 1450][i] - dt * 10, bw = [...m].length * 24 + 90;
      const p = dt < 0.25 ? lerp(0.3, 1, dt / 0.25) : 1, good = i % 2 === 0;
      bubbles += `<g transform="translate(${x} ${y}) scale(${p})" opacity="${clamp(dt / 0.15)}"><rect x="${-bw / 2}" y="-46" width="${bw}" height="92" rx="46" fill="${good ? '#ffffff' : '#2a2e3a'}" opacity="0.92"/><text y="16" font-family="Manrope, Arial, sans-serif" font-weight="800" font-size="40" fill="${good ? '#14161c' : '#fff'}" text-anchor="middle">${m}</text></g>`;
    });
    const views = lerp(2_600_000, 3_900_000, io((t - cut) / (T - cut)));
    const Bv = [
      `<rect width="1080" height="1920" fill="${grad([[0, '#050810'], [1, '#0c1a2a']])}"/>`,
      glow(540, 1050, 600, SCREEN, 0.25),
      `<text x="540" y="1000" font-family="Manrope, Arial, sans-serif" font-weight="700" font-size="54" fill="#9ad8f0" text-anchor="middle" letter-spacing="8">ПРОСМОТРЫ</text>`,
      `<text x="540" y="1150" font-family="Manrope, Arial, sans-serif" font-weight="800" font-size="150" fill="#fff" text-anchor="middle">${fmt(views)}</text>`,
      `<rect x="140" y="1200" width="800" height="14" rx="7" fill="#fff" opacity="0.2"/><rect x="140" y="1200" width="${800 * views / 5e6}" height="14" rx="7" fill="${RED}"/>`,
      bubbles,
      topShade(720, 0.5),
    ];
    return {
      cam: { z: lerp(1.0, 1.06, io(t / T)), x: lerp(15, -15, io(t / T)) },
      els: [...A, `<g opacity="${b}">${Bv.join('')}</g>`],
    };
  },

  // 6. Стена листовок «ПРОПАЛ» с портретами Ника (панорама вправо, параллакс: дальний ряд медленнее).
  //    На «сестры» (2.73), «жены» (3.33), «следователя» (3.87) выпрыгивают фото Пии, Софи, Рошана в ряд (y≈1130, вне зоны текста).
  posters(t, T) {
    const pan = lerp(0, -160, io(t / T));
    reseed(13);
    let wall = `<rect width="1080" height="1920" fill="${V('#5a4a40', 0.1, 0.4)}"/>`;
    for (let i = 0; i < 70; i++) wall += `<rect x="${(i % 10) * 130 - 60 + rnd() * 20}" y="${Math.floor(i / 10) * 250 + 200 + rnd() * 20}" width="128" height="38" fill="#6a5848" opacity="0.4"/>`;
    let far = '', near = '';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
      const x = c * 250 + (r % 2) * 120 - 40, y = 740 + r * 330, rot = (rnd() - 0.5) * 8;
      const f = `<g transform="rotate(${rot} ${x + 90} ${y + 130})"><rect x="${x}" y="${y}" width="180" height="250" fill="${V('#f2efe4', 0.05, 0.15)}"/><text x="${x + 90}" y="${y + 40}" font-family="Oswald, Arial Narrow, sans-serif" font-weight="700" font-size="34" fill="${RED}" text-anchor="middle">ПРОПАЛ</text><rect x="${x + 30}" y="${y + 54}" width="120" height="130" fill="#d8dce0"/>${nickMini(x + 90, y + 184, 0.2)}<rect x="${x + 24}" y="${y + 200}" width="132" height="8" fill="#888"/><rect x="${x + 40}" y="${y + 218}" width="100" height="8" fill="#888"/>${r === 2 && c === 1 ? `<text x="${x + 90}" y="${y + 242}" font-family="'PT Mono', monospace" font-size="15" fill="#555" text-anchor="middle">kinoplot.film</text>` : ''}<circle cx="${x + 90}" cy="${y + 8}" r="7" fill="#c8a040"/></g>`;
      if (r === 1) far += f; else near += f;
    }
    return {
      cam: { z: 1.04 },
      els: [
        `<g transform="translate(${pan * 0.5} 0)">${wall}</g>`,
        `<g transform="translate(${pan * 0.8} 0)">${far}</g>`,
        `<g transform="translate(${pan} 0)">${near}</g>`,
        `<rect width="1080" height="1920" fill="#000" opacity="${0.35 * io((t - D - 2.5) / 0.5)}"/>`,
        `<defs>${STICKER_FILTER}</defs>`,
        sticker({ k: 'pia', x: 230, y: 1000, w: 330, h: 380, at: D + 2.7, tilt: -5 }, t, 0),
        sticker({ k: 'sophie', x: 540, y: 1300, w: 320, h: 380, at: D + 3.3, tilt: 3 }, t, 1),
        sticker({ k: 'roshan', x: 840, y: 1010, w: 290, h: 380, at: D + 3.85, tilt: -2 }, t, 2),
        grade('#3a5a8a', 0.25),
        topShade(720, 0.5),
      ],
    };
  },

  // 7. Сверхкрупно экран телефона: счётчик «4 9xx xxx» щёлкает к 5 000 000, полоска почти полная, пульс красным;
  //    в стекле — отражение лица зрителя (полупрозрачный силуэт).
  counter(t, T) {
    const k = io(t / T), views = lerp(4_912_000, 4_998_700, Math.pow(t / T, 0.7));
    const beat = Math.pow(Math.abs(Math.sin(t * Math.PI * 1.3)), 6);
    return {
      cam: { z: lerp(1.0, 1.18, k), y: lerp(0, 60, k) },
      els: [
        `<rect width="1080" height="1920" fill="#04060a"/>`,
        // корпус телефона по краям
        `<rect x="-60" y="200" width="1200" height="1700" rx="120" fill="#0e1016"/><rect x="0" y="250" width="1080" height="1600" rx="80" fill="${grad([[0, '#06101c'], [1, '#0a1828']])}"/>`,
        glow(540, 1080, 620, RED, 0.18 + 0.2 * beat),
        `<text x="540" y="960" font-family="Manrope, Arial, sans-serif" font-weight="700" font-size="52" fill="#9ad8f0" text-anchor="middle" letter-spacing="8">👁 ПРОСМОТРЫ</text>`,
        `<text x="540" y="1130" font-family="Manrope, Arial, sans-serif" font-weight="800" font-size="160" fill="#fff" text-anchor="middle">${fmt(views)}</text>`,
        `<rect x="120" y="1200" width="840" height="20" rx="10" fill="#fff" opacity="0.18"/><rect x="120" y="1200" width="${840 * views / 5e6}" height="20" rx="10" fill="${RED}"/>${glow(120 + 840 * views / 5e6, 1210, 60, RED, 0.8)}`,
        `<text x="960" y="1290" font-family="Manrope, Arial, sans-serif" font-weight="800" font-size="44" fill="${RED}" text-anchor="end">5 000 000</text>`,
        `<rect width="1080" height="1920" fill="none" stroke="${RED}" stroke-width="40" opacity="${0.35 * beat}"/>`,
        topShade(720, 0.45),
      ],
    };
  },

  // 8. Вид сверху: тёмное одеяло, на нём светящийся телефон (y 1050–1500) с превью видео и кнопкой ▶;
  //    рука снизу медленно опускается к кнопке и замирает в сантиметре от неё (к «убить»).
  finger(t, T) {
    const k = io(t / (T * 0.85));
    const fy = lerp(2250, 1580, k), fx = lerp(640, 572, k);
    const pulse = 0.85 + 0.15 * wave(t, 1.2);
    return {
      cam: { z: lerp(1.0, 1.1, io(t / T)), y: lerp(0, 40, io(t / T)) },
      els: [
        `<rect width="1080" height="1920" fill="#06070c"/>`,
        // складки одеяла
        ...[...Array(8)].map((_, i) => `<path d="M-40,${300 + i * 210} Q540,${260 + i * 210 + (i % 2 ? 60 : -40)} 1120,${320 + i * 210}" stroke="#12141e" stroke-width="40" fill="none"/>`),
        glow(540, 1250, 520, SCREEN, 0.3 * pulse),
        // телефон
        `<g transform="rotate(-6 540 1250)"><rect x="330" y="860" width="420" height="800" rx="50" fill="#0c0d12"/><rect x="346" y="876" width="388" height="768" rx="38" fill="#0e1622"/>`,
        `<g transform="translate(346 980) scale(0.36)">${hostageRoom(t, 540, 1360, 1.0, ['', '', ''], true)}</g>`,
        `<rect x="346" y="876" width="388" height="104" fill="#0e1622"/><rect x="346" y="1670" width="0" height="0"/>`,
        `<rect x="346" y="1330" width="388" height="314" fill="#0e1622"/><text x="370" y="1390" font-family="Manrope, Arial, sans-serif" font-weight="800" font-size="30" fill="#fff">👁 4 999 812</text><rect x="370" y="1420" width="330" height="10" rx="5" fill="#fff" opacity="0.2"/><rect x="370" y="1420" width="329" height="10" rx="5" fill="${RED}"/>`,
        `<circle cx="540" cy="1160" r="74" fill="#fff" opacity="0.92"/><path d="M515,1120 L515,1200 L585,1160 Z" fill="#14161c"/></g>`,
        fingerHand(fx, fy, 1.05),
        grade('#2a5aa0', 0.25),
        topShade(760, 0.55),
      ],
    };
  },
};
run(shots);
