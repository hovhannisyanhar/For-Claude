"""Лаборатория лица v2: голова из анатомических плоскостей + мех из сотен штрихов.

Холст 1000×1150, шея (точка крепления) — (500, 1080). Анфас.
Свет: ключевой слева-сверху; справа — плоскость тени; по левому краю — тёплое контровое свечение.
"""
import math
import random
from kit import spline, ink_poly, Noise, jitter, densify, ellipse_pts

LINE = '#1a1424'          # почти чёрный с синевой (как у референса)
FW, FH, FPIV = 1000, 1150, (500, 1080)

C = dict(
    skin='#f39a72', skin_sh='#c86f5c', skin_sh2='#b25e52', skin_hi='#ffc29a', skin_plane='#d9a383',
    rim='#ffb27a', lip='#b8584c',
    white='#ece4ec', iris='#2d3f86', iris_d='#1a2558',
    hair='#7e7a9a', hair_l='#f1eef8', hair_m='#aeaac6', hair_d='#36324b',
    cap='#3a2b3e', cap_d='#271d2c', cap_l='#5a4660', mouth='#3b0f14', tongue='#c8564d', teeth='#f1e6d6',
)


def _fmt(pts):
    return ' '.join(f'{x:.1f},{y:.1f}' for x, y in pts)


def poly(pts, fill, extra=''):
    return f'<polygon points="{_fmt(pts)}" fill="{fill}"{extra}/>'


def smooth(pts, fill, n=8, extra=''):
    return poly(spline(pts, n, closed=True), fill, extra)


def line(pts, w=3.4, seed=0, color=LINE, op=1.0, taper=0.3, tip=0.1, wobble=0.35, press=0.25, n=8):
    p = ink_poly(pts, w, seed, taper=taper, tip=tip, wobble=wobble, press=press, n=n)
    if not p:
        return ''
    o = f' fill-opacity="{op:.2f}"' if op < 1 else ''
    return f'<polygon points="{_fmt(p)}" fill="{color}"{o}/>'


def contour(pts, w=4.0, seed=0, closed=True, pieces=3, color=LINE):
    """Контур формы несколькими мазками с перекрытием и острыми концами."""
    c = spline(pts, 8, closed=closed)
    if closed:
        c = c + c[:len(c) // 14]
    m = len(c)
    r = random.Random(seed)
    out = []
    for k in range(pieces):
        a = int(k * m / pieces - r.uniform(0, m * 0.02))
        b = int((k + 1) * m / pieces + r.uniform(m * 0.02, m * 0.05))
        seg = c[max(a, 0):min(b, m)]
        if len(seg) > 3:
            out.append(line(seg[::2], w, seed * 7 + k, color, taper=0.12, n=4))
    return ''.join(out)


# ----------------------------------------------------------------------------- мех
def fur(mass, flow, seed, count=260, length=(22, 52), tones=None, width=(2.0, 3.6), edge=70, clip_id=None,
        root_bias=0.0, base=None):
    """Мех/волосы: заливка массы + сотни коротких штрихов по полю направлений.

    mass  — замкнутый контур массы; flow(x, y) -> угол (рад) направления пряди в точке.
    tones — [(цвет, доля, прозрачность)] от тёмных к светлым; edge — сколько прядей торчит за край.
    """
    tones = tones or [(C['hair_d'], 0.3, 0.9), (C['hair_m'], 0.25, 0.95), (C['hair_l'], 0.45, 0.95)]
    r = random.Random(seed)
    c = spline(mass, 8, closed=True)
    xs, ys = [p[0] for p in c], [p[1] for p in c]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)

    def inside(x, y):
        n = False
        j = len(c) - 1
        for i in range(len(c)):
            if (c[i][1] > y) != (c[j][1] > y) and x < (c[j][0] - c[i][0]) * (y - c[i][1]) / (c[j][1] - c[i][1]) + c[i][0]:
                n = not n
            j = i
        return n

    out = [poly(c, base or C['hair_m'])]
    strands = []
    # внутренние пряди: тёмные первыми (лежат ниже), светлые сверху
    for col, share, op in tones:
        k = int(count * share)
        made = 0
        tries = 0
        while made < k and tries < k * 30:
            tries += 1
            x, y = r.uniform(x0, x1), r.uniform(y0, y1)
            if root_bias and r.random() < root_bias:
                y = y0 + (y - y0) * 0.5
            if not inside(x, y):
                continue
            a = flow(x, y) + r.uniform(-0.18, 0.18)
            L = r.uniform(*length)
            bend = r.uniform(-0.25, 0.25)
            pts = [(x, y)]
            for s in range(1, 4):
                aa = a + bend * s / 3
                px, py = pts[-1]
                pts.append((px + math.cos(aa) * L / 3, py + math.sin(aa) * L / 3))
            strands.append(line(pts, r.uniform(*width), r.randrange(1 << 30), col, op, taper=0.45, tip=0.05,
                                wobble=0.2, n=3))
            made += 1
    out += strands
    # пряди на краю: корень внутри, кончик за силуэтом (рваный колючий край)
    m = len(c)
    for k in range(edge):
        i = r.randrange(m)
        x, y = c[i]
        a = flow(x, y) + r.uniform(-0.3, 0.3)
        L = r.uniform(*length) * 0.8
        sx, sy = x - math.cos(a) * L * 0.45, y - math.sin(a) * L * 0.45
        col = r.choice([C['hair_l'], C['hair_m'], C['hair']])
        out.append(line([(sx, sy), (x + math.cos(a) * L * 0.55, y + math.sin(a) * L * 0.55)], r.uniform(1.8, 3.0),
                        r.randrange(1 << 30), col, 1.0, taper=0.5, tip=0.04, wobble=0.15, n=3))
    # тонкий тёмный контур только местами (где масса лежит на коже)
    return ''.join(out)


