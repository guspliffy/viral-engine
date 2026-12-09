# croft-outside set layers (deterministic): cuts the approved plate (croft-outside-1: the cottage at night, door, gate in the dry-stone wall, open grass) into depth layers.
#   python3 -I tools/svg2d/lib/folklore/cast/sets/prep-croft-outside-layers.py     (WORK=<dir> with plate-2160x3840.png from prep-croft-outside.sh)
# writes assets/folklore-sets/croft-outside/: sky (0.62: sky, moon, clouds, stars) hills (0.76: far hills + heather slopes behind the house) house (0.9: cottage, chimneys, lantern,
# window, doorstep, yard, side heather and rocks; the door panel is cut out) door-00..12 (0.9: the door leaf swung open inward, hinge LEFT; 13 baked steps, the .mjs cross-fades)
# wall (1.0: dry-stone wall, gate, posts, front rocks = the actor plane's backdrop) field (1.0: grass and path in front of the wall, swayed by the .mjs) layers.json.
# Behind every cut piece the layer keeps >= 30 frame px of filled colour. The yard / side-heather top edge of the house layer is a soft ramp (the scenery is continuous there).
NAME = 'croft-outside'
# ---- shared helpers (same block in the three kelpie prep scripts): masks from plate-px polygons, GrabCut edge refine, nearest-colour fill behind cuts,
# ---- WebP export of cropped layers, layers.json (frame px), hole test over camera shifts. Everything deterministic (fixed GrabCut seed, no randomness).
import json, os, sys
import numpy as np, cv2
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, *['..'] * 6))
WORK = os.environ.get('WORK', f'/tmp/kelpie-work/{NAME}')
OUT = os.path.join(REPO, 'assets', 'folklore-sets', NAME)
os.makedirs(OUT, exist_ok=True)
img = cv2.imread(f'{WORK}/plate-2160x3840.png', cv2.IMREAD_COLOR)
H, W = img.shape[:2]; SX, SY = W / 941, H / 1672          # plate px (941x1672) -> 2x frame px (2160x3840)
EXPORT = 1.0                                               # stored scale relative to 2160x3840 (2 px per frame px); 0.75 if a set goes over 3 MB
def poly(pts):
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.round(np.array(pts, float) * [SX, SY]).astype(np.int32)], 255); return m
def union(*ms):
    o = np.zeros((H, W), np.uint8)
    for m in ms: o = np.maximum(o, m)
    return o
def sub(a, *bs):
    o = a.copy()
    for b in bs: o = np.where(b > 0, 0, o).astype(np.uint8)
    return o
