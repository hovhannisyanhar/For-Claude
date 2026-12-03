// «Лучшее предложение» (La migliore offerta, 2013) — 10 сцен в 2D-векторе. Имя плана = set сцены в videos/the-best-offer/script.json.
// Старая Европа: янтарь и золото рам аукционного зала, холодная серо-зелёная пыльная вилла с фресками, ночная синева.
import { run, person, setProportions, V, R, grad, glow, silFilter, rnd, reseed, shade, lerp, ease, clamp, wave } from './core.js';

const PROPS = { head: 0.64, legs: 1.35, torso: 1.15, slim: 0.84, hand: 0.72 };
setProportions(PROPS);

// ---------- персонажи ----------
const VIRGIL = { shirt: '#26282f', pants: '#1e2026', skin: '#e6bc9c', hair: '#cfc9bf', iris: '#4a3a2a', beard: false, frown: 0.35, suit: true, tie: '#7a1e24', glove: '#141416', slick: true };
const BILLY = { shirt: '#6a5a44', pants: '#4a4034', skin: '#e0b08e', hair: '#ebe7df', iris: '#3a4a5a', beard: true, frown: 0.05, coat: true, cap: '#5a4a38' };
const CLAIRE = { shirt: '#ece4d4', robe: '#ece4d4', skin: '#f2d4bc', hair: '#3a2216', iris: '#3a5a4a', longHair: true, beard: false, frown: 0.15 };

