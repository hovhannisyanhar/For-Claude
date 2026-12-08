// «Министерство неджентльменских дел» (2024) — 6 сцен в 2D-векторе. Имя плана = set сцены в videos/ungentlemanly-warfare/script.json.
// Палитра: солнечное Средиземноморье/Атлантика (лазурь, белые паруса цвета охры), огонь и чёрный дым, тёмно-зелёный штаб Черчилля,
// закатный порт. Зона текста y≈290–700 — лица ниже 720; ниже 1500 — только палуба и ноги; правые ~150 px не занимать главным.
import { run, person, setProportions, V, R, grad, glow, rnd, reseed, shade, lerp, ease, clamp, wave, flame } from './core.js';

const PROPS = { head: 0.64, legs: 1.35, torso: 1.15, slim: 0.84, hand: 0.72 };
setProportions(PROPS);
const D = 4 / 30; // AUDIO_DELAY
const at = (w) => w + D; // секунда слова озвучки в клипе
const io = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const blink = (t, ph = 0) => ((t + ph) % 3.7) < 0.13;
const grade = (c, op) => `<rect x="-400" y="-400" width="1880" height="2720" fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;
const topShade = (h = 820, a = 0.55) => `<rect x="-400" y="-400" width="1880" height="${h + 400}" fill="${grad([[0, '#000', a], [0.6, '#000', a * 0.4], [1, '#000', 0]])}"/>`;
const shadow = (x, y, rx = 160, op = 0.3) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.12}" fill="#000" opacity="${op}"/>`;
const label = (x, y, txt, size = 15, c = '#3a4a44', op = 0.55, rot = 0, weight = 700) => `<text x="${x}" y="${y}" font-family="Montserrat, Manrope, sans-serif" font-weight="${weight}" font-size="${size}" letter-spacing="2" fill="${c}" opacity="${op}" text-anchor="middle"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}>${txt}</text>`;
const dissolve = (t, a, d = 0.5) => io((t - a) / d); // 0→1 растворение между планами

