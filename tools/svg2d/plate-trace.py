#!/usr/bin/env python3
"""plate-trace.py: a painted plate PNG -> traced vector plate JSON split into depth layers (Lake Bodom T1, 3 Dec 2026).

USAGE (the director / plate25.mjs read this)
  python3 tools/svg2d/plate-trace.py <plate.png> --id p03 [--layers <file.layers.json>] [--out <dir>] [--colors 40]
          [--speckle 6] [--layer-diff 16] [--color-precision 6] [--upscale 2] [--no-backfill] [--keep-hidden] [-q]
  PIECES: --box x0,y0,x1,y1 crops one piece out of a sheet, --key "#00b140" [--tol 60] keys the green out (alpha, despill, tight crop; `near`
          only, no backfill; json w, h = the piece's own size, origin = its top-left).
  defaults: layers = storyboards/series/crime/bodom/plates/<id>.layers.json (none = everything in `near`),
            out = assets/plates/bodom/ -> <id>.json.  Deterministic: same PNG + layers.json = byte-identical JSON.
  Steps: 2x Lanczos upscale -> vtracer (colour, CUTOUT by default: each path = its visible area, so the base-point split is exact; stacked = --hier stacked, see Z-FIX; spline) -> fills snapped to the plate's own palette (k-means in
  Lab, <= --colors, seed = crc32(id), rare colours weighted up) -> paint every path in z order into an id canvas: a
  path that changes nothing (all its pixels already have its colour) is dropped -> layer by BASE point (rules below) ->
  z-fix -> backfill -> JSON.  Path count and per-step numbers are logged to stderr.

OUTPUT <id>.json  (the format plate25.mjs loads)
  { "id", "w", "h",                 w, h = the PNG size; EVERY coordinate below is in these source pixels
    "palette": ["#rrggbb", ...],    the snapped fills (<= 40)
    "d": {"sky": 0.1, ...},         depth weight per layer present (what plate25.loadPlate reads); "mode": "cutout"|"stacked"; "seam": stroke width (0 = none, none needed)
    "layers": [ {"id": "sky", "d": 0.1, "n": paths}, ... ]     back to front, only layers that hold paths
    "paths": [ {"d": "M x,yC..L..Z", "fill": "#rrggbb", "bbox": [x0,y0,x1,y1], "base": [x,y], "layer": "mid",
                "region": "name"?, "bf": 1?} ... ],
    "regions": {"name": [[x,y]...]},   polygons (source px) from layers.json; paths tagged `region` when their bbox centre is inside
    "stats": {...} }
  d = absolute M / C / L / Z only (holes = extra M..Z subpaths, default nonzero fill rule), numbers to 0.1 px.
  paths[] are in DRAW ORDER: layers back to front; inside a layer the traced z order; `bf: 1` paths (backfill) are at the
  END of the layer behind the one they fill, they only cover places where nothing behind exists.
  base = the lowest point of the path ([x, y] in px; ties: median x). bbox = flattened outline bounds.

LAYER RULES (layers.json, all positions are fractions 0..1 of the plate width / height, y from the top)
  layers, back to front: sky d0.1 | far d0.3 | mid d0.6 | near d1.0 | fg d1.6   ("d" in the file overrides a weight)
  "lines": { "sky|far": [[x,y],..], "far|mid": [..], "mid|near": [..] }   polylines; a path whose BASE is BELOW a line is
           on the far side of that boundary (nearer to the camera). Give all three; a line at y -1 = "everything is
           below" (e.g. no sky layer). Tall things (pines) go by their base, like a painter's depth.
  "rects": [ {"r": [x0,y0,x1,y1], "layer": "fg"} ]    BASE inside the rect and, by "mode": "contain" [default] the whole bbox inside it | "centre" the bbox centre inside |
           "base" the base alone -> that layer (first match wins, before the lines; "lum": [min, max] keeps only fills of that luminance 0..255,
           e.g. dark shoes on a light floor). Stops one giant path from jumping to fg because its foot is at the edge.
  "assign": [ {"at": [x,y], "layer": "far"} ]         the path VISIBLE at that point (e.g. one giant flat mass) -> that layer; overrides rects + lines
  "regions": { "tent": [[x,y],..] }                   named polygons for relight / cutout (tag only, no layer effect)
  "backfill": true, "dilate": 6 (source px), "zfix": (stacked mode only, default on), "zfixMinPx": 12 (traced px), "keepHidden": false
  "trace": { "colors": 40, "speckle": 6, "layerDiff": 16, "colorPrecision": 6, "upscale": 2, "hier": "cutout" | "stacked", "seam": 0 }  (CLI flags win)
  Z-FIX: a stacked path often runs UNDER a neighbour (water under the far shore). If a path P would end in a layer
  nearer than a path Q that is visible on top of it (Q is drawn over P in the plate), P is pulled back to Q's layer, so
  the layer split never paints P over Q. Hidden run-under shapes are kept only where a nearer layer could expose them.
  BACKFILL: where a layer has nothing behind it (the stacked run-under ended), the nearest edge colour of what IS behind
  (left / right, then up / down, then the bottom shape) is traced as extra `bf` paths into the layer behind, under the
  footprint of the nearer layers dilated by `dilate` px.
"""
import sys, os, re, json, time, zlib, argparse, tempfile
import numpy as np
from PIL import Image, ImageDraw
import vtracer

