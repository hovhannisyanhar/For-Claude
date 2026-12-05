// «Конклав» (Conclave, 2024) — 10 сцен в 2D-векторе. Имя плана = set сцены в videos/conclave/script.json.
// Ватикан: алый шёлк кардиналов, белый и розовый мрамор, позолота, свечи; ночная синева коридоров Каса Санта-Марта.
// Примета Лоуренса во всех сценах: высокий, худой, седые виски, чёрная сутана с алой окантовкой и поясом, алая шапочка, серебряный крест.
// Беллини — круглые очки и лысина. Незнакомец из Кабула — простая чёрная сутана без алого, дорожная сумка.
import { run, person, setProportions, V, R, grad, glow, rnd, reseed, shade, lerp, ease, clamp, wave, def, smoke, stars, moon } from './core.js';

const PROPS = { head: 0.64, legs: 1.35, torso: 1.15, slim: 0.84, hand: 0.72 };
setProportions(PROPS);

const RED = '#b3121c', BLACK = '#16141a';
const LAWRENCE = { robe: BLACK, shirt: BLACK, skin: '#e9c2a8', hair: '#e9c2a8', side: '#8e8880', iris: '#6a8098', beard: false, frown: 0.35, dress: 'cassock', zucchetto: true };
const BELLINI = { robe: BLACK, shirt: BLACK, skin: '#dcae8c', hair: '#dcae8c', side: '#4a4440', iris: '#3a2a1a', beard: false, frown: -0.1, dress: 'cassock', zucchetto: true, glasses: true };
const STRANGER = { robe: '#1c1b20', shirt: '#1c1b20', skin: '#b47e5a', hair: '#1a1614', iris: '#2a1a10', beard: false, frown: 0.1, dress: 'plain' };
const MONS = { robe: '#1a1820', shirt: '#1a1820', skin: '#e2b898', hair: '#3a2e26', iris: '#3a3a3a', beard: false, frown: 0.2, dress: 'cassock', trim: '#6a2a7a' };
const CARD = (skin, side, hair) => ({ robe: RED, shirt: RED, skin, hair: hair || skin, side, iris: '#3a2a1a', beard: false, frown: 0.2, dress: 'choir', zucchetto: true });
const NUN = { shirt: '#2c3a5c', robe: '#2c3a5c', skin: '#e6bea2', iris: '#3a2a1a', beard: false, frown: 0, veil: '#22304e' };

