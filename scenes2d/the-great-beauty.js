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
const lerpC = (a, b, k) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
// ---------- персонажи версии 2 ----------
const JEP_WHITE = { ...JEP, shirt: '#efe8da', pants: '#efe8da', jacket: true, open: true, glasses: true };
const STEFANO = { skin: '#e0b08e', hair: '#8a8a8a', iris: '#3a2a1e', beard: false, frown: 0.05, slick: true, shirt: '#2a2c3a', pants: '#2a2c3a', jacket: true, tie: '#5a1a2a', slim: 0.86 };
const MAGIC = { skin: '#e8c0a0', hair: '#1a1a1a', iris: '#2a1a10', beard: false, moustache: true, frown: -0.1, slick: true, shirt: '#14141a', pants: '#14141a', jacket: true, tie: '#b01020', slim: 0.84 };
const jepW = who(JEP_WHITE), stefano = who(STEFANO), magician = who(MAGIC);

function balustrade(y, c = '#d8ccb0', c2 = '#cbbf9e', step = 72) {
  let g = `<rect x="-300" y="${y}" width="1700" height="20" fill="${c}"/>`;
  for (let i = 0; i < 24; i++) g += `<path d="M${-280 + i * step},${y + 20} q-14,30 0,50 q14,20 0,40 L${-280 + i * step + 22},${y + 110} q-14,-20 0,-40 q14,-20 0,-50 Z" fill="${c2}"/>`;
  return g + `<rect x="-300" y="${y + 110}" width="1700" height="18" fill="${c}"/>`;
}
function confetti(t, t0, n = 40, seed = 21, y0 = 300) {
  const p0 = t - t0; if (p0 < 0) return ''; reseed(seed); let g = '';
  for (let i = 0; i < n; i++) { const x = rnd() * 1080, v = 260 + rnd() * 260, y = y0 - rnd() * 400 + p0 * v, r = p0 * 300 + i * 40; if (y > 1900) continue; g += `<rect x="${x + Math.sin(p0 * 3 + i) * 30}" y="${y}" width="12" height="20" fill="${['#ff5a6a', '#ffd04a', '#5ad0ff', '#fff', '#ff8ad8'][i % 5]}" transform="rotate(${r} ${x} ${y})"/>`; }
  return g;
}
// лежащая мраморная статуя (образ постера), низ постамента y base
function statue(cx, base, op = 1) {
  const m = V('#cdb88c', 0.15, 0.35), d = '#9a8660';
  return `<g opacity="${op}"><rect x="${cx - 400}" y="${base - 80}" width="800" height="80" fill="${V('#bfae88', 0.1, 0.3)}"/>` +
    `<ellipse cx="${cx - 200}" cy="${base - 120}" rx="230" ry="58" fill="${m}"/>` +
    `<ellipse cx="${cx + 40}" cy="${base - 190}" rx="230" ry="110" fill="${m}" transform="rotate(-14 ${cx + 40} ${base - 190})"/>` +
    `<path d="M${cx - 60},${base - 210} Q${cx + 40},${base - 150} ${cx + 160},${base - 230}" stroke="${d}" stroke-width="6" fill="none" opacity="0.6"/>` +
    `<ellipse cx="${cx + 250}" cy="${base - 230}" rx="58" ry="130" fill="${m}" transform="rotate(10 ${cx + 250} ${base - 230})"/>` +
    `<circle cx="${cx + 250}" cy="${base - 390}" r="72" fill="${m}"/>` +
    `<path d="M${cx + 190},${base - 370} Q${cx + 250},${base - 260} ${cx + 310},${base - 370} Q${cx + 290},${base - 300} ${cx + 250},${base - 290} Q${cx + 210},${base - 300} ${cx + 190},${base - 370} Z" fill="${d}" opacity="0.8"/>` +
    `<path d="M${cx + 180},${base - 420} Q${cx + 250},${base - 480} ${cx + 320},${base - 420}" stroke="${d}" stroke-width="14" fill="none" opacity="0.7"/>` +
    `<path d="M${cx - 420},${base - 70} Q${cx - 200},${base - 40} ${cx + 100},${base - 90}" stroke="${d}" stroke-width="10" fill="none" opacity="0.5"/></g>`;
}
function keyRing(t, glint) {
  return (hx, hy, s) => { const a = Math.sin(t * 9) * 14; let k = `<g transform="rotate(${a} ${hx} ${hy})"><circle cx="${hx}" cy="${hy + 26 * s}" r="${24 * s}" fill="none" stroke="#d8b04a" stroke-width="${5 * s}"/>`;
    for (let i = 0; i < 5; i++) { const ang = -50 + i * 25, x2 = hx + Math.sin(ang * Math.PI / 180) * 70 * s, y2 = hy + 26 * s + Math.cos(ang * Math.PI / 180) * 70 * s; k += `<path d="M${hx + Math.sin(ang * Math.PI / 180) * 24 * s},${hy + 26 * s + Math.cos(ang * Math.PI / 180) * 24 * s} L${x2},${y2}" stroke="#c8a040" stroke-width="${6 * s}"/><circle cx="${x2}" cy="${y2}" r="${7 * s}" fill="#c8a040"/>`; }
    return k + `</g>` + (glint > 0 ? glow(hx, hy + 40 * s, 120 * s, '#fff0b0', 0.8 * glint) + `<path d="M${hx},${hy - 40 * glint} L${hx + 8},${hy + 32} L${hx + 70 * glint},${hy + 40} L${hx + 8},${hy + 48} L${hx},${hy + 120 * glint} L${hx - 8},${hy + 48} L${hx - 70 * glint},${hy + 40} L${hx - 8},${hy + 32} Z" fill="#fffbe0" opacity="${glint}"/>` : ''); };
}
function giraffe(x, y, s) {
  const c = '#e8b04a', sp = '#8a4a1a';
  let g = `<g transform="translate(${x} ${y}) scale(${s})">`;
  for (const lx of [-90, -50, 50, 90]) g += `<rect x="${lx - 12}" y="-430" width="24" height="430" rx="10" fill="${V(c, 0.1, 0.3)}"/><rect x="${lx - 14}" y="-24" width="28" height="24" rx="6" fill="#3a2418"/>`;
  g += `<ellipse cx="0" cy="-470" rx="150" ry="82" fill="${V(c, 0.12, 0.3)}"/>`;
  g += `<path d="M70,-520 L120,-530 L230,-900 L190,-910 Z" fill="${V(c, 0.12, 0.3)}"/><path d="M196,-905 Q170,-760 90,-560" stroke="#7a4a1a" stroke-width="10" fill="none" stroke-dasharray="16 10"/>`;
  g += `<ellipse cx="236" cy="-930" rx="62" ry="30" fill="${c}" transform="rotate(18 236 -930)"/><circle cx="226" cy="-944" r="7" fill="#1a1008"/><rect x="200" y="-1000" width="8" height="44" fill="#a87a3a"/><circle cx="204" cy="-1000" r="9" fill="#5a3418"/><rect x="226" y="-996" width="8" height="40" fill="#a87a3a"/><circle cx="230" cy="-996" r="9" fill="#5a3418"/><ellipse cx="180" cy="-950" rx="24" ry="10" fill="${c}" transform="rotate(-30 180 -950)"/>`;
  reseed(31); for (let i = 0; i < 22; i++) { const u = rnd(), px = i < 12 ? -120 + rnd() * 240 : lerp(90, 210, u), py = i < 12 ? -520 + rnd() * 90 : lerp(-560, -880, u); g += `<path d="M${px},${py} l${14 + rnd() * 10},${-6} l${8},${16} l${-16},${10} Z" fill="${sp}" opacity="0.85"/>`; }
  return g + `<path d="M-140,-470 Q-190,-420 -180,-330" stroke="${c}" stroke-width="10" fill="none"/></g>`;
}
function nun(x, y, s, sing) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-60,0 L-40,-170 Q0,-200 40,-170 L60,0 Z" fill="#14121a"/><path d="M-46,-150 Q0,-250 46,-150 Z" fill="#14121a"/><ellipse cx="0" cy="-168" rx="26" ry="32" fill="#e8c8b0"/><path d="M-34,-190 Q0,-214 34,-190 L34,-180 Q0,-200 -34,-180 Z" fill="#f4f0e8"/><path d="M-30,-140 Q0,-120 30,-140 L24,-126 Q0,-110 -24,-126 Z" fill="#f4f0e8"/><ellipse cx="0" cy="-152" rx="${5 + 5 * sing}" ry="${2 + 7 * sing}" fill="#5a2020"/><path d="M-12,-172 l8,0 M4,-172 l8,0" stroke="#2a1a14" stroke-width="3"/></g>`;
}