# ----------------------------------------------------------------------------- выражения
BASE = dict(brow_in=0.0, brow_out=0.0, brow_y=0.0, lid=0.18, low_lid=0.0, eye_scale=1.0, iris_r=17, pupil=7,
            look=(0, 0), mouth='closed', jaw=0.0, flare=0.0, grimace=0.0, sneer=0.0)
EXPR = {
    'neutral': dict(),
    'anger': dict(brow_in=34, brow_out=-6, lid=0.55, low_lid=0.35, flare=1.0, grimace=1.0, iris_r=15, pupil=5),
    'anger_blink': dict(brow_in=34, brow_out=-6, lid=1.0, flare=1.0, grimace=1.0),
    'shout': dict(brow_in=38, brow_out=-10, lid=0.5, low_lid=0.35, flare=1.2, mouth='open', jaw=70, iris_r=14,
                  pupil=4, sneer=1.0),
    'shock': dict(brow_in=-26, brow_out=-30, brow_y=-34, lid=0.0, eye_scale=1.35, iris_r=9, pupil=3,
                  mouth='open', jaw=110),
    'shock_blink': dict(brow_in=-26, brow_out=-30, brow_y=-34, lid=1.0, mouth='open', jaw=100),
}


def head(name='anger'):
    e = dict(BASE)
    e.update(EXPR[name])
    jaw = e['jaw']

    def J(y):  # опускание челюсти: всё ниже рта уходит вниз
        if y <= 740:
            return y
        return y + jaw * min(1.0, (y - 740) / 60)

    defs = []
    b = []
    # ---------------- шея (за головой)
    neck = [(330, 760), (670, 760), (720, 1100), (280, 1100)]
    b.append(poly(neck, C['skin_sh']))
    b.append(poly([(330, 760), (420, 760), (380, 1100), (280, 1100)], C['skin']))
    b.append(line([(330, 800), (300, 1100)], 3.6, 11))
    b.append(line([(420, 940), (450, 1100)], 2.4, 14, op=0.7))
    b.append(line([(580, 940), (556, 1100)], 2.4, 15, op=0.7))
    b.append(line([(670, 800), (700, 1100)], 3.6, 12))
    b.append(line([(470, J(930)), (480, 1000), (474, 1080)], 2.2, 13, op=0.7))  # кадык/мышца
    # ---------------- уши
    for sx in (-1, 1):
        ex = 500 + sx * 268
        ear = [(ex, 468), (ex + sx * 24, 452), (ex + sx * 46, 474), (ex + sx * 50, 524), (ex + sx * 36, 574),
               (ex + sx * 12, 598), (ex - sx * 4, 572)]
        b.append(smooth(ear, C['skin'] if sx < 0 else C['skin_sh']))
        b.append(smooth([(ex + sx * 10, 492), (ex + sx * 34, 484), (ex + sx * 44, 530), (ex + sx * 30, 586),
                         (ex + sx * 14, 560)], C['skin_sh'] if sx < 0 else C['skin_sh2']))
        b.append(contour(ear, 3.6, 20 + sx, pieces=2))
        b.append(line([(ex + sx * 14, 500), (ex + sx * 38, 512), (ex + sx * 36, 560), (ex + sx * 22, 590)], 2.4,
                      22 + sx, op=0.85))
    # ---------------- силуэт головы (длинная, тяжёлая челюсть, брыли)
    raw = [(500, 236), (612, 248), (696, 296), (742, 370), (752, 450), (770, 520), (782, 572), (766, 628),
           (742, 690), (746, 760), (760, 820), (736, 868), (668, 912), (572, 944), (500, 952), (428, 944),
           (334, 914), (264, 870), (240, 822), (252, 760), (256, 690), (232, 628), (218, 572), (230, 520),
           (248, 450), (258, 370), (304, 296), (388, 248)]
    skull = [(x, J(y)) for x, y in raw]
    sk = spline(skull, 8, closed=True)
    defs.append(f'<clipPath id="skc"><polygon points="{_fmt(sk)}"/></clipPath>')
    defs.append('<filter id="glow" x="-20%" y="-20%" width="140%" height="140%">'
                '<feGaussianBlur stdDeviation="16"/></filter>')
    defs.append('<filter id="soft" x="-20%" y="-20%" width="140%" height="140%">'
                '<feGaussianBlur stdDeviation="5"/></filter>')
    # контровое свечение по левому краю (за головой)
    b.append(f'<g filter="url(#glow)" opacity="0.85"><polygon points="{_fmt([(x - 10, y) for x, y in sk if x < 520])}"'
             f' fill="{C["rim"]}"/></g>')
    b.append(poly(sk, C['skin']))
    g = ['<g clip-path="url(#skc)">']
    # вторая плоскость: виски/верх лба приглушённые
    # тень справа: висок → под скулой → бок челюсти (форма идёт по черепу)
    g.append(smooth([(600, 230), (820, 230), (820, 1000), (520, 1000), (540, J(930)), (596, J(860)), (612, 790),
                     (590, 720), (566, 680), (548, 640), (560, 590), (604, 548), (624, 500), (612, 430), (598, 340)],
                    C['skin_sh'], n=6))
    # кожа в целом приглушить (ночь): лёгкая вуаль кобальта
    g.append(poly([(0, 0), (1000, 0), (1000, 1150), (0, 1150)], '#3a3f8a', ' fill-opacity="0.10"'))
    # глубокая тень — впадина под скулой справа и под челюстью
    g.append(smooth([(640, 650), (700, 640), (712, 720), (690, J(800)), (660, 760)], C['skin_sh2']))
    # левая сторона: мягкая плоскость под скулой
    # глазницы: тень под надбровной дугой
    for sx in (-1, 1):
        cx = 500 + sx * 98
        g.append(smooth([(cx - 70, 474 + e['brow_y'] * 0.5), (cx, 462 + e['brow_y'] * 0.5), (cx + 72, 478 + e['brow_y'] * 0.5),
                         (cx + 66, 516), (cx, 506), (cx - 64, 514)],
                        C['skin_sh'] if sx < 0 else C['skin_sh2'], extra=' opacity="0.95"'))
    for sx in (-1, 1):
        g.append(smooth([(500 + sx * 270, 600), (500 + sx * 236, 640), (500 + sx * 150, 742), (500 + sx * 140, 800),
                         (500 + sx * 200, 790), (500 + sx * 262, J(740)), (500 + sx * 280, 660)],
                        C['skin_sh'] if sx < 0 else C['skin_sh2'], n=6, extra=' opacity="%s"' % ('0.75' if sx < 0 else '1')))
    g.append(smooth([(452, 470 + e['brow_y'] * 0.5), (548, 470 + e['brow_y'] * 0.5), (530, 500), (470, 500)], C['skin_sh'], extra=' opacity="0.8"'))
    # тень под носом и под губой
    g.append(smooth([(450, 668), (550, 668), (530, 700), (470, 700)], C['skin_sh']))
    # подбородок: блик на левой стороне, тень снизу
    # блики: лоб слева, скула слева
    g.append(line([(300, 560), (330, 548), (370, 552)], 10, 33, C['skin_hi'], 0.75, taper=0.45))
    g.append(line([(330, 444), (390, 436), (430, 442)], 8, 34, C['skin_hi'], 0.6, taper=0.45))
    # тонкая светлая кромка по левому краю (контровой свет внутри силуэта)
    g.append(line([(262, 380), (238, 470), (222, 570), (238, 640), (256, 720), (246, 800), (268, 860)], 9, 30, C['rim'], 0.9, taper=0.3))
    # щетина: точки на челюсти и подбородке
    r = random.Random(31)
    for _ in range(260):
        x, y = r.uniform(280, 720), r.uniform(700, 930)
        if y < 760 and 380 < x < 620:
            continue
        yy = J(y)
        g.append(f'<circle cx="{x:.1f}" cy="{yy:.1f}" r="{r.uniform(1.0, 1.9):.2f}" fill="{LINE}" fill-opacity="0.35"/>')
    g.append('</g>')
    b += g
    b.append(contour(skull, 4.4, 40, pieces=4))
    # ---------------- лоб: морщины по форме черепа
    for k, yy in enumerate((392, 418)):
        dy = e['brow_y'] * 0.4
        b.append(line([(370, yy + 8 + dy), (430, yy - 2 + dy), (500, yy + 4 + dy + e['brow_in'] * 0.15),
                       (570, yy - 2 + dy), (630, yy + 8 + dy)], 2.2, 50 + k, op=0.65))
    if e['brow_in'] > 15:   # складки гнева над переносицей
        b.append(line([(486, 446), (480, 470), (484, 492)], 3.0, 55))
        b.append(line([(514, 446), (520, 470), (516, 492)], 3.0, 56))
        b.append(line([(470, 452), (500, 462), (530, 452)], 2.0, 57, op=0.7))
    # ---------------- глаза
    for sx in (-1, 1):
        b.append(eye(500 + sx * 98, 512, sx, e))
    # ---------------- брови (мех)
    for sx in (-1, 1):
        b.append(brow(500 + sx * 100, 470, sx, e))
    # ---------------- нос
    b.append(nose(e))
    # ---------------- носогубные складки (глубокие)
    fl = e['flare']
    b.append(line([(430 - fl * 6, 630), (404, 680), (388, 740), (382, J(800))], 4.0, 60))
    b.append(line([(570 + fl * 6, 630), (596, 680), (612, 740), (618, J(800))], 4.0, 61))
    b.append(line([(262, 590), (300, 640), (330, 700)], 2.2, 62, op=0.55))   # линия скулы
    b.append(line([(738, 590), (700, 640), (670, 700)], 2.2, 63, op=0.55))
    # брыли
    b.append(line([(282, J(790)), (300, J(850)), (340, J(890))], 2.6, 64, op=0.8))
    b.append(line([(718, J(790)), (700, J(850)), (660, J(890))], 2.6, 65, op=0.8))
    # ---------------- рот
    b.append(mouth(e, J))
    # ---------------- усы (мех, моржовые)
    b.append(moustache(e))
    # ---------------- подбородок: ямка и второй подбородок
    b.append(line([(470, J(892)), (500, J(900)), (530, J(892))], 2.4, 70, op=0.7))
    b.append(line([(420, J(960)), (500, J(976)), (580, J(960))], 3.0, 71, op=0.8))
    # ---------------- кепка
    b.append(cap())
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{FW}" height="{FH}" viewBox="0 0 {FW} {FH}">'
            f'<defs>{"".join(defs)}</defs><g transform="translate(500 0) scale(0.84 1) translate(-500 0)">{"".join(b)}</g></svg>')


