// Общий риг руки для всех 2D-сцен (scenes2d/core.js). Умеет и 3D-координаты, но к scenes3d пока не подключён (отложено до Blender).
// Рука ведётся ОТ КИСТИ: сцена задаёт, где кисть, плечо и локоть считает обратная кинематика в 3D.
// Пределы суставов заложены в решение, снаружи их не обойти:
//   • локоть — шарнир в одну сторону: угол от ~40° (согнут) до ~160° (почти прямой, но не «палка»);
//   • плечо — локоть уходит вниз-наружу-назад, а при поднятой кисти наружу-вперёд; за спину не выворачивается и над плечом не торчит;
//   • короткая в кадре рука — это рука, согнутая к зрителю (ракурс), а не локоть, торчащий вбок.
// Направление локтя — непрерывная функция кисти, поэтому он не перескакивает с одной стороны на другую.
// Оси: x вправо, y ВНИЗ (как в SVG), z к зрителю; side: 1 — рука справа в кадре, -1 — слева.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (k) => (k = clamp(k), k * k * (3 - 2 * k));
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export const ELBOW_MIN = 40, ELBOW_MAX = 160; // градусы между плечом и предплечьем
const LAG_MAX = 0.6; // рад: насколько локоть может отстать от своего естественного места

// S — плечо, H — кисть ([x, y] в 2D: глубина подбирается сама; [x, y, z] — в 3D)
// lagE — локоть относительно плеча мгновение назад (локоть тянется следом), elbowUp — локти в стороны (руки к лицу, на затылок)
export function solveArm({ S, H, L1, L2, side, elbowUp = false, lagE = null }) {
  const s3 = [S[0], S[1], S[2] || 0], sum = L1 + L2;
  const reach = (deg) => Math.sqrt(L1 * L1 + L2 * L2 - 2 * L1 * L2 * Math.cos(deg * Math.PI / 180));
  const dMin = reach(ELBOW_MIN), dMax = reach(ELBOW_MAX);
  let v = [H[0] - s3[0], H[1] - s3[1], H.length > 2 ? H[2] - s3[2] : 0];
  // мягкий упор: у предела вытянутая рука замедляется, а не бьётся о него
  const d0 = len(v), knee = dMax * 0.95, room = dMax - knee;
  if (d0 > knee) v = v.map((c) => c * (knee + room * Math.tanh((d0 - knee) / room)) / d0);
  let d = len(v);
  if (H.length > 2) { if (d < dMin) { v = d > 1e-6 ? v.map((c) => c * dMin / d) : [0, 0, dMin]; d = dMin; } }
  else { const want = Math.min(dMax, Math.pow(d ** 4 + (0.7 * sum) ** 4, 0.25)); v[2] = Math.sqrt(Math.max(0, want * want - d * d)); d = want; }
  const n = norm(v), up = smooth((0.35 - n[1]) / 0.9); // up: 0 — кисть внизу, 1 — над плечом
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const flat = (p) => add(p, n, -dot(p, n)); // проекция на плоскость, в которой ходит локоть
  const pole = elbowUp ? [side, -0.25, 0.1] : [side * (0.6 + 0.4 * up), 0.8 - 0.35 * up, -0.6 + 0.85 * up];
  const e1 = norm(flat(pole)), e2 = cross(n, e1);
  let ang = 0;
  if (lagE && h > 1e-3) {
    const p = flat(lagE), l = len(p);
    if (l > 1e-3) ang = LAG_MAX * Math.tanh(Math.atan2(dot(p, e2), dot(p, e1)) / LAG_MAX) * clamp(l / (0.35 * h));
  }
  const E = add(add(s3, n, a), add(e1.map((c) => c * Math.cos(ang)), e2, Math.sin(ang)), h);
  const angle = Math.acos(clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1)) * 180 / Math.PI;
  return { S: s3, E, H: add(s3, v), angle };
}

