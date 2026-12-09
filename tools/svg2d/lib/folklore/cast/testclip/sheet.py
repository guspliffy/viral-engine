# contact sheet + walk strip from frame PNGs: python3 -I sheet.py <dir> <out-sheet> <out-walk>
# <dir>/s-<n>.png = 12 sheet frames, <dir>/w-<n>.png = the 10 fps walk frames (2.2 .. 6.2 s), 2 rows
import sys, glob, re
from PIL import Image
d, so, wo = sys.argv[1:4]
def load(p): 
    n = lambda f: int(re.findall(r'-(\d+)\.png', f)[0])
    return [Image.open(f).convert('RGB') for f in sorted(glob.glob(f'{d}/{p}-*.png'), key=n)]
def grid(ims, cols, tw, out):
    th = int(tw * 1920 / 1080); rows = (len(ims) + cols - 1) // cols
    S = Image.new('RGB', (cols * tw, rows * th), (20, 20, 20))
    for i, im in enumerate(ims): S.paste(im.resize((tw, th), Image.LANCZOS), ((i % cols) * tw, (i // cols) * th))
    S.save(out)
grid(load('s'), 6, 360, so)
import json
w = load('w'); C = json.load(open(f'{d}/w.json')); cr = []
for im, (x, y, h) in zip(w, C):   # crop around Resi (feet at 85 % of the crop height), 10 fps
    bw, bh = int(h * 4.6), int(h * 5.6); x0, y0 = max(0, min(1080 - bw, int(x - bw / 2))), int(y - bh * 0.88); cr.append(im.crop((x0, y0, x0 + bw, y0 + bh)).resize((230, 280), Image.LANCZOS))
cols = (len(cr) + 1) // 2; S = Image.new('RGB', (cols * 230, 560), (20, 20, 20))
for i, c in enumerate(cr): S.paste(c, ((i % cols) * 230, (i // cols) * 280))
S.save(wo)
