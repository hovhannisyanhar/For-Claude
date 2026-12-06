"""Тест «Мульт», 10 с: дед выбивает дверь склада (злость → шок).

python3 render.py OUT_DIR [--frames=0,50,120] [--jobs=N]
Слои и части рисуются в SVG (kit/cast/sets) → rsvg-convert → Pillow/numpy компоновка → финиш → субтитры → ffmpeg.
"""
import math
import os
import random
import subprocess
import sys
from multiprocessing import Pool

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cast  # noqa: E402
import sets  # noqa: E402
from rast import rast  # noqa: E402

W, H, FPS, N = 1080, 1920, 30, 300
FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts', 'Nunito-Black.ttf')

CAPS = [(0, 'Он выбивает'), (33, 'дверь чужого'), (66, 'склада.'), (99, 'Снова'), (129, 'и снова.'),
        (160, 'Его внука'), (193, 'нет 9 дней.'), (224, 'Дверь поддаётся…'), (258, 'и он замирает.')]
S1, S2, S3 = (0, 99), (99, 224), (224, 300)
WHIP = (217, 224)          # вжух-переход внутри конца S2
IMPACTS = (20, 52, 84)     # удары плечом в S1


# ------------------------------------------------------------------ анимационные помощники
def ease(t):
    t = min(1, max(0, t))
    return t * t * (3 - 2 * t)


def spring(t, k=11.0, damp=5.5):
    """0→1 с перелётом (пружина). t в секундах от старта."""
    if t <= 0:
        return 0.0
    return 1 - math.exp(-damp * t) * math.cos(k * t)


def kick(f, at, dur=12, amp=1.0):
    """Импульс: мгновенно вверх, затухает."""
    if f < at or f > at + dur * 3:
        return 0.0
    t = (f - at) / FPS
    return amp * math.exp(-t * 9) * math.cos(t * 26)


# ------------------------------------------------------------------ ассеты (растр один раз, кэш на диске)
_A = {}


def A(key, fn, zoom):
    k = (key, round(zoom, 3))
    if k not in _A:
        _A[k] = rast(fn(), zoom)
    return _A[k]


def blurred(key, fn, zoom, r):
    k = ('blur', key, round(zoom, 3), r)
    if k not in _A:
        _A[k] = A(key, fn, zoom).filter(ImageFilter.GaussianBlur(r))
    return _A[k]


# ------------------------------------------------------------------ блит с аффинным преобразованием
def blit(canvas, img, pivot, pos, scale, rot=0.0, flip=False, alpha=1.0):
    """Кладёт img так, что его точка pivot (в пикселях img) встаёт в pos, масштаб scale, поворот rot (град)."""
    if scale <= 0:
        return
    a = math.radians(rot)
    ca, sa = math.cos(a), math.sin(a)
    fx = -1 if flip else 1
    # src → dst: d = pos + R * (S * F * (s - pivot))
    corners = [(0, 0), (img.width, 0), (0, img.height), (img.width, img.height)]
    ds = []
    for sx, sy in corners:
        x, y = (sx - pivot[0]) * scale * fx, (sy - pivot[1]) * scale
        ds.append((pos[0] + ca * x - sa * y, pos[1] + sa * x + ca * y))
    x0 = max(0, int(min(p[0] for p in ds)) - 2)
    y0 = max(0, int(min(p[1] for p in ds)) - 2)
    x1 = min(canvas.width, int(max(p[0] for p in ds)) + 2)
    y1 = min(canvas.height, int(max(p[1] for p in ds)) + 2)
    if x1 <= x0 or y1 <= y0:
        return
    # dst → src (обратное): s = pivot + F * S^-1 * R^-1 * (d - pos)
    inv = 1 / scale
    a_ = ca * inv * fx
    b_ = sa * inv * fx
    d_ = -sa * inv
    e_ = ca * inv
    c_ = pivot[0] + a_ * (x0 - pos[0]) + b_ * (y0 - pos[1])
    f_ = pivot[1] + d_ * (x0 - pos[0]) + e_ * (y0 - pos[1])
    part = img.transform((x1 - x0, y1 - y0), Image.AFFINE, (a_, b_, c_, d_, e_, f_), Image.BICUBIC)
    if alpha < 1:
        part.putalpha(part.getchannel('A').point(lambda v: int(v * alpha)))
    canvas.alpha_composite(part, (x0, y0))


