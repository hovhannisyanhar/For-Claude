"""Место действия: ночной порт, задняя дверь чужого склада.
Слои глубины (мир 1300×2200): небо → дальний план (краны) → стена склада → дверь → настил → передний план.
Свет ночью: освещённое — розово-лососевое, тень — кобальт, жёсткая диагональ между ними.
"""
import math
import random
from kit import INK, FINE, ink, fine, shape, flat, outline, ticks, dots, dash_rows, clip, svg, ellipse_pts
from cast import P

WW, WH = 1300, 2200
WALL_TOP, WALL_BOT = 560, 1500
DOOR = (770, 880, 1150, 1500)  # x0, y0, x1, y1


def sky():
    b = [flat([(0, 0), (WW, 0), (WW, WH), (0, WH)], '#2a3488')]
    b.append(flat([(0, 380), (WW, 300), (WW, WH), (0, WH)], '#3443a3'))
    b.append(flat([(0, 640), (WW, 560), (WW, WH), (0, WH)], '#4453b8'))
    # луна с мягким ореолом
    halo = ('<radialGradient id="halo"><stop offset="0" stop-color="#f6e6f0" stop-opacity="0.55"/>'
            '<stop offset="0.35" stop-color="#d9c8ef" stop-opacity="0.18"/>'
            '<stop offset="1" stop-color="#d9c8ef" stop-opacity="0"/></radialGradient>')
    b.append('<circle cx="300" cy="300" r="300" fill="url(#halo)"/>')
    moon = ellipse_pts(300, 300, 74, 74, 24)
    b.append(shape(moon, '#f7efe6', 700, jit=0.5))
    b.append(shape([(300, 230), (360, 260), (370, 330), (330, 372), (380, 320), (372, 262)], '#e7d6dd', 701, jit=0.5))
    b.append(dots(290, 300, 50, 50, 10, 702, 5, '#d8c4cf', 0.7))
    b.append(outline(moon, 2.4, 703, pieces=2, color=FINE))
    r = random.Random(704)
    for k in range(70):
        x, y = r.uniform(0, WW), r.uniform(0, 700)
        if math.hypot(x - 300, y - 300) < 160:
            continue
        b.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r.uniform(1.2, 3.2):.1f}" fill="#e9e0f6" '
                 f'fill-opacity="{r.uniform(0.4, 0.9):.2f}"/>')
    # тёмные плоские облака с розовой кромкой
    for k, (cx, cy, s) in enumerate(((820, 210, 1.0), (1150, 420, 0.8), (520, 520, 0.7))):
        cl = [(cx - 220 * s, cy + 30 * s), (cx - 160 * s, cy - 20 * s), (cx - 60 * s, cy - 50 * s),
              (cx + 40 * s, cy - 40 * s), (cx + 140 * s, cy - 60 * s), (cx + 230 * s, cy + 10 * s),
              (cx + 180 * s, cy + 50 * s), (cx - 100 * s, cy + 56 * s)]
        b.append(shape(cl, '#222a6c', 710 + k, jit=4))
        b.append(shape([(x, y - 8) for x, y in cl[1:6]] + [(cl[5][0] - 30, cl[5][1] + 6), (cl[1][0] + 20, cl[1][1] + 8)],
                       '#7f5c92', 715 + k, jit=2, extra=' fill-opacity="0.55"'))
    return svg(WW, WH, ''.join(b), halo)


def back():
    """Дальний план: портовые краны и крыши складов."""
    b = []
    # дальние крыши
    roof = [(0, 700), (180, 640), (380, 680), (380, 620), (560, 600), (760, 640), (760, 590), (980, 560),
            (1300, 610), (1300, 900), (0, 900)]
    b.append(flat(roof, '#26307a'))
    b.append(fine([(0, 700), (180, 640), (380, 680)], 3, 720, opacity=0.6))
    # окна-огоньки
    r = random.Random(721)
    for k in range(14):
        x, y = r.uniform(40, 1260), r.uniform(660, 760)
        b.append(flat([(x, y), (x + 14, y), (x + 14, y + 10), (x, y + 10)], P['gold'], ' fill-opacity="0.8"'))
    # краны
    for k, (x, h, sx) in enumerate(((140, 560, 1), (1080, 640, -1))):
        top = 700 - h
        leg = [(x - 30, 700), (x - 8, top), (x + 8, top), (x + 30, 700)]
        b.append(flat(leg, '#1b215c'))
        boom = [(x, top + 10), (x + sx * 420, top - 30), (x + sx * 420, top - 12), (x, top + 34)]
        b.append(flat(boom, '#1b215c'))
        for j in range(8):
            xx = x + sx * (30 + j * 50)
            b.append(fine([(xx, top + 18 - j * 5), (xx + sx * 25, top - 10 - j * 5)], 3, 730 + j + k * 10,
                          opacity=0.9))
        b.append(ink([(x + sx * 380, top - 20), (x + sx * 380, top + 160)], 2.2, 740 + k, '#1b215c'))
        b.append(flat([(x - 8, top), (x + 8, top), (x + 4, top + 200), (x - 4, top + 200)], '#e79a8d',
                      ' fill-opacity="0.55"'))
        b.append(f'<circle cx="{x}" cy="{top - 6}" r="6" fill="#ff5a48"/>')
    return svg(WW, WH, ''.join(b))


