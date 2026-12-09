# Underwater set layers (deterministic): cuts the Codex plate (underwater-2) into depth layers.
#   python3 -I tools/svg2d/lib/folklore/cast/sets/prep-underwater-layers.py   (needs $PLATE = 2160x3840 plate from prep-underwater.sh, default /tmp/underwater-prep/plate-2160x3840.png)
# writes lossy WebP (q88, alpha) to assets/folklore-sets/underwater/ + layers.json (frame-px boxes):
#   bg 0.70 (water, shafts, far weeds; foreground weeds + floor painted out) | surface 0.74 (the rippled light band at the top, alpha fades out downward; the set shifts it in strips)
#   weedsL / weedsR 0.90 (the big foreground weeds, bent by the set) | floor 1.0 (mud + rocks, opaque from its top edge down)
import json, os
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '../../../../../..'))
OUT = os.path.join(REPO, 'assets/folklore-sets/underwater'); PLATE = os.environ.get('PLATE', '/tmp/underwater-prep/plate-2160x3840.png')
os.makedirs(OUT, exist_ok=True)
for fn in os.listdir(OUT):
    if fn.endswith('.webp'): os.remove(os.path.join(OUT, fn))
p = cv2.imread(PLATE); H, W = p.shape[:2]; SX, SY = W / 941, H / 1672
Y = lambda v: int(round(v * SY)); X = lambda v: int(round(v * SX)); PADX = X(30)
def poly(pts):
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.round(np.array(pts) * [SX, SY]).astype(np.int32)], 255); return m
BOX = {}
def save(name, bgra, x, y, d, extra=None):
    h, w = bgra.shape[:2]; im = bgra if bgra.shape[2] == 4 else np.dstack([bgra, np.full((h, w), 255, np.uint8)])
    cv2.imwrite(f'{OUT}/{name}.webp', im, [cv2.IMWRITE_WEBP_QUALITY, 88])
    BOX[name] = dict({'x': x / 2, 'y': y / 2, 'w': w / 2, 'h': h / 2, 'd': d, 'file': f'{name}.webp', 'bytes': os.path.getsize(f'{OUT}/{name}.webp')}, **(extra or {}))
# floor: mud + rocks below an irregular top edge
FLOOR = poly([(0, 1452), (95, 1455), (185, 1498), (300, 1512), (500, 1526), (700, 1518), (762, 1500), (852, 1506), (941, 1490), (941, 1672), (0, 1672)])
FLOOR = cv2.GaussianBlur(FLOOR, (0, 0), 1.2)
# weeds: olive hue, saturated, above the floor, rows below the surface band
hsv = cv2.cvtColor(p, cv2.COLOR_BGR2HSV); h_, s_, v_ = [hsv[:, :, i].astype(int) for i in range(3)]
wm = ((h_ <= 56) & (s_ >= 95) & (v_ >= 22)).astype(np.uint8) * 255
wm[:Y(430)] = 0; wm[FLOOR > 128] = 0
wm = cv2.morphologyEx(wm, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); wm = cv2.morphologyEx(wm, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(wm); keep = np.zeros_like(wm)
for i in range(1, n):
    if st[i][4] >= 600: keep[lab == i] = 255
wmask = cv2.dilate(keep, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
# bg: weeds and floor painted out (Telea at 1/4 size: smooth water), floor rows replicated from above
sm = 4; small = cv2.resize(p, (W // sm, H // sm), interpolation=cv2.INTER_AREA)
hole = cv2.dilate(np.maximum(wmask, (FLOOR > 10).astype(np.uint8) * 255), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13)))
fill = cv2.resize(cv2.inpaint(small, cv2.resize(hole, (W // sm, H // sm), interpolation=cv2.INTER_NEAREST), 11, cv2.INPAINT_TELEA), (W, H), interpolation=cv2.INTER_CUBIC)
fill = cv2.GaussianBlur(fill, (0, 0), 4)
bg = np.where((hole > 0)[:, :, None], fill, p)
bg = cv2.GaussianBlur(bg, (0, 0), 0.5) if False else bg
bgp = cv2.copyMakeBorder(bg, Y(40), 0, PADX, PADX, cv2.BORDER_REPLICATE); save('bg', bgp, -PADX, -Y(40), 0.70)
# surface band: rows 0..300 plate, alpha 1 to 240 then fading
SB = Y(300); a = np.ones((SB, W), np.float32); a[Y(235):] = np.linspace(1, 0, SB - Y(235))[:, None]
surf = np.dstack([p[:SB], (a * 255).astype(np.uint8)]); surf = cv2.copyMakeBorder(surf, Y(40), 0, PADX, PADX, cv2.BORDER_REPLICATE); save('surface', surf, -PADX, -Y(40), 0.74)
# weeds: left / right halves (independent phases)
fillw = p.copy()
for nm, x0, x1 in (('weedsL', 0, X(470)), ('weedsR', X(470), W)):
    ys, xs = np.where(wmask[:, x0:x1] > 0); y0, y1 = ys.min(), min(H, Y(1560))
    al = cv2.GaussianBlur(wmask[:, x0:x1], (0, 0), 0.9)[y0:y1]; img = np.dstack([p[y0:y1, x0:x1], al])
    save(nm, img, x0, y0, 0.90, {'rootY': Y(1500) / 2})
# floor
fa = FLOOR[Y(1440):]; fl = np.dstack([p[Y(1440):], fa]); save('floor', fl, 0, Y(1440), 1.0)
json.dump({'size': [W, H], 'layers': BOX}, open(f'{OUT}/layers.json', 'w'), indent=1)
print('layers', {k: round(v['bytes'] / 1024) for k, v in BOX.items()}, 'KB total', round(sum(v['bytes'] for v in BOX.values()) / 1024))
