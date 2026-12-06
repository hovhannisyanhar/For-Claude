"""Герой v3 «Винсент»: типаж пожилого крутого парня (оригинальный персонаж, не портрет).
Седые волосы зачёсаны назад с залысинами, прищур, скептическая бровь, длинный нос,
фирменная гримаса — губы сжаты, уголки вниз, подбородок поджат. Тёмное пальто с поднятым воротом, водолазка.
Ракурс 3/4 влево, холст 1000×1400.
"""
import math
import random
from face import poly, smooth, line, contour, _fmt
from kit import spline
from hero2 import strands, _eye, nose, LIGHT, LINE, _inside

W, H = 1000, 1400
GRAY = dict(base='#8d8aa6', d='#4c4964', m='#a9a6c2', l='#e2dff0')

EXPR = {
    # скептический прищур — «нейтральное» лицо героя
    'neutral': dict(brow=0.2, lid=0.5, low=0.5, mouth='frown', jaw=0, look=-5, eye=0.95, iris=0.95, raise_=1.0),
    'anger': dict(brow=1.1, lid=0.62, low=0.6, mouth='tight', jaw=0, look=-6, eye=0.95, iris=0.85, raise_=0.0),
    'anger_blink': dict(brow=1.1, lid=1.0, low=0.0, mouth='tight', jaw=0, look=-6, eye=0.95, iris=0.85, raise_=0.0),
    'shout': dict(brow=1.3, lid=0.5, low=0.5, mouth='open', jaw=60, look=-6, eye=1.0, iris=0.8, raise_=0.0),
    'shock': dict(brow=-1.0, lid=0.0, low=0.0, mouth='open', jaw=80, look=-2, eye=1.25, iris=0.6, raise_=0.0),
    'smirk': dict(brow=0.0, lid=0.55, low=0.55, mouth='smirk', jaw=0, look=-5, eye=0.95, iris=0.95, raise_=1.4),
}