LAY = ["sky", "far", "mid", "near", "fg"]
DW = {"sky": 0.1, "far": 0.3, "mid": 0.6, "near": 1.0, "fg": 1.6}
BOUND = ["sky|far", "far|mid", "mid|near"]
NUM = re.compile(r"-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?")
CMD = re.compile(r"([MmCcLlHhVvZz])([^MmCcLlHhVvZz]*)")
PATH_RE = re.compile(r'<path d="([^"]*)" fill="(#[0-9A-Fa-f]{6})"(?: transform="translate\(([^)]*)\)")?')
T0 = time.time()
QUIET = False


def log(*a):
    if not QUIET:
        print("[plate-trace %5.1fs]" % (time.time() - T0), *a, file=sys.stderr)


# ---------------------------------------------------------------- svg path parsing
def parse_d(d, ox=0.0, oy=0.0):
    """-> list of subpaths [(start(x,y), [('C',x1,y1,x2,y2,x,y)|('L',x,y)...])], absolute, traced px."""
    subs = []
    cx = cy = sx = sy = 0.0
    cur = None
    for m in CMD.finditer(d):
        c, args = m.group(1), [float(v) for v in NUM.findall(m.group(2))]
        rel = c.islower()
        u = c.upper()
        if u == "Z":
            cx, cy = sx, sy
            cur = None
            continue
        if u == "M":
            for i in range(0, len(args) - 1, 2):
                x, y = args[i], args[i + 1]
                if rel:
                    x += cx; y += cy
                cx, cy = x, y
                if i == 0:
                    sx, sy = x, y
                    cur = (( x + ox, y + oy), [])
                    subs.append(cur)
                else:
                    cur[1].append(("L", x + ox, y + oy))
        elif u == "L":
            for i in range(0, len(args) - 1, 2):
                x, y = args[i], args[i + 1]
                if rel:
                    x += cx; y += cy
                cx, cy = x, y
                cur[1].append(("L", x + ox, y + oy))
        elif u in "HV":
            for v in args:
                if u == "H":
                    cx = cx + v if rel else v
                else:
                    cy = cy + v if rel else v
                cur[1].append(("L", cx + ox, cy + oy))
        elif u == "C":
            for i in range(0, len(args) - 5, 6):
                a = args[i:i + 6]
                if rel:
                    a = [a[0] + cx, a[1] + cy, a[2] + cx, a[3] + cy, a[4] + cx, a[5] + cy]
                cx, cy = a[4], a[5]
                cur[1].append(("C", a[0] + ox, a[1] + oy, a[2] + ox, a[3] + oy, a[4] + ox, a[5] + oy))
    return [s for s in subs if s[1]]


