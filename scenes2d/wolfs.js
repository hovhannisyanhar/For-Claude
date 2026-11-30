// «Одинокие волки» (Wolfs, 2024) — 8 сцен в 2D-векторе. Имя плана = set сцены в videos/wolfs/script.json.
// Ночной Нью-Йорк: тёплый янтарный свет ламп в номере против холодного синего из окна, мокрый асфальт и неон.
// Спойлеры не рисуем: ни клуба, ни склада, ни засады, ни закусочной.
import { run, person, setProportions, V, R, grad, glow, rnd, reseed, shade, lerp, ease, clamp, wave, def } from './core.js';

const PROPS = { head: 0.64, legs: 1.35, torso: 1.15, slim: 0.84, hand: 0.72 };
setProportions(PROPS);

// Джек (Клуни): седые волосы и борода, чёрная кожаная куртка, чёрная водолазка
const JACK = { shirt: '#1d1b1c', pants: '#1a1a20', skin: '#d6a27c', hair: '#bdb8b0', iris: '#5a3a20', frown: 0.35, leather: '#1d1b1c', turtle: true };
// Ник (Питт): светлые волосы назад, бородка, коричневая кожаная куртка, белая рубашка
const NICK = { shirt: '#3a2a20', pants: '#22232a', skin: '#dcac86', hair: '#a07a4a', iris: '#4a8a8a', beard: false, moustache: true, goatee: true, frown: 0.2, leather: '#3a2a20', collar: true };
// прокурор Маргарет: светлое каре, тёмное вечернее платье
const MARG = { shirt: '#2a1830', pants: '#2a1830', skin: '#e2b494', hair: '#e2c68e', beard: false, longHair: true, lips: true, frown: -0.25, worried: true, gown: true };
// парень: серое худи, джинсы
const KID = { shirt: '#7a8290', pants: '#3a4a66', skin: '#e0b090', hair: '#3a2a1e', beard: false, closed: true, frown: 0, hoodie: true };

const D = 4 / 30; // AUDIO_DELAY
const AMBER = '#f2b134';
const blink = (t, ph = 0) => ((t + ph) % 3.7) < 0.13;
const topShade = (h = 900, a = 0.6) => `<rect width="1080" height="${h}" fill="${grad([[0, '#000', a], [0.6, '#000', a * 0.4], [1, '#000', 0]])}"/>`;
const grade = (c, op) => `<rect width="1080" height="1920" fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;
const camG = (cam, els, op = 1) => `<g opacity="${op}" transform="translate(${540 + (cam.x || 0)} ${960 + (cam.y || 0)}) scale(${cam.z || 1}) translate(-540 -960)">${els.join('\n')}</g>`;
const at = (w) => D + w; // время слова в плане

// ---------- персонажи ----------
function geo(x, y, s, o = {}) {
  const p = { ...PROPS, ...o };
  const hs = s * p.head, hr = 90 * hs;
  const pose = o.pose || 'stand';
  const legH = (pose === 'crouch' ? 90 : pose === 'sit' ? 0 : 210) * p.legs;
  const ty = y - legH * s, top = ty - 210 * s * p.torso;
  return { hs, hr, top, ty, legH, headY: top - hr * 0.8 + (o.nod || 0) * 6 * hs, sl: p.slim ?? 1, sy: top + 40 * s };
}
function dress(x, y, s, o) {
  const { hr, hs, top, ty, headY } = geo(x, y, s, o);
  const sk = o.skin, ey = headY + 2 * hs;
  let b = '', front = '';
  if (o.leather) {
    const c = o.leather;
    b += `<path d="M${x - 98 * s},${ty} L${x - 108 * s},${top + 30 * s} Q${x},${top - 10 * s} ${x + 108 * s},${top + 30 * s} L${x + 98 * s},${ty} Z" fill="${grad([[0, shade(c, 0.35)], [0.35, c], [0.7, shade(c, 0.18)], [1, shade(c, -0.3)]], false)}"/>`;
    // блик кожи
    b += `<path d="M${x - 80 * s},${top + 60 * s} Q${x - 60 * s},${ty - 60 * s} ${x - 72 * s},${ty - 10 * s}" stroke="#fff" stroke-width="${7 * s}" opacity="0.12" fill="none"/>`;
    // рубашка / водолазка в вырезе
    if (o.turtle) b += `<path d="M${x - 34 * s},${top - 8 * s} L${x + 34 * s},${top - 8 * s} L${x + 26 * s},${ty} L${x - 26 * s},${ty} Z" fill="#141214"/><rect x="${x - 40 * s}" y="${top - 26 * s}" width="${80 * s}" height="${30 * s}" rx="${12 * s}" fill="#181618"/>`;
    if (o.collar) b += `<path d="M${x - 30 * s},${top - 6 * s} L${x + 30 * s},${top - 6 * s} L${x + 18 * s},${ty} L${x - 18 * s},${ty} Z" fill="#eef0f2"/><path d="M${x - 34 * s},${top - 10 * s} L${x},${top + 36 * s} L${x - 8 * s},${top + 46 * s} L${x - 44 * s},${top + 8 * s} Z M${x + 34 * s},${top - 10 * s} L${x},${top + 36 * s} L${x + 8 * s},${top + 46 * s} L${x + 44 * s},${top + 8 * s} Z" fill="#fafbfc"/><path d="M${x - 14 * s},${top + 2 * s} L${x},${top + 36 * s} L${x + 14 * s},${top + 2 * s} Z" fill="${sk}"/>`;
    // отвороты, молния, карманы
    [-1, 1].forEach((sd) => {
      b += `<path d="M${x + sd * 32 * s},${top - 6 * s} L${x + sd * 92 * s},${top + 6 * s} L${x + sd * 62 * s},${top + 86 * s} L${x + sd * 30 * s},${top + 40 * s} Z" fill="${shade(c, 0.22)}" stroke="${shade(c, -0.4)}" stroke-width="${2 * s}"/>`;
      b += `<path d="M${x + sd * 30 * s},${top + 40 * s} L${x + sd * 26 * s},${ty}" stroke="${shade(c, -0.45)}" stroke-width="${4 * s}"/>`;
      b += `<path d="M${x + sd * 50 * s},${ty - 100 * s} L${x + sd * 80 * s},${ty - 60 * s}" stroke="${shade(c, -0.45)}" stroke-width="${4 * s}"/>`;
    });
    b += `<rect x="${x - 100 * s}" y="${ty - 18 * s}" width="${200 * s}" height="${22 * s}" fill="${shade(c, -0.2)}"/>`;
  }
  if (o.gown) {
    b += `<path d="M${x - 70 * s},${top + 4 * s} Q${x},${top + 60 * s} ${x + 70 * s},${top + 4 * s}" fill="${sk}"/>`;
    b += `<path d="M${x - 62 * s},${top + 40 * s} Q${x},${top + 70 * s} ${x + 62 * s},${top + 40 * s}" stroke="#d8c8a0" stroke-width="${4 * s}" fill="none" stroke-dasharray="${3 * s} ${5 * s}"/>`;
  }
  if (o.hoodie) {
    b += `<path d="M${x - 70 * s},${top - 10 * s} Q${x},${top + 40 * s} ${x + 70 * s},${top - 10 * s} Q${x + 60 * s},${top + 40 * s} ${x},${top + 56 * s} Q${x - 60 * s},${top + 40 * s} ${x - 70 * s},${top - 10 * s} Z" fill="${shade(o.shirt, -0.15)}"/>`;
    b += `<path d="M${x - 16 * s},${top + 40 * s} l-4,${70 * s} M${x + 16 * s},${top + 40 * s} l4,${70 * s}" stroke="#e8e8e8" stroke-width="${4 * s}"/>`;
    b += `<path d="M${x - 60 * s},${ty - 80 * s} L${x + 60 * s},${ty - 80 * s} L${x + 50 * s},${ty - 20 * s} L${x - 50 * s},${ty - 20 * s} Z" fill="${shade(o.shirt, -0.1)}"/>`;
  }
  if (o.lips) front += `<path d="M${x - 18 * hs},${ey + 52 * hs} Q${x},${ey + 64 * hs} ${x + 18 * hs},${ey + 52 * hs} Q${x},${ey + 48 * hs} ${x - 18 * hs},${ey + 52 * hs} Z" fill="#b8303a"/>`;
  if (o.shock) front += `<ellipse cx="${x}" cy="${ey + 60 * hs}" rx="${13 * hs}" ry="${17 * hs * o.shock}" fill="#4a1a14"/>`;
  if (o.goatee) front += `<path d="M${x - 22 * hs},${ey + 66 * hs} Q${x},${ey + 60 * hs} ${x + 22 * hs},${ey + 66 * hs} Q${x + 16 * hs},${ey + 100 * hs} ${x},${ey + 104 * hs} Q${x - 16 * hs},${ey + 100 * hs} ${x - 22 * hs},${ey + 66 * hs} Z" fill="${shade(o.hair, -0.1)}" opacity="0.9"/>`;
  if (o.smirk) front += `<path d="M${x - 10 * hs},${ey + 58 * hs} Q${x + 14 * hs},${ey + 62 * hs} ${x + 30 * hs},${ey + 48 * hs}" stroke="#7a2a24" stroke-width="${5 * hs}" fill="none" stroke-linecap="round"/>`;
  if (o.gloves) {
    const g = geo(x, y, s, o);
    const hx = 40 * s * g.sl, hy = g.sy + 170 * s;
    [-1, 1].forEach((sd) => { front += `<circle cx="${x + sd * hx}" cy="${hy}" r="${21 * s * o.gloves}" fill="#121214"/>`; });
  }
  return { b, front };
}
function man(x, y, s, o) {
  const { b, front } = dress(x, y, s, o);
  const body = person(x, y, s, { ...o, overlay: b });
  if (!front) return body;
  const tr = [o.lean ? `rotate(${o.lean} ${x} ${y})` : '', o.rot ? `rotate(${o.rot} ${o.rx ?? x} ${o.ry ?? y})` : ''].filter(Boolean).join(' ');
  return `${body}<g${tr ? ` transform="${tr}"` : ''}>${front}</g>`;
}
const floorShadow = (x, y, w, op = 0.45) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.16}" fill="#000" opacity="${op}"/>`;

