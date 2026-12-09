# Crime set bank: shared helpers for the prep-<name>-layers.py scripts (copied from folklore's Kelpie prep block, lib/folklore/cast/sets/prep-hill-path-layers.py, which stays untouched).
# A prep script does:   import prep_common as P ; P.open_set('hall-desk') ; build masks with P.poly / P.refine / P.color_cut ; stack = P.build_stack(specs) ; P.save_all(stack, specs) ; P.hole_test(...)
# Everything is deterministic (fixed GrabCut seed, no randomness). Polygons are measured on the 941x1672 plate and scaled to 2160x3840 (2 px per frame px).
# Layers are written as WebP with alpha, cropped to their content, to <repo>/assets/crime-sets/<name>/ (IN GIT, farm-safe) + layers.json (frame px: file x y w h depth).
import json, os, sys
import numpy as np, cv2
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, *['..'] * 5))
WORK_ROOT = os.environ.get('WORK', '/tmp/claude-0/crime-work/sets')
EXPORT = float(os.environ.get('EXPORT', '1.0'))             # stored scale relative to 2160x3840; 0.75 if a set goes over ~3 MB
NAME = None; WORK = None; OUT = None
img = None; H = W = 0; SX = SY = 1.0
LAYERS = {}

def open_set(name):
    global NAME, WORK, OUT, img, H, W, SX, SY
    NAME = name; WORK = os.path.join(WORK_ROOT, name); OUT = os.path.join(REPO, 'assets', 'crime-sets', name); os.makedirs(OUT, exist_ok=True)
    img = cv2.imread(f'{WORK}/plate-2160x3840.png', cv2.IMREAD_COLOR)
    if img is None: sys.exit(f'missing {WORK}/plate-2160x3840.png (run prep-crime-sets.sh {name})')
    H, W = img.shape[:2]; SX, SY = W / 941, H / 1672
    LAYERS.clear()
    return img

def poly(pts):
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.round(np.array(pts, float) * [SX, SY]).astype(np.int32)], 255); return m
def rect(x0, y0, x1, y1): return poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])
def union(*ms):
    o = np.zeros((H, W), np.uint8)
    for m in ms: o = np.maximum(o, m)
    return o
def inter(a, b): return np.minimum(a, b)
def sub(a, *bs):
    o = a.copy()
    for b in bs: o = np.where(b > 0, 0, o).astype(np.uint8)
    return o
def full(): return np.full((H, W), 255, np.uint8)
def dil(m, r): return cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * int(r) + 1,) * 2)) if r > 0 else m
def ero(m, r): return cv2.erode(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * int(r) + 1,) * 2)) if r > 0 else m
def clean(m, o=3, c=5):
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((o, o), np.uint8)); return cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((c, c), np.uint8))

def refine(rough, pad=12, iters=4):
    """GrabCut inside a band (pad plate px) around the rough polygon: the edge snaps to the colour change. Inside the eroded polygon = sure object, outside the dilated = sure background."""
    k = int(pad * SX); band = dil(rough, k) > 0
    gc = np.full((H, W), cv2.GC_BGD, np.uint8); gc[band] = cv2.GC_PR_BGD
    gc[ero(rough, k) > 0] = cv2.GC_FGD; gc[(rough > 0) & band & (gc != cv2.GC_FGD)] = cv2.GC_PR_FGD
    ys, xs = np.where(band); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    s = gc[y0:y1, x0:x1].copy(); bg = np.zeros((1, 65), np.float64); fg = np.zeros((1, 65), np.float64)
    cv2.setRNGSeed(7); cv2.grabCut(img[y0:y1, x0:x1], s, None, bg, fg, iters, cv2.GC_INIT_WITH_MASK)
    out = np.zeros((H, W), np.uint8); out[y0:y1, x0:x1] = np.where((s == cv2.GC_FGD) | (s == cv2.GC_PR_FGD), 255, 0)
    return clean(out)

def hsv(): return cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
def color_cut(rough, test, grow=0):
    """pixels inside `rough` (dilated by grow plate px) that pass test(hsv_image, bgr_image) -> bool array (e.g. leaves: olive green vs grey-blue sky)."""
    hh = hsv(); m = np.where(test(hh, img), 255, 0).astype(np.uint8)
    return clean(inter(m, dil(rough, int(grow * SX)) if grow else rough), 3, 7)

