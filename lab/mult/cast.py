"""Герой теста: «Дед Гордей» — огромный старый докер.
Примета: моржовые белые усы + клетчатая кепка + огромный бугристый нос.
Палитра (зафиксирована): кобальт, лососевая кожа, бледно-сиреневый, золото, красный.
"""
import math
from kit import (INK, FINE, ink, fine, shape, flat, outline, ticks, dots, dash_rows, barbed, clip, svg,
                 ellipse_pts, spline)

PAL = dict(
    blue='#4453b8', blue_d='#2c357f', blue_dd='#1c2257', blue_l='#7d8be0',
    skin='#ee8a6e', skin_d='#c4604f', skin_l='#f8b394',
    pale='#e4dcf3', pale_d='#b7acd6', cream='#f3e7cf',
    gold='#f4c24c', gold_d='#c98f2a',
    red='#c7432f', red_d='#8f2a22',
    coat='#262a62', coat_d='#191c45', mouth='#3a0f12', tongue='#d0574c',
    lit='#f2a493',
)
P = PAL

# ---------------------------------------------------------------- голова (600×800, шея в (300, 650))
HEAD_W, HEAD_H, HEAD_PIVOT = 600, 800, (300, 650)

NEUTRAL = dict(brow_in=0, brow_out=0, brow_y=0, eye='open', pupil=7, eye_r=0, lid=0.0,
               mouth='closed', jaw=0, flare=0, stache_lift=0, look=0)
EXPR = {
    'anger':       dict(brow_in=26, brow_out=-12, pupil=5, flare=1, lid=0.25),
    'anger_blink': dict(brow_in=26, brow_out=-12, eye='closed', flare=1),
    'shout':       dict(brow_in=30, brow_out=-14, pupil=4, flare=1, lid=0.2, mouth='open', jaw=48, stache_lift=10),
    'shout_wide':  dict(brow_in=32, brow_out=-16, pupil=4, flare=1, lid=0.15, mouth='open', jaw=70, stache_lift=14),
    'shock':       dict(brow_in=-30, brow_out=-34, brow_y=-20, eye='disc', eye_r=33, pupil=3, mouth='open', jaw=95,
                        stache_lift=18),
    'shock_blink': dict(brow_in=-30, brow_out=-34, brow_y=-20, eye='closed', mouth='open', jaw=85, stache_lift=16),
    'neutral':     dict(),
}