# ------------------------------------------------------------------ камера по миру
class Cam:
    def __init__(self, cx, cy, z):
        self.cx, self.cy, self.z = cx, cy, z

    def layer(self, canvas, img, src_zoom, p=1.0, ref=(650, 1100)):
        """Слой мира (размер мира × src_zoom) с параллаксом p (0 — неподвижен, 1 — плоскость героя)."""
        z = 1 + (self.z - 1) * p
        cx = ref[0] + (self.cx - ref[0]) * p
        cy = ref[1] + (self.cy - ref[1]) * p
        blit(canvas, img, (cx * src_zoom, cy * src_zoom), (W / 2, H / 2), z / src_zoom)

    def pt(self, x, y):
        return (W / 2 + (x - self.cx) * self.z, H / 2 + (y - self.cy) * self.z)


# ------------------------------------------------------------------ герой
def expr_at(f):
    """Какая голова на кадре f (меняется каждые 0,3–0,8 с)."""
    seq = [(0, 'anger'), (12, 'anger_blink'), (15, 'anger'), (19, 'shout'), (30, 'anger'), (51, 'shout_wide'),
           (62, 'anger'), (72, 'anger_blink'), (75, 'anger'), (83, 'shout'), (96, 'anger'),
           (99, 'anger'), (114, 'anger_blink'), (117, 'anger'), (130, 'shout'), (146, 'shout_wide'), (160, 'anger'),
           (176, 'anger_blink'), (179, 'anger'), (192, 'shout'), (206, 'shout_wide'),
           (224, 'shout_wide'), (231, 'shock'), (262, 'shock_blink'), (265, 'shock'), (288, 'shock_blink'),
           (291, 'shock')]
    cur, since = 'anger', 0
    for at, n in seq:
        if f >= at:
            cur, since = n, at
    return cur, since


def draw_man(cv, f, base, s, zoom, lean=0.0, dx=0.0, head_rot=0.0, head_scale=1.0, breath=0.0, with_legs=True,
             arms=True, head_dy=0.0, arm_out=0.0):
    """base — точка шеи на экране; s — экранный масштаб корпуса; zoom — масштаб растра частей."""
    name, since = expr_at(f)
    # пружинка при смене головы: голова «выстреливает» и чуть перелетает
    sp = spring((f - since) / FPS)
    pop = (1 - sp) * 0.06
    nx, ny = base[0] + dx, base[1]
    rad = math.radians(lean)

    def rot_about(px, py, ox, oy):
        return (ox + (px - ox) * math.cos(rad) - (py - oy) * math.sin(rad),
                oy + (px - ox) * math.sin(rad) + (py - oy) * math.cos(rad))

    hip_y = ny + 560 * s
    foot = (nx, hip_y + 700 * s * 0.88)
    if with_legs:
        blit(cv, A('legs', cast.legs, zoom), (cast.LEGS_PIVOT[0] * zoom, cast.LEGS_PIVOT[1] * zoom),
             (nx, hip_y), s * 0.88 / zoom)
    neck = rot_about(nx, ny, *foot) if with_legs else (nx, ny)
    by = breath
    if arms:  # руки — за корпусом, висят по бокам; arm_out — насколько разведены (шок)
        for sd in (-1, 1):
            ox, oy = nx + sd * 385 * s, ny + 175 * s
            sh = rot_about(ox, oy, *foot) if with_legs else (ox, oy)
            ar = lean - sd * (7 + arm_out)
            blit(cv, A(f'arm{sd}', lambda sd=sd: cast.arm(sd), zoom),
                 (cast.ARM_PIVOT[0] * zoom, cast.ARM_PIVOT[1] * zoom), sh, s / zoom, ar)
            r = math.radians(ar)
            L = 585 * s
            wx, wy = sh[0] - math.sin(r) * L, sh[1] + math.cos(r) * L
            blit(cv, A(f'fist{sd}', lambda sd=sd: cast.fist(sd < 0), zoom),
                 (cast.FIST_PIVOT[0] * zoom, cast.FIST_PIVOT[1] * zoom), (wx, wy), s * 0.72 / zoom, ar)
    blit(cv, A('body', cast.body, zoom), (cast.BODY_NECK[0] * zoom, cast.BODY_NECK[1] * zoom),
         (neck[0], neck[1] - by * 6 * s), s * (1 + by * 0.01), lean)
    hz = zoom * head_scale
    hs = s * head_scale * (1 + pop)
    blit(cv, A('head_' + name, lambda: cast.head(name), hz), (cast.HEAD_PIVOT[0] * hz, cast.HEAD_PIVOT[1] * hz),
         (neck[0], neck[1] + 30 * s - by * 8 * s + head_dy), hs / hz, lean + head_rot)
    # примерная точка рта (для пара изо рта)
    return (neck[0], neck[1] + 30 * s - (650 - 540) * hs + head_dy), hs