def wall():
    b = []
    w = [(0, WALL_TOP), (WW, WALL_TOP - 20), (WW, WALL_BOT), (0, WALL_BOT)]
    b.append(flat(w, '#4b5bc2'))
    cl = clip('wc', w)
    g = ['<g clip-path="url(#wc)">']
    # освещённая зона (фонарь над дверью) — розовая, края — жёсткие диагонали
    g.append(flat([(520, WALL_TOP), (1300, WALL_TOP), (1300, 1500), (380, 1500), (600, 1000)], P['lit']))
    g.append(flat([(700, WALL_TOP), (1300, WALL_TOP), (1300, 900), (820, 1100)], '#f6bcae', ' fill-opacity="0.6"'))
    # доски: швы и волокна
    for k in range(0, 24):
        x = k * 58
        g.append(ink([(x, WALL_TOP - 30), (x + 3, 1000), (x - 2, WALL_BOT + 10)], 3.0, 800 + k, INK, 0.75, wobble=1.2))
        g.append(ticks(x + 29, 1030, 22, 460, 10, 830 + k, 14, 1.6, angle=1.57, color=FINE, opacity=0.5))
    g.append(dots(650, 1030, 650, 470, 140, 860, 1.6, FINE, 0.4))
    # потёки и трещины
    g.append(fine([(210, 640), (220, 760), (214, 880)], 2.6, 861, opacity=0.6))
    g.append(fine([(470, 1300), (488, 1360), (476, 1430), (494, 1480)], 2.2, 862, opacity=0.6))
    # табличка «СКЛАД 7»
    sign = [(170, 760), (420, 750), (424, 850), (172, 858)]
    g.append(shape(sign, P['cream'], 863, jit=1, smooth=False))
    g.append(outline(sign, 3.6, 864, pieces=2, smooth=False))
    g.append(f'<text x="296" y="826" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" '
             f'font-size="58" fill="{P["red_d"]}" transform="rotate(-2 296 806)">СКЛАД 7</text>')
    g.append('</g>')
    b.append(''.join(g))
    # крыша-карниз и водосток
    eave = [(0, WALL_TOP - 40), (WW, WALL_TOP - 66), (WW, WALL_TOP - 10), (0, WALL_TOP + 16)]
    b.append(flat(eave, '#1e2563'))
    b.append(ink([(0, WALL_TOP + 16), (WW, WALL_TOP - 10)], 5, 870))
    b.append(ink([(60, WALL_TOP + 16), (64, WALL_BOT)], 9, 871, '#1e2563'))
    # фонарь над дверью
    lx, ly = 960, 790
    b.append(ink([(lx, ly - 70), (lx, ly - 30)], 5, 872))
    lamp = [(lx - 44, ly - 30), (lx + 44, ly - 30), (lx + 24, ly + 16), (lx - 24, ly + 16)]
    b.append(shape(lamp, '#1e2563', 873, smooth=False))
    b.append(shape([(lx - 22, ly + 14), (lx + 22, ly + 14), (lx, ly + 36)], '#fff2c4', 874, jit=0.6))
    b.append(outline(lamp, 3.6, 875, pieces=1, smooth=False))
    return svg(WW, WH, ''.join(b), cl)


LAMP = (960, 830)