def head(name='anger', side=1):
    e = dict(NEUTRAL)
    e.update(EXPR[name])
    jaw = e['jaw']
    J = lambda y: y + (jaw * min(1, max(0, (y - 455) / 150)) if y > 455 else 0)  # опускание челюсти

    raw = [(300, 120), (392, 128), (458, 172), (490, 240), (500, 318), (522, 392), (514, 468), (488, 540),
           (440, 598), (372, 632), (300, 642), (228, 632), (160, 598), (112, 540), (86, 468), (78, 392),
           (100, 318), (110, 240), (142, 172), (208, 128)]
    skull = [(x, J(y)) for x, y in raw]
    defs = clip('hc', skull)
    b = []
    # уши
    for sx in (-1, 1):
        ex = 300 + sx * 212
        ear = [(ex, 300), (ex + sx * 34, 296), (ex + sx * 44, 340), (ex + sx * 30, 392), (ex, 404)]
        b.append(shape(ear, P['skin'], 11 + sx))
        b.append(outline(ear, 4.2, 21 + sx, pieces=2))
        b.append(fine([(ex + sx * 8, 318), (ex + sx * 28, 336), (ex + sx * 20, 378)], 2.2, 31 + sx))
    # череп
    b.append(shape(skull, P['skin'], 3, jit=1.0))
    g = [f'<g clip-path="url(#hc)">']
    # тень: жёсткая диагональ с правой стороны (свет слева-сверху)
    g.append(flat([(372, 60), (640, 60), (640, 900), (300, 900), (402, 560), (430, 420), (408, 300)], P['skin_d']))
    # свет на скулах и лбу
    g.append(shape([(150, 360), (200, 345), (220, 380), (180, 412), (140, 400)], P['skin_l'], 41))
    g.append(shape([(200, 230), (280, 214), (300, 240), (230, 256)], P['skin_l'], 42))
    # поры, щетина
    g.append(dots(300, 300, 190, 120, 70, 5, 1.4, FINE, 0.45))
    g.append(ticks(300, J(560), 200, 70 + jaw * 0.5, 130, 6, 6, 1.6, angle=1.4, color=INK, opacity=0.5,
                   inside=lambda x, y: y > J(500)))
    g.append('</g>')
    b += g
    b.append(outline(skull, 5.0, 7, pieces=4))
    # морщины лба (по форме черепа)
    for k, yy in enumerate((232, 252)):
        b.append(fine([(196, yy + 6), (250, yy - 4), (300, yy - 2 + (e['brow_in'] * 0.12)), (350, yy - 4),
                       (404, yy + 6)], 2.4, 50 + k))
    # гнев — вертикальные складки между бровями
    if e['brow_in'] > 10:
        b.append(ink([(286, 268), (282, 298)], 3.2, 61))
        b.append(ink([(314, 268), (318, 298)], 3.2, 62))
    # носогубные складки и брыли
    b.append(ink([(214, 432), (190, 490), (176, J(560)), (186, J(610))], 4.2, 70))
    b.append(ink([(386, 432), (410, 490), (424, J(560)), (414, J(610))], 4.2, 71))
    b.append(fine([(150, J(520)), (138, J(570)), (152, J(612))], 2.4, 72))
    b.append(fine([(450, J(520)), (462, J(570)), (448, J(612))], 2.4, 73))
    # второй подбородок
    b.append(fine([(240, J(655)), (300, J(668)), (360, J(655))], 3.0, 74))
    # кепка
    b += cap()
    # глаза
    for sx in (-1, 1):
        b += eye(300 + sx * 72, 322, sx, e)
    # брови
    for sx in (-1, 1):
        b += brow(300 + sx * 72, 284, sx, e)
    # рот (под усами)
    if e['mouth'] == 'open':
        b += mouth_open(jaw, J)
    else:
        b.append(ink([(258, 540), (282, 532), (318, 532), (342, 540)], 5.0, 80))
        b.append(shape([(262, 544), (300, 552), (338, 544), (300, 566)], P['skin_d'], 81))
    # нос
    b += nose(e)
    # усы
    b += moustache(e)
    return svg(HEAD_W, HEAD_H, ''.join(b), defs)


def cap():
    b = []
    crown = [(96, 236), (104, 170), (160, 112), (250, 84), (360, 84), (452, 110), (506, 168), (512, 232),
             (420, 214), (300, 208), (180, 216)]
    b.append(shape(crown, '#2b2547', 90))
    # клетка (тартан) — полосы
    cl = clip('capc', crown)
    stripes = []
    for k in range(-6, 8):
        x = 300 + k * 44
        stripes.append(flat([(x - 6, 60), (x + 6, 60), (x + 26, 260), (x + 14, 260)], P['red_d'], ' fill-opacity="0.55"'))
    for k in range(5):
        y = 110 + k * 30
        stripes.append(flat([(60, y), (560, y - 16), (560, y - 10), (60, y + 6)], P['blue'], ' fill-opacity="0.35"'))
    b.append(f'<defs>{cl}</defs><g clip-path="url(#capc)">{"".join(stripes)}'
             + flat([(330, 50), (600, 50), (600, 300), (380, 300)], '#140f26', ' fill-opacity="0.45"')
             + dash_rows(100, 100, 520, 230, 16, 91, 7, 1.8, P['pale'], 0.35) + '</g>')
    b.append(outline(crown, 4.6, 92, pieces=3))
    # козырёк
    brim = [(118, 222), (210, 206), (300, 202), (400, 206), (486, 222), (470, 252), (300, 244), (130, 252)]
    b.append(shape(brim, '#211c3a', 93))
    b.append(outline(brim, 4.6, 94, pieces=2))
    b.append(fine([(140, 238), (300, 230), (460, 238)], 2.2, 95))
    # шов и пуговица
    b.append(fine([(196, 126), (300, 112), (420, 128)], 2.0, 96))
    b.append(shape(ellipse_pts(300, 98, 13, 9), P['gold'], 97))
    b.append(outline(ellipse_pts(300, 98, 13, 9), 2.6, 98, pieces=1))
    return b