// ---------- движение кисти ----------
// разгон и торможение как у живой руки (минимальный рывок): скорость и ускорение в начале и в конце — ноль
export const minJerk = (k) => (k = clamp(k), k * k * k * (10 - 15 * k + 6 * k * k));
// путь кисти по ключам: keys = [[секунда начала движения, [x, y] | [x, y, z], {dur, arc}], …]; первый ключ — исходное место
// dur — сколько длится движение (0,45 с), arc — выгиб дуги в долях пути (0,12; в 2D кисть идёт по дуге, а не по линейке)
export function handPath(t, keys) {
  let p = keys[0][1];
  for (const [t0, to, { dur = 0.45, arc = 0.12 } = {}] of keys.slice(1)) {
    const k = minJerk((t - t0) / dur);
    if (k <= 0) break;
    const from = p, b = 4 * k * (1 - k) * arc;
    p = to.map((c, i) => from[i] + (c - from[i]) * k);
    const dx = to[0] - from[0], dy = to[1] - from[1], sg = dx >= 0 ? 1 : -1;
    p[0] += dy * b * sg; p[1] -= dx * b * sg; // дуга выгнута вверх
  }
  return p;
}

// ---------- ход времени ----------
// Кадр рисуется как чистая функция t, поэтому «что было мгновение назад» берём, спросив сцену о соседних моментах.
// sampler(dt) → {S, H, s, elbowUp} в момент t+dt или null (руки ещё или уже нет). s — масштаб фигуры.
const STEP = 1 / 30, SPAN = 4;
const LAGS = [-1, -2, -3, -4], LAG_W = [0.15, 0.3, 0.35, 0.2]; // локоть отстаёт примерно на 0,09 с
export const PROBES = Array.from({ length: SPAN * 2 + 5 }, (_, i) => (i - SPAN - 4) * STEP);
export function animateArm(sampler, { L1, L2, side }) {
  const now = sampler(0), at = {};
  const off = (q) => q.H.map((c, i) => (c - (q.S[i] || 0)) / q.s);
  // соседние моменты той же руки; склейка (фигура прыгнула или сменила размер) обрывает связь
  at[0] = off(now);
  for (const dir of [-1, 1]) {
    let prev = now;
    for (let i = dir; Math.abs(i) <= SPAN + (dir < 0 ? 4 : 0); i += dir) {
      const q = prev && sampler(i * STEP);
      const ok = q && Math.hypot(q.S[0] - prev.S[0], q.S[1] - prev.S[1], (q.S[2] || 0) - (prev.S[2] || 0)) < L1 * 0.6 && Math.abs(q.s / prev.s - 1) < 0.12;
      at[i] = ok ? off(q) : at[i - dir]; prev = ok ? q : null;
    }
  }
  // рывок цели (в сцене «то там, то тут») сглаживаем шире, обычное движение — чуть-чуть: кисть не отрывается от предмета
  const smoothAt = (c) => {
    let jump = 0;
    for (let i = c - SPAN + 1; i <= c + SPAN; i++) if (at[i] && at[i - 1]) jump = Math.max(jump, Math.hypot(...at[i].map((v, k) => v - at[i - 1][k])));
    const sg = 1.1 + 1.1 * smooth((jump * now.s / L1 - 0.45) / 0.5);
    const o = at[c].map(() => 0); let w = 0;
    for (let i = c - SPAN; i <= c + SPAN; i++) { const g = Math.exp(-((i - c) ** 2) / (2 * sg * sg)), v = at[i] || at[c]; w += g; v.forEach((x, k) => { o[k] += x * g; }); }
    return o.map((x) => x / w);
  };
  const arm = (o, extra) => solveArm({ S: now.S, H: o.map((c, i) => (now.S[i] || 0) + c * now.s), L1, L2, side, elbowUp: now.elbowUp, ...extra });
  const lagE = [0, 0, 0];
  LAGS.forEach((i, k) => { const r = arm(smoothAt(i)); for (let j = 0; j < 3; j++) lagE[j] += (r.E[j] - r.S[j]) * LAG_W[k]; });
  return arm(smoothAt(0), { lagE });
}