// ---------- окружение ----------
function skyline(y0, sd, sc = 1, lit = 0.35, c = '#0c1220') {
  reseed(sd);
  let g = '', x = -40;
  while (x < 1120) {
    const w = (60 + rnd() * 90) * sc, h = (180 + rnd() * 420) * sc, bx = x, by = y0 - h;
    g += `<rect x="${bx}" y="${by}" width="${w}" height="${h + 400}" fill="${shade(c, rnd() * 0.15)}"/>`;
    if (rnd() < 0.25) g += `<path d="M${bx + w * 0.3},${by} L${bx + w * 0.5},${by - 60 * sc} L${bx + w * 0.7},${by} Z" fill="${c}"/>`;
    for (let wy = by + 14 * sc; wy < y0 + 380; wy += 20 * sc) for (let wx = bx + 8 * sc; wx < bx + w - 10 * sc; wx += 16 * sc) if (rnd() < lit) g += `<rect x="${wx}" y="${wy}" width="${7 * sc}" height="${10 * sc}" fill="${rnd() < 0.8 ? '#ffd48a' : '#bfe0ff'}" opacity="${0.5 + rnd() * 0.5}"/>`;
    x += w + 4 * sc;
  }
  return g;
}
// Эмпайр-стейт-билдинг силуэтом — сразу «Нью-Йорк»
function empire(x, y, s, c = '#0a0f1c') {
  return `<g fill="${c}"><rect x="${x - 70 * s}" y="${y - 520 * s}" width="${140 * s}" height="${520 * s + 400}"/><rect x="${x - 50 * s}" y="${y - 640 * s}" width="${100 * s}" height="${130 * s}"/><rect x="${x - 30 * s}" y="${y - 720 * s}" width="${60 * s}" height="${90 * s}"/><rect x="${x - 14 * s}" y="${y - 790 * s}" width="${28 * s}" height="${80 * s}"/><rect x="${x - 4 * s}" y="${y - 900 * s}" width="${8 * s}" height="${120 * s}"/></g>${glow(x, y - 760 * s, 120 * s, '#ffe0a0', 0.5)}`;
}
function snow(t, n = 60, y0 = 0, y1 = 1920, sp = 90) {
  reseed(77); let g = '';
  for (let i = 0; i < n; i++) { const x = (rnd() * 1080 + wave(t, 0.2, i) * 20 + t * 15) % 1080, y = y0 + ((rnd() * (y1 - y0) + t * sp * (0.6 + rnd() * 0.6)) % (y1 - y0)); g += `<circle cx="${x}" cy="${y}" r="${1.6 + rnd() * 3}" fill="#fff" opacity="${0.35 + rnd() * 0.45}"/>`; }
  return g;
}
function carpet(y0, y1, c1 = '#5a1e24', c2 = '#7a2c30') {
  def(`<pattern id="cp" width="80" height="40" patternUnits="userSpaceOnUse"><rect width="80" height="40" fill="${c1}"/><path d="M0,20 L20,0 L40,20 L20,40 Z M40,20 L60,0 L80,20 L60,40 Z" fill="${c2}" opacity="0.7"/><circle cx="20" cy="20" r="4" fill="#c8984a" opacity="0.6"/><circle cx="60" cy="20" r="4" fill="#c8984a" opacity="0.6"/></pattern>`);
  return `<rect x="-40" y="${y0}" width="1160" height="${y1 - y0}" fill="url(#cp)"/><rect x="-40" y="${y0}" width="1160" height="${y1 - y0}" fill="${grad([[0, '#000', 0.6], [1, '#000', 0]])}"/>`;
}
function sconce(x, y, on = 1) { return `${glow(x, y, 180, '#ffc070', 0.5 * on)}<path d="M${x - 22},${y + 20} L${x - 14},${y - 24} L${x + 14},${y - 24} L${x + 22},${y + 20} Z" fill="${V('#f4d8a0', 0.3, 0.2)}"/><rect x="${x - 4}" y="${y + 20}" width="8" height="24" fill="#8a6a30"/>`; }
// окно номера с ночным Манхэттеном
function roomWindow(x, y, w, h, t, shift = 0) {
  def(`<clipPath id="wc${x}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>`);
  return `<g clip-path="url(#wc${x})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${grad([[0, '#0a1028'], [0.7, '#1a2448'], [1, '#2a2a4a']])}"/>${glow(x + w * 0.7, y + h * 0.9, w * 0.6, '#6a8aff', 0.25)}<g transform="translate(${shift} 0)">${skyline(y + h * 0.95, 5, 0.55, 0.3, '#121a30')}${empire(x + w * 0.62, y + h * 0.85, 0.5, '#0e1628')}${skyline(y + h * 1.05, 6, 0.8, 0.25, '#0a1020')}</g></g><rect x="${x - 14}" y="${y - 14}" width="${w + 28}" height="${h + 28}" fill="none" stroke="${V('#2a2026', 0.2, 0.3)}" stroke-width="28"/><rect x="${x + w / 2 - 7}" y="${y}" width="14" height="${h}" fill="#2a2026"/>`;
}
function lamp(x, y, on = 1) { return `${glow(x, y - 150, 300, '#ffb860', 0.55 * on)}<rect x="${x - 6}" y="${y - 120}" width="12" height="120" fill="#a8844a"/><path d="M${x - 70},${y - 120} L${x - 46},${y - 220} L${x + 46},${y - 220} L${x + 70},${y - 120} Z" fill="${V('#f6deaa', 0.25, 0.15)}"/><ellipse cx="${x}" cy="${y}" rx="50" ry="12" fill="#6a5030"/>`; }
// опрокинутая тележка с напитками и осколки
function cart(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s}) rotate(-58)"><rect x="-120" y="-90" width="240" height="14" rx="6" fill="#c8a050"/><rect x="-120" y="-10" width="240" height="14" rx="6" fill="#c8a050"/><rect x="-112" y="-90" width="10" height="96" fill="#b08a40"/><rect x="102" y="-90" width="10" height="96" fill="#b08a40"/><circle cx="-100" cy="16" r="16" fill="#2a2a2a"/><circle cx="100" cy="16" r="16" fill="#2a2a2a"/></g>`;
}
function shards(x, y, n, sd) {
  reseed(sd); let g = '';
  for (let i = 0; i < n; i++) { const sx = x + (rnd() - 0.5) * 340, sy = y + (rnd() - 0.5) * 70, r = 8 + rnd() * 16; g += `<path d="M${sx},${sy - r} L${sx + r * 0.8},${sy + r * 0.3} L${sx - r * 0.5},${sy + r * 0.5} Z" fill="#dff0ff" opacity="${0.45 + rnd() * 0.45}"/>`; }
  return g + `<g transform="translate(${x + 120} ${y - 10}) rotate(80)"><path d="M-14,-40 L14,-40 L8,0 L-8,0 Z" fill="#e8f4ff" opacity="0.8"/><rect x="-2" y="0" width="4" height="30" fill="#e8f4ff" opacity="0.8"/></g><ellipse cx="${x - 60}" cy="${y + 20}" rx="90" ry="16" fill="#7a2034" opacity="0.6"/>`;
}
function bed(x, y, w) { // y — верх матраса (сиденье), передняя грань до пола
  return `<rect x="${x}" y="${y - 260}" width="${w}" height="200" rx="16" fill="${V('#4a3a40', 0.2, 0.3)}"/><rect x="${x + 30}" y="${y - 120}" width="${w * 0.35}" height="80" rx="30" fill="${V('#efe8dc', 0.2, 0.15)}"/><rect x="${x + 30 + w * 0.4}" y="${y - 120}" width="${w * 0.35}" height="80" rx="30" fill="${V('#efe8dc', 0.2, 0.15)}"/><rect x="${x - 10}" y="${y - 30}" width="${w + 20}" height="60" rx="14" fill="${V('#f2ece2', 0.2, 0.2)}"/><path d="M${x + w * 0.1},${y - 20} Q${x + w * 0.5},${y + 10} ${x + w * 0.9},${y - 24} L${x + w + 10},${y + 30} L${x - 10},${y + 30} Z" fill="#8a2a34" opacity="0.85"/><rect x="${x - 10}" y="${y + 30}" width="${w + 20}" height="${200}" fill="${V('#3a2a30', 0.1, 0.35)}"/>`;
}
// табличка «Не беспокоить» — пасхалка kinoplot.film
function hanger(x, y, sw = 0) {
  return `<g transform="rotate(${sw} ${x} ${y})"><circle cx="${x}" cy="${y}" r="16" fill="none" stroke="#c8b070" stroke-width="7"/><rect x="${x - 40}" y="${y + 14}" width="80" height="150" rx="8" fill="${V('#7a2030', 0.2, 0.3)}"/><text x="${x}" y="${y + 66}" text-anchor="middle" font-family="Georgia,serif" font-size="17" font-weight="700" fill="#f0e2c0">DO NOT</text><text x="${x}" y="${y + 88}" text-anchor="middle" font-family="Georgia,serif" font-size="17" font-weight="700" fill="#f0e2c0">DISTURB</text><text x="${x}" y="${y + 140}" text-anchor="middle" font-family="Georgia,serif" font-size="10" fill="#e0c890" opacity="0.75">kinoplot.film</text></g>`;
}