// ---------- персонажи ----------
// Гас (Кавилл): густая тёмная борода и усы, тёмные кудри, голубая рабочая рубашка, подтяжки, брюки хаки
const GUS = { shirt: '#86a6c0', pants: '#6a604c', skin: '#e2b08e', hair: '#2a1c14', iris: '#4a3a2a', moustache: true, curly: true, braces: '#3a3a30', frown: 0.2 };
// Лассен (Ричсон): огромный, коротко стриженный блондин с бородкой, круглые очки, белая хенли
const LASSEN = { shirt: '#ece6da', pants: '#4a4436', skin: '#e8b494', hair: '#c8a060', iris: '#4a6a8a', glasses: true, henley: true, slim: 1.02, frown: 0.35 };
// немцы: серо-зелёная форма; офицер в фуражке, матросы в касках
const OFFICER = { shirt: '#5e6656', pants: '#4c5446', skin: '#e4b498', hair: '#8a6a4a', beard: false, frown: -0.2, officer: true };
const GERMAN = { shirt: '#5a6252', pants: '#485044', skin: '#e0ae90', hair: '#5a4a3a', beard: false, frown: 0.4, helmet: '#4e584a' };
// Черчилль: лысина с рыжеватым венчиком, круглое лицо без бороды, тёмный костюм, галстук-бабочка в горошек, сигара
const CHURCHILL = { shirt: '#26282e', pants: '#202228', skin: '#f0c2a4', hair: '#c09470', iris: '#4a5a6a', beard: false, bald: true, suit: true, bowtie: '#2c3c70', slim: 1.18, frown: 0.45 };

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
  let b = '', front = '', back = '';
  if (o.knit) { // рыбацкий свитер: воротник-хомут, резинка внизу, вязаные косы
    b += `<path d="M${x - 100 * s},${ty} L${x - 108 * s},${top + 30 * s} Q${x},${top - 10 * s} ${x + 108 * s},${top + 30 * s} L${x + 100 * s},${ty} Z" fill="${V(o.knit, 0.18, 0.25)}"/>`;
    for (let k = -60; k <= 60; k += 40) b += `<path d="M${x + k * s},${top + 30 * s} v${ty - top - 60 * s}" stroke="${shade(o.knit, -0.2)}" stroke-width="${8 * s}" stroke-dasharray="${10 * s} ${8 * s}" opacity="0.6"/>`;
    b += `<rect x="${x - 100 * s}" y="${ty - 34 * s}" width="${200 * s}" height="${34 * s}" fill="${shade(o.knit, -0.12)}"/><path d="M${x - 62 * s},${top + 2 * s} Q${x},${top + 40 * s} ${x + 62 * s},${top + 2 * s}" stroke="${shade(o.knit, 0.1)}" stroke-width="${26 * s}" fill="none" stroke-linecap="round"/>`;
  }
  if (o.henley) { // хенли: планка с пуговицами, ворот
    b += `<path d="M${x - 36 * s},${top - 4 * s} Q${x},${top + 22 * s} ${x + 36 * s},${top - 4 * s}" stroke="${shade(o.shirt, -0.15)}" stroke-width="${6 * s}" fill="none"/><rect x="${x - 10 * s}" y="${top + 10 * s}" width="${20 * s}" height="${90 * s}" fill="${shade(o.shirt, -0.06)}"/>`;
    for (let i = 0; i < 3; i++) b += `<circle cx="${x}" cy="${top + (26 + i * 26) * s}" r="${4.5 * s}" fill="#b8ae9c"/>`;
    // мышцы груди — мягкие тени
    [-1, 1].forEach((sd) => b += `<path d="M${x + sd * 14 * s},${top + 110 * s} Q${x + sd * 60 * s},${top + 126 * s} ${x + sd * 92 * s},${top + 92 * s}" stroke="${shade(o.shirt, -0.12)}" stroke-width="${5 * s}" fill="none" opacity="0.7"/>`);
  }
  if (o.braces) [-1, 1].forEach((sd) => b += `<path d="M${x + sd * 58 * s},${top + 4 * s} L${x + sd * 50 * s},${ty}" stroke="${o.braces}" stroke-width="${14 * s}"/><rect x="${x + sd * 50 * s - 9 * s}" y="${ty - 22 * s}" width="${18 * s}" height="${14 * s}" fill="#a8a088"/>`);
  if (o.braces) b += `<path d="M${x - 30 * s},${top - 4 * s} L${x},${top + 40 * s} L${x + 30 * s},${top - 4 * s}" stroke="${shade(o.shirt, -0.2)}" stroke-width="${5 * s}" fill="none"/>` + [0, 1, 2].map((i) => `<circle cx="${x}" cy="${top + (60 + i * 50) * s}" r="${4.5 * s}" fill="${shade(o.shirt, 0.3)}"/>`).join('');
  if (o.stain) b += `<path d="M${x - 40 * s},${top + 90 * s} q${30 * s},${-20 * s} ${60 * s},${4 * s} q${20 * s},${30 * s} ${-6 * s},${46 * s} q${-30 * s},${14 * s} ${-50 * s},${-10 * s} Z" fill="#8c2a22" opacity="${0.55 * o.stain}"/><circle cx="${x + 46 * s}" cy="${top + 160 * s}" r="${9 * s}" fill="#8c2a22" opacity="${0.5 * o.stain}"/>`;
  if (o.suit) { // пиджак с лацканами, белая рубашка, жилет, часовая цепочка
    b += `<path d="M${x - 34 * s},${top - 6 * s} L${x},${top + 80 * s} L${x + 34 * s},${top - 6 * s} Z" fill="#f2efe6"/>`;
    [-1, 1].forEach((sd) => b += `<path d="M${x + sd * 34 * s},${top - 6 * s} L${x + sd * 6 * s},${top + 90 * s} L${x + sd * 24 * s},${top + 140 * s} L${x + sd * 70 * s},${top + 30 * s} Z" fill="${shade(o.shirt, 0.12)}" stroke="${shade(o.shirt, -0.3)}" stroke-width="${3 * s}"/>`);
    b += `<path d="M${x - 50 * s},${top + 170 * s} Q${x},${top + 200 * s} ${x + 50 * s},${top + 170 * s}" stroke="#d8b050" stroke-width="${4 * s}" fill="none"/>`;
  }
  if (o.bowtie) front += `<path d="M${x},${top + 6 * s} L${x - 38 * s},${top - 14 * s} L${x - 38 * s},${top + 26 * s} Z M${x},${top + 6 * s} L${x + 38 * s},${top - 14 * s} L${x + 38 * s},${top + 26 * s} Z" fill="${o.bowtie}"/><circle cx="${x}" cy="${top + 6 * s}" r="${9 * s}" fill="${shade(o.bowtie, -0.2)}"/>` + [[-26, -2], [-18, 14], [22, 0], [28, 16]].map(([dx, dy]) => `<circle cx="${x + dx * s}" cy="${top + (6 + dy) * s}" r="${3.5 * s}" fill="#e8e4f0"/>`).join('');
  if (o.curly) { // кудри: шапка завитков над лбом и по бокам
    reseed(5);
    for (let i = 0; i < 22; i++) {
      const a = Math.PI * (1.02 + (i / 21) * 0.96), rr = hr * (1.0 + rnd() * 0.08);
      back += `<circle cx="${x + Math.cos(a) * rr}" cy="${headY - 10 * hs + Math.sin(a) * rr * 0.95}" r="${hr * (0.24 + rnd() * 0.06)}" fill="${shade(o.hair, rnd() * 0.12 - 0.04)}"/>`;
    }
    if (!o.cap) for (let i = 0; i < 6; i++) front += `<circle cx="${x - hr * 0.62 + i * hr * 0.25}" cy="${headY - hr * (0.62 + (i % 2) * 0.1)}" r="${hr * 0.17}" fill="${V(o.hair, 0.2, 0.15)}"/>`;
  }
  if (o.bald) {
    front += `<path d="M${x - hr * 0.78},${headY - hr * 0.42} Q${x - hr * 0.7},${headY - hr * 1.1} ${x},${headY - hr * 1.08} Q${x + hr * 0.7},${headY - hr * 1.1} ${x + hr * 0.78},${headY - hr * 0.42} Q${x},${headY - hr * 0.6} ${x - hr * 0.78},${headY - hr * 0.42} Z" fill="${R(o.skin, 0.2, 0.12)}"/>`;
    front += `<ellipse cx="${x - hr * 0.2}" cy="${headY - hr * 0.85}" rx="${hr * 0.28}" ry="${hr * 0.1}" fill="#fff" opacity="0.25"/>`;
    // пухлые щёки и второй подбородок
    front += `<path d="M${x - hr * 0.55},${headY + hr * 0.95} Q${x},${headY + hr * 1.2} ${x + hr * 0.55},${headY + hr * 0.95}" stroke="${shade(o.skin, -0.18)}" stroke-width="${4 * hs}" fill="none"/>`;
  }
  if (o.glasses) {
    const ey = headY + 2 * hs, lk = (o.look || 0) * 8 * hs;
    front += [-1, 1].map((sd) => `<circle cx="${x + sd * 34 * hs + lk}" cy="${ey}" r="${23 * hs}" fill="#cfe4f0" fill-opacity="0.12" stroke="#3a2a1a" stroke-width="${4.5 * hs}"/>`).join('');
    front += `<path d="M${x - 11 * hs + lk},${ey - 4 * hs} Q${x + lk},${ey - 10 * hs} ${x + 11 * hs + lk},${ey - 4 * hs}" stroke="#3a2a1a" stroke-width="${4 * hs}" fill="none"/>`;
    front += [-1, 1].map((sd) => `<path d="M${x + sd * 57 * hs + lk},${ey - 4 * hs} L${x + sd * hr * 0.98},${ey - 10 * hs}" stroke="#3a2a1a" stroke-width="${4 * hs}"/>`).join('');
  }
  if (o.officer) { // фуражка: серая тулья, тёмный околыш, орёл-кокарда, козырёк
    const cy = headY - hr * 0.45;
    front += `<path d="M${x - hr * 1.02},${cy - hr * 0.3} Q${x - hr * 1.45},${headY - hr * 1.4} ${x},${headY - hr * 1.42} Q${x + hr * 1.45},${headY - hr * 1.4} ${x + hr * 1.02},${cy - hr * 0.3} Z" fill="${V('#6a7262', 0.3, 0.3)}"/>`;
    front += `<path d="M${x - hr * 1.02},${cy - hr * 0.32} L${x + hr * 1.02},${cy - hr * 0.32} L${x + hr * 0.98},${cy} L${x - hr * 0.98},${cy} Z" fill="#2a3026"/>`;
    front += `<path d="M${x - hr * 0.3},${cy - hr * 0.7} L${x},${cy - hr * 0.6} L${x + hr * 0.3},${cy - hr * 0.7} L${x},${cy - hr * 0.5} Z" fill="#c8c0a0"/><circle cx="${x}" cy="${cy - hr * 0.2}" r="${hr * 0.08}" fill="#c8c0a0"/>`;
    front += `<path d="M${x - hr * 0.96},${cy} Q${x},${cy + hr * 0.42} ${x + hr * 0.96},${cy} Q${x},${cy + hr * 0.16} ${x - hr * 0.96},${cy} Z" fill="${V('#0a0c08', 0.4, 0.1)}"/>`;
    // погоны и ворот кителя
    [-1, 1].forEach((sd) => b += `<rect x="${x + sd * 74 * s - 26 * s}" y="${top + 2 * s}" width="${52 * s}" height="${16 * s}" rx="${6 * s}" fill="#b8b090" transform="rotate(${sd * 8} ${x + sd * 74 * s} ${top + 10 * s})"/>`);
    b += [0, 1, 2, 3].map((i) => `<circle cx="${x}" cy="${top + (50 + i * 48) * s}" r="${6 * s}" fill="#c8c0a0"/>`).join('');
  }
  return { b, front, back };
}
function figure(x, y, s, o) {
  const { b, front, back } = dress(x, y, s, o);
  const body = person(x, y, s, { ...o, overlay: b, beard: o.beard, cap: o.cap });
  const tr = [o.lean ? `rotate(${o.lean} ${x} ${y})` : '', o.rot ? `rotate(${o.rot} ${o.rx ?? x} ${o.ry ?? y})` : ''].filter(Boolean).join(' ');
  const wrap = (g) => g ? `<g filter="url(#soft)"${tr ? ` transform="${tr}"` : ''}>${g}</g>` : '';
  return wrap(back) + body + wrap(front);
}
const gus = (x, y, s, o = {}) => figure(x, y, s, { ...GUS, ...o });
const lassen = (x, y, s, o = {}) => figure(x, y, s, { ...LASSEN, ...o });
// своя рука: из плеча к точке (hx, hy); side 1 — правая (на экране справа)
function armTo(x, y, s, o, side, hx, hy, bend = 1) {
  const { top } = geo(x, y, s, o);
  const sx = x + side * 108 * s * (o.slim ?? PROPS.slim), sy = top + 40 * s;
  const mx = (sx + hx) / 2 + side * 60 * s * bend, my = (sy + hy) / 2 + 50 * s * bend;
  return `<g filter="url(#soft)"><path d="M${sx},${sy} Q${mx},${my} ${hx},${hy}" stroke="${V(o.shirt, 0.25, 0.2)}" stroke-width="${60 * s * (o.slim ?? PROPS.slim)}" fill="none" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="${27 * s * PROPS.hand}" fill="${R(o.skin)}"/></g>`;
}