def dil(m, r): return cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * int(r) + 1,) * 2)) if r > 0 else m
def ero(m, r): return cv2.erode(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * int(r) + 1,) * 2)) if r > 0 else m
def refine(rough, pad=12, iters=4):
    """GrabCut inside a band (pad plate px) around the rough polygon: the edge snaps to the colour change."""
    k = int(pad * SX); band = dil(rough, k) > 0
    gc = np.full((H, W), cv2.GC_BGD, np.uint8); gc[band] = cv2.GC_PR_BGD
    gc[ero(rough, k) > 0] = cv2.GC_FGD; gc[(rough > 0) & band & (gc != cv2.GC_FGD)] = cv2.GC_PR_FGD
    ys, xs = np.where(band); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    s = gc[y0:y1, x0:x1].copy(); bg = np.zeros((1, 65), np.float64); fg = np.zeros((1, 65), np.float64)
    cv2.setRNGSeed(7); cv2.grabCut(img[y0:y1, x0:x1], s, None, bg, fg, iters, cv2.GC_INIT_WITH_MASK)
    out = np.zeros((H, W), np.uint8); out[y0:y1, x0:x1] = np.where((s == cv2.GC_FGD) | (s == cv2.GC_PR_FGD), 255, 0)
    out = cv2.morphologyEx(out, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); return cv2.morphologyEx(out, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
def fill_nearest(src, valid, soft=6):
    """colours for the pixels outside `valid`: the nearest valid pixel's colour, blurred (only seen as a few px behind a cut when the camera moves)."""
    inv = (valid == 0).astype(np.uint8); _, lab = cv2.distanceTransformWithLabels(inv, cv2.DIST_L2, 3, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.where(valid > 0); m = inv > 0; out = src.copy(); out[m] = src[ys[lab[m] - 1], xs[lab[m] - 1]]
    bl = cv2.GaussianBlur(out, (0, 0), soft); out[m] = bl[m]; return out
LAYERS = {}                                                # name -> dict(file, x, y, w, h, depth) in frame px; the mjs reads layers.json
def save_layer(name, rgb, alpha, depth, note=''):
    ys, xs = np.where(alpha > 3)
    if len(ys) == 0: print('EMPTY', name); return
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    rgba = np.dstack([rgb[y0:y1, x0:x1][:, :, ::-1], alpha[y0:y1, x0:x1]])
    w, h = int(round((x1 - x0) * EXPORT)), int(round((y1 - y0) * EXPORT))
    im = Image.fromarray(rgba, 'RGBA').resize((w, h), Image.LANCZOS); f = f'{name}.webp'
    im.save(os.path.join(OUT, f), 'WEBP', quality=88, method=6)
    LAYERS[name] = dict(file=f, x=float(x0) / 2, y=float(y0) / 2, w=float(x1 - x0) / 2, h=float(y1 - y0) / 2, depth=depth)
    print(f'{name:12s} {w}x{h}  {os.path.getsize(os.path.join(OUT, f)) // 1024} KB  {note}')
def feather(m, s=1.0): return cv2.GaussianBlur(m, (0, 0), s)
def build_stack(specs, band=60):
    """specs: far -> near list of (name, depth, mask, extra_band or None[, fringe px dropped from every layer behind this one: default 4]). A layer shows its own pixels; behind every NEARER layer it keeps `band` px (2x) of
    filled colour (the nearest own pixels) so a camera move never opens a hole. Returns {name: (rgb, alpha)}."""
    out = {}
    for i, spec in enumerate(specs):
        name, depth, M, bd = spec[:4]
        near = union(*[s[2] for s in specs[i + 1:]]) if i + 1 < len(specs) else np.zeros((H, W), np.uint8)
        b = bd or band
        nf = union(*[dil(s[2], s[4] if len(s) > 4 else 4) for s in specs[i + 1:]]) if i + 1 < len(specs) else near
        valid = sub(M, nf) if near.any() else M                    # no fringe pixels (dark rims, blended edges) of the nearer cuts in this layer
        valid = ero(valid, 1)
        reach = np.where((dil(M, b) > 0) & (dil(near, 2) > 0), 255, 0).astype(np.uint8)
        alpha = union(M, reach); alpha = feather(alpha, 0.9)
        rgb = fill_nearest(img, valid); out[name] = (rgb, alpha)
    return out
def write_json(extra):
    d = dict(layers=LAYERS, scale=EXPORT); d.update(extra)
    json.dump(d, open(os.path.join(OUT, 'layers.json'), 'w'), indent=1)
def hole_test(stack, specs):
    """camera z / pan shifts (cabin rule: pan <= 540 (z-1)): the union of all layers moved by their depth must cover the whole frame."""
    small = {n: cv2.resize(a, (1080, 1920), interpolation=cv2.INTER_AREA) for n, (r, a) in stack.items()}
    worst = 0
    for z, x, y in [(1, 0, 0), (1.04, 20, 0), (1.04, -20, 0), (1.04, 20, 12), (1.04, -20, -12), (1.15, 80, 40), (1.15, -80, -40), (1.15, 80, -40), (1.15, -80, 40)]:
        cov = np.zeros((1920, 1080), np.float32)
        for n, d, M, b, *_ in specs:
            if n not in small: continue
            s = 1 + (z - 1) * d; M2 = np.float32([[s, 0, 540 - s * 540 - d * x], [0, s, 960 - s * 960 - d * y]])
            cov = np.maximum(cov, cv2.warpAffine(small[n], M2, (1080, 1920), borderValue=0).astype(np.float32))
        bad = int((cov < 250).sum()); worst = max(worst, bad)
        if bad: print(f'  hole test z {z} pan ({x},{y}): {bad} px under 250/255')
    print('hole test worst uncovered frame px:', worst); return worst
RIDGE = [(0,238),(40,215),(100,201),(190,200),(260,225),(330,250),(400,270),(470,288),(530,285),(600,290),(680,295),(770,320),(820,308),(900,300),(941,296)]
SKY = refine(poly([(0,0),(941,0)] + RIDGE[::-1]), pad=7)
HB = [(178,412),(185,335),(210,325),(212,288),(248,288),(250,322),(276,335),(272,400),(250,385),(300,362),(400,350),(560,350),(690,360),(686,345),(690,300),(712,290),(712,275),(750,275),(750,305),(776,318),(778,402),(762,425),(820,470),(860,520),(870,570),(868,602),(842,612),(842,770),(805,800),(650,826),(448,826),(300,810),(105,800),(100,640),(68,592),(82,528),(150,452),(180,412)]
HOUSE_BODY = refine(poly(HB), pad=9)
G = poly([(0,640),(105,640),(105,790),(840,790),(840,655),(941,655),(941,900),(0,900)])
G_soft = cv2.GaussianBlur(G, (0, 0), 14)
HOUSE_M = union(HOUSE_BODY, G)
WALL_P = [(0,852),(40,848),(110,858),(190,858),(275,858),(281,838),(325,836),(330,882),(608,884),(610,862),(640,840),(685,836),(688,858),(750,862),(850,856),(941,855),(941,1070),(930,1112),(760,1108),(690,1080),(640,1078),(610,1076),(350,1076),(328,1077),(280,1078),(195,1090),(50,1090),(0,1082)]
WALL = refine(poly(WALL_P), pad=8)
FIELD = sub(poly([(0,1040),(941,1040),(941,1672),(0,1672)]), WALL)
DOOR_Q = [(487,572),(610,572),(610,792),(487,792)]
DOORR = poly([(488.5,573.5),(608.5,573.5),(608.5,790.5),(488.5,790.5)])
HILLS = sub(poly([(0,0),(941,0),(941,920),(0,920)]), SKY, HOUSE_BODY)
specs = [('sky', 0.62, SKY, 100), ('hills', 0.76, HILLS, 70), ('house', 0.9, HOUSE_M, 60), ('wall', 1.0, WALL, 50), ('field', 1.0, FIELD, 40)]
stack = build_stack(specs)
# the house layer: crisp silhouette + a soft ramp on the top edge of the yard / side heather; the door panel is cut out
rgb, a = stack['house']; a = np.maximum(feather(HOUSE_BODY, 0.9), np.where(G_soft > 0, np.minimum(G_soft, a), 0).astype(np.uint8)); a = np.where(DOORR > 0, 0, a).astype(np.uint8)
a = np.maximum(a, np.where(dil(WALL, 40) > 0, stack['house'][1], 0).astype(np.uint8)); a = np.where(DOORR > 0, 0, a).astype(np.uint8); stack['house'] = (img, a)
for n in ('sky', 'hills', 'house', 'wall', 'field'):
    r, al = stack[n]; save_layer(n, r if n != 'house' else img, al, [s[1] for s in specs if s[0] == n][0])
# door leaf: hinge on the LEFT edge; columns squeezed toward the hinge, the free edge recedes (shorter), darkened as it opens; 13 steps (0 closed .. 12 open)
N, WOPEN = 12, 0.16
x0, x1, y0, y1 = [int(round(v)) for v in (DOOR_Q[0][0] * SX, DOOR_Q[1][0] * SX, DOOR_Q[0][1] * SY, DOOR_Q[2][1] * SY)]
Wc, Hc = x1 - x0, y1 - y0; pad = 6; bx0, bx1, by0, by1 = x0 - pad, x1 + pad, y0 - pad, y1 + pad
xs = np.arange(bx0, bx1); ys = np.arange(by0, by1); yc = (y0 + y1) / 2
for n in range(N + 1):
    k = n / N; w = 1 - (1 - WOPEN) * k
    p = (xs - x0) / Wc; inside = (p >= 0) & (p <= w); q = np.where(inside, p / w, 0)
    s = 1 - 0.14 * k * np.clip(p / w, 0, 1)
    mx = np.tile((x0 + q * Wc).astype(np.float32), (len(ys), 1)); v = (ys[:, None] - yc) / (Hc * s[None, :]) + 0.5
    my = (y0 + v * Hc).astype(np.float32); al = (inside[None, :] & (v >= 0) & (v <= 1)).astype(np.float32) * 255
    srcb = cv2.GaussianBlur(img, (0, 0), sigmaX=max(0.3, 0.5 / w), sigmaY=0.3) if w < 1 else img
    out = cv2.remap(srcb, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    dark = 0.06 + 0.4 * k; out = out * (1 - dark) + np.array([40, 16, 14], np.float32) * dark
    alpha = np.zeros((H, W), np.uint8); alpha[by0:by1, bx0:bx1] = cv2.GaussianBlur(al, (0, 0), 0.8).astype(np.uint8)
    full = img.copy(); full[by0:by1, bx0:bx1] = np.clip(out, 0, 255).astype(np.uint8)
    save_layer(f'door-{n:02d}', full, alpha, 0.9)
write_json(dict(plate=[941, 1672], door=dict(n=N, quad=DOOR_Q), doorsteps=N + 1))
hole_test(stack, [s for s in specs])
tot = sum(os.path.getsize(os.path.join(OUT, v['file'])) for v in LAYERS.values()); print('total KB', tot // 1024)
