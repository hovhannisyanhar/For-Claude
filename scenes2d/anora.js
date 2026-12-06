// «Анора» (Anora, 2024) — 9 сцен в 2D-векторе. Имя плана = set сцены в videos/anora/script.json.
// Брайтон-Бич и Бруклин зимой: розово-фиолетовый неон клуба, белый мрамор особняка, огни Вегаса, снег, серое зимнее море.
// Эни: длинные тёмные волосы, большие золотые серьги-кольца (примета во всех сценах), алая помада; в клубе — серебристое платье,
//   на улице и в особняке после свадьбы — длинная чёрная шуба и красный шарф.
// Ваня: копна тёмных кудрей (примета), худой, тёмная толстовка и широкое коричневое пальто.
// Торос: бежевое пальто (примета), короткая борода, белая рубашка. Гарник: чёрное пальто, очки, борода. Игорь: бритая голова, чёрный пуховик.
import { run, person, setProportions, V, R, grad, glow, rnd, reseed, shade, lerp, ease, clamp, wave } from './core.js';

const PROPS = { head: 0.64, legs: 1.35, torso: 1.15, slim: 0.84, hand: 0.72 };
setProportions(PROPS);

const ANI_SKIN = '#f0c6aa';
const ANI = { skin: ANI_SKIN, hair: '#1a1110', iris: '#3a2214', beard: false, frown: 0.05, longHair: true, ani: true, slim: 0.74 };
const ANI_CLUB = { ...ANI, shirt: '#c9ccd8', pants: ANI_SKIN, outfit: 'club' };
const ANI_FUR = { ...ANI, shirt: '#18131a', pants: '#141016', outfit: 'fur' };
const VANYA = { skin: '#f2d2bc', hair: '#2a1a12', iris: '#4a3020', beard: false, frown: -0.1, shirt: '#2c2c36', pants: '#d8d4cc', vanya: true, slim: 0.72 };
const TOROS = { skin: '#d6a07a', hair: '#2a221e', iris: '#2a1a10', beard: true, frown: 0.45, shirt: '#c49a68', pants: '#2a2a30', coat: '#c49a68' };
const GARNIK = { skin: '#d8a888', hair: '#1e1a18', iris: '#2a1a10', beard: true, frown: 0.55, shirt: '#1c1c22', pants: '#18181c', coat: '#1c1c22', glasses: true, slim: 0.98 };
const IGOR = { skin: '#e8c0a4', hair: '#d8ae92', iris: '#5a7088', beard: false, frown: 0.5, shirt: '#15161b', pants: '#1a1b20', puffer: true };