def flatten(sub):
    """subpath -> float array (n,2) of the outline (cubics sampled at 4 points)"""
    (x0, y0), segs = sub
    pts = [(x0, y0)]
    px, py = x0, y0
    ts = np.array([0.25, 0.5, 0.75, 1.0])
    for s in segs:
        if s[0] == "L":
            pts.append((s[1], s[2])); px, py = s[1], s[2]
        else:
            _, a, b, c, d, e, f = s
            mt = 1 - ts
            xs = mt**3 * px + 3 * mt**2 * ts * a + 3 * mt * ts**2 * c + ts**3 * e
            ys = mt**3 * py + 3 * mt**2 * ts * b + 3 * mt * ts**2 * d + ts**3 * f
            pts.extend(zip(xs.tolist(), ys.tolist()))
            px, py = e, f
    return np.array(pts)


def fmt(v):
    s = "%.1f" % v
    return s[:-2] if s.endswith(".0") else s


def emit_d(subs, k):
    out = []
    for (x0, y0), segs in subs:
        out.append("M%s,%s" % (fmt(x0 * k), fmt(y0 * k)))
        for s in segs:
            if s[0] == "L":
                out.append("L%s,%s" % (fmt(s[1] * k), fmt(s[2] * k)))
            else:
                out.append("C" + " ".join("%s,%s" % (fmt(s[i] * k), fmt(s[i + 1] * k)) for i in (1, 3, 5)))
        out.append("Z")
    return "".join(out)


# ---------------------------------------------------------------- colour
def srgb2lab(rgb):
    c = rgb.astype(np.float64) / 255.0
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    M = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
    xyz = c @ M.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[:, 1] - 16, 500 * (f[:, 0] - f[:, 1]), 200 * (f[:, 1] - f[:, 2])], 1)


def kmeans_palette(img, k, seed):
    """deterministic weighted k-means in Lab over the plate's pixels (5-bit colours, weight sqrt(count): rare accents survive)"""
    a = np.asarray(img.convert("RGB")).reshape(-1, 3)
    q = (a >> 3).astype(np.int32)
    key = (q[:, 0] << 10) | (q[:, 1] << 5) | q[:, 2]
    u, cnt = np.unique(key, return_counts=True)
    rgb = np.stack([(u >> 10) & 31, (u >> 5) & 31, u & 31], 1) * 8 + 4
    lab = srgb2lab(rgb)
    w = np.sqrt(cnt.astype(np.float64))
    rs = np.random.RandomState(seed)
    k = min(k, len(u))
    C = [lab[rs.choice(len(u), p=w / w.sum())]]
    d2 = ((lab - C[0]) ** 2).sum(1)
    for _ in range(k - 1):
        p = d2 * w
        C.append(lab[rs.choice(len(u), p=p / p.sum())])
        d2 = np.minimum(d2, ((lab - C[-1]) ** 2).sum(1))
    C = np.array(C)
    for _ in range(14):
        asg = ((lab[:, None, :] - C[None]) ** 2).sum(2).argmin(1)
        for j in range(k):
            m = asg == j
            if m.any():
                C[j] = (lab[m] * w[m, None]).sum(0) / w[m].sum()
    asg = ((lab[:, None, :] - C[None]) ** 2).sum(2).argmin(1)
    pal = []
    for j in range(k):
        m = asg == j
        if m.any():
            pal.append(tuple(int(round(v)) for v in (rgb[m] * w[m, None]).sum(0) / w[m].sum()))
    pal = sorted(set(pal))
    return pal


def snap_fn(pal):
    P = np.array(pal)
    PL = srgb2lab(P)
    cache = {}

    def f(hexs):
        if hexs not in cache:
            v = np.array([[int(hexs[1:3], 16), int(hexs[3:5], 16), int(hexs[5:7], 16)]])
            cache[hexs] = int(((srgb2lab(v) - PL) ** 2).sum(1).argmin())
        return cache[hexs]
    return f


