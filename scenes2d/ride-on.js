// «Кунг-фу жеребец» (Ride On, 2023) — 8 сцен в 2D-векторе. Имя плана = set сцены в videos/ride-on/script.json.
// Палитра: киностудия-городок под старый Китай — тёплое солнце, пыльный двор цвета охры, красные колонны и фонари,
// черепичные крыши с загнутыми углами, колесо обозрения вдали (как на постере). Лао Ло — синяя клетчатая рубашка,
// Красный Заяц — рыжий конь с белой звёздочкой и полосой на морде. Зона текста y≈290–700 — лица ниже 720;
// ниже 1500 — земля; правые ~150 px не занимать главным.
import { run, person, setProportions, V, R, grad, glow, rnd, reseed, shade, lerp, ease, clamp, wave, def } from './core.js';

const PROPS = { head: 0.64, legs: 1.35, torso: 1.15, slim: 0.84, hand: 0.72 };
setProportions(PROPS);
const D = 4 / 30; // AUDIO_DELAY
const at = (w) => w + D; // секунда слова озвучки в клипе
const io = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const blink = (t, ph = 0) => ((t + ph) % 3.7) < 0.13;
const grade = (c, op) => `<rect x="-400" y="-400" width="1880" height="2720" fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;
const topShade = (h = 820, a = 0.55) => `<rect x="-400" y="-400" width="1880" height="${h + 400}" fill="${grad([[0, '#000', a], [0.6, '#000', a * 0.4], [1, '#000', 0]])}"/>`;
const shadow = (x, y, rx = 160, op = 0.3) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.12}" fill="#000" opacity="${op}"/>`;
const dissolve = (t, a, d = 0.5) => io((t - a) / d);
const par = (dx, dy, svg) => `<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})">${svg}</g>`;

// ---------- персонажи ----------
// Лао Ло (Джеки Чан): короткие тёмные волосы с прядью на лоб, гладко выбрит, синяя клетчатая рубашка нараспашку поверх тёмной футболки, тёмные джинсы
const LAO = { shirt: '#3e6aa8', pants: '#2c3446', skin: '#e2ab84', hair: '#241c16', iris: '#3a2a1c', beard: false, jacket: '#3e6aa8', inner: '#26262c', plaid: true, short: true, frown: -0.2 };
// коллекторы: чёрные кожанки; толстый — бритый, с золотой цепью
const COL1 = { shirt: '#1c1c22', pants: '#24242c', skin: '#d8a07c', hair: '#141010', iris: '#2a1a10', beard: false, jacket: '#1c1c22', inner: '#3a3a44', short: true, frown: 0.6 };
const COL2 = { shirt: '#22201e', pants: '#2a2622', skin: '#d29a78', hair: '#141010', iris: '#2a1a10', beard: false, jacket: '#22201e', inner: '#5a2a2a', shaved: true, chain: true, slim: 1.08, frown: 0.7 };
// Сяо Бао: длинные тёмные волосы, кофта в бело-синюю полоску, жёлтые брюки (как на промо)
const BAO = { shirt: '#f2efe8', stripes: '#3a5aa0', pants: '#d8a830', skin: '#f0c8a6', hair: '#1a1210', iris: '#2a1a10', beard: false, longHair: true, slim: 0.78, frown: 0.3 };