const blink = (t, ph = 0) => ((t + ph) % 3.9) < 0.13;
const topShade = (h = 950, a = 0.6) => `<rect width="1080" height="${h}" fill="${grad([[0, '#000', a], [0.6, '#000', a * 0.4], [1, '#000', 0]])}"/>`;
const shadow = (x, y, rx = 160, op = 0.3) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.12}" fill="#000" opacity="${op}"/>`;
const grade = (c, op) => `<rect width="1080" height="1920" fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;
const pop = (dt) => { const f = dt * 30; return f <= 0 ? 0 : f < 6 ? lerp(0.2, 1.12, f / 6) : f < 10 ? lerp(1.12, 0.96, (f - 6) / 4) : f < 14 ? lerp(0.96, 1, (f - 10) / 4) : 1; };
// слово озвучки → секунда клипа (AUDIO_DELAY 4 кадра)
const W_ = (s) => s + 4 / 30;

// ---------- кардинал ----------
function geo(x, y, s, o = {}) {
  const p = { ...PROPS, ...o };
  const hs = s * p.head, hr = 90 * hs;
  const pose = o.pose || 'stand';
  const legH = (pose === 'sit' ? 0 : 210) * p.legs;
  const ty = y - legH * s, top = ty - 210 * s * p.torso;
  return { hs, hr, top, ty, headY: top - hr * 0.8 + (o.nod || 0) * 6 * hs };
}
function dress(x, y, s, o) {
  const { hs, hr, top, ty, headY } = geo(x, y, s, o);
  let b = '', front = '';
  const trim = o.trim || RED;
  if (o.dress === 'cassock' || o.dress === 'plain') {
    // белая колоратка, ряд пуговиц, окантовка; у кардинала — алый пояс с кистями
    b += `<rect x="${x - 26 * s}" y="${top - 12 * s}" width="${52 * s}" height="${16 * s}" rx="${4 * s}" fill="#f4f2ec"/>`;
    if (o.dress === 'cassock') {
      b += `<path d="M${x},${top + 4 * s} L${x},${y}" stroke="${trim}" stroke-width="${5 * s}" opacity="0.9"/>`;
      for (let i = 0; i < 9; i++) b += `<circle cx="${x}" cy="${top + (24 + i * 30) * s}" r="${5 * s}" fill="${shade(trim, 0.1)}"/>`;
      b += `<rect x="${x - 100 * s}" y="${ty - 30 * s}" width="${200 * s}" height="${30 * s}" fill="${V(trim, 0.25, 0.2)}"/>`;
      b += `<path d="M${x + 60 * s},${ty - 4 * s} L${x + 56 * s},${ty + 150 * s} L${x + 92 * s},${ty + 150 * s} L${x + 90 * s},${ty - 4 * s} Z" fill="${V(trim, 0.2, 0.3)}"/><path d="M${x + 56 * s},${ty + 150 * s} l${8 * s},${20 * s} l${8 * s},${-20 * s} l${8 * s},${20 * s} l${8 * s},${-20 * s}" stroke="${trim}" stroke-width="${4 * s}" fill="none"/>`;
    } else {
      for (let i = 0; i < 9; i++) b += `<circle cx="${x}" cy="${top + (24 + i * 30) * s}" r="${4 * s}" fill="#2e2c34"/>`;
    }
  }
  if (o.dress === 'choir') {
    // кружевной стихарь (рокетто) поверх алой сутаны и алая пелерина-моццетта
    b += `<path d="M${x - 104 * s},${top + 90 * s} L${x - 118 * s},${ty + 150 * s} L${x + 118 * s},${ty + 150 * s} L${x + 104 * s},${top + 90 * s} Z" fill="${V('#f2efe8', 0.05, 0.15)}"/>`;
    for (let k = -110; k <= 110; k += 22) b += `<path d="M${x + k * s},${ty + 150 * s} l${11 * s},${-16 * s} l${11 * s},${16 * s}" stroke="#d8d2c4" stroke-width="${3 * s}" fill="none"/>`;
    b += `<rect x="${x - 116 * s}" y="${ty + 70 * s}" width="${232 * s}" height="${60 * s}" fill="#e4ded0" opacity="0.6"/>`;
    for (let k = -100; k <= 100; k += 25) b += `<circle cx="${x + k * s}" cy="${ty + 100 * s}" r="${7 * s}" fill="none" stroke="#c8c0b0" stroke-width="${2 * s}"/>`;
    b += `<path d="M${x - 120 * s},${top + 40 * s} Q${x - 130 * s},${top - 10 * s} ${x},${top - 14 * s} Q${x + 130 * s},${top - 10 * s} ${x + 120 * s},${top + 40 * s} L${x + 112 * s},${top + 130 * s} Q${x},${top + 150 * s} ${x - 112 * s},${top + 130 * s} Z" fill="${V(RED, 0.25, 0.25)}"/>`;
    for (let i = 0; i < 4; i++) b += `<circle cx="${x}" cy="${top + (10 + i * 30) * s}" r="${5 * s}" fill="${shade(RED, -0.3)}"/>`;
  }
  if (o.dress !== 'plain' && o.cross !== false) {
    // наперсный крест на цепочке / шнуре
    b += `<path d="M${x - 46 * s},${top + 4 * s} Q${x},${top + 110 * s} ${x + 46 * s},${top + 4 * s}" stroke="${o.dress === 'choir' ? '#d8a830' : '#c8ccd2'}" stroke-width="${4 * s}" fill="none"/>`;
    b += `<path d="M${x - 7 * s},${top + 78 * s} h${14 * s} v${22 * s} h${18 * s} v${14 * s} h${-18 * s} v${40 * s} h${-14 * s} v${-40 * s} h${-18 * s} v${-14 * s} h${18 * s} Z" fill="${V('#e4e8ee', 0.3, 0.3)}"/>`;
  }
  if (o.dress === 'plain') b += `<path d="M${x - 40 * s},${top + 4 * s} Q${x},${top + 90 * s} ${x + 40 * s},${top + 4 * s}" stroke="#8a6a3a" stroke-width="${3 * s}" fill="none"/><path d="M${x - 5 * s},${top + 66 * s} h${10 * s} v${16 * s} h${12 * s} v${10 * s} h${-12 * s} v${28 * s} h${-10 * s} v${-28 * s} h${-12 * s} v${-10 * s} h${12 * s} Z" fill="#a8844a"/>`;
  // голова: седые виски у лысеющих, морщины, шапочка, очки
  if (o.side) {
    front += [-1, 1].map((sd) => `<path d="M${x + sd * hr * 0.98},${headY + hr * 0.25} Q${x + sd * hr * 1.06},${headY - hr * 0.5} ${x + sd * hr * 0.66},${headY - hr * 0.78} L${x + sd * hr * 0.76},${headY - hr * 0.1} Z" fill="${o.side}"/>`).join('');
    for (let i = 0; i < 2; i++) front += `<path d="M${x - hr * 0.4},${headY - hr * (0.58 - i * 0.13)} Q${x},${headY - hr * (0.66 - i * 0.13)} ${x + hr * 0.4},${headY - hr * (0.58 - i * 0.13)}" stroke="${shade(o.skin, -0.25)}" stroke-width="${3 * hs}" fill="none" opacity="0.6"/>`;
    front += [-1, 1].map((sd) => `<path d="M${x + sd * hr * 0.22},${headY + hr * 0.34} Q${x + sd * hr * 0.32},${headY + hr * 0.6} ${x + sd * hr * 0.24},${headY + hr * 0.78}" stroke="${shade(o.skin, -0.25)}" stroke-width="${3 * hs}" fill="none" opacity="0.55"/>`).join('');
  }
  if (o.zucchetto) front += `<path d="M${x - hr * 0.62},${headY - hr * 0.72} Q${x},${headY - hr * 1.18} ${x + hr * 0.62},${headY - hr * 0.72} Q${x},${headY - hr * 0.86} ${x - hr * 0.62},${headY - hr * 0.72} Z" fill="${V(RED, 0.3, 0.2)}"/><circle cx="${x}" cy="${headY - hr * 1.02}" r="${5 * hs}" fill="${shade(RED, -0.3)}"/>`;
  if (o.glasses) {
    const lk = (o.look || 0) * 8 * hs;
    front += [-1, 1].map((sd) => `<circle cx="${x + sd * 34 * hs + lk}" cy="${headY + 2 * hs}" r="${25 * hs}" fill="#ffffff" fill-opacity="0.08" stroke="#2a2420" stroke-width="${5 * hs}"/>`).join('') + `<path d="M${x - 9 * hs + lk},${headY} Q${x + lk},${headY - 7 * hs} ${x + 9 * hs + lk},${headY}" stroke="#2a2420" stroke-width="${4 * hs}" fill="none"/>`;
  }
  if (o.bag) front += `<g><path d="M${x - 170 * s},${ty - 30 * s} Q${x - 150 * s},${ty - 110 * s} ${x - 120 * s},${ty - 30 * s}" stroke="#2a2018" stroke-width="${8 * s}" fill="none"/><rect x="${x - 215 * s}" y="${ty - 36 * s}" width="${140 * s}" height="${104 * s}" rx="${12 * s}" fill="${V('#6a5034', 0.2, 0.3)}"/><rect x="${x - 215 * s}" y="${ty - 6 * s}" width="${140 * s}" height="${8 * s}" fill="#3a2a1a"/></g>`;
  return { b, front };
}
function cleric(x, y, s, o) {
  const { b, front } = dress(x, y, s, o);
  const body = person(x, y, s, { ...o, overlay: b });
  const tr = [o.lean ? `rotate(${o.lean} ${x} ${y})` : '', o.rot ? `rotate(${o.rot} ${o.rx ?? x} ${o.ry ?? y})` : ''].filter(Boolean).join(' ');
  return `${body}<g${tr ? ` transform="${tr}"` : ''}${o.sil ? ` filter="${o.sil}"` : ''}>${front}</g>`;
}
function nun(x, y, s, o = {}) {
  return person(x, y, s, { ...NUN, ...o, overlay: `<rect x="${x - 30 * s}" y="${geo(x, y, s, o).top - 6 * s}" width="${60 * s}" height="${40 * s}" fill="#f0eee6"/>` });
}

// ---------- архитектура ----------
function marbleFloor(y0, vx = 540, c1 = '#d8d0c0', c2 = '#8a2a2a') {
  let g = `<rect y="${y0}" width="1080" height="${1920 - y0}" fill="${V(c1, 0.05, 0.3)}"/>`;
  let yy = y0, h = 20, row = 0;
  while (yy < 1920) {
    const sc = 1 + (yy - y0) / 300;
    for (let i = -8; i < 9; i++) if ((i + row) % 2 === 0) { const x1 = vx + i * 70 * sc, x2 = vx + (i + 1) * 70 * sc, x3 = vx + (i + 1) * 70 * (1 + (yy + h - y0) / 300), x4 = vx + i * 70 * (1 + (yy + h - y0) / 300); g += `<path d="M${x1},${yy} L${x2},${yy} L${x3},${yy + h} L${x4},${yy + h} Z" fill="${c2}" opacity="0.35"/>`; }
    yy += h; h *= 1.16; row++;
  }
  return g;
}
function damask(c, y0 = 0, y1 = 1920) {
  let g = `<rect y="${y0}" width="1080" height="${y1 - y0}" fill="${V(c, 0.08, 0.3)}"/>`;
  for (let yy = y0 + 40; yy < y1; yy += 120) for (let xx = (yy / 120 % 2) * 60; xx < 1100; xx += 120) g += `<path d="M${xx},${yy - 26} Q${xx + 16},${yy} ${xx},${yy + 26} Q${xx - 16},${yy} ${xx},${yy - 26} Z" fill="${shade(c, 0.12)}" opacity="0.35"/>`;
  return g;
}
function candle(x, y, h, t, ph = 0, s = 1) {
  const fl = 1 + 0.14 * wave(t, 3.1, ph) + 0.08 * wave(t, 7.3, ph * 2);
  return `${glow(x, y - h - 14 * s, 90 * s * fl, '#ffb050', 0.5)}<rect x="${x - 9 * s}" y="${y - h}" width="${18 * s}" height="${h}" rx="${3 * s}" fill="${V('#f2ead4', 0.15, 0.3)}"/><path d="M${x},${y - h - 34 * s * fl} Q${x + 10 * s},${y - h - 12 * s} ${x},${y - h - 2 * s} Q${x - 10 * s},${y - h - 12 * s} ${x},${y - h - 34 * s * fl} Z" fill="#ffd37a"/><path d="M${x},${y - h - 20 * s * fl} Q${x + 4 * s},${y - h - 8 * s} ${x},${y - h - 3 * s} Q${x - 4 * s},${y - h - 8 * s} ${x},${y - h - 20 * s * fl} Z" fill="#fff6dc"/>`;
}
function stainedWindow(x, y, w, h, op = 1) {
  reseed(31);
  let g = `<path d="M${x},${y + h} L${x},${y + w / 2} A${w / 2},${w / 2} 0 0 1 ${x + w},${y + w / 2} L${x + w},${y + h} Z" fill="#0a0c18"/>`;
  const cols = ['#2a4aa8', '#b8242a', '#d8a838', '#2a7a5a', '#6a3a9a', '#3a6ad8'];
  for (let yy = y + 10; yy < y + h - 10; yy += 44) for (let xx = x + 10; xx < x + w - 10; xx += 44) {
    const cx = xx + 20 - (x + w / 2), cy = yy + 20 - (y + w / 2);
    if (yy < y + w / 2 && cx * cx + cy * cy > (w / 2 - 16) ** 2) continue;
    g += `<rect x="${xx}" y="${yy}" width="40" height="40" fill="${cols[Math.floor(rnd() * cols.length)]}" opacity="${(0.5 + rnd() * 0.4) * op}"/>`;
  }
  g += `<path d="M${x + w / 2},${y + 30} L${x + w / 2},${y + h - 20} M${x + 30},${y + w * 0.62} L${x + w - 30},${y + w * 0.62}" stroke="#d8b860" stroke-width="10" opacity="${0.7 * op}"/>`;
  return `<g filter="url(#soft)">${g}</g>${glow(x + w / 2, y + h / 2, w, '#6a8ae0', 0.25 * op)}`;
}
function dome(x, y, s, c = '#0c1020', lit = 0) {
  // купол собора Святого Петра: барабан с колоннами, купол с рёбрами, фонарь с крестом
  let g = `<rect x="${x - 230 * s}" y="${y - 150 * s}" width="${460 * s}" height="${150 * s}" fill="${c}"/>`;
  g += `<path d="M${x - 210 * s},${y - 150 * s} Q${x - 220 * s},${y - 470 * s} ${x},${y - 500 * s} Q${x + 220 * s},${y - 470 * s} ${x + 210 * s},${y - 150 * s} Z" fill="${c}"/>`;
  g += `<rect x="${x - 34 * s}" y="${y - 580 * s}" width="${68 * s}" height="${90 * s}" fill="${c}"/><path d="M${x - 44 * s},${y - 580 * s} Q${x},${y - 640 * s} ${x + 44 * s},${y - 580 * s} Z" fill="${c}"/><path d="M${x},${y - 640 * s} L${x},${y - 700 * s} M${x - 14 * s},${y - 680 * s} L${x + 14 * s},${y - 680 * s}" stroke="${c}" stroke-width="${8 * s}"/>`;
  if (lit) {
    for (let i = -3; i <= 3; i++) g += `<path d="M${x + i * 55 * s},${y - 150 * s} Q${x + i * 40 * s},${y - 420 * s} ${x},${y - 496 * s}" stroke="#ffd890" stroke-width="${3 * s}" fill="none" opacity="${0.35 * lit}"/>`;
    for (let i = -4; i <= 4; i++) g += `<rect x="${x + i * 48 * s - 8 * s}" y="${y - 130 * s}" width="${16 * s}" height="${70 * s}" fill="#ffd890" opacity="${0.4 * lit}"/>`;
  }
  return g;
}
function shutterWindow(x, y, w, h, close, light = 1) {
  // окно с двумя деревянными ставнями: close 0 — открыты, 1 — закрыты
  let g = `<rect x="${x - 12}" y="${y - 12}" width="${w + 24}" height="${h + 24}" fill="${V('#e4dccb', 0.1, 0.25)}"/>`;
  g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${grad([[0, '#bcd4ec'], [1, '#e8eef2']])}"/>${glow(x + w / 2, y + h / 2, w * 1.2, '#fff4dc', 0.5 * light * (1 - close))}`;
  const pw = (w / 2) * lerp(0.12, 1, close);
  g += `<rect x="${x}" y="${y}" width="${pw}" height="${h}" fill="${V('#4a3a2a', 0.2, 0.3)}"/><rect x="${x + w - pw}" y="${y}" width="${pw}" height="${h}" fill="${V('#4a3a2a', 0.2, 0.3)}"/>`;
  for (let k = y + 14; k < y + h - 8; k += 18) g += `<path d="M${x + 4},${k} h${pw - 8} M${x + w - pw + 4},${k} h${pw - 8}" stroke="#2a1e14" stroke-width="3" opacity="0.6"/>`;
  return `<g filter="url(#soft)">${g}</g>`;
}
function phone(x, y, rot, lit = 1) {
  return `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-38" y="-74" width="76" height="148" rx="14" fill="#111"/><rect x="-32" y="-66" width="64" height="132" rx="8" fill="${grad([[0, '#3a6ad8'], [1, '#8a4ac8']])}" opacity="${0.3 + 0.7 * lit}"/><rect x="-12" y="-62" width="24" height="5" rx="2" fill="#000"/></g>`;
}
function paper(x, y, rot, w = 150, h = 200, seal = false) {
  let g = `<g transform="translate(${x} ${y}) rotate(${rot})" filter="url(#soft)"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="${V('#f2ead8', 0.05, 0.12)}"/>`;
  for (let i = 0; i < 6; i++) g += `<rect x="${-w * 0.4}" y="${-h / 2 + h * (0.13 + i * 0.12)}" width="${Math.max(2, w * 0.8 - (i % 3) * w * 0.09)}" height="${Math.max(1, h * 0.025)}" fill="#6a5a4a" opacity="0.5"/>`;
  if (seal) g += `<circle cx="${w / 2 - 30}" cy="${h / 2 - 30}" r="18" fill="${R('#a8141c')}"/>`;
  return g + '</g>';
}

