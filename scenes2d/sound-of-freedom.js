// «Звук свободы» (Sound of Freedom, 2023) — 9 сцен в 2D-векторе. Имя плана = set сцены в videos/sound-of-freedom/script.json.
// Душный тропический вечер: золотисто-оранжевый свет и бирюзовые тени; офис в США — холодный голубой; Картахена ночью — неон.
// Спойлеры не рисуем: ни острова и «вечеринки», ни джунглей и лагеря, ни судьбы девочки.
import { run, person, setProportions, V, R, grad, glow, rnd, reseed, shade, lerp, ease, clamp, wave, def } from './core.js';

const PROPS = { head: 0.64, legs: 1.35, torso: 1.15, slim: 0.84, hand: 0.72 };
setProportions(PROPS);
const KID = { head: 0.92, legs: 0.95, torso: 0.85, slim: 0.8, hand: 0.8 };

// Тим: короткая тёмная стрижка, борода, чёрная футболка, значок агента на цепочке
const TIM = { shirt: '#22252b', pants: '#2c3038', skin: '#dba882', hair: '#3a2a1e', iris: '#4f7aa8', frown: 0.35, tee: true };
// Тим «под прикрытием»: пёстрая рубашка, золотая цепь
const TIMX = { ...TIM, shirt: '#16605c', tee: false, tropical: true, chain: true };
// отец Роберто: рубашка в клетку, кепка, усы
const DAD = { shirt: '#6f93b8', pants: '#3f4550', skin: '#b98260', hair: '#1c1612', beard: false, moustache: true, cap: '#a8323a', check: true, frown: 0.1 };
// Мигель: куртка не по размеру; Росио: косички, жёлтое платье, медальон
const MIGUEL = { ...KID, shirt: '#c2492e', pants: '#30425e', skin: '#bd8762', hair: '#1a1410', beard: false, frown: 0, smile: true, jacket: true };
const ROCIO = { ...KID, shirt: '#f0b83a', pants: '#f0b83a', skin: '#c48c66', hair: '#1a1410', beard: false, longHair: true, smile: true, frown: -0.1, medal: true, dress: true };
// «Жизель» у студии: блузка, длинные волосы, помада
const GISELLE = { shirt: '#e8e2d8', pants: '#2a2a32', skin: '#d6a27e', hair: '#5a3018', beard: false, longHair: true, smile: true, frown: -0.15, lips: true };
// бандиты в баре
const BAND1 = { shirt: '#ece6d6', pants: '#3a3430', skin: '#c08a62', hair: '#1a1410', beard: false, moustache: true, slim: 1.05, frown: 0.1, guayabera: true, chain: true };
const BAND2 = { shirt: '#1c1c22', pants: '#24242a', skin: '#a8724e', hair: '#141010', beard: false, frown: 0.3, fedora: '#e4dcc4' };