// интерьер номера, общий план (используется в сценах 2, 4 (мини), 5)
function roomBack(t, shift = 0) {
  return [
    `<rect width="1080" height="1920" fill="${V('#3a2a2a', 0.08, 0.4)}"/>`,
    // обои с полосой
    `<rect x="-40" y="0" width="1160" height="1340" fill="${grad([[0, '#2a1e22'], [1, '#4a3430']])}"/>${[...Array(14)].map((_, i) => `<rect x="${i * 84 - 20}" y="0" width="3" height="1340" fill="#5a4038" opacity="0.5"/>`).join('')}`,
    roomWindow(180 + shift, 540, 720, 620, t, -shift * 0.4),
    `<rect x="-40" y="1330" width="1160" height="16" fill="#2a1a16"/>`,
    carpet(1340, 1960, '#3a2a3a', '#4a3646'),
  ];
}

// номер для монитора скрытой камеры (кадрируется y≈860–1700)
function roomMini(t) {
  return [
    ...roomBack(t, 0),
    lamp(990, 1260),
    bed(520, 1240, 420),
    man(700, 1240, 0.78, { ...MARG, pose: 'sit', sitLegs: true, shin: 255, arms: 'hold', look: -0.8, lookUp: -0.6, shock: 0.6 }),
    cart(760, 1450, 0.8),
    shards(640, 1520, 16, 3),
    man(70, 1490, 0.78, { ...KID, rot: 90, rx: 70, ry: 1490 }),
  ].join('');
}

