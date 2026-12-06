"""Крупный план героя в кадре 1080×1920 с фоном и финишем — рядом с кадрами референса.
python3 shotlab.py OUT.jpg [expr ...]"""
import sys, os, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw, ImageFilter
from rast import rast
import hero2, hero3
MOD = hero3 if "--v3" in sys.argv else hero2
import render
W, H = 1080, 1920
REFD = '/tmp/claude-0/s/556616376449/scratchpad/deep'

def night_bg(seed=3):
    im = Image.new('RGBA', (W, H), (14, 16, 38, 255))
    d = ImageDraw.Draw(im)
    d.rectangle((0, 1100, W, H), fill=(40, 52, 120, 255))       # размытый светлый край причала
    d.rectangle((0, 1150, W, H), fill=(58, 74, 160, 255))
    r = random.Random(seed)
    for k in range(18):                                        # боке огней
        x, y, rr = r.uniform(0, W), r.uniform(300, 1150), r.uniform(20, 70)
        c = r.choice([(255, 170, 110), (255, 120, 90), (120, 140, 255), (255, 210, 160)])
        d.ellipse((x - rr, y - rr, x + rr, y + rr), fill=c + (r.randint(90, 180),))
    return im.filter(ImageFilter.GaussianBlur(28))

def shot(name, s=1.25, at=(560, 700)):
    bg = night_bg()
    im = rast(MOD.bust(name), s)
    bg.alpha_composite(im, (int(at[0] - 520 * s), int(at[1] - 520 * s)))
    return render.caption(render.finish(bg, 7), 110)

if __name__ == '__main__':
    out = sys.argv[1]; names = [a for a in sys.argv[2:] if not a.startswith("--")] or ["anger", "shout", "shock"]
    tiles = []
    for f in ('r_70.png', 'r_116.png'):
        p = os.path.join(REFD, f)
        if os.path.exists(p):
            tiles.append(Image.open(p).convert('RGB').resize((540, 960), Image.LANCZOS))
    for n in names:
        tiles.append(shot(n).resize((540, 960), Image.LANCZOS))
    Wt = Image.new('RGB', (540 * len(tiles) + 10 * (len(tiles) - 1), 960), 'white')
    for i, t in enumerate(tiles):
        Wt.paste(t, (i * 550, 0))
    Wt.save(out, quality=90)
