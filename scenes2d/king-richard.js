// «Король Ричард» (King Richard, 2021) — 8 сцен в 2D-векторе. Имя плана = set сцены в videos/king-richard/script.json.
// Режиссура — videos/king-richard/storyboard.md. Зона текста y≈290–700, лица ниже 720; ниже 1500 — только пол и мебель.
import { run, person, arm2d, handPath, setProportions, V, R, grad, glow, rnd, reseed, shade, lerp, clamp, wave, silFilter, smoke } from './core.js';

const PROPS = { head: 0.64, legs: 1.3, torso: 1.15, slim: 0.86, hand: 0.72 };
setProportions(PROPS);
const D = 4 / 30; // AUDIO_DELAY
const at = (w) => w + D;
const io = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const on = (t, w, d = 0.4) => io((t - at(w)) / d);
// ключи hp — момент прихода кисти в точку (у handPath — момент начала движения)
const hp = (t, keys) => handPath(t, keys.map(([w, p], i) => { if (!i) return [w, p]; const dur = clamp((w - keys[i - 1][0]) * 1.1, 0.25, 0.5); return [w - dur, p, { dur }]; }));
const blink = (t, ph = 0) => ((t + ph) % 3.7) < 0.13;
const full = (f, op = 1) => `<rect x="-900" y="-900" width="4600" height="3720" fill="${f}" opacity="${op}"/>`;
const grade = (c, op) => `<rect x="-900" y="-900" width="4600" height="3720" fill="${c}" opacity="${op}" style="mix-blend-mode:soft-light"/>`;
const topShade = (h = 760, a = 0.5) => `<rect x="-900" y="-900" width="4600" height="${h + 900}" fill="${grad([[0, '#000', a], [0.7, '#000', a * 0.7], [1, '#000', 0]])}"/>`;
const shadow = (x, y, rx = 150, op = 0.35) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.12}" fill="#000" opacity="${op}"/>`;
const par = (dx, dy, svg) => `<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})">${svg}</g>`;
const fade = (op, svg) => op <= 0 ? '' : `<g opacity="${op}">${svg}</g>`;
const rect = (x, y, w, h, f, rx = 0, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${e}/>`;
const txt = (x, y, s, size, c, op = 1, weight = 800, ls = 2) => `<text x="${x}" y="${y}" font-family="Montserrat, Manrope, sans-serif" font-weight="${weight}" font-size="${size}" letter-spacing="${ls}" fill="${c}" opacity="${op}" text-anchor="middle">${s}</text>`;
const camTo = (z, fx, fy, sx, sy) => ({ z, x: sx - 540 - z * (fx - 540), y: sy - 960 - z * (fy - 960) });
const wrap = (z, fx, fy, sx, sy, s, op = 1, r = 0) => `<g opacity="${op}" transform="translate(${sx} ${sy}) rotate(${r}) scale(${z}) translate(${-fx} ${-fy})">${s}</g>`;

// ---------- фото-стикеры ----------
const IMG = {}, SIZE = {};
for (const k of ["trio-cut"]) {
  const b = await (await fetch(`/public/assets/king-richard/${k}.png`)).blob();
  IMG[k] = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
  const im = new Image(); im.src = IMG[k]; await im.decode(); SIZE[k] = im.naturalHeight / im.naturalWidth;
}

const STICKER_FILTER = `<filter id="stk" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="9" result="dil"/><feFlood flood-color="#ffffff"/><feComposite in2="dil" operator="in" result="outline"/><feGaussianBlur in="dil" stdDeviation="12" result="blur"/><feOffset in="blur" dx="8" dy="16" result="sh"/><feFlood flood-color="#000" flood-opacity="0.55"/><feComposite in2="sh" operator="in" result="shadow"/><feMerge><feMergeNode in="shadow"/><feMergeNode in="outline"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
function sticker(k, t, x, y, w, word, tilt) {
  const f = (t - at(word)) * 30, h = w * SIZE[k]; if (f < 0) return '';
  const pop = f < 6 ? lerp(0.2, 1.12, f / 6) : f < 10 ? lerp(1.12, 0.96, (f - 6) / 4) : f < 14 ? lerp(0.96, 1, (f - 10) / 4) : 1;
  return `<defs>${STICKER_FILTER}</defs><g transform="translate(${x} ${y + wave(t, 0.25) * 6}) rotate(${tilt + wave(t, 0.35) * 2}) scale(${pop})" opacity="${clamp(f / 3)}"><image href="${IMG[k]}" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" filter="url(#stk)"/></g>`;
}

// ---------- персонажи ----------
const RICH0 = { skin: '#8a5a3c', hair: '#1c1512', iris: '#2a1810', beard: false, short: true, afro: true, frown: 0.15, slim: 0.92, id: 'rich' };
const HOME = { ...RICH0, shirt: '#f1efe6', pants: '#b8322e', track: true };
const GUARD = { ...RICH0, shirt: '#5f7590', pants: '#1e2735', uniform: true };
const CLUB = { ...RICH0, shirt: '#c0282c', pants: '#8a5a3c', shorts: '#f4f2ea', socks: '#c0282c', vneck: true };
const KIDP = { head: 0.74, legs: 1.12, torso: 0.92, slim: 0.72, hand: 0.7 };
const KID0 = { ...KIDP, skin: '#7d4f35', hair: '#191210', iris: '#24140c', beard: false, frown: -0.05, braids: true, short0: true, shorts: '#f6f4ee', skirt: true, shirt: '#f7f6f0', pants: '#7d4f35' };
const BIG = { ...KID0, beads: '#ffffff', id: 'big' };
const LIL = { ...KID0, beads: '#e2382e', id: 'lil' };
const COACH = { shirt: '#f4f5f2', pants: '#1f2b45', skin: '#dba584', hair: '#8d8a84', iris: '#4a5a6a', beard: false, frown: 0.25, curls: true, band2: '#27406e', short0: true, slim: 0.9, id: 'coach' };
const MAC = { shirt: '#f2f1ea', pants: '#e2b090', shorts: '#2c4a86', socks: '#d8342c', skin: '#e2b090', hair: '#7a4e2c', iris: '#4a6a7a', beard: false, frown: 0.7, curls: true, headband: '#d8342c', short0: true, slim: 0.82, id: 'mac' };
const PETE = { shirt: '#fbfaf5', pants: '#cf9870', shorts: '#fbfaf5', socks: '#2c4a86', skin: '#cf9870', hair: '#1f1612', iris: '#2a1a12', beard: false, frown: 0.4, short0: true, slim: 0.82, id: 'pete' };
const THUG = (i) => ({ shirt: ['#23262e', '#2e2430', '#20302e'][i], pants: '#1c2028', skin: '#6a452f', hair: '#120e0c', beard: false, frown: 1, squint: true, bandana: ['#28406e', '#28406e', '#1c1f28'][i], id: 'th' + i });

function geo(x, y, s, o = {}) {
  const p = { ...PROPS, ...o }, hs = s * p.head, hr = 90 * hs;
  const legH = (o.pose === 'sit' ? 0 : o.pose === 'crouch' ? 90 : 210) * p.legs, ty = y - legH * s, top = ty - 210 * s * p.torso;
  return { hs, hr, top, ty, headY: top - hr * 0.8 + (o.nod || 0) * 6 * hs, sy: top + 38 * s };
}
function dress(x, y, s, o) {
  const { hs, hr, top, ty, headY } = geo(x, y, s, o), dk = shade(o.shirt, -0.35);
  let b = '', f = '', k = '';
  const vneck = (w, h) => `<path d="M${x - w * s},${top - 8 * s} L${x},${top + h * s} L${x + w * s},${top - 8 * s} Z" fill="${o.skin}"/>`;
  const collar = (c, w = 56, h = 44) => [-1, 1].map((d) => `<path d="M${x + d * 18 * s},${top - 14 * s} L${x + d * w * s},${top - 2 * s} L${x + d * (w - 12) * s},${top + h * s} L${x + d * 4 * s},${top + 30 * s} Z" fill="${c}" stroke="${shade(c, -0.3)}" stroke-width="${2 * s}"/>`).join('');
  if (o.shorts && o.pose !== 'sit') {
    b += [-1, 1].map((d) => `<path d="M${x + d * 36 * s},${y - 92 * s} V${y - 26 * s}" stroke="#f4f2ea" stroke-width="${58 * s}"/>` + [80, 64].map((q) => `<path d="M${x + d * 36 * s - 29 * s},${y - q * s} h${58 * s}" stroke="${o.socks || '#f4f2ea'}" stroke-width="${8 * s}"/>`).join('') + `<ellipse cx="${x + d * 38 * s}" cy="${y - 10 * s}" rx="${44 * s}" ry="${20 * s}" fill="#fbfbf8" stroke="#a8a89e" stroke-width="${2.5 * s}"/>`).join('');
    b += o.skirt ? `<path d="M${x - 96 * s},${ty - 10 * s} L${x + 96 * s},${ty - 10 * s} L${x + 124 * s},${ty + 92 * s} Q${x},${ty + 108 * s} ${x - 124 * s},${ty + 92 * s} Z" fill="${V(o.shorts, 0.1, 0.14)}" stroke="${shade(o.shorts, -0.3)}" stroke-width="${2.5 * s}"/>` + [-60, -20, 20, 60].map((q) => `<path d="M${x + q * 0.85 * s},${ty} L${x + q * 1.15 * s},${ty + 96 * s}" stroke="${shade(o.shorts, -0.25)}" stroke-width="${2.5 * s}" opacity="0.6"/>`).join('')
      : `<path d="M${x - 97 * s},${ty - 8 * s} L${x + 97 * s},${ty - 8 * s} L${x + 90 * s},${ty + 106 * s} L${x + 8 * s},${ty + 106 * s} L${x},${ty + 50 * s} L${x - 8 * s},${ty + 106 * s} L${x - 90 * s},${ty + 106 * s} Z" fill="${V(o.shorts, 0.12, 0.16)}" stroke="${shade(o.shorts, -0.3)}" stroke-width="${2.5 * s}"/>`;
  }
  if (o.track) { // белая куртка с красными полосами на груди и красным воротником
    b += [96, 122, 148].map((q) => rect(x - 104 * s, top + q * s, 208 * s, 13 * s, '#b8322e')).join('') + vneck(26, 48) + `<path d="M${x},${top + 46 * s} V${ty}" stroke="${dk}" stroke-width="${4 * s}"/>` + collar('#c9372f', 62, 52);
  }
  if (o.uniform) {
    b += vneck(20, 26) + collar(shade(o.shirt, 0.12), 58, 46) + `<path d="M${x - 10 * s},${top + 24 * s} L${x + 10 * s},${top + 24 * s} L${x + 15 * s},${top + 160 * s} L${x},${top + 182 * s} L${x - 15 * s},${top + 160 * s} Z" fill="#1b2230"/>`;
    b += [-1, 1].map((d) => rect(x + (d * 60 - 26) * s, top + 82 * s, 52 * s, 50 * s, shade(o.shirt, -0.08), 4, `stroke="${dk}" stroke-width="${2.5 * s}"`) + `<path d="M${x + (d * 60 - 26) * s},${top + 96 * s} h${52 * s}" stroke="${dk}" stroke-width="${2.5 * s}"/>`).join('');
    b += `<path d="M${x + 60 * s},${top + 48 * s} l${16 * s},${8 * s} l${-3 * s},${20 * s} l${-13 * s},${10 * s} l${-13 * s},${-10 * s} l${-3 * s},${-20 * s} Z" fill="#f0c84a" stroke="#8a6a1a" stroke-width="${2 * s}"/>` + rect(x - 100 * s, ty - 16 * s, 200 * s, 22 * s, '#14161c') + rect(x - 16 * s, ty - 18 * s, 32 * s, 26 * s, '#c8ccd2', 4);
  }
  if (o.vneck) b += `<path d="M${x - 44 * s},${top - 8 * s} L${x},${top + 78 * s} L${x + 44 * s},${top - 8 * s} Z" fill="#fbfaf5"/>` + vneck(20, 36) + collar('#fbfaf5', 60, 40) + `<path d="M${x - 48 * s},${top - 4 * s} L${x},${top + 84 * s} L${x + 48 * s},${top - 4 * s}" fill="none" stroke="${dk}" stroke-width="${6 * s}"/>` + rect(x - 99 * s, ty - 20 * s, 198 * s, 20 * s, shade(o.shirt, -0.18));
  if (o.short0) b += (o.band2 ? rect(x - 104 * s, top + 92 * s, 208 * s, 34 * s, o.band2) : '') + vneck(18, 34) + collar(shade(o.shirt, 0.3), 50, 36) + `<path d="M${x},${top + 34 * s} V${top + 86 * s}" stroke="${dk}" stroke-width="${3 * s}"/>`;
  // причёски и лица
  if (o.afro) f += Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (1.02 + i * 0.08); return `<circle cx="${x + Math.cos(a) * hr * 0.9}" cy="${headY - hr * 0.1 + Math.sin(a) * hr * 0.92}" r="${hr * 0.17}" fill="${o.hair}"/>`; }).join('');
  if (o.short) { // короткая борода с проседью, рот поверх
    f += `<path d="M${x - hr * 0.93},${headY + hr * 0.02} Q${x - hr * 0.86},${headY + hr * 1.12} ${x},${headY + hr * 1.1} Q${x + hr * 0.86},${headY + hr * 1.12} ${x + hr * 0.93},${headY + hr * 0.02} Q${x + hr * 0.76},${headY + hr * 0.46} ${x + hr * 0.34},${headY + hr * 0.42} Q${x},${headY + hr * 0.34} ${x - hr * 0.34},${headY + hr * 0.42} Q${x - hr * 0.76},${headY + hr * 0.46} ${x - hr * 0.93},${headY + hr * 0.02} Z" fill="${o.hair}" opacity="0.74"/>`;
    f += [-0.2, 0, 0.2].map((q) => `<path d="M${x + q * hr},${headY + hr * 0.88} v${hr * 0.13}" stroke="#a8a29a" stroke-width="${3 * hs}" opacity="0.6" stroke-linecap="round"/>`).join('');
    const my = headY + hr * 0.62, op = o.open || 0;
    f += o.smile ? `<path d="M${x - hr * 0.3},${my - hr * 0.04} Q${x},${my + hr * 0.36} ${x + hr * 0.3},${my - hr * 0.04} Z" fill="#fbf6ee" stroke="#5a2a20" stroke-width="${3 * hs}"/>` : `<ellipse cx="${x}" cy="${my}" rx="${hr * 0.2}" ry="${hr * (0.05 + op * 0.12)}" fill="${op > 0.1 ? '#4a1c18' : '#a8604e'}" stroke="#a8604e" stroke-width="${4 * hs}"/>`;
  }
  if (o.curls) f += Array.from({ length: 15 }, (_, i) => { const a = Math.PI * (0.94 + i * 0.08); return `<circle cx="${x + Math.cos(a) * hr * 0.96}" cy="${headY - hr * 0.14 + Math.sin(a) * hr * 0.96}" r="${hr * (0.23 + (i % 3) * 0.03)}" fill="${i % 2 ? o.hair : shade(o.hair, 0.1)}"/>`; }).join('');
  if (o.headband) f += `<path d="M${x - hr * 0.95},${headY - hr * 0.3} Q${x},${headY - hr * 0.68} ${x + hr * 0.95},${headY - hr * 0.3}" stroke="${o.headband}" stroke-width="${hr * 0.24}" fill="none"/>`;
  if (o.bandana) f += `<path d="M${x - hr * 1.0},${headY - hr * 0.22} Q${x - hr},${headY - hr * 1.16} ${x},${headY - hr * 1.12} Q${x + hr},${headY - hr * 1.16} ${x + hr * 1.0},${headY - hr * 0.22} Q${x},${headY - hr * 0.6} ${x - hr * 1.0},${headY - hr * 0.22} Z" fill="${V(o.bandana, 0.2, 0.25)}"/>`;
  if (o.braids) {
    const strand = (u, l, w, sw) => { const x0 = x + u * hr * 0.8, y0 = headY - hr * (0.95 - Math.abs(u) * 0.35), x1 = x + u * hr * 1.3 + sw, y1 = headY + l * hr, p = `M${x0},${y0} Q${x + u * hr * 1.42},${headY - hr * 0.4} ${x1},${y1}`; return `<path d="${p}" stroke="${shade(o.hair, 0.12)}" stroke-width="${w}" fill="none" stroke-linecap="round"/><path d="${p}" stroke="${o.hair}" stroke-width="${w * 1.16}" fill="none" stroke-linecap="round" stroke-dasharray="0 ${w * 0.9}"/>` + [0, 1].map((i) => `<circle cx="${x1}" cy="${y1 + (i * 0.17 + 0.05) * hr}" r="${hr * 0.105}" fill="${o.beads}" stroke="#000" stroke-opacity="0.25" stroke-width="${1.5 * hs}"/>`).join(''); };
    const sw = (o.sway || 0) * hr * 0.16;
    for (const u of [-1, -0.86, 0.86, 1]) k += strand(u, 0.92 - Math.abs(u) * 0.1, hr * 0.24, sw);
    f += [-0.62, -0.3, 0, 0.3, 0.62].map((u) => `<path d="M${x + u * hr * 0.9},${headY - hr * 0.62 + Math.abs(u) * hr * 0.1} Q${x + u * hr * 0.8},${headY - hr * 0.98} ${x + u * hr * 0.35},${headY - hr * 1.06}" stroke="#4a332a" stroke-width="${3 * hs}" fill="none"/>`).join('') + strand(-1.04, 0.62, hr * 0.22, sw * 0.8) + strand(1.04, 0.62, hr * 0.22, sw * 0.8);
    f += `<circle cx="${x - hr * 0.16}" cy="${headY - hr * 1.12}" r="${hr * 0.17}" fill="${o.hair}"/><circle cx="${x + hr * 0.16}" cy="${headY - hr * 1.12}" r="${hr * 0.17}" fill="${o.hair}"/>` + rect(x - hr * 0.2, headY - hr * 1.08, hr * 0.4, hr * 0.12, o.beads, hr * 0.05);
  }
  return { b, f, k };
}
function arm(x, y, s, o, side, target, item, hand) {
  const sl = o.slim ?? PROPS.slim, sy = geo(x, y, s, o).sy, w = 50 * s * sl, bare = o.short0;
  const len = (o.legs ?? PROPS.legs) < 1.2 ? 0.86 : 1;
  return arm2d({ S: [x + side * 96 * s * sl, sy], target: target || [x + side * 106 * s * sl, sy + 222 * s * len], s, side, L1: 120 * s * len, L2: 116 * s * len, w, r: 22 * s * (o.legs < 1.2 ? 0.9 : 1), sleeve: bare ? o.skin : o.shirt, skin: o.skin, cuff: bare ? null : o.track ? '#b8322e' : shade(o.shirt, -0.2), id: o.id, item, hand,
    deco: bare ? ({ S, E }) => { const q = [lerp(S[0], E[0], 0.5), lerp(S[1], E[1], 0.5)]; return `<path d="M${S[0]},${S[1]} L${q[0]},${q[1]}" stroke="${shade(o.shirt, -0.35)}" stroke-width="${w * 1.34}" stroke-linecap="round"/><path d="M${S[0]},${S[1]} L${q[0]},${q[1]}" stroke="${shade(o.shirt, -0.04)}" stroke-width="${w * 1.22}" stroke-linecap="round"/>`; } : null });
}
function figure(x, y, s, o) {
  const { b, f, k } = dress(x, y, s, o);
  const g = k + person(x, y, s, { ...o, rot: 0, overlay: b, hideArm: 'both' }) + f + (o.mid || '') + `<g filter="url(#soft)">${o.noL ? '' : arm(x, y, s, o, -1, o.L, o.LH, o.Lh)}${o.noR ? '' : arm(x, y, s, o, 1, o.R, o.RH, o.Rh)}</g>`;
  const w = o.dark ? `<g filter="${silFilter(o.dark)}">${g}</g>` : g;
  return o.rot ? `<g transform="rotate(${o.rot} ${o.rx ?? x} ${o.ry ?? y})">${w}</g>` : w;
}
const who = (base) => (x, y, s, o = {}) => figure(x, y, s, { ...base, ...o });
const home = who(HOME), guard = who(GUARD), club = who(CLUB), big = who(BIG), lil = who(LIL), coach = who(COACH), mac = who(MAC), pete = who(PETE), thug = (i, x, y, s, o = {}) => figure(x, y, s, { ...THUG(i), ...o });