def door(open_amt=0.0):
    x0, y0, x1, y1 = DOOR
    b = []
    fr = [(x0 - 26, y0 - 26), (x1 + 26, y0 - 26), (x1 + 26, y1), (x0 - 26, y1)]
    b.append(flat(fr, P['gold']))
    b.append(flat([(x1 - 10, y0 - 26), (x1 + 26, y0 - 26), (x1 + 26, y1), (x1 - 10, y1)], P['gold_d']))
    b.append(outline(fr, 4, 900, pieces=3, smooth=False))
    inner = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
    b.append(flat(inner, '#0e0a1c'))
    mid = (x0 + x1) / 2
    for side, (a, c) in enumerate(((x0, mid), (mid, x1))):
        pl = [(a + 4, y0 + 4), (c - 4, y0 + 4), (c - 4, y1), (a + 4, y1)]
        b.append(flat(pl, '#22285f'))
        for k in range(1, 4):
            x = a + (c - a) * k / 4
            b.append(ink([(x, y0 + 8), (x + 2, y1 - 4)], 3, 910 + k + side * 5, INK, 0.8))
        b.append(ticks((a + c) / 2, (y0 + y1) / 2, (c - a) / 2 - 10, (y1 - y0) / 2 - 20, 26, 920 + side, 16, 1.6,
                       angle=1.57, color=P['blue_l'], opacity=0.4))
        # Z-распорка
        b.append(flat([(a + 10, y0 + 120), (c - 10, y0 + 120), (c - 10, y0 + 170), (a + 10, y0 + 170)], '#2d3474'))
        b.append(flat([(a + 10, y1 - 160), (c - 10, y1 - 160), (c - 10, y1 - 110), (a + 10, y1 - 110)], '#2d3474'))
        b.append(flat([(a + 10, y1 - 140), (c - 30, y0 + 150), (c - 10, y0 + 170), (a + 30, y1 - 120)], '#2d3474'))
        b.append(outline(pl, 3.6, 930 + side, pieces=2, smooth=False))
    # розовый свет фонаря на двери: верхняя часть, жёсткий край
    b.append(flat([(x0, y0), (x1, y0), (x1, y0 + 260), (x0, y0 + 420)], P['lit'], ' fill-opacity="0.2"'))
    # засов и замок с бликом
    b.append(flat([(mid - 90, 1180), (mid + 90, 1180), (mid + 90, 1206), (mid - 90, 1206)], '#5a5e8a'))
    b.append(outline([(mid - 90, 1180), (mid + 90, 1180), (mid + 90, 1206), (mid - 90, 1206)], 3, 940, pieces=1, smooth=False))
    lock = [(mid - 22, 1196), (mid + 22, 1196), (mid + 24, 1250), (mid - 24, 1250)]
    b.append(shape(lock, P['gold'], 941, jit=0.5, smooth=False))
    b.append(outline(lock, 3, 942, pieces=1, smooth=False))
    b.append(sparkle(mid - 8, 1206, 16))
    return svg(WW, WH, ''.join(b))


def sparkle(x, y, r):
    pts = []
    for k in range(8):
        a = k * math.pi / 4
        rr = r if k % 2 == 0 else r * 0.22
        pts.append((x + math.cos(a) * rr, y + math.sin(a) * rr))
    return flat(pts, '#fffbe8')


def ground():
    b = []
    g = [(0, WALL_BOT), (WW, WALL_BOT), (WW, WH), (0, WH)]
    b.append(flat(g, '#3c49a8'))
    # пятно света от фонаря на настиле
    b.append(flat([(560, WALL_BOT), (1250, WALL_BOT), (1300, 1820), (420, 1900)], P['lit'], ' fill-opacity="0.85"'))
    # доски настила (перспектива к горизонту)
    for k in range(-8, 18):
        xb = 650 + k * 120
        xt = 650 + k * 70
        b.append(ink([(xt, WALL_BOT), (xb, WH)], 3.0, 950 + k, INK, 0.7))
    for k, y in enumerate((1560, 1650, 1780, 1950)):
        b.append(fine([(0, y), (WW, y + 6)], 2.4, 980 + k, opacity=0.6))
    b.append(ticks(650, 1850, 640, 340, 120, 990, 12, 1.6, angle=0.2, color=FINE, opacity=0.5))
    # тень от стены
    b.append(flat([(0, WALL_BOT), (WW, WALL_BOT), (WW, WALL_BOT + 22), (0, WALL_BOT + 30)], '#232b74',
                  ' fill-opacity="0.8"'))
    return svg(WW, WH, ''.join(b))


def fg():
    """Передний план (будет размыт): кнехт с канатом и ящик."""
    b = []
    bol = [(40, 1880), (240, 1880), (250, 2200), (30, 2200)]
    b.append(shape(bol, '#232a6e', 1000, smooth=False))
    b.append(shape([(20, 1840), (260, 1840), (270, 1900), (10, 1900)], '#2d3684', 1001, smooth=False))
    b.append(flat([(30, 1850), (110, 1850), (90, 2200), (36, 2200)], P['lit'], ' fill-opacity="0.6"'))
    b.append(outline(bol, 5, 1002, smooth=False))
    for k in range(5):
        y = 1930 + k * 34
        b.append(ink([(10, y), (140, y + 14), (270, y)], 14, 1003 + k, P['gold_d']))
        b.append(ink([(10, y), (140, y + 14), (270, y)], 3, 1010 + k))
    crate = [(1020, 1880), (1300, 1860), (1300, 2200), (1010, 2200)]
    b.append(shape(crate, '#3a2f5c', 1020, smooth=False))
    b.append(ink([(1020, 1950), (1300, 1930)], 4, 1021))
    b.append(ink([(1020, 1880), (1300, 2200)], 4, 1022))
    b.append(outline(crate, 5, 1023, smooth=False))
    return svg(WW, WH, ''.join(b))