def eye(cx, cy, sx, e):
    b = []
    if e['eye'] == 'closed':
        b.append(ink([(cx - 30, cy - 2), (cx, cy + 8), (cx + 30, cy - 2)], 6.0, 100 + sx))
        b.append(fine([(cx - 26, cy + 18), (cx, cy + 26), (cx + 28, cy + 16)], 2.2, 102 + sx))
        b.append(fine([(cx - 22, cy + 32), (cx + 4, cy + 40), (cx + 26, cy + 30)], 2.0, 104 + sx))
        return b
    if e['eye'] == 'disc':
        r = e['eye_r']
        disc = ellipse_pts(cx, cy - 6, r, r * 1.08, 18)
        b.append(shape(disc, P['pale'], 110 + sx, jit=0.6))
        b.append(outline(disc, 4.2, 112 + sx, pieces=2))
        b.append(f'<circle cx="{cx + 2 * sx:.1f}" cy="{cy - 4:.1f}" r="{e["pupil"]}" fill="{INK}"/>')
        # мешки под глазами
        b.append(fine([(cx - 30, cy + 40), (cx, cy + 50), (cx + 30, cy + 40)], 2.4, 114 + sx))
        b.append(fine([(cx - 24, cy + 54), (cx + 2, cy + 62), (cx + 26, cy + 54)], 2.0, 116 + sx))
        return b
    # обычный маленький глаз с тяжёлым веком
    lid = e['lid']
    top = cy - 13 + lid * 10
    alm = [(cx - 30, cy), (cx - 12, top), (cx + 14, top - 1), (cx + 30, cy + 1), (cx + 10, cy + 11), (cx - 14, cy + 10)]
    b.append(shape(alm, P['pale'], 120 + sx, jit=0.5))
    px = cx + e['look'] + 3 * -sx
    b.append(f'<circle cx="{px:.1f}" cy="{cy - 1 + lid * 3:.1f}" r="{e["pupil"] + 1.5}" fill="{P["blue_d"]}"/>')
    b.append(f'<circle cx="{px:.1f}" cy="{cy - 1 + lid * 3:.1f}" r="{e["pupil"] * 0.6:.1f}" fill="{INK}"/>')
    # тяжёлое веко (кожа над глазом)
    b.append(shape([(cx - 34, cy - 2), (cx - 14, top - 14), (cx + 16, top - 15), (cx + 36, cy - 1),
                    (cx + 14, top + 1), (cx - 12, top + 2)], P['skin_d'] if sx > 0 else P['skin'], 122 + sx, jit=0.5))
    b.append(ink([(cx - 32, cy + 1), (cx - 12, top), (cx + 14, top - 1), (cx + 32, cy + 2)], 6.5, 124 + sx))
    b.append(fine([(cx - 28, top - 12), (cx, top - 18), (cx + 30, top - 10)], 2.4, 126 + sx))
    b.append(fine([(cx - 24, cy + 12), (cx, cy + 15), (cx + 24, cy + 11)], 2.0, 128 + sx))
    # мешки, стопкой
    b.append(fine([(cx - 28, cy + 28), (cx, cy + 36), (cx + 28, cy + 26)], 2.4, 130 + sx))
    b.append(fine([(cx - 22, cy + 42), (cx + 2, cy + 48), (cx + 24, cy + 40)], 2.0, 132 + sx))
    # гусиные лапки
    for k in range(3):
        b.append(fine([(cx + sx * 38, cy - 6 + k * 8), (cx + sx * 54, cy - 10 + k * 12)], 2.0, 134 + k + sx * 5))
    return b


def brow(cx, cy, sx, e):
    # внутренний конец у переносицы, внешний — к виску
    yi = cy + e['brow_y'] + e['brow_in']
    yo = cy + e['brow_y'] + e['brow_out']
    base = [(cx - sx * 28, yi), (cx, (yi + yo) / 2 - 8), (cx + sx * 40, yo)]
    if sx < 0:
        base = base[::-1]
    top = barbed(base, -1, 9, 12, 140 + sx)
    bot = [(x, y + 16) for x, y in spline(base, 6)][::-1]
    poly = top + bot
    return [shape(poly, P['pale'], 150 + sx, jit=0.4, n=2), outline(poly, 3.2, 152 + sx, pieces=2),
            ticks(cx + sx * 6, (yi + yo) / 2 - 2, 34, 6, 14, 154 + sx, 8, 1.6, angle=0.3 * -sx, color=P['pale_d'],
                  opacity=0.9)]