def eye(cx, cy, sx, e):
    s = e['eye_scale']
    w, h = 56 * s, 17 * s
    lid = e['lid']
    b = []
    if lid >= 0.99:   # закрыт: дуга века + складка
        b.append(line([(cx - w, cy), (cx - w * 0.3, cy + 8), (cx + w * 0.4, cy + 7), (cx + w, cy - 2)], 5.0, 80 + sx,
                      taper=0.35))
        b.append(line([(cx - w * 0.9, cy - 14), (cx, cy - 20), (cx + w * 0.9, cy - 14)], 2.0, 82 + sx, op=0.6))
        b.append(line([(cx - w * 0.7, cy + 24), (cx, cy + 30), (cx + w * 0.7, cy + 22)], 2.0, 84 + sx, op=0.55))
        return ''.join(b)
    # разрез: внешний угол чуть выше; гнев — веко срезает верх
    inner, outer = (cx - sx * w, cy + 2), (cx + sx * w, cy - 4)
    top_y = cy - h * (1 - lid * 0.85)
    bot_y = cy + h * 0.75 * (1 - e['low_lid'] * 0.6)
    pts = [inner, (cx - sx * w * 0.45, top_y - 2), (cx + sx * w * 0.3, top_y - 3), outer,
           (cx + sx * w * 0.35, bot_y), (cx - sx * w * 0.4, bot_y + 1)]
    sm = spline(pts, 8, closed=True)
    cid = f'ey{sx + 1}'
    b.append(f'<clipPath id="{cid}"><polygon points="{_fmt(sm)}"/></clipPath>')
    b.append(poly(sm, C['white']))
    lx, ly = e['look']
    ix, iy = cx + lx + sx * 2, cy + ly + 1
    ir = e['iris_r'] * s * 1.05
    b.append(f'<g clip-path="url(#{cid})">'
             f'<circle cx="{ix:.1f}" cy="{iy:.1f}" r="{ir:.1f}" fill="{C["iris"]}"/>'
             f'<circle cx="{ix:.1f}" cy="{iy:.1f}" r="{ir * 0.55:.1f}" fill="{C["iris_d"]}"/>'
             f'<circle cx="{ix:.1f}" cy="{iy:.1f}" r="{e["pupil"] * s * 0.8:.1f}" fill="{LINE}"/>'
             f'<circle cx="{ix - ir * 0.35:.1f}" cy="{iy - ir * 0.35:.1f}" r="{max(2.0, ir * 0.18):.1f}" fill="#ffffff"/>'
             # тень от верхнего века на белке
             f'<polygon points="{_fmt([(cx - w * 1.2, top_y - 10), (cx + w * 1.2, top_y - 10), (cx + w * 1.2, top_y + 6), (cx - w * 1.2, top_y + 6)])}" fill="#9d8fb0" fill-opacity="0.45"/>'
             f'</g>')
    # верхнее веко: толстая линия, толще к внешнему углу
    up = [inner, (cx - sx * w * 0.45, top_y - 2), (cx + sx * w * 0.3, top_y - 3), outer]
    if sx < 0:
        up = up[::-1]
    b.append(line(up, 10.0, 86 + sx, taper=0.22, tip=0.25, press=0.1))
    b.append(line([(p[0], p[1] - 3) for p in up[1:]], 6.0, 87 + sx, taper=0.3, tip=0.2, press=0.1))
    # складка века над глазом (тяжёлое веко)
    fold_y = top_y - 14 - (1 - lid) * 4
    fold = [(cx - w * 0.95, fold_y + 8), (cx, fold_y - 4), (cx + w * 0.95, fold_y + 8)]
    b.append(line(fold, 2.6, 88 + sx, op=0.85))
    # нижнее веко — тонкое, обрывается
    lowp = [(cx - sx * w * 0.8, bot_y - 2), (cx, bot_y + 3), (cx + sx * w * 0.85, bot_y - 4)]
    b.append(line(lowp, 2.0, 90 + sx, op=0.8))
    # мешки стопкой
    b.append(line([(cx - w * 0.75, bot_y + 16), (cx + sx * 4, bot_y + 24), (cx + w * 0.7, bot_y + 14)], 1.9, 92 + sx,
                  op=0.6))
    b.append(line([(cx - w * 0.5, bot_y + 32), (cx, bot_y + 37), (cx + w * 0.5, bot_y + 30)], 1.7, 94 + sx, op=0.45))
    # гусиные лапки у внешнего угла
    for k in range(3):
        a = -0.4 + k * 0.4
        ox = cx + sx * (w + 8)
        b.append(line([(ox, cy - 4 + k * 6), (ox + sx * 26 * math.cos(a), cy - 4 + k * 6 + 26 * math.sin(a))], 1.8,
                      96 + k + sx * 3, op=0.55))
    return ''.join(b)


