// «Бойцовский клуб» (Fight Club, 1999) — 8 сцен в 2D-векторе. Имя плана = set сцены в videos/fight-club/script.json.
// Грязный город конца 90-х: болезненный жёлто-зелёный офисный свет, ржавый кирпич, натриевые фонари, тёмная бирюза ночи, розовое мыло.
// Спойлеры не рисуем: никаких небоскрёбов, бритых голов, чёрных рубашек и «вспышек» Тайлера.
import { run, person, setProportions, V, R, grad, glow, rnd, reseed, shade, lerp, ease, clamp, wave, def } from './core.js';

const PROPS = { head: 0.64, legs: 1.35, torso: 1.15, slim: 0.84, hand: 0.72 };
setProportions(PROPS);

// Рассказчик: аккуратная стрижка, белая рубашка, бордовый галстук, серые брюки, круги под глазами
const NARR = { shirt: '#dfe3e6', pants: '#4a4c52', skin: '#e0aa86', hair: '#4a3020', iris: '#5a7a8a', beard: false, frown: 0.3, tie: '#7a1e22', bags: true };
// Тайлер: светлые взъерошенные волосы, красная кожаная куртка, рубашка с узором, ухмылка
const TYLER = { shirt: '#a3281e', pants: '#2a2420', skin: '#d9a07a', hair: '#c09a52', iris: '#5a8aa0', beard: false, frown: 0.15, jacket: true, spiky: true, smirk: true };
// здоровяк из группы поддержки: огромный, в свитере, плачет
const BIG = { shirt: '#5e6e58', pants: '#3a3a40', skin: '#e2b090', hair: '#b08a5a', beard: false, slim: 1.3, head: 0.68, frown: -0.35, closed: true };
// мужики клуба
const GUYS = [
  { shirt: '#6a6a72', pants: '#34343a', skin: '#d8a07a', hair: '#2a2018' },
  { shirt: '#8a7a5a', pants: '#3a3428', skin: '#c88a64', hair: '#4a3220' },
  { shirt: '#4a5a6a', pants: '#2a2a30', skin: '#e0b090', hair: '#7a5a3a' },
  { shirt: '#7a4a3a', pants: '#3a2a24', skin: '#b87a58', hair: '#1a1410' },
];

const D = 4 / 30; // AUDIO_DELAY
const blink = (t, ph = 0) => ((t + ph) % 3.7) < 0.13;
const topShade = (h = 950, a = 0.6) => `<rect width="1080" height="${h}" fill="${grad([[0, '#000', a], [0.6, '#000', a * 0.4], [1, '#000', 0]])}"/>`;
const shadow = (x, y, rx = 160, op = 0.3) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.12}" fill="#000" opacity="${op}"/>`;
const grade = (c, op) => `<rect width="1080" height="1920" fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;
const camG = (cam, els, op = 1) => `<g opacity="${op}" transform="translate(${540 + (cam.x || 0)} ${960 + (cam.y || 0)}) scale(${cam.z || 1}) translate(-540 -960)">${els.join('\n')}</g>`;

// ---------- персонажи ----------
function geo(x, y, s, o = {}) {
  const p = { ...PROPS, ...o };
  const hs = s * p.head, hr = 90 * hs;
  const pose = o.pose || 'stand';
  const legH = (pose === 'crouch' ? 90 : pose === 'sit' ? 0 : 210) * p.legs;
  const ty = y - legH * s, top = ty - 210 * s * p.torso;
  return { hs, hr, top, ty, legH, headY: top - hr * 0.8 + (o.nod || 0) * 6 * hs, sl: p.slim ?? 1, pose };
}
function shirtPattern(s) {
  const z = Math.max(14, Math.round(34 * s)), id = 'sp' + z;
  def(`<pattern id="${id}" width="${z}" height="${z}" patternUnits="userSpaceOnUse"><rect width="${z}" height="${z}" fill="#d8803a"/><circle cx="${z * 0.25}" cy="${z * 0.25}" r="${z * 0.16}" fill="#6a2a1a"/><circle cx="${z * 0.75}" cy="${z * 0.75}" r="${z * 0.16}" fill="#f0c070"/><path d="M0,${z * 0.5} L${z * 0.5},0" stroke="#8a3a1a" stroke-width="${z * 0.06}"/></pattern>`);
  return `url(#${id})`;
}
function dress(x, y, s, o) {
  const { hr, hs, top, ty, headY } = geo(x, y, s, o);
  const sk = o.skin, ey = headY + 2 * hs, lk = o.look || 0;
  let b = '', front = '';
  if (o.tie) {
    // воротник рубашки и узкий галстук
    b += `<path d="M${x - 40 * s},${top - 6 * s} L${x},${top + 40 * s} L${x + 40 * s},${top - 6 * s} L${x + 46 * s},${top + 18 * s} L${x},${top + 56 * s} L${x - 46 * s},${top + 18 * s} Z" fill="#f4f6f8"/>`;
    b += `<path d="M${x - 13 * s},${top + 40 * s} L${x + 13 * s},${top + 40 * s} L${x + 9 * s},${top + 62 * s} L${x + 22 * s},${ty - 50 * s} L${x},${ty - 20 * s} L${x - 22 * s},${ty - 50 * s} L${x - 9 * s},${top + 62 * s} Z" fill="${V(o.tie, 0.2, 0.3)}"/>`;
    b += [-1, 1].map((sd) => `<path d="M${x + sd * 90 * s},${top + 70 * s} L${x + sd * 92 * s},${ty}" stroke="#b8bec4" stroke-width="${3 * s}" opacity="0.6"/>`).join('');
    b += `<rect x="${x - 98 * s}" y="${ty - 14 * s}" width="${196 * s}" height="${16 * s}" fill="#2a2a2e"/>`;
  }
  if (o.sweater) {
    b += [0, 1, 2, 3, 4, 5].map((i) => `<path d="M${x - 98 * s},${top + 40 * s + i * 34 * s} L${x + 98 * s},${top + 40 * s + i * 34 * s}" stroke="${shade(o.shirt, -0.15)}" stroke-width="${6 * s}" opacity="0.6"/>`).join('');
    b += `<path d="M${x - 46 * s},${top - 4 * s} Q${x},${top + 30 * s} ${x + 46 * s},${top - 4 * s}" stroke="${shade(o.shirt, -0.25)}" stroke-width="${14 * s}" fill="none"/>`;
  }
  if (o.jacket) {
    // рубашка с узором в распахнутой куртке, отвороты, блик кожи
    b += `<path d="M${x - 40 * s},${top - 4 * s} L${x + 40 * s},${top - 4 * s} L${x + 34 * s},${ty} L${x - 34 * s},${ty} Z" fill="${shirtPattern(s)}"/>`;
    b += [-1, 1].map((sd) => `<path d="M${x + sd * 36 * s},${top - 8 * s} L${x + sd * 92 * s},${top + 6 * s} L${x + sd * 64 * s},${top + 120 * s} L${x + sd * 38 * s},${top + 40 * s} Z" fill="${V('#7a1a14', 0.2, 0.3)}"/><path d="M${x + sd * 36 * s},${top + 40 * s} L${x + sd * 36 * s},${ty}" stroke="#4a0e0a" stroke-width="${5 * s}"/>`).join('');
    b += `<rect x="${x - 98 * s}" y="${top + 10 * s}" width="${196 * s}" height="${ty - top}" fill="${grad([[0, '#fff', 0.18], [0.25, '#fff', 0], [0.75, '#000', 0], [1, '#000', 0.3]], false)}"/>`;
  }
  // лицо
  if (o.bags) [-1, 1].forEach((sd) => {
    const ex = x + sd * 34 * hs + lk * 8 * hs;
    front += `<ellipse cx="${ex}" cy="${ey + 20 * hs}" rx="${17 * hs}" ry="${7 * hs}" fill="#6a4a6a" opacity="0.28"/><path d="M${ex - 14 * hs},${ey + 18 * hs} Q${ex},${ey + 27 * hs} ${ex + 14 * hs},${ey + 18 * hs}" stroke="${shade(sk, -0.35)}" stroke-width="${2.5 * hs}" fill="none" opacity="0.7"/>`;
  });
  if (o.bruise) {
    const ex = x - 34 * hs + lk * 8 * hs;
    def(`<radialGradient id="brz"><stop offset="0" stop-color="#5a2a5a" stop-opacity="0.75"/><stop offset="0.6" stop-color="#7a3a5a" stop-opacity="0.45"/><stop offset="1" stop-color="#7a3a5a" stop-opacity="0"/></radialGradient>`);
    front += `<ellipse cx="${ex - 4 * hs}" cy="${ey + 6 * hs}" rx="${36 * hs}" ry="${32 * hs}" fill="url(#brz)"/>`;
    front += `<path d="M${x + 44 * hs},${ey - 34 * hs} l${18 * hs},${10 * hs}" stroke="#a3302a" stroke-width="${4 * hs}" stroke-linecap="round"/>`;
    front += `<ellipse cx="${x + 18 * hs}" cy="${ey + 60 * hs}" rx="${6 * hs}" ry="${4 * hs}" fill="#a3302a"/><path d="M${x + 18 * hs},${ey + 63 * hs} q${2 * hs},${10 * hs} 0,${18 * hs}" stroke="#a3302a" stroke-width="${3 * hs}" fill="none" opacity="0.8"/>`;
  }
  if (o.smirk) {
    front += `<ellipse cx="${x}" cy="${ey + 57 * hs}" rx="${30 * hs}" ry="${12 * hs}" fill="${shade(sk, -0.03)}"/>`;
    front += `<path d="M${x - 26 * hs},${ey + 58 * hs} Q${x + 2 * hs},${ey + 66 * hs} ${x + 30 * hs},${ey + 48 * hs}" stroke="#7a2a24" stroke-width="${5 * hs}" fill="none" stroke-linecap="round"/><path d="M${x + 33 * hs},${ey + 44 * hs} q${4 * hs},${6 * hs} 0,${12 * hs}" stroke="${shade(sk, -0.3)}" stroke-width="${2.5 * hs}" fill="none"/>`;
  }
  if (o.spiky) {
    let d = `M${x - hr * 0.95},${headY - hr * 0.3}`;
    [[-0.8, -1.25], [-0.55, -0.7], [-0.35, -1.35], [-0.1, -0.75], [0.15, -1.4], [0.35, -0.75], [0.6, -1.3], [0.8, -0.6], [0.98, -0.95]].forEach(([kx, ky]) => { d += ` L${x + hr * kx},${headY + hr * ky}`; });
    d += ` L${x + hr * 0.96},${headY - hr * 0.3} Q${x + hr * 0.5},${headY - hr * 0.62} ${x},${headY - hr * 0.6} Q${x - hr * 0.5},${headY - hr * 0.62} ${x - hr * 0.95},${headY - hr * 0.3} Z`;
    front += `<path d="${d}" fill="${V(o.hair, 0.3, 0.2)}"/>`;
  }
  if (o.glasses) [-1, 1].forEach((sd) => {
    const ex = x + sd * 34 * hs;
    front += `<rect x="${ex - 26 * hs}" y="${ey - 20 * hs}" width="${52 * hs}" height="${38 * hs}" rx="${12 * hs}" fill="#f0b030" opacity="0.32" stroke="#3a2a1a" stroke-width="${3 * hs}"/>`;
    if (sd < 0) front += `<path d="M${ex + 26 * hs},${ey - 6 * hs} L${ex + 42 * hs},${ey - 6 * hs}" stroke="#3a2a1a" stroke-width="${3 * hs}"/>`;
  });
  if (o.tears != null) [-1, 1].forEach((sd) => {
    const ex = x + sd * 34 * hs;
    front += `<path d="M${ex + sd * 6 * hs},${ey + 12 * hs} Q${ex + sd * 14 * hs},${ey + 50 * hs} ${ex + sd * 10 * hs},${ey + 80 * hs}" stroke="#bfe0f0" stroke-width="${4 * hs}" fill="none" opacity="0.7"/>`;
    for (let i = 0; i < 2; i++) { const p = (o.tears * 0.9 + i * 0.5 + (sd > 0 ? 0.25 : 0)) % 1; front += `<ellipse cx="${ex + sd * (8 + p * 6) * hs}" cy="${ey + (16 + p * 80) * hs}" rx="${5 * hs}" ry="${8 * hs}" fill="#d8f0ff" opacity="${0.85 * (1 - p * 0.6)}"/>`; }
  });
  return { b, front };
}
function man(x, y, s, o) {
  const { b, front } = dress(x, y, s, o);
  const body = person(x, y, s, { ...o, overlay: b });
  if (!front) return body;
  const tr = [o.lean ? `rotate(${o.lean} ${x} ${y})` : '', o.rot ? `rotate(${o.rot} ${o.rx ?? x} ${o.ry ?? y})` : ''].filter(Boolean).join(' ');
  return `${body}<g${tr ? ` transform="${tr}"` : ''}${o.sil ? ` filter="${o.sil}"` : ''}>${front}</g>`;
}

