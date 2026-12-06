"""Сравнение головы с кропом референса: python3 facelab.py OUT.png [expr ...]"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageFilter
from rast import rast
import face, hero
mod = hero if '--hero' in sys.argv else face
REF = '/tmp/claude-0/s/556616376449/scratchpad/deep/r_116.png'
out = sys.argv[1]; names = [a for a in sys.argv[2:] if not a.startswith('--')] or ['anger', 'shout', 'shock']
H = 700
tiles = []
if os.path.exists(REF):
    r = Image.open(REF).convert('RGB').crop((150, 100, 590, 640)).resize((int(440 * H / 540), H), Image.LANCZOS)
    tiles.append(r)
for n in names:
    im = rast(mod.head(n), 0.75)
    bg = Image.new('RGBA', im.size, '#3a4a9a'); bg.alpha_composite(im)
    t = bg.convert('RGB').filter(ImageFilter.GaussianBlur(0.7)).filter(ImageFilter.UnsharpMask(5, 60, 0))
    t = t.crop((90, 90, 660, 820)).resize((int(570 * H / 730), H), Image.LANCZOS)
    tiles.append(t)
W = Image.new('RGB', (sum(t.width for t in tiles), H)); x = 0
for t in tiles: W.paste(t, (x, 0)); x += t.width
W.save(out)
