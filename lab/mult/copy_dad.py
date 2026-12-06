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
C = dict(skin='#cf7f69', skin_l='#e6a184', skin_d='#a95d55', top='#9c907c', nose_sh='#8f8aa6',
         beard='#7f87ab', beard_d='#1e2a5a', goat='#0d0f18', goat_l='#c3cbe9', lip='#e5958a', lip_d='#b86a66',
         white='#cdc4e2', iris='#2a2440', jacket='#0e1218', ear_in='#b86a5c')


def ink(pts, w, seed, col=LN, op=1.0, **kw):
    return line(pts, w, seed, col, op, **kw)


def background():
    return ('<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dea9ae"/>'
            '<stop offset="0.15" stop-color="#e2adaf"/><stop offset="0.26" stop-color="#fbbda7"/>'
            '<stop offset="0.36" stop-color="#ffd0aa"/><stop offset="1" stop-color="#ffd9b6"/></linearGradient>'
            '<radialGradient id="sun" cx="0.5" cy="0.3" r="0.5"><stop offset="0" stop-color="#fff1e4" stop-opacity="0.9"/>'
            '<stop offset="1" stop-color="#fff1e4" stop-opacity="0"/></radialGradient>')


def build():
    defs = [background(),
            '<filter id="b8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>',
            '<filter id="b14" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>']
    b = ['<rect width="1080" height="1920" fill="url(#sky)"/><rect width="1080" height="1920" fill="url(#sun)"/>']

    b += body(defs)

    # ---------------- голова
    skull = [(545, 161), (600, 165), (640, 183), (662, 212), (674, 250), (681, 290), (684, 330), (688, 365),
             (694, 430), (690, 520), (540, 560), (395, 520), (392, 430), (399, 365), (400, 330), (402, 295),
             (408, 258), (420, 225), (438, 198), (465, 177), (500, 165)]
    sk = spline(skull, 8, closed=True)
    defs.append(f'<clipPath id="sk"><polygon points="{_fmt(sk)}"/></clipPath>')
    # мягкое свечение заката вокруг головы
    b.append(f'<g filter="url(#b14)" opacity="0.7"><polygon points="{_fmt([(x, y - 6) for x, y in sk if y < 400])}" fill="#fff0e0"/></g>')
    b.append(poly(sk, C['skin']))
    g = ['<g clip-path="url(#sk)">']
    # светлая левая сторона лба/виска, тёплая правая
    g.append(f'<g filter="url(#b14)">{smooth([(400, 200), (500, 170), (520, 260), (470, 360), (400, 380)], C["skin_l"])}</g>')
    g.append(f'<g filter="url(#b14)">{smooth([(580, 200), (670, 220), (690, 330), (620, 340)], "#d9775e")}</g>')
    # серая «тонзура» на макушке (тень бритой головы)
    g.append(f'<g filter="url(#b14)" opacity="0.85">{smooth([(515, 215), (560, 205), (575, 250), (545, 275), (510, 255)], C["top"])}</g>')
    # тень в глазницах и под бровями
    g.append(f'<g filter="url(#b8)" opacity="0.6">{smooth([(410, 372), (520, 368), (530, 405), (430, 410)], C["skin_d"])}'
             f'{smooth([(560, 372), (670, 362), (660, 402), (565, 405)], C["skin_d"])}</g>')
    g.append(f'<g filter="url(#b14)" opacity="0.7">{smooth([(390, 420), (470, 430), (500, 520), (420, 540)], C["skin_d"])}'
             f'{smooth([(610, 430), (690, 420), (680, 540), (600, 520)], C["skin_d"])}'
             f'{smooth([(500, 400), (580, 400), (590, 500), (500, 500)], "#b86a5e")}</g>')
    g.append('</g>')
    b += g
    rimpts = [(399, 372), (400, 330), (402, 295), (408, 258), (420, 225), (438, 198), (465, 177), (500, 165),
              (545, 161), (600, 165), (640, 183), (662, 212), (674, 250), (681, 290), (684, 330), (688, 368)]
    b.append(ink([(x + (8 if x < 540 else -8), y + 8) for x, y in rimpts[2:-2]], 4, 8, '#fff2e6', 0.6, taper=0.3))
    b.append(f'<g filter="url(#b8)">' + ink([(x + (-5 if x < 540 else 5), y - 4) for x, y in rimpts], 8, 9, '#fff3e6', 0.8, taper=0.2) + '</g>')
    b.append(ink(rimpts, 2.4, 2, '#3a1a16', taper=0.1))
    # висок/лоб: линии формы
    b.append(ink([(430, 282), (434, 312), (438, 342)], 2.2, 3, op=0.8))
    b.append(ink([(646, 280), (650, 306), (656, 332)], 2.2, 4, op=0.8))
    b.append(ink([(512, 338), (520, 356), (527, 372)], 2.6, 5))
    b.append(ink([(566, 344), (558, 358), (552, 372)], 2.6, 6))
    b.append(ink([(526, 350), (534, 368)], 1.8, 7, op=0.8))

    # ---------------- уши
    for k, ear in enumerate(([(402, 372), (386, 356), (366, 358), (352, 395), (356, 435), (368, 460), (390, 472), (404, 450)],
                             [(686, 360), (712, 346), (732, 360), (740, 392), (734, 440), (722, 462), (700, 468), (690, 440)])):
        b.append(smooth(ear, C['skin']))
        cx = sum(p[0] for p in ear) / len(ear)
        inner = [(cx + (x - cx) * 0.55, y * 0.9 + 405 * 0.1) for x, y in ear]
        b.append(smooth(inner, C['ear_in']))
        b.append(contour(ear, 2.8, 10 + k, pieces=2, color=LN))
        sx = -1 if k == 0 else 1
        b.append(ink([(cx + sx * 6, 372), (cx + sx * 14, 392), (cx + sx * 8, 425), (cx - sx * 2, 445)], 2.0, 12 + k))

    # ---------------- брови: толстые тёмные мазки, внутренние концы сведены вниз
    b.append(ink([(440, 370), (472, 372), (500, 377), (520, 384)], 6.5, 20, taper=0.4, tip=0.3))
    b.append(ink([(414, 364), (445, 362), (478, 366)], 2.6, 22, taper=0.3))
    b.append(ink([(562, 384), (585, 376), (615, 369), (642, 364)], 6.5, 21, taper=0.4, tip=0.3))
    b.append(ink([(600, 364), (632, 358), (666, 360)], 2.6, 23, taper=0.3))

    # ---------------- глаза: белок снизу, верхнее веко срезает (злой прищур)
    for k, (o, i, low) in enumerate((((432, 382), (520, 392), (458, 400)), ((655, 380), (580, 386), (622, 398)))):
        top = [o, ((o[0] + i[0]) / 2, min(o[1], i[1]) + 1), i]
        bot = [i, (low[0] + (12 if k == 0 else -12), low[1] + 1), low, o]
        eye = top + bot[1:-1]
        sm = spline(eye, 8, closed=True)
        cid = f'eye{k}'
        b.append(f'<clipPath id="{cid}"><polygon points="{_fmt(sm)}"/></clipPath>')
        b.append(poly(sm, C['white']))
        ix = 474 if k == 0 else 608
        b.append(f'<g clip-path="url(#{cid})"><circle cx="{ix}" cy="{386}" r="11" fill="#3b3548"/>'
                 f'<circle cx="{ix}" cy="{386}" r="5" fill="#15121c"/></g>')
        b.append(ink(top, 9, 30 + k, taper=0.2, tip=0.3))
        b.append(ink([i, (low[0] + (12 if k == 0 else -12), low[1] + 2), low], 2.2, 32 + k, op=0.9))
        # мешки и складки под глазами
        sx = -1 if k == 0 else 1
        cx = (o[0] + i[0]) / 2
        b.append(ink([(cx + sx * 34, 408), (cx, 414), (cx - sx * 30, 408)], 2.0, 34 + k, op=0.85))
        b.append(ink([(cx + sx * 26, 422), (cx - sx * 4, 428)], 1.8, 36 + k, op=0.7))
        # складки щёк от глаз вниз
        fold = [(417, 438), (430, 470), (446, 500), (456, 522)] if k == 0 else [(612, 425), (624, 450), (636, 474), (642, 492)]
        b.append(ink(fold, 2.6, 38 + k, taper=0.3))

    # ---------------- нос
    b.append(f'<g filter="url(#b8)" opacity="0.9">{smooth([(518, 392), (534, 392), (528, 470), (510, 480), (504, 440)], "#7f7d9c")}</g>')
    b.append(ink([(527, 390), (524, 420), (520, 448), (516, 466)], 2.6, 40))
    b.append(ink([(516, 462), (502, 470), (500, 482), (512, 490), (528, 488)], 2.8, 41))
    b.append(ink([(564, 462), (578, 470), (580, 482), (568, 490), (552, 488)], 2.8, 42))
    b.append(ink([(528, 492), (540, 496), (552, 492)], 2.4, 43))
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
    for k in range(1900):        # короткие тёмные штрихи-штриховка, почти вертикальные
        x = 540 + (r.random() ** 0.7) * 225 * r.choice((-1, 1))
        y = r.uniform(415, 815)
        a = math.pi / 2 + (540 - x) / 900 + r.uniform(-0.15, 0.15)
        L = r.uniform(12, 26)
        dashes.append(ink([(x, y), (x + math.cos(a) * L, y + math.sin(a) * L)], r.uniform(1.8, 3.0), r.randrange(1 << 30),
                          '#252c4f', 0.85, taper=0.5, tip=0.1, n=2))
    shade = (f'<g filter="url(#b14)" opacity="0.55">{smooth([(320, 600), (380, 640), (420, 780), (330, 720)], "#4a5590")}'
             f'{smooth([(760, 600), (700, 640), (660, 770), (750, 690)], "#4a5590")}</g>')
    wisps = []
    for k in range(140):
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
        if y < 540 and 400 < x < 690:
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
        y = r.uniform(440, 700)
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
        y = r.uniform(430, 690)
        x = 340 + (y - 430) * -0.05 if side < 0 else 745 + (y - 430) * 0.05
        b.append(ink([(x, y), (x + side * r.uniform(8, 16), y + r.uniform(10, 22))], 1.6, 60 + k, C['beard'], 1.0, taper=0.5))

    # ---------------- козлиная сердцевина: чёрная, с редкими светлыми волнистыми прядями
    goat = [(510, 536), (580, 536), (604, 590), (614, 660), (604, 730), (572, 790), (540, 820), (510, 790), (482, 730),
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
    lip = [(484, 528), (512, 514), (545, 510), (578, 514), (604, 528), (598, 546), (578, 552), (560, 542), (545, 538),
           (530, 542), (510, 552), (490, 546)]
    b.append(smooth(lip, '#bf6f62'))
    b.append(ink([(490, 546), (510, 554), (530, 543)], 2.2, 80, op=0.9))
    b.append(ink([(560, 543), (578, 554), (598, 546)], 2.2, 81, op=0.9))
    b.append(ink([(486, 532), (512, 520), (545, 516), (578, 520), (602, 532)], 2.8, 82, taper=0.3))


    # ---------------- усы: светлая полоса, контур, штрихи
    st = [(434, 536), (468, 506), (505, 488), (540, 483), (575, 488), (612, 506), (648, 536), (656, 556), (624, 546),
          (590, 514), (545, 508), (498, 514), (458, 540), (428, 556)]
    stc = spline(st, 8, closed=True)
    defs.append(f'<clipPath id="st"><polygon points="{_fmt(stc)}"/></clipPath>')
    b.append(poly(stc, C['beard']))
    sd = [ink([(x, y), (x + (x - 540) * 0.03, y + 10)], 1.8, 90 + k, C['beard_d'], 0.8, taper=0.5, n=2)
          for k, (x, y) in enumerate((r.uniform(440, 645), r.uniform(486, 540)) for _ in range(130))]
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
LEATHER, HOODIE = '#0b0d14', '#141c2a'
HL, HL2 = '#7889ab', '#c9d3ec'
TEETH = '#a9b0c4'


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
        out.append(f'<rect x="{-step * 0.42:.1f}" y="{-th / 2:.1f}" width="{step * 0.84:.1f}" height="{th:.1f}" rx="2.5" '
                   f'fill="{TEETH}" stroke="#05060a" stroke-width="2.2" '
                   f'transform="translate({x:.1f},{y:.1f}) rotate({ang:.1f})"/>')
    return ''.join(out)


def body(defs):
    b = []
    r = random.Random(77)
    # кожанка — вся нижняя часть кадра
    sh = [(0, 758), (100, 705), (200, 640), (283, 560), (350, 508), (420, 500), (540, 560), (680, 498), (750, 533),
          (867, 608), (967, 658), (1080, 700), (1080, 1920), (0, 1920)]
    shc = spline(sh[:-2], 6) + sh[-2:]
    defs.append(f'<clipPath id="lj"><polygon points="{_fmt(shc)}"/></clipPath>')
    b.append(poly(shc, LEATHER))
    g = ['<g clip-path="url(#lj)">']
    # тёплый закатный свет на верхе плеч (бурая кожа), уходит в чёрное
    g.append('<g filter="url(#b14)">'
             + smooth([(-40, 760), (100, 690), (200, 625), (290, 545), (350, 505), (390, 560), (300, 680), (170, 790),
                       (40, 860), (-40, 880)], '#55302d')
             + smooth([(745, 525), (870, 598), (970, 650), (1100, 690), (1100, 800), (980, 760), (860, 700), (770, 630)],
                      '#4c2a29')
             + '</g>')
    g.append(f'<g filter="url(#b8)">{smooth([(-20, 700), (120, 660), (220, 600), (230, 640), (100, 720), (-20, 760)], "#7a4136")}</g>')
    # капюшон худи за бородой
    g.append(smooth([(300, 560), (360, 480), (540, 560), (730, 478), (800, 540), (860, 660), (840, 800), (640, 870),
                     (440, 870), (290, 800), (262, 680)], '#192131'))
    g.append(f'<g filter="url(#b14)">{smooth([(262, 640), (300, 560), (340, 520), (330, 640), (300, 760)], "#3b2a34")}'
             f'{smooth([(860, 640), (800, 540), (770, 510), (790, 640), (830, 760)], "#33283a")}</g>')
    # блики кожи: группы по 2–4 «полумесяца» вдоль складок, толстые в середине, острые концы
    clusters = [(60, 930, -70), (150, 1060, -62), (40, 1180, -75), (120, 1300, -58), (210, 1420, -68), (60, 1560, -72),
                (170, 1700, -60), (90, 1840, -66), (330, 1380, -78), (360, 1600, -70), (330, 1820, -64), (250, 860, -30),
                (380, 900, -20), (1030, 830, -60), (990, 940, -75), (700, 1700, -65), (820, 1820, -60), (980, 1700, -70),
                (300, 1000, -80), (20, 1450, -64)]
    for c, (cx, cy, deg) in enumerate(clusters):
        n = r.choice((2, 3, 3, 4))
        a = math.radians(deg + r.uniform(-6, 6))
        ux, uy = math.cos(a), math.sin(a)
        for k in range(n):
            off = (k - (n - 1) / 2) * r.uniform(13, 20)
            L = r.uniform(70, 170) * (1 - abs(k - (n - 1) / 2) * 0.18)
            x0 = cx - uy * off - ux * L / 2 + r.uniform(-8, 8)
            y0 = cy + ux * off - uy * L / 2 + r.uniform(-8, 8)
            bend = r.uniform(6, 16) * (1 if c % 2 else -1)
            pts = [(x0, y0), (x0 + ux * L / 2 - uy * bend, y0 + uy * L / 2 + ux * bend), (x0 + ux * L, y0 + uy * L)]
            col = HL2 if (k == 0 and r.random() < 0.35) else HL
            g.append(ink(pts, r.uniform(6, 13), 1100 + c * 10 + k, col, r.uniform(0.75, 0.95), taper=0.85, tip=0.02,
                         press=0.1, n=5))
    # худи спереди, между полами куртки
    g.append(ink([(264, 690), (282, 600), (330, 520), (370, 484)], 2.6, 1005, '#5a4a5a', 0.8))
    g.append(ink([(735, 482), (800, 545), (858, 650), (846, 780)], 2.6, 1006, '#5a4a5a', 0.8))
    g.append(smooth([(350, 850), (420, 815), (540, 805), (700, 805), (820, 840), (840, 1000), (720, 1120), (640, 1300),
                     (620, 1940), (452, 1940), (454, 1290), (430, 1160), (380, 960)], HOODIE, n=4))
    g.append(ink([(470, 840), (474, 950), (478, 1070)], 3.0, 1001, '#070a10', 0.95))
    g.append(ink([(612, 836), (607, 950), (604, 1060)], 3.0, 1002, '#070a10', 0.95))
    g.append(ink([(540, 820), (545, 1000), (548, 1300), (550, 1900)], 1.8, 1003, '#0a0e16', 0.7))
    # швы на плече (двойная строчка)
    g.append(ink([(0, 793), (95, 742), (187, 693)], 2.0, 1200, '#f2c9ae', 0.85, taper=0.2))
    g.append(ink([(0, 806), (97, 755), (193, 705)], 1.6, 1201, '#f2c9ae', 0.7, taper=0.2))
    g.append(ink([(205, 690), (230, 650)], 1.8, 1202, '#f2c9ae', 0.6))
    g.append('</g>')
    b += g
    # контур плеч
    b.append(ink([(0, 758), (100, 705), (200, 640), (283, 560), (350, 508)], 2.4, 1203, '#2a1416', 0.9))
    b.append(ink([(750, 533), (867, 608), (967, 658), (1080, 700)], 2.4, 1204, '#2a1416', 0.9))
    # левый воротник-лацкан с заклёпками
    col = [(150, 845), (190, 805), (250, 792), (320, 790), (350, 805), (330, 855), (260, 885), (205, 900), (160, 885)]
    b.append(smooth(col, '#0e1119'))
    b.append(ink(col[:6], 2.4, 1210, '#9aa6c0', 0.9, taper=0.2))
    b.append(ink([(222, 893), (280, 850), (347, 807)], 2.0, 1211, '#9aa6c0', 0.8))
    b.append(ink([(150, 845), (160, 885), (205, 900)], 2.0, 1212, '#9aa6c0', 0.7))
    b.append(ink([(347, 853), (380, 960), (430, 1160), (456, 1283), (453, 1500), (452, 1920)], 2.2, 1213, '#5d6a88', 0.8))
    b.append(ink([(640, 1300), (622, 1600), (620, 1920)], 1.6, 1214, '#2e3850', 0.6))
    # правый воротник
    b.append(ink([(800, 780), (833, 783), (933, 817), (1000, 858), (1080, 933)], 2.4, 1215, '#9aa6c0', 0.9, taper=0.2))
    b.append(ink([(840, 800), (900, 830), (960, 870)], 1.8, 1216, '#9aa6c0', 0.6))
    for (x, y, rr) in ((183, 820, 10), (205, 925, 10), (926, 834, 9)):
        b.append(f'<circle cx="{x}" cy="{y}" r="{rr}" fill="#c9d1e2" stroke="#05060a" stroke-width="2"/>'
                 f'<circle cx="{x - 3}" cy="{y - 3}" r="{rr * 0.35:.1f}" fill="#ffffff" opacity="0.8"/>')
    # молнии
    b.append(_zipper((160, 937), (460, 1283), 16, 15, 10, bend=6))
    b.append(_zipper((262, 1047), (250, 1920), 17, 17, 11, bend=-8))
    b.append(_zipper((115, 1010), (222, 1100), 16, 15, 12))
    b.append(_zipper((200, 1420), (30, 1636), 16, 15, 13))
    b.append(smooth([(118, 1018), (138, 1012), (162, 1060), (158, 1090), (140, 1092), (128, 1060)], TEETH,
                    extra=' stroke="#05060a" stroke-width="2"'))
    b.append(ink([(140, 1040), (146, 1076)], 3, 1220, '#05060a'))
    return b


def girl(defs):
    b = []
    r = random.Random(91)
    HAIR, HS = '#1a1216', '#4b4048'
    SK, SKD = '#dc9a90', '#bf7c78'
    hair = [(596, 905), (640, 872), (720, 870), (800, 885), (880, 900), (960, 925), (1040, 955), (1090, 975), (1090, 1270),
            (1000, 1240), (945, 1215), (915, 1290), (870, 1320), (815, 1340), (770, 1380), (730, 1440), (700, 1520),
            (668, 1590), (620, 1580), (596, 1430), (592, 1200), (588, 1040)]
    hc = spline(hair, 6, closed=True)
    defs.append(f'<clipPath id="hr"><polygon points="{_fmt(hc)}"/></clipPath>')
    b.append(poly(hc, HAIR))
    st = []
    for k in range(70):          # пряди: длинные светлые штрихи по форме волос
        x, y = r.uniform(600, 1080), r.uniform(880, 1550)
        L = r.uniform(40, 120)
        a = math.radians(r.uniform(70, 110) if x < 760 else r.uniform(-20, 30) if y < 980 else r.uniform(60, 100))
        pts = [(x, y), (x + math.cos(a) * L / 2 + r.uniform(-6, 6), y + math.sin(a) * L / 2), (x + math.cos(a) * L, y + math.sin(a) * L)]
        st.append(ink(pts, r.uniform(1.2, 2.4), 1300 + k, r.choice([HS, HS, '#7a7078']), r.uniform(0.5, 0.85), taper=0.6, n=4))
    b.append(f'<g clip-path="url(#hr)">{"".join(st)}</g>')
    # шея
    b.append(smooth([(862, 1185), (905, 1175), (915, 1290), (868, 1300)], SKD))
    # лицо (наклонено), левый низ закрыт волосами
    face = [(647, 963), (700, 982), (733, 993), (780, 1013), (827, 1032), (873, 1040), (888, 1120), (880, 1193),
            (862, 1235), (840, 1262), (800, 1282), (760, 1266), (727, 1233), (700, 1200), (677, 1167), (650, 1130),
            (633, 1100), (623, 1020)]
    fc = spline(face, 8, closed=True)
    defs.append(f'<clipPath id="gf"><polygon points="{_fmt(fc)}"/></clipPath>')
    b.append(poly(fc, SK))
    b.append(f'<g clip-path="url(#gf)"><g filter="url(#b14)">'
             f'<ellipse cx="812" cy="1138" rx="34" ry="20" fill="#e47f86" opacity="0.75"/>'
             f'<ellipse cx="706" cy="1172" rx="22" ry="13" fill="#e47f86" opacity="0.6"/>'
             f'{smooth([(850, 1050), (890, 1060), (885, 1240), (840, 1250)], SKD)}</g></g>')
    b.append(contour(face[5:13], 2.4, 1400, closed=False, pieces=2, color=LN))
    b.append(ink([(647, 963), (624, 1010), (630, 1090)], 2.2, 1401, LN, 0.9))
    # чёлка/линия волос поверх лба
    b.append(smooth([(640, 955), (700, 950), (760, 970), (830, 1005), (880, 1035), (870, 1000), (800, 960), (720, 935),
                     (650, 935)], HAIR))
    b.append(smooth([(595, 990), (640, 975), (628, 1060), (650, 1140), (700, 1215), (745, 1262), (720, 1290), (670, 1250),
                     (630, 1180), (600, 1100)], HAIR))
    # ухо
    ear = [(878, 1030), (910, 1015), (942, 1030), (948, 1070), (936, 1110), (906, 1124), (886, 1114)]
    b.append(smooth(ear, SK))
    b.append(contour(ear, 2.2, 1402, pieces=2, color=LN))
    b.append(ink([(912, 1040), (924, 1062), (916, 1090)], 1.8, 1403, LN, 0.85))
    # брови
    b.append(ink([(717, 1080), (750, 1056), (780, 1038)], 5.5, 1404, LN, taper=0.3, tip=0.4))
    b.append(ink([(640, 1114), (668, 1106)], 4.5, 1405, LN, taper=0.3, tip=0.4))
    # закрытые глаза с ресницами
    for k, (pts, lash) in enumerate((([(752, 1114), (776, 1112), (801, 1099)], 5), ([(667, 1134), (685, 1139), (704, 1133)], 4))):
        b.append(ink(pts, 2.6, 1410 + k, LN, taper=0.25))
        for j in range(lash):
            t = (j + 1) / (lash + 1)
            x = pts[0][0] + (pts[2][0] - pts[0][0]) * t
            y = pts[0][1] + (pts[2][1] - pts[0][1]) * t + 1
            b.append(ink([(x, y), (x - 2, y + 9)], 1.6, 1420 + 10 * k + j, LN, taper=0.6))
    b.append(ink([(758, 1094), (780, 1090), (800, 1082)], 1.6, 1430, LN, 0.6))
    # нос, улыбка, губы
    b.append(ink([(741, 1176), (749, 1188), (743, 1196)], 2.0, 1431, LN))
    b.append(smooth([(735, 1226), (760, 1212), (784, 1205), (778, 1222), (752, 1234)], '#d8676a'))
    b.append(ink([(746, 1220), (770, 1212), (796, 1190)], 2.2, 1432, LN, taper=0.3))
    b.append(ink([(792, 1186), (800, 1194)], 1.6, 1433, LN, 0.8))
    return b


def hand(defs):
    b = []
    SK, SKD = '#da9070', '#b9705a'
    back = [(830, 1350), (858, 1292), (905, 1248), (985, 1208), (1090, 1193), (1090, 1620), (1040, 1595), (990, 1560),
            (948, 1528), (898, 1474), (858, 1430)]
    b.append(smooth(back, SK))
    b.append(f'<g filter="url(#b8)">{smooth([(1000, 1215), (1090, 1205), (1090, 1300), (1020, 1280)], "#e8a585")}</g>')
    # 4 согнутых пальца: от костяшки (вверху справа) к ногтю (внизу слева)
    fingers = [((930, 1262), (868, 1410)), ((990, 1246), (922, 1482)), ((1048, 1232), (980, 1536)),
               ((1100, 1222), (1046, 1580))]
    for i, (kn, tip) in reversed(list(enumerate(fingers))):
        dx, dy = tip[0] - kn[0], tip[1] - kn[1]
        L = math.hypot(dx, dy)
        nx, ny = -dy / L, dx / L
        w = 34
        cap = [(kn[0] + nx * w, kn[1] + ny * w), (tip[0] + nx * w * 0.9, tip[1] + ny * w * 0.9),
               (tip[0] + dx / L * 26, tip[1] + dy / L * 26), (tip[0] - nx * w * 0.9, tip[1] - ny * w * 0.9),
               (kn[0] - nx * w, kn[1] - ny * w)]
        b.append(smooth(cap, SK if i % 2 == 0 else '#d48a6b', n=6))
        b.append(contour(cap[1:4], 2.6, 1500 + i, closed=False, pieces=1, color=LN))
        b.append(ink([cap[0], cap[1]], 2.4, 1510 + i, LN, 0.9))
        # ноготь
        ax, ay = tip[0] + dx / L * 4, tip[1] + dy / L * 4
        ang = math.degrees(math.atan2(dy, dx)) - 90
        b.append(f'<rect x="-17" y="-14" width="34" height="28" rx="9" fill="#e9b096" stroke="{LN}" stroke-width="2.4" '
                 f'transform="translate({ax:.1f},{ay:.1f}) rotate({ang:.1f})"/>')
        # складки на суставах
        for t, sz in ((0.38, 0.6), (0.62, 0.45)):
            cx, cy = kn[0] + dx * t, kn[1] + dy * t
            for j in (-1, 1):
                b.append(ink([(cx + nx * w * sz + j * 4 * dx / L, cy + ny * w * sz + j * 4 * dy / L),
                              (cx - nx * w * sz * 0.2 + j * 4 * dx / L, cy - ny * w * sz * 0.2 + j * 4 * dy / L)],
                             1.8, 1520 + i * 10 + j + int(t * 5), LN, 0.85, taper=0.5))
    b.append(ink([(830, 1350), (858, 1292), (905, 1248), (985, 1208), (1090, 1193)], 2.6, 1560, LN))
    b.append(ink([(905, 1300), (930, 1262)], 1.8, 1561, LN, 0.7))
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
    render.VIG = render.VIG ** 0.25          # у референса виньетки почти нет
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
