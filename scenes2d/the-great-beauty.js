// «Великая красота» (La grande bellezza, 2013) — 8 сцен в 2D-векторе. Имя плана = set сцены в videos/the-great-beauty/script.json.
// Режиссура — videos/the-great-beauty/storyboard.md: у каждой сцены свой план, ракурс и движение камеры, события — на словах озвучки.
// Джеп — 65, седые волосы зачёсаны назад, залысины, без бороды и усов; примета во всех сценах — седой зачёс + красный платок в кармане + сигарета.
// Кабинет и финал — жёлтый пиджак, белая рубашка без галстука, белые брюки (как на постере); юбилей и утро — тёмный костюм, тёмный галстук.
// Молодой Джеп (флешбэк) — тёмные волосы, светлый пиджак, чемодан. Муж Элизы — пожилой, седой, серое пальто, шляпа в руках.
// Свет: сумерки и лампа (1) → сепия 60-х (2) → ночь, гирлянды, фейерверк (3–4) → холодный рассвет (5) → тёплое утро (6) → золотой закат (7) → ночь, лампа и цветные отсветы (8).
// Зона текста y≈290–700 — лица ниже 720; ниже 1500 — без главного; правые ~150 px — без главного.
import { run, person, setProportions, V, R, grad, glow, rnd, reseed, shade, lerp, clamp, wave, flame, silFilter } from './core.js';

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
  if (o.jacket) { // пиджак нараспашку: рубашка (open — расстёгнутый ворот без галстука, иначе галстук o.tie), лацканы, красный платок в кармане
    b += `<path d="M${x - 34 * s},${top - 2 * s} L${x + 34 * s},${top - 2 * s} L${x + 22 * s},${ty} L${x - 22 * s},${ty} Z" fill="${V(o.shirtIn || '#f4f2ec', 0.05, 0.12)}"/>`;
    if (o.open) b += `<path d="M${x - 16 * s},${top - 2 * s} L${x},${top + 46 * s} L${x + 16 * s},${top - 2 * s} Z" fill="${shade(o.skin, -0.08)}"/><path d="M${x - 30 * s},${top - 4 * s} L${x - 6 * s},${top + 40 * s} L${x - 2 * s},${top + 8 * s} Z M${x + 30 * s},${top - 4 * s} L${x + 6 * s},${top + 40 * s} L${x + 2 * s},${top + 8 * s} Z" fill="#fbfaf6" stroke="#cfcac0" stroke-width="${1.5 * s}"/>`;
    else b += `<path d="M${x - 9 * s},${top + 6 * s} L${x + 9 * s},${top + 6 * s} L${x + 11 * s},${top + 120 * s} L${x},${top + 134 * s} L${x - 11 * s},${top + 120 * s} Z" fill="${o.tie || '#16181e'}"/>${o.looseTie ? '' : `<path d="M${x - 10 * s},${top + 4 * s} L${x + 10 * s},${top + 4 * s} L${x + 6 * s},${top + 20 * s} L${x - 6 * s},${top + 20 * s} Z" fill="${shade(o.tie || '#16181e', 0.2)}"/>`}`;
    b += lapels(o.shirt);
    for (let i = 0; i < 2; i++) b += `<circle cx="${x + 26 * s}" cy="${top + (150 + i * 44) * s}" r="${5 * s}" fill="${shade(o.shirt, -0.3)}"/>`;
    b += `<path d="M${x - 84 * s},${top + 88 * s} l${34 * s},0" stroke="${shade(o.shirt, -0.3)}" stroke-width="${3 * s}"/><path d="M${x - 80 * s},${top + 90 * s} l${6 * s},${-20 * s} l${8 * s},${12 * s} l${8 * s},${-16 * s} l${6 * s},${14 * s} l${4 * s},${10 * s} Z" fill="${o.square || '#d8283a'}"/>`;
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
  if (o.aged) { // возраст: носогубные складки, морщины на лбу
    front += `<path d="M${x - 22 * hs},${headY + 34 * hs} Q${x - 34 * hs},${headY + 52 * hs} ${x - 28 * hs},${headY + 66 * hs} M${x + 22 * hs},${headY + 34 * hs} Q${x + 34 * hs},${headY + 52 * hs} ${x + 28 * hs},${headY + 66 * hs}" stroke="${shade(o.skin, -0.3)}" stroke-width="${2.6 * hs}" fill="none" stroke-linecap="round" opacity="0.7"/>`;
    front += `<path d="M${x - 34 * hs},${headY - 52 * hs} q${34 * hs},${-8 * hs} ${68 * hs},0 M${x - 26 * hs},${headY - 40 * hs} q${26 * hs},${-6 * hs} ${52 * hs},0" stroke="${shade(o.skin, -0.25)}" stroke-width="${2.2 * hs}" fill="none" stroke-linecap="round" opacity="0.6"/>`;
  }
  if (o.glasses) { // толстая чёрная оправа (как на постере)
    const ey = headY + 2 * hs, lk = (o.look || 0) * 8 * hs;
    for (const sd of [-1, 1]) front += `<rect x="${x + sd * 34 * hs + lk - 25 * hs}" y="${ey - 20 * hs}" width="${50 * hs}" height="${40 * hs}" rx="${12 * hs}" fill="#1a1a1a" fill-opacity="0.12" stroke="#121212" stroke-width="${7 * hs}"/>`;
    front += `<path d="M${x - 9 * hs + lk},${ey - 6 * hs} q${9 * hs},${-6 * hs} ${18 * hs},0" stroke="#121212" stroke-width="${6 * hs}" fill="none"/><path d="M${x - 59 * hs + lk},${ey - 10 * hs} L${x - hr * 0.98},${ey - 14 * hs} M${x + 59 * hs + lk},${ey - 10 * hs} L${x + hr * 0.98},${ey - 14 * hs}" stroke="#121212" stroke-width="${6 * hs}"/>`;
  }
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
  const cuff = o.tux || o.suit || o.jacket ? '#f4f2ec' : o.coat ? '#8a7a64' : shade(sleeve, -0.25);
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
const down = (x, y, s, o, side) => { const g = geo(x, y, s, o); return [x + side * 106 * s * (o.slim ?? PROPS.slim), g.sy + 215 * s]; };

// ---------- предметы ----------
const finger = (hx, hy, s, o) => `<rect x="${hx - 7 * s}" y="${hy - 62 * s}" width="${14 * s}" height="${50 * s}" rx="${7 * s}" fill="${o.skin}" stroke="${shade(o.skin, -0.35)}" stroke-width="${2 * s}"/><circle cx="${hx}" cy="${hy}" r="${21 * s}" fill="${R(o.skin)}" stroke="${shade(o.skin, -0.35)}" stroke-width="${2 * s}"/>`;
const pointAt = (dx, dy) => (hx, hy, s, o) => { const a = Math.atan2(dy, dx) * 180 / Math.PI + 90; return `<g transform="rotate(${a} ${hx} ${hy})">${finger(hx, hy, s, o)}</g>`; };

// ---------- персонажи ----------
const JEP = { skin: '#dca27e', hair: '#d4d0c8', iris: '#3a2a1e', beard: false, frown: 0.12, slick: true, bald: true, aged: true, slim: 0.9 };
const JEP_YELLOW = { ...JEP, shirt: '#f2c21c', pants: '#f2efe6', jacket: true, open: true, glasses: true };
const JEP_DARK = { ...JEP, shirt: '#22252e', pants: '#22252e', jacket: true, tie: '#101216' };
const YOUNG = { skin: '#e4b08a', hair: '#2a1e16', iris: '#3a2a1e', beard: false, frown: 0.05, slick: true, shirt: '#dccba4', pants: '#7a6a52', jacket: true, tie: '#7a2a22', slim: 0.86 };
const HUSBAND = { skin: '#e6c0a4', hair: '#dcd8d0', iris: '#4a4a4a', beard: false, frown: -0.3, worried: true, shirt: '#6e6e72', pants: '#48484c', coat: true, inner: '#3a3a40', bald: true, slim: 0.82 };
const jepY = who(JEP_YELLOW), jepD = who(JEP_DARK), young = who(YOUNG), husband = who(HUSBAND);
const GUESTS = [
  { skin: '#e8b896', hair: '#1e1612', beard: false, longHair: true, waves: true, lips: '#c8283a', shirt: '#c82a4a', pants: '#c82a4a', smile: true },
  { skin: '#c8906a', hair: '#2a2018', beard: false, shirt: '#1e2030', pants: '#1e2030', jacket: true, tie: '#7a1a2a', smile: true },
  { skin: '#f0c8a8', hair: '#e8c070', beard: false, longHair: true, shirt: '#e8d070', pants: '#e8d070', smile: true },
  { skin: '#e0a882', hair: '#8a8680', beard: false, bald: true, shirt: '#f0ece0', pants: '#2a2a30', jacket: true, tie: '#1a3a6a', smile: true },
  { skin: '#b8805a', hair: '#141010', beard: false, longHair: true, shirt: '#2a8a8a', pants: '#2a8a8a', lips: '#a8183a', smile: true },
  { skin: '#e8b896', hair: '#5a3a24', beard: false, shirt: '#6a2a7a', pants: '#2a2030', jacket: true, open: true, smile: true },
  { skin: '#f2cdb0', hair: '#a8502a', beard: false, longHair: true, shirt: '#f0f0f0', pants: '#f0f0f0', lips: '#d8384a', smile: true },
];

// ---------- приёмы ----------
// фиксированный слой поверх камеры (стикеры, предметы «в объектив»): svg в экранных координатах
const fixed = (cam, svg) => `<g transform="translate(540 960) scale(${1 / (cam.z ?? 1)}) translate(${-540 - (cam.x ?? 0)} ${-960 - (cam.y ?? 0)})">${svg}</g>`;
const cig = (lit = 1) => (hx, hy, s) => `<g transform="rotate(-20 ${hx} ${hy})"><rect x="${hx + 6 * s}" y="${hy - 26 * s}" width="${56 * s}" height="${9 * s}" rx="${3 * s}" fill="#f6f2ea" stroke="#b8b0a0" stroke-width="${1.2 * s}"/><rect x="${hx + 6 * s}" y="${hy - 26 * s}" width="${14 * s}" height="${9 * s}" fill="#d89a5a"/><circle cx="${hx + 62 * s}" cy="${hy - 21.5 * s}" r="${5 * s}" fill="#ff6a2a" opacity="${lit}"/>${glow(hx + 62 * s, hy - 21.5 * s, 18 * s, '#ff8a3a', 0.6 * lit)}</g>`;
function smokeTrail(x, y, t, k = 1, c = '#e8e4dc') { let g = ''; for (let i = 0; i < 7; i++) { const p = ((t * 0.35 + i / 7) % 1); g += `<circle cx="${x + Math.sin(p * 7 + i) * 26 * k + p * 30 * k}" cy="${y - p * 300 * k}" r="${(8 + p * 34) * k}" fill="${c}" opacity="${0.32 * (1 - p)}"/>`; } return g; }
function typewriter(x, y, s, sheet = 1, glowK = 0) { // y — низ машинки (стоит на столе), sheet — высота листа 0..1
  let g = '';
  if (sheet > 0) g += `<rect x="${x - 100 * s}" y="${y - (120 + 150 * sheet) * s}" width="${200 * s}" height="${150 * sheet * s + 20 * s}" fill="#fbf9f2" stroke="#cfc8b8" stroke-width="${2 * s}"/>` + (glowK > 0 ? glow(x, y - 170 * s, 220 * s, '#fff2c0', 0.55 * glowK) : '');
  g += `<rect x="${x - 150 * s}" y="${y - 130 * s}" width="${300 * s}" height="${30 * s}" rx="${14 * s}" fill="${V('#2a2a2e', 0.2, 0.2)}"/><circle cx="${x - 158 * s}" cy="${y - 115 * s}" r="${12 * s}" fill="#4a4a50"/><rect x="${x + 150 * s}" y="${y - 124 * s}" width="${40 * s}" height="${8 * s}" rx="3" fill="#b8b8c0"/>`;
  g += `<path d="M${x - 140 * s},${y - 100 * s} L${x + 140 * s},${y - 100 * s} L${x + 170 * s},${y} L${x - 170 * s},${y} Z" fill="${V('#3a3e3a', 0.2, 0.3)}"/>`;
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9 - r; i++) g += `<circle cx="${x + (-118 + r * 14 + i * 30) * s}" cy="${y + (-76 + r * 24) * s}" r="${9 * s}" fill="#e8e4d8" stroke="#1a1a1a" stroke-width="${2 * s}"/>`;
  return g;
}
function bookshelf(x0, y0, x1, y1, brand) {
  let g = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${V('#4a2e1c', 0.1, 0.3)}"/>`;
  reseed(7); const cols = ['#7a2a24', '#2a4a5a', '#c8a050', '#3a5a3a', '#e8dcc0', '#5a3a6a', '#a86a3a'];
  for (let sh = y0 + 20; sh < y1 - 40; sh += 130) {
    let x = x0 + 14;
    while (x < x1 - 40) { const w = 18 + rnd() * 22, h = 80 + rnd() * 30, c = cols[Math.floor(rnd() * cols.length)]; g += `<rect x="${x}" y="${sh + 110 - h}" width="${w}" height="${h}" fill="${V(c, 0.15, 0.2)}"/>`; x += w + 3; }
    g += `<rect x="${x0}" y="${sh + 110}" width="${x1 - x0}" height="16" fill="#2e1a10"/>`;
  }
  if (brand) g += `<g transform="translate(${x1 - 60} ${y0 + 120}) rotate(-90)">${txt(0, 0, 'kinoplot.film', 11, '#e8d8b0', 0.55, 0, 600, 'Manrope, sans-serif', 1)}</g>`;
  return g;
}
function romeNight(x0, y0, w, h, t) { // ночной Рим в окне: небо, купол, крыши, огни
  let g = `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="${grad([[0, '#0a1430'], [0.6, '#1a2a5a'], [1, '#3a3a5a']])}"/>`;
  reseed(21); for (let i = 0; i < 18; i++) g += `<circle cx="${x0 + rnd() * w}" cy="${y0 + rnd() * h * 0.5}" r="1.6" fill="#fff" opacity="${0.4 + 0.4 * wave(t, 0.3, i)}"/>`;
  const dx = x0 + w * 0.55, dy = y0 + h * 0.72;
  g += `<path d="M${dx - 90},${dy} Q${dx - 90},${dy - 110} ${dx},${dy - 120} Q${dx + 90},${dy - 110} ${dx + 90},${dy} Z" fill="#141c34"/><rect x="${dx - 14}" y="${dy - 156}" width="28" height="40" fill="#141c34"/><path d="M${dx - 18},${dy - 156} L${dx},${dy - 178} L${dx + 18},${dy - 156} Z" fill="#141c34"/>`;
  g += glow(dx, dy - 60, 160, '#ffcf80', 0.18);
  g += `<path d="M${x0},${y0 + h} L${x0},${dy + 10} L${x0 + w * 0.2},${dy + 10} L${x0 + w * 0.2},${dy - 30} L${x0 + w * 0.32},${dy - 30} L${x0 + w * 0.32},${dy + 20} L${x0 + w},${dy + 20} L${x0 + w},${y0 + h} Z" fill="#0e1424"/>`;
  for (let i = 0; i < 22; i++) g += `<rect x="${x0 + rnd() * w}" y="${dy + 30 + rnd() * (h * 0.2)}" width="6" height="8" fill="#ffd890" opacity="${0.5 + 0.4 * rnd()}"/>`;
  return g;
}
function laurel(cx, cy, r, k, t) { // лавровый венок, k — проявление
  if (k <= 0) return '';
  let g = glow(cx, cy, r * 2.2, '#ffd060', 0.45 * k);
  for (const sd of [-1, 1]) for (let i = 0; i < 8; i++) { const a = Math.PI / 2 + sd * (0.35 + i * 0.3), lx = cx + Math.cos(a) * r, ly = cy + Math.sin(a) * r; if (i / 8 > k) continue; g += `<ellipse cx="${lx}" cy="${ly}" rx="13" ry="6" fill="#e8b830" stroke="#8a6a10" stroke-width="1.5" transform="rotate(${a * 180 / Math.PI + sd * 50} ${lx} ${ly})"/>`; }
  return g;
}
function chair(x, y, s) { // стул под сидящим: сиденье на уровне бёдер y, спинка за спиной
  return `<rect x="${x - 120 * s}" y="${y - 300 * s}" width="${240 * s}" height="${300 * s}" rx="${18 * s}" fill="${V('#5a2a1a', 0.15, 0.3)}"/><rect x="${x - 130 * s}" y="${y - 12 * s}" width="${260 * s}" height="${34 * s}" rx="${8 * s}" fill="${V('#6a3420', 0.2, 0.2)}"/><rect x="${x - 120 * s}" y="${y + 20 * s}" width="${16 * s}" height="${215 * s}" fill="#3a1a10"/><rect x="${x + 104 * s}" y="${y + 20 * s}" width="${16 * s}" height="${215 * s}" fill="#3a1a10"/>`;
}
function desk(x0, x1, top, floor) {
  return `<rect x="${x0}" y="${top}" width="${x1 - x0}" height="34" rx="6" fill="${V('#6a4020', 0.2, 0.3)}"/><rect x="${x0 + 20}" y="${top + 34}" width="22" height="${floor - top - 34}" fill="#3a2010"/><rect x="${x1 - 42}" y="${top + 34}" width="22" height="${floor - top - 34}" fill="#3a2010"/><rect x="${x0 + 20}" y="${top + 34}" width="${x1 - x0 - 40}" height="18" fill="#4a2a14"/>`;
}
function lamp(x, y, on = 1) { return glow(x, y + 40, 420, '#ffcf80', 0.35 * on) + `<path d="M${x - 70},${y + 60} L${x - 40},${y} L${x + 40},${y} L${x + 70},${y + 60} Z" fill="#2a5a3a"/><rect x="${x - 6}" y="${y + 60}" width="12" height="70" fill="#c8a050"/><ellipse cx="${x}" cy="${y + 134}" rx="44" ry="10" fill="#c8a050"/>`; }
function colosseum(cx, base, w, h, lit = 0, op = 1) {
  const x0 = cx - w / 2;
  let g = `<g opacity="${op}"><path d="M${x0},${base} L${x0},${base - h * 0.9} Q${x0 + w * 0.3},${base - h * 1.02} ${x0 + w * 0.62},${base - h} L${x0 + w * 0.7},${base - h * 0.72} L${x0 + w * 0.8},${base - h * 0.6} L${x0 + w},${base - h * 0.55} L${x0 + w},${base} Z" fill="${V(lit ? '#d8a060' : '#9a7a5a', 0.15, 0.3)}"/>`;
  const rows = 3, cols = 9;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const ax = x0 + (c + 0.5) * w / cols, ay = base - (r + 0.5) * h * 0.28 - 8, aw = w / cols * 0.55, ah = h * 0.18;
    const topLim = c / cols > 0.62 ? (r < 2 - (c / cols > 0.8 ? 1 : 0)) : true; if (!topLim) continue;
    g += `<path d="M${ax - aw / 2},${ay + ah / 2} L${ax - aw / 2},${ay - ah / 4} Q${ax},${ay - ah / 1.2} ${ax + aw / 2},${ay - ah / 4} L${ax + aw / 2},${ay + ah / 2} Z" fill="${lit ? '#ffe0a0' : '#3a2a20'}" opacity="${lit ? 0.35 + 0.6 * lit : 0.8}"/>`;
  }
  return g + (lit ? glow(cx, base - h * 0.5, w * 0.7, '#ffb060', 0.35 * lit) : '') + `</g>`;
}
function garland(x0, x1, y, sag, t, n = 16) { let g = `<path d="M${x0},${y} Q${(x0 + x1) / 2},${y + sag * 2} ${x1},${y}" stroke="#2a2a2a" stroke-width="3" fill="none"/>`; const cs = ['#ff5a6a', '#ffd04a', '#5ad0ff', '#8aff8a', '#ff8ad8']; for (let i = 1; i < n; i++) { const u = i / n, x = lerp(x0, x1, u), yy = y + 4 * sag * u * (1 - u) + 10, fl = 0.7 + 0.3 * Math.sin(t * 4 + i); g += glow(x, yy, 26, cs[i % 5], 0.5 * fl) + `<circle cx="${x}" cy="${yy}" r="7" fill="${cs[i % 5]}"/>`; } return g; }
function firework(cx, cy, t0, t, c, r = 160) { const p = t - t0; if (p < 0 || p > 1.6) return ''; const k = io(clamp(p / 0.6)), fade = clamp(1 - (p - 0.7) / 0.9); let g = glow(cx, cy, r * 1.3 * k, c, 0.3 * fade); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, x = cx + Math.cos(a) * r * k, y = cy + Math.sin(a) * r * k + p * p * 40; g += `<path d="M${cx + Math.cos(a) * r * k * 0.6},${cy + Math.sin(a) * r * k * 0.6 + p * p * 30} L${x},${y}" stroke="${c}" stroke-width="4" stroke-linecap="round" opacity="${fade}"/><circle cx="${x}" cy="${y}" r="5" fill="#fff" opacity="${fade}"/>`; } return g; }
// цифры «65» из искр
const DIG = { 6: ['01110', '10000', '11110', '10001', '10001', '01110'], 5: ['11111', '10000', '11110', '00001', '10001', '01110'] };
function sparkDigits(str, cx, cy, cell, k, t) { if (k <= 0) return ''; let g = ''; const n = str.length, w = n * 5 * cell + (n - 1) * cell * 1.5; [...str].forEach((d, j) => DIG[d].forEach((row, r) => [...row].forEach((v, c) => { if (v !== '1') return; const x = cx - w / 2 + j * (6.5 * cell) + c * cell, y = cy - 3 * cell + r * cell; const tw = 0.7 + 0.3 * Math.sin(t * 9 + r * 3 + c * 5 + j); g += glow(x, y, cell * 0.9, '#ffd070', 0.55 * k * tw) + `<circle cx="${x}" cy="${y}" r="${cell * 0.22}" fill="#fff8e0" opacity="${k * tw}"/>`; }))); return g; }
function pigeon(x, y, s, fly, t, ph = 0) { const f = fly ? Math.sin(t * 22 + ph) : 0; return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="26" ry="16" fill="#8a8a96"/><circle cx="22" cy="-12" r="10" fill="#7a7a86"/><path d="M30,-12 l8,3 l-8,2 Z" fill="#d8a040"/>${fly ? `<path d="M-6,-4 Q-20,${-40 * f} -40,${-30 * f - 6} Q-20,-6 -6,-4 Z M6,-4 Q20,${-40 * f} 34,${-30 * f - 6} Q20,-6 6,-4 Z" fill="#a8a8b4"/>` : `<path d="M-20,-2 Q-4,-14 12,-4" stroke="#6a6a76" stroke-width="5" fill="none"/>`}</g>`; }
function swift(x, y, k, t, ph) { const f = Math.sin(t * 16 + ph) * 0.5 + 0.5; return `<path d="M${x - 22 * k},${y - 6 * k * f} Q${x - 8 * k},${y - 2 * k} ${x},${y} Q${x + 8 * k},${y - 2 * k} ${x + 22 * k},${y - 6 * k * f}" stroke="#2a1a24" stroke-width="${4 * k}" fill="none" stroke-linecap="round"/>`; }
function pine(x, y, s, c = '#1e2a1a') { return `<path d="M${x - 6 * s},${y} L${x - 3 * s},${y - 120 * s} L${x + 3 * s},${y - 120 * s} L${x + 6 * s},${y} Z" fill="#2a1a12"/><ellipse cx="${x}" cy="${y - 140 * s}" rx="${90 * s}" ry="${34 * s}" fill="${c}"/><ellipse cx="${x - 30 * s}" cy="${y - 150 * s}" rx="${50 * s}" ry="${22 * s}" fill="${shade(c, 0.12)}"/>`; }
function ticket(x, y, rot, k) { if (k <= 0) return ''; return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><rect x="-210" y="-80" width="420" height="160" rx="14" fill="${V('#f6ecd4', 0.05, 0.15)}" stroke="#b89a60" stroke-width="3"/><path d="M110,-80 L110,80" stroke="#b89a60" stroke-width="3" stroke-dasharray="8 8"/><rect x="-196" y="-66" width="292" height="30" rx="4" fill="#c84a3a"/>${txt(-50, -44, 'БИЛЕТ', 22, '#fff4e0', 1, 0, 800, 'Montserrat, sans-serif', 6)}${txt(-50, 30, 'РИМ', 66, '#3a2418', 1, 0, 900, 'Montserrat, sans-serif', 8)}${txt(-50, 62, 'ROMA · FCO', 18, '#8a6a40', 1, 0, 700, 'Montserrat, sans-serif', 4)}${txt(160, 8, '✈', 46, '#c84a3a', 1, 0, 700, 'sans-serif', 0)}</g>`; }