// ---------- небо, море ----------
function sky(c0, c1, c2) { return `<rect x="-400" y="-400" width="1880" height="2720" fill="${grad([[0, c0], [0.55, c1], [1, c2]])}"/>`; }
function clouds(t, y, c, op, n = 9, drift = 12, seed = 5) {
  reseed(seed); let g = '';
  for (let i = 0; i < n; i++) { const x = ((rnd() * 1600 + t * drift * (0.6 + rnd())) % 1700) - 300, yy = y + rnd() * 260, r = 90 + rnd() * 140; g += `<ellipse cx="${x}" cy="${yy}" rx="${r * 2.2}" ry="${r * 0.55}" fill="${c}" opacity="${op * (0.5 + rnd() * 0.5)}"/>`; }
  return `<g filter="url(#blur20)">${g}</g>`;
}
function sea(t, y0, c, f, rough = 1, y1 = 2200) {
  let g = `<rect x="-400" y="${y0}" width="1880" height="${y1 - y0 + 300}" fill="${grad([[0, shade(c, 0.14)], [0.35, c], [1, shade(c, -0.35)]])}"/>`;
  for (let r = 0; r < 24; r++) {
    const k = r / 23, y = y0 + Math.pow(k, 1.7) * (y1 - y0), amp = (3 + k * 22) * rough, len = 60 + k * 260, sp = 16 + k * 50;
    let d = `M-400,${y}`;
    for (let x = -400; x <= 1480; x += len / 4) d += ` L${x},${y + Math.sin((x + t * sp + r * 97) / len * Math.PI * 2) * amp}`;
    g += `<path d="${d}" stroke="${shade(c, -0.22)}" stroke-width="${2 + k * 7}" fill="none" opacity="0.4"/>`;
    reseed(100 + r);
    for (let i = 0; i < 3 + k * 4; i++) { const fx = ((rnd() * 1880 + t * sp * 0.8) % 1880) - 400, fw = (16 + k * 100) * (0.5 + rnd()); g += `<path d="M${fx - fw},${y - amp * 0.4} Q${fx},${y - amp * 1.3} ${fx + fw},${y - amp * 0.4}" stroke="${f}" stroke-width="${1.5 + k * 5}" fill="none" stroke-linecap="round" opacity="${(0.25 + rnd() * 0.4) * rough}"/>`; }
  }
  return g;
}
const sun = (x, y, r, c = '#fff2c8', op = 0.9) => glow(x, y, r * 6, c, op * 0.55) + `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${op}"/>`;
function blackSmoke(x, y, s, t, n = 9, op = 0.85, seed = 7) {
  reseed(seed); let g = '';
  for (let i = 0; i < n; i++) { const k = ((t * 0.16 + i / n) % 1); g += `<circle cx="${x + Math.sin(k * 4 + i) * 50 * s + k * 220 * s}" cy="${y - k * 900 * s}" r="${(60 + k * 220) * s}" fill="${shade('#1c1816', rnd() * 0.12)}" opacity="${op * (1 - k * 0.8)}"/>`; }
  return `<g filter="url(#blur8)">${g}</g>`;
}

// ---------- суда ----------
// траулер «Мэйд Онор» сбоку, нос вправо: тёмный деревянный корпус, белая полоса, две мачты с охряными гафельными парусами
function trawler(x, y, s, t, o = {}) {
  const hull = o.dark ? '#120e0c' : '#2a2018', sail = o.dark ? '#1a1410' : '#b8683a', sail2 = o.dark ? '#16120e' : '#c88a4e';
  const roll = wave(t, 0.22) * 1.6;
  let g = `<g transform="translate(${x} ${y}) rotate(${roll}) scale(${s})">`;
  // паруса: грот на мачте x=-40, бизань x=-280, кливер к бушприту
  g += `<path d="M-30,-60 L-30,-640 L230,-560 L250,-70 Z" fill="${V(sail, 0.18, 0.25)}"/><path d="M-30,-640 L230,-560" stroke="${shade(sail, -0.4)}" stroke-width="10"/>`;
  if (!o.dark) for (let i = 1; i < 4; i++) g += `<path d="M-30,${-60 - i * 140} L${245 - i * 4},${-70 - i * 122}" stroke="${shade(sail, -0.15)}" stroke-width="3" opacity="0.6"/>`;
  g += `<path d="M-270,-60 L-270,-430 L-110,-380 L-100,-70 Z" fill="${V(sail2, 0.18, 0.25)}"/>`;
  g += `<path d="M10,-600 L420,-90 L40,-90 Z" fill="${V(o.dark ? '#141010' : '#e8dcc4', 0.12, 0.25)}" opacity="0.95"/>`;
  g += `<rect x="-36" y="-700" width="12" height="650" fill="${o.dark ? '#0e0c0a' : '#4a3424'}"/><rect x="-276" y="-470" width="10" height="420" fill="${o.dark ? '#0e0c0a' : '#4a3424'}"/>`;
  g += `<path d="M-30,-700 L470,-60 M-30,-700 L-430,-40 M-270,-470 L-430,-40" stroke="${o.dark ? '#0a0808' : '#2a2018'}" stroke-width="2.5" opacity="0.7"/>`;
  // корпус, фальшборт, бушприт, рубка
  g += `<path d="M-430,-60 L400,-70 Q470,-72 500,-110 L470,0 Q430,50 360,56 L-380,52 Q-440,30 -430,-60 Z" fill="${V(hull, 0.14, 0.35)}"/>`;
  g += `<path d="M-430,-50 L405,-58" stroke="${o.dark ? '#1a1612' : '#e8e0cc'}" stroke-width="12"/><path d="M400,-90 L600,-130" stroke="${o.dark ? '#0e0c0a' : '#4a3424'}" stroke-width="10"/>`;
  g += `<rect x="-200" y="-130" width="110" height="70" fill="${V(o.dark ? '#16120e' : '#d8ccb4', 0.1, 0.3)}"/><rect x="-186" y="-118" width="30" height="24" fill="${o.lit ? '#ffcf80' : '#3a4a54'}"/><rect x="-140" y="-118" width="30" height="24" fill="${o.lit ? '#ffcf80' : '#3a4a54'}"/>`;
  if (o.crew) g += o.crew;
  g += `</g>`;
  if (o.wake !== false) g += `<path d="M${x - 420 * s},${y + 50 * s} Q${x - 620 * s},${y + (54 + wave(t, 0.7) * 6) * s} ${x - 900 * s},${y + 40 * s}" stroke="#eef4f6" stroke-width="${10 * s}" opacity="0.35" fill="none"/>`;
  return g;
}
// немецкий патрульный катер сбоку, нос влево: серый корпус, рубка, пулемёт, крест на скуле
function patrol(x, y, s, t, o = {}) {
  const hull = '#6a7076', sup = '#8a9096';
  const roll = wave(t, 0.25, 1) * 1.4;
  let g = `<g transform="translate(${x} ${y}) rotate(${roll}) scale(${s})">`;
  g += `<path d="M-460,-80 Q-500,-82 -520,-110 L-490,0 Q-450,40 -380,46 L420,44 Q470,30 480,-70 Z" fill="${V(hull, 0.15, 0.35)}"/>`;
  g += `<path d="M-520,-110 Q-500,-82 -460,-80 L480,-70" stroke="${shade(hull, 0.35)}" stroke-width="5" fill="none"/><rect x="-495" y="4" width="975" height="34" fill="#2e3236" opacity="0.8"/>`;
  g += `<path d="M-60,-80 L-40,-210 L200,-210 L230,-80 Z" fill="${V(sup, 0.15, 0.3)}"/>`;
  for (let i = 0; i < 5; i++) g += `<rect x="${-30 + i * 44}" y="-190" width="30" height="26" fill="#1c2228"/>`;
  g += `<rect x="70" y="-380" width="9" height="170" fill="${shade(sup, -0.2)}"/><path d="M74,-380 L-500,-100 M74,-380 L470,-74" stroke="#3a3e42" stroke-width="2" opacity="0.6"/>`;
  // флаг на корме: серое полотнище с чёрным крестом (без свастики)
  const fl = wave(t, 1.4) * 8;
  g += `<rect x="452" y="-250" width="6" height="180" fill="#3a3e42"/><path d="M458,-250 Q500,${-258 + fl} 548,-250 L548,-190 Q500,${-198 + fl} 458,-190 Z" fill="#d8d6ce"/><path d="M503,-244 v48 M470,-220 h66" stroke="#1a1a1a" stroke-width="12"/>`;
  // носовой пулемёт на тумбе
  g += `<rect x="-380" y="-130" width="40" height="50" fill="#3a3e42"/><rect x="-460" y="-136" width="110" height="12" rx="4" fill="#26292c"/>`;
  // балочный крест на скуле
  g += `<g transform="translate(-300 -24)"><path d="M-30,-8 h60 v16 h-60 Z M-8,-30 h16 v60 h-16 Z" fill="#fff"/><path d="M-24,-4 h48 v8 h-48 Z M-4,-24 h8 v48 h-8 Z" fill="#111"/></g>`;
  if (o.crew) g += o.crew;
  g += `</g>`;
  if (o.wake) g += `<path d="M${x - 500 * s},${y + 20 * s} Q${x - 560 * s},${y} ${x - 590 * s},${y + 36 * s} Q${x - 540 * s},${y + 46 * s} ${x - 490 * s},${y + 40 * s} Z" fill="#eef4f6" opacity="0.7"/><path d="M${x + 480 * s},${y + 30 * s} Q${x + 700 * s},${y + (40 + wave(t, 0.8) * 6) * s} ${x + 950 * s},${y + 30 * s}" stroke="#eef4f6" stroke-width="${14 * s}" opacity="0.45" fill="none"/>`;
  return g;
}
// британский эсминец (силуэт) ночью: корпус, надстройка, трубы, огни
function destroyer(x, y, s, t, lit = true) {
  const c = '#141a22';
  let g = `<g transform="translate(${x} ${y}) scale(${s})">`;
  g += `<path d="M-520,-40 L560,-50 Q600,-48 640,-90 L600,10 Q560,40 500,42 L-470,40 Q-520,30 -530,0 Z" fill="${c}"/>`;
  g += `<path d="M160,-50 L170,-150 L330,-150 L360,-50 Z M190,-200 L200,-150 L320,-150 L330,-200 Z" fill="#1a2028"/>`;
  for (let i = 0; i < 5; i++) g += `<rect x="${206 + i * 22}" y="-190" width="14" height="12" fill="${lit ? '#ffcf80' : '#1a2028'}" opacity="0.85"/>`;
  g += `<rect x="248" y="-360" width="8" height="160" fill="#1a2028"/>`;
  [20, -120].forEach((fx) => g += `<path d="M${fx - 34},-50 L${fx - 28},-170 L${fx + 28},-170 L${fx + 34},-50 Z" fill="#1a2028"/>`);
  [430, -300, -430].forEach((gx) => g += `<path d="M${gx - 40},-50 L${gx - 34},-90 L${gx + 34},-90 L${gx + 40},-50 Z" fill="#1a2028"/>`);
  return g + `</g>`;
}

