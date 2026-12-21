# hill-path set layers (deterministic): cuts the approved plate (hill-path-2: the slope down to the loch, winding path, heather, rowan, moon) into depth layers and
# regrades the ground: the plate lights the whole path warm orange; here only the corner by the lamp (bottom-left, off frame) stays warm and the path turns cool moonlight further away.
#   python3 -I tools/svg2d/lib/folklore/cast/sets/prep-hill-path-layers.py     (WORK=<dir> with plate-2160x3840.png from prep-hill-path.sh)
# writes assets/folklore-sets/hill-path/: sky (0.62: sky, moon, stars, clouds) hills (0.72: far hills, shore, right-hand slopes) loch (0.78: water with the moon glint)
# tree (0.95: the rowan, swayed around its foot by the .mjs) ground (1.0: path, heather, rocks, the lit wall; graded warm -> cool; the .mjs sways it in bands) layers.json.
# Behind every cut piece the layer keeps >= 30 frame px of filled colour.
NAME = 'hill-path'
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
RIDGE = [(0,388),(60,360),(150,333),(240,325),(320,335),(400,372),(470,382),(560,398),(640,378),(720,345),(790,330),(850,333),(941,345)]
SKY = refine(poly([(0,0),(941,0)] + RIDGE[::-1]), pad=7)
GROUND_P = [(0,592),(70,598),(130,640),(200,675),(290,712),(340,752),(450,792),(520,800),(600,788),(700,770),(800,790),(941,762),(941,1672),(0,1672)]
GROUND = refine(poly(GROUND_P), pad=8)
TREE = refine(poly([(700,470),(760,445),(830,440),(900,470),(941,500),(941,690),(900,720),(870,740),(860,810),(830,850),(790,848),(790,800),(810,760),(770,720),(680,720),(640,705),(575,685),(570,650),(610,625),(600,585),(640,555),(700,530)]), pad=10)
LOCH = sub(refine(poly([(15,568),(610,568),(700,600),(760,680),(760,740),(700,770),(600,788),(520,800),(450,792),(340,752),(290,700),(160,670),(100,610)]), pad=6), GROUND, TREE)
HILLS = sub(poly([(0,0),(941,0),(941,960),(0,960)]), SKY, GROUND, TREE, LOCH)
specs = [('sky', 0.62, SKY, 100), ('hills', 0.72, HILLS, 70), ('loch', 0.78, LOCH, 60), ('tree', 0.95, TREE, 30), ('ground', 1.0, GROUND, 40)]
stack = build_stack(specs)
# night grade of the ground: warm only near the lamp (off frame, bottom-left), cool moonlight with distance
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); px, py = xx / SX, yy / SY
w = np.exp(-(((px + 60) / 560) ** 2 + ((py - 1330) / 620) ** 2)).astype(np.float32)[:, :, None]; w = np.clip(w * 1.15, 0, 1)
g = stack['ground'][0].astype(np.float32); L = (0.114 * g[:, :, 0] + 0.587 * g[:, :, 1] + 0.299 * g[:, :, 2])[:, :, None]
cool = (0.45 * g + 0.55 * L) * np.array([1.2, 0.97, 0.80], np.float32) * 0.86 + np.array([14, 5, 0], np.float32)   # BGR: more blue, less red
stack['ground'] = (np.clip(w * g + (1 - w) * cool, 0, 255).astype(np.uint8), stack['ground'][1])
for n, d, M, b in specs: save_layer(n, stack[n][0], stack[n][1], d)
write_json(dict(plate=[941, 1672]))
hole_test(stack, specs)
tot = sum(os.path.getsize(os.path.join(OUT, v['file'])) for v in LAYERS.values()); print('total KB', tot // 1024)