def fill_nearest(src, valid, soft=6):
    """colours for the pixels outside `valid`: the nearest valid pixel's colour, blurred (only seen as a few px behind a cut when the camera moves)."""
    inv = (valid == 0).astype(np.uint8); _, lab = cv2.distanceTransformWithLabels(inv, cv2.DIST_L2, 3, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.where(valid > 0); m = inv > 0; out = src.copy(); out[m] = src[ys[lab[m] - 1], xs[lab[m] - 1]]
    bl = cv2.GaussianBlur(out, (0, 0), soft); out[m] = bl[m]; return out

def feather(m, s=1.0): return cv2.GaussianBlur(m, (0, 0), s)

def build_stack(specs, band=60):
    """specs: far -> near list of (name, depth, mask, extra_band or None[, fringe px dropped from every layer behind this one: default 4]).
    A layer shows its own pixels; behind every NEARER layer it keeps `band` px (2x) of filled colour (the nearest own pixels) so a camera move never opens a hole.
    Returns {name: (rgb, alpha)}."""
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

def save_layer(name, rgb, alpha, depth, note=''):
    ys, xs = np.where(alpha > 3)
    if len(ys) == 0: print('EMPTY', name); return
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    rgba = np.dstack([rgb[y0:y1, x0:x1][:, :, ::-1], alpha[y0:y1, x0:x1]])
    w, h = int(round((x1 - x0) * EXPORT)), int(round((y1 - y0) * EXPORT))
    im = Image.fromarray(rgba, 'RGBA').resize((w, h), Image.LANCZOS); f = f'{name}.webp'
    im.save(os.path.join(OUT, f), 'WEBP', quality=86, method=6)
    LAYERS[name] = dict(file=f, x=float(x0) / 2, y=float(y0) / 2, w=float(x1 - x0) / 2, h=float(y1 - y0) / 2, depth=depth)
    print(f'{name:12s} {w}x{h}  {os.path.getsize(os.path.join(OUT, f)) // 1024} KB  {note}')

def write_json(extra):
    d = dict(layers=LAYERS, scale=EXPORT); d.update(extra)
    json.dump(d, open(os.path.join(OUT, 'layers.json'), 'w'), indent=1)

def hole_test(stack, specs, pans=None):
    """camera z / pan shifts (cabin rule: pan <= 540 (z-1), plus the +-20 px shift): the union of all layers moved by their depth must cover the whole frame."""
    small = {n: cv2.resize(a, (1080, 1920), interpolation=cv2.INTER_AREA) for n, (r, a) in stack.items()}
    worst = 0
    for z, x, y in pans or [(1, 0, 0), (1.04, 20, 0), (1.04, -20, 0), (1.04, 20, 12), (1.04, -20, -12), (1.15, 80, 40), (1.15, -80, -40), (1.15, 80, -40), (1.15, -80, 40)]:
        cov = np.zeros((1920, 1080), np.float32)
        for n, d, M, b, *_ in specs:
            if n not in small: continue
            s = 1 + (z - 1) * d; M2 = np.float32([[s, 0, 540 - s * 540 - d * x], [0, s, 960 - s * 960 - d * y]])
            cov = np.maximum(cov, cv2.warpAffine(small[n], M2, (1080, 1920), borderValue=0).astype(np.float32))
        # the frame edge itself is covered by the push margin (cabin rule): ignore a 6 px border
        cov[:6] = 255; cov[-6:] = 255; cov[:, :6] = 255; cov[:, -6:] = 255
        bad = int((cov < 250).sum()); worst = max(worst, bad)
        if bad: print(f'  hole test z {z} pan ({x},{y}): {bad} px under 250/255')
    print('hole test worst uncovered frame px:', worst); return worst

def save_all(stack, specs, extra=None):
    for spec in specs:
        n, d = spec[0], spec[1]
        if n in stack: save_layer(n, stack[n][0], stack[n][1], d)
    write_json(dict(plate=[941, 1672], **(extra or {})))
    tot = sum(os.path.getsize(os.path.join(OUT, v['file'])) for v in LAYERS.values()); print('total KB', tot // 1024)

def preview(stack, specs, path, bg=(255, 0, 255), size=(540, 960)):
    """each layer's alpha-composited look over magenta, tiled, for the cut check"""
    tiles = []
    for spec in specs:
        n = spec[0]; rgb, a = stack[n]; af = (a.astype(np.float32) / 255)[:, :, None]
        c = rgb.astype(np.float32) * af + np.array(bg[::-1], np.float32) * (1 - af)
        tiles.append(cv2.resize(np.clip(c, 0, 255).astype(np.uint8), size, interpolation=cv2.INTER_AREA))
    cv2.imwrite(path, np.hstack(tiles))
