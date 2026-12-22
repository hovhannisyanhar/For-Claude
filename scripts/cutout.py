#!/usr/bin/env python3
"""Вырезка людей без фона (BiRefNet через rembg) для обложек и фото-стикеров «Кино».

  npm run cutout -- <вход.jpg> <выход.png> [--crop=x1,y1,x2,y2] [--model=birefnet-portrait]

rembg ставится сам при первом запуске, если его нет (~10 с), модель ~1 ГБ скачается один раз (~40 с), дальше ~15 с на кадр.
Один кадр — один запуск, запуски по очереди: два кадра в одном процессе или параллельно не помещаются в 15 ГБ памяти.
Результат обрезан по содержимому (bbox). Брать кадры от 1920 px по ширине, с простым фоном.
"""
import subprocess
import sys

args = [a for a in sys.argv[1:] if not a.startswith('--')]
opts = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--') and '=' in a)
if len(args) < 2:
    sys.exit(__doc__)
try:
    from rembg import remove, new_session
except ImportError:
    subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', '--root-user-action=ignore', 'rembg[cpu]'], check=True)
    from rembg import remove, new_session
from PIL import Image

src, out = args[:2]
im = Image.open(src).convert('RGB')
if 'crop' in opts:
    im = im.crop(tuple(int(v) for v in opts['crop'].split(',')))
im.thumbnail((2048, 2048))
o = remove(im, session=new_session(opts.get('model', 'birefnet-portrait')))
o = o.crop(o.getbbox())
o.save(out)
print(f'✓ {out} {o.size[0]}×{o.size[1]}')
