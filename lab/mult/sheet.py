import sys; sys.path.insert(0, '.')
from PIL import Image
from rast import rast
import cast
heads = ['neutral','anger','anger_blink','shout','shout_wide','shock']
W = Image.new('RGBA', (1800, 1500), '#4453b8')
for i, n in enumerate(heads):
    im = rast(cast.head(n), 0.5); W.alpha_composite(im, (i % 6 * 300, 0))
b = rast(cast.body(), 0.6); W.alpha_composite(b, (0, 400))
W.alpha_composite(rast(cast.arm(-1), 0.6), (620, 400)); W.alpha_composite(rast(cast.arm(1), 0.6), (820, 400))
W.alpha_composite(rast(cast.fist(True), 0.8), (1020, 400)); W.alpha_composite(rast(cast.fist(False), 0.8), (1300, 400))
W.alpha_composite(rast(cast.legs(), 0.6), (1050, 700))
W.convert('RGB').save(sys.argv[1])
