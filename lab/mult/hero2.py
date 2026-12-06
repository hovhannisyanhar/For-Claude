"""Герой v2 в стиле референса: ракурс 3/4 (смотрит влево), ночной контровой свет.

Марк: зачёсанный назад андеркат, мощная чёрная борода, шрам через бровь, чёрный глянцевый пуховик + серое худи.
Холст 1000×1400: голова сверху, плечи снизу (бюст для крупных планов).
"""
import math
import random
from face import poly, smooth, line, contour, _fmt
from kit import spline

W, H = 1000, 1400
LINE = '#14101c'

LIGHT = {
    # ночь: лицо в тёплой тени, горячий контровой свет по затылку/макушке
    'night': dict(skin='#a85c45', sh='#7f4335', sh2='#683529', lit='#d98060', rim='#ffab5e', rim_glow='#ff8a3d',
                  white='#cfc6e6', iris='#6c6fa8', hair='#1b1622', hair_m='#2f2838', hair_l='#6e6790', hair_rim='#ff9c58',
                  coat='#101018', coat_m='#22222e', coat_hi='#e8ecff', hood='#4a4c60', hood_sh='#2c2d3c'),
    # интерьер: ровный тёплый свет лампы
    'warm': dict(skin='#f0956c', sh='#c7705c', sh2='#a95a4d', lit='#ffbe96', rim='#ffd0a8', rim_glow='#ffb27a',
                 white='#ebe4ef', iris='#3d4f9a', hair='#1d1824', hair_m='#3a3247', hair_l='#8a80a6', hair_rim='#ffc69a',
                 coat='#131320', coat_m='#2a2a3a', coat_hi='#f2f4ff', hood='#a9abc0', hood_sh='#7d7f96'),
}

EXPR = {
    'neutral': dict(brow=0, lid=0.25, low=0.0, mouth='closed', jaw=0, look=-4, eye=1.0, iris=1.0),
    'anger': dict(brow=1.0, lid=0.5, low=0.35, mouth='grim', jaw=0, look=-6, eye=1.0, iris=0.85),
    'anger_blink': dict(brow=1.0, lid=1.0, low=0.0, mouth='grim', jaw=0, look=-6, eye=1.0, iris=0.85),
    'shout': dict(brow=1.2, lid=0.45, low=0.4, mouth='open', jaw=70, look=-6, eye=1.0, iris=0.8),
    'shock': dict(brow=-1.0, lid=0.0, low=0.0, mouth='open', jaw=95, look=-2, eye=1.3, iris=0.6),
    'shock_blink': dict(brow=-1.0, lid=1.0, low=0.0, mouth='open', jaw=90, look=-2, eye=1.3, iris=0.6),
}


def _inside(c, x, y):
    n = False
    j = len(c) - 1
    for i in range(len(c)):
        if (c[i][1] > y) != (c[j][1] > y) and x < (c[j][0] - c[i][0]) * (y - c[i][1]) / (c[j][1] - c[i][1]) + c[i][0]:
            n = not n
        j = i
    return n


