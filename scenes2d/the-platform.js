// «Платформа» (El hoyo, 2019) — 8 сцен в 2D-векторе. Имя плана = set сцены в videos/the-platform/script.json.
// Вертикальная тюрьма: голый бетон в опалубочных швах, холодный бирюзовый свет настенных ламп, туман в шахте;
// еда — единственное тёплое пятно (янтарь, красный соус). Зона текста y≈290–700 — лица и главное ниже 720; ниже 1500 — только пол и ноги.
import { run, person, setProportions, V, R, grad, glow, rnd, reseed, shade, lerp, ease, clamp, wave, silFilter } from './core.js';

const PROPS = { head: 0.64, legs: 1.35, torso: 1.15, slim: 0.84, hand: 0.72 };
setProportions(PROPS);
const D = 4 / 30; // AUDIO_DELAY
const at = (w) => w + D; // секунда слова озвучки в клипе

// Горенг (Иван Массаге): тёмно-русые кудри до шеи, усы + бородка-эспаньолка (без полной бороды), худой, оливково-коричневая куртка поверх светлой футболки
const GORENG = { shirt: '#6e6044', pants: '#4e4634', skin: '#e2b28e', hair: '#5a3c22', iris: '#4a5a3a', beard: false, moustache: true, goatee: true, curly: true, tee: '#cfc6b0', frown: 0.25 };
// Тримагаси (Сорион Эгилеор): седой, с залысинами, полный, такая же куртка заключённого, добродушная улыбка
const TRIM = { shirt: '#5c5640', pants: '#46412f', skin: '#e4b69a', hair: '#cfcfca', iris: '#3a3a2a', beard: false, bald: true, frown: -0.15, tee: '#8a8470' };
// верхние/нижние соседи
const INMATE = { shirt: '#5a5844', pants: '#3e3c30', skin: '#d8a888', hair: '#2a2018', beard: false, frown: 0.5 };

