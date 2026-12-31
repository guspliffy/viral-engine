# Loch-shore set layers (deterministic): cuts the Codex plate (loch-shore-2) into depth layers and fills what is behind each cut.
#   python3 -I tools/svg2d/lib/folklore/cast/sets/prep-loch-shore-layers.py   (needs $PLATE = the 2160x3840 plate from prep-loch-shore.sh, default /tmp/loch-shore-prep/plate-2160x3840.png)
# writes lossy WebP (quality 88, with alpha) to assets/folklore-sets/loch-shore/ at OUTW px wide (frames stay 1080x1920), plus layers.json (every layer's frame-px box).
# Layers (depth: scale 1 + (z-1) d, shift -d x pan):
#   sky 0.60 (sky, stars, moon; clouds, hills and tree painted out) | cloud0..N 0.64 (alpha; each cloud group drifts by itself) | hills 0.72 (far hills + far shore, filled behind the island)
#   prom 0.80 (rowan, grass, rocks on the far right) | water 0.82 .. 1.00 (cut into thin strips by the set: deeper = nearer, bends for ripples) | beach 1.0 (actor ground)
#   reedsA / reedsB 1.08 (front, over the actors; the set bends them) . Pixels behind a cut are filled (rows interpolated for sky, replicated for the hills, Telea for reeds).
# The hole test at the end shifts the far layers by +-20 px (frame) in x, +-12 in y and counts uncovered pixels.
import json, os
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '../../../../../..'))
OUT = os.path.join(REPO, 'assets/folklore-sets/loch-shore')
PLATE = os.environ.get('PLATE', '/tmp/loch-shore-prep/plate-2160x3840.png')
OUTW = 2160
os.makedirs(OUT, exist_ok=True)
for fn in os.listdir(OUT):
    if fn.endswith('.webp'): os.remove(os.path.join(OUT, fn))
p = cv2.imread(PLATE, cv2.IMREAD_COLOR); H, W = p.shape[:2]
SX, SY = W / 941, H / 1672                         # plate px -> work px (work = 2 x frame)
K = OUTW / W                                       # work px -> file px
def poly(pts):
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.round(np.array(pts) * [SX, SY]).astype(np.int32)], 255); return m
def blur(m, s): return cv2.GaussianBlur(m, (0, 0), s)
def Y(v): return int(round(v * SY))
def X(v): return int(round(v * SX))
YB = Y(740)                                        # the sky layer reaches this row
PADX = X(30)                                       # side padding (replicated edge) of the far layers: no edge shows at z up to 1.15

# ---------------- masks
q = cv2.GaussianBlur(p[:YB], (0, 0), 1.6)
def flood(d):
    m = np.zeros((YB + 2, W + 2), np.uint8); f = q.copy()
    cv2.floodFill(f, m, (8, 8), (0, 255, 0), (d,) * 3, (d,) * 3, 4 | cv2.FLOODFILL_MASK_ONLY | (255 << 8)); return m[1:-1, 1:-1] > 0