// ---------- фото-стикеры ----------
const IMG = {}, SIZE = {};
for (const k of ['cavill', 'ritchson', 'ritchie', 'fox']) {
  try {
    const b = await (await fetch(`/public/assets/ungentlemanly-warfare/${k}-cut.png`)).blob();
    IMG[k] = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
    const im = new Image(); im.src = IMG[k]; await im.decode(); SIZE[k] = im.naturalHeight / im.naturalWidth;
  } catch { IMG[k] = ''; SIZE[k] = 1.2; }
}
const STICKER_FILTER = `<filter id="stk" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="10" result="dil"/><feFlood flood-color="#ffffff"/><feComposite in2="dil" operator="in" result="outline"/><feGaussianBlur in="dil" stdDeviation="12" result="blur"/><feOffset in="blur" dx="8" dy="16" result="sh"/><feFlood flood-color="#000" flood-opacity="0.55"/><feComposite in2="sh" operator="in" result="shadow"/><feMerge><feMergeNode in="shadow"/><feMergeNode in="outline"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
const stk = (k, x, y, w, word, tilt) => ({ k, x, y, w, h: w * SIZE[k], at: at(word), tilt });
function sticker(s, t, i) {
  const dt = t - s.at;
  if (dt < 0 || !IMG[s.k]) return '';
  const f = dt * 30;
  const pop = f < 6 ? lerp(0.2, 1.12, f / 6) : f < 10 ? lerp(1.12, 0.96, (f - 6) / 4) : f < 14 ? lerp(0.96, 1, (f - 10) / 4) : 1;
  const wob = wave(t, 0.35, i * 2) * 2.4, bob = wave(t, 0.25, i * 1.3) * 7;
  return `<defs>${STICKER_FILTER}</defs><g transform="translate(${s.x} ${s.y + bob}) rotate(${s.tilt + wob}) scale(${pop})" opacity="${clamp(f / 3)}"><image href="${IMG[s.k]}" x="${-s.w / 2}" y="${-s.h / 2}" width="${s.w}" height="${s.h}" preserveAspectRatio="xMidYMid meet" filter="url(#stk)"/></g>`;
}
const STICKERS = {
  cavill: stk('cavill', 855, 1060, 280, 1.93, 4),      // сц. 1, «ребят»
  ritchson: stk('ritchson', 770, 1090, 360, 2.73, 4),  // сц. 3, «здоровяк-датчанин»
  ritchie: stk('ritchie', 290, 1090, 320, 0.0, -4),    // сц. 5, «Гай Ричи»
  fox: stk('fox', 770, 1110, 300, 3.87, 4),            // сц. 5, «Ян Флеминг»
};

// палуба траулера крупно: доски, фальшборт, спасательный круг с пасхалкой, бухта каната
function deck(t, y = 1480) {
  let g = `<path d="M-400,${y} L1480,${y} L1480,2300 L-400,2300 Z" fill="${V('#8a6a48', 0.12, 0.4)}"/>`;
  for (let i = -8; i < 20; i++) g += `<path d="M${540 + i * 70},${y} L${540 + i * 170},2300" stroke="#5a4430" stroke-width="3" opacity="0.6"/>`;
  return g;
}
function bulwark(y, h = 90) {
  let g = `<rect x="-400" y="${y}" width="1880" height="${h}" fill="${V('#3a2c20', 0.15, 0.3)}"/><rect x="-400" y="${y - 14}" width="1880" height="18" fill="${V('#e8e0cc', 0.1, 0.25)}"/>`;
  for (let x = -380; x < 1480; x += 180) g += `<rect x="${x}" y="${y}" width="16" height="${h}" fill="#2a2018" opacity="0.7"/>`;
  return g;
}
function lifebuoy(x, y, r = 70) {
  return `<g filter="url(#soft)"><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#e8e2d4" stroke-width="${r * 0.42}"/>${[0, 90, 180, 270].map((a) => `<path d="M${x + Math.cos(a * Math.PI / 180) * r * 0.79},${y + Math.sin(a * Math.PI / 180) * r * 0.79} A${r * 0.79},${r * 0.79} 0 0 1 ${x + Math.cos((a + 30) * Math.PI / 180) * r * 0.79},${y + Math.sin((a + 30) * Math.PI / 180) * r * 0.79}" stroke="#c0402a" stroke-width="${r * 0.42}" fill="none"/>`).join('')}
    <path id="lbtxt" d="M${x - r * 0.8},${y} A${r * 0.8},${r * 0.8} 0 0 0 ${x + r * 0.8},${y}" fill="none"/><text font-family="Montserrat, sans-serif" font-weight="700" font-size="${r * 0.2}" fill="#4a3a2a" opacity="0.55" letter-spacing="1"><textPath href="#lbtxt" startOffset="50%" text-anchor="middle">kinoplot.film</textPath></text></g>`;
}
function rope(x, y, s = 1) { let g = ''; for (let i = 0; i < 5; i++) g += `<ellipse cx="${x}" cy="${y - i * 9 * s}" rx="${(80 - i * 8) * s}" ry="${(22 - i * 2) * s}" fill="none" stroke="${shade('#b89a6a', -i * 0.05)}" stroke-width="${12 * s}"/>`; return `<g filter="url(#soft)">${g}</g>`; }
function net(x, y, w, h) { let g = `<path d="M${x},${y} Q${x + w / 2},${y + h * 0.3} ${x + w},${y} L${x + w * 0.9},${y + h} Q${x + w / 2},${y + h * 1.1} ${x + w * 0.1},${y + h} Z" fill="#6a5a3a" opacity="0.55"/>`; for (let i = 1; i < 8; i++) g += `<path d="M${x + i * w / 8},${y + 6} L${x + w * 0.1 + i * w * 0.1},${y + h}" stroke="#cbb88a" stroke-width="3" opacity="0.6"/>`; for (let j = 1; j < 5; j++) g += `<path d="M${x + 6},${y + j * h / 5} Q${x + w / 2},${y + j * h / 5 + 20} ${x + w - 6},${y + j * h / 5}" stroke="#cbb88a" stroke-width="3" fill="none" opacity="0.6"/>`; return g; }

const par = (dx, dy, svg) => `<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})">${svg}</g>`;
// чайки: летят по дугам, взмахи крыльев
function gulls(t, n, x0, y0, spread, s = 1, c = '#f4f4f0', seed = 21) {
  reseed(seed); let g = '';
  for (let i = 0; i < n; i++) {
    const ph = rnd() * 6, sp = 40 + rnd() * 50, cx = ((x0 + rnd() * spread + t * sp) % 1600) - 250, cy = y0 + rnd() * 220 + Math.sin(t * 0.6 + ph) * 40, f = Math.sin(t * 5 + ph), sc = s * (0.6 + rnd() * 0.6);
    g += `<path d="M${cx - 30 * sc},${cy - f * 12 * sc} Q${cx - 14 * sc},${cy - 14 * sc} ${cx},${cy} Q${cx + 14 * sc},${cy - 14 * sc} ${cx + 30 * sc},${cy - f * 12 * sc}" stroke="${c}" stroke-width="${5 * sc}" fill="none" stroke-linecap="round"/>`;
  }
  return g;
}
// искры над пожаром
function embers(t, n, x, y, w, seed = 33) { reseed(seed); let g = ''; for (let i = 0; i < n; i++) { const k = (t * (0.15 + rnd() * 0.2) + rnd()) % 1, ex = x + (rnd() - 0.5) * w + Math.sin(t * 1.5 + i) * 30, ey = y - k * 900; g += `<circle cx="${ex}" cy="${ey}" r="${2 + rnd() * 3}" fill="#ffb040" opacity="${(1 - k) * 0.9}"/>`; } return g; }
// обломки взрыва: летят по параболам первые ~2 с
function debris(t, x, y, seed = 44) {
  if (t > 2.4) return ''; reseed(seed); let g = '';
  for (let i = 0; i < 14; i++) { const a = -Math.PI * (0.15 + rnd() * 0.7), v = 380 + rnd() * 500, dx = Math.cos(a) * v * t, dy = Math.sin(a) * v * t + 420 * t * t, w = 8 + rnd() * 16, h = 6 + rnd() * 10, r = t * 300 * (rnd() - 0.5); g += `<rect x="${x + dx}" y="${y + dy}" width="${w}" height="${h}" fill="#241e1a" transform="rotate(${r} ${x + dx} ${y + dy})" opacity="${clamp(1 - t / 2.4)}"/>`; }
  return g;
}

