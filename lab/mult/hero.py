"""Современный герой: «Марк», ~40 лет.
Примета: короткая стрижка с фейдом, густая чёрная квадратная борода, шрам через правую бровь.
Голова собирается из тех же деталей, что face.py (глаза, нос, рот, мех), но со своим силуэтом и волосами.
"""
import math
import random
import face
from face import C, LINE, FW, FH, poly, smooth, line, contour, fur, eye, nose, mouth, _fmt, EXPR, BASE
from kit import spline

HP = dict(
    hair='#211b29', hair_d='#0e0a13', hair_m='#3b3348', hair_l='#7d7299', hair_rim='#e79a7c',
)
BEARD_TONES = [(HP['hair_d'], 0.3, 0.95), (HP['hair_m'], 0.42, 0.95), (HP['hair_l'], 0.28, 0.9)]
HAIR_EDGE = [HP['hair_d'], HP['hair_m'], HP['hair']]


def fur2(mass, flow, seed, base, count, length, width, edge, tones=BEARD_TONES, edge_cols=HAIR_EDGE, rim=None):
    """fur() с тёмной палитрой + светлые пряди контрового света по левому краю."""
    saved = (C['hair_l'], C['hair_m'], C['hair'])
    C['hair_l'], C['hair_m'], C['hair'] = edge_cols[0], edge_cols[1], edge_cols[2]
    s = fur(mass, flow, seed, count=count, length=length, tones=tones, width=width, edge=edge, base=base)
    C['hair_l'], C['hair_m'], C['hair'] = saved
    if rim:
        r = random.Random(seed + 9)
        c = spline(mass, 8, closed=True)
        left = [p for p in c if p[0] < rim]
        for k in range(min(60, len(left))):
            x, y = r.choice(left)
            a = flow(x, y) + r.uniform(-0.3, 0.3)
            L = r.uniform(*length) * 0.7
            s += line([(x - math.cos(a) * L * 0.3, y - math.sin(a) * L * 0.3), (x + math.cos(a) * L * 0.7, y + math.sin(a) * L * 0.7)],
                      r.uniform(1.4, 2.2), r.randrange(1 << 30), HP['hair_rim'], 0.85, taper=0.5, tip=0.05, n=3)
    return s