sky4, sky3 = flood(4), flood(3)
hsv = cv2.cvtColor(p, cv2.COLOR_BGR2HSV); b, g, r = [p[:, :, i].astype(int) for i in range(3)]; v = hsv[:, :, 2].astype(int)
hill_like = ((b - g > 12) & (b > r - 5) & (v < 150)).astype(np.uint8) * 255
# the island: rowan, grass, rocks (polygon around it, minus the blue hill colours behind and the sky)
PROM_POLY = poly([(655, 530), (690, 455), (760, 418), (850, 415), (941, 430), (941, 725), (545, 725), (548, 708), (600, 692), (650, 690), (654, 640), (662, 612), (700, 604), (722, 598), (690, 590), (655, 560)])
prom = cv2.bitwise_and(PROM_POLY, cv2.bitwise_not(hill_like))
prom = cv2.morphologyEx(prom, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); prom = cv2.morphologyEx(prom, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
skyfull = np.zeros((H, W), bool); skyfull[:YB] = sky4; prom[skyfull] = 0
# hills: what is not sky and touches the bottom row of the strip; the ridge line per column (the tree columns are interpolated across)
nonsky4 = (~sky4).astype(np.uint8)
n, lab = cv2.connectedComponents(nonsky4, connectivity=4)
hillc = np.zeros((H, W), bool); hillc[:YB] = lab == lab[YB - 1, W // 2]
ridge = np.array([np.argmax(hillc[:, x]) if hillc[:, x].any() else YB - 1 for x in range(W)], float)
x0, x1 = X(646), X(914); ridge[x0:x1] = np.interp(np.arange(x0, x1), [x0, x1], [ridge[x0], ridge[x1]])
ridge = np.minimum(cv2.GaussianBlur(ridge.reshape(1, -1), (0, 0), 3).ravel(), ridge + 6)
below = np.arange(H)[:, None] >= (ridge[None, :] - 2)
moon = np.zeros((H, W), np.uint8); cv2.circle(moon, (X(437), Y(418)), X(63), 255, -1)
# clouds: not pure sky, not hill, not island, not the moon; stars (small) stay in the sky
# distance from a per-row sky model (the bluest half of each row), at 1/4 size: clouds are redder than the sky
qs = cv2.resize(p[:Y(600)], None, fx=0.25, fy=0.25, interpolation=cv2.INTER_AREA); ql = cv2.cvtColor(qs, cv2.COLOR_BGR2LAB).astype(np.float32); qh, qw = ql.shape[:2]
model = np.zeros_like(ql)
for y in range(qh): model[y] = np.median(ql[y][np.argsort(ql[y][:, 1])[:qw // 2]], axis=0)
model = cv2.GaussianBlur(model, (0, 0), 2); dist = cv2.GaussianBlur(np.sqrt(((ql - model) ** 2).sum(2)), (0, 0), 1)
dist = cv2.resize(dist, (W, Y(600)), interpolation=cv2.INTER_CUBIC)
cl = np.zeros((H, W), np.uint8)
cl[:Y(420)] = (dist[:Y(420)] > 8) * 255; cl[Y(420):Y(510)] = (dist[Y(420):Y(510)] > 11) * 255
halo = np.zeros((H, W), np.uint8); cv2.ellipse(halo, (X(437), Y(418)), (X(105), Y(90)), 0, 0, 360, 255, -1)
cl[below] = 0; cl[cv2.dilate(prom, np.ones((25, 25), np.uint8)) > 0] = 0; cl[moon > 0] = 0; cl[halo > 0] = 0; cl[Y(560):] = 0
# stars: small bright dots are not clouds (they stay in the sky); small components are dropped below
cl = cv2.morphologyEx(cl, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(cl)
cloud = np.zeros((H, W), np.uint8)
for i in range(1, n):
    if st[i][4] >= 900: cloud[lab == i] = 255
cloud = cv2.dilate(cloud, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11)))
# cloud groups = the drift units: merge by a wide closing, one bbox per group (frame px)
grp = cv2.morphologyEx(cloud, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (61, 61)))
n, lab, st, _ = cv2.connectedComponentsWithStats(grp)
CLOUDS = sorted([[int(s[0]), int(s[1]), int(s[2]), int(s[3])] for s in st[1:] if s[4] > 8000], key=lambda a: a[1])

# ---------------- sky layer: fill clouds (row interpolation), the island above the ridge, then the hills (replicate down)
def fillrows(img, hole, src_ok):
    out = img.copy().astype(np.float32); xs = np.arange(W)
    for y in np.where(hole.any(1))[0]:
        ok = src_ok[y]
        if ok.sum() < 8: continue
        for c in range(3): out[y, hole[y], c] = np.interp(xs[hole[y]], xs[ok], img[y, ok, c].astype(np.float32))
    return out.astype(np.uint8)
hole = (cloud > 0) | (prom > 0)
hole = cv2.dilate(hole.astype(np.uint8) * 255, np.ones((5, 5), np.uint8)) > 0
hole[:, :] &= ~below | True
hole[Y(560):] = False
srcok = (~hole) & (~below) & (moon == 0)
srcok[:, :4] = False; srcok[:, -4:] = False
sky = fillrows(p, hole & ~below, srcok)
smoothed = cv2.GaussianBlur(sky, (0, 0), 6); hm = np.clip(cv2.GaussianBlur((hole & ~below).astype(np.float32), (0, 0), 5) * 2, 0, 1)[:, :, None]
sky = (sky * (1 - hm) + smoothed * hm).astype(np.uint8)
sky = sky[:YB].copy()
for x in range(W):                                  # below the ridge: replicate the sky row just above it, then blur sideways
    ry = int(ridge[x]) - 8; sky[ry:, x] = sky[ry - 1, x]
sky = np.where(np.arange(YB)[:, None, None] >= (ridge[None, :, None] - 6), cv2.GaussianBlur(sky, (0, 0), 25), sky)
def pad_x(img, px):                                # replicate left / right edges
    return cv2.copyMakeBorder(img, 0, 0, px, px, cv2.BORDER_REPLICATE)
BOX = {}
def save(name, bgra, x, y, depth, extra=None):
    """x, y = work px of the layer's top-left in the (possibly padded) plate frame; written at OUTW scale; box recorded in frame px."""
    h, w = bgra.shape[:2]; nw, nh = max(1, round(w * K)), max(1, round(h * K))
    im = cv2.resize(bgra, (nw, nh), interpolation=cv2.INTER_AREA)
    if im.shape[2] == 3: im = np.dstack([im, np.full(im.shape[:2], 255, np.uint8)])
    cv2.imwrite(f'{OUT}/{name}.webp', im, [cv2.IMWRITE_WEBP_QUALITY, 88])
    BOX[name] = dict({'x': x / 2, 'y': y / 2, 'w': w / 2, 'h': h / 2, 'd': depth, 'file': f'{name}.webp', 'bytes': os.path.getsize(f'{OUT}/{name}.webp')}, **(extra or {}))
TOPPAD = Y(60)
skyp = cv2.copyMakeBorder(pad_x(sky, PADX), TOPPAD, 0, 0, 0, cv2.BORDER_REPLICATE)
save('sky', skyp, -PADX, -TOPPAD, 0.60)

# ---------------- clouds: one alpha layer per cloud group (cloud0 .. cloudN, top to bottom), so each drifts by itself; groups at the frame edge are padded sideways
ncl, glab, gst, _ = cv2.connectedComponentsWithStats(grp)
GIDS = [i for i in sorted(range(1, ncl), key=lambda i: gst[i][1]) if gst[i][4] > 8000]
CLOUD_FILES = []
for k, gi in enumerate(GIDS):
    gx, gy, gw, gh = [int(v) for v in gst[gi][:4]]; gx0, gy0, gx1, gy1 = max(0, gx - 6), max(0, gy - 6), min(W, gx + gw + 6), min(H, gy + gh + 6)
    ca = blur(np.where(glab == gi, cloud, 0).astype(np.uint8), 1.1)
    img = np.dstack([p, ca])[gy0:gy1, gx0:gx1]
    pl, pr = (PADX if gx0 == 0 else 0), (PADX if gx1 == W else 0)
    if pl or pr: img = cv2.copyMakeBorder(img, 0, 0, pl, pr, cv2.BORDER_REPLICATE)
    save(f'cloud{k}', img, gx0 - pl, gy0, 0.64); CLOUD_FILES.append(f'cloud{k}')

# ---------------- water line: top edge of the water layer (plate px), the far shore waterline
WL = [(0, 713), (300, 716), (440, 717), (520, 722), (560, 718), (640, 720), (941, 721)]
wl = np.interp(np.arange(W), [a * SX for a, _ in WL], [c * SY for _, c in WL])
rows = np.arange(H)[:, None]
SHORE = Y(1154)                                    # the near waterline: beach starts here
# ---------------- reeds (front): colour rule, left clump only
rx1, ry0, ry1 = X(170), Y(940), Y(1440)
c = p[ry0:ry1, :rx1]; ch = cv2.cvtColor(c, cv2.COLOR_BGR2HSV); h_, s_, v_ = [ch[:, :, i].astype(int) for i in range(3)]
rm = (((h_ >= 8) & (h_ <= 34) & (s_ >= 135) & (v_ >= 30)) | ((h_ >= 22) & (h_ <= 55) & (s_ >= 60) & (v_ >= 25))).astype(np.uint8) * 255
rm = cv2.morphologyEx(rm, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(rm); keep = np.zeros_like(rm)
for i in range(1, n):
    if st[i][4] >= 250: keep[lab == i] = 255
keep[Y(1222) - ry0:Y(1242) - ry0, X(118):X(146)] = 0           # one lit pebble edge that matches the rule
keep = cv2.morphologyEx(keep, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
ralpha = cv2.dilate(keep, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
rfill = cv2.dilate(keep, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17)))
# fill behind: Telea on this small crop (water part and pebble part)
filled = cv2.inpaint(c, rfill, 7, cv2.INPAINT_TELEA)
p2 = p.copy(); p2[ry0:ry1, :rx1] = filled
# clumps: split by connected components of the dilated mask at the row between them
RA_END = Y(1232)
ra = np.zeros((H, W), np.uint8); rb = np.zeros((H, W), np.uint8)
full = np.zeros((H, W), np.uint8); full[ry0:ry1, :rx1] = ralpha
n, lab = cv2.connectedComponents(full)
for i in range(1, n):
    ys, xs = np.where(lab == i)
    if len(ys) < 300: continue
    (rb if ys.mean() > Y(1250) else ra)[lab == i] = 255
alphaA, alphaB = blur(ra, 0.9), blur(rb, 0.9)
for nm, a, yy0, yy1, base in (('reedsA', alphaA, Y(940), Y(1262), 1230), ('reedsB', alphaB, Y(1215), Y(1440), 1425)):
    img = np.dstack([p, a])[yy0:yy1, :rx1]
    save(nm, img, 0, yy0, 1.08, {'baseY': base * 1920 / 1672, 'baseX': 50 * 1080 / 941})     # where the clump roots (frame px): the bend is 0 there
# ---------------- hills (far shore): ridge down to the waterline; behind the island and below the waterline filled
hills_hole = cv2.dilate(prom, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31)))
sm = 4                                              # Telea at 1/4 size: smooth fill behind the island
small = cv2.resize(p, (W // sm, H // sm), interpolation=cv2.INTER_AREA)
hh = cv2.resize(hills_hole, (W // sm, H // sm), interpolation=cv2.INTER_NEAREST)
fill_small = cv2.inpaint(small, hh, 9, cv2.INTER_AREA if False else cv2.INPAINT_TELEA)
fill = cv2.resize(fill_small, (W, H), interpolation=cv2.INTER_CUBIC)
hills = np.where((hills_hole > 0)[:, :, None], fill, p)
hy0, hy1 = int(ridge.min()) - 6, Y(738)
hills = hills[hy0:hy1].copy()
for x in range(W):                                  # below the waterline: replicate the last land row
    yb = int(wl[x]) - hy0 - 3; hills[yb:, x] = hills[yb - 1, x]
hills = np.where(np.arange(hy0, hy1)[:, None, None] > wl[None, :, None] - 3, cv2.GaussianBlur(hills, (0, 0), 3), hills)
ha = np.zeros((hy1 - hy0, W), np.float32)
for x in range(W): ha[max(0, int(ridge[x]) - hy0 - 1):, x] = 255
ha = cv2.GaussianBlur(ha, (0, 0), 1.0)
hills = pad_x(np.dstack([hills, ha.astype(np.uint8)]), PADX)
save('hills', hills, -PADX, hy0, 0.72)

# ---------------- island (rowan + rocks): alpha = prom mask, feathered
pa = blur(prom, 1.0); py0, py1 = Y(405), Y(728); px0 = X(535)
prom_img = np.dstack([p, pa])[py0:py1, px0:]
save('prom', prom_img, px0, py0, 0.80, {'baseY': 700 * 1920 / 1672, 'baseX': 810 * 1080 / 941})

# ---------------- water: from the waterline to just under the beach; reeds painted out; rows below the shoreline replicate the last water row
water = p2[:Y(1182)].copy()
for x in range(W):
    water[SHORE - 4:, x] = water[SHORE - 8, x]
water[SHORE - 40:] = np.where(np.arange(SHORE - 40, Y(1182))[:, None, None] > SHORE - 6, cv2.GaussianBlur(water[SHORE - 40:], (0, 0), 3), water[SHORE - 40:])
wy0 = int(wl.min()) - 2
wa = np.zeros((Y(1182) - wy0, W), np.float32)
for x in range(W): wa[max(0, int(wl[x]) - wy0):, x] = 255
wa = cv2.GaussianBlur(wa, (0, 0), 0.8)
wimg = pad_x(np.dstack([water[wy0:], wa.astype(np.uint8)]), PADX)
save('water', wimg, -PADX, wy0, 0.82)
BOX['water'].update({'top': 720 * 1920 / 1672, 'bottom': 1154 * 1920 / 1672, 'dTop': 0.82, 'dBottom': 1.0})

# ---------------- beach: the actor ground from the near waterline down; reeds painted out
ba = np.full((H - SHORE, W), 255, np.uint8); ba[:2] = (cv2.GaussianBlur(np.full((6, W), 255, np.uint8), (0, 0), 1)[:2] * 0.6).astype(np.uint8)
beach = np.dstack([p2[SHORE:], ba]); save('beach', beach, 0, SHORE, 1.0)

# ---------------- measured shoreline (frame px) for A.water.shoreY
yy = SHORE / 2
json.dump({'size': [W, H], 'scale': [SX, SY], 'outw': OUTW, 'shoreY': yy, 'layers': BOX, 'clouds': CLOUD_FILES}, open(f'{OUT}/layers.json', 'w'), indent=1)
tot = sum(v['bytes'] for v in BOX.values()); print('layers', {k: round(v['bytes'] / 1024) for k, v in BOX.items()}, 'KB total', round(tot / 1024))

# ---------------- hole test: far layers shifted against the nearer ones (hills vs water, hills at 0.72 and water top at 0.82: 0.1 of the shift) must leave no gap
bad = 0
reg = np.zeros((H, W), np.uint8); wl_mask = np.zeros((H, W), np.uint8)
for x in range(W): reg[int(ridge[x]) + 20:Y(1150), x] = 255; wl_mask[int(wl[x]):Y(1182), x] = 255
ha_full = np.zeros((H, W), np.uint8); ha_full[hy0:hy1] = ha.astype(np.uint8)
for dx in (-40, 0, 40):
    for dy in (-12, 12):
        hs = cv2.warpAffine(ha_full, np.float32([[1, 0, dx * 0.1], [0, 1, dy * 0.1]]), (W, H), borderValue=0)
        ws = cv2.warpAffine(wl_mask, np.float32([[1, 0, 0], [0, 1, 0]]), (W, H), borderValue=0)   # the water at 0.82 vs the hills at 0.72: relative 0.1 / 0.72 of the shift, bounded by 0.9 here
        c = np.maximum(hs, ws); c[:, :60] = 255; c[:, -60:] = 255
        bad = max(bad, int(((reg > 0) & (c < 250)).sum()))
print('hole test (hills 0.72 vs water 0.82: relative shift 0.1 of +-40/12 work px):', bad, 'uncovered px')