// ---------- сцены ----------
const shots = {
  // 1. Хук. Полутёмная часовня: Лоуренс крупно за молитвенной скамеечкой, руки сжаты на подлокотнике, лицо с мукой поднято вверх.
  // Слои: стена (y 0–1500) → витраж слева (x 70–390, y 520–1180) → свечи справа (x 760–960, y 1300) → Лоуренс x 560, голова y≈1210 →
  // скамеечка (полка y 1690, панель до низа) поверх ног и кистей снизу. Камера наезжает с t=0.
  prayer(t, T) {
    const k = ease(t / T);
    return {
      cam: { z: lerp(1.0, 1.13, k), y: lerp(0, -60, k), x: lerp(10, -10, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#0c0a10'], [0.6, '#1c1418'], [1, '#0e0a0c']])}"/>`,
        // каменные пилястры и арка
        ...[60, 980].map((px) => `<rect x="${px - 50}" y="0" width="100" height="1700" fill="${V('#2a2226', 0.1, 0.4)}"/>`),
        `<path d="M110,1700 L110,600 A430,430 0 0 1 970,600 L970,1700" fill="none" stroke="#2e2428" stroke-width="40"/>`,
        stainedWindow(80, 520, 300, 660, 0.9),
        `<g style="mix-blend-mode:screen">${[58, 64, 71].map((a, i) => { const r1 = (a - 3) * Math.PI / 180, r2 = (a + 3) * Math.PI / 180, x0 = 230, y0 = 820, L = 1500; return `<path d="M${x0},${y0} L${x0 + Math.cos(r1) * L},${y0 + Math.sin(r1) * L} L${x0 + Math.cos(r2) * L},${y0 + Math.sin(r2) * L} Z" fill="${grad([[0, '#8aa8ff', 0.16], [1, '#8aa8ff', 0]])}"/>`; }).join('')}</g>`,
        // подсвечник со свечами
        `<rect x="740" y="1310" width="240" height="22" fill="${V('#8a6a2a', 0.3, 0.3)}"/><rect x="850" y="1330" width="20" height="300" fill="${V('#6a4a1a', 0.3, 0.3)}"/>`,
        ...[[770, 120, 0], [820, 90, 1.3], [870, 140, 2.1], [920, 100, 0.7], [960, 70, 2.8]].map(([cx, h, ph]) => candle(cx, 1312, h, t, ph, 0.9)),
        glow(560, 1250, 520, '#ffb060', 0.16),
        cleric(560, 2310, 1.92, { ...LAWRENCE, arms: 'hold', lookUp: 0.9, look: -0.15, frown: 0.85, worried: true, blink: blink(t, 1.8) && t > 2 }),
        // скамеечка для молитвы: полка под руки и передняя панель
        `<g filter="url(#soft)"><rect x="250" y="1700" width="620" height="44" rx="8" fill="${V('#5a3420', 0.3, 0.35)}"/><rect x="280" y="1744" width="560" height="200" fill="${V('#3e2214', 0.15, 0.35)}"/><rect x="320" y="1770" width="480" height="140" fill="none" stroke="#7a4a28" stroke-width="5" opacity="0.7"/></g>`,
        // сжатые кисти поверх полки
        `<g filter="url(#soft)"><ellipse cx="490" cy="1690" rx="40" ry="30" fill="${R('#e9c2a8')}"/><ellipse cx="630" cy="1690" rx="40" ry="30" fill="${R('#e9c2a8')}"/><path d="M500,1702 L530,1612 Q560,1590 590,1612 L620,1702 Q560,1716 500,1702 Z" fill="${R('#e9c2a8', 0.2, 0.25)}"/><path d="M560,1612 L560,1700 M542,1622 L536,1696 M578,1622 L584,1696" stroke="#b88a70" stroke-width="3" opacity="0.7"/></g>`,
        grade('#ff9a60', 0.12),
        topShade(950, 0.6),
      ],
    };
  },

  // 2. Коридор папских покоев: Лоуренс слева тянет руку к высокой двери; алая лента крест-накрест прочерчивается по двери,
  // на слове «воском» в центр вдавливается печать. Фото-стикер Лоуренса (Файнс в роли) — на имя, справа внизу, уходит до печати.
  seal(t, T) {
    const k = ease(t / T);
    const rib = ease(clamp((t - W_(1.0)) / 1.9));
    const wax = t - W_(3.55);
    const dx = 470, dy = 640, dw = 420, dh = 900;
    const L = Math.hypot(dw - 60, dh - 80);
    return {
      cam: { z: lerp(1.0, 1.08, k), x: lerp(-20, 10, k) },
      els: [
        damask('#5a2226', 0, 1560),
        `<rect y="150" width="1080" height="30" fill="${V('#c8a050', 0.3, 0.3)}"/><rect y="1520" width="1080" height="40" fill="${V('#3a1a14', 0.2, 0.3)}"/>`,
        marbleFloor(1560, 680, '#c8bca8', '#5a3a30'),
        // картина в золотой раме
        `<g filter="url(#soft)"><rect x="60" y="620" width="260" height="340" fill="${V('#c8a050', 0.35, 0.35)}"/><rect x="80" y="640" width="220" height="300" fill="${grad([[0, '#2a2a3a'], [1, '#5a3a2a']])}"/><circle cx="190" cy="740" r="40" fill="#e0b080" opacity="0.7"/><circle cx="190" cy="740" r="60" fill="none" stroke="#e8c868" stroke-width="5" opacity="0.6"/><path d="M130,940 Q190,800 250,940 Z" fill="#6a1a1a" opacity="0.8"/></g>`,
        // высокая двустворчатая дверь
        `<g filter="url(#soft)"><rect x="${dx - 40}" y="${dy - 60}" width="${dw + 80}" height="${dh + 60}" fill="${V('#d8c8a4', 0.2, 0.3)}"/><path d="M${dx - 40},${dy - 60} L${dx + dw / 2},${dy - 150} L${dx + dw + 40},${dy - 60} Z" fill="${V('#d8c8a4', 0.25, 0.25)}"/><rect x="${dx}" y="${dy}" width="${dw}" height="${dh}" fill="${V('#4a2a18', 0.2, 0.35)}"/>
          ${[0, 1].map((i) => `<rect x="${dx + 30 + i * dw / 2}" y="${dy + 40}" width="${dw / 2 - 60}" height="${dh / 2 - 70}" fill="none" stroke="#c8a050" stroke-width="5"/><rect x="${dx + 30 + i * dw / 2}" y="${dy + dh / 2 + 10}" width="${dw / 2 - 60}" height="${dh / 2 - 60}" fill="none" stroke="#c8a050" stroke-width="5"/>`).join('')}
          <rect x="${dx + dw / 2 - 3}" y="${dy}" width="6" height="${dh}" fill="#2a1408"/><circle cx="${dx + dw / 2 - 24}" cy="${dy + dh * 0.52}" r="12" fill="#d8b060"/><circle cx="${dx + dw / 2 + 24}" cy="${dy + dh * 0.52}" r="12" fill="#d8b060"/></g>`,
        // лента крест-накрест
        ...[[dx + 30, dy + 40, dx + dw - 30, dy + dh - 40], [dx + dw - 30, dy + 40, dx + 30, dy + dh - 40]].map(([x1, y1, x2, y2]) => `<path d="M${x1},${y1} L${x2},${y2}" stroke="${RED}" stroke-width="22" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - rib)}" filter="url(#soft)"/>`),
        wax > 0 ? `<g transform="translate(${dx + dw / 2} ${dy + dh / 2}) scale(${pop(wax)})" filter="url(#soft)"><path d="M-62,-8 Q-70,-56 -20,-64 Q20,-76 52,-44 Q76,-10 60,30 Q44,70 0,66 Q-50,64 -62,-8 Z" fill="${R('#9a0e16', 0.3, 0.3)}"/><circle r="38" fill="none" stroke="#6a060c" stroke-width="5"/><path d="M-14,-22 L14,22 M14,-22 L-14,22 M0,-28 L0,28" stroke="#6a060c" stroke-width="6"/></g>${glow(dx + dw / 2, dy + dh / 2, 140, '#ff6040', 0.25 * clamp(1 - wax))}` : '',
        // бра
        glow(360, 600, 180, '#ffc870', 0.45), glow(980, 600, 180, '#ffc870', 0.45),
        shadow(250, 1880, 180, 0.35),
        cleric(250, 1890, 1.12, { ...LAWRENCE, arms: 'point', look: 1, frown: 0.5, blink: blink(t, 0.6) }),
        `<defs>${STICKER_FILTER}</defs>`,
        sticker({ k: 'fiennes', x: 790, y: 1300, w: 500, h: 476, at: W_(0.47), out: W_(2.6), tilt: 3 }, t, 0),
        grade('#ffb070', 0.16),
        topShade(900, 0.55),
      ],
    };
  },

  // 3. Сумерки у Каса Санта-Марта: купол Святого Петра за домом, кардиналы в алом идут цепочкой и катят чемоданы, чёрные машины.
  arrive(t, T) {
    const k = ease(t / T);
    const walk = (i) => (t * 70 + i * 0) ;
    return {
      cam: { z: lerp(1.04, 1.0, k), x: lerp(30, -30, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#1a2a52'], [0.45, '#6a5a8a'], [0.7, '#e89a6a'], [1, '#f2c08a']])}"/>`,
        `<g opacity="0.95">${dome(760, 1180, 0.95, '#2a2238', 0.8)}</g>`,
        glow(760, 900, 420, '#ffb87a', 0.2),
        // Каса Санта-Марта: светлый фасад, окна с зелёными ставнями
        `<g filter="url(#soft)"><rect x="-40" y="760" width="640" height="660" fill="${V('#e4d4b4', 0.1, 0.3)}"/><rect x="-40" y="740" width="660" height="30" fill="${V('#c8b490', 0.2, 0.3)}"/>${[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((c) => `<rect x="${10 + c * 115}" y="${800 + r * 150}" width="60" height="96" fill="${r === 3 ? '#2a2018' : '#ffe0a0'}" opacity="${r === 3 ? 1 : 0.8}"/><rect x="${-8 + c * 115}" y="${800 + r * 150}" width="18" height="96" fill="#3a5a3a"/><rect x="${70 + c * 115}" y="${800 + r * 150}" width="18" height="96" fill="#3a5a3a"/>`).join('')).join('')}<rect x="200" y="1260" width="140" height="160" fill="#2a2018"/></g>`,
        `<rect y="1420" width="1080" height="500" fill="${V('#8a7a6a', 0.1, 0.35)}"/>`,
        // брусчатка
        [...Array(14)].map((_, r) => `<path d="M0,${1440 + r * r * 3 + r * 20} L1080,${1440 + r * r * 3 + r * 20}" stroke="#5a4a3e" stroke-width="2" opacity="0.5"/>`).join(''),
        // чёрные машины
        `<g filter="url(#soft)"><path d="M720,1500 L760,1440 L960,1440 L1010,1500 L1060,1510 L1060,1580 L700,1580 L700,1510 Z" fill="${V('#14141a', 0.25, 0.2)}"/><rect x="770" y="1452" width="80" height="44" fill="#6a7a9a" opacity="0.6"/><rect x="866" y="1452" width="80" height="44" fill="#6a7a9a" opacity="0.6"/><circle cx="770" cy="1585" r="30" fill="#0a0a0a"/><circle cx="990" cy="1585" r="30" fill="#0a0a0a"/></g>`,
        // цепочка кардиналов с чемоданами (дальние меньше)
        ...[[0.34, 1500, 0], [0.42, 1580, 1], [0.52, 1680, 2], [0.66, 1800, 3]].map(([sc, by, i]) => {
          const x = ((90 + i * 190 + t * 60 * sc * 2) % 1200) - 60;
          const st = wave(t, 1.6, i);
          const skin = ['#e8c0a0', '#c88a64', '#e2b494', '#8a5a3e'][i];
          return `${shadow(x, by, 120 * sc, 0.3)}<g filter="url(#soft)"><rect x="${x + 110 * sc}" y="${by - 140 * sc}" width="${90 * sc}" height="${130 * sc}" rx="${10 * sc}" fill="${V('#1e1e24', 0.3, 0.2)}"/><path d="M${x + 155 * sc},${by - 140 * sc} L${x + 140 * sc},${by - 260 * sc}" stroke="#2a2a30" stroke-width="${8 * sc}"/><circle cx="${x + 125 * sc}" cy="${by - 6 * sc}" r="${9 * sc}" fill="#111"/><circle cx="${x + 185 * sc}" cy="${by - 6 * sc}" r="${9 * sc}" fill="#111"/></g>${cleric(x, by, sc, { ...CARD(skin, '#8a8480'), dress: 'cassock', robe: RED, shirt: RED, trim: '#e8c860', step: st, arms: 'down', look: 0.6, blink: blink(t, i) })}`;
        }),
        grade('#ffb070', 0.2),
        topShade(880, 0.55),
      ],
    };
  },

  // 4. Два плана: (а) стол, в плетёную корзину летят телефоны из рук кардиналов; (б) коридор — ставни захлопываются одна за другой.
  lockdown(t, T) {
    const cut = W_(1.33), mixB = ease(clamp((t - cut) / 0.5));
    const k = ease(t / T);
    // план А
    const drops = [[0.0, 380, -14], [0.35, 600, 10], [0.7, 470, -4], [1.05, 680, 18], [1.3, 520, -22]];
    const planA = `<rect width="1080" height="1920" fill="${grad([[0, '#2a1a18'], [1, '#120a0a']])}"/>${damask('#4a1c1e', 0, 1150)}
      <rect y="1150" width="1080" height="770" fill="${V('#5a3a26', 0.2, 0.4)}"/><rect y="1150" width="1080" height="14" fill="#7a5236"/>
      ${glow(540, 1300, 520, '#ffc880', 0.3)}
      <g filter="url(#soft)"><path d="M300,1300 L780,1300 L740,1600 L340,1600 Z" fill="${V('#b88a4a', 0.2, 0.35)}"/>${[...Array(8)].map((_, i) => `<path d="M${310 + i * 6},${1330 + i * 34} L${770 - i * 6},${1330 + i * 34}" stroke="#7a5428" stroke-width="5" opacity="0.6"/>`).join('')}${[...Array(10)].map((_, i) => `<path d="M${320 + i * 48},1300 L${350 + i * 40},1600" stroke="#7a5428" stroke-width="4" opacity="0.5"/>`).join('')}<ellipse cx="540" cy="1300" rx="240" ry="34" fill="#3a2414"/></g>
      ${phone(470, 1290, -30, 0.2)}${phone(590, 1284, 24, 0.3)}
      ${drops.map(([d, x0, r]) => { const f = clamp((t - d) / 0.55); if (f <= 0) return ''; const fx = lerp(x0, 540 + (x0 - 540) * 0.3, f), fy = lerp(880, 1280, f * f); return f < 1 ? phone(fx, fy, r + f * 40, 1 - f * 0.6) : phone(fx, 1280, r + 40, 0.3); }).join('')}
      ${drops.map(([d, x0], i) => { const f = clamp((t - d + 0.25) / 0.5); const a = f < 1 ? Math.sin(f * Math.PI) : 0; if (a <= 0) return ''; const side = x0 < 540 ? -1 : 1; return `<g opacity="${a}"><path d="M${540 + side * 600},${760 + i * 20} Q${x0 + side * 160},${820} ${x0},${880}" stroke="${i % 2 ? BLACK : RED}" stroke-width="70" fill="none" stroke-linecap="round"/><circle cx="${x0}" cy="${880}" r="40" fill="${R(['#e8c0a0', '#c88a64', '#e2b494', '#8a5a3e', '#d8a888'][i])}"/></g>`; }).join('')}
      ${grade('#ffb070', 0.18)}`;
    // план Б: коридор, окна на левой стене в перспективе
    const vx = 640, vy = 1000;
    let corr = `<rect width="1080" height="1920" fill="#1a1820"/>`;
    corr += `<path d="M0,0 L1080,0 L${vx + 120},${vy - 220} L${vx - 140},${vy - 220} Z" fill="${V('#e8e0d0', 0.05, 0.5)}"/>`;
    corr += `<path d="M0,0 L${vx - 140},${vy - 220} L${vx - 140},${vy + 220} L0,1920 Z" fill="${grad([[0, '#d8ccb4'], [1, '#a89a84']], false)}"/>`;
    corr += `<path d="M1080,0 L${vx + 120},${vy - 220} L${vx + 120},${vy + 220} L1080,1920 Z" fill="${grad([[0, '#9a8c78'], [1, '#d8ccb4']], false)}"/>`;
    corr += `<path d="M0,1920 L${vx - 140},${vy + 220} L${vx + 120},${vy + 220} L1080,1920 Z" fill="${V('#8a3a2e', 0.1, 0.4)}"/>`;
    corr += `<rect x="${vx - 140}" y="${vy - 220}" width="260" height="440" fill="#2a2420"/>`;
    const wins = [];
    for (let i = 3; i >= 0; i--) {
      const f = 1 / (1 + i * 0.7);
      const wx = lerp(vx - 140, 60, f), ww = 300 * f * 0.55, wy = lerp(vy - 150, 520, f), wh = lerp(140, 760, f);
      const c = ease(clamp((t - cut - 0.3 - (3 - i) * 0.55) / 0.35));
      wins.push({ i, wx, ww, wy, wh, c, f });
    }
    wins.forEach(({ wx, ww, wy, wh, c, f }) => {
      corr += `<g transform="translate(${wx} ${wy}) skewY(${-14 * f})">${shutterWindow(0, 0, ww, wh, c)}</g>`;
      // пятно света на полу гаснет
    });
    corr += `${shadow(820, 1700, 120, 0.3)}${nun(820, 1700, 0.72, { arms: 'down', look: -1, blink: blink(t, 0.5) })}`;
    corr += `<rect width="1080" height="1920" fill="#000" opacity="${0.35 * ease(clamp((t - cut - 1.8) / 1.2))}"/>`;
    return {
      cam: { z: lerp(1.0, 1.08, k), y: lerp(0, -30, k) },
      els: [
        `<g opacity="${1 - mixB}">${planA}</g>`,
        `<g opacity="${mixB}">${corr}</g>`,
        topShade(900, 0.55),
      ],
    };
  },

  // 5. Ужин: длинный стол в перспективе, монахиня в синем несёт поднос; Беллини (очки) слева клянётся, прижав руки к груди,
  // Лоуренс справа слушает; в глубине, между ними, двое кардиналов шепчутся и считают на пальцах.
  dinner(t, T) {
    const k = ease(t / T), count = clamp((t - W_(3.2)) / 1.6);
    return {
      cam: { z: lerp(1.0, 1.07, k), x: lerp(-15, 15, k) },
      els: [
        damask('#6a4a36', 0, 1260),
        `<rect y="140" width="1080" height="24" fill="${V('#c8a050', 0.3, 0.3)}"/>`,
        // люстра
        `<g filter="url(#soft)"><path d="M540,0 L540,300" stroke="#8a6a2a" stroke-width="6"/><ellipse cx="540" cy="330" rx="200" ry="30" fill="${V('#c8a050', 0.3, 0.3)}"/>${[-160, -80, 0, 80, 160].map((d, i) => candle(540 + d, 320, 40, t, i, 0.8)).join('')}</g>`,
        `<rect y="1260" width="1080" height="660" fill="${V('#4a3226', 0.1, 0.4)}"/>`,
        // стол: скатерть уходит вдаль к точке (540, 1120)
        `<path d="M300,1920 L470,1160 L610,1160 L780,1920 Z" fill="${V('#f4f0e6', 0.05, 0.2)}" filter="url(#soft)"/>`,
        ...[...Array(7)].map((_, i) => { const f = i / 7, y = lerp(1180, 1800, f * f), sc = lerp(0.25, 1, f * f); return `<ellipse cx="${540 - 60 * sc}" cy="${y}" rx="${36 * sc}" ry="${12 * sc}" fill="#e8e4dc" stroke="#c8c0b0" stroke-width="2"/><rect x="${540 + 40 * sc}" y="${y - 50 * sc}" width="${14 * sc}" height="${50 * sc}" fill="#a8c0c8" opacity="0.7"/><rect x="${540 + 30 * sc}" y="${y - 70 * sc}" width="${34 * sc}" height="${26 * sc}" fill="#7a1a24" opacity="0.6"/>`; }),
        // шепчущиеся в глубине
        `<g>${cleric(690, 1270, 0.42, { ...CARD('#e2b494', '#9a948c'), dress: 'cassock', robe: BLACK, shirt: BLACK, arms: 'down', look: 1, frown: 0.5, lean: 6, blink: blink(t, 2) })}${cleric(800, 1270, 0.42, { ...CARD('#d8a888', '#5a5450'), dress: 'cassock', robe: BLACK, shirt: BLACK, arms: count > 0 ? 'raise' : 'down', look: -1, frown: 0.4, lean: -6, blink: blink(t, 1) })}</g>`,
        count > 0 ? [...Array(3)].map((_, i) => `<rect x="${845 + i * 8}" y="${1000 - Math.min(1, count * 3 - i) * 20}" width="6" height="${Math.max(0, Math.min(1, count * 3 - i)) * 22}" rx="3" fill="#d8a888"/>`).join('') : '',
        // монахиня с подносом идёт вдоль стола
        `<g transform="translate(${lerp(-20, 30, k)} 0)">${shadow(170, 1250, 70, 0.3)}${nun(170, 1250, 0.45, { arms: 'hold', look: 0.6, blink: blink(t, 0.4) })}<ellipse cx="170" cy="1035" rx="66" ry="12" fill="${V('#c8c8cc', 0.3, 0.3)}" filter="url(#soft)"/><path d="M148,1028 Q170,998 192,1028 Z" fill="#e8d8c0"/></g>`,
        shadow(300, 1950, 180, 0.35),
        cleric(300, 1960, 1.2, { ...BELLINI, arms: 'hold', look: 0.8, smile: t > W_(1.9) && t < W_(3.0), frown: -0.2, nod: wave(t, 0.8), blink: blink(t, 1.1) }),
        shadow(800, 1990, 180, 0.35),
        cleric(800, 2000, 1.18, { ...LAWRENCE, arms: 'down', look: -0.8, frown: 0.45, blink: blink(t, 2.4) }),
        glow(540, 700, 600, '#ffc070', 0.15),
        grade('#ffb070', 0.18),
        topShade(900, 0.55),
      ],
    };
  },

  // 6. Ночь, коридор Каса Санта-Марта: стук — от двери расходятся кольца; дверь открывается, на пороге незнакомец
  // в простой сутане с дорожной сумкой; Лоуренс слева в домашней сутане с лампой оборачивается.
  knock(t, T) {
    const k = ease(t / T);
    const kn = W_(1.2), open = ease(clamp((t - kn - 0.5) / 0.8));
    const dx = 560, dy = 640, dw = 300, dh = 900;
    return {
      cam: { z: lerp(1.0, 1.1, k), x: lerp(0, -20, k) },
      els: [
        `<rect width="1080" height="1920" fill="#0e1220"/>`,
        `<rect width="1080" height="1560" fill="${V('#2a3046', 0.05, 0.4)}"/>`,
        `<rect y="1560" width="1080" height="360" fill="${V('#3a2a28', 0.1, 0.4)}"/>`,
        // настенная лампа слева и номер на двери
        glow(170, 700, 260, '#ffb860', 0.4),
        // проём: за дверью холодный свет коридора
        `<rect x="${dx - 26}" y="${dy - 26}" width="${dw + 52}" height="${dh + 26}" fill="${V('#4a4a58', 0.15, 0.3)}"/>`,
        `<rect x="${dx}" y="${dy}" width="${dw}" height="${dh}" fill="${grad([[0, '#9ab0d8'], [1, '#4a5a80']])}"/>`,
        glow(dx + dw / 2, dy + dh * 0.5, 380, '#c8d8ff', 0.4 * open),
        // незнакомец в проёме
        `<g opacity="${open}">${cleric(dx + dw / 2 + 10, dy + dh - 10, 0.86, { ...STRANGER, arms: 'down', bag: true, look: -0.7, frown: 0.1, blink: blink(t, 0.9) })}</g>`,
        // створка двери поворачивается внутрь
        `<g filter="url(#soft)"><path d="M${dx},${dy} L${dx + dw * (1 - open * 0.75)},${dy - 40 * open} L${dx + dw * (1 - open * 0.75)},${dy + dh + 40 * open} L${dx},${dy + dh} Z" fill="${V('#5a3a26', 0.2, 0.35)}"/><circle cx="${dx + dw * (1 - open * 0.75) - 26}" cy="${dy + dh * 0.52}" r="10" fill="#d8b060" opacity="${1 - open}"/><rect x="${dx + 100 * (1 - open)}" y="${dy + 80}" width="${80 * (1 - open * 0.75)}" height="44" fill="#d8c890" opacity="${0.8 * (1 - open)}"/></g>`,
        // кольца стука
        ...[0, 0.16, 0.32].map((d) => { const f = clamp((t - kn - d) / 0.6); return f > 0 && f < 1 ? `<circle cx="${dx + dw * 0.6}" cy="${dy + dh * 0.45}" r="${40 + f * 160}" fill="none" stroke="#e8eeff" stroke-width="${6 * (1 - f)}" opacity="${0.8 * (1 - f)}"/>` : ''; }),
        shadow(260, 1940, 190, 0.4),
        cleric(260, 1950, 1.2, { ...LAWRENCE, arms: 'hold', look: lerp(-0.2, 1, ease(clamp((t - kn) / 0.4))), frown: lerp(0.2, 0.75, open), worried: true, blink: blink(t, 2.2) }),
        // лампа в руках Лоуренса
        `${glow(260, 1500, 220, '#ffc870', 0.55)}<g filter="url(#soft)"><path d="M260,1420 L260,1450" stroke="#5a4420" stroke-width="6"/><rect x="232" y="1450" width="56" height="80" rx="8" fill="#fff0c8" opacity="0.95"/><rect x="226" y="1440" width="68" height="14" fill="#5a4420"/><rect x="226" y="1526" width="68" height="14" fill="#5a4420"/></g>`,
        grade('#6080c0', 0.25),
        topShade(900, 0.6),
      ],
    };
  },

  // 7. Тёмная ниша с фреской: монсеньор (фиолетовая окантовка) слева наклоняется к уху Лоуренса; на «отставки» глаза Лоуренса расширяются.
  whisper(t, T) {
    const k = ease(t / T), shock = ease(clamp((t - W_(3.2)) / 0.4));
    return {
      cam: { z: lerp(1.0, 1.12, k), y: lerp(0, -40, k), x: lerp(0, 30, k) },
      els: [
        `<rect width="1080" height="1920" fill="#120c0c"/>`,
        // фреска: облака, фигуры с нимбами, выцветшее золото
        `<g opacity="0.7"><rect x="60" y="300" width="960" height="1200" fill="${grad([[0, '#3a4a6a'], [0.5, '#6a5a4a'], [1, '#3a2a22']])}"/>${[[200, 640], [420, 560], [680, 600], [880, 700]].map(([fx, fy], i) => `<circle cx="${fx}" cy="${fy}" r="64" fill="none" stroke="#e8c868" stroke-width="10" opacity="0.6"/><circle cx="${fx}" cy="${fy}" r="44" fill="#c89a78" opacity="0.6"/><path d="M${fx - 80},${fy + 260} Q${fx},${fy + 30} ${fx + 80},${fy + 260} Z" fill="${['#8a2a2a', '#2a4a8a', '#c88a3a', '#3a6a4a'][i]}" opacity="0.6"/>`).join('')}${[...Array(6)].map((_, i) => `<ellipse cx="${120 + i * 170}" cy="${420 + (i % 2) * 40}" rx="140" ry="44" fill="#e8e0d0" opacity="0.18"/>`).join('')}</g>`,
        `<path d="M40,1520 L40,560 A500,500 0 0 1 1040,560 L1040,1520" fill="none" stroke="#2a1e1a" stroke-width="60"/>`,
        glow(540, 1000, 520, '#ffb060', 0.18),
        shadow(330, 2080, 170, 0.4),
        cleric(330, 2090, 1.32, { ...MONS, arms: 'hold', lean: 9, look: 1, frown: 0.6, worried: true, blink: blink(t, 0.7) }),
        // шёпот — завитки у губ
        ...[0, 0.5, 1].map((d) => { const f = ((t * 0.9 + d) % 1.5) / 1.5; return t < W_(4.4) ? `<path d="M${455 + f * 70},${1210 - f * 40} q14,-14 0,-28" stroke="#e8dccb" stroke-width="5" fill="none" opacity="${0.6 * Math.sin(f * Math.PI)}"/>` : ''; }),
        shadow(700, 2150, 200, 0.4),
        cleric(700, 2160, 1.55, { ...LAWRENCE, arms: 'down', look: lerp(-0.4, -0.9, shock), lookUp: 0, frown: lerp(0.5, -0.6, shock), worried: shock > 0.5, blink: blink(t, 1.5) && shock < 0.1 }),
        grade('#ff9a60', 0.16),
        topShade(950, 0.6),
      ],
    };
  },

  // 8. Ночной кабинет: Лоуренс за столом выдвигает ящик, бумаги с печатями ползут по столу; за матовым стеклом двери проходят тени.
  // Пасхалка: ярлык папки «kinoplot.film».
  dig(t, T) {
    const k = ease(t / T), drawer = ease(clamp((t - 0.2) / 0.8)), spread = ease(clamp((t - 0.8) / 2.6));
    const sh = (t * 160) % 1400 - 300;
    return {
      cam: { z: lerp(1.0, 1.1, k), y: lerp(0, -40, k) },
      els: [
        `<rect width="1080" height="1920" fill="${V('#2a2026', 0.05, 0.4)}"/>`,
        // книжные шкафы
        ...[0, 1].map((i) => { reseed(5 + i); let g = `<rect x="${600 + i * 240}" y="520" width="220" height="900" fill="${V('#3a2216', 0.1, 0.35)}"/>`; for (let r = 0; r < 5; r++) for (let bx = 612 + i * 240; bx < 800 + i * 240;) { const bw = 14 + rnd() * 16; g += `<rect x="${bx}" y="${540 + r * 175 + rnd() * 30}" width="${bw}" height="${140 - rnd() * 30}" fill="${['#6a1a1a', '#2a3a5a', '#c8a050', '#3a4a2a', '#e8e0cc'][Math.floor(rnd() * 5)]}" opacity="0.85"/>`; bx += bw + 2; } return `<g filter="url(#soft)">${g}</g>`; }),
        // дверь с матовым стеклом и проходящими тенями
        `<g filter="url(#soft)"><rect x="80" y="540" width="320" height="880" fill="${V('#4a2e1e', 0.2, 0.35)}"/><rect x="120" y="580" width="240" height="420" fill="${grad([[0, '#8a9ab0'], [1, '#5a6a80']])}"/></g>`,
        `<clipPath id="glass"><rect x="120" y="580" width="240" height="420"/></clipPath>`,
        `<g clip-path="url(#glass)" filter="url(#blur8)" opacity="0.7">${[0, 160].map((d) => `<ellipse cx="${sh + d}" cy="720" rx="36" ry="44" fill="#1a1414"/><path d="M${sh + d - 70},1010 L${sh + d - 56},780 Q${sh + d},740 ${sh + d + 56},780 L${sh + d + 70},1010 Z" fill="#1a1414"/>`).join('')}</g>`,
        glow(760, 1220, 380, '#ffd890', 0.35),
        cleric(540, 2080, 1.42, { ...LAWRENCE, arms: 'table', look: lerp(0.4, -0.3, spread), lookUp: -0.6, frown: 0.7, worried: true, blink: blink(t, 1.3) }),
        // стол
        `<g filter="url(#soft)"><rect x="40" y="1440" width="1000" height="40" fill="${V('#6a3a20', 0.3, 0.3)}"/><rect x="60" y="1480" width="960" height="460" fill="${V('#4a2814', 0.1, 0.4)}"/><rect x="${260}" y="${1520 + drawer * 30}" width="560" height="160" fill="${V('#5a3218', 0.2, 0.3)}"/><rect x="${290}" y="${1500 + drawer * 30}" width="500" height="40" fill="#1e120a"/><circle cx="540" cy="${1610 + drawer * 30}" r="12" fill="#c8a050"/></g>`,
        // лампа с зелёным абажуром
        `${glow(800, 1300, 260, '#ffe0a0', 0.5)}<g filter="url(#soft)"><rect x="790" y="1320" width="16" height="120" fill="#c8a050"/><ellipse cx="798" cy="1440" rx="60" ry="12" fill="#8a6a2a"/><path d="M700,1320 Q798,1220 896,1320 Z" fill="${V('#1e6a4a', 0.3, 0.3)}"/></g>`,
        // папка с ярлыком (пасхалка) и бумаги
        `<g filter="url(#soft)" transform="rotate(-4 300 1430)"><rect x="170" y="1370" width="280" height="70" fill="${V('#c8a878', 0.2, 0.3)}"/><rect x="190" y="1352" width="120" height="26" rx="4" fill="#e8dcc0"/><text x="198" y="1371" font-family="Courier New, monospace" font-size="15" fill="#5a4a3a" opacity="0.8">kinoplot.film</text></g>`,
        ...[[-200, -18, 1.2], [-60, 8, 1.6], [120, -6, 2.0], [250, 14, 2.5]].map(([dx, rot, d], i) => { const f = ease(clamp((t - d) / 0.7)); return f > 0 ? `<g transform="translate(0 ${lerp(1520, 1468, f)}) scale(1 0.42) translate(0 ${-lerp(1520, 1468, f)})">${paper(540 + dx * f, lerp(1520, 1468, f), rot * f, 170, 210, i % 2 === 0)}</g>` : ''; }),
        grade('#ffb070', 0.18),
        topShade(900, 0.6),
      ],
    };
  },

  // 9. Сикстинская капелла: на дальней стене «Страшный суд», два ряда столов с алым сукном в перспективе,
  // кардиналы в алом пишут бюллетени, у алтаря урна. Медленный наезд.
  chapel(t, T) {
    const k = ease(t / T);
    const vx = 540, vy = 1060;
    reseed(9);
    // фреска «Страшный суд»: синее небо, вихрь фигур, свет в центре
    let fresco = `<rect x="300" y="360" width="480" height="680" fill="${grad([[0, '#3a6ab0'], [0.6, '#5a7ab0'], [1, '#6a5a4a']])}"/>${glow(540, 560, 140, '#fff0c8', 0.7)}`;
    fresco += `<ellipse cx="540" cy="520" rx="200" ry="40" fill="#e8dcc0" opacity="0.35"/><ellipse cx="540" cy="760" rx="230" ry="40" fill="#e8dcc0" opacity="0.25"/>`;
    for (let i = 0; i < 46; i++) { const a = rnd() * Math.PI * 2, r = 90 + rnd() * 170, fx = 540 + Math.cos(a) * r * 0.95, fy = 640 + Math.sin(a) * r * 1.2, sz = 0.7 + rnd() * 0.5; fresco += `<g transform="translate(${fx} ${fy}) scale(${sz}) rotate(${(rnd() - 0.5) * 60})"><circle cy="-16" r="8" fill="#e0aa84"/><path d="M-11,-8 Q0,-12 11,-8 L14,22 L-14,22 Z" fill="${['#d8a07a', '#8a3a2a', '#e8b890', '#4a5a8a'][i % 4]}" opacity="0.9"/></g>`; }
    fresco += `<g transform="translate(540 600)"><circle r="70" fill="#fff0c0" opacity="0.5"/><circle cy="-30" r="16" fill="#e8b890"/><path d="M-24,-14 Q0,-20 24,-14 L30,50 L-30,50 Z" fill="#e8c8a0"/><path d="M24,-10 L60,-40 M-24,-10 L-50,10" stroke="#e8b890" stroke-width="9" stroke-linecap="round"/></g>`;
    fresco += `<rect x="300" y="960" width="480" height="80" fill="#4a3a2a" opacity="0.7"/>`;
    // ряды кардиналов за столами, слева и справа
    const rows = [];
    for (const sd of [-1, 1]) {
      for (let i = 5; i >= 0; i--) {
        const f = 1 / (1 + i * 0.6);
        const x = vx + sd * lerp(130, 470, f), y = lerp(vy + 60, 1820, f);
        const writing = wave(t, 1.2, i + sd) > 0;
        rows.push(cleric(x, y, 0.95 * f, { ...CARD(['#e8c0a0', '#c88a64', '#e2b494', '#8a5a3e', '#d8a888', '#f0c8a8'][i], '#9a948c'), pose: 'sit', arms: 'table', look: -sd * 0.6, lookUp: writing ? -0.8 : 0, frown: 0.3, nod: writing ? 1 : 0, blink: blink(t, i * 0.7 + sd) }));
        // стол с алым сукном перед рядом
        rows.push(`<path d="M${x - 150 * f},${y - 20 * f} L${x + 150 * f},${y - 20 * f} L${x + 150 * f},${y + 200 * f} L${x - 150 * f},${y + 200 * f} Z" fill="${V('#a8141c', 0.2, 0.35)}"/><rect x="${x - 156 * f}" y="${y - 30 * f}" width="${312 * f}" height="${14 * f}" fill="#e8dcc8"/>${paper(x + 30 * f * -sd, y - 30 * f, -sd * 8, 70 * f, 40 * f)}`);
      }
    }
    return {
      cam: { z: lerp(1.0, 1.1, k), y: lerp(0, -30, k) },
      els: [
        `<rect width="1080" height="1920" fill="#1e1a22"/>`,
        // боковые стены с фресками в перспективе
        `<path d="M0,120 L300,340 L300,1080 L0,1500 Z" fill="${grad([[0, '#6a5a48'], [1, '#3a3028']], false)}"/><path d="M1080,120 L780,340 L780,1080 L1080,1500 Z" fill="${grad([[0, '#3a3028'], [1, '#6a5a48']], false)}"/>`,
        ...[0, 1, 2].map((i) => { const f = 1 - i * 0.28; return `<path d="M${lerp(300, 0, f) + 20},${lerp(360, 160, f)} L${lerp(300, 0, f) + 80 * f},${lerp(360, 160, f) + 20 * f} L${lerp(300, 0, f) + 80 * f},${lerp(360, 160, f) + 280 * f} L${lerp(300, 0, f) + 20},${lerp(360, 160, f) + 300 * f} Z" fill="#8a6a4a" opacity="0.5"/><path d="M${1080 - (lerp(300, 0, f) + 20)},${lerp(360, 160, f)} L${1080 - (lerp(300, 0, f) + 80 * f)},${lerp(360, 160, f) + 20 * f} L${1080 - (lerp(300, 0, f) + 80 * f)},${lerp(360, 160, f) + 280 * f} L${1080 - (lerp(300, 0, f) + 20)},${lerp(360, 160, f) + 300 * f} Z" fill="#8a6a4a" opacity="0.5"/>`; }),
        `<path d="M0,0 L1080,0 L780,340 L300,340 Z" fill="${grad([[0, '#2a3a5a'], [1, '#5a5a6a']])}"/>`,
        fresco,
        // пол-мозаика
        `<path d="M300,1080 L780,1080 L1080,1920 L0,1920 Z" fill="${V('#c8bca8', 0.05, 0.35)}"/>`,
        `<path d="M540,1080 L540,1920 M420,1080 L200,1920 M660,1080 L880,1920" stroke="#8a4a3a" stroke-width="6" opacity="0.4"/>`,
        // алтарь с урной
        `<g filter="url(#soft)"><rect x="440" y="1040" width="200" height="70" fill="${V('#e8e0d0', 0.1, 0.3)}"/><path d="M510,1040 Q500,980 520,970 L560,970 Q580,980 570,1040 Z" fill="${V('#d8a838', 0.4, 0.3)}"/><rect x="514" y="954" width="52" height="18" rx="4" fill="#c89a30"/></g>${glow(540, 1000, 120, '#ffd890', 0.4)}`,
        ...rows,
        grade('#ffb070', 0.14),
        topShade(880, 0.55),
      ],
    };
  },

  // 10. Ночь: над крышей капеллы из тонкой трубы валит чёрный дым под луной, справа купол собора; внизу светится окно с силуэтом Лоуренса.
  smoke(t, T) {
    const k = ease(t / T);
    reseed(21);
    return {
      cam: { z: lerp(1.02, 1.1, k), y: lerp(0, -30, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#060a18'], [0.6, '#1a2a4a'], [1, '#2a3050']])}"/>`,
        stars(70, 1000, t),
        moon(250, 520, 70),
        `<g opacity="0.9">${dome(880, 1400, 1.0, '#0c1020', 0.6)}</g>`,
        // прожекторы снизу на трубу
        `<path d="M540,1000 L380,1500 L700,1500 Z" fill="${grad([[0, '#ffe8c0', 0.0], [1, '#ffe8c0', 0.18]])}"/>`,
        // чёрный дым: подсвеченный снизу край
        glow(560, 760, 420, '#c8d0e8', 0.22),
        smoke(540, 1080, 1.1, t * 1.4 + 2, 11, '#0a090a'),
        `<g style="mix-blend-mode:screen" opacity="0.5">${smoke(546, 1076, 1.05, t * 1.4 + 2, 11, '#7a8294')}</g>`,
        // крыша капеллы
        `<path d="M-40,1360 L540,1180 L1120,1360 L1120,1920 L-40,1920 Z" fill="${V('#4a3430', 0.1, 0.45)}"/>`,
        [...Array(12)].map((_, i) => `<path d="M${-40 + i * 100},${1360 - (540 - Math.abs(-40 + i * 100 - 540)) * 0.31} L${-40 + i * 100},1920" stroke="#2a1a18" stroke-width="3" opacity="0.35"/>`).join(''),
        // труба
        `<g filter="url(#soft)"><rect x="530" y="990" width="20" height="240" fill="${V('#8a6a5a', 0.4, 0.3)}"/><rect x="522" y="980" width="36" height="16" fill="#6a4a3a"/></g>`,
        // стена с окном, в окне силуэт Лоуренса
        `<rect x="-40" y="1500" width="1120" height="420" fill="${V('#2a2228', 0.1, 0.4)}"/>`,
        `<rect x="160" y="1560" width="200" height="300" fill="#ffd090"/>${glow(260, 1700, 220, '#ffc070', 0.4)}`,
        `<clipPath id="win10"><rect x="160" y="1560" width="200" height="300"/></clipPath><g clip-path="url(#win10)">${cleric(260, 2060, 0.55, { ...LAWRENCE, arms: 'down', sil: 'url(#silB)' })}</g>`,
        `<defs><filter id="silB"><feFlood flood-color="#1a1010"/><feComposite in2="SourceAlpha" operator="in"/></filter></defs>`,
        `<path d="M160,1710 L360,1710 M260,1560 L260,1860" stroke="#3a2a20" stroke-width="10"/>`,
        grade('#6a80c0', 0.22),
        topShade(800, 0.45),
      ],
    };
  },
};

// ---- фото-стикер Лоуренса (Рэйф Файнс в роли): картинку грузим заранее в data URL ----
const IMG = {};
try {
  const b = await (await fetch('/public/assets/conclave/fiennes-cut.png')).blob();
  IMG.fiennes = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
} catch { IMG.fiennes = ''; }
const STICKER_FILTER = `<filter id="stk" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="10" result="dil"/><feFlood flood-color="#ffffff"/><feComposite in2="dil" operator="in" result="outline"/><feGaussianBlur in="dil" stdDeviation="12" result="blur"/><feOffset in="blur" dx="8" dy="16" result="sh"/><feFlood flood-color="#000" flood-opacity="0.55"/><feComposite in2="sh" operator="in" result="shadow"/><feMerge><feMergeNode in="shadow"/><feMergeNode in="outline"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
function sticker(s, t, i) {
  const dt = t - s.at;
  if (dt < 0 || !IMG[s.k]) return '';
  let sc = pop(dt);
  if (s.out != null && t > s.out) sc *= 1 - ease(clamp((t - s.out) / 0.3));
  if (sc <= 0.01) return '';
  const wob = wave(t, 0.35, i * 2) * 2.4, bob = wave(t, 0.25, i * 1.3) * 7;
  return `<g transform="translate(${s.x} ${s.y + bob}) rotate(${s.tilt + wob}) scale(${sc})" opacity="${clamp(dt * 10)}"><image href="${IMG[s.k]}" x="${-s.w / 2}" y="${-s.h / 2}" width="${s.w}" height="${s.h}" preserveAspectRatio="xMidYMid meet" filter="url(#stk)"/></g>`;
}

run(shots);