// ---------- предметы ----------
// ракетка: кисть в (0,0), голова вверх
const racket = (x, y, s, rot, c = '#8a5a34') => { let n = ''; for (let i = -3; i <= 3; i++) { const q = Math.sqrt(1 - (i / 4) ** 2); n += `<path d="M${i * 12},${-158 - 62 * q} V${-158 + 62 * q} M${-46 * q},${-158 + i * 16} H${46 * q}" stroke="#fdfdf4" stroke-width="2" opacity="0.85"/>`; } return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${rect(-8, -62, 16, 92, '#2a1c16', 6)}<path d="M-7,-62 L-24,-102 M7,-62 L24,-102" stroke="${c}" stroke-width="9"/><ellipse cx="0" cy="-158" rx="48" ry="64" fill="#fff" fill-opacity="0.1" stroke="${shade(c, -0.4)}" stroke-width="14"/>${n}<ellipse cx="0" cy="-158" rx="48" ry="64" fill="none" stroke="${c}" stroke-width="9"/></g>`; };
const ball = (x, y, r = 13) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${R('#d9f23c', 0.35, 0.25)}" stroke="#7a8a14" stroke-width="${r * 0.12}"/><path d="M${x - r * 0.8},${y - r * 0.5} Q${x},${y} ${x - r * 0.5},${y + r * 0.85}" stroke="#fff" stroke-width="${r * 0.17}" fill="none"/>`;
const arcBall = (a, b, h, k, r = 13) => { if (k <= 0 || k >= 1) return ''; const P0 = (q) => [lerp(a[0], b[0], q), lerp(a[1], b[1], q) - h * 4 * q * (1 - q)]; let g = ''; for (let i = 4; i > 0; i--) { const q = k - i * 0.03; if (q > 0) { const p = P0(q); g += `<circle cx="${p[0]}" cy="${p[1]}" r="${r * (1 - i * 0.12)}" fill="#e8ff6a" opacity="${0.3 - i * 0.05}"/>`; } } const p = P0(k); return g + ball(p[0], p[1], r); };
// тележка из супермаркета, полная мячей; пол y
function cart(x, y, s) {
  let g = `<ellipse cx="0" cy="0" rx="150" ry="14" fill="#000" opacity="0.4"/>`; reseed(31);
  for (let r = 0; r < 6; r++) for (let i = 0; i < 9 - (r < 1 ? 2 : 0); i++) g += ball(-104 + i * 26 + (r % 2) * 8, -258 + r * 22 + rnd() * 6 + (r > 3 ? 0 : 0), 15);
  const p = `M-128,-280 L126,-258 L104,-120 L-100,-120 Z`; g += `<path d="${p}" fill="#dfe6ea" fill-opacity="0.12" stroke="#c8d0d6" stroke-width="8" stroke-linejoin="round"/>`;
  for (let i = 1; i < 9; i++) g += `<path d="M${-128 + i * 28},${-280 + i * 2.4} L${-100 + i * 22.6},-120" stroke="#c8d0d6" stroke-width="3.5"/>`; for (const q of [-236, -196, -158]) g += `<path d="M-118,${q} L116,${q + 6}" stroke="#c8d0d6" stroke-width="3.5"/>`;
  g += `<path d="M-128,-280 L-168,-300 M-96,-120 L-104,-44 H112 L104,-120" stroke="#aab4bc" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M-176,-316 L-160,-286" stroke="#c0282c" stroke-width="16" stroke-linecap="round"/>` + [-92, 98].map((q) => `<circle cx="${q}" cy="-20" r="19" fill="#20242a"/><circle cx="${q}" cy="-20" r="7" fill="#aab4bc"/>`).join('');
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
}
// сетка-рабица
const mesh = (x0, x1, y0, y1, c, step = 44, op = 0.5) => { let p = ''; const h = y1 - y0; for (let x = x0 - h; x < x1 + h; x += step) p += `M${x},${y0} l${h},${h} M${x + h},${y0} l${-h},${h} `; const id = 'm' + Math.round(x0 + 2000) + '_' + Math.round(y0 + 2000); return `<clipPath id="${id}"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${h}"/></clipPath><g clip-path="url(#${id})"><path d="${p}" stroke="${c}" stroke-width="2.5" fill="none" opacity="${op}"/></g>`; };
const palm = (x, y, h, s, t, c = '#0e1a22', ph = 0) => { const w = wave(t, 0.16, ph) * 10, tx = x + 26 * s + w, ty = y - h; let g = `<path d="M${x},${y} Q${x + 8 * s},${y - h * 0.5} ${tx},${ty}" stroke="${c}" stroke-width="${15 * s}" fill="none"/>`; for (let i = 0; i < 9; i++) { const a = -Math.PI * (i / 8) + (i - 4) * 0.02, l = 130 * s, ex = tx + Math.cos(a) * l + w, ey = ty + Math.sin(a) * l * 0.55 + 56 * s; g += `<path d="M${tx},${ty} Q${tx + Math.cos(a) * l * 0.6},${ty + Math.sin(a) * l * 0.95 - 14 * s} ${ex},${ey} Q${tx + Math.cos(a) * l * 0.5},${ty + Math.sin(a) * l * 0.55} ${tx},${ty + 10 * s} Z" fill="${c}"/>`; } return g; };
const rain = (t, n, op, len = 60) => { if (op <= 0) return ''; reseed(77); let p = ''; for (let i = 0; i < n; i++) { const x0 = rnd() * 1500 - 100, sp = 1500 + rnd() * 700, y = ((rnd() * 2200 + t * sp) % 2200) - 200, x = x0 - y * 0.12; p += `M${x},${y} l${-len * 0.12},${len} `; } return `<path d="${p}" stroke="#cfe4f4" stroke-width="3" opacity="${op}" stroke-linecap="round"/>`; };
const beam = (x, y, x1, y1, w, c, op) => { const a = Math.atan2(y1 - y, x1 - x), nx = -Math.sin(a), ny = Math.cos(a); return `<path d="M${x + nx * 12},${y + ny * 12} L${x1 + nx * w},${y1 + ny * w} L${x1 - nx * w},${y1 - ny * w} L${x - nx * 12},${y - ny * 12} Z" fill="${c}" opacity="${op}" filter="url(#blur8)"/>`; };
// лист плана: заголовок, две фигурки, строчки; k — фигурки горят
const plan = (x, y, s, rot, k = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` + (k ? glow(0, 0, 260, '#fff2a0', 0.55 * k) : '') + rect(-100, -130, 200, 260, '#fdf8e6', 5, 'stroke="#c8bc98" stroke-width="3"') + txt(0, -88, 'ПЛАН', 38, '#b8322e', 1, 900, 5) + [-44, 44].map((d) => `<circle cx="${d}" cy="-34" r="17" fill="#26409a"/><path d="M${d},-17 V30 M${d - 26},4 L${d},-4 L${d + 26},-20 M${d - 16},62 L${d},30 L${d + 16},62" stroke="#26409a" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="${d + 36}" cy="-34" rx="9" ry="13" fill="none" stroke="#b8322e" stroke-width="5"/>`).join('') + [84, 102].map((q) => `<path d="M-74,${q} H${q > 90 ? 40 : 74}" stroke="#8a8a9a" stroke-width="5" stroke-linecap="round"/>`).join('') + '</g>';
const sheet = (x, y, w, h, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})">${rect(-w / 2, -h / 2, w, h, '#fbf6e6', 3, 'stroke="#c4b894" stroke-width="2"')}${[0.25, 0.45, 0.65].map((q) => `<path d="M${-w * 0.36},${-h / 2 + h * q} H${w * 0.34}" stroke="#4a5a9a" stroke-width="3"/>`).join('')}</g>`;
// корт на солнце: небо, деревья, изгородь, площадка от fl
function clubBg(t, fl = 1240, dusk = 0) {
  let g = full(grad(dusk ? [[0, '#3a2c5a'], [0.42, '#c8586a'], [0.6, '#ffb870'], [1, '#ffb870']] : [[0, '#3a8ac8'], [0.5, '#a8dcf0'], [1, '#e8f4e0']]));
  reseed(41); const c = dusk ? ['#5a3a54', '#3a3044'] : ['#5c9a58', '#2f6e40'];
  for (let i = 0; i < 26; i++) g += `<circle cx="${-300 + i * 72 + rnd() * 30}" cy="${fl - 250 - rnd() * 130 + wave(t, 0.2, i) * 4}" r="${90 + rnd() * 50}" fill="${shade(c[0], rnd() * 0.2 - 0.1)}"/>`;
  g += palm(130, fl - 180, 420, 1.1, t, c[1], 0) + palm(960, fl - 180, 340, 0.95, t, c[1], 2);
  g += rect(-900, fl - 210, 2900, 215, V(c[1], 0.12, 0.25)); for (let i = 0; i < 60; i++) g += `<circle cx="${-300 + i * 30}" cy="${fl - 208 + rnd() * 14}" r="22" fill="${shade(c[1], 0.08)}"/>`;
  g += rect(-900, fl, 2900, 1800, V(dusk ? '#4a5a5a' : '#3f8f62', 0.1, 0.35));
  return g;
}
const courtLines = (fl, op = 0.9) => `<path d="M-400,${fl + 60} H1500 M40,${fl + 60} L-420,${fl + 800} M1040,${fl + 60} L1500,${fl + 800} M-300,${fl + 330} H1380" stroke="#f8fbf4" stroke-width="9" fill="none" opacity="${op}"/>`;

// ================= ПЛАНЫ =================
const shots = {
  // 1. ХУК. Дальний→ближний: стена (−900…1240), окно с пальмами x 400–680 y 740–1010, кроватка x 40–300 (верх 960, низ 1240), Ричард за столом (540, s 1.55, пояс 1500),
  // столешница 1300–1500, лист под рукой (520,1400), стопка (790,1420→), лампа (960,1330). Ниже 1500 — тумба стола.
  plan(t, T) {
    const k = io(t / T), mo = on(t, 3.35, 0.7), n = clamp((t - at(0.5)) / 2.4);
    let g = full(V('#3a3448', 0.05, 0.5)); for (let i = -6; i < 24; i++) g += rect(i * 70, -900, 30, 2140, '#ffffff', 0, 'opacity="0.025"');
    g += rect(-900, 1240, 2900, 1500, '#1e1a22') + rect(-900, 1222, 2900, 20, '#564a58');
    g += rect(386, 726, 308, 300, '#6a5a50', 6) + rect(402, 742, 276, 268, grad([[0, '#0f1c3c'], [1, '#3a3a6a']])) + palm(450, 1010, 170, 0.5, t, '#0a1020') + palm(630, 1010, 130, 0.45, t, '#0a1020', 1) + rect(534, 742, 10, 268, '#6a5a50') + rect(402, 868, 276, 8, '#6a5a50');
    // пустая кроватка и две ракетки над ней
    let c = rect(30, 1000, 290, 16, '#e8dcc4', 6) + rect(30, 1170, 290, 16, '#e8dcc4', 6) + [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => rect(38 + i * 33, 1004, 9, 176, '#d8caae', 3)).join('') + rect(22, 960, 20, 282, '#efe4cc', 8) + rect(308, 960, 20, 282, '#efe4cc', 8) + rect(44, 1130, 262, 42, '#f8f8f4', 14);
    c += `<path d="M175,760 V830" stroke="#c8bca8" stroke-width="4"/><path d="M95,836 H255" stroke="#c8bca8" stroke-width="6" stroke-linecap="round"/>` + [105, 175, 245].map((x, i) => { const a = wave(t, 0.4, i) * 7; return `<path d="M${x},836 L${x + a},${880 + (i % 2) * 22}" stroke="#c8bca8" stroke-width="3"/>` + ball(x + a, 894 + (i % 2) * 22, 17); }).join('');
    g += `<g opacity="${lerp(0.5, 1, mo)}">${c}</g>` + fade(mo, `<path d="M402,742 L678,742 L360,1250 L-20,1250 Z" fill="#b8ccff" opacity="0.22" filter="url(#blur20)"/>` + glow(175, 1080, 280, '#c8d8ff', 0.5));
    g += glow(850, 1150, 640, '#ffc070', 0.55);
    const pen = [612 + wave(t, 2.1) * 26 + wave(t, 0.5) * 14, 1392 + wave(t, 4.2) * 5], up = on(t, 3.0, 0.5);
    g += home(540, 1500, 1.55, { pose: 'sit', L: [400, 1400], R: pen, RH: (x, y) => `<path d="M${x - 22},${y + 28} L${x + 26},${y - 44}" stroke="#26409a" stroke-width="10" stroke-linecap="round"/>`, look: lerp(0.35, -0.95, up), nod: lerp(1.8, 0.2, up), frown: lerp(0.35, -0.5, up), blink: t > 2.95 && t < 3.08, smile: false, mid: `<path d="M-300,1300 L1400,1300 L1560,1500 L-460,1500 Z" fill="${V('#8a5a38', 0.15, 0.2)}"/>` + sheet(530, 1410, 210, 120, -3) });
    g += rect(-900, 1500, 2900, 1200, V('#5a3822', 0.05, 0.5)) + rect(-900, 1498, 2900, 12, '#b07a4c');
    // стопка и летящие листы
    const hgt = 14 + n * 118; g += rect(712, 1452 - hgt, 176, hgt, '#efe6cc', 3) ; for (let q = 6; q < hgt; q += 7) g += `<path d="M712,${1452 - q} h176" stroke="#b8aa86" stroke-width="2"/>`; g += `<path d="M712,${1452 - hgt} L736,${1424 - hgt} H912 L888,${1452 - hgt} Z" fill="#fdf8e8" stroke="#c4b894" stroke-width="2"/><path d="M888,1452 L912,1424 V${1424 - hgt} L888,${1452 - hgt} Z" fill="#d4c8a4"/>`;
    for (let i = 0; i < 7; i++) { const u = (t - 0.35 - i * 0.38) / 0.62; if (u > 0 && u < 1) { const e = io(u); g += `<g opacity="${clamp(u * 6)}">` + sheet(lerp(540, 800, e), lerp(1400, 1430 - hgt, e) - 190 * 4 * u * (1 - u), 150, 100, u * 24 - 12) + '</g>'; } }
    // лампа
    g += `<path d="M1000,1440 L960,1250 L880,1120" stroke="#c0282c" stroke-width="16" fill="none" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="1000" cy="1444" rx="70" ry="18" fill="#8a1c20"/><path d="M905,1066 L838,1110 L800,1206 L936,1166 Z" fill="${V('#d8342c', 0.2, 0.25)}" stroke="#7a1a1a" stroke-width="4" stroke-linejoin="round"/>` + glow(866, 1190, 120, '#fff0b8', 0.9) + `<path d="M806,1200 L930,1164 L960,1470 L560,1470 Z" fill="#ffe0a0" opacity="0.13"/>`;
    return { cam: camTo(lerp(1.02, 1.12, k), lerp(580, 480, k), 1100, 540, 1100), els: [g, grade('#ffcf90', 0.14), topShade(720, 0.5)] };
  },

  // 2. А: стадион ночью, трибуны y 700–1150, корт ниже, стикер (540,1180). Б: склад, ворота-рабица, будка; охранник (520, пол 1720, s 1.5), фонарь в левой, кошелёк в правой.
  guard(t, T) {
    const c = on(t, 2.65, 0.4); let out = '';
    if (c < 1) {
      const k = io(t / 3); let g = full(grad([[0, '#06101c'], [0.55, '#123a4a'], [1, '#0a2a24']])); reseed(5);
      for (let r = 0; r < 13; r++) for (let i = 0; i < 46; i++) g += `<circle cx="${-120 + i * 29 + (r % 2) * 14}" cy="${760 + r * 34 + Math.max(0, wave(t, 1.1, i * 0.7 + r)) * -9}" r="12" fill="${['#c86a4a', '#e0c48a', '#5a8ab0', '#8a5a7a', '#d8d8d0'][(rnd() * 5) | 0]}" opacity="${0.35 + r * 0.035}"/>`;
      g += rect(-300, 1200, 1700, 26, '#f4f4ea') + rect(-300, 1226, 1700, 900, V('#2f8a5c', 0.12, 0.4)) + `<path d="M100,1290 H980 L1300,1900 M100,1290 L-220,1900 M540,1290 V1900" stroke="#fff" stroke-width="8" fill="none" opacity="0.8"/>`;
      g += [120, 960].map((x, i) => beam(x, 640, 540 + (i ? -90 : 90) + wave(t, 0.3, i) * 60, 1330, 210, '#fff6d0', 0.2) + rect(x - 60, 600, 120, 50, '#dfe6ea', 6) + glow(x, 630, 230, '#fffbe0', 0.8)).join('');
      reseed(9); let cf = ''; for (let i = 0; i < 70; i++) { const x = rnd() * 1080, y = 640 + ((rnd() * 1100 + t * (150 + rnd() * 160)) % 1100); cf += `<rect x="${x + wave(t, 0.7, i) * 18}" y="${y}" width="13" height="8" fill="${['#ffd23c', '#e2382e', '#f8f8f0', '#4ac08a'][i % 4]}" transform="rotate(${t * 200 + i * 40} ${x} ${y})"/>`; }
      out += `<g transform="translate(0 ${lerp(50, -20, k)})">` + g + glow(540, 1180, 560, '#fff2c0', 0.4) + '</g>' + sticker('trio-cut', t, 520, 1190, 820, 0.45, -2) + cf;
    }
    if (c > 0) {
      const k = io((t - 2.6) / (T - 2.6)), w = on(t, 4.5, 0.5), dr = (t - at(5.75)) / 0.75;
      let g = full(grad([[0, '#0a0e1c'], [0.6, '#1c2438'], [1, '#141826']])); reseed(3);
      let b = rect(-300, 760, 1800, 760, V('#3a4458', 0.05, 0.4)); for (let i = 0; i < 40; i++) b += rect(-300 + i * 46, 760, 3, 760, '#202838'); b += rect(610, 960, 400, 560, V('#566278', 0.1, 0.3)); for (let q = 0; q < 14; q++) b += rect(610, 966 + q * 40, 400, 5, '#2e384a');
      b += rect(660, 786, 300, 70, '#1a2030', 8, 'stroke="#5a6a84" stroke-width="4"') + txt(810, 831, 'kinoplot.film', 32, '#c8d4e4', 0.75, 700, 1) + rect(770, 892, 80, 22, '#dfe6ea', 6) + glow(810, 915, 300, '#ffe6a0', 0.65);
      g += par(-k * 40, 0, b) + rect(-900, 1520, 2900, 1300, V('#2a3040', 0.05, 0.5)) + `<path d="M-200,1600 L300,1560 M700,1640 L1300,1590" stroke="#e8c84a" stroke-width="12" opacity="0.35"/>`;
      const fl = [318 + wave(t, 0.3) * 24, 1290], fx = lerp(-260, 60, on(t, 3.4, 0.9));
      g += beam(fl[0] - 20, fl[1], fx, 1000, 150, '#fff4c0', 0.34 * (1 - w * 0.6)) + shadow(520, 1722, 240);
      const wl = [lerp(684, 628, w), lerp(1480, 1300, w)], op = on(t, 4.9, 0.4);
      const wallet = (x, y) => w < 0.35 ? '' : `<g transform="translate(${x - 26} ${y - 10}) rotate(-6)"><path d="M0,0 L-86,${-10 - 10 * op} L-86,54 L0,66 Z" fill="${V('#7a4a2a', 0.15, 0.2)}" stroke="#3a2010" stroke-width="4"/><path d="M0,0 L${lerp(-80, 74, op)},${-12} L${lerp(-80, 74, op)},52 L0,66 Z" fill="${V('#8a5a34', 0.2, 0.2)}" stroke="#3a2010" stroke-width="4"/>${op > 0.6 ? '<path d="M-74,14 L-10,22 M62,12 L10,22" stroke="#3a2010" stroke-width="4"/>' : ''}</g>` + `<ellipse cx="${x + 26}" cy="${y + 14}" rx="24" ry="13" fill="${R(RICH0.skin)}" stroke="#4a2c1c" stroke-width="3" transform="rotate(-14 ${x + 26} ${y + 14})"/>`;
      g += guard(520, 1725, 1.5, { L: fl, LH: (x, y) => `<g transform="translate(${x} ${y}) rotate(-52)">${rect(-14, -76, 28, 90, '#20242c', 6)}${rect(-21, -100, 42, 30, '#3a404c', 6)}</g>` + glow(x - 74, y - 60, 60, '#fffbe0', 0.9), R: wl, RH: wallet, look: lerp(-0.7, 0.3, w), nod: lerp(0, 1.5, w) + (dr > 0 ? 0.3 : 0), frown: lerp(0.3, -0.7, on(t, 5.3, 0.4)), blink: blink(t, 1), rot: wave(t, 0.22) * 0.5 });
      if (dr > 0 && dr < 1) g += `<ellipse cx="${606 + dr * 30}" cy="${1350 + dr * dr * 380}" rx="${6 + 11 * Math.abs(Math.cos(dr * 14))}" ry="17" fill="#f0c84a" stroke="#8a6a1a" stroke-width="3"/>`;
      g += par(-k * 110, 0, mesh(-200, 190, 900, 1900, '#8a98ac', 60, 0.5) + rect(184, 820, 18, 1100, '#6a788c', 6));
      out += fade(c, `<g transform="translate(${lerp(16, -16, k)} 0)">${g}</g>` + topShade(740, 0.4));
    }
    return { cam: { z: lerp(1.0, 1.05, io(t / T)) }, els: [out, topShade(740, 0.45)] };
  },

  // 3. А: сумерки, рабица y 780–1290, фонарь, пол 1290+; Ричард (215, 1520, s .95), тележка (420,1530), девочки (700 и 905, 1500). Б: трое и Ричард в фарах (пол 1500), девочки силуэтами спереди.
  rain(t, T) {
    const c = on(t, 3.0, 0.4), r = on(t, 1.6, 0.6); let out = '';
    const sky = (o = 0) => full(grad([[0, '#141a34'], [0.45, '#4a3a62'], [0.62, '#a0586a'], [1, '#a0586a']])) + palm(180, 1290, 560, 1.1, t, '#1a1a30', o) + palm(890, 1290, 480, 1, t, '#1a1a30', o + 2) + [0, 1, 2, 3, 4].map((i) => rect(-120 + i * 270, 1080 + (i % 2) * 34, 220, 260, '#221f38') + `<path d="M${-140 + i * 270},${1084 + (i % 2) * 34} l130,-62 l130,62 Z" fill="#1a182e"/>` + rect(-60 + i * 270, 1160 + (i % 2) * 20, 40, 44, '#ffc870', 2)).join('');
    const floor = rect(-900, 1290, 2900, 1700, V('#3a4a5a', 0.08, 0.5)) + `<path d="M-300,1400 H1500 M300,1400 L60,2000 M820,1400 L1080,2000" stroke="#c8d0d4" stroke-width="8" fill="none" opacity="0.4"/><path d="M90,1330 l90,40 l40,-20 l70,50 M600,1620 l110,-30 l60,40" stroke="#1c2632" stroke-width="5" fill="none" opacity="0.7"/>`;
    const puddle = (x, y, w) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.17}" fill="#8a7a9a" opacity="${0.45 * r}"/>` + [0, 1].map((i) => { const u = (t * 1.5 + i * 0.5 + x * 0.01) % 1; return `<ellipse cx="${x + (i - 0.5) * w * 0.7}" cy="${y}" rx="${u * 44}" ry="${u * 8}" fill="none" stroke="#dcecf8" stroke-width="3" opacity="${(1 - u) * r}"/>`; }).join('');
    if (c < 1) {
      const k = io(t / 3.4); let g = par(-k * 20, 0, sky());
      g += par(-k * 45, 0, rect(-300, 780, 1800, 12, '#6a7488') + mesh(-300, 1500, 790, 1290, '#8a94a8', 46, 0.42) + [-100, 260, 620, 980, 1340].map((x) => rect(x, 770, 12, 520, '#6a7488')).join('') + rect(556, 640, 16, 650, '#5a6478') + glow(564, 740, 330, '#ffe2a0', 0.65) + rect(524, 726, 80, 22, '#fff4d0', 6));
      let m = floor + puddle(560, 1590, 150) + puddle(930, 1640, 110);
      const cyc = 1.25, u = (t % cyc) / cyc, i0 = Math.floor(t / cyc) % 2, tx = i0 ? 790 : 525;
      m += shadow(215, 1522, 150) + home(215, 1522, 0.98, { R: hp(t % cyc, [[0, [352, 1190]], [0.3, [345, 1050]], [0.9, [352, 1190]], [cyc, [352, 1190]]]), look: 0.9, open: u < 0.4 ? 0.8 : 0, frown: 0.4, step: 0 }) + cart(440, 1540, 0.92);
      const hitArm = (on1, X, Y) => { const h = on1 ? clamp((u - 0.32) / 0.3) * clamp((1 - u) / 0.3) : 0, q = io(h * 1.6); return { p: [X - lerp(112, 128, q), Y + lerp(-215, -300, q)], r: lerp(-62, -8, q) }; };
      const kid = (F, x, y, s, on1, ph) => { const a = hitArm(on1, x, y), py = y - (on1 && u > 0.3 && u < 0.6 ? 12 : 0); return shadow(x, y, 100) + F(x, py, s, { shirt: ph ? '#e8c84a' : '#7ab8d8', shorts: ph ? '#4a5a8a' : '#c0486a', L: [x + (a.p[0] - x) * s, py + (a.p[1] - y) * s * 1.12], LH: (X, Y) => racket(X, Y, s * 0.92, a.r), look: -0.8, frown: 0.5, sway: wave(t, 0.9, ph), rot: wave(t, 0.8, ph) * 1.5 }); };
      m += kid(big, 690, 1500, 1.02, !i0, 0) + kid(lil, 930, 1545, 0.88, !!i0, 1);
      m += arcBall([352, 1050], [tx, 1090], i0 ? 330 : 110, u / 0.42, 14) + arcBall([tx, 1090], [tx - 700, 900], i0 ? 300 : 90, (u - 0.42) / 0.5, 14);
      g += par(lerp(10, -60, k), 0, m); out += g + rain(t, 130, 0.5 * r);
    }
    if (c > 0) {
      const v = t - 2.9, k = io(v / (T - 2.9)), th = on(t, 3.75, 0.45), hitk = on(t, 4.6, 0.3), fall = on(t, 4.78, 0.45);
      let g = sky(1) + mesh(-300, 1500, 800, 1290, '#8a94a8', 50, 0.3) + floor + puddle(300, 1640, 170) + puddle(840, 1600, 130);
      g += [150, 930].map((x) => glow(x, 1200, lerp(120, 420, th), '#fff2c8', 0.9 * th) + `<circle cx="${x}" cy="1200" r="${34 * th}" fill="#fffbe8"/>`).join('') + (th > 0 ? rect(60, 1110, 960, 150, '#0c0e16', 40, `opacity="${th * 0.75}"`) + `<path d="M230,1112 L330,1010 H750 L850,1112 Z" fill="#0c0e16" opacity="${th * 0.75}"/>` + [150, 930].map((x) => `<circle cx="${x}" cy="1196" r="40" fill="#fffbe8" opacity="${th}"/>` + glow(x, 1196, 300, '#fff2c8', 0.75 * th)).join('') : '');
      const sw = hp(t, [[0, [650, 1290]], [at(4.45), [650, 1290]], [at(4.72), [800, 1040]], [at(4.98), [610, 1120]], [T + 1, [650, 1200]]]);
      g += shadow(540, 1505, 170) + thug(0, lerp(-80, 270, th), 1500, 1.04, { look: 0.9, rot: 2 }) + thug(2, lerp(1160, 912, th), 1500, 0.98, { look: -0.9 });
      g += home(530 - 12 * hitk, lerp(1505, 1520, fall), 1.0, { pose: fall > 0.45 ? 'crouch' : 'stand', rot: -8 * hitk - 4 * fall, L: fall > 0.45 ? [420, 1470] : [470, 1180], R: fall > 0.45 ? [575, 1235] : [590, 1175], look: hitk > 0.5 ? -0.6 : 0.6, closed: hitk > 0.6, frown: lerp(0.2, 0.9, hitk), nod: fall * 2 });
      g += thug(1, lerp(1080, 735, th), 1512, 1.06, { look: -0.9, R: null, L: [sw[0] + lerp(1080, 735, th) - 735, sw[1]], rot: -5 * hitk });
      g += glow(560, 1050, 420, '#fff', 0.5 * Math.max(0, 1 - Math.abs(t - at(4.85)) / 0.16));
      g = `<g transform="translate(540 1200) scale(${lerp(1.12, 1.0, k)}) translate(-540 -1200)">${g}</g>` + rain(t, 150, 0.5);
      const sq = on(t, 4.8, 0.3) * 26, fg = '#0a0d18';
      g += par(-30 * (1 - k), 0, big(170 + sq, 2110, 1.5, { dark: fg, sway: wave(t, 0.5), RH: null, L: [30, 1850] })) + par(30 * (1 - k), 0, lil(905 - sq, 2130, 1.32, { dark: fg, sway: wave(t, 0.5, 2), RH: (X, Y) => racket(X, Y, 1.0, 160) }));
      out += fade(c, g);
    }
    return { cam: {}, els: [out, topShade(740, 0.5)] };
  },

  // 4. Вид сверху: стол, шесть брошюр 3×2 (центры x 215/540/865, y 900/1300), руки снизу раскладывают нижний ряд, печати «НЕТ» по очереди.
  letters(t, T) {
    const k = io(t / T); let g = full(V('#7a4c2e', 0.12, 0.25)); for (let i = -8; i < 24; i++) g += `<path d="M-900,${i * 118} H2900" stroke="#4a2c18" stroke-width="5" opacity="0.6"/><path d="M${(i * 377) % 1300 - 100},${i * 118 + 40} q160,-22 330,6" stroke="#5a3820" stroke-width="4" fill="none" opacity="0.5"/>`;
    g += glow(540, 1050, 800, '#ffdc9a', 0.55);
    const face = (x, y, r, bd) => `<circle cx="${x}" cy="${y - r * 0.2}" r="${r * 1.14}" fill="#191210"/><circle cx="${x}" cy="${y}" r="${r}" fill="#7d4f35"/><circle cx="${x - r * 0.35}" cy="${y - 2}" r="${r * 0.13}" fill="#160c08"/><circle cx="${x + r * 0.35}" cy="${y - 2}" r="${r * 0.13}" fill="#160c08"/><path d="M${x - r * 0.4},${y + r * 0.3} Q${x},${y + r * 0.8} ${x + r * 0.4},${y + r * 0.3} Z" fill="#fff"/>` + [-1, 1].map((d) => `<circle cx="${x + d * r * 1.12}" cy="${y + r * 0.6}" r="${r * 0.2}" fill="${bd}"/>`).join('');
    const card = (x, y, rot, st) => `<g transform="translate(${x} ${y}) rotate(${rot})"><g filter="url(#soft)">${rect(-140, -180, 280, 360, '#fdf6e0', 4)}</g>${rect(-118, -108, 236, 170, '#3f8f62', 3)}<path d="M-118,20 H118 M0,20 V62" stroke="#fff" stroke-width="4" opacity="0.8"/>${face(-50, -20, 36, '#fff')}${face(52, -4, 31, '#e2382e')}${txt(0, -134, 'ЧЕМПИОНКИ', 30, '#b8322e', 1, 900, 1)}${txt(0, 100, 'ИЩЕМ ТРЕНЕРА', 24, '#26409a', 1, 800, 0)}<path d="M-96,126 H96 M-96,146 H50" stroke="#8a8a9a" stroke-width="5" stroke-linecap="round"/><path d="M-146,-170 l40,-26 M146,-170 l-40,-26" stroke="#e8e0b0" stroke-width="20" opacity="0.8"/>`
      + (st > 0 ? `<g transform="rotate(-16) scale(${lerp(1.45, 1, io(st))})" opacity="${clamp(st * 3)}">${rect(-112, -52, 224, 104, '#fff', 12, 'fill-opacity="0.35" stroke="#d0201c" stroke-width="11"')}${txt(0, 26, 'НЕТ', 76, '#d0201c', 1, 900, 6)}</g>` : '') + '</g>';
    const C = [[215, 905, -4], [540, 885, 2], [865, 910, 5], [215, 1310, 3], [540, 1330, -3], [865, 1305, -5]], W = [2.33, 2.52, 2.7, 2.9, 3.1, 3.28];
    const hand = (i) => on(t, i === 3 ? -0.3 : 0.55, 0.6);
    C.forEach(([x, y, r], i) => { const e = i === 3 ? on(t, -0.3, 0.6) : i === 5 ? on(t, 0.35, 0.6) : i === 4 ? on(t, 0.95, 0.6) : 1; const sk = clamp((t - at(W[i])) / 0.2); const j = sk > 0 && sk < 1 ? 5 : 0; g += card(lerp(x + (i === 3 ? -60 : 60), x, e), lerp(2050, y, e) + j, lerp(r * 6, r, e), sk); });
    const L = hp(t, [[0, [190, 1700]], [0.5, [215, 1490]], [1.0, [250, 1560]], [at(2.3), [250, 1590]], [at(3.0), [180, 1760]], [T + 1, [180, 1760]]]);
    const Rr = hp(t, [[0, [900, 1880]], [0.35, [900, 1830]], [1.05, [865, 1490]], [1.2, [850, 1560]], [1.75, [620, 1510]], [2.2, [780, 1600]], [at(3.0), [890, 1770]], [T + 1, [890, 1770]]]);
    const A = (S, target, side) => arm2d({ S, target, s: 2.1, side, L1: 260, L2: 270, w: 118, r: 50, sleeve: HOME.shirt, skin: HOME.skin, cuff: '#b8322e', id: 'top' + side });
    g += `<g filter="url(#soft)">` + A([60, 2080], L, -1) + A([1020, 2080], Rr, 1) + '</g>';
    const zz = lerp(1.1, 1.0, k); return { cam: { z: zz }, els: [`<g transform="rotate(${lerp(-2.4, 1, k)} 540 1100)">${g}</g>`, grade('#ffd8a0', 0.12), topShade(730, 0.62)] };
  },

  // 5. А: шоссе (верх 1330), микроавтобус (540, 1440) длиной 760, пальмы едут влево. Б: корт, в глубине ворота x 440–640 и трое, игроки по краям (190 и 890, пол 1560), сетка между ними торцом (540).
  arrive(t, T) {
    const c = on(t, 2.2, 0.4); let out = '';
    if (c < 1) {
      let g = full(grad([[0, '#2f86c4'], [0.45, '#8fd0ec'], [0.62, '#ffe8b8'], [1, '#ffe8b8']])) + glow(850, 860, 380, '#fff6d0', 0.9) + `<path d="M-200,1240 Q100,1040 380,1160 T900,1080 T1400,1200 V1400 H-200 Z" fill="#8aa88a"/>`;
      for (let i = 0; i < 9; i++) { const x = ((i * 260 - t * 210) % 2340 + 2340) % 2340 - 420; g += rect(x, 1130 - (i % 3) * 34, 200, 260, ['#f0d4b0', '#e8b89a', '#d8e0d4'][i % 3]) + `<path d="M${x - 16},${1134 - (i % 3) * 34} l116,-56 l116,56 Z" fill="#b8644a"/>` + rect(x + 34, 1180, 46, 50, '#4a7a94') + rect(x + 118, 1180, 46, 50, '#4a7a94'); }
      for (let i = 0; i < 7; i++) { const x = ((i * 330 - t * 430) % 2310 + 2310) % 2310 - 480; g += palm(x, 1350, 520, 1.15, t, '#2f6a4a', i); }
      g += rect(-900, 1330, 2900, 26, '#d8d0c0') + rect(-900, 1356, 2900, 1700, V('#5a606a', 0.1, 0.4)); for (let i = 0; i < 12; i++) g += rect(((i * 260 - t * 900) % 2080 + 2080) % 2080 - 300, 1580, 140, 16, '#f0e4a0');
      const by = Math.sin(t * 9) * 3, bx = lerp(430, 590, io(t / 2.6)); let b = `<ellipse cx="0" cy="8" rx="430" ry="26" fill="#000" opacity="0.4"/>`;
      b += `<path d="M-380,-40 V-300 Q-376,-390 -290,-392 H250 Q318,-390 350,-300 L384,-190 V-40 Z" fill="${V('#c0342c', 0.12, 0.25)}" stroke="#6a1814" stroke-width="5"/><path d="M-377,-200 V-300 Q-376,-390 -290,-392 H250 Q318,-390 350,-300 L380,-200 Z" fill="${V('#f6f2e6', 0.1, 0.12)}"/>` + rect(-384, -206, 768, 12, '#e8e8e0', 5);
      const win = (x, w, inner) => { const id = 'w' + (x + 500); return `<clipPath id="${id}"><rect x="${x}" y="-350" width="${w}" height="132" rx="16"/></clipPath>` + rect(x, -350, w, 132, '#2e4c5c', 16) + `<g clip-path="url(#${id})">${inner}</g>` + rect(x, -350, w, 132, 'none', 16, 'stroke="#3a3a3a" stroke-width="8"') + `<path d="M${x + 14},-240 L${x + 60},-342" stroke="#fff" stroke-width="12" opacity="0.18"/>`; };
      b += win(-346, 190, lil(-250, -2, 0.62, { look: 0.8, smile: true, sway: wave(t, 1.1) })) + win(-140, 190, big(-46, 18, 0.62, { look: 0.8, smile: true, sway: wave(t, 1.1, 1) })) + win(70, 230, club(162, 66, 0.62, { look: 0.95, R: [240, -222], L: [214, -212], pose: 'stand', smile: true }) + `<path d="M262,-262 L236,-200" stroke="#1a1a1a" stroke-width="12" stroke-linecap="round"/>`);
      b += `<path d="M54,-196 V-50 M316,-196 V-60" stroke="#6a1814" stroke-width="5"/>` + rect(262, -176, 40, 10, '#e8e8e0', 4) + `<circle cx="366" cy="-136" r="25" fill="#fff8d0" stroke="#c8c8c0" stroke-width="7"/>` + rect(-396, -62, 800, 28, '#e8e8e0', 10);
      b += [-240, 236].map((x) => `<circle cx="${x}" cy="-34" r="62" fill="#1c1e22"/><circle cx="${x}" cy="-34" r="34" fill="#d8dcde"/>` + [0, 60, 120].map((a) => `<path d="M${x - 30},-34 H${x + 30}" stroke="#7a8288" stroke-width="6" transform="rotate(${a + t * 500} ${x} -34)"/>`).join('')).join('');
      g += `<g transform="translate(${bx} ${1490 + by})">${b}</g>`; for (let i = 0; i < 5; i++) { const x = ((i * 420 - t * 1250) % 2100 + 2100) % 2100 - 400; g += `<ellipse cx="${x}" cy="1830" rx="170" ry="90" fill="#1f4a34"/><ellipse cx="${x + 90}" cy="1860" rx="150" ry="80" fill="#2a5a40"/>`; }
      out += g + topShade(720, 0.42);
    }
    if (c > 0) {
      const v = t - 2.1, k = io(v / (T - 2.1)), w = clamp(v / 2.9), M = on(t, 4.3, 0.3), S = on(t, 4.95, 0.3), step = Math.sin(t * 9);
      let g = clubBg(t) + courtLines(1250);
      g += rect(424, 960, 232, 292, '#f0e8d4', 4) + rect(444, 984, 192, 268, '#bfe0ea') + rect(400, 940, 280, 30, '#d8ccb0', 6) + [[444, -1], [636, 1]].map(([x, d]) => `<path d="M${x},984 L${x + d * lerp(8, 70, on(t, 2.3, 0.5))},1010 V1262 L${x},1250 Z" fill="#2c5a44" stroke="#1c3a2c" stroke-width="4"/>`).join('');
      const fy = lerp(1262, 1440, io(w)), sc = lerp(0.5, 0.82, io(w)), bob = Math.abs(step) * -7;
      g += shadow(540, fy, 170 * sc) + big(540 - 152 * sc, fy + bob * 0.8, sc * 0.92, { step: step, look: -0.5, sway: step, frown: -0.5 }) + lil(540 + 152 * sc, fy - bob - 7, sc * 0.8, { step: -step, look: 0.5, sway: -step, frown: -0.5 }) + club(540, fy + bob, sc, { step: -step, smile: true, frown: -0.2, L: [540 - 108 * sc, fy - (270 + step * 20) * sc], R: [540 + 108 * sc, fy - (270 - step * 20) * sc] });
      // розыгрыш: 0.66 с на перелёт, удары точно на именах
      const h1 = at(4.45), per = 0.66, ph = (t - h1) / per, i0 = Math.floor(ph), u = ph - i0, L0 = [300, 1195], R0 = [790, 1195];
      const swing = (left) => { const n = (left ? ph : ph - 1) / 2, d = (n - Math.round(n)) * 2 * per; return Math.exp(-(d * d) / 0.02); };
      const a = swing(true), b = swing(false);
      g += glow(190, 1250, 330, '#fff6b0', 0.5 * M * (1 - S)) + glow(890, 1250, 330, '#fff6b0', 0.5 * S);
      g += shadow(180, 1604, 150) + mac(172, 1604, 1.12, { look: lerp(0.8, 0.95, M), R: [lerp(296, 288, a), lerp(1345, 1270, a)], RH: (X, Y) => racket(X, Y, 0.95, lerp(12, -6, a)), rot: a * 4, open: a });
      g += shadow(900, 1604, 150) + pete(908, 1604, 1.12, { look: -0.8, L: [lerp(784, 792, b), lerp(1345, 1270, b)], LH: (X, Y) => racket(X, Y, 0.95, lerp(-12, 6, b), '#3a4a5a'), rot: -b * 4 });
      g += ((i0 % 2) + 2) % 2 === 0 ? arcBall([300, 1115], [780, 1115], 340, u, 15) : arcBall([780, 1115], [300, 1115], 340, u, 15);
      out += fade(c, `<g transform="translate(540 1250) scale(${lerp(1.0, 1.07, k)}) translate(-540 -1250)">${g}</g>` + topShade(720, 0.45));
    }
    return { cam: {}, els: [out] };
  },

  // 6. Корт днём. Ричард (330, пол 1650, s 1.24), тренер (790, пол 1650, s 1.24), девочки за Ричардом: младшая (120), старшая (560) выходят на «девчонок». Спереди сетка y 1560+.
  net(t, T) {
    const k = io(t / T), pal = on(t, 0.3, 0.35), low = on(t, 1.55, 0.4), cat = on(t, 2.05, 0.28), ag = on(t, 3.3, 0.5), gi = on(t, 4.45, 0.55);
    let g = par(-k * 34, 0, clubBg(t, 1280)) + par(-k * 50, 0, courtLines(1290));
    g += par(-k * 60, 0, `<path d="M610,1010 Q700,900 790,1010 Z" fill="#2f7a54"/>` + rect(696, 1000, 8, 290, '#e8e0cc') + rect(640, 1210, 130, 14, '#5a4030', 4) + rect(650, 1224, 10, 66, '#5a4030') + rect(750, 1224, 10, 66, '#5a4030'));
    const kid = (F, x0, x1, s, o) => gi <= 0 ? '' : F(lerp(x0, x1, gi), 1630, s, { look: 0.8, frown: -0.6, sway: (1 - gi) * 1.5 + wave(t, 0.5) * 0.3, smile: true, ...o });
    g += kid(lil, 300, 172, 1.02, {}) + kid(big, 400, 572, 1.12, { look: 0.9 });
    const Rr = hp(t, [[0, [470, 1330]], [at(0.2), [470, 1330]], [at(0.72), [572, 950]], [at(1.6), [572, 950]], [at(2.2), [585, 905]], [at(2.75), [585, 910]], [at(3.3), [452, 1250]], [T + 1, [450, 1256]]]);
    const Ll = hp(t, [[0, [190, 1330]], [at(0.2), [190, 1330]], [at(0.72), [88, 950]], [at(1.6), [88, 950]], [at(2.2), [200, 1340]], [T + 1, [196, 1345]]]);
    const got = t > at(2.26);
    const open5 = (hx, hy, side) => { const r = 27; return `<g transform="translate(${hx} ${hy})">` + [-0.75, -0.32, 0.08, 0.46].map((a) => `<path d="M0,0 L${Math.sin(a) * r * 1.75},${-Math.cos(a) * r * 1.75}" stroke="#5a3826" stroke-width="16" stroke-linecap="round"/><path d="M0,0 L${Math.sin(a) * r * 1.75},${-Math.cos(a) * r * 1.75}" stroke="#a8745a" stroke-width="12" stroke-linecap="round"/>`).join('') + `<path d="M0,6 L${-side * r * 1.35},${-r * 0.25}" stroke="#a8745a" stroke-width="13" stroke-linecap="round"/><circle r="${r * 0.94}" fill="${R('#a8745a')}" stroke="#5a3826" stroke-width="3"/></g>`; };
    const palm1 = pal > 0.5 && low < 0.5;
    g += shadow(330, 1652, 190) + club(330, 1650, 1.24, { R: Rr, L: Ll, Rh: palm1 ? (x, y) => open5(x, y, 1) : null, Lh: palm1 ? (x, y) => open5(x, y, -1) : null, RH: got ? (x, y) => ball(x + 4, y - 24, 23) : null, look: lerp(0.85, 0.95, cat), nod: wave(t, 0.9) * 0.4 * (1 - low), frown: -0.3, open: t < at(1.6) && t > at(0.6) ? 0.5 + 0.5 * wave(t, 3) : 0, smile: t > at(2.35), rot: 1.5 * pal });
    g += shadow(790, 1652, 190) + coach(815, 1650, 1.24, { L: hp(t, [[0, [700, 1230]], [at(3.2), [700, 1230]], [at(3.65), [612, 1200]], [at(4.2), [612, 1200]], [at(4.7), [706, 1375]], [T + 1, [706, 1375]]]), R: hp(t, [[0, [930, 1320]], [at(2.4), [930, 1320]], [at(2.85), [890, 1075]], [at(3.3), [890, 1085]], [at(3.8), [940, 1320]], [T + 1, [940, 1325]]]), look: lerp(-0.85, -0.6, ag), frown: lerp(0.95, -0.2, ag), nod: Math.sin(clamp((t - at(3.4)) / 0.7) * Math.PI) * 2.4, closed: t > at(2.65) && t < at(3.0), rot: -1 });
    const u = clamp((t - at(1.72)) / 0.54); g += u < 1 ? arcBall([1150, 860], [589, 881], 60, u, 21) : '';
    const n = par(-k * 120, 0, rect(-200, 1560, 1900, 420, '#0e2a20', 0, 'opacity="0.35"') + (() => { let p = ''; for (let i = 0; i < 60; i++) p += `M${-200 + i * 30},1580 V1980 `; for (let i = 0; i < 14; i++) p += `M-200,${1590 + i * 28} H1700 `; return `<path d="${p}" stroke="#102018" stroke-width="4" opacity="0.75"/>`; })() + rect(-200, 1548, 1900, 34, '#f8f8f0', 4));
    g += n; return { cam: camTo(lerp(1.0, 1.06, k), lerp(520, 560, k), 1200, 540, 1200), els: [g, grade('#fff0c0', 0.12), topShade(720, 0.45)] };
  },

  // 7. Крупно тренер (330, низ 2110, s 1.8, лицо y≈1100), кисть с пальцем (640,1090); на корте старшая (770, пол 1500) и младшая (945, пол 1500), младшую накрывает тень.
  one(t, T) {
    const k = io(t / T), f = on(t, 2.7, 0.4), nod = Math.sin(clamp((t - at(1.9)) / 0.7) * Math.PI);
    let g = par(-k * 16, 0, clubBg(t, 1290) + courtLines(1300));
    const cy = 1.0, u = (t % cy) / cy, q = Math.exp(-((u - 0.5) ** 2) / 0.012) * (1 - f);
    const kd = (F, x, y, s, m, ph) => shadow(x, y, 80) + F(x, y - q * 8 * m, s, { L: [x - lerp(112, 128, q * m) * s, y - lerp(225, 340, q * m) * s], LH: (X, Y) => racket(X, Y, s * 0.95, lerp(-62, -8, q * m)), look: -0.7, frown: f > 0.4 ? -0.8 : 0.3, sway: wave(t, 0.9, ph) });
    g += kd(big, 782, 1510, 0.86, 1, 0);
    g += kd(lil, 950, 1540, 0.72, 0.8, 1) + arcBall([660, 1080], [1180, 860], 40, (u - 0.5) / 0.4, 12);
    g += fade(f, `<rect x="800" y="-900" width="1200" height="3720" fill="${grad([[0, '#081a20', 0], [0.12, '#081a20', 0.66], [1, '#081a20', 0.7]], false)}"/>` + `<path d="M750,500 L850,500 L890,1540 Q795,1580 700,1540 Z" fill="#fff6c0" opacity="0.2" filter="url(#blur8)"/>`);
    const H1 = hp(t, [[0, [560, 1560]], [at(2.35), [560, 1560]], [at(2.95), [612, 1010]], [T + 1, [612, 1002]]]);
    const finger = (x, y) => { const c = COACH.skin, d = shade(c, -0.35); return `<g transform="translate(${x} ${y})"><path d="M-4,-12 L4,-104" stroke="${d}" stroke-width="33" stroke-linecap="round"/><path d="M-4,-12 L4,-104" stroke="${c}" stroke-width="27" stroke-linecap="round"/><ellipse cx="0" cy="4" rx="44" ry="40" fill="${R(c)}" stroke="${d}" stroke-width="4"/>${[8, 24].map((v) => `<path d="M${v},-32 V8" stroke="${d}" stroke-width="4" stroke-linecap="round"/>`).join('')}<path d="M-34,18 Q-4,2 22,14" stroke="${d}" stroke-width="20" stroke-linecap="round" fill="none"/><path d="M-34,18 Q-4,2 22,14" stroke="${c}" stroke-width="14" stroke-linecap="round" fill="none"/></g>`; };
    g += coach(285, 2110, 1.8, { R: H1, Rh: t > at(2.58) ? finger : null, look: lerp(0.95, 0.1, on(t, 0.9, 0.4)), nod: nod * 2, frown: lerp(-0.6, 0.35, f), blink: t > 1.0 && t < 1.12, rot: -1 + wave(t, 0.25) * 0.4 });
    return { cam: camTo(lerp(1.0, 1.05, k), 540, 1180, 540, 1180), els: [g, grade('#fff0c0', 0.12), topShade(720, 0.5)] };
  },

  // 8. Закат, глазами отца. Старшая (330, низ 1880, s 1.55), младшая (745, низ 1880, s 1.36), лист плана между ними (540,1390), на земле тень отца.
  two(t, T) {
    const k = io(t / T), two = on(t, 0.65, 0.4), sec = on(t, 1.95, 0.55);
    let g = par(-k * 20, 0, clubBg(t, 1230, 1)) + glow(540, 1080, 620, '#ffd08a', 0.6) + courtLines(1240, 0.5);
    const px = lerp(530, 580, sec), py = lerp(1420, 1450, sec) + wave(t, 0.5) * 4;
    g += big(lerp(315, 285, sec), 1900, 1.52, { R: [px - 86, py + 14], look: lerp(0.15, 0.7, sec), lookUp: 0.8, frown: -0.6, worried: true, sway: wave(t, 0.4) * 0.5, blink: blink(t, 2.4) });
    g += fade(sec * 0.66, rect(-900, -900, 1580, 3720, grad([[0, '#120c24'], [0.78, '#120c24'], [1, '#120c24', 0]], false)));
    g += lil(760, 1890, 1.38, { L: [px + 86, py + 14], RH: (X, Y) => racket(X, Y, 1.15, 172, '#b8322e'), look: lerp(-0.5, 0, sec), lookUp: lerp(-0.8, 1.2, sec), nod: lerp(1.6, -0.4, sec), frown: lerp(-0.3, -1, sec), worried: true, sway: wave(t, 0.4, 1) * 0.5, blink: t > 1.9 && t < 2.02 });
    g += plan(px, py, 0.98, -3 + sec * 5, two * (1 - sec * 0.6));
    g += `<g filter="url(#soft)">${[-1, 1].map((d) => `<ellipse cx="${px + d * 92}" cy="${py + 18}" rx="17" ry="26" fill="${R('#7d4f35')}" stroke="#4a2c1c" stroke-width="3"/>`).join('')}</g>`;
    g += fade(sec, glow(760, 1080, 420, '#ffe6b0', 0.35));
    return { cam: camTo(lerp(1.0, 1.09, k), lerp(525, 560, k), 1180, 540, 1180), els: [g, grade('#ffb880', 0.16), topShade(720, 0.5)] };
  },
};
run(shots);