def strands(mass, flow, seed, count, length, width, cols, op=0.95, edge=0, edge_cols=None, rim_pred=None, rim_col=None,
            rim_count=0, curl=0.25):
    """Сотни прядей внутри массы + пряди за краем + пряди контрового света."""
    r = random.Random(seed)
    c = spline(mass, 8, closed=True)
    xs, ys = [p[0] for p in c], [p[1] for p in c]
    out = []

    def strand(x, y, L, wd, col, o):
        a = flow(x, y) + r.uniform(-0.15, 0.15)
        bend = r.uniform(-curl, curl)
        pts = [(x, y)]
        for s in range(1, 4):
            aa = a + bend * s / 3
            px, py = pts[-1]
            pts.append((px + math.cos(aa) * L / 3, py + math.sin(aa) * L / 3))
        return line(pts, wd, r.randrange(1 << 30), col, o, taper=0.45, tip=0.04, wobble=0.15, n=3)

    for col, share in cols:
        k = int(count * share)
        made = tries = 0
        while made < k and tries < k * 40:
            tries += 1
            x, y = r.uniform(min(xs), max(xs)), r.uniform(min(ys), max(ys))
            if not _inside(c, x, y):
                continue
            out.append(strand(x, y, r.uniform(*length), r.uniform(*width), col, op))
            made += 1
    m = len(c)
    for k in range(edge):
        x, y = c[r.randrange(m)]
        a = flow(x, y)
        L = r.uniform(*length) * 0.8
        out.append(strand(x - math.cos(a) * L * 0.4, y - math.sin(a) * L * 0.4, L, r.uniform(*width),
                          r.choice(edge_cols or [cols[0][0]]), 1.0))
    if rim_pred:
        made = tries = 0
        while made < rim_count and tries < rim_count * 60:
            tries += 1
            x, y = r.uniform(min(xs), max(xs)), r.uniform(min(ys), max(ys))
            if not (_inside(c, x, y) and rim_pred(x, y)):
                continue
            out.append(strand(x, y, r.uniform(*length), r.uniform(width[0] * 0.8, width[1] * 0.9), rim_col, 0.95))
            made += 1
    return ''.join(out)