// координаты стикеров — экранные (через fixed), вне лиц героев
const STICKERS = {
  party: stk('party', 250, 1320, 280, 3.20, -4),     // сц. 2, «паровозиком»
  terrace: stk('terrace', 820, 1300, 300, 1.70, 4),  // сц. 7, «титров»
};

// ================= ПЛАНЫ (версия 2: атмосфера) =================
const shots = {
  // 1. ХУК. Средний, уровень глаз, наезд 1.0 → 1.22. Ночной двор музея, Джеп неподвижно сидит на мраморной скамье под лежащей статуей, луч прожектора.
  // t0 — тени облаков и голуби в ускоренном времени; «ничего» (1.13) — голубь садится на скамью; «оторваться» (2.53) — поворачивает голову к нам; «невозможно» (3.17) — свет теплеет, улыбка.
  bench(t, T) {
    const k = io(clamp(t / (T * 0.92)));
    const pg = on(t, 1.0, 0.5), turn = on(t, 2.45, 0.6), flare = on(t, 3.1, 0.4);
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${grad([[0, '#0a0810'], [0.5, '#1c1612'], [1, '#100c0a']])}"/>`;
    g += `<rect x="-300" y="420" width="1680" height="1280" fill="${V('#3a3026', 0.05, 0.35)}"/>`;
    g += `<path d="M60,1290 L60,640 Q540,380 1020,640 L1020,1290 Z" fill="${V('#241c16', 0.05, 0.3)}"/>`;
    g += statue(540, 1290, 0.95);
    g += `<rect x="485" y="1240" width="110" height="28" rx="3" fill="#b8963a"/>${txt(540, 1259, 'kinoplot.film', 12, '#3a2a10', 0.8, 0, 700, 'Manrope, sans-serif', 0.4)}`;
    // ускоренное время: тени облаков скользят по стене и полу
    for (let i = 0; i < 4; i++) { const x = ((t * 820 + i * 640) % 2600) - 700; g += `<ellipse cx="${x}" cy="${1000 + (i % 2) * 520}" rx="${420 + i * 40}" ry="${220}" fill="#000" opacity="0.28"/>`; }
    // прожектор
    g += `<path d="M470,-200 L610,-200 L900,1760 L180,1760 Z" fill="#fff4d8" opacity="${0.07 + 0.08 * flare}"/>` + glow(540, 1720, 520, '#ffe0a0', 0.25 + 0.25 * flare);
    g += `<rect x="-900" y="1690" width="2880" height="900" fill="${V('#cfc6b6', 0.05, 0.45)}"/>`;
    for (let i = 0; i < 14; i++) g += `<path d="M${-260 + i * 120},1690 L${-700 + i * 200},1920" stroke="#a89c88" stroke-width="2" opacity="0.5"/>`;
    g += `<path d="M-300,1760 L1400,1760 M-300,1850 L1400,1850" stroke="#a89c88" stroke-width="2" opacity="0.45"/>`;
    // скамья
    g += `<rect x="230" y="1380" width="620" height="310" rx="10" fill="${V('#e4dccc', 0.06, 0.3)}"/><rect x="220" y="1370" width="640" height="26" rx="8" fill="#f0eadc"/>`;
    // Джеп
    const jx = 540, jy = 1390, js = 1.42, g0 = geo(jx, jy, js, { ...JEP_YELLOW, pose: 'sit' });
    g += jepY(jx, jy, js, { pose: 'sit', sitLegs: true, shin: 182, look: lerp(0.6, 0, turn), grin: lerp(0.1, 0.6, flare), frown: lerp(0.15, 0, flare), blink: turn > 0 && turn < 1 ? false : blink(t, 0.9), L: [jx - 210, 1384], R: [jx + 200, 1384] });
    // голуби: пробегают быстро, один садится на скамью
    for (let i = 0; i < 2; i++) { const x = ((t * 640 + i * 900) % 1700) - 300; g += pigeon(x, 1800 + i * 40, 0.9, false, t, i); }
    { const px = lerp(1250, 805, pg), py = lerp(760, 1345, pg); g += pigeon(px, py, 1.25, pg < 1, t, 3); }
    // передний план: бархатный канат
    const post = (x) => `<rect x="${x - 10}" y="1760" width="20" height="200" fill="#c8a040"/><circle cx="${x}" cy="1756" r="16" fill="#e0c060"/>`;
    g += par(-k * 60, 0, post(70) + post(1010) + `<path d="M70,1770 Q540,1880 1010,1770" stroke="#8a1a24" stroke-width="18" fill="none"/>`);
    const cam = camTo(lerp(1.0, 1.22, k), lerp(540, jx, k), lerp(1120, g0.headY + 140, k), 540, lerp(1120, 1110, k));
    return { cam, els: [g, grade('#c89a5a', 0.12), topShade(800, 0.65)] };
  },

  // 3. Сверхобщий, верхний ракурс, кран вниз: от неба с фейерверком к террасе. Ночь.
  // Схема: небо y < 860 (фейерверки, «65» из искр x 540, y 300); Колизей x 540, низ 1200, ширина 760, высота 330;
  // балюстрада y 1250–1330; гирлянды y 1180; гости «паровозиком» слева направо (ноги 1660, s 0.92); пульт диджея x 980;
  // передний план — горшки с олеандром (x 60, 1020; y 1760+). Камера: y-сдвиг 620 → 0.
  // «Колизей» (1.50) — подсветка; «танцует / паровозиком» (2.80 / 3.20) — руки вверх, быстрее, стикер; «попсу» (4.53) — залп фейерверков.
  terrace(t, T) {
    const k = io(clamp(t / (T * 0.92)));
    const lit = on(t, 1.45, 0.4), dance = on(t, 2.75, 0.3);
    let g = `<rect x="-900" y="-1500" width="2880" height="4300" fill="${grad([[0, '#05061a'], [0.45, '#1a1040'], [0.7, '#3a1a4a'], [1, '#120a18']])}"/>`;
    reseed(3); for (let i = 0; i < 60; i++) g += `<circle cx="${rnd() * 1080}" cy="${-300 + rnd() * 1100}" r="1.6" fill="#fff" opacity="${0.3 + 0.5 * rnd()}"/>`;
    g += firework(240, 120, 0.0, t, '#ff5a8a', 170) + firework(860, 60, 0.35, t, '#5ad0ff', 150) + firework(300, 420, 1.6, t, '#ffd04a', 160) + firework(820, 380, 2.4, t, '#8aff8a', 140) + firework(540, 180, 3.3, t, '#ff8ad8', 190) + firework(300, 260, at(4.5), t, '#ffd04a', 210) + firework(800, 200, at(4.6), t, '#5ad0ff', 180);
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
    return { cam, els: [g, grade('#8a5ad8', 0.12), topShade(800, 0.6), fixed(cam, sticker(STICKERS.party, t, 1))] };
  },

  // 4. Крупный, уровень глаз, чуть снизу. Медленный наезд 1.0 → 1.18. Джеп у балюстрады, за спиной размытая вечеринка.
  // Схема: фон — ночь, цветные боке-круги (y 700–1500), силуэты танцующих (ноги 1560, s 0.7, opacity .45), Колизей x 920, y 1150 (мал.);
  // балюстрада y 1520–1640; Джеп x 540, ноги 2270 (за кадром), s 2.25, лицо y≈990; правая кисть с сигаретой у губ, левая — зажигалка.
  // t0 — прикуривает, свет на лице; «роман» (2.47) — поворот к нам, улыбка уходит; «живёт красиво» (4.10) — снова улыбка, сверху конфетти.
  smoke(t, T) {
    const k = io(clamp(t / T));
    const light = on(t, 0.15, 0.2) * (1 - on(t, 1.0, 0.4)), turn = on(t, 2.4, 0.45), back = on(t, 4.05, 0.4), grey = 0;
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
    const R = [mouth[0] + 30, mouth[1] + 10 + on(t, 1.2, 0.5) * 150];
    const L = t < at(1.1) ? [mouth[0] + 150, mouth[1] + 120] : down(jx, jy, js, JEP_DARK, -1);
    const lighter = (hx, hy, s) => `<rect x="${hx - 16 * s}" y="${hy - 40 * s}" width="${32 * s}" height="${44 * s}" rx="${5 * s}" fill="#c8c8d0"/>` + (light > 0 ? `<g opacity="${light}">${flame(hx, hy - 44 * s, 0.22, t)}</g>` + glow(hx, hy - 50 * s, 70 * s, '#ffb060', 0.6 * light) : '');
    g += jepD(jx, jy, js, { look: lerp(lerp(-0.55, 0, turn), 0.1, back), frown: lerp(lerp(0.05, 0.4, turn), 0, back), grin: lerp(lerp(0.8, 0, turn), 0.95, back), worried: turn > 0.6 && back < 0.5, blink: blink(t, 1.1), L, R, LH: t < at(1.2) ? lighter : null, RH: cig(1) });
    g += smokeTrail(R[0] + 60, R[1] - 50, t, 1.2) + glow(jx, gg.headY + 40, 260, '#ffb060', 0.35 * light);
    const cam = camTo(lerp(1.0, 1.18, k), jx, gg.headY + 160, 540, 1130);
    return { cam, els: [g, grade('#8a6ad8', 0.1), fixed(cam, confetti(t, at(4.25), 40, 21, 500)), topShade(800, 0.75)] };
  },

  // 4. Общий, уровень глаз, проезд слева направо. Анфилада ночного дворца: арки x 200/620/1040/1460/1880 (y 900–1600), пол в клетку y 1600+.
  // Друг со связкой ключей впереди (x 420 → 1120), Джеп следом (x 150 → 850), ноги 1720, s 1.28; передний план — столбики с канатом y 1800+.
  // t0 — ключи звенят; «ключами» (0.80) — поднимает связку, блик; «дворцов» (2.27) — открывается дверь 1040; «пустым» (3.90), «залам» (4.20) — двери 1460 и 1880.
  palace(t, T) {
    const k = io(clamp(t / (T * 0.95))), walk = io(clamp(t / (T * 0.98)));
    const raise = on(t, 0.7, 0.35) * (1 - on(t, 2.0, 0.4)), glint = on(t, 0.8, 0.2) * clamp(1 - (t - at(1.3)) / 0.5);
    const open = { 1040: on(t, 2.2, 0.5), 1460: on(t, 3.85, 0.45), 1880: on(t, 4.15, 0.45) };
    let g = `<rect x="-900" y="-900" width="3800" height="3720" fill="#120a0c"/>`;
    g += `<rect x="-400" y="760" width="2700" height="860" fill="${V('#4a2228', 0.06, 0.35)}"/>`;
    for (let i = 0; i < 28; i++) for (let j = 0; j < 8; j++) g += `<path d="M${-380 + i * 100 + (j % 2) * 50},${800 + j * 100} l12,18 l-12,18 l-12,-18 Z" fill="#d8a84a" opacity="0.08"/>`;
    g += `<rect x="-400" y="740" width="2700" height="40" fill="#8a6a2a"/><rect x="-400" y="780" width="2700" height="10" fill="#c8a040" opacity="0.6"/>`;
    for (const ax of [200, 620, 1040, 1460, 1880]) {
      const op = open[ax] || 0;
      g += `<rect x="${ax - 165}" y="880" width="330" height="740" fill="#2a1418"/>`;
      // зал за дверью
      g += `<path d="M${ax - 130},1600 L${ax - 130},1050 Q${ax},930 ${ax + 130},1050 L${ax + 130},1600 Z" fill="${op > 0 ? grad([[0, '#ffd890'], [0.6, '#c8803a'], [1, '#7a3a1a']]) : '#0a0608'}"/>`;
      if (op > 0) {
        g += `<g opacity="${op}"><path d="M${ax - 50},1600 L${ax - 50},1240 Q${ax},1200 ${ax + 50},1240 L${ax + 50},1600 Z" fill="#fff0c8"/>` + [0, 1, 2, 3].map((i) => `<path d="M${ax - 130 + i * 30},1600 L${ax - 50 + i * 12},1500" stroke="#7a3a1a" stroke-width="3"/><path d="M${ax + 130 - i * 30},1600 L${ax + 50 - i * 12},1500" stroke="#7a3a1a" stroke-width="3"/>`).join('') + `<rect x="${ax - 120}" y="1180" width="60" height="80" fill="#5a2a14" stroke="#e8c060" stroke-width="3"/>` + glow(ax, 1080, 120, '#fff4c0', 0.9) + [-30, -10, 10, 30].map((d) => `<circle cx="${ax + d}" cy="1080" r="5" fill="#fffbe0"/>`).join('') + `<path d="M${ax - 36},1086 Q${ax},1120 ${ax + 36},1086" stroke="#e8c060" stroke-width="3" fill="none"/></g>`;
        g += glow(ax, 1660, 380, '#ffc870', 0.45 * op);
      }
      // створки двери
      const lw = 130 * (1 - op);
      g += `<rect x="${ax - 130}" y="1050" width="${lw}" height="550" fill="${V('#5a3418', 0.15, 0.3)}" stroke="#2a1408" stroke-width="3"/><rect x="${ax + 130 - lw}" y="1050" width="${lw}" height="550" fill="${V('#5a3418', 0.15, 0.3)}" stroke="#2a1408" stroke-width="3"/>`;
      g += `<path d="M${ax - 150},1610 L${ax - 150},1040 Q${ax},890 ${ax + 150},1040 L${ax + 150},1610" stroke="#c8a040" stroke-width="12" fill="none"/>`;
    }
    g += `<rect x="985" y="895" width="110" height="26" rx="3" fill="#c8a040"/>${txt(1040, 913, 'kinoplot.film', 12, '#3a2408', 0.85, 0, 700, 'Manrope, sans-serif', 0.4)}`;
    // люстры анфилады (разгораются вместе с дверями)
    for (const [cx, kk] of [[830, open[1040]], [1250, open[1460]], [1670, open[1880]]]) g += `<path d="M${cx},600 L${cx},680" stroke="#8a6a2a" stroke-width="3"/>` + glow(cx, 700, 160, '#ffe0a0', 0.15 + 0.5 * kk) + [-40, -20, 0, 20, 40].map((d) => `<circle cx="${cx + d}" cy="${700 + Math.abs(d) * 0.3}" r="6" fill="#fff4c0" opacity="${0.4 + 0.6 * kk}"/>`).join('') + `<path d="M${cx - 50},704 Q${cx},740 ${cx + 50},704" stroke="#c8a040" stroke-width="4" fill="none"/>`;
    // пилястры
    for (const px of [410, 830, 1250, 1670]) g += `<rect x="${px - 30}" y="790" width="60" height="830" fill="${V('#6a3a30', 0.1, 0.3)}"/><rect x="${px - 40}" y="790" width="80" height="30" fill="#c8a040"/>`;
    // пол
    g += `<rect x="-900" y="1610" width="3800" height="900" fill="#d8d0c0"/>`;
    for (let r = 0; r < 7; r++) for (let c = 0; c < 40; c++) if ((r + c) % 2) g += `<rect x="${-400 + c * 80}" y="${1610 + r * 48}" width="80" height="48" fill="#2a2228" opacity="0.85"/>`;
    // герои
    const sx = lerp(600, 1260, walk), jx = lerp(230, 880, walk), fy = 1720, fs = 1.28;
    const gs = geo(sx, fy, fs, STEFANO), st = Math.sin(t * 6);
    const SR = raise > 0 ? [lerp(sx + 110, sx + 120, raise), lerp(gs.sy + 180, gs.headY - 10, raise)] : [sx + 110, gs.sy + 180];
    g += stefano(sx, fy, fs, { step: st * 0.6, look: lerp(0.6, -0.5, on(t, 2.0, 0.4)), grin: 0.4, blink: blink(t, 0.4), L: down(sx, fy, fs, STEFANO, -1), R: SR, RH: keyRing(t, glint) });
    g += jepW(jx, fy, fs, { step: -st * 0.6, look: lerp(0.5, 0.8, open[1040]), lookUp: open[1040], grin: lerp(0.2, 0.7, open[1040]), blink: blink(t, 1.5), L: down(jx, fy, fs, JEP_WHITE, -1), R: down(jx, fy, fs, JEP_WHITE, 1) });
    // передний план: столбики с канатом (параллакс 1.4)
    let fg = ''; for (let i = 0; i < 6; i++) { const x = -100 + i * 520; fg += `<rect x="${x - 10}" y="1820" width="20" height="160" fill="#c8a040"/><circle cx="${x}" cy="1816" r="16" fill="#e0c060"/>` + (i < 5 ? `<path d="M${x},1830 Q${x + 260},1920 ${x + 520},1830" stroke="#8a1a24" stroke-width="16" fill="none"/>` : ''); }
    g += par(-k * 300, 0, fg);
    const cam = camTo(1.0, lerp(540, 1060, k), 1160, 540, 1160);
    return { cam, els: [g, grade('#ffb060', 0.1), topShade(800, 0.7)] };
  },

  // 5. Сверхобщий, нижний ракурс. Кран вверх с отъездом (z 1.18 → 1.0, фокус от фокусника к аркам). Термы ночью.
  // Схема: кирпичные арки y 260–1620; земля y 1620+; жираф x 660 (ноги 1650, s 0.88, голова y≈830); фокусник x 330 (ноги 1690, s 1.12);
  // зрители-силуэты справа (x 900–1100); силуэт Джепа на переднем плане слева (x 90, параллакс).
  // t0 — фокусник машет красной тканью; «фокусник» (1.13) — луч прожектора; «исчезнет» (3.37) — ткань накрывает жирафа; «жираф» (3.83) — вспышка, ткань падает пустой.
  giraffe(t, T) {
    const k = io(clamp(t / (T * 0.95)));
    const spot = on(t, 1.05, 0.3), cover = on(t, 3.3, 0.35), poof = t - at(3.8), gone = on(t, 3.8, 0.12);
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${grad([[0, '#050818'], [0.5, '#101a3a'], [1, '#1a1420']])}"/>`;
    reseed(5); for (let i = 0; i < 70; i++) g += `<circle cx="${rnd() * 1300 - 100}" cy="${rnd() * 900}" r="1.5" fill="#fff" opacity="${0.3 + 0.5 * rnd()}"/>`;
    // кирпичные арки терм
    const brick = grad([[0, '#2a140e'], [0.45, '#7a3e24'], [1, '#b8683c']]);
    g += `<path d="M-300,1620 L-300,260 L1400,260 L1400,1620 L1180,1620 L1180,820 Q1000,560 820,820 L820,1620 L240,1620 L240,820 Q60,560 -120,820 L-120,1620 Z" fill="${brick}"/>`;
    g += `<path d="M240,1620 L240,860 Q530,520 820,860 L820,1620" fill="#0c1230" opacity="0"/>`;
    for (let r = 0; r < 40; r++) g += `<path d="M-300,${280 + r * 34} L1400,${280 + r * 34}" stroke="#5a2a14" stroke-width="2" opacity="0.35"/>`;
    g += `<path d="M240,1620 L240,860 Q530,520 820,860 L820,1620" stroke="#5a2a14" stroke-width="14" fill="none"/>`;
    g += glow(530, 1500, 700, '#ffb060', 0.35) + glow(-120, 1400, 360, '#ffb060', 0.3) + glow(1180, 1400, 360, '#ffb060', 0.3);
    // земля
    g += `<rect x="-900" y="1620" width="2880" height="900" fill="${V('#5a4434', 0.08, 0.4)}"/>`;
    // луч прожектора на фокусника
    if (spot > 0) g += `<path d="M260,-100 L400,-100 L470,1720 L190,1720 Z" fill="#fff4d0" opacity="${0.1 * spot}"/><ellipse cx="330" cy="1700" rx="170" ry="34" fill="#fff0c0" opacity="${0.4 * spot}"/>`;
    // жираф и ткань
    const gx = 660, gy = 1650, gsz = 0.88;
    if (gone < 1) g += `<g opacity="${1 - gone}">${giraffe(gx, gy, gsz)}</g>`;
    const mgx = 330, mgy = 1690, ms = 1.12, mg = geo(mgx, mgy, ms, MAGIC);
    const hand = cover > 0 ? [lerp(mgx + 150, mgx + 210, cover), lerp(mg.sy + 40, mg.top - 60, cover)] : [mgx + 150 + Math.sin(t * 5) * 30, mg.sy + 40 + Math.cos(t * 5) * 30];
    if (cover <= 0) { const w = Math.sin(t * 6) * 40; g += `<path d="M${hand[0]},${hand[1]} Q${hand[0] + 120},${hand[1] - 60 + w} ${hand[0] + 220},${hand[1] + 40 + w} L${hand[0] + 160},${hand[1] + 200} Q${hand[0] + 60},${hand[1] + 140 - w} ${hand[0]},${hand[1] + 40} Z" fill="${V('#c8102a', 0.2, 0.3)}"/>`; }
    else if (poof < 0.15) { const c = cover; g += `<path d="M${lerp(hand[0], gx - 200, c)},${lerp(hand[1], gy, c)} L${lerp(hand[0] + 40, gx - 130, c)},${lerp(hand[1], gy - 520 * gsz, c)} L${lerp(hand[0] + 80, gx + 120, c)},${lerp(hand[1], gy - 1000 * gsz, c)} L${lerp(hand[0] + 140, gx + 290, c)},${lerp(hand[1] + 20, gy - 900 * gsz, c)} L${lerp(hand[0] + 200, gx + 200, c)},${lerp(hand[1] + 60, gy - 480 * gsz, c)} L${lerp(hand[0] + 160, gx + 200, c)},${lerp(hand[1] + 200, gy, c)} Z" fill="${V('#c8102a', 0.2, 0.3)}"/>`; }
    else { const f = clamp((poof - 0.15) / 0.5), top = lerp(gy - 1000 * gsz, gy - 30, io(f)); g += `<path d="M${gx - 200},${gy} L${gx - 130 - 30 * f},${lerp(gy - 520 * gsz, gy - 20, io(f))} L${gx + 120},${top} L${gx + 290 + 60 * f},${lerp(gy - 900 * gsz, gy - 20, io(f))} L${gx + 200 + 80 * f},${gy} Z" fill="${V('#c8102a', 0.2, 0.3)}"/>`; }
    if (poof > 0 && poof < 1.2) { g += glow(gx + 40, gy - 500, 600 * clamp(poof * 3), '#fff8e0', 0.8 * clamp(1 - poof)); reseed(9); for (let i = 0; i < 26; i++) { const a = rnd() * Math.PI * 2, r = poof * (300 + rnd() * 300); g += `<circle cx="${gx + 40 + Math.cos(a) * r}" cy="${gy - 500 + Math.sin(a) * r}" r="${5 + rnd() * 5}" fill="${['#fff', '#ffd04a', '#ff8ad8'][i % 3]}" opacity="${clamp(1.2 - poof)}"/>`; } }
    // фокусник с цилиндром
    g += magician(mgx, mgy, ms, { look: cover > 0 ? 0.7 : 0.2, grin: 0.8, nod: spot * (1 - cover) * 1.5 * Math.max(0, Math.sin((t - at(1.1)) * 4)), blink: blink(t, 0.2), L: [mgx - 150, mg.sy + 30], R: hand });
    g += `<rect x="${mgx - 58 * ms}" y="${mg.headY - 150 * ms}" width="${116 * ms}" height="${100 * ms}" fill="#0a0a10"/><rect x="${mgx - 58 * ms}" y="${mg.headY - 70 * ms}" width="${116 * ms}" height="${14 * ms}" fill="#b01020"/><ellipse cx="${mgx}" cy="${mg.headY - 52 * ms}" rx="${92 * ms}" ry="${14 * ms}" fill="#0a0a10"/>`;
    // зрители справа
    for (let i = 0; i < 4; i++) g += `<g opacity="0.9">${person(940 + i * 70, 1740 + (i % 2) * 30, 0.62, { ...PROPS, ...GUESTS[i], beard: false, sil: silFilter('#0e0a14') })}</g>`;
    // передний план: силуэт Джепа (параллакс)
    g += par(-k * 90, 0, `<g filter="${silFilter('#06040a')}">${jepD(40, 2260, 1.7, { L: down(40, 2260, 1.7, JEP_DARK, -1), R: down(40, 2260, 1.7, JEP_DARK, 1) })}</g>`);
    const cam = camTo(lerp(1.18, 1.0, k), lerp(420, 540, k), lerp(1380, 1060, k), 540, 1100);
    return { cam, els: [g, grade('#ffa060', 0.1), topShade(800, 0.75)] };
  },

  // 6. Средний, уровень глаз. Панорама справа налево (от диско-шара к витражу). Джеп в белом костюме стоит в центре (x 540, ноги 1970, s 1.7).
  // Клуб → собор. «гремит» (0.53) — вспышка баса; «клубе» (1.13) — шар искрит, танцующие подпрыгивают; «вдруг» (1.93) — свет гаснет; «церковный» (2.43) — витраж; «хор» (2.90) — хор поёт, Джеп открывает глаза.
  music(t, T) {
    const k = io(clamp(t / (T * 0.95)));
    const bass = on(t, 0.5, 0.1) * clamp(1 - (t - at(0.65)) / 0.4), jump = on(t, 1.1, 0.15), off = on(t, 1.9, 0.12), win = on(t, 2.4, 0.4), sing = on(t, 2.85, 0.3);
    const club = 1 - off;
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="#06050c"/>`;
    // собор (проявляется)
    if (win > 0) {
      let ch = `<rect x="-900" y="-900" width="2880" height="3720" fill="${grad([[0, '#141022'], [1, '#0a0810']])}"/>`;
      for (const ax of [-60, 1140]) ch += `<path d="M${ax - 160},1900 L${ax - 160},700 Q${ax},400 ${ax + 160},700 L${ax + 160},1900" stroke="#2a2438" stroke-width="40" fill="none"/>`;
      ch += `<circle cx="540" cy="780" r="250" fill="#1a1428"/>`;
      const cs = ['#c8283a', '#2a6ad8', '#e8b030', '#3a9a5a', '#8a3ad8', '#e86a2a'];
      for (let i = 0; i < 12; i++) { const a0 = i / 12 * Math.PI * 2, a1 = (i + 1) / 12 * Math.PI * 2; ch += `<path d="M540,780 L${540 + Math.cos(a0) * 230},${780 + Math.sin(a0) * 230} A230,230 0 0 1 ${540 + Math.cos(a1) * 230},${780 + Math.sin(a1) * 230} Z" fill="${cs[i % 6]}" opacity="0.85" stroke="#1a1428" stroke-width="10"/>`; }
      ch += `<circle cx="540" cy="780" r="80" fill="#e8c050" stroke="#1a1428" stroke-width="10"/>` + glow(540, 780, 420, '#ffe8c0', 0.5);
      ch += `<path d="M400,900 L680,900 L1100,1950 L-20,1950 Z" fill="#fff4dc" opacity="0.12"/><path d="M500,1000 L580,1000 L760,1950 L320,1950 Z" fill="#fff8e8" opacity="0.12"/>`;
      for (let i = 0; i < 10; i++) { const x = 80 + i * 102; if (Math.abs(x - 540) < 160) continue; ch += `<rect x="${x - 6}" y="1760" width="12" height="60" fill="#f4ecd8"/>` + flame(x, 1758, 0.5, t, i) + glow(x, 1750, 50, '#ffc060', 0.5); }
      for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const xl = 50 + i * 75 + r * 30, xr = 1030 - i * 75 - r * 30, y = 1600 + r * 110; ch += nun(xl, y, 0.85, sing * (0.6 + 0.4 * Math.abs(Math.sin(t * 3 + i)))) + nun(xr, y, 0.85, sing * (0.6 + 0.4 * Math.abs(Math.sin(t * 3 + i + 1)))); }
      g += `<g opacity="${win}">${ch}</g>`;
    }
    // клуб
    if (club > 0) {
      let cl = '';
      const cs = ['#ff2a8a', '#2ad0ff', '#8aff3a', '#ffd02a'];
      for (let i = 0; i < 8; i++) { const a = Math.sin(t * 1.6 + i) * 30 + (i - 3.5) * 14, x0 = 100 + i * 125; cl += `<path d="M${x0},380 L${x0 + Math.tan(a * Math.PI / 180) * 1600 - 10},1980 L${x0 + Math.tan(a * Math.PI / 180) * 1600 + 10},1980 Z" fill="${cs[i % 4]}" opacity="${0.35 + 0.4 * bass}"/>`; }
      cl += `<path d="M850,380 L850,640" stroke="#555" stroke-width="3"/><circle cx="850" cy="720" r="80" fill="${R('#c8c8d0')}"/>`;
      for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) cl += `<rect x="${786 + i * 22}" y="${656 + j * 22}" width="18" height="18" fill="#fff" opacity="${0.15 + 0.6 * Math.abs(Math.sin(t * 7 + i * 2 + j))}"/>`;
      cl += `<circle cx="850" cy="720" r="80" fill="none" stroke="#06050c" stroke-width="4"/>` + glow(850, 720, 260, '#fff', 0.25 + 0.4 * jump * Math.abs(Math.sin(t * 9)));
      for (let i = 0; i < 4; i++) { const x = [70, 220, 860, 1010][i], b = Math.abs(Math.sin(t * 8 + i)) * (16 + 40 * jump); cl += person(x, 1880 - b, 0.78, { ...PROPS, ...GUESTS[i + 2], arms: 'raise', beard: false, sil: silFilter(cs[i]) }); }
      g += `<g opacity="${club}">${cl}</g>` + `<rect x="-900" y="-900" width="2880" height="3720" fill="#fff" opacity="${0.35 * bass}"/>`;
    }
    // Джеп
    const jx = 540, jy = 1970, js = 1.7, gg = geo(jx, jy, js, JEP_WHITE);
    const nod = club > 0.5 ? Math.abs(Math.sin(t * 8)) * 1.2 : 0;
    const rim = club > 0.5 ? ['#ff2a8a', '#2ad0ff'][Math.floor(t * 4) % 2] : '#fff0d0';
    g += glow(jx, gg.headY + 60, 300, rim, 0.25 + 0.2 * win);
    g += jepW(jx, jy, js, { closed: sing < 0.5, nod, look: 0, lookUp: sing, grin: lerp(0.5, 0.2, sing), frown: lerp(0, 0.1, sing), L: down(jx, jy, js, JEP_WHITE, -1), R: down(jx, jy, js, JEP_WHITE, 1) });
    g += `<rect x="-900" y="-900" width="2880" height="3720" fill="#000" opacity="${0.7 * off * (1 - win)}"/>`;
    const cam = camTo(1.04, lerp(640, 460, k), 1140, 540, 1140);
    return { cam, els: [g, grade(win > 0.5 ? '#ffd8a0' : '#a06ad8', 0.12), topShade(800, 0.6)] };
  },

  // 7. Сверхобщий, панорама Рима с холма на закате. Проезд слева направо над крышами.
  // Схема: небо (закат), солнце x 700, y 1000; холмы y 1080; купол собора x 700, y 860–1080; крыши терракотой y 1060–1450 в 3 слоя; пинии;
  // Колизей x 1200, низ 1300 (мал.); передний план — балюстрада y 1580+ и ветка пинии сверху слева (параллакс). Стрижи по дугам.
  // «Оскар» (0.67) — звезда над куполом; «титров» (1.70) — стикер Джепа на террасе; «медленнее» (2.67) — стрижи замедляются; «билет» (3.80) — влетает билет «РИМ».
  rome(t, T) {
    const k = io(clamp(t / (T * 0.95)));
    const star = on(t, 0.6, 0.35) * clamp(1 - (t - at(2.2)) / 0.8), tk = on(t, 3.6, 0.5), tSw = t - 0.75 * Math.max(0, t - at(2.6));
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
    reseed(12); for (let i = 0; i < 9; i++) { const ph = rnd() * 6, cx = 540 + Math.cos(tSw * 0.8 + ph) * (300 + i * 20), cy = 860 + Math.sin(tSw * 1.3 + ph) * 120 + i * 10; g += swift(cx, cy, 1 + (i % 3) * 0.3, tSw, ph); }
    g += par(-k * 260, 0, `<rect x="-400" y="1600" width="2200" height="30" fill="#e8d8b8"/>` + Array.from({ length: 30 }, (_, i) => `<path d="M${-380 + i * 76},1630 q-16,34 0,56 q16,22 0,44 L${-380 + i * 76 + 26},1730 q-16,-22 0,-44 q16,-22 0,-56 Z" fill="#d8c8a4"/>`).join('') + `<rect x="-400" y="1730" width="2200" height="400" fill="#c8b490"/>`);
    g += par(-k * 300, 0, `<path d="M-200,520 Q200,600 420,700" stroke="#2a1a14" stroke-width="22" fill="none"/>` + [0, 1, 2, 3].map((i) => `<ellipse cx="${-60 + i * 120}" cy="${600 + i * 30}" rx="140" ry="44" fill="#1e2a14"/>`).join(''));
    const cam = { z: 1.06, x: 0, y: 0 };
    const tkx = lerp(1300, 540, tk), tky = lerp(1700, 1360, tk);
    return { cam, els: [g, grade('#ff9a6a', 0.12), topShade(780, 0.6), fixed(cam, sticker(STICKERS.terrace, t, 2) + ticket(tkx, tky, lerp(40, -4, tk), lerp(0.6, 1, tk)))] };
  },

  // 8. Крупный → общий. Отъезд 1.35 → 1.0. Та же терраса на рассвете после праздника (рифма с хуком: Джеп в жёлтом пиджаке на скамье).
  // Схема: небо рассвет; Колизей x 780, низ 1250; солнце встаёт за ним; балюстрада y 1260–1388; пол y 1388+, конфетти; скамья x 130–560 (сиденье 1560); Джеп x 340, s 1.2.
  // t0 — голубь клюёт конфетти; «последний» (0.77) — поворачивается к нам; «рассвета» (1.80) — солнце встаёт, тёплый свет, улыбка.
  dawn(t, T) {
    const k = io(clamp(t / (T * 0.92)));
    const turn = on(t, 0.7, 0.4), sun = on(t, 1.7, 0.8);
    let g = `<rect x="-900" y="-900" width="2880" height="3720" fill="${grad([[0, lerpC('#26305a', '#3a4a8a', sun)], [0.45, lerpC('#8a6a9a', '#e8a0a0', sun)], [0.62, lerpC('#e8a090', '#ffd0a0', sun)], [1, '#7a4a3a']])}"/>`;
    const sy = lerp(1300, 1080, sun);
    g += glow(780, sy, lerp(220, 420, sun), '#fff0c0', 0.45 + 0.35 * sun) + `<circle cx="780" cy="${sy}" r="74" fill="#fff4d0" opacity="${0.6 + 0.4 * sun}"/>`;
    g += `<path d="M-300,1210 Q200,1130 540,1170 Q900,1140 1400,1210 L1400,1300 L-300,1300 Z" fill="#6a4a5a"/>`;
    g += colosseum(780, 1250, 620, 270, 0.2 * sun, 1);
    g += garland(-60, 520, 1170, 40, 0, 10).replace(/opacity="[0-9.]+"/g, 'opacity="0.05"');
    g += balustrade(1260);
    g += `<rect x="-900" y="1388" width="2880" height="900" fill="${V('#8a5040', 0.1, 0.4)}"/>`;
    reseed(14); for (let i = 0; i < 70; i++) { const x = rnd() * 1200 - 60, y = 1420 + rnd() * 480; g += `<rect x="${x}" y="${y}" width="12" height="7" fill="${['#ff5a6a', '#ffd04a', '#5ad0ff', '#fff'][i % 4]}" opacity="0.8" transform="rotate(${rnd() * 180} ${x} ${y})"/>`; }
    g += `<path d="M880,1700 l30,0 l-6,22 l-18,0 Z" fill="#e8f0f4" opacity="0.7" transform="rotate(70 895 1710)"/>`;
    g += glow(780, 1500, 700, '#ffc080', 0.25 * sun);
    // скамья и Джеп
    g += `<rect x="130" y="1560" width="430" height="200" rx="8" fill="${V('#e4dccc', 0.06, 0.3)}"/><rect x="120" y="1550" width="450" height="22" rx="6" fill="#f0eadc"/>`;
    const jx = 340, jy = 1560, js = 1.2, g0 = geo(jx, jy, js, { ...JEP_YELLOW, pose: 'sit' });
    const glass = (hx, hy, s) => `<path d="M${hx - 18 * s},${hy - 70 * s} L${hx + 18 * s},${hy - 70 * s} L${hx + 4 * s},${hy - 30 * s} L${hx + 4 * s},${hy} L${hx - 4 * s},${hy} L${hx - 4 * s},${hy - 30 * s} Z" fill="#e8f0f4" opacity="0.8"/><path d="M${hx - 14 * s},${hy - 64 * s} L${hx + 14 * s},${hy - 64 * s} L${hx + 4 * s},${hy - 40 * s} L${hx - 4 * s},${hy - 40 * s} Z" fill="#ffd070" opacity="0.8"/>`;
    g += jepY(jx, jy, js, { pose: 'sit', sitLegs: true, shin: 160, look: lerp(0.75, 0, turn), grin: lerp(0.1, 0.7, sun), frown: lerp(0.2, 0, sun), blink: blink(t, 0.5), L: [jx - 170, jy - 6], R: [jx + 150, jy - 30], RH: glass });
    g += glow(jx, g0.headY + 40, 260, '#ffc080', 0.35 * sun);
    // голубь клюёт конфетти
    g += pigeon(760 + Math.sin(t * 2) * 10, 1760 + Math.abs(Math.sin(t * 5)) * 10, 0.9, false, t, 2);
    const pot = (x) => `<path d="M${x - 90},1800 L${x + 90},1800 L${x + 70},1980 L${x - 70},1980 Z" fill="${V('#b8603a', 0.2, 0.3)}"/>` + [[-60, -40], [0, -90], [60, -30], [-20, -140], [40, -120]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${1780 + dy}" r="62" fill="${V('#2a5a2a', 0.15, 0.3)}"/><circle cx="${x + dx + 10}" cy="${1760 + dy}" r="12" fill="#ff7aa8"/>`).join('');
    g += par(k * 60, 0, pot(1080));
    const cam = camTo(lerp(1.35, 1.0, k), lerp(jx + 30, 540, k), lerp(g0.headY + 120, 1120, k), 540, lerp(1060, 1120, k));
    return { cam, els: [g, grade('#ffb080', 0.12), topShade(900, 0.9)] };
  },
};

run(shots);