const D = 4 / 30; // AUDIO_DELAY
const blink = (t, ph = 0) => ((t + ph) % 3.7) < 0.13;
const topShade = (h = 950, a = 0.6) => `<rect width="1080" height="${h}" fill="${grad([[0, '#000', a], [0.6, '#000', a * 0.4], [1, '#000', 0]])}"/>`;
const grade = (c, op) => `<rect width="1080" height="1920" fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;
const camG = (cam, els, op = 1) => `<g opacity="${op}" transform="translate(${540 + (cam.x || 0)} ${960 + (cam.y || 0)}) scale(${cam.z || 1}) translate(-540 -960)">${els.join('\n')}</g>`;
const GOLD = '#f0b54a';

// ---------- персонажи ----------
function geo(x, y, s, o = {}) {
  const p = { ...PROPS, ...o };
  const hs = s * p.head, hr = 90 * hs;
  const pose = o.pose || 'stand';
  const legH = (pose === 'crouch' ? 90 : pose === 'sit' ? 0 : 210) * p.legs;
  const ty = y - legH * s, top = ty - 210 * s * p.torso;
  return { hs, hr, top, ty, legH, headY: top - hr * 0.8 + (o.nod || 0) * 6 * hs, sl: p.slim ?? 1, sy: top + 40 * s };
}
function pattern(id, z, body) { def(`<pattern id="${id}" width="${z}" height="${z}" patternUnits="userSpaceOnUse">${body}</pattern>`); return `url(#${id})`; }
function tropicalFill(s) {
  const z = Math.max(16, Math.round(70 * s));
  return pattern('tp' + z, z, `<rect width="${z}" height="${z}" fill="#16605c"/><path d="M${z * 0.1},${z * 0.55} Q${z * 0.3},${z * 0.1} ${z * 0.55},${z * 0.2} Q${z * 0.35},${z * 0.45} ${z * 0.1},${z * 0.55} Z" fill="#f08a3a"/><path d="M${z * 0.55},${z * 0.95} Q${z * 0.7},${z * 0.55} ${z * 0.98},${z * 0.6} Q${z * 0.8},${z * 0.9} ${z * 0.55},${z * 0.95} Z" fill="#f2c84a"/><circle cx="${z * 0.78}" cy="${z * 0.25}" r="${z * 0.09}" fill="#e85a7a"/><path d="M${z * 0.2},${z * 0.85} q${z * 0.1},${-z * 0.12} ${z * 0.2},0" stroke="#7ad0b0" stroke-width="${z * 0.05}" fill="none"/>`);
}
function checkFill(s, c) {
  const z = Math.max(10, Math.round(40 * s));
  return pattern('ck' + z + c.slice(1), z, `<rect width="${z}" height="${z}" fill="${c}"/><rect width="${z}" height="${z * 0.3}" fill="${shade(c, -0.25)}" opacity="0.7"/><rect width="${z * 0.3}" height="${z}" fill="${shade(c, -0.25)}" opacity="0.7"/><rect x="${z * 0.62}" width="${z * 0.06}" height="${z}" fill="#f0e8d8" opacity="0.5"/>`);
}
function medallion(x, y, r, glint = 0) {
  return `${glint > 0 ? glow(x, y, r * 6, '#ffe7a0', 0.6 * glint) : ''}<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.25}" fill="${R('#e8b040', 0.35, 0.3)}" stroke="#8a5a14" stroke-width="${r * 0.12}"/><ellipse cx="${x}" cy="${y}" rx="${r * 0.72}" ry="${r * 0.95}" fill="none" stroke="#fff0b8" stroke-width="${r * 0.06}" opacity="0.7"/><circle cx="${x}" cy="${y - r * 0.42}" r="${r * 0.2}" fill="#b07a20"/><path d="M${x - r * 0.35},${y + r * 0.7} L${x},${y - r * 0.22} L${x + r * 0.35},${y + r * 0.7} Z" fill="#b07a20"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.5}" r="${r * 0.14}" fill="#fff" opacity="${0.5 + 0.5 * glint}"/>`;
}
function dress(x, y, s, o) {
  const { hr, hs, top, ty, headY } = geo(x, y, s, o);
  const sk = o.skin, ey = headY + 2 * hs, lk = o.look || 0;
  let b = '', front = '';
  const torso = (fill, op = 1) => `<path d="M${x - 98 * s},${ty} L${x - 108 * s},${top + 30 * s} Q${x},${top - 10 * s} ${x + 108 * s},${top + 30 * s} L${x + 98 * s},${ty} Z" fill="${fill}" opacity="${op}"/>`;
  if (o.tee) {
    b += `<path d="M${x - 42 * s},${top - 4 * s} Q${x},${top + 36 * s} ${x + 42 * s},${top - 4 * s}" stroke="${shade(o.shirt, 0.25)}" stroke-width="${9 * s}" fill="none"/>`;
    b += `<rect x="${x - 98 * s}" y="${ty - 16 * s}" width="${196 * s}" height="${20 * s}" fill="#151515"/><rect x="${x - 16 * s}" y="${ty - 18 * s}" width="${32 * s}" height="${24 * s}" rx="${3 * s}" fill="#b0b0b0"/>`;
  }
  if (o.badge) {
    b += `<path d="M${x - 34 * s},${top + 4 * s} L${x},${top + 108 * s} L${x + 34 * s},${top + 4 * s}" stroke="#9a9a9a" stroke-width="${3 * s}" fill="none"/>`;
    b += `<path d="M${x},${top + 96 * s} l${24 * s},${10 * s} l${-4 * s},${30 * s} l${-20 * s},${14 * s} l${-20 * s},${-14 * s} l${-4 * s},${-30 * s} Z" fill="${V('#e0b050', 0.35, 0.3)}" stroke="#7a5414" stroke-width="${2 * s}"/>`;
  }
  if (o.tropical) {
    b += torso(tropicalFill(s));
    b += [-1, 1].map((sd) => `<path d="M${x + sd * 6 * s},${top + 4 * s} L${x + sd * 64 * s},${top - 2 * s} L${x + sd * 44 * s},${top + 60 * s} Z" fill="${shade('#16605c', 0.1)}"/>`).join('');
    b += `<path d="M${x - 10 * s},${top + 4 * s} L${x},${top + 70 * s} L${x + 10 * s},${top + 4 * s} Z" fill="${sk}"/>`;
  }
  if (o.guayabera) {
    [-1, 1].forEach((sd) => { b += `<path d="M${x + sd * 50 * s},${top + 30 * s} L${x + sd * 50 * s},${ty}" stroke="${shade(o.shirt, -0.15)}" stroke-width="${5 * s}"/><path d="M${x + sd * 70 * s},${top + 30 * s} L${x + sd * 70 * s},${ty}" stroke="${shade(o.shirt, -0.15)}" stroke-width="${5 * s}"/><rect x="${x + sd * 60 * s - 26 * s}" y="${ty - 110 * s}" width="${52 * s}" height="${44 * s}" rx="${4 * s}" fill="none" stroke="${shade(o.shirt, -0.2)}" stroke-width="${3 * s}"/>`; });
    b += `<path d="M${x - 40 * s},${top - 4 * s} L${x},${top + 46 * s} L${x + 40 * s},${top - 4 * s}" fill="${sk}"/>`;
  }
  if (o.chain) b += `<path d="M${x - 40 * s},${top + 2 * s} Q${x},${top + 92 * s} ${x + 40 * s},${top + 2 * s}" stroke="${GOLD}" stroke-width="${7 * s}" fill="none" stroke-dasharray="${8 * s} ${3 * s}"/>`;
  if (o.check) {
    b += torso(checkFill(s, o.shirt));
    b += `<path d="M${x - 44 * s},${top - 6 * s} L${x},${top + 40 * s} L${x + 44 * s},${top - 6 * s} L${x + 50 * s},${top + 20 * s} L${x},${top + 56 * s} L${x - 50 * s},${top + 20 * s} Z" fill="${shade(o.shirt, 0.2)}"/>`;
    b += [0, 1, 2].map((i) => `<circle cx="${x}" cy="${top + 80 * s + i * 50 * s}" r="${5 * s}" fill="#f0e8d8"/>`).join('');
  }
  if (o.jacket) {
    b += `<path d="M${x - 26 * s},${top} L${x + 26 * s},${top} L${x + 22 * s},${ty} L${x - 22 * s},${ty} Z" fill="#e8e0cc"/>`;
    b += [-1, 1].map((sd) => `<path d="M${x + sd * 26 * s},${top} L${x + sd * 70 * s},${top - 10 * s} L${x + sd * 56 * s},${top + 50 * s} Z" fill="${shade(o.shirt, -0.2)}"/><rect x="${x + sd * 70 * s - 20 * s}" y="${ty - 80 * s}" width="${40 * s}" height="${8 * s}" fill="${shade(o.shirt, -0.3)}"/>`).join('');
    b += `<path d="M${x - 98 * s},${ty} L${x - 104 * s},${ty + 40 * s} L${x + 104 * s},${ty + 40 * s} L${x + 98 * s},${ty} Z" fill="${V(o.shirt, 0.1, 0.3)}"/>`;
  }
  if (o.dress) {
    b += `<path d="M${x - 98 * s},${ty - 30 * s} L${x - 130 * s},${ty + 120 * s} Q${x},${ty + 140 * s} ${x + 130 * s},${ty + 120 * s} L${x + 98 * s},${ty - 30 * s} Z" fill="${V(o.shirt, 0.2, 0.25)}"/>`;
    b += `<path d="M${x - 40 * s},${top - 4 * s} Q${x},${top + 30 * s} ${x + 40 * s},${top - 4 * s}" stroke="#fff6e0" stroke-width="${10 * s}" fill="none"/>`;
  }
  if (o.medal) b += `<path d="M${x - 30 * s},${top + 2 * s} Q${x},${top + 70 * s} ${x + 30 * s},${top + 2 * s}" stroke="${GOLD}" stroke-width="${3 * s}" fill="none"/>` + medallion(x, top + 78 * s, 13 * s, 0.3);
  if (o.blouse) b += `<path d="M${x - 40 * s},${top - 4 * s} L${x},${top + 50 * s} L${x + 40 * s},${top - 4 * s}" fill="${sk}"/>`;
  // лицо
  if (o.lips) front += `<path d="M${x - 18 * hs},${ey + 52 * hs} Q${x},${ey + 64 * hs} ${x + 18 * hs},${ey + 52 * hs} Q${x},${ey + 48 * hs} ${x - 18 * hs},${ey + 52 * hs} Z" fill="#c0303a"/>`;
  if (o.shock) front += `<ellipse cx="${x}" cy="${ey + 60 * hs}" rx="${15 * hs}" ry="${20 * hs * o.shock}" fill="#4a1a14"/>`;
  if (o.grin) {
    front += `<path d="M${x - 30 * hs},${ey + 46 * hs} Q${x},${ey + 84 * hs} ${x + 30 * hs},${ey + 46 * hs} Z" fill="#6a2420"/><path d="M${x - 26 * hs},${ey + 48 * hs} Q${x},${ey + 54 * hs} ${x + 26 * hs},${ey + 48 * hs}" stroke="#fff" stroke-width="${6 * hs}" fill="none"/>`;
  }
  if (o.shades != null && o.shades > 0) {
    const dy = lerp(-70, 0, o.shades) * hs;
    front += `<g transform="translate(0 ${dy})">${[-1, 1].map((sd) => `<path d="M${x + sd * 34 * hs - 30 * hs},${ey - 18 * hs} L${x + sd * 34 * hs + 30 * hs},${ey - 18 * hs} Q${x + sd * 34 * hs + 28 * hs},${ey + 22 * hs} ${x + sd * 34 * hs},${ey + 20 * hs} Q${x + sd * 34 * hs - 28 * hs},${ey + 22 * hs} ${x + sd * 34 * hs - 30 * hs},${ey - 18 * hs} Z" fill="${grad([[0, '#2a3a4a'], [1, '#0a0e14']])}" stroke="#c8a040" stroke-width="${3 * hs}"/>`).join('')}<path d="M${x - 4 * hs},${ey - 14 * hs} L${x + 4 * hs},${ey - 14 * hs}" stroke="#c8a040" stroke-width="${4 * hs}"/><path d="M${x - 52 * hs},${ey - 12 * hs} l${18 * hs},${-2 * hs}" stroke="#fff" stroke-width="${3 * hs}" opacity="0.6"/></g>`;
  }
  if (o.braids) [-1, 1].forEach((sd) => { front += `<path d="M${x + sd * hr * 0.95},${headY + hr * 0.3} Q${x + sd * hr * 1.15},${headY + hr * 1.2} ${x + sd * hr * 0.9},${headY + hr * 1.8}" stroke="${o.hair}" stroke-width="${22 * hs}" fill="none" stroke-linecap="round"/><circle cx="${x + sd * hr * 0.9}" cy="${headY + hr * 1.8}" r="${10 * hs}" fill="#e84a5a"/>`; });
  return { b, front };
}
function man(x, y, s, o) {
  const { b, front } = dress(x, y, s, o);
  const body = person(x, y, s, { ...o, overlay: b });
  if (!front) return body;
  const tr = [o.lean ? `rotate(${o.lean} ${x} ${y})` : '', o.rot ? `rotate(${o.rot} ${o.rx ?? x} ${o.ry ?? y})` : ''].filter(Boolean).join(' ');
  return `${body}<g${tr ? ` transform="${tr}"` : ''}>${front}</g>`;
}
// рука от плеча к точке (рукопожатие, протянутая рука)
function armTo(x, y, s, o, side, px, py) {
  const g = geo(x, y, s, o), sx = x + side * 108 * s * g.sl;
  return `<g filter="url(#soft)"><path d="M${sx},${g.sy} Q${lerp(sx, px, 0.5) + side * 40 * s},${lerp(g.sy, py, 0.7)} ${px},${py}" stroke="${V(o.shirt, 0.25, 0.2)}" stroke-width="${60 * s * g.sl}" fill="none" stroke-linecap="round"/><circle cx="${px}" cy="${py}" r="${27 * s * (o.hand ?? PROPS.hand)}" fill="${R(o.skin)}"/></g>`;
}

// ---------- окружение ----------
// холмы Тегусигальпы, плотно застроенные цветными домиками
function hillTown(y0, band, sc, n, sd, night = false, sway = 0) {
  reseed(sd);
  const pal = night ? ['#2a2a3a', '#33304a', '#2a3440', '#3a2e3a'] : ['#e8a060', '#5fa8b8', '#e86a5a', '#f0d070', '#8ab870', '#d890b0', '#f4efe2'];
  let g = `<path d="M-100,${y0 + 20} Q200,${y0 - band * 0.25} 520,${y0 - band * 0.1} T1200,${y0 - band * 0.2} L1200,${y0 + band + 600} L-100,${y0 + band + 600} Z" fill="${night ? '#14161f' : V('#9a8a5a', 0.1, 0.3)}"/>`;
  const items = [];
  for (let i = 0; i < n; i++) items.push([rnd() * 1300 - 110 + sway, y0 + rnd() * band, (32 + rnd() * 34) * sc, (24 + rnd() * 26) * sc, pal[Math.floor(rnd() * pal.length)], rnd()]);
  items.sort((a, b2) => a[1] - b2[1]);
  for (const [x, y, w, h, c, r] of items) {
    g += `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${c}"/><rect x="${x - 3 * sc}" y="${y - h - 5 * sc}" width="${w + 6 * sc}" height="${6 * sc}" fill="${night ? '#1a1820' : shade(c, -0.35)}"/>`;
    if (night) { if (r < 0.55) g += `<rect x="${x + w * 0.3}" y="${y - h * 0.7}" width="${w * 0.25}" height="${h * 0.3}" fill="#ffc870" opacity="0.9"/>`; }
    else g += `<rect x="${x + w * 0.3}" y="${y - h * 0.7}" width="${w * 0.22}" height="${h * 0.32}" fill="${shade(c, -0.45)}"/>`;
  }
  return g;
}
function palm(x, y, s, t, ph = 0, c = '#2a5a3a') {
  const sw = wave(t, 0.25, ph) * 4;
  let g = `<path d="M${x},${y} Q${x + 30 * s},${y - 260 * s} ${x + 10 * s},${y - 520 * s}" stroke="#6a5038" stroke-width="${22 * s}" fill="none"/>`;
  for (let i = 0; i < 7; i++) { const a = (-160 + i * 50 + sw) * Math.PI / 180, ex = x + 10 * s + Math.cos(a) * 230 * s, ey = y - 520 * s + Math.sin(a) * 120 * s + 60 * s; g += `<path d="M${x + 10 * s},${y - 520 * s} Q${lerp(x + 10 * s, ex, 0.5)},${y - 600 * s} ${ex},${ey}" stroke="${c}" stroke-width="${26 * s}" fill="none" stroke-linecap="round"/>`; }
  return g;
}
function bougainvillea(x, y, r, sd) { reseed(sd); let g = ''; for (let i = 0; i < 16; i++) g += `<circle cx="${x + (rnd() - 0.5) * r * 2}" cy="${y + (rnd() - 0.5) * r}" r="${r * (0.12 + rnd() * 0.14)}" fill="${rnd() < 0.7 ? '#e0408a' : '#3a7a3a'}" opacity="0.92"/>`; return g; }
function balcony(x, y, w, c = '#6a3e22') {
  let g = `<rect x="${x}" y="${y - 10}" width="${w}" height="18" fill="${V(c, 0.3, 0.3)}"/><rect x="${x}" y="${y + 90}" width="${w}" height="14" fill="${shade(c, -0.2)}"/>`;
  for (let i = 0; i <= w / 22; i++) g += `<rect x="${x + i * 22}" y="${y}" width="8" height="92" fill="${shade(c, -0.1)}"/>`;
  return g + `<rect x="${x - 6}" y="${y + 104}" width="${w + 12}" height="26" fill="${shade(c, -0.35)}"/>`;
}
function plane(x, y, s, rot = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M-120,0 Q-110,-14 90,-12 Q130,-8 132,0 Q130,8 90,10 L-110,10 Z" fill="#f4f0ea"/><path d="M-10,-6 L-50,-70 L-25,-70 L35,-6 Z M-10,6 L-40,50 L-18,50 L30,6 Z" fill="#dcd6cc"/><path d="M-105,-6 L-125,-44 L-108,-44 L-80,-8 Z" fill="#e0a040"/>${[...Array(8)].map((_, i) => `<circle cx="${-60 + i * 18}" cy="-3" r="3" fill="#3a5a7a"/>`).join('')}</g>`;
}
function van(x, y, s, kids = 0, t = 0) {
  return `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#soft)"><rect x="-300" y="-300" width="600" height="270" rx="34" fill="${V('#5a5e66', 0.2, 0.35)}"/><path d="M200,-300 L280,-300 Q330,-290 340,-200 L340,-40 L200,-40 Z" fill="${V('#4a4e56', 0.2, 0.35)}"/><rect x="215" y="-280" width="100" height="90" rx="12" fill="#0c121c"/><rect x="-260" y="-270" width="200" height="110" rx="14" fill="#0c121c"/><rect x="-40" y="-270" width="200" height="110" rx="14" fill="#0c121c"/>`
    + (kids ? [[-200, '#bd8762', false], [-120, '#c48c66', true]].map(([kx, sk, girl], i) => `<g opacity="${kids}"><ellipse cx="${kx}" cy="-200" rx="34" ry="36" fill="${R(sk)}"/><ellipse cx="${kx}" cy="-226" rx="36" ry="20" fill="#1a1410"/>${girl ? `<path d="M${kx - 36},-220 Q${kx - 44},-170 ${kx - 34},-160 M${kx + 36},-220 Q${kx + 44},-170 ${kx + 34},-160" stroke="#1a1410" stroke-width="14" fill="none"/>` : ''}<circle cx="${kx - 12}" cy="-200" r="6" fill="#fff"/><circle cx="${kx + 12}" cy="-200" r="6" fill="#fff"/><circle cx="${kx - 12 + wave(t, 0.4, i) * 2}" cy="-199" r="3.5" fill="#120a06"/><circle cx="${kx + 12 + wave(t, 0.4, i) * 2}" cy="-199" r="3.5" fill="#120a06"/><path d="M${kx - 10},-178 Q${kx},-184 ${kx + 10},-178" stroke="#5a2a20" stroke-width="3" fill="none"/><circle cx="${kx + 28}" cy="-182" r="12" fill="${R(sk)}"/></g>`).join('') + `<rect x="-260" y="-270" width="200" height="110" rx="14" fill="#9ab0d0" opacity="0.18"/>` : '')
    + `<rect x="-300" y="-110" width="640" height="16" fill="#3a3e44"/><circle cx="-180" cy="-30" r="58" fill="#141414"/><circle cx="210" cy="-30" r="58" fill="#141414"/><circle cx="-180" cy="-30" r="24" fill="#6a6a6a"/><circle cx="210" cy="-30" r="24" fill="#6a6a6a"/><rect x="330" y="-120" width="14" height="30" fill="#3a3a3a"/></g>`;
}
function policeCar(x, y, s, t) {
  const ph = Math.floor(t * 4) % 2;
  return `${glow(x - 60 * s, y - 230 * s, 420 * s, ph ? '#ff3040' : '#3060ff', 0.45)}<g transform="translate(${x} ${y}) scale(${s})" filter="url(#soft)"><rect x="-280" y="-130" width="560" height="110" rx="30" fill="${V('#eceae4', 0.15, 0.35)}"/><path d="M-170,-130 L-120,-210 L130,-210 L190,-130 Z" fill="${V('#1a1c22', 0.2, 0.3)}"/><path d="M-150,-135 L-110,-198 L-10,-198 L-10,-135 Z M10,-135 L10,-198 L120,-198 L165,-135 Z" fill="#1a2430" opacity="0.9"/><rect x="-280" y="-90" width="560" height="34" fill="#1a1c22"/><rect x="-70" y="-232" width="70" height="24" rx="6" fill="${ph ? '#ff4050' : '#6a2a30'}"/><rect x="0" y="-232" width="70" height="24" rx="6" fill="${ph ? '#2a3a6a' : '#4070ff'}"/><circle cx="-170" cy="-20" r="54" fill="#141414"/><circle cx="170" cy="-20" r="54" fill="#141414"/><circle cx="-170" cy="-20" r="22" fill="#8a8a8a"/><circle cx="170" cy="-20" r="22" fill="#8a8a8a"/></g>`;
}
function neon(x, y, txt, c, size, op = 1) {
  return `<g opacity="${op}">${glow(x, y - size * 0.35, size * txt.length * 0.5, c, 0.35)}<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="${size}" fill="none" stroke="${c}" stroke-width="${size * 0.08}">${txt}</text><text x="${x}" y="${y}" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="${size}" fill="#fff" opacity="0.6">${txt}</text></g>`;
}
function softbox(x, y, s, on = 0.15, rot = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0,0 L-60,420 M0,0 L60,420 M0,0 L0,430" stroke="#2a2a2a" stroke-width="10"/><rect x="-8" y="-260" width="16" height="260" fill="#2a2a2a"/><path d="M-130,-480 L130,-480 L90,-260 L-90,-260 Z" fill="#1e1e22"/><path d="M-118,-470 L118,-470 L84,-272 L-84,-272 Z" fill="#f4f0e6" opacity="${0.25 + on}"/></g>${on > 0.3 ? glow(x, y - 380 * s, 300 * s, '#fff6e0', on * 0.5) : ''}`;
}
function foldChair(x, y, s, tip = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${tip}) scale(${s})" filter="url(#soft)"><path d="M-70,0 L-60,-260 M70,0 L60,-260 M-70,0 L60,-150 M70,0 L-60,-150" stroke="#8a8a90" stroke-width="12"/><rect x="-70" y="-300" width="140" height="80" rx="10" fill="${V('#b04a3a', 0.2, 0.3)}"/><rect x="-80" y="-160" width="160" height="26" rx="8" fill="${V('#b04a3a', 0.2, 0.3)}"/></g>`;
}
function sneaker(x, y, s, rot = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" filter="url(#soft)"><path d="M-80,0 Q-82,-46 -30,-52 L10,-70 Q40,-74 46,-40 Q90,-30 96,0 Z" fill="${V('#f2efe8', 0.15, 0.25)}"/><rect x="-84" y="-6" width="184" height="16" rx="7" fill="#e04a5a"/><path d="M-10,-56 L20,-40 M0,-62 L30,-46" stroke="#3a3a3a" stroke-width="4"/><path d="M50,-34 Q70,-28 80,-14" stroke="#4a8ad0" stroke-width="10" fill="none"/></g>`;
}
function photoCard(x, y, w, rot, sd, kid = true) {
  reseed(sd);
  const sk = ['#c48c66', '#bd8762', '#d6a27e', '#a8724e'][Math.floor(rnd() * 4)], hc = ['#1a1410', '#3a2414', '#6a4420'][Math.floor(rnd() * 3)], bg = ['#8ab0c8', '#c8b08a', '#a8c8a0', '#d0a0a0'][Math.floor(rnd() * 4)];
  const h = w * 1.2, fx = 0, fy = -h * 0.12, r = w * 0.2;
  return `<g transform="translate(${x} ${y}) rotate(${rot})" filter="url(#soft)"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="#f4f0e6"/><rect x="${-w * 0.42}" y="${-h * 0.44}" width="${w * 0.84}" height="${h * 0.66}" fill="${bg}"/><path d="M${-w * 0.3},${h * 0.22} Q${fx},${fy + r * 0.8} ${w * 0.3},${h * 0.22} Z" fill="${shade(bg, -0.3)}"/><ellipse cx="${fx}" cy="${fy}" rx="${r}" ry="${r * 1.1}" fill="${sk}"/><path d="M${fx - r * 1.05},${fy} Q${fx},${fy - r * 1.6} ${fx + r * 1.05},${fy} Q${fx},${fy - r * 0.6} ${fx - r * 1.05},${fy} Z" fill="${hc}"/><circle cx="${fx - r * 0.35}" cy="${fy + r * 0.05}" r="${r * 0.1}" fill="#1a1410"/><circle cx="${fx + r * 0.35}" cy="${fy + r * 0.05}" r="${r * 0.1}" fill="#1a1410"/><circle cx="0" cy="${-h / 2 + 4}" r="${w * 0.06}" fill="#d03030"/></g>`;
}

// ---------- сцены ----------
const shots = {
  // 1. План 1 (день): улица Тегусигальпы, отец ведёт сына и дочку за руки к студии «Casting», в дверях улыбается «скаут» с планшетом.
  //    На «а через пару часов» растворение → план 2 (вечер): пустая студия, погасшие софтбоксы, упавший стул, детская кроссовка; в дверях отец в шоке.
  hook(t, T) {
    const cut = D + 3.15, mix = ease(clamp((t - cut) / 0.55));
    const kA = ease(clamp(t / (cut + 0.5))), walk = t * 2.2, wx = lerp(-40, 60, kA);
    const st = (ph) => Math.sin(walk * Math.PI + ph);
    const A = [
      `<rect width="1080" height="1920" fill="${grad([[0, '#f6c98a'], [0.35, '#f2d8a8'], [0.5, '#e8c890']])}"/>`,
      glow(860, 520, 520, '#fff2c8', 0.6),
      hillTown(560, 260, 0.75, 120, 3),
      hillTown(760, 220, 1.0, 60, 5),
      // фасад студии справа: розовая штукатурка, стеклянная дверь, вывеска, плакат с ребёнком-моделью
      `<rect x="560" y="720" width="620" height="1200" fill="${V('#e9a8a0', 0.1, 0.3)}"/><rect x="560" y="720" width="620" height="40" fill="#c98880"/>`,
      `<rect x="640" y="790" width="380" height="90" rx="8" fill="#2a2a34"/><text x="830" y="852" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="54" fill="${GOLD}" letter-spacing="6">CASTING</text>${glow(830, 835, 220, GOLD, 0.25)}`,
      `<rect x="860" y="930" width="190" height="250" fill="#f4f0e6"/><rect x="872" y="942" width="166" height="180" fill="#8ab0d0"/><ellipse cx="955" cy="1010" rx="36" ry="40" fill="#d6a27e"/><path d="M915,1010 Q955,950 995,1010 Q955,985 915,1010 Z" fill="#3a2414"/><path d="M935,1030 Q955,1046 975,1030" stroke="#7a2a24" stroke-width="5" fill="none"/><path d="M905,1122 Q955,1060 1005,1122 Z" fill="#f0b83a"/><text x="955" y="1160" text-anchor="middle" font-family="Arial" font-weight="700" font-size="26" fill="#c0303a">MODELOS</text>`,
      `<rect x="640" y="960" width="190" height="560" fill="#2a3038"/><rect x="652" y="972" width="166" height="536" fill="${grad([[0, '#9ab8c8'], [1, '#4a6070']])}" opacity="0.8"/><path d="M670,990 L700,990 L660,1200 Z" fill="#fff" opacity="0.25"/>`,
      `<rect x="560" y="1500" width="620" height="40" fill="#c8b8a0"/>`,
      // тротуар
      `<rect x="-20" y="1520" width="1120" height="420" fill="${V('#c8b090', 0.1, 0.35)}"/>${[...Array(8)].map((_, i) => `<rect x="${i * 150 - 20}" y="1520" width="4" height="420" fill="#a89070" opacity="0.6"/>`).join('')}`,
      palm(110, 1530, 1.0, t, 0),
      // «скаут»: машет и улыбается
      man(735, 1520, 0.95, { ...GISELLE, blouse: true, arms: 'raise', look: -1, blink: blink(t, 0.7), nod: wave(t, 0.6) * 0.4 }),
      // отец и дети идут к двери
      `<g transform="translate(${wx} 0)">`,
      man(250, 1720, 0.9, { ...MIGUEL, arms: 'raise', look: 0.6, step: st(0), blink: blink(t, 0.2), nod: Math.abs(st(0)) * 0.6 }),
      man(640, 1720, 0.9, { ...ROCIO, braids: true, arms: 'down', look: 0.4, step: st(1), blink: blink(t, 1.1), nod: Math.abs(st(1)) * 0.6 }),
      man(440, 1760, 1.2, { ...DAD, arms: 'down', look: 0.7, smile: true, step: st(0.5), blink: blink(t, 2), nod: Math.abs(st(0.5)) * 0.5 }),
      `</g>`,
      grade('#ffb060', 0.25),
      topShade(820, 0.45),
    ];
    const tb = Math.max(0, t - cut), kB = ease(tb / Math.max(0.1, T - cut)), empty = ease(clamp((t - D - 4.45) / 0.8));
    const B = [
      `<rect width="1080" height="1920" fill="${V('#3a3640', 0.05, 0.4)}"/>`,
      // дверной проём в глубине, из коридора тёплый свет; в нём отец
      `<rect x="0" y="1400" width="1080" height="540" fill="${V('#4a4450', 0.05, 0.35)}"/>${[...Array(7)].map((_, i) => `<path d="M${540 + (i - 3) * 60},1400 L${540 + (i - 3) * 320},1920" stroke="#3a3440" stroke-width="3"/>`).join('')}`,
      `<rect x="340" y="560" width="400" height="860" fill="${grad([[0, '#f2c070'], [1, '#c07a3a']])}"/>${glow(540, 900, 520, '#ffc878', 0.5)}`,
      `<rect x="320" y="540" width="440" height="22" fill="#2a2420"/><rect x="320" y="540" width="22" height="880" fill="#2a2420"/><rect x="738" y="540" width="22" height="880" fill="#2a2420"/>`,
      `<path d="M340,1420 L740,1420 L1000,1920 L80,1920 Z" fill="#ffc878" opacity="0.16"/>`,
      man(540, 1440, 1.2, { ...DAD, arms: 'down', look: lerp(0.5, 0, kB), frown: lerp(0, -0.55, kB), shock: lerp(0.4, 1, empty), blink: false, lookUp: 0.2 }),
      // фон-циклорама слева, софтбоксы, упавший стул, кроссовка
      `<path d="M-20,700 L300,700 L300,1600 Q140,1650 -20,1620 Z" fill="${V('#d8d0e0', 0.05, 0.45)}" opacity="0.85"/>`,
      softbox(120, 1420, 0.9, 0.05, -6),
      softbox(970, 1440, 0.95, 0.05, 8),
      foldChair(210, 1520, 0.95, 0),
      foldChair(860, 1500, 0.95, 84),
      sneaker(480, 1500, 1.15, -12),
      `<g transform="translate(640 1490) rotate(30)"><rect x="-26" y="-8" width="52" height="16" rx="8" fill="#e84a5a"/><circle cx="-22" cy="0" r="10" fill="#f0b83a"/></g>`,
      grade('#8a7aff', 0.18),
      topShade(820, 0.5),
    ];
    return {
      cam: { z: 1 },
      els: [
        mix > 0 ? camG({ z: lerp(1.0, 1.12, kB), y: lerp(0, 60, kB) }, B) : '',
        mix < 1 ? camG({ z: lerp(1.02, 1.08, kA), x: lerp(10, -30, kA) }, A, 1 - mix) : '',
      ],
    };
  },

  // 2. План 1: ночь, серпантин над огнями Тегусигальпы, фургон без фар уезжает, в заднем окне лица брата и сестры.
  //    На «за тысячи километров» растворение → план 2: карта, золотая дуга тянется из Гондураса на север, в США.
  map(t, T) {
    const cut = D + 2.55, mix = ease(clamp((t - cut) / 0.55));
    const kA = ease(clamp(t / (cut + 0.5)));
    const A = [
      `<rect width="1080" height="1920" fill="${grad([[0, '#060a16'], [0.5, '#121a30'], [1, '#1a1a26']])}"/>`,
      (() => { reseed(4); let g = ''; for (let i = 0; i < 50; i++) g += `<circle cx="${rnd() * 1080}" cy="${rnd() * 760}" r="${rnd() < 0.1 ? 2.4 : 1.2}" fill="#fff" opacity="${0.3 + rnd() * 0.5}"/>`; return g; })(),
      `<circle cx="820" cy="420" r="54" fill="#f2ecd8"/>${glow(820, 420, 260, '#c8d4ff', 0.35)}`,
      hillTown(820, 380, 0.7, 260, 7, true, -kA * 30),
      hillTown(1060, 200, 0.9, 50, 8, true, -kA * 60),
      glow(540, 1100, 700, '#ffb060', 0.12),
      // серпантин
      `<path d="M-100,1440 Q300,1380 600,1410 T1200,1370 L1200,1500 Q800,1530 540,1520 T-100,1560 Z" fill="#2a2a30"/><path d="M-100,1480 Q300,1425 600,1455 T1200,1420" stroke="#e8e0b0" stroke-width="5" stroke-dasharray="40 30" fill="none" opacity="0.5"/>`,
      `<rect x="-20" y="1520" width="1120" height="420" fill="#0e0e14"/>`,
      van(lerp(300, 760, kA), 1490, 1.0, 1, t),
      `<rect x="${lerp(300, 760, kA) + 340}" y="1360" width="26" height="40" fill="#3a1010"/>`,
      grade('#4a6aff', 0.2),
      topShade(820, 0.5),
    ];
    const tb = Math.max(0, t - cut), kB = ease(tb / Math.max(0.1, T - cut)), arc = ease(clamp((t - D - 2.7) / 1.5)), us = ease(clamp((t - D - 4.0) / 0.4));
    const land = 'M-40,720 L1120,720 L1120,900 L980,950 L930,1000 L905,1070 L880,1010 L800,1010 L700,1035 L650,1100 L670,1180 L730,1215 L770,1190 L790,1250 L745,1285 L800,1300 L870,1300 L890,1340 L850,1370 L890,1420 L950,1440 L1000,1420 L1120,1400 L1120,1760 L990,1760 L930,1560 L890,1480 L830,1430 L760,1380 L690,1340 L620,1290 L560,1220 L500,1150 L440,1080 L360,1020 L330,1050 L340,990 L280,940 L200,870 L120,800 L-40,780 Z';
    const hx = 815, hy = 1305, ux = 300, uy = 960;
    const pathD = `M${hx},${hy} Q${470},${1010} ${ux},${uy}`;
    const B = [
      `<rect width="1080" height="1920" fill="${grad([[0, '#0a2228'], [1, '#06161c']])}"/>`,
      (() => { let g = ''; for (let i = 0; i < 14; i++) g += `<path d="M0,${700 + i * 80} L1080,${700 + i * 80}" stroke="#2a5a5a" stroke-width="1.5" opacity="0.35"/>`; for (let i = 0; i < 10; i++) g += `<path d="M${i * 120},600 L${i * 120},1920" stroke="#2a5a5a" stroke-width="1.5" opacity="0.35"/>`; return g; })(),
      `<path d="${land}" fill="${V('#c8a468', 0.15, 0.35)}" stroke="#f0d8a0" stroke-width="4" opacity="0.95"/>`,
      // границы
      `<path d="M300,975 Q480,1000 640,1060" stroke="#7a5a30" stroke-width="4" stroke-dasharray="12 8" fill="none"/><path d="M760,1265 L830,1250" stroke="#7a5a30" stroke-width="4" stroke-dasharray="10 8"/><path d="M895,1430 L940,1500" stroke="#7a5a30" stroke-width="4" stroke-dasharray="10 8"/>`,
      `<text x="640" y="880" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="64" fill="#5a4020" opacity="0.8">США</text>`,
            `<text x="${hx + 10}" y="${hy + 75}" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="38" fill="#fff4d8">ГОНДУРАС</text>`,
      `<path d="${pathD}" stroke="${GOLD}" stroke-width="10" fill="none" stroke-linecap="round" pathLength="1" stroke-dasharray="${arc} 1"/>${glow(hx, hy, 90, '#ff6040', 0.7)}<circle cx="${hx}" cy="${hy}" r="16" fill="#ff5a3a" stroke="#fff" stroke-width="5"/>`,
      us > 0 ? `${glow(ux, uy, 160 * us * (1 + 0.15 * wave(t, 1.2)), GOLD, 0.8)}<circle cx="${ux}" cy="${uy}" r="${18 * us}" fill="${GOLD}" stroke="#fff" stroke-width="5"/>` : '',
      grade('#ffb060', 0.15),
      topShade(820, 0.45),
    ];
    return {
      cam: { z: 1 },
      els: [
        mix > 0 ? camG({ z: lerp(1.15, 1.0, kB), x: lerp(-80, 0, kB), y: lerp(-100, 40, kB) }, B) : '',
        mix < 1 ? camG({ z: lerp(1.0, 1.08, kA), x: lerp(30, -40, kA) }, A, 1 - mix) : '',
      ],
    };
  },

  // 3. Тёмный офис в США, холодный свет мониторов; за Тимом стена с фотографиями пропавших детей и красными нитями, фото всё прибавляются.
  //    Тим держит ещё одно фото и устало смотрит; на «фотографии» камера уходит к стене.
  office(t, T) {
    const k = ease(t / T), more = clamp((t - D - 1.0) / 3.6), look = ease(clamp((t - D - 3.9) / 0.6));
    reseed(21);
    const pins = [];
    for (let i = 0; i < 26; i++) pins.push([590 + (i % 5) * 92 + (rnd() - 0.5) * 30, 790 + Math.floor(i / 5) * 128 + (rnd() - 0.5) * 30, (rnd() - 0.5) * 14, 40 + i]);
    const shown = 6 + Math.floor(more * 20);
    let strings = '';
    for (let i = 1; i < shown; i++) if (i % 3 !== 0) { const a = pins[i - 1], b = pins[i]; strings += `<path d="M${a[0]},${a[1] - 34} Q${(a[0] + b[0]) / 2},${(a[1] + b[1]) / 2 + 20} ${b[0]},${b[1] - 34}" stroke="#d03030" stroke-width="3" fill="none" opacity="0.85"/>`; }
    return {
      cam: { z: lerp(1.0, 1.12, k), x: lerp(40, -60 - 60 * look, k), y: lerp(0, -20, k) },
      els: [
        `<rect width="1080" height="1920" fill="${V('#1a2230', 0.05, 0.4)}"/>`,
        // жалюзи с ночным светом
        `<rect x="40" y="380" width="380" height="560" fill="#0a1424"/>${[...Array(14)].map((_, i) => `<rect x="40" y="${380 + i * 40}" width="380" height="18" fill="#3a4a5e" opacity="0.8"/>`).join('')}${glow(230, 600, 260, '#6a9aff', 0.2)}`,
        // пробковая доска
        `<rect x="540" y="720" width="520" height="700" rx="8" fill="${V('#a8784a', 0.15, 0.3)}" stroke="#5a3a22" stroke-width="16"/>`,
        `<g transform="translate(600 1320)"><rect x="0" y="0" width="200" height="80" fill="#e8e4da"/><path d="M20,30 Q60,10 90,40 T170,30" stroke="#6a8aa0" stroke-width="8" fill="none"/></g>`,
        ...pins.slice(0, shown).map(([x, y, r, sd]) => photoCard(x, y, 72, r, sd)),
        strings,
        `<text x="800" y="1395" text-anchor="middle" font-family="Courier New,monospace" font-weight="700" font-size="30" fill="#2a1a10" opacity="0.7">MISSING</text>`,
        // стол и мониторы
        `<rect x="-20" y="1440" width="1120" height="40" fill="#2a2e36"/><rect x="-20" y="1480" width="1120" height="460" fill="${V('#20242c', 0.05, 0.3)}"/>`,
        `<rect x="40" y="1190" width="300" height="230" rx="10" fill="#141820"/><rect x="54" y="1204" width="272" height="190" fill="${grad([[0, '#4a7ab0'], [1, '#1a3050']])}"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="74" y="${1224 + i * 30}" width="${120 + (i * 37) % 110}" height="10" fill="#b8d8ff" opacity="0.6"/>`).join('')}<rect x="170" y="1420" width="40" height="22" fill="#141820"/>${glow(190, 1300, 380, '#6aa0ff', 0.35)}`,
        `<g transform="translate(880 1420)"><rect x="-30" y="-70" width="60" height="70" rx="8" fill="#e8e4da"/><path d="M30,-55 q24,0 24,20 q0,20 -24,20" stroke="#e8e4da" stroke-width="9" fill="none"/></g>`,
        // Тим
        man(420, 1860, 1.45, { ...TIM, badge: true, arms: 'hold', look: lerp(-0.2, 0.8, look), frown: 0.45, blink: blink(t, 0.6) || (t > D + 0.6 && t < D + 1.05), nod: 0.6 + wave(t, 0.25) * 0.4, lookUp: look * 0.4 }),
        photoCard(420, 1430, 120, -4, 77),
        glow(420, 1200, 500, '#6aa0ff', 0.12),
        grade('#6a9aff', 0.22),
        topShade(820, 0.5),
      ],
    };
  },

  // 4. Ночь, парковка у мотеля, мигалки; на заднем плане агент уводит покупателя. Тим на корточках перед мальчиком в куртке не по размеру.
  //    На «где моя сестра» камера подъезжает к лицу мальчика, он протягивает медальон сестры.
  parking(t, T) {
    const k = ease(t / T), ask = ease(clamp((t - D - 4.0) / 1.0)), med = ease(clamp((t - D - 4.9) / 0.5)), grab = ease(clamp((t - D - 1.8) / 0.8));
    return {
      cam: { z: lerp(1.0, 1.08, k) + 0.3 * ask, x: -150 * ask, y: lerp(0, -20, k) - 150 * ask },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#070a14'], [0.55, '#141a2a'], [1, '#22202a']])}"/>`,
        // мотель: длинное здание, двери с номерами, вывеска
        `<rect x="-20" y="900" width="1120" height="420" fill="${V('#5a4a44', 0.1, 0.35)}"/><rect x="-20" y="880" width="1120" height="30" fill="#3a2e2a"/>`,
        ...[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${30 + i * 180}" y="1040" width="90" height="270" fill="#2a1e1a"/><text x="${75 + i * 180}" y="1020" text-anchor="middle" font-family="Arial" font-weight="700" font-size="26" fill="#e8d8b0" opacity="0.7">${11 + i}</text><rect x="${130 + i * 180}" y="1060" width="60" height="70" fill="${i % 2 ? '#e8b060' : '#2a2a34'}" opacity="0.85"/>`),
        neon(840, 975, 'MOTEL', '#ff5a7a', 64),
        `<rect x="-20" y="1310" width="1120" height="630" fill="${V('#2a2a30', 0.05, 0.4)}"/>${[0, 1, 2, 3].map((i) => `<path d="M${80 + i * 300},1340 L${20 + i * 300},1600" stroke="#e8e0b0" stroke-width="8" opacity="0.35"/>`).join('')}`,
        policeCar(880, 1400, 0.7, t),
        // агент уводит покупателя
        person(530, 1330, 0.42, { shirt: '#22252b', pants: '#2c3038', skin: '#d8a07a', hair: '#2a2018', beard: false, arms: 'hold', frown: 0.4, look: -0.5 }),
        person(600, 1335, 0.45, { shirt: '#8a7a6a', pants: '#4a4440', skin: '#e8b898', hair: '#8a8a80', beard: false, slim: 1.15, arms: 'down', frown: 0.6, closed: true, nod: 2 }),
        `<g filter="url(#blur8)"><ellipse cx="860" cy="1500" rx="260" ry="40" fill="#ff3040" opacity="${Math.floor(t * 4) % 2 ? 0.25 : 0.05}"/><ellipse cx="860" cy="1500" rx="260" ry="40" fill="#3060ff" opacity="${Math.floor(t * 4) % 2 ? 0.05 : 0.25}"/></g>`,
        // Тим присел, мальчик перед ним
        man(380, 1700, 1.3, { ...TIM, badge: true, pose: 'crouch', arms: 'hold', look: 0.9, frown: lerp(0.4, 0.05, grab), blink: blink(t, 0.5), nod: 0.5 }),
        man(735, 1640, 1.1, { ...MIGUEL, smile: false, worried: true, arms: med > 0 ? 'hold' : 'down', look: lerp(-0.6, -0.2, ask), frown: lerp(-0.1, -0.5, ask), blink: blink(t, 1.7), lookUp: 0.3 * ask, nod: wave(t, 0.4) * 0.3 }),
        med > 0 ? (() => { const g = geo(735, 1640, 1.1, MIGUEL), my = g.sy + 170 * 1.1 - 40 * med; return `<path d="M${735 - 30},${my + 10} Q${735},${my - 40} ${735 + 30},${my + 10}" stroke="${GOLD}" stroke-width="3" fill="none"/>${medallion(735, my + 26, 22, med * (0.6 + 0.4 * wave(t, 1.5)))}`; })() : '',
        glow(560, 1250, 520, '#ffb070', 0.12),
        grade('#5a7aff', 0.18),
        topShade(820, 0.5),
      ],
    };
  },

  // 5. Картахена на закате: над морем пролетает самолёт, внизу цветные колониальные дома с балконами и башня с часами.
  //    Тим на деревянном балконе говорит по телефону и хмурится; на «домой» отворачивается к городу. Пасхалка: вывеска кафе kinoplot.film.
  cartagena(t, T) {
    const k = ease(t / T), pl = clamp((t + 0.2) / 2.6), home = ease(clamp((t - D - 4.6) / 0.6));
    return {
      cam: { z: lerp(1.06, 1.16, k), x: lerp(-20, 50, k), y: lerp(30, -40, k) },
      els: [
        `<rect x="-200" y="-200" width="1480" height="2320" fill="${grad([[0, '#3a3a6a'], [0.25, '#d0607a'], [0.45, '#f29a5a'], [0.55, '#f6c47a']])}"/>`,
        glow(260, 900, 520, '#ffd890', 0.6),
        // море
        `<rect x="-20" y="920" width="1120" height="140" fill="${grad([[0, '#d88a6a'], [1, '#2a6a7a']])}"/>${[...Array(6)].map((_, i) => `<path d="M${((i * 200 + t * 30) % 1300) - 150},${950 + i * 18} l120,0" stroke="#ffe0b0" stroke-width="4" opacity="0.5"/>`).join('')}`,
        // самолёт с инверсионным следом
        pl < 1 ? `<path d="M${lerp(1200, -200, pl) + 120},${lerp(820, 760, pl)} L1300,${lerp(830, 800, pl) + 10}" stroke="#fff6e8" stroke-width="6" opacity="0.5"/>${plane(lerp(1200, -200, pl), lerp(820, 760, pl), 0.9, -2)}` : '',
        // башня с часами и купол
        `<rect x="140" y="760" width="150" height="300" fill="${V('#f0c870', 0.1, 0.3)}"/><path d="M130,760 L300,760 L285,720 L145,720 Z" fill="#d8a850"/><rect x="170" y="620" width="90" height="100" fill="${V('#f0c870', 0.1, 0.3)}"/><path d="M160,620 L270,620 L215,560 Z" fill="#c8964a"/><circle cx="215" cy="830" r="38" fill="#f8f4e8" stroke="#6a4a2a" stroke-width="6"/><path d="M215,830 L215,805 M215,830 L234,840" stroke="#2a2a2a" stroke-width="5"/>`,
        `<path d="M620,1000 Q620,870 720,870 Q820,870 820,1000 Z" fill="${V('#e8dcc8', 0.15, 0.3)}"/><rect x="600" y="1000" width="240" height="70" fill="#d8ccb4"/><rect x="712" y="830" width="16" height="44" fill="#c8b8a0"/>`,
        // ряд цветных домов
        ...[[-20, '#f2c94a'], [220, '#3aa0b0'], [450, '#e8685a'], [680, '#f0e4c8'], [900, '#5a9a6a']].map(([x, c], i) => `<rect x="${x}" y="1040" width="240" height="460" fill="${V(c, 0.1, 0.3)}"/><rect x="${x}" y="1030" width="240" height="22" fill="${shade(c, -0.3)}"/>${[0, 1].map((j) => `<rect x="${x + 40 + j * 100}" y="1090" width="56" height="100" fill="${shade(c, -0.5)}"/><path d="M${x + 40 + j * 100},1090 l56,0 l-28,-26 Z" fill="${shade(c, -0.2)}"/>`).join('')}${balcony(x + 20, 1220, 200)}${bougainvillea(x + 60 + (i % 2) * 120, 1230, 70, 30 + i)}`),
        // вывеска кафе (пасхалка)
        `<g transform="translate(112 1122) scale(0.62)"><rect x="-90" y="-34" width="180" height="56" rx="8" fill="#2a3a3a"/><text x="0" y="3" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="25" fill="#f2e4c0" opacity="0.85">kinoplot.film</text></g>`,
        // балкон Тима на переднем плане
        `<rect x="-20" y="1300" width="1120" height="640" fill="${V('#e4d4b8', 0.05, 0.4)}"/><rect x="150" y="1160" width="700" height="760" fill="#2a2420"/><rect x="170" y="1180" width="660" height="740" fill="${grad([[0, '#5a4636'], [1, '#2a2018']])}"/>`,
        man(560, 1880, 1.3, { ...TIM, arms: 'phone', look: lerp(0.2, -0.8, home), frown: lerp(0.35, 0.75, ease(clamp((t - D - 3.2) / 0.5))), blink: blink(t, 0.9), nod: wave(t, 0.3) * 0.5 }),
        `<g filter="url(#soft)">${balcony(80, 1560, 840, '#5a3418')}</g>`,
        bougainvillea(130, 1540, 120, 61), bougainvillea(900, 1550, 110, 62),
        grade('#ff9a50', 0.25),
        topShade(820, 0.5),
      ],
    };
  },

  // 6. Номер отеля, мы — зеркало: Тим в чёрной футболке переодевается в пёструю рубашку, на «безумие» опускает тёмные очки,
  //    на «одним из них» блестит золотая цепь. На кровати — открытый чемодан со значком агента.
  mirror(t, T) {
    const k = ease(t / T), swap = ease(clamp((t - D - 2.1) / 0.7)), shades = ease(clamp((t - D - 3.5) / 0.5)), chain = ease(clamp((t - D - 4.2) / 0.4));
    const fan = t * 3;
    const fx = 540, fy = 360;
    const room = [
        `<rect width="1080" height="1920" fill="${V('#2f6a6a', 0.08, 0.4)}"/>`,
        // ставни, за ними пальма и вечер
        `<rect x="640" y="500" width="360" height="560" fill="${grad([[0, '#f2a05a'], [1, '#e86a5a']])}"/>${palm(820, 1100, 0.9, t, 1, '#1a3a2a')}${[...Array(12)].map((_, i) => `<rect x="640" y="${500 + i * 46}" width="90" height="22" fill="#e8dcc0" opacity="0.9"/><rect x="910" y="${500 + i * 46}" width="90" height="22" fill="#e8dcc0" opacity="0.9"/>`).join('')}<rect x="630" y="490" width="380" height="580" fill="none" stroke="#e8dcc0" stroke-width="20"/>`,
        // потолочный вентилятор
        `<rect x="${fx - 5}" y="200" width="10" height="${fy - 200}" fill="#2a2a2a"/>${[0, 1, 2, 3].map((i) => { const a = fan + i * Math.PI / 2; return `<ellipse cx="${fx + Math.cos(a) * 150}" cy="${fy + Math.sin(a) * 18}" rx="${Math.abs(Math.cos(a)) * 140 + 14}" ry="16" fill="#5a3a22"/>`; }).join('')}<circle cx="${fx}" cy="${fy}" r="26" fill="#3a3a3a"/>`,
        // кровать с открытым чемоданом
        `<rect x="40" y="1250" width="560" height="230" rx="20" fill="${V('#f2ece0', 0.1, 0.3)}"/><rect x="40" y="1460" width="560" height="60" fill="#5a3a22"/><rect x="40" y="1150" width="40" height="370" fill="#5a3a22"/>`,
        `<g transform="translate(320 1250)"><path d="M-170,0 L-150,-170 L150,-170 L170,0 Z" fill="${V('#4a3a2e', 0.15, 0.3)}"/><rect x="-180" y="0" width="360" height="80" rx="10" fill="${V('#5a4636', 0.15, 0.3)}"/><rect x="-160" y="8" width="320" height="56" fill="#22252b"/><path d="M-60,14 l24,10 l-4,30 l-20,14 l-20,-14 l-4,-30 Z" fill="${V('#e0b050', 0.35, 0.3)}" transform="translate(40 0)"/></g>`,
        // Тим: футболка → пёстрая рубашка (перекрёстное растворение), очки, цепь
        swap < 1 ? `<g opacity="${1 - swap}">${man(540, 2330, 2.15, { ...TIM, arms: 'hold', look: 0, frown: 0.4, blink: blink(t, 0.4) })}</g>` : '',
        swap > 0 ? `<g opacity="${swap}">${man(540, 2330, 2.15, { ...TIMX, chain: chain > 0.05, arms: shades > 0 && shades < 1 ? 'raise' : 'hold', look: 0, frown: lerp(0.4, 0.15, shades), shades: shades > 0 ? shades : null, blink: shades < 0.5 && blink(t, 0.4) })}</g>` : '',
        chain > 0 ? (() => { const g = geo(540, 2330, 2.15, TIMX); return glow(540, g.top + 70, 160, '#ffe7a0', 0.6 * chain * (1 - ease(clamp((t - D - 4.8) / 0.6)) * 0.7)); })() : '',
    ];
    return {
      cam: { z: 1 },
      els: [
        camG({ z: lerp(1.0, 1.08, k), y: lerp(0, -30, k) }, room),
        // рама зеркала и блик стекла
        `<rect x="18" y="18" width="1044" height="1884" fill="none" stroke="${V('#b8924a', 0.3, 0.3)}" stroke-width="36"/><rect x="40" y="40" width="1000" height="1840" fill="none" stroke="#6a4a1e" stroke-width="6"/>`,
        `<path d="M${lerp(-300, 900, k)},40 L${lerp(-160, 1040, k)},40 L${lerp(-560, 640, k)},1880 L${lerp(-700, 500, k)},1880 Z" fill="#fff" opacity="0.07"/>`,
        grade('#ffb070', 0.22),
        topShade(820, 0.45),
      ],
    };
  },

  // 7. План 1: ночной бар Картахены, неон и гирлянды; Тим в пёстрой рубашке хохочет с двумя бандитами у высокого столика и жмёт руку.
  //    На «и чем ближе» растворение → план 2: крупно его вторая рука, опущенная вдоль тела, сжата в кулак.
  bar(t, T) {
    const cut = D + 2.75, mix = ease(clamp((t - cut) / 0.55));
    const kA = ease(clamp(t / (cut + 0.5))), laugh = Math.abs(wave(t, 2.0)), shake = ease(clamp((t - D - 1.7) / 0.4));
    const tx = 300, bx = 765, ty0 = 1820, s = 1.15;
    const gT = geo(tx, ty0, s, TIMX), pT = [tx + 210 * s * gT.sl, gT.sy - 20 * s + wave(t, 2.5) * 6 * shake];
    const A = [
      `<rect width="1080" height="1920" fill="${grad([[0, '#0c0a18'], [0.6, '#1e1424'], [1, '#2a1a1e']])}"/>`,
      // стена с полками бутылок, неон, гирлянда
      `<rect x="-20" y="720" width="1120" height="760" fill="${V('#3a2228', 0.05, 0.35)}"/>`,
      ...[880, 1010].map((y) => `<rect x="80" y="${y}" width="920" height="12" fill="#6a4a30"/>${[...Array(14)].map((_, i) => `<rect x="${100 + i * 64}" y="${y - 70 - (i % 3) * 10}" width="26" height="${70 + (i % 3) * 10}" rx="6" fill="${['#3a8a5a', '#c8783a', '#6a2a3a', '#d8c8a0'][i % 4]}" opacity="0.85"/>`).join('')}`),
      `<rect x="120" y="1060" width="300" height="12" rx="6" fill="#ff4a8a"/>${glow(270, 1066, 260, '#ff4a8a', 0.35)}<rect x="660" y="1060" width="300" height="12" rx="6" fill="#4af0e0"/>${glow(810, 1066, 260, '#4af0e0', 0.3)}`,
      `<path d="M-20,680 Q270,740 540,690 T1100,700" stroke="#3a2a20" stroke-width="3" fill="none"/>${[...Array(12)].map((_, i) => { const x = i * 95, y = 690 + Math.sin(i * 1.1) * 25; return `<circle cx="${x}" cy="${y + 12}" r="9" fill="#ffd890"/>${glow(x, y + 12, 40, '#ffd890', 0.6)}`; }).join('')}`,
      `<rect x="-20" y="1460" width="1120" height="480" fill="${V('#2a1e1e', 0.05, 0.4)}"/><g filter="url(#blur8)"><ellipse cx="300" cy="1600" rx="220" ry="30" fill="#ff4a8a" opacity="0.2"/><ellipse cx="800" cy="1640" rx="220" ry="30" fill="#4af0e0" opacity="0.18"/></g>`,
      // бандиты и Тим
      man(560, 1700, 0.95, { ...BAND2, arms: 'down', look: -0.3, frown: lerp(0.3, 0.1, laugh), blink: blink(t, 2.1), nod: wave(t, 0.4) * 0.4 }),
      shake > 0 ? `<g transform="translate(${2 * bx} 0) scale(-1 1)">${man(bx, ty0, s, { ...BAND1, arms: 'point', smile: true, closed: laugh > 0.6, look: 0.8, nod: laugh * 1.2 })}</g>`
        : man(bx, ty0, s, { ...BAND1, arms: 'cheers', smile: true, closed: laugh > 0.6, look: -0.8, nod: laugh * 1.2 }),
      man(tx, ty0, s, { ...TIMX, arms: shake > 0 ? 'point' : 'cheers', shades: null, grin: true, closed: laugh > 0.55 && shake < 1, look: 0.8, frown: 0.05, nod: laugh * 1.2 }),
      ...(shake > 0 ? [] : [[tx, TIMX, '#e8c040'], [bx, BAND1, '#c84a3a']].map(([x, o, c]) => { const g = geo(x, ty0, s, o), hx = x + 160 * s * g.sl, hy = g.sy - 130 * s; return `<path d="M${hx - 20},${hy - 60} L${hx + 20},${hy - 60} L${hx + 14},${hy + 10} L${hx - 14},${hy + 10} Z" fill="${c}" opacity="0.85"/><rect x="${hx - 20}" y="${hy - 64}" width="40" height="8" fill="#fff" opacity="0.5"/><circle cx="${hx}" cy="${hy + 4}" r="${27 * s * PROPS.hand}" fill="${R(o.skin)}"/>`; })),
      // высокий столик с бокалами
      `<g filter="url(#soft)"><ellipse cx="540" cy="1330" rx="210" ry="40" fill="${V('#3a2a22', 0.3, 0.3)}"/><rect x="530" y="1330" width="20" height="440" fill="#2a2018"/><ellipse cx="540" cy="1780" rx="110" ry="22" fill="#2a2018"/></g>`,
      ...[[470, 1300, '#e8c040'], [600, 1305, '#c84a3a']].map(([x, y, c]) => `<path d="M${x - 22},${y - 70} L${x + 22},${y - 70} L${x + 16},${y} L${x - 16},${y} Z" fill="${c}" opacity="0.75"/><rect x="${x - 22}" y="${y - 74}" width="44" height="8" fill="#fff" opacity="0.4"/>`),
      grade('#ff6a9a', 0.2),
      topShade(820, 0.5),
    ];
    const tb = Math.max(0, t - cut), kB = ease(tb / Math.max(0.1, T - cut)), squeeze = 0.5 + 0.5 * ease(clamp(tb / 1.2));
    const tremble = wave(t, 7) * 2.5 * squeeze;
    const B = [
      `<rect width="1080" height="1920" fill="${grad([[0, '#140e1a'], [1, '#24161c']])}"/>`,
      `<g filter="url(#blur8)">${[...Array(8)].map((_, i) => `<circle cx="${100 + i * 130}" cy="${760 + (i % 3) * 60}" r="40" fill="${i % 2 ? '#ff4a8a' : '#4af0e0'}" opacity="0.35"/>`).join('')}</g>`,
      // размытые ноги бандитов в глубине
      `<g filter="url(#blur8)" opacity="0.7"><rect x="760" y="1000" width="70" height="560" rx="25" fill="#3a3430"/><rect x="850" y="1000" width="70" height="560" rx="25" fill="#3a3430"/><rect x="560" y="1040" width="50" height="500" rx="20" fill="#1c1c22"/><rect x="530" y="1000" width="20" height="560" fill="#2a2018"/></g>`,
      `<rect x="-20" y="1520" width="1120" height="420" fill="${V('#2a1e1e', 0.05, 0.4)}"/><g filter="url(#blur8)"><ellipse cx="540" cy="1600" rx="320" ry="40" fill="#ff4a8a" opacity="0.18"/></g>`,
      `<g transform="translate(0 150)">`,
      // бок Тима: пёстрая рубашка и брюки, рука вдоль тела, кулак сжат и дрожит
      `<path d="M-120,420 Q200,400 400,470 L420,1180 Q150,1210 -120,1180 Z" fill="${tropicalFill(2.4)}"/><path d="M-120,1150 Q150,1185 420,1150 L420,1200 Q150,1235 -120,1200 Z" fill="#0e3a38" opacity="0.6"/>`,
      `<path d="M-60,1190 L360,1190 L380,1940 L-40,1940 Z" fill="${V('#2c3038', 0.15, 0.3)}"/><path d="M150,1220 L160,1940" stroke="#1e2228" stroke-width="6"/>`,
      `<g transform="translate(${tremble} 0)">`,
      `<rect x="440" y="340" width="220" height="440" rx="95" fill="${tropicalFill(2.4)}" transform="rotate(-4 550 560)"/><path d="M450,740 Q550,790 660,735" stroke="#0e3a38" stroke-width="10" fill="none" opacity="0.6"/>`,
      `<rect x="${478}" y="720" width="170" height="${300 - 20 * squeeze}" rx="80" fill="${V(TIM.skin, 0.12, 0.2)}"/>`,
      `<rect x="470" y="${945 - 20 * squeeze}" width="186" height="44" rx="14" fill="${GOLD}"/><rect x="536" y="${938 - 20 * squeeze}" width="54" height="58" rx="10" fill="#1a1a1a" stroke="${GOLD}" stroke-width="5"/>`,
      `<g transform="translate(563 ${1150 - 20 * squeeze}) scale(${1.38 - 0.05 * squeeze})" filter="url(#soft)"><rect x="-115" y="-110" width="230" height="150" rx="50" fill="${R(TIM.skin, 0.12, 0.2)}"/>${[-86, -29, 28, 85].map((dx) => `<rect x="${dx - 28}" y="-10" width="56" height="${120 + 6 * squeeze}" rx="26" fill="${V(TIM.skin, 0.12, 0.18)}" stroke="${shade(TIM.skin, -0.3)}" stroke-width="4"/><ellipse cx="${dx}" cy="6" rx="16" ry="9" fill="#fff" opacity="0.25"/>`).join('')}<g transform="rotate(-14)"><rect x="-130" y="-18" width="170" height="54" rx="27" fill="${V(shade(TIM.skin, -0.04), 0.15, 0.2)}" stroke="${shade(TIM.skin, -0.3)}" stroke-width="4"/><ellipse cx="18" cy="8" rx="20" ry="16" fill="#f0c8b0" opacity="0.8"/></g>${[-57, 0, 57].map((dx) => `<path d="M${dx},${50 + 4 * squeeze} L${dx},${100}" stroke="${shade(TIM.skin, -0.35)}" stroke-width="3" opacity="0.6"/>`).join('')}</g>`,
      `</g>`,
      `</g>`,
      grade('#ff6a9a', 0.18),
      topShade(820, 0.5),
    ];
    return {
      cam: { z: 1 },
      els: [
        mix > 0 ? camG({ z: lerp(1.0, 1.12, kB), y: lerp(20, -30, kB) }, B) : '',
        mix < 1 ? camG({ z: lerp(1.28, 1.36, kA), x: lerp(-20, 30, kA), y: -250 }, A, 1 - mix) : '',
      ],
    };
  },

  // 8. План 1: склад, стеллаж с пыльными коробками и банками плёнки; камера проезжает к коробке «2018» (пасхалка kinoplot.film на этикетке).
  //    На «а в день премьеры» растворение → план 2: полный кинозал со спины, свет экрана, зрители не помещаются.
  shelf(t, T) {
    const cut = D + 2.1, mix = ease(clamp((t - cut) / 0.55));
    const kA = ease(clamp(t / (cut + 0.5)));
    const can = (x, y, r, c = '#8a8a8a') => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.28}" fill="${V(c, 0.3, 0.3)}"/><rect x="${x - r}" y="${y}" width="${r * 2}" height="${r * 0.3}" fill="${shade(c, -0.25)}"/><ellipse cx="${x}" cy="${y}" rx="${r * 0.3}" ry="${r * 0.08}" fill="${shade(c, -0.4)}"/>`;
    const box = (x, y, w, h, c, label = '') => `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${V(c, 0.12, 0.3)}"/><rect x="${x}" y="${y - h * 0.55}" width="${w}" height="${h * 0.1}" fill="${shade(c, -0.15)}" opacity="0.7"/>${label}`;
    const A = [
      `<rect width="1080" height="1920" fill="${V('#2a2620', 0.05, 0.45)}"/>`,
      // окно под потолком и луч
      `<rect x="760" y="380" width="200" height="120" fill="#c8d8e8" opacity="0.7"/><path d="M760,500 L960,500 L700,1700 L320,1700 Z" fill="#fff6e0" opacity="0.08"/>`,
      `<g transform="translate(${lerp(120, -120, kA)} 0)">`,
      // стеллаж
      ...[900, 1180, 1460].map((y) => `<rect x="-200" y="${y}" width="1500" height="20" fill="#5a5a5a"/>`),
      ...[-150, 420, 990].map((x) => `<rect x="${x}" y="700" width="18" height="1100" fill="#4a4a4a"/>`),
      box(-120, 900, 260, 150, '#a8885a'), box(160, 900, 220, 120, '#b8986a'), can(560, 860, 120), can(560, 820, 120, '#9a9a9a'), box(720, 900, 240, 170, '#a07a50'), box(1000, 900, 200, 130, '#b0905e'),
      can(-20, 1140, 120), can(250, 1140, 120, '#7a7a7a'), box(420, 1180, 300, 210, '#c8a46a', `<rect x="460" y="1050" width="220" height="90" fill="#f4ecd8"/><text x="570" y="1092" text-anchor="middle" font-family="Courier New,monospace" font-weight="700" font-size="44" fill="#2a2018">2018</text><text x="570" y="1126" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="22" fill="#5a4030" opacity="0.8">kinoplot.film</text>`), can(860, 1140, 120, '#8a8a8a'), box(1000, 1180, 220, 140, '#a8885a'),
      box(-100, 1460, 300, 180, '#a07a50'), can(360, 1420, 120), can(360, 1380, 120, '#9a9a9a'), box(560, 1460, 260, 160, '#b8986a'), box(880, 1460, 260, 200, '#a8885a'),
      // пыль на крышках
      `<g opacity="0.35">${[[-120, 750], [160, 780], [720, 730], [420, 970], [-100, 1280], [560, 1300]].map(([x, y]) => `<rect x="${x}" y="${y}" width="200" height="8" fill="#e8e0cc"/>`).join('')}</g>`,
      `</g>`,
      `<path d="M-20,1700 L1100,1700 L1100,1940 L-20,1940 Z" fill="#1a1814"/>`,
      glow(560, 1100, 420, '#fff2c8', 0.12),
      grade('#c8a070', 0.25),
      topShade(820, 0.5),
    ];
    const tb = Math.max(0, t - cut), kB = ease(tb / Math.max(0.1, T - cut));
    const rows = [];
    for (let r = 0; r < 8; r++) {
      const y = 1180 + r * 95, s = 0.55 + r * 0.14, n = Math.round(11 - r * 0.7);
      reseed(70 + r);
      let g = `<rect x="-20" y="${y + 30 * s}" width="1120" height="${60 * s}" fill="${V('#7a1e26', 0.2, 0.4)}"/>`;
      for (let i = 0; i < n; i++) { const x = (i + 0.5) * (1080 / n) + (r % 2) * 30 - 15, hc = ['#1a1410', '#3a2414', '#6a4a2a', '#2a2420', '#8a6a3a'][Math.floor(rnd() * 5)]; g += `<ellipse cx="${x}" cy="${y + 10 * s}" rx="${46 * s}" ry="${30 * s}" fill="#1a1418"/><ellipse cx="${x}" cy="${y - 40 * s}" rx="${34 * s}" ry="${40 * s}" fill="${hc}"/><ellipse cx="${x - 36 * s}" cy="${y - 34 * s}" rx="${6 * s}" ry="${12 * s}" fill="#8a5a44"/><ellipse cx="${x + 36 * s}" cy="${y - 34 * s}" rx="${6 * s}" ry="${12 * s}" fill="#8a5a44"/>`; }
      rows.push(g);
    }
    const B = [
      `<rect width="1080" height="1920" fill="#0a0810"/>`,
      // экран
      `<rect x="40" y="720" width="1000" height="420" fill="${grad([[0, '#ffe8c0'], [1, '#f0b070']])}"/>${glow(540, 930, 760, '#ffd8a0', 0.55 + 0.08 * wave(t, 0.6))}`,
      `<rect x="0" y="700" width="40" height="460" fill="#5a1a22"/><rect x="1040" y="700" width="40" height="460" fill="#5a1a22"/>`,
      // луч проектора
      `<path d="M540,140 L60,740 L1020,740 Z" fill="#fff6e0" opacity="0.06"/>`,
      ...rows,
      // зрители стоят у стен
      ...[[60, 1520], [1020, 1540]].map(([x, y]) => person(x, y, 0.55, { shirt: '#2a2a34', pants: '#1a1a22', skin: '#8a5a44', hair: '#1a1410', beard: false, sil: 'url(#silk)' })),
      `<rect x="-20" y="1890" width="1120" height="60" fill="#0a0810"/>`,
      grade('#ffb070', 0.22),
      topShade(760, 0.45),
    ];
    def('<filter id="silk"><feFlood flood-color="#0a0806"/><feComposite in2="SourceAlpha" operator="in"/></filter>');
    return {
      cam: { z: 1 },
      els: [
        mix > 0 ? camG({ z: lerp(1.0, 1.1, kB), y: lerp(30, -20, kB) }, B) : '',
        mix < 1 ? camG({ z: lerp(1.0, 1.1, kA), y: lerp(0, -30, kA) }, A, 1 - mix) : '',
      ],
    };
  },

  // 9. Ночь, окно над Картахеной; Тим держит медальон; на «приказ» на подоконнике загорается телефон с пропущенными, на «обещание» блестит медальон.
  medallion(t, T) {
    const k = ease(t / T), order = ease(clamp((t - D - 0.95) / 0.3)), promise = ease(clamp((t - D - 1.8) / 0.5));
    const g = geo(540, 1850, 1.6, TIM), my = g.sy + 170 * 1.6 - 50;
    const buzz = order > 0 && t < D + 2.0 ? wave(t, 9) * 3 : 0;
    return {
      cam: { z: lerp(1.0, 1.14, k), y: lerp(0, -70, k) },
      els: [
        `<rect width="1080" height="1920" fill="${V('#1a2230', 0.05, 0.4)}"/>`,
        // окно: ночной город, купол, огни
        `<rect x="120" y="640" width="840" height="900" fill="${grad([[0, '#0a1430'], [1, '#2a3050']])}"/>`,
        (() => { reseed(9); let s = ''; for (let i = 0; i < 30; i++) s += `<circle cx="${130 + rnd() * 820}" cy="${660 + rnd() * 300}" r="${rnd() < 0.1 ? 2.4 : 1.2}" fill="#fff" opacity="${0.4 + rnd() * 0.4}"/>`; return s; })(),
        `<path d="M520,1150 Q520,1030 620,1030 Q720,1030 720,1150 Z" fill="#2a2e40"/><rect x="612" y="990" width="16" height="44" fill="#2a2e40"/><rect x="230" y="1000" width="110" height="200" fill="#262a3a"/><path d="M225,1000 L345,1000 L285,940 Z" fill="#262a3a"/>`,
        hillTown(1180, 300, 0.85, 70, 13, true),
        glow(540, 1300, 500, '#ffb060', 0.18),
        `<rect x="100" y="620" width="880" height="30" fill="#3a2e26"/><rect x="100" y="620" width="30" height="940" fill="#3a2e26"/><rect x="950" y="620" width="30" height="940" fill="#3a2e26"/><rect x="530" y="640" width="20" height="900" fill="#3a2e26"/>`,
        // занавеска колышется
        `<path d="M130,650 Q${200 + wave(t, 0.3) * 20},1100 ${150 + wave(t, 0.3, 1) * 30},1540 L130,1540 Z" fill="#e8dcc8" opacity="0.75"/>`,
        // подоконник и телефон
        `<rect x="60" y="1520" width="960" height="44" fill="${V('#5a4636', 0.2, 0.3)}"/>`,
        `<g transform="translate(${820 + buzz} 1515) rotate(-8)"><rect x="-50" y="-96" width="100" height="96" rx="14" fill="#141414"/><rect x="-42" y="-88" width="84" height="80" rx="8" fill="${order > 0 ? '#2a7a5a' : '#1a1e24'}"/>${order > 0 ? `<circle cx="0" cy="-62" r="14" fill="#fff" opacity="0.9"/><path d="M-6,-68 q6,-8 12,0 l-2,10 l-8,0 Z" fill="#2a7a5a"/><rect x="-28" y="-38" width="56" height="10" rx="5" fill="#fff" opacity="0.7"/><rect x="-20" y="-24" width="40" height="8" rx="4" fill="#fff" opacity="0.5"/>` : ''}</g>${order > 0 ? glow(820, 1475, 160, '#6affc0', 0.45 * order) : ''}`,
        // Тим с медальоном
        man(540, 1850, 1.6, { ...TIM, arms: 'hold', look: lerp(0.3, 0, promise), frown: lerp(0.55, 0.25, promise), lookUp: -0.3, blink: blink(t, 1.1), nod: 0.8 }),
        `<path d="M510,${my - 60} Q540,${my + 10} 570,${my - 60}" stroke="${GOLD}" stroke-width="3" fill="none"/>`,
        medallion(540, my + 10, 30, 0.3 + promise * (0.7 + 0.3 * wave(t, 1.2))),
        grade('#ffa060', 0.2),
        topShade(820, 0.5),
      ],
    };
  },
};

run(shots);