# ------------------------------------------------------------------------------------------------ голова
def bust(name='anger', light='night'):
    P = LIGHT[light]
    e = EXPR[name]
    jaw = e['jaw']

    def J(y, x=None):
        return y if y <= 760 else y + jaw * min(1.0, (y - 760) / 70)

    defs = ['<filter id="g16" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16"/></filter>',
            '<filter id="g6" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>',
            '<filter id="g3" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>']
    b = []

    # ---------------- плечи: пуховик + капюшон худи (за головой)
    b.append(torso(P))

    # ---------------- шея (под бородой почти не видна)
    b.append(smooth([(470, 800), (700, 760), (720, 1000), (470, 1040)], P['sh2']))

    # ---------------- силуэт головы 3/4: профиль слева, затылок справа
    head = [(520, 196), (640, 214), (736, 280), (786, 380), (796, 480), (780, 580), (760, 660), (738, 740),
            (700, J(820)), (620, J(900)), (520, J(948)), (430, J(950)), (370, J(920)), (346, J(860)),
            (338, 780), (344, 700), (334, 640), (312, 590), (316, 530), (306, 470), (322, 420), (338, 330),
            (390, 250), (450, 212)]
    hc = spline(head, 8, closed=True)
    defs.append(f'<clipPath id="hc"><polygon points="{_fmt(hc)}"/></clipPath>')
    # горячее свечение контрового света за затылком/макушкой
    back = [(x + 18, y - 10) for x, y in hc if x > 540 and y < 700]
    b.append(f'<g filter="url(#g16)" opacity="1"><polygon points="{_fmt(back)}" fill="{P["rim_glow"]}"/></g>')
    b.append(f'<g filter="url(#g6)" opacity="0.9"><polygon points="{_fmt([(x + 6, y - 4) for x, y in hc if x > 560 and y < 760])}" fill="{P["rim"]}"/></g>')
    b.append(poly(hc, P['skin']))
    g = [f'<g clip-path="url(#hc)">']
    # тень: вся передняя часть лица в тени (свет сзади), плоскость щеки чуть светлее
    g.append(smooth([(280, 150), (560, 150), (600, 330), (640, 470), (650, 580), (620, 700), (560, 800),
                     (440, 980), (280, 980)], P['sh'], n=6))
    g.append(smooth([(300, 560), (340, 620), (400, 700), (380, 780), (320, 760)], P['sh2']))   # под скулой (дальняя)
    g.append(smooth([(560, 600), (640, 590), (660, 680), (600, 740), (560, 700)], P['sh2'], extra=' opacity="0.7"'))
    # освещённая плоскость: висок и скула ближней стороны
    g.append(smooth([(690, 420), (750, 410), (770, 500), (740, 590), (700, 540)], P['lit'], n=6, extra=' opacity="0.55"'))
    # горячая кромка: макушка → затылок → за ухом (жёсткая)
    rim = [(560, 196), (660, 214), (750, 290), (792, 400), (798, 500), (784, 600), (770, 600), (776, 500),
           (766, 404), (726, 304), (640, 236), (556, 220)]
    g.append(smooth(rim, P['rim'], n=6))
    g.append(smooth([(776, 600), (790, 600), (770, 700), (740, 780), (728, 770), (756, 690)], P['rim'], n=6))
    g.append(f'<g filter="url(#g6)" opacity="0.8">{smooth([(x - 6, y + 6) for x, y in rim], P["rim"], n=6)}</g>')
    # глазницы — тёмные
    g.append(smooth([(330, 470), (420, 456), (560, 470), (570, 520), (470, 532), (360, 528)], P['sh2'],
                    extra=' opacity="0.8"'))
    g.append('</g>')
    b += g
    b.append(contour(head, 3.4, 900, pieces=4, color=LINE))

    # ---------------- ухо (ближнее, справа) — в контровом свете
    ear = [(700, 450), (730, 430), (760, 446), (770, 500), (760, 560), (734, 600), (708, 590), (712, 520)]
    b.append(smooth(ear, P['skin']))
    b.append(smooth([(740, 440), (764, 452), (772, 510), (760, 566), (744, 590), (756, 520)], P['rim']))
    b.append(smooth([(716, 470), (738, 466), (746, 520), (730, 570), (720, 530)], P['sh2']))
    b.append(contour(ear, 3.0, 910, pieces=2, color=LINE))
    b.append(line([(722, 476), (742, 486), (740, 540), (726, 572)], 2.2, 911, LINE, 0.9))

    # ---------------- волосы: андеркат, верх зачёсан назад; виски выбриты (фейд)
    b.append(hair(P))

    # ---------------- нос: выступает за линию профиля
    b.append(nose(P, e))
    # ---------------- глаза
    b.append(eye_far(P, e))
    b.append(eye_near(P, e))
    # ---------------- брови: толстый чёрный мазок
    b.append(brows(P, e))
    # ---------------- скула / складки
    b.append(line([(600, 600), (580, 650), (560, 690)], 2.2, 930, LINE, 0.6))
    b.append(line([(452, 556), (500, 568), (548, 560)], 2.0, 932, LINE, 0.55))        # мешок под ближним глазом
    b.append(line([(330, 552), (360, 560)], 1.8, 933, LINE, 0.5))                     # под дальним
    b.append(line([(440, 590), (430, 640), (440, 690)], 2.6, 934, LINE, 0.7))          # складка от носа к усам
    b.append(line([(520, 600), (560, 640), (580, 700)], 2.0, 935, LINE, 0.45))         # щека
    b.append(line([(400, 400), (480, 392), (560, 400)], 2.0, 936, LINE, 0.45))         # лоб
    b.append(line([(410, 376), (470, 372)], 1.8, 937, LINE, 0.35))
    b.append(line([(420, 430), (470, 422), (520, 428)], 1.8, 931, LINE, 0.4))
    # ---------------- борода (мощная, до груди), рот, усы
    b.append(beard(P, e, J))
    b.append(mouth(P, e, J))
    b.append(stache(P, e))
    # ---------------- шрам через ближнюю бровь
    by = 452 - e['brow'] * 10
    b.append(line([(520, by - 30), (530, by + 4), (536, by + 36)], 8, 940, '#c98a74', 1.0, taper=0.4))
    b.append(line([(524, by - 30), (534, by + 4), (540, by + 36)], 1.6, 941, LINE, 0.7))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
            f'<defs>{"".join(defs)}</defs>{"".join(b)}</svg>')