# ------------------------------------------------------------ вид изнутри склада наружу (для крупных планов)
def port_bg():
    """Что за спиной героя: небо с луной, вода, огни, причал."""
    b = [flat([(0, 0), (WW, 0), (WW, WH), (0, WH)], '#2a3488')]
    b.append(flat([(0, 500), (WW, 460), (WW, WH), (0, WH)], '#3443a3'))
    b.append('<circle cx="980" cy="420" r="320" fill="url(#halo)"/>')
    b.append(shape(ellipse_pts(980, 420, 90, 90, 24), '#f7efe6', 1100, jit=0.5))
    # вода
    b.append(flat([(0, 1000), (WW, 990), (WW, WH), (0, WH)], '#1f2870'))
    r = random.Random(1101)
    for k in range(40):
        x, y = r.uniform(0, WW), r.uniform(1010, 1500)
        l = r.uniform(30, 90)
        col = '#f0b6c4' if abs(x - 980) < 200 else '#5d6cd0'
        b.append(flat([(x, y), (x + l, y - 2), (x + l, y + 4), (x, y + 6)], col, ' fill-opacity="0.8"'))
    # силуэты кранов и катеров
    b.append(flat([(100, 1000), (100, 560), (130, 560), (130, 1000)], '#1b215c'))
    b.append(flat([(100, 570), (620, 520), (620, 546), (100, 600)], '#1b215c'))
    b.append(flat([(380, 990), (700, 990), (660, 940), (420, 940)], '#1b215c'))
    b.append(flat([(460, 940), (600, 940), (600, 880), (480, 880)], '#1b215c'))
    for k in range(10):
        x = r.uniform(0, WW)
        b.append(f'<circle cx="{x:.0f}" cy="{r.uniform(960, 995):.0f}" r="5" fill="{P["gold"]}"/>')
    # настил причала
    b.append(flat([(0, 1500), (WW, 1500), (WW, WH), (0, WH)], '#3c49a8'))
    b.append(flat([(0, 1500), (500, 1500), (300, WH), (0, WH)], P['lit'], ' fill-opacity="0.7"'))
    halo = ('<radialGradient id="halo"><stop offset="0" stop-color="#f6e6f0" stop-opacity="0.55"/>'
            '<stop offset="0.35" stop-color="#d9c8ef" stop-opacity="0.18"/>'
            '<stop offset="1" stop-color="#d9c8ef" stop-opacity="0"/></radialGradient>')
    return svg(WW, WH, ''.join(b), halo)


def doorframe_fg():
    """Передний план S3: проём выбитой двери изнутри — косяки и щепки по краям кадра (мир 1300×2200)."""
    b = []
    for sx, x in ((-1, 0), (1, WW)):
        jamb = [(x, 0), (x - sx * 200, 0), (x - sx * 170, WH), (x, WH)]
        b.append(flat(jamb, '#120d22'))
        b.append(flat([(x - sx * 200, 0), (x - sx * 230, 0), (x - sx * 200, WH), (x - sx * 170, WH)], P['gold']))
        b.append(ink([(x - sx * 230, 0), (x - sx * 200, WH)], 5, 1200 + sx))
        # сломанные доски створки
        r = random.Random(1210 + sx)
        for k in range(4):
            y = 300 + k * 420 + r.uniform(-60, 60)
            l = r.uniform(120, 240)
            pl = [(x - sx * 200, y), (x - sx * (200 + l), y + 20), (x - sx * (190 + l * 0.7), y + 48),
                  (x - sx * (200 + l * 0.85), y + 70), (x - sx * 200, y + 96)]
            b.append(shape(pl, '#3a4596', 1220 + k + sx * 10, jit=2))
            b.append(flat([(x - sx * 200, y + 4), (x - sx * (200 + l * 0.9), y + 22), (x - sx * (200 + l * 0.5), y + 30), (x - sx * 200, y + 30)], P['lit'], ' fill-opacity="0.8"'))
            b.append(outline(pl, 4, 1230 + k + sx * 10, pieces=2, closed=True))
    return svg(WW, WH, ''.join(b))


def splinter(seed):
    r = random.Random(seed)
    l = r.uniform(40, 90)
    pts = [(0, 0), (l, -6), (l * 1.1, 2), (l * 0.4, 8), (0, 6)]
    return svg(120, 40, f'<g transform="translate(6 20)">{shape(pts, "#c98f7e", seed, jit=1)}'
                        f'{outline(pts, 2.6, seed + 1, pieces=1)}</g>')
