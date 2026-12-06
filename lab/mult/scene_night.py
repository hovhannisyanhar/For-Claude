"""Тест переноса стиля: новый кадр, которого нет в референсе, со своим (оригинальным) героем.
Ночь, порт, фонарь. Герой в 3/4 влево смотрит в телефон: холодный свет экрана снизу на лицо,
тёплый контровой свет фонаря сзади-справа. Правила рисования — из калибровки (styles/refs/dangerous-dad.md).
python3 scene_night.py OUT_DIR
"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from face import poly, smooth, contour, _fmt  # noqa: E402
from kit import spline  # noqa: E402
from copy_dad import ink, leaf, cap_gold, LN  # noqa: E402

BR = '#3e2228'
SKIN, SKIN_D = '#a9686f', '#6b4060'          # кожа в ночи: приглушённо-розовая, тени фиолетовые
COOL, COOL_L = '#9cc8e0', '#d4e6f2'          # свет экрана
WARM = '#ffb98a'                             # контровой от фонаря
HAIR, HAIR_D = '#2a2531', '#141117'
BEARD, BEARD_D = '#2e2428', '#130e12'
LEATHER = '#140b0c'


def inside(pts, x, y):
    c = False
    j = len(pts) - 1
    for i in range(len(pts)):
        xi, yi = pts[i]
        xj, yj = pts[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi:
            c = not c
        j = i
    return c


def blur(svg, r=14, op=1.0):
    return f'<g filter="url(#b{r})" opacity="{op}">{svg}</g>'


def dashes(area, count, seed, pick, angle, L=(14, 24), w=(2.0, 2.9), bend=3):
    """Текстура штрихами (борода/волосы/мех): короткие мазки внутри area по полю направлений angle(x, y, r)."""
    r = random.Random(seed)
    xs, ys = [p[0] for p in area], [p[1] for p in area]
    out = []
    k = 0
    while k < count:
        x, y = r.uniform(min(xs), max(xs)), r.uniform(min(ys), max(ys))
        if not inside(area, x, y):
            continue
        k += 1
        a = angle(x, y, r)
        ln = r.uniform(*L)
        ux, uy = math.cos(a), math.sin(a)
        bb = r.uniform(-bend, bend)
        pts = [(x, y), (x + ux * ln / 2 - uy * bb, y + uy * ln / 2 + ux * bb), (x + ux * ln, y + uy * ln)]
        col, op = pick(x, y, r)
        out.append(ink(pts, r.uniform(*w), seed * 10 + k, col, op, taper=0.6, n=3))
    return ''.join(out)


# ------------------------------------------------------------------ фон: ночной порт
def background(defs):
    defs.append('<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#151840"/>'
                '<stop offset="0.25" stop-color="#232a6e"/><stop offset="0.42" stop-color="#3a4596"/>'
                '<stop offset="0.52" stop-color="#5b64b8"/><stop offset="1" stop-color="#2a2f6a"/></linearGradient>'
                '<radialGradient id="lamp" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff0c8" stop-opacity="0.95"/>'
                '<stop offset="0.18" stop-color="#ffcf8a" stop-opacity="0.55"/><stop offset="1" stop-color="#f2a08a" stop-opacity="0"/></radialGradient>')
    b = ['<rect width="1080" height="1920" fill="url(#sky)"/>']
    r = random.Random(5)
    for _ in range(26):                          # редкие звёзды
        x, y = r.uniform(0, 1080), r.uniform(20, 520)
        b.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r.uniform(1.2, 2.4):.1f}" fill="#e8e4ff" opacity="{r.uniform(0.4, 0.9):.2f}"/>')
    # дымка у горизонта, розово-лососевая справа (свет города)
    b.append(blur(smooth([(-60, 820), (400, 780), (1140, 760), (1140, 960), (-60, 980)], '#8a86c8', n=4), 14, 0.55))
    b.append(blur(smooth([(700, 700), (1140, 640), (1140, 960), (760, 940)], '#f2a08a', n=4), 14, 0.35))
    # слева — силуэты порта: склад, кран, мачты; жёлтые окна
    b.append(poly([(-10, 760), (90, 760), (90, 700), (190, 700), (190, 760), (250, 760), (250, 1000), (-10, 1000)], '#1b1f4d'))
    b.insert(-1, poly([(240, 1000), (240, 610), (330, 610), (330, 1000)], '#262c66'))
    for (x, y) in ((20, 780), (55, 780), (120, 725), (150, 725), (120, 790), (205, 790), (20, 840), (205, 850), (262, 640), (296, 700)):
        b.append(f'<rect x="{x}" y="{y}" width="16" height="22" rx="2" fill="#f5c230"/>')
        b.append(blur(f'<rect x="{x - 6}" y="{y - 6}" width="28" height="34" fill="#f5c230"/>', 8, 0.35))
    for x, top in ((300, 610), (330, 650)):
        b.append(ink([(x, 990), (x + 2, top)], 2.4, 33 + x, '#262b60', taper=0.05))
    # справа — фонарь: столб, кронштейн, плафон и тёплый ореол
    b.append(f'<circle cx="840" cy="250" r="330" fill="url(#lamp)"/>')
    b.append(ink([(905, 1000), (902, 600), (900, 300), (895, 240), (870, 215), (845, 212)], 9, 34, '#141634', taper=0.02))
    b.append(poly([(810, 222), (880, 222), (868, 240), (822, 240)], '#141634'))
    b.append(smooth([(822, 240), (868, 240), (860, 252), (830, 252)], '#fff2cf'))
    return b


# ------------------------------------------------------------------ куртка, воротник
def coat(defs):
    b = []
    r = random.Random(77)
    top = [(0, 1000), (110, 945), (210, 905), (290, 885), (360, 890), (470, 925), (560, 900), (650, 860), (760, 835),
           (860, 860), (960, 920), (1080, 985)]
    cc = spline(top, 6) + [(1080, 1920), (0, 1920)]
    defs.append(f'<clipPath id="ct"><polygon points="{_fmt(cc)}"/></clipPath>')
    b.append(poly(cc, LEATHER))
    g = ['<g clip-path="url(#ct)">']
    # плечо справа освещено фонарём (тёплая бурая полоса), слева — холодный отсвет экрана
    g.append(blur(smooth([(700, 840), (860, 850), (1100, 960), (1100, 1060), (880, 950), (720, 895)], '#5a2e24'), 14))
    g.append(blur(smooth([(-40, 1000), (120, 960), (220, 1000), (160, 1120), (-40, 1150)], '#3c4a66'), 14, 0.4))
    # свитер в разрезе куртки
    g.append(smooth([(380, 900), (540, 885), (560, 1100), (520, 1920), (440, 1920), (410, 1100)], '#1a1d33', n=4))
    g.append(ink([(540, 890), (560, 1100), (545, 1500), (520, 1920)], 2.6, 41, '#c07a5c', 0.8))   # край полы
    g.append(ink([(380, 905), (410, 1100), (430, 1500), (440, 1920)], 2.6, 42, '#8a5a4c', 0.7))
    # блики кожи: острые листья, почти вертикальные; тёплые справа, холодные слева у телефона
    n = 0
    for _ in range(9):                            # мягкие складки — объём, а не блеск
        x, y = r.uniform(0, 1080), r.uniform(950, 1850)
        if 380 < x < 560:
            continue
        g.append(blur(leaf([(x, y), (x + r.uniform(-30, 30), y + 120), (x + r.uniform(-40, 40), y + 260)], r.uniform(18, 34), '#2c1813', 0.6), 14))
    while n < 36:
        x, y = r.uniform(-10, 1080), r.uniform(900, 1920)
        if 380 < x < 560 or (100 < x < 520 and 1020 < y < 1420):
            continue
        n += 1
        L = r.uniform(60, 170) if r.random() < 0.7 else r.uniform(25, 60)
        a = math.radians(r.gauss(-78, 14) if r.random() < 0.8 else r.uniform(-40, -10))
        ux, uy = math.cos(a), math.sin(a)
        bb = r.uniform(-6, 6)
        pts = [(x, y), (x + ux * L / 2 - uy * bb, y + uy * L / 2 + ux * bb), (x + ux * L, y + uy * L)]
        q = r.random()
        if x > 560:
            col, op = ('#ffe2c4', 0.95) if q < 0.25 else ('#e0a07a', 0.9) if q < 0.7 else ('#9a5440', 0.85)
        else:
            col, op = ('#d8e6f4', 0.95) if q < 0.25 else ('#9fb6d4', 0.9) if q < 0.7 else ('#5a6a8c', 0.85)
        g.append(leaf(pts, r.uniform(6, 11) * (0.6 if L < 60 else 1), col, op, power=r.uniform(0.7, 1.3)))
    # двойная строчка вдоль верха плеча и тёплый контур-рефлекс внутри края
    g.append(ink([(760, 851), (860, 874), (960, 932), (1080, 997)], 2.2, 43, '#f2c9ae', 0.85, taper=0.15))
    g.append(ink([(760, 861), (860, 885), (958, 944), (1080, 1009)], 1.8, 44, '#f2c9ae', 0.7, taper=0.15))
    g.append(ink([(0, 1012), (110, 958), (205, 918)], 2.0, 45, '#c9d6ea', 0.7, taper=0.15))
    g.append('</g>')
    b += g
    b.append(ink(spline(top[:6], 6), 2.4, 46, '#120a0a', 0.9))
    b.append(ink(spline(top[6:], 6), 2.4, 47, '#120a0a', 0.9))
    b.append(ink([(x, y + 6) for x, y in spline(top[8:], 6)], 3.6, 48, WARM, 0.9, taper=0.3))
    b.append(smooth([(560, 790), (650, 740), (700, 860), (570, 905)], SKIN_D))
    b.append(ink([(668, 760), (690, 810), (702, 860)], 3.4, 60, WARM, 0.85, taper=0.3))
    return b


def collar(defs):
    """Меховой воротник (овчина): масса + короткие кудрявые штрихи; справа тёплый свет, слева холодный."""
    b = []
    for k, pts in enumerate(([(160, 962), (215, 905), (300, 872), (420, 880), (560, 858), (640, 808), (730, 790), (810, 812),
                              (848, 872), (805, 930), (700, 946), (560, 936), (420, 958), (310, 990), (225, 1024), (180, 1014)],)):
        sc = spline(pts, 6, closed=True)
        cid = f'cl{k}'
        defs.append(f'<clipPath id="{cid}"><polygon points="{_fmt(sc)}"/></clipPath>')
        b.append(poly(sc, '#8e7c86'))
        def pick(x, y, r):
            if x > 640 and r.random() < 0.18 + (x - 640) / 600:
                return '#f0d2b4', 0.85
            if x < 330 and r.random() < 0.15 + (330 - x) / 500:
                return '#d0dcea', 0.85
            return r.choice(['#6e5c66', '#7a6872', '#a08e96']), 0.8

        g = [f'<g clip-path="url(#{cid})">',
             blur(smooth([(700, 800), (820, 810), (850, 880), (760, 860)], WARM), 8, 0.5),
             blur(smooth([(160, 960), (240, 900), (260, 950), (190, 1010)], COOL_L), 8, 0.45),
             blur(smooth([(300, 930), (560, 900), (700, 930), (560, 950), (320, 990)], '#3e3038'), 8, 0.6)]
        g.append(dashes(sc, 520, 500 + k, pick, lambda x, y, r: r.uniform(0, 2 * math.pi), L=(8, 13), w=(1.8, 2.5), bend=4))
        g.append('</g>')
        b += g
        b.append(contour(pts, 2.2, 520 + k, pieces=3, color='#2b1b1e'))
    return b


# ------------------------------------------------------------------ голова
def head(defs):
    b = []
    skin = [(360, 405), (470, 335), (600, 330), (690, 385), (722, 480), (718, 580), (693, 680), (645, 760), (520, 805),
            (400, 765), (330, 705), (318, 680), (300, 677), (285, 668), (279, 650), (287, 630), (306, 612), (323, 588),
            (335, 557), (326, 536), (329, 500), (341, 450)]
    sk = spline(skin, 4, closed=True)
    defs.append(f'<clipPath id="sk"><polygon points="{_fmt(sk)}"/></clipPath>')
    b.append(poly(sk, SKIN))
    g = ['<g clip-path="url(#sk)">']
    # объём: тень на дальней от экрана стороне (к уху), глазницы; свет экрана на передних нижних плоскостях
    g.append(blur(smooth([(540, 470), (720, 460), (720, 660), (600, 700), (530, 600)], SKIN_D), 14, 0.7))
    g.append(blur(smooth([(392, 548), (484, 540), (488, 578), (396, 584)], SKIN_D), 8, 0.55))
    g.append(blur(smooth([(328, 604), (402, 612), (432, 660), (352, 692), (318, 664)], '#c7a4bf'), 14, 0.75))
    g.append(blur(smooth([(334, 470), (380, 462), (392, 520), (340, 530)], '#b88aa8'), 14, 0.5))
    g.append(blur(smooth([(338, 566), (352, 572), (348, 640), (332, 646)], SKIN_D), 8, 0.5))     # бок носа
    g.append(blur(f'<ellipse cx="296" cy="648" rx="12" ry="9" fill="{COOL_L}"/>', 8, 0.8))          # блик на кончике
    g.append(blur(f'<ellipse cx="470" cy="640" rx="34" ry="22" fill="#c4626e"/>', 14, 0.35))       # усталый румянец
    g.append('</g>')
    b += g
    # контур профиля и две кромки-рефлекса внутри: холодная снизу спереди (экран)
    prof = [(341, 450), (329, 500), (326, 536), (335, 557), (323, 588), (306, 612), (287, 630), (279, 650), (285, 668),
            (300, 677), (318, 680)]
    b.append(ink(prof, 2.3, 61, '#3a1e22', taper=0.1))
    b.append(ink([(x + 5, y - 2) for x, y in prof[4:10]], 3.4, 62, COOL_L, 0.9, taper=0.3))
    # морщины: лоб, межбровье, носогубка
    b.append(ink([(362, 482), (410, 474), (466, 480)], 2.0, 63, BR, 0.6))
    b.append(ink([(368, 502), (420, 496), (452, 500)], 1.8, 64, BR, 0.5))
    b.append(ink([(384, 536), (388, 556)], 1.8, 65, BR, 0.75))
    b.append(ink([(392, 534), (395, 552)], 1.6, 66, BR, 0.6))
    b.append(ink([(360, 640), (372, 668), (382, 690)], 2.0, 67, BR, 0.8))
    # нос: крыло петлёй, ноздря
    b.append(smooth([(318, 640), (342, 640), (356, 660), (344, 678), (318, 676)], SKIN))
    b.append(ink([(320, 638), (342, 642), (356, 660), (346, 676), (326, 678)], 2.6, 68, BR))
    b.append(smooth([(306, 668), (320, 664), (326, 674), (310, 677)], '#4a2530'))
    # брови: залитая полоса между двумя линиями, внутренний конец приподнят (тревога), волоски
    top_ = [(398, 530), (430, 525), (470, 528), (498, 538)]
    bot = [(400, 545), (432, 540), (468, 541), (494, 547)]
    b.append(poly(spline(top_, 6) + spline(bot, 6)[::-1], '#3a3240'))
    b.append(ink(top_, 2.2, 69, LN, 0.9, taper=0.3))
    b.append(ink(bot, 2.0, 70, LN, 0.8, taper=0.3))
    r = random.Random(71)
    for j in range(16):
        x = r.uniform(402, 492)
        y = 536 + (x - 400) * 0.06
        b.append(ink([(x, y + 5), (x + 7, y - 4)], 1.4, 700 + j, r.choice(['#1a1418', '#8a8496']), 0.85, taper=0.5))
    b.append(ink([(332, 541), (350, 534), (372, 538)], 6.0, 72, '#2c2430', taper=0.35, tip=0.3))
    # глаза: тяжёлое верхнее веко, взгляд вниз (радужка у нижнего века), мешки дугами
    for k, (x0, x1, yt, ix, rx) in enumerate(((408, 476, 575, 428, 13), (346, 374, 577, 352, 7))):
        xm = (x0 + x1) / 2
        lid = [(x0, yt + 7), (x0 + (x1 - x0) * 0.3, yt), (x0 + (x1 - x0) * 0.65, yt - 1), (x1, yt + 4)]
        low = [(x0 + 5, yt + 9), (xm, yt + 12), (x1 - 5, yt + 8)]
        eye = spline(lid, 6) + spline(low, 6)[::-1]
        cid = f'ey{k}'
        defs.append(f'<clipPath id="{cid}"><polygon points="{_fmt(eye)}"/></clipPath>')
        b.append(poly(eye, '#b7a6c0'))
        b.append(f'<g clip-path="url(#{cid})"><ellipse cx="{ix}" cy="{yt + 11}" rx="{rx}" ry="{rx * 0.9:.1f}" fill="#1e1a26"/>'
                 f'<rect x="{x0 - 5}" y="{yt - 5}" width="{x1 - x0 + 10}" height="9" fill="#4a3f52" opacity="0.65"/>'
                 f'<circle cx="{ix - rx * 0.35:.1f}" cy="{yt + 13}" r="{max(2, rx * 0.22):.1f}" fill="{COOL_L}"/></g>')
        b.append(ink(lid, 5.4 if k == 0 else 4.2, 73 + k, LN, taper=0.2))
        b.append(ink(low, 1.6, 75 + k, BR, 0.7, taper=0.4))
        if k == 0:
            b.append(ink([(412, 558), (440, 551), (470, 555)], 2.0, 77, BR, 0.85))
            b.append(ink([(410, 600), (440, 606), (474, 598)], 2.0, 78, BR, 0.9))
            b.append(ink([(420, 616), (446, 619), (466, 613)], 1.6, 79, BR, 0.65))
        else:
            b.append(ink([(348, 597), (372, 595)], 1.6, 80, BR, 0.75))
    # ухо + тёплая кромка сзади
    ear = [(612, 540), (638, 522), (668, 530), (682, 572), (675, 622), (652, 650), (626, 644), (616, 600)]
    b.append(smooth(ear, SKIN))
    b.append(smooth([(632, 548), (656, 546), (664, 590), (650, 628), (634, 616)], '#8c4f5e'))
    b.append(ink([(670, 538), (682, 572), (676, 620)], 3.4, 81, WARM, 0.9, taper=0.3))
    b.append(contour(ear, 2.6, 82, pieces=2, color=LN))
    b.append(ink([(640, 556), (654, 576), (648, 606)], 1.8, 83, LN, 0.85))
    return b


def hair(defs):
    """Волосы зачёсаны назад: масса + длинные штрихи по течению; седина у виска; тёплый контровой край."""
    b = []
    pts = [(336, 452), (334, 410), (352, 352), (392, 300), (452, 262), (530, 246), (612, 254), (690, 286), (748, 340),
           (782, 410), (790, 470), (800, 520), (770, 545), (788, 585), (750, 600), (735, 640), (705, 640), (690, 600),
           (684, 540), (660, 495), (620, 470), (570, 458), (520, 452), (480, 445), (440, 432), (400, 425), (365, 440)]
    hc = spline(pts, 5, closed=True)
    defs.append(f'<clipPath id="hr"><polygon points="{_fmt(hc)}"/></clipPath>')
    b.append(poly(hc, HAIR))

    def pick(x, y, r):
        gray = math.exp(-((x - 600) ** 2 + (y - 470) ** 2) / 9000)     # проседь у виска
        q = r.random()
        if q < 0.06 + 0.6 * gray:
            return r.choice(['#a9a4b5', '#c4bfcc']), 0.9
        if q < 0.6:
            return HAIR_D, 0.9
        return r.choice(['#4a4456', '#6f6a7a']), 0.85

    def flow(x, y, r):
        return math.radians(-30 + (x - 340) / 450 * 100 + r.gauss(0, 6))

    b.append(f'<g clip-path="url(#hr)">{blur(smooth([(560, 300), (700, 320), (760, 440), (700, 420)], "#5a4a58"), 14, 0.6)}'
             f'{dashes(hc, 650, 600, pick, flow, L=(40, 90), w=(1.6, 2.6), bend=6)}'
             + ''.join(ink([(x0, y0), (x0 + 60, y0 - 22 + (x0 - 340) * 0.12), (x0 + 130, y0 - 20 + (x0 - 340) * 0.35)], 2.0, 950 + j, HAIR_D, 0.9, taper=0.5) for j, (x0, y0) in enumerate(((360, 380), (390, 330), (430, 300), (470, 360), (520, 300), (560, 400), (600, 340))))
             + '</g>')
    b.append(ink(spline(pts[:17], 5), 2.2, 90, '#120d12', 0.9, taper=0.1))
    b.append(ink([(x - 5, y + 3) for x, y in spline(pts[5:12], 5)], 4.0, 91, WARM, 0.9, taper=0.35))
    # линия роста волос — не линией, а короткими прядями от лба внутрь
    r = random.Random(92)
    for j in range(22):
        t = r.random()
        i = int(t * 8)
        x0, y0 = pts[[21, 20, 19, 18, 17, 16, 15, 14, 13][i]]
        a = math.radians(-35 + t * 60 + r.gauss(0, 8))
        L = r.uniform(14, 26)
        b.append(ink([(x0, y0 + 2), (x0 + math.cos(a) * L, y0 + 2 + math.sin(a) * L * 0.3 - L * 0.5)], 1.8, 920 + j,
                     r.choice([HAIR, HAIR_D, '#6f6a7a']), 0.9, taper=0.6, n=3))
    return b


def beard(defs):
    """Плотная тёмная борода: масса + ~1300 коротких штрихов наружу-вниз, седые пятна на подбородке,
    чёрная сердцевина под губой, холодный свет экрана по нижнему переднему краю, тёплый — сзади у челюсти."""
    b = []
    pts = [(588, 478), (622, 498), (628, 560), (640, 640), (655, 700), (648, 770), (615, 840), (555, 893), (470, 920),
           (395, 912), (342, 878), (312, 826), (302, 765), (307, 712), (318, 690), (352, 688), (392, 678), (432, 657),
           (470, 630), (506, 606), (540, 586), (566, 556), (580, 510)]
    bc = spline(pts, 5, closed=True)
    defs.append(f'<clipPath id="bd"><polygon points="{_fmt(bc)}"/></clipPath>')
    b.append(poly(bc, BEARD))

    def pick(x, y, r):
        g = math.exp(-((x - 420) ** 2 / 5000 + (y - 830) ** 2 / 3000))      # седина на подбородке
        q = r.random()
        if q < 0.08 + 0.55 * g:
            return r.choice(['#8f8899', '#b9b3c2']), 0.9
        if q < 0.6:
            return BEARD_D, 0.95
        return r.choice(['#4a3c44', '#5a4a52']), 0.85

    def flow(x, y, r):
        return math.pi / 2 + (430 - x) / 380 + r.gauss(0, 0.18)       # вниз и наружу от центра подбородка

    g = [f'<g clip-path="url(#bd)">']
    g.append(blur(smooth([(352, 720), (430, 716), (440, 800), (370, 800)], BEARD_D), 8, 0.9))           # сердцевина под губой
    g.append(blur(smooth([(470, 860), (640, 760), (680, 900), (480, 960)], '#0e0a0d'), 14, 0.8))        # низ в тени
    g.append(blur(smooth([(560, 600), (650, 640), (660, 820), (580, 860), (540, 720)], '#0b080a'), 14, 0.8))
    g.append(blur(smooth([(300, 800), (380, 850), (470, 900), (420, 940), (300, 900)], '#5c7890'), 14, 0.55))
    g.append(dashes(bc, 1300, 700, pick, flow))
    g.append(dashes([(300, 860), (380, 905), (470, 925), (420, 950), (300, 920)], 70, 701,
                    lambda x, y, r: (r.choice([COOL, COOL_L]), 0.85), flow, L=(12, 20), w=(1.8, 2.4)))
    g.append(dashes([(600, 640), (660, 680), (650, 800), (600, 760)], 60, 702,
                    lambda x, y, r: ('#c98a6a', 0.85), flow, L=(12, 20), w=(1.8, 2.4)))
    g.append('</g>')
    b += g
    # лохматый край: пряди наружу по низу и бокам
    r = random.Random(703)
    edge = spline(pts[2:14], 6)
    for j, (x, y) in enumerate(edge[::2]):
        a = math.atan2(y - 700, x - 470) + r.gauss(0, 0.25)
        L = r.uniform(10, 22)
        b.append(ink([(x - math.cos(a) * 6, y - math.sin(a) * 6), (x + math.cos(a) * L, y + math.sin(a) * L)],
                     r.uniform(2.0, 2.8), 7100 + j, r.choice([BEARD, BEARD_D, '#4a3c44']), 0.95, taper=0.6, n=3))
    for j, (x, y) in enumerate(spline(pts[14:23], 6)[::2]):           # граница на щеке — пряди наружу, не линия
        a = math.radians(-120 + r.gauss(0, 15))
        L = r.uniform(8, 16)
        b.append(ink([(x + 3, y + 6), (x + math.cos(a) * L, y + math.sin(a) * L)], r.uniform(1.8, 2.4), 7300 + j,
                     r.choice([BEARD, BEARD_D, '#4a3c44']), 0.9, taper=0.6, n=3))
    # усы и нижняя губа
    mu = [(306, 684), (330, 676), (362, 680), (396, 692), (420, 712), (400, 722), (366, 716), (334, 712), (312, 706)]
    b.append(smooth([(338, 724), (360, 719), (386, 724), (380, 736), (355, 739)], '#9a5560'))
    b.append(ink([(340, 727), (362, 724), (384, 727)], 1.8, 705, LN, 0.8))
    mc = spline(mu, 5, closed=True)
    b.append(poly(mc, '#1a1418'))
    b.append(dashes(mc, 160, 706, lambda x, y, r: (r.choice([BEARD_D, '#4a3c44', '#7d7688']), 0.9),
                    lambda x, y, r: math.pi / 2 + (350 - x) / 160 + r.gauss(0, 0.2), L=(10, 18), w=(1.8, 2.4)))
    for j in range(14):
        x = 312 + j * 8
        y = 706 + (x - 312) * 0.08
        b.append(ink([(x, y - 4), (x - 2 + (x - 360) * 0.05, y + 10)], 2.0, 7200 + j, '#1a1418', 0.95, taper=0.6, n=3))
    return b


# ------------------------------------------------------------------ рука с телефоном
def hand_phone(defs):
    b = []
    cx, cy, ang = 300, 1180, math.radians(-18)

    def T(pts):
        c, s = math.cos(ang), math.sin(ang)
        return [(cx + x * c - y * s, cy + x * s + y * c) for x, y in pts]

    # свет экрана вверх-влево (на лицо)
    b.append(blur(f'<ellipse cx="250" cy="1040" rx="170" ry="120" fill="{COOL}"/>', 14, 0.35))
    # рукав из левого нижнего угла
    sl = [(-20, 1250), (90, 1240), (180, 1270), (235, 1330), (230, 1430), (150, 1500), (-20, 1520)]
    b.append(smooth(sl, LEATHER))
    b.append(leaf([(40, 1300), (90, 1340), (150, 1420)], 8, '#7f97b8', 0.85))
    b.append(leaf([(20, 1380), (60, 1420), (90, 1480)], 6, '#4a5675', 0.85))
    b.append(contour(sl[:5], 2.4, 800, closed=False, pieces=2, color='#120a0a'))
    b.append(ink([(0, 1258), (90, 1250), (175, 1280)], 3.0, 803, COOL_L, 0.7, taper=0.3))
    # телефон (обратная сторона) + яркая кромка экрана по верхнему и левому краю
    ph = T([(-75, -145), (75, -145), (75, 145), (-75, 145)])
    c, s = math.cos(ang), math.sin(ang)
    b.append(f'<g transform="translate({cx},{cy}) rotate({math.degrees(ang):.1f})">'
             f'<rect x="-75" y="-145" width="150" height="290" rx="22" fill="#15161f" stroke="#05060a" stroke-width="2.4"/>'
             f'<rect x="-58" y="-128" width="52" height="70" rx="14" fill="#22242e"/>'
             f'<circle cx="-40" cy="-110" r="11" fill="#0a0b10" stroke="#3a3d4c" stroke-width="2"/>'
             f'<circle cx="-40" cy="-78" r="11" fill="#0a0b10" stroke="#3a3d4c" stroke-width="2"/>'
             f'<circle cx="-18" cy="-94" r="4" fill="#d9e2ff"/></g>')
    b.append(ink(T([(-60, -147), (0, -149), (60, -147)]), 4.0, 801, COOL_L, 0.95, taper=0.2))
    b.append(ink(T([(-77, -130), (-79, -40), (-77, 60)]), 3.6, 802, COOL_L, 0.9, taper=0.2))
    b.append(blur(poly(T([(-80, -150), (80, -150), (80, -138), (-80, -138)]), COOL_L), 8, 0.6))
    # кисть: одна масса; пальцы поперёк спинки телефона разделены длинными линиями; ногти на концах
    out = T([(-150, 10), (-100, 0), (-40, 6), (30, 8), (50, 14), (58, 30), (54, 46), (60, 60), (58, 76), (50, 88), (54, 102),
             (48, 116), (36, 128), (-10, 136), (-60, 146), (-110, 160), (-150, 175), (-190, 150), (-185, 60)])
    oc = spline(out, 5, closed=True)
    defs.append(f'<clipPath id="hd"><polygon points="{_fmt(oc)}"/></clipPath>')
    b.append(poly(oc, '#a5676a'))
    b.append(f'<g clip-path="url(#hd)">'
             + blur(poly(T([(-190, 0), (60, 0), (60, 20), (-190, 24)]), COOL_L), 8, 0.6)
             + blur(smooth(T([(-180, 120), (40, 110), (40, 140), (-180, 180)]), SKIN_D), 8, 0.6) + '</g>')
    for k, ln in enumerate(([(-120, 44), (-40, 40), (40, 38)], [(-120, 78), (-40, 72), (44, 68)], [(-110, 110), (-40, 104), (40, 100)])):
        b.append(ink(T(ln), 3.4, 810 + k, LN, taper=0.15))
    for k, (x, y, h) in enumerate(((32, 22, 26), (36, 54, 26), (34, 86, 26), (26, 118, 22))):
        q = T([(x, y)])[0]
        b.append(f'<g transform="translate({q[0]:.1f},{q[1]:.1f}) rotate({math.degrees(ang):.1f})">'
                 f'<rect x="-13" y="{-h / 2}" width="24" height="{h}" rx="8" fill="#b88a8e" stroke="{LN}" stroke-width="3"/>'
                 f'<path d="M-6,{-h / 2 + 5} Q-8,0 -5,{h / 2 - 5}" fill="none" stroke="{LN}" stroke-width="1.4" opacity="0.6"/></g>')
    for k, (x, y) in enumerate(((-30, 22), (-26, 56), (-28, 88), (-34, 120), (-110, 30), (-104, 64), (-100, 96))):
        for q in range(3 if k < 4 else 2):
            o = (q - 1) * 7
            b.append(ink(T([(x + o, y - 8), (x + o - 3, y), (x + o, y + 8)]), 2.4, 820 + k * 5 + q, LN, 0.85, taper=0.45, n=3))
    b.append(ink(spline(out, 5, closed=False)[:], 3.2, 830, LN, taper=0.05))
    return b


def build():
    defs = ['<filter id="b8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>',
            '<filter id="b14" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>']
    b = background(defs)
    b += coat(defs)
    b += collar(defs)
    b.append('<g transform="rotate(-10 600 820)">')
    b += head(defs)
    b += beard(defs)
    b += hair(defs)
    b.append('</g>')
    b += hand_phone(defs)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">'
            f'<defs>{"".join(defs)}</defs>{"".join(b)}</svg>')


if __name__ == '__main__':
    from rast import rast
    import render
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    im = rast(build(), 1.0)
    fin = cap_gold(render.finish(im.convert('RGBA'), 3), 'третью ночь без сна')
    fin.save(os.path.join(out, 'scene_night.png'))
    fin.resize((540, 960)).save(os.path.join(out, 'scene_night_small.jpg'), quality=90)
    print('ok')