const shots = {
  // 1. Коридор отеля. Джек крупно у двери «1207», спокойно поправляет перчатку; на «без следа» оглядывается.
  //    На «прислали ещё одного» в глубине разъезжаются двери лифта — там Ник в такой же куртке. Джек медленно поворачивает голову.
  corridor(t, T) {
    const k = ease(t / T), open = ease(clamp((t - at(4.3)) / 0.8)), turn = ease(clamp((t - at(5.0)) / 0.6)), step = ease(clamp((t - at(5.2)) / 1.0));
    const vx = 520, vy = 960;
    const doors = [0.32, 0.52, 0.68].map((f, i) => {
      const xl = lerp(-40, vx - 150, f), wl = lerp(200, 30, f) * 0.6, yt = lerp(560, 860, f), yb = lerp(1640, 1180, f);
      const xr = lerp(1120, vx + 150, f);
      return `<path d="M${xl},${yt} L${xl + wl},${yt + wl * 0.5} L${xl + wl},${yb - wl * 0.3} L${xl},${yb} Z" fill="${V('#5a3a26', 0.15, 0.3)}"/><path d="M${xr},${yt} L${xr - wl},${yt + wl * 0.5} L${xr - wl},${yb - wl * 0.3} L${xr},${yb} Z" fill="${V('#4a3020', 0.15, 0.3)}"/>${sconce(lerp(xl, xr, 0) + wl * 1.6, yt - 30 * (1 - f), 1)}${sconce(xr - wl * 1.6, yt - 30 * (1 - f), 1)}`;
    }).join('');
    // лифт в торце коридора
    const ex = vx, ew = 220, eh = 330, ey = 1170;
    const lift = `<rect x="${ex - ew / 2 - 30}" y="${ey - eh - 40}" width="${ew + 60}" height="${eh + 40}" fill="${V('#8a6a3a', 0.3, 0.3)}"/><rect x="${ex - ew / 2}" y="${ey - eh}" width="${ew}" height="${eh}" fill="${grad([[0, '#fff0c8'], [1, '#d8b070']])}"/>${glow(ex, ey - eh / 2, 260, '#ffe0a0', 0.6 * open)}` +
      man(ex + 10, ey + 6 - step * 10, 0.62 + step * 0.06, { ...NICK, arms: 'down', look: -0.6, smirk: true, frown: 0.1, blink: blink(t, 1.3) }) +
      `<rect x="${ex - ew / 2}" y="${ey - eh}" width="${ew / 2 * (1 - open)}" height="${eh}" fill="${V('#b89a62', 0.3, 0.2)}"/><rect x="${ex + ew / 2 * open}" y="${ey - eh}" width="${ew / 2 * (1 - open)}" height="${eh}" fill="${V('#a88a52', 0.3, 0.2)}"/><rect x="${ex - 40}" y="${ey - eh - 34}" width="80" height="26" rx="4" fill="#1a1210"/><text x="${ex}" y="${ey - eh - 14}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="20" fill="#ff9a40">12</text>`;
    return {
      cam: { z: lerp(1.0, 1.06, k) + 0.04 * open, x: lerp(30, -20, k) + 30 * open, y: lerp(0, 10, k) },
      els: [
        `<rect width="1080" height="1920" fill="#1e1410"/>`,
        // стены, потолок, пол в перспективе
        `<path d="M-60,300 L${vx - 150},800 L${vx + 150},800 L1140,300 Z" fill="${grad([[0, '#2a1c14'], [1, '#4a3424']])}"/>`,
        `<path d="M-60,300 L${vx - 150},800 L${vx - 150},1180 L-60,1900 Z" fill="${grad([[0, '#6a4a32'], [1, '#3a2618']], false)}"/>`,
        `<path d="M1140,300 L${vx + 150},800 L${vx + 150},1180 L1140,1900 Z" fill="${grad([[0, '#3a2618'], [1, '#5a3e2a']], false)}"/>`,
        `<rect x="${vx - 150}" y="800" width="300" height="380" fill="#3a2a1e"/>`,
        `<path d="M-60,1900 L${vx - 150},1180 L${vx + 150},1180 L1140,1900 Z" fill="#5a1e24"/>`,
        `<path d="M${vx - 60},1180 L${vx + 60},1180 L${vx + 260},1900 L${vx - 260},1900 Z" fill="#8a3a2a" opacity="0.55"/><path d="M${vx - 70},1180 L${vx - 300},1900 M${vx + 70},1180 L${vx + 300},1900" stroke="#c8984a" stroke-width="5" opacity="0.6"/>`,
        doors,
        lift,
        // Джек на переднем плане у своей двери
        `<path d="M1140,420 L860,610 L860,1700 L1140,1960 Z" fill="${V('#5a3a26', 0.15, 0.3)}"/><text x="930" y="760" font-family="Georgia,serif" font-size="44" font-weight="700" fill="#e8c880">1207</text><circle cx="890" cy="1160" r="12" fill="#e8c880"/>`,
        floorShadow(650, 1905, 220),
        man(640, 1900, 1.5, { ...JACK, arms: 'hold', gloves: 1, look: lerp(0.3, -0.9, turn), frown: lerp(0.25, 0.55, turn), squint: turn > 0.5, blink: blink(t, 0.4), nod: wave(t, 0.3) * 0.4, lean: -1 * turn }),
        grade('#ffb060', 0.22),
        topShade(880, 0.55),
      ],
    };
  },

  // 2. Номер: окно с ночным Манхэттеном и Эмпайр-стейт, прокурор в вечернем платье на краю кровати, руки у груди;
  //    на полу парень в худи, опрокинута тележка, осколки. На «не дышит» камера наезжает на парня.
  room(t, T) {
    const k = ease(t / T), push = ease(clamp((t - at(3.4)) / 1.6));
    return {
      cam: { z: lerp(1.0, 1.05, k) + 0.22 * push, x: lerp(-20, 20, k) + 120 * push, y: lerp(0, -10, k) - 260 * push },
      els: [
        ...roomBack(t, lerp(0, -30, k)),
        lamp(990, 1260),
        `<rect x="920" y="1260" width="160" height="200" fill="${V('#3a2620', 0.15, 0.3)}"/>`,
        bed(520, 1240, 420),
        man(700, 1240, 0.78, { ...MARG, pose: 'sit', sitLegs: true, shin: 255, arms: 'hold', look: lerp(-0.7, -0.9, push), lookUp: -0.6, shock: 0.6 + 0.2 * wave(t, 0.8), blink: blink(t, 0.9), nod: wave(t, 0.5) * 0.5 }),
        cart(760, 1450, 0.8),
        shards(640, 1520, 16, 3),
        floorShadow(330, 1505, 300, 0.5),
        man(70, 1490, 0.78, { ...KID, rot: 90, rx: 70, ry: 1490 }),
        grade('#ffb060', 0.18),
        glow(540, 800, 600, '#4a6aff', 0.08),
        topShade(880, 0.55),
      ],
    };
  },

  // 3. План 1: крупно дрожащая рука с телефоном, рядом визитка — только номер. На «решала» растворение →
  //    план 2: дверь номера открывается, в проёме свет коридора, Джек спокойно натягивает перчатки.
  call(t, T) {
    const cut = at(2.55), mix = ease(clamp((t - cut) / 0.5));
    const kA = ease(clamp(t / (cut + 0.5))), shake = wave(t, 7) * 3 + wave(t, 11, 1) * 2;
    const dial = Math.floor(clamp((t - at(0.3)) / 1.6) * 10);
    const num = '2125550147'.slice(0, dial);
    const A = [
      `<rect width="1080" height="1920" fill="${grad([[0, '#1a1418'], [1, '#2a1e1c']])}"/>`,
      glow(800, 900, 600, '#ffb860', 0.25), glow(200, 1400, 500, '#4a6aff', 0.15),
      // покрывало
      `<path d="M-40,1200 Q540,1120 1120,1220 L1120,1960 L-40,1960 Z" fill="${V('#8a2a34', 0.2, 0.35)}"/>`,
      // визитка
      `<g transform="translate(300 1380) rotate(-10)"><rect x="-170" y="-90" width="340" height="190" rx="10" fill="${V('#f4efe4', 0.15, 0.1)}"/><text x="0" y="20" text-anchor="middle" font-family="Courier New,monospace" font-weight="700" font-size="34" fill="#1a1a1a">212 555 0147</text><rect x="-60" y="50" width="120" height="3" fill="#1a1a1a" opacity="0.4"/></g>`,
      // рука и телефон
      `<g transform="translate(${640 + shake} ${1080 + shake * 0.6}) rotate(${-8 + shake * 0.3})"><rect x="-130" y="-250" width="260" height="500" rx="36" fill="#141416"/><rect x="-116" y="-234" width="232" height="468" rx="26" fill="${grad([[0, '#1e2a40'], [1, '#0e1420']])}"/><text x="0" y="-120" text-anchor="middle" font-family="Arial" font-size="40" fill="#fff" opacity="0.9">${num.replace(/(\d{3})(\d{0,3})(\d{0,4})/, (m, a, b, c) => [a, b, c].filter(Boolean).join(' '))}</text>${[...Array(12)].map((_, i) => `<circle cx="${-60 + (i % 3) * 60}" cy="${-20 + Math.floor(i / 3) * 56}" r="22" fill="#fff" opacity="${dial > 0 && i === (dial * 7) % 12 ? 0.55 : 0.12}"/>`).join('')}<circle cx="0" cy="200" r="26" fill="#2ac06a"/></g>`,
      `<path d="M${520 + shake},${1250} Q${600 + shake},${1200} ${720 + shake},${1230} L${800 + shake},1960 L${400 + shake},1960 Z" fill="${R('#e2b494', 0.1, 0.2)}"/><ellipse cx="${520 + shake}" cy="${1180}" rx="44" ry="80" fill="${R('#e2b494', 0.1, 0.2)}" transform="rotate(-20 ${520 + shake} 1180)"/><ellipse cx="${770 + shake}" cy="${1130}" rx="34" ry="70" fill="${R('#e2b494', 0.1, 0.2)}" transform="rotate(25 ${770 + shake} 1130)"/><rect x="${470 + shake}" y="1500" width="300" height="40" rx="14" fill="#c8a050" opacity="0.9"/>`,
      grade('#ffb060', 0.2),
      topShade(880, 0.55),
    ];
    const tb = Math.max(0, t - cut), kB = ease(tb / Math.max(0.1, T - cut)), glove = ease(clamp((t - at(3.3)) / 1.4));
    const B = [
      `<rect width="1080" height="1920" fill="#20161a"/>`,
      `<rect x="-40" y="0" width="1160" height="1340" fill="${grad([[0, '#2a1e22'], [1, '#4a3430']])}"/>`,
      // проём двери со светом коридора
      `<rect x="250" y="520" width="580" height="1000" fill="${grad([[0, '#ffe2a8'], [1, '#c89050']])}"/>${glow(540, 1000, 700, '#ffd080', 0.5)}`,
      `<path d="M250,1520 L830,1520 L1100,1960 L-20,1960 Z" fill="#ffd080" opacity="0.22"/>`,
      `<path d="M830,520 L${lerp(1000, 1060, kB)},460 L${lerp(1000, 1060, kB)},1600 L830,1520 Z" fill="${V('#5a3a26', 0.15, 0.3)}"/><circle cx="${lerp(960, 1010, kB)}" cy="1060" r="12" fill="#e8c880"/>`,
      `<rect x="230" y="500" width="20" height="1030" fill="#2a1a12"/><rect x="230" y="500" width="620" height="22" fill="#2a1a12"/>`,
      carpet(1520, 1960, '#3a2a3a', '#4a3646'),
      floorShadow(540, 1565, 230, 0.4),
      man(540, 1560, 1.35, { ...JACK, arms: 'hold', gloves: glove, look: lerp(0.4, 0, kB), frown: 0.2, lookUp: -0.2, blink: blink(t, 0.7), nod: wave(t, 0.3) * 0.3 }),
      grade('#ffb060', 0.2),
      topShade(880, 0.5),
    ];
    return {
      cam: { z: 1 },
      els: [
        mix > 0 ? camG({ z: lerp(1.08, 1.0, kB), y: lerp(-40, 0, kB) }, B) : '',
        mix < 1 ? camG({ z: lerp(1.0, 1.12, kA), x: lerp(0, -40, kA) }, A, 1 - mix) : '',
      ],
    };
  },

  // 4. План 1: зернистый кадр скрытой камеры (REC) на номер → камера отъезжает: стена мониторов, силуэт хозяйки отеля с телефоном.
  //    На «прислала своего человека» растворение → план 2: Ник в зеркальном лифте, цифры этажей бегут вверх, он поправляет манжету.
  cameras(t, T) {
    const cut = at(2.5), mix = ease(clamp((t - cut) / 0.5));
    const zout = ease(clamp((t - 0.2) / (cut - 0.1)));
    const z = lerp(3.0, 1.0, zout);
    const mon = (cx, cy, w, h, i) => {
      def(`<clipPath id="mc${i}"><rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}"/></clipPath>`);
      let inner = '';
      if (i === 4) inner = `<g filter="url(#cctv)" transform="translate(${cx - w / 2} ${cy - h / 2 - 860 * w / 1080}) scale(${w / 1080})">${roomMini(t)}</g>`;
      else if (i === -1) inner = `<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" fill="#2a3a34"/><rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h * 0.62}" fill="#3a4a44"/><rect x="${cx - w * 0.3}" y="${cy - h * 0.42}" width="${w * 0.45}" height="${h * 0.38}" fill="#5a6e66"/><rect x="${cx + w * 0.02}" y="${cy - h * 0.02}" width="${w * 0.42}" height="${h * 0.16}" rx="6" fill="#8a9e94"/><circle cx="${cx + w * 0.2}" cy="${cy - h * 0.1}" r="${h * 0.06}" fill="#9ab0a4"/><rect x="${cx + w * 0.15}" y="${cy - h * 0.05}" width="${w * 0.1}" height="${h * 0.14}" fill="#6a7e74"/><rect x="${cx - w * 0.42}" y="${cy + h * 0.24}" width="${w * 0.36}" height="${h * 0.07}" rx="${h * 0.035}" fill="#9ab0a4"/><circle cx="${cx - w * 0.45}" cy="${cy + h * 0.275}" r="${h * 0.045}" fill="#b0c4b8"/>`;
      else { reseed(30 + i); inner = `<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" fill="#26342e"/>` + [...Array(5)].map(() => `<rect x="${cx - w / 2 + rnd() * w * 0.8}" y="${cy - h / 2 + rnd() * h * 0.7}" width="${w * (0.1 + rnd() * 0.3)}" height="${h * (0.1 + rnd() * 0.3)}" fill="#4a5e54" opacity="0.8"/>`).join(''); }
      const scan = [...Array(Math.floor(h / 6))].map((_, j) => `<rect x="${cx - w / 2}" y="${cy - h / 2 + j * 6}" width="${w}" height="2" fill="#000" opacity="0.18"/>`).join('');
      const rec = `<circle cx="${cx - w / 2 + 18}" cy="${cy - h / 2 + 18}" r="7" fill="#ff3030" opacity="${wave(t, 1) > 0 ? 1 : 0.3}"/><text x="${cx - w / 2 + 32}" y="${cy - h / 2 + 25}" font-family="Courier New,monospace" font-size="18" font-weight="700" fill="#e8ffe8">REC</text><text x="${cx + w / 2 - 10}" y="${cy + h / 2 - 12}" text-anchor="end" font-family="Courier New,monospace" font-size="15" fill="#e8ffe8">CAM ${String(i + 1).padStart(2, '0')}  02:14:${String(Math.floor(t * 10) % 60).padStart(2, '0')}</text>`;
      return `<rect x="${cx - w / 2 - 12}" y="${cy - h / 2 - 12}" width="${w + 24}" height="${h + 24}" rx="8" fill="#101214"/><g clip-path="url(#mc${i})">${inner}${scan}</g>${rec}${glow(cx, cy, w * 0.8, '#8affc8', 0.08)}`;
    };
    const A = [
      `<rect width="1080" height="1920" fill="#06080a"/>`,
      ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => mon(540 + ((i % 3) - 1) * 390, 960 + (Math.floor(i / 3) - 1) * 300, 360, 270, i)),
      `<rect x="-40" y="1420" width="1160" height="60" fill="#1a1c20"/><rect x="-40" y="1480" width="1160" height="480" fill="#0c0e10"/>`,
      // хозяйка отеля — тёмный силуэт в кресле, у уха телефон
      `<g opacity="${zout}">${person(860, 1700, 1.25, { shirt: '#0a0a0c', pants: '#0a0a0c', skin: '#0a0a0c', hair: '#0a0a0c', beard: false, longHair: true, arms: 'phone', sil: 'url(#silB)' })}</g>`,
      glow(540, 960, 900, '#8affc8', 0.08),
      topShade(820, 0.5 * zout),
    ];
    def(`<filter id="cctv"><feColorMatrix type="matrix" values="0.25 0.45 0.1 0 0  0.3 0.6 0.15 0 0.04  0.25 0.45 0.1 0 0  0 0 0 1 0"/></filter>`);
    def(`<filter id="silB"><feFlood flood-color="#050507"/><feComposite in2="SourceAlpha" operator="in"/></filter>`);
    const tb = Math.max(0, t - cut), kB = ease(tb / Math.max(0.1, T - cut));
    const floor = Math.min(12, 3 + Math.floor(clamp(tb / 2.6) * 9));
    const B = [
      `<rect width="1080" height="1920" fill="${grad([[0, '#3a2a18'], [1, '#1e140c']])}"/>`,
      // латунные стены лифта, зеркальная задняя стенка
      `<rect x="160" y="420" width="760" height="1160" fill="${grad([[0, '#6a5a4a'], [0.5, '#a89070'], [1, '#5a4a3a']], false)}"/>`,
      `<rect x="200" y="460" width="680" height="1080" fill="${grad([[0, '#4a4440'], [1, '#2a2622']])}" opacity="0.9"/>`,
      `<path d="M-40,0 L160,420 L160,1580 L-40,1960 Z" fill="${grad([[0, '#c8a870'], [1, '#7a6040']], false)}"/><path d="M1120,0 L920,420 L920,1580 L1120,1960 Z" fill="${grad([[0, '#6a5030'], [1, '#b89860']], false)}"/>`,
      `<path d="M160,1580 L920,1580 L1120,1960 L-40,1960 Z" fill="#2a1e16"/>`,
      `<rect x="200" y="420" width="680" height="16" fill="#fff4d8" opacity="0.8"/>${glow(540, 430, 500, '#ffe8b0', 0.45)}`,
      // табло этажей на боковой стене
      `<g transform="translate(115 1060) skewY(25)"><rect x="-44" y="-60" width="88" height="120" rx="8" fill="#141010"/><text x="0" y="22" text-anchor="middle" font-family="Arial" font-weight="700" font-size="56" fill="#ff9a40">${floor}</text><path d="M0,-50 l12,16 l-24,0 Z" fill="#ff9a40"/></g>`,
      floorShadow(540, 1712, 200, 0.4),
      man(540, 1710, 1.2, { ...NICK, arms: 'hold', look: lerp(-0.3, 0.2, kB), smirk: true, frown: 0.05, blink: blink(t, 0.5), nod: wave(t, 0.35) * 0.5, lean: wave(t, 0.25) * 1.2 }),
      grade('#ffb060', 0.2),
      topShade(820, 0.5),
    ];
    return {
      cam: { z: 1 },
      els: [
        mix > 0 ? camG({ z: lerp(1.0, 1.08, kB), y: lerp(20, -30, kB) }, B) : '',
        mix < 1 ? camG({ z, y: 0 }, A, 1 - mix) : '',
      ],
    };
  },

  // 5. Номер, нижний ракурс: Джек и Ник друг напротив друга, руки скрещены, оба смотрят исподлобья; между ними на ковре парень.
  //    Прокурор в глубине переводит взгляд с одного на другого. На ручке двери — табличка «Не беспокоить» (kinoplot.film).
  standoff(t, T) {
    const k = ease(t / T), tense = ease(clamp((t - at(2.6)) / 1.0));
    const mlook = Math.sin(t * 2.2) * 0.9;
    return {
      cam: { z: lerp(1.04, 1.12, k), x: lerp(-30, 30, k), y: lerp(10, -30, k) },
      els: [
        ...roomBack(t, 0),
        // дверь с табличкой справа
        `<rect x="930" y="560" width="200" height="790" fill="${V('#5a3a26', 0.15, 0.3)}"/><circle cx="955" cy="1000" r="12" fill="#e8c880"/>`,
        hanger(955, 1010, wave(t, 0.6) * 4),
        bed(380, 1230, 340),
        man(560, 1300, 0.62, { ...MARG, arms: 'hold', look: mlook, shock: 0.4, blink: blink(t, 1.6) }),
        // парень на ковре по центру
        floorShadow(520, 1665, 260, 0.45),
        man(300, 1660, 0.66, { ...KID, rot: 90, rx: 300, ry: 1660 }),
        floorShadow(210, 1905, 200), floorShadow(870, 1905, 200),
        man(210, 1900, 1.38, { ...JACK, arms: 'hold', gloves: 1, look: 0.9, frown: 0.45 + 0.2 * tense, squint: tense > 0.4, blink: blink(t, 0.3), nod: wave(t, 0.3) * 0.3, lean: 2 * tense }),
        man(870, 1900, 1.38, { ...NICK, arms: 'hold', look: -0.9, frown: 0.3 + 0.3 * tense, smirk: true, squint: tense > 0.6, blink: blink(t, 1.9), nod: wave(t, 0.35, 1) * 0.3, lean: -2 * tense }),
        grade('#ffb060', 0.2),
        topShade(880, 0.55),
      ],
    };
  },

  // 6. План 1: вид сверху — руки в чёрных перчатках расстёгивают спортивную сумку, внутри плотные свёртки в плёнке.
  //    На «понимают» растворение → план 2: два лица склоняются над сумкой, подсвечены снизу янтарным.
  bag(t, T) {
    const cut = at(2.0), mix = ease(clamp((t - cut) / 0.5));
    const open = ease(clamp((t - at(0.5)) / 1.2)), kA = ease(clamp(t / (cut + 0.5)));
    const gap = lerp(10, 170, open);
    const A = [
      carpet(-40, 1960, '#3a2a3a', '#4a3646'),
      `<rect width="1080" height="1920" fill="#000" opacity="0.25"/>`,
      floorShadow(540, 1290, 440, 0.5),
      // сумка сверху
      `<rect x="140" y="780" width="800" height="480" rx="90" fill="${V('#1e2a3e', 0.2, 0.3)}"/><rect x="140" y="1000" width="800" height="40" fill="#141c2a"/>`,
      `<path d="M240,780 Q540,620 840,780" stroke="#101620" stroke-width="30" fill="none"/>`,
      // проём со свёртками
      `<rect x="220" y="${1020 - gap}" width="640" height="${gap * 2}" rx="40" fill="#0c0e12"/>`,
      (() => { if (open < 0.15) return ''; let g = ''; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const bx = 260 + i * 150, by = 1020 - gap + 20 + j * (gap - 10); if (by + 60 > 1020 + gap) continue; g += `<rect x="${bx}" y="${by}" width="130" height="${Math.min(gap - 30, 140)}" rx="10" fill="${V('#e8e0cc', 0.2, 0.25)}"/><rect x="${bx}" y="${by + 20}" width="130" height="12" fill="#c8a050" opacity="0.8"/><path d="M${bx + 20},${by + 50} l80,30" stroke="#fff" stroke-width="5" opacity="0.4"/>`; } return g; })(),
      `<path d="M220,${1020 - gap} L860,${1020 - gap}" stroke="#c8c8c8" stroke-width="10" stroke-dasharray="8 6"/><path d="M220,${1020 + gap} L860,${1020 + gap}" stroke="#c8c8c8" stroke-width="10" stroke-dasharray="8 6"/>`,
      // руки в перчатках тянут края
      `<path d="M-60,1760 Q120,${1300 - gap * 0.4} 320,${1020 - gap - 20}" stroke="${V('#1d1b1c', 0.3, 0.2)}" stroke-width="120" fill="none" stroke-linecap="round"/><path d="M290,${1080 - gap} l70,-60" stroke="#0a0a0a" stroke-width="24" stroke-linecap="round"/><ellipse cx="335" cy="${1010 - gap}" rx="62" ry="52" fill="${R('#141416', 0.25, 0.2)}"/><path d="M300,${985 - gap} q35,-30 75,-5" stroke="#2a2a2e" stroke-width="10" fill="none"/>`,
      `<path d="M1140,1760 Q960,${1300 + gap * 0.2} 760,${1020 + gap + 20}" stroke="${V('#3a2a20', 0.3, 0.2)}" stroke-width="120" fill="none" stroke-linecap="round"/><path d="M790,${1080 + gap} l-70,-40" stroke="#0a0a0a" stroke-width="24" stroke-linecap="round"/><ellipse cx="745" cy="${1030 + gap}" rx="62" ry="52" fill="${R('#141416', 0.25, 0.2)}"/><path d="M710,${1050 + gap} q35,25 75,5" stroke="#2a2a2e" stroke-width="10" fill="none"/>`,
      glow(540, 1020, 500, AMBER, 0.2 * open),
      grade('#ffb060', 0.2),
      topShade(760, 0.6),
    ];
    const tb = Math.max(0, t - cut), kB = ease(tb / Math.max(0.1, T - cut)), dawn = ease(clamp((t - at(3.0)) / 1.0));
    const B = [
      `<rect width="1080" height="1920" fill="#0e0a0c"/>`,
      glow(540, 1800, 900, AMBER, 0.55),
      man(300, 2380, 2.3, { ...JACK, arms: 'down', look: 0.6, lookUp: -1, frown: 0.5 + 0.2 * dawn, blink: blink(t, 0.4), nod: 1.5 }),
      man(790, 2380, 2.3, { ...NICK, arms: 'down', look: -0.6, lookUp: -1, frown: 0.3 + 0.4 * dawn, shock: 0.5 * dawn, blink: blink(t, 1.2), nod: 1.5 }),
      `<rect x="-40" y="1400" width="1160" height="560" fill="${grad([[0, '#000', 0], [0.3, '#000', 0.6], [1, '#000', 0.9]])}"/>`,
      glow(540, 1500, 520, AMBER, 0.35),
      grade('#ffa040', 0.25),
      topShade(820, 0.55),
    ];
    return {
      cam: { z: 1 },
      els: [
        mix > 0 ? camG({ z: lerp(1.0, 1.1, kB), y: lerp(40, -40, kB) }, B) : '',
        mix < 1 ? camG({ z: lerp(1.0, 1.15, kA), y: lerp(0, -30, kA) }, A, 1 - mix) : '',
      ],
    };
  },

  // 7. Актёры: фото-стикеры Клуни и Питта появляются под имена поверх ночного Нью-Йорка со снегом.
  actors(t, T) {
    const k = ease(t / T);
    return {
      cam: { z: lerp(1.0, 1.05, k), y: lerp(0, -20, k) },
      els: [
        `<defs>${STICKER_FILTER}</defs>`,
        `<rect width="1080" height="1920" fill="${grad([[0, '#060a18'], [0.6, '#141c38'], [1, '#2a1a2a']])}"/>`,
        `<g transform="translate(${lerp(0, -40, k)} 0)">${skyline(1500, 9, 0.9, 0.3, '#0e1528')}${empire(560, 1400, 1.0, '#0b1222')}${skyline(1700, 10, 1.3, 0.25, '#080e1c')}</g>`,
        glow(260, 1500, 600, AMBER, 0.25), glow(860, 1100, 520, '#5a7aff', 0.22),
        snow(t, 70, 0, 1920, 70),
        STICKERS.map((s, i) => sticker(s, t, i)).join(''),
        topShade(900, 0.5),
      ],
    };
  },

  // 8. Мелькающий кадр (есть в трейлере): ночная заснеженная улица Нью-Йорка, неон отражается в лужах, двое в кожаных куртках бегут к камере;
  //    на «сорвётся» Ник косится на Джека.
  chase(t, T) {
    const k = ease(t / T), run = t * 9, glare = ease(clamp((t - at(0.9)) / 0.5));
    const s = lerp(1.15, 1.45, k), bob = Math.abs(Math.sin(run)) * 14;
    return {
      cam: { z: lerp(1.0, 1.1, k), x: wave(t, 0.4) * 6, y: 0 },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#05070f'], [0.55, '#121830'], [1, '#0c0e18']])}"/>`,
        // дома по сторонам в перспективе, вывески
        `<path d="M-40,300 L360,880 L360,1260 L-40,1700 Z" fill="${grad([[0, '#2a1e24'], [1, '#14101a']], false)}"/><path d="M1120,300 L720,880 L720,1260 L1120,1700 Z" fill="${grad([[0, '#14101a'], [1, '#2a1e24']], false)}"/>`,
        `<rect x="360" y="880" width="360" height="380" fill="#0c1020"/>${skyline(1000, 12, 0.4, 0.4, '#101628')}`,
        `<g><rect x="40" y="820" width="180" height="70" rx="10" fill="none" stroke="#ff3a7a" stroke-width="8" transform="skewY(-25)"/>${glow(130, 790, 200, '#ff3a7a', 0.45)}<rect x="870" y="760" width="150" height="60" rx="10" fill="none" stroke="#3ad8ff" stroke-width="8" transform="skewY(25)"/>${glow(940, 1200, 200, '#3ad8ff', 0.4)}</g>`,
        [0, 1, 2].map((i) => `<rect x="${40 + i * 60}" y="${1000 + i * 90}" width="40" height="70" fill="#ffd48a" opacity="0.7" transform="skewY(-25)"/><rect x="${900 - i * 60}" y="${520 + i * 90}" width="40" height="70" fill="#ffd48a" opacity="0.6" transform="skewY(25)"/>`).join(''),
        // мокрый асфальт с отражениями
        `<path d="M-40,1700 L360,1260 L720,1260 L1120,1700 L1120,1960 L-40,1960 Z" fill="${grad([[0, '#1a1e2a'], [1, '#0a0c12']])}"/>`,
        `<path d="M330,1290 L250,1960" stroke="#ff3a7a" stroke-width="30" opacity="0.18"/><path d="M760,1290 L860,1960" stroke="#3ad8ff" stroke-width="30" opacity="0.18"/><path d="M540,1270 L540,1960" stroke="#e8e0b0" stroke-width="8" stroke-dasharray="50 40" opacity="0.35"/>`,
        `<ellipse cx="300" cy="1780" rx="200" ry="30" fill="#ff3a7a" opacity="0.12"/><ellipse cx="800" cy="1820" rx="220" ry="34" fill="#3ad8ff" opacity="0.1"/>`,
        floorShadow(330, 1900, 160 * s), floorShadow(760, 1900, 160 * s),
        man(330, 1900 - bob, s, { ...JACK, arms: 'pull', step: Math.sin(run), lean: 7 + Math.sin(run) * 2, look: 0.2, frown: 0.6, blink: false }),
        man(760, 1900 - Math.abs(Math.sin(run + 1.3)) * 14, s, { ...NICK, arms: 'pull', step: Math.sin(run + 1.3), lean: 6 + Math.sin(run + 1.3) * 2, look: lerp(0, -1, glare), frown: 0.3 + 0.4 * glare, squint: glare > 0.5 }),
        // штрихи скорости
        (() => { reseed(5); let g = ''; for (let i = 0; i < 14; i++) { const x = rnd() * 1080, y = 900 + rnd() * 900, l = 60 + rnd() * 120, ph = (t * 3 + rnd()) % 1; g += `<path d="M${x},${y} l0,${l}" stroke="#fff" stroke-width="3" opacity="${0.12 * Math.sin(ph * Math.PI)}"/>`; } return g; })(),
        snow(t, 90, 0, 1920, 160),
        grade('#4a6aff', 0.2),
        topShade(860, 0.55),
      ],
    };
  },
};

// ---- фото-стикеры: картинки грузим заранее в data URL, чтобы кадр не ждал сеть ----
const STICKER_SRC = { clooney: 'clooney-cut.png', pitt: 'pitt-cut.png' };
const IMG = {};
await Promise.all(Object.entries(STICKER_SRC).map(async ([kk, f]) => {
  try {
    const b = await (await fetch(`/public/assets/wolfs/${f}`)).blob();
    IMG[kk] = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
  } catch { IMG[kk] = ''; }
}));
// at — секунда появления от начала плана (AUDIO_DELAY + время слова)
const STICKERS = [
  { k: 'clooney', x: 300, y: 1160, w: 500, h: 800, at: at(0.0), tilt: -4 },
  { k: 'pitt', x: 790, y: 1180, w: 470, h: 880, at: at(0.5), tilt: 4 },
];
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