def bust(name='neutral', light='night'):
    P = LIGHT[light]
    e = EXPR[name]
    jaw = e['jaw']

    def J(y):
        return y if y <= 770 else y + jaw * min(1.0, (y - 770) / 70)

    defs = ['<filter id="g16" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16"/></filter>',
            '<filter id="g6" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>']
    b = [coat(P)]
    # ---------------- шея (морщинистая) над водолазкой
    b.append(smooth([(450, 820), (700, 780), (720, 1010), (460, 1040)], P['sh']))
    b.append(line([(520, 900), (560, 960)], 2.0, 3001, LINE, 0.5))
    b.append(line([(600, 880), (640, 940)], 2.0, 3002, LINE, 0.45))
    # ---------------- силуэт: высокий лоб, длинное лицо, брыли, поджатый подбородок
    head = [(540, 196), (650, 214), (740, 280), (788, 380), (798, 480), (784, 580), (766, 660), (748, 740),
            (716, J(812)), (650, J(866)), (590, J(904)), (510, J(928)), (458, J(930)), (420, J(914)), (396, J(880)),
            (378, 832), (360, 780), (344, 720), (334, 660), (316, 600), (318, 540), (306, 476), (318, 420),
            (330, 330), (380, 252), (450, 212)]
    hc = spline(head, 8, closed=True)
    defs.append(f'<clipPath id="hc"><polygon points="{_fmt(hc)}"/></clipPath>')
    back = [(x + 18, y - 10) for x, y in hc if x > 540 and y < 700]
    b.append(f'<g filter="url(#g16)"><polygon points="{_fmt(back)}" fill="{P["rim_glow"]}"/></g>')
    b.append(poly(hc, P['skin']))
    g = ['<g clip-path="url(#hc)">']
    g.append(smooth([(280, 150), (560, 150), (604, 330), (640, 470), (650, 580), (624, 700), (580, 800),
                     (470, 990), (280, 990)], P['sh'], n=6))
    g.append(smooth([(310, 570), (350, 620), (400, 690), (390, 760), (330, 740)], P['sh2']))
    g.append(smooth([(560, 640), (630, 620), (650, 720), (610, 790), (570, 740)], P['sh2'], extra=' opacity="0.35"'))
    g.append(smooth([(690, 420), (750, 410), (770, 500), (740, 590), (700, 540)], P['lit'], n=6, extra=' opacity="0.5"'))
    rim = [(560, 196), (660, 214), (752, 290), (794, 400), (800, 500), (786, 600), (772, 600), (778, 500),
           (768, 404), (728, 304), (640, 236), (556, 220)]
    g.append(smooth(rim, P['rim'], n=6))
    g.append(smooth([(778, 600), (792, 600), (770, 700), (742, 790), (728, 780), (758, 690)], P['rim'], n=6))
    g.append(f'<g filter="url(#g6)" opacity="0.8">{smooth([(x - 6, y + 6) for x, y in rim], P["rim"], n=6)}</g>')
    g.append(smooth([(326, 470), (420, 452), (566, 466), (574, 524), (470, 538), (356, 530)], P['sh2'], extra=' opacity="0.85"'))
    # щетина (седая): точки по челюсти, над губой, на подбородке
    r = random.Random(3010)
    for _ in range(300):
        x, y = r.uniform(360, 740), r.uniform(740, 940)
        if y < 790 and x > 500:
            continue
        g.append(f'<circle cx="{x:.1f}" cy="{J(y):.1f}" r="{r.uniform(1.0, 1.8):.2f}" fill="#d9d4ea" fill-opacity="0.22"/>')
    g.append('</g>')
    b += g
    b.append(contour(head, 3.4, 3020, pieces=4, color=LINE))
    # ---------------- ухо
    ear = [(712, 470), (738, 456), (764, 470), (770, 514), (760, 560), (738, 590), (716, 580), (720, 520)]
    b.append(smooth(ear, P['skin']))
    b.append(smooth([(746, 462), (766, 474), (772, 516), (762, 562), (748, 584), (758, 520)], P['rim']))
    b.append(smooth([(724, 486), (742, 482), (748, 522), (736, 566), (726, 530)], P['sh2']))
    b.append(contour(ear, 3.0, 3030, pieces=2, color=LINE))
    b.append(line([(728, 490), (744, 498), (742, 540), (730, 568)], 2.2, 3031, LINE, 0.9))
    # ---------------- волосы
    b.append(hair(P))
    # ---------------- морщины лба (высокий лоб, залысины)
    for k, y in enumerate((356, 380, 404)):
        lift = e['raise_'] * 6 if k < 2 else 0
        b.append(line([(380 + k * 6, y + 8 - lift), (450, y - 2 - lift), (520, y + 4), (580 - k * 8, y - 4 + lift * 0.3)],
                      2.0 if k % 2 == 0 else 1.6, 3040 + k, LINE, 0.55 - k * 0.05))
    # ---------------- нос, глаза
    b.append(nose(P, e))
    b.append(_eye(P, e, 352, 512, 30 * e['eye'], 15 * e['eye'], 3050, near=False))
    b.append(_eye(P, e, 486, 514, 56 * e['eye'], 18 * e['eye'], 3060, near=True))
    b.append(eye_age(e))
    b.append(brows(P, e))
    # ---------------- складки: носогубная (глубокая), брыли, щёки
    b.append(line([(428, 668), (418, 720), (430, 790), (470, J(850))], 3.6, 3070, LINE))
    b.append(line([(468, 660), (500, 720), (520, 800)], 2.2, 3071, LINE, 0.55))
    b.append(line([(604, 740), (590, 820), (556, J(900))], 2.6, 3072, LINE, 0.75))        # брыля
    b.append(line([(560, 600), (590, 660), (600, 720)], 2.0, 3073, LINE, 0.5))
    b.append(line([(338, 640), (348, 700)], 1.8, 3074, LINE, 0.5))
    # ---------------- рот
    b.append('<g transform="translate(14 -4)">' + mouth(P, e, J) + '</g>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
            f'<defs>{"".join(defs)}</defs>{"".join(b)}</svg>')