# ------------------------------------------------------------------ частицы
RNG = random.Random(7)
SNOW = [(RNG.uniform(0, W), RNG.uniform(0, H), RNG.uniform(0.3, 1.0), RNG.uniform(0, 6.28)) for _ in range(140)]


def snow(cv, f, drift=0.0):
    d = ImageDraw.Draw(cv)
    for x, y, depth, ph in SNOW:
        yy = (y + f * (2.2 + 3.5 * depth)) % (H + 40) - 20
        xx = (x + math.sin(f / 30 * 1.3 + ph) * 18 * depth + drift * depth) % W
        r = 1.5 + 3.5 * depth
        d.ellipse((xx - r, yy - r, xx + r, yy + r), fill=(236, 228, 250, int(90 + 120 * depth)))


def puff_sprite():
    if 'puff' not in _A:
        im = Image.new('RGBA', (220, 160), (0, 0, 0, 0))
        dd = ImageDraw.Draw(im)
        for cx, cy, r in ((80, 90, 46), (125, 70, 52), (160, 95, 40), (110, 105, 44)):
            dd.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(236, 230, 250, 150))
        _A['puff'] = im.filter(ImageFilter.GaussianBlur(10))
    return _A['puff']


def breath_puffs(cv, f, mouth, s, starts):
    for st in starts:
        t = (f - st) / FPS
        if 0 <= t < 1.1:
            a = (1 - t / 1.1) * 0.8
            blit(cv, puff_sprite(), (40, 90), (mouth[0] + 30 * s * 3 * t + 20, mouth[1] - 40 * t * s * 3),
                 s * (1.2 + 2.2 * t), alpha=a)


SPL = [(random.Random(s).uniform(-1, 1), random.Random(s + 1).uniform(-1, 1), random.Random(s + 2).uniform(0.5, 1.4),
        random.Random(s + 3).uniform(-600, 600)) for s in range(18)]


def splinters(cv, f, at, center, spread=1.0):
    t = (f - at) / FPS
    if t < 0 or t > 0.9:
        return
    for i, (vx, vy, sc, spin) in enumerate(SPL):
        img = A(f'spl{i % 6}', lambda i=i: sets.splinter(1300 + i % 6), 1.0)
        x = center[0] + vx * 900 * t * spread
        y = center[1] + vy * 700 * t * spread + 900 * t * t
        blit(cv, img, (6, 20), (x, y), sc * (1 + t * 2.5), spin * t, alpha=max(0, 1 - t / 0.9))


def dust(cv, f, at, origin):
    t = (f - at) / FPS
    if t < 0 or t > 0.6:
        return
    d = ImageDraw.Draw(cv)
    r = random.Random(at)
    for k in range(26):
        a = r.uniform(-1.4, 1.4) + math.pi
        v = r.uniform(250, 700)
        x = origin[0] + math.cos(a) * v * t
        y = origin[1] + r.uniform(-300, 300) + math.sin(a) * v * t + 300 * t * t
        l = 12 * (1 - t / 0.6)
        d.line((x, y, x + math.cos(a) * l, y + math.sin(a) * l), fill=(23, 11, 8, int(220 * (1 - t / 0.6))), width=3)


