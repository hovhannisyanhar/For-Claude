"""Набор рисования «Мульт»: перо переменной толщины, рваные заливки, тики, ряды штрихов.

Всё возвращает куски SVG (строки). Линии — только залитые полигоны (никаких stroke).
Каждая часть тела рисуется со своим seed, поэтому на каждом кадре она выходит одинаковой.
"""
import math
import random

INK = '#170b08'      # тёплая сепия-чёрная
FINE = '#4d140a'     # тончайшие линии — тёмно-красные, полупрозрачные


def _cr(p0, p1, p2, p3, t):
    t2, t3 = t * t, t * t * t
    return tuple(0.5 * ((2 * p1[i]) + (-p0[i] + p2[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t2
                        + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t3) for i in range(2))


def spline(pts, n=10, closed=False):
    """Катмулл-Ром через точки."""
    pts = [tuple(p) for p in pts]
    if len(pts) < 3:
        if len(pts) == 2:
            return [(pts[0][0] + (pts[1][0] - pts[0][0]) * k / n, pts[0][1] + (pts[1][1] - pts[0][1]) * k / n)
                    for k in range(n + 1)]
        return pts
    out = []
    if closed:
        m = len(pts)
        for i in range(m):
            p0, p1, p2, p3 = pts[i - 1], pts[i], pts[(i + 1) % m], pts[(i + 2) % m]
            for k in range(n):
                out.append(_cr(p0, p1, p2, p3, k / n))
        return out
    ext = [pts[0]] + pts + [pts[-1]]
    for i in range(1, len(ext) - 2):
        for k in range(n):
            out.append(_cr(ext[i - 1], ext[i], ext[i + 1], ext[i + 2], k / n))
    out.append(pts[-1])
    return out


class Noise:
    """Гладкий 1D-шум из суммы синусов (детерминированный по seed)."""

    def __init__(self, seed, k=3):
        r = random.Random(seed)
        self.c = [(r.uniform(0.6, 2.4) * (i + 1), r.uniform(0, 6.283), 1 / (i + 1)) for i in range(k)]

    def __call__(self, t):
        s = sum(a * math.sin(f * t * 6.283 + ph) for f, ph, a in self.c)
        return s / sum(a for _, _, a in self.c)


def _fmt(pts):
    return ' '.join(f'{x:.1f},{y:.1f}' for x, y in pts)


def ink_poly(pts, w=4.0, seed=0, taper=0.3, tip=0.12, wobble=0.6, press=0.3, n=8):
    """Полигон мазка пером: сглаживание, нажим, заострённые концы, лёгкая дрожь."""
    c = spline(pts, n)
    if len(c) < 2:
        return []
    L = [0.0]
    for i in range(1, len(c)):
        L.append(L[-1] + math.dist(c[i], c[i - 1]))
    tot = L[-1] or 1
    nz, nw = Noise(seed), Noise(seed + 77)
    left, right = [], []
    for i, (x, y) in enumerate(c):
        t = L[i] / tot
        a = c[max(i - 1, 0)]
        b = c[min(i + 1, len(c) - 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        d = math.hypot(dx, dy) or 1
        nx, ny = -dy / d, dx / d
        # нажим: тонко на концах, набухает в середине
        e = min(t, 1 - t) / max(taper, 1e-3)
        e = 1 if e >= 1 else (e * e * (3 - 2 * e))
        ww = w * (tip + (1 - tip) * e) * (1 + press * nw(t))
        off = wobble * nz(t * tot / 120)
        cx, cy = x + nx * off, y + ny * off
        left.append((cx + nx * ww / 2, cy + ny * ww / 2))
        right.append((cx - nx * ww / 2, cy - ny * ww / 2))
    return left + right[::-1]


def ink(pts, w=4.0, seed=0, color=INK, opacity=1.0, **kw):
    poly = ink_poly(pts, w, seed, **kw)
    if not poly:
        return ''
    op = f' fill-opacity="{opacity:.2f}"' if opacity < 1 else ''
    return f'<polygon points="{_fmt(poly)}" fill="{color}"{op}/>'


def fine(pts, w=2.2, seed=0, opacity=0.75, **kw):
    return ink(pts, w, seed, FINE, opacity, **kw)


def jitter(pts, amt, seed):
    r = random.Random(seed)
    return [(x + r.uniform(-amt, amt), y + r.uniform(-amt, amt)) for x, y in pts]


def densify(pts, step=24, closed=True):
    """Ломаная с промежуточными точками (для рукотворных предметов: доски, двери, ящики)."""
    out = []
    m = len(pts)
    for i in range(m if closed else m - 1):
        a, b = pts[i], pts[(i + 1) % m]
        k = max(1, int(math.dist(a, b) / step))
        for j in range(k):
            out.append((a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k))
    if not closed:
        out.append(pts[-1])
    return out


def shape(pts, fill, seed=0, jit=1.2, n=6, extra='', smooth=True):
    """Рваная (вырезанная ножницами) заливка по замкнутому сплайну (smooth=False — по ломаной)."""
    c = spline(jitter(pts, jit, seed), n, closed=True) if smooth else densify(jitter(pts, jit, seed), 18)
    c = jitter(c, jit * 0.35, seed + 5)
    return f'<polygon points="{_fmt(c)}" fill="{fill}"{extra}/>'


def flat(pts, fill, extra=''):
    """Многоугольник без сглаживания (для жёстких диагоналей света)."""
    return f'<polygon points="{_fmt(pts)}" fill="{fill}"{extra}/>'


def outline(pts, w=4.0, seed=0, pieces=3, closed=True, color=INK, smooth=True, **kw):
    """Контур замкнутой формы несколькими перекрывающимися мазками с острыми концами."""
    c = spline(pts, 6, closed=closed) if smooth else densify(pts, 14, closed)
    if closed:
        c = c + c[:max(3, len(c) // 20)]
    m = len(c)
    out = []
    step = m / pieces
    r = random.Random(seed)
    for k in range(pieces):
        a = int(k * step - r.uniform(0, step * 0.08))
        b = int((k + 1) * step + r.uniform(step * 0.06, step * 0.14))
        seg = [c[i % m] for i in range(max(a, 0), min(b, m + (m if closed else 0)))]
        if len(seg) > 2:
            out.append(ink(seg[::2] if (len(seg) > 40 and smooth) else seg, w, seed * 13 + k, color, taper=0.18,
                               n=(8 if smooth else 1), **kw))
    return ''.join(out)


def ticks(cx, cy, rx, ry, count, seed, length=7, w=2.0, angle=None, color=INK, opacity=0.8, inside=None):
    """Короткие тики/поры в эллипсе (или в области inside(x,y))."""
    r = random.Random(seed)
    out = []
    tries = 0
    while len(out) < count and tries < count * 20:
        tries += 1
        u, v = r.uniform(-1, 1), r.uniform(-1, 1)
        if u * u + v * v > 1:
            continue
        x, y = cx + u * rx, cy + v * ry
        if inside and not inside(x, y):
            continue
        a = angle if angle is not None else r.uniform(0, math.pi)
        a += r.uniform(-0.35, 0.35)
        l = length * r.uniform(0.6, 1.2)
        out.append(ink([(x - math.cos(a) * l / 2, y - math.sin(a) * l / 2),
                        (x + math.cos(a) * l / 2, y + math.sin(a) * l / 2)],
                       w * r.uniform(0.7, 1.1), seed + len(out), color, opacity, taper=0.5, wobble=0.1, n=2))
    return ''.join(out)


def dots(cx, cy, rx, ry, count, seed, rad=1.6, color=INK, opacity=0.6, inside=None):
    r = random.Random(seed)
    out = []
    tries = 0
    while len(out) < count and tries < count * 20:
        tries += 1
        u, v = r.uniform(-1, 1), r.uniform(-1, 1)
        if u * u + v * v > 1:
            continue
        x, y = cx + u * rx, cy + v * ry
        if inside and not inside(x, y):
            continue
        out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rad * r.uniform(0.6, 1.2):.2f}" fill="{color}" '
                   f'fill-opacity="{opacity:.2f}"/>')
    return ''.join(out)


def dash_rows(x0, y0, x1, y1, gap, seed, dash=9, w=2.2, color=INK, opacity=0.55, slant=0.5, inside=None):
    """Ряды мелких штрихов (вязка, шерсть, ткань)."""
    r = random.Random(seed)
    out = []
    y = y0
    row = 0
    while y < y1:
        x = x0 + (gap * 0.5 if row % 2 else 0)
        while x < x1:
            px, py = x + r.uniform(-1.5, 1.5), y + r.uniform(-1.5, 1.5)
            if inside is None or inside(px, py):
                s = slant if row % 2 == 0 else -slant
                l = dash * r.uniform(0.7, 1.1)
                out.append(ink([(px - l / 2, py - s * l / 2), (px + l / 2, py + s * l / 2)], w, seed + len(out),
                               color, opacity, taper=0.5, wobble=0.05, n=2))
            x += gap
        y += gap * 0.8
        row += 1
    return ''.join(out)


def barbed(base, out_dir, n, depth, seed, width=14):
    """Колючий край (борода, усы, брови): зубцы вдоль кривой base, торчащие по out_dir (±1)."""
    c = spline(base, 12)
    L = [0.0]
    for i in range(1, len(c)):
        L.append(L[-1] + math.dist(c[i], c[i - 1]))
    r = random.Random(seed)
    pts = []
    for k in range(n + 1):
        s = L[-1] * k / n
        i = min(range(len(L)), key=lambda j: abs(L[j] - s))
        x, y = c[i]
        a, b = c[max(i - 1, 0)], c[min(i + 1, len(c) - 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        d = math.hypot(dx, dy) or 1
        nx, ny = -dy / d * out_dir, dx / d * out_dir
        pts.append((x, y))
        if k < n:
            s2 = L[-1] * (k + 0.5) / n
            j = min(range(len(L)), key=lambda q: abs(L[q] - s2))
            x2, y2 = c[j]
            dep = depth * r.uniform(0.5, 1.2)
            pts.append((x2 + nx * dep + r.uniform(-2, 2), y2 + ny * dep))
    return pts


def clip(cid, pts_or_shape):
    if isinstance(pts_or_shape, str):
        inner = pts_or_shape
    else:
        inner = f'<polygon points="{_fmt(spline(pts_or_shape, 6, closed=True))}"/>'
    return f'<clipPath id="{cid}">{inner}</clipPath>'


def svg(w, h, body, defs=''):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">'
            f'<defs>{defs}</defs>{body}</svg>')


def ellipse_pts(cx, cy, rx, ry, n=16, rot=0.0):
    out = []
    for k in range(n):
        a = 2 * math.pi * k / n
        x, y = rx * math.cos(a), ry * math.sin(a)
        out.append((cx + x * math.cos(rot) - y * math.sin(rot), cy + x * math.sin(rot) + y * math.cos(rot)))
    return out
