"""Учебная копия героя референса (кадр 116 с, анфас на закате) — ТОЛЬКО для калибровки стиля, не для публикации.
Координаты — в кадре 1080×1920, сняты по сетке с референса.
python3 copy_dad.py OUT_DIR
"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from face import poly, smooth, line, contour, _fmt  # noqa: E402
from kit import spline  # noqa: E402

LN = '#2b1b1e'
BR = '#45241f'          # линии лица — тёмно-коричневые, не чёрные
C = dict(skin='#cf7f69', skin_l='#e6a184', skin_d='#a95d55', top='#9c907c', nose_sh='#8f8aa6',
         beard='#7e87ae', beard_d='#1e2a5a', goat='#0d0f18', goat_l='#c3cbe9', lip='#e5958a', lip_d='#b86a66',
         white='#cdbdd6', iris='#2a2440', jacket='#0e1218', ear_in='#c7705c')


def ink(pts, w, seed, col=LN, op=1.0, **kw):
    return line(pts, w, seed, col, op, **kw)


def background():
    return ('<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dba2ae"/>'
            '<stop offset="0.15" stop-color="#dfa6b0"/><stop offset="0.26" stop-color="#fbbfb4"/>'
            '<stop offset="0.36" stop-color="#ffd2b8"/><stop offset="1" stop-color="#ffd9b6"/></linearGradient>'
            '<radialGradient id="sun" cx="0.5" cy="0.3" r="0.5"><stop offset="0" stop-color="#fff1e4" stop-opacity="0.45"/>'
            '<stop offset="1" stop-color="#fff1e4" stop-opacity="0"/></radialGradient>')


def build():
    defs = [background(),
            '<filter id="b8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>',
            '<filter id="b14" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>']
    b = ['<rect width="1080" height="1920" fill="url(#sky)"/><rect width="1080" height="1920" fill="url(#sun)"/>']

    b += body(defs)

    # ---------------- голова
    skull = [(545, 161), (600, 170), (634, 190), (658, 224), (673, 258), (681, 295), (684, 330), (688, 365),
             (694, 430), (690, 520), (540, 560), (395, 520), (392, 430), (399, 365), (400, 330), (403, 300),
             (411, 268), (424, 238), (442, 208), (466, 184), (500, 169)]
    sk = spline(skull, 8, closed=True)
    defs.append(f'<clipPath id="sk"><polygon points="{_fmt(sk)}"/></clipPath>')
    # мягкое свечение заката вокруг головы
    b.append(f'<g filter="url(#b14)" opacity="0.25"><polygon points="{_fmt([(x, y - 6) for x, y in sk if y < 400])}" fill="#fff0e0"/></g>')
    b.append(poly(sk, C['skin']))
    g = ['<g clip-path="url(#sk)">']
    # светлая левая сторона лба/виска, тёплая правая
    g.append(f'<g filter="url(#b14)">{smooth([(400, 200), (500, 170), (520, 260), (470, 360), (400, 380)], C["skin_l"])}</g>')
    g.append(f'<g filter="url(#b14)">{smooth([(580, 200), (670, 220), (690, 330), (620, 340)], "#d9775e")}</g>')
    # серая «тонзура» на макушке (тень бритой головы)
    g.append(f'<g filter="url(#b14)" opacity="0.6">{smooth([(488, 205), (590, 196), (602, 238), (545, 262), (484, 240)], "#968c7e")}</g>')
    # тень в глазницах и под бровями
    g.append(f'<g filter="url(#b8)" opacity="0.6">{smooth([(410, 372), (520, 368), (530, 405), (430, 410)], C["skin_d"])}'
             f'{smooth([(560, 372), (670, 362), (660, 402), (565, 405)], C["skin_d"])}</g>')
    g.append(f'<g filter="url(#b14)" opacity="0.7">{smooth([(390, 420), (470, 430), (500, 520), (420, 540)], C["skin_d"])}'
             f'{smooth([(610, 430), (690, 420), (680, 540), (600, 520)], C["skin_d"])}'
             f'{smooth([(500, 400), (580, 400), (590, 500), (500, 500)], "#b86a5e")}</g>')
    g.append(f'<g filter="url(#b14)" opacity="0.55">{smooth([(440, 405), (500, 410), (505, 445), (450, 445)], "#e8a07e")}'
             f'{smooth([(585, 405), (650, 400), (645, 442), (590, 445)], "#e8a07e")}</g>')
    g.append(f'<g filter="url(#b14)" opacity="0.5">{smooth([(395, 400), (425, 410), (440, 520), (400, 520)], "#9e5048")}'
             f'{smooth([(690, 395), (660, 410), (640, 520), (690, 520)], "#9e5048")}</g>')
    g.append('</g>')
    b += g
    rimpts = [(399, 372), (400, 330), (403, 300), (411, 268), (424, 238), (442, 208), (466, 184), (500, 169),
              (545, 161), (600, 170), (634, 190), (658, 224), (673, 258), (681, 295), (684, 330), (688, 368)]
    b.append(ink([(x + (4 if x < 540 else -4), y + 4) for x, y in rimpts[1:-1]], 3.8, 8, '#fbd9b8', 0.95, taper=0.3))
    b.append(ink(rimpts, 2.1, 2, '#5c2a1e', taper=0.1))
    # висок/лоб: линии формы
    b.append(ink([(430, 282), (434, 312), (438, 342)], 2.2, 3, op=0.8))
    b.append(ink([(646, 280), (650, 306), (656, 332)], 2.2, 4, op=0.8))
    b.append(ink([(525, 342), (522, 356), (521, 372)], 2.4, 5, BR))
    b.append(ink([(544, 342), (548, 356), (550, 372)], 2.4, 6, BR))
    b.append(ink([(508, 334), (512, 342), (516, 352)], 2.0, 7, BR, 0.85))
    b.append(ink([(579, 330), (575, 340), (570, 351)], 2.0, 8, BR, 0.85))
    b.append(ink([(425, 330), (433, 342)], 1.8, 9, BR, 0.7))

    # ---------------- уши
    for k, ear in enumerate(([(402, 376), (386, 361), (366, 363), (352, 398), (356, 435), (368, 460), (390, 472), (404, 450)],
                             [(687, 352), (712, 345), (732, 360), (740, 392), (734, 440), (722, 462), (700, 468), (690, 440)])):
        b.append(smooth(ear, '#e3876b'))
        cx = sum(p[0] for p in ear) / len(ear)
        inner = [(cx + (x - cx) * 0.55, y * 0.9 + 405 * 0.1) for x, y in ear]
        b.append(smooth(inner, C['ear_in']))
        b.append(contour(ear, 2.8, 10 + k, pieces=2, color=LN))
        sx = -1 if k == 0 else 1
        b.append(ink([(cx + sx * 6, 372), (cx + sx * 14, 392), (cx + sx * 8, 425), (cx - sx * 2, 445)], 2.0, 12 + k))

    # ---------------- брови: залитая коричневая полоса между двумя тёмными линиями (клин к переносице)
    for k, (top, bot) in enumerate((([(416, 366), (452, 365), (490, 371), (524, 384)], [(524, 386), (492, 381), (458, 377), (430, 374)]),
                                    ([(556, 386), (592, 372), (630, 364), (668, 364)], [(652, 370), (624, 375), (592, 382), (556, 388)]))):
        band = top + bot
        b.append(smooth(band, '#5a3e37', n=6))
        hb = random.Random(200 + k)
        for j in range(14):          # волоски внутри полосы
            t = hb.uniform(0.05, 0.95)
            x = top[0][0] + (top[-1][0] - top[0][0]) * t
            y = (top[0][1] + (top[-1][1] - top[0][1]) * t) + hb.uniform(2, 7)
            b.append(ink([(x, y), (x + (14 if k == 0 else -14) * hb.uniform(0.6, 1), y + hb.uniform(-1, 2))], 1.6,
                         210 + 20 * k + j, BR, 0.7, taper=0.5, n=2))
        b.append(ink(top, 3.2, 20 + k, BR, taper=0.3))
        b.append(ink(bot, 2.6, 22 + k, BR, 0.9, taper=0.3))
        b.append(ink([top[1], top[2], top[3]], 5.0, 24 + k, BR, 0.85, taper=0.6))     # густо к переносице

    # ---------------- глаза: плоское верхнее веко, круглый низ (полукруг), крупная радужка под веком
    for k, (x0, x1, yt, yb, ix, iy) in enumerate(((433, 504, 380, 400, 471, 388), (582, 652, 378, 396, 606, 384))):
        # злой прищур: верхнее веко опускается к переносице
        yo, yi = (yt - 1, yt + 9) if k == 0 else (yt + 9, yt - 1)
        top = [(x0, yo), ((x0 + x1) / 2, (yo + yi) / 2 - 2), (x1, yi)]
        mid = (x0 + x1) / 2
        bot = [(x1, top[2][1]), (x1 - 10, yb - 4), (mid, yb), (x0 + 10, yb - 4), (x0, top[0][1])]
        sm = spline(top + bot[1:-1], 8, closed=True)
        cid = f'eye{k}'
        b.append(f'<clipPath id="{cid}"><polygon points="{_fmt(sm)}"/></clipPath>')
        b.append(poly(sm, C['white']))
        iy = yt + 6
        b.append(f'<g clip-path="url(#{cid})"><ellipse cx="{ix}" cy="{iy}" rx="14" ry="13" fill="#262230"/>'
                 f'<circle cx="{ix}" cy="{iy - 1}" r="6" fill="#16131d"/>'
                 f'<rect x="{x0 - 5}" y="{yt - 8}" width="{x1 - x0 + 10}" height="10" fill="#4a3f52" opacity="0.65"/></g>')
        b.append(ink([(x0 - 4, top[0][1] + 1)] + top[1:] + [(x1 + 3, top[2][1] + 1)], 6.5, 30 + k, BR, taper=0.25, tip=0.3))
        b.append(ink(bot[1:], 2.0, 32 + k, BR, 0.9, taper=0.3))
        # два мешка под глазом и складка к щеке
        b.append(ink([(x0 + 2, yb + 4), (mid, yb + 11), (x1 - 2, yb + 4)], 2.2, 34 + k, BR, 0.9, taper=0.3))
        b.append(ink([(x0 + 8, yb + 15), (mid, yb + 22), (x1 - 8, yb + 15)], 1.8, 36 + k, BR, 0.75, taper=0.4))
        fold = [(417, 438), (430, 470), (446, 500), (456, 522)] if k == 0 else [(612, 425), (624, 450), (636, 474), (642, 492)]
        b.append(ink(fold, 2.4, 38 + k, BR, taper=0.3))

    # ---------------- нос
    b.append(f'<g filter="url(#b8)" opacity="0.9">{smooth([(518, 392), (534, 392), (528, 470), (510, 480), (504, 440)], "#7f7d9c")}</g>')
    b.append(ink([(527, 390), (524, 420), (520, 448), (516, 466)], 2.6, 40))
    b.append(f'<g filter="url(#b8)" opacity="0.5">{smooth([(510, 470), (530, 476), (526, 490), (508, 488)], "#8a4a44")}'
             f'{smooth([(570, 470), (552, 476), (556, 490), (574, 488)], "#8a4a44")}</g>')
    b.append(f'<g filter="url(#b8)" opacity="0.45"><ellipse cx="545" cy="478" rx="16" ry="10" fill="#f0a88a"/></g>')
    b.append(ink([(514, 452), (498, 465), (497, 480), (508, 490), (526, 493)], 2.8, 41))
    b.append(ink([(568, 452), (583, 465), (584, 480), (573, 490), (556, 493)], 2.8, 42))
    b.append(ink([(526, 494), (540, 499), (556, 494)], 2.4, 43))
    b.append(ink([(506, 478), (514, 482)], 2.0, 45, op=0.8))
    b.append(ink([(574, 478), (566, 482)], 2.0, 46, op=0.8))
    b.append(ink([(560, 396), (562, 430)], 1.6, 44, op=0.4))

    # ---------------- борода: плоское светлое пятно + тёмные штрихи; чёткий геометричный низ
    beard = [(398, 428), (370, 440), (356, 480), (350, 540), (336, 600), (322, 655), (315, 705), (380, 742), (445, 775),
             (500, 800), (540, 815), (580, 800), (640, 762), (700, 718), (745, 672), (765, 640), (756, 590), (742, 540),
             (735, 480), (722, 432), (688, 420), (672, 460), (658, 500), (642, 535), (600, 512), (540, 506), (480, 512),
             (462, 535), (440, 500), (420, 462)]
    bc = spline(beard, 6, closed=True)
    defs.append(f'<clipPath id="bd"><polygon points="{_fmt(bc)}"/></clipPath>')
    b.append(poly(bc, C['beard']))
    r = random.Random(50)
    dashes = []
    for k in range(1250):        # тёмные штрихи-штриховка, почти вертикальные, с лёгким течением наружу
        x = 540 + (r.random() ** 0.7) * 225 * r.choice((-1, 1))
        y = r.uniform(415, 815)
        a = math.pi / 2 + (540 - x) / 400 + r.uniform(-0.15, 0.15)
        L = r.uniform(14, 24)
        dashes.append(ink([(x, y), (x + math.cos(a) * L * 0.5 + 1.5, y + math.sin(a) * L * 0.5), (x + math.cos(a) * L, y + math.sin(a) * L)],
                          r.uniform(2.0, 2.9), r.randrange(1 << 30),
                          '#2c3664', 0.85, taper=0.5, tip=0.1, n=3))
    shade = (f'<g filter="url(#b14)" opacity="0.45">{smooth([(430, 610), (485, 600), (490, 740), (435, 720)], "#2c3354")}'
             f'{smooth([(612, 640), (655, 640), (650, 720), (612, 740)], "#2c3354")}'
             f'{smooth([(722, 610), (775, 630), (770, 710), (720, 700)], "#22284a")}</g>'
             f'<g filter="url(#b14)" opacity="0.95">{smooth([(300, 690), (440, 740), (540, 760), (650, 730), (780, 640), (760, 760), (540, 850), (320, 760)], "#22283f")}</g>'
             f'<g filter="url(#b14)" opacity="0.55">{smooth([(320, 600), (380, 640), (420, 780), (330, 720)], "#4a5590")}'
             f'{smooth([(760, 600), (700, 640), (660, 770), (750, 690)], "#4a5590")}</g>')
    wisps = []
    for k in range(45):
        x, y = r.uniform(340, 740), r.uniform(440, 780)
        L = r.uniform(16, 34)
        dx = (540 - x) * 0.02
        wisps.append(ink([(x, y), (x + 2 + dx, y + L / 2), (x - 1 + 2 * dx, y + L)], r.uniform(1.2, 2.0), 300 + k,
                         '#b9c0da', 0.75, taper=0.5, n=3))
    b.append(f'<g clip-path="url(#bd)">{shade}{"".join(dashes)}{"".join(wisps)}</g>')
    # лохматый край: штрихи, торчащие наружу по всему контуру (тёмные и светлые)
    edge = []
    for k in range(240):
        i = r.randrange(len(bc))
        x, y = bc[i]
        if (y < 540 and 400 < x < 690) or y < 510:
            continue
        a = math.pi / 2 + (540 - x) / 700 + r.uniform(-0.3, 0.3)
        L = r.uniform(10, 22)
        col = r.choice([C['beard'], C['beard'], C['beard_d']])
        edge.append(ink([(x - math.cos(a) * 4, y - math.sin(a) * 4), (x + math.cos(a) * L, y + math.sin(a) * L)],
                        r.uniform(1.4, 2.4), 400 + k, col, 1.0, taper=0.5, n=2))
    b.append(''.join(edge))
    b.append(ink(beard[6:15], 2.2, 51, taper=0.1))
    for k in range(160):        # пучки-«дымка» по бокам: прядь наружу-вниз, светлые и серые
        side = k % 2
        y = r.uniform(500, 700)
        if side == 0:
            x = 370 - (y - 440) * 0.2 + r.uniform(-6, 4)
        else:
            x = 728 + (y - 440) * 0.14 + r.uniform(-4, 6)
        sx = -1 if side == 0 else 1
        L = r.uniform(14, 34)
        a = math.pi / 2 - sx * r.uniform(0.25, 0.7)
        col = r.choice([C['beard'], C['beard'], '#a7aecb', '#c9cee2', '#3a4166'])
        b.append(ink([(x - sx * 6, y - 6), (x + math.cos(a) * L * 0.5, y + math.sin(a) * L * 0.5),
                      (x + math.cos(a) * L + sx * 3, y + math.sin(a) * L)], r.uniform(1.3, 2.6), 800 + k, col, 0.95,
                     taper=0.55, n=3))
    b.append(ink([(404, 430), (420, 466), (442, 504), (464, 538)], 2.2, 52, taper=0.3))
    b.append(ink([(686, 424), (672, 462), (658, 500), (642, 536)], 2.2, 53, taper=0.3))
    # край к щеке: светлые пряди, заходящие на кожу вверх-внутрь
    for k in range(70):
        side = k % 2
        t = r.random()
        if side == 0:
            x, y = 405 + t * 58, 428 + t * 108
        else:
            x, y = 688 - t * 46, 422 + t * 112
        a = -math.pi / 2 + (0.5 if side == 0 else -0.5) + r.uniform(-0.3, 0.3)
        L = r.uniform(8, 18)
        b.append(ink([(x - math.cos(a) * 8, y - math.sin(a) * 8), (x + math.cos(a) * L, y + math.sin(a) * L)],
                     r.uniform(1.6, 2.6), 600 + k, r.choice([C['beard'], C['beard'], C['beard_d']]), 1.0, taper=0.5, n=2))
    # немного прядей-колючек по боковому краю
    for k in range(26):
        side = -1 if k % 2 else 1
        y = r.uniform(540, 690)
        x = 340 + (y - 430) * -0.05 if side < 0 else 745 + (y - 430) * 0.05
        b.append(ink([(x, y), (x + side * r.uniform(8, 16), y + r.uniform(10, 22))], 1.6, 60 + k, C['beard'], 1.0, taper=0.5))

    # ---------------- козлиная сердцевина: чёрная, с редкими светлыми волнистыми прядями
    goat = [(516, 556), (576, 556), (598, 590), (606, 660), (620, 728), (592, 786), (540, 822), (510, 790), (482, 730),
            (472, 660), (478, 590)]
    gc = spline(goat, 8, closed=True)
    b.append(poly(gc, C['goat']))
    defs.append(f'<clipPath id="gt"><polygon points="{_fmt(gc)}"/></clipPath>')
    wav = []
    for k in range(80):
        x, y = r.uniform(478, 612), r.uniform(560, 800)
        L = r.uniform(24, 50)
        pts = [(x + 3 * math.sin((y + t * L / 3) / 9), y + t * L / 3) for t in range(4)]
        wav.append(ink(pts, 1.4, 70 + k, C['goat_l'], 0.85, taper=0.5, tip=0.05, n=4))
    b.append(f'<g clip-path="url(#gt)">{"".join(wav)}</g>')
    for k in range(90):
        i = r.randrange(len(gc))
        x, y = gc[i]
        if y < 570:
            continue
        a = math.atan2(y - 660, x - 543) * 0.4 + math.pi / 2 * 0.6 + r.uniform(-0.3, 0.3)
        L = r.uniform(10, 24)
        b.append(ink([(x - math.cos(a) * 6, y - math.sin(a) * 6), (x + math.cos(a) * L, y + math.sin(a) * L)],
                     r.uniform(1.6, 3.0), 700 + k, C['goat'], 1.0, taper=0.5, n=2))

    # ---------------- рот: розовые доли по бокам от козлиной сердцевины
    lip = [(484, 528), (512, 514), (545, 510), (578, 514), (604, 528), (600, 550), (580, 560), (562, 552), (545, 550),
           (528, 552), (510, 560), (488, 550)]
    b.append(smooth(lip, '#bf6f62'))
    b.append(ink([(488, 550), (510, 561), (528, 553)], 2.2, 80, op=0.9))
    b.append(ink([(562, 553), (580, 561), (600, 550)], 2.2, 81, op=0.9))
    b.append(ink([(486, 532), (512, 520), (545, 516), (578, 520), (602, 532)], 2.8, 82, taper=0.3))


    # ---------------- усы: светлая полоса, контур, штрихи
    st = [(434, 536), (468, 508), (505, 492), (540, 489), (575, 492), (612, 508), (648, 536), (656, 556), (624, 546),
          (590, 514), (545, 508), (498, 514), (458, 540), (428, 556)]
    stc = spline(st, 8, closed=True)
    defs.append(f'<clipPath id="st"><polygon points="{_fmt(stc)}"/></clipPath>')
    b.append(poly(stc, C['beard']))
    sd = [ink([(x, y), (x + (x - 540) * 0.03, y + 10)], 1.8, 90 + k, C['beard_d'], 0.8, taper=0.5, n=2)
          for k, (x, y) in enumerate((r.uniform(440, 645), r.uniform(486, 540)) for _ in range(170))]
    b.append(f'<g clip-path="url(#st)">{"".join(sd)}</g>')
    b.append(ink(st[:7], 2.4, 95, taper=0.3))
    for k in range(90):        # лохматый низ и концы усов
        i = r.randrange(7, len(stc)) if k % 3 else r.randrange(len(stc))
        x, y = stc[i]
        L = r.uniform(6, 14)
        a = math.pi / 2 + (540 - x) / 260 + r.uniform(-0.3, 0.3)
        b.append(ink([(x - math.cos(a) * 5, y - math.sin(a) * 5), (x + math.cos(a) * L, y + math.sin(a) * L)],
                     r.uniform(1.4, 2.4), 900 + k, r.choice([C['beard'], '#a7aecb', '#252c4f']), 1.0, taper=0.5, n=2))
    b += girl(defs)
    b += hand(defs)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">'
            f'<defs>{"".join(defs)}</defs>{"".join(b)}</svg>')



# ======================================================================= тело, дочь, рука
LEATHER, HOODIE = '#08090f', '#141c2a'
HL, HL2 = '#7889ab', '#c9d3ec'
TEETH = '#b4b6cc'


def leaf(pts, w, col, op=1.0, n=24, power=0.8):
    """Острый «лист»: полигон вдоль кривой, полуширина w/2·sin(πt)^power — блик на коже, острые оба конца."""
    c = spline(pts, max(2, n // (len(pts) - 1)))
    m = len(c)
    left, right = [], []
    for i, (x, y) in enumerate(c):
        t = i / (m - 1)
        x0, y0 = c[max(i - 1, 0)]
        x1, y1 = c[min(i + 1, m - 1)]
        dx, dy = x1 - x0, y1 - y0
        L = math.hypot(dx, dy) or 1
        hw = w / 2 * math.sin(math.pi * t) ** power
        left.append((x - dy / L * hw, y + dx / L * hw))
        right.append((x + dy / L * hw, y - dx / L * hw))
    return poly(left + right[::-1], col, f' opacity="{op:.2f}"')


def _zipper(p0, p1, step, th, seed, bend=0.0):
    """Молния: ряд скруглённых светлых зубцов вдоль отрезка (с лёгким изгибом)."""
    out = []
    dx, dy = p1[0] - p0[0], p1[1] - p0[1]
    L = math.hypot(dx, dy)
    ang = math.degrees(math.atan2(dy, dx))
    n = int(L // step)
    for i in range(n + 1):
        t = i / max(n, 1)
        x = p0[0] + dx * t + bend * math.sin(math.pi * t) * (-dy / L)
        y = p0[1] + dy * t + bend * math.sin(math.pi * t) * (dx / L)
        off = th * 0.1 * (1 if i % 2 else -1)          # два ряда зубцов вперемешку
        out.append(f'<rect x="{-step * 0.45:.1f}" y="{-th / 2 + off:.1f}" width="{step * 1.02:.1f}" height="{th:.1f}" rx="3" '
                   f'fill="{TEETH}" stroke="#05060a" stroke-width="1.8" '
                   f'transform="translate({x:.1f},{y:.1f}) rotate({ang:.1f})"/>')
    return ''.join(out)


def body(defs):
    b = []
    r = random.Random(77)
    # кожанка — вся нижняя часть кадра
    sh = [(0, 767), (60, 730), (120, 698), (180, 672), (210, 636), (240, 606), (270, 588), (300, 562), (330, 537),
          (380, 520), (540, 560), (700, 505), (750, 516), (780, 538), (810, 551), (840, 564), (870, 596), (900, 628),
          (930, 676), (990, 710), (1050, 743), (1080, 756), (1080, 1920), (0, 1920)]
    shc = spline(sh[:-2], 6) + sh[-2:]
    defs.append(f'<clipPath id="lj"><polygon points="{_fmt(shc)}"/></clipPath>')
    b.append(poly(shc, LEATHER))
    g = ['<g clip-path="url(#lj)">']
    # тёплый закатный свет на верхе плеч (бурая кожа), уходит в чёрное
    g.append('<g filter="url(#b14)">'
             + smooth([(-40, 772), (60, 734), (120, 702), (185, 676), (190, 712), (100, 762), (-40, 812)], '#6a3530')
             + smooth([(920, 680), (990, 714), (1100, 758), (1100, 800), (960, 750)], '#6a3530')
             + '</g>')
    defs.append('<linearGradient id="hoodL" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="#8c4a40"/>'
                '<stop offset="0.75" stop-color="#4a2a2c"/><stop offset="1" stop-color="#1a2131"/></linearGradient>'
                '<linearGradient id="hoodR" x1="1" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#86463d"/>'
                '<stop offset="0.75" stop-color="#45282c"/><stop offset="1" stop-color="#1a2131"/></linearGradient>')
    # капюшон худи за бородой
    g.append(smooth([(330, 600), (420, 540), (540, 580), (700, 530), (790, 600), (800, 800), (640, 870), (440, 870),
                     (320, 800)], '#0f141e'))
    hoodL = [(178, 660), (205, 618), (240, 592), (290, 562), (332, 537), (380, 540), (392, 700), (330, 765), (260, 760),
             (205, 732), (182, 694)]
    hoodR = [(745, 515), (790, 540), (830, 560), (870, 592), (905, 640), (925, 674), (915, 712), (890, 742), (820, 754),
             (760, 726), (745, 640)]
    g.append(smooth(hoodL, 'url(#hoodL)', n=6))
    g.append(smooth(hoodR, 'url(#hoodR)', n=6))
    g.append(ink(spline([hoodL[-1]] + hoodL[:5], 6) , 2.4, 1007, '#2a1416', 0.9, taper=0.1))
    g.append(ink(spline([hoodL[0], hoodL[-1], hoodL[-2], hoodL[-3], hoodL[-4]], 6), 2.2, 1008, '#2a1416', 0.85, taper=0.2))
    g.append(ink(spline(hoodR[:9], 6), 2.4, 1009, '#2a1416', 0.9, taper=0.1))
    g.append(ink([(230, 640), (215, 690), (235, 735)], 1.8, 1010, '#3a1e1e', 0.6))
    g.append(ink([(880, 620), (870, 680), (840, 730)], 1.8, 1011, '#3a1e1e', 0.6))
    # кожа не чисто чёрная: сверху холодный тёмно-синий отлив
    g.append(f'<g filter="url(#b14)" opacity="0.28">{smooth([(-20, 800), (200, 700), (360, 820), (420, 1150), (200, 1250), (-20, 1200)], "#1a2236")}'
             f'{smooth([(-20, 1500), (150, 1450), (300, 1600), (250, 1900), (-20, 1900)], "#141b2c")}</g>')
    # блики кожи: отдельные острые «щепки», заострённые с обоих концов, в основном почти вертикальные
    def lapel_x(y):
        if y < 850:
            return 340
        if y < 1283:
            return 347 + (y - 850) / 433 * 109
        return 452
    slivers = 0
    tries = 0
    while slivers < 75 and tries < 2000:
        tries += 1
        x, y = r.uniform(-10, 1080), r.uniform(780, 1920)
        left = x < lapel_x(y) - 15
        right = (x > 960 and y < 1000 and y > 770) or (x > 640 and y > 1640)
        if not (left or right):
            continue
        slivers += 1
        L = r.uniform(60, 170) if r.random() < 0.7 else r.uniform(25, 60)
        a = math.radians(r.gauss(-78, 14) if r.random() < 0.8 else r.uniform(-40, -10))
        ux, uy = math.cos(a), math.sin(a)
        bend = r.uniform(-6, 6)
        pts = [(x, y), (x + ux * L / 2 - uy * bend, y + uy * L / 2 + ux * bend), (x + ux * L, y + uy * L)]
        q = r.random()
        col, op = (('#b4c2e6', 0.95) if q < 0.2 else ('#8296c6', 0.9) if q < 0.6 else ('#56699a', 0.85))
        g.append(leaf(pts, r.uniform(4, 9) * (0.6 if L < 60 else 1), col, op, power=r.uniform(0.7, 1.3)))
    # худи спереди, между полами куртки
    g.append(ink([(200, 712), (250, 760), (300, 800), (380, 812)], 2.2, 1005, '#0d0f16', 0.8))
    g.append(ink([(870, 736), (930, 742), (998, 702)], 2.2, 1006, '#0d0f16', 0.8))
    g.append(smooth([(350, 850), (420, 815), (540, 805), (700, 805), (820, 840), (840, 1000), (720, 1120), (640, 1300),
                     (620, 1940), (452, 1940), (454, 1290), (430, 1160), (380, 960)], HOODIE, n=4))
    g.append(ink([(470, 840), (474, 950), (478, 1070)], 3.0, 1001, '#070a10', 0.95))
    g.append(ink([(612, 836), (607, 950), (604, 1060)], 3.0, 1002, '#070a10', 0.95))
    g.append(ink([(540, 820), (545, 1000), (548, 1300), (550, 1900)], 1.8, 1003, '#0a0e16', 0.7))
    # швы на плече (двойная строчка)
    g.append(ink([(0, 781), (95, 731), (182, 686)], 2.2, 1200, '#f2c9ae', 0.9, taper=0.15))
    g.append(ink([(0, 792), (97, 742), (186, 697)], 1.8, 1201, '#f2c9ae', 0.75, taper=0.15))
    g.append(ink([(920, 692), (990, 727), (1080, 770)], 2.2, 1202, '#f2c9ae', 0.85, taper=0.15))
    g.append(ink([(916, 704), (986, 739), (1080, 782)], 1.8, 1207, '#f2c9ae', 0.7, taper=0.15))
    g.append('</g>')
    b += g
    # контур плеч
    b.append(ink([(0, 767), (60, 730), (120, 698), (180, 672)], 2.4, 1203, '#2a1416', 0.9))
    b.append(ink([(180, 672), (210, 636), (240, 606), (270, 588), (300, 562), (330, 537)], 2.4, 1208, '#2a1416', 0.9))
    b.append(ink([(750, 516), (780, 538), (810, 551), (840, 564), (870, 596), (900, 628)], 2.4, 1204, '#2a1416', 0.9))
    b.append(ink([(900, 628), (930, 676), (990, 710), (1050, 743), (1080, 756)], 2.4, 1209, '#2a1416', 0.9))
    # левый воротник-лацкан с заклёпками
    col = [(140, 845), (178, 812), (240, 797), (345, 794), (334, 816), (262, 830), (196, 846), (160, 858)]
    b.append(poly(spline(col, 6, closed=True), '#0e1119'))
    b.append(ink(col[:5], 2.4, 1210, '#9aa6c0', 0.9, taper=0.2))
    b.append(ink([col[4], col[5], col[6], col[7], col[0]], 2.0, 1218, '#9aa6c0', 0.8, taper=0.2))
    b.append(ink([(222, 893), (280, 850), (347, 807)], 2.0, 1211, '#9aa6c0', 0.8))
    b.append(ink([(150, 845), (160, 885), (205, 900)], 2.0, 1212, '#9aa6c0', 0.7))
    b.append(ink([(347, 853), (380, 960), (430, 1160), (456, 1283), (453, 1500), (452, 1920)], 2.6, 1213, '#9aa6c0', 0.85))
    # пояс куртки и хлястик внизу
    b.append(ink([(0, 1762), (150, 1770), (300, 1780), (445, 1792)], 2.4, 1230, '#9aa6c0', 0.8))
    b.append(ink([(0, 1800), (150, 1808), (300, 1818), (445, 1830)], 1.8, 1231, '#9aa6c0', 0.5))
    b.append('<rect x="168" y="1752" width="34" height="190" rx="10" fill="#0b0d14" stroke="#9aa6c0" stroke-width="2.4"/>')
    b.append('<ellipse cx="185" cy="1900" rx="13" ry="20" fill="none" stroke="#b4b6cc" stroke-width="3"/>')
    b.append(ink([(640, 1300), (622, 1600), (620, 1920)], 1.6, 1214, '#2e3850', 0.6))
    # правый воротник
    lap = [(870, 728), (958, 862), (752, 818)]
    b.append(poly(lap, '#0d1018'))
    b.append(ink([lap[2], lap[0], lap[1], lap[2]], 2.4, 1215, '#9aa6c0', 0.9, taper=0.15))
    b.append(ink([(958, 862), (1010, 880), (1080, 905)], 2.2, 1216, '#9aa6c0', 0.8))
    b.append(ink([(960, 760), (1020, 800), (1080, 830)], 1.8, 1217, '#9aa6c0', 0.6))
    for (x, y, rr) in ((183, 820, 10), (205, 925, 10), (926, 834, 9)):
        b.append(f'<circle cx="{x}" cy="{y}" r="{rr}" fill="#c9d1e2" stroke="#05060a" stroke-width="2"/>'
                 f'<circle cx="{x - 3}" cy="{y - 3}" r="{rr * 0.35:.1f}" fill="#ffffff" opacity="0.8"/>')
    # молнии
    b.append(_zipper((160, 937), (460, 1283), 13, 12, 10, bend=6))
    b.append(_zipper((262, 1047), (250, 1920), 14, 13, 11, bend=-8))
    b.append(_zipper((128, 1030), (222, 1100), 13, 12, 12))
    b.append(_zipper((205, 1425), (30, 1640), 13, 12, 13))
    b.append('<g transform="translate(126,1016) rotate(-24)"><rect x="-11" y="0" width="22" height="58" rx="5" fill="#b4b6cc" '
             'stroke="#05060a" stroke-width="2.2"/><rect x="-4" y="30" width="8" height="18" rx="3" fill="#05060a"/></g>')
    b.append('<g transform="translate(212,1416) rotate(36)"><rect x="-10" y="-52" width="20" height="50" rx="5" fill="#b4b6cc" '
             'stroke="#05060a" stroke-width="2.2"/><rect x="-4" y="-42" width="8" height="16" rx="3" fill="#05060a"/></g>')
    return b


def girl(defs):
    b = []
    r = random.Random(91)
    HAIR = '#110f16'
    SK, SKD = '#b47a86', '#986270'
    hair = [(598, 950), (612, 895), (660, 862), (740, 846), (820, 852), (900, 876), (975, 910), (1045, 948), (1090, 975),
            (1090, 1250), (1010, 1230), (950, 1200), (930, 1260), (880, 1300), (830, 1312), (790, 1335), (772, 1400),
            (762, 1500), (742, 1600), (702, 1662), (640, 1662), (606, 1560), (596, 1400), (592, 1200), (590, 1050)]
    hc = spline(hair, 6, closed=True)
    defs.append(f'<clipPath id="hr"><polygon points="{_fmt(hc)}"/></clipPath>')
    b.append(poly(hc, HAIR))
    st = []
    crown = (745, 870)
    for k in range(150):          # пряди: тонкие светлые линии по течению волос от макушки
        zone = r.random()
        if zone < 0.45:           # левая сторона — вниз длинными локонами
            x, y = r.uniform(598, 770), r.uniform(900, 1620)
            a = math.radians(r.uniform(80, 100) - (x - 680) * 0.05)
        elif zone < 0.8:          # верх-право — от макушки вправо-вниз
            x, y = r.uniform(760, 1080), r.uniform(860, 1000)
            a = math.atan2(y - crown[1] + 40, x - crown[0]) + r.uniform(-0.15, 0.15)
        else:                     # за ухом — вниз
            x, y = r.uniform(950, 1080), r.uniform(980, 1230)
            a = math.radians(r.uniform(75, 105))
        L = r.uniform(40, 140)
        bend = r.uniform(-10, 10)
        pts = [(x, y), (x + math.cos(a) * L / 2 - math.sin(a) * bend, y + math.sin(a) * L / 2 + math.cos(a) * bend),
               (x + math.cos(a) * L, y + math.sin(a) * L)]
        st.append(ink(pts, r.uniform(1.0, 2.0), 1300 + k, r.choice(['#45434f', '#55525f', '#827e8c']), r.uniform(0.5, 0.9),
                      taper=0.6, n=4))
    b.append(f'<g clip-path="url(#hr)">{"".join(st)}</g>')
    b.append(ink(hair[:9], 2.0, 1399, '#0c080a', 0.8))
    # шея
    b.append(smooth([(866, 1230), (902, 1215), (912, 1310), (870, 1318)], SKD))
    # лицо: верх — диагональная линия волос, левый низ закрыт прядью
    face = [(632, 968), (668, 962), (705, 976), (745, 992), (800, 1015), (842, 1030), (880, 1042), (888, 1100), (886, 1170), (878, 1238),
            (840, 1280), (792, 1272), (745, 1240), (705, 1205), (670, 1165), (641, 1120), (626, 1050)]
    fc = spline(face, 8, closed=True)
    defs.append(f'<clipPath id="gf"><polygon points="{_fmt(fc)}"/></clipPath>')
    b.append(poly(fc, SK))
    b.append(f'<g clip-path="url(#gf)"><g filter="url(#b14)">'
             f'<ellipse cx="800" cy="1135" rx="32" ry="22" fill="#d46676" opacity="0.8"/>'
             f'<ellipse cx="690" cy="1160" rx="22" ry="16" fill="#d46676" opacity="0.65"/>'
             f'<g opacity="0.45">{smooth([(850, 1040), (895, 1050), (890, 1250), (845, 1260)], SKD)}</g></g></g>')
    b.append(contour(face[6:12], 2.4, 1400, closed=False, pieces=2, color=LN))
    b.append(ink([(632, 968), (624, 1010), (626, 1060), (641, 1120)], 2.2, 1401, LN, 0.9))
    b.append(ink([(641, 1120), (705, 1205), (792, 1272)], 2.0, 1406, '#0c080a', 0.8))
    b.append(ink([(668, 962), (745, 992), (842, 1030), (880, 1042)], 2.0, 1407, '#0c080a', 0.8))
    # ухо
    ear = [(884, 1030), (912, 1018), (944, 1032), (950, 1068), (938, 1100), (910, 1112), (890, 1104)]
    b.append(smooth(ear, SK))
    b.append(contour(ear, 2.2, 1402, pieces=2, color=LN))
    b.append(ink([(916, 1040), (928, 1062), (918, 1088)], 1.8, 1403, LN, 0.85))
    # брови: густые, со штрихами
    b.append(ink([(712, 1064), (745, 1046), (788, 1036)], 5.5, 1404, LN, taper=0.3, tip=0.4))
    for j in range(6):
        x = 716 + j * 12
        b.append(ink([(x, 1062 - j * 4.5), (x + 8, 1052 - j * 4.5)], 1.6, 1440 + j, LN, 0.8, taper=0.5))
    b.append(ink([(641, 1113), (674, 1102)], 4.5, 1405, LN, taper=0.3, tip=0.4))
    # закрытые глаза: дуга + ресницы вниз
    for k, (pts, lash) in enumerate((([(752, 1098), (780, 1100), (808, 1086)], 5), ([(651, 1132), (674, 1138), (698, 1128)], 4))):
        b.append(ink(pts, 2.6, 1410 + k, LN, taper=0.25))
        for j in range(lash):
            t = (j + 1) / (lash + 1)
            x = pts[0][0] + (pts[2][0] - pts[0][0]) * t
            y = pts[0][1] + (pts[2][1] - pts[0][1]) * t + 2
            b.append(ink([(x, y), (x - 2, y + 9)], 1.6, 1420 + 10 * k + j, LN, taper=0.6))
    b.append(ink([(758, 1080), (782, 1076), (806, 1068)], 1.6, 1430, LN, 0.6))
    # нос, улыбка, губы
    b.append(ink([(716, 1170), (726, 1184), (720, 1192)], 2.0, 1431, LN))
    b.append(smooth([(728, 1212), (752, 1200), (778, 1194), (772, 1210), (746, 1222)], '#c4586a'))
    b.append(ink([(738, 1208), (764, 1200), (790, 1182)], 2.2, 1432, LN, taper=0.3))
    b.append(ink([(786, 1178), (794, 1186)], 1.6, 1433, LN, 0.8))
    return b


def hand(defs):
    b = []
    SK, SKD = '#be7d6b', '#9c5e50'
    hr = random.Random(55)
    back = [(846, 1392), (872, 1318), (912, 1258), (994, 1218), (1090, 1198), (1090, 1630), (1040, 1610),
            (980, 1570), (920, 1520), (870, 1460)]
    b.append(smooth(back, SK))
    # костяшки: группы коротких складок
    for j, (x, y) in enumerate(((935, 1262), (1000, 1240), (1055, 1232))):
        for q in range(3):
            b.append(ink([(x - 14 + q * 3, y + q * 7), (x + 10 + q * 2, y - 4 + q * 7)], 1.8, 1600 + j * 5 + q, LN, 0.8, taper=0.5))
    # 4 согнутых пальца (средние фаланги) от костяшки к ногтю; передний — левый
    fingers = [((944, 1257), (873, 1414)), ((1016, 1271), (926, 1482)), ((1066, 1329), (984, 1532)), ((1094, 1421), (1048, 1579))]
    for i, (kn, nail) in reversed(list(enumerate(fingers))):
        dx, dy = nail[0] - kn[0], nail[1] - kn[1]
        L = math.hypot(dx, dy)
        ux, uy = dx / L, dy / L
        nx, ny = -uy, ux
        w = 37
        ex, ey = nail[0] + ux * 6, nail[1] + uy * 6          # кончик пальца сразу за ногтем
        mx, my = kn[0] + dx * 0.5, kn[1] + dy * 0.5
        cap = [(kn[0] + nx * w, kn[1] + ny * w), (mx + nx * w * 1.08, my + ny * w * 1.08), (ex + nx * w * 0.95, ey + ny * w * 0.95),
               (ex + nx * w * 0.55 + ux * 18, ey + ny * w * 0.55 + uy * 18), (ex + ux * 24, ey + uy * 24),
               (ex - nx * w * 0.55 + ux * 18, ey - ny * w * 0.55 + uy * 18), (ex - nx * w * 0.95, ey - ny * w * 0.95),
               (mx - nx * w * 1.04, my - ny * w * 1.04), (kn[0] - nx * w, kn[1] - ny * w)]
        b.append(smooth(cap, SK, n=6))
        b.append(f'<g filter="url(#b8)" opacity="0.45">{smooth([cap[0], cap[1], cap[2], (ex + nx * w * 0.3, ey + ny * w * 0.3), (kn[0] + nx * w * 0.3, kn[1] + ny * w * 0.3)], SKD)}</g>')
        b.append(ink(spline(cap[:8], 6), 2.8, 1610 + i, LN, taper=0.15))
        # ноготь — скруглённый квадрат, светлее кожи
        ang = math.degrees(math.atan2(dy, dx)) - 90
        b.append(f'<rect x="-23" y="-20" width="46" height="42" rx="12" fill="#c4846f" stroke="{LN}" stroke-width="3" '
                 f'transform="translate({nail[0] + ux * 4:.1f},{nail[1] + uy * 4:.1f}) rotate({ang:.1f})"/>')
        cx0, cy0 = nail[0] - ux * 10, nail[1] - uy * 10       # кутикула — светлая дуга у основания ногтя
        b.append(ink([(cx0 + nx * 16, cy0 + ny * 16), (cx0 - ux * 3, cy0 - uy * 3), (cx0 - nx * 16, cy0 - ny * 16)], 2.0,
                     1640 + i, '#e0a892', 0.8, taper=0.3))
        # складки суставов: 3 короткие дуги поперёк пальца
        for t in (0.3, 0.62):
            cx, cy = kn[0] + dx * t, kn[1] + dy * t
            for q in range(hr.choice((3, 4))):
                o = (q - 1.5) * 8
                a0 = (cx + ux * o + nx * w * 0.85, cy + uy * o + ny * w * 0.85)
                am = (cx + ux * (o + 4) + nx * w * 0.45, cy + uy * (o + 4) + ny * w * 0.45)
                a1 = (cx + ux * (o + 3) - nx * w * 0.05, cy + uy * (o + 3) - ny * w * 0.05)
                b.append(ink([a0, am, a1], hr.uniform(1.8, 2.4), 1620 + i * 10 + q + int(t * 7), LN, 0.85, taper=0.45, n=3))
    b.append(ink([(912, 1258), (994, 1218), (1090, 1198)], 2.6, 1660, LN, taper=0.1))
    return b


def cap_gold(im, txt, y=1512, size=80):
    """Субтитр как у референса: золотой (#ddac19), строчные, тёмная обводка, тень."""
    from PIL import Image, ImageDraw, ImageFont, ImageFilter
    import render
    F = ImageFont.truetype(render.FONT, size)
    W, H = im.size
    layer = Image.new('RGBA', (W, H))
    d = ImageDraw.Draw(layer)
    bb = d.textbbox((0, 0), txt, font=F, stroke_width=7)
    x, yy = (W - (bb[2] - bb[0])) / 2 - bb[0], y - (bb[3] - bb[1]) / 2 - bb[1]
    sh = Image.new('RGBA', (W, H))
    ImageDraw.Draw(sh).text((x, yy + 6), txt, font=F, fill=(20, 8, 4, 150), stroke_width=9, stroke_fill=(20, 8, 4, 150))
    sh = sh.filter(ImageFilter.GaussianBlur(5))
    d.text((x, yy), txt, font=F, fill=(226, 176, 28, 255), stroke_width=7, stroke_fill=(24, 12, 8, 255))
    out = im.convert('RGBA')
    out.alpha_composite(sh)
    out.alpha_composite(layer)
    return out.convert('RGB')

if __name__ == '__main__':
    from PIL import Image, ImageChops
    import numpy as np
    from rast import rast
    import render
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    ours = rast(build(), 1.0).convert('RGB')
    pass
    fin = cap_gold(render.finish(ours.convert('RGBA'), 3), 'опасный мужчина')
    fin.save(os.path.join(out, 'copy_full.png'))
    ref = Image.open('/tmp/claude-0/s/556616376449/scratchpad/deep/ref1080.png').convert('RGB')
    box = (240, 120, 840, 960)
    a, c = ref.crop(box), fin.crop(box)
    blend = Image.blend(a, c, 0.5)
    sheet = Image.new('RGB', (600 * 3 + 20, 840), 'white')
    for i, t in enumerate((a, c, blend)):
        sheet.paste(t, (i * 610, 0))
    sheet.save(os.path.join(out, 'copy_cmp.jpg'), quality=90)
    d = np.abs(np.asarray(a).astype(int) - np.asarray(c).astype(int)).mean()
    print('mean abs diff (0..255):', round(float(d), 1))