def nose(e):
    f = e['flare']
    b = []
    nz = [(282, 300), (318, 300), (334, 360), (356, 392), (376, 420), (372, 452), (340, 470), (300, 474),
          (260, 470), (226, 454), (222, 420), (244, 392), (266, 360)]
    if f:
        nz = [(x + (x - 300) * 0.12 if y > 420 else x, y) for x, y in nz]
    b.append(shape(nz, P['skin'], 160))
    b.append(f'<defs>{clip("nc", nz)}</defs><g clip-path="url(#nc)">'
             + flat([(318, 280), (420, 280), (420, 500), (300, 500), (330, 440)], P['skin_d'])
             + shape([(270, 380), (296, 370), (298, 410), (272, 416)], P['skin_l'], 161)
             + dots(300, 430, 60, 30, 22, 162, 1.6, FINE, 0.55) + '</g>')
    b.append(ink([(282, 304), (270, 360), (246, 394), (224, 424), (230, 456), (262, 472)], 4.6, 163))
    b.append(ink([(338, 470), (372, 454), (378, 422), (356, 392), (332, 356)], 4.2, 164))
    # ноздри
    w = 16 + f * 6
    for sx in (-1, 1):
        n = ellipse_pts(300 + sx * 34, 456, w * 0.8, 8 + f * 2, 10, rot=-0.3 * sx)
        b.append(shape(n, P['mouth'], 166 + sx, jit=0.4))
        b.append(ink([(300 + sx * 14, 446), (300 + sx * 48, 438 - f * 4), (300 + sx * 60, 452)], 3.2, 168 + sx))
    return b


def moustache(e):
    lift = e['stache_lift']
    b = []
    for sx in (-1, 1):
        top = [(300, 462 - lift), (300 + sx * 60, 456 - lift), (300 + sx * 118, 476 - lift * 0.6),
               (300 + sx * 140, 520 - lift * 0.3)]
        botbase = [(300 + sx * 150, 556 - lift * 0.3), (300 + sx * 96, 534 - lift * 0.7), (300 + sx * 40, 520 - lift),
                   (300 + sx * 2, 512 - lift)]
        bot = barbed(botbase, sx, 12, 20, 170 + sx)
        poly = top + bot
        b.append(shape(poly, P['pale'], 172 + sx, jit=0.8, n=2))
        # тень под носом и с правой стороны
        if sx > 0:
            b.append(shape([(300, 468 - lift), (370, 470 - lift), (440, 530 - lift * 0.3), (380, 520 - lift)],
                           P['pale_d'], 174, jit=0.6))
        b.append(outline(poly, 3.6, 176 + sx, pieces=2))
        # волоски
        for k in range(14):
            t = k / 13
            x0 = 300 + sx * (14 + t * 112)
            y0 = 470 - lift + t * 30
            b.append(fine([(x0, y0), (x0 + sx * 10, y0 + 26 + t * 10)], 1.8, 180 + k + sx * 20, opacity=0.6))
    return b


def mouth_open(jaw, J):
    b = []
    top = 512
    bot = J(560) + jaw * 0.35
    m = [(236, top + 6), (300, top), (364, top + 6), (380, (top + bot) / 2), (350, bot), (300, bot + 8),
         (250, bot), (220, (top + bot) / 2)]
    b.append(shape(m, P['mouth'], 190, jit=0.6))
    # язык
    b.append(shape([(254, bot - 10), (300, bot - 30 - jaw * 0.15), (346, bot - 10), (300, bot + 4)], P['tongue'],
                   191, jit=0.6))
    # нижние зубы по одному
    n = 6
    for k in range(n):
        x = 252 + k * 96 / (n - 1)
        h = 14 + (3 if k in (2, 3) else 0)
        t = [(x - 7, bot - 6), (x + 7, bot - 6), (x + 6, bot - 6 - h), (x - 6, bot - 6 - h)]
        b.append(shape(t, P['cream'], 192 + k, jit=0.4, n=2))
        b.append(fine([(x - 7, bot - 6 - h), (x - 7, bot - 6)], 1.6, 200 + k))
    # губа и подбородок
    b.append(outline(m, 4.4, 206, pieces=2))
    b.append(ink([(262, bot + 22), (300, bot + 28), (338, bot + 22)], 3.6, 207))
    return b


# ---------------------------------------------------------------- корпус (1000×900, шея в (500, 110))
BODY_W, BODY_H, BODY_NECK = 1000, 900, (500, 110)