def brow(cx, cy, sx, e):
    yi = cy + e['brow_y'] + e['brow_in']        # внутренний конец (у переносицы)
    yo = cy + e['brow_y'] + e['brow_out']       # внешний
    xi, xo = cx - sx * 62, cx + sx * 66
    mid = (cx + sx * 6, (yi + yo) / 2 - 14)
    # масса брови: толстая у переносицы, к виску тоньше
    top = [(xi, yi - 16), mid, (xo, yo - 6)]
    bot = [(xo, yo + 6), (cx, (yi + yo) / 2 + 6), (xi, yi + 12)]
    mass = top + bot

    def flow(x, y):
        # волоски растут от переносицы к виску, чуть вверх
        return math.atan2(-0.35, sx) if True else 0
    under = smooth([(xi, yi + 6), (cx, (yi + yo) / 2 + 2), (xo, yo + 8), (xo - sx * 6, yo + 18), (cx, (yi + yo) / 2 + 18), (xi + sx * 4, yi + 22)], '#6b2f36', extra=' fill-opacity="0.55"')
    return under + fur(mass, flow, 400 + sx, count=130, length=(16, 32), width=(1.3, 2.2), edge=36)


def nose(e):
    fl = e['flare']
    b = []
    w = 64 + fl * 8
    # спинка носа: левая линия (свет слева) и тень справа
    shade = [(512, 470), (530, 520), (546, 580), (560, 626), (548, 662), (520, 668)]
    b.append(smooth(shade + [(512, 640), (506, 560)], C['skin_sh'], n=6))
    b.append(line([(480, 478), (478, 520), (472, 566), (462, 604), (446, 630)], 3.4, 100, op=0.95))
    # кончик: бугристый, с бликом
    tip = [(470, 606), (500, 594), (532, 604), (546, 640), (528, 670), (500, 676), (472, 670), (456, 640)]
    b.append(smooth(tip, C['skin']))
    b.append(smooth([(500, 600), (534, 610), (546, 642), (528, 668), (506, 660)], C['skin_sh']))
    b.append(line([(478, 618), (488, 612)], 5, 108, C['skin_hi'], 0.9, taper=0.5))
    # крылья носа
    for sx in (-1, 1):
        wx = 500 + sx * w
        wing = [(500 + sx * 30, 640), (wx, 628), (wx + sx * 8, 650), (wx - sx * 4, 676), (500 + sx * 34, 676)]
        b.append(smooth(wing, C['skin'] if sx < 0 else C['skin_sh']))
        b.append(line([(500 + sx * 40, 620), (wx, 626), (wx + sx * 10, 650), (wx - sx * 2, 674), (500 + sx * 30, 680)],
                      3.6, 102 + sx, taper=0.25))
        # ноздря
        n = ellipse_pts(500 + sx * 26, 668, 14 + fl * 3, 6 + fl * 2, 12, rot=-0.35 * sx)
        b.append(smooth(n, C['mouth']))
    # линия кончика снизу
    b.append(line([(476, 676), (500, 682), (524, 676)], 2.6, 106))
    b.append(line([(530, 604), (550, 632), (546, 662)], 2.2, 107, op=0.6))
    return ''.join(b)


