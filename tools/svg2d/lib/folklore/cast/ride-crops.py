# 2x crops of the kelpie scenes from ride-proof-v2.x2.png (node ride-proof.mjs writes it + the .crops.json): 1200 px wide parts, <= 1600 tall
import json, sys
from PIL import Image, ImageDraw
out = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/base-folklore/kelpie-cast/ride-proof-v2.png"
base = out[:-4]; im = Image.open(base + ".x2.png").convert("RGB"); d = json.load(open(base + ".crops.json"))
tiles = []
for r, t in zip(d["rects"], d["titles"]):
    x0, y0, x1, y1 = [int(v * 2) for v in (r[0] - 14, r[1] - 14, r[2] + 14, r[3] + 14)]
    c = im.crop((max(0, x0), max(0, y0), min(im.width, x1), min(im.height, y1)))
    if c.width > 1200: c = c.crop((0, 0, 1200, c.height))
    tiles.append((t, c))
parts, cur, h = [], [], 0
for t, c in tiles:
    if cur and h + c.height + 30 > 1600: parts.append(cur); cur, h = [], 0
    cur.append((t, c)); h += c.height + 30
if cur: parts.append(cur)
for n, p in enumerate(parts, 1):
    H = sum(c.height + 30 for _, c in p); cv = Image.new("RGB", (1200, H), (250, 237, 224)); dr = ImageDraw.Draw(cv); y = 0
    for t, c in p: dr.text((6, y + 8), t + "  (2x)", fill=(106, 59, 42)); cv.paste(c, (0, y + 30)); y += c.height + 30
    cv.save(f"{base}.crops{n}.jpg", quality=90); print(f"{base}.crops{n}.jpg", cv.size)