def body():
    b = []
    coat = [(500, 120), (640, 128), (790, 170), (900, 240), (950, 360), (962, 560), (950, 900), (50, 900),
            (38, 560), (50, 360), (100, 240), (210, 170), (360, 128)]
    defs = clip('bc', coat)
    b.append(shape(coat, P['coat'], 300, jit=1.4))
    g = ['<g clip-path="url(#bc)">']
    g.append(flat([(620, 0), (1100, 0), (1100, 1000), (520, 1000), (560, 600)], P['coat_d']))
    # розовый ночной свет на левом плече
    g.append(flat([(30, 230), (180, 170), (230, 175), (90, 280), (60, 520), (30, 560)], P['lit'], ' fill-opacity="0.8"'))
    g.append(ticks(500, 560, 440, 320, 90, 301, 7, 1.6, angle=1.2, color=P['blue_l'], opacity=0.35))
    g.append('</g>')
    b += g
    b.append(outline(coat, 5.2, 302, pieces=4))
    # свитер в вырезе (красный, вязка)
    vx = [(380, 150), (500, 160), (620, 150), (590, 420), (500, 560), (410, 420)]
    b.append(shape(vx, P['red'], 310))
    b.append(f'<defs>{clip("vc", vx)}</defs><g clip-path="url(#vc)">'
             + flat([(520, 100), (700, 100), (700, 600), (500, 600)], P['red_d'])
             + dash_rows(380, 200, 620, 560, 15, 311, 8, 2.0, INK, 0.45)
             + ''.join(ink([(x, 200), (x - 6, 300), (x + 4, 420)], 2.4, 312 + i, INK, 0.5) for i, x in
                       enumerate((452, 500, 548))) + '</g>')
    b.append(outline(vx, 3.6, 313, pieces=2))
    # ворот-горло
    col = [(366, 120), (500, 102), (634, 120), (640, 178), (500, 196), (360, 178)]
    b.append(shape(col, P['red'], 320))
    b.append(dash_rows(370, 120, 630, 190, 13, 321, 9, 2.0, INK, 0.5, slant=4))
    b.append(outline(col, 4.0, 322, pieces=2))
    # лацканы
    for sx in (-1, 1):
        lap = [(500 + sx * 120, 130), (500 + sx * 210, 190), (500 + sx * 150, 330), (500 + sx * 40, 560),
               (500 + sx * 96, 330)]
        b.append(shape(lap, P['coat'] if sx < 0 else P['coat_d'], 330 + sx))
        b.append(outline(lap, 4.2, 332 + sx, pieces=2))
        b.append(fine([(500 + sx * 118, 200), (500 + sx * 104, 320)], 2.0, 334 + sx))
    # пуговицы с бликом
    for k, y in enumerate((620, 760)):
        for sx in (-1, 1):
            cx = 500 + sx * 120
            bt = ellipse_pts(cx, y, 15, 15, 12)
            b.append(shape(bt, P['gold'], 340 + k * 3 + sx, jit=0.4))
            b.append(outline(bt, 3.0, 344 + k * 3 + sx, pieces=1))
            b.append(fine([(cx - 5, y), (cx + 5, y)], 1.6, 348 + k + sx))
    # шов борта
    b.append(ink([(500, 560), (506, 700), (498, 900)], 3.4, 350))
    # складки
    b.append(fine([(150, 420), (190, 520), (176, 640)], 2.4, 351))
    b.append(fine([(850, 420), (814, 520), (830, 650)], 2.4, 352))
    # шея
    neck = [(420, 60), (580, 60), (590, 130), (500, 140), (410, 130)]
    b.insert(0, shape(neck, P['skin_d'], 360))
    return svg(BODY_W, BODY_H, ''.join(b), defs)


# ---------------------------------------------------------------- рука-рукав (300×700, плечо (150, 60))
ARM_W, ARM_H, ARM_PIVOT = 300, 700, (150, 60)


def arm(side=1):
    sl = [(70, 40), (230, 40), (250, 300), (236, 560), (220, 640), (90, 640), (70, 560), (56, 300)]
    b = [shape(sl, P['coat'] if side < 0 else P['coat_d'], 400 + side)]
    if side < 0:
        b.append(flat([(56, 60), (110, 50), (96, 620), (70, 620)], P['lit'], ' fill-opacity="0.7"'))
    b.append(outline(sl, 5.0, 402 + side, pieces=3, smooth=True))
    b.append(fine([(120, 300), (170, 330), (210, 312)], 2.4, 404 + side))
    b.append(fine([(110, 460), (160, 486), (206, 470)], 2.4, 406 + side))
    cuff = [(84, 600), (226, 600), (230, 660), (80, 660)]
    b.append(shape(cuff, P['coat_d'], 408 + side))
    b.append(outline(cuff, 4.0, 409 + side, pieces=2, smooth=True))
    return svg(ARM_W, ARM_H, ''.join(b))


