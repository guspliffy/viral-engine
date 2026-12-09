#!/usr/bin/env python3
"""sheetmeasure.py: measure one figure view on a model sheet (SHEET-RIG-PLAN step 1) -> lib/<series>/cast/sheets/<name>.json
USAGE  python3 tools/svg2d/sheetmeasure.py [--cfg lean-front] [--out tools/svg2d/lib/crime/cast/sheets/lean.json] [--debug <png>]
  1 crop the view and upscale 4x (cubic); the paper is found by flood from the border, the floor shadow (pinkish, lighter than any shoe) is removed;
  2 colour clusters (k-means in Lab) give the line colour, and per part the fill and the shade tone;
  3 a marker watershed on 'line darkness + colour edges' cuts the figure into parts (seed polylines per part are the only hand-set numbers, in CFG);
  4 per part: outer contour (at the stroke centre: the outer edge eroded by half the measured line width) -> Douglas-Peucker -> corner detection ->
    resample to a FIXED point count starting at the top-most point, clockwise (corners kept as points, flagged); shade shapes and inner lines the same;
  5 units = head heights (crown to chin), origin = floor point under the crotch, +y up.
Output: { sheet, view, hh_px, scale, paper, line: {col, outer, inner (hh)}, parts: { name: { pts, corners, fill, shade: [{pts, corners, col}], z } }, lines: [{ part, pts }], landmarks }
Deterministic: no random (k-means seeded with fixed centres)."""
import argparse, json, sys, math
import numpy as np, cv2
from skimage import measure, morphology, segmentation, filters

import os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SHEET = os.path.join(ROOT, "tools/svg2d/lib/crime/design/ref-C-bases.png")
S4 = 4
# ---- the figure configs: crop box (x0, y0, x1, y1 in sheet px) and the seed polylines per part, in CROP px (1x, before the 4x upscale)
CFG = {
 "lean-front": dict(
  view="front", box=(330, 266, 462, 610), shadow_y=300, vapex=(66.0, 84.0),   # vapex: the apex of the shirt's V opening (crop px, read off the sheet)
  
  # part: (draw z, N points, [seed polyline in crop px])   draw order: low z first (behind)
  parts={
   "shoeR":    (0, 44, [[40, 326], [46, 327]]),  "shoeL":    (0, 44, [[85, 327], [92, 326]]),
   "trouserR": (1, 80, [[46, 200], [46, 240], [61, 142]]), "trouserL": (1, 80, [[91, 200], [91, 240], [70, 142]]),
   "handR":    (9, 52, [[22, 189], [23, 197]]),  "handL":    (9, 52, [[108, 189], [107, 197]]),
   "cuffR":    (8, 16, [[21, 175], [25, 175]]),  "cuffL":    (8, 16, [[106, 175], [110, 175]]),
   "neck":     (4, 24, [[66, 56], [66, 64]]),
   "shirt":    (5, 56, [[65, 90], [65, 130], [52, 71], [79, 71]]),
   "jacketR":  (6, 90, [[44, 156], [46, 101], [42, 80]]), "jacketL":  (6, 90, [[88, 156], [86, 101], [90, 80]]),
   "sleeveR":  (7, 60, [[22, 121], [24, 150], [26, 100]]), "sleeveL":  (7, 60, [[108, 121], [106, 150], [104, 100]]),
   "head":     (10, 96, [[65, 28], [65, 38]]),
  }),
}

SMOOTH = {'head': (9.0, 999), 'neck': (8.0, 999)}   # part: (gaussian sigma in 4x px, corner threshold deg): the head and neck are one smooth curve, no corners (the ears are bumps, not corners)

def load(cfg):
    im = cv2.imread(SHEET)
    x0, y0, x1, y1 = cfg["box"]
    c = im[y0:y1, x0:x1]
    c4 = cv2.resize(c, None, fx=S4, fy=S4, interpolation=cv2.INTER_CUBIC)
    lab = cv2.cvtColor(c4, cv2.COLOR_BGR2LAB).astype(np.float32)
    return c, c4, lab