// ---------- фото-стикеры ----------
const IMG = {}, SIZE = {};
for (const k of ['cigarette', 'party', 'terrace']) {
  try {
    const b = await (await fetch(`/public/assets/the-great-beauty/sticker-${k}.png`)).blob();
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
// координаты стикеров — экранные (через fixed), вне лиц героев
const STICKERS = {
  cigarette: stk('cigarette', 830, 1290, 300, 1.97, 4), // сц. 1, «шедевром» (Джеп в роли, без имени)
  party: stk('party', 250, 1320, 280, 3.37, -4),        // сц. 3, «танцует»
  terrace: stk('terrace', 820, 1300, 300, 1.40, 4),     // сц. 7, «Рим»
};

// ---------- кабинет (сц. 1 и 8) ----------
// Схема: стена (y < 1690), окно (сц. 1 — слева x 90–470, y 620–1160, ночной Рим; сц. 8 — справа открытая дверь на террасу x 640–1010, y 600–1690);
// полка (сц. 1 — справа x 640–1040, y 700–1200; сц. 8 — слева x 40–330), рамка с романом (сц. 1 — x 820, y 880); лампа на столе;
// пол y 1690; стол x 200–760, верх y 1250; стул под Джепом (сиденье y 1390), Джеп сидит x 470 (s 1.42, лицо y≈980), ноги до пола между ножками стола;
// машинка на столе (x 470, низ 1250), лист торчит вверх; пепельница с сигаретой (x 300, y 1250) — дым.
function study(t, T, mode) {
  const night = mode === 'night';
  const jx = night ? 430 : 470, jy = 1390, js = 1.42, g0 = geo(jx, jy, js, { ...JEP_YELLOW, pose: 'sit' });
  let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${grad([[0, night ? '#141a2a' : '#1e2a3a'], [0.5, night ? '#20283a' : '#2a3648'], [1, '#141018']])}"/>`;
  // обои с узором
  for (let i = 0; i < 12; i++) for (let j = 0; j < 14; j++) g += `<circle cx="${i * 100 - 40 + (j % 2) * 50}" cy="${j * 120 + 200}" r="6" fill="#fff" opacity="0.04"/>`;
  if (!night) {
    g += `<rect x="80" y="610" width="400" height="560" fill="#3a2a1c"/>` + romeNight(96, 626, 368, 528, t) + `<rect x="272" y="626" width="16" height="528" fill="#3a2a1c"/><rect x="96" y="880" width="368" height="14" fill="#3a2a1c"/>`;
    g += `<path d="M40,580 Q70,900 60,1210 L120,1210 Q110,900 90,580 Z" fill="${V('#7a1a24', 0.2, 0.3)}"/><path d="M520,580 Q490,900 500,1210 L440,1210 Q450,900 470,580 Z" fill="${V('#7a1a24', 0.2, 0.3)}"/>`;
    g += bookshelf(640, 700, 1040, 1220, true);
    const lk = on(t, 1.97, 0.5);
    g += `<rect x="740" y="760" width="170" height="230" fill="#c8a050"/><rect x="752" y="772" width="146" height="206" fill="${V('#e8dcc0', 0.05, 0.2)}"/>${txt(825, 850, 'L\'APPARATO', 15, '#5a2a1a', 1, 0, 800, 'Montserrat, sans-serif', 1)}${txt(825, 872, 'UMANO', 15, '#5a2a1a', 1, 0, 800, 'Montserrat, sans-serif', 1)}<circle cx="825" cy="920" r="26" fill="#a8302a" opacity="0.8"/>`;
    g += laurel(825, 875, 120, lk, t);
  } else {
    // открытая дверь на террасу: за ней цветные огни вечеринки и «паровозик»
    g += bookshelf(40, 700, 330, 1220, false);
    g += `<rect x="630" y="590" width="400" height="1100" fill="#3a2a1c"/>`;
    g += `<rect x="646" y="606" width="368" height="1084" fill="${grad([[0, '#0a1030'], [0.55, '#2a1848'], [1, '#3a2040']])}"/>`;
    g += colosseum(830, 1180, 300, 190, 0.7, 0.8) + garland(646, 1014, 1010, 40, t, 9);
    const dk = on(t, 3.8, 0.25);
    for (let i = 0; i < 5; i++) { const x = 560 + i * 150 + ((t - at(3.6)) * 160) - 60; if (t < at(3.6) || x < 600 || x > 1100) continue; const G = GUESTS[(i + 2) % 7]; g += person(x, 1640, 0.62, { ...PROPS, ...G, arms: i === 2 ? 'raise' : 'cheers', look: -0.6, beard: false }); }
    g += glow(830, 1200, 360, ['#ff5aa0', '#5ad0ff', '#ffd04a'][Math.floor(t * 2) % 3], 0.25 + 0.15 * dk);
    g += `<rect x="1014" y="600" width="18" height="1090" fill="#2a1a10"/><path d="M1014,606 L1060,560 L1060,1740 L1014,1690 Z" fill="${V('#5a4030', 0.1, 0.3)}" opacity="0.9"/>`;
  }
  g += `<rect x="-900" y="1690" width="2880" height="900" fill="${V('#3a2216', 0.1, 0.4)}"/><ellipse cx="480" cy="1780" rx="520" ry="60" fill="#5a1a1a" opacity="0.5"/>`;
  // стул и Джеп
  g += chair(jx, jy, js * 0.82);
  // руки по ходу сцены
  const typing = (side, ph) => [jx + side * 62 + Math.sin(t * 14 + ph) * 6, 1282 + Math.abs(Math.sin(t * 14 + ph)) * -10];
  let L = typing(-1, 0), R = typing(1, 1.6), RH = null, sheetH = 1, crumple = 0, throwP = -1, glowK = 0, look = 0, face = {};
  if (!night) {
    const stop = on(t, 1.0, 0.3), grab = on(t, 2.87, 0.25), lift = on(t, 3.1, 0.4), cr = on(t, 3.98, 0.25), thr = on(t, 4.4, 0.3);
    if (stop > 0) { L = [lerp(L[0], jx - 80, stop), lerp(L[1], 1300, stop)]; R = [lerp(R[0], jx + 80, stop), lerp(R[1], 1300, stop)]; }
    if (grab > 0) R = [lerp(R[0], jx + 70, grab), lerp(R[1], 1150, grab)];
    if (lift > 0) R = [lerp(R[0], jx + 190, lift), lerp(R[1], 1090, lift)];
    sheetH = lift > 0 ? 0 : 1;
    if (lift > 0) RH = (hx, hy, s) => cr > 0 ? `<circle cx="${hx}" cy="${hy - 20}" r="${lerp(70, 34, cr)}" fill="${V('#f4f0e4', 0.05, 0.25)}" stroke="#bfb6a4" stroke-width="2"/><path d="M${hx - 20},${hy - 30} l18,12 l14,-18 M${hx - 10},${hy - 4} l20,-6" stroke="#bfb6a4" stroke-width="2" fill="none" opacity="${cr}"/>` : `<rect x="${hx + 14}" y="${hy - 180}" width="${120 * (1 - 0.2 * lift)}" height="170" fill="#fbf9f2" stroke="#cfc8b8" stroke-width="2" transform="rotate(${lift * 12} ${hx} ${hy})"/>`;
    if (thr > 0) { RH = null; R = [lerp(R[0], jx + 210, thr), lerp(R[1], 1160, thr)]; throwP = t - at(4.4); }
    look = lerp(0, -0.2, stop) + lift * 0.4;
    face = { frown: lerp(0.1, 0.45, grab), worried: grab > 0.5 && cr < 0.5, grin: lerp(0.7, 0, stop) };
  } else {
    const ins = io(clamp(t / 1.0)), hov = on(t, 2.0, 0.4), turn = on(t, 3.9, 0.35);
    sheetH = lerp(1.5, 1, ins); glowK = hov;
    if (ins < 1) R = [jx + 50, lerp(1100, 1150, ins)];
    L = hov > 0 ? [jx - 56, 1270 - Math.sin(t * 3) * 6] : [jx - 80, 1300];
    if (hov > 0 && ins >= 1) R = [lerp(R[0], jx + 56, hov), lerp(R[1], 1270 - Math.sin(t * 3 + 1) * 6, hov)];
    look = lerp(-0.15, 0.85, turn);
    face = { frown: lerp(0.3, 0.05, turn), grin: turn * 0.8 };
  }
  // нижние ноги под столом видны, стол перед фигурой
  g += jepY(jx, jy, js, { pose: 'sit', sitLegs: true, shin: 182, look, blink: blink(t, 0.6), ...face, L, R, RH });
  g += desk(200, 760, 1330, 1690);
  g += typewriter(jx, 1330, 0.78, sheetH, glowK);
  // пепельница с сигаретой и дым
  g += `<ellipse cx="270" cy="1322" rx="44" ry="13" fill="#7a7a80"/><ellipse cx="270" cy="1318" rx="31" ry="7" fill="#2a2a2e"/>` + cig(1)(250, 1332, 0.9) + smokeTrail(305, 1295, t, 0.8);
  g += lamp(690, 1160, 1);
  if (throwP > 0) { const x = jx + 210 + throwP * 520, y = 1140 - throwP * 600 + throwP * throwP * 1500; if (y < 1720) g += `<circle cx="${x}" cy="${y}" r="34" fill="${V('#f4f0e4', 0.05, 0.25)}" stroke="#bfb6a4" stroke-width="2"/>`; }
  return { g, face: [jx, g0.headY] };
}

// ================= ПЛАНЫ =================
const shots = {
  // 1. ХУК. Средний → крупный, уровень глаз. Наезд 1.0 → 1.25 к лицу. Кабинет в сумерках (схема — study()).
  // t0 — печатает и замирает (1.0); «шедевром» (1.97) — рамка с романом вспыхивает, лавры, стикер; «второго» (2.87) — выдёргивает лист;
  // «написал» (3.98) — комкает, (4.4) бросает вправо.
  study(t, T) {
    const k = io(clamp(t / (T * 0.9)));
    const { g, face } = study(t, T, 'day');
    const cam = camTo(lerp(1.0, 1.22, k), lerp(540, face[0] + 40, k), lerp(1120, face[1] + 140, k), 540, lerp(1120, 1110, k));
    return { cam, els: [g, grade('#7a8ad8', 0.12), topShade(800, 0.7), fixed(cam, sticker(STICKERS.cigarette, t, 0))] };
  },

  // 2. Общий, проезд по ночной улице слева направо за героем. Флешбэк 60-х, сепия.
  // Схема: небо y < 560; палаццо x -200..1500, y 560..1450 (окна 4×9, «вечеринки»: A x 1010, B x 430, y 820); табличка ROMA x 230, y 1080;
  // мостовая y 1450+; фонари x 120, 760, 1340 (передний план, параллакс 1.3); молодой Джеп x 150 → 700 (ноги 1720, s 1.32, лицо y≈980).
  // «Рим» (1.90) — фонари и табличка загораются; «удастся» (4.17) — правой показывает на окно A: свет и конфетти; «провалится» (5.13) — левой щёлкает на окно B: гаснет.
  street(t, T) {
    const k = io(clamp(t / (T * 0.95)));
    const lampOn = on(t, 1.85, 0.4), A = on(t, 4.1, 0.3), B = on(t, 5.1, 0.35), pA = on(t, 3.75, 0.35), pB = on(t, 4.75, 0.35);
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${grad([[0, '#0e0c14'], [0.3, '#2a2030'], [1, '#1a1210']])}"/>`;
    g += `<rect x="-300" y="560" width="1900" height="900" fill="${V('#c8945a', 0.1, 0.35)}"/><rect x="-300" y="540" width="1900" height="40" fill="#8a6038"/>`;
    const wins = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) wins.push([-120 + c * 180, 700 + r * 240]);
    for (const [wx, wy] of wins) {
      const isA = Math.abs(wx - 1000) < 60 && Math.abs(wy - 700) < 10, isB = Math.abs(wx - 420) < 60 && Math.abs(wy - 700) < 10;
      let lit = 0.25, c = '#ffcf80';
      if (isA) lit = 0.55 + 0.45 * A; if (isB) lit = lerp(0.95, 0.05, B);
      g += `<rect x="${wx - 60}" y="${wy - 10}" width="120" height="170" fill="#5a3a20"/><rect x="${wx - 48}" y="${wy}" width="96" height="150" fill="${c}" opacity="${lit}"/>`;
      if (lit > 0.5) g += glow(wx, wy + 70, 150, c, 0.3 * lit);
      if (isA || isB) { const live = isA ? A : 1 - B; for (let i = 0; i < 3; i++) { const bx = wx - 30 + i * 30, bob = Math.sin(t * 7 + i * 2) * 6 * live; g += `<circle cx="${bx}" cy="${wy + 60 + bob}" r="11" fill="#2a1a10" opacity="${0.85 * live}"/><rect x="${bx - 10}" y="${wy + 72 + bob}" width="20" height="60" rx="8" fill="#2a1a10" opacity="${0.85 * live}"/>`; } }
      g += `<path d="M${wx - 70},${wy - 10} L${wx},${wy - 50} L${wx + 70},${wy - 10} Z" fill="#a87444"/><rect x="${wx - 66}" y="${wy + 160}" width="132" height="14" fill="#a87444"/>`;
    }
    if (A > 0) { reseed(4); for (let i = 0; i < 30; i++) { const p = (t - at(4.1)) * (0.6 + rnd() * 0.6), a = rnd() * Math.PI * 2, x = 1000 + Math.cos(a) * p * 260, y = 780 + Math.sin(a) * p * 200 + p * p * 300; g += `<rect x="${x}" y="${y}" width="10" height="16" fill="${['#ff5a6a', '#ffd04a', '#5ad0ff', '#fff'][i % 4]}" transform="rotate(${p * 400 + i * 30} ${x} ${y})" opacity="${clamp(1.6 - p)}"/>`; } }
    g += `<rect x="-300" y="1200" width="1900" height="260" fill="${V('#8a5a30', 0.1, 0.3)}"/>`;
    for (let i = 0; i < 6; i++) g += `<path d="M${-200 + i * 300},1460 L${-200 + i * 300},1260 Q${-50 + i * 300},1160 ${100 + i * 300},1260 L${100 + i * 300},1460 Z" fill="#3a2414"/>`;
    g += `<rect x="170" y="1060" width="120" height="50" rx="6" fill="${V('#e8e0d0', 0.1, 0.2)}" stroke="#8a6a40" stroke-width="3"/>${txt(230, 1095, 'ROMA', 26, '#7a2a1a', 1, 0, 800, 'Montserrat, sans-serif', 4)}` + glow(230, 1085, 120, '#ffd890', 0.3 * lampOn);
    g += `<rect x="-900" y="1450" width="2880" height="900" fill="${V('#4a3424', 0.1, 0.4)}"/>`;
    for (let r = 0; r < 6; r++) for (let c = 0; c < 18; c++) g += `<ellipse cx="${-260 + c * 110 + (r % 2) * 55}" cy="${1490 + r * 50}" rx="48" ry="16" fill="#5a4030" opacity="0.6"/>`;
    // молодой Джеп
    const jx = lerp(150, 700, io(clamp(t / 3.0))), jy = 1720, js = 1.32, st = t < 3.0 ? Math.sin(t * 6) * 0.6 : 0, gg = geo(jx, jy, js, YOUNG);
    const dl = down(jx, jy, js, YOUNG, -1), dr = down(jx, jy, js, YOUNG, 1);
    const set = on(t, 3.0, 0.35);
    const caseX = set > 0 ? lerp(dl[0], jx - 190, set) : dl[0], caseY = set > 0 ? lerp(dl[1], jy - 80, set) : dl[1];
    let R = dr, L = [caseX, caseY - (set > 0 ? 0 : 10)];
    if (pA > 0) R = [lerp(dr[0], jx + 250, pA * (1 - pB)), lerp(dr[1], gg.top - 140, pA * (1 - pB))];
    if (pB > 0) L = [lerp(caseX, jx - 250, pB), lerp(caseY, gg.top - 140, pB)];
    const suitcase = `<rect x="${caseX - 80}" y="${caseY + 8}" width="160" height="110" rx="10" fill="${V('#8a5a2a', 0.2, 0.3)}" stroke="#4a2a10" stroke-width="4"/><path d="M${caseX - 20},${caseY + 8} Q${caseX},${caseY - 18} ${caseX + 20},${caseY + 8}" stroke="#4a2a10" stroke-width="6" fill="none"/><rect x="${caseX - 80}" y="${caseY + 50}" width="160" height="8" fill="#5a3418"/>`;
    g += (set > 0.6 ? suitcase : '') + young(jx, jy, js, { step: st, look: lerp(0.3, -0.1, pA) + pB * 0.4, grin: pA, frown: lerp(0.05, -0.1, pA), blink: blink(t, 1.2), L, R, LH: set > 0.6 ? null : (pB > 0 ? null : () => suitcase), RH: pA > 0.5 && pB < 0.5 ? pointAt(1, -0.7) : null });
    if (pB > 0.5) { const sx = jx - 250, sy = gg.top - 140, p = t - at(5.0); if (p > 0 && p < 0.6) g += `<circle cx="${sx}" cy="${sy - 30}" r="${20 + p * 80}" fill="none" stroke="#fff4d0" stroke-width="4" opacity="${1 - p / 0.6}"/>`; }
    // настенные фонари на фасаде (зажигаются на «Рим») и передний план — низкие тумбы у края мостовой (параллакс 1.3, ниже ног героя)
    for (const lx of [-30, 520, 880, 1240]) g += `<path d="M${lx},1060 l0,-30 l40,0" stroke="#2a1a10" stroke-width="6" fill="none"/><path d="M${lx + 22},1030 L${lx + 58},1030 L${lx + 52},1080 L${lx + 28},1080 Z" fill="#ffe0a0" opacity="${0.25 + 0.75 * lampOn}" stroke="#2a1a10" stroke-width="4"/>` + glow(lx + 40, 1055, 200, '#ffcf80', 0.5 * lampOn);
    const bol = (x) => `<path d="M${x - 34},1920 L${x - 28},1800 Q${x},1770 ${x + 28},1800 L${x + 34},1920 Z" fill="${V('#5a4a3a', 0.2, 0.3)}"/><rect x="${x - 38}" y="1820" width="76" height="12" fill="#3a2a1a"/>`;
    g += par(-k * 130, 0, bol(-60) + bol(420) + bol(900) + bol(1380));
    const cam = { z: 1.04, x: -k * 320 + 120, y: 0 };
    return { cam, els: [g, grade('#c8904a', 0.4), tint('#6a4420', 0.12), topShade(800, 0.7)] };
  },

  // 3. Сверхобщий, верхний ракурс, кран вниз: от неба с фейерверком к террасе. Ночь.
  // Схема: небо y < 860 (фейерверки, «65» из искр x 540, y 300); Колизей x 540, низ 1200, ширина 760, высота 330;
  // балюстрада y 1250–1330; гирлянды y 1180; гости «паровозиком» слева направо (ноги 1660, s 0.92); пульт диджея x 980;
  // передний план — горшки с олеандром (x 60, 1020; y 1760+). Камера: y-сдвиг 620 → 0.
  // «шестьдесят пять» (0.53) — «65» из искр; «Колизей» (2.87) — подсветка; «танцует» (3.37) — руки вверх, быстрее; стикер.
  terrace(t, T) {
    const k = io(clamp(t / (T * 0.92)));
    const d65 = on(t, 0.5, 0.5), lit = on(t, 2.8, 0.4), dance = on(t, 3.3, 0.3);
    let g = `<rect x="-900" y="-1500" width="2880" height="4300" fill="${grad([[0, '#05061a'], [0.45, '#1a1040'], [0.7, '#3a1a4a'], [1, '#120a18']])}"/>`;
    reseed(3); for (let i = 0; i < 60; i++) g += `<circle cx="${rnd() * 1080}" cy="${-300 + rnd() * 1100}" r="1.6" fill="#fff" opacity="${0.3 + 0.5 * rnd()}"/>`;
    g += firework(240, 120, 0.0, t, '#ff5a8a', 170) + firework(860, 60, 0.35, t, '#5ad0ff', 150) + firework(300, 420, 1.6, t, '#ffd04a', 160) + firework(820, 380, 2.4, t, '#8aff8a', 140) + firework(540, 180, 3.3, t, '#ff8ad8', 190);
    g += `<path d="M-300,1210 Q200,1100 540,1150 Q900,1120 1400,1210 L1400,1300 L-300,1300 Z" fill="#1a1428"/>`;
    g += colosseum(540, 1210, 760, 330, lit, 1);
    g += garland(-60, 560, 1170, 40, t, 12) + garland(520, 1140, 1180, 36, t, 12);
    g += `<rect x="-300" y="1260" width="1700" height="20" fill="#d8ccb0"/>`; for (let i = 0; i < 24; i++) g += `<path d="M${-280 + i * 72},1280 q-14,30 0,50 q14,20 0,40 L${-280 + i * 72 + 22},1370 q-14,-20 0,-40 q14,-20 0,-50 Z" fill="#cbbf9e"/>`; g += `<rect x="-300" y="1370" width="1700" height="18" fill="#d8ccb0"/>`;
    g += `<rect x="-900" y="1388" width="2880" height="900" fill="${V('#6a3a2a', 0.1, 0.4)}"/>`;
    for (let i = 0; i < 12; i++) g += `<path d="M${-200 + i * 140},1388 L${-500 + i * 200},2000" stroke="#4a2418" stroke-width="3" opacity="0.6"/>`;
    // пульт диджея справа
    g += `<rect x="900" y="1420" width="200" height="150" fill="#1a1a22"/><rect x="910" y="1430" width="180" height="20" fill="${['#ff5a8a', '#5ad0ff', '#ffd04a'][Math.floor(t * 3) % 3]}" opacity="0.8"/>`;
    // «паровозик»
    const sp = 110 + 140 * dance;
    for (let i = 0; i < 7; i++) {
      const x = ((i * 150 + (t * sp)) % 1200) - 120, bob = Math.abs(Math.sin(t * (5 + 3 * dance) + i)) * 14;
      const G = GUESTS[i];
      g += person(x, 1720 - bob, 0.74, { ...PROPS, ...G, arms: dance > 0.5 ? 'raise' : 'cheers', look: 0.5, smile: true, beard: false, step: Math.sin(t * 6 + i) * 0.6 });
    }
    // передний план — горшки с олеандром
    const pot = (x) => `<path d="M${x - 90},1760 L${x + 90},1760 L${x + 70},1940 L${x - 70},1940 Z" fill="${V('#b8603a', 0.2, 0.3)}"/>` + [[-60, -40], [0, -90], [60, -30], [-20, -140], [40, -120]].map(([dx, dy], i) => `<circle cx="${x + dx}" cy="${1740 + dy}" r="62" fill="${V('#2a5a2a', 0.15, 0.3)}"/><circle cx="${x + dx + 10}" cy="${1720 + dy}" r="12" fill="#ff7aa8"/>`).join('');
    g += par(0, k * -40, pot(40) + pot(1060));
    const cam = { z: 1.0, x: 0, y: lerp(620, 0, k) };
    return { cam, els: [g, grade('#8a5ad8', 0.12), topShade(800, 0.6), fixed(cam, sparkDigits('65', 540, lerp(900, 820, k), 34, d65 * clamp(1 - (t - at(2.6)) / 0.6), t) + sticker(STICKERS.party, t, 1))] };
  },

  // 4. Крупный, уровень глаз, чуть снизу. Медленный наезд 1.0 → 1.18. Джеп у балюстрады, за спиной размытая вечеринка.
  // Схема: фон — ночь, цветные боке-круги (y 700–1500), силуэты танцующих (ноги 1560, s 0.7, opacity .45), Колизей x 920, y 1150 (мал.);
  // балюстрада y 1520–1640; Джеп x 540, ноги 2270 (за кадром), s 2.25, лицо y≈990; правая кисть с сигаретой у губ, левая — зажигалка.
  // «закуривает» (0.80) — огонёк, свет на лице; «впервые» (2.10) — поворот головы к нам, улыбка уходит; «сорок лет» (4.53) — фон замирает и серееет.
  smoke(t, T) {
    const k = io(clamp(t / T));
    const light = on(t, 0.75, 0.2) * (1 - on(t, 1.6, 0.4)), turn = on(t, 2.05, 0.45), grey = on(t, 4.5, 0.7);
    const speed = 1 - grey;
    let bg = `<rect x="-900" y="-900" width="2880" height="3720" fill="${grad([[0, '#0a0818'], [0.5, '#2a1438'], [1, '#140a18']])}"/>`;
    reseed(8); for (let i = 0; i < 26; i++) { const x = rnd() * 1300 - 100, y = 700 + rnd() * 800, r = 30 + rnd() * 70, c = ['#ff5a8a', '#5ad0ff', '#ffd04a', '#8aff8a', '#ff8ad8'][i % 5]; bg += `<circle cx="${x + Math.sin(t * 0.8 * speed + i) * 10}" cy="${y}" r="${r}" fill="${c}" opacity="${0.18 + 0.1 * Math.sin(t * 2 * speed + i)}"/>`; }
    bg += colosseum(920, 1190, 260, 120, 0.8, 0.7);
    const tt = lerp(t, at(4.5), grey);
    for (let i = 0; i < 7; i++) { const x = -80 + i * 190, bob = Math.abs(Math.sin(tt * 6 + i)) * 16; bg += `<g opacity="0.45">${person(x, 1560 - bob, 0.72, { ...PROPS, ...GUESTS[i], arms: i % 2 ? 'raise' : 'cheers', beard: false, sil: silFilter('#1a0e24') })}</g>`; }
    bg += garland(-100, 1180, 780, 50, t, 14);
    const greyL = `<rect x="-900" y="-900" width="2880" height="3720" fill="#3a3a40" opacity="${0.75 * grey}" style="mix-blend-mode:saturation"/><rect x="-900" y="-900" width="2880" height="3720" fill="#101014" opacity="${0.35 * grey}"/>`;
    let g = `<g>${bg}${greyL}</g>`;
    g += `<rect x="-300" y="1520" width="1700" height="24" fill="#d8ccb0"/>`; for (let i = 0; i < 18; i++) g += `<path d="M${-280 + i * 90},1544 q-18,36 0,60 q18,24 0,46 L${-280 + i * 90 + 28},1650 q-18,-22 0,-46 q18,-24 0,-60 Z" fill="#cbbf9e"/>`;
    const jx = 540, jy = 2270, js = 2.25, gg = geo(jx, jy, js, JEP_DARK);
    const mouth = [jx + 34, gg.headY + 70 * js * 0.64];
    const R = [mouth[0] + 30, mouth[1] + 10 + on(t, 1.8, 0.5) * 150];
    const L = t < at(1.7) ? [mouth[0] + 150, mouth[1] + 120] : down(jx, jy, js, JEP_DARK, -1);
    const lighter = (hx, hy, s) => `<rect x="${hx - 16 * s}" y="${hy - 40 * s}" width="${32 * s}" height="${44 * s}" rx="${5 * s}" fill="#c8c8d0"/>` + (light > 0 ? `<g opacity="${light}">${flame(hx, hy - 44 * s, 0.22, t)}</g>` + glow(hx, hy - 50 * s, 70 * s, '#ffb060', 0.6 * light) : '');
    g += jepD(jx, jy, js, { look: lerp(-0.55, 0, turn), frown: lerp(0.05, 0.4, turn), grin: lerp(0.8, 0, turn), worried: turn > 0.6, blink: blink(t, 1.1), L, R, LH: t < at(1.8) ? lighter : null, RH: cig(1) });
    g += smokeTrail(R[0] + 60, R[1] - 50, t, 1.2) + glow(jx, gg.headY + 40, 260, '#ffb060', 0.35 * light);
    const cam = camTo(lerp(1.0, 1.18, k), jx, gg.headY + 160, 540, 1130);
    return { cam, els: [g, grade('#8a6ad8', 0.1), topShade(800, 0.65)] };
  },

  // 5. Общий, уровень глаз. Панорама слева направо (от Джепа к незнакомцу). Холодный рассвет.
  // Схема: небо розово-голубое y < 900; Колизей в дымке x 180, низ 1240 (op .5); дом справа x 560–1400, y 760–1520, арка двери x 720–900, y 1060–1520,
  // латунная табличка kinoplot.film x 950, y 1250; ступени y 1520–1560; мостовая y 1560+; голуби x 300–500, y 1640;
  // Джеп входит слева x 120 → 380 (ноги 1730, s 1.3, лицо y≈1000), тёмный костюм, галстук распущен, сигарета в правой;
  // незнакомец x 820 (ноги 1730, s 1.3, лицо y≈1000), шляпа на голове → в руках.
  // t0 голуби взлетают; «незнакомец» (1.37) — оборачивается; «умерла» (2.40) — снимает шляпу; «юности» (4.27) — Джеп останавливается, сигарета падает.
  door(t, T) {
    const k = io(clamp(t / (T * 0.95)));
    const turnS = on(t, 1.3, 0.4), hat = on(t, 2.35, 0.45), stop = on(t, 3.9, 0.5), drop = t - at(4.25);
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${grad([[0, '#3a4a78'], [0.35, '#8a90b8'], [0.55, '#e8b8b0'], [1, '#c8a8a0']])}"/>`;
    g += glow(300, 1000, 500, '#ffd8c0', 0.4);
    g += colosseum(180, 1260, 480, 230, 0, 0.45);
    g += `<rect x="-900" y="1240" width="1500" height="330" fill="#a89088" opacity="0.6"/>`;
    g += `<rect x="560" y="740" width="900" height="830" fill="${V('#d8a878', 0.1, 0.3)}"/><rect x="560" y="740" width="900" height="30" fill="#b88a5a"/>`;
    for (const wx of [1020, 1240]) g += `<rect x="${wx - 60}" y="840" width="120" height="170" fill="#5a4a5a"/><rect x="${wx - 66}" y="1010" width="132" height="12" fill="#b88a5a"/>`;
    g += `<path d="M570,1530 L570,1150 Q680,1040 790,1150 L790,1530 Z" fill="#6a4a30"/><path d="M586,1530 L586,1156 Q680,1064 774,1156 L774,1530 Z" fill="${V('#3a2418', 0.15, 0.3)}"/><circle cx="750" cy="1340" r="9" fill="#d8b04a"/>`;
    g += `<rect x="625" y="990" width="110" height="34" rx="4" fill="${V('#c8a050', 0.3, 0.2)}" stroke="#7a5a20" stroke-width="2"/>${txt(680, 1012, 'kinoplot.film', 13, '#4a3210', 0.75, 0, 700, 'Manrope, sans-serif', 0.5)}`;
    g += `<rect x="530" y="1530" width="300" height="22" fill="#b8a894"/><rect x="510" y="1552" width="340" height="22" fill="#a89884"/>`;
    g += `<rect x="-900" y="1570" width="2880" height="900" fill="${V('#8a8078', 0.1, 0.4)}"/>`;
    for (let r = 0; r < 6; r++) for (let c = 0; c < 18; c++) g += `<ellipse cx="${-260 + c * 110 + (r % 2) * 55}" cy="${1600 + r * 50}" rx="48" ry="15" fill="#6a6058" opacity="0.5"/>`;
    // голуби
    reseed(17); for (let i = 0; i < 5; i++) { const px = 280 + i * 60, py = 1650 + (i % 2) * 20, fl = t > 0.2 + i * 0.08, p = Math.max(0, t - 0.2 - i * 0.08); g += pigeon(px + p * 300 + i * 10, py - p * 500, 0.8, fl, t, i); }
    // незнакомец (муж Элизы)
    const hx0 = 880, hy0 = 1730, hs0 = 1.3, hg = geo(hx0, hy0, hs0, HUSBAND);
    const hatHand = [hx0 + 10, hg.sy + 150 * hs0];
    const HL = hat > 0 ? [lerp(hx0 - 40, hatHand[0] - 40, hat), lerp(hg.headY - 30, hatHand[1], hat)] : down(hx0, hy0, hs0, HUSBAND, -1);
    const HR = hat > 0 ? [lerp(hx0 + 40, hatHand[0] + 40, hat), lerp(hg.headY - 30, hatHand[1], hat)] : down(hx0, hy0, hs0, HUSBAND, 1);
    const hatSvg = (x, y, s) => `<ellipse cx="${x}" cy="${y}" rx="${70 * s}" ry="${18 * s}" fill="${V('#4a4a52', 0.2, 0.3)}"/><path d="M${x - 44 * s},${y} Q${x - 46 * s},${y - 56 * s} ${x},${y - 54 * s} Q${x + 46 * s},${y - 56 * s} ${x + 44 * s},${y} Z" fill="${V('#4a4a52', 0.25, 0.3)}"/><rect x="${x - 44 * s}" y="${y - 16 * s}" width="${88 * s}" height="${10 * s}" fill="#2a2a30"/>`;
    g += husband(hx0, hy0, hs0, { look: lerp(0.9, -0.8, turnS), nod: hat * 2, fedora: hat < 0.3 ? '#4a4a52' : undefined, blink: blink(t, 0.3), L: HL, R: HR });
    if (hat >= 0.3) g += hatSvg((HL[0] + HR[0]) / 2, (HL[1] + HR[1]) / 2 + 10, 1.1);
    // Джеп
    const walk = clamp(t / at(4.2));
    const jx = lerp(110, 380, io(walk) * 0.6 + walk * 0.4 > 1 ? 1 : io(walk)), jy = 1730, js = 1.3, st = stop < 1 ? Math.sin(t * 6) * 0.6 * (1 - stop) : 0;
    const R = drop > 0 ? down(jx, jy, js, JEP_DARK, 1) : [jx + 120, geo(jx, jy, js, JEP_DARK).sy + 160];
    g += jepD(jx, jy, js, { looseTie: true, step: st, look: lerp(0.2, 0.75, turnS), frown: lerp(0.1, 0.45, hat), worried: hat > 0.5, grin: lerp(0.6, 0, turnS), blink: blink(t, 2), L: down(jx, jy, js, JEP_DARK, -1), R, RH: drop > 0 ? null : cig(1) });
    if (drop > 0 && drop < 1.2) { const cx = R[0] + 30, cy = R[1] + drop * drop * 900; if (cy < 1720) g += `<rect x="${cx}" y="${cy}" width="40" height="7" rx="3" fill="#f6f2ea" transform="rotate(${drop * 300} ${cx} ${cy})"/>`; }
    const cam = camTo(1.06, lerp(450, 640, k), 1180, 540, 1180);
    return { cam, els: [g, grade('#8aa0d8', 0.14), topShade(800, 0.55)] };
  },

  // 6. Деталь, вид сверху на стол. Поворот кадра −6° → 0 + наезд 1.0 → 1.2. Тёплое утро.
  // Схема: стол-дерево во весь кадр; раскрытый дневник x 180–900, y 880–1460 (левая и правая страницы), рукописные строки;
  // руки мужа снизу (рукава серого пальто от y 1920 к углам дневника); свадебное фото в рамке x 150, y 820 (наклон −12°); засушенная роза.
  // t0 — страницы листаются; «не о муже» (1.93) — фото бледнеет; «о нём» (2.73) — на правой странице набросок молодого Джепа и «J», роза падает на страницу.
  diary(t, T) {
    const k = io(clamp(t / T));
    const flip = clamp((t - 0.1) / 1.4), fade = on(t, 1.9, 0.6), him = on(t, 2.7, 0.5), rose = on(t, 2.9, 0.6);
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${V('#7a4a2a', 0.1, 0.3)}"/>`;
    for (let i = 0; i < 40; i++) g += `<path d="M-200,${i * 60 + 200} Q540,${i * 60 + 230 + Math.sin(i) * 20} 1300,${i * 60 + 200}" stroke="#5a3418" stroke-width="3" opacity="0.35" fill="none"/>`;
    g += glow(800, 700, 700, '#ffe0a0', 0.3);
    // свадебное фото
    g += `<g transform="rotate(-12 170 820)" opacity="${lerp(1, 0.3, fade)}"><rect x="40" y="690" width="260" height="300" fill="#c8a050"/><rect x="56" y="706" width="228" height="268" fill="${V('#d8d0c0', 0.05, 0.2)}"/>${person(130, 960, 0.36, { ...PROPS, ...HUSBAND, coat: false, shirt: '#2a2a30', bald: false, hair: '#3a2a20', worried: false, frown: 0, smile: true, sil: fade > 0.5 ? silFilter('#a8a090') : undefined })}${person(210, 960, 0.34, { ...PROPS, skin: '#f0cdb0', hair: '#4a2a1a', longHair: true, beard: false, shirt: '#fbfaf6', pants: '#fbfaf6', smile: true, veil: '#fbfaf6' })}</g>`;
    g += `<rect x="40" y="690" width="260" height="300" fill="#7a7a80" opacity="${0.4 * fade}" transform="rotate(-12 170 820)" style="mix-blend-mode:saturation"/>`;
    // дневник
    g += `<rect x="170" y="880" width="740" height="590" rx="14" fill="#5a1a1a"/><path d="M190,890 L540,900 L540,1460 L190,1452 Z" fill="${V('#f4ecd8', 0.05, 0.12)}"/><path d="M540,900 L890,890 L890,1452 L540,1460 Z" fill="${V('#f6eedc', 0.05, 0.12)}"/><path d="M540,900 L540,1460" stroke="#b8a888" stroke-width="4"/>`;
    const lines = (x0, x1, y0, n, seed, op = 0.8) => { reseed(seed); let s = ''; for (let i = 0; i < n; i++) { const y = y0 + i * 38, w = (x1 - x0) * (0.75 + rnd() * 0.25); let d = `M${x0},${y}`; for (let x = x0; x < x0 + w; x += 14) d += ` q7,${-6 - rnd() * 6} 14,0`; s += `<path d="${d}" stroke="#2a3a6a" stroke-width="2.6" fill="none" opacity="${op}"/>`; } return s; };
    g += lines(220, 510, 950, 13, 5);
    g += lines(570, 860, 950, him > 0 ? 3 : 13, 6, 1 - him * 0.0);
    if (him > 0) {
      g += `<g opacity="${him}">${txt(640, 1180, 'J', 110, '#2a3a6a', 0.9, -8, 400, 'Great Vibes, cursive', 0)}<circle cx="780" cy="1210" r="62" fill="none" stroke="#2a3a6a" stroke-width="3"/><path d="M730,1190 Q760,1130 830,1170" stroke="#2a3a6a" stroke-width="5" fill="none"/><path d="M758,1210 l10,0 M792,1210 l10,0 M775,1240 q8,6 16,0" stroke="#2a3a6a" stroke-width="3" fill="none"/><path d="M740,1272 Q780,1300 820,1272 L840,1330 L720,1330 Z" fill="none" stroke="#2a3a6a" stroke-width="3"/></g>`;
      g += lines(570, 860, 1360, 2, 9);
    }
    // перелистываемая страница
    if (flip < 1) { const sx = Math.cos(flip * Math.PI); g += `<g transform="translate(540 0) scale(${sx} 1) translate(-540 0)"><path d="M540,900 L890,890 L890,1452 L540,1460 Z" fill="${sx > 0 ? '#f6eedc' : '#ece2c8'}" stroke="#cfc0a0" stroke-width="2"/>${lines(570, 860, 950, 13, 11 + Math.floor(t * 2), 0.6)}</g>`; }
    // засушенная роза
    if (rose > 0) { const rx = 700, ry = lerp(1000, 1390, rose), sc = lerp(1.6, 1, rose); g += `<g transform="translate(${rx} ${ry}) scale(${sc}) rotate(-30)" opacity="${clamp(rose * 2)}"><path d="M0,0 L0,90" stroke="#5a6a3a" stroke-width="5"/><ellipse cx="-14" cy="50" rx="14" ry="7" fill="#6a7a4a" transform="rotate(-30 -14 50)"/><circle cx="0" cy="-6" r="22" fill="#8a2a3a"/><path d="M-12,-8 q12,-14 24,0 q-12,10 -24,0" fill="#a83a4a"/></g>`; }
    // руки мужа снизу
    const handW = (hx, hy, sd) => `<path d="M${hx + sd * 160},2000 L${hx + sd * 40},${hy + 60}" stroke="#5a5a60" stroke-width="120" stroke-linecap="round"/><path d="M${hx + sd * 160},2000 L${hx + sd * 40},${hy + 60}" stroke="#6e6e74" stroke-width="104" stroke-linecap="round"/><rect x="${hx - 46}" y="${hy + 20}" width="92" height="40" rx="10" fill="#f0ece2"/><ellipse cx="${hx}" cy="${hy}" rx="50" ry="40" fill="${R('#e6c0a4')}" stroke="#a8806a" stroke-width="3"/>` + [-30, -10, 10, 30].map((d) => `<rect x="${hx + d - 9}" y="${hy - 70}" width="18" height="50" rx="9" fill="#e6c0a4" stroke="#a8806a" stroke-width="2"/>`).join('');
    g += handW(230 + Math.sin(t * 1.2) * 4, 1440, -1) + handW(850 - Math.sin(t * 1.1) * 4, 1440, 1);
    const rot = lerp(-6, 0, k), z = lerp(1.0, 1.2, k);
    g = `<g transform="rotate(${rot} 540 1170)">${g}</g>`;
    const cam = camTo(z, 560, 1170, 540, 1150);
    return { cam, els: [g, grade('#ffc070', 0.18), topShade(800, 0.6)] };
  },

  // 7. Сверхобщий, панорама Рима с холма на закате. Проезд слева направо над крышами.
  // Схема: небо (закат), солнце x 700, y 1000; холмы y 1080; купол собора x 700, y 860–1080; крыши терракотой y 1060–1450 в 3 слоя; пинии;
  // Колизей x 1200, низ 1300 (мал.); передний план — балюстрада y 1580+ и ветка пинии сверху слева (параллакс). Стрижи по дугам.
  // «Оскар» (0.63) — золотая вспышка-звезда над куполом; «Рим» (1.40) — стикер Джепа на террасе; «билет» (4.30) — в кадр влетает билет «РИМ».
  rome(t, T) {
    const k = io(clamp(t / (T * 0.95)));
    const star = on(t, 0.6, 0.35) * clamp(1 - (t - at(2.2)) / 0.8), tk = on(t, 4.0, 0.5);
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${grad([[0, '#2a1a4a'], [0.35, '#a84a6a'], [0.55, '#ff9a5a'], [0.7, '#ffd08a'], [1, '#c87a4a']])}"/>`;
    g += glow(700, 1020, 420, '#fff0c0', 0.6) + `<circle cx="700" cy="1030" r="70" fill="#fff4d0" opacity="0.9"/>`;
    g += par(-k * 30, 0, `<path d="M-400,1090 Q0,1030 400,1080 Q800,1040 1500,1090 L1500,1200 L-400,1200 Z" fill="#8a4a5a" opacity="0.7"/>`);
    let dome = `<path d="M600,1080 Q600,930 700,915 Q800,930 800,1080 Z" fill="#6a3a4a"/><rect x="684" y="868" width="32" height="50" fill="#6a3a4a"/><path d="M680,868 L700,840 L720,868 Z" fill="#6a3a4a"/><rect x="560" y="1060" width="280" height="60" fill="#6a3a4a"/>`;
    g += par(-k * 40, 0, dome + `<circle cx="700" cy="860" r="10" fill="#ffd890" opacity="${0.4 + star * 0.6}"/>`);
    if (star > 0) { g += par(-k * 40, 0, glow(700, 780, 220, '#ffd860', 0.7 * star) + `<path d="M700,${780 - 70 * star} L${712},768 L${700 + 70 * star},780 L712,792 L700,${780 + 70 * star} L688,792 L${700 - 70 * star},780 L688,768 Z" fill="#fff4c0" opacity="${star}"/>`); }
    const roofs = (y0, n, seed, c, h) => { reseed(seed); let s = ''; for (let i = 0; i < n; i++) { const x = -400 + i * (2000 / n) + rnd() * 30, w = 90 + rnd() * 120, hh = h * (0.6 + rnd() * 0.6); s += `<rect x="${x}" y="${y0 - hh}" width="${w}" height="${hh + 400}" fill="${shade(c, (rnd() - 0.5) * 0.2)}"/><path d="M${x - 8},${y0 - hh} L${x + w / 2},${y0 - hh - 30} L${x + w + 8},${y0 - hh} Z" fill="${shade(c, -0.15)}"/>`; for (let j = 0; j < 3; j++) s += `<rect x="${x + 14 + j * 30}" y="${y0 - hh + 30}" width="14" height="22" fill="#ffd890" opacity="${rnd() < 0.4 ? 0.8 : 0}"/>`; } return s; };
    g += par(-k * 70, 0, roofs(1180, 26, 1, '#b8705a', 70) + pine(-100, 1150, 1.1, '#3a3a2a') + pine(420, 1160, 0.9, '#3a3a2a'));
    g += par(-k * 110, 0, colosseum(1250, 1320, 300, 140, 0.5, 0.95) + roofs(1330, 20, 2, '#c8784a', 90));
    g += par(-k * 160, 0, roofs(1480, 14, 3, '#a85a3a', 110) + pine(900, 1500, 1.4, '#2a3420') + pine(100, 1480, 1.3, '#2a3420'));
    reseed(12); for (let i = 0; i < 9; i++) { const ph = rnd() * 6, cx = 540 + Math.cos(t * 0.8 + ph) * (300 + i * 20), cy = 860 + Math.sin(t * 1.3 + ph) * 120 + i * 10; g += swift(cx, cy, 1 + (i % 3) * 0.3, t, ph); }
    g += par(-k * 260, 0, `<rect x="-400" y="1600" width="2200" height="30" fill="#e8d8b8"/>` + Array.from({ length: 30 }, (_, i) => `<path d="M${-380 + i * 76},1630 q-16,34 0,56 q16,22 0,44 L${-380 + i * 76 + 26},1730 q-16,-22 0,-44 q16,-22 0,-56 Z" fill="#d8c8a4"/>`).join('') + `<rect x="-400" y="1730" width="2200" height="400" fill="#c8b490"/>`);
    g += par(-k * 300, 0, `<path d="M-200,520 Q200,600 420,700" stroke="#2a1a14" stroke-width="22" fill="none"/>` + [0, 1, 2, 3].map((i) => `<ellipse cx="${-60 + i * 120}" cy="${600 + i * 30}" rx="140" ry="44" fill="#1e2a14"/>`).join(''));
    const cam = { z: 1.06, x: 0, y: 0 };
    const tkx = lerp(1300, 540, tk), tky = lerp(1700, 1360, tk);
    return { cam, els: [g, grade('#ff9a6a', 0.12), topShade(780, 0.6), fixed(cam, sticker(STICKERS.terrace, t, 2) + ticket(tkx, tky, lerp(40, -4, tk), lerp(0.6, 1, tk)))] };
  },

  // 8. Средний, уровень глаз — рифма с хуком. Отъезд 1.25 → 1.0, раскрывает открытую дверь на террасу (схема — study(), mode night).
  // t0 — вставляет чистый лист; «вторую книгу» (2.00) — лист светится, пальцы над клавишами; «танцевать» (3.80) — в двери проходит «паровозик», один машет; Джеп поворачивает голову к двери.
  night(t, T) {
    const k = io(clamp(t / (T * 0.9)));
    const { g, face } = study(t, T, 'night');
    const cam = camTo(lerp(1.25, 1.0, k), lerp(face[0] + 20, 540, k), lerp(face[1] + 140, 1150, k), 540, lerp(1110, 1150, k));
    return { cam, els: [g, grade('#6a7ad8', 0.12), topShade(800, 0.7)] };
  },
};

run(shots);
