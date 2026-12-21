# loch proof sheets: python3 -I loch-sheet.py <dir> <sheet.png> <wade-strip.png>
# <dir>/s-<row>-<i>.png: row 0 = night 1 (6 frames over 4 s), row 1 = night 0, s-2-0 = night 0.5; the strip crops the wading figures at full size.
import sys
from PIL import Image
d, so, wo = sys.argv[1:4]
ims = [[Image.open(f'{d}/s-{r}-{i}.png').convert('RGB') for i in range(6)] for r in (0, 1)]
tw = 360; th = 640
S = Image.new('RGB', (6 * tw, 2 * th), (20, 20, 20))
for r in range(2):
    for i, im in enumerate(ims[r]): S.paste(im.resize((tw, th), Image.LANCZOS), (i * tw, r * th))
S.save(so)
# wading strip: crop the water band (y 880..1420) of three frames, full width, half size
rows = []
for nm in ('0-0', '0-3', '1-0', '2-0'):
    im = Image.open(f'{d}/s-{nm}.png').convert('RGB'); rows.append(im.crop((0, 880, 1080, 1420)).resize((810, 405), Image.LANCZOS))
W = Image.new('RGB', (810, 405 * len(rows)), (20, 20, 20))
for i, r in enumerate(rows): W.paste(r, (0, i * 405))
W.save(wo)