# ------------------------------------------------------------------ шоты
def shot1(f):
    cv = Image.new('RGBA', (W, H))
    t = (f - S1[0]) / FPS
    punch = sum(kick(f, i, amp=0.025) for i in IMPACTS)
    cam = Cam(620 + 30 * ease(t / 3.3), 1120 - 60 * ease(t / 3.3), 1.0 + 0.12 * ease(t / 3.3) + punch)
    zw = 1.2
    cam.layer(cv, A('sky', sets.sky, zw), zw, 0.25)
    cam.layer(cv, A('back', sets.back, zw), zw, 0.45)
    cam.layer(cv, A('wall', sets.wall, zw), zw, 1.0)
    # дверь трясётся на ударах
    shake = sum(kick(f, i + 3, amp=1.0) for i in IMPACTS)
    door = A('door', sets.door, zw)
    x0, y0, x1, y1 = sets.DOOR
    piv = ((x0 + x1) / 2, y1)
    pc = cam.pt(*piv)
    blit(cv, door, (piv[0] * zw, piv[1] * zw), (pc[0] + shake * 10, pc[1]), cam.z / zw, shake * 0.8)
    cam.layer(cv, A('ground', sets.ground, zw), zw, 1.0)
    # герой: таран плечом в дверь (вправо)
    lean, dx = 0.0, 0.0
    for i in IMPACTS:
        u = f - i
        if -8 <= u < 0:      # замах назад
            k = ease((u + 8) / 8)
            lean += -5 * k
            dx += -30 * k
        elif 0 <= u < 4:     # бросок
            k = ease(u / 4)
            lean += -5 + 15 * k
            dx += -30 + 110 * k
        elif 4 <= u < 22:    # отскок пружиной
            k = 1 - spring((u - 4) / FPS, 9, 6)
            lean += 10 * k
            dx += 80 * k
    breath = math.sin(f / FPS * 2 * math.pi * 0.9)
    neck = cam.pt(500, 790)
    s = 0.6 * cam.z
    mouth, hs = draw_man(cv, f, neck, s, 0.6 * 1.15, lean=lean, dx=dx * cam.z, breath=breath)
    for i in IMPACTS:
        dust(cv, f, i + 2, cam.pt(780, 1100))
    breath_puffs(cv, f, mouth, s, (21, 53, 85))
    snow(cv, f)
    # передний план, размыт
    cam.layer(cv, blurred('fg', sets.fg, zw, 9), zw, 1.35)
    return cv


def shot2(f):
    cv = Image.new('RGBA', (W, H))
    t = (f - S2[0]) / FPS
    cam_z = 1.0 + 0.06 * ease(t / 4)
    cx = 650 + 40 * math.sin(t * 0.8)
    cam = Cam(cx, 1100, cam_z)
    cam.layer(cv, blurred('port', sets.port_bg, 0.6, 7), 0.6, 0.3)
    breath = math.sin(t * 2 * math.pi * 1.1)  # тяжёлое дыхание
    s = 1.45 * cam_z
    shoutk = 1.0 if expr_at(f)[0].startswith('shout') else 0.0
    neck = (W / 2 + (cx - 650) * -0.25, 1330 - shoutk * 18)
    mouth, hs = draw_man(cv, f, neck, s, 1.6, with_legs=False, arms=False, breath=breath,
                         head_rot=3 * math.sin(t * 1.7), head_scale=1.0)
    # кулак въезжает снизу и трясётся на крике
    if 128 <= f < 175:
        u = (f - 128) / FPS
        k = spring(u, 10, 5)
        fx, fy = 70 + 16 * math.sin(f * 1.9), 2000 - 820 * k + 10 * math.sin(f * 2.3)
        if f > 160:
            fy += (f - 160) ** 2 * 3.2
        blit(cv, A('fistbig', lambda: cast.fist(True), 1.6), (cast.FIST_PIVOT[0] * 1.6, cast.FIST_PIVOT[1] * 1.6 + 300),
             (fx, fy), 0.95, 14 + 6 * math.sin(f * 1.3))
    breath_puffs(cv, f, (mouth[0] + 20, mouth[1] + 40), 1.2, (131, 147, 193, 207))
    snow(cv, f, drift=-f * 0.5)
    return cv


