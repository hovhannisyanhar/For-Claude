// «Аллея кошмаров» (Nightmare Alley, 2021) — 9 сцен в 2D-векторе. Имя плана = set сцены в videos/nightmare-alley/script.json.
// Режиссура — videos/nightmare-alley/storyboard.md: у каждой сцены свой план, ракурс и движение камеры, события — на словах озвучки.
// Стэн — тёмные волосы зачёсаны назад, тонкие усики, без бороды (примета во всех сценах). Ярмарка: шляпа, коричневое пальто, саквояж;
// клуб: фрак, белая бабочка, чёрная повязка с вышитым глазом; гримёрка: белая рубашка; отель: серый костюм.
// Зина — светлые кудри, ободок с бусинами, шаль. Пит — седой, усы, подтяжки. Лилит — платиновые волны, красная помада, тёмный костюм с бантом.
// Судья — седой, тёмное пальто. Свет: дождливая ночь (1) → янтарь шатра (2) → лампа в вагончике (3) → золото клуба (4–5) → лампочки
// гримёрки (6) → свеча (7) → молния над ярмаркой (8) → синий снег и тёплая лампа (9).
// Зона текста y≈290–700 — лица ниже 720; ниже 1500 — без главного; правые ~150 px — без главного.
import { run, person, setProportions, V, R, grad, glow, rnd, reseed, shade, lerp, clamp, wave } from './core.js';

const PROPS = { head: 0.64, legs: 1.3, torso: 1.15, slim: 0.9, hand: 0.72 };
setProportions(PROPS);
const D = 4 / 30; // AUDIO_DELAY
const at = (w) => w + D; // секунда слова озвучки в клипе
const io = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const on = (t, w, d = 0.3) => io(clamp((t - at(w)) / d));
const blink = (t, ph = 0) => ((t + ph) % 3.7) < 0.13;
const grade = (c, op) => `<rect x="-900" y="-900" width="2880" height="3720" fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;
const tint = (c, op) => `<rect x="-900" y="-900" width="2880" height="3720" fill="${c}" opacity="${op}"/>`;
const topShade = (h = 820, a = 0.55) => `<rect x="-900" y="-900" width="2880" height="${h + 900}" fill="${grad([[0, '#000', a], [0.6, '#000', a * 0.4], [1, '#000', 0]])}"/>`;
const par = (dx, dy, svg) => `<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})">${svg}</g>`;
const txt = (x, y, s, size, c, op = 1, rot = 0, weight = 700, font = 'Montserrat, Manrope, sans-serif', ls = 2) => `<text x="${x}" y="${y}" font-family="${font}" font-weight="${weight}" font-size="${size}" letter-spacing="${ls}" fill="${c}" opacity="${op}" text-anchor="middle"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}>${s}</text>`;
const camTo = (z, fx, fy, sx, sy) => ({ z, x: sx - 540 - z * (fx - 540), y: sy - 960 - z * (fy - 960) });

// ---------- персонажи ----------
const STAN = { skin: '#e6b48e', hair: '#241812', iris: '#4a7aa8', beard: false, moustache: true, frown: 0.2, slim: 0.88 };
const STAN_COAT = { ...STAN, shirt: '#6a4830', pants: '#3a3026', coat: true, inner: '#8a7a64', fedora: '#3a322c' };
const STAN_TUX = { ...STAN, shirt: '#16161a', pants: '#16161a', tux: true };
const STAN_SHIRT = { ...STAN, shirt: '#f2eee6', pants: '#1a1a1e', braces: '#1a1a1e', looseBow: true };
const STAN_SUIT = { ...STAN, shirt: '#55534e', pants: '#45433e', suit: true, tie: '#5a2440' };
const ZEENA = { skin: '#f0c8a6', hair: '#e8cc8a', iris: '#4a6a5a', beard: false, longHair: true, curls: true, headband: true, shirt: '#3a2030', pants: '#3a2030', shawl: '#a8304a', lips: '#b8283a', frown: 0.05, slim: 0.86 };
const PETE = { skin: '#e2b498', hair: '#c8c4bc', iris: '#5a6a7a', beard: false, moustache: true, frown: -0.25, worried: true, shirt: '#d8ccb0', pants: '#4a4034', braces: '#3a2a20', slim: 0.82 };
const LILITH = { skin: '#f2cfb4', hair: '#f2e4bc', iris: '#5a7a8a', beard: false, longHair: true, waves: true, lips: '#c8102e', shirt: '#1e1c22', pants: '#1e1c22', bowNeck: true, frown: 0.45, slim: 0.84 };
const JUDGE = { skin: '#e8bca0', hair: '#d8d4cc', iris: '#4a4a4a', beard: false, moustache: false, frown: -0.2, worried: true, shirt: '#2a2a30', pants: '#2a2a30', suit: true, tie: '#3a3a5a', bald: true, slim: 0.9 };
const CLIENT = { skin: '#f0c4a4', hair: '#6a3a24', iris: '#3a2a1a', beard: false, longHair: true, shirt: '#3a5a7a', pants: '#3a5a7a', cloche: '#7a2a3a', frown: -0.1, slim: 0.82 };