def hair(P):
    # масса верха: от линии роста над лбом, зачёсана назад-вверх, с объёмом над макушкой
    mass = [(330, 330), (352, 262), (410, 200), (500, 160), (610, 150), (710, 180), (780, 250), (806, 340),
            (790, 380), (740, 330), (680, 300), (600, 296), (520, 304), (440, 320), (380, 350)]

    def flow(x, y):
        # от лба назад: вправо и чуть вверх, к затылку — вниз
        t = (x - 330) / 480
        return -0.55 + t * 0.9
    out = poly(spline(mass, 8, closed=True), P['hair'])
    out += strands(mass, flow, 1000, 520, (40, 90), (1.6, 3.0), [(P['hair_m'], 0.5), ('#0b0910', 0.5)], curl=0.12,
                   edge=90, edge_cols=[P['hair'], P['hair_m']],
                   rim_pred=lambda x, y: y < 0.55 * x - 60 or y < 200, rim_col=P['hair_rim'], rim_count=110)
    # блик-полоса глянца на зачёсе
    out += line([(420, 250), (520, 206), (640, 200), (730, 236)], 7, 1001, P['hair_l'], 0.55, taper=0.4)
    out += contour(mass, 3.0, 1002, pieces=3, color=LINE)
    # фейд на виске: короткие тёмные тики по коже, гуще кверху
    r = random.Random(1003)
    for k in range(240):
        x, y = r.uniform(600, 790), r.uniform(330, 470)
        dens = 1 - (y - 330) / 140
        if r.random() > dens or (x - 700) ** 2 / 110 ** 2 + (y - 400) ** 2 / 90 ** 2 > 1.2:
            continue
        out += line([(x, y), (x + 2, y - r.uniform(4, 7))], 1.2, r.randrange(1 << 30), P['hair'], 0.55, n=2, taper=0.5)
    return out


def nose(P, e):
    b = []
    # спинка: от переносицы вниз-влево, кончик выходит за профиль
    side = [(392, 470), (372, 540), (338, 610), (292, 648), (300, 676), (352, 688), (392, 680), (420, 660),
            (412, 600), (410, 530)]
    b.append(smooth(side, P['sh']))
    b.append(smooth([(300, 650), (340, 640), (372, 652), (350, 676), (306, 672)], P['skin']))   # кончик
    b.append(line([(300, 652), (318, 646), (336, 646)], 3.4, 950, P['lit'], 0.9, taper=0.5))     # блик кончика
    b.append(line([(394, 468), (376, 540), (344, 606), (296, 646), (290, 664), (304, 680)], 3.2, 951, LINE))
    # крыло ближней ноздри
    b.append(smooth([(372, 650), (410, 640), (430, 664), (414, 688), (378, 690)], P['skin']))
    b.append(line([(380, 646), (414, 640), (432, 664), (418, 690), (384, 692)], 3.2, 952, LINE))
    b.append(smooth([(338, 676), (366, 670), (372, 684), (344, 688)], '#2a0e10'))   # ноздря
    return ''.join(b)


def eye_near(P, e):
    """Ближний глаз (справа от носа) — крупнее."""
    cx, cy, w = 486, 512, 56 * e['eye']
    return _eye(P, e, cx, cy, w, 18 * e['eye'], 960, near=True)


def eye_far(P, e):
    cx, cy, w = 352, 510, 30 * e['eye']
    return _eye(P, e, cx, cy, w, 15 * e['eye'], 970, near=False)