def mouth(e, J):
    b = []
    if e['mouth'] == 'open':
        jaw = e['jaw']
        top, bot = 744, J(800) + jaw * 0.25
        w = 70 + e['sneer'] * 10
        m = [(500 - w, top + 14), (500, top), (500 + w, top + 14), (500 + w * 0.8, (top + bot) / 2 + 10),
             (500 + w * 0.5, bot), (500, bot + 6), (500 - w * 0.5, bot), (500 - w * 0.8, (top + bot) / 2 + 10)]
        sm = spline(m, 8, closed=True)
        b.append(f'<clipPath id="mc"><polygon points="{_fmt(sm)}"/></clipPath>')
        b.append(poly(sm, C['mouth']))
        tw = 22
        teeth_bot = ''.join(
            poly([(500 + (k - 2.5) * tw - tw / 2 + 2, bot - 2), (500 + (k - 2.5) * tw + tw / 2 - 2, bot - 2),
                  (500 + (k - 2.5) * tw + tw / 2 - 3, bot - 24), (500 + (k - 2.5) * tw - tw / 2 + 3, bot - 24)],
                 C['teeth']) +
            line([(500 + (k - 2.5) * tw - tw / 2 + 2, bot - 24), (500 + (k - 2.5) * tw - tw / 2 + 2, bot - 4)], 1.6,
                 120 + k, op=0.8)
            for k in range(6))
        teeth_top = ''.join(
            poly([(500 + (k - 3) * tw - tw / 2 + 2, top + 6), (500 + (k - 3) * tw + tw / 2 - 2, top + 6),
                  (500 + (k - 3) * tw + tw / 2 - 3, top + 30), (500 + (k - 3) * tw - tw / 2 + 3, top + 30)],
                 C['teeth']) +
            line([(500 + (k - 3) * tw - tw / 2 + 2, top + 8), (500 + (k - 3) * tw - tw / 2 + 3, top + 30)], 1.6,
                 130 + k, op=0.8)
            for k in range(7))
        tongue = smooth([(500 - w * 0.55, bot - 6), (500, bot - 34 - jaw * 0.12), (500 + w * 0.55, bot - 6),
                         (500, bot + 4)], C['tongue'])
        # дёсны над нижними зубами
        gum = poly([(500 - w, bot - 22), (500 + w, bot - 22), (500 + w, bot - 30), (500 - w, bot - 30)], '#9c3d3b')
        b.append(f'<g clip-path="url(#mc)">{tongue}{gum}{teeth_bot}{teeth_top}</g>')
        b.append(contour(m, 3.8, 140, pieces=2))
        # нижняя губа и складка под ней
        b.append(smooth([(500 - w * 0.5, bot + 2), (500, bot + 10), (500 + w * 0.5, bot + 2), (500, bot + 18)],
                        C['lip']))
        b.append(line([(500 - 34, bot + 30), (500, bot + 36), (500 + 34, bot + 30)], 2.4, 142, op=0.8))
    else:
        g = e['grimace']
        # сжатый рот под усами: нижняя губа, уголки вниз
        lip = [(440, 772 - g * 2), (500, 778), (560, 772 - g * 2), (530, 796), (500, 800), (470, 796)]
        b.append(smooth(lip, C['lip']))
        b.append(smooth([(470, 784), (500, 786), (530, 784), (500, 794)], '#d77565'))
        b.append(line([(436, 770 + g * 8), (470, 772), (500, 776), (530, 772), (564, 770 + g * 8)], 4.2, 150,
                      taper=0.25))
        b.append(line([(470, 812), (500, 818), (530, 812)], 2.4, 151, op=0.75))
        # уголки рта (гнев — вниз)
        b.append(line([(434, 770 + g * 8), (424, 784 + g * 14)], 2.4, 152, op=0.8))
        b.append(line([(566, 770 + g * 8), (576, 784 + g * 14)], 2.4, 153, op=0.8))
    return ''.join(b)