const CONC = '#55676a', CONC_D = '#34433f', LAMP = '#bff4f4';
const blink = (t, ph = 0) => ((t + ph) % 3.7) < 0.13;
const topShade = (h = 950, a = 0.6) => `<rect width="1080" height="${h}" fill="${grad([[0, '#000', a], [0.6, '#000', a * 0.4], [1, '#000', 0]])}"/>`;
const shadow = (x, y, rx = 160, op = 0.3) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.12}" fill="#000" opacity="${op}"/>`;
const grade = (c, op) => `<rect width="1080" height="1920" fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;
const fog = (y0, y1, op = 0.35, c = '#7fd6dc') => `<rect y="${y0}" width="1080" height="${y1 - y0}" fill="${grad([[0, c, 0], [0.5, c, op], [1, c, 0]])}"/>`;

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
  let b = '', front = '', back = '';
  // футболка в вырезе куртки + распахнутые полы куртки с карманами
  if (o.tee) b += `<path d="M${x - 40 * s},${top - 4 * s} L${x + 40 * s},${top - 4 * s} L${x + 34 * s},${ty} L${x - 34 * s},${ty} Z" fill="${V(o.tee, 0.15, 0.2)}"/>`;
  [-1, 1].forEach((sd) => {
    b += `<path d="M${x + sd * 34 * s},${top - 6 * s} L${x + sd * 100 * s},${top + 26 * s} L${x + sd * 98 * s},${ty + 6 * s} L${x + sd * 30 * s},${ty + 6 * s} L${x + sd * 40 * s},${top + 70 * s} Z" fill="${V(o.shirt, 0.16, 0.25)}"/>`;
    b += `<path d="M${x + sd * 34 * s},${top - 6 * s} L${x + sd * 22 * s},${top + 60 * s} L${x + sd * 62 * s},${top + 40 * s} Z" fill="${shade(o.shirt, -0.25)}"/>`;
    b += `<rect x="${x + sd * 66 * s - 22 * s}" y="${top + 120 * s}" width="${44 * s}" height="${40 * s}" rx="${5 * s}" fill="${shade(o.shirt, -0.1)}" stroke="${shade(o.shirt, -0.32)}" stroke-width="${3 * s}"/>`;
  });
  if (o.curly) {
    // кудри: шапка мелких завитков над лбом и по бокам до шеи
    reseed(5);
    for (let i = 0; i < 22; i++) {
      const a = Math.PI * (1.02 + (i / 21) * 0.96), rr = hr * (1.0 + rnd() * 0.08);
      back += `<circle cx="${x + Math.cos(a) * rr}" cy="${headY - 10 * hs + Math.sin(a) * rr * 0.95}" r="${hr * (0.24 + rnd() * 0.06)}" fill="${shade(o.hair, rnd() * 0.12 - 0.04)}"/>`;
    }
    [-1, 1].forEach((sd) => { for (let k = 0; k < 3; k++) back += `<circle cx="${x + sd * hr * (1.0 - k * 0.02)}" cy="${headY + hr * (0.1 + k * 0.3)}" r="${hr * 0.22}" fill="${shade(o.hair, -0.05 * k)}"/>`; });
    for (let i = 0; i < 6; i++) front += `<circle cx="${x - hr * 0.62 + i * hr * 0.25}" cy="${headY - hr * (0.62 + (i % 2) * 0.1)}" r="${hr * 0.17}" fill="${V(o.hair, 0.2, 0.15)}"/>`;
  }
  if (o.goatee) front += `<path d="M${x - 22 * hs},${headY + 60 * hs} Q${x},${headY + 52 * hs} ${x + 22 * hs},${headY + 60 * hs} L${x + 14 * hs},${headY + hr * 1.12} Q${x},${headY + hr * 1.2} ${x - 14 * hs},${headY + hr * 1.12} Z" fill="${shade(o.hair, -0.05)}"/>`;
  if (o.bald) {
    // залысины: кожа поверх волос на макушке, седые виски
    front += `<path d="M${x - hr * 0.7},${headY - hr * 0.5} Q${x - hr * 0.6},${headY - hr * 1.08} ${x},${headY - hr * 1.06} Q${x + hr * 0.6},${headY - hr * 1.08} ${x + hr * 0.7},${headY - hr * 0.5} Q${x},${headY - hr * 0.62} ${x - hr * 0.7},${headY - hr * 0.5} Z" fill="${R(o.skin, 0.2, 0.12)}"/>`;
    front += `<ellipse cx="${x - hr * 0.2}" cy="${headY - hr * 0.85}" rx="${hr * 0.28}" ry="${hr * 0.1}" fill="#fff" opacity="0.2"/>`;
    front += `<path d="M${x - 28 * hs},${headY - hr * 0.42} q${28 * hs},${-6 * hs} ${56 * hs},0" stroke="${shade(o.skin, -0.25)}" stroke-width="${3 * hs}" fill="none"/>`;
    front += `<path d="M${x - 48 * hs},${headY + 38 * hs} q${8 * hs},${22 * hs} ${4 * hs},${38 * hs} M${x + 48 * hs},${headY + 38 * hs} q${-8 * hs},${22 * hs} ${-4 * hs},${38 * hs}" stroke="${shade(o.skin, -0.22)}" stroke-width="${3 * hs}" fill="none"/>`;
  }
  return { b, front, back };
}
function man(x, y, s, o) {
  const { b, front, back } = dress(x, y, s, o);
  const body = person(x, y, s, { ...o, overlay: b });
  const tr = [o.lean ? `rotate(${o.lean} ${x} ${y})` : '', o.rot ? `rotate(${o.rot} ${o.rx ?? x} ${o.ry ?? y})` : ''].filter(Boolean).join(' ');
  const wrap = (g) => g ? `<g filter="url(#soft)"${tr ? ` transform="${tr}"` : ''}>${g}</g>` : '';
  return wrap(back) + body + wrap(front);
}

// ---------- окружение ----------
// бетонная стена в опалубочных швах с отверстиями от стяжек
function concrete(x, y, w, h, c = CONC, cell = 180) {
  let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${V(c, 0.08, 0.3)}"/>`;
  for (let yy = y + cell * 0.6; yy < y + h; yy += cell * 0.6) g += `<path d="M${x},${yy} h${w}" stroke="${shade(c, -0.2)}" stroke-width="3" opacity="0.6"/>`;
  for (let xx = x + cell; xx < x + w; xx += cell) g += `<path d="M${xx},${y} v${h}" stroke="${shade(c, -0.2)}" stroke-width="3" opacity="0.5"/>`;
  for (let yy = y + cell * 0.3; yy < y + h; yy += cell * 0.6) for (let xx = x + cell * 0.25; xx < x + w; xx += cell * 0.5) g += `<circle cx="${xx}" cy="${yy}" r="5" fill="${shade(c, -0.3)}" opacity="0.6"/>`;
  return g;
}
// настенная лампа-прямоугольник с ореолом
const wallLamp = (x, y, w = 150, h = 46, k = 1) => glow(x + w / 2, y + h / 2, w * 1.4, LAMP, 0.45 * k) + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${grad([[0, '#ffffff'], [1, LAMP]])}" opacity="${0.4 + 0.6 * k}"/>`;
// цифра этажа — трафаретом по бетону
const levelNum = (x, y, txt, size = 170, op = 0.85) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="'Arial Black', Montserrat, Arial" font-weight="900" font-size="${size}" fill="#e8ecea" opacity="${op}" letter-spacing="6">${txt}</text>`;
// бетонная койка (вид спереди), заправлена серым одеялом
function bed(x, y, w, side = 1) {
  let g = `<rect x="${x}" y="${y}" width="${w}" height="130" fill="${V('#6a7a78', 0.12, 0.3)}"/><rect x="${x}" y="${y}" width="${w}" height="16" fill="#8a9a98"/>`;
  g += `<path d="M${x + 10},${y + 4} L${x + w - 10},${y + 4} L${x + w - 10},${y + 60} Q${x + w / 2},${y + 74} ${x + 10},${y + 60} Z" fill="${V('#7c8a86', 0.2, 0.25)}"/>`;
  g += `<rect x="${side > 0 ? x + w - 130 : x + 20}" y="${y - 30}" width="110" height="44" rx="18" fill="${V('#d8dcd4', 0.15, 0.2)}"/>`;
  return g;
}
// камера анфас: потолок, задняя стена с цифрой, пол с квадратной дырой (hole: центр x, верх y, ширина у дальнего края)
function cellRoom({ num = '48', numX = 250, numY = 900, hole = { x: 540, y: 1330, w: 420 }, lampK = 1, wallY = 1250, pitK = 0 } = {}) {
  let g = `<rect width="1080" height="${wallY}" fill="${CONC}"/>`;
  g += concrete(0, 0, 1080, wallY);
  g += `<rect y="${wallY}" width="1080" height="${1920 - wallY}" fill="${V(CONC_D, 0.1, 0.4)}"/>`;
  g += `<path d="M0,${wallY} h1080" stroke="#22302c" stroke-width="6"/>`;
  g += wallLamp(90, 330, 170, 50, lampK) + wallLamp(820, 330, 170, 50, lampK);
  if (num) g += levelNum(numX, numY, num);
  g += pit(hole.x, hole.y, hole.w, pitK);
  return g;
}
// дыра в полу в перспективе: дальний край y, ближний — ниже; внутри туннель уходящих вниз этажей (кромки, лампы на стенах), depthK — сдвиг «падения»
function pit(cx, y, w, depthK = 0, glowK = 1) {
  const near = w * 1.45, ny = y + w * 0.55;
  const P0 = [[cx - w / 2, y], [cx + w / 2, y], [cx + near / 2, ny], [cx - near / 2, ny]];
  const vp = [cx, y + w * 0.22];
  const sc = (f) => P0.map(([px, py]) => [vp[0] + (px - vp[0]) * f, vp[1] + (py - vp[1]) * f]);
  const poly = (Q, fill, extra = '') => `<path d="M${Q.map((q) => q.join(',')).join(' L')} Z" fill="${fill}" ${extra}/>`;
  let g = poly(P0, '#0d1a1c');
  const ph = depthK % 1;
  for (let i = 0; i < 11; i++) {
    const f = Math.pow(0.74, i + ph), f2 = Math.pow(0.74, i + ph + 0.5);
    if (f > 1.0001) continue;
    const Q = sc(f), Q2 = sc(f2), dk = clamp(1 - (i + ph) / 10);
    g += poly(Q, shade('#4a5c5e', -0.15 - (1 - dk) * 0.6));
    // кромка этажа — светлая линия
    g += `<path d="M${Q.map((q) => q.join(',')).join(' L')} Z" fill="none" stroke="${LAMP}" stroke-width="${Math.max(1, 6 * f)}" opacity="${0.55 * dk * glowK}"/>`;
    // лампы на левой и правой стенах между кромками
    const lx = lerp(Q[3][0], Q2[3][0], 0.5), rx = lerp(Q[2][0], Q2[2][0], 0.5), ly = lerp(Q[3][1], Q2[0][1], 0.5);
    g += `<rect x="${lx - 10 * f}" y="${ly - 22 * f}" width="${22 * f}" height="${44 * f}" fill="${LAMP}" opacity="${0.8 * dk * glowK}"/><rect x="${rx - 12 * f}" y="${ly - 22 * f}" width="${22 * f}" height="${44 * f}" fill="${LAMP}" opacity="${0.8 * dk * glowK}"/>`;
    g += poly(Q2, shade('#24302f', -(1 - dk) * 0.6));
  }
  g += poly(sc(Math.pow(0.74, 11)), '#000');
  g += glow(vp[0], vp[1], w * 0.5, '#7fd6dc', 0.18 * glowK);
  // кромка дыры
  g += `<path d="M${P0[3].join(',')} L${P0[2].join(',')}" stroke="#8a9a98" stroke-width="10"/><path d="M${P0[0].join(',')} L${P0[3].join(',')} M${P0[1].join(',')} L${P0[2].join(',')}" stroke="#2a3634" stroke-width="5"/>`;
  return g;
}

// ---------- еда ----------
const plate = (x, y, r = 46) => `<ellipse cx="${x}" cy="${y + 4}" rx="${r}" ry="${r * 0.36}" fill="#2a3230" opacity="0.4"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.36}" fill="${R('#f2f2ec', 0.1, 0.15)}"/><ellipse cx="${x}" cy="${y}" rx="${r * 0.7}" ry="${r * 0.24}" fill="none" stroke="#d8dcd6" stroke-width="2"/>`;
const pannaCotta = (x, y, s = 1) => plate(x, y, 50 * s) + `<path d="M${x - 30 * s},${y} Q${x - 32 * s},${y - 48 * s} ${x},${y - 50 * s} Q${x + 32 * s},${y - 48 * s} ${x + 30 * s},${y} Z" fill="${V('#f6efdc', 0.1, 0.12)}"/><path d="M${x - 26 * s},${y - 38 * s} Q${x},${y - 56 * s} ${x + 26 * s},${y - 38 * s} Q${x + 18 * s},${y - 22 * s} ${x + 8 * s},${y - 30 * s} Q${x},${y - 14 * s} ${x - 10 * s},${y - 30 * s} Q${x - 20 * s},${y - 22 * s} ${x - 26 * s},${y - 38 * s} Z" fill="${V('#b8202a', 0.3, 0.2)}"/><circle cx="${x + 4 * s}" cy="${y - 54 * s}" r="${8 * s}" fill="${R('#d0283a', 0.4, 0.2)}"/>`;
const roast = (x, y, s = 1) => plate(x, y, 60 * s) + `<ellipse cx="${x}" cy="${y - 18 * s}" rx="${46 * s}" ry="${30 * s}" fill="${R('#c87a30', 0.3, 0.3)}"/><path d="M${x + 34 * s},${y - 30 * s} l${26 * s},${-18 * s}" stroke="#f2e6cc" stroke-width="${10 * s}" stroke-linecap="round"/><path d="M${x - 34 * s},${y - 30 * s} l${-24 * s},${-16 * s}" stroke="#f2e6cc" stroke-width="${10 * s}" stroke-linecap="round"/>`;
const grapes = (x, y, s = 1) => { let g = ''; for (let i = 0; i < 9; i++) g += `<circle cx="${x + ((i % 3) - 1) * 14 * s}" cy="${y - Math.floor(i / 3) * 12 * s}" r="${9 * s}" fill="${R('#6a2a5a', 0.4, 0.3)}"/>`; return g; };
const bottle = (x, y, s = 1, c = '#2a4a2a') => `<rect x="${x - 14 * s}" y="${y - 90 * s}" width="${28 * s}" height="${90 * s}" rx="${8 * s}" fill="${V(c, 0.4, 0.3)}"/><rect x="${x - 6 * s}" y="${y - 130 * s}" width="${12 * s}" height="${44 * s}" fill="${shade(c, -0.1)}"/><rect x="${x - 12 * s}" y="${y - 70 * s}" width="${24 * s}" height="${30 * s}" fill="#e8dcc0"/>`;
const bread = (x, y, s = 1) => `<ellipse cx="${x}" cy="${y - 14 * s}" rx="${44 * s}" ry="${22 * s}" fill="${R('#d89a4a', 0.35, 0.3)}"/><path d="M${x - 24 * s},${y - 26 * s} l10,10 M${x},${y - 30 * s} l10,10 M${x + 22 * s},${y - 26 * s} l10,10" stroke="#a8682a" stroke-width="${4 * s}"/>`;
const cake = (x, y, s = 1) => plate(x, y, 58 * s) + `<rect x="${x - 40 * s}" y="${y - 56 * s}" width="${80 * s}" height="${52 * s}" fill="${V('#f4e2c8', 0.15, 0.2)}"/><rect x="${x - 40 * s}" y="${y - 34 * s}" width="${80 * s}" height="${8 * s}" fill="#c84a5a"/><ellipse cx="${x}" cy="${y - 56 * s}" rx="${40 * s}" ry="${12 * s}" fill="#fff4e4"/><circle cx="${x}" cy="${y - 64 * s}" r="${8 * s}" fill="#d0283a"/>`;
const bone = (x, y, s = 1, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><rect x="-34" y="-6" width="68" height="12" rx="6" fill="#ece4d2"/><circle cx="-34" cy="-7" r="9" fill="#ece4d2"/><circle cx="-34" cy="7" r="9" fill="#ece4d2"/><circle cx="34" cy="-7" r="9" fill="#ece4d2"/><circle cx="34" cy="7" r="9" fill="#ece4d2"/></g>`;
const dirtyPlate = (x, y, r = 46) => plate(x, y, r) + `<path d="M${x - r * 0.5},${y - 2} q${r * 0.3},${-8} ${r * 0.6},2 q${r * 0.2},6 ${r * 0.4},-4" stroke="#8a5a3a" stroke-width="5" fill="none" opacity="0.6"/>`;

// платформа в разрезе (вид сбоку): каменная плита w×110, сверху — поверхность в лёгкой перспективе и еда (full 0..1 — сколько осталось)
function platform(x, y, w, full = 1, bonesK = 0) {
  let g = glow(x, y + 160, w * 0.7, LAMP, 0.25);
  g += `<path d="M${x - w / 2 + 40},${y - 60} L${x + w / 2 - 40},${y - 60} L${x + w / 2},${y} L${x - w / 2},${y} Z" fill="${V('#7a8684', 0.2, 0.2)}"/>`;
  // еда, раскладка от дальнего края к ближнему
  reseed(23);
  const items = [
    [-0.32, -40, cake], [0.05, -44, roast], [0.34, -40, bottle], [-0.12, -22, pannaCotta], [0.2, -18, grapes], [-0.38, -8, bread], [0.0, -4, roast], [0.38, -6, pannaCotta], [-0.22, 6, bottle], [0.18, 4, cake],
  ];
  items.forEach(([fx, dy, fn], i) => {
    const keep = i / items.length < full;
    const ix = x + fx * w, iy = y + dy - 8;
    if (keep) g += fn(ix, iy, 0.9);
    else if (bonesK > 0) g += dirtyPlate(ix, iy, 40) + (i % 2 ? bone(ix + 6, iy - 8, 0.7, (i * 37) % 60 - 30) : '');
  });
  g += `<rect x="${x - w / 2}" y="${y}" width="${w}" height="110" fill="${V('#5c6866', 0.1, 0.35)}"/>`;
  g += `<path d="M${x - w / 2},${y + 30} h${w} M${x - w / 2},${y + 80} h${w}" stroke="#3e4a48" stroke-width="3" opacity="0.6"/>`;
  return g;
}

// ---------- фото-стикеры ----------
function sticker(s, t, i) {
  const dt = t - s.at;
  if (dt < 0 || !IMG[s.k]) return '';
  const f = dt * 30;
  const pop = f < 6 ? lerp(0.2, 1.12, f / 6) : f < 10 ? lerp(1.12, 0.96, (f - 6) / 4) : f < 14 ? lerp(0.96, 1, (f - 10) / 4) : 1;
  const wob = wave(t, 0.35, i * 2) * 2.4, bob = wave(t, 0.25, i * 1.3) * 7;
  return `<defs>${STICKER_FILTER}</defs><g transform="translate(${s.x} ${s.y + bob}) rotate(${s.tilt + wob}) scale(${pop})" opacity="${clamp(f / 3)}"><image href="${IMG[s.k]}" x="${-s.w / 2}" y="${-s.h / 2}" width="${s.w}" height="${s.h}" preserveAspectRatio="xMidYMid meet" filter="url(#stk)"/></g>`;
}

const shots = {
  // 1. Камера 48 анфас. Слои: бетонная стена (0–1250) с лампами (y 330) и «48» (x 250, y 900) → пол (1250+) с дырой (центр x 400, дальний край y 1330)
  // → бетонная койка справа (x 600–1080, y 1330) → Горенг сидит на койке (x 800, y 1360), с нулевого кадра рывком выпрямляется, глаза распахнуты, смотрит в дыру.
  // Камера сразу наезжает; на «дна» (2.67) уходит в дыру, этажи внизу плывут вверх — падение взгляда.
  cell(t, T) {
    const jolt = ease(clamp(t / 0.45)), dive = ease(clamp((t - at(2.5)) / (T - at(2.5))));
    const hole = { x: 330, y: 1520, w: 360 };
    const px = 330, py = 1580; // центр туннеля
    const z = lerp(1.0, 1.1, ease(clamp(t / 1.4))) * lerp(1, 3.2, dive);
    const g = { ...GORENG, pose: 'sit', sitLegs: true, shin: 150, lean: lerp(-16, 0, jolt), look: lerp(0.2, -0.9, ease(clamp((t - 0.5) / 0.6))), lookUp: -0.8, frown: -0.5, worried: true, closed: t < 0.12, arms: 'down', nod: lerp(-2, 1.5, jolt) };
    return {
      cam: { z, x: lerp(lerp(10, -30, ease(clamp(t / 1.4))), -z * (px - 540), dive), y: lerp(-60, -z * (py - 960), dive) },
      els: [
        cellRoom({ hole, numX: 230, numY: 1010, wallY: 1380, pitK: t * 1.3 }),
        fog(1350, 1800, 0.14),
        `<rect x="560" y="1470" width="560" height="200" fill="${V('#6a7a78', 0.12, 0.3)}"/><rect x="560" y="1462" width="560" height="18" fill="#8a9a98"/><rect x="900" y="1420" width="150" height="54" rx="20" fill="${V('#d8dcd4', 0.15, 0.2)}"/>`,
        shadow(790, 1740, 170, 0.35),
        man(790, 1500, 1.35, g),
        grade('#4ac8d0', 0.12),
        topShade(820, 0.5),
      ],
    };
  },

  // 2. Разрез башни: два этажа друг над другом (47 сверху: пол y 860; 48 снизу: пол y 1660), в центре пола — проём x 330–750.
  // Платформа с горой еды опускается сверху (0–1.5 с), стоит на 47 — двое сверху жадно хватают руками (на «наедаются» 3.07),
  // на «нижним» (4.4) проваливается в проём к 48-му: там остались объедки и кости, Горенг смотрит. Камера едет вниз за плитой.
  descent(t, T) {
    const pin = ease(clamp(t / 1.4)), eat = clamp((t - at(2.6)) / 1.5), drop = ease(clamp((t - at(4.0)) / 0.9));
    const L47 = 860, L48 = 1660;
    const py = lerp(-200, L47 - 110, pin) + drop * (L48 - L47);
    const full = lerp(1, 0.35, eat);
    const grab = (t * 2.6) % 1;
    const camY = lerp(260, -120, ease(clamp((t - at(3.9)) / 1.2)));
    const level = (y, num) => {
      let g = concrete(0, y - 760, 1080, 760, CONC, 200) + wallLamp(60, y - 640, 150, 44) + wallLamp(870, y - 640, 150, 44) + levelNum(170, y - 360, num, 120, 0.8);
      g += `<rect x="0" y="${y}" width="330" height="90" fill="${V('#46524f', 0.1, 0.3)}"/><rect x="750" y="${y}" width="330" height="90" fill="${V('#46524f', 0.1, 0.3)}"/>`;
      return g;
    };
    return {
      cam: { y: camY, z: 1.04 },
      els: [
        `<rect x="0" y="-600" width="1080" height="3200" fill="#0a1214"/>`,
        level(L47, '47'), level(L48, '48'),
        concrete(0, L48 + 90, 1080, 900, CONC_D, 200),
        // шахта в проёмах — тёмная с бирюзовым светом
        `<rect x="330" y="${L47}" width="420" height="90" fill="#071012"/><rect x="330" y="${L48}" width="420" height="90" fill="#071012"/>`,
        glow(540, L48 + 400, 300, LAMP, 0.2),
        // соседи сверху на 47: стоят у края проёма и тянутся к еде
        man(205, L47, 0.86, { ...INMATE, arms: eat > 0 && eat < 1 ? 'hold' : 'down', lean: eat > 0 && eat < 1 ? 10 + wave(grab, 1) * 4 : 0, look: 0.8, frown: -0.3, smile: eat > 0 && eat < 1, blink: blink(t, 0.3) }),
        man(880, L47, 0.86, { ...INMATE, shirt: '#625c46', hair: '#7a5a3a', arms: eat > 0 && eat < 1 ? 'hold' : 'down', lean: eat > 0 && eat < 1 ? -10 - wave(grab, 1, 2) * 4 : 0, look: -0.8, frown: -0.3, smile: eat > 0 && eat < 1, blink: blink(t, 1.1) }),
        // на 48: Горенг и Тримагаси ждут
        man(190, L48, 0.86, { ...GORENG, look: 0.9, lookUp: 1 - drop, worried: true, frown: lerp(0.2, 0.7, drop), blink: blink(t, 0.7) }),
        man(890, L48, 0.86, { ...TRIM, look: -0.9, lookUp: 1 - drop, smile: false, blink: blink(t, 2.2) }),
        platform(540, py, 400, full, drop > 0.3 ? 1 : eat),
        // летящие куски еды при жадной трапезе
        eat > 0 && eat < 1 ? `<circle cx="${lerp(420, 300, grab)}" cy="${L47 - 150 - Math.sin(grab * Math.PI) * 90}" r="10" fill="#c87a30"/><circle cx="${lerp(660, 790, grab)}" cy="${L47 - 160 - Math.sin(grab * Math.PI) * 80}" r="8" fill="#d0283a"/>` : '',
        fog(L48 - 200, L48 + 200, 0.12),
        grade('#4ac8d0', 0.12),
        topShade(760, 0.55),
      ],
    };
  },

  // 3. Горенг на койке (средний план, x 560, y 1400), в руках толстая книга «ДОН КИХОТ» (x 560, y ~1230).
  // На «ради диплома» (1.53) на койке рядом всплывает анкета «ДОБРОВОЛЕЦ · 6 МЕС. · ДИПЛОМ»; на «Дон Кихота» (4.18) камера наезжает на обложку.
  // Пасхалка: «kinoplot.film» нацарапано на бетоне слева (x 180, y 1000), в цвет стены.
  book(t, T) {
    const form = ease(clamp((t - at(1.5)) / 0.5)), push = ease(clamp((t - at(3.9)) / 1.2)), open = ease(clamp((t - at(2.5)) / 0.8));
    const s = 1.05, gx = 560, gy = 1420;
    const { top } = geo(gx, gy, s, { ...GORENG, pose: 'sit' });
    const bx = gx, by = top + 175 * s;
    return {
      cam: { z: lerp(1.04, 1.12, ease(t / T)) * lerp(1, 1.35, push), x: lerp(0, -(bx - 540) * 1.4, push), y: lerp(-20, -(by - 980) * 1.4, push) },
      els: [
        concrete(0, 0, 1080, 1300),
        wallLamp(80, 330, 170, 50), wallLamp(830, 330, 170, 50),
        levelNum(880, 960, '48', 150, 0.75),
        `<text x="200" y="1040" text-anchor="middle" font-family="'Courier New', monospace" font-size="34" fill="#3c4a48" opacity="0.7" transform="rotate(-4 200 1040)">kinoplot.film</text><path d="M110,1050 l180,-10" stroke="#3c4a48" stroke-width="2" opacity="0.4"/>`,
        `<rect y="1300" width="1080" height="620" fill="${V(CONC_D, 0.1, 0.4)}"/>`,
        bed(140, 1420, 820, 1),
        shadow(gx, 1560, 170, 0.35),
        man(gx, gy, s, { ...GORENG, pose: 'sit', sitLegs: true, shin: 150, arms: 'hold', look: lerp(-0.4, 0, open), frown: 0, blink: blink(t, 0.5), nod: 1.5 }),
        // книга: толстый том, раскрывается на «взял с собой»
        `<g transform="translate(${bx} ${by}) rotate(${lerp(-6, 0, open)})" filter="url(#soft)">` +
          `<rect x="-90" y="-70" width="180" height="130" rx="8" fill="${V('#7a2a24', 0.25, 0.3)}"/><rect x="-80" y="-60" width="160" height="110" rx="4" fill="none" stroke="#c8a24a" stroke-width="3"/>` +
          `<text x="0" y="-14" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="26" fill="#e8c870">ДОН</text><text x="0" y="20" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="26" fill="#e8c870">КИХОТ</text>` +
          `<rect x="-90" y="58" width="180" height="16" fill="#efe6cc"/></g>`,
        // кисти поверх книги (держат её за нижние углы)
        [-1, 1].map((sd) => `<circle cx="${gx + sd * 40 * s}" cy="${top + 212 * s}" r="${27 * s * 0.72}" fill="${R(GORENG.skin)}" filter="url(#soft)"/>`).join(''),
        // анкета добровольца на койке
        form > 0 ? `<g transform="translate(860 ${1385 - form * 20}) rotate(${6 - form * 4})" opacity="${form}" filter="url(#soft)"><rect x="-120" y="-90" width="240" height="170" fill="#ece6d6"/><text x="0" y="-48" text-anchor="middle" font-family="Montserrat, Arial" font-weight="800" font-size="24" fill="#2a2a2a">ДОБРОВОЛЕЦ</text><text x="0" y="-6" text-anchor="middle" font-family="Montserrat, Arial" font-weight="600" font-size="22" fill="#3a3a3a">срок: 6 мес.</text><text x="0" y="32" text-anchor="middle" font-family="Montserrat, Arial" font-weight="600" font-size="22" fill="#3a3a3a">→ диплом</text><path d="M-80,58 h160" stroke="#2a4a8a" stroke-width="3"/><path d="M-60,52 q20,-14 40,0 t40,0" stroke="#2a4a8a" stroke-width="3" fill="none"/></g>` : '',
        grade('#4ac8d0', 0.1),
        topShade(820, 0.55),
      ],
    };
  },

  // 4. Койка Тримагаси справа (x 520–1080, y 1400): старик сидит (x 760, y 1420), правой рукой водит ножом по бруску в левой, лезвие бликует на «нож» (2.33).
  // Стикер Тримагаси в роли — слева сверху (x 290, y 1000), без имени, на «старичок» (1.33); героя не перекрывает.
  knife(t, T) {
    const k = ease(t / T), glint = clamp(1 - Math.abs(t - at(2.45)) / 0.35);
    const s = 1.02, gx = 760, gy = 1420;
    const { top } = geo(gx, gy, s, { ...TRIM, pose: 'sit' });
    const stroke = wave(t, 0.9);
    const rhx = gx + 40 * s, rhy = top + 210 * s, lhx = gx - 40 * s, lhy = top + 212 * s;
    const ang = (-162 + stroke * 7) * Math.PI / 180, tipX = rhx + Math.cos(ang) * 240, tipY = rhy + Math.sin(ang) * 240;
    return {
      cam: { z: lerp(1.02, 1.12, k), x: lerp(-10, -60, k), y: lerp(0, -30, k) },
      els: [
        concrete(0, 0, 1080, 1300),
        wallLamp(90, 330, 170, 50), wallLamp(820, 330, 170, 50),
        `<rect y="1300" width="1080" height="620" fill="${V(CONC_D, 0.1, 0.4)}"/>`,
        // край дыры слева на полу
        `<path d="M-40,1560 L300,1560 L380,1920 L-40,1920 Z" fill="#04090a"/><path d="M-40,1560 L300,1560" stroke="#8a9a98" stroke-width="10"/>`,
        bed(500, 1420, 580, 1),
        shadow(gx, 1560, 160, 0.35),
        man(gx, gy, s, { ...TRIM, pose: 'sit', sitLegs: true, shin: 150, arms: 'hold', smile: true, look: -0.3, frown: -0.3, blink: blink(t, 1.0), nod: 2 + wave(t, 0.5) }),
        // брусок в левой руке (кисть сверху), нож — рукоять в правой кисти, лезвие ходит по бруску
        `<rect x="${lhx - 70}" y="${lhy - 14}" width="140" height="28" rx="5" fill="${V('#6a5a4a', 0.2, 0.3)}"/>`,
        `<g transform="translate(${rhx} ${rhy}) rotate(${-162 + stroke * 7})" filter="url(#soft)"><rect x="-30" y="-11" width="70" height="22" rx="6" fill="#1a1410"/><path d="M40,-12 L230,-4 Q250,4 230,12 L40,12 Z" fill="${grad([[0, '#f4f8f8'], [1, '#8a9a9c']])}"/><path d="M46,-2 L220,0" stroke="#fff" stroke-width="3" opacity="0.7"/></g>`,
        `<circle cx="${rhx}" cy="${rhy}" r="${27 * s * 0.72}" fill="${R(TRIM.skin)}" filter="url(#soft)"/><circle cx="${lhx}" cy="${lhy}" r="${27 * s * 0.72}" fill="${R(TRIM.skin)}" filter="url(#soft)"/>`,
        glint > 0 ? glow(tipX, tipY, 120 * glint, '#ffffff', 0.9 * glint) + `<path d="M${tipX},${tipY - 60 * glint} v${120 * glint} M${tipX - 60 * glint},${tipY} h${120 * glint}" stroke="#fff" stroke-width="4" opacity="${glint}"/>` : '',
        sticker(STICKERS.trim, t, 1),
        grade('#4ac8d0', 0.1),
        topShade(820, 0.55),
      ],
    };
  },

  // 5. Крупно Тримагаси (x 600, y 1700): улыбается, поднял палец («главное правило»). На «раз в месяц» (2.73) свет гаснет — лампы мигают и уходят в красный,
  // из углов ползёт газ; на «перемешивают» (3.73) цифра «48» на стене (x 300, y 980) крутится счётчиком, на «где угодно» (5.4) замирает на «?».
  rule(t, T) {
    const k = ease(t / T), dark = ease(clamp((t - at(2.7)) / 0.8)), gas = ease(clamp((t - at(3.2)) / 2.2));
    const spin = t > at(3.7) && t < at(5.4);
    const num = t < at(3.7) ? '48' : spin ? String(10 + Math.floor(rnd() * 0 + ((t * 37) % 1) * 290)) : '?';
    const flick = dark > 0 && dark < 1 ? (Math.sin(t * 60) > 0 ? 1 : 0.3) : 1;
    let haze = '';
    reseed(3);
    for (let i = 0; i < 9; i++) { const x = rnd() * 1080, y = 1100 + rnd() * 700; haze += `<circle cx="${x + wave(t, 0.1, i) * 40}" cy="${y - gas * 300}" r="${(160 + rnd() * 160) * gas}" fill="#c8d8d8" opacity="${0.14 * gas}" filter="url(#blur20)"/>`; }
    return {
      cam: { z: lerp(1.05, 1.16, k), y: lerp(10, -30, k), x: lerp(0, 20, k) },
      els: [
        concrete(0, 0, 1080, 1920),
        wallLamp(80, 330, 170, 50, (1 - dark) * flick), wallLamp(830, 330, 170, 50, (1 - dark) * flick),
        dark > 0 ? `<rect x="80" y="330" width="170" height="50" rx="4" fill="#ff3a2a" opacity="${dark * 0.9}"/><rect x="830" y="330" width="170" height="50" rx="4" fill="#ff3a2a" opacity="${dark * 0.9}"/>` + glow(165, 355, 300, '#ff3a2a', 0.4 * dark) + glow(915, 355, 300, '#ff3a2a', 0.4 * dark) : '',
        levelNum(290, 1000, num, spin ? 160 : 180, 0.85),
        man(620, 1860, 1.55, { ...TRIM, arms: 'raise', smile: true, look: -0.4, frown: -0.4, blink: blink(t, 0.6), nod: wave(t, 0.7) * 0.8 }),
        haze,
        `<rect width="1080" height="1920" fill="#200606" opacity="${dark * 0.35}"/>`,
        grade(dark > 0.5 ? '#ff5a4a' : '#4ac8d0', 0.12),
        topShade(820, 0.5),
      ],
    };
  },

  // 6. Нижний ракурс: потолок с квадратным проёмом (x 300–780, y 380–560) — в него опускается голая плита с вылизанными тарелками и костями.
  // Горенг крупно внизу (x 420, y 1900), смотрит вверх; на «кто съест» (3.77) на стене справа за ним вырастает тень старика с ножом.
  empty(t, T) {
    const k = ease(t / T), down = ease(clamp(t / 2.0)), sh = ease(clamp((t - at(3.5)) / 1.0));
    const py = lerp(420, 760, down);
    let plates = '';
    [[-120, 0], [0, 6], [120, -2], [-60, 18], [70, 20]].forEach(([dx, dy], i) => plates += dirtyPlate(540 + dx, py - 20 + dy, 38) + (i % 2 ? '' : bone(540 + dx + 10, py - 28 + dy, 0.6, i * 40 - 30)));
    return {
      cam: { z: lerp(1.0, 1.1, k), y: lerp(-20, 20, k) },
      els: [
        concrete(0, 0, 1080, 1920, '#4c5e60'),
        // потолок в перспективе снизу с проёмом
        `<path d="M0,0 L1080,0 L1080,560 L0,560 Z" fill="${V('#3a4846', 0.1, 0.2)}"/>`,
        `<path d="M300,380 L780,380 L860,640 L220,640 Z" fill="#061012"/>`, glow(540, 420, 260, LAMP, 0.35),
        // плита (снизу видна нижняя грань, сверху — тарелки)
        `<path d="M330,${py - 40} L750,${py - 40} L790,${py} L290,${py} Z" fill="${V('#7a8684', 0.2, 0.2)}"/>`, plates,
        `<rect x="290" y="${py}" width="500" height="110" fill="${V('#5c6866', 0.1, 0.35)}"/><path d="M290,${py + 110} L790,${py + 110} L760,${py + 150} L320,${py + 150} Z" fill="#3a4644"/>`,
        wallLamp(40, 820, 130, 40), wallLamp(910, 820, 130, 40),
        // тень старика с ножом на стене справа
        sh > 0 ? `<g opacity="${0.55 * sh}" transform="translate(${lerp(1080, 760, sh)} 1500) scale(${lerp(1.2, 2.1, sh)})"><g transform="translate(-760 -1500)">${person(760, 1500, 1, { ...TRIM, sil: silFilter('#000'), arms: 'raise' })}<path d="M${760 + 200},${785} l14,-150 l16,0 l-6,150 Z" fill="#000"/></g></g>` : '',
        man(400, 1960, 1.5, { ...GORENG, lookUp: 1, look: 0.3 + sh * 0.6, frown: lerp(-0.3, -0.6, sh), worried: true, blink: blink(t, 1.4) }),
        grade('#4ac8d0', 0.12),
        topShade(320, 0.4),
      ],
    };
  },

  // 7. Ночной город на карантине: многоэтажка во весь кадр, в каждом окне синий отсвет экрана и силуэт; камера отъезжает — дом похож на ту же вертикальную тюрьму.
  // На «Торонто» (4.77) — стикер Горенга в роли (x 730, y 930), на «приз зрителей» (5.53) — лавровый значок «ПРИЗ ЗРИТЕЛЕЙ · ТОРОНТО» (x 300, y 1330).
  lockdown(t, T) {
    const k = ease(t / T), z = lerp(1.6, 1.0, ease(clamp(t / 3.2))), badge = ease(clamp((t - at(5.4)) / 0.5));
    reseed(9);
    let win = '';
    for (let f = 0; f < 14; f++) for (let c = 0; c < 6; c++) {
      const x = 170 + c * 125, y = 300 + f * 105;
      const on = rnd() < 0.85, tv = 0.6 + 0.4 * wave(t, 0.6 + rnd(), rnd() * 6);
      win += `<rect x="${x}" y="${y}" width="90" height="70" fill="${on ? grad([[0, '#4aa8d8'], [1, '#1a4a7a']]) : '#0a1018'}" opacity="${on ? 0.5 + 0.5 * tv : 1}"/>`;
      if (on && rnd() < 0.7) win += `<circle cx="${x + 30 + rnd() * 30}" cy="${y + 40}" r="12" fill="#08101a"/><rect x="${x + 18 + rnd() * 30}" y="${y + 50}" width="30" height="20" rx="8" fill="#08101a"/>`;
      win += `<rect x="${x - 4}" y="${y + 70}" width="98" height="8" fill="#26303a"/>`;
    }
    return {
      cam: { z, y: lerp(-180, 0, ease(clamp(t / 3.2))) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#050a18'], [1, '#14203a']])}"/>`,
        glow(860, 260, 70, '#e8eef8', 0.9) + glow(860, 260, 260, '#9ab0d8', 0.25),
        `<rect x="130" y="240" width="820" height="1700" fill="${V('#1a2230', 0.05, 0.3)}"/>`, win,
        `<rect x="120" y="220" width="840" height="30" fill="#222c3a"/>`,
        `<rect y="1800" width="1080" height="120" fill="#06090f"/>`,
        sticker(STICKERS.goreng, t, 2),
        badge > 0 ? `<g transform="translate(300 1330) scale(${(0.6 + 0.4 * badge) * 1.4})" opacity="${badge}" filter="url(#soft)">${[-1, 1].map((sd) => Array.from({ length: 7 }, (_, i) => { const a = (-70 + i * 22) * Math.PI / 180; return `<ellipse cx="${sd * Math.cos(a) * 120}" cy="${-Math.sin(a) * 120}" rx="22" ry="9" fill="#e0b85a" transform="rotate(${sd * (i * 22 - 70) + 90 * sd} ${sd * Math.cos(a) * 120} ${-Math.sin(a) * 120})"/>`; }).join('')).join('')}<text x="0" y="-12" text-anchor="middle" font-family="Montserrat, Arial" font-weight="800" font-size="28" fill="#f4e6c0">ПРИЗ</text><text x="0" y="22" text-anchor="middle" font-family="Montserrat, Arial" font-weight="800" font-size="28" fill="#f4e6c0">ЗРИТЕЛЕЙ</text><text x="0" y="56" text-anchor="middle" font-family="Montserrat, Arial" font-weight="600" font-size="20" fill="#e0b85a">ТОРОНТО · 2019</text></g>` : '',
        topShade(820, 0.5),
      ],
    };
  },

  // 8. Вид сверху: нулевой этаж — плита с идеальной едой (центр 540, 1180), вокруг неё щель в чёрную шахту с огнями нижних этажей.
  // Рука в белом рукаве (справа снизу) зависает над панакотой, на «поделился» (4.0) замирает и чуть отдёргивается.
  top(t, T) {
    const k = ease(t / T), hover = ease(clamp(t / 2.4)), stop = ease(clamp((t - at(3.9)) / 0.6));
    const hx = lerp(900, 600, hover) + stop * 60, hy = lerp(1650, 1260, hover) + stop * 60 + wave(t, 0.8) * 6;
    let rims = '';
    for (let i = 0; i < 8; i++) { const f = Math.pow(0.84, i), hw = 640 * f, hh = 980 * f; if (hw < 360) break; rims += `<rect x="${540 - hw}" y="${1180 - hh}" width="${2 * hw}" height="${2 * hh}" fill="${shade('#3a4e4e', -0.14 * i)}" stroke="${LAMP}" stroke-width="${14 * f}" opacity="${0.9 - i * 0.1}"/>` + [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([dx, dy]) => `<rect x="${540 + dx * (hw - 30 * f) - (dx ? 10 : 60) * f}" y="${1180 + dy * (hh - 30 * f) - (dy ? 10 : 60) * f}" width="${(dx ? 20 : 120) * f}" height="${(dy ? 20 : 120) * f}" fill="${LAMP}" opacity="${0.8 - i * 0.1}"/>`).join(''); }
    let food = '';
    [[-200, -250, cake], [40, -260, roast], [240, -230, bottle], [-220, -60, grapes], [220, -40, roast], [-180, 140, bread], [200, 160, cake], [-20, 240, bottle], [0, 20, pannaCotta]].forEach(([dx, dy, fn]) => food += fn(540 + dx, 1180 + dy, fn === pannaCotta ? 1.5 : 1.1));
    return {
      cam: { z: lerp(1.15, 1.0, k), y: lerp(20, 0, k) },
      els: [
        `<rect width="1080" height="1920" fill="#020607"/>`, rims, glow(540, 1180, 700, LAMP, 0.15),
        // плита
        `<rect x="190" y="800" width="700" height="760" rx="6" fill="${V('#8a9694', 0.15, 0.25)}"/><rect x="190" y="800" width="700" height="760" rx="6" fill="none" stroke="#5a6664" stroke-width="10"/>`,
        // скатерть-белая салфетка под панакотой и бокалы
        `<ellipse cx="400" cy="1000" rx="30" ry="30" fill="none" stroke="#e8f0f0" stroke-width="5" opacity="0.8"/><circle cx="400" cy="1000" r="22" fill="#8a1a2a" opacity="0.7"/><ellipse cx="700" cy="1380" rx="30" ry="30" fill="none" stroke="#e8f0f0" stroke-width="5" opacity="0.8"/><circle cx="700" cy="1380" r="22" fill="#8a1a2a" opacity="0.7"/>`,
        food,
        glow(540, 1170, 200, '#ffd890', 0.25),
        // рука в белом рукаве повара сверху (тень на плите)
        `<ellipse cx="${hx - 30}" cy="${hy + 60}" rx="90" ry="40" fill="#000" opacity="0.25"/>`,
        `<g filter="url(#soft)"><path d="M1200,1900 Q${hx + 260},${hy + 260} ${hx + 70},${hy + 40}" stroke="${V('#f2f2ee', 0.1, 0.2)}" stroke-width="150" fill="none" stroke-linecap="round"/>` +
          `<path d="M${hx - 40},${hy - 40} Q${hx + 40},${hy - 70} ${hx + 100},${hy - 10} Q${hx + 120},${hy + 50} ${hx + 70},${hy + 80} Q${hx},${hy + 90} ${hx - 40},${hy + 50} Q${hx - 70},${hy} ${hx - 40},${hy - 40} Z" fill="${R('#e8bc9c', 0.15, 0.2)}"/>` +
          [[-120, -40], [-130, -6], [-122, 28], [-100, 58]].map(([dx, dy], i) => `<path d="M${hx - 20},${hy + dy * 0.5} Q${hx + dx * 0.6},${hy + dy - 8} ${hx + dx},${hy + dy + 4}" stroke="#e8bc9c" stroke-width="${32 - i * 3}" fill="none" stroke-linecap="round"/>`).join('') +
          `<path d="M${hx + 10},${hy - 34} Q${hx - 50},${hy - 80} ${hx - 100},${hy - 66}" stroke="#e8bc9c" stroke-width="34" fill="none" stroke-linecap="round"/></g>`,
        grade('#ffcf86', 0.1),
        topShade(820, 0.55),
      ],
    };
  },
};