// ---------- окружение ----------
function bricks(x, y, w, h, c, id = 'brk', sc = 1) {
  const bw = 120 * sc, bh = 46 * sc;
  def(`<pattern id="${id}" width="${bw}" height="${bh * 2}" patternUnits="userSpaceOnUse"><rect width="${bw}" height="${bh * 2}" fill="${c}"/><path d="M0,${bh} L${bw},${bh} M0,${bh * 2} L${bw},${bh * 2} M${bw / 2},0 L${bw / 2},${bh} M0,${bh} L0,${bh * 2} M${bw},${bh} L${bw},${bh * 2}" stroke="${shade(c, -0.35)}" stroke-width="${4 * sc}"/><rect x="${bw * 0.1}" y="${bh * 0.2}" width="${bw * 0.3}" height="${bh * 0.5}" fill="${shade(c, 0.08)}" opacity="0.4"/><rect x="${bw * 0.6}" y="${bh * 1.25}" width="${bw * 0.3}" height="${bh * 0.5}" fill="${shade(c, -0.12)}" opacity="0.4"/></pattern>`);
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/>`;
}
// голая лампочка на проводе, качается
function bulb(x, y0, len, t, amp = 4, ph = 0, op = 1) {
  const a = wave(t, 0.35, ph) * amp, bx = x + Math.sin((a * Math.PI) / 180) * len, by = y0 + Math.cos((a * Math.PI) / 180) * len;
  return `${glow(bx, by, 520, '#ffcf80', 0.45 * op)}${glow(bx, by, 160, '#fff2c0', 0.8 * op)}<path d="M${x},${y0} L${bx},${by - 30}" stroke="#1a1410" stroke-width="4"/><rect x="${bx - 14}" y="${by - 36}" width="28" height="22" fill="#3a3a38"/><ellipse cx="${bx}" cy="${by}" rx="24" ry="28" fill="#fff6d8"/>`;
}
function pipes(y, c = '#4a3a30') {
  return `<rect x="0" y="${y}" width="1080" height="34" fill="${V(c, 0.3, 0.3)}"/><rect x="0" y="${y + 60}" width="1080" height="20" fill="${V(shade(c, -0.1), 0.3, 0.3)}"/>${[120, 470, 860].map((x) => `<rect x="${x}" y="${y - 6}" width="30" height="46" rx="4" fill="${shade(c, -0.2)}"/>`).join('')}`;
}
function neon(x, y, txt, c, size, t, ph = 0) {
  return `${glow(x, y - size * 0.35, size * txt.length * 0.55, c, 0.35)}<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="${size}" fill="none" stroke="${c}" stroke-width="${size * 0.08}" opacity="0.9">${txt}</text><text x="${x}" y="${y}" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="${size}" fill="#fff" opacity="0.55">${txt}</text>`;
}
function lampPost(x, y, h, c = '#ffb050') {
  return `<rect x="${x - 7}" y="${y - h}" width="14" height="${h}" fill="#141210"/><path d="M${x},${y - h} q60,-30 110,0" stroke="#141210" stroke-width="12" fill="none"/><path d="M${x + 80},${y - h} l40,0 l-10,22 l-20,0 Z" fill="#2a2420"/>${glow(x + 100, y - h + 30, 380, c, 0.55)}${glow(x + 100, y - h + 20, 60, '#fff2c0', 0.9)}`;
}
function car(x, y, s, c = '#3a4a5a') {
  return `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#soft)"><rect x="-260" y="-120" width="520" height="110" rx="30" fill="${V(c, 0.25, 0.35)}"/><path d="M-170,-120 L-120,-200 L130,-200 L190,-120 Z" fill="${V(shade(c, -0.1), 0.2, 0.3)}"/><path d="M-150,-125 L-110,-188 L-10,-188 L-10,-125 Z M10,-125 L10,-188 L120,-188 L165,-125 Z" fill="#1a2430" opacity="0.85"/><circle cx="-160" cy="-10" r="52" fill="#141414"/><circle cx="160" cy="-10" r="52" fill="#141414"/><circle cx="-160" cy="-10" r="22" fill="#8a8a8a"/><circle cx="160" cy="-10" r="22" fill="#8a8a8a"/><rect x="-262" y="-60" width="524" height="14" fill="#c8c8c8" opacity="0.7"/><rect x="230" y="-100" width="30" height="20" rx="4" fill="#ff5040"/></g>`;
}
const SOAP = '#f08aa8';
function soapBar(x, y, s, label = '') {
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-70" y="-34" width="140" height="44" rx="12" fill="${V(shade(SOAP, -0.15), 0.1, 0.3)}"/><rect x="-70" y="-56" width="140" height="40" rx="14" fill="${V(SOAP, 0.25, 0.2)}"/><ellipse cx="-30" cy="-44" rx="26" ry="7" fill="#fff" opacity="0.35"/>${label ? `<text x="0" y="-30" text-anchor="middle" font-family="Arial" font-weight="700" font-size="17" fill="#8a3a4a" opacity="0.55">${label}</text>` : ''}</g>`;
}