def head(name='anger'):
    e = dict(BASE)
    e.update(EXPR[name])
    jaw = e['jaw']

    def J(y):
        if y <= 740:
            return y
        return y + jaw * min(1.0, (y - 740) / 60)

    defs = ['<filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="16"/></filter>']
    b = []
    # ---------------- шея: мощная, короткая
    neck = [(318, 780), (682, 780), (740, 1150), (260, 1150)]
    b.append(poly(neck, C['skin_sh']))
    b.append(poly([(318, 780), (430, 780), (400, 1150), (260, 1150)], C['skin']))
    b.append(line([(318, 820), (282, 1150)], 3.6, 11))
    b.append(line([(682, 820), (718, 1150)], 3.6, 12))
    b.append(line([(430, 960), (460, 1150)], 2.4, 14, op=0.7))
    b.append(line([(570, 960), (548, 1150)], 2.4, 15, op=0.7))
    # ---------------- уши
    for sx in (-1, 1):
        ex = 500 + sx * 266
        ear = [(ex, 462), (ex + sx * 24, 446), (ex + sx * 46, 468), (ex + sx * 50, 518), (ex + sx * 36, 568),
               (ex + sx * 12, 592), (ex - sx * 4, 566)]
        b.append(smooth(ear, C['skin'] if sx < 0 else C['skin_sh']))
        b.append(smooth([(ex + sx * 10, 486), (ex + sx * 34, 478), (ex + sx * 44, 524), (ex + sx * 30, 580),
                         (ex + sx * 14, 554)], C['skin_sh'] if sx < 0 else C['skin_sh2']))
        b.append(contour(ear, 3.6, 20 + sx, pieces=2))
        b.append(line([(ex + sx * 14, 494), (ex + sx * 38, 506), (ex + sx * 36, 554), (ex + sx * 22, 584)], 2.4,
                      22 + sx, op=0.85))
    # ---------------- силуэт: молодая квадратная челюсть
    raw = [(500, 200), (618, 212), (704, 262), (752, 340), (766, 430), (774, 510), (782, 570), (768, 630),
           (750, 700), (752, 770), (744, 830), (706, 888), (630, 936), (560, 958), (500, 964), (440, 958),
           (370, 936), (294, 888), (256, 830), (248, 770), (250, 700), (232, 630), (218, 570), (226, 510),
           (234, 430), (248, 340), (296, 262), (382, 212)]
    skull = [(x, J(y)) for x, y in raw]
    sk = spline(skull, 8, closed=True)
    defs.append(f'<clipPath id="skc"><polygon points="{_fmt(sk)}"/></clipPath>')
    b.append(f'<g filter="url(#glow)" opacity="0.85"><polygon points="{_fmt([(x - 10, y) for x, y in sk if x < 520])}"'
             f' fill="{C["rim"]}"/></g>')
    b.append(poly(sk, C['skin']))
    g = ['<g clip-path="url(#skc)">']
    g.append(smooth([(680, 190), (820, 190), (820, 1000), (520, 1000), (540, J(930)), (596, J(860)), (612, 790),
                     (590, 720), (566, 680), (548, 640), (560, 590), (604, 548), (630, 500), (650, 430), (668, 340)],
                    C['skin_sh'], n=6))
    g.append(poly([(0, 0), (1000, 0), (1000, 1150), (0, 1150)], '#3a3f8a', ' fill-opacity="0.10"'))
    for sx in (-1, 1):
        cx = 500 + sx * 98
        g.append(smooth([(cx - 70, 474 + e['brow_y'] * 0.5), (cx, 462 + e['brow_y'] * 0.5), (cx + 72, 478 + e['brow_y'] * 0.5),
                         (cx + 66, 516), (cx, 506), (cx - 64, 514)],
                        C['skin_sh'] if sx < 0 else C['skin_sh2'], extra=' opacity="0.95"'))
        g.append(smooth([(500 + sx * 270, 590), (500 + sx * 236, 630), (500 + sx * 160, 700), (500 + sx * 200, 720),
                         (500 + sx * 262, 690), (500 + sx * 280, 640)],
                        C['skin_sh'] if sx < 0 else C['skin_sh2'], n=6, extra=' opacity="%s"' % ('0.7' if sx < 0 else '1')))
    g.append(smooth([(452, 470 + e['brow_y'] * 0.5), (548, 470 + e['brow_y'] * 0.5), (530, 500), (470, 500)], C['skin_sh'],
                    extra=' opacity="0.8"'))
    g.append(line([(300, 556), (330, 544), (370, 548)], 10, 33, C['skin_hi'], 0.75, taper=0.45))
    g.append(line([(340, 400), (400, 390), (440, 396)], 8, 34, C['skin_hi'], 0.55, taper=0.45))
    g.append(line([(262, 360), (236, 460), (222, 570), (238, 640), (252, 720)], 9, 30, C['rim'], 0.9, taper=0.3))
    # тень от волос на лбу у линии роста
    g.append(smooth([(262, 410), (380, 340), (500, 334), (620, 340), (738, 410), (700, 400), (500, 360), (300, 400)],
                    C['skin_sh'], extra=' opacity="0.6"'))
    g.append('</g>')
    b += g
    b.append(contour(skull, 4.4, 40, pieces=4))
    # гнев — складки над переносицей; одна морщина лба
    if e['brow_in'] > 15:
        b.append(line([(486, 446), (480, 470), (484, 492)], 3.0, 55))
        b.append(line([(514, 446), (520, 470), (516, 492)], 3.0, 56))
    b.append(line([(400, 412 + e['brow_y'] * 0.4), (500, 404 + e['brow_y'] * 0.4), (600, 412 + e['brow_y'] * 0.4)],
                  2.0, 50, op=0.45))
    # ---------------- волосы: короткая стрижка, фейд по бокам
    b.append(hair())
    # ---------------- глаза
    for sx in (-1, 1):
        b.append(eye(500 + sx * 98, 512, sx, e))
    # ---------------- нос, складки
    b.append(nose(e))
    fl = e['flare']
    b.append(line([(430 - fl * 6, 630), (412, 664), (400, 700)], 3.6, 60))
    b.append(line([(570 + fl * 6, 630), (588, 664), (600, 700)], 3.6, 61))
    # ---------------- борода
    b.append(beard(e, J))
    # ---------------- рот поверх бороды, потом усы
    b.append(mouth(e, J))
    b.append(stache(e))
    # ---------------- брови (тёмный мех) + шрам
    for sx in (-1, 1):
        b.append(brow(500 + sx * 100, 470, sx, e))
    b.append(scar(e))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{FW}" height="{FH}" viewBox="0 0 {FW} {FH}">'
            f'<defs>{"".join(defs)}</defs><g transform="translate(500 0) scale(0.88 1) translate(-500 0)">{"".join(b)}</g></svg>')