def foreground(lab, cfg):
    """figure mask at 4x: not paper (flood from the border over paper-like pixels), floor shadow removed."""
    H, W = lab.shape[:2]
    paper = np.median(np.concatenate([lab[:6].reshape(-1, 3), lab[:, :3].reshape(-1, 3)]), axis=0)
    d = np.linalg.norm(lab - paper, axis=2)
    pap = d < 9
    # shadow: lighter than any shoe, same hue as paper, only low on the sheet
    yy = np.arange(H)[:, None] * np.ones((1, W))
    sh = (yy > cfg["shadow_y"] * S4) & (lab[..., 0] > 165) & (lab[..., 2] < 149) & (d > 9)
    sh = morphology.binary_opening(sh, morphology.disk(3 * S4 // 2))
    notfg = pap | sh
    fg = ~notfg
    lab_ = measure.label(fg, connectivity=1)
    big = np.argmax(np.bincount(lab_.ravel())[1:]) + 1
    fg = lab_ == big
    fg = morphology.binary_closing(fg, morphology.disk(2))
    fg = morphology.remove_small_holes(fg, 400)
    return fg, paper, d

def watershed_parts(lab, fg, cfg):
    L = cv2.GaussianBlur(lab[..., 0], (0, 0), 1.2)
    gx = cv2.Sobel(cv2.GaussianBlur(lab, (0, 0), 1.5), cv2.CV_32F, 1, 0, ksize=3); gy = cv2.Sobel(cv2.GaussianBlur(lab, (0, 0), 1.5), cv2.CV_32F, 0, 1, ksize=3)
    grad = np.sqrt((gx ** 2 + gy ** 2).sum(axis=2))
    elev = (255 - L) + 1.5 * grad
    markers = np.zeros(L.shape, np.int32); names = list(cfg["parts"])
    for i, nm in enumerate(names):
        pts = np.array(cfg["parts"][nm][2], np.float32) * S4 + S4 / 2
        for a, b in zip(pts[:-1], pts[1:]) if len(pts) > 1 else []:
            cv2.line(markers, tuple(int(v) for v in a), tuple(int(v) for v in b), i + 1, S4 * 2)
        for p in pts: cv2.circle(markers, tuple(int(v) for v in p), S4 * 2, i + 1, -1)
    markers[~fg] = 0
    ws = segmentation.watershed(elev, markers, mask=fg)
    return ws, names, elev

# ---------------------------------------------------------------- geometry helpers (all in 4x crop px, x right, y down)
def ridge_offset(lab, fg):
    """distance (4x px) from the foreground edge (paper side, d > 9) in to the centre of the dark outline stroke, and the stroke's full width at half depth."""
    dt = cv2.distanceTransform(fg.astype(np.uint8), cv2.DIST_L2, 5); L = lab[..., 0]
    ks = np.arange(0, 24, 0.5); prof = []
    for k in ks:
        m = (dt > k) & (dt <= k + 0.5); prof.append(L[m].mean() if m.any() else 255.0)
    prof = np.array(prof); i = int(np.argmin(prof)); body = np.median(prof[i + 8:i + 24]); half = (body + prof[i]) / 2
    a = i
    while a > 0 and prof[a] < half: a -= 1
    b = i
    while b < len(prof) - 1 and prof[b] < half: b += 1
    return float(ks[i]) + 0.25, float((b - a) * 0.5), dt, float(prof[i])

def uniform(poly, step=1.0):
    p = np.vstack([poly, poly[:1]]); seg = np.hypot(*(p[1:] - p[:-1]).T); s = np.concatenate([[0], np.cumsum(seg)]); n = max(8, int(s[-1] / step))
    t = np.linspace(0, s[-1], n, endpoint=False)
    return np.stack([np.interp(t, s, p[:, 0]), np.interp(t, s, p[:, 1])], 1)

def gsmooth(p, sigma, closed=True):
    from scipy.ndimage import gaussian_filter1d
    mode = "wrap" if closed else "nearest"
    return np.stack([gaussian_filter1d(p[:, 0], sigma, mode=mode), gaussian_filter1d(p[:, 1], sigma, mode=mode)], 1)

def mask_contour(mask, blur=2.0):
    f = cv2.GaussianBlur(mask.astype(np.float32), (0, 0), blur)
    cs = measure.find_contours(np.pad(f, 1), 0.5)
    if not cs: return None
    c = max(cs, key=lambda q: abs(0.5 * np.sum(q[:-1, 0] * q[1:, 1] - q[1:, 0] * q[:-1, 1])))
    return np.stack([c[:, 1] - 1, c[:, 0] - 1], 1)[:-1]   # x, y

def signed_area(p): return 0.5 * np.sum(p[:, 0] * np.roll(p[:, 1], -1) - np.roll(p[:, 0], -1) * p[:, 1])

def corners_of(p, win=7, thr=52):
    """indices of true corners on a uniform 1-px-spaced closed contour: the direction change over +-win samples exceeds thr degrees, local maxima only."""
    n = len(p); a = np.roll(p, -win, 0) - p; b = p - np.roll(p, win, 0)
    ang = np.degrees(np.abs(np.arctan2(a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0], a[:, 0] * b[:, 0] + a[:, 1] * b[:, 1])))
    out = []
    for i in range(n):
        if ang[i] > thr and all(ang[i] >= ang[(i + j) % n] for j in range(-win, win + 1)): out.append(i)
    # merge corners closer than win
    res = []
    for i in out:
        if not res or i - res[-1] > win: res.append(i)
    return res, ang

def fit_closed(raw, N, sigma=6.0, win=10, thr=60):
    """raw contour (closed, any spacing) -> N points, clockwise on screen, starting at the top-most point; corners kept. -> (pts Nx2, corner flags list)"""
    p = uniform(raw, 1.0)
    if signed_area(p) < 0: p = p[::-1]
    cidx, _ = corners_of(gsmooth(p, 2.0), win, thr)
    ps = gsmooth(p, sigma)
    n = len(p)
    if cidx:   # smooth each corner-to-corner run on its own so corners stay sharp
        ps = p.copy()
        for j, c in enumerate(cidx):
            d = cidx[(j + 1) % len(cidx)]; idx = [(c + t) % n for t in range(((d - c) % n or n) + 1)]
            seg = p[idx]
            if len(seg) > 6:
                sm = gsmooth(seg, sigma, closed=False); sm[0] = seg[0]; sm[-1] = seg[-1]; ps[idx] = sm
    # top-most point as the start
    top = int(np.argmin(ps[:, 1] + 1e-4 * ps[:, 0])); ps = np.roll(ps, -top, 0); cidx = sorted([(c - top) % n for c in cidx])
    s = np.concatenate([[0], np.cumsum(np.hypot(*(np.vstack([ps, ps[:1]])[1:] - ps).T))]); total = s[-1]
    anchors = sorted(set([0] + cidx)); flags = {a: (a in cidx) for a in anchors}
    # allocate points to the runs between anchors by length
    runs = [(anchors[i], anchors[(i + 1) % len(anchors)] if i + 1 < len(anchors) else n) for i in range(len(anchors))]
    lens = [s[b] - s[a] if b < n else total - s[a] for a, b in runs]
    free = N - len(anchors); cnt = [max(1, int(round(free * l / total)) + 1) for l in lens]
    while sum(cnt) > N: cnt[int(np.argmax(cnt))] -= 1
    while sum(cnt) < N: cnt[int(np.argmax([l / c for l, c in zip(lens, cnt)]))] += 1
    out, fl = [], []
    pp = np.vstack([ps, ps[:1]]); 
    for (a, b), k in zip(runs, cnt):
        sa = s[a]; sb = s[b] if b < n else total
        for i in range(k):
            t = sa + (sb - sa) * i / k
            out.append([np.interp(t, s, pp[:, 0]), np.interp(t, s, pp[:, 1])]); fl.append(bool(i == 0 and flags[a]))
    return np.array(out), fl

def lab2hex(l):
    rgb = cv2.cvtColor(np.array([[np.clip(l, 0, 255)]], np.uint8), cv2.COLOR_LAB2RGB)[0, 0]
    return "#%02X%02X%02X" % tuple(int(v) for v in rgb)

def largest(mask, opn=2):
    m = morphology.opening(mask, morphology.disk(opn)) if opn else mask
    lb = measure.label(m, connectivity=1)
    if lb.max() == 0: return m
    return lb == (np.argmax(np.bincount(lb.ravel())[1:]) + 1)

def trace_skeleton(sk, minlen):
    """skeleton bool image -> list of ordered pixel paths (x, y), split at junctions."""
    from scipy.ndimage import convolve
    nb = convolve(sk.astype(np.uint8), np.ones((3, 3), np.uint8), mode="constant") - 1
    junc = sk & (nb >= 3)
    seg = sk & ~morphology.dilation(junc, morphology.square(3))
    lb = measure.label(seg, connectivity=2); paths = []
    for i in range(1, lb.max() + 1):
        ys, xs = np.nonzero(lb == i)
        if len(xs) < minlen: continue
        pix = {(x, y) for x, y in zip(xs, ys)}
        def nbs(q): return [(q[0] + dx, q[1] + dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1) if (dx or dy) and (q[0] + dx, q[1] + dy) in pix]
        ends = [q for q in pix if len(nbs(q)) <= 1] or [min(pix)]
        cur = min(ends); path = [cur]; seen = {cur}
        while True:
            nx = [q for q in nbs(cur) if q not in seen]
            if not nx: break
            cur = min(nx, key=lambda q: abs(q[0] - cur[0]) + abs(q[1] - cur[1])); path.append(cur); seen.add(cur)
        if len(path) >= minlen: paths.append(np.array(path, np.float64))
    return paths

def measure_shade(nm, ws, names, core, L, lab, fill_lab, hh):
    """soft shade shapes of one part from the sheet's luminance (SHEET-RIG-PLAN 4, step 2a). The sheet shades very softly (a few L units), so: the visible part (not the
    parts that cover it) -> thin dark lines closed away (grey closing) -> normalised blur (sigma 5 px at 4x, no bleed from outside the part) -> deviation from the part's
    median -> regions darker than -4.2 L (or, on shoes, lighter than +5.5) with a minimum area, each fitted to a smooth 18-point curve. The tone of a shape = the part's fill with its
    mean deviation; 'blur' = the transition width (hh) the shape is drawn with. Eroded 5 px at the part's edge so the outline's own darkening never counts."""
    from scipy.ndimage import grey_closing
    vis = (ws == names.index(nm) + 1) & core
    inn = morphology.erosion(vis, morphology.disk(5))
    if inn.sum() < 600: return []
    Lc = grey_closing(L, footprint=morphology.disk(9)); w = inn.astype(np.float32)
    D = cv2.GaussianBlur(Lc * w, (0, 0), 5) / np.maximum(cv2.GaussianBlur(w, (0, 0), 5), 1e-3)
    ref = float(np.median(D[inn])); dev = D - ref; out = []
    for sign, thr, amin in ((-1, 4.2, 900), (1, 5.5, 700)):
        if sign > 0 and not nm.startswith('shoe'): continue   # a lighter patch only where the sheet has a polish highlight (shoes); elsewhere it is a gap or a nail
        m = (sign * dev > thr) & inn
        m = morphology.opening(m, morphology.disk(4)); lb = measure.label(m, connectivity=1)
        for j in range(1, lb.max() + 1):
            comp = lb == j
            if comp.sum() < amin: continue
            cc = mask_contour(comp, 3.0)
            if cc is None: continue
            spts, sfl = fit_closed(cc, 18, sigma=4.0, thr=999)
            tone = fill_lab.copy(); tone[0] = np.clip(tone[0] + float(dev[comp].mean()), 0, 255)
            out.append({"pts": np.round(hh(spts), 4).tolist(), "corners": [False] * len(sfl), "col": lab2hex(tone), "blur": round(5 * abs(float(hh(np.array([0.0, 1.0]))[1] - hh(np.array([0.0, 0.0]))[1])), 4), "dl": round(float(dev[comp].mean()), 1)})
    return out


def measure_view(cfg, name, debug=None):
    c, c4, lab = load(cfg); fg, paper, d = foreground(lab, cfg)
    r, lw4, dt, minL = ridge_offset(lab, fg)
    ws, names, elev = watershed_parts(lab, fg, cfg)
    core = dt > r
    L = lab[..., 0]
    M = {}
    for i, nm in enumerate(names):
        m = largest((ws == i + 1) & core, 2)
        M[nm] = morphology.closing(m, morphology.disk(2)) & core
    # ears: the head mask opened with a disk wider than an ear takes them off; they become their own small shapes behind the head
    hd0 = M["head"]; ears = {}; hy0 = np.nonzero(hd0)[0]; crown0, chin0 = hy0.min(), hy0.max(); rows = np.arange(crown0 + 4, chin0 - 4); hd1 = np.zeros_like(hd0)
    ext = {sd: np.array([(np.nonzero(hd0[rr])[0].max() if sd > 0 else np.nonzero(hd0[rr])[0].min()) for rr in rows], float) for sd in (-1, 1)}
    fit = {}
    for sd in (-1, 1):   # the cranium-jaw edge as a smooth polynomial of the row, fitted without the ear band, then everything beyond it is the ear
        frac = (rows - crown0) / float(chin0 - crown0); use = (frac < 0.40) | (frac > 0.86)
        for _ in range(4):
            k_ = np.polyfit(rows[use], ext[sd][use], 5); use = use | (np.abs(np.polyval(k_, rows) - ext[sd]) < 2.5 * S4 / 4 * 1.0) & ((frac < 0.40) | (frac > 0.86))
        fit[sd] = np.polyval(k_, rows)
    for i_, rw in enumerate(rows):
        xs_ = np.nonzero(hd0[rw])[0]; hd1[rw, max(xs_.min(), int(round(fit[-1][i_]))):min(xs_.max(), int(round(fit[1][i_]))) + 1] = True
    hd1[:crown0 + 4] = hd0[:crown0 + 4]; hd1[chin0 - 4:] = hd0[chin0 - 4:]
    lb_ = measure.label(hd0 & ~morphology.opening(hd1, morphology.disk(3)), connectivity=1)
    for j in sorted(range(1, lb_.max() + 1), key=lambda j: -(lb_ == j).sum())[:2]:
        e_ = lb_ == j; ex = np.nonzero(e_)[1].mean(); ears["earL" if ex > np.nonzero(hd1)[1].mean() else "earR"] = morphology.dilation(e_, morphology.disk(9)) & hd0 | e_
    M["head"] = hd1
    ys, xs = np.nonzero(M["head"]); crown, chin = ys.min(), ys.max(); hh4 = float(chin - crown)
    ysh = np.concatenate([np.nonzero(M[s])[0] for s in ("shoeL", "shoeR")]); sole = float(ysh.max())
    # ---- hidden extensions (parts the sheet covers up: the neck under the chin and the shirt, the trouser tops under the jacket skirt)
    ny, nx = np.nonzero(M["neck"]); top = ny.min(); bot = ny.max(); wd = lambda y0, y1: (nx[(ny >= y0) & (ny <= y1)].min(), nx[(ny >= y0) & (ny <= y1)].max())
    wide = [y_ for y_ in range(top, bot) if (ny == y_).sum() > 30]; top = wide[0]   # first row where the neck is a body, not a hair-thin sliver at the jaw
    dip = int(top + 0.16 * hh4); a = max(wd(y_, y_)[0] for y_ in range(top, dip, 3)); b = min(wd(y_, y_)[1] for y_ in range(top, dip, 3))   # the jaw dips at the centre: the rect covers that dip, as wide as the neck is narrowest there
    M["neck"][int(top - 0.3 * hh4):dip, int(a):int(b) + 1] = True
    a, b = wd(top, bot); cxn = (a + b) // 2; wn = (b - a) // 3
    yt = int(bot - 0.1 * hh4); xt = np.nonzero(M["neck"][yt])[0]; tri = np.zeros(M["neck"].shape, np.uint8)   # the skin shows in the shirt's V opening down to its apex (VAPEX): a triangle from the neck's width above the collar points
    cv2.fillPoly(tri, [np.array([[xt.min() - 1, yt], [xt.max() + 1, yt], [cxn, int(cfg["vapex"][1] * S4)]], np.int32)], 1); M["neck"] |= tri.astype(bool); M["shirt"] &= ~tri.astype(bool)
    jk = M["jacketL"] | M["jacketR"]; jy = np.nonzero(jk)[0]; hem = jy.max()
    tR, tL = M["trouserR"], M["trouserL"]; wtop = np.nonzero(tR | tL)[0].min()
    yref = int(hem + 14); xr = np.nonzero(tR[yref])[0]; xl = np.nonzero(tL[yref])[0]
    rows = [y for y in range(wtop, wtop + 120) if tR[y].any() and tL[y].any()]
    cx = float(np.median([(np.nonzero(tR[y])[0].max() + np.nonzero(tL[y])[0].min()) / 2 for y in rows[:30]]))
    box = np.zeros_like(jk); box[wtop:yref, int(xr.min()) + 3:int(xl.max()) - 2] = True
    cols = np.arange(jk.shape[1])[None, :]
    M["trouserR"] = largest(tR | (box & jk & (cols <= cx)), 2); M["trouserL"] = largest(tL | (box & jk & (cols > cx)), 2)
    # the hands cover the outer trouser edge in the sheet: fill that bite (the hidden edge continues the line fitted to the leg below the hand)
    hy_ = np.concatenate([np.nonzero(M["hand" + q])[0] for q in "LR"]); y0_, y1_ = int(yref), int(hy_.max()) + 95
    for nm_, edge_, sg_ in (("trouserR", np.min, -1), ("trouserL", np.max, 1)):
        yy_ = np.arange(y1_ + 10, y1_ + 260, 6); xx_ = np.array([edge_(np.nonzero(M[nm_][y_])[0]) for y_ in yy_]); kf = np.polyfit(yy_, xx_, 1)
        for y_ in range(y0_, y1_):
            xs_ = np.nonzero(M[nm_][y_])[0]; xe = int(round(np.polyval(kf, y_)))
            if len(xs_): (M[nm_].__setitem__((y_, slice(xe, int(xs_.min()))), True) if sg_ < 0 else M[nm_].__setitem__((y_, slice(int(xs_.max()), xe + 1)), True))
    for nm_ in ("trouserR", "trouserL"): M[nm_] = morphology.closing(M[nm_], morphology.disk(16)) & ~(M["shoeR"] | M["shoeL"])
    # ---- contours
    parts = {}; contours = {}
    px = lambda p: p
    for nm in names:
        z, N, _ = cfg["parts"][nm]
        cont = mask_contour(M[nm], 2.0)
        sg, th = SMOOTH.get(nm, (6.0, 60))
        pts, fl = fit_closed(cont, N, sigma=sg, thr=th)
        contours[nm] = (pts, fl)
    for en, em in ears.items():
        cc = mask_contour(em, 2.0); ep, efl = fit_closed(cc, 28, sigma=5.0, thr=999); contours[en] = (ep, efl); M[en] = em
    # origin: floor point under the crotch = the centre line between the legs; the crotch is the top of the gap between the legs
    cy = None
    for y in range(int(hem) + 4, int(sole)):
        row = ~core[y, int(cx) - 14:int(cx) + 15]
        if row.any(): cy = y; break
    # hh conversion
    # the sheet's figure is not quite symmetric: the body centre line = the middle of the two sleeves' outer edges (not of the crotch seam)
    cxo = float((np.nonzero(M["sleeveR"])[1].min() + np.nonzero(M["sleeveL"])[1].max()) / 2)
    def hh(p):
        q = np.asarray(p, float); return np.stack([(q[..., 0] - cxo) / hh4, (sole - q[..., 1]) / hh4], -1)
    # ---- colours + shade
    out = {"sheet": os.path.basename(SHEET), "view": cfg["view"], "hh_px": hh4 / S4, "scale": S4, "paper": lab2hex(paper),
           "line": {}, "parts": {}, "lines": [], "landmarks": {}}
    inner_w = []
    Lb = cv2.GaussianBlur(L, (0, 0), 7); linepx = (Lb - L) > 14
    for nm in names:
        z, N, _ = cfg["parts"][nm]; m = M[nm]
        inside = morphology.erosion(m, morphology.disk(9)) & ~linepx
        if inside.sum() < 80: inside = m & ~linepx
        Lsm = cv2.GaussianBlur(L, (0, 0), 2.5)
        v = Lsm[inside]; c0, c1 = np.percentile(v, 20), np.percentile(v, 80)
        for _ in range(15):
            lb_ = np.abs(v - c0) > np.abs(v - c1)
            if (~lb_).any(): c0 = v[~lb_].mean()
            if lb_.any(): c1 = v[lb_].mean()
        dark = np.zeros(L.shape, bool); dark[inside] = ~lb_; lite = np.zeros(L.shape, bool); lite[inside] = lb_
        nd, nl = dark.sum(), lite.sum()
        labm = lambda mk: lab[mk].mean(0)
        if nd >= nl: fill, other = labm(dark), None      # the big tone is the dark one: a lighter patch is a highlight (not drawn)
        else: fill, other = labm(lite), (labm(dark) if nd > 0.06 * len(v) and c1 - c0 > 7 else None)
        if os.environ.get('SM_DBG'): print(nm, 'dark', round(float(c0)), 'lite', round(float(c1)), nd, nl)
        pts, fl = contours[nm]
        shade = measure_shade(nm, ws, names, core, L, lab, fill, hh)
        out["parts"][nm] = {"z": z, "n": N, "fill": lab2hex(fill), "pts": np.round(hh(pts), 4).tolist(), "corners": fl, "shade": shade}
    for en in ears:   # ears: the head's skin tone, drawn just behind the head (z 9.5), no shade
        out["parts"][en] = {"z": 9.5, "n": 28, "fill": out["parts"]["head"]["fill"], "pts": np.round(hh(contours[en][0]), 4).tolist(), "corners": [False] * 28, "shade": []}
    # ---- inner lines: dark ridges well inside a part (outlines and part seams are the part contours)
    from skimage.feature import hessian_matrix, hessian_matrix_eigvals
    Ls = cv2.GaussianBlur(L, (0, 0), 1.0)
    Hm = hessian_matrix(Ls, sigma=2.4, order="rc", use_gaussian_derivatives=True); ev = hessian_matrix_eigvals(Hm)[0]
    bg = cv2.GaussianBlur(L, (0, 0), 7)
    allm = np.zeros(L.shape, np.int32)
    for i, nm in enumerate(names): allm[M[nm]] = i + 1
    bnd = segmentation.find_boundaries(allm, mode="thick") | ~core
    far = cv2.distanceTransform((~bnd).astype(np.uint8), cv2.DIST_L2, 5) > 8
    rid = (ev > 0.8) & (bg - Ls > 5) & far & (allm > 0)
    sk = morphology.skeletonize(morphology.closing(rid, morphology.disk(2)))
    for pth in trace_skeleton(sk, 22):
        pu = uniform(gsmooth(pth, 3.0, closed=False), 1.0) if False else pth
        sm = gsmooth(pth, 6.0, closed=False)
        dd = np.diff(sm, axis=0); an = np.unwrap(np.arctan2(dd[:, 1], dd[:, 0]))
        if len(sm) < 30 or abs(an[-1] - an[0]) > np.radians(110) or np.abs(np.diff(an)).sum() > np.radians(160): continue
        nn = max(3, int(len(sm) / 12)); idx = np.linspace(0, len(sm) - 1, nn)
        q = np.stack([np.interp(idx, np.arange(len(sm)), sm[:, 0]), np.interp(idx, np.arange(len(sm)), sm[:, 1])], 1)
        mid = q[len(q) // 2]; owner = names[allm[int(mid[1]), int(mid[0])] - 1]
        if owner == 'head': continue   # the base head has no face lines here (identity layer)
        out["lines"].append({"part": owner, "pts": np.round(hh(q), 4).tolist()})
        inner_w.append(1.0)
    # ---- curate the inner lines (hand-set: WHICH lines the sheet has; measured: where they run)
    # drop the armhole slits and the crotch fragment (outlines of parts, not lines); add what the ridge detector missed, from a looser ridge map inside small windows
    def lpx(q): return np.array(q, float)
    def mid_(l): return hh(np.array(l)).tolist()
    keep = []
    for l in out["lines"]:
        pp = np.array(l["pts"]) * [hh4, -hh4] + [cxo, sole]      # back to 4x px
        c = pp.mean(0)
        if l["part"].startswith("jacket") and (abs(c[0] - 138) < 12 or abs(c[0] - 383) < 12) and 490 < c[1] < 580 and len(pp) <= 6 and abs(pp[0, 0] - pp[-1, 0]) < 10: continue   # armhole slits
        if l["part"].startswith("trouser") and len(pp) <= 5 and c[1] < 830: continue   # crotch fragment
        keep.append(l)
    out["lines"] = keep
    rid2 = (ev > 0.35) & (bg - Ls > 2.5) & (allm > 0)
    def window_pixels(x0, x1, y0, y1, part, ridge=None):
        w = np.zeros(L.shape, bool); w[y0:y1, x0:x1] = True
        r = (rid2 if ridge is None else ridge) & w & (allm == names.index(part) + 1) & (cv2.distanceTransform((~bnd).astype(np.uint8), cv2.DIST_L2, 5) > 4)
        ys_, xs_ = np.nonzero(r); return np.stack([xs_, ys_], 1).astype(np.float32)
    mirror = lambda q: np.stack([2 * cxo - q[:, 0], q[:, 1]], 1)
    have = {(l["part"], len(l["pts"])) for l in out["lines"]}
    # pocket flaps: closed 4-corner shapes from the ridge pixels in a window (min-area rectangle)
    fl_ = {}
    for part, (x0, x1) in (("jacketR", (128, 180)), ("jacketL", (345, 398))):
        q = window_pixels(x0, x1, 566, 616, part)
        fl_[part] = cv2.boxPoints(cv2.minAreaRect(q)) if len(q) > 60 else None
    if fl_["jacketR"] is None and fl_["jacketL"] is not None: fl_["jacketR"] = mirror(fl_["jacketL"])
    if fl_["jacketL"] is None and fl_["jacketR"] is not None: fl_["jacketL"] = mirror(fl_["jacketR"])
    out["lines"] = [l for l in out["lines"] if not (l["part"].startswith("jacket") and 560 < ((np.array(l["pts"]) * [hh4, -hh4] + [cxo, sole])[:, 1].mean()) < 612 and len(l["pts"]) <= 4)]   # the open flap fragments go
    for part, box in fl_.items():
        if box is None: continue
        box = box[np.argsort(np.arctan2(box[:, 1] - box[:, 1].mean(), box[:, 0] - box[:, 0].mean()))]   # clockwise on screen
        out["lines"].append({"part": part, "closed": True, "corners": [True] * 4, "pts": np.round(hh(box), 4).tolist()})
    # lapel: the second lapel's notch + fold line when only one side was found (the sheet's figure is symmetric)
    for l in list(out["lines"]):
        if l["part"] == "jacketR" and len(l["pts"]) in (4, 16) and ("jacketL", len(l["pts"])) not in have:
            m_ = mirror(np.array(l["pts"]) * [hh4, -hh4] + [cxo, sole]); out["lines"].append({"part": "jacketL", "pts": np.round(hh(m_), 4).tolist()})
    # the waistband line across the jacket opening (a ridge below the band's top edge), split at the centre seam
    q = window_pixels(232, 298, 566, 600, "trouserR") ; q = np.vstack([q, window_pixels(232, 298, 566, 600, "trouserL")])
    if len(q) > 40:
        k_ = np.polyfit(q[:, 0], q[:, 1], 1); xa, xb = float(q[:, 0].min()), float(q[:, 0].max())
        for part, (u0, u1) in (("trouserR", (xa, cxo)), ("trouserL", (cxo, xb))):
            out["lines"].append({"part": part, "pts": np.round(hh(np.array([[u, np.polyval(k_, u)] for u in np.linspace(u0, u1, 4)])), 4).tolist()})
    # trouser creases: the straight-ish ridge down each leg, full length (the sheet's crease runs from under the jacket to the hem)
    cr = {}
    for part, (x0, x1) in (("trouserR", (165, 205)), ("trouserL", (320, 365))):
        q = window_pixels(x0, x1, 760, 1230, part)
        if len(q) > 200: k_ = np.polyfit(q[:, 1], q[:, 0], 1); cr[part] = np.array([[np.polyval(k_, y_), y_] for y_ in np.linspace(772, 1226, 6)])
    if "trouserR" not in cr and "trouserL" in cr: cr["trouserR"] = mirror(cr["trouserL"])
    if "trouserL" not in cr and "trouserR" in cr: cr["trouserL"] = mirror(cr["trouserR"])
    out["lines"] = [l for l in out["lines"] if not (l["part"].startswith("trouser") and len(l["pts"]) >= 10)]
    for part, q in cr.items(): out["lines"].append({"part": part, "pts": np.round(hh(q), 4).tolist()})
    print("lines:", [(l["part"], len(l["pts"]), bool(l.get("closed"))) for l in out["lines"]])
    # ---- line style: colour = the darkest stroke centre colour, widths from the sheet (full width at half depth)
    lc = lab[(dt > r - 1) & (dt < r + 1) & fg]; lcol = lab2hex(np.median(lc, 0))
    out["line"] = {"col": lcol, "outer": round(lw4 / hh4, 4), "ridge_px": round(r / S4, 2)}
    out["landmarks"] = {"crown": round(float(hh([cx, crown])[1]), 4), "chin": round(float(hh([cx, chin])[1]), 4), "crotch": round(float(hh([cx, cy])[1]), 4) if cy else None, "x0_px": float(cxo), "sole_px": sole, "hh4": hh4}
    out["_M"] = M; out["_cxo"] = cxo; out["_core"] = core; out["_hem"] = hem; out["_cx"] = cx; out["_sole"] = sole; out["_hh4"] = hh4; out["_c4"] = c4; out["_hh"] = hh; out["_names"] = names; out["_ws"] = ws
    return out

def fit_prop(o):
    """the kit prop set so the rest joints sit on this view's landmarks (hh, origin under the crotch centre line, +y up). Also the rest pose (wrist / elbow / ankle targets)."""
    M, hh = o["_M"], o["_hh"]; hh4 = o["_hh4"]; cx, sole = o["_cxo"], o["_sole"]
    def rows(m, y0, y1, step=0.1):   # centre line of a mask: (y hh, centre x hh, width hh) per row band between heights y0..y1 (hh)
        res = []
        for y in np.arange(y0, y1, step):
            r = int(round(sole - y * hh4)); xs = np.nonzero(m[r])[0]
            if len(xs): res.append((y, (xs.min() + xs.max()) / 2, xs.max() - xs.min()))
        a = np.array(res); return np.stack([(a[:, 1] - cx) / hh4, a[:, 0], a[:, 2] / hh4], 1)   # x, y, w
    P = {}; R = {}
    ycorner = {}
    for S, sd in (("L", 1), ("R", -1)):
        sl = M["sleeve" + S]; ys, xs = np.nonzero(sl); i = np.argmin(ys); ycorner[S] = (sole - ys.min()) / hh4
    cuffc = {S: hh(np.array(np.nonzero(M["cuff" + S])).mean(1)[::-1]) for S in "LR"}
    handtip = {S: (sole - np.nonzero(M["hand" + S])[0].max()) / hh4 for S in "LR"}
    sj = {}
    for S in "LR":
        ax = rows(M["sleeve" + S], cuffc[S][1] + 0.5, ycorner[S] - 0.6)       # sleeve centre between cuff and the cap
        k = np.polyfit(ax[:, 1], ax[:, 0], 1)                                  # x = k0 y + k1
        ys_ = ycorner[S] - 0.17; sj[S] = (float(np.polyval(k, ys_)), float(ys_)); R["armW_" + S] = float(np.median(ax[:, 2]))
    ssw = (abs(sj["L"][0]) + abs(sj["R"][0])) / 2; shy = (sj["L"][1] + sj["R"][1]) / 2
    arm = float(np.mean([np.hypot(sj[S][0] - cuffc[S][0], sj[S][1] - cuffc[S][1]) for S in "LR"])) / 0.985
    # elbow: where the sleeve centre line bends (intersection of the fits to its upper and lower half), clamped to 0.45-0.6 of the arm
    er = []
    for S in "LR":
        ax = rows(M["sleeve" + S], cuffc[S][1] + 0.25, sj[S][1] - 0.3, 0.05); m_ = len(ax) // 2
        k1 = np.polyfit(ax[m_:, 1], ax[m_:, 0], 1); k2 = np.polyfit(ax[:m_, 1], ax[:m_, 0], 1)
        ye = (k2[1] - k1[1]) / (k1[0] - k2[0]) if abs(k1[0] - k2[0]) > 1e-4 else None
        q_ = (sj[S][1] - ye) / (sj[S][1] - cuffc[S][1]) if ye else 0.538; er.append(q_ if 0.45 <= q_ <= 0.6 else 0.538)
    ratio = float(np.mean(er))
    ua = arm * ratio; fa = arm - ua
    crotch = o["landmarks"]["crotch"]; hip = crotch + 0.32
    hemy = {}
    for S in "LR":
        tm = M["trouser" + S]; sh = M["shoe" + S]
        hemy[S] = (sole - np.nonzero(sh)[0].min()) / hh4        # the shoe's top = where the trouser hem meets it
    ankle = float(np.mean(list(hemy.values()))) - 0.1
    legax = {S: rows(M["trouser" + S], 0.7, crotch - 0.15) for S in "LR"}
    hx = []; lw_ = []
    for S in "LR":
        k = np.polyfit(legax[S][:, 1], legax[S][:, 0], 1); hx.append(abs(float(np.polyval(k, hip)))); lw_.append(float(np.median(legax[S][:, 2])))
    nr = rows(M["neck"], o["landmarks"]["chin"] - 0.55, o["landmarks"]["chin"] - 0.2, 0.05)
    fl = [float(np.hypot(*(np.array([cx, sole]) * 0 + 0))) for _ in range(0)]
    ank_x = {S: float(np.polyval(np.polyfit(legax[S][:, 1], legax[S][:, 0], 1), ankle)) for S in "LR"}
    ratio_leg = (3.9 - 2.05) / (3.9 - 0.3)    # the designer's thigh share of hip -> ankle (DESIGN-TALKER 1)
    knee = ankle + (hip - ankle) * (1 - ratio_leg)
    H = o["landmarks"]["crown"]
    P = dict(H=round(H, 3), hip=round(hip, 3), knee=round(knee, 3), ankle=round(ankle, 3), shoulder=round(shy, 3), neck=round(o["landmarks"]["chin"] - 0.2, 3), head=round(H - 0.5, 3),
             sw=round(ssw, 3), hw=round(float(np.mean(hx)), 3), ua=round(ua, 3), fa=round(fa, 3), hand=round(float(np.mean([cuffc[S][1] - handtip[S] for S in "LR"])), 3), foot=1.0, hunch=0,
             armW=round(float(np.mean([R["armW_L"], R["armW_R"]])) * 0.8, 3), legW=round(float(np.mean(lw_)) * 0.93, 3), neckW=round(float(np.median(nr[:, 2])), 3), torsoDepth=0.5)
    rest = dict(hands={S: {"at": [round(float(cuffc[S][0]), 3), round(float(cuffc[S][1]), 3), 0.0]} for S in "LR"}, ankleX={S: round(ank_x[S], 3) for S in "LR"},
                shoulderJ={S: [round(sj[S][0], 3), round(sj[S][1], 3)] for S in "LR"}, elbowRatio=round(ratio, 3), hemY={S: round(float(hemy[S]), 3) for S in "LR"})
    return P, rest

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--cfg", default="lean-front"); ap.add_argument("--out", default=os.path.join(ROOT, "tools/svg2d/lib/crime/cast/sheets/lean.json")); ap.add_argument("--debug", default=None); ap.add_argument("--compare", default=None)
    a = ap.parse_args()
    if a.compare: compare(a.compare, a.cfg); return
    cfg = CFG[a.cfg]; o = measure_view(cfg, a.cfg.split("-")[0])
    prop, rest = fit_prop(o)
    view = {k: v for k, v in o.items() if not k.startswith("_")}; view["rest"] = rest
    doc = json.load(open(a.out)) if os.path.exists(a.out) else {}
    doc.update({"name": a.cfg.split("-")[0], "units": "head heights, origin = floor under the crotch centre line, +y up", "prop": prop})
    doc.setdefault("views", {})[cfg["view"]] = {k: v for k, v in view.items() if k not in ("sheet", "view")}
    doc["sheet"] = view["sheet"]
    json.dump(doc, open(a.out, "w"), separators=(",", ":")); print("wrote", a.out, os.path.getsize(a.out), "bytes"); print("prop", prop); print("rest", rest)
    if a.debug: debug_png(o, a.debug)

def debug_png(o, path):
    c4 = o["_c4"].copy(); cx, sole, hh4 = o["_cxo"], o["_sole"], o["_hh4"]
    px = lambda p: (lambda q: np.stack([q[:, 0] * hh4 + cx, sole - q[:, 1] * hh4], 1))(np.array(p))
    ov = np.zeros_like(c4)
    for nm, v in o["parts"].items(): ov[o["_M"][nm]] = (np.array([(hash(nm) * 37) % 200 + 40, (hash(nm) * 91) % 200 + 40, (hash(nm) * 17) % 200 + 40]))
    c4 = cv2.addWeighted(c4, 0.7, ov, 0.3, 0)
    for nm, v in o["parts"].items():
        pp = px(v["pts"]).astype(np.int32); cv2.polylines(c4, [pp.reshape(-1, 1, 2)], True, (0, 190, 0), 1)
        for s in v["shade"]: cv2.polylines(c4, [px(s["pts"]).astype(np.int32).reshape(-1, 1, 2)], True, (255, 120, 0), 1)
        for p, f in zip(pp, v["corners"]):
            if f: cv2.circle(c4, tuple(int(q) for q in p), 3, (0, 0, 255), -1)
    for l in o["lines"]: cv2.polylines(c4, [px(l["pts"]).astype(np.int32).reshape(-1, 1, 2)], False, (0, 0, 255), 2)
    cv2.imwrite(path, c4)


def compare(png, cfg_name="lean-front"):
    """outline error: the rig's neutral silhouette (black on white, 4x crop scale) against the sheet's stroke-centre figure mask. Distances between the two boundaries, % of the figure height."""
    cfg = CFG[cfg_name]; o = measure_view(cfg, "lean"); M = o["_M"]
    ref = morphology.remove_small_holes(o["_core"], 400)   # the sheet's figure at the stroke centre, holes (slits between parts) filled
    img = cv2.imread(png, cv2.IMREAD_GRAYSCALE); rig = morphology.remove_small_holes(img < 128, 400)
    H = int(o["_sole"] - np.nonzero(M["head"])[0].min())
    def edge(m): return segmentation.find_boundaries(m, mode="inner")
    er, eg = edge(ref), edge(rig)
    d_ref = cv2.distanceTransform((~er).astype(np.uint8), cv2.DIST_L2, 5); d_rig = cv2.distanceTransform((~eg).astype(np.uint8), cv2.DIST_L2, 5)
    a = d_ref[eg] / H * 100; b = d_rig[er] / H * 100; allv = np.concatenate([a, b])
    print("outline error vs sheet (%% of figure height %d px): max %.2f  mean %.2f  p99 %.2f  (rig->sheet max %.2f mean %.2f; sheet->rig max %.2f mean %.2f)" % (H, allv.max(), allv.mean(), np.percentile(allv, 99), a.max(), a.mean(), b.max(), b.mean()))
    ys, xs = np.nonzero(eg & (d_ref > 0.015 * H)); 
    if len(ys): print("  worst spots (x,y in 4x crop px):", [(int(x), int(y), round(float(d_ref[y, x] / H * 100), 2)) for x, y in list(zip(xs, ys))[:: max(1, len(ys) // 8)]])
    return allv

if __name__ == "__main__":
    import warnings; warnings.filterwarnings("ignore"); main()