def hair(P):
    # залысины: линия роста высоко, зачёс назад длинными прядями
    mass = [(372, 318), (388, 250), (450, 200), (550, 170), (660, 176), (744, 222), (800, 300), (818, 400),
            (802, 470), (774, 420), (742, 360), (682, 322), (600, 304), (520, 302), (450, 312), (404, 336)]

    def flow(x, y):
        t = (x - 372) / 440
        return -0.4 + t * 1.4          # от лба назад, к затылку загибается вниз
    out = poly(spline(mass, 8, closed=True), GRAY['base'])
    out += strands(mass, flow, 3100, 650, (50, 110), (1.6, 2.8), [(GRAY['d'], 0.4), (GRAY['m'], 0.3), (GRAY['l'], 0.3)],
                   curl=0.1, edge=60, edge_cols=[GRAY['base'], GRAY['m']],
                   rim_pred=lambda x, y: y < 0.5 * x - 60, rim_col=P['hair_rim'], rim_count=90)
    out += line([(420, 262), (520, 214), (640, 200), (740, 236)], 7, 3101, GRAY['l'], 0.6, taper=0.4)   # блик укладки
    out += contour(mass, 2.8, 3102, pieces=3, color=LINE)
    # короткие седые над ухом
    side = [(690, 400), (740, 380), (772, 430), (760, 470), (720, 460)]
    out += strands(side, lambda x, y: -1.2, 3103, 90, (10, 18), (1.3, 2.0), [(GRAY['m'], 0.6), (GRAY['d'], 0.4)], curl=0.1)
    return out


def eye_age(e):
    """Возраст вокруг глаз: тяжёлые нижние веки, мешки стопкой, «гусиные лапки»."""
    b = []
    for k in range(3):
        y = 552 + k * 16
        b.append(line([(450 + k * 6, y), (498, y + 8), (546 - k * 4, y - 2)], 2.0 - k * 0.3, 3200 + k, LINE, 0.6 - k * 0.12))
    for k in range(4):
        a = -0.5 + k * 0.33
        b.append(line([(552, 506 + k * 8), (552 + 34 * math.cos(a), 506 + k * 8 + 34 * math.sin(a))], 1.7, 3210 + k, LINE,
                      0.55))
    b.append(line([(330, 548), (366, 556)], 1.8, 3220, LINE, 0.55))
    return ''.join(b)


def brows(P, e):
    k = e['brow']
    rz = e['raise_']
    b = []
    col = '#3b3746'
    # ближняя: при скепсисе внешний конец вверх
    yi = 466 + k * 24
    yo = 444 - k * 6 - rz * 22
    if k < 0:
        yi, yo = 440 + k * 20, 432 + k * 22
    near = [(420, yi), (490, (yi + yo) / 2 - 12 - rz * 6), (570, yo - 6), (596, yo + 4), (562, yo + 10),
            (490, (yi + yo) / 2 + 12), (424, yi + 16)]
    b.append(smooth(near, col))
    b.append(strands(near, lambda x, y: -0.25, 3300, 90, (12, 24), (1.3, 2.0), [(GRAY['m'], 0.5), ('#16121c', 0.5)],
                     curl=0.15, edge=20, edge_cols=[col, GRAY['m']]))
    far = [(318, yi + 2), (360, yi - 6 + k * 4), (394, yi + 4), (392, yi + 14), (330, yi + 12)]
    b.append(smooth(far, col))
    if k > 0.5:
        b.append(line([(404, 456), (398, 480), (402, 500)], 2.6, 3301, LINE))
    return ''.join(b)