# ---------------------------------------------------------------- raster helpers (traced resolution)
def mask_of(p, H, W):
    """-> (x0, y0, bool mask) of the path's filled area (xor of its subpaths), clipped to the canvas"""
    x0, y0, x1, y1 = p["bb2"]
    x0, y0 = max(0, x0), max(0, y0)
    x1, y1 = min(W, x1), min(H, y1)
    if x1 <= x0 or y1 <= y0:
        return x0, y0, np.zeros((0, 0), bool)
    m = None
    for pts in p["poly"]:
        im = Image.new("L", (x1 - x0, y1 - y0), 0)
        ImageDraw.Draw(im).polygon([(float(a) - x0, float(b) - y0) for a, b in pts], fill=1)
        a = np.asarray(im, dtype=bool)
        m = a if m is None else (m ^ a)
    return x0, y0, m


def dilate(b, r):
    out = b.copy()
    for ax in (0, 1):
        cur = out.copy()
        for s in range(1, r + 1):
            if ax == 0:
                out[s:] |= cur[:-s]; out[:-s] |= cur[s:]
            else:
                out[:, s:] |= cur[:, :-s]; out[:, :-s] |= cur[:, s:]
    return out


def nearest_fill(val, valid, axis):
    """for every cell the value of the nearest valid cell along an axis (-1 where none)"""
    v = np.moveaxis(val, axis, 1); ok = np.moveaxis(valid, axis, 1)
    n = v.shape[1]
    ar = np.arange(n)[None, :]
    li = np.maximum.accumulate(np.where(ok, ar, -1), axis=1)
    ri = np.minimum.accumulate(np.where(ok, ar, 10**9)[:, ::-1], axis=1)[:, ::-1]
    dl = np.where(li >= 0, ar - li, 10**9); dr = np.where(ri < 10**9, ri - ar, 10**9)
    use_l = dl <= dr
    idx = np.where(use_l, li, ri)
    good = np.minimum(dl, dr) < 10**9
    out = np.take_along_axis(v, np.clip(idx, 0, n - 1), axis=1)
    out = np.where(good, out, -1)
    return np.moveaxis(out, 1, axis)


def poly_y(line, x):
    xs = [p[0] for p in line]; ys = [p[1] for p in line]
    return float(np.interp(x, xs, ys))


def in_poly(poly, x, y):
    ins = False
    n = len(poly)
    for i in range(n):
        x1, y1 = poly[i]; x2, y2 = poly[(i + 1) % n]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1 + 1e-12) + x1:
            ins = not ins
    return ins


# ---------------------------------------------------------------- main
def trace_svg(img2, a):
    cfg = vtracer.Config()
    cfg.mode = "spline"; cfg.hierarchical = a["hier"]
    cfg.color_precision = a["colorPrecision"]; cfg.layer_difference = a["layerDiff"]; cfg.filter_speckle = a["speckle"]
    with tempfile.TemporaryDirectory() as td:
        pin, pout = os.path.join(td, "in.png"), os.path.join(td, "out.svg")
        img2.save(pin)
        cfg.convert_file(pin, pout)
        return open(pout, encoding="utf8").read()