function geo(x, y, s, o = {}) {
  const p = { ...PROPS, ...o };
  const hs = s * p.head, hr = 90 * hs;
  const pose = o.pose || 'stand';
  const legH = (pose === 'crouch' ? 90 : pose === 'sit' ? 0 : 210) * p.legs;
  const ty = y - legH * s, top = ty - 210 * s * p.torso;
  return { hs, hr, top, ty, headY: top - hr * 0.8 + (o.nod || 0) * 6 * hs, sy: top + 40 * s };
}
function dress(x, y, s, o) {
  const { hs, hr, top, ty, headY } = geo(x, y, s, o);
  let b = '', front = '';
  if (o.inner) {
    b += `<path d="M${x - 44 * s},${top - 6 * s} L${x},${top + 150 * s} L${x + 44 * s},${top - 6 * s} Z" fill="${o.inner}"/>`;
    if (o.plaid) { // клетка рубашки: тёмные и светлые полосы в обе стороны по полам
      for (const sd of [-1, 1]) {
        for (let k = 0; k < 4; k++) b += `<rect x="${x + sd * (24 + k * 22) * s - 3 * s}" y="${top + 10 * s}" width="${6 * s}" height="${ty - top - 12 * s}" fill="#1e3456" opacity="0.45"/>`;
        for (let k = 0; k < 7; k++) b += `<rect x="${x + (sd > 0 ? 14 : -94) * s}" y="${top + (24 + k * 30) * s}" width="${80 * s}" height="${6 * s}" fill="${k % 2 ? '#8ab0e0' : '#1e3456'}" opacity="0.4"/>`;
      }
    }
    if (o.chain) b += `<path d="M${x - 40 * s},${top + 4 * s} Q${x},${top + 90 * s} ${x + 40 * s},${top + 4 * s}" stroke="#e8c050" stroke-width="${6 * s}" fill="none"/>`;
    [-1, 1].forEach((sd) => b += `<path d="M${x + sd * 44 * s},${top - 6 * s} L${x + sd * 10 * s},${top + 140 * s} L${x + sd * 22 * s},${top + 170 * s} L${x + sd * 80 * s},${top + 34 * s} Z" fill="${V(shade(o.jacket, 0.06), 0.15, 0.2)}" stroke="${shade(o.jacket, -0.4)}" stroke-width="${2.5 * s}"/>`);
  }
  if (o.short && !o.shaved) {
    front += `<path d="M${x - hr * 0.96},${headY - 2 * hs} Q${x - hr * 0.92},${headY - hr * 1.22} ${x + hr * 0.1},${headY - hr * 1.12} Q${x + hr * 1.02},${headY - hr * 0.98} ${x + hr * 0.96},${headY - 2 * hs} Q${x + hr * 0.75},${headY - hr * 0.6} ${x + hr * 0.2},${headY - hr * 0.62} Q${x - hr * 0.2},${headY - hr * 0.42} ${x - hr * 0.5},${headY - hr * 0.62} Q${x - hr * 0.8},${headY - hr * 0.5} ${x - hr * 0.96},${headY - 2 * hs} Z" fill="${V(o.hair, 0.2, 0.15)}"/>`;
    if (o === LAO || o.plaid) front += `<path d="M${x + hr * 0.5},${headY - hr * 0.95} Q${x + hr * 0.8},${headY - hr * 0.8} ${x + hr * 0.9},${headY - hr * 0.3}" stroke="#8a8278" stroke-width="${4 * hs}" fill="none" opacity="0.5"/>`;
  }
  return { b, front };
}
// Руки: двухзвенные (плечо → локоть → кисть) с обводкой, без растяжения («Операция „Фортуна“»).
function arm(x, y, s, o, side, target, item) {
  const { top } = geo(x, y, s, o);
  const sl = o.slim ?? PROPS.slim;
  const Sx = x + side * 96 * s * sl, Sy = top + 38 * s;
  const L1 = 120 * s, L2 = 116 * s;
  let [Hx, Hy] = target || [x + side * 104 * s * sl, Sy + 230 * s];
  let dx = Hx - Sx, dy = Hy - Sy, d = Math.hypot(dx, dy);
  const dmax = L1 + L2 - 2, dmin = Math.abs(L1 - L2) + 30 * s;
  if (d > dmax) { Hx = Sx + dx * dmax / d; Hy = Sy + dy * dmax / d; d = dmax; }
  if (d < dmin) { Hx = Sx + dx * dmin / (d || 1); Hy = Sy + dy * dmin / (d || 1); d = dmin; }
  const ux = (Hx - Sx) / d, uy = (Hy - Sy) / d, a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const Px = Sx + ux * a, Py = Sy + uy * a;
  const c1 = [Px - uy * h, Py + ux * h], c2 = [Px + uy * h, Py - ux * h];
  const score = (E) => 0.45 * side * (E[0] - Sx) + (E[1] - Sy);
  const [Ex, Ey] = score(c1) >= score(c2) ? c1 : c2;
  const sleeve = o.jacket || o.shirt, w = 50 * s * sl;
  const line = `M${Sx},${Sy} L${Ex},${Ey} L${Hx},${Hy}`;
  const cx = Hx + (Ex - Hx) * 0.2, cy = Hy + (Ey - Hy) * 0.2, cx2 = Hx + (Ex - Hx) * 0.1, cy2 = Hy + (Ey - Hy) * 0.1;
  let g = `<path d="${line}" stroke="${shade(sleeve, -0.5)}" stroke-width="${w + 7}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  g += `<path d="${line}" stroke="${shade(sleeve, 0.06)}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (o.stripes) g += `<path d="${line}" stroke="${o.stripes}" stroke-width="${w}" stroke-dasharray="${6 * s} ${12 * s}" fill="none" opacity="0.5"/>`;
  g += `<path d="M${Sx + (Ex - Sx) * 0.15},${Sy + (Ey - Sy) * 0.15 - 6 * s} L${Ex},${Ey - 6 * s}" stroke="${shade(sleeve, 0.25)}" stroke-width="${w * 0.25}" fill="none" stroke-linecap="round" opacity="0.5"/>`;
  g += `<path d="M${cx},${cy} L${cx2},${cy2}" stroke="${o.cuff || shade(sleeve, -0.2)}" stroke-width="${w * 0.86}" stroke-linecap="butt"/>`;
  if (o.palm === side) g += openHand(Hx, Hy, s, o.skin);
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
function figure(x, y, s, o) {
  const { b, front } = dress(x, y, s, o);
  const body = person(x, y, s, { ...o, overlay: b, hideArm: 'both' });
  const arms = (o.noL ? '' : arm(x, y, s, o, -1, o.L, o.LH)) + (o.noR ? '' : arm(x, y, s, o, 1, o.R, o.RH));
  let g = body + (front ? `<g filter="url(#soft)">${front}</g>` : '') + `<g filter="url(#soft)">${arms}</g>`;
  const tr = [o.lean ? `rotate(${o.lean} ${x} ${y})` : '', o.rot ? `rotate(${o.rot} ${o.rx ?? x} ${o.ry ?? y})` : ''].filter(Boolean).join(' ');
  return tr ? `<g transform="${tr}">${g}</g>` : g;
}
const lao = (x, y, s, o = {}) => figure(x, y, s, { ...LAO, ...o });
const col1 = (x, y, s, o = {}) => figure(x, y, s, { ...COL1, ...o });
const col2 = (x, y, s, o = {}) => figure(x, y, s, { ...COL2, ...o });
const bao = (x, y, s, o = {}) => figure(x, y, s, { ...BAO, ...o });
// опущенная рука: цель кисти с учётом масштаба
const down = (x, y, s, o, side) => { const g = geo(x, y, s, o); return [x + side * 110 * s, g.sy + 210 * s]; };

// ---------- Красный Заяц ----------
// Конь в профиль, смотрит вправо (dir −1 — влево). Копыта на y, s=1 — рост в холке ~300, с головой ~620.
// o.walk — шаг (0 — стоит и переминается), o.kick 0..1 — бьёт задними копытами назад, o.nod — кивок головой (градусы),
// o.foal — жеребёнок (тоньше, длинноногий, без уздечки), o.rope — точка, куда тянется повод.
const HORSE = '#b8582a', MANE = '#4a2412';
function horse(x, y, s, t, o = {}) {
  const c = o.c || HORSE, mane = o.mane || MANE, dir = o.dir || 1;
  const foal = !!o.foal, kick = o.kick || 0, walk = o.walk || 0;
  const ph = t * 2 * Math.PI * 1.6;
  const legLen = foal ? 150 : 120;
  const by = -(foal ? 320 : 300) + (walk ? Math.cos(ph) * 6 : 0); // линия спины (локально, копыта на 0)
  const L = (hx, a, back, rear) => {
    const r = (d) => (d * Math.PI) / 180;
    const kx = hx + Math.sin(r(a)) * legLen, ky = by + 120 + Math.cos(r(a)) * legLen * 0.9;
    const a2 = rear ? a * 1.2 : a * 0.4;
    const fx = kx + Math.sin(r(a2)) * legLen, fy = Math.min(0, ky + Math.cos(r(a2)) * legLen);
    const col = back ? shade(c, -0.3) : c, w = foal ? 26 : 36;
    return `<path d="M${hx},${by + 90} L${kx},${ky} L${fx},${fy}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="${fx + 6}" cy="${fy}" rx="${w * 0.66}" ry="${w * 0.33}" fill="#241a12" transform="rotate(${rear ? -a * 0.8 : 0} ${fx} ${fy})"/>`;
  };
  const sw = walk ? Math.sin(ph) : 0.08 * wave(t, 0.4);
  const rk = -kick * 70; // задние ноги назад
  const nod = o.nod || 0;
  let g = '';
  g += L(-150, 25 * sw + rk, true, true) + L(150, -25 * sw, true, false);
  // хвост
  const tw = wave(t, 0.5) * 12 + kick * -40;
  g += `<path d="M-220,${by + 20} Q-330,${by + 40 + tw} -300,${by + 230} Q-260,${by + 80} -210,${by + 60} Z" fill="${V(mane, 0.15, 0.2)}"/>`;
  // корпус
  g += `<ellipse cx="0" cy="${by + 70}" rx="${foal ? 200 : 240}" ry="${foal ? 90 : 110}" fill="${V(c, 0.25, 0.3)}"/>`;
  if (o.saddle) g += `<path d="M-90,${by - 30} Q0,${by - 50} 90,${by - 30} L80,${by + 60} L-80,${by + 60} Z" fill="${V('#6a2a1a', 0.2, 0.3)}"/><path d="M-60,${by - 36} Q0,${by - 62} 60,${by - 36}" stroke="#d8a040" stroke-width="8" fill="none"/>`;
  // шея и голова (кивок вокруг основания шеи)
  g += `<g transform="rotate(${nod} 160 ${by})">`;
  g += `<path d="M140,${by + 10} Q190,${by - 150} 250,${by - 230} L330,${by - 180} Q270,${by - 60} 230,${by + 110} Z" fill="${V(c, 0.25, 0.25)}"/>`;
  g += `<path d="M240,${by - 250} Q300,${by - 280} 340,${by - 220} L400,${by - 120} Q405,${by - 80} 360,${by - 85} L290,${by - 150} Z" fill="${V(c, 0.3, 0.2)}"/>`;
  g += `<path d="M250,${by - 255} L262,${by - 320} L285,${by - 262} Z" fill="${c}"/><path d="M272,${by - 258} L292,${by - 316} L300,${by - 256} Z" fill="${shade(c, -0.15)}"/>`;
  // белая звёздочка и полоса по морде
  g += `<path d="M314,${by - 252} L326,${by - 236} L312,${by - 222} L300,${by - 238} Z" fill="#fbf6ec"/><path d="M330,${by - 222} L392,${by - 124} L382,${by - 116} L322,${by - 212} Z" fill="#f4ece0" opacity="0.92"/>`;
  // ноздря и глаз
  g += `<ellipse cx="388" cy="${by - 100}" rx="8" ry="5" fill="#3a1a0c"/>`;
  g += o.eyeClosed ? `<path d="M312,${by - 200} q12,8 24,0" stroke="#1a120c" stroke-width="4" fill="none"/>` : `<ellipse cx="322" cy="${by - 200}" rx="14" ry="16" fill="#fbfaf3"/><circle cx="326" cy="${by - 198}" r="9" fill="#1a120c"/><circle cx="330" cy="${by - 203}" r="3.5" fill="#fff"/>`;
  // грива
  g += `<path d="M245,${by - 250} Q170,${by - 150} 120,${by + 20} Q170,${by - 90} 200,${by - 120} Q180,${by - 60} 160,${by} Q230,${by - 150} 262,${by - 235} Z" fill="${V(mane, 0.2, 0.2)}"/>`;
  // уздечка
  if (!foal) g += `<path d="M268,${by - 246} L352,${by - 150} M346,${by - 168} Q370,${by - 132} 398,${by - 140}" stroke="#3a2214" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="356" cy="${by - 150}" r="7" fill="#c8a050"/>`;
  g += `</g>`;
  // передние ноги поверх корпуса
  g += L(-120, 22 * Math.sin(ph + 2.2) * (walk ? 1 : 0) + rk * 0.9 + 4, false, true) + L(170, -22 * Math.sin(ph + 2.2) * (walk ? 1 : 0) - 4, false, false);
  g += `<path d="M-150,${by - 30} Q0,${by - 50} 150,${by - 20}" stroke="${shade(c, 0.4)}" stroke-width="10" fill="none" stroke-linecap="round" opacity="0.5"/>`;
  // наклон корпуса при ударе: опора на передние ноги
  const tilt = kick * 10;
  const svg = `<g transform="translate(${x} ${y}) scale(${dir * s} ${s}) rotate(${tilt} 160 0)"><ellipse cx="0" cy="6" rx="260" ry="22" fill="#000" opacity="0.22"/><g filter="url(#soft)">${g}</g></g>`;
  // точка морды в координатах кадра (для повода, руки)
  const ra = nod * Math.PI / 180, lx0 = 215, ly0 = -120; // морда относительно основания шеи (160, by), с учётом кивка
  const nx = x + dir * s * (160 + lx0 * Math.cos(ra) - ly0 * Math.sin(ra)), ny = y + s * (by + lx0 * Math.sin(ra) + ly0 * Math.cos(ra));
  return { svg, nose: [nx, ny], back: [x, y + s * by], rump: [x - dir * s * 230, y + s * (by + 40)] };
}

// ---------- фото-стикеры ----------
const IMG = {}, SIZE = {};
for (const k of ['jackie-role', 'jackie-young']) {
  try {
    const b = await (await fetch(`/public/assets/ride-on/${k}-cut.png`)).blob();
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
  role: stk('jackie-role', 220, 1430, 300, 0.7, -4),    // сц. 7, «А играет его Джеки Чан»
  young: stk('jackie-young', 480, 1330, 210, 5.4, 5),   // сц. 7, «трюки Джеки из…»
};

// ---------- окружение: киностудия-городок ----------
function sky(t, c0, c1, c2, w = 2600) {
  let g = `<rect x="-400" y="-400" width="${w}" height="2720" fill="${grad([[0, c0], [0.55, c1], [1, c2]])}"/>`;
  reseed(5);
  for (let i = 0; i < 8; i++) {
    const cx = ((rnd() * (w + 400) + t * (12 + i * 2)) % (w + 600)) - 600, cy = 150 + rnd() * 600, r = 110 + rnd() * 140;
    g += `<g opacity="${0.4 + rnd() * 0.3}" filter="url(#blur8)"><ellipse cx="${cx}" cy="${cy}" rx="${r * 1.7}" ry="${r * 0.45}" fill="#fffaf0"/><ellipse cx="${cx + r * 0.5}" cy="${cy - r * 0.2}" rx="${r}" ry="${r * 0.42}" fill="#ffffff"/></g>`;
  }
  return g;
}
// колесо обозрения (крутится), центр x,y, радиус r
function wheel(x, y, r, t, c = '#6a5a6a', op = 0.8) {
  const a0 = t * 4;
  let g = `<g opacity="${op}"><path d="M${x - r * 0.5},${y + r * 1.15} L${x},${y} L${x + r * 0.5},${y + r * 1.15}" stroke="${c}" stroke-width="10" fill="none"/>`;
  g += `<circle cx="${x}" cy="${y}" r="${r}" stroke="${c}" stroke-width="8" fill="none"/><circle cx="${x}" cy="${y}" r="${r * 0.92}" stroke="${c}" stroke-width="3" fill="none"/>`;
  for (let i = 0; i < 16; i++) {
    const a = (a0 + i * 22.5) * Math.PI / 180, ex = x + Math.cos(a) * r, ey = y + Math.sin(a) * r;
    g += `<path d="M${x},${y} L${ex},${ey}" stroke="${c}" stroke-width="2.5"/><rect x="${ex - 11}" y="${ey}" width="22" height="20" rx="4" fill="${['#c84a3a', '#e0a040', '#4a7ab0'][i % 3]}"/>`;
  }
  return g + `<circle cx="${x}" cy="${y}" r="14" fill="${c}"/></g>`;
}
// павильон под старый Китай: стены, красные колонны, черепичная крыша с загнутыми углами, фонари
function pavilion(x, y, w, h, t, o = {}) {
  const wall = o.wall || '#e8d8b8', roof = o.roof || '#3a3a44';
  let g = `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${V(wall, 0.08, 0.2)}"/>`;
  const n = Math.max(2, Math.round(w / 140));
  for (let i = 0; i <= n; i++) { const cx = x + 14 + (w - 28) * i / n; g += `<rect x="${cx - 12}" y="${y - h}" width="24" height="${h}" fill="${V('#b8302a', 0.2, 0.3)}"/>`; }
  for (let i = 0; i < n; i++) { const wx = x + 30 + (w - 28) * i / n, ww = (w - 28) / n - 36; g += `<rect x="${wx}" y="${y - h * 0.8}" width="${ww}" height="${h * 0.5}" fill="#4a2a1a" opacity="0.85"/>` + [0.33, 0.66].map((f) => `<path d="M${wx + ww * f},${y - h * 0.8} L${wx + ww * f},${y - h * 0.3}" stroke="#c8a060" stroke-width="3"/>`).join('') + `<path d="M${wx},${y - h * 0.55} L${wx + ww},${y - h * 0.55}" stroke="#c8a060" stroke-width="3"/>`; }
  const rh = h * 0.42, ov = w * 0.1;
  g += `<path d="M${x - ov},${y - h + 6} Q${x - ov * 0.6},${y - h - 10} ${x - ov * 1.4},${y - h - 40} L${x + w * 0.12},${y - h - rh} L${x + w * 0.88},${y - h - rh} L${x + w + ov * 1.4},${y - h - 40} Q${x + w + ov * 0.6},${y - h - 10} ${x + w + ov},${y - h + 6} Z" fill="${V(roof, 0.15, 0.25)}"/>`;
  for (let i = 1; i < 12; i++) { const f = i / 12; g += `<path d="M${lerp(x - ov, x + w + ov, f)},${y - h + 4} L${lerp(x + w * 0.12, x + w * 0.88, f)},${y - h - rh + 4}" stroke="${shade(roof, -0.35)}" stroke-width="3" opacity="0.6"/>`; }
  g += `<path d="M${x + w * 0.1},${y - h - rh} L${x + w * 0.9},${y - h - rh}" stroke="${shade(roof, -0.4)}" stroke-width="12" stroke-linecap="round"/>`;
  if (o.sign) g += `<rect x="${x + w / 2 - 110}" y="${y - h + 14}" width="220" height="54" fill="#2a1a10" stroke="#d8a040" stroke-width="4"/><text x="${x + w / 2}" y="${y - h + 52}" font-family="Montserrat, sans-serif" font-weight="800" font-size="28" fill="#e8c060" text-anchor="middle" letter-spacing="2">${o.sign}</text>`;
  // фонари покачиваются
  for (let i = 0; i < n; i++) { const lx = x + 14 + (w - 28) * (i + 0.5) / n, sw = wave(t, 0.4, i + x) * 5; g += `<path d="M${lx},${y - h} L${lx + sw},${y - h + 50}" stroke="#2a1a10" stroke-width="3"/>` + glow(lx + sw, y - h + 86, 70, '#ffb050', 0.5) + `<ellipse cx="${lx + sw}" cy="${y - h + 86}" rx="28" ry="36" fill="${V('#d8302a', 0.2, 0.3)}"/><rect x="${lx + sw - 16}" y="${y - h + 46}" width="32" height="8" fill="#2a1a10"/><path d="M${lx + sw},${y - h + 122} l0,22" stroke="#e0b040" stroke-width="4"/>`; }
  return g;
}
function yard(y0, c = '#c8a06a') {
  let g = `<rect x="-400" y="${y0}" width="2600" height="${2400 - y0}" fill="${V(c, 0.08, 0.3)}"/>`;
  reseed(21);
  for (let i = 0; i < 40; i++) { const x = -400 + rnd() * 2400, y = y0 + 20 + Math.pow(rnd(), 1.4) * (1950 - y0); g += `<ellipse cx="${x}" cy="${y}" rx="${8 + rnd() * 30}" ry="${3 + rnd() * 6}" fill="${shade(c, -0.25)}" opacity="0.35"/>`; }
  return g;
}
function studio(t, o = {}) {
  const [c0, c1, c2] = o.sky || ['#5a9ad8', '#a8d0ee', '#fbe8c8'];
  let g = sky(t, c0, c1, c2);
  g += wheel(o.wheelX ?? 150, 640, 250, t, o.wheelC || '#7a6a7a', 0.75);
  g += glow(o.sunX ?? 860, o.sunY ?? 520, 420, o.sunC || '#fff0c0', 0.6);
  g += pavilion(-300, 1180, 620, 300, t, { roof: '#4a4a56' }) + pavilion(440, 1150, 520, 250, t, { roof: '#3a3a48', sign: o.sign }) + pavilion(1020, 1190, 560, 320, t, { roof: '#4a4450' });
  g += yard(1170, o.ground || '#c8a06a');
  return g;
}
function crowdPerson(x, y, s, t, i, flash) {
  const cols = ['#c84a3a', '#3a6a9a', '#e0b040', '#5a8a5a', '#8a5aa0'];
  const o = { shirt: cols[i % 5], pants: '#2a2a34', skin: ['#e8b890', '#d8a07c', '#f0c8a6'][i % 3], hair: '#1a1210', beard: false, longHair: i % 2 === 1, look: i % 2 ? -0.5 : 0.5, blink: blink(t, i) };
  const g = geo(x, y, s, o);
  const ph = [x + (o.look > 0 ? 1 : -1) * 40 * s, g.headY + 30 * s];
  return person(x, y, s, { ...o, hideArm: 'both' }) + arm(x, y, s, o, o.look > 0 ? 1 : -1, ph, (hx, hy) => `<rect x="${hx - 16 * s}" y="${hy - 50 * s}" width="${32 * s}" height="${56 * s}" rx="${5 * s}" fill="#1a1a20"/>` + (flash ? glow(hx, hy - 24 * s, 90 * s, '#ffffff', 0.95) : ''));
}
function hay(x, y, s = 1) {
  let g = `<path d="M${x - 150 * s},${y} Q${x - 160 * s},${y - 150 * s} ${x},${y - 190 * s} Q${x + 160 * s},${y - 150 * s} ${x + 150 * s},${y} Z" fill="${V('#e0b850', 0.2, 0.3)}"/>`;
  reseed(Math.round(x)); for (let i = 0; i < 22; i++) { const a = rnd() * Math.PI, r = 60 + rnd() * 90; g += `<path d="M${x + Math.cos(a) * r * s},${y - Math.sin(a) * r * s} l${(rnd() - 0.5) * 40 * s},${-20 * s}" stroke="#b08a30" stroke-width="${3 * s}"/>`; }
  return g;
}
function bucket(x, y, s = 1, rot = 0) { return `<g transform="rotate(${rot} ${x} ${y})"><path d="M${x - 36 * s},${y - 70 * s} L${x + 36 * s},${y - 70 * s} L${x + 28 * s},${y} L${x - 28 * s},${y} Z" fill="${V('#8a8a90', 0.3, 0.3)}"/><path d="M${x - 36 * s},${y - 70 * s} Q${x},${y - 120 * s} ${x + 36 * s},${y - 70 * s}" stroke="#4a4a50" stroke-width="${4 * s}" fill="none"/></g>`; }
function dustPuff(x, y, k, s = 1) { if (k <= 0 || k >= 1) return ''; let g = ''; for (let i = 0; i < 6; i++) { const a = i * 1.05; g += `<circle cx="${x + Math.cos(a) * 80 * k * s}" cy="${y - Math.abs(Math.sin(a)) * 50 * k * s}" r="${(30 + 40 * k) * s}" fill="#e8d2a8" opacity="${0.7 * (1 - k)}"/>`; } return `<g filter="url(#blur8)">${g}</g>`; }
function heart(x, y, s, c = '#ff4a6a') { return `<path d="M${x},${y + 14 * s} C${x - 30 * s},${y - 8 * s} ${x - 16 * s},${y - 30 * s} ${x},${y - 14 * s} C${x + 16 * s},${y - 30 * s} ${x + 30 * s},${y - 8 * s} ${x},${y + 14 * s} Z" fill="${c}"/>`; }

// План «съёмочная площадка» (сц. 5, план Б). Проезд камеры вправо. Слои: павильон-декорация, прожекторы на стойках (x 120, 980) со свечением,
  // кинокамера на кране (справа, x 860, стрела над кадром) → Лао в доспехе воина (шлем) верхом на коне (x 500, копыта 1600, s 0.85,
  // с седлом), конь бьёт копытом → передний план слева: ящик (x 190, y 1720) с хлопушкой «kinoplot.film» и пачкой счетов
  // с красным штампом, на «долги» (1.57) ветер срывает и кружит верхний счёт.
function filmSet(t, lt) {
  {
    const k = io(clamp(lt / 2));
    const h = horse(500, 1600, 0.85, t, { saddle: true, nod: wave(t, 0.9) * 6, walk: 0 });
    const [bx, by] = h.back;
    let g = studio(t, { sky: ['#4a7ab8', '#98c0e0', '#f8e0b8'] });
    // прожекторы
    [[120, 1500], [990, 1480]].forEach(([x, y], i) => { g += `<path d="M${x},${y} L${x - 50},${y + 160} M${x},${y} L${x + 50},${y + 160} M${x},${y} L${x},${y - 420}" stroke="#2a2a30" stroke-width="10"/><rect x="${x - 70}" y="${y - 520}" width="140" height="110" rx="12" fill="#2a2a30" transform="rotate(${i ? -20 : 20} ${x} ${y - 465})"/>` + glow(x + (i ? -60 : 60), y - 450, 300, '#fff4d0', 0.55 + wave(t, 0.5, i) * 0.05); });
    // кинокамера на штативе справа, смотрит на всадника
    g += `<path d="M900,1420 L840,1720 M900,1420 L960,1720 M900,1420 L900,1730" stroke="#2a2a30" stroke-width="10"/><g transform="rotate(${wave(t, 0.3) * 2} 900 1400)"><rect x="830" y="1310" width="150" height="100" rx="12" fill="${V('#2a2a34', 0.2, 0.3)}"/><rect x="790" y="1335" width="50" height="50" rx="6" fill="#1a1a20"/><circle cx="790" cy="1360" r="20" fill="#3a4a6a" stroke="#888" stroke-width="4"/><circle cx="870" cy="1290" r="34" fill="none" stroke="#1a1a20" stroke-width="10"/><circle cx="940" cy="1290" r="34" fill="none" stroke="#1a1a20" stroke-width="10"/><circle cx="960" cy="1330" r="8" fill="#e03a2a" opacity="${(t % 1) < 0.5 ? 1 : 0.3}"/></g>`;
    g += h.svg;
    // всадник: Лао в доспехе, сидит в седле, нога свисает по боку коня
    const rs = 0.95, rx = bx + 10, ry = by - 10;
    g += lao(rx, ry, rs, { pose: 'sit', helmet: '#9a8a6a', shirt: '#8a3a2a', jacket: '#8a3a2a', inner: '#4a2a1a', plaid: false, look: 0.5, frown: 0.5, blink: blink(t, 1.3), nod: wave(t, 0.9) * 2,
      R: [rx + 200, by - 60 + wave(t, 0.9) * 10], L: [rx + 120, by - 30], RH: (hx, hy) => `<path d="M${hx},${hy} L${hx + 40},${hy - 260}" stroke="#d8d8e0" stroke-width="10" stroke-linecap="round"/><path d="M${hx - 20},${hy + 4} L${hx + 22},${hy - 6}" stroke="#c8a040" stroke-width="12"/>` });
    g += `<path d="M${rx - 20},${ry - 10} Q${rx + 10},${ry + 90} ${rx + 30},${ry + 150}" stroke="#5a2a1e" stroke-width="44" stroke-linecap="round" fill="none"/><ellipse cx="${rx + 40}" cy="${ry + 168}" rx="34" ry="18" fill="#1e1612"/>`;
    // передний план: ящик, хлопушка, счета
    g += `<rect x="40" y="1640" width="320" height="260" rx="8" fill="${V('#8a6a3a', 0.2, 0.35)}"/><path d="M40,1700 L360,1700 M40,1800 L360,1800" stroke="#5a4020" stroke-width="6"/>`;
    g += `<g transform="rotate(-8 250 1560)"><rect x="170" y="1520" width="180" height="120" fill="#1a1a1e"/><g transform="rotate(${-18 + Math.max(0, Math.sin(t * 3)) * 18} 170 1520)"><rect x="170" y="1494" width="180" height="26" fill="#1a1a1e"/>${[0, 1, 2, 3].map((i) => `<path d="M${180 + i * 45},1494 l22,26" stroke="#f0f0f0" stroke-width="12"/>`).join('')}</g><text x="182" y="1572" font-family="Montserrat, sans-serif" font-weight="700" font-size="20" fill="#e8e8e8" opacity="0.75">kinoplot.film</text><path d="M180,1590 L340,1590" stroke="#e8e8e8" stroke-width="2" opacity="0.5"/></g>`;
    g += [0, 1, 2, 3].map((i) => `<rect x="${70 + i * 3}" y="${1624 - i * 6}" width="130" height="90" fill="#f4f0e4" stroke="#c8c0b0" stroke-width="2" transform="rotate(${-6 + i * 3} 130 1660)"/>`).join('');
    g += `<g transform="rotate(-4 130 1640)"><rect x="80" y="1600" width="130" height="90" fill="#fbf8ee"/><path d="M92,1620 h90 M92,1636 h70 M92,1652 h80" stroke="#8a8a8a" stroke-width="4"/><rect x="140" y="1650" width="62" height="32" fill="none" stroke="#d02a2a" stroke-width="4" transform="rotate(-12 170 1666)"/></g>`;
    const fly = clamp((lt - 0.4) / 1.4);
    if (fly > 0) { const fx = lerp(140, 760, fly), fy = lerp(1620, 1040, Math.sin(fly * Math.PI * 0.7)); g += `<g transform="rotate(${fly * 540} ${fx} ${fy})"><rect x="${fx - 60}" y="${fy - 40}" width="120" height="84" fill="#fbf8ee"/><path d="M${fx - 48},${fy - 22} h80 M${fx - 48},${fy - 6} h60" stroke="#8a8a8a" stroke-width="4"/><rect x="${fx}" y="${fy + 6}" width="50" height="26" fill="none" stroke="#d02a2a" stroke-width="4"/></g>`; }
    return {
      cam: { z: lerp(1.02, 1.08, k), x: lerp(40, -40, k), y: 0 },
      els: [g, grade('#ffd8a0', 0.12), topShade(760, 0.45)],
    };
  }
}

// Закат у ворот студии: Лао гладит коня. o.sad — грустный, смотрит на коня; o.turnAt — поворот к зрителю;
// o.bao — с какого момента вдали слева у ворот появляется Бао; o.back — Лао оборачивается к ней.
function dusk(t, o = {}) {
  const turn = o.turnAt != null ? io(clamp((t - o.turnAt) / 0.5)) : 0;
  const back = o.back != null ? io(clamp((t - o.back) / 0.4)) : 0;
  let g = studio(t, { sky: ['#4a3a6a', '#e07a5a', '#ffc880'], sunX: 560, sunY: 1050, sunC: '#ffb060', wheelC: '#3a2a3a', ground: '#a87a52' });
  if (o.bao != null) { const ba = io(clamp((t - o.bao) / 0.6)); g += `<g opacity="${ba}">${shadow(95, 1290, 40, 0.3)}${bao(95, 1290, 0.42, { look: 1, frown: 0.1, blink: blink(t, 0.8), L: down(95, 1290, 0.42, BAO, -1), R: down(95, 1290, 0.42, BAO, 1) })}</g>`; }
  const h = horse(840, 1800, 1.0, t, { dir: -1, nod: -12 + wave(t, 0.6) * 3, eyeClosed: (o.turnAt ?? 99) < t });
  g += h.svg;
  const lx = 340, ly = 1820, ls = 1.45;
  const pat = wave(t, 1.2) * 14;
  const look = o.sad ? 0.8 : lerp(lerp(0.8, 0, turn), -1, back);
  g += shadow(lx, ly, 170, 0.35) + lao(lx, ly, ls, { look, smile: !o.sad && back < 0.5, frown: o.sad ? -0.6 : -0.3, worried: o.sad || back > 0.5, blink: blink(t, 1.7), nod: wave(t, 0.5),
    R: [h.nose[0] + 70 + pat, h.nose[1] - 70], L: down(lx, ly, ls, LAO, -1) });
  return [g, grade('#ff9a60', 0.16), topShade(760, 0.45)];
}

const shots = {
  // 1. ХУК. Двор конюшни на киностудии, день. Слои: небо, колесо обозрения, павильоны (y 900–1190) → пыльный двор →
  // толстый коллектор (x 640, ноги 1480, s 0.72) позади коня, тычет пальцем → конь (x 430, копыта 1600, s 0.8, смотрит вправо)
  // упирается, мотает головой → коллектор №1 (x 860, ноги 1660, s 1.0) тянет повод от морды, откинувшись назад →
  // Лао Ло крупно слева (x 210, ноги 1860, s 1.45) с t=0 поворачивается к ним и сжимает кулак на «каскадёра» (1.73).
  // Стикер Чана в роли справа вверху на «каскадёра играет» (2.6). Наезд.
  yard(t, T) {
    const k = ease(clamp(t / T));
    const toss = wave(t, 1.3) * 8 - 6;
    const h = horse(470, 1640, 0.95, t, { nod: toss, kick: 0 });
    const pull = wave(t, 1.3) * 4;
    const c1x = 880, c1y = 1680, c1s = 1.0;
    const turn = io(clamp(t / 0.5)), fist = io(clamp((t - at(0.35)) / 0.4));
    const lx = 190, ly = 1860, ls = 1.45, lg = geo(lx, ly, ls, LAO);
    const c2g = geo(1000, 1420, 0.6, COL2);
    return {
      cam: { z: lerp(1.0, 1.1, k), x: lerp(-10, 30, k), y: lerp(40, 0, k) },
      els: [
        par(lerp(20, -20, k), 0, studio(t)),
        col2(1000, 1420, 0.6, { look: -0.6, frown: 0.8, blink: blink(t, 0.5), L: [1000 + 30, c2g.sy + 90], R: [1000 - 30, c2g.sy + 80] }),
        h.svg,
        `<path d="M${h.nose[0]},${h.nose[1]} Q${(h.nose[0] + 800) / 2},${h.nose[1] + 30} ${800 + pull},1300" stroke="#4a2a14" stroke-width="7" fill="none"/>`,
        shadow(c1x, c1y, 120, 0.3),
        col1(c1x, c1y, c1s, { look: -0.8, frown: 0.7, lean: 8 + pull, blink: blink(t, 1.2), L: [800 + pull, 1300], R: [822 + pull, 1318] }),
        shadow(lx, ly, 170, 0.32),
        lao(lx, ly, ls, { look: lerp(-0.4, 0.9, turn), frown: lerp(-0.1, 0.5, turn), blink: blink(t, 2.2), nod: wave(t, 0.6),
          R: [lerp(lx + 150, lx + 70, fist), lerp(lg.sy + 210 * ls, lg.sy + 20, fist)], L: down(lx, ly, ls, LAO, -1) }),
        dustPuff(560, 1600, (t % 1.2) / 1.2, 0.8),
        grade('#ffd8a0', 0.14),
        topShade(760, 0.45),
      ],
    };
  },

  // 2. План А (0–2.9): ночь, конюшня при лампе. Слои: дощатая стена, лампа (x 640, y 820), стойло, сено на полу (y 1540) →
  // Лао (x 360, сидит на тюке сена 1540, s 1.2, ноги видны) кормит из бутылки жеребёнка (x 760, копыта 1660, s 0.6, смотрит влево),
  // бутылка в правой руке у морды жеребёнка. Растворение на «вырастил» (2.87) →
  // План Б: день, двор. Конь (x 110, s 0.8, смотрит вправо) позади Лао; Лао (x 520, ноги 1820, s 1.45) встаёт между конём
  // и коллекторами, вытягивает правую ладонь к ним; левая рука назад к коню. Коллекторы справа (x 860, 1640) остановились. Нижний ракурс.
  foal(t, T) {
    const cut = dissolve(t, at(3.7), 0.5);
    const A = (() => {
      let g = `<rect x="-400" y="-400" width="1880" height="2720" fill="${grad([[0, '#1a100a'], [1, '#2a1a10']])}"/>`;
      for (let x = -380; x < 1480; x += 96) g += `<rect x="${x}" y="600" width="90" height="960" fill="${V('#5a3a22', 0.1, 0.35)}"/><circle cx="${x + 20}" cy="${700 + (x % 3) * 30}" r="4" fill="#2a1a0c"/>`;
      g += `<rect x="-400" y="1180" width="1880" height="20" fill="#3a2414"/><rect x="900" y="900" width="20" height="660" fill="#3a2414"/>`;
      const sw = wave(t, 0.3) * 6;
      g += `<path d="M640,600 L${640 + sw},800" stroke="#1a1008" stroke-width="4"/>` + glow(640 + sw, 840, 520, '#ffb050', 0.55) + `<path d="M${610 + sw},800 L${670 + sw},800 L${680 + sw},870 L${600 + sw},870 Z" fill="#2a2014"/><circle cx="${640 + sw}" cy="840" r="16" fill="#fff0b0"/>`;
      g += `<rect x="-400" y="1540" width="1880" height="800" fill="${V('#6a4a24', 0.05, 0.4)}"/>`;
      reseed(7); for (let i = 0; i < 60; i++) g += `<path d="M${-300 + rnd() * 1600},${1550 + rnd() * 400} l${(rnd() - 0.5) * 60},-12" stroke="#d8b050" stroke-width="3" opacity="0.6"/>`;
      // тюк сена под Лао
      g += `<rect x="220" y="1540" width="280" height="160" rx="10" fill="${V('#d8b050', 0.2, 0.3)}"/><path d="M220,1590 L500,1590 M220,1650 L500,1650" stroke="#8a6a20" stroke-width="5"/>`;
      const f = horse(800, 1700, 0.6, t, { foal: true, dir: -1, nod: 8 + wave(t, 1.2) * 4 });
      const lg = geo(360, 1540, 1.2, { ...LAO, pose: 'sit' });
      const bx = f.nose[0] + 30, by = f.nose[1] + 20;
      g += f.svg;
      g += lao(360, 1540, 1.2, { pose: 'sit', sitLegs: true, shin: 140, look: 0.8, smile: true, frown: -0.3, blink: blink(t, 1.5), nod: 1,
        R: [bx, by], RH: (hx, hy) => `<g transform="rotate(-50 ${hx} ${hy})"><rect x="${hx - 14}" y="${hy - 70}" width="28" height="80" rx="8" fill="#f0f0f0" opacity="0.9"/><rect x="${hx - 8}" y="${hy - 96}" width="16" height="28" rx="6" fill="#c84a2a"/></g>`, L: [300, lg.sy + 190] });
      return [g, grade('#ffa040', 0.16), topShade(760, 0.55)];
    })();
    const B = (() => {
      const kb = ease(clamp((t - at(3.7)) / 3));
      const lx = 580, ly = 1820, ls = 1.45, lg = geo(lx, ly, ls, LAO);
      const stop = io(clamp((t - at(3.8)) / 0.5));
      const h = horse(170, 1620, 0.8, t, { nod: wave(t, 0.8) * 4 });
      let g = par(lerp(20, -20, kb), 0, studio(t));
      g += h.svg;
      g += shadow(900, 1660, 110, 0.3) + col1(900, 1660, 1.0, { look: -0.8, frown: 0.6, blink: blink(t, 0.7), lean: lerp(-4, 2, stop), step: stop < 1 ? wave(t, 1.2) : 0, L: down(900, 1660, 1.0, COL1, -1), R: down(900, 1660, 1.0, COL1, 1) });
      g += shadow(lx, ly, 170, 0.32);
      g += lao(lx, ly, ls, { look: 0.7, frown: 0.6, blink: blink(t, 0.4), palm: 1, nod: wave(t, 0.5),
        R: [lx + lerp(120, 240, stop), lerp(lg.sy + 200 * ls, lg.sy - 10, stop)], L: [lx - 220, lg.sy + 150] });
      return [g, grade('#ffd8a0', 0.14), topShade(760, 0.45)];
    })();
    const kb = ease(clamp((t - at(3.7)) / 3));
    return {
      cam: cut < 0.01 ? { z: lerp(1.0, 1.08, ease(clamp(t / at(3.7)))), x: 0, y: lerp(30, 0, ease(clamp(t / at(3.7)))) } : { z: lerp(1.02, 1.08, kb), x: 0, y: lerp(-60, -20, kb) },
      els: cut >= 0.99 ? B : [...A, `<g opacity="${cut}">${B.join('')}</g>`],
    };
  },

  // 3. Драка, общий план двора, камера по дуге. Слои: студия → конь (x 640, копыта 1680, s 0.78, смотрит ВЛЕВО: голова у Лао,
  // круп справа) → коллектор №1 (x 920→вылетает вправо) сзади коня → толстый коллектор (x 560, ноги 1760, s 1.0) перед конём машет кулаком →
  // Лао (x 330→170, ноги 1720, s 1.1): кувырок 0.2–1.0, уворот 1.0–1.9, на «конь» (2.07) щёлкает пальцами, на «бьёт копытом» (2.3)
  // конь лягает задними — коллектор №1 улетает вправо-вверх, летят вёдра, пыль; толстый в шоке.
  fight(t, T) {
    const k = ease(clamp(t / T));
    const roll = clamp((t - at(0.9)) / 0.8);
    const lx = lerp(250, 120, io(clamp((t - at(0.9)) / 0.9))), ly = 1720, ls = 1.1;
    const dodge = t > at(0.15) && t < at(0.9) ? Math.sin((t - at(0.15)) / 0.75 * Math.PI) : 0;
    const snap = io(clamp((t - at(2.2)) / 0.25)) * (1 - io(clamp((t - at(3.6)) / 0.4)));
    const kick = t > at(2.65) ? Math.max(0, Math.sin(clamp((t - at(2.65)) / 1.1) * Math.PI)) : 0;
    const fly = clamp((t - at(2.8)) / 1.1);
    const h = horse(770, 1660, 0.78, t, { dir: -1, kick, nod: wave(t, 1) * 4 + snap * -6 });
    const lg = geo(lx, ly, ls, LAO);
    const punch = t > at(0.05) && t < at(0.9) ? Math.max(0, Math.sin((t - at(0.05)) * Math.PI * 1.3)) : 0;
    const c2g = geo(360, 1780, 1.0, COL2);
    const c1x = lerp(960, 1250, io(fly)), c1y = lerp(1640, 1100, Math.sin(fly * Math.PI * 0.8)), c1r = fly * 220;
    let laoSvg;
    if (roll > 0 && roll < 1) { // кувырок: сжатая фигура вращается
      const cy = ly - 150;
      laoSvg = `<g transform="rotate(${-roll * 360} ${lx} ${cy})">${lao(lx, ly, ls, { pose: 'crouch', look: -0.5, closed: true, frown: 0.4, L: [lx - 40, lg.sy + 80], R: [lx + 40, lg.sy + 80] })}</g>`;
    } else {
      laoSvg = lao(lx, ly, ls, { look: lerp(0.6, 0.9, snap), frown: 0.4, smile: kick > 0.2, blink: blink(t, 1.1), lean: -dodge * 14,
        R: [lx + lerp(130, 200, snap), lerp(lg.sy + 200 * ls, lg.headY - 40, snap)], L: [lx - 140, lg.sy + 120 - dodge * 60] });
    }
    return {
      cam: { z: lerp(1.0, 1.06, k), x: lerp(30, -30, k), y: 0 },
      els: [
        par(lerp(30, -30, k), 0, studio(t)),
        hay(1000, 1560, 1.0),
        h.svg,
        dustPuff(940, 1600, (t - at(2.75)) / 0.9, 1.2),
        `<g transform="rotate(${c1r} ${c1x} ${c1y - 200})">${col1(c1x, c1y, 0.95, { look: -0.6, frown: fly > 0 ? -0.8 : 0.6, closed: fly > 0, blink: blink(t, 0.2), L: fly > 0 ? [c1x - 160, c1y - 480] : down(c1x, c1y, 0.95, COL1, -1), R: fly > 0 ? [c1x + 160, c1y - 480] : down(c1x, c1y, 0.95, COL1, 1) })}</g>`,
        fly > 0 ? bucket(lerp(980, 1150, fly), lerp(1600, 1200, Math.sin(fly * 2.4)), 1, fly * 400) + bucket(lerp(860, 760, fly), lerp(1610, 1300, Math.sin(fly * 2.8)), 0.8, -fly * 300) : bucket(980, 1600, 1) + bucket(860, 1610, 0.8),
        shadow(360, 1780, 130, 0.32),
        col2(360, 1780, 1.0, { look: kick > 0.1 || fly > 0 ? 0.6 : -0.8, frown: fly > 0 ? -0.9 : 0.8, worried: fly > 0, blink: blink(t, 0.9), lean: -punch * 8,
          L: [360 - lerp(110, 250, punch), lerp(c2g.sy + 200, c2g.sy + 10, punch)], R: down(360, 1780, 1.0, COL2, 1) }),
        shadow(lx, ly, 130, 0.32),
        laoSvg,
        grade('#ffd8a0', 0.14),
        topShade(760, 0.45),
      ],
    };
  },

  // 4. План А (0–1.8): крупно телефон в руке зеваки (x 540, экран 380×680, y 860–1540) над забором двора; на экране — драка:
  // конь лягается, человечек кувыркается; справа вылетают сердечки, счётчик просмотров растёт. Растворение на «наутро» (1.9) →
  // План Б: утро, ворота студии, толпа с телефонами и вспышками по бокам; Лао (x 330, ноги 1820, s 1.35) смущённо машет,
  // конь (x 760, s 0.85, смотрит влево) кивает рядом.
  viral(t, T) {
    const cut = dissolve(t, at(3.2), 0.5);
    const A = (() => {
      let g = studio(t, { sky: ['#6aa8e0', '#b8d8f0', '#fbecd0'] });
      g += `<g filter="url(#blur8)" opacity="0.5"><rect x="-400" y="-400" width="1880" height="2720" fill="#f0e0c0"/></g>`;
      // забор
      for (let x = -380; x < 1480; x += 70) g += `<rect x="${x}" y="1380" width="56" height="700" rx="6" fill="${V('#8a6a44', 0.15, 0.3)}"/>`;
      // телефон
      const px = 540, py = 1200, pw = 380, ph = 700, tilt = -4 + wave(t, 0.5) * 1.5;
      const sx = px - pw / 2 + 20, sy = py - ph / 2 + 50, sw = pw - 40, sh = ph - 110;
      def(`<clipPath id="scr"><rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="14"/></clipPath>`);
      const kk = (t % 1.4) / 1.4, kick = Math.max(0, Math.sin(kk * Math.PI * 2));
      const mini = horse(sx + sw * 0.62, sy + sh * 0.78, 0.3, t, { dir: -1, kick });
      let scr = `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="${grad([[0, '#8ac0e8'], [0.6, '#f0dcb0'], [1, '#c8a06a']])}"/>`;
      scr += `<rect x="${sx}" y="${sy + sh * 0.55}" width="${sw}" height="${sh * 0.45}" fill="#c8a06a"/>` + mini.svg;
      scr += `<g transform="rotate(${kk * 360} ${sx + sw * 0.25} ${sy + sh * 0.72})">${person(sx + sw * 0.25, sy + sh * 0.8, 0.28, { ...LAO, pose: 'crouch' })}</g>`;
      scr += `<g transform="translate(${lerp(0, 60, kick)} ${-lerp(0, 80, kick)}) rotate(${kick * 40} ${sx + sw * 0.9} ${sy + sh * 0.7})">${person(sx + sw * 0.9, sy + sh * 0.8, 0.26, { ...COL1, look: -1 })}</g>`;
      scr += `<rect x="${sx}" y="${sy + sh - 70}" width="${sw}" height="70" fill="#000" opacity="0.45"/>`;
      const views = Math.floor(lerp(1200, 2400000, Math.pow(clamp(t / at(2.6)), 2)));
      scr += `<text x="${sx + 20}" y="${sy + sh - 26}" font-family="Montserrat, sans-serif" font-weight="800" font-size="30" fill="#fff">▶ ${views.toLocaleString('ru-RU')}</text>`;
      g += `<g transform="rotate(${tilt} ${px} ${py})"><rect x="${px - pw / 2}" y="${py - ph / 2}" width="${pw}" height="${ph}" rx="44" fill="#16161c"/><rect x="${px - 40}" y="${py - ph / 2 + 18}" width="80" height="12" rx="6" fill="#2a2a34"/><g clip-path="url(#scr)">${scr}</g>`;
      for (let i = 0; i < 7; i++) { const hk = (t * 0.7 + i / 7) % 1; g += `<g opacity="${Math.sin(hk * Math.PI)}">${heart(sx + sw - 30 + Math.sin(hk * 6 + i) * 20, sy + sh - 100 - hk * 380, 1.1 + (i % 3) * 0.3, i % 2 ? '#ff4a6a' : '#ff8aa0')}</g>`; }
      g += `</g>`;
      // рука зеваки держит телефон снизу
      g += `<path d="M${px + 40},2000 Q${px + 60},${py + 420} ${px + 120},${py + ph / 2 - 40}" stroke="#2a4a6a" stroke-width="150" fill="none" stroke-linecap="round"/>`;
      g += `<ellipse cx="${px + 150}" cy="${py + ph / 2 - 70}" rx="70" ry="56" fill="${R('#e0aa84')}" stroke="#a87050" stroke-width="3"/><path d="M${px + pw / 2 - 10},${py + 40} q30,10 26,60 M${px + pw / 2 - 10},${py + 130} q30,10 26,60" stroke="#a87050" stroke-width="34" stroke-linecap="round" fill="none"/><path d="M${px + pw / 2 - 10},${py + 40} q30,10 26,60 M${px + pw / 2 - 10},${py + 130} q30,10 26,60" stroke="#e0aa84" stroke-width="28" stroke-linecap="round" fill="none"/>`;
      return [g, grade('#ffd8a0', 0.12), topShade(760, 0.45)];
    })();
    const B = filmSet(t, t - at(3.2)).els;
    return {
      cam: cut < 0.01 ? { z: lerp(1.0, 1.1, ease(clamp(t / at(3.2)))), x: 0, y: 0 } : { z: lerp(1.04, 1.08, ease(clamp((t - at(3.2)) / 1.8))), x: lerp(30, -20, ease(clamp((t - at(3.2)) / 1.8))), y: 0 },
      els: cut >= 0.99 ? B : [...A, `<g opacity="${cut}">${B.join('')}</g>`],
    };
  },

  // 6. План А (0–3.0): кафе. Слои: стена с окном на улицу (фонари, вывески), стол (x 540, столешница y 1420) → Лао сидит слева
  // (x 300, сиденье 1520, ноги видны), правой рукой двигает к дочери чашку (x 430 → 590); Бао сидит справа (x 780), руки скрещены,
  // отворачивается (look 1), на «дочерью» (2.1) бросает на него короткий взгляд. Растворение на «выросла» (3.0) →
  // План Б: воспоминание, сепия. Маленькая Бао (x 330, ноги 1720, s 0.72) у тумбы с телевизором (экран x 600–940, y 1080–1340),
  // держит рисунок «ПАПА»; в телевизоре на «падал с крыш» (4.07) силуэт каскадёра срывается с края крыши.
  daughter(t, T) {
    const cut = dissolve(t, at(3.4), 0.5);
    const A = (() => {
      let g = `<rect x="-400" y="-400" width="1880" height="2720" fill="${grad([[0, '#3a2a24'], [1, '#5a3e30']])}"/>`;
      g += `<rect x="120" y="760" width="840" height="560" fill="${grad([[0, '#2a3a5a'], [1, '#5a5a78']])}"/>`;
      reseed(9); for (let i = 0; i < 10; i++) g += glow(160 + rnd() * 760, 860 + rnd() * 380, 40 + rnd() * 40, ['#ffb050', '#ff6a5a', '#80c0ff'][i % 3], 0.6);
      g += `<rect x="120" y="760" width="840" height="560" fill="none" stroke="#2a1a14" stroke-width="24"/><path d="M540,760 L540,1320" stroke="#2a1a14" stroke-width="14"/>`;
      g += glow(540, 700, 300, '#ffd090', 0.4) + `<path d="M540,500 L540,640" stroke="#1a1008" stroke-width="4"/><path d="M490,640 L590,640 L570,690 L510,690 Z" fill="#c88a3a"/>`;
      g += `<rect x="-400" y="1520" width="1880" height="800" fill="${V('#6a4a36', 0.05, 0.35)}"/>`;
      const lgS = geo(300, 1520, 1.15, { ...LAO, pose: 'sit' });
      const push = io(clamp((t - at(0.3)) / 1.6));
      const glance = t > at(2.7) && t < at(3.4) ? -1 : 1;
      const bg = geo(780, 1520, 1.1, { ...BAO, pose: 'sit' });
      // стулья
      g += [[300, 1520], [780, 1520]].map(([x, y]) => `<rect x="${x - 100}" y="${y - 300}" width="200" height="300" rx="14" fill="${V('#7a3a22', 0.15, 0.35)}"/><rect x="${x - 110}" y="${y - 8}" width="220" height="26" rx="8" fill="${V('#8a4a2a', 0.2, 0.3)}"/><rect x="${x - 96}" y="${y + 16}" width="14" height="${1730 - y}" fill="#3a1e12"/><rect x="${x + 82}" y="${y + 16}" width="14" height="${1730 - y}" fill="#3a1e12"/>`).join('');
      g += lao(300, 1520, 1.15, { pose: 'sit', sitLegs: true, shin: 190, look: 0.7, worried: true, frown: -0.5, blink: blink(t, 1.4), nod: wave(t, 0.5),
        R: [lerp(450, 610, push), 1400], L: [360, lgS.sy + 200] });
      g += bao(780, 1520, 1.1, { pose: 'sit', sitLegs: true, shin: 190, look: glance, frown: 0.5, blink: blink(t, 2.3), nod: wave(t, 0.4),
        L: [780 + 50, bg.sy + 110], R: [780 - 40, bg.sy + 100] });
      // стол поверх ног
      g += `<rect x="330" y="1400" width="420" height="34" rx="8" fill="${V('#c89a6a', 0.2, 0.3)}"/><rect x="530" y="1430" width="22" height="300" fill="#5a3a22"/><ellipse cx="540" cy="1730" rx="90" ry="14" fill="#3a2214"/>`;
      const cx = lerp(450, 610, push);
      g += `<path d="M${cx - 30},1360 L${cx + 30},1360 L${cx + 24},1402 L${cx - 24},1402 Z" fill="#f4f0e8"/><path d="M${cx + 30},1370 q22,4 0,24" stroke="#f4f0e8" stroke-width="7" fill="none"/>`;
      for (let i = 0; i < 3; i++) { const kk = (t * 0.5 + i / 3) % 1; g += `<path d="M${cx - 10 + i * 10},${1350 - kk * 80} q-10,-20 0,-40" stroke="#fff" stroke-width="4" fill="none" opacity="${0.4 * (1 - kk)}"/>`; }
      return [g, grade('#ffb880', 0.12), topShade(760, 0.5)];
    })();
    const B = (() => {
      const kb = ease(clamp((t - at(3.4)) / 3));
      let g = `<rect x="-400" y="-400" width="1880" height="2720" fill="${grad([[0, '#5a4a36'], [1, '#8a7050']])}"/>`;
      g += `<rect x="-400" y="760" width="1880" height="800" fill="#a88a62"/>`;
      for (let x = -360; x < 1480; x += 120) g += `<path d="M${x},760 L${x},1560" stroke="#8a6e4a" stroke-width="4" opacity="0.5"/>`;
      g += `<rect x="-400" y="1560" width="1880" height="800" fill="${V('#6a5034', 0.05, 0.35)}"/>`;
      // тумба и телевизор
      g += `<rect x="560" y="1360" width="420" height="300" fill="${V('#5a3a22', 0.2, 0.3)}"/><rect x="580" y="1660" width="20" height="40" fill="#3a2214"/><rect x="940" y="1660" width="20" height="40" fill="#3a2214"/>`;
      g += `<rect x="580" y="1040" width="380" height="320" rx="30" fill="#2a2420"/>`;
      def(`<clipPath id="tv"><rect x="606" y="1066" width="328" height="268" rx="20"/></clipPath>`);
      const fall = clamp((t - at(4.0)) / 0.9);
      const fy = lerp(1140, 1420, fall * fall), fr = fall * 120;
      let tv = `<rect x="606" y="1066" width="328" height="268" fill="${grad([[0, '#9ac0d8'], [1, '#e0d8c0']])}"/><path d="M606,1190 L760,1150 L760,1334 L606,1334 Z" fill="#3a3a44"/><path d="M600,1196 L770,1150" stroke="#5a5a66" stroke-width="10"/>`;
      tv += `<g transform="translate(0 ${fy - 1140}) rotate(${fr} 740 1120)">${person(740, 1150, 0.18, { shirt: '#2a2a30', pants: '#2a2a30', skin: '#2a2a30', hair: '#1a1a1a', sil: 'url(#soft)' })}</g>`;
      for (let i = 0; i < 6; i++) tv += `<rect x="606" y="${1066 + ((t * 120 + i * 50) % 268)}" width="328" height="3" fill="#fff" opacity="0.12"/>`;
      g += `<g clip-path="url(#tv)">${tv}</g>` + glow(770, 1200, 260, '#c8e0ff', 0.25) + `<path d="M720,1040 L680,960 M820,1040 L860,960" stroke="#2a2420" stroke-width="6"/>`;
      // маленькая Бао с рисунком
      const kx = 330, ky = 1720, ks = 0.72, kg = geo(kx, ky, ks, BAO);
      const pk = [kx + 40, kg.sy + 80];
      g += shadow(kx, ky, 90, 0.3) + bao(kx, ky, ks, { head: 0.9, legs: 1.0, look: 0.8, frown: 0.2, worried: true, blink: blink(t, 1.1), shirt: '#f0c8c0', stripes: false, pants: '#6a7aa8',
        R: [kx + 140, kg.sy + 60], L: [kx - 20, kg.sy + 70] });
      g += `<g transform="rotate(-6 ${kx + 60} ${kg.sy + 70})"><rect x="${kx - 40}" y="${kg.sy + 10}" width="190" height="140" fill="#fbf8ee" stroke="#c8b898" stroke-width="3"/><circle cx="${kx + 20}" cy="${kg.sy + 40}" r="14" fill="#f0c080" stroke="#3a5aa0" stroke-width="4"/><path d="M${kx + 20},${kg.sy + 54} v36 l-14,26 M${kx + 20},${kg.sy + 90} l14,26 M${kx + 20},${kg.sy + 66} l-22,-10 M${kx + 20},${kg.sy + 66} L${kx + 70},${kg.sy + 82}" stroke="#3a5aa0" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="${kx + 90}" cy="${kg.sy + 66}" r="10" fill="#f0c080" stroke="#d04a3a" stroke-width="4"/><path d="M${kx + 90},${kg.sy + 76} v24 l-10,18 M${kx + 90},${kg.sy + 100} l10,18 M${kx + 90},${kg.sy + 84} L${kx + 70},${kg.sy + 82}" stroke="#d04a3a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M${kx + 130},${kg.sy + 30} l6,-12 l6,12 l-12,-6 h12 Z" fill="#e0b030"/><text x="${kx + 55}" y="${kg.sy + 140}" font-family="Montserrat, sans-serif" font-weight="800" font-size="22" fill="#d04a3a" text-anchor="middle">ПАПА</text></g>`;
      void pk;
      return [g, `<rect x="-400" y="-400" width="1880" height="2720" fill="#7a5a30" opacity="0.18" style="mix-blend-mode:multiply"/>`, grade('#ffcc88', 0.2), topShade(760, 0.55)];
    })();
    const kb = ease(clamp((t - at(3.4)) / 3));
    return {
      cam: cut < 0.01 ? { z: lerp(1.0, 1.08, ease(clamp(t / at(3.4)))), x: lerp(20, -10, ease(clamp(t / at(3.4)))), y: 0 } : { z: lerp(1.04, 1.12, kb), x: lerp(0, -30, kb), y: 0 },
      els: cut >= 0.99 ? B : [...A, `<g opacity="${cut}">${B.join('')}</g>`],
    };
  },

  // 7. Тёмный зал старого кинотеатра, ракурс 3/4. Слои: тёмная стена, экран слева вверху (x 70–720, y 760–1150, ниже зоны текста)
  // с мерцающими сепия-силуэтами трюков по очереди (висит сбоку автобуса → прыжок между крышами → скольжение по шесту),
  // луч проектора сверху справа → ряд пустых кресел → Лао (x 760, сидит в первом ряду 1600, ноги видны) смотрит на экран (look −1, lookUp),
  // свет экрана на лице; на «комка в горле» (4.3) по щеке катится слеза. Стикер молодого Джеки слева внизу на «Джеки» (1.8).
  cinema(t, T) {
    const k = ease(clamp(t / T));
    let g = `<rect x="-400" y="-400" width="1880" height="2720" fill="${grad([[0, '#0e0a10'], [1, '#1a1018']])}"/>`;
    // луч проектора
    g += `<path d="M1200,500 L70,760 L70,1150 L1200,560 Z" fill="${grad([[0, '#fff0c0', 0.0], [1, '#fff0c0', 0.12]], false)}"/>`;
    // экран
    def(`<clipPath id="scr7"><rect x="70" y="760" width="650" height="390"/></clipPath>`);
    const fl = 0.85 + 0.15 * Math.abs(wave(t, 7.3)) * Math.abs(wave(t, 3.1));
    const ci = t < at(2.3) ? 1 : t < at(4.5) ? 2 : 0, ck = (t % 1.9) / 1.9;
    let s = `<rect x="70" y="760" width="650" height="390" fill="${grad([[0, '#e8d8b0'], [1, '#b8a070']])}"/>`;
    const sil = '#2a2014';
    if (ci === 0) { // висит сбоку автобуса, автобус едет
      const bx = lerp(140, 40, ck);
      s += `<rect x="${bx}" y="900" width="600" height="190" rx="20" fill="${sil}"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${bx + 30 + i * 110}" y="925" width="80" height="60" fill="#c8b080"/>`).join('')}<circle cx="${bx + 120}" cy="1095" r="34" fill="${sil}"/><circle cx="${bx + 480}" cy="1095" r="34" fill="${sil}"/>`;
      s += `<g transform="rotate(${wave(t, 2) * 8} ${bx + 330} 930)"><path d="M${bx + 330},930 L${bx + 330},1010 M${bx + 330},1010 L${bx + 300},1060 M${bx + 330},1010 L${bx + 370},1050 M${bx + 330},950 L${bx + 300},925" stroke="${sil}" stroke-width="14" stroke-linecap="round"/><circle cx="${bx + 330}" cy="912" r="18" fill="${sil}"/></g>`;
      s += `<path d="M70,1120 L720,1120" stroke="#8a7a5a" stroke-width="6"/>`;
    } else if (ci === 1) { // прыжок между крышами
      s += `<path d="M70,1000 L300,1000 L300,1150 L70,1150 Z M470,1040 L720,1040 L720,1150 L470,1150 Z" fill="${sil}"/>`;
      const jx = lerp(250, 520, ck), jy = 1000 - Math.sin(ck * Math.PI) * 150;
      s += `<g transform="rotate(${ck * 40 - 20} ${jx} ${jy - 40})"><circle cx="${jx}" cy="${jy - 90}" r="18" fill="${sil}"/><path d="M${jx},${jy - 70} L${jx},${jy - 20} L${jx - 40},${jy + 10} M${jx},${jy - 20} L${jx + 40},${jy} M${jx},${jy - 60} L${jx + 45},${jy - 90} M${jx},${jy - 60} L${jx - 45},${jy - 80}" stroke="${sil}" stroke-width="14" stroke-linecap="round" fill="none"/></g>`;
    } else { // скольжение по шесту вниз
      s += `<rect x="380" y="760" width="12" height="390" fill="${sil}"/>`;
      const py = lerp(800, 1060, ck);
      s += `<circle cx="386" cy="${py}" r="18" fill="${sil}"/><path d="M386,${py + 18} L386,${py + 70} L360,${py + 110} M386,${py + 70} L410,${py + 110} M386,${py + 30} L392,${py - 20}" stroke="${sil}" stroke-width="14" stroke-linecap="round"/>` + [0, 1, 2].map((i) => `<circle cx="${380 + (i - 1) * 14}" cy="${py - 30 - ((t * 200 + i * 40) % 120)}" r="5" fill="#fff8d0" opacity="0.8"/>`).join('');
    }
    for (let i = 0; i < 5; i++) s += `<rect x="${70 + ((i * 173 + t * 900) % 650)}" y="760" width="2" height="390" fill="#2a2014" opacity="0.25"/>`;
    g += `<g opacity="${fl}" clip-path="url(#scr7)">${s}</g><rect x="70" y="760" width="650" height="390" fill="none" stroke="#2a1a10" stroke-width="14"/>`;
    g += glow(400, 960, 520, '#ffe8b0', 0.18 * fl);
    // ряд кресел
    g += `<rect x="-400" y="1600" width="1880" height="800" fill="#1a0e12"/>`;
    [140, 420, 1060].forEach((x) => { g += `<rect x="${x - 110}" y="1300" width="220" height="300" rx="30" fill="${V('#8a1a22', 0.2, 0.4)}"/><rect x="${x - 120}" y="1560" width="240" height="60" rx="14" fill="${V('#6a1218', 0.2, 0.3)}"/><rect x="${x - 10}" y="1620" width="20" height="120" fill="#2a1a1a"/>`; });
    // кресло Лао
    g += `<rect x="650" y="1280" width="220" height="320" rx="30" fill="${V('#8a1a22', 0.2, 0.4)}"/><rect x="640" y="1560" width="240" height="60" rx="14" fill="${V('#6a1218', 0.2, 0.3)}"/><rect x="750" y="1620" width="20" height="120" fill="#2a1a1a"/>`;
    const lx = 760, ly = 1580, ls = 1.25, lg = geo(lx, ly, ls, { ...LAO, pose: 'sit' });
    g += lao(lx, ly, ls, { pose: 'sit', sitLegs: true, shin: 170, look: -1, lookUp: 0.5, frown: -0.6, worried: true, blink: blink(t, 2.6), nod: wave(t, 0.3) * 0.8,
      L: [lx - 70, lg.sy + 200], R: [lx + 60, lg.sy + 200] });
    // свет экрана на лице
    g += glow(lx - 60, lg.headY, 180, '#ffe8b0', 0.22 * fl);
    // слеза
    const tear = clamp((t - at(4.5)) / 1.2);
    if (tear > 0) { const hr = 90 * ls * PROPS.head; g += `<path d="M${lx - hr * 0.42},${lg.headY + 14 + tear * 70} q-7,12 0,18 q7,-6 0,-18 Z" fill="#cfe8ff" opacity="${0.9 * Math.min(1, tear * 4)}"/><path d="M${lx - hr * 0.42},${lg.headY + 10} L${lx - hr * 0.42},${lg.headY + 10 + tear * 70}" stroke="#cfe8ff" stroke-width="3" opacity="0.5"/>`; }
    return {
      cam: { z: lerp(1.0, 1.1, k), x: lerp(0, -40, k), y: lerp(0, -30, k) },
      els: [g, sticker(STICKERS.role, t, 0), sticker(STICKERS.young, t, 1), grade('#ffb070', 0.1), topShade(760, 0.5)],
    };
  },

  // 8. Посадка-выстрел: закат у ворот студии. Лао (x 340, ноги 1820, s 1.45) гладит морду коня (x 840, s 1.0, смотрит влево);
  // на «Сможет» (0.13) поворачивается к зрителю; на «хоть раз» (3.33) вдали у ворот слева появляется Бао (x 95, ноги 1290, s 0.42),
  // на «дочери» (4.33) Лао оборачивается к ней. Мягкий наезд.
  sunset(t, T) {
    const k = ease(clamp(t / T));
    return { cam: { z: lerp(1.02, 1.12, k), x: lerp(0, 10, k), y: lerp(20, -10, k) }, els: dusk(t, { turnAt: at(0.1), bao: at(3.3), back: at(4.3) }) };
  },

  // 1. ХУК. План А (0–2.55): съёмка трюка. Крупный павильон, край черепичной крыши y≈1000. Лао (x 560, s 1.0) с t=0 балансирует
  // на краю, на «падал» (0.8) срывается: летит вниз с поворотом на синие маты (y 1740), лицо видно; на «фильмов» (1.93) лёжа
  // поднимает большой палец. Камера на штативе справа. Камера кадра следует за ним вниз.
  // Растворение на «а теперь» (2.57) → План Б: закат, пустой двор, Лао один гладит коня, грустный.
  roof(t, T) {
    const cut = dissolve(t, at(2.5), 0.5);
    const A = (() => {
      let g = studio(t, { sky: ['#5a9ad8', '#a8d0ee', '#fbe8c8'] });
      g += pavilion(140, 1420, 780, 400, t, { roof: '#3a3a48' });
      g += `<rect x="380" y="1700" width="640" height="110" rx="20" fill="${V('#3a6ad0', 0.2, 0.3)}"/><path d="M540,1700 L540,1810 M700,1700 L700,1810 M860,1700 L860,1810" stroke="#2a4aa0" stroke-width="5"/>`;
      g += `<path d="M930,1520 L880,1780 M930,1520 L980,1780" stroke="#2a2a30" stroke-width="10"/><rect x="870" y="1430" width="130" height="90" rx="10" fill="#22222a"/><rect x="830" y="1450" width="44" height="44" rx="6" fill="#1a1a20"/><circle cx="960" cy="1440" r="8" fill="#e03a2a" opacity="${(t % 1) < 0.5 ? 1 : 0.3}"/>`;
      const fall = clamp((t - at(0.75)) / 0.75), ff = fall * fall;
      const x = lerp(560, 720, ff), y = lerp(1000, 1740, ff), rot = lerp(0, -82, io(fall));
      const bal = fall > 0 ? 0 : wave(t, 1.6) * 6;
      const lg = geo(x, y, 1.0, LAO);
      const thumb = io(clamp((t - at(1.9)) / 0.3));
      let who;
      if (fall < 1) who = `<g transform="rotate(${rot + bal} ${x} ${y - 200})">${lao(x, y, 1.0, { look: 0.3, frown: fall > 0 ? -0.9 : -0.3, worried: true, blink: false,
        L: [x - 200, lg.sy - 40 + wave(t, 2.2) * 30], R: [x + 200, lg.sy - 40 - wave(t, 2.2) * 30] })}</g>`;
      else who = `<g transform="rotate(-82 ${x} ${y - 60})">${lao(x, y + 60, 1.0, { look: 0, smile: true, frown: -0.3, blink: blink(t, 0.3),
        R: [x + 60, lerp(lg.sy + 260, lg.sy, thumb)], L: down(x, y + 60, 1.0, LAO, -1) })}</g>`;
      g += who + dustPuff(700, 1720, (t - at(1.5)) / 0.8, 1.2);
      return [g, grade('#ffd8a0', 0.12), topShade(760, 0.45)];
    })();
    const B = dusk(t, { sad: true });
    const ka = ease(clamp(t / at(2.5))), kb = ease(clamp((t - at(2.5)) / 2));
    const fy = clamp((t - at(0.75)) / 0.75);
    return {
      cam: cut < 0.01 ? { z: lerp(1.3, 1.36, ka), x: lerp(-30, 30, fy), y: lerp(230, -700, fy * fy) } : { z: lerp(1.02, 1.08, kb), x: 0, y: lerp(10, 0, kb) },
      els: cut >= 0.99 ? B : [...A, `<g opacity="${cut}">${B.join('')}</g>`],
    };
  },
};

run(shots);