# ---------------------------------------------------------------- кулак (320×300, запястье (160, 40))
FIST_W, FIST_H, FIST_PIVOT = 320, 300, (160, 40)


def fist(lit=True):
    sk, sd = (P['skin'], P['skin_d']) if lit else (P['skin_d'], '#a44d45')
    b = []
    palm = [(70, 30), (250, 30), (280, 120), (270, 220), (60, 220), (40, 120)]
    b.append(shape(palm, sk, 500))
    b.append(outline(palm, 4.8, 501, pieces=3))
    # четыре пальца — подушечки с костяшками
    for k in range(4):
        x0 = 52 + k * 56
        f = [(x0, 150), (x0 + 54, 150), (x0 + 58, 200), (x0 + 50, 262), (x0 + 4, 262), (x0 - 4, 200)]
        b.append(shape(f, sk if k < 2 else sd, 510 + k, jit=0.6))
        b.append(outline(f, 4.2, 520 + k, pieces=2))
        # ноготь короткий, тёмный, не дальше кончика
        nail = [(x0 + 14, 238), (x0 + 40, 238), (x0 + 38, 256), (x0 + 16, 256)]
        b.append(shape(nail, sd, 530 + k, jit=0.3, n=2))
        b.append(fine([(x0 + 14, 238), (x0 + 40, 238)], 1.8, 534 + k))
        # складки суставов
        b.append(fine([(x0 + 14, 196), (x0 + 28, 202), (x0 + 42, 196)], 2.0, 540 + k))
        b.append(ticks(x0 + 28, 170, 16, 6, 3, 545 + k, 6, 1.4, angle=0.0))
    # большой палец поперёк
    th = [(40, 110), (150, 120), (200, 150), (190, 176), (80, 170), (30, 150)]
    b.append(shape(th, sk, 560))
    b.append(outline(th, 4.4, 561, pieces=2))
    b.append(shape([(170, 140), (196, 150), (190, 168), (166, 162)], sd, 562, jit=0.3, n=2))
    # кольцо на безымянном
    b.append(shape([(220, 214), (272, 214), (274, 226), (218, 226)], P['gold'], 563, jit=0.3, n=2))
    b.append(fine([(220, 214), (272, 214)], 1.8, 564))
    return svg(FIST_W, FIST_H, ''.join(b))


# ---------------------------------------------------------------- ноги (700×760, бёдра (350, 40))
LEGS_W, LEGS_H, LEGS_PIVOT = 700, 760, (350, 40)


def legs():
    b = []
    for sx in (-1, 1):
        x = 350 + sx * 150
        lg = [(x - 120, 20), (x + 120, 20), (x + 110, 400), (x + 96, 640), (x - 96, 640), (x - 110, 400)]
        b.append(shape(lg, '#2a2340' if sx < 0 else '#1d1830', 600 + sx))
        b.append(outline(lg, 5.0, 602 + sx, pieces=3))
        b.append(fine([(x - 20, 260), (x + 6, 380), (x - 10, 520)], 2.2, 604 + sx))
        boot = [(x - 110, 610), (x + 100, 610), (x + 100 + sx * 40, 700), (x + 60 + sx * 50, 740), (x - 120, 740)]
        if sx < 0:
            boot = [(x - 100, 610), (x + 110, 610), (x + 120, 740), (x - 60 - 50, 740), (x - 140, 700)]
        b.append(shape(boot, '#1a0f0c', 606 + sx))
        b.append(outline(boot, 4.0, 608 + sx, pieces=2, color='#000000'))
        b.append(fine([(x - 90, 640), (x + 90, 640)], 2.2, 610 + sx, opacity=0.9))
        b.append(flat([(x - 90, 650), (x - 30, 646), (x - 40, 664), (x - 92, 668)], P['lit'], ' fill-opacity="0.45"'))
    return svg(LEGS_W, LEGS_H, ''.join(b))