function geo(x, y, s, o = {}) {
  const p = { ...PROPS, ...o };
  const hs = s * p.head, hr = 90 * hs;
  const pose = o.pose || 'stand';
  const legH = (pose === 'crouch' ? 90 : pose === 'sit' ? 0 : 210) * p.legs;
  const ty = y - legH * s, top = ty - 210 * s * p.torso;
  return { hs, hr, top, ty, headY: top - hr * 0.8 + (o.nod || 0) * 6 * hs, sy: top + 38 * s };
}
// одежда фильма поверх торса (под руками и головой) + детали лица (поверх головы)
function dress(x, y, s, o) {
  const { hs, hr, top, ty, headY } = geo(x, y, s, o);
  let b = '', front = '';
  const lapels = (c, satin) => [-1, 1].map((sd) => `<path d="M${x + sd * 30 * s},${top - 6 * s} L${x + sd * 72 * s},${top + 44 * s} L${x + sd * 30 * s},${top + 150 * s} L${x + sd * 8 * s},${top + 150 * s} Z" fill="${satin ? V(c, 0.3, 0.1) : shade(c, -0.12)}" stroke="${shade(c, 0.18)}" stroke-width="${2 * s}"/>`).join('');
  if (o.coat) { // длинное пальто нараспашку до колен, под ним вязаный кардиган и рубашка
    b += `<path d="M${x - 30 * s},${top - 2 * s} L${x + 30 * s},${top - 2 * s} L${x + 26 * s},${ty} L${x - 26 * s},${ty} Z" fill="${V(o.inner, 0.1, 0.2)}"/><path d="M${x - 14 * s},${top - 2 * s} L${x},${top + 40 * s} L${x + 14 * s},${top - 2 * s} Z" fill="#e8e0d0"/>`;
    [-1, 1].forEach((sd) => { b += `<path d="M${x + sd * 28 * s},${top - 6 * s} L${x + sd * 104 * s},${top + 30 * s} L${x + sd * 112 * s},${ty + 170 * s} L${x + sd * 34 * s},${ty + 176 * s} Z" fill="${V(o.shirt, 0.15, 0.25)}" stroke="${shade(o.shirt, -0.35)}" stroke-width="${3 * s}"/>`; b += `<path d="M${x + sd * 30 * s},${top - 6 * s} L${x + sd * 78 * s},${top + 60 * s} L${x + sd * 34 * s},${top + 110 * s}" fill="${shade(o.shirt, -0.18)}"/>`; b += `<rect x="${x + sd * 70 * s - 22 * s}" y="${ty - 20 * s}" width="${44 * s}" height="${8 * s}" fill="${shade(o.shirt, -0.35)}"/>`; });
  }
  if (o.tux) { // фрак: белая манишка, атласные лацканы, белый жилет, бабочка
    b += `<path d="M${x - 34 * s},${top - 2 * s} L${x + 34 * s},${top - 2 * s} L${x + 26 * s},${ty - 10 * s} L${x - 26 * s},${ty - 10 * s} Z" fill="${V('#f6f4ee', 0.05, 0.12)}"/>`;
    for (let i = 0; i < 3; i++) b += `<circle cx="${x}" cy="${top + (70 + i * 40) * s}" r="${4 * s}" fill="#d8d4c8"/>`;
    b += lapels('#26262c', true);
  }
  if (o.suit) { // костюм: рубашка, галстук, лацканы, платок
    b += `<path d="M${x - 32 * s},${top - 2 * s} L${x + 32 * s},${top - 2 * s} L${x},${top + 110 * s} Z" fill="#ece8de"/><path d="M${x - 9 * s},${top + 6 * s} L${x + 9 * s},${top + 6 * s} L${x + 11 * s},${top + 120 * s} L${x},${top + 134 * s} L${x - 11 * s},${top + 120 * s} Z" fill="${o.tie}"/>`;
    b += lapels(o.shirt);
    b += `<path d="M${x - 78 * s},${top + 92 * s} l${30 * s},0 l${-4 * s},${12 * s} l${-22 * s},0 Z" fill="#f4f0e6"/>`;
  }
  if (o.braces) [-1, 1].forEach((sd) => b += `<path d="M${x + sd * 50 * s},${top} L${x + sd * 40 * s},${ty}" stroke="${o.braces}" stroke-width="${9 * s}"/>`);
  if (o.braces) b += `<path d="M${x - 12 * s},${top - 2 * s} L${x},${top + 30 * s} L${x + 12 * s},${top - 2 * s}" fill="${shade(o.shirt, -0.12)}"/>`;
  if (o.looseBow) b += `<path d="M${x - 4 * s},${top + 8 * s} q${-30 * s},${30 * s} ${-50 * s},${80 * s} M${x + 4 * s},${top + 8 * s} q${24 * s},${24 * s} ${34 * s},${70 * s}" stroke="#16161a" stroke-width="${8 * s}" fill="none" stroke-linecap="round"/>`;
  if (o.shawl) { b += `<path d="M${x - 112 * s},${top + 30 * s} Q${x},${top - 20 * s} ${x + 112 * s},${top + 30 * s} L${x + 60 * s},${top + 150 * s} Q${x},${top + 190 * s} ${x - 60 * s},${top + 150 * s} Z" fill="${V(o.shawl, 0.2, 0.25)}"/>`; for (let i = -5; i <= 5; i++) b += `<path d="M${x + i * 12 * s},${top + 160 * s + Math.abs(i) * -6 * s} l0,${22 * s}" stroke="${shade(o.shawl, 0.25)}" stroke-width="${3 * s}"/>`; b += `<circle cx="${x}" cy="${top + 40 * s}" r="${12 * s}" fill="#e8c86a"/>`; }
  if (o.bowNeck) { b += `<path d="M${x - 30 * s},${top - 4 * s} L${x},${top + 70 * s} L${x + 30 * s},${top - 4 * s} Z" fill="${shade(o.skin, -0.05)}"/>` + lapels(o.shirt); b += `<path d="M${x},${top + 20 * s} L${x - 46 * s},${top - 4 * s} L${x - 40 * s},${top + 46 * s} Z M${x},${top + 20 * s} L${x + 46 * s},${top - 4 * s} L${x + 40 * s},${top + 46 * s} Z" fill="#141216"/><circle cx="${x}" cy="${top + 20 * s}" r="${9 * s}" fill="#141216"/>`; }
  // лицо: повязка, ободок, губы, волосы
  if (o.tux) front += `<path d="M${x - 24 * hs},${top + 4 * s} L${x - 6 * hs},${top + 12 * s} L${x - 24 * hs},${top + 22 * s} Z M${x + 24 * hs},${top + 4 * s} L${x + 6 * hs},${top + 12 * s} L${x + 24 * hs},${top + 22 * s} Z" fill="#fbfaf4" stroke="#c8c4b8" stroke-width="${1.5 * s}"/><circle cx="${x}" cy="${top + 13 * s}" r="${5 * s}" fill="#fbfaf4"/>`;
  if (o.blind !== undefined) { // повязка на глаза с вышитым глазом; blind 1 — на глазах, 0 — поднята на лоб
    const by = headY + 2 * hs - (1 - o.blind) * 62 * hs;
    front += `<path d="M${x - hr * 0.98},${by - 18 * hs} Q${x},${by - 28 * hs} ${x + hr * 0.98},${by - 18 * hs} L${x + hr * 0.96},${by + 20 * hs} Q${x},${by + 30 * hs} ${x - hr * 0.96},${by + 20 * hs} Z" fill="#0e0e12"/>`;
    front += `<path d="M${x - 22 * hs},${by} Q${x},${by - 16 * hs} ${x + 22 * hs},${by} Q${x},${by + 16 * hs} ${x - 22 * hs},${by} Z" fill="none" stroke="#d8a84a" stroke-width="${3 * hs}"/><circle cx="${x}" cy="${by}" r="${6 * hs}" fill="#d8a84a"/>`;
  }
  if (o.headband) { front += `<path d="M${x - hr * 0.98},${headY - hr * 0.3} Q${x},${headY - hr * 0.78} ${x + hr * 0.98},${headY - hr * 0.3}" stroke="#2a7a6a" stroke-width="${12 * hs}" fill="none"/>`; for (let i = -4; i <= 4; i++) { const a = i / 4; front += `<circle cx="${x + a * hr * 0.9}" cy="${headY - hr * 0.62 + a * a * hr * 0.26}" r="${4.5 * hs}" fill="#f2e2a8"/>`; } }
  if (o.curls) for (const sd of [-1, 1]) for (let j = 0; j < 3; j++) front += `<circle cx="${x + sd * hr * (1.02 + j * 0.04)}" cy="${headY + hr * (-0.1 + j * 0.42)}" r="${hr * 0.26}" fill="${V(o.hair, 0.2, 0.15)}"/>`;
  if (o.waves) for (const sd of [-1, 1]) { front += `<path d="M${x + sd * hr * 0.3},${headY - hr * 1.0} Q${x + sd * hr * 1.15},${headY - hr * 0.95} ${x + sd * hr * 1.0},${headY - hr * 0.2} Q${x + sd * hr * 1.3},${headY + hr * 0.3} ${x + sd * hr * 1.05},${headY + hr * 0.85} Q${x + sd * hr * 0.85},${headY + hr * 0.5} ${x + sd * hr * 0.78},${headY - hr * 0.3} Q${x + sd * hr * 0.6},${headY - hr * 0.75} ${x + sd * hr * 0.3},${headY - hr * 1.0} Z" fill="${V(o.hair, 0.25, 0.12)}"/>`; }
  if (o.waves) front += `<path d="M${x - hr * 0.9},${headY - hr * 0.35} Q${x - hr * 0.3},${headY - hr * 1.05} ${x + hr * 0.5},${headY - hr * 0.7}" stroke="${shade(o.hair, -0.15)}" stroke-width="${5 * hs}" fill="none" opacity="0.6"/>`;
  if (o.lips) front += `<path d="M${x - 20 * hs},${headY + 58 * hs} Q${x - 8 * hs},${headY + 50 * hs} ${x},${headY + 55 * hs} Q${x + 8 * hs},${headY + 50 * hs} ${x + 20 * hs},${headY + 58 * hs} Q${x},${headY + 72 * hs} ${x - 20 * hs},${headY + 58 * hs} Z" fill="${o.lips}"/>`;
  if (o.bald) front += `<ellipse cx="${x}" cy="${headY - hr * 0.62}" rx="${hr * 0.62}" ry="${hr * 0.34}" fill="${R(o.skin, 0.25, 0.1)}"/>`;
  if (o.slick) front += `<path d="M${x - hr * 0.7},${headY - hr * 0.7} Q${x},${headY - hr * 1.0} ${x + hr * 0.75},${headY - hr * 0.62}" stroke="${shade(o.hair, 0.35)}" stroke-width="${4 * hs}" fill="none" opacity="0.7"/>`;
  if (o.cloche) front += `<path d="M${x - hr * 1.1},${headY - hr * 0.25} Q${x - hr * 1.0},${headY - hr * 1.35} ${x},${headY - hr * 1.3} Q${x + hr * 1.0},${headY - hr * 1.35} ${x + hr * 1.1},${headY - hr * 0.25} Q${x},${headY - hr * 0.6} ${x - hr * 1.1},${headY - hr * 0.25} Z" fill="${V(o.cloche, 0.2, 0.25)}"/><path d="M${x - hr * 1.0},${headY - hr * 0.55} Q${x},${headY - hr * 0.9} ${x + hr * 1.0},${headY - hr * 0.55}" stroke="#1a1a1a" stroke-width="${7 * hs}" fill="none"/>`;
  if (o.grin) front += `<path d="M${x - 24 * hs},${headY + 60 * hs} Q${x + 4 * hs},${headY + 72 * hs} ${x + 28 * hs},${headY + 54 * hs}" stroke="#8a3a30" stroke-width="${5 * hs}" fill="none" stroke-linecap="round" opacity="${o.grin}"/>`;
  if (o.wet) for (let i = 0; i < 4; i++) { const p = ((o.wet + i * 0.27) % 1); front += `<ellipse cx="${x + (-hr * 1.3 + i * hr * 0.85)}" cy="${headY - hr * 0.55 + p * 120 * hs}" rx="${3 * hs}" ry="${6 * hs}" fill="#bcd8ff" opacity="${0.8 * (1 - p)}"/>`; }
  return { b, front };
}
// руки: двухзвенные, с обводкой, без растяжения
function arm(x, y, s, o, side, target, item) {
  const { top } = geo(x, y, s, o);
  const sl = o.slim ?? PROPS.slim;
  const Sx = x + side * 98 * s * sl, Sy = top + 38 * s;
  const L1 = 120 * s * (o.armK ?? 1), L2 = 116 * s * (o.armK ?? 1);
  let [Hx, Hy] = target || [x + side * 106 * s * sl, Sy + 230 * s];
  let dx = Hx - Sx, dy = Hy - Sy, d = Math.hypot(dx, dy);
  const dmax = L1 + L2 - 2, dmin = Math.abs(L1 - L2) + 30 * s;
  if (d > dmax) { Hx = Sx + dx * dmax / d; Hy = Sy + dy * dmax / d; d = dmax; }
  if (d < dmin) { Hx = Sx + dx * dmin / (d || 1); Hy = Sy + dy * dmin / (d || 1); d = dmin; }
  const ux = (Hx - Sx) / d, uy = (Hy - Sy) / d, a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const Px = Sx + ux * a, Py = Sy + uy * a;
  const c1 = [Px - uy * h, Py + ux * h], c2 = [Px + uy * h, Py - ux * h];
  const score = (E) => 0.45 * side * (E[0] - Sx) + (E[1] - Sy);
  const [Ex, Ey] = (o.elbowUp ? score(c1) < score(c2) : score(c1) >= score(c2)) ? c1 : c2;
  const sleeve = o.sleeve || o.shirt, w = 50 * s * sl;
  const line = `M${Sx},${Sy} L${Ex},${Ey} L${Hx},${Hy}`;
  const cx = Hx + (Ex - Hx) * 0.2, cy = Hy + (Ey - Hy) * 0.2, cx2 = Hx + (Ex - Hx) * 0.1, cy2 = Hy + (Ey - Hy) * 0.1;
  let g = `<path d="${line}" stroke="${shade(sleeve, -0.5)}" stroke-width="${w + 7}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  g += `<path d="${line}" stroke="${shade(sleeve, 0.06)}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  g += `<path d="M${Sx + (Ex - Sx) * 0.15},${Sy + (Ey - Sy) * 0.15 - 6 * s} L${Ex},${Ey - 6 * s}" stroke="${shade(sleeve, 0.25)}" stroke-width="${w * 0.25}" fill="none" stroke-linecap="round" opacity="0.5"/>`;
  const cuff = o.tux || o.suit ? '#f4f2ec' : o.coat ? '#8a7a64' : shade(sleeve, -0.25);
  g += `<path d="M${cx},${cy} L${cx2},${cy2}" stroke="${cuff}" stroke-width="${w * 0.86}" stroke-linecap="butt"/>`;
  g += `<circle cx="${Hx}" cy="${Hy}" r="${22 * s}" fill="${R(o.skin)}" stroke="${shade(o.skin, -0.35)}" stroke-width="${2.5 * s}"/>`;
  if (item) g += item(Hx, Hy, s, o, side);
  return g;
}
function figure(x, y, s, o) {
  const { b, front } = dress(x, y, s, o);
  const body = person(x, y, s, { ...o, overlay: b, hideArm: 'both', lean: 0 });
  const arms = (o.noL ? '' : arm(x, y, s, o, -1, o.L, o.LH)) + (o.noR ? '' : arm(x, y, s, o, 1, o.R, o.RH));
  const g = (o.under || '') + body + (front ? `<g>${front}</g>` : '') + `<g filter="url(#soft)">${arms}</g>` + (o.over || '');
  return o.lean ? `<g transform="rotate(${o.lean} ${x} ${y})">${g}</g>` : g;
}
const who = (base) => (x, y, s, o = {}) => figure(x, y, s, { ...base, ...o });
const stanCoat = who(STAN_COAT), stanTux = who(STAN_TUX), stanShirt = who(STAN_SHIRT), stanSuit = who(STAN_SUIT);
const zeena = who(ZEENA), pete = who(PETE), lilith = who(LILITH), judge = who(JUDGE), client = who(CLIENT);
const down = (x, y, s, o, side) => { const g = geo(x, y, s, o); return [x + side * 106 * s * (o.slim ?? PROPS.slim), g.sy + 215 * s]; };