def moustache(e):
    lift = (e['jaw'] * 0.12 if e['mouth'] == 'open' else 0) + e['sneer'] * 6
    out = []
    for sx in (-1, 1):
        mass = [(500, 668 - lift), (500 + sx * 40, 664 - lift), (500 + sx * 96, 684 - lift * 0.8),
                (500 + sx * 136, 728 - lift * 0.5), (500 + sx * 150, 790 - lift * 0.3),
                (500 + sx * 132, 806 - lift * 0.3), (500 + sx * 96, 772 - lift * 0.6),
                (500 + sx * 46, 758 - lift), (500 + sx * 4, 752 - lift)]

        def flow(x, y, sx=sx):
            # от середины под носом вниз и наружу, к концам — почти вертикально вниз
            t = min(1.0, abs(x - 500) / 140)
            return math.atan2(1.0, sx * (0.9 - t * 0.75))
        out.append(fur(mass, flow, 500 + sx, count=420, length=(30, 66), width=(1.4, 2.5), edge=90))
        # тень от усов на правой стороне (масса справа темнее)
        if sx > 0:
            out.append(smooth([(520, 676 - lift), (600, 690 - lift), (636, 740 - lift), (600, 744 - lift)],
                              C['hair_m'], extra=' fill-opacity="0.45"'))
    return ''.join(out)