// ---------- сцены ----------
const shots = {
  // 1. Хук: крупно лицо героя — синяк, разбитая губа, но довольная сонная улыбка; в подвале качается голая лампочка; на «кулаком» мимо пролетает кулак
  hook(t, T) {
    const k = ease(t / T), pu = clamp((t - D - 2.5) / 0.45), fist = Math.sin(pu * Math.PI), hit = ease(clamp((t - D - 2.62) / 0.25)) * (1 - ease(clamp((t - D - 3.0) / 0.6)));
    return {
      cam: { z: lerp(1.0, 1.12, k), y: lerp(0, -50, k) },
      els: [
        bricks(0, 0, 1080, 1920, '#5a3a2e', 'brk1', 1.2),
        `<rect width="1080" height="1920" fill="${grad([[0, '#000', 0.2], [1, '#000', 0.55]])}"/>`,
        pipes(240, '#3a2e28'),
        bulb(300, 300, 380, t, 5, 0, 1),
        glow(540, 1000, 700, '#ff9a50', 0.18),
        man(560, 2780, 3.0, { ...NARR, bruise: true, smile: true, squint: true, closed: blink(t, 1.6) || t < D + 0.6, look: 0.1, frown: -0.1, nod: wave(t, 0.4) * 0.5, rot: -4 * hit, rx: 560, ry: 1300 }),
        // кулак Тайлера проносится справа
        fist > 0 ? `<g transform="translate(${lerp(1300, 900, fist)} ${lerp(1250, 1120, fist)}) rotate(-20)" filter="url(#soft)"><rect x="0" y="-70" width="420" height="150" rx="40" fill="${V('#a3281e', 0.25, 0.3)}"/><ellipse cx="-10" cy="5" rx="105" ry="92" fill="${R('#d9a07a', 0.15, 0.25)}"/>${[-45, -15, 15, 45].map((dy) => `<path d="M-100,${dy} q-14,10 0,24" stroke="#a87050" stroke-width="5" fill="none"/>`).join('')}</g>${[0, 1, 2].map((i) => `<path d="M${1080 - i * 20},${1180 + i * 40} L${1080 - fist * 300 - i * 20},${1130 + i * 40}" stroke="#fff" stroke-width="5" opacity="${0.35 * fist}"/>`).join('')}` : '',
        grade('#ffb070', 0.22),
        topShade(820, 0.55),
      ],
    };
  },

  // 2. План 1: бесконечный ряд одинаковых кубиклов, камера едет вдоль и находит героя, клюющего носом над кофе; на «ненавидит» он хмурится.
  //    Растворение → план 2: его квартира «из каталога» ночью, часы 3:14, он сидит без сна. Пасхалка: каталог kinoplot.film на столике.
  office(t, T) {
    const cut = D + 3.45, mix = ease(clamp((t - cut) / 0.55));
    const kA = ease(clamp(t / (cut + 0.5))), hate = ease(clamp((t - D - 2.75) / 0.3));
    const nodA = hate > 0.5 ? 0 : Math.max(0, wave(t, 0.5)) * 2;
    const cub = (x, y, s, i, me) => {
      const g = GUYS[i % 4];
      const worker = me ? man(x, y + 330 * s, s, { ...NARR, arms: 'table', closed: hate < 0.5 && (wave(t, 0.5) > 0.3), frown: lerp(0.2, 0.85, hate), look: lerp(0, 0.6, hate), nod: nodA })
        : person(x, y + 330 * s, s, { ...g, beard: false, arms: 'table', frown: 0.2, closed: wave(t, 0.5, i) > 0.4, nod: Math.max(0, wave(t, 0.5, i)) * 2 });
      return `${worker}<rect x="${x - 240 * s}" y="${y - 10 * s}" width="${480 * s}" height="${30 * s}" fill="${V('#b8ae94', 0.2, 0.3)}"/><rect x="${x - 240 * s}" y="${y + 20 * s}" width="${480 * s}" height="${300 * s}" fill="${V('#8a8670', 0.1, 0.3)}"/>`
        + `<rect x="${x + 80 * s}" y="${y - 150 * s}" width="${150 * s}" height="${130 * s}" rx="${10 * s}" fill="${V('#d8d0b8', 0.2, 0.3)}"/><rect x="${x + 96 * s}" y="${y - 138 * s}" width="${118 * s}" height="${90 * s}" fill="${grad([[0, '#9ad0b0'], [1, '#3a6a5a']])}"/>${glow(x + 155 * s, y - 95 * s, 120 * s, '#b8ffd8', 0.25)}`
        + `<rect x="${x - 250 * s}" y="${y - 260 * s}" width="${22 * s}" height="${580 * s}" fill="${V('#6a7480', 0.15, 0.3)}"/><rect x="${x + 228 * s}" y="${y - 260 * s}" width="${22 * s}" height="${580 * s}" fill="${V('#6a7480', 0.15, 0.3)}"/>`;
    };
    const wall = (y, h, s, n, off, meAt = -1) => {
      let g = `<rect x="-200" y="${y - 260 * s}" width="1480" height="${h}" fill="${V('#7a8490', 0.08, 0.35)}"/>`;
      for (let i = 0; i < n; i++) { const x = -200 + i * 500 * s + off; g += cub(x, y, s, i, i === meAt); }
      return g;
    };
    const A = [
      `<rect width="1080" height="1920" fill="${grad([[0, '#c8d0b8'], [0.5, '#a8b49a'], [1, '#6a7460']])}"/>`,
      // потолок с лампами дневного света в перспективе
      ...[0, 1, 2, 3].map((r) => `<g>${[...Array(7)].map((_, i) => `<rect x="${(i * 260 - t * (20 + r * 15)) % 1820 - 300 + r * 60}" y="${180 + r * 110}" width="${200 - r * 30}" height="${26 - r * 4}" rx="4" fill="#f4fff0" opacity="${0.95 - r * 0.15}"/>`).join('')}</g>`),
      `<rect x="0" y="640" width="1080" height="1280" fill="${grad([[0, '#9aa890'], [1, '#5a6450']])}"/>`,
      wall(1000, 420, 0.42, 8, -(lerp(0, 120, kA))),
      wall(1250, 520, 0.62, 6, -(lerp(0, 220, kA))),
      wall(1560, 760, 1.0, 4, lerp(-260, -480, kA), 2),
      // кружка кофе с паром
      `<g transform="translate(${-200 + 2 * 500 + lerp(-260, -480, kA) - 150} 1520)"><rect x="-30" y="-60" width="60" height="70" rx="8" fill="#f0ece0"/><path d="M30,-45 q24,0 24,20 q0,20 -24,20" stroke="#f0ece0" stroke-width="9" fill="none"/>${[0, 1].map((i) => `<path d="M${-10 + i * 20},-70 q${12 * wave(t, 0.6, i)},-30 0,-60 q${-12 * wave(t, 0.6, i)},-30 0,-60" stroke="#fff" stroke-width="6" fill="none" opacity="0.4"/>`).join('')}</g>`,
      grade('#c8e090', 0.3),
      topShade(820, 0.5),
    ];
    const tb = Math.max(0, t - cut), kB = ease(tb / Math.max(0.1, T - cut));
    const B = [
      `<rect width="1080" height="1920" fill="${V('#3a4450', 0.05, 0.4)}"/>`,
      // окно с ночным городом
      `<rect x="60" y="440" width="420" height="640" fill="#0a1020"/>${(() => { reseed(3); let g = ''; for (let i = 0; i < 9; i++) { const bx = 60 + i * 50, bh = 150 + rnd() * 380; g += `<rect x="${bx}" y="${1080 - bh}" width="44" height="${bh}" fill="#141a2a"/>`; for (let j = 0; j < 14; j++) if (rnd() < 0.3) g += `<rect x="${bx + 6 + (j % 3) * 12}" y="${1080 - bh + 10 + Math.floor(j / 3) * 26}" width="7" height="12" fill="#f0d080" opacity="0.8"/>`; } return g; })()}<rect x="56" y="436" width="428" height="648" fill="none" stroke="#c8ccd0" stroke-width="14"/><rect x="264" y="440" width="10" height="640" fill="#c8ccd0"/>`,
      // картина, полка с одинаковыми вазами, торшер
      `<rect x="600" y="520" width="340" height="230" fill="#e8e4dc"/><rect x="620" y="540" width="300" height="190" fill="${grad([[0, '#d8a060'], [1, '#6a8aa0']], false)}"/><circle cx="770" cy="635" r="60" fill="#f0e8d8" opacity="0.8"/>`,
      `<rect x="600" y="880" width="380" height="14" fill="#d8d4cc"/>${[0, 1, 2, 3].map((i) => `<path d="M${630 + i * 90},880 q-16,-60 0,-90 l24,0 q16,30 0,90 Z" fill="${V('#e8e4dc', 0.2, 0.3)}"/>`).join('')}`,
      `<rect x="960" y="760" width="10" height="760" fill="#2a2a2a"/><path d="M900,760 L1030,760 L1000,640 L930,640 Z" fill="#f0e4c0"/>${glow(965, 720, 420, '#ffd890', 0.45 + 0.05 * wave(t, 0.2))}`,
      // электронные часы 3:14
      `<rect x="640" y="960" width="210" height="90" rx="10" fill="#141414"/><text x="745" y="1030" text-anchor="middle" font-family="Courier New,monospace" font-weight="700" font-size="64" fill="#ff3a2a">${Math.floor(t * 1.2) % 2 ? '3:14' : '3 14'}</text>${glow(745, 1005, 120, '#ff3a2a', 0.3)}`,
      `<rect x="0" y="1480" width="1080" height="440" fill="${V('#8a7a64', 0.1, 0.4)}"/>${[...Array(9)].map((_, i) => `<rect x="${i * 130}" y="1480" width="4" height="440" fill="#5a4a3a" opacity="0.4"/>`).join('')}`,
      // диван
      `<g filter="url(#soft)"><rect x="70" y="1180" width="760" height="220" rx="30" fill="${V('#c8b49a', 0.2, 0.3)}"/><rect x="90" y="1360" width="720" height="140" rx="24" fill="${V('#d8c4a8', 0.2, 0.3)}"/></g>`,
      man(440, 1420, 1.1, { ...NARR, pose: 'sit', sitLegs: true, shin: 160, arms: 'down', frown: 0.1, look: wave(t, 0.2) * 0.3, blink: false, lookUp: 0.3 }),
      `<g filter="url(#soft)"><rect x="40" y="1260" width="100" height="260" rx="30" fill="${V('#c8b49a', 0.2, 0.35)}"/><rect x="760" y="1260" width="100" height="260" rx="30" fill="${V('#c8b49a', 0.2, 0.35)}"/></g>`,
      // стеклянный столик и каталог
      `<path d="M180,1600 L820,1600 L900,1680 L100,1680 Z" fill="#bfe0e8" opacity="0.45" stroke="#e8f8ff" stroke-width="3"/>${[140, 860].map((x) => `<rect x="${x - 6}" y="1680" width="12" height="140" fill="#c8ccd0"/>`).join('')}`,
      `<g transform="translate(560 1625) skewX(-30)"><rect x="-90" y="-20" width="180" height="46" fill="#f4f0e6"/><rect x="-80" y="-14" width="70" height="34" fill="#c89a6a"/><text x="40" y="10" text-anchor="middle" font-family="Arial" font-weight="700" font-size="17" fill="#3a3a3a" opacity="0.8">kinoplot.film</text></g>`,
      grade('#6a8aff', 0.2),
      topShade(820, 0.5),
    ];
    return {
      cam: { z: 1 },
      els: [
        mix > 0 ? camG({ z: lerp(1.0, 1.08, kB), y: lerp(0, -30, kB) }, B) : '',
        mix < 1 ? camG({ z: lerp(1.04, 1.1, kA) }, A, 1 - mix) : '',
      ],
    };
  },

  // 3. Группа поддержки: круг складных стульев в церковном зале, герой рыдает в объятиях огромного мужчины
  group(t, T) {
    const k = ease(t / T), sob = Math.max(0, wave(t, 1.3)) * 0.8;
    const chair = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-80,-40 L-90,250 M80,-40 L90,250 M-70,-20 L-60,-300 M70,-20 L60,-300" stroke="#5a5a5a" stroke-width="12"/><rect x="-80" y="-330" width="160" height="150" rx="14" fill="${V('#8a8a8a', 0.2, 0.3)}"/><path d="M-96,-6 L96,-6 L104,30 L-104,30 Z" fill="${V('#7a7a7a', 0.2, 0.3)}"/></g>`;
    const huggers = man(540, 1900, 1.55, { ...BIG, sweater: true, arms: 'hold', nod: sob * 1.5 });
    return {
      cam: { z: lerp(1.0, 1.12, k), x: lerp(-30, 30, k), y: lerp(0, -40, k) },
      els: [
        `<rect width="1080" height="1920" fill="${V('#c8b48a', 0.05, 0.45)}"/>`,
        // высокие окна, свет лучами
        ...[150, 540, 930].map((x) => `<path d="M${x - 90},780 L${x - 90},400 Q${x},300 ${x + 90},400 L${x + 90},780 Z" fill="${grad([[0, '#e8f0ff'], [1, '#a8b8d0']])}"/><path d="M${x - 90},780 L${x - 90},400 Q${x},300 ${x + 90},400 L${x + 90},780 Z" fill="none" stroke="#6a4a2a" stroke-width="12"/><rect x="${x - 4}" y="330" width="8" height="450" fill="#6a4a2a"/>`),
        `<g opacity="0.18">${[150, 540, 930].map((x) => `<path d="M${x - 90},500 L${x + 90},500 L${x + 300},1500 L${x - 40},1500 Z" fill="#fff8e0"/>`).join('')}</g>`,
        `<rect x="0" y="830" width="1080" height="34" fill="#6a4a2a"/>`,
        `<rect x="40" y="880" width="330" height="70" rx="6" fill="#f0e8d8"/><text x="205" y="935" text-anchor="middle" font-family="Arial" font-weight="700" font-size="34" fill="#5a3a2a">ВЫ НЕ ОДНИ</text>`,
        // столик с кофейником и стаканчиками
        `<rect x="760" y="1060" width="260" height="16" fill="#7a5a3a"/><rect x="800" y="980" width="60" height="80" rx="8" fill="#9a9a9a"/>${[0, 1, 2, 3].map((i) => `<rect x="${880 + i * 32}" y="1030" width="24" height="30" fill="#f8f4ec"/>`).join('')}`,
        `<rect x="0" y="1180" width="1080" height="740" fill="${V('#8a6a44', 0.05, 0.4)}"/>${[...Array(12)].map((_, i) => `<rect x="0" y="${1180 + i * 62}" width="1080" height="3" fill="#5a4024" opacity="0.5"/>`).join('')}`,
        // круг: дальние стулья с людьми
        ...[[150, 1240, 0.55, 0], [330, 1200, 0.5, 1], [760, 1200, 0.5, 2], [940, 1240, 0.55, 3]].map(([x, y, s, i]) => `${chair(x, y + 40, s)}${person(x, y + 40, s, { ...GUYS[i], beard: i === 3, pose: 'sit', sitLegs: true, shin: 180, arms: 'down', frown: -0.3, look: i < 2 ? 1 : -1, closed: blink(t, i), nod: wave(t, 0.3, i) })}`),
        // объятие: здоровяк сзади, герой впереди, руки здоровяка обнимают его
        huggers,
        man(560, 2050, 1.35, { ...NARR, arms: 'down', closed: true, frown: -0.45, tears: t, nod: sob, look: 0 }),
        (() => { const g = geo(540, 1900, 1.55, BIG), y = g.top + 200; return `<g filter="url(#soft)">${[-1, 1].map((sd) => `<path d="M${540 + sd * 160},${g.top + 70} Q${540 + sd * 240},${y + 60} ${540 + sd * 60},${y + 130}" stroke="${V(BIG.shirt, 0.2, 0.25)}" stroke-width="88" fill="none" stroke-linecap="round"/><circle cx="${540 + sd * 50}" cy="${y + 130}" r="34" fill="${R(BIG.skin)}"/>`).join('')}</g>`; })(),
        grade('#ffd890', 0.25),
        topShade(820, 0.5),
      ],
    };
  },

  // 4. План 1 анфас: два соседних кресла в салоне, у прохода герой косится на соседа, у иллюминатора Тайлер поворачивается и ухмыляется.
  //    Растворение → план 2: ночь, многоэтажка, на «взлетает» из окна верхнего этажа вырывается огненный шар, летит мебель.
  plane(t, T) {
    const cut = D + 2.75, mix = ease(clamp((t - cut) / 0.5));
    const kA = ease(clamp(t / (cut + 0.5))), turn = ease(clamp((t - D - 1.6) / 0.4));
    // два соседних кресла анфас: у прохода герой (косится), у иллюминатора Тайлер (поворачивается и ухмыляется)
    const seat = (x) => `<g filter="url(#soft)"><rect x="${x - 165}" y="880" width="330" height="640" rx="70" fill="${V('#2e4470', 0.22, 0.3)}"/><rect x="${x - 120}" y="900" width="240" height="120" rx="30" fill="${V('#f2efe6', 0.15, 0.2)}"/><rect x="${x - 175}" y="1470" width="350" height="110" rx="34" fill="${V('#34507e', 0.25, 0.3)}"/><rect x="${x - 150}" y="1580" width="300" height="150" fill="#1e2a40"/></g>`;
    const belt = (x) => `<rect x="${x - 110}" y="1500" width="220" height="22" rx="6" fill="#6a6e78"/><rect x="${x - 26}" y="1494" width="52" height="34" rx="6" fill="${V('#c8ccd4', 0.4, 0.3)}"/>`;
    const A = [
      `<rect width="1080" height="1920" fill="${V('#e6e2d8', 0.05, 0.4)}"/>`,
      // правый борт: стенка с иллюминатором, за ним плывут ночные облака
      `<path d="M820,560 Q1060,700 1080,1000 L1080,1740 L820,1740 Z" fill="${V('#d8d4ca', 0.1, 0.3)}"/>`,
      `<ellipse cx="985" cy="980" rx="78" ry="112" fill="#bfbab0"/><clipPath id="win"><ellipse cx="985" cy="980" rx="56" ry="86"/></clipPath><g clip-path="url(#win)"><rect x="920" y="880" width="140" height="200" fill="${grad([[0, '#0a1430'], [1, '#3a4a7a']])}"/>${[0, 1, 2].map((i) => `<ellipse cx="${((i * 90 - t * 70) % 270 + 270) % 270 + 880}" cy="${1010 + i * 22}" rx="60" ry="14" fill="#9aaad8" opacity="0.7"/>`).join('')}<circle cx="1010" cy="925" r="9" fill="#f0f0e0"/></g>`,
      // багажные полки, табло «пристегнуть ремни», лампочки
      `<path d="M-20,180 L1100,180 L1100,560 Q540,660 -20,560 Z" fill="${V('#f0ece4', 0.1, 0.3)}"/><path d="M-20,560 Q540,660 1100,560" stroke="#a8a49a" stroke-width="8" fill="none"/><path d="M540,190 L540,600" stroke="#cfcac0" stroke-width="5"/>`,
      `<rect x="200" y="640" width="680" height="60" rx="14" fill="#cfcac0"/>${[320, 540, 760].map((x) => `<circle cx="${x}" cy="670" r="14" fill="#fff6c8"/>${glow(x, 680, 60, '#fff6c8', 0.5)}`).join('')}<rect x="610" y="652" width="70" height="36" rx="6" fill="#2a2a2a"/><text x="645" y="680" text-anchor="middle" font-family="Arial" font-weight="700" font-size="24" fill="#ffb040">⚲</text>`,
      // пассажир сзади дремлет
      person(540, 1180, 0.5, { ...GUYS[2], beard: false, pose: 'sit', arms: 'down', closed: true, nod: 2 }),
      `<rect x="0" y="1700" width="1080" height="220" fill="${V('#4a4a5a', 0.1, 0.4)}"/><rect x="0" y="1700" width="190" height="220" fill="#7a2a2a" opacity="0.6"/>`,
      seat(340), seat(760),
      man(340, 1500, 1.05, { ...NARR, pose: 'sit', sitLegs: true, shin: 165, arms: 'down', look: lerp(0.3, 1, turn), frown: lerp(0.2, 0.55, turn), worried: turn > 0.5, blink: blink(t, 1.3) }),
      man(760, 1500, 1.05, { ...TYLER, pose: 'sit', sitLegs: true, shin: 165, arms: 'down', look: lerp(1, -1, turn), frown: 0.1, blink: blink(t, 0.4), nod: -turn * 0.6, lean: -3 * turn }),
      belt(340), belt(760),
      // подлокотник между креслами
      `<rect x="520" y="1380" width="40" height="120" rx="12" fill="#2a3a5a"/><rect x="505" y="1370" width="70" height="30" rx="12" fill="${V('#4a5a7a', 0.3, 0.3)}"/>`,
      grade('#ffe0b0', 0.2),
      topShade(820, 0.45),
    ];
    const tb = Math.max(0, t - cut), kB = ease(tb / Math.max(0.1, T - cut)), boom = ease(clamp((t - D - 4.15) / 0.35)), fly = clamp((t - D - 4.15) / 1.4);
    const bx = 700, by = 900;
    const B = [
      `<rect width="1080" height="1920" fill="${grad([[0, '#050812'], [0.7, '#0e1a2a'], [1, '#1a2030']])}"/>`,
      (() => { reseed(4); let g = ''; for (let i = 0; i < 40; i++) g += `<circle cx="${rnd() * 1080}" cy="${rnd() * 700}" r="${rnd() < 0.1 ? 2.4 : 1.2}" fill="#fff" opacity="${0.3 + rnd() * 0.4}"/>`; return g; })(),
      // дальние дома
      ...[[0, 160, 600], [180, 140, 760], [900, 180, 640]].map(([x, w, h]) => `<rect x="${x}" y="${1500 - h}" width="${w}" height="${h}" fill="#141a26"/>`),
      // многоэтажка героя
      `<rect x="380" y="300" width="640" height="1300" fill="${V('#2a2e3a', 0.12, 0.35)}"/>`,
      (() => { reseed(7); let g = ''; for (let r = 0; r < 16; r++) for (let c = 0; c < 6; c++) { const x = 410 + c * 102, y = 330 + r * 76, on = rnd() < 0.4; g += `<rect x="${x}" y="${y}" width="74" height="50" fill="${Math.abs(x + 37 - bx) < 60 && Math.abs(y + 25 - by) < 40 ? 'none' : on ? '#f0c878' : '#1a2030'}" opacity="${on ? 0.85 : 1}"/>`; } return g; })(),
      `<rect x="${bx - 50}" y="${by - 30}" width="104" height="60" fill="${boom > 0 ? '#ffd060' : '#f0c878'}"/>`,
      `<rect x="0" y="1560" width="1080" height="360" fill="#0e1016"/><rect x="0" y="1580" width="1080" height="10" fill="#3a3a40"/>`,
      // взрыв
      boom > 0 ? `${glow(bx, by, 700 * boom, '#ff7a20', 0.75)}${glow(bx, by, 260 * boom, '#fff0b0', 0.95)}<g filter="url(#blur8)">${[...Array(9)].map((_, i) => { const a = (i / 9) * Math.PI * 2; return `<circle cx="${bx + Math.cos(a) * 130 * boom}" cy="${by + Math.sin(a) * 90 * boom - fly * 60}" r="${(70 + (i % 3) * 30) * boom}" fill="${i % 2 ? '#ff9a30' : '#ffcf50'}" opacity="${0.85 * (1 - fly * 0.5)}"/>`; }).join('')}</g><g filter="url(#blur20)">${[...Array(6)].map((_, i) => `<circle cx="${bx + (i - 2.5) * 50}" cy="${by - 120 - fly * 300 - i * 30}" r="${90 + fly * 80}" fill="#2a2024" opacity="${0.6 * fly}"/>`).join('')}</g>` : '',
      // летит мебель: обломки, диван, торшер
      fly > 0 ? [[-1, 0.8, 'sofa'], [1, 1.1, 'lamp'], [-0.4, 1.4, 'box'], [0.6, 0.6, 'box'], [1.4, 0.9, 'box']].map(([vx, vy, kind], i) => { const x = bx + vx * 520 * fly, y = by - vy * 420 * fly + 900 * fly * fly, r = fly * (200 + i * 90) * (vx > 0 ? 1 : -1); const body = kind === 'sofa' ? `<rect x="-70" y="-30" width="140" height="50" rx="12" fill="#c8b49a"/><rect x="-70" y="-56" width="140" height="34" rx="10" fill="#b8a48a"/>` : kind === 'lamp' ? `<rect x="-4" y="-60" width="8" height="90" fill="#2a2a2a"/><path d="M-28,-60 L28,-60 L18,-90 L-18,-90 Z" fill="#f0e4c0"/>` : `<rect x="-22" y="-16" width="44" height="32" fill="#8a6a4a"/>`; return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${0.8 + fly * 0.4})" filter="url(#soft)">${body}</g>`; }).join('') : '',
      boom > 0 ? `<rect width="1080" height="1920" fill="#ff8a30" opacity="${0.18 * (1 - fly)}" style="mix-blend-mode:screen"/>` : '',
      grade('#4a6aff', 0.15),
      topShade(820, 0.5),
    ];
    return {
      cam: { z: 1 },
      els: [
        mix > 0 ? camG({ z: lerp(1.0, 1.1, kB), y: lerp(40, -20, kB) }, B) : '',
        mix < 1 ? camG({ z: lerp(1.0, 1.14, kA), x: lerp(0, -70, kA), y: lerp(0, -20, kA) }, A, 1 - mix) : '',
      ],
    };
  },

  // 5. Нижний ракурс: ночная парковка у бара, неон; Тайлер раскидывает руки — «давай»; на «врежь» снизу входит сжатый кулак героя
  parking(t, T) {
    const k = ease(t / T), dare = ease(clamp((t - D - 2.6) / 0.4)), fist = ease(clamp((t - D - 2.8) / 0.5));
    return {
      cam: { z: lerp(1.0, 1.1, k), y: lerp(30, -30, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#0a0e18'], [0.6, '#1a2030'], [1, '#3a2a24']])}"/>`,
        (() => { reseed(9); let g = '<g filter="url(#blur20)">'; for (let i = 0; i < 6; i++) g += `<ellipse cx="${((rnd() * 1400 + t * 15) % 1400) - 160}" cy="${200 + rnd() * 400}" rx="${220 + rnd() * 160}" ry="40" fill="#e08a50" opacity="0.18"/>`; return g + '</g>'; })(),
        // стена бара: кирпич, дверь, неон
        `<g>${bricks(0, 700, 1080, 900, '#5a2e24', 'brk2', 1)}</g><rect x="0" y="700" width="1080" height="900" fill="${grad([[0, '#000', 0.5], [1, '#000', 0.1]])}"/>`,
        `<rect x="120" y="1180" width="200" height="420" fill="#1a1210"/><rect x="132" y="1192" width="176" height="408" fill="#2a1a14"/>${glow(220, 1170, 120, '#ffd080', 0.6)}<rect x="190" y="1150" width="60" height="22" fill="#ffd080"/>`,
        neon(700, 900, 'BAR', '#ff3a5a', 150, t),
        neon(700, 1000, 'OPEN', '#4af0ff', 60, t),
        lampPost(980, 1620, 900),
        `<rect x="0" y="1560" width="1080" height="360" fill="${V('#2a2624', 0.05, 0.4)}"/>${[0, 1, 2].map((i) => `<path d="M${120 + i * 380},1600 L${40 + i * 380},1920" stroke="#e8e0b0" stroke-width="10" opacity="0.5"/>`).join('')}`,
        `<g filter="url(#blur8)"><ellipse cx="760" cy="1760" rx="200" ry="40" fill="#ff3a5a" opacity="0.25"/><ellipse cx="300" cy="1820" rx="160" ry="30" fill="#ffb050" opacity="0.3"/></g>`,
        car(170, 1700, 0.9, '#5a6a4a'),
        // Тайлер снизу
        glow(560, 1100, 520, '#ff9a60', 0.15),
        man(560, 2400, 1.95, { ...TYLER, arms: dare > 0.5 ? 'pull' : 'down', lean: lerp(0, -4, dare), look: 0, nod: lerp(-1, 1.5, dare) * (1 + 0.3 * wave(t, 1.2)), blink: blink(t, 0.9), frown: lerp(0.15, -0.1, dare) }),
        // кулак героя входит снизу слева
        fist > 0 ? `<g transform="translate(${lerp(-200, 230, fist)} ${lerp(1900, 1420, fist)}) rotate(-35) scale(1.25)" filter="url(#soft)"><rect x="-60" y="0" width="150" height="400" rx="40" fill="${V('#dfe3e6', 0.15, 0.35)}"/><ellipse cx="15" cy="-10" rx="110" ry="100" fill="${R('#e0aa86', 0.15, 0.25)}"/>${[-50, -17, 17, 50].map((dx) => `<path d="M${dx},-100 q10,-12 22,0" stroke="#a87050" stroke-width="6" fill="none"/>`).join('')}</g>` : '',
        grade('#ff9a60', 0.22),
        topShade(820, 0.55),
      ],
    };
  },

  // 6. План 1: после драки у бара оба сидят на асфальте у машины, в крови и хохочут, с бутылками пива.
  //    Растворение → план 2: герой спит как младенец в обшарпанной комнате, синяки, блаженная улыбка.
  fight(t, T) {
    const cut = D + 2.2, mix = ease(clamp((t - cut) / 0.5));
    const kA = ease(clamp(t / (cut + 0.5))), laugh = Math.abs(wave(t, 2.2));
    const A = [
      `<rect width="1080" height="1920" fill="${grad([[0, '#0a0e18'], [0.6, '#1a1e2a'], [1, '#2a2420']])}"/>`,
      bricks(0, 500, 1080, 1000, '#4a2a22', 'brk3', 0.9),
      `<rect x="0" y="500" width="1080" height="1000" fill="${grad([[0, '#000', 0.55], [1, '#000', 0.15]])}"/>`,
      neon(260, 760, 'BAR', '#ff3a5a', 110, t),
      lampPost(860, 1500, 900, '#ffa040'),
      `<rect x="0" y="1460" width="1080" height="460" fill="${V('#2a2624', 0.05, 0.4)}"/>`,
      glow(800, 1500, 520, '#ffa040', 0.3),
      car(560, 1480, 1.25, '#3a4a5a'),
      man(380, 1700, 1.05, { ...NARR, bruise: true, pose: 'sit', sitLegs: 'ground', arms: 'cheers', smile: true, closed: laugh > 0.4, nod: laugh * 1.5, lean: -4 }),
      man(740, 1700, 1.05, { ...TYLER, pose: 'sit', sitLegs: 'ground', arms: 'cheers', smirk: false, smile: true, closed: laugh > 0.5, nod: laugh * 1.5, lean: 5, bruise: true }),
      ...[[380, -4], [740, 5]].map(([x, ln]) => { const g = geo(x, 1700, 1.05, { pose: 'sit', nod: 0 }), hx = x + 160 * 1.05 * 0.84, hy = g.top + 40 * 1.05 - 130 * 1.05; return `<g transform="rotate(${ln} ${x} 1700)"><rect x="${hx - 11}" y="${hy - 95}" width="22" height="80" rx="8" fill="#6a4214" opacity="0.95"/><rect x="${hx - 5}" y="${hy - 125}" width="10" height="34" fill="#6a4214"/><rect x="${hx - 11}" y="${hy - 70}" width="22" height="26" fill="#e8d8a0" opacity="0.8"/></g>`; }),
      `<g opacity="${0.8 * ease(clamp((t - D - 1.1) / 0.3))}">${[[300, 1740], [330, 1760], [700, 1750], [760, 1770]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="14" ry="6" fill="#8a1a14"/>`).join('')}</g>`,
      grade('#ffa050', 0.25),
      topShade(820, 0.5),
    ];
    const tb = Math.max(0, t - cut), kB = ease(tb / Math.max(0.1, T - cut)), br = wave(t, 0.25);
    const B = [
      `<rect width="1080" height="1920" fill="${V('#4a4a3a', 0.05, 0.45)}"/>`,
      // облезлые обои
      ...[...Array(8)].map((_, i) => `<rect x="${i * 140}" y="0" width="70" height="1920" fill="#5a5a44" opacity="0.35"/>`),
      `<path d="M700,380 q40,80 -10,160 q60,40 20,120 L820,640 L820,380 Z" fill="#6a5a44" opacity="0.6"/>`,
      `<rect x="120" y="360" width="300" height="420" fill="#0e1830"/><rect x="116" y="356" width="308" height="428" fill="none" stroke="#3a3428" stroke-width="16"/><rect x="266" y="360" width="8" height="420" fill="#3a3428"/>${glow(270, 520, 200, '#c8d8ff', 0.35)}`,
      `<g opacity="0.25"><path d="M120,780 L420,780 L700,1500 L200,1500 Z" fill="#c8d8ff"/></g>`,
      // кровать: матрас на полу
      `<rect x="80" y="1260" width="920" height="200" rx="20" fill="${V('#d8d0c0', 0.15, 0.35)}"/><rect x="80" y="1420" width="920" height="80" fill="#6a5a44"/>`,
      `<ellipse cx="320" cy="1260" rx="160" ry="60" fill="${V('#f0ece0', 0.2, 0.3)}"/>`,
      // герой спит лёжа: голова на подушке, одеяло дышит
      `<g transform="rotate(-90 560 1250)">${man(560, 1250, 0.95, { ...NARR, pose: 'sit', arms: 'down', closed: true, bruise: true, bags: false, frown: -0.2 })}</g>`,
      `<path d="M340,${1170 - br * 6} Q640,${1080 - br * 12} 1000,${1150 - br * 6} L1000,1300 L340,1300 Z" fill="${V('#7a8a9a', 0.2, 0.35)}"/><path d="M340,${1170 - br * 6} Q360,1240 340,1300" stroke="#5a6a7a" stroke-width="6" fill="none"/>`,
      ...[0, 1, 2].map((i) => { const p = ((t * 0.4 + i / 3) % 1); return `<text x="${300 + p * 120}" y="${1000 - p * 260}" font-family="Arial Black,Arial" font-size="${40 + p * 30}" fill="#e8f0ff" opacity="${0.7 * (1 - p)}">z</text>`; }),
      grade('#6a8aff', 0.2),
      topShade(820, 0.5),
    ];
    return {
      cam: { z: 1 },
      els: [
        mix > 0 ? camG({ z: lerp(1.0, 1.08, kB), x: lerp(0, 40, kB) }, B) : '',
        mix < 1 ? camG({ z: lerp(1.0, 1.08, kA), y: lerp(0, -30, kA) }, A, 1 - mix) : '',
      ],
    };
  },

  // 7. Вид сверху: подвал бара, голая лампочка; круг мужчин растёт на «десять» и «сотня».
  //    Растворение → план 2: Тайлер в подвале под лампочкой, свет снизу, ухмылка — «большие планы».
  basement(t, T) {
    const cut = D + 4.05, mix = ease(clamp((t - cut) / 0.5));
    const kA = ease(clamp(t / (cut + 0.5))), ten = ease(clamp((t - D - 1.75) / 0.5)), hund = ease(clamp((t - D - 3.4) / 0.6));
    const top = (x, y, s, c, h, ph) => { const sw = wave(t, 0.6, ph) * 4; return `<g transform="translate(${x} ${y}) rotate(${(ph * 180) / Math.PI + 90 + sw}) scale(${s})"><ellipse cx="0" cy="0" rx="62" ry="34" fill="${V(c, 0.2, 0.3)}"/><circle cx="-62" cy="4" r="16" fill="${shade(c, -0.1)}"/><circle cx="62" cy="4" r="16" fill="${shade(c, -0.1)}"/><circle cx="0" cy="-4" r="27" fill="${h}"/></g>`; };
    const ring = (n, r, s, op, sd) => { reseed(sd); let g = ''; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + rnd() * 0.1, rr = r + rnd() * 30, gy = GUYS[i % 4]; g += top(540 + Math.cos(a) * rr, 1150 + Math.sin(a) * rr * 0.92, s, gy.shirt, gy.hair, a); } return `<g opacity="${op}">${g}</g>`; };
    const zA = lerp(1.3, 0.72, ease(clamp((t - D - 3.2) / 1.2)) * 0.85 + kA * 0.15);
    const A = [
      `<rect width="1080" height="1920" fill="#1a1612"/>`,
      `<rect x="-400" y="-300" width="1880" height="2900" fill="${V('#4a4640', 0.05, 0.2)}"/>${(() => { reseed(2); let g = ''; for (let i = 0; i < 30; i++) g += `<ellipse cx="${rnd() * 1400 - 160}" cy="${rnd() * 2200 - 100}" rx="${30 + rnd() * 80}" ry="${10 + rnd() * 30}" fill="#2a2620" opacity="0.4"/>`; return g; })()}`,
      `<rect x="-400" y="200" width="1880" height="40" fill="#2a2a28" opacity="0.5"/><rect x="-400" y="2000" width="1880" height="40" fill="#2a2a28" opacity="0.5"/>`,
      glow(540, 1150, 820, '#ffcf80', 0.55),
      // двое дерутся в центре
      top(470 + wave(t, 1.5) * 24, 1130, 1.3, NARR.shirt, NARR.hair, 0.3),
      top(620 - wave(t, 1.5) * 24, 1180, 1.3, '#6a6a72', '#2a2018', 3.4),
      ring(4, 250, 1.25, 1, 3),
      ring(10, 360, 1.2, ten, 5),
      ring(16, 520, 1.15, hund, 7),
      ring(22, 690, 1.1, hund, 9),
      ring(28, 860, 1.05, hund, 11),
      ring(34, 1030, 1.0, hund, 13),
      // лампочка сверху: провод уходит к камере
      `<circle cx="540" cy="1150" r="30" fill="#fff6d8"/>${glow(540, 1150, 150, '#fff2c0', 0.9)}`,
      grade('#ffb060', 0.25),
    ];
    const tb = Math.max(0, t - cut), kB = ease(tb / Math.max(0.1, T - cut));
    const B = [
      `<rect width="1080" height="1920" fill="#120e0c"/>`,
      bricks(0, 0, 1080, 1920, '#3a2620', 'brk4', 1.1),
      `<rect width="1080" height="1920" fill="${grad([[0, '#000', 0.6], [0.5, '#000', 0.2], [1, '#000', 0.7]])}"/>`,
      pipes(300, '#2a2420'),
      bulb(540, 300, 300, t, 3, 1, 1),
      // силуэты толпы по краям
      ...[[90, 1900, 1.4], [990, 1900, 1.4], [230, 1800, 1.0], [860, 1800, 1.0]].map(([x, y, s], i) => person(x, y + 300, s, { ...GUYS[i], beard: false, sil: 'url(#silk)' })),
      man(540, 2300, 1.7, { ...TYLER, jacket: false, shirt: '#e8e0d0', arms: 'down', look: 0, frown: 0.25, blink: blink(t, 0.3), nod: wave(t, 0.3) * 0.4 }),
      `<rect width="1080" height="1920" fill="${grad([[0, '#000', 0.1], [0.75, '#000', 0], [1, '#000', 0.6]])}"/>`,
      grade('#ff9a50', 0.25),
      topShade(820, 0.55),
    ];
    def('<filter id="silk"><feFlood flood-color="#0a0806"/><feComposite in2="SourceAlpha" operator="in"/></filter>');
    return {
      cam: { z: 1 },
      els: [
        mix > 0 ? camG({ z: lerp(1.0, 1.1, kB), y: lerp(0, -40, kB) }, B) : '',
        mix < 1 ? camG({ z: zA, y: 0 }, A, 1 - mix) : '',
        mix < 1 ? `<g opacity="${1 - mix}">${topShade(820, 0.5)}</g>` : '',
      ],
    };
  },

  // 8. План 1: кухня старого дома, на столе стопки розового мыла, камера плывёт вдоль.
  //    Растворение → план 2: камера спускается по лестнице к приоткрытой двери подвала, из щели бьёт свет; на «подвал» дверь приоткрывается шире.
  stairs(t, T) {
    const cut = D + 3.4, mix = ease(clamp((t - cut) / 0.55));
    const kA = ease(clamp(t / (cut + 0.5)));
    const A = [
      `<rect width="1080" height="1920" fill="${V('#5a5a3e', 0.05, 0.45)}"/>`,
      ...[...Array(9)].map((_, i) => `<rect x="${i * 130}" y="0" width="60" height="1920" fill="#6a6a4a" opacity="0.35"/>`),
      `<path d="M240,300 q50,90 -20,170 q70,60 10,150 L360,620 L360,300 Z" fill="#7a6a4a" opacity="0.5"/>`,
      // окно с ночью и капающий кран, плита с кастрюлей пара
      `<rect x="620" y="420" width="340" height="420" fill="#0e1830"/><rect x="612" y="412" width="356" height="436" fill="none" stroke="#3a3428" stroke-width="18"/><rect x="786" y="420" width="8" height="420" fill="#3a3428"/>`,
      `<rect x="600" y="1000" width="420" height="30" fill="#3a3428"/><rect x="640" y="900" width="140" height="100" rx="12" fill="${V('#8a8a8a', 0.25, 0.3)}"/>${[0, 1, 2].map((i) => `<path d="M${680 + i * 30},880 q${14 * wave(t, 0.5, i)},-50 0,-100 q${-14 * wave(t, 0.5, i)},-50 0,-100" stroke="#fff" stroke-width="10" fill="none" opacity="0.25"/>`).join('')}`,
      // стол со стопками мыла
      `<rect x="0" y="1300" width="1080" height="620" fill="${V('#5a4030', 0.1, 0.4)}"/><rect x="0" y="1290" width="1080" height="30" fill="#6a4a34"/>`,
      ...[[160, 1290, 5], [360, 1290, 7], [560, 1290, 4], [760, 1290, 6], [940, 1290, 3]].map(([x, y, n]) => [...Array(n)].map((_, i) => soapBar(x + (i % 2) * 6, y - i * 52, 1.1)).join('')),
      soapBar(520, 1520, 1.6, 'kinoplot.film'),
      soapBar(300, 1600, 1.6),
      `<rect x="700" y="1440" width="260" height="200" rx="10" fill="#c8b48a"/><text x="830" y="1555" text-anchor="middle" font-family="Courier New,monospace" font-weight="700" font-size="36" fill="#5a3a2a" opacity="0.8">SOAP</text>`,
      glow(540, 1300, 600, '#ffcf80', 0.2),
      grade('#ffb080', 0.25),
      topShade(820, 0.5),
    ];
    const tb = Math.max(0, t - cut), kB = ease(tb / Math.max(0.1, T - cut)), open = ease(clamp((t - D - 5.4) / 0.8));
    const dw = lerp(40, 150, open);
    const B = [
      `<rect width="1080" height="1920" fill="#0c0a08"/>`,
      // стены лестничного пролёта в перспективе
      `<path d="M0,0 L340,700 L340,1500 L0,1920 Z" fill="${V('#2a2420', 0.1, 0.3)}"/><path d="M1080,0 L740,700 L740,1500 L1080,1920 Z" fill="${V('#241e1a', 0.1, 0.3)}"/>`,
      `<rect x="340" y="700" width="400" height="800" fill="#1a1410"/>`,
      // дверь подвала и свет из щели
      `<rect x="400" y="760" width="280" height="740" fill="${V('#3a2a1e', 0.1, 0.3)}"/>`,
      `<rect x="${540 - dw / 2 + 140 - dw / 2}" y="770" width="${dw}" height="720" fill="#ffd890"/>${glow(680 - dw / 2, 1130, 300 + dw * 3, '#ffcf80', 0.7)}`,
      `<path d="M${680 - dw},1500 L${680},1500 L${760 + dw * 2},1920 L${560 - dw * 3},1920 Z" fill="#ffd890" opacity="0.25"/>`,
      // ступени
      ...[...Array(9)].map((_, i) => { const q = i / 8, y = lerp(1500, 1920, q * q), w = lerp(400, 1080, q * q); return `<rect x="${540 - w / 2}" y="${y}" width="${w}" height="${8 + q * 30}" fill="#3a2e24"/><rect x="${540 - w / 2}" y="${y + 8 + q * 30}" width="${w}" height="${10 + q * 40}" fill="#1e1814"/>`; }),
      // перила
      `<path d="M120,1920 L360,1150" stroke="#4a3a2a" stroke-width="22"/>`,
      grade('#ffb060', 0.2),
      topShade(820, 0.5),
    ];
    return {
      cam: { z: 1 },
      els: [
        mix > 0 ? camG({ z: lerp(1.0, 1.35, kB), y: lerp(60, -120, kB) }, B) : '',
        mix < 1 ? camG({ z: lerp(1.05, 1.12, kA), x: lerp(80, -80, kA) }, A, 1 - mix) : '',
      ],
    };
  },
};

run(shots);