// ---- фото-стикеры: Тримагаси (сц. 4, «старичок» 1,33 с), Горенг (сц. 7, «Торонто» 4,77 с) ----
const IMG = {};
const SIZE = {};
for (const k of ['trimagasi', 'goreng']) {
  try {
    const b = await (await fetch(`/public/assets/the-platform/${k}-cut.png`)).blob();
    IMG[k] = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
    const im = new Image(); im.src = IMG[k]; await im.decode(); SIZE[k] = im.naturalHeight / im.naturalWidth;
  } catch { IMG[k] = ''; SIZE[k] = 1.2; }
}
const stk = (k, x, y, w, word, tilt) => ({ k, x, y, w, h: w * SIZE[k], at: at(word), tilt });
const STICKERS = {
  trim: stk('trimagasi', 290, 1010, 420, 1.33, -3),
  goreng: stk('goreng', 740, 930, 380, 4.77, 3),
};
const STICKER_FILTER = `<filter id="stk" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="10" result="dil"/><feFlood flood-color="#ffffff"/><feComposite in2="dil" operator="in" result="outline"/><feGaussianBlur in="dil" stdDeviation="12" result="blur"/><feOffset in="blur" dx="8" dy="16" result="sh"/><feFlood flood-color="#000" flood-opacity="0.55"/><feComposite in2="sh" operator="in" result="shadow"/><feMerge><feMergeNode in="shadow"/><feMergeNode in="outline"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

run(shots);