const blink = (t, ph = 0) => ((t + ph) % 3.7) < 0.13;
const D = 0.13; // AUDIO_DELAY
const fade = (t, a, d = 0.35) => ease(clamp((t - a - D) / d));
const io = (k) => ease(clamp(k));
const grade = (c, op) => `<rect width="1080" height="1920" fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;
const topShade = (h = 950, a = 0.6) => `<rect width="1080" height="${h}" fill="${grad([[0, '#000', a], [0.6, '#000', a * 0.4], [1, '#000', 0]])}"/>`;
const shadow = (x, y, rx = 160, op = 0.3) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.12}" fill="#000" opacity="${op}"/>`;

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
  const { hr, top, ty, headY } = geo(x, y, s, o);
  const sh = o.shirt, dk = shade(sh, -0.4), lt = shade(sh, 0.18);
  let b = '', front = '';
  if (o.suit) {
    // белая рубашка, бордовый галстук, лацканы, платок в кармане
    b += `<path d="M${x - 44 * s},${top - 6 * s} L${x},${top + 135 * s} L${x + 44 * s},${top - 6 * s} Z" fill="#f1ece2"/>`;
    b += `<path d="M${x - 14 * s},${top + 8 * s} L${x + 14 * s},${top + 8 * s} L${x + 20 * s},${top + 112 * s} L${x},${top + 134 * s} L${x - 20 * s},${top + 112 * s} Z" fill="${V(o.tie, 0.25, 0.25)}"/><path d="M${x - 15 * s},${top - 2 * s} L${x + 15 * s},${top - 2 * s} L${x + 9 * s},${top + 15 * s} L${x - 9 * s},${top + 15 * s} Z" fill="${shade(o.tie, -0.2)}"/>`;
    b += `<path d="M${x - 66 * s},${top - 10 * s} L${x - 4 * s},${top + 150 * s} L${x - 30 * s},${top + 156 * s} L${x - 104 * s},${top + 40 * s} Z M${x + 66 * s},${top - 10 * s} L${x + 4 * s},${top + 150 * s} L${x + 30 * s},${top + 156 * s} L${x + 104 * s},${top + 40 * s} Z" fill="${V(lt, 0.15, 0.25)}"/>`;
    b += `<path d="M${x},${top + 150 * s} L${x},${ty}" stroke="${dk}" stroke-width="${3 * s}"/>` + [0, 1].map((i) => `<circle cx="${x + 8 * s}" cy="${top + (182 + i * 40) * s}" r="${6 * s}" fill="${dk}"/>`).join('');
    b += `<path d="M${x + 46 * s},${top + 92 * s} L${x + 86 * s},${top + 88 * s}" stroke="${dk}" stroke-width="${3 * s}"/><path d="M${x + 52 * s},${top + 88 * s} l${10 * s},${-14 * s} l${8 * s},${10 * s} l${10 * s},${-10 * s} l${4 * s},${14 * s} Z" fill="#b8913a"/>`;
  }
  if (o.coat) {
    // твидовое пальто: широкий воротник, пуговицы, «ёлочка»
    for (let k = -80; k <= 80; k += 22) b += `<path d="M${x + k * s},${top + 20 * s} l${8 * s},${10 * s} l${-8 * s},${10 * s} l${8 * s},${10 * s} l${-8 * s},${10 * s}" stroke="${shade(sh, 0.15)}" stroke-width="${2 * s}" fill="none" opacity="0.45" transform="translate(0 ${((k + 80) % 44) * s})"/>`;
    b += `<path d="M${x - 40 * s},${top - 6 * s} L${x},${top + 60 * s} L${x + 40 * s},${top - 6 * s} Z" fill="#d8cfc0"/><path d="M${x - 70 * s},${top - 14 * s} L${x - 6 * s},${top + 130 * s} L${x - 100 * s},${top + 60 * s} Z M${x + 70 * s},${top - 14 * s} L${x + 6 * s},${top + 130 * s} L${x + 100 * s},${top + 60 * s} Z" fill="${V(shade(sh, -0.12), 0.15, 0.25)}"/>`;
    b += [0, 1, 2].map((i) => `<circle cx="${x}" cy="${top + (150 + i * 45) * s}" r="${8 * s}" fill="${dk}"/>`).join('');
  }
  if (o.slick) {
    // седые волосы зачёсаны назад, виски
    front += `<path d="M${x - hr * 0.96},${headY - hr * 0.1} Q${x - hr * 0.9},${headY - hr * 1.2} ${x},${headY - hr * 1.18} Q${x + hr * 0.9},${headY - hr * 1.2} ${x + hr * 0.96},${headY - hr * 0.1} Q${x + hr * 0.82},${headY - hr * 0.62} ${x},${headY - hr * 0.72} Q${x - hr * 0.82},${headY - hr * 0.62} ${x - hr * 0.96},${headY - hr * 0.1} Z" fill="${V(o.hair, 0.15, 0.2)}"/>`;
    front += [-0.5, -0.15, 0.2, 0.5].map((k) => `<path d="M${x + k * hr},${headY - hr * 0.72} Q${x + k * hr * 1.1},${headY - hr * 1.0} ${x + k * hr * 1.4},${headY - hr * 1.12}" stroke="${shade(o.hair, -0.22)}" stroke-width="${3 * s}" fill="none" opacity="0.7"/>`).join('');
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
const virgil = (x, y, s, o = {}) => figure(x, y, s, { ...VIRGIL, ...o });
const billy = (x, y, s, o = {}) => figure(x, y, s, { ...BILLY, ...o });
const claire = (x, y, s, o = {}) => figure(x, y, s, { ...CLAIRE, ...o });
const crowd = (x, y, s, c = '#0c0d0c') => person(x, y, s, { shirt: '#222', beard: false, sil: silFilter(c), pose: 'sit' });

// ---------- реквизит ----------
// женский портрет в золотой раме (i — вариант)
const PBG = ['#2a3a34', '#3a2a24', '#1e2a3a', '#4a3a24', '#2a2430', '#33402a', '#402a2a'];
const PHAIR = ['#3a2216', '#8a5a2a', '#1a1410', '#b8863a', '#5a2a1a', '#2a1a14', '#c8a060'];
const PDRESS = ['#7a1e24', '#2a4a6a', '#d8c8a8', '#3a5a3a', '#5a3a6a', '#1a1a1e', '#a86a3a'];
const PSKIN = ['#f0d0b4', '#e8c0a0', '#f4dcc8', '#dcb090'];
function portrait(x, y, w, h, i, look = 0) {
  const bg = PBG[i % 7], hc = PHAIR[(i * 3 + 1) % 7], dc = PDRESS[(i * 5 + 2) % 7], sk = PSKIN[i % 4];
  const f = Math.max(5, w * 0.08), off = ((i % 3) - 1) * w * 0.05;
  const cx = x + w / 2 + off, hr = w * 0.17, hy = y + h * 0.4;
  const ew = hr * 0.28;
  return `<g>
    <rect x="${x - f}" y="${y - f}" width="${w + 2 * f}" height="${h + 2 * f}" fill="${V('#b8913a', 0.4, 0.4)}"/>
    <rect x="${x - f * 0.45}" y="${y - f * 0.45}" width="${w + f * 0.9}" height="${h + f * 0.9}" fill="none" stroke="#e8c870" stroke-width="${Math.max(1, f * 0.18)}" opacity="0.7"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${grad([[0, shade(bg, 0.18)], [1, shade(bg, -0.35)]])}"/>
    <ellipse cx="${cx}" cy="${hy + hr * 0.5}" rx="${hr * 1.35}" ry="${hr * 1.7}" fill="${shade(hc, -0.1)}"/>
    <path d="M${x + w * 0.06},${y + h} Q${cx},${hy + hr * 1.1} ${x + w * 0.94},${y + h} Z" fill="${V(dc, 0.2, 0.25)}"/>
    <rect x="${cx - hr * 0.3}" y="${hy + hr * 0.6}" width="${hr * 0.6}" height="${hr * 0.9}" fill="${shade(sk, -0.08)}"/>
    <ellipse cx="${cx}" cy="${hy}" rx="${hr * 0.82}" ry="${hr}" fill="${R(sk, 0.12, 0.15)}"/>
    <path d="M${cx - hr * 0.9},${hy + hr * 0.1} Q${cx - hr * 0.8},${hy - hr * 1.25} ${cx + hr * 0.2},${hy - hr * 1.05} Q${cx + hr * 0.95},${hy - hr * 0.8} ${cx + hr * 0.9},${hy + hr * 0.1} Q${cx + hr * 0.5},${hy - hr * 0.6} ${cx - hr * 0.1},${hy - hr * 0.62} Q${cx - hr * 0.6},${hy - hr * 0.5} ${cx - hr * 0.9},${hy + hr * 0.1} Z" fill="${hc}"/>
    ${[-1, 1].map((sd) => `<ellipse cx="${cx + sd * hr * 0.33 + look * ew}" cy="${hy + hr * 0.02}" rx="${ew * 0.7}" ry="${ew * 0.55}" fill="#1a120c"/>`).join('')}
    <path d="M${cx - hr * 0.18},${hy + hr * 0.52} Q${cx},${hy + hr * 0.62} ${cx + hr * 0.18},${hy + hr * 0.52}" stroke="#a03a3a" stroke-width="${Math.max(1, hr * 0.1)}" fill="none" stroke-linecap="round"/>
  </g>`;
}
// стена, сплошь увешанная портретами
function portraitWall(x0, y0, x1, y1, cell = 150, look = 0, seed = 0) {
  let o = '', i = seed, row = 0;
  for (let y = y0; y < y1; y += cell * 1.2, row++) {
    for (let x = x0 + (row % 2) * cell * 0.3; x < x1; x += cell) {
      const w = cell * (0.62 + ((i * 37) % 10) / 50), h = cell * (0.78 + ((i * 53) % 10) / 60);
      o += portrait(x + (cell - w) / 2, y + (cell * 1.2 - h) / 2, w, h, i, look);
      i++;
    }
  }
  return o;
}
function chandelier(x, y, s, on = 1) {
  let arms = '';
  for (let i = 0; i < 7; i++) { const a = -Math.PI + i * Math.PI / 6, ax = x + Math.cos(a) * 130 * s, ay = y + 40 * s + Math.abs(Math.sin(a)) * 20 * s; arms += `<path d="M${x},${y + 60 * s} Q${(x + ax) / 2},${y + 110 * s} ${ax},${ay}" stroke="#c8a24a" stroke-width="${6 * s}" fill="none"/><rect x="${ax - 5 * s}" y="${ay - 30 * s}" width="${10 * s}" height="${30 * s}" fill="#f6eedc"/><ellipse cx="${ax}" cy="${ay - 38 * s}" rx="${6 * s}" ry="${11 * s}" fill="#ffe2a0"/>${glow(ax, ay - 38 * s, 60 * s, '#ffd27a', 0.7 * on)}`; }
  return `<line x1="${x}" y1="-20" x2="${x}" y2="${y}" stroke="#2a2214" stroke-width="${5 * s}"/>${glow(x, y + 40 * s, 420 * s, '#ffcf80', 0.35 * on)}<path d="M${x - 20 * s},${y} L${x + 20 * s},${y} L${x + 10 * s},${y + 90 * s} L${x - 10 * s},${y + 90 * s} Z" fill="${V('#c8a24a', 0.3, 0.3)}"/>${arms}${[...Array(9)].map((_, i) => `<path d="M${x - 110 * s + i * 27 * s},${y + 70 * s} l${4 * s},${30 * s} l${-4 * s},${10 * s} l${-4 * s},${-10 * s} Z" fill="#fff6e0" opacity="0.8"/>`).join('')}`;
}
function lectern(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#soft)">
    <path d="M-230,0 L-200,-360 L200,-360 L230,0 Z" fill="${V('#5a2e1a', 0.2, 0.4)}"/>
    <rect x="-250" y="-400" width="500" height="50" rx="10" fill="${V('#6a3a22', 0.3, 0.3)}"/>
    <rect x="-150" y="-300" width="300" height="230" rx="14" fill="none" stroke="#c8a24a" stroke-width="8"/>
    <circle cx="0" cy="-185" r="55" fill="none" stroke="#c8a24a" stroke-width="7"/><path d="M-30,-185 L30,-185 M0,-215 L0,-155" stroke="#c8a24a" stroke-width="6"/>
  </g>`;
}
function gavel(x, y, s, rot = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" filter="url(#soft)">
    <rect x="-8" y="-10" width="16" height="190" rx="7" fill="${V('#6a3a1e', 0.3, 0.3)}"/>
    <rect x="-70" y="-50" width="140" height="56" rx="16" fill="${V('#5a2e16', 0.35, 0.35)}"/><rect x="-74" y="-44" width="14" height="44" rx="5" fill="#c8a24a"/><rect x="60" y="-44" width="14" height="44" rx="5" fill="#c8a24a"/>
  </g>`;
}
function easel(x, y, s, i, look = 0) {
  return `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#soft)"><path d="M0,-560 L-150,240 M0,-560 L150,240 M0,-500 L0,240" stroke="${V('#5a3a20', 0.2, 0.3)}" stroke-width="18" stroke-linecap="round"/><rect x="-190" y="60" width="380" height="20" fill="#4a3018"/>${portrait(-160, -420, 320, 440, i, look)}</g>`;
}
function bidPaddle(x, y, s, num, rot = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" filter="url(#soft)"><rect x="-14" y="40" width="28" height="200" rx="10" fill="${V('#6a4426', 0.3, 0.3)}"/><ellipse cx="0" cy="-60" rx="120" ry="130" fill="${V('#f4efe4', 0.1, 0.2)}" stroke="#c8a24a" stroke-width="8"/><text x="0" y="-20" font-family="'Playfair Display', Georgia, serif" font-weight="900" font-size="120" fill="#1a1a1e" text-anchor="middle">${num}</text></g>`;
}
// крупная рука (для ракурсов на предметы)
function bigHand(x, y, s, rot = 0, sleeve = '#26282f', glove = '#141416') {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" filter="url(#soft)">
    <path d="M-420,-70 L-120,-80 L-120,80 L-420,70 Z" fill="${V(sleeve, 0.2, 0.3)}"/><rect x="-140" y="-74" width="34" height="148" rx="6" fill="#f1ece2"/>
    <path d="M-110,-70 Q20,-90 90,-60 Q130,-40 120,-10 L40,0 Q60,40 30,70 L-110,70 Z" fill="${V(glove, 0.3, 0.3)}"/>
    ${[0, 1, 2, 3].map((i) => `<rect x="20" y="${-58 + i * 30}" width="${120 - i * 8}" height="30" rx="15" fill="${shade(glove, 0.12)}"/>`).join('')}
    <path d="M-60,-40 Q0,-50 60,-40" stroke="#3a3a40" stroke-width="3" fill="none"/></g>`;
}
function rotaryPhone(x, y, s, lift = 0, ring = 0) {
  const ringArcs = ring ? [1, 2].map((k) => `<path d="M${-170 - k * 40},${-170 - k * 30} q-30,60 0,120 M${170 + k * 40},${-170 - k * 30} q30,60 0,120" stroke="#ffe2a0" stroke-width="10" fill="none" stroke-linecap="round" opacity="${ring * (0.9 - k * 0.3)}"/>`).join('') : '';
  return `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#soft)">${ringArcs}
    <path d="M-200,0 L-150,-170 L150,-170 L200,0 Z" fill="${V('#e6dac0', 0.15, 0.3)}"/>
    <circle cx="0" cy="-90" r="78" fill="#2a2420"/><circle cx="0" cy="-90" r="26" fill="#1a1a1c"/>${[...Array(10)].map((_, i) => { const a = -2.2 + i * 0.52; return `<circle cx="${Math.cos(a) * 55}" cy="${-90 + Math.sin(a) * 55}" r="11" fill="#e8e0cc"/>`; }).join('')}
    <g transform="translate(0 ${-lift * 130}) rotate(${-lift * 8})"><path d="M-210,-200 Q-210,-250 -160,-245 L160,-245 Q210,-250 210,-200 L170,-180 L-170,-180 Z" fill="${V('#ece0c6', 0.2, 0.3)}"/><ellipse cx="-180" cy="-205" rx="48" ry="30" fill="#d8caa8"/><ellipse cx="180" cy="-205" rx="48" ry="30" fill="#d8caa8"/></g>
    ${lift > 0 ? `<path d="M190,-20 Q${260 + lift * 40},${60 - lift * 120} 200,${-200 - lift * 130}" stroke="#d8caa8" stroke-width="8" fill="none"/>` : ''}
  </g>`;
}
// фреска: небо, облака, драпированная фигура, облупившаяся штукатурка и трещины
function fresco(x, y, w, h, seed = 3, peel = 1) {
  reseed(seed);
  let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${grad([[0, '#9fb6b8'], [0.6, '#c8c8ae'], [1, '#d8c49c']])}"/>`;
  for (let i = 0; i < 6; i++) { const cx = x + rnd() * w, cy = y + h * (0.2 + rnd() * 0.5), r = w * (0.08 + rnd() * 0.08); o += `<ellipse cx="${cx}" cy="${cy}" rx="${r * 1.6}" ry="${r * 0.7}" fill="#f0ece0" opacity="0.6"/><ellipse cx="${cx + r * 0.6}" cy="${cy - r * 0.3}" rx="${r}" ry="${r * 0.6}" fill="#f6f2e6" opacity="0.55"/>`; }
  const fx = x + w * (0.3 + rnd() * 0.4), fy = y + h * 0.45, fs = w * 0.0011;
  o += `<g opacity="0.55"><path d="M${fx - 120 * fs},${fy + 160 * fs} Q${fx - 60 * fs},${fy - 40 * fs} ${fx},${fy - 60 * fs} Q${fx + 90 * fs},${fy - 20 * fs} ${fx + 160 * fs},${fy + 120 * fs} Q${fx + 20 * fs},${fy + 80 * fs} ${fx - 120 * fs},${fy + 160 * fs} Z" fill="#b86a5a"/><circle cx="${fx}" cy="${fy - 100 * fs}" r="${38 * fs}" fill="#e8c0a0"/><path d="M${fx - 40 * fs},${fy - 110 * fs} Q${fx},${fy - 160 * fs} ${fx + 40 * fs},${fy - 110 * fs}" fill="#8a5a2a"/><path d="M${fx + 30 * fs},${fy - 40 * fs} Q${fx + 140 * fs},${fy - 140 * fs} ${fx + 220 * fs},${fy - 90 * fs}" stroke="#6a8a9a" stroke-width="${18 * fs}" fill="none" stroke-linecap="round"/></g>`;
  for (let i = 0; i < 7 * peel; i++) { const px = x + rnd() * w, py = y + rnd() * h, r = w * (0.03 + rnd() * 0.06); o += `<path d="M${px - r},${py} Q${px - r * 0.6},${py - r * 0.9} ${px + r * 0.2},${py - r * 0.7} Q${px + r * 1.2},${py - r * 0.5} ${px + r},${py + r * 0.3} Q${px + r * 0.3},${py + r} ${px - r * 0.5},${py + r * 0.6} Z" fill="#ddd2bc" stroke="#a89878" stroke-width="2" opacity="0.92"/>`; }
  for (let i = 0; i < 4; i++) { let px = x + rnd() * w, py = y + rnd() * h * 0.4, d = `M${px},${py}`; for (let k = 0; k < 5; k++) { px += (rnd() - 0.5) * w * 0.12; py += h * 0.08; d += ` L${px},${py}`; } o += `<path d="${d}" stroke="#6a5a48" stroke-width="2.5" fill="none" opacity="0.6"/>`; }
  return o;
}
function bigDoor(x, y, w, h, open = 0, light = 1) {
  const g = w * 0.5 * open;
  return `<g filter="url(#soft)">
    <rect x="${x - 26}" y="${y - 40}" width="${w + 52}" height="${h + 40}" fill="${V('#6a6450', 0.15, 0.35)}"/><path d="M${x - 40},${y - 40} L${x + w + 40},${y - 40} L${x + w + 20},${y - 80} L${x - 20},${y - 80} Z" fill="#7a735c"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${grad([[0, '#fff2cc'], [1, '#ffd890']])}" opacity="${open > 0 ? 1 : 0}"/>
    ${open > 0 ? glow(x + w / 2, y + h * 0.6, w * 1.3 * open + 40, '#ffe0a0', 0.5) : ''}
    ${[0, 1].map((sd) => { const dx = sd ? x + w / 2 + g : x; return `<g><rect x="${dx}" y="${y}" width="${w / 2 - (sd ? 0 : g)}" height="${h}" fill="${V('#4a2e1c', 0.15, 0.35)}" stroke="#2a180e" stroke-width="4"/><rect x="${dx + 20}" y="${y + 30}" width="${Math.max(0, w / 2 - 40 - (sd ? 0 : g))}" height="${h * 0.38}" rx="6" fill="none" stroke="#2e1a0e" stroke-width="6"/><rect x="${dx + 20}" y="${y + h * 0.5}" width="${Math.max(0, w / 2 - 40 - (sd ? 0 : g))}" height="${h * 0.42}" rx="6" fill="none" stroke="#2e1a0e" stroke-width="6"/></g>`; }).join('')}
    <circle cx="${x + w / 2 - 22 - g}" cy="${y + h * 0.48}" r="11" fill="${R('#d8b04a', 0.4, 0.3)}"/><circle cx="${x + w / 2 + 22 + g}" cy="${y + h * 0.48}" r="11" fill="${R('#d8b04a', 0.4, 0.3)}"/>
    <rect x="${x + 6}" y="${y + h - 6}" width="${w - 12}" height="8" fill="#fff0c0" opacity="${light}"/>${glow(x + w / 2, y + h + 10, w * 0.7, '#ffdca0', 0.55 * light)}
  </g>`;
}
function statue(x, y, s, o = {}) {
  const plinth = `<rect x="${x - 150 * s}" y="${y}" width="${300 * s}" height="${260 * s}" fill="${V('#d6d0c2', 0.15, 0.35)}"/><rect x="${x - 170 * s}" y="${y - 20 * s}" width="${340 * s}" height="${36 * s}" fill="#e4dfd2"/><rect x="${x - 170 * s}" y="${y + 240 * s}" width="${340 * s}" height="${36 * s}" fill="#c8c2b4"/>`;
  const fig = person(x, y - 16 * s, s, { shirt: '#e6e1d5', robe: '#e2ddd0', skin: '#efeadf', hair: '#ddd8cb', iris: '#cfcabd', beard: false, closed: true, longHair: true, frown: 0, arms: o.arms || 'hold', look: 0, ...o });
  return plinth + `<g style="filter:saturate(0.2)">${fig}</g>`;
}
function gear(x, y, r, rot = 0, c = '#c8a04a') {
  let teeth = '';
  for (let i = 0; i < 12; i++) teeth += `<rect x="${-r * 0.12}" y="${-r * 1.22}" width="${r * 0.24}" height="${r * 0.32}" rx="${r * 0.04}" fill="${c}" transform="rotate(${i * 30})"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${rot})">${teeth}<circle r="${r}" fill="${R(c, 0.35, 0.3)}"/><circle r="${r * 0.62}" fill="none" stroke="${shade(c, -0.3)}" stroke-width="${r * 0.08}"/>${[0, 1, 2, 3].map((i) => `<rect x="${-r * 0.06}" y="${-r * 0.6}" width="${r * 0.12}" height="${r * 1.2}" fill="${shade(c, -0.15)}" transform="rotate(${i * 45})"/>`).join('')}<circle r="${r * 0.2}" fill="${shade(c, -0.4)}"/></g>`;
}
function rain(t, n = 70, op = 0.35) {
  reseed(77);
  let o = '';
  for (let i = 0; i < n; i++) { const x = rnd() * 1180 - 50, sp = 1400 + rnd() * 600, y = ((rnd() * 2200 + t * sp) % 2200) - 200; o += `<line x1="${x}" y1="${y}" x2="${x - 14}" y2="${y + 70}" stroke="#cfd8e8" stroke-width="2.5" opacity="${op * (0.5 + rnd() * 0.5)}"/>`; }
  return o;
}
function lightBeam(x0, x1, y0, w0, x2, x3, y1, op = 0.18, c = '#ffe8b8') {
  return `<path d="M${x0},${y0} L${x1},${y0} L${x3},${y1} L${x2},${y1} Z" fill="${grad([[0, c, op], [1, c, 0]])}"/>`;
}
function checkerFloor(y0, c1 = '#d8d2c2', c2 = '#3a3a36', rows = 9) {
  let o = `<rect x="0" y="${y0}" width="1080" height="${1920 - y0}" fill="${c1}"/>`;
  const vx = 540, vy = y0 - 500;
  for (let r = 0; r < rows; r++) {
    const ya = y0 + (1920 - y0) * Math.pow(r / rows, 1.6), yb = y0 + (1920 - y0) * Math.pow((r + 1) / rows, 1.6);
    for (let c = -8; c < 8; c++) {
      if ((r + c) % 2 === 0) continue;
      const k = (yy) => (yy - vy) / (y0 - vy);
      const xa = (cx) => vx + (cx * 160) * k(ya), xb = (cx) => vx + (cx * 160) * k(yb);
      o += `<path d="M${xa(c)},${ya} L${xa(c + 1)},${ya} L${xb(c + 1)},${yb} L${xb(c)},${yb} Z" fill="${c2}"/>`;
    }
  }
  return o;
}
function column(x, y0, y1, w, c = '#d6cfbe') {
  return `<rect x="${x - w / 2}" y="${y0}" width="${w}" height="${y1 - y0}" fill="${grad([[0, shade(c, -0.25)], [0.35, shade(c, 0.12)], [1, shade(c, -0.35)]], false)}"/><rect x="${x - w * 0.62}" y="${y0 - 40}" width="${w * 1.24}" height="44" fill="${shade(c, 0.05)}"/><rect x="${x - w * 0.62}" y="${y1 - 10}" width="${w * 1.24}" height="44" fill="${shade(c, -0.15)}"/>` + [0.25, 0.5, 0.75].map((k) => `<line x1="${x - w / 2 + w * k}" y1="${y0}" x2="${x - w / 2 + w * k}" y2="${y1}" stroke="${shade(c, -0.3)}" stroke-width="3" opacity="0.5"/>`).join('');
}
function hallWall(y0 = 0, y1 = 1300, c = '#1c2a24') {
  return `<rect x="0" y="${y0}" width="1080" height="${y1 - y0}" fill="${V(c, 0.12, 0.4)}"/>` + [0, 1, 2, 3].map((i) => `<rect x="${30 + i * 260}" y="${y0 + 120}" width="230" height="${y1 - y0 - 260}" fill="none" stroke="#b8913a" stroke-width="5" opacity="0.5"/>`).join('');
}

const shots = {
  // 1. Хук: аукцион. Крупно Вёрджил на кафедре объявляет «подделка», на мольберте портрет; в зале Билли поднимает табличку, удар молотка
  auction(t, T) {
    const k = ease(t / T), paddle = fade(t, 2.1, 0.5), hit = fade(t, 3.25, 0.18), raise = fade(t, 0.2, 0.6);
    const gRot = lerp(-40, -40 + 70 * hit, 1) - raise * 10;
    return {
      cam: { z: lerp(1.14, 1.0, k), y: lerp(40, 0, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#0e1612'], [1, '#1a1410']])}"/>`,
        hallWall(0, 1450),
        portrait(70, 380, 200, 260, 4), portrait(810, 380, 200, 260, 1),
        chandelier(540, 150, 1.0),
        // ряды зала со зрителями-силуэтами
        `<rect x="0" y="1300" width="1080" height="620" fill="${V('#2a1c12', 0.1, 0.5)}"/>`,
        ...[0, 1, 2, 3, 4, 5].map((i) => crowd(80 + i * 190, 1520, 0.5, '#0a0a08')),
        // Билли в зале поднимает табличку
        `<g opacity="${0.4 + 0.6 * paddle}">${billy(150, 1560, 0.62, { pose: 'sit', arms: paddle > 0.3 ? 'raise' : 'down', look: 0.6, blink: blink(t, 1.1), smile: false })}</g>`,
        paddle > 0.3 ? (() => { const g = geo(150, 1560, 0.62, { ...BILLY, pose: 'sit' }); return bidPaddle(150 + 210 * 0.62 * 0.84, g.sy - 230 * 0.62 - 110, 0.45, 7, 8); })() : '',
        ...[0, 1, 2, 3, 4].map((i) => crowd(170 + i * 200, 1700, 0.62, '#070706')),
        // мольберт с «подделкой»
        easel(250, 950, 0.7, 2),
        `<g opacity="${fade(t, 0.9, 0.3)}" transform="rotate(-12 250 830) translate(0 -40) scale(0.85) translate(37 130)"><rect x="110" y="860" width="280" height="56" rx="6" fill="#7a1e24" opacity="0.9"/><text x="250" y="900" font-family="Georgia, serif" font-weight="700" font-size="30" fill="#f4ead0" text-anchor="middle" letter-spacing="2">ПОДДЕЛКА</text></g>`,
        // Вёрджил крупно
        glow(660, 1150, 560, '#ffd9a0', 0.22),
        virgil(650, 2240, 1.75, { arms: 'point', look: -0.5, frown: lerp(0.15, 0.45, k), blink: blink(t, 0.5), smile: false }),
        (() => { const g = geo(650, 2240, 1.75, VIRGIL); return gavel(650 + 210 * 1.75 * 0.84, g.sy - 40 * 1.75 - 20, 1.0, gRot); })(),
        hit > 0.85 ? glow(930, 1500, 200, '#fff2c8', 0.6 * (1 - (t - D - 3.43) * 2)) : '',
        lectern(650, 1920, 1.05),
        grade('#ffb060', 0.22),
        topShade(720, 0.6),
      ],
    };
  },

  // 2. Ночь, задний двор аукционного дома: Билли передаёт свёрток с картиной, Вёрджил прижимает её перчатками и оглядывается
  backyard(t, T) {
    const k = ease(t / T), pass = io((t - D - 0.8) / 1.6), glance = io((t - D - 2.6) / 0.6);
    const px = lerp(720, 470, pass);
    return {
      cam: { z: lerp(1.0, 1.08, k), x: lerp(20, -20, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#060812'], [1, '#141a2a']])}"/>`,
        // кирпичная стена
        `<rect x="0" y="200" width="1080" height="1250" fill="${V('#3a2a26', 0.05, 0.45)}"/>`,
        ...[...Array(26)].map((_, r) => [...Array(12)].map((_, c) => `<rect x="${c * 96 - (r % 2) * 48}" y="${210 + r * 48}" width="90" height="42" fill="#4a322a" opacity="${0.35 + ((r * 7 + c * 3) % 5) * 0.06}"/>`).join('')),
        // служебная дверь со светом
        `<rect x="60" y="640" width="260" height="810" fill="${grad([[0, '#ffe2a8'], [1, '#c88a40']])}"/>`, glow(190, 1100, 420, '#ffd08a', 0.45),
        `<rect x="50" y="630" width="280" height="830" fill="none" stroke="#1a1410" stroke-width="20"/>`,
        // фонарь
        `<rect x="900" y="420" width="16" height="1040" fill="#14161a"/><path d="M868,420 L948,420 L938,340 L878,340 Z" fill="#1e2228"/>`, glow(908, 390, 420, '#ffd88a', 0.6), `<rect x="882" y="350" width="52" height="64" fill="#ffe8b0"/>`,
        // мокрая брусчатка
        `<rect x="0" y="1450" width="1080" height="470" fill="${V('#1e222c', 0.12, 0.4)}"/>`,
        ...[...Array(7)].map((_, r) => [...Array(10)].map((_, c) => `<ellipse cx="${c * 120 + (r % 2) * 60}" cy="${1480 + r * 66}" rx="54" ry="22" fill="#2a303c" opacity="0.7"/>`).join('')),
        `<ellipse cx="908" cy="1640" rx="110" ry="260" fill="#ffd88a" opacity="0.1"/>`, `<ellipse cx="190" cy="1600" rx="200" ry="200" fill="#ffd08a" opacity="0.1"/>`,
        shadow(360, 1640, 170, 0.45), shadow(760, 1640, 170, 0.45),
        virgil(360, 1640, 1.0, { arms: 'hold', look: lerp(0.7, -0.9, glance), frown: 0.5, blink: blink(t, 0.7) }),
        billy(760, 1640, 1.0, { arms: 'hold', look: -0.7, blink: blink(t, 2.1) }),
        // свёрток: обёрточная бумага, бечёвка
        `<g transform="translate(${px} ${lerp(1320, 1335, pass)}) rotate(${lerp(6, -4, pass)}) scale(0.8)" filter="url(#soft)"><rect x="-150" y="-110" width="300" height="220" rx="6" fill="${V('#b8946a', 0.2, 0.3)}"/><path d="M-150,0 L150,0 M0,-110 L0,110" stroke="#6a4a2a" stroke-width="7"/><path d="M-20,-10 q-30,-30 0,-20 M20,-10 q30,-30 0,-20" stroke="#6a4a2a" stroke-width="6" fill="none"/></g>`,
        grade('#6080c0', 0.18),
        topShade(700, 0.6),
      ],
    };
  },

  // 3. Потайная комната: стены от пола до потолка в женских портретах, Вёрджил в кресле посередине; камера отъезжает
  vault(t, T) {
    const k = ease(t / T);
    return {
      cam: { z: lerp(1.55, 1.0, k), y: lerp(-330, 0, k) },
      els: [
        `<rect width="1080" height="1920" fill="#1a120c"/>`,
        portraitWall(-120, 120, 1200, 1420, 175, 0, 0),
        glow(540, 1150, 720, '#ffcf80', 0.32),
        // пол-ковёр
        `<rect x="0" y="1420" width="1080" height="500" fill="${V('#4a1e1a', 0.12, 0.5)}"/><ellipse cx="540" cy="1640" rx="460" ry="120" fill="#6a2a22" opacity="0.6"/><ellipse cx="540" cy="1640" rx="400" ry="96" fill="none" stroke="#c8a24a" stroke-width="5" opacity="0.6"/>`,
        // кресло: спинка, подлокотники, ножки
        `<g filter="url(#soft)"><path d="M370,1090 Q370,930 540,920 Q710,930 710,1090 L710,1420 L370,1420 Z" fill="${V('#6a1e1e', 0.25, 0.4)}"/><rect x="330" y="1300" width="420" height="170" rx="30" fill="${V('#5a1a1a', 0.2, 0.4)}"/><rect x="310" y="1180" width="90" height="270" rx="40" fill="${V('#6a2020', 0.25, 0.4)}"/><rect x="680" y="1180" width="90" height="270" rx="40" fill="${V('#6a2020', 0.25, 0.4)}"/>${[350, 730].map((x) => `<rect x="${x - 12}" y="1460" width="24" height="80" fill="#2a160e"/>`).join('')}</g>`,
        shadow(540, 1690, 240, 0.4),
        virgil(540, 1360, 1.0, { pose: 'sit', sitLegs: true, shin: 200, arms: 'table', look: lerp(-0.3, 0.3, wave(t, 0.12)), lookUp: 0.6, frown: -0.1, blink: blink(t, 0.3) }),
        `<rect x="300" y="1190" width="110" height="60" rx="28" fill="${V('#6a2020', 0.25, 0.4)}"/><rect x="670" y="1190" width="110" height="60" rx="28" fill="${V('#6a2020', 0.25, 0.4)}"/>`,
        grade('#ffa050', 0.25),
        topShade(760, 0.55),
      ],
    };
  },

  // 4. Крупно звонит старый телефон, рука в перчатке снимает трубку → растворение: дождь у ворот виллы, Вёрджил под зонтом, никого
  gate(t, T) {
    const tt = t - D, lift = io((tt - 0.7) / 0.6), sw = io((tt - 1.9) / 0.7), k = ease(t / T);
    const ring = lift < 0.1 ? 0.5 + 0.5 * wave(t, 3) : 0;
    const A = `<g opacity="${1 - sw}">
      <rect width="1080" height="1920" fill="${grad([[0, '#1a120c'], [1, '#3a2818']])}"/>
      <rect x="0" y="0" width="1080" height="1100" fill="${V('#2a3a30', 0.08, 0.4)}"/>${portrait(640, 260, 300, 380, 5)}
      ${glow(260, 700, 380, '#ffd08a', 0.45)}<path d="M200,560 L320,560 L360,720 L160,720 Z" fill="${V('#2a5a3a', 0.3, 0.3)}"/><rect x="250" y="720" width="20" height="300" fill="#c8a24a"/>
      <rect x="0" y="1100" width="1080" height="820" fill="${V('#4a2c18', 0.2, 0.45)}"/><rect x="0" y="1100" width="1080" height="12" fill="#8a5a30"/>
      ${rotaryPhone(560, 1420, 1.35, lift, ring)}
      ${bigHand(lerp(-260, 470, io(tt / 0.7)) - lift * 40, 1160 - lift * 175, 1.0, -8)}
      <g transform="translate(860 1560) rotate(8)"><rect x="-110" y="-70" width="220" height="140" fill="#f4eedc"/><text x="0" y="-20" font-family="Georgia, serif" font-size="22" fill="#3a2a1a" text-anchor="middle">CATALOGUE</text>${[0, 1, 2].map((i) => `<rect x="-80" y="${0 + i * 20}" width="${160 - i * 30}" height="5" fill="#6a5a4a" opacity="0.5"/>`).join('')}</g>
    </g>`;
    const B = `<g opacity="${sw}">
      <rect width="1080" height="1920" fill="${grad([[0, '#5a6470'], [0.5, '#8a929a'], [1, '#4a5058']])}"/>
      <path d="M140,1180 L140,560 L540,420 L940,560 L940,1180 Z" fill="${V('#b8a888', 0.1, 0.35)}"/>
      ${[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => `<rect x="${200 + c * 190}" y="${640 + r * 180}" width="110" height="140" fill="#2a2e30"/><rect x="${196 + c * 190}" y="${636 + r * 180}" width="118" height="148" fill="none" stroke="#5a6a4a" stroke-width="10"/>`).join('')).join('')}
      <path d="M100,580 L540,400 L980,580" stroke="#7a6a58" stroke-width="30" fill="none"/>
      ${[60, 1010].map((x) => `<path d="M${x},1200 Q${x - 60},900 ${x},420 Q${x + 60},900 ${x},1200 Z" fill="#1e2a20"/>`).join('')}
      <rect x="0" y="1180" width="1080" height="740" fill="${V('#4a4a44', 0.1, 0.4)}"/>
      <path d="M380,1180 L700,1180 L980,1920 L100,1920 Z" fill="#6a665a" opacity="0.6"/>
      ${shadow(540, 1700, 200, 0.35)}
      ${virgil(540, 1700, 1.05, { arms: 'hold', look: lerp(-0.6, 0.6, wave(t, 0.25)), frown: 0.6, blink: blink(t, 0.9), worried: true })}
      ${(() => { const g = geo(540, 1700, 1.05, VIRGIL), hx = 540 + 40 * 1.05, hy = g.sy + 170 * 1.05, ty = g.headY - g.hr * 2.0; return `<line x1="${hx}" y1="${hy}" x2="${hx}" y2="${ty}" stroke="#1a1a1c" stroke-width="10"/><path d="M${hx - 300},${ty + 80} Q${hx},${ty - 160} ${hx + 300},${ty + 80} Q${hx + 225},${ty + 50} ${hx + 150},${ty + 80} Q${hx + 75},${ty + 50} ${hx},${ty + 80} Q${hx - 75},${ty + 50} ${hx - 150},${ty + 80} Q${hx - 225},${ty + 50} ${hx - 300},${ty + 80} Z" fill="${V('#16161a', 0.25, 0.3)}"/>`; })()}
      <!-- кованые ворота на переднем плане по краям -->
      ${[[0, 300], [780, 1080]].map(([a, b]) => `<rect x="${a}" y="900" width="${b - a}" height="14" fill="#14161a"/><rect x="${a}" y="1500" width="${b - a}" height="14" fill="#14161a"/>` + [...Array(6)].map((_, i) => `<rect x="${a + 20 + i * 50}" y="840" width="12" height="1080" fill="#14161a"/><path d="M${a + 26 + i * 50},840 l-14,-40 l14,-20 l14,20 Z" fill="#14161a"/>`).join('') + `<path d="M${a + 40},1000 q60,-60 120,0 q60,60 120,0" stroke="#14161a" stroke-width="10" fill="none"/>`).join('')}
      ${[300, 780].map((x) => `<rect x="${x - 50}" y="760" width="100" height="1160" fill="${V('#9a9282', 0.15, 0.35)}"/><rect x="${x - 64}" y="730" width="128" height="40" fill="#b0a898"/>`).join('')}
      ${rain(t, 90, 0.4)}
    </g>`;
    return {
      cam: { z: lerp(1.02, 1.1, k), y: lerp(0, 30, k) },
      els: [A, B, grade(sw > 0.5 ? '#6a8ab0' : '#ffb060', 0.2), topShade(720, 0.55)],
    };
  },

  // 5. Коридор виллы с облезлыми фресками: Вёрджил говорит в запертую дверь, под ней полоска света, по ней скользит тень
  door(t, T) {
    const k = ease(t / T), sh = clamp((t - D - 2.4) / 1.6);
    return {
      cam: { z: lerp(1.0, 1.1, k), x: lerp(-20, 30, k) },
      els: [
        `<rect width="1080" height="1920" fill="#2a2e2a"/>`,
        fresco(0, 160, 1080, 1260, 5, 1.4),
        `<rect x="0" y="1300" width="1080" height="130" fill="${V('#6a6450', 0.15, 0.4)}"/>`,
        bigDoor(600, 560, 400, 860, 0, 1),
        // тень под дверью
        `<rect x="${lerp(620, 920, sh)}" y="1414" width="80" height="12" fill="#2a1a10" opacity="${Math.sin(sh * Math.PI) * 0.9}"/>`,
        `<rect x="0" y="1430" width="1080" height="490" fill="${V('#5a4a38', 0.12, 0.45)}"/>`, ...[0, 1, 2, 3, 4, 5].map((i) => `<line x1="0" y1="${1460 + i * 80}" x2="1080" y2="${1460 + i * 80}" stroke="#3a2e22" stroke-width="3"/>`),
        `<ellipse cx="800" cy="1460" rx="260" ry="40" fill="#ffdca0" opacity="0.22"/>`,
        shadow(380, 1690, 170, 0.4),
        virgil(380, 1690, 1.05, { arms: 'point', look: 0.9, frown: 0.2, blink: blink(t, 1.4), nod: 1.5 }),
        // бра
        glow(120, 760, 200, '#ffd08a', 0.6), `<path d="M100,780 L140,780 L150,730 L90,730 Z" fill="#c8a24a"/>`,
        grade('#90a890', 0.2),
        topShade(720, 0.6),
      ],
    };
  },

  // 6. Зал со статуями, вид из-за статуи: Вёрджил прячется и выглядывает, через зал проходит Клэр
  statue(t, T) {
    const k = ease(t / T), walk = io((t - D - 0.6) / (T - 1.0)), peek = io((t - D - 1.8) / 0.8);
    const cx = lerp(980, 640, walk);
    return {
      cam: { z: lerp(1.05, 1.15, k), x: lerp(0, 40, k) },
      els: [
        `<rect width="1080" height="1920" fill="#3a3c36"/>`,
        `<rect x="0" y="0" width="1080" height="1200" fill="${V('#8a8a78', 0.1, 0.4)}"/>`,
        // высокие окна, лучи
        ...[680, 920].map((x) => `<rect x="${x - 80}" y="240" width="160" height="700" rx="80" fill="${grad([[0, '#e8eee8'], [1, '#b8c4bc']])}"/><rect x="${x - 4}" y="240" width="8" height="700" fill="#5a5a50"/>`),
        lightBeam(600, 1000, 300, 0, 200, 900, 1500, 0.2),
        fresco(40, 260, 440, 560, 9, 1.2),
        checkerFloor(1200, '#cfc8b6', '#4a4a44', 9),
        statue(820, 1020, 0.45, { arms: 'raise' }),
        // Клэр проходит вдали
        shadow(cx, 1330, 70, 0.3),
        claire(cx, 1330, 0.5, { arms: 'down', look: -0.5, step: wave(t, 1.2), blink: blink(t, 0.4) }),
        // Вёрджил выглядывает из-за статуи
        virgil(lerp(300, 380, peek), 1780, 1.05, { arms: 'hold', look: 0.9, lean: lerp(0, 6, peek), frown: 0.1, blink: blink(t, 2.0), worried: true }),
        statue(170, 1640, 1.2, { arms: 'hold' }),
        grade('#a0b0a0', 0.2),
        topShade(720, 0.6),
      ],
    };
  },

  // 7. Медленный проезд по тёмному коридору: ряд запертых дверей, свет в замочных скважинах, на полу латунная шестерёнка; бирка kinoplot.film на ящике
  corridor(t, T) {
    const k = ease(t / T), vx = 540, vy = 860;
    const sideDoor = (side, d) => {
      const z = 1 / (1 + d), x0 = vx + side * 540 * z * 1.4, x1 = vx + side * 540 * (1 / (1 + d + 0.55)) * 1.4;
      const ya = vy - 620 * z, yb = vy + 560 * z, yc = vy - 620 / (1 + d + 0.55), yd = vy + 560 / (1 + d + 0.55);
      const kx = lerp(x0, x1, 0.75), ky = lerp((ya + yb) / 2, (yc + yd) / 2, 0.75);
      return `<path d="M${x0},${ya} L${x1},${yc} L${x1},${yd} L${x0},${yb} Z" fill="${V('#3a2416', 0.15, 0.4)}" stroke="#1a0e08" stroke-width="${6 * z + 2}"/>${glow(kx, ky + 20 * z, 60 * z + 10, '#ffd890', 0.9)}<ellipse cx="${kx}" cy="${ky}" rx="${8 * z + 2}" ry="${12 * z + 3}" fill="#ffe8b0"/><path d="M${kx - 4 * z - 1},${ky + 6 * z} L${kx + 4 * z + 1},${ky + 6 * z} L${kx + 2 * z},${ky + 26 * z + 4} L${kx - 2 * z},${ky + 26 * z + 4} Z" fill="#ffe8b0"/>`;
    };
    return {
      cam: { z: lerp(1.0, 1.3, k), y: lerp(0, -40, k) },
      els: [
        `<rect width="1080" height="1920" fill="#0e0c0a"/>`,
        // стены, потолок, пол в перспективе
        `<path d="M0,0 L${vx - 90},${vy - 110} L${vx - 90},${vy + 100} L0,1920 Z" fill="${grad([[0, '#2a2a22'], [1, '#14140f']], false)}"/>`,
        `<path d="M1080,0 L${vx + 90},${vy - 110} L${vx + 90},${vy + 100} L1080,1920 Z" fill="${grad([[0, '#14140f'], [1, '#2a2a22']], false)}"/>`,
        `<path d="M0,1920 L${vx - 90},${vy + 100} L${vx + 90},${vy + 100} L1080,1920 Z" fill="${grad([[0, '#1a140e'], [1, '#3a2a1c']])}"/>`,
        ...[...Array(9)].map((_, i) => `<line x1="${vx - 90 + i * 22.5}" y1="${vy + 100}" x2="${-300 + i * 210}" y2="1920" stroke="#120c08" stroke-width="3"/>`),
        `<rect x="${vx - 90}" y="${vy - 110}" width="180" height="210" fill="${grad([[0, '#2a2416'], [1, '#5a4a2a']])}"/>`, glow(vx, vy, 160, '#ffd890', 0.35),
        ...[2.2, 1.2, 0.45].flatMap((d) => [sideDoor(-1, d), sideDoor(1, d)]),
        // ящик с биркой
        `<g transform="translate(860 1640) rotate(-4)" filter="url(#soft)"><rect x="-170" y="-150" width="340" height="230" fill="${V('#7a5a34', 0.2, 0.35)}"/>${[0, 1, 2].map((i) => `<rect x="-170" y="${-140 + i * 76}" width="340" height="6" fill="#4a3018"/>`).join('')}<g transform="translate(-60 -70) rotate(8)"><rect x="-80" y="-34" width="160" height="68" rx="6" fill="#efe6d0"/><circle cx="-62" cy="0" r="7" fill="#7a5a34"/><text x="10" y="8" font-family="Georgia, serif" font-size="20" fill="#3a2a1a" text-anchor="middle" opacity="0.8">kinoplot.film</text></g></g>`,
        // шестерёнка блестит на полу
        glow(400, 1560, 180, '#ffd27a', 0.35 + 0.25 * fade(t, 4.2, 0.4)),
        `<g transform="translate(400 1560) scale(1 0.45)">${gear(0, 0, 70, t * 6)}</g>`,
        grade('#ffb060', 0.15),
        topShade(760, 0.5),
      ],
    };
  },

  // 8. Нижний ракурс: потолок с фресками и лучи света → растворение: пустой аукционный зал, ряды стульев, одинокий молоток
  frescoes(t, T) {
    const tt = t - D, sw = io((tt - 1.6) / 0.8), k = ease(t / T);
    const A = `<g opacity="${1 - sw}" transform="translate(0 ${lerp(0, -60, k)})">
      <rect width="1080" height="1920" fill="#2a2a24"/>
      ${fresco(-40, 80, 1160, 1500, 12, 1.0)}
      <ellipse cx="540" cy="830" rx="560" ry="740" fill="none" stroke="${V('#c8a24a', 0.35, 0.35)}" stroke-width="60"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i * Math.PI / 4; return `<circle cx="${540 + Math.cos(a) * 560}" cy="${830 + Math.sin(a) * 740}" r="26" fill="#e8c870"/>`; }).join('')}
      ${lightBeam(-100, 160, -50, 0, 300, 900, 1900, 0.28)}
    </g>`;
    const B = `<g opacity="${sw}">
      <rect width="1080" height="1920" fill="${grad([[0, '#0e1612'], [1, '#1a1410']])}"/>
      ${hallWall(0, 1250)}
      ${portrait(100, 420, 200, 260, 6)}${portrait(780, 420, 200, 260, 3)}
      ${lightBeam(470, 610, 0, 0, 330, 750, 1300, 0.3)}
      ${lectern(540, 1300, 0.8)}${gavel(540, 940, 0.8, 80)}
      <rect x="0" y="1250" width="1080" height="670" fill="${V('#3a2416', 0.1, 0.5)}"/>
      ${[0, 1, 2].map((r) => [...Array(6 + r)].map((_, c) => { const s = 0.7 + r * 0.25, x = 540 + (c - (5 + r) / 2) * 170 * s, y = 1420 + r * 200; return `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#soft)"><rect x="-50" y="-120" width="100" height="90" rx="10" fill="${V('#8a1e22', 0.25, 0.3)}"/><rect x="-55" y="-130" width="110" height="14" rx="6" fill="#c8a24a"/><rect x="-56" y="-34" width="112" height="22" rx="6" fill="${V('#8a1e22', 0.25, 0.3)}"/><rect x="-50" y="-12" width="8" height="70" fill="#c8a24a"/><rect x="42" y="-12" width="8" height="70" fill="#c8a24a"/></g>`; }).join('')).join('')}
    </g>`;
    return {
      cam: { z: lerp(1.0, 1.08, k) },
      els: [A, B, grade('#ffb060', 0.18), topShade(700, 0.55)],
    };
  },

  // 9. Вёрджил в центре зала виллы, камера облетает (параллакс колонн); за спиной приоткрывается дверь, полоса света — он не замечает
  circle(t, T) {
    const k = ease(t / T), open = io((t - D - 2.0) / 2.0), orbit = lerp(-1, 1, k);
    return {
      cam: { z: lerp(1.0, 1.12, k) },
      els: [
        `<rect width="1080" height="1920" fill="#22241e"/>`,
        `<rect x="0" y="0" width="1080" height="1250" fill="${V('#5a5c4c', 0.1, 0.45)}"/>`,
        `<g transform="translate(${orbit * -60} 0)">${fresco(-80, 240, 560, 700, 21, 1.3)}${bigDoor(560, 520, 330, 730, open * 0.5, 1)}</g>`,
        `<path d="M${725 + orbit * -60},1250 L${560 + orbit * -60},1920 L${900 + orbit * -60},1920 Z" fill="#ffe8b8" opacity="${0.22 * open}"/>`,
        checkerFloor(1250, '#bdb6a2', '#3e3e38', 8),
        `<path d="M${725 + orbit * -60 - 60 * open},1250 L${600 + orbit * -60},1920 L${860 + orbit * -60},1920 L${725 + orbit * -60 + 60 * open},1250 Z" fill="#ffe8b8" opacity="${0.25 * open}"/>`,
        ...[-80, 1160].map((x) => column(x + orbit * -40, 140, 1300, 150)),
        shadow(500, 1720, 200, 0.45),
        virgil(500, 1720, 1.15, { arms: 'down', look: lerp(-0.3, 0.1, k), frown: 0.4, blink: blink(t, 0.8), worried: true }),
        // ближние колонны быстрее (облёт)
        column(-120 + orbit * -260, -100, 2000, 220, '#c8c0ae'),
        grade('#a0a890', 0.2),
        topShade(720, 0.6),
      ],
    };
  },

  // 10. Крупно: рука в перчатке поднимает аукционную табличку, за ней — запертая дверь виллы с полоской света
  paddle(t, T) {
    const k = ease(t / T), up = io((t - D - 0.3) / 1.0);
    return {
      cam: { z: lerp(1.0, 1.08, k) },
      els: [
        `<rect width="1080" height="1920" fill="#14120e"/>`,
        fresco(0, 100, 1080, 1400, 31, 1.0),
        `<rect width="1080" height="1920" fill="#000" opacity="0.35"/>`,
        bigDoor(290, 560, 500, 960, 0, 1),
        `<rect x="0" y="1520" width="1080" height="400" fill="${V('#3a2e22', 0.12, 0.5)}"/>`,
        `<ellipse cx="540" cy="1540" rx="320" ry="40" fill="#ffdca0" opacity="0.25"/>`,
        bidPaddle(lerp(560, 600, up), lerp(1900, 1180, up), 1.25, 13, lerp(10, -4, up)),
        bigHand(lerp(500, 560, up), lerp(2140, 1440, up), 1.15, -80),
        grade('#ffb060', 0.18),
        topShade(700, 0.55),
      ],
    };
  },
};

run(shots);