def _eye(P, e, cx, cy, w, h, seed, near):
    b = []
    lid = e['lid']
    if lid >= 0.99:
        b.append(line([(cx - w, cy + 2), (cx, cy + 8), (cx + w, cy - 2)], 6.5 if near else 5, seed, LINE, taper=0.3))
        return ''.join(b)
    top = cy - h * (1 - lid * 0.8)
    bot = cy + h * 0.7 * (1 - e['low'] * 0.5)
    pts = [(cx - w, cy + 2), (cx - w * 0.4, top), (cx + w * 0.45, top - 2), (cx + w, cy - 4), (cx + w * 0.4, bot),
           (cx - w * 0.4, bot + 1)]
    sm = spline(pts, 8, closed=True)
    cid = f'e{seed}'
    b.append(f'<clipPath id="{cid}"><polygon points="{_fmt(sm)}"/></clipPath>')
    b.append(poly(sm, P['white']))
    ir = h * 1.05 * e['iris']
    ix, iy = cx + e['look'] * (1 if near else 0.6), cy + 1
    b.append(f'<g clip-path="url(#{cid})"><circle cx="{ix:.1f}" cy="{iy:.1f}" r="{ir:.1f}" fill="{P["iris"]}"/>'
             f'<circle cx="{ix:.1f}" cy="{iy:.1f}" r="{ir * 0.45:.1f}" fill="{LINE}"/>'
             f'<polygon points="{_fmt([(cx - w * 1.3, top - 12), (cx + w * 1.3, top - 12), (cx + w * 1.3, top + 7), (cx - w * 1.3, top + 7)])}" fill="#4a3f66" fill-opacity="0.45"/></g>')
    # верхнее веко — толстая чёрная линия, утолщается к внешнему углу
    b.append(line([(cx - w * 1.05, cy + 3), (cx - w * 0.4, top - 1), (cx + w * 0.45, top - 3), (cx + w * 1.08, cy - 6)],
                  9 if near else 6.5, seed + 1, LINE, taper=0.2, tip=0.3, press=0.05))
    # складка века
    b.append(line([(cx - w * 0.7, top - 14), (cx, top - 20), (cx + w * 0.9, top - 12)], 2.2, seed + 2, LINE, 0.8))
    # нижнее веко — тонко, только наружная половина
    b.append(line([(cx - w * 0.2, bot + 2), (cx + w * 0.5, bot), (cx + w * 0.95, cy - 2)], 1.8, seed + 3, LINE, 0.8))
    if near:   # мешок
        b.append(line([(cx - w * 0.5, bot + 18), (cx + w * 0.1, bot + 24), (cx + w * 0.7, bot + 14)], 1.8, seed + 4,
                      LINE, 0.5))
    return ''.join(b)


def brows(P, e):
    k = e['brow']
    b = []
    # ближняя бровь: толстый клин, внутренний конец вниз при злости
    yi, yo = 470 + k * 18, 446 - k * 6
    if k < 0:
        yi, yo = 440 + k * 20, 432 + k * 22
    near = [(420, yi), (480, (yi + yo) / 2 - 6), (560, yo - 4), (588, yo + 4), (560, yo + 10), (480, (yi + yo) / 2 + 12),
            (424, yi + 16)]
    b.append(smooth(near, P['hair']))
    b.append(strands(near, lambda x, y: -0.2, 1100, 70, (14, 26), (1.4, 2.2), [(P['hair_m'], 1.0)], curl=0.1))
    far = [(318, yi - 4), (360, yi - 10 + k * 4), (392, yi + 2), (390, yi + 14), (330, yi + 10)]
    b.append(smooth(far, P['hair']))
    if k > 0.5:   # складки гнева между бровей
        b.append(line([(404, 456), (398, 480), (402, 500)], 2.6, 1101, LINE))
        b.append(line([(414, 450), (430, 470)], 2.0, 1102, LINE, 0.7))
    return ''.join(b)