def mouth(P, e, J):
    b = []
    m = e['mouth']
    if m == 'open':
        jaw = e['jaw']
        pts = [(370, 784), (430, 778), (486, 790), (490, 806 + jaw * 0.6), (446, 826 + jaw), (394, 822 + jaw),
               (366, 802 + jaw * 0.6)]
        sm = spline(pts, 8, closed=True)
        b.append(f'<clipPath id="mo"><polygon points="{_fmt(sm)}"/></clipPath>')
        b.append(poly(sm, '#2a0a10'))
        teeth = ''.join(poly([(378 + k * 20, 784), (396 + k * 20, 786), (395 + k * 20, 804), (379 + k * 20, 802)],
                             '#e9dccd') for k in range(6))
        tongue = smooth([(384, 824 + jaw), (430, 800 + jaw * 0.8), (476, 818 + jaw), (430, 832 + jaw)], '#b8494a')
        b.append(f'<g clip-path="url(#mo)">{tongue}{teeth}</g>')
        b.append(contour(pts, 3.0, 3400, pieces=2, color=LINE))
        b.append(smooth([(386, 790 - 8), (430, 784 - 10), (480, 794 - 8), (430, 780)], P['sh2']))   # верхняя губа
        return ''.join(b)
    # закрытый рот: сжатые губы, уголки вниз (frown), подбородок поджат
    down = {'frown': 16, 'tight': 22, 'smirk': 6}[m]
    tilt = 10 if m == 'smirk' else 0      # усмешка: ближний уголок чуть вверх
    upper = [(366, 788 + down * 0.5), (400, 782), (432, 784), (466, 782 - tilt), (494, 790 + down * 0.4 - tilt * 1.6)]
    b.append(smooth([(372, 792), (430, 786), (488, 794 - tilt), (470, 812), (430, 818), (388, 810)], '#8d4038'))
    b.append(line(upper, 4.0, 3401, LINE, taper=0.2))
    # уголки вниз
    b.append(line([(368, 788 + down * 0.5), (360, 800 + down)], 2.6, 3402, LINE, 0.85))
    b.append(line([(492, 790 + down * 0.4 - tilt * 1.6), (502, 802 + down - tilt * 2)], 2.6, 3403, LINE, 0.85))
    # нижняя губа выпячена, под ней тень и «апельсиновая корка» подбородка
    b.append(line([(392, 822), (430, 830), (470, 822)], 2.4, 3404, LINE, 0.7))
    b.append(smooth([(400, 834), (460, 832), (452, 848), (410, 848)], P['sh2'], extra=' opacity="0.8"'))
    r = random.Random(3405)
    for _ in range(14):
        x, y = r.uniform(404, 466), r.uniform(858, 888)
        b.append(line([(x, y), (x + 6, y + 2)], 1.6, r.randrange(1 << 30), LINE, 0.45, n=2))
    b.append(line([(404, 896), (432, 904), (462, 896)], 2.0, 3406, LINE, 0.5))
    return ''.join(b)


def coat(P):
    """Тёмное шерстяное пальто с поднятым воротником + чёрная водолазка."""
    b = []
    wool = '#262734'
    wool_d = '#16161f'
    b.append(smooth([(150, 1060), (500, 1000), (860, 1060), (900, 1400), (100, 1400)], '#121218'))
    # водолазка: горло
    tn = [(430, 1000), (720, 960), (760, 1080), (460, 1120)]
    b.append(smooth(tn, '#121218'))
    for k in range(5):
        b.append(line([(440 + k * 4, 1010 + k * 18), (740 - k * 4, 974 + k * 18)], 2.0, 3500 + k, '#2c2c38', 0.9))
    b.append(contour(tn, 3.0, 3506, pieces=2, color=LINE))
    # корпус пальто
    body = [(40, 1400), (70, 1150), (180, 1030), (330, 980), (470, 1120), (540, 1400)]
    body2 = [(960, 1400), (940, 1150), (860, 1020), (760, 980), (640, 1130), (560, 1400)]
    for k, pts in enumerate((body, body2)):
        b.append(smooth(pts, wool if k == 0 else wool_d, n=6))
        r = random.Random(3510 + k)
        xs = [p[0] for p in pts]
        for _ in range(160):     # шерсть: мелкие тики
            x, y = r.uniform(min(xs), max(xs)), r.uniform(1000, 1400)
            if not _inside(spline(pts, 6, closed=True), x, y):
                continue
            b.append(line([(x, y), (x + 5, y + 3)], 1.4, r.randrange(1 << 30), '#3a3b4c', 0.6, n=2))
        b.append(contour(pts, 3.4, 3520 + k, pieces=3, color=LINE))
    # поднятый воротник: лацканы-стойки по бокам шеи
    for k, pts in enumerate(([(180, 1040), (300, 880), (420, 860), (440, 980), (330, 1060)],
                             [(880, 1030), (800, 900), (700, 880), (690, 990), (780, 1060)])):
        b.append(smooth(pts, wool if k == 0 else wool_d))
        b.append(contour(pts, 3.2, 3530 + k, pieces=2, color=LINE))
        b.append(line([(p[0], p[1] + 30) for p in pts[1:3]], 1.8, 3540 + k, LINE, 0.6))
    # контровой свет по правому плечу
    b.append(line([(800, 990), (880, 1040), (930, 1140), (944, 1260)], 6, 3550, P['rim'], 0.9, taper=0.35))
    b.append(line([(770, 900), (850, 960)], 4, 3551, P['rim'], 0.7, taper=0.4))
    # пуговица и шов
    b.append(f'<circle cx="420" cy="1290" r="12" fill="#0c0c12"/>')
    b.append(line([(470, 1130), (530, 1400)], 2.4, 3552, LINE, 0.8))
    return ''.join(b)
