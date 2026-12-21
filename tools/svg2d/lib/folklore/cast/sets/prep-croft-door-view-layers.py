# croft door-view set layers (deterministic): cuts the approved plate (croft-door-view-1) into depth layers and fills what is behind each cut.
#   python3 -I tools/svg2d/lib/folklore/cast/sets/prep-croft-door-view-layers.py     (WORK=<dir> with plate-2160x3840.png from prep-croft-door-view.sh)
# writes assets/folklore-sets/croft-door-view/: sky (depth 0.62: sky, moon, stars) far (0.72: far hills + loch) slope (0.84: green hill, dark near hills, heather)
# gate (0.93: dry-stone wall, gate, posts) ground (0.93: grass + path in front of the gate, swayed by the .mjs) mid (1.0: the interior frame: rafters, lintel, stone jambs,
# coat, lantern, floor, sill) door (1.08: the open door leaf), layers.json. Behind every cut piece the layer keeps >= 30 frame px of filled colour; the frame opening is
# cut with GrabCut around a hand polygon (plate px, 941x1672).
NAME = 'croft-door-view'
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
O_ROUGH = poly([(240,385),(367,381),(377,370),(510,366),(540,372),(685,380),(706,388),(708,1140),(222,1142),(214,980),(217,830),(221,480)])
O = refine(O_ROUGH, pad=9)
DOOR = refine(poly([(738,352),(878,230),(913,236),(915,1335),(885,1342),(742,1190)]), pad=5)
RIDGE = [(190,610),(215,607.5),(245,600),(305,590),(340,589),(380,596),(425,614),(470,625),(510,622.5),(540,610),(580,600),(625,596.5),(670,600),(740,606)]
SKY = refine(sub(poly([(190,300)] + RIDGE + [(740,300)]), 255 - O), pad=7)
SKY = np.where(O > 0, SKY, 0).astype(np.uint8)
GATE_P = [(190,834),(220,829),(270,831.5),(315,832.5),(357.5,830),(362.5,812.5),(387.5,811),(390,835),(392.5,827.5),(408.5,827.5),(410,839),(535,841),(552.5,842.5),(553.5,830),(555,814),(577.5,814),(580,832),(630,832.5),(680,830),(740,832.5),(740,937.5),(580,937.5),(577.5,961),(362.5,961),(360,937.5),(190,937.5)]
GATE = np.where(O > 0, refine(poly(GATE_P), pad=6), 0).astype(np.uint8)
GROUND = np.where(O > 0, refine(poly([(190,937.5),(360,937.5),(362.5,961),(577.5,961),(580,937.5),(740,937.5),(740,1200),(190,1200)]), pad=6), 0).astype(np.uint8)
GROUND = sub(GROUND, GATE)
SHORE = [(190,698.5),(210,698.5),(265,712.5),(340,732.5),(415,747.5),(490,761),(560,767),(590,764),(640,752.5),(707.5,739),(740,739)]
SLOPE = sub(np.where(O > 0, refine(poly(SHORE + [(740,1000),(190,1000)]), pad=7), 0).astype(np.uint8), GATE, GROUND, SKY)
FAR = sub(O, SKY, SLOPE, GATE, GROUND)
MID = sub(np.full((H, W), 255, np.uint8), O, DOOR)
specs = [('sky', 0.62, SKY, 100), ('far', 0.72, FAR, 70), ('slope', 0.84, SLOPE, 60), ('gate', 0.93, GATE, 60), ('ground', 0.93, GROUND, 50), ('mid', 1.0, MID, 60, 40), ('door', 1.08, DOOR, 30)]
stack = build_stack(specs)
for n, d, M, b, *_ in specs:
    rgb, a = stack[n]
    if n == 'mid':   # soft inner shadow of the jamb / lintel on the view (the plate's dark rim was cut from the far layers so it stays with the frame when the camera moves)
        dist = cv2.distanceTransform((O > 0).astype(np.uint8), cv2.DIST_L2, 5); sh = (np.clip(1 - dist / 40, 0, 1) ** 1.6 * 150 * (O > 0)).astype(np.uint8)
        rgb = np.where((a < 128)[:, :, None] & (sh > 0)[:, :, None], np.array([58, 30, 14], np.uint8), rgb).astype(np.uint8); a = np.maximum(a, sh)
    stack[n] = (rgb, a); save_layer(n, rgb, a, d)
write_json(dict(plate=[941, 1672], opening=[222, 366, 708, 1142]))
hole_test(stack, specs)
tot = sum(os.path.getsize(os.path.join(OUT, v['file'])) for v in LAYERS.values()); print('total KB', tot // 1024)