def beard(P, e, J):
    pts = [(700, 600), (724, 680), (730, 760), (712, J(860)), (660, J(960)), (590, J(1050)), (520, J(1110)),
           (450, J(1120)), (380, J(1080)), (330, J(1000)), (312, J(900)), (318, 820), (330, 760), (352, 722),
           (400, 742), (452, 744), (500, 730), (540, 700), (600, 660), (650, 620)]
    mass = pts
    c = spline(mass, 8, closed=True)

    def flow(x, y):
        # вниз, к острию бороды под подбородком (x≈450)
        return math.atan2(1.0, (450 - x) / 420)
    out = poly(c, P['hair'])
    # тёмное ядро в центре бороды
    out += smooth([(430, J(860)), (520, J(860)), (540, J(1000)), (470, J(1090)), (420, J(1000))], '#09070c')
    out += strands(mass, flow, 1200, 1500, (26, 54), (1.5, 2.6),
                   [('#0a080e', 0.35), (P['hair_m'], 0.4), (P['hair_l'], 0.25)], curl=0.3,
                   edge=260, edge_cols=[P['hair'], P['hair_m'], '#0a080e'],
                   rim_pred=lambda x, y: x > 620 and y < J(900), rim_col=P['hair_rim'], rim_count=140)
    # редкие длинные светлые пряди (как у референса)
    r = random.Random(1201)
    for k in range(40):
        x, y = r.uniform(340, 700), r.uniform(760, J(1040))
        if not _inside(c, x, y):
            continue
        a = flow(x, y)
        L = r.uniform(50, 90)
        out += line([(x, y), (x + math.cos(a) * L * 0.5 + 4, y + math.sin(a) * L * 0.5), (x + math.cos(a) * L, y + math.sin(a) * L)],
                    1.4, r.randrange(1 << 30), '#b9b2d8', 0.75, taper=0.5, tip=0.03, n=4)
    return out


def mouth(P, e, J):
    b = ['<g transform="translate(34 0)">']
    if e['mouth'] == 'open':
        jaw = e['jaw']
        m = [(330, 768), (390, 760), (460, 770), (470, 790 + jaw * 0.6), (420, 812 + jaw), (360, 812 + jaw),
             (326, 790 + jaw * 0.6)]
        sm = spline(m, 8, closed=True)
        b.append(f'<clipPath id="mo"><polygon points="{_fmt(sm)}"/></clipPath>')
        b.append(poly(sm, '#2a0a10'))
        teeth = ''.join(poly([(338 + k * 22, 768), (358 + k * 22, 768), (357 + k * 22, 788), (339 + k * 22, 788)],
                             '#efe3d6') for k in range(6))
        low = ''.join(poly([(346 + k * 20, 812 + jaw - 2), (364 + k * 20, 812 + jaw - 2), (363 + k * 20, 796 + jaw),
                            (347 + k * 20, 796 + jaw)], '#d8cbbd') for k in range(5))
        tongue = smooth([(350, 812 + jaw), (400, 790 + jaw * 0.8), (450, 806 + jaw), (400, 820 + jaw)], '#b8494a')
        b.append(f'<g clip-path="url(#mo)">{tongue}{low}{teeth}</g>')
        b.append(contour(m, 3.0, 1300, pieces=2, color=LINE))
    elif e['mouth'] == 'grim':
        b.append(smooth([(340, 776), (400, 772), (458, 780), (440, 798), (400, 802), (352, 794)], '#8a3a36'))
        b.append(line([(332, 778), (400, 772), (462, 782)], 3.6, 1301, LINE, taper=0.3))
        b.append(line([(462, 782), (472, 798)], 2.2, 1302, LINE, 0.8))
    else:
        b.append(smooth([(340, 776), (400, 774), (458, 778), (440, 796), (400, 800), (352, 792)], '#8a3a36'))
        b.append(line([(334, 776), (400, 774), (460, 778)], 3.2, 1303, LINE, taper=0.3))
    b.append('</g>')
    return ''.join(b)


def stache(P, e):
    lift = e['jaw'] * 0.15
    mass = [(320, 690 - lift), (390, 684 - lift), (460, 692 - lift), (520, 712 - lift), (536, 746 - lift * 0.5),
            (506, 780 - lift * 0.4), (464, 770 - lift * 0.7), (410, 764 - lift), (352, 772 - lift), (322, 752 - lift)]

    def flow(x, y):
        return math.atan2(1.0, (x - 410) / 160)
    out = poly(spline(mass, 8, closed=True), P['hair'])
    out += strands(mass, flow, 1400, 320, (18, 34), (1.4, 2.4), [('#0a080e', 0.4), (P['hair_m'], 0.4), (P['hair_l'], 0.2)],
                   curl=0.2, edge=70, edge_cols=[P['hair'], P['hair_m']])
    return out