// ---------- предметы ----------
const finger = (hx, hy, s, o) => `<rect x="${hx - 7 * s}" y="${hy - 62 * s}" width="${14 * s}" height="${50 * s}" rx="${7 * s}" fill="${o.skin}" stroke="${shade(o.skin, -0.35)}" stroke-width="${2 * s}"/><circle cx="${hx}" cy="${hy}" r="${21 * s}" fill="${R(o.skin)}" stroke="${shade(o.skin, -0.35)}" stroke-width="${2 * s}"/>`;
const pointAt = (dx, dy) => (hx, hy, s, o) => { const a = Math.atan2(dy, dx) * 180 / Math.PI + 90; return `<g transform="rotate(${a} ${hx} ${hy})">${finger(hx, hy, s, o)}</g>`; };
function satchel(hx, hy, s) { // кожаный саквояж, ручка в кисти
  return `<path d="M${hx - 26 * s},${hy + 4 * s} Q${hx},${hy - 26 * s} ${hx + 26 * s},${hy + 4 * s}" stroke="#4a2a14" stroke-width="${8 * s}" fill="none"/><path d="M${hx - 110 * s},${hy + 20 * s} L${hx + 110 * s},${hy + 20 * s} L${hx + 120 * s},${hy + 150 * s} Q${hx},${hy + 166 * s} ${hx - 120 * s},${hy + 150 * s} Z" fill="${V('#b07a3a', 0.2, 0.3)}" stroke="#5a3418" stroke-width="${4 * s}"/><path d="M${hx - 110 * s},${hy + 40 * s} L${hx + 110 * s},${hy + 40 * s}" stroke="#7a4a20" stroke-width="${6 * s}"/><rect x="${hx - 10 * s}" y="${hy + 34 * s}" width="${20 * s}" height="${16 * s}" fill="#d8b04a"/>`;
}
function bill(x, y, rot, k = 1, c = '#9ab88a') {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><rect x="-60" y="-28" width="120" height="56" rx="4" fill="${V(c, 0.15, 0.2)}" stroke="${shade(c, -0.35)}" stroke-width="3"/><ellipse cx="0" cy="0" rx="18" ry="20" fill="none" stroke="${shade(c, -0.35)}" stroke-width="3"/><rect x="-52" y="-20" width="16" height="12" fill="${shade(c, -0.25)}"/><rect x="36" y="8" width="16" height="12" fill="${shade(c, -0.25)}"/></g>`;
}
function moth(x, y, t, k = 1, op = 1) {
  const f = Math.abs(Math.sin(t * 22));
  return `<g transform="translate(${x} ${y}) scale(${k})" opacity="${op}"><ellipse cx="${-14 * f - 6}" cy="0" rx="${16 * f + 4}" ry="14" fill="#cfc4b0" stroke="#7a6e5a" stroke-width="2"/><ellipse cx="${14 * f + 6}" cy="0" rx="${16 * f + 4}" ry="14" fill="#cfc4b0" stroke="#7a6e5a" stroke-width="2"/><ellipse cx="0" cy="2" rx="5" ry="14" fill="#5a4e3e"/></g>`;
}
function lining(hx, hy, s, k) { // вывернутый пустой карман: белая подкладка свисает из кисти
  if (k <= 0) return '';
  return `<path d="M${hx - 26 * s},${hy + 6 * s} L${hx + 26 * s},${hy + 6 * s} L${hx + 18 * s},${hy + (20 + 70 * k) * s} Q${hx},${hy + (34 + 80 * k) * s} ${hx - 18 * s},${hy + (20 + 70 * k) * s} Z" fill="${V('#f0ece0', 0.05, 0.2)}" stroke="#a8a090" stroke-width="${2.5 * s}"/>`;
}
const rain = (t, n = 70, c = '#bcd0ff', op = 0.35) => { let r = ''; reseed(91); for (let i = 0; i < n; i++) { const x = rnd() * 1500 - 200, sp = 1400 + rnd() * 500, y = ((rnd() * 2400 + t * sp) % 2400) - 300; r += `<path d="M${x},${y} l-10,46" stroke="${c}" stroke-width="2.4" opacity="${op * (0.5 + rnd() * 0.5)}"/>`; } return r; };
const snow = (t, n = 60, x0 = 0, x1 = 1080, y0 = 700, y1 = 1500) => { let r = ''; reseed(55); for (let i = 0; i < n; i++) { const x = x0 + rnd() * (x1 - x0) + wave(t, 0.3 + rnd() * 0.3, rnd() * 6) * 20, sp = 60 + rnd() * 70, y = y0 + ((rnd() * (y1 - y0) + t * sp) % (y1 - y0)); r += `<circle cx="${x}" cy="${y}" r="${2 + rnd() * 4}" fill="#f4f8ff" opacity="${0.5 + rnd() * 0.5}"/>`; } return r; };
function bulbs(pts, t, c = '#ffd890', r = 6, on = 1) { return pts.map(([x, y], i) => { const fl = on * (0.75 + 0.25 * Math.sin(t * 5 + i)); return glow(x, y, r * 4, c, 0.4 * fl) + `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${0.4 + 0.6 * fl}"/>`; }).join(''); }
function wheel(cx, cy, r, t, op = 1) { // колесо обозрения с лампочками
  let g = `<g opacity="${op}"><path d="M${cx - r * 0.55},${cy + r * 1.35} L${cx},${cy} L${cx + r * 0.55},${cy + r * 1.35}" stroke="#3a2c3a" stroke-width="14" fill="none"/>`;
  const a0 = t * 0.12, pts = [];
  for (let i = 0; i < 16; i++) { const a = a0 + i * Math.PI / 8; g += `<path d="M${cx},${cy} L${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}" stroke="#4a3a4a" stroke-width="4"/>`; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  g += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#4a3a4a" stroke-width="8"/>`;
  for (let i = 0; i < 8; i++) { const a = a0 + i * Math.PI / 4, gx = cx + Math.cos(a) * r, gy = cy + Math.sin(a) * r; g += `<rect x="${gx - 18}" y="${gy}" width="36" height="28" rx="6" fill="${['#c8402a', '#e8b03a', '#3a8a8a'][i % 3]}"/>`; }
  return g + bulbs(pts, t, '#ffe2a0', 5) + `</g>`;
}
function tent(x, y, w, h, c1, c2) { // шатёр в полоску: x — центр, y — низ
  let g = `<path d="M${x - w / 2},${y} L${x - w / 2},${y - h * 0.55} L${x},${y - h} L${x + w / 2},${y - h * 0.55} L${x + w / 2},${y} Z" fill="${c1}"/>`;
  for (let i = -3; i <= 3; i += 2) g += `<path d="M${x},${y - h} L${x + i * w / 8},${y - h * 0.55} L${x + (i + 1) * w / 8},${y - h * 0.55} Z" fill="${c2}"/>`;
  for (let i = -3; i <= 3; i += 2) g += `<rect x="${x + i * w / 8}" y="${y - h * 0.55}" width="${w / 8}" height="${h * 0.55}" fill="${c2}" opacity="0.85"/>`;
  return g + `<path d="M${x},${y - h} l0,-30" stroke="#2a1a1a" stroke-width="5"/><path d="M${x},${y - h - 30} l26,8 l-26,8 Z" fill="#c8402a"/>`;
}
// плакат с «чудовищем» (свои придуманные монстры): kind 0 — циклоп, 1 — человек-рыба, 2 — змея с лицом, 3 — паук
function monsterBanner(x, y, w, h, kind, lit, t, label) {
  const cols = ['#c8402a', '#2a7a8a', '#6a8a2a', '#8a3aa8'];
  let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${V('#e8d8a8', 0.1, 0.25)}" stroke="#3a2418" stroke-width="6"/>`;
  const cx = x + w / 2, cy = y + h * 0.5, c = cols[kind % 4];
  g += `<rect x="${x + 10}" y="${y + 10}" width="${w - 20}" height="${h - 20}" fill="${shade(c, -0.35)}"/>`;
  if (kind === 0) g += `<circle cx="${cx}" cy="${cy}" r="${w * 0.3}" fill="${c}"/><circle cx="${cx}" cy="${cy - w * 0.05}" r="${w * 0.12}" fill="#fff8e0"/><circle cx="${cx}" cy="${cy - w * 0.05}" r="${w * 0.06}" fill="#1a0a0a"/><path d="M${cx - w * 0.15},${cy + w * 0.15} l${w * 0.06},${w * 0.06} l${w * 0.06},${-w * 0.06} l${w * 0.06},${w * 0.06} l${w * 0.06},${-w * 0.06}" stroke="#fff8e0" stroke-width="5" fill="none"/>`;
  if (kind === 1) g += `<ellipse cx="${cx}" cy="${cy}" rx="${w * 0.24}" ry="${w * 0.32}" fill="${c}"/><path d="M${cx - w * 0.24},${cy} l${-w * 0.16},${-w * 0.12} l0,${w * 0.24} Z M${cx + w * 0.24},${cy} l${w * 0.16},${-w * 0.12} l0,${w * 0.24} Z" fill="${shade(c, 0.2)}"/><circle cx="${cx - w * 0.09}" cy="${cy - w * 0.08}" r="${w * 0.06}" fill="#ffe860"/><circle cx="${cx + w * 0.09}" cy="${cy - w * 0.08}" r="${w * 0.06}" fill="#ffe860"/><path d="M${cx - w * 0.12},${cy + w * 0.12} Q${cx},${cy + w * 0.2} ${cx + w * 0.12},${cy + w * 0.12}" stroke="#1a0a0a" stroke-width="5" fill="none"/>`;
  if (kind === 2) g += `<path d="M${cx - w * 0.3},${cy + h * 0.3} Q${cx - w * 0.3},${cy} ${cx},${cy + h * 0.05} Q${cx + w * 0.3},${cy + h * 0.1} ${cx + w * 0.1},${cy - h * 0.15}" stroke="${c}" stroke-width="${w * 0.12}" fill="none" stroke-linecap="round"/><circle cx="${cx + w * 0.1}" cy="${cy - h * 0.18}" r="${w * 0.14}" fill="${shade(c, 0.15)}"/><circle cx="${cx + w * 0.06}" cy="${cy - h * 0.2}" r="${w * 0.03}" fill="#ffe860"/><circle cx="${cx + w * 0.15}" cy="${cy - h * 0.2}" r="${w * 0.03}" fill="#ffe860"/><path d="M${cx + w * 0.1},${cy - h * 0.1} l0,${w * 0.08} l${-w * 0.03},${w * 0.03} M${cx + w * 0.1},${cy - h * 0.02} l${w * 0.03},${w * 0.03}" stroke="#e83a3a" stroke-width="3"/>`;
  if (kind === 3) { g += `<ellipse cx="${cx}" cy="${cy}" rx="${w * 0.16}" ry="${w * 0.2}" fill="${c}"/>`; for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) g += `<path d="M${cx + sd * w * 0.1},${cy - w * 0.1 + i * w * 0.07} q${sd * w * 0.2},${-w * 0.12} ${sd * w * 0.32},${w * 0.08 + i * w * 0.04}" stroke="${c}" stroke-width="7" fill="none"/>`; g += `<circle cx="${cx - w * 0.05}" cy="${cy - w * 0.08}" r="${w * 0.035}" fill="#ffe860"/><circle cx="${cx + w * 0.05}" cy="${cy - w * 0.08}" r="${w * 0.035}" fill="#ffe860"/>`; }
  if (label) g += txt(cx, y + h - 22, label, w * 0.11, '#f8e8b8', 0.95, 0, 800, 'Montserrat, sans-serif', 1);
  const pts = []; for (let i = 0; i <= 6; i++) { pts.push([x + i * w / 6, y - 10]); pts.push([x + i * w / 6, y + h + 10]); }
  if (lit > 0) g += bulbs(pts, t, '#ffd890', 6, lit);
  return g;
}
// бархатная кулиса со складками и бахромой: x0..x1, y0..y1
function curtain(x0, x1, y0, y1, c = '#7a1424') {
  let g = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${c}"/>`;
  for (let x = x0; x < x1; x += 60) g += `<rect x="${x}" y="${y0}" width="30" height="${y1 - y0}" fill="${shade(c, -0.25)}" opacity="0.6"/><rect x="${x + 36}" y="${y0}" width="10" height="${y1 - y0}" fill="${shade(c, 0.25)}" opacity="0.4"/>`;
  return g;
}

// ---------- фото-стикеры ----------
const IMG = {}, SIZE = {};
for (const k of ['stan', 'lilith', 'deltoro']) {
  try {
    const b = await (await fetch(`/public/assets/nightmare-alley/sticker-${k}.png`)).blob();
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
  stan: stk('stan', 830, 1080, 320, 2.07, 4),       // сц. 1, «теперь» (герой в роли, без имени)
  lilith: stk('lilith', 850, 1290, 230, 2.2, 4),    // сц. 4, «психиатр» (без имени)
  deltoro: stk('deltoro', 290, 1410, 260, 0.27, -5), // сц. 8, «Торо»
};

// ================= ПЛАНЫ =================
const shots = {
  // 1. ХУК. Средний → крупный, уровень глаз. Наезд 1.0 → 1.3 с лёгким сдвигом вправо за шагом. Ночь, дождь, вход на ярмарку.
  // Схема (дальний → ближний): небо (y < 760, затемнено под текст); колесо обозрения (x 820, y 820, r 300); шатры y 960–1200;
  // арка входа: столбы x 90 и 990 (y 760–1520), вывеска «ЯРМАРКА» с лампочками y 760–850; земля y 1450+, лужа с огнями (x 300–800, y 1600–1700);
  // Стэн (x 440→500, ноги 1800, s 1.55, лицо y≈930) в шляпе и пальто, саквояж в левой руке. t0 — шагает к нам, с полей капает;
  // «без гроша» (1.07) — правой выворачивает пустой карман, вылетает мотылёк; «теперь» (2.07) — стикер справа (в костюме);
  // «платят» (3.0) — сверху сыплются купюры, он поднимает голову; «мыслей» (4.13) — ловит купюру, хитрая улыбка.
  arrive(t, T) {
    const k = io(clamp(t / (T * 0.95)));
    const pocket = on(t, 1.0, 0.35), up = on(t, 2.95, 0.4), catchK = on(t, 3.9, 0.35);
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${grad([[0, '#05060e'], [0.35, '#141a2e'], [0.6, '#2a2238'], [1, '#100c14']])}"/>`;
    g += par(-k * 20, 0, wheel(820, 820, 300, t, 0.9) + glow(820, 820, 420, '#ffb060', 0.18));
    g += par(-k * 40, 0, tent(220, 1200, 360, 300, '#7a2a2a', '#d8c8a0') + tent(620, 1220, 300, 260, '#2a5a6a', '#e8d8a8') + tent(1000, 1200, 340, 290, '#6a4a1a', '#d8b860'));
    // арка
    let arch = `<rect x="70" y="760" width="40" height="760" fill="${V('#5a3a24', 0.2, 0.3)}"/><rect x="970" y="760" width="40" height="760" fill="${V('#5a3a24', 0.2, 0.3)}"/>`;
    arch += `<path d="M60,850 Q540,700 1020,850 L1020,770 Q540,620 60,770 Z" fill="${V('#8a1e24', 0.2, 0.3)}" stroke="#d8a84a" stroke-width="6"/>`;
    const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20, x = lerp(60, 1020, u), yy = 850 - Math.sin(u * Math.PI) * 150 * 0.95; pts.push([x, yy + 8]); }
    arch += bulbs(pts, t, '#ffd890', 6) + `<text font-family="Montserrat, sans-serif" font-weight="800" font-size="54" letter-spacing="10" fill="#f8e0a0" text-anchor="middle"><textPath href="#archp" startOffset="50%">ЯРМАРКА</textPath></text>`;
    g += `<defs><path id="archp" d="M140,825 Q540,690 940,825"/></defs>` + par(-k * 60, 0, arch);
    // земля и лужа
    g += `<rect x="-900" y="1450" width="2880" height="900" fill="${V('#2a221c', 0.1, 0.35)}"/>`;
    g += `<ellipse cx="560" cy="1660" rx="380" ry="60" fill="#1a2236"/>` + glow(500, 1660, 200, '#ffb060', 0.25) + glow(760, 1660, 140, '#ffd890', 0.2);
    for (let i = 0; i < 5; i++) { const p = ((t * 0.9 + i * 0.2) % 1); g += `<ellipse cx="${380 + i * 90}" cy="${1650 + (i % 2) * 20}" rx="${10 + p * 50}" ry="${3 + p * 12}" fill="none" stroke="#9ab0d8" stroke-width="2" opacity="${0.6 * (1 - p)}"/>`; }
    // купюры сверху
    if (t > at(2.9)) { reseed(33); for (let i = 0; i < 16; i++) { const t0 = at(2.9) + rnd() * 1.1, p = t - t0; if (p < 0) continue; const x = 160 + rnd() * 760 + Math.sin(p * 3 + i) * 50, y = 760 + p * (300 + rnd() * 120); if (y > 1700) continue; g += bill(x, y, Math.sin(p * 4 + i) * 40, 0.8); } }
    // Стэн
    const sx = lerp(360, 420, io(clamp(t / 3))), sy = 1800, ss = 1.55, sg = geo(sx, sy, ss, STAN_COAT);
    const step = t < 2.6 ? Math.sin(t * 6) * 0.6 : 0;
    const dl = down(sx, sy, ss, STAN_COAT, -1), dr = down(sx, sy, ss, STAN_COAT, 1);
    const pocketHand = [sx + 120, sg.ty - 60];
    let Rh = pocket > 0 ? [lerp(dr[0], pocketHand[0], pocket), lerp(dr[1], pocketHand[1], pocket)] : dr;
    const catchHand = [sx + 95, sg.headY + 70];
    if (catchK > 0) Rh = [lerp(Rh[0], catchHand[0], catchK), lerp(Rh[1], catchHand[1], catchK)];
    const lin = pocket * (1 - catchK);
    g += stanCoat(sx, sy, ss, { step, look: lerp(0, 0.25, pocket) * (1 - up), lookUp: up * (1 - catchK) * 1.2, nod: -up * 1.5 * (1 - catchK), frown: lerp(0.35, -0.1, catchK), worried: pocket > 0.5 && up < 0.5, grin: catchK, blink: blink(t, 0.8), wet: t * 0.9,
      L: [dl[0] - 10, dl[1] - 20], LH: (hx, hy, s) => satchel(hx, hy, s * 0.62),
      R: Rh, RH: (hx, hy, s) => (lin > 0.05 ? lining(hx, hy, s, lin) : '') + (catchK > 0.3 ? bill(hx + 10, hy - 30, -20, 0.9 * catchK) : '') });
    // мотылёк из кармана
    const mt = t - at(1.25);
    if (mt > 0 && mt < 2.2) g += moth(pocketHand[0] + 30 + mt * 160, pocketHand[1] - mt * 260 + Math.sin(mt * 9) * 20, t, 1.1, clamp(1 - (mt - 1.6) / 0.6));
    g += rain(t, 80);
    const cam = camTo(lerp(1.0, 1.22, k), lerp(540, sx + 20, k), lerp(1150, sg.headY + 150, k), lerp(540, 430, k), 1150);
    return { cam, els: [g, grade('#6a8ad8', 0.16), topShade(800, 0.7), sticker(STICKERS.stan, t, 0)] };
  },

  // 2. Общий внутри шатра гадалки, через бархатную кулису. Проезд справа налево (от клиентки к Питу и Стэну за кулисой). Тёплый янтарь.
  // Схема: стены шатра (полосы, y < 1500), афиша «МАДАМ ЗИНА» (x 760, y 760–1000); лампа над столом (x 600, y 700);
  // стол со скатертью (x 380–820, верх y 1260, до пола 1560), хрустальный шар (x 600, y 1190, r 66); Зина за столом (x 600, лицо y≈880);
  // клиентка справа (x 900, сидит на табурете, лицо y≈1000), сумочка на коленях; слева кулиса (x < 260) — из-за неё Пит (x 170, лицо y≈930)
  // с грифельной доской, за ним Стэн (x 330, лицо y≈900). Передний план — бахрома кулисы сверху и край сундука с kinoplot.film (x 120, y 1650).
  // «гадалка» (0.67) — Зина поднимает ладони над шаром; «муж» (1.53) — Пит выглядывает; «тайный код» (2.13–2.53) — значки мелом на доске;
  // «догадок» (3.57) — Зина указывает на клиентку; «выкладывает» (4.93) — сумочка раскрывается, на стол выпадают письма, фото, кольцо.
  tent(t, T) {
    const k = io(clamp(t / (T * 0.96)));
    const hands = on(t, 0.6, 0.35) * (1 - on(t, 3.4, 0.3)), peek = on(t, 1.45, 0.4), point = on(t, 3.5, 0.35), spill = clamp((t - at(4.85)) / 0.9);
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${V('#6a2a1a', 0.15, 0.35)}"/>`;
    for (let i = -8; i < 22; i++) g += `<path d="M${540 + i * 90},1500 L${540 + i * 26},560 L${540 + (i + 1) * 26},560 L${540 + (i + 1) * 90},1500 Z" fill="${i % 2 ? '#8a3a1e' : '#c89a4a'}" opacity="0.55"/>`;
    g += `<rect x="640" y="740" width="240" height="280" fill="${V('#e8d0a0', 0.1, 0.2)}" stroke="#3a1a0a" stroke-width="6"/><path d="M700,880 Q760,820 820,880 Q760,940 700,880 Z" fill="none" stroke="#7a1a1a" stroke-width="6"/><circle cx="760" cy="880" r="16" fill="#7a1a1a"/>` + txt(760, 790, 'МАДАМ', 30, '#7a1a1a', 1, 0, 800) + txt(760, 990, 'ЗИНА', 40, '#7a1a1a', 1, 0, 900);
    g += `<path d="M600,560 L600,690" stroke="#2a1a10" stroke-width="4"/><path d="M560,690 L640,690 L620,730 L580,730 Z" fill="#3a2a1a"/>` + glow(600, 760, 380, '#ffc870', 0.45);
    g += `<rect x="-900" y="1500" width="2880" height="900" fill="${V('#3a2214', 0.1, 0.3)}"/>`;
    // Зина (стоит за столом — ноги закрыты скатертью)
    const zx = 600, zy = 1620, zs = 1.25, zg = geo(zx, zy, zs, ZEENA);
    const zl = down(zx, zy, zs, ZEENA, -1), zr = down(zx, zy, zs, ZEENA, 1);
    const ballH = [[zx - 90, 1130], [zx + 90, 1130]];
    let ZL = [lerp(zl[0], ballH[0][0], hands), lerp(zl[1] - 60, ballH[0][1], hands)], ZR = [lerp(zr[0], ballH[1][0], hands), lerp(zr[1] - 60, ballH[1][1], hands)];
    if (point > 0) ZR = [lerp(ZR[0], zx + 220, point), lerp(ZR[1], zg.sy + 130, point)];
    g += zeena(zx, zy, zs, { look: lerp(0, 0.9, point), frown: 0.1, blink: blink(t, 0.3), L: ZL, R: ZR, RH: point > 0.5 ? pointAt(1, 0.45) : undefined });
    // стол
    g += `<path d="M360,1260 L840,1260 L880,1580 L320,1580 Z" fill="${V('#4a1a3a', 0.2, 0.35)}"/><path d="M360,1260 L840,1260" stroke="#e8c86a" stroke-width="6"/>`;
    for (let i = 0; i < 12; i++) g += `<path d="M${330 + i * 48},1580 l0,24" stroke="#e8c86a" stroke-width="5"/>`;
    const bg = 0.45 + 0.25 * hands + 0.1 * wave(t, 0.8);
    g += glow(600, 1190, 200, '#bfe8ff', bg) + `<path d="M560,1262 L640,1262 L626,1240 L574,1240 Z" fill="#3a2a1a"/><circle cx="600" cy="1190" r="66" fill="${R('#cfe8ff', 0.3, 0.3)}" opacity="0.9"/><ellipse cx="580" cy="1166" rx="20" ry="12" fill="#fff" opacity="0.7"/>`;
    // карты таро на столе
    g += [[430, 1250, -8], [480, 1252, 4]].map(([x, y, r]) => `<g transform="rotate(${r} ${x} ${y})"><rect x="${x - 22}" y="${y - 36}" width="44" height="66" rx="4" fill="#f0e2c0" stroke="#5a3a1a" stroke-width="3"/><circle cx="${x}" cy="${y - 4}" r="10" fill="none" stroke="#a8302a" stroke-width="3"/></g>`).join('');
    // выпавшие вещи клиентки
    if (spill > 0) {
      const items = [[720, 1230, 'letter'], [770, 1245, 'photo'], [690, 1250, 'ring'], [800, 1228, 'letter']];
      items.forEach(([tx, ty, kind], i) => { const p = clamp((spill - i * 0.12) / 0.6); if (p <= 0) return; const x = lerp(880, tx, io(p)), y = lerp(1200, ty, io(p)) - Math.sin(p * Math.PI) * 60;
        g += kind === 'letter' ? `<g transform="rotate(${-20 + i * 14} ${x} ${y})"><rect x="${x - 32}" y="${y - 20}" width="64" height="40" fill="#f4ecd8" stroke="#8a7a5a" stroke-width="2"/><path d="M${x - 32},${y - 20} L${x},${y + 4} L${x + 32},${y - 20}" stroke="#8a7a5a" stroke-width="2" fill="none"/></g>`
          : kind === 'photo' ? `<g transform="rotate(${10} ${x} ${y})"><rect x="${x - 26}" y="${y - 32}" width="52" height="62" fill="#f8f4ea"/><rect x="${x - 20}" y="${y - 26}" width="40" height="40" fill="#6a6a6a"/><circle cx="${x}" cy="${y - 10}" r="9" fill="#c8c8c8"/></g>`
            : glow(x, y, 30, '#ffe890', 0.6) + `<circle cx="${x}" cy="${y}" r="11" fill="none" stroke="#e8c84a" stroke-width="5"/><circle cx="${x}" cy="${y - 12}" r="5" fill="#dff4ff"/>`; });
    }
    // клиентка
    const cx = 900, cy = 1640, cs = 1.1, cg = geo(cx, cy, cs, { ...CLIENT, pose: 'sit' });
    g += `<rect x="${cx - 90}" y="${cy - 40}" width="180" height="30" rx="8" fill="#4a2a1a"/><rect x="${cx - 80}" y="${cy - 10}" width="14" height="${1700 - cy + 10}" fill="#3a2010"/><rect x="${cx + 66}" y="${cy - 10}" width="14" height="${1700 - cy + 10}" fill="#3a2010"/>`;
    const bagC = [cx - 10, cy - 40 - spill * 20];
    g += client(cx, cy - 40, cs, { pose: 'sit', sitLegs: true, shin: 150, look: -0.8, frown: lerp(-0.1, -0.4, point), worried: point > 0.5, blink: blink(t, 2.1), L: [bagC[0] - 50, bagC[1] - 10], R: [bagC[0] + 50, bagC[1] - 10],
      over: `<path d="M${bagC[0] - 70},${bagC[1] - 40} L${bagC[0] + 70},${bagC[1] - 40} L${bagC[0] + 80},${bagC[1] + 30} L${bagC[0] - 80},${bagC[1] + 30} Z" fill="${V('#2a1a2a', 0.2, 0.3)}"/><path d="M${bagC[0] - 70},${bagC[1] - 40} Q${bagC[0]},${bagC[1] - 40 - 50 * spill} ${bagC[0] + 70},${bagC[1] - 40}" stroke="#e8c86a" stroke-width="5" fill="none"/>` });
    // кулиса слева, из-за неё — Пит с доской и Стэн
    const px = lerp(80, 170, peek), py = 1760, ps = 1.25, pg = geo(px, py, ps, PETE);
    const stx = 340, sty = 1740, sts = 1.25;
    g += stanCoat(stx, sty, sts, { coat: false, shirt: '#5a4a3a', inner: '#e8e0d0', fedora: undefined, look: lerp(0.6, -0.4, clamp((t - at(2.0)) / 0.5)) * (1 - spill) + spill * 0.8, grin: spill, frown: 0.1, blink: blink(t, 1.4), L: down(stx, sty, sts, STAN_COAT, -1), R: [stx + 60, geo(stx, sty, sts, STAN).ty - 40] });
    g += curtain(-900, lerp(240, 150, peek) - 0, 560, 1720, '#6a1020');
    // доска
    const slate = [px + 70, pg.sy + 140];
    const codeK = [on(t, 2.1, 0.25), on(t, 2.45, 0.25), on(t, 2.8, 0.25)];
    let board = `<rect x="${slate[0] - 90}" y="${slate[1] - 80}" width="180" height="140" rx="6" fill="#2a3a32" stroke="#8a5a2a" stroke-width="8"/>`;
    const icon = (i, x, y) => i === 0 ? `<path d="M${x - 18},${y} Q${x},${y - 14} ${x + 18},${y} Q${x},${y + 14} ${x - 18},${y} Z" fill="none" stroke="#f0f0e8" stroke-width="3"/><circle cx="${x}" cy="${y}" r="5" fill="#f0f0e8"/>` : i === 1 ? `<path d="M${x},${y + 14} L${x - 16},${y - 2} Q${x - 16},${y - 14} ${x - 6},${y - 12} Q${x},${y - 10} ${x},${y - 4} Q${x},${y - 10} ${x + 6},${y - 12} Q${x + 16},${y - 14} ${x + 16},${y - 2} Z" fill="none" stroke="#f0f0e8" stroke-width="3"/>` : `<circle cx="${x}" cy="${y}" r="13" fill="none" stroke="#f0f0e8" stroke-width="3"/>` + txt(x, y + 6, '$', 18, '#f0f0e8', 1, 0, 800);
    for (let i = 0; i < 3; i++) if (codeK[i] > 0) board += `<g opacity="${codeK[i]}">${icon(i, slate[0] - 50, slate[1] - 45 + i * 38)}<path d="M${slate[0] - 24},${slate[1] - 45 + i * 38} l40,0 m-10,-8 l10,8 l-10,8" stroke="#f0f0e8" stroke-width="3" fill="none"/><path d="M${slate[0] + 30},${slate[1] - 50 + i * 38} l${30 * codeK[i]},${(i - 1) * 4}" stroke="#f0f0e8" stroke-width="4" stroke-linecap="round"/></g>`;
    g += pete(px, py, ps, { look: 0.7, frown: 0.1, blink: blink(t, 2.4), L: [slate[0] - 70, slate[1] + 20], R: [slate[0] + 70, slate[1] + 20], over: board });
    // передний план: бахрома сверху и сундук с пасхалкой
    g += `<rect x="-900" y="560" width="2880" height="46" fill="#6a1020"/>`;
    for (let i = 0; i < 60; i++) g += `<path d="M${-300 + i * 30},606 l0,${26 + (i % 2) * 8}" stroke="#d8a84a" stroke-width="5"/>`;
    g += `<rect x="20" y="1600" width="260" height="140" rx="10" fill="${V('#5a3418', 0.2, 0.3)}" stroke="#2a1808" stroke-width="5"/><rect x="20" y="1640" width="260" height="10" fill="#c89a4a"/>` + txt(150, 1700, 'kinoplot.film', 17, '#e8c890', 0.55, -3, 700, 'Manrope, sans-serif', 0);
    const cam = camTo(1.12, lerp(700, 420, k), 1140, 540, 1140);
    return { cam, els: [g, grade('#ffa850', 0.22), topShade(800, 0.7)] };
  },

  // 3. Крупный, нижний ракурс на Пита. Медленный наезд 1.0 → 1.18 к его лицу. Вагончик ночью, одна лампа.
  // Схема: дощатые стены (тёмное дерево); окно слева (x 110–360, y 760–1010) — темнота; лампа над столом (x 520, y 640) качается;
  // Пит крупно (x 480, ноги 1910 — скрыты столом, s 1.7, лицо y≈957); Стэн справа за его плечом (x 800, ноги 1900, s 1.3, лицо y≈990);
  // стол (y 1500+) с бутылкой (x 760) и стаканом (x 860). t0 — лампа качается; «никогда» (1.4) — палец вверх; «мёртвые» (3.63) — пламя
  // пригибается, в окне проступают бледные силуэты и тают; Стэн поворачивает голову к окну.
  rule(t, T) {
    const k = io(clamp(t / (T * 0.96)));
    const fing = on(t, 1.3, 0.3), dead = clamp((t - at(3.5)) / 1.0), ghost = Math.sin(clamp(dead) * Math.PI);
    const sw = wave(t, 0.45) * 8 * (1 - 0.5 * dead);
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${V('#2a1a12', 0.1, 0.3)}"/>`;
    for (let i = -10; i < 22; i++) g += `<rect x="${-900 + i * 120}" y="-900" width="118" height="2800" fill="${i % 2 ? '#3a2418' : '#2e1c12'}"/><path d="M${-900 + i * 120 + 60},600 l0,1300" stroke="#1a0e08" stroke-width="3" opacity="0.4"/>`;
    // окно с силуэтами мёртвых
    g += `<rect x="660" y="740" width="270" height="250" fill="#0a0e18" stroke="#4a3020" stroke-width="16"/><path d="M795,740 L795,990 M660,865 L930,865" stroke="#4a3020" stroke-width="10"/>`;
    if (ghost > 0) { for (let i = 0; i < 3; i++) { const gx = 720 + i * 75, gy = 880 + (i % 2) * 20; g += `<g opacity="${0.7 * ghost}">${glow(gx, gy, 60, '#c8e0ff', 0.5)}<circle cx="${gx}" cy="${gy - 30}" r="20" fill="#dfeaff"/><path d="M${gx - 30},${gy + 60} Q${gx},${gy - 20} ${gx + 30},${gy + 60} Z" fill="#dfeaff"/><circle cx="${gx - 7}" cy="${gy - 32}" r="3.5" fill="#1a2030"/><circle cx="${gx + 7}" cy="${gy - 32}" r="3.5" fill="#1a2030"/></g>`; } }
    // лампа
    const lx = 520 + sw * 3, fl = 1 - 0.5 * ghost;
    g += `<path d="M520,560 L${lx},640" stroke="#1a1208" stroke-width="4"/><path d="M${lx - 40},640 L${lx + 40},640 L${lx + 28},700 L${lx - 28},700 Z" fill="#6a5a3a" opacity="0.7"/>` + glow(lx, 690, 520 * fl, '#ffc060', 0.55 * fl);
    g += `<path d="M${lx},${700} q${-8 - ghost * 20},-20 ${-ghost * 24},-38 q${10},20 ${ghost * 24 + 2},38 Z" fill="#ffe08a" opacity="${fl}"/>`;
    // Стэн за плечом
    const sx = 820, sy = 1880, ss = 1.35;
    g += stanShirt(sx, sy, ss, { braces: '#3a2a1a', looseBow: false, shirt: '#e2d8c4', look: ghost > 0.2 ? 0.4 : -0.6, lookUp: ghost > 0.2 ? 1 : 0, frown: lerp(0.1, 0.45, dead), worried: dead > 0.2, blink: blink(t, 2.2), noL: true, R: [sx + 60, 1560] });
    // Пит крупно
    const px = 440, py = 1990, ps = 1.9, pg = geo(px, py, ps, PETE);
    const fingerHand = [px - 170, pg.headY + 50];
    const dl = down(px, py, ps, PETE, -1);
    g += pete(px, py, ps, { look: lerp(0.3, 0.6, fing), frown: lerp(-0.2, 0.35, fing), blink: blink(t, 0.6), nod: wave(t, 0.5) * 0.4, R: [px + 150, 1580], L: [lerp(dl[0], fingerHand[0], fing), lerp(dl[1], fingerHand[1], fing)], LH: fing > 0.3 ? finger : undefined });
    // стол, бутылка и стакан
    g += `<rect x="-900" y="1540" width="2880" height="700" fill="${V('#4a2e1a', 0.2, 0.35)}"/><rect x="-900" y="1540" width="2880" height="14" fill="#6a4428"/>`;
    g += `<path d="M636,1540 L636,1420 Q636,1390 652,1380 L652,1320 L676,1320 L676,1380 Q692,1390 692,1420 L692,1540 Z" fill="#2a4a2a" opacity="0.9"/><rect x="656" y="1300" width="16" height="22" fill="#8a6a3a"/><rect x="930" y="1460" width="60" height="80" fill="#c8d8d0" opacity="0.4" stroke="#e8f0ea" stroke-width="3"/>`;
    const cam = camTo(lerp(1.0, 1.18, k), lerp(540, px + 60, k), lerp(1120, pg.headY + 120, k), 540, 1120);
    return { cam, els: [g, grade('#ffa040', 0.2), tint('#0a1020', 0.12 * ghost), topShade(800, 0.7)] };
  },

  // 4. Сверхобщий, верхний ракурс из глубины зала. Кран вниз: от люстры к залу. Клуб ар-деко, золото, прожектор.
  // Схема: потолок и люстра (x 420, y 380–640) — над текстом; стены с золотыми лучами-веерами (y 640–1200);
  // сцена справа (x 560–1080, пол y 1150, красный занавес y 700–1150), Стэн во фраке с повязкой (x 790, ноги 1150, s 0.72);
  // прожектор — конус сверху слева на Стэна; зал: ряды столиков с лампами (y 1260, 1400, 1560), головы зрителей (спины);
  // Лилит за ближним столиком слева (x 250, ноги 1790, s 1.2, лицо y≈1080). Стикер Лилит (x 560, y 960).
  // t0 — прожектор вспыхивает; «шикарного клуба» (0.93–1.47) — бокалы вверх; «психиатр» (2.2) — Лилит встаёт; «разоблачить» (3.6) — указывает
  // на сцену, головы поворачиваются к ней.
  club(t, T) {
    const k = io(clamp(t / (T * 0.9)));
    const spot = io(clamp(t / 0.5)), toast = on(t, 0.95, 0.3) * (1 - on(t, 2.0, 0.4)), rise = on(t, 2.1, 0.5), pnt = on(t, 3.45, 0.35), turn = on(t, 3.7, 0.35);
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${V('#1a1410', 0.1, 0.3)}"/>`;
    for (let i = 0; i < 9; i++) g += `<path d="M${540},1200 L${-400 + i * 240},640 L${-340 + i * 240},640 Z" fill="#d8a84a" opacity="0.08"/>`;
    g += `<rect x="-900" y="620" width="2880" height="20" fill="#b8882a"/>`;
    // люстра
    const ch = wave(t, 0.3) * 3;
    g += `<path d="M420,200 L420,400" stroke="#b8882a" stroke-width="4"/>`;
    for (let r = 0; r < 3; r++) { const w = 220 - r * 60, y = 420 + r * 70; g += `<path d="M${420 - w},${y} Q420,${y + 60} ${420 + w},${y}" stroke="#e8c86a" stroke-width="5" fill="none"/>`; for (let i = 0; i <= 6; i++) { const x = 420 - w + i * w / 3, yy = y + Math.sin(i / 6 * Math.PI) * 30; g += `<path d="M${x},${yy} l${ch},34" stroke="#f0f4ff" stroke-width="3"/>` + glow(x + ch, yy + 36, 22, '#fff4d0', 0.8) + `<circle cx="${x + ch}" cy="${yy + 36}" r="5" fill="#fff"/>`; } }
    g += glow(420, 500, 420, '#ffd890', 0.25);
    // сцена
    g += curtain(560, 1180, 700, 1150, '#8a1420') + `<path d="M560,700 Q870,820 1180,700 L1180,660 L560,660 Z" fill="#a81c28"/><rect x="540" y="1150" width="700" height="40" fill="${V('#6a4a2a', 0.2, 0.3)}"/>`;
    for (let i = 0; i < 8; i++) g += glow(580 + i * 80, 1160, 30, '#ffe0a0', 0.5);
    // прожектор
    g += `<path d="M120,640 L${790 - 110},1150 L${790 + 110},1150 Z" fill="#fff8e0" opacity="${0.18 * spot}"/>` + glow(790, 1060, 200, '#fff8e0', 0.4 * spot);
    const tx = 790, ty = 1150, ts = 0.72;
    const tg = geo(tx, ty, ts, STAN_TUX);
    g += stanTux(tx, ty, ts, { blind: 1, L: [tx - 170, tg.headY + 10], R: [tx + 170, tg.headY - 10], elbowUp: true });
    // зал: ряды столиков и головы зрителей
    const row = (y, n, s, x0, dx, ph) => { let r = ''; for (let i = 0; i < n; i++) { const x = x0 + i * dx; r += `<ellipse cx="${x}" cy="${y + 40 * s}" rx="${70 * s}" ry="${18 * s}" fill="#f0e8d8"/>` + glow(x, y + 10 * s, 40 * s, '#ffc870', 0.6) + `<rect x="${x - 6 * s}" y="${y - 10 * s}" width="${12 * s}" height="${40 * s}" fill="#e8c86a"/>`;
      for (const sd of [-1, 1]) { const hx = x + sd * 80 * s, hy = y - 20 * s, tn = turn * (hx < 300 ? 0 : 1); r += `<path d="M${hx - 50 * s},${hy + 120 * s} Q${hx},${hy + 30 * s} ${hx + 50 * s},${hy + 120 * s} Z" fill="#141018"/><circle cx="${hx}" cy="${hy}" r="${30 * s}" fill="${(i + sd + ph) % 3 ? '#1e1814' : '#3a2a1a'}"/>`;
        if (tn > 0) r += `<ellipse cx="${hx - 14 * s * tn}" cy="${hy + 4 * s}" rx="${16 * s * tn}" ry="${22 * s}" fill="#d8a888" opacity="${tn}"/>`;
        if (toast > 0 && (i + sd + ph) % 2) r += `<path d="M${hx + 30 * s},${hy + 60 * s - toast * 60 * s} l${-10 * s},${-30 * s} l${20 * s},0 Z" fill="#f8f0d0" opacity="0.8"/><path d="M${hx + 30 * s},${hy + 60 * s - toast * 60 * s} l0,${24 * s}" stroke="#f8f0d0" stroke-width="${2 * s}"/>`; } }
      return r; };
    g += row(1260, 4, 0.7, 120, 240, 0) + row(1400, 4, 0.85, 200, 270, 1) + row(1570, 3, 1.0, 520, 300, 2);
    // Лилит
    const lx = 250, ly = lerp(1880, 1790, rise), ls = 1.2, lg = geo(lx, ly, ls, LILITH);
    const ldr = down(lx, ly, ls, LILITH, 1), ldl = down(lx, ly, ls, LILITH, -1);
    g += lilith(lx, ly, ls, { look: 0.8, frown: lerp(0.2, 0.6, rise), blink: blink(t, 1.1), L: [ldl[0] + 10, ldl[1] - 30], R: pnt > 0 ? [lerp(ldr[0], lx + 260, pnt), lerp(ldr[1], lg.sy - 30, pnt)] : ldr, RH: pnt > 0.4 ? pointAt(1, -0.3) : undefined });
    g += `<path d="M60,1640 L480,1640 L520,1960 L20,1960 Z" fill="${V('#b8ac98', 0.05, 0.45)}"/><ellipse cx="270" cy="1640" rx="210" ry="34" fill="#d8ccb8"/>` + glow(390, 1600, 60, '#ffc870', 0.7) + `<rect x="384" y="1570" width="12" height="60" fill="#e8c86a"/><path d="M170,1620 l-12,-46 l24,0 Z" fill="#f8f0d0" opacity="0.8"/>`;
    const cam = { z: 1, x: 0, y: lerp(320, 0, k) };
    return { cam, els: [g, grade('#ffc870', 0.2), topShade(760, 0.6), sticker(STICKERS.lilith, t, 1)] };
  },

  // 5. Средний, нижний ракурс на Стэна (герой сильнее). Отъезд 1.25 → 1.0. Сцена клуба, луч прожектора.
  // Схема: занавес (y 560–1500), Стэн во фраке (x 600, ноги 1700, s 1.55, лицо y≈832), край сцены с рампой y 1500–1540;
  // передний план снизу — силуэты голов зрителей (y 1600–1920), Лилит слева внизу (x 200, затылок, платина, y 1620).
  // t0 — стягивает повязку на лоб; «читает» (0.93) — указывает на Лилит, второй луч переходит на неё; «саму» (1.6) — она опускается;
  // «аплодирует» (2.67) — руки зрителей хлопают, летят розы; Стэн кланяется.
  applause(t, T) {
    const k = io(clamp(t / (T * 0.95)));
    const lift = io(clamp(t / 0.6)), pnt = on(t, 0.85, 0.3) * (1 - on(t, 2.5, 0.4)), sit = on(t, 1.6, 0.5), clap = clamp((t - at(2.6)) / 0.2), bow = on(t, 2.9, 0.4) * (1 - on(t, 3.9, 0.4));
    let g = curtain(-900, 1980, -900, 1500, '#7a1222') + `<path d="M-900,560 Q540,760 1980,560 L1980,-900 L-900,-900 Z" fill="#9a1a28"/>` + glow(600, 900, 520, '#fff4d8', 0.35);
    g += `<rect x="-900" y="1500" width="2880" height="80" fill="${V('#5a3a1e', 0.2, 0.35)}"/>`;
    for (let i = 0; i < 12; i++) g += glow(i * 100, 1510, 40, '#ffe0a0', 0.6) + `<rect x="${i * 100 - 16}" y="1500" width="32" height="14" rx="4" fill="#d8b060"/>`;
    // луч на Лилит
    if (pnt > 0 || sit > 0) g += `<path d="M700,560 L${lerp(600, 140, pnt + sit)},1700 L${lerp(600, 280, pnt + sit)},1700 Z" fill="#fff8e0" opacity="${0.16 * clamp(pnt + sit) * (1 - clap * 0.6)}"/>`;
    // розы
    if (clap > 0) { reseed(12); for (let i = 0; i < 5; i++) { const t0 = at(2.7) + i * 0.15, p = t - t0; if (p < 0) continue; const x = lerp(100 + i * 200, 380 + i * 90, clamp(p / 0.8)), y = 1700 - Math.sin(clamp(p / 0.8) * Math.PI) * 500 - clamp(p / 0.8) * 150; g += `<g transform="rotate(${p * 300} ${x} ${y})"><path d="M${x},${y} l0,50" stroke="#3a7a2a" stroke-width="5"/><circle cx="${x}" cy="${y}" r="14" fill="#c8102e"/><circle cx="${x - 4}" cy="${y - 3}" r="6" fill="#e83a4a"/></g>`; } }
    // Стэн
    const sx = 600, sy = 1520, ss = 1.4, sg = geo(sx, sy, ss, STAN_TUX);
    const dl = down(sx, sy, ss, STAN_TUX, -1), dr = down(sx, sy, ss, STAN_TUX, 1);
    const blindHand = [sx - 110, sg.headY - 70];
    const back = io(clamp((t - 0.45) / 0.4));
    let LL = lift < 1 || back < 1 ? [lerp(blindHand[0], dl[0], back), lerp(blindHand[1] - lift * 40, dl[1], back)] : dl;
    if (pnt > 0) LL = [lerp(LL[0], sx - 300, pnt), lerp(LL[1], sg.sy + 150, pnt)];
    const RR = bow > 0 ? [lerp(dr[0], sx + 40, bow), lerp(dr[1], sg.sy + 120, bow)] : dr;
    g += stanTux(sx, sy, ss, { blind: 1 - lift, look: lerp(0, -0.8, pnt), frown: lerp(0.3, -0.1, clap), grin: clamp(sit + clap), blink: blink(t, 1.5), nod: bow * 3, lean: bow * 4, L: LL, LH: pnt > 0.4 ? pointAt(-1, 0.5) : undefined, R: RR });
    // передний план: головы зрителей, Лилит
    const heads = [[200, 1640, 1.3, 'L'], [420, 1720, 1.4], [640, 1700, 1.35], [860, 1660, 1.3], [1020, 1740, 1.4]];
    heads.forEach(([x, y, s, w]) => { const yy = w ? y + sit * 50 : y; g += `<path d="M${x - 110 * s},${yy + 220} Q${x},${yy + 30 * s} ${x + 110 * s},${yy + 220} Z" fill="#0e0a0e"/><circle cx="${x}" cy="${yy}" r="${50 * s}" fill="${w ? '#e8d8a8' : '#18120e'}"/>` + (w ? `<path d="M${x - 50 * s},${yy} Q${x - 70 * s},${yy + 50 * s} ${x - 40 * s},${yy + 60 * s} M${x + 50 * s},${yy} Q${x + 70 * s},${yy + 50 * s} ${x + 40 * s},${yy + 60 * s}" stroke="#d8c890" stroke-width="${18 * s}" fill="none"/>` : ''); });
    if (clap > 0) { reseed(7); for (let i = 0; i < 7; i++) { const x = 120 + i * 140, y = 1600 + (i % 3) * 50, c = Math.abs(Math.sin(t * 14 + i)) * 24; g += `<g opacity="${clamp(clap)}"><path d="M${x - 30},${y + 200} L${x - 14 - c * 0.5},${y + 20}" stroke="#141014" stroke-width="30"/><path d="M${x + 30},${y + 200} L${x + 14 + c * 0.5},${y + 20}" stroke="#141014" stroke-width="30"/><ellipse cx="${x - 14 - c * 0.5}" cy="${y}" rx="24" ry="38" fill="#d8a888" stroke="#8a5a48" stroke-width="3" transform="rotate(-18 ${x} ${y})"/><ellipse cx="${x + 14 + c * 0.5}" cy="${y}" rx="24" ry="38" fill="#c89878" stroke="#8a5a48" stroke-width="3" transform="rotate(18 ${x} ${y})"/></g>`; } }
    const cam = camTo(lerp(1.25, 1.0, k), lerp(sx, 540, k), lerp(sg.headY + 160, 1000, k), 540, 1130);
    return { cam, els: [g, grade('#ffb060', 0.2), topShade(760, 0.6)] };
  },

  // 6. Средний, через зеркало гримёрки. Панорама слева направо (от Стэна к двери в отражении). Тёплые лампочки.
  // Схема: обои ар-деко (оранжевые, y < 1350); круглое зеркало в лампочках (центр x 620, y 1010, r 320); в зеркале — отражение комнаты:
  // стена, дверь справа (x 760–900, y 760–1250), Стэн анфас (x 520, лицо y≈930, s 0.95), входит судья (x 820, s 0.85) с фото сына;
  // туалетный столик (y 1360–1560): баночки, расчёска, пудреница; Стэн спиной на переднем плане слева (x 300, плечи y 1380, затылок).
  // t0 — Стэн тянет бабочку; «судья» (1.37) — дверь в отражении открывается, судья входит; «поговорить» (2.37) — Стэн оборачивается;
  // «погибшим сыном» (2.83) — судья поднимает фото.
  mirror(t, T) {
    const k = io(clamp(t / (T * 0.95)));
    const door = on(t, 1.25, 0.5), enter = on(t, 1.4, 0.6), turnK = on(t, 2.3, 0.35), photo = on(t, 2.8, 0.4), bowPull = io(clamp(t / 0.8));
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${V('#b8682a', 0.1, 0.35)}"/>`;
    for (let i = -6; i < 16; i++) g += `<path d="M${i * 120},640 Q${i * 120 + 60},700 ${i * 120 + 120},640 M${i * 120},760 Q${i * 120 + 60},820 ${i * 120 + 120},760 M${i * 120},880 Q${i * 120 + 60},940 ${i * 120 + 120},880 M${i * 120},1000 Q${i * 120 + 60},1060 ${i * 120 + 120},1000 M${i * 120},1120 Q${i * 120 + 60},1180 ${i * 120 + 120},1120 M${i * 120},1240 Q${i * 120 + 60},1300 ${i * 120 + 120},1240" stroke="#e8a85a" stroke-width="4" fill="none" opacity="0.5"/>`;
    // отражение
    const mx = 620, my = 1010, mr = 320;
    let m = `<rect x="${mx - mr}" y="${my - mr}" width="${mr * 2}" height="${mr * 2}" fill="${V('#8a5030', 0.1, 0.3)}"/>`;
    m += `<rect x="760" y="760" width="150" height="500" fill="#2a1a10"/>`;
    m += `<g transform="translate(760 760) scale(${1 - door * 0.75} 1)"><rect x="0" y="0" width="150" height="500" fill="${V('#6a3a1e', 0.2, 0.3)}"/><circle cx="130" cy="260" r="9" fill="#e8c86a"/><rect x="20" y="30" width="110" height="180" fill="none" stroke="#4a2a14" stroke-width="5"/></g>`;
    if (enter > 0) { const jx = lerp(980, 830, enter), jy = 1390, js = 0.82, jg = geo(jx, jy, js, JUDGE);
      const fr = [lerp(jx - 30, jx - 120, photo), lerp(jg.sy + 160, jg.sy + 40, photo)];
      m += judge(jx, jy, js, { look: -0.7, frown: -0.3, worried: true, blink: blink(t, 0.9), L: fr, R: [fr[0] + 70, fr[1] + 10], over: `<rect x="${fr[0] - 10}" y="${fr[1] - 76}" width="90" height="110" fill="#c8a050" stroke="#6a4a1a" stroke-width="4"/><rect x="${fr[0]}" y="${fr[1] - 66}" width="70" height="90" fill="#d8d0c0"/><circle cx="${fr[0] + 35}" cy="${fr[1] - 36}" r="18" fill="#8a7a6a"/><path d="M${fr[0] + 10},${fr[1] + 24} Q${fr[0] + 35},${fr[1] - 18} ${fr[0] + 60},${fr[1] + 24} Z" fill="#5a5a6a"/>` }); }
    const rx = 520, ry = 1420, rs = 0.95, rg = geo(rx, ry, rs, STAN_SHIRT);
    m += stanShirt(rx, ry, rs, { look: lerp(-0.2, 1, turnK), frown: lerp(0.2, 0.45, photo), blink: blink(t, 1.7), L: [lerp(rx - 20, rx - 110, bowPull * (1 - turnK)), rg.top + lerp(10, 120, turnK)], R: [lerp(rx + 30, rx + 110, turnK), lerp(rg.top + 20, rg.sy + 200, turnK)] });
    g += `<clipPath id="mir"><circle cx="${mx}" cy="${my}" r="${mr}"/></clipPath><g clip-path="url(#mir)">${m}<rect x="${mx - mr}" y="${my - mr}" width="${mr * 2}" height="${mr * 2}" fill="#bfe0f0" opacity="0.08"/><path d="M${mx - 200},${my - 260} L${mx - 80},${my - 300} L${mx + 140},${my + 280} L${mx + 20},${my + 300} Z" fill="#fff" opacity="0.06"/></g>`;
    g += `<circle cx="${mx}" cy="${my}" r="${mr + 22}" fill="none" stroke="${V('#d8b060', 0.3, 0.3)}" stroke-width="44"/>`;
    const pts = []; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; pts.push([mx + Math.cos(a) * (mr + 22), my + Math.sin(a) * (mr + 22)]); }
    g += bulbs(pts, t, '#fff2c8', 11);
    // столик
    g += `<rect x="-900" y="1360" width="2880" height="40" fill="${V('#8a5a2a', 0.25, 0.3)}"/><rect x="-900" y="1400" width="2880" height="700" fill="${V('#5a3418', 0.15, 0.35)}"/>`;
    g += `<rect x="760" y="1290" width="44" height="70" rx="8" fill="#c8e0d8" opacity="0.8"/><rect x="820" y="1310" width="56" height="50" rx="10" fill="#e8b0b8"/><ellipse cx="900" cy="1350" rx="40" ry="10" fill="#d8b060"/><rect x="690" y="1330" width="60" height="14" rx="6" fill="#3a2a1a"/>`;
    // Стэн спиной (передний план): плечи в белой рубашке, подтяжки, затылок; на «поговорить» голова поворачивается в профиль
    const bx = 300, by = 1400, tk = turnK;
    let back = `<path d="M${bx - 230},${by + 300} L${bx - 210},${by - 60} Q${bx},${by - 120} ${bx + 210},${by - 60} L${bx + 230},${by + 300} Z" fill="${V('#f2eee6', 0.05, 0.25)}"/>`;
    back += `<path d="M${bx - 90},${by - 90} L${bx - 70},${by + 300} M${bx + 90},${by - 90} L${bx + 70},${by + 300}" stroke="#1a1a1e" stroke-width="18"/><rect x="${bx - 46}" y="${by - 150}" width="92" height="80" fill="${shade(STAN.skin, -0.1)}"/>`;
    back += `<ellipse cx="${bx + tk * 30}" cy="${by - 230}" rx="${100 - tk * 6}" ry="112" fill="${R(STAN.skin, 0.1, 0.25)}"/>`;
    back += `<path d="M${bx - 100 + tk * 40},${by - 230} Q${bx - 96 + tk * 30},${by - 360} ${bx + tk * 20},${by - 352} Q${bx + 100},${by - 346} ${bx + 102 - tk * 4},${by - 230} Q${bx + 90 - tk * 30},${by - 140} ${bx + tk * 10},${by - 128} Q${bx - 90 + tk * 30},${by - 140} ${bx - 100 + tk * 40},${by - 230} Z" fill="${STAN.hair}"/>`;
    if (tk > 0.3) back += `<ellipse cx="${bx + 100 * tk}" cy="${by - 220}" rx="14" ry="24" fill="${shade(STAN.skin, -0.12)}" opacity="${tk}"/><path d="M${bx + 92 * tk + 10},${by - 190} q12,-6 22,2" stroke="${STAN.hair}" stroke-width="8" opacity="${tk}" stroke-linecap="round"/>`;
    g += `<g filter="url(#soft)">${back}</g>`;
    const cam = camTo(1.12, lerp(440, 720, k), 1180, 540, 1180);
    return { cam, els: [g, grade('#ffb050', 0.24), topShade(780, 0.65)] };
  },

  // 7. Деталь, вид сверху на стол. Медленный поворот кадра −4° → 2° + наезд 1.0 → 1.2. Свеча.
  // Схема (сверху): тёмный стол во весь кадр; фото сына в рамке (x 380, y 1000); свеча (x 760, y 930) — круг воска, пламя-свечение;
  // рука Стэна сверху справа (из x 1100 к x 760, y 1150, белая манжета, чёрный рукав); руки судьи снизу (из y 1920 к y 1340, серые рукава).
  // «нельзя» (1.43) — пламя дёргается и почти гаснет, дымок; «платят» (2.3) — судья кладёт толстый конверт (x 560, y 1250);
  // «больше» (2.87) — сверху пачка купюр; конверт пододвигают к Стэну; «остальное» (3.6) — пальцы Стэна ложатся на конверт.
  money(t, T) {
    const k = io(clamp(t / (T * 0.95)));
    const flick = clamp((t - at(1.4)) / 0.9), fdip = Math.sin(flick * Math.PI), env = on(t, 2.2, 0.45), stack = on(t, 2.8, 0.35), push = on(t, 3.2, 0.6), touch = on(t, 3.5, 0.5);
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${V('#3a2216', 0.1, 0.3)}"/>`;
    for (let i = -12; i < 30; i++) g += `<path d="M-900,${-200 + i * 90} Q540,${-160 + i * 90 + Math.sin(i) * 30} 1980,${-200 + i * 90}" stroke="#2a180e" stroke-width="${6 + (i % 3) * 3}" fill="none" opacity="0.5"/>`;
    // кружевная салфетка под свечой
    g += `<circle cx="760" cy="930" r="150" fill="#e8dcc0" opacity="0.25"/>`;
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; g += `<circle cx="${760 + Math.cos(a) * 150}" cy="${930 + Math.sin(a) * 150}" r="16" fill="#e8dcc0" opacity="0.25"/>`; }
    // свеча сверху
    const fr = 1 - 0.75 * fdip;
    g += glow(760, 930, 420 * fr, '#ffc060', 0.5 * fr) + `<circle cx="760" cy="930" r="62" fill="${R('#f4ecd8', 0.1, 0.2)}"/><circle cx="760" cy="930" r="30" fill="#e8dcc0"/>` + glow(760, 930, 50, '#fff0a0', fr) + `<circle cx="760" cy="930" r="${12 * fr}" fill="#fffbe0"/>`;
    if (flick > 0 && flick < 1) g += `<path d="M760,930 q${30 * fdip},-40 ${10},-90 q${-30},-40 ${20 * fdip},-110" stroke="#c8c8c8" stroke-width="6" fill="none" opacity="${0.5 * fdip}"/>`;
    // фото сына
    g += `<g transform="rotate(-8 380 1010)"><rect x="270" y="870" width="220" height="270" fill="${V('#c8a050', 0.3, 0.3)}" stroke="#6a4a1a" stroke-width="6"/><rect x="292" y="892" width="176" height="226" fill="${grad([[0, '#d8d0c0'], [1, '#a8a090']])}"/><circle cx="380" cy="980" r="42" fill="#8a7a6a"/><path d="M330,980 Q380,920 430,980" fill="#4a3a2a"/><path d="M300,1118 Q380,1020 460,1118 Z" fill="#4a4a5a"/><path d="M366,1040 l14,24 l14,-24" fill="#e8e8e8"/></g>`;
    // руки судьи снизу с конвертом
    const ex = lerp(560, 700, push), ey = lerp(lerp(1700, 1260, env), 1200, push);
    const sleeveJ = (hx, hy, side) => `<path d="M${hx + side * 40},2100 L${hx},${hy + 40}" stroke="#2a2a30" stroke-width="110" stroke-linecap="round"/><path d="M${hx + side * 10},${hy + 70} L${hx},${hy + 40}" stroke="#e8e4dc" stroke-width="80"/><ellipse cx="${hx}" cy="${hy}" rx="46" ry="54" fill="${R(JUDGE.skin)}" stroke="${shade(JUDGE.skin, -0.35)}" stroke-width="3"/>`;
    let envSvg = '';
    if (env > 0) { envSvg += `<g transform="rotate(${lerp(10, -6, push)} ${ex} ${ey})"><rect x="${ex - 150}" y="${ey - 95}" width="300" height="190" rx="6" fill="${V('#e8dcb8', 0.1, 0.25)}" stroke="#8a7a50" stroke-width="4"/><path d="M${ex - 150},${ey - 95} L${ex},${ey + 10} L${ex + 150},${ey - 95}" stroke="#a8986a" stroke-width="4" fill="none"/>` + bill(ex + 40, ey - 98, 0, 1.6, '#9ab88a') + `</g>`; }
    if (stack > 0) { const sy2 = lerp(ey - 400, ey - 10, stack); envSvg += `<g transform="rotate(${-14 + push * 4} ${ex - 20} ${sy2})">` + [0, 1, 2, 3].map((i) => bill(ex - 20, sy2 - i * 6, 0, 1.9, '#a8c098')).join('') + `<rect x="${ex - 50}" y="${sy2 - 70}" width="60" height="110" fill="#d8b060" opacity="0.9"/></g>`; }
    g += envSvg;
    if (env > 0) g += `<g filter="url(#soft)">${sleeveJ(ex - 170, ey + 60, -1)}${sleeveJ(ex + 170, ey + 70, 1)}</g>`;
    // рука Стэна сверху справа
    const shx = lerp(lerp(1300, 980, io(clamp(t / 0.8))), ex + 120, touch), shy = lerp(1080, ey - 40, touch);
    g += `<g filter="url(#soft)"><path d="M1500,${shy - 260} L${shx + 50},${shy - 20}" stroke="#16161a" stroke-width="110" stroke-linecap="round"/><path d="M${shx + 80},${shy - 30} L${shx + 40},${shy - 10}" stroke="#f4f2ec" stroke-width="84"/><ellipse cx="${shx}" cy="${shy}" rx="48" ry="44" fill="${R(STAN.skin)}" stroke="${shade(STAN.skin, -0.35)}" stroke-width="3"/>${[0, 1, 2, 3].map((i) => `<rect x="${shx - 100 + touch * 10}" y="${shy - 34 + i * 20}" width="70" height="18" rx="9" fill="${STAN.skin}" stroke="${shade(STAN.skin, -0.35)}" stroke-width="2"/>`).join('')}</g>`;
    const rot = lerp(-4, 2, k);
    const z = lerp(1.0, 1.2, k);
    return { cam: { z, x: 0, y: lerp(-40, -140, k) }, els: [`<g transform="rotate(${rot} 540 1100)">${g}</g>`, grade('#ffa850', 0.2), topShade(780, 0.65)] };
  },

  // 8. Сверхобщий, проезд по аллее ярмарки слева направо. Ночь, дождь, молния.
  // Схема: небо с тучами (y < 800, под текстом); колесо обозрения вдали (x 1500, y 820); шатры (y 1000–1300) вдоль аллеи;
  // ряд афиш с чудовищами на столбах (x 0…2000, y 880–1180, w 220): ЦИКЛОП, ЧЕЛОВЕК-РЫБА, ЗМЕЯ, ПАУК, ещё циклоп; в середине шатёр
  // с тёмным проёмом (x 1060, y 1040–1330); фонари на переднем плане (параллакс быстрее); мокрая брусчатка y 1330+.
  // «Торо» (0.27) — стикер дель Торо справа; «чудовищ» (1.4) — лампочки вокруг афиш вспыхивают; «без них» (3.03–3.4) — ветер срывает афиши,
  // они улетают вверх-влево; «страшнее» (4.27) — молния, в проёме шатра силуэт человека в шляпе с блестящими глазами.
  alley(t, T) {
    const k = io(clamp(t / (T * 0.98)));
    const lit = on(t, 1.3, 0.3), tear = clamp((t - at(2.85)) / 1.1), flash = t > at(4.2) ? Math.max(0, 1 - (t - at(4.2)) / 0.5) : 0, man = on(t, 4.2, 0.3);
    const camX = lerp(0, 600, k);
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${grad([[0, '#04060c'], [0.4, '#121a2a'], [0.62, '#1e1a24'], [1, '#0c0a0e']])}"/>`;
    reseed(5); for (let i = 0; i < 8; i++) g += `<ellipse cx="${-400 + i * 400 + t * 20}" cy="${560 + rnd() * 200}" rx="${300 + rnd() * 160}" ry="${60 + rnd() * 30}" fill="#1a2232" opacity="0.8"/>`;
    g += par(-camX * 0.15, 0, wheel(1100, 840, 280, t, 0.75) + glow(1100, 840, 380, '#ffb060', 0.14));
    g += par(-camX * 0.35, 0, tent(-60, 1300, 380, 320, '#5a1a1a', '#c8b890') + tent(330, 1290, 300, 260, '#1a4a5a', '#d8c8a0') + tent(750, 1330, 440, 360, '#4a2a5a', '#d8c090') + tent(1180, 1300, 360, 300, '#6a3a1a', '#d8b860') + tent(1560, 1290, 340, 290, '#2a4a2a', '#d8c8a0'));
    // проём шатра в середине и силуэт
    g += par(-camX * 0.35, 0, `<path d="M680,1330 L700,1130 Q750,1080 800,1130 L820,1330 Z" fill="#050406"/>` + (man > 0 ? `<g opacity="${man}"><path d="M705,1330 Q750,1160 795,1330 Z" fill="#000"/><circle cx="750" cy="1172" r="26" fill="#000"/><ellipse cx="750" cy="1150" rx="46" ry="8" fill="#000"/><path d="M728,1150 Q750,1110 772,1150 Z" fill="#000"/>${glow(741, 1176, 12, '#ffe8a0', 0.9)}${glow(759, 1176, 12, '#ffe8a0', 0.9)}<circle cx="741" cy="1176" r="3" fill="#fff"/><circle cx="759" cy="1176" r="3" fill="#fff"/></g>` : ''));
    // афиши на столбах
    let bn = '';
    const BAN = [[40, 0, 'ЦИКЛОП'], [400, 1, 'ЧЕЛОВЕК-РЫБА'], [980, 2, 'ЗМЕЯ'], [1340, 3, 'ПАУК'], [1700, 0, 'УРОД']];
    BAN.forEach(([x, kind, label], i) => {
      bn += `<rect x="${x + 100}" y="1180" width="16" height="170" fill="#3a2418"/>`;
      const p = clamp((tear - i * 0.08) / 0.8);
      if (p >= 1) { bn += `<rect x="${x}" y="880" width="220" height="300" fill="#3a2a1c" stroke="#2a1a10" stroke-width="6"/>` + `<path d="M${x + 6},886 l30,40 l-20,10 Z" fill="#e8d8a8" opacity="0.6"/>`; return; }
      bn += `<rect x="${x}" y="880" width="220" height="300" fill="#3a2a1c"/>`;
      const fx = x - p * 500, fy = 880 - p * 700, rot = -p * 120 * (i % 2 ? -1 : 1);
      bn += `<g transform="rotate(${rot} ${fx + 110} ${fy + 150}) translate(${fx - x} ${fy - 880})" opacity="${1 - p * 0.6}">${monsterBanner(x, 880, 220, 300, kind, lit * (1 - p), t, label)}</g>`;
    });
    bn += `<rect x="1240" y="1220" width="120" height="70" fill="#e8d8b0" stroke="#3a2418" stroke-width="4"/>` + txt(1300, 1262, 'kinoplot.film', 14, '#5a3a20', 0.8, -2, 700, 'Manrope, sans-serif', 0);
    g += par(-camX * 0.5, 0, bn);
    // брусчатка
    g += `<rect x="-900" y="1340" width="2880" height="900" fill="${V('#1e1a1a', 0.1, 0.35)}"/>`;
    for (let r = 0; r < 8; r++) for (let c = -12; c < 24; c++) g += `<rect x="${c * 90 + (r % 2) * 45 - camX * 0.5}" y="${1360 + r * 70}" width="80" height="60" rx="10" fill="#2a2424" opacity="${0.5 + (r % 3) * 0.15}"/>`;
    g += glow(540, 1500, 500, '#ffb060', 0.12);
    // передний план: фонари (быстрее)
    let fg = '';
    for (let i = 0; i < 5; i++) { const x = -200 + i * 600; fg += `<rect x="${x}" y="800" width="26" height="1000" fill="#141010"/><path d="M${x + 13},800 l60,0" stroke="#141010" stroke-width="12"/>` + glow(x + 73, 830, 150, '#ffd890', 0.4 + 0.08 * wave(t, 3, i)) + `<path d="M${x + 50},812 L${x + 96},812 L${x + 88},850 L${x + 58},850 Z" fill="#ffe8b0"/>`; }
    g += par(-camX * 0.9, 0, fg);
    g += rain(t, 90, '#b0c0e0', 0.4);
    const cam = { z: 1, x: 0, y: 0 };
    return { cam, els: [g, grade('#7a8ad8', 0.14), tint('#ffffff', flash * 0.65), topShade(780, 0.6), sticker(STICKERS.deltoro, t, 2)] };
  },

  // 9. Средний → крупный, уровень глаз (рифма с хуком). Медленный наезд 1.0 → 1.25 к лицу. Номер отеля, снег за окном.
  // Схема: тёмно-синие обои; окно во всю стену (x 140–940, y 700–1500) — ночной Буффало: силуэт башни-мэрии ар-деко (x 300), огни, снег;
  // в стекле — полупрозрачное отражение Стэна в шляпе и пальто (x 330, лицо y≈960, s 1.25), как в хуке; торшер справа (x 980);
  // Стэн в костюме (x 620, ноги 1830, s 1.55, лицо y≈960) держит конверт двумя руками у груди.
  // t0 — снег, взвешивает конверт; «денег» (1.17) — приоткрывает, золотой свет на лице; «пришёл» (2.4) — отражение поворачивается к нему;
  // «без гроша» (2.78) — отражение выворачивает пустой карман, вылетает мотылёк; Стэн сжимает конверт, хмурится.
  window(t, T) {
    const k = io(clamp(t / (T * 0.95)));
    const open = on(t, 1.1, 0.4), refl = on(t, 2.3, 0.4), pocket = on(t, 2.7, 0.35), squeeze = on(t, 3.1, 0.4);
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${V('#18223a', 0.1, 0.3)}"/>`;
    for (let i = -8; i < 20; i++) g += `<path d="M${i * 80},560 l0,1400" stroke="#24304c" stroke-width="20" opacity="0.6"/>`;
    // окно
    let w = `<rect x="140" y="700" width="800" height="800" fill="${grad([[0, '#0a1430'], [0.7, '#1a2a50'], [1, '#2a3a5a']])}"/>`;
    w += `<path d="M260,1500 L260,1060 L290,1060 L290,960 L310,900 L330,960 L330,1060 L360,1060 L360,1500 Z" fill="#0c1222"/>`;
    for (let r = 0; r < 8; r++) w += `<rect x="${295}" y="${1000 + r * 50}" width="12" height="18" fill="#ffd890" opacity="${0.3 + (r % 3) * 0.2}"/><rect x="${315}" y="${1010 + r * 50}" width="12" height="18" fill="#ffd890" opacity="${0.5 - (r % 2) * 0.2}"/>`;
    reseed(8); for (let i = 0; i < 10; i++) { const x = 380 + i * 60, h = 120 + rnd() * 240; w += `<rect x="${x}" y="${1500 - h}" width="54" height="${h}" fill="#101830"/>`; for (let j = 0; j < h / 40; j++) if (rnd() < 0.5) w += `<rect x="${x + 10 + (j % 2) * 20}" y="${1500 - h + 14 + j * 40}" width="12" height="16" fill="#ffd890" opacity="0.6"/>`; }
    w += snow(t, 70, 140, 940, 700, 1500);
    // отражение Стэна в шляпе и пальто
    const rx = 260, ry = 1840, rs = 1.25, rg = geo(rx, ry, rs, STAN_COAT);
    const rdr = down(rx, ry, rs, STAN_COAT, 1), pk = [rx + 100, rg.ty - 50];
    const RR = pocket > 0 ? [lerp(rdr[0], pk[0], pocket), lerp(rdr[1], pk[1], pocket)] : rdr;
    w += `<g opacity="0.45">${stanCoat(rx, ry, rs, { look: lerp(0, 1, refl), frown: 0.35, worried: true, blink: blink(t, 0.5), R: RR, RH: (hx, hy, s) => lining(hx, hy, s, pocket) })}</g>`;
    const mt = t - at(2.95);
    if (mt > 0) w += moth(pk[0] + 30 + mt * 140, pk[1] - mt * 240 + Math.sin(mt * 9) * 18, t, 1.0, 0.8 * clamp(1 - (mt - 0.9) / 0.5));
    g += `<clipPath id="win9"><rect x="140" y="700" width="800" height="800"/></clipPath><g clip-path="url(#win9)">${w}<path d="M200,700 L420,700 L180,1500 L140,1500 Z" fill="#fff" opacity="0.04"/></g>`;
    g += `<rect x="140" y="700" width="800" height="800" fill="none" stroke="#e8e0cc" stroke-width="22"/><path d="M540,700 L540,1500 M140,1100 L940,1100" stroke="#e8e0cc" stroke-width="12"/>`;
    g += `<rect x="-900" y="1500" width="2880" height="900" fill="${V('#2a1e1a', 0.1, 0.3)}"/><rect x="100" y="1490" width="880" height="30" fill="#d8d0bc"/>`;
    // торшер
    g += `<rect x="1004" y="1000" width="10" height="700" fill="#2a2018"/><path d="M940,880 L1080,880 L1050,1000 L970,1000 Z" fill="#f0d8a0"/>` + glow(1010, 960, 420, '#ffc870', 0.4);
    // Стэн
    const sx = 580, sy = 1830, ss = 1.5, sg = geo(sx, sy, ss, STAN_SUIT);
    const ec = [sx + 10, sg.sy + 150 - squeeze * 10];
    const half = 95 - squeeze * 25;
    const envelope = `<g transform="rotate(${wave(t, 0.6) * 3 * (1 - open)} ${ec[0]} ${ec[1]})"><rect x="${ec[0] - 130}" y="${ec[1] - 70}" width="260" height="140" rx="6" fill="${V('#e8dcb8', 0.1, 0.25)}" stroke="#8a7a50" stroke-width="4"/>` + (open > 0 ? `<path d="M${ec[0] - 130},${ec[1] - 70} L${ec[0]},${ec[1] - 70 - 70 * open} L${ec[0] + 130},${ec[1] - 70} Z" fill="#d8ccA8" stroke="#8a7a50" stroke-width="3"/>` + bill(ec[0], ec[1] - 70, 0, 1.4 * open, '#a8c898') : `<path d="M${ec[0] - 130},${ec[1] - 70} L${ec[0]},${ec[1] + 10} L${ec[0] + 130},${ec[1] - 70}" stroke="#a8986a" stroke-width="4" fill="none"/>`) + `</g>`;
    g += stanSuit(sx, sy, ss, { look: lerp(-0.2, -0.75, refl) * (1 - squeeze * 0.4), lookUp: -0.4 * (1 - refl), frown: lerp(0.1, 0.55, squeeze), worried: squeeze > 0.3, grin: open * (1 - refl), slick: true, blink: blink(t, 1.3), L: [ec[0] - half - 20, ec[1] + 10], R: [ec[0] + half + 20, ec[1] + 10], over: envelope });
    if (open > 0) g += glow(sx, sg.headY + 60, 220, '#ffd870', 0.3 * open * (1 - squeeze * 0.5));
    const cam = camTo(lerp(1.0, 1.25, k), lerp(540, sx - 40, k), lerp(1150, sg.headY + 160, k), 540, 1150);
    return { cam, els: [g, grade('#5a7ad8', 0.16), topShade(780, 0.65)] };
  },
};

run(shots);