def hair():
    # масса: купол + линия роста волос спереди (лёгкие залысины)
    mass = [(232, 450), (236, 360), (270, 278), (330, 222), (420, 190), (500, 184), (590, 190), (676, 222),
            (734, 278), (766, 360), (770, 450), (742, 420), (706, 376), (630, 338), (560, 326), (500, 330),
            (440, 326), (370, 338), (296, 376), (258, 420)]

    def flow(x, y):
        return math.atan2(-1.0, (x - 500) / 260)
    out = fur2(mass, flow, 700, HP['hair'], count=900, length=(10, 22), width=(1.4, 2.4), edge=160, rim=330)
    # фейд: на висках редкие короткие штрихи по коже
    r = random.Random(710)
    for sx in (-1, 1):
        for k in range(110):
            x = 500 + sx * r.uniform(236, 266)
            y = r.uniform(430, 560)
            if r.random() > 1.2 - (y - 430) / 130:
                continue
            out += line([(x, y), (x + sx * 2, y - r.uniform(5, 9))], 1.4, r.randrange(1 << 30), HP['hair_m'], 0.7, n=2,
                        taper=0.5)
    return out


def beard(e, J):
    pts = [(240, 540), (242, 620), (250, 700), (262, 770), (290, 840), (350, 904), (430, 950), (500, 962), (570, 950),
           (650, 904), (710, 840), (738, 770), (750, 700), (758, 620), (760, 540), (744, 556), (724, 620), (680, 668),
           (612, 690), (560, 676), (500, 680), (440, 676), (388, 690), (320, 668), (276, 620), (256, 556)]
    mass = [(x, J(y)) for x, y in pts]

    def flow(x, y):
        # вниз и чуть к центру подбородка; на бакенбардах — вертикально
        t = (500 - x) / 260
        return math.atan2(1.0, t * 0.55)
    s = fur2(mass, flow, 720, HP['hair'], count=1100, length=(16, 30), width=(1.4, 2.4), edge=220, rim=330)
    # объём: светлые пряди на освещённой стороне (слева-сверху), тёмная масса в тени справа
    r = random.Random(725)
    c = spline(mass, 8, closed=True)
    from face import fur as _f
    lit = [(x, y) for x, y in c]
    for k in range(320):
        x, y = r.uniform(250, 520), J(r.uniform(640, 930))
        if not _inside(c, x, y):
            continue
        a = flow(x, y) + r.uniform(-0.2, 0.2)
        L = r.uniform(20, 36)
        col = '#b3a7d2' if r.random() < 0.6 else '#d9d0ee'
        s += line([(x, y), (x + math.cos(a) * L, y + math.sin(a) * L)], r.uniform(1.2, 2.0), r.randrange(1 << 30), col,
                  0.85, taper=0.5, tip=0.05, n=3)
    shade = [(540, J(700)), (720, J(640)), (750, J(780)), (700, J(900)), (580, J(960)), (560, J(860))]
    s += smooth(shade, HP['hair_d'], extra=' fill-opacity="0.45"')
    return s


def _inside(c, x, y):
    n = False
    j = len(c) - 1
    for i in range(len(c)):
        if (c[i][1] > y) != (c[j][1] > y) and x < (c[j][0] - c[i][0]) * (y - c[i][1]) / (c[j][1] - c[i][1]) + c[i][0]:
            n = not n
        j = i
    return n


def stache(e):
    lift = (e['jaw'] * 0.12 if e['mouth'] == 'open' else 0) + e['sneer'] * 6
    mass = [(430, 672 - lift), (500, 666 - lift), (570, 672 - lift), (614, 700 - lift * 0.6), (624, 742 - lift * 0.3),
            (594, 748 - lift * 0.4), (546, 736 - lift), (500, 740 - lift), (454, 736 - lift), (406, 748 - lift * 0.4),
            (376, 742 - lift * 0.3), (386, 700 - lift * 0.6)]

    def flow(x, y):
        t = (x - 500) / 120
        return math.atan2(1.0, t * 0.8)
    return fur2(mass, flow, 730, HP['hair'], count=360, length=(16, 30), width=(1.4, 2.3), edge=70, rim=420)


def brow(cx, cy, sx, e):
    yi = cy + e['brow_y'] + e['brow_in']
    yo = cy + e['brow_y'] + e['brow_out']
    xi, xo = cx - sx * 62, cx + sx * 68
    mid = (cx + sx * 4, (yi + yo) / 2 - 16)
    mass = [(xi, yi - 14), mid, (xo, yo - 4), (xo, yo + 6), (cx, (yi + yo) / 2 + 8), (xi, yi + 14)]

    def flow(x, y):
        return math.atan2(-0.3, sx)
    return fur2(mass, flow, 740 + sx, HP['hair'], count=170, length=(14, 26), width=(1.6, 2.6), edge=40)


def scar(e):
    # шрам через правую бровь (зрителю — справа): светлая полоска с тёмной кромкой
    y = 452 + e['brow_y'] * 0.5 + e['brow_in'] * 0.5
    pts = [(612, y - 26), (622, y + 6), (630, y + 34)]
    return (line(pts, 9, 760, '#e9b49c', 1.0, taper=0.4) + line([(p[0] + 4, p[1]) for p in pts], 2.0, 761, LINE, 0.7))