# ------------------------------------------------------------------------------------------------ торс
def torso(P):
    b = []
    # грудь (худи) под расстёгнутым пуховиком
    b.append(smooth([(200, 1000), (500, 940), (820, 1000), (900, 1400), (100, 1400)], P['hood_sh']))
    b.append(line([(500, 1000), (500, 1400)], 2.4, 1499, LINE, 0.6))
    # серое худи: капюшон вокруг шеи
    hood = [(300, 900), (420, 820), (600, 800), (780, 840), (860, 960), (820, 1060), (640, 1000), (420, 1010), (260, 1060)]
    b.append(smooth(hood, P['hood']))
    b.append(smooth([(600, 820), (780, 850), (850, 960), (800, 1040), (660, 980)], P['hood_sh']))
    b.append(contour(hood, 3.0, 1500, pieces=3, color=LINE))
    b.append(line([(420, 1000), (412, 1120)], 3, 1501, '#e6e6f2', 0.9))   # шнурки
    b.append(line([(520, 1000), (526, 1130)], 3, 1502, '#e6e6f2', 0.9))
    # пуховик: сегменты-валики, глянцевые белые блики-штрихи
    coat = [(60, 1400), (80, 1120), (180, 990), (300, 930), (360, 1020), (420, 1240), (500, 1400)]
    coat2 = [(940, 1400), (930, 1120), (860, 990), (760, 940), (700, 1020), (600, 1240), (540, 1400)]
    for k, cpts in enumerate((coat, coat2)):
        b.append(smooth(cpts, P['coat'], n=6))
        cc = spline(cpts, 8, closed=True)
        xs = [p[0] for p in cc]
        cid = f'cc{k}'
        segs = []
        for j in range(6):
            y = 1010 + j * 70
            segs.append(line([(min(xs) - 20, y + 10), ((min(xs) + max(xs)) / 2, y - 6), (max(xs) + 20, y + 10)], 3.4,
                             1510 + j + k * 10, '#05050a', 0.9))
            # блики на валиках: короткие изогнутые белые штрихи
            r = random.Random(1520 + j + k * 10)
            x0, x1 = min(xs), max(xs)
            cx = x0 + (x1 - x0) * (0.35 if k == 0 else 0.6) + r.uniform(-40, 40)
            L = r.uniform(110, 200)
            # длинная дуга глянца вдоль выпуклости валика + пара коротких острых бликов
            segs.append(line([(cx - L / 2, y + 34), (cx, y + 18), (cx + L / 2, y + 30)], r.uniform(4, 7), r.randrange(1 << 30),
                             P['coat_hi'], 0.9, taper=0.45, tip=0.03))
            for q in range(2):
                xq = cx + r.uniform(-L, L)
                segs.append(line([(xq, y + 40), (xq + 18, y + 34)], 3, r.randrange(1 << 30), P['coat_hi'], 0.7, taper=0.5))
            segs.append(smooth([(x0, y + 44), (x1, y + 44), (x1, y + 66), (x0, y + 66)], '#05050a', extra=' opacity="0.5"'))
        b.append(f'<clipPath id="{cid}"><polygon points="{_fmt(cc)}"/></clipPath><g clip-path="url(#{cid})">'
                 f'{smooth([(min(xs), 1000), (max(xs), 980), (max(xs), 1060), (min(xs), 1080)], P["coat_m"], extra=" opacity=\"0.6\"")}'
                 f'{"".join(segs)}</g>')
        b.append(contour(cpts, 3.4, 1530 + k, pieces=3, color=LINE))
    # воротник-стойка пуховика за шеей
    b.append(smooth([(260, 980), (330, 900), (420, 880), (380, 960), (320, 1010)], P['coat']))
    b.append(smooth([(740, 900), (820, 930), (870, 1000), (800, 1010), (740, 960)], P['coat']))
    b.append(line([(830, 940), (860, 990)], 5, 1540, P['coat_hi'], 0.8, taper=0.5))
    return ''.join(b)