const blink = (t, ph = 0) => ((t + ph) % 3.7) < 0.13;
const topShade = (h = 950, a = 0.6) => `<rect width="1080" height="${h}" fill="${grad([[0, '#000', a], [0.6, '#000', a * 0.4], [1, '#000', 0]])}"/>`;
const shadow = (x, y, rx = 160, op = 0.3) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.12}" fill="#000" opacity="${op}"/>`;
const grade = (c, op) => `<rect width="1080" height="1920" fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;
const pop = (dt) => { const f = dt * 30; return f <= 0 ? 0 : f < 6 ? lerp(0.2, 1.12, f / 6) : f < 10 ? lerp(1.12, 0.96, (f - 6) / 4) : f < 14 ? lerp(0.96, 1, (f - 10) / 4) : 1; };
const W_ = (s) => s + 4 / 30; // слово озвучки → секунда клипа (AUDIO_DELAY 4 кадра)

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
  const ey = headY + 2 * hs, lk = (o.look || 0) * 8 * hs;
  let b = '', front = '';
  if (o.outfit === 'club') {
    // серебристое платье на бретелях: открытые плечи, блёстки, подол до середины бедра
    b += `<path d="M${x - 100 * s},${top + 20 * s} Q${x},${top - 6 * s} ${x + 100 * s},${top + 20 * s} L${x + 98 * s},${top + 46 * s} L${x - 98 * s},${top + 46 * s} Z" fill="${shade(o.skin, -0.04)}"/>`;
    b += `<path d="M${x - 92 * s},${top + 44 * s} Q${x},${top + 64 * s} ${x + 92 * s},${top + 44 * s} L${x + 104 * s},${ty + 70 * s} Q${x},${ty + 86 * s} ${x - 104 * s},${ty + 70 * s} Z" fill="${V('#d8dbe6', 0.3, 0.3)}"/>`;
    reseed(5);
    for (let i = 0; i < 40; i++) b += `<circle cx="${x + (rnd() * 190 - 95) * s}" cy="${top + (50 + rnd() * (ty - top + 10) / s) * s}" r="${(2 + rnd() * 3) * s}" fill="#fff" opacity="${0.3 + rnd() * 0.6}"/>`;
    b += [-1, 1].map((sd) => `<path d="M${x + sd * 60 * s},${top + 46 * s} L${x + sd * 50 * s},${top - 2 * s}" stroke="#d8dbe6" stroke-width="${4 * s}"/>`).join('');
    b += `<path d="M${x - 40 * s},${top + 14 * s} Q${x},${top + 46 * s} ${x + 40 * s},${top + 14 * s}" stroke="#f2f2f6" stroke-width="${3 * s}" fill="none"/>`;
  }
  if (o.outfit === 'fur') {
    // длинная чёрная шуба: пушистые края, широкий воротник, красный шарф
    b += `<path d="M${x - 118 * s},${top + 20 * s} L${x - 132 * s},${y - 30 * s} L${x + 132 * s},${y - 30 * s} L${x + 118 * s},${top + 20 * s} Z" fill="${V('#1e181e', 0.18, 0.3)}"/>`;
    for (let k = 0; k < 16; k++) b += `<path d="M${x - 132 * s + k * 17.6 * s},${y - 30 * s} q${5 * s},${18 * s} ${9 * s},0" stroke="#2a222a" stroke-width="${6 * s}" fill="none"/>`;
    for (let k = 0; k < 12; k++) b += `<path d="M${x + (k % 2 ? 40 : -60) * s + (k * 7 % 30) * s},${top + (60 + k * 40) * s} q${10 * s},${12 * s} 0,${24 * s}" stroke="#3a3040" stroke-width="${3 * s}" fill="none" opacity="0.6"/>`;
    b += `<path d="M${x},${top + 30 * s} L${x},${y - 34 * s}" stroke="#0a080a" stroke-width="${5 * s}"/>`;
    if (o.scarf !== false) b += `<path d="M${x - 80 * s},${top + 4 * s} Q${x},${top + 60 * s} ${x + 80 * s},${top + 4 * s} Q${x + 70 * s},${top - 30 * s} ${x},${top - 24 * s} Q${x - 70 * s},${top - 30 * s} ${x - 80 * s},${top + 4 * s} Z" fill="${V('#d8281e', 0.2, 0.25)}"/><path d="M${x + 30 * s},${top + 30 * s} L${x + 44 * s},${top + 230 * s} L${x + 84 * s},${top + 226 * s} L${x + 64 * s},${top + 26 * s} Z" fill="${V('#c8221a', 0.2, 0.3)}"/>`;
  }
  if (o.vanya) {
    // широкое коричневое пальто поверх тёмной толстовки, шнурки капюшона
    b += `<path d="M${x - 46 * s},${top - 4 * s} Q${x},${top + 40 * s} ${x + 46 * s},${top - 4 * s}" stroke="#20202a" stroke-width="${16 * s}" fill="none"/>`;
    b += [-1, 1].map((sd) => `<path d="M${x + sd * 20 * s},${top + 20 * s} L${x + sd * 24 * s},${top + 110 * s}" stroke="#e8e4dc" stroke-width="${3 * s}"/>`).join('');
    b += [-1, 1].map((sd) => `<path d="M${x + sd * 110 * s},${top + 22 * s} L${x + sd * 52 * s},${top + 6 * s} L${x + sd * 40 * s},${ty + 120 * s} L${x + sd * 124 * s},${ty + 120 * s} Z" fill="${V(o.coat || '#6e4c3a', 0.22, 0.3)}"/><path d="M${x + sd * 52 * s},${top + 6 * s} L${x + sd * 40 * s},${ty + 120 * s}" stroke="#c8b08a" stroke-width="${8 * s}"/>`).join('');
  }
  if (o.coat && !o.vanya) {
    // пальто: белая рубашка, лацканы, пуговицы
    const sh = o.coat;
    b += `<path d="M${x - 40 * s},${top - 6 * s} L${x},${top + 120 * s} L${x + 40 * s},${top - 6 * s} Z" fill="${o.glasses ? '#2a2a30' : '#eef0f2'}"/>`;
    b += `<path d="M${x - 66 * s},${top - 10 * s} L${x - 4 * s},${top + 140 * s} L${x - 30 * s},${top + 150 * s} L${x - 100 * s},${top + 40 * s} Z M${x + 66 * s},${top - 10 * s} L${x + 4 * s},${top + 140 * s} L${x + 30 * s},${top + 150 * s} L${x + 100 * s},${top + 40 * s} Z" fill="${V(shade(sh, 0.12), 0.15, 0.25)}"/>`;
    b += [0, 1, 2].map((i) => `<circle cx="${x + 10 * s}" cy="${top + (170 + i * 45) * s}" r="${7 * s}" fill="${shade(sh, -0.35)}"/>`).join('');
    b += `<path d="M${x - 102 * s},${ty} L${x - 112 * s},${ty + 120 * s} L${x + 112 * s},${ty + 120 * s} L${x + 102 * s},${ty} Z" fill="${V(sh, 0.1, 0.3)}"/>`;
  }
  if (o.puffer) {
    // чёрный пуховик: стёганые полосы, высокий воротник, молния
    for (let k = 1; k < 7; k++) b += `<path d="M${x - 104 * s},${top + k * 40 * s} Q${x},${top + (k * 40 + 14) * s} ${x + 104 * s},${top + k * 40 * s}" stroke="#2c2e36" stroke-width="${4 * s}" fill="none"/>`;
    b += `<path d="M${x - 56 * s},${top - 26 * s} Q${x},${top - 4 * s} ${x + 56 * s},${top - 26 * s} L${x + 60 * s},${top + 20 * s} Q${x},${top + 36 * s} ${x - 60 * s},${top + 20 * s} Z" fill="${V('#1e2026', 0.25, 0.2)}"/><path d="M${x},${top + 20 * s} L${x},${ty}" stroke="#4a4c54" stroke-width="${4 * s}"/>`;
  }
  // ---- голова ----
  if (o.ani) {
    // длинные волосы спереди по плечам: широкие пряди от висков до груди
    const sw = (o.wind || 0) * hr * 0.25;
    front += [-1, 1].map((sd) => `<path d="M${x + sd * hr * 0.55},${headY - hr * 0.95} Q${x + sd * hr * 1.25},${headY - hr * 0.7} ${x + sd * hr * 1.22 + sw * 0.5},${headY + hr * 0.6} Q${x + sd * hr * 1.3 + sw},${headY + hr * 1.6} ${x + sd * hr * 1.05 + sw * 1.6},${headY + hr * 2.5} L${x + sd * hr * 0.62 + sw},${headY + hr * 2.35} Q${x + sd * hr * 0.9},${headY + hr * 1.4} ${x + sd * hr * 0.84},${headY + hr * 0.5} Q${x + sd * hr * 0.8},${headY - hr * 0.3} ${x + sd * hr * 0.3},${headY - hr * 0.8} Z" fill="${V(o.hair, 0.18, 0.2)}"/>`).join('');
    front += `<path d="M${x - hr * 0.6},${headY - hr * 0.9} Q${x - hr * 1.05},${headY - hr * 0.2} ${x - hr * 1.08},${headY + hr * 0.9}" stroke="#ff9ac8" stroke-width="${hr * 0.05}" fill="none" opacity="0.25"/>`;
    [-1, 1].forEach((sd) => { const ex = x + sd * 34 * hs + lk; if (!o.blink) front += `<path d="M${ex - 18 * hs},${ey - 11 * hs} Q${ex},${ey - 21 * hs} ${ex + 18 * hs},${ey - 11 * hs} L${ex + sd * 28 * hs},${ey - 18 * hs}" stroke="#120a0a" stroke-width="${4.5 * hs}" fill="none" stroke-linecap="round"/>`; });
    if (o.smile) front += `<path d="M${x - 30 * hs},${ey + 48 * hs} Q${x},${ey + 84 * hs} ${x + 30 * hs},${ey + 48 * hs} Q${x},${ey + 56 * hs} ${x - 30 * hs},${ey + 48 * hs} Z" fill="#5a1018"/><path d="M${x - 22 * hs},${ey + 52 * hs} Q${x},${ey + 58 * hs} ${x + 22 * hs},${ey + 52 * hs}" stroke="#fff" stroke-width="${5 * hs}" fill="none"/><path d="M${x - 32 * hs},${ey + 47 * hs} Q${x},${ey + 40 * hs} ${x + 32 * hs},${ey + 47 * hs}" stroke="#b0182c" stroke-width="${6 * hs}" fill="none" stroke-linecap="round"/>`;
    else if (o.shout) front += `<ellipse cx="${x}" cy="${ey + 60 * hs}" rx="${22 * hs}" ry="${18 * hs}" fill="#4a0c14" stroke="#b0182c" stroke-width="${6 * hs}"/>`;
    else front += `<path d="M${x - 22 * hs},${ey + 56 * hs} Q${x - 10 * hs},${ey + 47 * hs} ${x},${ey + 52 * hs} Q${x + 10 * hs},${ey + 47 * hs} ${x + 22 * hs},${ey + 56 * hs} Q${x},${ey + 68 * hs} ${x - 22 * hs},${ey + 56 * hs} Z" fill="${V('#c01c34', 0.25, 0.2)}"/>`;
    front += [-1, 1].map((sd) => `<circle cx="${x + sd * hr * 1.0}" cy="${headY + hr * 0.62}" r="${17 * hs}" fill="none" stroke="#e8c050" stroke-width="${4.5 * hs}"/>`).join('');
  }
  if (o.vanya) {
    // копна кудрей поверх головы
    reseed(9);
    for (let i = 0; i < 26; i++) {
      const a = Math.PI * (1.02 + rnd() * 0.96), rr = hr * (0.95 + rnd() * 0.25);
      front += `<circle cx="${x + Math.cos(a) * rr}" cy="${headY - hr * 0.1 + Math.sin(a) * rr * 0.95}" r="${hr * (0.22 + rnd() * 0.12)}" fill="${shade(o.hair, rnd() * 0.25 - 0.05)}"/>`;
    }
    for (let i = 0; i < 6; i++) front += `<circle cx="${x + (i - 2.5) * hr * 0.3}" cy="${headY - hr * 0.66 + (i % 2) * hr * 0.08}" r="${hr * 0.2}" fill="${shade(o.hair, 0.08)}"/>`;
    if (o.laugh) front += `<path d="M${x - 30 * hs},${ey + 46 * hs} Q${x},${ey + 86 * hs} ${x + 30 * hs},${ey + 46 * hs} Z" fill="#6a2020"/><path d="M${x - 24 * hs},${ey + 48 * hs} L${x + 24 * hs},${ey + 48 * hs}" stroke="#fff" stroke-width="${6 * hs}"/>`;
  }
  if (o.glasses) front += [-1, 1].map((sd) => `<rect x="${x + sd * 34 * hs + lk - 24 * hs}" y="${ey - 18 * hs}" width="${48 * hs}" height="${36 * hs}" rx="${8 * hs}" fill="#fff" fill-opacity="0.08" stroke="#121212" stroke-width="${5 * hs}"/>`).join('') + `<path d="M${x - 10 * hs + lk},${ey - 4 * hs} L${x + 10 * hs + lk},${ey - 4 * hs}" stroke="#121212" stroke-width="${4 * hs}"/>`;
  if (o.puffer) front += `<path d="M${x - hr * 0.6},${headY - hr * 0.55} Q${x},${headY - hr * 0.68} ${x + hr * 0.6},${headY - hr * 0.55}" stroke="${shade(o.skin, -0.25)}" stroke-width="${3 * hs}" fill="none" opacity="0.6"/>`;
  return { b, front };
}
function figure(x, y, s, o) {
  const { b, front } = dress(x, y, s, o);
  const body = person(x, y, s, { ...o, overlay: b, longHair: o.longHair && !o.sil, beard: o.beard, hair: o.puffer ? o.skin : o.hair });
  const tr = [o.lean ? `rotate(${o.lean} ${x} ${y})` : '', o.rot ? `rotate(${o.rot} ${o.rx ?? x} ${o.ry ?? y})` : ''].filter(Boolean).join(' ');
  return `${body}<g filter="url(#soft)"${tr ? ` transform="${tr}"` : ''}>${front}</g>`;
}
const ani = (x, y, s, o = {}) => figure(x, y, s, { ...(o.fur ? ANI_FUR : ANI_CLUB), ...o });
const vanya = (x, y, s, o = {}) => figure(x, y, s, { ...VANYA, ...o });
const toros = (x, y, s, o = {}) => figure(x, y, s, { ...TOROS, ...o });
const garnik = (x, y, s, o = {}) => figure(x, y, s, { ...GARNIK, ...o });
const igor = (x, y, s, o = {}) => figure(x, y, s, { ...IGOR, ...o });

// ---------- предметы и окружение ----------
function bill(x, y, rot, s = 1, op = 1) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" opacity="${op}"><rect x="-60" y="-26" width="120" height="52" rx="4" fill="${V('#9cc49a', 0.2, 0.25)}"/><rect x="-52" y="-19" width="104" height="38" rx="3" fill="none" stroke="#4a7a4c" stroke-width="3"/><circle r="13" fill="none" stroke="#3a6a3e" stroke-width="3"/><text x="-44" y="-4" font-size="14" font-weight="700" fill="#3a6a3e" font-family="sans-serif">100</text></g>`;
}
// облако купюр: летят по дугам от точки (x0, y0) начиная с t0
function billBurst(t, t0, x0, y0, n, spread, sd = 3, life = 2.6) {
  reseed(sd);
  let g = '';
  for (let i = 0; i < n; i++) {
    const d = rnd() * 0.5, vx = (rnd() * 2 - 1) * spread, vy = -(300 + rnd() * 500), rs = rnd() * 400 - 200, sc = 0.55 + rnd() * 0.5;
    const f = t - t0 - d;
    if (f < 0 || f > life) continue;
    const x = x0 + vx * f + wave(f, 0.8, i) * 30, y = y0 + vy * f + 380 * f * f;
    g += bill(x, y, rs * f + i * 37, sc, clamp((life - f) * 2));
  }
  return g;
}
// падающие сверху купюры (дождь)
function billRain(t, n, y0 = -100, y1 = 2000, sd = 4, rate = 1) {
  reseed(sd);
  let g = '';
  for (let i = 0; i < n; i++) {
    const x = rnd() * 1080, sp = (140 + rnd() * 160) * rate, ph = rnd() * (y1 - y0);
    const y = y0 + ((ph + t * sp) % (y1 - y0));
    g += bill(x + wave(t, 0.5, i) * 50, y, wave(t, 0.4, i * 2) * 50 + i * 20, 0.45 + rnd() * 0.4, 0.9);
  }
  return g;
}
function snow(t, n = 80, op = 0.7, sd = 21) {
  reseed(sd);
  let g = '';
  for (let i = 0; i < n; i++) {
    const x = (rnd() * 1200 + t * (20 + rnd() * 30)) % 1200 - 60, sp = 60 + rnd() * 90, y = ((rnd() * 2000 + t * sp) % 2000) - 40;
    g += `<circle cx="${x + wave(t, 0.3, i) * 18}" cy="${y}" r="${2 + rnd() * 4}" fill="#fff" opacity="${op * (0.4 + rnd() * 0.6)}"/>`;
  }
  return g;
}
function neonText(x, y, txt, size, c, on = 1, anchor = 'middle', font = 'Georgia, serif', style = 'italic') {
  return `<g opacity="${on}"><text x="${x}" y="${y}" font-size="${size}" font-family="${font}" font-style="${style}" font-weight="700" text-anchor="${anchor}" fill="none" stroke="${c}" stroke-width="${size * 0.16}" opacity="0.35" filter="url(#soft)">${txt}</text><text x="${x}" y="${y}" font-size="${size}" font-family="${font}" font-style="${style}" font-weight="700" text-anchor="${anchor}" fill="#fff6fb" stroke="${c}" stroke-width="${size * 0.05}">${txt}</text></g>`;
}
function bokeh(t, n, cols, y0, y1, sd = 13, rmax = 60) {
  reseed(sd);
  let g = '';
  for (let i = 0; i < n; i++) g += `<circle cx="${rnd() * 1080 + wave(t, 0.1, i) * 20}" cy="${y0 + rnd() * (y1 - y0)}" r="${16 + rnd() * rmax}" fill="${cols[i % cols.length]}" opacity="${(0.12 + rnd() * 0.25) * (0.75 + 0.25 * wave(t, 0.5, i))}"/>`;
  return g;
}
function chandelier(x, y, s, t) {
  let g = `<path d="M${x},0 L${x},${y - 60 * s}" stroke="#c8b070" stroke-width="${5 * s}"/>`;
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9 - r * 2; i++) {
    const cx = x + (i - (8 - r * 2) / 2) * 34 * s, cy = y + r * 40 * s;
    g += `<path d="M${cx},${cy - 20 * s} L${cx + 8 * s},${cy} L${cx},${cy + 26 * s} L${cx - 8 * s},${cy} Z" fill="#f4f8ff" opacity="${0.7 + 0.3 * wave(t, 1.3, i + r)}"/>`;
  }
  return glow(x, y + 30 * s, 260 * s, '#fff2d8', 0.45) + `<g filter="url(#soft)">${g}</g>`;
}
function mansionRoom(t, lightCol = '#fff2d8') {
  // гостиная особняка: панорамные окна на ночной залив, белый мрамор, лестница справа, кремовый диван
  let g = `<rect width="1080" height="1920" fill="${V('#ece6dc', 0.05, 0.25)}"/>`;
  g += `<rect x="60" y="420" width="760" height="900" fill="${grad([[0, '#0c1630'], [0.6, '#1c2a4a'], [1, '#2a3450']])}"/>`;
  g += [...Array(14)].map((_, i) => `<circle cx="${80 + i * 55}" cy="${1060 + (i % 3) * 8}" r="${3 + (i % 2) * 2}" fill="#ffd890" opacity="0.8"/>`).join('');
  g += `<rect x="60" y="1090" width="760" height="230" fill="${grad([[0, '#1a2a48'], [1, '#0c1424']])}"/>`;
  g += [...Array(6)].map((_, i) => `<path d="M${70 + i * 140},${1140 + i * 20} q60,-8 120,0" stroke="#5a7aa8" stroke-width="3" fill="none" opacity="0.5"/>`).join('');
  g += [0, 1, 2, 3, 4].map((i) => `<rect x="${52 + i * 190}" y="410" width="16" height="920" fill="#f4f0e8"/>`).join('') + `<rect x="52" y="410" width="776" height="16" fill="#f4f0e8"/><rect x="52" y="1316" width="776" height="16" fill="#f4f0e8"/>`;
  // лестница справа
  g += `<path d="M1080,520 L900,1480 L1080,1480 Z" fill="${V('#e2dace', 0.1, 0.2)}"/>` + [...Array(10)].map((_, i) => `<path d="M${1080 - i * 18},${560 + i * 92} L${1080},${560 + i * 92}" stroke="#bdb2a0" stroke-width="4"/>`).join('') + `<path d="M880,1480 Q960,1000 1080,480" stroke="#3a2a20" stroke-width="10" fill="none"/>`;
  // мраморный пол
  g += `<rect y="1480" width="1080" height="440" fill="${V('#f2eee6', 0.05, 0.18)}"/>` + [...Array(5)].map((_, i) => `<path d="M${-200 + i * 380},1480 L${-600 + i * 520},1920" stroke="#d8d0c2" stroke-width="3"/>`).join('') + `<path d="M0,1600 L1080,1600 M0,1760 L1080,1760" stroke="#d8d0c2" stroke-width="3"/>`;
  g += `<path d="M120,1500 q80,30 160,10 q60,-14 130,20" stroke="#c8c0b4" stroke-width="2" fill="none" opacity="0.6"/>`;
  return g + glow(540, 300, 600, lightCol, 0.25);
}
function sofa(x, y, w, c = '#efe6d6', bh = 170) {
  return `<g filter="url(#soft)"><rect x="${x - w / 2}" y="${y - 80 - bh}" width="${w}" height="${bh}" rx="40" fill="${V(c, 0.12, 0.2)}"/><rect x="${x - w / 2 - 30}" y="${y - 170}" width="80" height="200" rx="34" fill="${V(c, 0.15, 0.25)}"/><rect x="${x + w / 2 - 50}" y="${y - 170}" width="80" height="200" rx="34" fill="${V(c, 0.15, 0.25)}"/><rect x="${x - w / 2 + 30}" y="${y - 110}" width="${w - 60}" height="110" rx="20" fill="${V(shade(c, -0.04), 0.15, 0.25)}"/><rect x="${x - w / 2 + 20}" y="${y}" width="16" height="30" fill="#6a5a4a"/><rect x="${x + w / 2 - 36}" y="${y}" width="16" height="30" fill="#6a5a4a"/></g>`;
}
function suv(x, y, s, lights = 1, flip = false) {
  const tr = `translate(${x} ${y}) scale(${flip ? -s : s} ${s})`;
  return `<g transform="${tr}" filter="url(#soft)"><path d="M-260,-20 L-250,-150 Q-240,-200 -180,-205 L120,-205 Q170,-205 200,-150 L250,-90 L285,-80 Q300,-60 298,-20 Z" fill="${V('#16171c', 0.3, 0.2)}"/><path d="M-220,-150 L-210,-190 L-60,-190 L-60,-110 L-220,-110 Z M-40,-190 L110,-190 Q150,-188 180,-120 L190,-110 L-40,-110 Z" fill="#3a4658" opacity="0.85"/><rect x="-260" y="-40" width="560" height="20" fill="#0c0c10"/><circle cx="-160" cy="-12" r="52" fill="#0a0a0c"/><circle cx="-160" cy="-12" r="24" fill="#4a4c54"/><circle cx="180" cy="-12" r="52" fill="#0a0a0c"/><circle cx="180" cy="-12" r="24" fill="#4a4c54"/><rect x="270" y="-84" width="28" height="18" rx="5" fill="#fff6d8"/>${lights ? `<path d="M298,-76 L900,-180 L900,40 Z" fill="${grad([[0, '#fff6d8', 0.45], [1, '#fff6d8', 0]], false)}"/>` : ''}<rect x="-262" y="-84" width="14" height="22" fill="#e02020"/></g>`;
}
function plane(x, y, s, rot, t) {
  const bl = (t % 1) < 0.15;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" filter="url(#soft)"><path d="M-220,0 Q-200,-26 -120,-28 L180,-24 Q240,-18 250,0 Q240,18 180,22 L-120,26 Q-200,24 -220,0 Z" fill="${V('#dde2ea', 0.2, 0.35)}"/><path d="M-10,-20 L-120,-170 L-70,-170 L80,-20 Z M-10,20 L-90,120 L-50,120 L60,20 Z" fill="#b8c0cc"/><path d="M-200,-10 L-250,-110 L-210,-110 L-150,-14 Z" fill="${V('#c02030', 0.2, 0.3)}"/>${[...Array(12)].map((_, i) => `<circle cx="${-90 + i * 22}" cy="-8" r="5" fill="#ffd890"/>`).join('')}<circle cx="-110" cy="-168" r="7" fill="${bl ? '#ff3030' : '#601010'}"/>${bl ? glow(-110, -168, 40, '#ff3030', 0.8) : ''}</g>`;
}

// ---------- фото-стикеры ----------
const IMG = {};
for (const [k, f] of [['pair', 'still12-cut.png'], ['vegas', 'still61-cut.png']]) {
  try {
    const b = await (await fetch(`/public/assets/anora/${f}`)).blob();
    IMG[k] = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
  } catch { IMG[k] = ''; }
}
const STICKER_FILTER = `<filter id="stk" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="10" result="dil"/><feFlood flood-color="#ffffff"/><feComposite in2="dil" operator="in" result="outline"/><feGaussianBlur in="dil" stdDeviation="12" result="blur"/><feOffset in="blur" dx="8" dy="16" result="sh"/><feFlood flood-color="#000" flood-opacity="0.55"/><feComposite in2="sh" operator="in" result="shadow"/><feMerge><feMergeNode in="shadow"/><feMergeNode in="outline"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
function sticker(s, t, i) {
  const dt = t - s.at;
  if (dt < 0 || !IMG[s.k]) return '';
  let sc = pop(dt);
  if (s.out != null && t > s.out) sc *= 1 - ease(clamp((t - s.out) / 0.3));
  if (sc <= 0.01) return '';
  const wob = wave(t, 0.35, i * 2) * 2.4, bob = wave(t, 0.25, i * 1.3) * 7;
  return `<defs>${STICKER_FILTER}</defs><g transform="translate(${s.x} ${s.y + bob}) rotate(${s.tilt + wob}) scale(${sc})" opacity="${clamp(dt * 10)}"><image href="${IMG[s.k]}" x="${-s.w / 2}" y="${-s.h / 2}" width="${s.w}" height="${s.h}" preserveAspectRatio="xMidYMid meet" filter="url(#stk)"/></g>`;
}

// ---------- сцены ----------
const shots = {
  // 1. Хук. Клуб на Брайтоне: неон, бар с подсвеченными бутылками. Эни крупно слева с хитрой улыбкой смотрит на Ваню;
  // Ваня справа хохочет и подбрасывает веер купюр с первого кадра, на «не торгуется» — новый залп. Пасхалка: неон «kinoplot.film».
  club(t, T) {
    const k = ease(t / T), deal = ease(clamp((t - W_(2.27)) / 0.4));
    return {
      cam: { z: lerp(1.06, 1.16, k), x: lerp(20, -20, k), y: lerp(0, -30, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#12041a'], [0.5, '#2a0a34'], [1, '#14041a']])}"/>`,
        bokeh(t, 22, ['#ff3d9e', '#7a4aff', '#ff6a3d', '#3dc8ff'], 700, 1400, 13, 70),
        // полки бара с бутылками в розовой подсветке
        `<rect x="0" y="880" width="1080" height="420" fill="${grad([[0, '#3a0a3a'], [1, '#1a0620']])}"/>`,
        ...[960, 1090, 1220].map((sy, r) => `<rect x="0" y="${sy}" width="1080" height="10" fill="#ff5ab8" opacity="0.8"/>${glow(540, sy, 700, '#ff3d9e', 0.2)}` + [...Array(16)].map((_, i) => { const bx = 30 + i * 66 + (r % 2) * 20, h = 70 + (i * 37 % 40); return `<rect x="${bx}" y="${sy - h}" width="30" height="${h}" rx="8" fill="${['#2a8a5a', '#c8a040', '#8a2a3a', '#4a6ac8'][(i + r) % 4]}" opacity="0.8"/><rect x="${bx + 9}" y="${sy - h - 26}" width="12" height="28" fill="#1a1a1a"/>`; }).join('')),
        neonText(820, 830, 'kinoplot.film', 34, '#3dc8ff', 0.55 + 0.1 * wave(t, 2)),
        // стойка
        `<rect y="1480" width="1080" height="440" fill="${V('#1a0a14', 0.1, 0.3)}"/><rect y="1470" width="1080" height="24" fill="#ff5ab8" opacity="0.7"/>`,
        // Ваня справа
        shadow(800, 2000, 160, 0.4),
        vanya(800, 2060, 1.35, { arms: 'raise', laugh: true, look: -0.8, nod: wave(t, 1.2), blink: blink(t, 1.4) }),
        billBurst(t, 0, 1080, 1060, 14, 380, 3),
        billBurst(t, W_(3.6), 1060, 1040, 18, 460, 7),
        // Эни слева крупно
        shadow(320, 2300, 220, 0.4),
        ani(320, 2380, 1.85, { arms: 'down', look: lerp(0.4, 0.9, deal), smile: t > W_(1.73), frown: lerp(0.1, -0.15, deal), lean: lerp(0, 3, deal), blink: blink(t, 0.9) }),
        grade('#ff4aa0', 0.18),
        topShade(950, 0.6),
      ],
    };
  },

  // 2. Снизу вверх: гостиная особняка, люстра, панорамные окна на ночной залив; Ваня в центре широко раскидывает руки,
  // с потолка дождём летят купюры, на «платит за всё» — залп. Стикер кадра A (Эни и Ваня) — на имя, справа внизу.
  mansion(t, T) {
    const k = ease(t / T);
    return {
      cam: { z: lerp(1.1, 1.0, k), y: lerp(40, 0, k) },
      els: [
        mansionRoom(t),
        chandelier(440, 330, 1.2, t),
        billRain(t, 18, -100, 1950, 4, 1 + clamp((t - W_(3.37)) / 0.5) * 1.5),
        shadow(330, 1880, 180, 0.3),
        vanya(330, 1890, 1.22, { arms: 'raise', laugh: t > W_(2.9), look: 0.3, lookUp: 0.6, blink: blink(t, 0.6) }),
        billBurst(t, W_(3.37), 480, 1100, 16, 420, 11),
        sticker({ k: 'pair', x: 790, y: 1310, w: 430, h: 504, at: W_(0.05), out: W_(2.85), tilt: 4 }, t, 0),
        grade('#ffd0a0', 0.14),
        topShade(900, 0.55),
      ],
    };
  },

  // 3. Вегас ночью: улица под светодиодным куполом с салютом, вывески с лампочками. Сначала стикер кадра B на «Эни»;
  // затем Ваня на одном колене протягивает кольцо, Эни прижимает руки к груди и на «да» улыбается.
  vegas(t, T) {
    const k = ease(t / T), ring = ease(clamp((t - W_(2.57)) / 0.4)), yes = t > W_(4.1);
    const fw = (cx, cy, t0, c) => { const f = (t - t0) % 2.2; if (f < 0 || t < t0) return ''; const r = 40 + f * 220, op = clamp(1 - f / 1.6); return [...Array(14)].map((_, i) => { const a = i / 14 * Math.PI * 2; return `<path d="M${cx + Math.cos(a) * r * 0.5},${cy + Math.sin(a) * r * 0.5} L${cx + Math.cos(a) * r},${cy + Math.sin(a) * r + f * 30}" stroke="${c}" stroke-width="6" stroke-linecap="round" opacity="${op}"/>`; }).join('') + glow(cx, cy, r, c, 0.3 * op); };
    return {
      cam: { z: lerp(1.0, 1.1, k), x: lerp(-20, 20, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#0a0a24'], [0.5, '#1a1040'], [1, '#2a1030']])}"/>`,
        // купол-экран с салютом
        `<path d="M-40,780 Q540,560 1120,780 L1120,700 Q540,470 -40,700 Z" fill="#1a1a3a"/>`,
        fw(300, 760, 0, '#ff5ab8'), fw(760, 720, 0.7, '#ffd84a'), fw(540, 820, 1.4, '#5ad8ff'),
        // вывески казино слева и справа
        ...[[-20, '#ff3d6e', 'CASINO'], [800, '#ffcc3a', 'CHAPEL']].map(([sx, c, w]) => `<rect x="${sx}" y="840" width="300" height="760" fill="${V('#2a1a2a', 0.1, 0.3)}"/>` + [...Array(9)].map((_, r) => [...Array(6)].map((_, i) => `<circle cx="${sx + 30 + i * 48}" cy="${880 + r * 80}" r="7" fill="${c}" opacity="${0.4 + 0.6 * (((i + r + Math.floor(t * 8)) % 3) === 0)}"/>`).join('')).join('') + `<text x="${sx + 150}" y="1640" font-size="56" font-weight="900" text-anchor="middle" fill="${c}" font-family="sans-serif" opacity="0.9">${w}</text>`),
        `<rect y="1660" width="1080" height="260" fill="${V('#2a1a24', 0.1, 0.3)}"/>`,
        glow(540, 1500, 520, '#ff7ac0', 0.22),
        // Ваня на колене слева, Эни справа
        shadow(380, 1820, 150, 0.4),
        vanya(380, 1830, 1.05, { pose: 'crouch', arms: ring > 0 ? 'point' : 'down', look: 0.8, lookUp: 0.5, smile: true, blink: blink(t, 1.2) }),
        ring > 0 ? `<g transform="translate(${380 + 210 * 1.05} ${1830 - 90 * 1.05 * 1.35 - 210 * 1.05 * 1.15 + 40 * 1.05 - 40})" opacity="${ring}">${glow(0, -10, 80, '#fff8d0', 0.8)}<rect x="-22" y="-10" width="44" height="30" rx="5" fill="#8a1028"/><circle cy="-14" r="14" fill="none" stroke="#f2d070" stroke-width="5"/><path d="M-6,-30 L0,-40 L6,-30 Z" fill="#e8f4ff"/></g>` : '',
        shadow(740, 1830, 150, 0.4),
        ani(740, 1840, 1.15, { arms: 'hold', look: -0.8, smile: yes, frown: yes ? -0.2 : 0.1, worried: !yes && ring > 0, blink: blink(t, 0.3) }),
        sticker({ k: 'vegas', x: 540, y: 1300, w: 560, h: 416, at: W_(0.33), out: W_(2.2), tilt: -3 }, t, 1),
        grade('#ff6ab0', 0.16),
        topShade(880, 0.55),
      ],
    };
  },

  // 4. (а) Ночная Москва: кремлёвская стена, Спасская башня с алой звездой, купола Василия Блаженного, снег, окна загораются;
  // (б) на «родители» — растворение: взлётная полоса, самолёт набирает высоту и уходит вправо вверх.
  moscow(t, T) {
    const cut = W_(1.75), mixB = ease(clamp((t - cut) / 0.5)), k = ease(t / T);
    const kremlin = `<rect width="1080" height="1920" fill="${grad([[0, '#06081a'], [0.6, '#141a3a'], [1, '#2a2440']])}"/>
      ${glow(780, 820, 200, '#ff2a2a', 0.5)}
      <g filter="url(#soft)">
        <!-- Спасская башня -->
        <rect x="700" y="1060" width="160" height="560" fill="${V('#8a2a22', 0.15, 0.35)}"/><rect x="720" y="960" width="120" height="110" fill="${V('#8a2a22', 0.2, 0.35)}"/>
        <circle cx="780" cy="1015" r="40" fill="#e8e0c8"/><path d="M780,1015 L780,988 M780,1015 L800,1022" stroke="#1a1a1a" stroke-width="4"/>
        <path d="M730,960 L780,840 L830,960 Z" fill="${V('#2a5a3a', 0.2, 0.35)}"/>
        <path d="M780,780 L790,808 L820,808 L796,826 L805,854 L780,838 L755,854 L764,826 L740,808 L770,808 Z" fill="#ff2a2a"/>
        <!-- стена с зубцами -->
        <rect x="-20" y="1320" width="1120" height="320" fill="${V('#7a2420', 0.12, 0.35)}"/>
        ${[...Array(24)].map((_, i) => `<path d="M${-10 + i * 48},1320 L${-10 + i * 48},1280 L${4 + i * 48},1294 L${18 + i * 48},1280 L${18 + i * 48},1320 Z" fill="#7a2420"/>`).join('')}
        <!-- купола -->
        ${[[180, 1180, 70, '#d83a2a', '#e8c040'], [280, 1120, 60, '#2a8a5a', '#f2f2f2'], [370, 1200, 55, '#2a5ad8', '#e8c040']].map(([cx, cy, r, c1, c2]) => `<rect x="${cx - r * 0.6}" y="${cy}" width="${r * 1.2}" height="${1320 - cy}" fill="#c8a080"/><path d="M${cx - r},${cy} Q${cx - r * 1.1},${cy - r * 1.2} ${cx},${cy - r * 1.9} Q${cx + r * 1.1},${cy - r * 1.2} ${cx + r},${cy} Z" fill="${c1}"/>${[...Array(4)].map((_, j) => `<path d="M${cx - r + j * r * 0.5},${cy} Q${cx - r * 0.4 + j * r * 0.3},${cy - r} ${cx},${cy - r * 1.9}" stroke="${c2}" stroke-width="7" fill="none"/>`).join('')}<path d="M${cx},${cy - r * 1.9} L${cx},${cy - r * 2.5}" stroke="#e8c040" stroke-width="5"/>`).join('')}
      </g>
      <rect y="1640" width="1080" height="280" fill="${V('#e8eef8', 0.05, 0.3)}"/>
      ${snow(t, 70, 0.8)}`;
    const pk = clamp((t - cut) / 2.2);
    const runway = `<rect width="1080" height="1920" fill="${grad([[0, '#04060e'], [0.55, '#0e1428'], [0.75, '#2a2a44'], [1, '#0a0a12']])}"/>
      ${[...Array(40)].map((_, i) => `<circle cx="${(i * 97) % 1080}" cy="${(i * 53) % 700 + 720}" r="1.6" fill="#fff" opacity="0.5"/>`).join('')}
      <path d="M0,1650 L1080,1520 L1080,1920 L0,1920 Z" fill="#0c0c12"/>
      ${[...Array(12)].map((_, i) => `<circle cx="${i * 100}" cy="${1650 - i * 12}" r="6" fill="#ffd060"/><circle cx="${i * 100 + 40}" cy="${1760 - i * 12}" r="6" fill="#6aa0ff"/>`).join('')}
      ${glow(540, 1500, 500, '#ffb060', 0.12)}
      ${plane(lerp(80, 1000, pk), lerp(1560, 980, pk * pk), lerp(0.9, 0.55, pk), lerp(-6, -22, pk), t)}`;
    return {
      cam: { z: lerp(1.0, 1.08, k), y: lerp(0, -30, k) },
      els: [
        `<g opacity="${1 - mixB}">${kremlin}</g>`,
        `<g opacity="${mixB}">${runway}</g>`,
        topShade(900, 0.55),
      ],
    };
  },

  // 5. Заснеженная улица Бруклина: слева армянская церковь из розового туфа; Торос в бежевом пальто справа говорит по телефону,
  // по небу ползёт самолёт (часы тикают); на «присылает» двое (Гарник в очках, Игорь в пуховике) идут к чёрному джипу.
  godfather(t, T) {
    const k = ease(t / T), go = clamp((t - W_(2.5)) / 2.2);
    return {
      cam: { z: lerp(1.0, 1.08, k), x: lerp(10, -20, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#6a7890'], [0.6, '#a8b2c0'], [1, '#d8dce4']])}"/>`,
        plane(lerp(1000, 560, clamp(t / T)), 860, 0.28, -4, t),
        // церковь: барабан и конический купол, крест
        `<g filter="url(#soft)"><rect x="40" y="1080" width="420" height="520" fill="${V('#c88a74', 0.12, 0.3)}"/><path d="M20,1090 L250,940 L480,1090 Z" fill="${V('#7a4a40', 0.15, 0.3)}"/><rect x="170" y="860" width="160" height="200" fill="${V('#c88a74', 0.15, 0.3)}"/><path d="M160,862 L250,730 L340,862 Z" fill="${V('#6a3a34', 0.2, 0.3)}"/><path d="M250,730 L250,660 M226,684 L274,684" stroke="#d8b060" stroke-width="8"/>${[200, 250, 300].map((wx) => `<path d="M${wx - 14},1040 L${wx - 14},960 Q${wx},940 ${wx + 14},960 L${wx + 14},1040 Z" fill="#2a1a18"/>`).join('')}<path d="M200,1600 L200,1380 Q250,1320 300,1380 L300,1600 Z" fill="#3a2420"/><path d="M40,1086 L250,946 L460,1086" stroke="#fff" stroke-width="10" fill="none" opacity="0.8"/></g>`,
        // дома из кирпича справа
        `<g filter="url(#soft)"><rect x="560" y="980" width="560" height="620" fill="${V('#8a5a48', 0.1, 0.3)}"/>${[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => `<rect x="${600 + c * 120}" y="${1030 + r * 160}" width="70" height="100" fill="#2a3040"/>`).join('')).join('')}</g>`,
        `<rect y="1600" width="1080" height="320" fill="${V('#eef2f6', 0.05, 0.25)}"/>`,
        suv(lerp(560, 600, go), 1700, 0.7, 0, true),
        // двое идут к машине
        ...[[0, GARNIK, garnik], [1, IGOR, igor]].map(([i, , f]) => { const x = lerp(250 + i * 110, 480 + i * 70, go); return shadow(x, 1720, 60, 0.3) + f(x, 1720, 0.42, { arms: 'down', step: go > 0 && go < 1 ? wave(t, 1.6, i) : 0, look: 1, blink: blink(t, i) }); }),
        shadow(790, 2100, 190, 0.35),
        toros(790, 2160, 1.42, { arms: 'phone', look: -0.6, frown: 0.7, worried: true, blink: blink(t, 1.8) }),
        snow(t, 90, 0.9),
        grade('#a8c0e0', 0.2),
        topShade(880, 0.45),
      ],
    };
  },

  // 6. (а) Гостиная особняка: в глубине Ваня выскакивает в открытую дверь; на переднем плане Игорь и Гарник держат Эни за руки,
  // она вырывается, волосы мотаются. (б) на «снимают кольцо» — крупно рука Эни, чужие пальцы стягивают кольцо.
  fight(t, T) {
    const cut = W_(3.6), mixB = ease(clamp((t - cut) / 0.45)), k = ease(t / T);
    const run = clamp(t / 1.9), sw = wave(t, 1.8);
    // план А: дверь слева в глубине, Ваня бежит к ней через комнату; справа Игорь и Гарник держат Эни
    const planA = `${mansionRoom(t)}
      <rect x="90" y="1020" width="210" height="470" fill="${grad([[0, '#c8d8f0'], [1, '#8aa0c8']])}"/><rect x="80" y="1010" width="230" height="14" fill="#f4f0e8"/>${glow(195, 1250, 260, '#c8d8ff', 0.35)}
      <path d="M90,1020 L${lerp(90, 40, run)},${lerp(1020, 980, run)} L${lerp(90, 40, run)},${lerp(1490, 1530, run)} L90,1490 Z" fill="${V('#5a4a3a', 0.2, 0.3)}"/>
      ${run < 1 ? `<g opacity="${1 - clamp((run - 0.85) / 0.15)}">${shadow(lerp(430, 200, run), lerp(1650, 1500, run), 60, 0.3)}${vanya(lerp(430, 200, run), lerp(1650, 1500, run), lerp(0.62, 0.42, run), { arms: 'pull', step: wave(t, 2.6), look: -1, worried: true, frown: 0.6 })}</g>` : ''}
      ${shadow(690, 2000, 260, 0.4)}
      ${igor(480, 2060, 1.05, { arms: 'pull', look: 0.9, frown: 0.7, lean: 4 + sw * 2, blink: blink(t, 0.4) })}
      ${garnik(890, 2060, 1.05, { arms: 'pull', look: -0.9, frown: 0.8, lean: -4 - sw * 2, blink: blink(t, 1.3) })}
      ${ani(685, 2090, 1.12, { fur: true, scarf: false, arms: 'pull', shout: t > W_(2.4), frown: 0.8, look: sw * 0.6, wind: sw, lean: sw * 6, blink: false })}`;
    // план Б: крупно рука Эни пальцами вверх, чужие пальцы сверху стягивают кольцо с безымянного
    const pull = ease(clamp((t - cut - 0.25) / 1.0));
    const fingers = [[400, 1180, -10], [470, 1110, -3], [545, 1120, 3], [620, 1170, 10]];
    const rY = lerp(1330, 1060, pull), rX = lerp(545, 538, pull);
    const planB = `<rect width="1080" height="1920" fill="${grad([[0, '#2a2026'], [1, '#120c10']])}"/>${glow(540, 1300, 620, '#ffd8b0', 0.22)}
      <g filter="url(#soft)">
        <path d="M330,1920 L360,1520 Q370,1420 440,1400 L640,1400 Q700,1420 710,1500 L740,1920 Z" fill="${V('#1e181e', 0.2, 0.3)}"/>
        <ellipse cx="520" cy="1440" rx="160" ry="150" fill="${R(ANI_SKIN, 0.12, 0.2)}"/>
        <path d="M640,1450 Q720,1400 760,1320 Q780,1290 760,1280 Q730,1280 700,1330 Q670,1380 630,1390 Z" fill="${R(ANI_SKIN, 0.1, 0.2)}"/>
        ${fingers.map(([fx, fy, r]) => `<g transform="rotate(${r} ${fx} 1420)"><rect x="${fx - 34}" y="${fy}" width="68" height="${1440 - fy}" rx="34" fill="${R(ANI_SKIN, 0.12, 0.2)}"/><path d="M${fx - 26},${fy + 40} Q${fx - 26},${fy + 8} ${fx},${fy + 8} Q${fx + 26},${fy + 8} ${fx + 26},${fy + 40} L${fx + 26},${fy + 52} L${fx - 26},${fy + 52} Z" fill="#c01c34"/><path d="M${fx - 20},${fy + 150} q20,8 40,0" stroke="#c8906e" stroke-width="3" fill="none"/></g>`).join('')}
        <g transform="translate(${rX} ${rY})" opacity="${1 - clamp((pull - 0.9) / 0.1)}"><ellipse rx="46" ry="16" fill="none" stroke="#f2d070" stroke-width="12"/><path d="M-14,-14 L0,-40 L14,-14 Z" fill="#e8f4ff"/>${glow(0, -26, 60, '#fff', 0.7)}</g>
        <path d="M${rX - 130},640 L${rX + 170},640 L${rX + 150},${rY - 250} L${rX - 110},${rY - 250} Z" fill="${V('#1c1c22', 0.2, 0.2)}"/>
        <ellipse cx="${rX + 20}" cy="${rY - 200}" rx="130" ry="90" fill="${R('#d8a888', 0.1, 0.25)}"/>
        <path d="M${rX - 90},${rY - 230} Q${rX - 110},${rY - 80} ${rX - 46},${rY - 6} Q${rX - 22},${rY + 16} ${rX - 6},${rY - 14} Q${rX - 30},${rY - 100} ${rX - 30},${rY - 200} Z" fill="${R('#d0a080', 0.1, 0.25)}"/>
        <path d="M${rX + 110},${rY - 230} Q${rX + 120},${rY - 80} ${rX + 50},${rY - 6} Q${rX + 26},${rY + 16} ${rX + 8},${rY - 14} Q${rX + 40},${rY - 100} ${rX + 40},${rY - 200} Z" fill="${R('#d8a888', 0.1, 0.25)}"/>
        ${[0, 1].map((i) => `<path d="M${rX + 50 + i * 40},${rY - 260} Q${rX + 70 + i * 40},${rY - 150} ${rX + 80 + i * 30},${rY - 120}" stroke="#b88a6a" stroke-width="40" stroke-linecap="round" fill="none"/>`).join('')}
      </g>`;
    return {
      cam: { z: lerp(1.0, 1.08, k), x: sw * 6 },
      els: [
        `<g opacity="${1 - mixB}">${planA}</g>`,
        `<g opacity="${mixB}">${planB}</g>`,
        grade('#ffc8a0', 0.12),
        topShade(900, 0.55),
      ],
    };
  },

  // 7. Гостиная: Эни в шубе сидит на диване, скрестив руки; Торос слева протягивает пачку купюр — она отворачивается,
  // на «любят» поворачивается к нему и кричит. За окном — ночь.
  offer(t, T) {
    const k = ease(t / T), turn = ease(clamp((t - W_(2.6)) / 0.4));
    const tx = 260, ty = 1990, ts = 1.2;
    return {
      cam: { z: lerp(1.0, 1.1, k), x: lerp(-10, 20, k) },
      els: [
        mansionRoom(t),
        sofa(730, 1770, 560, '#efe6d6', 330),
        shadow(730, 1850, 220, 0.3),
        ani(730, 1665, 1.0, { fur: true, pose: 'sit', sitLegs: true, shin: 125, arms: 'hold', look: lerp(0.9, -0.9, turn), frown: lerp(0.4, 0.8, turn), shout: turn > 0.5 && t > W_(3.9), blink: blink(t, 0.7) && turn < 0.1 }),
        shadow(tx, 1990, 180, 0.35),
        toros(tx, ty, ts, { arms: 'point', look: 0.8, frown: 0.3, blink: blink(t, 2.1) }),
        `<g transform="translate(${tx + 210 * ts * 0.84 + 30} ${ty - 210 * ts * 1.35 - 210 * ts * 1.15 + 20 * ts})">${[0, 1, 2, 3].map((i) => bill(0, -i * 6, -8, 0.9)).join('')}<rect x="-14" y="-40" width="28" height="40" fill="#e8d8b0" opacity="0.9"/></g>`,
        grade('#ffd0a0', 0.14),
        topShade(900, 0.55),
      ],
    };
  },

  // 8. Ночной Брайтон-Бич-авеню под эстакадой метро: стальные балки, по эстакаде проносится поезд, вывески по-русски,
  // снег; чёрный джип с четырьмя силуэтами едет слева направо. Пасхалка: вывеска «kinoplot.film».
  search(t, T) {
    const k = ease(t / T), cx = lerp(0, 760, clamp(t / T));
    const train = ((t * 700) % 2600) - 1300;
    return {
      cam: { z: lerp(1.04, 1.0, k), x: lerp(-20, 20, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#05060e'], [0.6, '#10142a'], [1, '#1a1a2a']])}"/>`,
        // витрины и неон
        `<rect x="0" y="1000" width="1080" height="560" fill="#14121c"/>`,
        ...[[10, 'АПТЕКА', '#3dff9a'], [310, 'РЕСТОРАН', '#ff3d6e'], [610, 'ГАСТРОНОМ', '#ffcc3a']].map(([sx, w, c]) => `<rect x="${sx}" y="1180" width="260" height="300" fill="${grad([[0, '#3a3040'], [1, '#1a1622']])}"/>${glow(sx + 130, 1320, 200, c, 0.25)}<text x="${sx + 130}" y="1150" font-size="34" font-weight="900" text-anchor="middle" fill="${c}" font-family="sans-serif">${w}</text>`),
        neonText(440, 1440, 'kinoplot.film', 24, '#ff7ad0', 0.6, 'middle', 'sans-serif', 'normal'),
        // эстакада: балки, колонны, поезд
        `<rect y="780" width="1080" height="120" fill="${V('#2a2e38', 0.15, 0.3)}"/>`,
        `<g opacity="0.95"><rect x="${train}" y="700" width="1300" height="90" rx="10" fill="${V('#9aa4b4', 0.2, 0.35)}"/>${[...Array(14)].map((_, i) => `<rect x="${train + 30 + i * 92}" y="716" width="60" height="40" fill="#ffe8a0" opacity="0.85"/>`).join('')}</g>`,
        `<rect y="890" width="1080" height="30" fill="#1a1c24"/>`,
        ...[0, 282, 580, 898].map((cx) => `<rect x="${cx - 18}" y="900" width="36" height="660" fill="${V('#3a4050', 0.2, 0.3)}"/><path d="M${cx - 18},940 L${cx + 70},900 M${cx + 18},940 L${cx - 70},900" stroke="#3a4050" stroke-width="12"/>`),
        `<rect y="1560" width="1080" height="360" fill="${V('#20222c', 0.05, 0.3)}"/><path d="M0,1700 L1080,1700" stroke="#e8e0a0" stroke-width="6" stroke-dasharray="60 50" opacity="0.6"/>`,
        // джип с силуэтами
        `<g>${suv(cx, 1760, 1.0, 1)}${[-150, -60, 30, 110].map((dx, i) => `<circle cx="${cx + dx}" cy="${1760 - 150}" r="22" fill="#0a0a10"/>`).join('')}${glow(cx + 50, 1640, 120, '#ff7ad0', 0.12)}</g>`,
        snow(t, 70, 0.8),
        grade('#7a60ff', 0.16),
        topShade(880, 0.6),
      ],
    };
  },

  // 9. Зимний пляж Брайтона днём: серое море, дощатый променад с перилами, чайки; Эни одна в шубе и красном шарфе,
  // ветер треплет волосы; она смотрит на свою руку — кольца нет; на «теперь» поднимает глаза на зрителя.
  beach(t, T) {
    const k = ease(t / T), up = ease(clamp((t - W_(3.27)) / 0.4)), wind = wave(t, 0.6);
    const s = 1.6, x = 540, y = 2420;
    const { headY, top } = geo(x, y, s, ANI_FUR);
    const hx = x - 40, hy = top + 190 + up * 60;
    return {
      cam: { z: lerp(1.0, 1.12, k), y: lerp(0, -40, k) },
      els: [
        `<rect width="1080" height="1920" fill="${grad([[0, '#7e8a9c'], [0.5, '#aeb6c2'], [1, '#d4d8de']])}"/>`,
        `<rect y="1080" width="1080" height="260" fill="${grad([[0, '#5a6a7e'], [1, '#7a8696']])}"/>`,
        ...[...Array(7)].map((_, i) => `<path d="M${-100 + ((i * 170 + t * 40) % 1300)},${1110 + i * 30} q60,-14 120,0 q60,14 120,0" stroke="#e8eef4" stroke-width="5" fill="none" opacity="0.6"/>`),
        `<rect y="1330" width="1080" height="590" fill="${V('#d8ccb4', 0.08, 0.25)}"/>`,
        ...[[200, 900, 0], [700, 840, 1.3], [880, 960, 2.2]].map(([gx, gy, ph]) => { const fx = gx + t * 30, fl = wave(t, 1.2, ph) * 18; return `<path d="M${fx - 40},${gy + fl} Q${fx - 20},${gy - 10} ${fx},${gy} Q${fx + 20},${gy - 10} ${fx + 40},${gy + fl}" stroke="#2a2e36" stroke-width="6" fill="none" stroke-linecap="round"/>`; }),
        `<g filter="url(#soft)"><rect y="1420" width="1080" height="18" fill="#5a4a3a"/><rect y="1500" width="1080" height="14" fill="#5a4a3a"/>${[...Array(9)].map((_, i) => `<rect x="${20 + i * 130}" y="1420" width="18" height="200" fill="#4a3a2a"/>`).join('')}</g>`,
        ani(x, y, s, { fur: true, arms: 'down', hideArm: -1, look: lerp(-0.5, 0, up), lookUp: lerp(-0.8, 0, up), frown: 0.35, worried: true, wind, blink: false }),
        // левая рука согнута, кисть у груди пальцами вверх, кольца нет
        `<g filter="url(#soft)"><path d="M${x - 125},${top + 50} L${x - 150},${hy + 150} L${hx - 10},${hy + 70}" stroke="#241e26" stroke-width="66" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
          <ellipse cx="${hx}" cy="${hy + 40}" rx="46" ry="40" fill="${R(ANI_SKIN)}"/>
          ${[0, 1, 2, 3].map((i) => `<rect x="${hx - 44 + i * 22}" y="${hy - 40 + Math.abs(i - 1.5) * 8}" width="20" height="80" rx="10" fill="${R(ANI_SKIN)}"/><rect x="${hx - 44 + i * 22}" y="${hy - 42 + Math.abs(i - 1.5) * 8}" width="20" height="16" rx="8" fill="#c01c34"/>`).join('')}</g>`,
        grade('#a8c0e0', 0.15),
        topShade(880, 0.45),
      ],
    };
  },
};

run(shots);
