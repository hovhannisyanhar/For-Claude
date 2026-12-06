"""SVG → PIL через rsvg-convert (с кэшем по хэшу)."""
import hashlib, io, os, subprocess
from PIL import Image
CACHE = os.path.join(os.path.dirname(__file__), '.cache')
os.makedirs(CACHE, exist_ok=True)

def rast(svg_str, zoom=1.0):
    h = hashlib.md5((svg_str + str(zoom)).encode()).hexdigest()
    p = os.path.join(CACHE, h + '.png')
    if not os.path.exists(p):
        out = subprocess.run(['rsvg-convert', '-z', str(zoom), '-f', 'png'], input=svg_str.encode(),
                             capture_output=True, check=True).stdout
        open(p, 'wb').write(out)
    return Image.open(p).convert('RGBA')
