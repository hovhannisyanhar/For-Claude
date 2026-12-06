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
         white='#cdc6dc', iris='#2a2440', jacket='#0e1218', ear_in='#b86a5c')


def ink(pts, w, seed, col=LN, op=1.0, **kw):
    return line(pts, w, seed, col, op, **kw)


def background():
    return ('<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dba5b0"/>'
            '<stop offset="0.45" stop-color="#f3c6be"/><stop offset="1" stop-color="#f6d2c2"/></linearGradient>'
            '<radialGradient id="sun" cx="0.5" cy="0.3" r="0.5"><stop offset="0" stop-color="#fff1e4" stop-opacity="0.9"/>'
            '<stop offset="1" stop-color="#fff1e4" stop-opacity="0"/></radialGradient>')


def build():
    defs = [background(),
            '<filter id="b8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>',
            '<filter id="b14" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>']
    b = ['<rect width="1080" height="1920" fill="url(#sky)"/><rect width="1080" height="1920" fill="url(#sun)"/>']

    # ---------------- куртка/капюшон (тёмная масса)
    jacket = [(0, 650), (160, 610), (240, 588), (292, 550), (345, 508), (400, 498), (540, 600), (690, 498), (745, 515),
              (792, 545), (840, 575), (960, 625), (1080, 670), (1080, 1920), (0, 1920)]
    b.append(smooth(jacket, C['jacket'], n=4))
    defs.append(f'<clipPath id="jk"><polygon points="{_fmt(spline(jacket, 4, closed=True))}"/></clipPath>')
    # тёплый закатный свет на плечах капюшона (бурый), холодная тёмная середина
    b.append(f'<g clip-path="url(#jk)"><g filter="url(#b14)">'
             f'{smooth([(150, 600), (300, 540), (360, 600), (320, 720), (200, 760), (120, 700)], "#53322d")}'
             f'{smooth([(740, 515), (860, 570), (960, 640), (900, 720), (790, 660)], "#4a2d2a")}'
             f'{smooth([(330, 700), (540, 760), (750, 690), (760, 860), (540, 900), (320, 860)], "#141c28")}</g></g>')
    b.append(ink([(160, 612), (240, 590), (292, 552), (345, 510)], 3, 501, '#2a1a1c', 0.9))
    b.append(ink([(745, 517), (792, 547), (840, 577), (960, 627)], 3, 502, '#2a1a1c', 0.9))
    # блики кожи/нейлона: белые-голубые полосы
    for k, (pts, w) in enumerate((([(240, 812), (282, 798), (318, 790)], 3.2), ([(240, 862), (290, 830), (348, 790)], 3.6),
                                  ([(742, 810), (766, 822), (786, 838)], 3.0), ([(668, 930), (676, 900), (684, 868)], 2.4),
                                  ([(300, 960), (312, 920), (330, 880), (342, 860)], 4.5), ([(316, 960), (326, 930), (348, 900)], 3.0))):
        b.append(ink(pts, w, 510 + k, '#c9d3ec', 0.85, taper=0.4))
    b.append(ink([(470, 830), (472, 900), (474, 960)], 2.2, 520, '#05070b', 0.9))
    b.append(ink([(610, 820), (606, 890), (604, 960)], 2.2, 521, '#05070b', 0.9))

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
    b.append(ink(rimpts, 3.0, 2, taper=0.1))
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
    b.append(ink([(414, 366), (450, 364), (490, 368), (522, 378)], 9, 20, taper=0.25, tip=0.35))
    b.append(ink([(560, 378), (595, 368), (632, 363), (666, 364)], 9, 21, taper=0.25, tip=0.35))

    # ---------------- глаза: белок снизу, верхнее веко срезает (злой прищур)
    for k, (o, i, low) in enumerate((((432, 382), (520, 392), (458, 400)), ((655, 380), (580, 386), (622, 398)))):
        top = [o, ((o[0] + i[0]) / 2, min(o[1], i[1]) + 1), i]
        bot = [i, (low[0] + (12 if k == 0 else -12), low[1] + 1), low, o]
        eye = top + bot[1:-1]
        sm = spline(eye, 8, closed=True)
        cid = f'eye{k}'
        b.append(f'<clipPath id="{cid}"><polygon points="{_fmt(sm)}"/></clipPath>')
        b.append(poly(sm, C['white']))
        ix = 482 if k == 0 else 612
        b.append(f'<g clip-path="url(#{cid})"><circle cx="{ix}" cy="{390}" r="7" fill="{C["iris"]}"/></g>')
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
    b.append(f'<g filter="url(#b8)" opacity="0.75">{smooth([(522, 392), (536, 392), (532, 460), (512, 476), (508, 440)], C["nose_sh"])}</g>')
    b.append(ink([(527, 390), (524, 420), (520, 448), (516, 466)], 2.6, 40))
    b.append(ink([(516, 462), (502, 470), (500, 482), (512, 490), (528, 488)], 2.8, 41))
    b.append(ink([(564, 462), (578, 470), (580, 482), (568, 490), (552, 488)], 2.8, 42))
    b.append(ink([(528, 492), (540, 496), (552, 492)], 2.4, 43))
    b.append(smooth([(504, 474), (516, 472), (518, 480), (506, 482)], '#3a1e1e'))
    b.append(smooth([(576, 474), (564, 472), (562, 480), (574, 482)], '#3a1e1e'))
    b.append(ink([(560, 396), (562, 430)], 1.6, 44, op=0.4))

    # ---------------- борода: плоское светлое пятно + тёмные штрихи; чёткий геометричный низ
    beard = [(398, 428), (370, 440), (356, 480), (350, 540), (336, 600), (322, 655), (315, 705), (380, 742), (445, 775),
             (500, 800), (540, 815), (580, 800), (640, 762), (700, 718), (745, 672), (765, 640), (756, 590), (742, 540),
             (735, 480), (722, 432), (690, 420), (678, 460), (668, 500), (650, 532), (600, 512), (540, 506), (480, 512),
             (438, 530), (420, 505), (410, 470)]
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
    # край к щеке: светлые пряди, заходящие на кожу вверх-внутрь
    for k in range(70):
        side = k % 2
        t = r.random()
        if side == 0:
            x, y = 398 + t * 40, 432 + t * 98
        else:
            x, y = 690 - t * 40, 424 + t * 108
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
    goat = [(505, 540), (575, 540), (604, 590), (614, 660), (604, 730), (572, 790), (540, 820), (510, 790), (482, 730),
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
    lip = [(474, 548), (505, 530), (540, 524), (575, 530), (608, 548), (600, 568), (578, 576), (560, 562), (540, 556),
           (520, 562), (502, 576), (482, 568)]
    b.append(smooth(lip, '#bf6f62'))
    b.append(ink([(482, 568), (502, 578), (520, 563)], 2.2, 80, op=0.9))
    b.append(ink([(560, 563), (578, 578), (600, 568)], 2.2, 81, op=0.9))
    b.append(ink([(476, 552), (505, 536), (540, 530), (575, 536), (606, 552)], 2.8, 82, taper=0.3))


    # ---------------- усы: светлая полоса, контур, штрихи
    st = [(434, 536), (468, 506), (505, 488), (540, 483), (575, 488), (612, 506), (648, 536), (656, 556), (624, 546),
          (590, 527), (540, 521), (492, 527), (458, 546), (428, 556)]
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
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">'
            f'<defs>{"".join(defs)}</defs>{"".join(b)}</svg>')


if __name__ == '__main__':
    from PIL import Image, ImageChops
    import numpy as np
    from rast import rast
    import render
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    ours = rast(build(), 1.0).convert('RGB')
    fin = render.finish(ours.convert('RGBA'), 3)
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