def shot3(f):
    cv = Image.new('RGBA', (W, H))
    t = (f - S3[0]) / FPS
    punch = 0.12 * spring((f - 231) / FPS, 9, 4.5) if f >= 231 else 0.0
    cam = Cam(650, 1100 - 40 * t, 1.0 + 0.02 * t + punch)
    cam.layer(cv, blurred('port', sets.port_bg, 0.6, 4), 0.6, 0.3)
    # отшатывание на шок: голова назад, корпус отъезжает
    rec = spring((f - 231) / FPS, 13, 5) if f >= 231 else 0.0
    breath = math.sin(t * 2 * math.pi * 1.6) * (0.3 + 0.7 * rec)
    burst = 1 - ease((f - S3[0]) / 6)  # влетает в проём
    s = 1.02 * cam.z
    neck = cam.pt(650, 1080 - 40 * rec + 80 * burst)
    mouth, hs = draw_man(cv, f, neck, s, 1.25, with_legs=False, arms=True, breath=breath,
                         head_rot=-7 * rec, head_dy=-40 * rec * s, lean=-2 * rec,
                         arm_out=26 * rec)
    splinters(cv, f, S3[0], (W / 2, 900), 1.2)
    snow(cv, f)
    # косяки выбитой двери (передний план изнутри), сильнее параллакс
    cam.layer(cv, A('frame', sets.doorframe_fg, 0.9), 0.9, 1.3)
    # темнота склада по краям
    return cv


def whip(cv, f):
    """Вжух: горизонтальное размытие + сдвиг за 4–6 кадров."""
    if WHIP[0] <= f < WHIP[1]:
        u = (f - WHIP[0]) / (WHIP[1] - WHIP[0])
        k = math.sin(u * math.pi)
        shift = int(-900 * ease(u))
        cv = cv.transform(cv.size, Image.AFFINE, (1, 0, -shift, 0, 1, 0), Image.BILINEAR)
        r = int(10 + 90 * k)
        arr = np.asarray(cv).astype(np.float32)
        ker = np.ones(r) / r
        arr = np.apply_along_axis(lambda m: np.convolve(m, ker, mode='same'), 1, arr) if r > 1 else arr
        cv = Image.fromarray(arr.clip(0, 255).astype(np.uint8), 'RGBA')
    return cv


def whip_fast(cv, f):
    if not (WHIP[0] <= f < WHIP[1]):
        return cv
    u = (f - WHIP[0]) / (WHIP[1] - WHIP[0])
    k = math.sin(u * math.pi)
    shift = -900 * ease(u)
    arr = np.asarray(cv.convert('RGB')).astype(np.float32)
    r = int(8 + 120 * k)
    c = np.cumsum(np.pad(arr, ((0, 0), (r, r), (0, 0)), mode='edge'), axis=1)
    out = (c[:, 2 * r:] - c[:, :-2 * r])[:, :W] / (2 * r)
    out = np.roll(out, int(shift), axis=1)
    return Image.fromarray(out.clip(0, 255).astype(np.uint8)).convert('RGBA')


# ------------------------------------------------------------------ финиш «старый мультфильм»
_noise = {}