const shots = {
  // 1. Палуба траулера, солнечное утро. Слои: небо (0–1180) → море (горизонт 1180) → мачта с охряным парусом слева (x 120) →
  // фальшборт (y 1420) → палуба (1480+) → Гас (x 260) с усмешкой поправляет кепку, Лассен (x 520, крупнее) скрестил руки →
  // спасательный круг на фальшборте справа внизу (x 930, «kinoplot.film»). Камера с t=0 наезжает снизу вверх.
  // Стикер Кавилла на «ребят» (1.93) справа (x 790), фигуры левее — не перекрывает.
  deck(t, T) {
    const k = io(clamp(t / 2.2));
    return {
      cam: { z: lerp(1.0, 1.1, ease(clamp(t / T))), x: lerp(40, 10, k), y: lerp(90, 20, k) },
      els: [
        par(lerp(40, -40, ease(clamp(t / T))), 0, sky('#4a8ac8', '#9cc8e8', '#e6f2f4') + sun(860, 420, 70, '#fffbe8', 0.8) + clouds(t, 520, '#ffffff', 0.6, 8, 14, 3) + gulls(t, 4, 0, 760, 1200, 1.1)),
        par(lerp(20, -20, ease(clamp(t / T))), 0, sea(t, 1180, '#2c7aa8', '#e8f6fa', 0.8)),
        // мачта и парус за героями
        `<rect x="104" y="-300" width="26" height="1720" fill="${V('#5a4030', 0.2, 0.3)}"/><path d="M130,-200 L680,-60 Q${700 + wave(t, 0.45) * 26},560 700,1180 L130,1180 Z" fill="${V('#c07a44', 0.2, 0.25)}" opacity="0.92"/><path d="M130,-200 L680,-60" stroke="#5a3420" stroke-width="16"/>`,
        `<path d="M130,200 L700,280 M130,600 L700,640 M130,980 L700,1000" stroke="#a0603a" stroke-width="4" opacity="0.6"/>`,
        `<path d="M117,-300 L-300,1420 M117,-300 L1100,1420" stroke="#3a2a1c" stroke-width="3" opacity="0.5"/>`,
        bulwark(1420),
        deck(t),
        shadow(180, 1690, 130, 0.3), shadow(510, 1700, 150, 0.3),
        gus(180, 1690, 1.3, { cap: '#4a4036', look: 0.4, smile: false, frown: -0.1, blink: blink(t, 0.4), nod: wave(t, 0.5) * 1.2, hideArm: -1 }),
        (() => { const g = geo(180, 1690, 1.3, GUS), k = io(clamp((t - at(0.1)) / 0.7)) - io(clamp((t - at(3.2)) / 0.6)) * 0.7; return armTo(180, 1690, 1.3, GUS, -1, lerp(180 - 150, 180 - 60, k), lerp(g.sy + 240, g.headY - 100, k) + wave(t, 0.8) * 4, lerp(0.4, -0.6, k)); })(),
        lassen(520, 1700, 1.42, { arms: 'down', look: lerp(-0.4, 0.5, io(clamp((t - at(1.8)) / 0.6))), lean: wave(t, 0.3) * 1.2, frown: 0.2, blink: blink(t, 2.1), nod: wave(t, 0.45, 1) * 1.2 }),
        lifebuoy(960, 1360, 62),
        rope(820, 1700, 1),
        sticker(STICKERS.cavill, t, 1),
        grade('#ffd890', 0.12),
        topShade(760, 0.5),
      ],
    };
  },

  // 2. План А (0–3.6): общий план — океан до горизонта (y 760), слева траулер с охряными парусами (x 330, ватерлиния 1300),
  // справа подходит серый немецкий катер (x 1250→760) с пулемётом и крестом, на «останавливает» (1.67) сбрасывает ход.
  // План Б (с 3.6, растворение 0,5 с): средний план — справа на борту катера офицер в фуражке (x 790) ухмыляется, за ним матрос в каске;
  // слева на траулере «рыбаки» Гас (x 250) в свитере и кепке машет рукой, Лассен (x 480) держит сеть. Камера медленно наезжает.
  patrol(t, T) {
    const cut = dissolve(t, at(3.6), 0.5);
    const arrive = io(clamp((t + 0.6) / at(2.4)));
    const bx = lerp(1300, 830, arrive);
    const A = [
      sky('#3c7ab8', '#8cbce0', '#dcecf2'),
      clouds(t, 380, '#ffffff', 0.5, 7, 10, 8),
      sea(t, 980, '#1f6a98', '#e8f6fa', 1),
      gulls(t, 3, 100, 700, 900, 0.9),
      trawler(300, 1330, 0.85, t),
      patrol(bx, 1400, 0.95, t, { wake: arrive < 0.95 }),
      arrive < 0.97 ? `<g filter="url(#blur4)">${[0, 1, 2, 3, 4].map((i) => { const k = (t * 2 + i / 5) % 1; return `<circle cx="${bx - 500 * 0.95 - k * 60}" cy="${1400 - 40 - k * 80 + k * k * 120}" r="${8 + k * 14}" fill="#f4fbff" opacity="${(1 - k) * 0.8 * (1 - arrive)}"/>`; }).join('')}</g>` : '',
      grade('#ffe0a0', 0.08),
    ];
    const pz = lerp(1.0, 1.06, ease(clamp((t - at(3.6)) / 3)));
    const wv = wave(t, 1.6) * 30;
    const B = [
      sky('#4482c0', '#94c4e4', '#e0eef4'),
      clouds(t, 420, '#ffffff', 0.5, 7, 10, 4),
      sea(t, 1080, '#1f6a98', '#e8f6fa', 0.9),
      // борт катера справа: серый фальшборт, рубка
      `<path d="M600,1120 L1480,1100 L1480,1700 L620,1700 Z" fill="${V('#6a7076', 0.15, 0.35)}"/><rect x="600" y="1110" width="880" height="16" fill="#9aa0a6"/><path d="M760,1120 L790,820 L1480,820 L1480,1120 Z" fill="${V('#8a9096', 0.12, 0.3)}"/>` + [0, 1, 2].map((i) => `<rect x="${840 + i * 120}" y="870" width="90" height="70" fill="#1c2228"/>`).join(''),
      figure(1010, 1480, 1.25, { ...GERMAN, arms: 'rifle', look: -0.6, blink: blink(t, 1.3), lean: wave(t, 0.4) * 1.5, nod: wave(t, 0.6) * 1.5 }),
      figure(780, 1520, 1.5, { ...OFFICER, look: -0.8, frown: -0.3, smile: false, hideArm: -1, lean: -4 * io(clamp((t - at(4.0)) / 0.6)), nod: wave(t, 0.5) * 1.5 }),
      (() => { const g = geo(780, 1520, 1.5, OFFICER), k = io(clamp((t - at(4.1)) / 0.6)); return `<g transform="rotate(${-4 * io(clamp((t - at(4.0)) / 0.6))} 780 1520)">${armTo(780, 1520, 1.5, OFFICER, -1, lerp(780 - 150, 780 - 300, k), lerp(g.sy + 250, g.sy + 20, k), lerp(0.4, 0, k))}</g>`; })(),
      `<rect x="600" y="1250" width="880" height="500" fill="${V('#5e646a', 0.1, 0.35)}"/><rect x="600" y="1240" width="880" height="18" fill="#a0a6aa"/><g transform="translate(980 1400)"><path d="M-40,-12 h80 v24 h-80 Z M-12,-40 h24 v80 h-24 Z" fill="#fff"/><path d="M-32,-6 h64 v12 h-64 Z M-6,-32 h12 v64 h-12 Z" fill="#111"/></g>`,
      // траулер слева: фальшборт, сети
      `<path d="M-400,1300 L640,1290 L620,1900 L-400,1900 Z" fill="${V('#3a2c20', 0.12, 0.35)}"/>`,
      gus(190, 1720, 1.4, { knit: '#4a5262', cap: '#3a342c', look: 0.7, frown: -0.4, smile: false, hideArm: -1, blink: blink(t, 0.7) }),
      armTo(190, 1720, 1.4, { ...GUS, shirt: '#4a5262' }, -1, 190 - 150 + wv * 0.3, geo(190, 1720, 1.4).headY - 170 + Math.abs(wv) * 0.4, -0.8),
      lassen(470, 1760, 1.5, { henley: false, knit: '#6a5a48', arms: 'hold', look: 0.6, frown: -0.2, blink: blink(t, 2.4) }),
      net(330, 1540, 240, 150),
      bulwark(1640, 300),
      grade('#ffe0a0', 0.08),
      topShade(760, 0.45),
    ];
    return {
      cam: cut < 0.01 ? { z: lerp(1.0, 1.08, ease(clamp(t / 3.6))), x: lerp(-20, 30, ease(clamp(t / 3.6))), y: 40 } : { z: pz, x: 0, y: 0 },
      els: cut >= 0.99 ? B : [...A, `<g opacity="${cut}">${B.join('')}</g>`],
    };
  },

  // 3. Позади (x 760, ватерлиния 1180) горит немецкий катер: вспышка в первые 0,5 с, огонь и столб чёрного дыма до верха кадра.
  // Передний план слева: палуба траулера, Лассен (x 330, крупно, по пояс видно лицо y≈880) спокойно вытирает руки тряпкой,
  // на белой хенли пятно (проступает к «кровь» 4.6). Тёплый отсвет пожара справа. Стикер Ричсона на «здоровяк-датчанин» (2.73)
  // ложится справа на фон с дымом (x 770), не на Лассена.
  smoke(t, T) {
    const flash = clamp(1 - t / 0.6);
    const wipe = wave(t, 0.9) * 26;
    const L = geo(330, 1900, 1.6, LASSEN);
    return {
      cam: { z: lerp(1.0, 1.1, ease(clamp(t / T))), x: lerp(-30, 20, ease(clamp(t / T))), y: lerp(0, 30, ease(clamp(t / T))) },
      els: [
        sky('#4a6a8a', '#b08a6a', '#e0b080'),
        clouds(t, 360, '#d8c8b0', 0.35, 6, 8, 2),
        sea(t, 1080, '#2a5a7a', '#f0e4d0', 0.8),
        blackSmoke(780, 1120, 1.1, t, 11, 0.9),
        patrol(780, 1180, 0.5, t, {}),
        flame(700, 1140, 0.6, t, 0), flame(860, 1150, 0.5, t, 1.4), flame(780, 1100, 0.7, t, 2.1),
        glow(780, 1120, 420, '#ff8a30', 0.45 + flash * 0.4),
        debris(t, 780, 1120),
        embers(t, 22, 780, 1150, 360),
        flash > 0 ? `<rect x="-400" y="-400" width="1880" height="2720" fill="#fff4d8" opacity="${flash * 0.6}"/>` : '',
        bulwark(1360, 120),
        deck(t, 1440),
        rope(760, 1640, 1.1),
        lassen(330, 1900, 1.6, { arms: 'hold', look: 0.35, frown: 0.1, stain: clamp((t - at(4.3)) / 0.5) * 0.6 + 0.4, blink: blink(t, 1.1), nod: wave(t, 0.45) * 1.5 }),
        // тряпка между кистями, ходит туда-сюда
        `<g filter="url(#soft)"><path d="M${330 - 70 + wipe},${L.sy + 1.6 * 150} Q${330 + wipe * 0.5},${L.sy + 1.6 * 210} ${330 + 70 + wipe * 0.3},${L.sy + 1.6 * 150} L${330 + 60},${L.sy + 1.6 * 195} Q${330},${L.sy + 1.6 * 250} ${330 - 60},${L.sy + 1.6 * 195} Z" fill="${V('#d8ccb4', 0.1, 0.25)}"/><path d="M${330 - 30},${L.sy + 1.6 * 190} q20,10 40,0" stroke="#8c2a22" stroke-width="6" opacity="0.5" fill="none"/></g>`,
        // отсвет пожара на правой стороне фигуры
        glow(760, 1200, 700, '#ff9a40', 0.12),
        sticker(STICKERS.ritchson, t, 2),
        grade('#ff9a50', 0.14),
        topShade(760, 0.5),
      ],
    };
  },

  // 4. План А (0–3.7): подземный штаб — тёмно-зелёные стены, на стене карта Атлантики (Британия вверху слева, Африка справа внизу),
  // Черчилль (x 400) за столом с картой; правой рукой ведёт фигурку-лодочку по пунктиру на юг, на «туда» (1.97) пунктир дорисовывается
  // до Африки; сигара дымится. План Б (с 3.7): ночь, британский эсминец (x 620, y 1050) шарит прожектором; на переднем плане
  // траулер без огней (x 300, y 1330) скользит в тени; на «арестуют» (5.43) луч почти касается его.
  churchill(t, T) {
    const cut = dissolve(t, at(3.75), 0.5);
    const route = io(clamp((t - at(1.4)) / 1.2));
    // карта на стене: прямоугольник x 90–990, y 720–1180 — но лица ниже 720: Черчилль голова y≈1000
    const mapX = 120, mapY = 560, mapW = 840, mapH = 560;
    const p0 = [mapX + 250, mapY + 120], p1 = [mapX + 330, mapY + 320], p2 = [mapX + 620, mapY + 480];
    const pt = (k) => { const a = 1 - k; return [a * a * p0[0] + 2 * a * k * p1[0] + k * k * p2[0], a * a * p0[1] + 2 * a * k * p1[1] + k * k * p2[1]]; };
    let dots = ''; for (let i = 0; i <= 20; i++) { const k = i / 20; if (k > route) break; const [px, py] = pt(k); dots += `<circle cx="${px}" cy="${py}" r="7" fill="#c8302a"/>`; }
    const [bxx, byy] = pt(route);
    const C = geo(420, 1780, 1.6, CHURCHILL);
    const A = [
      `<rect x="-400" y="-400" width="1880" height="2720" fill="${V('#2e3a30', 0.08, 0.4)}"/>`,
      ...[0, 1, 2, 3].map((i) => `<rect x="-400" y="${120 + i * 380}" width="1880" height="12" fill="#22281f" opacity="0.6"/>`),
      glow(540, 300, 600, '#ffd890', 0.25),
      `<g transform="rotate(${wave(t, 0.22) * 5} 520 -400)"><path d="M520,-400 L520,180" stroke="#1a1a16" stroke-width="6"/><path d="M450,180 L590,180 L560,240 L480,240 Z" fill="#3a4a34"/>${glow(520, 250, 260, '#ffe0a0', 0.5)}</g>`,
      // карта
      `<rect x="${mapX - 14}" y="${mapY - 14}" width="${mapW + 28}" height="${mapH + 28}" fill="#4a3a28" filter="url(#soft)"/><rect x="${mapX}" y="${mapY}" width="${mapW}" height="${mapH}" fill="${V('#6a94a8', 0.1, 0.25)}"/>`,
      `<path d="M${mapX + 200},${mapY + 40} q40,-30 70,10 q20,50 -10,90 q-40,20 -60,-10 q-20,-50 0,-90 Z" fill="#d8c89a"/>`, // Британия
      `<path d="M${mapX + 380},${mapY + 220} L${mapX + 560},${mapY + 200} L${mapX + 700},${mapY + 260} L${mapX + 760},${mapY + 380} L${mapX + 700},${mapY + 560} L${mapX + 560},${mapY + 560} L${mapX + 480},${mapY + 460} L${mapX + 380},${mapY + 340} Z" fill="#d8c89a"/>`, // Африка
      `<path d="M${mapX + 380},${mapY + 140} L${mapX + 470},${mapY + 120} L${mapX + 520},${mapY + 190} L${mapX + 400},${mapY + 210} Z" fill="#d8c89a"/>`, // Испания
      ...[1, 2, 3].map((i) => `<path d="M${mapX},${mapY + i * mapH / 4} h${mapW} M${mapX + i * mapW / 4},${mapY} v${mapH}" stroke="#fff" stroke-width="1.5" opacity="0.3"/>`),
      dots,
      `<g transform="translate(${bxx} ${byy})"><path d="M-22,0 L22,0 L14,12 L-14,12 Z" fill="#2a2018"/><path d="M0,0 L0,-34 L18,-8 Z" fill="#c07a44"/></g>`,
      route > 0.98 ? `<circle cx="${p2[0]}" cy="${p2[1]}" r="${26 + wave(t, 1.2) * 4}" fill="none" stroke="#c8302a" stroke-width="6"/>` : '',
      figure(420, 1780, 1.6, { ...CHURCHILL, arms: route > 0.05 ? 'point' : 'down', look: 0.4, lookUp: 0.6, blink: blink(t, 0.9), nod: wave(t, 0.4) * 1.5 }),
      // сигара в зубах + дым
      `<g filter="url(#soft)"><rect x="${420 + 20}" y="${C.headY + 50}" width="90" height="16" rx="7" fill="#6a4228" transform="rotate(12 ${420 + 20} ${C.headY + 58})"/><circle cx="${420 + 108}" cy="${C.headY + 78}" r="8" fill="#ff7a30"/></g>`,
      `<g filter="url(#blur8)">${[0, 1, 2, 3].map((i) => { const k = (t * 0.25 + i / 4) % 1; return `<circle cx="${528 + Math.sin(k * 5 + i) * 30}" cy="${C.headY + 70 - k * 300}" r="${10 + k * 40}" fill="#d8d4cc" opacity="${0.35 * (1 - k)}"/>`; }).join('')}</g>`,
      // стол с картой на переднем плане
      `<path d="M-400,1360 L1480,1360 L1480,2300 L-400,2300 Z" fill="${V('#4a3422', 0.12, 0.4)}"/><rect x="-400" y="1350" width="1880" height="20" fill="#6a4a30"/><path d="M80,1400 L900,1390 L960,1700 L40,1710 Z" fill="${V('#d8ccaa', 0.1, 0.2)}" opacity="0.9"/>`,
      `<path d="M300,1500 q60,-40 120,10 q-20,60 -90,40 Z" fill="#a89a74" opacity="0.6"/><rect x="760" y="1440" width="110" height="80" rx="6" fill="#2a2a28" filter="url(#soft)"/><path d="M790,1450 q20,-30 40,0" stroke="#e8e4dc" stroke-width="5" fill="none"/>`,
      grade('#ffcf86', 0.12),
      topShade(560, 0.4),
    ];
    const sweep = lerp(-0.5, 0.42, io(clamp((t - at(3.7)) / (at(5.5) - at(3.7)))));
    const lx = 600, ly = 880, len = 1500, ang = Math.PI / 2 + sweep * 1.2 + 0.25;
    const ex = lx + Math.cos(ang) * len * -1, ey2 = ly + Math.abs(Math.sin(ang)) * len * 0.35 + 380;
    const B = [
      sky('#05080f', '#0c1424', '#18243a'),
      `<g>${[...Array(60)].map((_, i) => { reseed(300 + i); return `<circle cx="${rnd() * 1080}" cy="${rnd() * 700}" r="${rnd() < 0.1 ? 2.4 : 1.2}" fill="#fff" opacity="${0.3 + rnd() * 0.5}"/>`; }).join('')}</g>`,
      sea(t, 980, '#0c1828', '#3a5068', 0.6),
      destroyer(lerp(700, 600, clamp((t - at(3.7)) / (T - at(3.7)))), 1010, 0.62, t),
      // луч прожектора
      `<path d="M${lx},${ly} L${ex - 90},${ey2} L${ex + 90},${ey2 + 30} Z" fill="${grad([[0, '#fff6d8', 0.55], [1, '#fff6d8', 0]])}" filter="url(#blur8)"/>` + glow(lx, ly, 60, '#fff6d8', 0.9) + `<ellipse cx="${ex}" cy="${ey2 + 10}" rx="160" ry="34" fill="#dfe8f0" opacity="0.25" filter="url(#blur8)"/>`,
      trawler(lerp(120, 420, ease(clamp((t - at(3.5)) / (T - at(3.5))))), 1330, 0.55, t, { dark: true, wake: false }),
      grade('#4a6a9a', 0.12),
      topShade(700, 0.35),
    ];
    return {
      cam: cut < 0.01 ? { z: lerp(1.0, 1.08, ease(clamp(t / 3.7))), x: 0, y: lerp(0, -30, ease(clamp(t / 3.7))) } : { z: lerp(1.04, 1.0, ease(clamp((t - at(3.7)) / 2.5))), x: 0, y: 0 },
      els: cut >= 0.99 ? B : [...A, `<g opacity="${cut}">${B.join('')}</g>`],
    };
  },

  // 5. Стол в штабе, вид сверху-спереди: папка «СОВЕРШЕННО СЕКРЕТНО» по центру (x 280–800, y 760–1380), на «рассекреченным» (1.03)
  // на неё с размаху опускается красный штамп «РАССЕКРЕЧЕНО»; из папки выглядывает фото команды (силуэты пятерых на лодке);
  // справа пишущая машинка, бокал мартини с оливкой (намёк на Бонда). Пасхалка kinoplot.film — мелко на ярлыке папки.
  // Стикеры: Гай Ричи (0.0, слева x 290), Фредди Фокс-Флеминг (3.87, справа x 770) — над столом, не на папке целиком.
  files(t, T) {
    const stampK = clamp((t - at(0.9)) / 0.22);
    const stampDown = stampK >= 1;
    const sy = stampDown ? 0 : lerp(-500, 0, stampK * stampK);
    const z = lerp(1.08, 1.0, ease(clamp(t / T)));
    return {
      cam: { z, x: 0, y: lerp(20, 0, ease(clamp(t / T))) },
      els: [
        `<rect x="-400" y="-400" width="1880" height="2720" fill="${V('#3a2a1c', 0.1, 0.45)}"/>`,
        ...[...Array(14)].map((_, i) => `<path d="M-400,${i * 160 - 100} Q540,${i * 160 - 60} 1480,${i * 160 - 120}" stroke="#2a1e14" stroke-width="5" fill="none" opacity="0.4"/>`),
        glow(540, 900, 800, '#ffd890', 0.3),
        // фото команды под папкой
        `<g transform="translate(${lerp(-40, 0, io(clamp(t / 1.2)))} ${lerp(120, 0, io(clamp(t / 1.2)))}) rotate(${lerp(-2, -8, io(clamp(t / 1.2)))} 600 820)" filter="url(#soft)"><rect x="420" y="660" width="380" height="300" fill="#f2ece0"/><rect x="440" y="680" width="340" height="230" fill="${V('#9aa8a8', 0.2, 0.3)}"/>` +
          `<path d="M460,860 L760,860 L740,890 L480,890 Z" fill="#3a3a36"/><rect x="560" y="700" width="6" height="160" fill="#3a3a36"/>` + [0, 1, 2, 3, 4].map((i) => `<circle cx="${490 + i * 55}" cy="818" r="13" fill="#2a2a28"/><rect x="${480 + i * 55}" y="830" width="20" height="32" fill="#2a2a28"/>`).join('') + `</g>`,
        // папка
        `<g transform="rotate(${lerp(5, 3, io(clamp(t / 0.9)))} 540 1080)" filter="url(#soft)"><rect x="270" y="770" width="540" height="620" rx="8" fill="${V('#c8a870', 0.15, 0.25)}"/><path d="M300,770 L300,740 L470,740 L490,770 Z" fill="#b8985e"/>` +
          `<text x="385" y="763" font-family="Montserrat, sans-serif" font-size="13" font-weight="700" fill="#5a4426" opacity="0.6" text-anchor="middle">kinoplot.film</text>` +
          `<text x="540" y="880" font-family="'Courier New', monospace" font-size="38" font-weight="700" fill="#2a2018" text-anchor="middle">СОВЕРШЕННО</text><text x="540" y="928" font-family="'Courier New', monospace" font-size="38" font-weight="700" fill="#2a2018" text-anchor="middle">СЕКРЕТНО</text>` +
          `<text x="540" y="1000" font-family="'Courier New', monospace" font-size="26" fill="#4a3a26" text-anchor="middle">ОПЕРАЦИЯ «ПОЧТМЕЙСТЕР» · 1942</text>` +
          [0, 1, 2, 3, 4, 5].map((i) => `<rect x="330" y="${1060 + i * 44}" width="${380 - (i % 3) * 60}" height="10" fill="#6a5434" opacity="0.4"/>`).join('') +
          (stampDown ? `<g transform="rotate(-12 540 1180)"><rect x="330" y="1130" width="420" height="100" rx="10" fill="none" stroke="#c0302a" stroke-width="9" opacity="0.88"/><text x="540" y="1203" font-family="Montserrat, sans-serif" font-size="54" font-weight="800" fill="#c0302a" opacity="0.88" text-anchor="middle" letter-spacing="3">РАССЕКРЕЧЕНО</text></g>` : '') + `</g>`,
        // штамп в руке (до удара — сверху)
        !stampDown || t < at(1.6) ? `<g transform="translate(540 ${1180 + sy - (stampDown ? lerp(0, 600, io(clamp((t - at(1.15)) / 0.45))) : 0)})" filter="url(#soft)"><rect x="-110" y="-40" width="220" height="50" rx="8" fill="#4a2a1c"/><rect x="-36" y="-170" width="72" height="130" rx="20" fill="${V('#6a3a24', 0.2, 0.3)}"/><circle cx="0" cy="-200" r="48" fill="${V('#7a4a2e', 0.25, 0.3)}"/></g>` : '',
        stampK > 0.95 && t < at(1.4) ? glow(540, 1180, 300, '#ffffff', 0.35 * (1 - (t - at(1.12)) / 0.3)) : '',
        // пишущая машинка справа
        `<g filter="url(#soft)" transform="translate(860 1470)"><path d="M-170,0 L170,0 L150,-120 L-150,-120 Z" fill="${V('#2a2a2a', 0.2, 0.3)}"/><rect x="-190" y="-170" width="380" height="50" rx="20" fill="#1a1a1a"/><rect x="${lerp(-170, -70, ease(clamp(t / T)))}" y="-260" width="240" height="100" fill="#f2ece0"/>` + [...Array(18)].map((_, i) => `<circle cx="${-130 + (i % 9) * 32}" cy="${-70 + Math.floor(i / 9) * 34}" r="11" fill="#d8d4c8"/>`).join('') + `</g>`,
        // бокал мартини слева внизу
        `<g filter="url(#soft)" transform="translate(170 1520)"><path d="M-80,-200 L80,-200 L6,-110 L6,0 L44,12 L-44,12 L-6,0 L-6,-110 Z" fill="#dfeef4" opacity="0.7"/><path d="M-64,-182 L64,-182 L8,-120 L-8,-120 Z" fill="#e8f0d0" opacity="0.6"/><path d="M-20,-200 L30,-140" stroke="#8a6a48" stroke-width="4"/><circle cx="16" cy="-156" r="14" fill="#6a8a3a"/></g>`,
        sticker(STICKERS.ritchie, t, 1),
        sticker(STICKERS.fox, t, 2),
        grade('#ffcf86', 0.12),
        topShade(640, 0.45),
      ],
    };
  },

  // 6. Закат: огромный тёмный порт — краны, склады, большой корабль-силуэт с огнями (x 700, ватерлиния 1060), прожекторы шарят по небу;
  // на переднем плане маленький траулер (x 320, ватерлиния 1380) с пятью силуэтами на палубе. Камера медленно отъезжает (1.15 → 1.0).
  port(t, T) {
    const z = lerp(1.16, 1.0, ease(clamp(t / T)));
    let crew = '';
    [[-330, 0.9], [-230, 1.05], [-120, 0.95], [80, 1], [190, 0.9]].forEach(([cx, sc]) => crew += `<g transform="translate(${cx} -60) scale(${sc * 1.5})"><rect x="-16" y="-110" width="32" height="110" rx="10" fill="#0c0a0a"/><circle cx="0" cy="-130" r="20" fill="#0c0a0a"/></g>`);
    const beams = [0, 1, 2].map((i) => { const a = -1.9 + i * 0.5 + wave(t, 0.12, i * 2) * 0.25; const bx = 300 + i * 320, by = 1000; return `<path d="M${bx},${by} L${bx + Math.cos(a) * 1500 - 60},${by + Math.sin(a) * 1500} L${bx + Math.cos(a) * 1500 + 60},${by + Math.sin(a) * 1500} Z" fill="${grad([[0, '#fff4d0', 0.28], [1, '#fff4d0', 0]])}" filter="url(#blur8)"/>`; }).join('');
    return {
      cam: { z, x: lerp(-60, 0, ease(clamp(t / T))), y: lerp(60, 0, ease(clamp(t / T))) },
      els: [
        sky('#2a1a3a', '#a04a3a', '#f0a050'),
        sun(560, 1010, 90, '#ffd27a', 0.95),
        `<path d="M480,1060 L640,1060 L760,1920 L360,1920 Z" fill="${grad([[0, '#ffc070', 0.0], [0.1, '#ffc070', 0.5], [1, '#ffc070', 0.1]])}"/>`,
        clouds(t, 700, '#c06040', 0.4, 6, 6, 9),
        beams,
        // склады и краны порта
        `<path d="M-400,1060 L-400,900 L-100,900 L-100,960 L200,960 L200,880 L420,880 L420,1060 Z" fill="#1a1016"/>`,
        `<path d="M820,1060 L820,860 L1100,860 L1100,920 L1480,920 L1480,1060 Z" fill="#1a1016"/>`,
        ...[[60, 520], [980, 480], [1180, 560]].map(([cx, h]) => `<path d="M${cx},1060 L${cx},${1060 - h} L${cx + 260},${1060 - h + 30} M${cx},${1060 - h} L${cx - 90},${1060 - h + 50} M${cx},${1060 - h + 40} L${cx + 200},${1060 - h + 300}" stroke="#140c12" stroke-width="14" fill="none"/><path d="M${cx + 240},${1060 - h + 30} v120" stroke="#140c12" stroke-width="3"/>`),
        // большой корабль-силуэт
        `<path d="M420,1060 L460,960 L980,955 L1010,1060 Z" fill="#120a10"/><path d="M600,960 L620,880 L800,880 L820,960 Z M680,880 L690,820 L740,820 L750,880 Z" fill="#120a10"/>` + [0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${500 + i * 80}" cy="${1000}" r="5" fill="#ffcf70" opacity="${0.6 + wave(t, 0.5, i) * 0.3}"/>`).join(''),
        ...[[150, 1000], [880, 980], [1150, 1000]].map(([lx, ly]) => glow(lx, ly, 40, '#ffe0a0', 0.9)),
        sea(t, 1060, '#3a2030', '#f0a060', 0.6),
        `<path d="M500,1060 L620,1060 L800,1920 L320,1920 Z" fill="${grad([[0, '#ffc070', 0.6], [1, '#ffc070', 0.05]])}" filter="url(#blur8)"/>`,
        `<rect x="-400" y="1060" width="1880" height="40" fill="${grad([[0, '#ffb060', 0.25], [1, '#ffb060', 0]])}"/>`,
        gulls(t, 4, 200, 820, 700, 0.9, '#1a0e12', 7),
        trawler(lerp(500, 620, ease(clamp(t / T))), 1430, 0.66, t, { dark: true, crew, wake: false }),
        grade('#ff9a50', 0.12),
        topShade(700, 0.45),
      ],
    };
  },
};

run(shots);