def main():
    global QUIET
    ap = argparse.ArgumentParser()
    ap.add_argument("png"); ap.add_argument("--id", required=True); ap.add_argument("--layers"); ap.add_argument("--out")
    ap.add_argument("--colors", type=int); ap.add_argument("--speckle", type=int); ap.add_argument("--layer-diff", type=int)
    ap.add_argument("--color-precision", type=int); ap.add_argument("--upscale", type=int)
    ap.add_argument("--hier"); ap.add_argument("--key"); ap.add_argument("--tol", type=float, default=60); ap.add_argument("--box"); ap.add_argument("--no-backfill", action="store_true"); ap.add_argument("--keep-hidden", action="store_true")
    ap.add_argument("-q", action="store_true")
    o = ap.parse_args()
    QUIET = o.q
    root = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
    lf = o.layers or os.path.join(root, "storyboards/series/crime/bodom/plates/%s.layers.json" % o.id)
    L = json.load(open(lf)) if os.path.exists(lf) else {}
    tr = L.get("trace", {})
    A = dict(colors=40, speckle=6, layerDiff=16, colorPrecision=6, upscale=2, hier="cutout", seam=0)
    A.update(tr)
    for k, v in (("colors", o.colors), ("speckle", o.speckle), ("layerDiff", o.layer_diff), ("colorPrecision", o.color_precision), ("upscale", o.upscale), ("hier", o.hier)):
        if v is not None:
            A[k] = v
    U = A["upscale"]
    img = Image.open(o.png).convert("RGB")
    alpha = None
    if o.box:                                   # a piece sheet: crop one piece (x0,y0,x1,y1 px) ...
        x0_, y0_, x1_, y1_ = [int(v) for v in o.box.split(",")]
        img = img.crop((x0_, y0_, x1_, y1_))
    if o.key:                                   # ... and key its green background out: alpha, despill, tight crop; no backfill, all `near`
        kc = np.array([int(o.key[1:3], 16), int(o.key[3:5], 16), int(o.key[5:7], 16)], float)
        a_ = np.asarray(img).astype(float)
        keyed = np.sqrt(((a_ - kc) ** 2).sum(2)) <= o.tol
        keyed |= (a_[..., 1] > a_[..., 0] + 70) & (a_[..., 1] > a_[..., 2] + 70) & (a_[..., 1] > 120)   # the key's drift (#01AC42 .. #0CA34D, soft edges)
        near = dilate(keyed, 3) & ~keyed                                       # edge pixels: pull the green spill back to the red / blue level
        a_[near, 1] = np.minimum(a_[near, 1], np.maximum(a_[near, 0], a_[near, 2]) + 8)
        ys, xs = np.nonzero(~keyed)
        bx0, by0, bx1, by1 = max(xs.min() - 4, 0), max(ys.min() - 4, 0), min(xs.max() + 5, a_.shape[1]), min(ys.max() + 5, a_.shape[0])
        img = Image.fromarray(a_.clip(0, 255).astype(np.uint8)).crop((bx0, by0, bx1, by1))
        alpha = Image.fromarray(((~keyed) * 255).astype(np.uint8)).crop((bx0, by0, bx1, by1))
        o.no_backfill = True
        log("key %s tol %g: piece %dx%d at (%d,%d) in the cropped sheet" % (o.key, o.tol, img.width, img.height, bx0, by0))
    w, h = img.size
    W, H = w * U, h * U
    img2 = img.resize((W, H), Image.LANCZOS)
    if alpha is not None:
        img2 = img2.convert("RGBA"); img2.putalpha(alpha.resize((W, H), Image.NEAREST).point(lambda v: 255 if v > 127 else 0))
    log("plate %s %dx%d -> trace %dx%d, layers file: %s" % (o.id, w, h, W, H, lf if L else "none (all near)"))

    # 1 trace
    svg = trace_svg(img2, A)
    raw = PATH_RE.findall(svg)
    log("vtracer: %d paths, %d KB svg" % (len(raw), len(svg) // 1024))

    # 2 palette + snap
    pimg = img
    if alpha is not None:
        m_ = np.asarray(alpha) > 127
        pimg = Image.fromarray(np.asarray(img)[m_].reshape(1, -1, 3))
    pal = kmeans_palette(pimg, A["colors"], zlib.crc32(o.id.encode()))
    snap = snap_fn(pal)
    log("palette: %d colours" % len(pal))

    # 3 parse + geometry
    P = []
    for d, fill, tf in raw:
        ox = oy = 0.0
        if tf:
            t = [float(v) for v in NUM.findall(tf)]
            ox, oy = t[0], (t[1] if len(t) > 1 else 0.0)
        subs = parse_d(d, ox, oy)
        if not subs:
            continue
        polys = [flatten(s) for s in subs]
        allp = np.concatenate(polys)
        x0, y0 = allp.min(0); x1, y1 = allp.max(0)
        ymax = allp[:, 1].max()
        bx = float(np.median(allp[allp[:, 1] >= ymax - 0.75, 0]))
        P.append(dict(subs=subs, poly=polys, ci=snap(fill), bb2=(int(np.floor(x0)), int(np.floor(y0)), int(np.ceil(x1)) + 1, int(np.ceil(y1)) + 1),
                      bbox=[x0 / U, y0 / U, x1 / U, y1 / U], base=[bx / U, ymax / U]))
    n0 = len(P)
    log("parsed %d paths" % n0)

    # 4 paint in z order: drop paths that change nothing; owner canvas
    cc = np.full((H, W), 255, np.uint8); ic = np.full((H, W), -1, np.int32)
    kept = []
    for i, p in enumerate(P):
        x0, y0, m = mask_of(p, H, W)
        if m.size == 0 or not m.any():
            continue
        sub = cc[y0:y0 + m.shape[0], x0:x0 + m.shape[1]]
        if (sub[m] == p["ci"]).all():
            continue
        sub[m] = p["ci"]
        ic[y0:y0 + m.shape[0], x0:x0 + m.shape[1]][m] = i
        kept.append(i)
    log("drop same-colour-as-below: %d -> %d" % (n0, len(kept)))

    # 5 layers by base point
    lines = {k: v for k, v in L.get("lines", {}).items()}
    rects = list(L.get("rects", []))
    names = LAY
    LUM = [0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] for c in pal]     # fill luminance 0..255 (rect filter "lum")
    lay = {}
    for i in kept:
        bx, by = P[i]["base"][0] / w, P[i]["base"][1] / h
        li = None
        for r in rects:
            r0 = r["r"]
            cx_, cy_ = (P[i]["bbox"][0] + P[i]["bbox"][2]) / 2 / w, (P[i]["bbox"][1] + P[i]["bbox"][3]) / 2 / h
            lm = r.get("lum")
            if lm and not (lm[0] <= LUM[P[i]["ci"]] <= lm[1]):
                continue
            bb_ = P[i]["bbox"]; tl = 0.01
            if r.get("mode") == "centre":
                inside = r0[0] <= cx_ <= r0[2] and r0[1] <= cy_ <= r0[3]
            elif r.get("mode") == "base":
                inside = True
            else:    # default "contain": the whole bbox lies in the rect (a wide band shape cut by a reed does not follow its foot)
                inside = bb_[0] / w >= r0[0] - tl and bb_[2] / w <= r0[2] + tl and bb_[1] / h >= r0[1] - tl and bb_[3] / h <= r0[3] + tl
            if r0[0] <= bx <= r0[2] and r0[1] <= by <= r0[3] and inside:
                li = names.index(r["layer"]); break
        if li is None:
            li = 3 if not lines else 0
            for bi, bn in enumerate(BOUND):
                if bn in lines and by > poly_y(lines[bn], bx):
                    li = max(li, bi + 1)
        lay[i] = li
    for a_ in L.get("assign", []):               # the path VISIBLE at a point -> a layer (overrides rects + lines)
        px_, py_ = int(a_["at"][0] * W), int(a_["at"][1] * H)
        if 0 <= px_ < W and 0 <= py_ < H and ic[py_, px_] in lay:
            lay[int(ic[py_, px_])] = names.index(a_["layer"])
    before = [sum(1 for v in lay.values() if v == k) for k in range(5)]

    # 6 z-fix (descending z): a visible Q over P limits P to Q's layer
    pulled = 0
    if L.get("zfix", A["hier"] == "stacked"):
        minpx = L.get("zfixMinPx", 12)
        for i in reversed(kept):
            x0, y0, m = mask_of(P[i], H, W)
            ids = ic[y0:y0 + m.shape[0], x0:x0 + m.shape[1]][m]
            u, c = np.unique(ids, return_counts=True)
            lim = lay[i]
            for q, n in zip(u.tolist(), c.tolist()):
                if q > i and n >= minpx and q in lay and lay[q] < lim:
                    lim = lay[q]
            if lim < lay[i]:
                lay[i] = lim; pulled += 1
    after = [sum(1 for v in lay.values() if v == k) for k in range(5)]
    log("layers (sky far mid near fg) by base: %s ; after z-fix (%d pulled back): %s" % (before, pulled, after))

    # 7 hidden run-under shapes: keep only where a nearer layer can expose them
    vis = np.bincount(ic[ic >= 0].ravel(), minlength=len(P))
    hidden_drop = 0
    if not (o.keep_hidden or L.get("keepHidden", False)):
        keep2 = []
        for i in kept:
            if vis[i] > 0:
                keep2.append(i); continue
            x0, y0, m = mask_of(P[i], H, W)
            ids = ic[y0:y0 + m.shape[0], x0:x0 + m.shape[1]][m]
            own = np.unique(ids)
            if any(lay.get(q, -1) > lay[i] for q in own.tolist() if q != i):
                keep2.append(i)
            else:
                hidden_drop += 1
        kept = keep2
    log("hidden shapes dropped (never exposable): %d ; paths now %d" % (hidden_drop, len(kept)))

    # 8 backfill (layer-order raster; hole = footprint of nearer layers where nothing real is behind)
    bf_paths = {}
    nbf = 0
    if not o.no_backfill and L.get("backfill", True) and len(kept):
        dil = int(round(L.get("dilate", 6) * U))
        floor = {i for i in kept if (P[i]["bb2"][2] - P[i]["bb2"][0]) * (P[i]["bb2"][3] - P[i]["bb2"][1]) >= 0.95 * W * H}
        order = sorted(kept, key=lambda i: (lay[i], i))
        lay_of_px = np.full((H, W), -1, np.int8)
        for i in kept:
            pass
        lut = np.full(len(P) + 1, -1, np.int8)
        for i in kept:
            lut[i] = lay[i]
        lay_of_px = lut[ic]                      # ic -1 -> lut[-1] = -1 (the extra cell)
        cc2 = np.full((H, W), 255, np.uint8); have = np.zeros((H, W), bool)
        done = -1
        palA = np.array(pal, np.uint8)

        def make_bf(Lk):
            nonlocal nbf
            foot = dilate(lay_of_px >= Lk, dil) if dil > 0 else (lay_of_px >= Lk)
            hole = foot & ~have
            if hole.sum() < 4:
                return
            val = cc2.astype(np.int32)
            filled = np.where(have, val, -1)
            hz = nearest_fill(filled, have, 1)
            vt = nearest_fill(filled, have, 0)
            col = np.where(hz >= 0, hz, vt)
            col = np.where(col >= 0, col, val)  # fallback: the bottom shape colour
            col = np.where(col == 255, -1, col)
            ok = hole & (col >= 0)
            BF = 4                                   # the backfill is traced coarse (1/4 of the traced size): it is mostly hidden
            ok = ok[:H // BF * BF, :W // BF * BF].reshape(H // BF, BF, W // BF, BF).any(axis=(1, 3))
            col = col[:H // BF * BF:BF, :W // BF * BF:BF]
            ok &= col >= 0
            rgba = np.zeros(ok.shape + (4,), np.uint8)
            if ok.sum() < 3:
                return
            rgba[ok, :3] = palA[col[ok]]; rgba[ok, 3] = 255
            cfg = vtracer.Config(); cfg.mode = "spline"; cfg.hierarchical = "cutout"; cfg.filter_speckle = 6
            cfg.color_precision = 8; cfg.layer_difference = 4
            with tempfile.TemporaryDirectory() as td:
                pi, po = os.path.join(td, "b.png"), os.path.join(td, "b.svg")
                Image.fromarray(rgba, "RGBA").save(pi)
                try:
                    cfg.convert_file(pi, po)
                    s2 = open(po, encoding="utf8").read()
                except BaseException as ex:          # vtracer panics on tiny / odd rasters: no backfill for this layer, logged
                    log("backfill layer %d skipped: %s" % (Lk, ex))
                    return
            out = []
            for d, fill, tf in PATH_RE.findall(s2):
                subs = parse_d(d)
                if not subs:
                    continue
                polys = [flatten(s) for s in subs]; allp = np.concatenate(polys)
                ymax = allp[:, 1].max()
                out.append(dict(d=emit_d(subs, BF / U), fill=pal_hex(snap(fill)), bbox=[round(float(allp[:, 0].min()) * BF / U, 1), round(float(allp[:, 1].min()) * BF / U, 1), round(float(allp[:, 0].max()) * BF / U, 1), round(float(ymax) * BF / U, 1)],
                                base=[round(float(np.median(allp[allp[:, 1] >= ymax - 0.75, 0])) * BF / U, 1), round(float(ymax) * BF / U, 1)], bf=1))
            bf_paths[Lk - 1] = out; nbf += len(out)

        def pal_hex(k):
            return "#%02x%02x%02x" % pal[k]

        for i in order:
            if lay[i] != done:
                for Lk in range(done + 1, lay[i] + 1):
                    if Lk >= 1 and Lk not in bf_paths:
                        make_bf(Lk)
                done = lay[i]
            x0, y0, m = mask_of(P[i], H, W)
            cc2[y0:y0 + m.shape[0], x0:x0 + m.shape[1]][m] = P[i]["ci"]
            if i not in floor:
                have[y0:y0 + m.shape[0], x0:x0 + m.shape[1]][m] = True
        log("backfill: %d paths in layers %s" % (nbf, {LAY[k]: len(v) for k, v in bf_paths.items()}))

    # 9 regions + JSON
    regs = {k: [[x * w, y * h] for x, y in v] for k, v in L.get("regions", {}).items()}
    hexs = ["#%02x%02x%02x" % c for c in pal]
    outp = []
    for k in range(5):
        for i in kept:
            if lay[i] != k:
                continue
            p = P[i]
            e = dict(d=emit_d(p["subs"], 1.0 / U), fill=hexs[p["ci"]], bbox=[round(v, 1) for v in p["bbox"]], base=[round(v, 1) for v in p["base"]], layer=LAY[k])
            cx, cy = (p["bbox"][0] + p["bbox"][2]) / 2, (p["bbox"][1] + p["bbox"][3]) / 2
            for rn, poly in regs.items():
                if in_poly(poly, cx, cy):
                    e["region"] = rn; break
            outp.append(e)
        for e in bf_paths.get(k, []):
            e = dict(e); e["layer"] = LAY[k]; outp.append(e)
    present = [k for k in range(5) if any(e["layer"] == LAY[k] for e in outp)]
    dd = L.get("d", {})
    layers = [dict(id=LAY[k], d=dd.get(LAY[k], DW[LAY[k]]), n=sum(1 for e in outp if e["layer"] == LAY[k])) for k in present]
    J = dict(id=o.id, w=w, h=h, palette=hexs, layers=layers, paths=outp, regions=regs, lines=lines, rects=rects,
             d={l["id"]: l["d"] for l in layers}, mode=A["hier"], seam=A["seam"], stats=dict(traced=n0, kept=len(kept), backfill=nbf, byBase=before, afterZfix=after, pulledBack=pulled, hiddenDropped=hidden_drop, upscale=U))
    outdir = o.out or os.path.join(root, "assets/plates/bodom")
    os.makedirs(outdir, exist_ok=True)
    fn = os.path.join(outdir, o.id + ".json")
    with open(fn, "w", encoding="utf8") as f:
        json.dump(J, f, separators=(",", ":"), sort_keys=True)
    log("DONE %s: %d paths (%d + %d backfill), %d KB json -> %s" % (o.id, len(outp), len(kept), nbf, os.path.getsize(fn) // 1024, fn))
    print("%s paths=%d json_kb=%d" % (o.id, len(outp), os.path.getsize(fn) // 1024))


if __name__ == "__main__":
    main()