def mottle(f):
    """Медленная пятнистость заливок: низкочастотный шум, плавно перетекающий."""
    i = f // 24
    k = (f % 24) / 24
    for j in (i, i + 1):
        if j not in _noise:
            r = np.random.default_rng(1000 + j)
            n = r.normal(0, 1, (H // 40, W // 40)).astype(np.float32)
            im = Image.fromarray(((n * 40) + 128).clip(0, 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)
            _noise[j] = (np.asarray(im.filter(ImageFilter.GaussianBlur(20))).astype(np.float32) - 128) / 128
    return _noise[i] * (1 - k) + _noise[i + 1] * k


YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
VIG = 1 - 0.32 * (((XX - W / 2) / (W / 2)) ** 2 * 0.6 + ((YY - H / 2) / (H / 2)) ** 2 * 0.5) ** 1.3


def finish(im, f):
    im = im.convert('RGB').filter(ImageFilter.GaussianBlur(0.8))           # смягчить перо ~1 px
    im = im.filter(ImageFilter.UnsharpMask(radius=5, percent=60, threshold=0))  # бледная кромка у штриха
    ycc = im.convert('YCbCr')
    y, cb, cr = ycc.split()
    cb = cb.filter(ImageFilter.GaussianBlur(2.2))                          # цвет мягче яркости
    cr = cr.filter(ImageFilter.GaussianBlur(2.2))
    cb = cb.transform(cb.size, Image.AFFINE, (1, 0, -2, 0, 1, 0))          # сдвиг каналов на 2 px
    cr = cr.transform(cr.size, Image.AFFINE, (1, 0, 2, 0, 1, 1))
    im = Image.merge('YCbCr', (y, cb, cr)).convert('RGB')
    a = np.asarray(im).astype(np.float32)
    a *= (1 + 0.035 * mottle(f))[..., None]
    # блум
    lum = a.mean(axis=2)
    br = np.clip(lum - 190, 0, 255)[..., None] * a / 255
    bl = np.asarray(Image.fromarray(br.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(22))).astype(
        np.float32)
    a += bl * 0.9
    # тёплый тон, чёрные приподняты к тёмно-коричневому
    a[..., 0] *= 1.03
    a[..., 2] *= 0.96
    lift = np.array([34, 18, 16], np.float32)
    a = a * (1 - 0.1) + lift * 0.1 * (1 - a / 255) + a * 0.1 * (a / 255)
    a *= VIG[..., None]
    g = np.random.default_rng(f).normal(0, 5.0, (H, W)).astype(np.float32)  # зерно только по яркости
    a += g[..., None]
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))


# ------------------------------------------------------------------ субтитры
_font = {}


def caption(im, f):
    cur = None
    for at, txt in CAPS:
        if f >= at:
            cur = (at, txt)
    if cur is None:
        return im
    at, txt = cur
    age = f - at
    size = 84
    if 'F' not in _font:
        _font['F'] = ImageFont.truetype(FONT, size)
    F = _font['F']
    layer = Image.new('RGBA', (W, H))
    d = ImageDraw.Draw(layer)
    bb = d.textbbox((0, 0), txt, font=F, stroke_width=8)
    tw = bb[2] - bb[0]
    x, y = (W - tw) / 2 - bb[0], 1440 - (bb[3] - bb[1]) / 2 - bb[1]
    sh = Image.new('RGBA', (W, H))
    ImageDraw.Draw(sh).text((x, y + 8), txt, font=F, fill=(20, 8, 4, 170), stroke_width=10, stroke_fill=(20, 8, 4, 170))
    sh = sh.filter(ImageFilter.GaussianBlur(6))
    d.text((x, y), txt, font=F, fill=(255, 226, 26, 255), stroke_width=8, stroke_fill=(27, 12, 7, 255))
    out = im.convert('RGBA')
    dim = 0.45 if age < 3 else 1.0       # первые 3 кадра — тускло, потом в полную
    if dim < 1:
        sh.putalpha(sh.getchannel('A').point(lambda v: int(v * dim)))
        layer.putalpha(layer.getchannel('A').point(lambda v: int(v * dim)))
    out.alpha_composite(sh)
    out.alpha_composite(layer)
    return out.convert('RGB')


# ------------------------------------------------------------------ кадр
def frame(f):
    if f < S1[1]:
        cv = shot1(f)
    elif f < S2[1]:
        cv = shot2(f)
    else:
        cv = shot3(f)
    bg = Image.new('RGBA', (W, H), (14, 10, 28, 255))
    bg.alpha_composite(cv)
    bg = whip_fast(bg, f)
    if S3[0] <= f < S3[0] + 3:  # вспышка при выбитой двери
        bg = Image.blend(bg.convert('RGB'), Image.new('RGB', (W, H), (255, 236, 220)), 0.5 - (f - S3[0]) * 0.15)
    im = finish(bg, f)
    return caption(im, f)


def work(args):
    f, out = args
    p = os.path.join(out, f'f{f:04d}.png')
    frame(f).save(p, compress_level=1)
    return f


def warm():
    """Растр всех частей заранее (заполняет дисковый кэш, чтобы процессы не делали это параллельно)."""
    for f in (0, 20, 30, 52, 120, 135, 150, 230, 240, 270):
        frame(f)


if __name__ == '__main__':
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    frames = list(range(N))
    jobs = os.cpu_count() or 2
    for a in sys.argv[2:]:
        if a.startswith('--frames='):
            frames = [int(x) for x in a.split('=')[1].split(',')]
        if a.startswith('--jobs='):
            jobs = int(a.split('=')[1])
    if len(frames) < 20:
        for f in frames:
            work((f, out))
        print('stills ok')
        sys.exit()
    warm()
    with Pool(jobs) as pool:
        for i, f in enumerate(pool.imap_unordered(work, [(f, out) for f in frames])):
            if i % 50 == 0:
                print('frame', i, flush=True)
    mp4 = os.path.join(out, 'mult-test.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', os.path.join(out, 'f%04d.png'),
                    '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4], check=True)
    print(mp4)