def cap():
    b = []
    crown = [(236, 418), (246, 330), (300, 262), (410, 218), (560, 212), (690, 240), (758, 312), (772, 404),
             (690, 386), (500, 378), (320, 388)]
    sm = spline(crown, 8, closed=True)
    b.append(f'<clipPath id="cpc"><polygon points="{_fmt(sm)}"/></clipPath>')
    b.append(poly(sm, C['cap']))
    r = random.Random(600)
    tex = []
    # ёлочка: ряды коротких косых штрихов
    for row in range(16):
        y = 196 + row * 14
        d = 1 if row % 2 else -1
        x = 210
        while x < 800:
            tex.append(line([(x, y), (x + 7, y + d * 7)], 1.6, r.randrange(1 << 30), C['cap_l'], 0.55, taper=0.5,
                            n=2, wobble=0.05))
            x += 14 + r.uniform(-2, 2)
    b.append(f'<g clip-path="url(#cpc)">{"".join(tex)}'
             f'{poly([(560, 150), (900, 150), (900, 450), (600, 450), (650, 300)], C["cap_d"], ' fill-opacity="0.75"')}'
             f'{poly([(200, 260), (330, 210), (360, 260), (240, 360)], "#7a5f80", ' fill-opacity="0.35"')}</g>')
    b.append(contour(crown, 4.2, 601, pieces=3))
    # шов и пуговица
    b.append(line([(330, 260), (500, 230), (680, 262)], 2.2, 602, op=0.7))
    b.append(f'<circle cx="490" cy="228" r="12" fill="{C["cap_l"]}"/>')
    b.append(line([(480, 228), (500, 228)], 1.8, 603))
    # козырёк + тень от него на лбу
    brim = [(250, 402), (380, 378), (500, 372), (630, 380), (752, 404), (730, 440), (500, 424), (272, 440)]
    b.insert(0, poly([(260, 420), (740, 420), (740, 470), (500, 462), (260, 470)], C['skin_sh2'], ' fill-opacity="0.7"'))
    b.append(smooth(brim, C['cap_d']))
    b.append(contour(brim, 4.0, 604, pieces=2))
    b.append(line([(300, 424), (500, 412), (700, 424)], 1.8, 605, C['cap_l'], 0.7))
    return ''.join(b)
