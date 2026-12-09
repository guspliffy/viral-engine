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


# ---- the other three views (SHEET-RIG-PLAN step 2b): same part names and point counts as the front; hidden parts = a collapsed placeholder.
# parts: name -> (draw z, None, [seed polylines in crop px]);  hidden: name -> z;  barriers: polylines drawn as walls in the watershed (skin/skin joins that have no line on the sheet)
CFG["lean-3q"] = dict(view="threeQuarter", yaw_hint=None, box=(597, 266, 730, 610), shadow_y=300, vapex=None, ears=(), flip=False, ear_at={"earR": (53, 36), "earL": (84, 36)},
  parts={
   "shoeR": (0, None, [[45, 328], [60, 330]]), "shoeL": (0, None, [[85, 326], [100, 330]]),
   "trouserR": (1, None, [[45, 215], [44, 270], [52, 300]]), "trouserL": (2, None, [[86, 200], [80, 270], [84, 300], [84, 148]]),
   "handR": (9, None, [[35, 190], [38, 198]]), "handL": (9, None, [[100, 190], [100, 196]]),
   "cuffR": (8, None, [[28, 176], [36, 176]]), "cuffL": (8, None, [[102, 176], [106, 175]]),
   "neck": (4, None, [[70, 56], [70, 64]]),
   "shirt": (5, None, [[78, 110], [82, 130], [58, 66], [88, 76]]),
   "jacketR": (6, None, [[56, 120], [52, 140], [50, 100], [48, 85]]), "jacketR#b": (6, None, [[58, 80], [63, 90], [67, 102], [71, 116], [74, 128]]), "jacketR#c": (6, None, [[48, 168], [66, 172]]), "jacketL": (6, None, [[88, 120], [88, 150], [86, 80]]),
   "sleeveR": (7, None, [[30, 110], [30, 150], [34, 95]]), "sleeveL": (5.5, None, [[100, 100], [102, 130], [100, 160]]),
   "head": (10, None, [[68, 28], [70, 40]]),
  }, hidden={"earL": 9.5, "earR": 9.5}, barriers=[])

CFG["lean-profile"] = dict(view="profile", box=(872, 266, 996, 610), shadow_y=300, vapex=None, ears=(), flip=False, ear_at={"earR": (55, 37), "earL": (55, 37)},
  parts={
   "shoeR": (0, None, [[50, 325], [75, 328]]), "shoeL": (-1, None, [[86, 326]]),
   "trouserR": (1, None, [[45, 230], [50, 280], [60, 200], [70, 300]]),
   "handR": (9, None, [[58, 190], [58, 198]]), "cuffR": (8, None, [[52, 175], [62, 175]]),
   "neck": (4, None, [[56, 52], [58, 60]]),
   "shirt": (5, None, [[55, 64], [66, 70], [74, 80]]),
   "jacketR": (6, None, [[72, 110], [74, 130], [72, 150]]), "jacketR#b": (6, None, [[33, 165]]), "jacketR#c": (6, None, [[75, 165]]),
   "sleeveR": (7, None, [[48, 110], [50, 140], [45, 160], [50, 85]]),
   "head": (10, None, [[62, 25], [65, 38]]),
  }, hidden={"trouserL": 2, "handL": 9, "cuffL": 8, "jacketL": 6, "sleeveL": 5.5, "earL": 9.5, "earR": 9.5}, barriers=[[[48, 47], [58, 52], [67, 57]]])
CFG["lean-back"] = dict(view="back", box=(1137, 266, 1270, 610), shadow_y=300, vapex=None, ears=(), flip=True, ear_at={"earL": (48, 38), "earR": (84, 38)},
  parts={
   "shoeL": (0, None, [[40, 328], [48, 326]]), "shoeR": (0, None, [[85, 328], [92, 326]]),
   "trouserL": (1, None, [[45, 220], [45, 280], [45, 310], [45, 190]]), "trouserR": (1, None, [[85, 220], [85, 280], [85, 310], [85, 190]]),
   "handL": (9, None, [[22, 190], [23, 198]]), "handR": (9, None, [[108, 190], [107, 198]]),
   "cuffL": (8, None, [[15, 176], [25, 176]]), "cuffR": (8, None, [[100, 176], [112, 176]]),
   "neck": (4, None, [[65, 50], [65, 56]]), "shirt": (5, None, [[60, 58.5], [70, 58.5]]),
   "jacketL": (6, None, [[55, 100], [52, 140], [55, 170]]), "jacketR": (6, None, [[75, 100], [78, 140], [75, 170]]),
   "sleeveL": (7, None, [[17, 100], [18, 125], [14, 150]]), "sleeveR": (7, None, [[113, 100], [112, 125], [116, 150]]),
   "head": (10, None, [[65, 25], [65, 35]]),
  }, hidden={"earL": 9.5, "earR": 9.5}, barriers=[[[47, 46], [65, 50], [83, 46]], [[65, 56], [65, 180]]])

# ---- the COMPACT ADULT row (second row of the sheet, y ~648-978): cream shirt with long sleeves + cuffs, taupe knitted vest (V neck, ribbed hem), high-waisted pleated trousers, brown shoes.
# Roles shared with lean keep lean's names (head neck ears shirt sleeveL/R cuffL/R handL/R trouserL/R shoeL/R); new parts: vest (takes the jacket's role), waistband. Seeds are CROP px of each view's box.
CFG["compact-front"] = dict(fig="compact", view="front", box=(327, 648, 466, 978), shadow_y=290, vapex=(70.0, 73.0),   # apex of the skin V in the open collar (cream shirt shows below it, down to the vest's V)
  parts={
   "shoeR":    (0, 44, [[38, 311], [48, 311]]),  "shoeL":    (0, 44, [[88, 311], [100, 311]]),
   "trouserR": (1, 80, [[38, 210], [62, 210], [62, 280], [38, 280], [38, 210]]), "trouserL": (1, 80, [[101, 210], [77, 210], [77, 280], [101, 280], [101, 210]]),
   "waistband": (3, 24, [[50, 138], [90, 138]]),
   "handR":    (9, 52, [[27, 180], [28, 188]]),  "handL":    (9, 52, [[112, 180], [111, 188]]),
   "cuffR":    (8, 16, [[24, 155], [32, 155]]),  "cuffL":    (8, 16, [[108, 155], [116, 155]]),
   "neck":     (4, 24, [[68, 53], [68, 57]]),
   "shirt":    (5, 56, [[58, 63], [64, 68], [69, 80], [75, 68], [81, 63]]),
   "vest":     (6, 90, [[52, 110], [88, 110], [70, 125]]),
   "sleeveR":  (7, 60, [[33, 78], [31, 110], [28, 140]]), "sleeveL":  (7, 60, [[106, 78], [108, 110], [111, 140]]),
   "head":     (10, 96, [[69, 25], [69, 36]]),
  }, barriers=[[[36, 141.2], [104, 141.2]]])   # the wall under the waistband strip (no line there on the sheet: the pleat lines would carry the flood down)
CFG["compact-3q"] = dict(fig="compact", view="threeQuarter", ylow={"trouserR": 1.15}, box=(594, 648, 732, 978), shadow_y=290, vapex=None, ears=(), flip=False, ear_at={"earR": (54, 36), "earL": (86, 36)},
  parts={
   "shoeR": (0, None, [[45, 312], [56, 310]]), "shoeL": (0, None, [[85, 312], [100, 312]]),
   "trouserR": (1, None, [[45, 230], [44, 270], [46, 292]]), "trouserL": (2, None, [[82, 230], [82, 270], [85, 290], [84, 160]]),
   "waistband": (3, None, [[60, 138], [90, 138]]),
   "handR": (9, None, [[44, 180], [45, 190]]), "handL": (9, None, [[105, 180], [105, 188]]),
   "cuffR": (8, None, [[30, 156], [40, 156]]), "cuffL": (8, None, [[104, 155], [114, 155]]),
   "neck": (4, None, [[72, 51], [72, 55]]),
   "shirt": (5, None, [[66, 63], [78, 72], [82, 78], [86, 70]]),
   "vest": (6, None, [[60, 105], [85, 105], [72, 125]]),
   "sleeveR": (7, None, [[38, 85], [36, 115], [34, 145]]), "sleeveL": (5.5, None, [[105, 95], [107, 125], [110, 150]]),
   "head": (10, None, [[68, 25], [72, 36]]),
  }, hidden={"earL": 9.5, "earR": 9.5}, barriers=[[[47, 141], [96, 141]]])
CFG["compact-profile"] = dict(fig="compact", view="profile", box=(869, 648, 998, 978), shadow_y=290, vapex=None, ears=(), flip=False, ear_at={"earR": (58, 35), "earL": (58, 35)},
  parts={
   "shoeR": (0, None, [[55, 310], [80, 314]]),
   "trouserR": (1, None, [[55, 240], [55, 280], [60, 200]]), "trouserR#b": (1, None, [[38, 152]]), "trouserR#c": (1, None, [[78, 155]]),
   "waistband": (3, None, [[78, 137]]), "waistband#b": (3, None, [[43, 136.5]]),
   "handR": (9, None, [[62, 180], [62, 190]]), "cuffR": (8, None, [[52, 158], [64, 158]]),
   "neck": (4, None, [[62, 50], [64, 55]]),
   "shirt": (5, None, [[52, 62], [66, 62], [75, 70]]),
   "vest": (6, None, [[75, 100], [76, 120]]), "vest#b": (6, None, [[44, 100], [44, 120]]),
   "sleeveR": (7, None, [[58, 85], [57, 120], [55, 145]]),
   "head": (10, None, [[62, 25], [64, 38]]),
  }, hidden={"shoeL": -1, "trouserL": 2, "handL": 9, "cuffL": 8, "sleeveL": 5.5, "earL": 9.5, "earR": 9.5}, barriers=[[[50, 46], [62, 48], [75, 52]], [[66, 139.6], [86, 139.6]], [[30, 139.4], [47, 139.4]]])
CFG["compact-back"] = dict(fig="compact", view="back", box=(1134, 648, 1272, 978), shadow_y=290, vapex=None, ears=(), flip=True, ear_at={"earL": (50, 36), "earR": (90, 36)},
  parts={
   "shoeL": (0, None, [[40, 312], [50, 311]]), "shoeR": (0, None, [[85, 311], [98, 311]]),
   "trouserL": (1, None, [[48, 230], [48, 270], [48, 300], [55, 190]]), "trouserR": (1, None, [[88, 230], [88, 270], [90, 300], [85, 190]]),
   "waistband": (3, None, [[50, 138], [88, 138]]),
   "handL": (9, None, [[27, 182], [27, 190]]), "handR": (9, None, [[110, 182], [110, 190]]),
   "cuffL": (8, None, [[22, 157], [32, 157]]), "cuffR": (8, None, [[102, 157], [112, 157]]),
   "neck": (4, None, [[70, 50], [70, 53]]), "shirt": (5, None, [[60, 57], [80, 57]]),
   "vest": (6, None, [[60, 100], [78, 100], [70, 120]]),
   "sleeveL": (7, None, [[32, 85], [28, 115], [24, 145]]), "sleeveR": (7, None, [[106, 85], [109, 115], [111, 145]]),
   "head": (10, None, [[70, 25], [70, 35]]),
  }, hidden={"earL": 9.5, "earR": 9.5}, barriers=[[[56, 46], [70, 49], [84, 46]], [[41, 141.2], [95, 141.2]]])

SMOOTH = {'head': (9.0, 999), 'neck': (8.0, 999)}   # part: (gaussian sigma in 4x px, corner threshold deg): the head and neck are one smooth curve, no corners (the ears are bumps, not corners)

def flipcfg(cfg):
    """the back view is measured mirrored (so the character's right is on the left, like the front, and a clockwise walk visits the same body places): seeds/barriers/vapex mirrored."""
    if not cfg.get("flip"): return cfg
    W = cfg["box"][2] - cfg["box"][0]; f = lambda pl: [[W - 1 - x, y] for x, y in pl]
    c2 = dict(cfg); c2["parts"] = {k: (v[0], v[1], f(v[2])) for k, v in cfg["parts"].items()}; c2["barriers"] = [f(b) for b in cfg.get("barriers", [])]
    return c2

def load(cfg):
    im = cv2.imread(SHEET)
    x0, y0, x1, y1 = cfg["box"]
    c = im[y0:y1, x0:x1]
    if cfg.get("flip"): c = cv2.flip(c, 1)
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
    for pl in cfg.get("barriers", []):   # walls for joins that have no line on the sheet (skin on skin): a ridge the flood cannot cross cheaply
        wall = np.zeros(L.shape, np.uint8); pp = (np.array(pl, np.float32) * S4 + S4 / 2).astype(np.int32)
        cv2.polylines(wall, [pp.reshape(-1, 1, 2)], False, 1, S4 * 2); elev = elev + 1500.0 * wall; markers[wall > 0] = 0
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
    comp = cfg.get("fig") == "compact"
    yt = int(bot - 0.1 * hh4); xt = np.nonzero(M["neck"][yt])[0]; tri = np.zeros(M["neck"].shape, np.uint8)   # the skin shows in the shirt's V opening down to its apex (VAPEX): a triangle from the neck's width above the collar points
    if cfg.get("vapex"): cv2.fillPoly(tri, [np.array([[xt.min() - 1, yt], [xt.max() + 1, yt], [cxn, int(cfg["vapex"][1] * S4)]], np.int32)], 1); M["neck"] |= tri.astype(bool); M["shirt"] &= ~tri.astype(bool)
    jk = (M["vest"] | M["waistband"]) if comp else M["jacketL"] | M["jacketR"]; jy = np.nonzero(jk)[0]; hem = jy.max()   # compact: the vest hem + waistband take the jacket's role (the trouser tops hide under them)
    tR, tL = M["trouserR"], M["trouserL"]; wtop = np.nonzero(tR | tL)[0].min()
    yref = int(hem + 14); xr = np.nonzero(tR[yref])[0]; xl = np.nonzero(tL[yref])[0]
    rows = [y for y in range(wtop, wtop + 120) if tR[y].any() and tL[y].any()]
    cx = float(np.median([(np.nonzero(tR[y])[0].max() + np.nonzero(tL[y])[0].min()) / 2 for y in rows[:30]]))
    box = np.zeros_like(jk); box[(int(hem) - 40 if comp else wtop):yref, int(xr.min()) + 3:int(xl.max()) - 2] = True
    cols = np.arange(jk.shape[1])[None, :]
    M["trouserR"] = largest(tR | (box & jk & (cols <= cx)), 2); M["trouserL"] = largest(tL | (box & jk & (cols > cx)), 2)
    # the hands cover the outer trouser edge in the sheet: fill that bite (the hidden edge continues the line fitted to the leg below the hand)
    hy_ = np.concatenate([np.nonzero(M["hand" + q])[0] for q in "LR"]); y0_, y1_ = int(yref), int(hy_.max()) + 95
    for nm_, edge_, sg_ in (("trouserR", np.min, -1), ("trouserL", np.max, 1)):
        yy_ = np.arange(y1_ + 10, y1_ + 260, 6); xx_ = np.array([edge_(np.nonzero(M[nm_][y_])[0]) for y_ in yy_]); kf = np.polyfit(yy_, xx_, 1)
        for y_ in range(y0_, y1_):
            xs_ = np.nonzero(M[nm_][y_])[0]; xe = int(round(np.polyval(kf, y_)))
            if len(xs_): (M[nm_].__setitem__((y_, slice(xe, int(xs_.min()))), True) if sg_ < 0 else M[nm_].__setitem__((y_, slice(int(xs_.max()), xe + 1)), True))
    for nm_ in ("trouserR", "trouserL"): M[nm_] = morphology.closing(M[nm_], morphology.disk(16)) & ~(M["shoeR"] | M["shoeL"]) & (core if comp else True)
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
    if not comp:   # (the lean's hand-curated inner lines; compact: lines_c() after the view is built)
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
    out["_M"] = M; out["_cxo"] = cxo; out["_core"] = core; out["_hem"] = hem; out["_cx"] = cx; out["_sole"] = sole; out["_hh4"] = hh4; out["_c4"] = c4; out["_hh"] = hh; out["_names"] = names; out["_ws"] = ws; out["_lab"] = lab; out["_L"] = L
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

# ======================================================================================================================================
# step 2b: the other views. Every part keeps the FRONT's name and point count; point i is the same body place in every view (matched by landmarks):
#   anchors per part (in walk order): 'top' = the top-most point (flat tops: the left corner), then the outermost point at fixed fractions of the part's height on the
#   screen-right chain (top -> bottom), 'bot' = the lowest point (flat bottoms: the right corner), then the outermost points on the left chain going back up. The front's own
#   points give the count of points between two anchors; the new view is resampled with the same counts between ITS anchors (corners found in the view are kept as points).
#   The walk is clockwise on screen for the front, 3/4 and profile (all face right); the back is measured mirrored so the same walk visits the same body places (stored counter-clockwise on screen).
LEVELS = {"vest": [0.2, 0.4, 0.6, 0.8], "waistband": [0.5], "shoe": [0.5], "trouser": [0.2, 0.4, 0.6, 0.8], "hand": [0.3, 0.6], "cuff": [0.5], "neck": [0.3, 0.6], "shirt": [0.25, 0.5, 0.75], "jacket": [0.2, 0.4, 0.6, 0.8],
          "sleeve": [0.2, 0.4, 0.6, 0.8], "head": [0.25, 0.5, 0.75], "ear": [0.5]}
def levels_of(nm): return LEVELS[nm.rstrip("LR")] if nm.rstrip("LR") in LEVELS else LEVELS[[k for k in LEVELS if nm.startswith(k)][0]]

def anchors_on(P, levels):
    """P: closed clockwise polyline (screen coords, y down, any spacing). -> (names, index list) in walk order starting at 'top'. Indices are into P and increase."""
    n = len(P); t = int(np.argmin(P[:, 1] + 1e-3 * P[:, 0])); Q = np.roll(P, -t, 0)
    b = int(np.argmax(Q[:, 1] - 1e-3 * Q[:, 0])); ymin, ymax = Q[0, 1], Q[b, 1]; ext = ymax - ymin; band = max(0.012 * ext, 1e-6)
    names, idx = ["top"], [0]; prev = 0
    for f in levels:
        yl = ymin + f * ext; cand = [i for i in range(prev + 1, b) if abs(Q[i, 1] - yl) <= band]
        i = max(cand, key=lambda i: Q[i, 0]) if cand else min(prev + 1, b - 1)
        names.append("R%.2f" % f); idx.append(i); prev = i
    names.append("bot"); idx.append(b); prev = b
    for f in levels[::-1]:
        yl = ymin + f * ext; cand = [i for i in range(prev + 1, n) if abs(Q[i, 1] - yl) <= band]
        i = min(cand, key=lambda i: Q[i, 0]) if cand else min(prev + 1, n - 1)
        names.append("L%.2f" % f); idx.append(i); prev = i
    return names, [(i + t) % n for i in idx], t

def front_counts(fpts, levels):
    """the front's anchors on its own vertices -> (names kept, run counts). fpts: hh coords (y up) of the front part, as stored."""
    P = np.array(fpts, float) * [1, -1]; n = len(P)
    sub = 8; dense = np.vstack([P[i] + (P[(i + 1) % n] - P[i]) * np.arange(sub)[:, None] / sub for i in range(n)])
    names, di, t = anchors_on(dense, levels)
    v = [int(round(i / sub)) % n for i in di]; v[0] = 0     # the stored walk starts at its top-most point
    keep = [0]
    for k in range(1, len(v)):
        if v[k] > v[keep[-1]] and v[k] < n: keep.append(k)
    names = [names[k] for k in keep]; v = [v[k] for k in keep]
    cnt = [(v[k + 1] if k + 1 < len(v) else n) - v[k] for k in range(len(v))]
    return names, v, cnt

def smooth_dense(raw, sigma, win, thr):
    """raw contour -> (dense 1-px clockwise polyline smoothed per corner run, corner indices into it)"""
    p = uniform(raw, 1.0)
    if signed_area(p) < 0: p = p[::-1]
    cidx, ang = corners_of(gsmooth(p, 2.0), win, thr); n = len(p); ps = gsmooth(p, sigma)
    if cidx:
        ps = p.copy()
        for j, c in enumerate(cidx):
            d = cidx[(j + 1) % len(cidx)]; idx = [(c + t) % n for t in range(((d - c) % n or n) + 1)]; seg = p[idx]
            if len(seg) > 6:
                sm = gsmooth(seg, sigma, closed=False); sm[0] = seg[0]; sm[-1] = seg[-1]; ps[idx] = sm
    return ps, cidx, ang

def fit_matched(raw, fpts, levels, sigma, thr, hh4f, win=10):
    """raw contour (4x px, y down) -> (pts Nx2 in 4x px, corner flags, anchor names). N and the run counts come from the front's stored points."""
    ps, cidx, ang = smooth_dense(raw, sigma, win, thr); n = len(ps)
    names, vf, cnt = front_counts(fpts, levels)
    nm2, ia, t = anchors_on(ps / hh4f, levels); amap = dict(zip(nm2, ia)); ia = [amap[k] for k in names]
    top = ia[0]; ps = np.roll(ps, -top, 0); cidx = sorted([(c - top) % n for c in cidx]); ang = np.roll(ang, -top)
    ia = [(i - top) % n for i in ia]
    for k in range(1, len(ia)):   # anchors strictly increasing along the walk
        if ia[k] <= ia[k - 1] + 1: ia[k] = ia[k - 1] + 2
    ia = [min(i, n - 2 * (len(ia) - k)) for k, i in enumerate(ia)]
    pp = np.vstack([ps, ps[:1]]); s = np.arange(n + 1, dtype=float); out, fl = [], []
    for k, c in enumerate(cnt):
        a = float(ia[k]); b = float(ia[k + 1]) if k + 1 < len(ia) else float(n)
        inner = [q for q in cidx if a + 3 < q < b - 3]
        inner = sorted(sorted(inner, key=lambda q: -ang[q])[:max(0, c - 1)])
        bnd = [a] + [float(q) for q in inner] + [b]; ln = np.diff(bnd); m = np.ones(len(ln), int); extra = c - len(ln)
        if extra > 0:
            share = extra * ln / ln.sum(); add = np.floor(share).astype(int); rem = extra - add.sum()
            for j in np.argsort(-(share - add))[:rem]: add[j] += 1
            m = m + add
        for j in range(len(ln)):
            for i in range(m[j]):
                tt = bnd[j] + ln[j] * i / m[j]
                out.append([np.interp(tt, s, pp[:, 0]), np.interp(tt, s, pp[:, 1])])
                isc = i == 0 and (j > 0 or any(abs(bnd[j] - q) <= 4 for q in cidx) or any(abs(bnd[j] + n - q) <= 4 for q in cidx))
                fl.append(bool(isc))
    return np.array(out), fl, names

def fill_legs_c(M, legs, hmask, ywaist, name):
    """compact legs (they taper and flare, so no straight-line extrapolation like the lean): (1) the bite a hand takes out of the OUTER leg edge: that edge is a straight line through the rows above and below the hand;
    (2) the hidden top under the vest/waistband: the top visible row's extent copied up to the front's trouser top (ywaist)."""
    hy = np.nonzero(hmask.any(1))[0]; a, b = int(hy.min()) - 8, int(hy.max()) + 8; hd = morphology.dilation(hmask, morphology.disk(10))
    for nm_ in legs:
        m = M[nm_]; rows = np.array([y for y in range(m.shape[0]) if m[y].any()]); ext = np.array([[np.nonzero(m[y])[0].min(), np.nonzero(m[y])[0].max()] for y in rows], float)
        if len(legs) == 2:
            for k, edge in ((0, "min"), (1, "max")):
                use = ((rows >= a - 50) & (rows < a - 6)) | ((rows > b + 6) & (rows <= b + 50))
                if use.sum() < 20: continue
                kf = np.polyfit(rows[use], ext[use, k], 1)
                for y in range(a, b + 1):
                    if y not in rows: continue
                    xe = int(round(np.polyval(kf, y))); cur = int(ext[list(rows).index(y), k])
                    if k == 0 and xe < cur and hd[y, xe:cur].any(): m[y, xe:cur] = True
                    if k == 1 and xe > cur and hd[y, cur:xe + 1].any(): m[y, cur:xe + 1] = True
        yt = int(rows.min()); lo, hi = [int(v) for v in ext[min(6, len(ext) - 1)]]
        for y in range(ywaist, yt): m[y, lo:hi + 1] = True

def rowfill(m, y0, y1):
    for y in range(y0, y1):
        xs = np.nonzero(m[y])[0]
        if len(xs): m[y, xs.min():xs.max() + 1] = True
    return m

def measure_x(name, doc):
    """measure one of the other views (CFG[name]); returns the view dict (+ private masks). Same part names / point counts as doc['views']['front']."""
    cfg0 = CFG[name]; cfg = flipcfg(cfg0); fr = doc["views"]["front"]; K = fr["landmarks"]["hh4"]; flip = bool(cfg.get("flip"))
    c, c4, lab = load(cfg); fg, paper, d = foreground(lab, cfg); H4, W4 = fg.shape
    r, lw4, dt, minL = ridge_offset(lab, fg)
    ws, keys, elev = watershed_parts(lab, fg, cfg); core = dt > r; L = lab[..., 0]
    base = lambda k: k.split("#")[0]; comp = name.startswith("compact")
    names = []
    for k in keys:
        if base(k) not in names: names.append(base(k))
    M = {}; wsb = np.zeros(ws.shape, np.int32)
    for i, k in enumerate(keys):
        m = largest((ws == i + 1) & core, 2); m = morphology.closing(m, morphology.disk(2)) & core
        M[base(k)] = M.get(base(k), np.zeros_like(m)) | m; wsb[ws == i + 1] = names.index(base(k)) + 1
    if not comp and name != "lean-back":   # the dark lapel edge / jacket pixels the flood gave to the shirt go back to the nearest jacket piece (the shirt is cream; anything much darker is jacket)
        Lsm_ = cv2.GaussianBlur(L, (0, 0), 2.5); mv = M["shirt"] & (Lsm_ < np.median(Lsm_[M["shirt"]]) - 60)
        mv = morphology.opening(mv, morphology.disk(1)); js = [q for q in ("jacketR", "jacketL") if q in M]
        dd = [cv2.distanceTransform((~M[q]).astype(np.uint8), cv2.DIST_L2, 5) for q in js]
        for i_, q in enumerate(js): M[q] = M[q] | (mv & (dd[i_] <= np.min(dd, axis=0)))
        M["shirt"] = largest(M["shirt"] & ~mv, 2) & core
    # ---- head / ears
    hd0 = M["head"]; ears = {}; sides = cfg.get("ears", ())
    hy0 = np.nonzero(hd0)[0]; crown0, chin0 = hy0.min(), hy0.max()
    if sides and cfg.get("ear_open"):   # small ears flush with the skull (back): the skull = the head mask opened with a disk wider than the ear's bump, outside the ear band the mask is kept
        hd1 = morphology.opening(hd0, morphology.disk(cfg["ear_open"])); rr_ = np.arange(hd0.shape[0]); fr_ = (rr_ - crown0) / float(chin0 - crown0)
        keep_ = ((fr_ < 0.36) | (fr_ > 0.86))[:, None]; hd1 = np.where(keep_, hd0, hd1)
        lb_ = measure.label(hd0 & ~morphology.opening(hd1, morphology.disk(2)), connectivity=1)
        for j in sorted(range(1, lb_.max() + 1), key=lambda j: -(lb_ == j).sum())[:len(sides)]:
            e_ = lb_ == j
            if e_.sum() < 150: continue
            ex = np.nonzero(e_)[1].mean(); ears["earL" if ex > np.nonzero(hd1)[1].mean() else "earR"] = morphology.dilation(e_, morphology.disk(9)) & hd0 | e_
        M["head"] = hd1
    elif sides:
        rows = np.arange(crown0 + 4, chin0 - 4); hd1 = np.zeros_like(hd0); fit = {}
        for sd in sides:
            ext = np.array([(np.nonzero(hd0[rr])[0].max() if sd > 0 else np.nonzero(hd0[rr])[0].min()) for rr in rows], float)
            frac = (rows - crown0) / float(chin0 - crown0); use = (frac < 0.40) | (frac > 0.86)
            for _ in range(4):
                k_ = np.polyfit(rows[use], ext[use], 5); use = use | (np.abs(np.polyval(k_, rows) - ext) < 2.5) & ((frac < 0.40) | (frac > 0.86))
            fit[sd] = np.polyval(k_, rows)
        for i_, rw in enumerate(rows):
            xs_ = np.nonzero(hd0[rw])[0]; lo, hi = xs_.min(), xs_.max()
            if -1 in sides: lo = max(lo, int(round(fit[-1][i_])))
            if 1 in sides: hi = min(hi, int(round(fit[1][i_])))
            hd1[rw, lo:hi + 1] = True
        hd1[:crown0 + 4] = hd0[:crown0 + 4]; hd1[chin0 - 4:] = hd0[chin0 - 4:]
        lb_ = measure.label(hd0 & ~morphology.opening(hd1, morphology.disk(3)), connectivity=1)
        for j in sorted(range(1, lb_.max() + 1), key=lambda j: -(lb_ == j).sum())[:len(sides)]:
            e_ = lb_ == j
            if e_.sum() < 150: continue
            ex = np.nonzero(e_)[1].mean(); ears["earL" if ex > np.nonzero(hd1)[1].mean() else "earR"] = morphology.dilation(e_, morphology.disk(9)) & hd0 | e_
        M["head"] = hd1
    ys, xs = np.nonzero(M["head"]); crown, chin = ys.min(), ys.max()
    hh4 = float(K); sole = float(crown + fr["landmarks"]["crown"] * hh4)   # the y origin: the front's head-top height (the sheet draws all four at one height; the soles differ by a pixel with the foot pose)
    # ---- neck: hidden extension under the chin (like the front)
    ny, nx = np.nonzero(M["neck"]); top = ny.min(); bot = ny.max(); wd = lambda y0, y1: (nx[(ny >= y0) & (ny <= y1)].min(), nx[(ny >= y0) & (ny <= y1)].max())
    wide = [y_ for y_ in range(top, bot) if (ny == y_).sum() > 30]; top = wide[0]
    dip = int(top + 0.16 * hh4); a = max(wd(y_, y_)[0] for y_ in range(top, dip, 3)); b = min(wd(y_, y_)[1] for y_ in range(top, dip, 3))
    M["neck"][int(top - 0.3 * hh4):dip, int(a):int(b) + 1] = True
    # ---- jacket / trousers
    if name == "lean-profile": M["jacketR"] = M["jacketR"] | M["sleeveR"]; M["jacketR"] = morphology.closing(M["jacketR"], morphology.disk(6)) & core
    if name == "compact-profile":   # the vest is seen in two pieces either side of the near sleeve: one shape (the sleeve covers the join), the waistband strip likewise
        M["vest"] = morphology.closing(M["vest"] | M["sleeveR"], morphology.disk(6)) & core; M["waistband"] = rowfill(M["waistband"], 0, M["waistband"].shape[0])
    jk = (M["vest"] | M["waistband"]) if comp else (M.get("jacketL", np.zeros_like(core)) | M["jacketR"]); hem = np.nonzero(jk)[0].max()
    ywaist = int(round(sole - fr["parts"]["trouserR"]["pts"][0][1] * hh4)); yref = int(hem + 14)
    legs = [s for s in ("trouserR", "trouserL") if s in M]
    hy_ = np.concatenate([np.nonzero(M["hand" + q])[0] for q in "LR" if "hand" + q in M]); y1_ = int(hy_.max()) + 95
    if comp: fill_legs_c(M, legs, np.any([M[q] for q in ('handL', 'handR') if q in M], axis=0), ywaist, name)
    else:   # lean
        yy_ = np.arange(y1_ + 10, y1_ + 260, 6); lines_ = {}
        for nm_ in legs:   # the outer (and in profile both) leg edges as straight lines fitted to the leg below the hands: they continue up under the hands and the jacket to the waist (front's waist height)
            lines_[nm_] = (np.polyfit(yy_, [np.nonzero(M[nm_][y_])[0].min() for y_ in yy_], 1), np.polyfit(yy_, [np.nonzero(M[nm_][y_])[0].max() for y_ in yy_], 1))
        cxm = None
        if len(legs) == 2:
            rows_ = [y for y in range(ywaist, y1_) if M["trouserR"][y].any() and M["trouserL"][y].any()]
            cxm = float(np.median([(np.nonzero(M["trouserR"][y])[0].max() + np.nonzero(M["trouserL"][y])[0].min()) / 2 for y in rows_[:30]]))
        for nm_ in legs:
            fmin, fmax = np.polyval(lines_[nm_][0], np.arange(H4)), np.polyval(lines_[nm_][1], np.arange(H4)); m_ = M[nm_]
            for y_ in range(ywaist, y1_):
                xs_ = np.nonzero(m_[y_])[0]
                if len(legs) == 1: lo, hi = int(round(fmin[y_])), int(round(fmax[y_]))
                elif nm_ == "trouserR": lo, hi = int(round(fmin[y_])), int(round(cxm))
                else: lo, hi = int(round(cxm)), int(round(fmax[y_]))
                if len(xs_):
                    if nm_ == "trouserR" or len(legs) == 1: m_[y_, lo:xs_.min() + 1] = True if lo < xs_.min() else m_[y_, lo:xs_.min() + 1]
                    if nm_ == "trouserL" or len(legs) == 1: m_[y_, xs_.max():hi + 1] = True if hi > xs_.max() else m_[y_, xs_.max():hi + 1]
                    if y_ < xs_.size and False: pass
                else: m_[y_, lo:hi + 1] = True
    if name in ("lean-profile", "compact-profile"): M["trouserR"] = rowfill(M["trouserR"], ywaist, int(hy_.max()) + 3)
    shoes = M["shoeR"] | M.get("shoeL", False)
    for nm_ in legs: M[nm_] = morphology.closing(M[nm_], morphology.disk(16)) & ~shoes & (core if comp else True)   # compact: the crotch wedge between the legs is not closed
    for nm_ in legs: M[nm_] = largest(M[nm_], 2)
    # ---- no figure pixel may be left without a part (slivers the flood lost): each goes to the nearest part
    from scipy.ndimage import distance_transform_edt
    lbl = np.zeros(core.shape, np.int32); cand = [n_ for n_ in names if n_ in M]
    for i_, n_ in enumerate(cand): lbl[M[n_]] = i_ + 1
    free = core & (lbl == 0)
    if free.any():
        _, (iy, ix) = distance_transform_edt(lbl == 0, return_indices=True); near = lbl[iy, ix]
        for i_, n_ in enumerate(cand):
            add_ = free & (near == i_ + 1)
            if n_ not in ("head", "neck"): M[n_] = M[n_] | add_
            else: lbl2 = None
        rest_ = free & np.isin(near, [cand.index(q) + 1 for q in ("head", "neck")])
        if rest_.any():   # slivers nearest the head/neck: to the neck (below the chin) or the head
            M["neck"] = M["neck"] | (rest_ & (np.arange(core.shape[0])[:, None] > np.nonzero(M["head"])[0].max() - 10)); M["head"] = M["head"] | (rest_ & (np.arange(core.shape[0])[:, None] <= np.nonzero(M["head"])[0].max() - 10))
    # ---- the x origin: the leg axes at hip height (below the crossing of the legs), z origin none
    crotch = fr["landmarks"]["crotch"]
    def axis(m, y0, y1, step=0.05):
        res = []
        for yy in np.arange(y0, y1, step):
            r_ = int(round(sole - yy * hh4)); xs_ = np.nonzero(m[r_])[0]
            if len(xs_): res.append((yy, (xs_.min() + xs_.max()) / 2, xs_.max() - xs_.min()))
        return np.array(res)
    ylow = 2.05 if name == "lean-3q" else crotch - 0.2; hipH = doc["prop"]["hip"]
    ylows = {s: cfg0.get("ylow", {}).get(s, ylow) for s in legs}   # compact 3/4: the near leg covers the far one from its crotch height down, so the far leg's axis is read only below that
    ax_ = {s: axis(M[s], 0.7, ylows[s]) for s in legs}; kk = {s: np.polyfit(ax_[s][:, 0], ax_[s][:, 1], 1) for s in legs}
    cxo = float(np.mean([np.polyval(kk[s], hipH) for s in legs]))
    sgn = -1.0 if flip else 1.0
    hh = lambda p: (lambda q: np.stack([sgn * (q[..., 0] - cxo) / hh4, (sole - q[..., 1]) / hh4], -1))(np.asarray(p, float))
    # ---- contours (matched to the front)
    contours = {}
    allnames = list(names)
    for nm in names:
        mpts = fr["parts"][nm]["pts"]; sg, th = SMOOTH.get(nm, (6.0, 60))
        pts, fl, an = fit_matched(mask_contour(M[nm], 2.0), mpts, levels_of(nm), sg, th, hh4); contours[nm] = (pts, fl)
    for en, em in ears.items():
        pts, fl, an = fit_matched(mask_contour(em, 2.0), fr["parts"][en]["pts"], levels_of(en), 5.0, 999, hh4); contours[en] = (pts, fl); M[en] = em; allnames.append(en)
    out = {"view": cfg["view"], "walk": "counter-clockwise on screen (measured mirrored, same body places as the front's clockwise walk)" if flip else "clockwise on screen",
           "line": {}, "parts": {}, "lines": [], "landmarks": {}}
    Lb = cv2.GaussianBlur(L, (0, 0), 7); linepx = (Lb - L) > 14
    for nm in allnames:
        z = (cfg["parts"][nm][0] if nm in cfg["parts"] else 9.5); m = M[nm]
        inside = morphology.erosion(m, morphology.disk(9)) & ~linepx
        if inside.sum() < 80: inside = m & ~linepx
        if inside.sum() < 20: inside = m
        Lsm = cv2.GaussianBlur(L, (0, 0), 2.5); v = Lsm[inside]; c0, c1 = np.percentile(v, 20), np.percentile(v, 80)
        for _ in range(15):
            lb_ = np.abs(v - c0) > np.abs(v - c1)
            if (~lb_).any(): c0 = v[~lb_].mean()
            if lb_.any(): c1 = v[lb_].mean()
        dark = np.zeros(L.shape, bool); dark[inside] = ~lb_; lite = np.zeros(L.shape, bool); lite[inside] = lb_
        nd, nl = dark.sum(), lite.sum(); labm = lambda mk: lab[mk].mean(0)
        fill = labm(dark) if nd >= nl else labm(lite)
        if nm in ears: shade = []
        else: shade = measure_shade(nm, wsb, names, core, L, lab, fill, hh)
        pts, fl = contours[nm]
        out["parts"][nm] = {"z": z, "n": len(pts), "fill": lab2hex(fill), "pts": np.round(hh(pts), 4).tolist(), "corners": fl, "shade": shade}
    out["_M"] = M; out["_core"] = core; out["_hh"] = hh; out["_c4"] = c4; out["_cxo"] = cxo; out["_sole"] = sole; out["_hh4"] = hh4; out["_names"] = names; out["_wsb"] = wsb; out["_flip"] = flip
    out["_lab"] = lab; out["_L"] = L; out["_fg"] = fg; out["_ears"] = ears; out["_kk"] = kk; out["_legs"] = legs; out["_axis"] = axis
    lc = lab[(dt > r - 1) & (dt < r + 1) & fg]; out["line"] = {"col": lab2hex(np.median(lc, 0)), "outer": round(lw4 / hh4, 4), "ridge_px": round(r / S4, 2)}
    out["landmarks"] = {"crown": round(float((sole - crown) / hh4), 4), "chin": round(float((sole - chin) / hh4), 4), "crotch": None,
                        "x0_px": float((W4 - cxo) if flip else cxo), "sole_px": sole, "hh4": hh4}
    return out

def spline(pts, fl, per=6):
    """closed Catmull-Rom through pts (corner points are sharp: the curve is split there). -> dense polyline"""
    P = np.asarray(pts, float); n = len(P); out = []
    cor = [i for i in range(n) if fl[i]]
    for i in range(n):
        p0, p1, p2, p3 = P[(i - 1) % n], P[i], P[(i + 1) % n], P[(i + 2) % n]
        if fl[i]: p0 = p1
        if fl[(i + 1) % n]: p3 = p2
        for t in np.arange(per) / per:
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    return np.array(out)

def to_px(o, p):
    """hh -> 4x px of the view's crop in the (possibly mirrored) measuring frame"""
    q = np.asarray(p, float); sg = -1.0 if o["_flip"] else 1.0
    return np.stack([sg * q[..., 0] * o["_hh4"] + o["_cxo"], o["_sole"] - q[..., 1] * o["_hh4"]], -1)

def silhouette_error(o, parts):
    """rig silhouette (union of the visible parts' spline curves, filled) vs the sheet's stroke-centre figure mask; boundary distances in % of figure height."""
    H4, W4 = o["_core"].shape; rig = np.zeros((H4, W4), np.uint8)
    for nm, v in parts.items():
        if v.get("hidden"): continue
        sp = spline(to_px(o, v["pts"]), v["corners"]); cv2.fillPoly(rig, [np.round(sp).astype(np.int32).reshape(-1, 1, 2)], 1)
    from scipy.ndimage import binary_fill_holes
    rig = binary_fill_holes(rig.astype(bool)); ref = binary_fill_holes(o["_core"])   # the OUTER silhouette: slits / enclosed gaps between parts don't count
    Hf = o["_sole"] - np.nonzero(o["_M"]["head"])[0].min()
    edge = lambda m: segmentation.find_boundaries(m, mode="inner")
    er, eg = edge(ref), edge(rig)
    d_ref = cv2.distanceTransform((~er).astype(np.uint8), cv2.DIST_L2, 5); d_rig = cv2.distanceTransform((~eg).astype(np.uint8), cv2.DIST_L2, 5)
    a = d_ref[eg] / Hf * 100; b = d_rig[er] / Hf * 100; allv = np.concatenate([a, b])
    return dict(max=float(allv.max()), mean=float(allv.mean()), p99=float(np.percentile(allv, 99)), rig_to_sheet_max=float(a.max()), sheet_to_rig_max=float(b.max())), rig, d_ref, eg

def overlay(o, parts, lines, alpha=0.5):
    """the view's sheet crop (real orientation) with the measured parts' fills at 50 % and their spline outlines + inner lines + shade outlines on top."""
    c4 = o["_c4"].copy(); flip = o["_flip"]
    if flip: c4 = cv2.flip(c4, 1)
    W4 = c4.shape[1]; fx = (lambda p: np.stack([W4 - 1 - p[:, 0], p[:, 1]], 1)) if flip else (lambda p: p)
    lay = c4.copy(); order = sorted(parts.items(), key=lambda kv: kv[1]["z"])
    for nm, v in order:
        if v.get("hidden"): continue
        sp = fx(spline(to_px(o, v["pts"]), v["corners"])); col = tuple(int(v["fill"][i:i + 2], 16) for i in (5, 3, 1))
        cv2.fillPoly(lay, [np.round(sp).astype(np.int32).reshape(-1, 1, 2)], col)
    img = cv2.addWeighted(c4, 1 - alpha, lay, alpha, 0)
    for nm, v in order:
        if v.get("hidden"): continue
        sp = fx(spline(to_px(o, v["pts"]), v["corners"])); cv2.polylines(img, [np.round(sp).astype(np.int32).reshape(-1, 1, 2)], True, (30, 30, 230), 1, cv2.LINE_AA)
        for s_ in v.get("shade", []):
            sp = fx(spline(to_px(o, s_["pts"]), [False] * len(s_["pts"]))); cv2.polylines(img, [np.round(sp).astype(np.int32).reshape(-1, 1, 2)], True, (255, 140, 0), 1, cv2.LINE_AA)
        for p, f in zip(fx(to_px(o, v["pts"])), v["corners"]):
            if f: cv2.circle(img, (int(p[0]), int(p[1])), 2, (0, 200, 0), -1)
    for l in lines:
        sp = fx(to_px(o, l["pts"])) if len(l["pts"]) < 3 else fx(spline(to_px(o, l["pts"]), [l.get("closed", False) and True] * len(l["pts"]) if l.get("closed") else [False] * len(l["pts"]))) if l.get("closed") else fx(to_px(o, l["pts"]))
        cv2.polylines(img, [np.round(sp).astype(np.int32).reshape(-1, 1, 2)], bool(l.get("closed")), (200, 0, 200), 1, cv2.LINE_AA)
    return img

def lines_x(o):
    """inner lines of a view: dark ridges well inside a part (lapel edges, pocket flaps, creases, centre seam, vent): the same ridge detector as the front, owner = the part under the line's middle.
    -> list of {part, pts (hh)} (open curves; closed 4-corner shapes for pocket flaps are found separately in curate_lines)"""
    from skimage.feature import hessian_matrix, hessian_matrix_eigvals
    lab, L, M, core, hh = o["_lab"], o["_L"], o["_M"], o["_core"], o["_hh"]; names = o["_names"]
    Ls = cv2.GaussianBlur(L, (0, 0), 1.0); Hm = hessian_matrix(Ls, sigma=2.4, order="rc", use_gaussian_derivatives=True); ev = hessian_matrix_eigvals(Hm)[0]
    bg = cv2.GaussianBlur(L, (0, 0), 7)
    allm = np.zeros(L.shape, np.int32)
    for i, nm in enumerate(names): allm[M[nm]] = i + 1
    bnd = segmentation.find_boundaries(allm, mode="thick") | ~core
    dbn = cv2.distanceTransform((~bnd).astype(np.uint8), cv2.DIST_L2, 5)
    o["_allm"] = allm; o["_dbn"] = dbn; o["_ev"] = ev; o["_bg"] = bg; o["_Ls"] = Ls
    rid = (ev > 0.8) & (bg - Ls > 5) & (dbn > 8) & (allm > 0)
    sk = morphology.skeletonize(morphology.closing(rid, morphology.disk(2))); res = []
    for pth in trace_skeleton(sk, 22):
        sm = gsmooth(pth, 6.0, closed=False); dd = np.diff(sm, axis=0); an = np.unwrap(np.arctan2(dd[:, 1], dd[:, 0]))
        if len(sm) < 30 or abs(an[-1] - an[0]) > np.radians(110) or np.abs(np.diff(an)).sum() > np.radians(160): continue
        nn = max(3, int(len(sm) / 12)); idx = np.linspace(0, len(sm) - 1, nn)
        q = np.stack([np.interp(idx, np.arange(len(sm)), sm[:, 0]), np.interp(idx, np.arange(len(sm)), sm[:, 1])], 1)
        mid = q[len(q) // 2]; owner = names[allm[int(mid[1]), int(mid[0])] - 1]
        if owner == "head": continue
        res.append({"part": owner, "pts": np.round(hh(q), 4).tolist()})
    return res

def ridge_line(o, win, part, thr=(0.35, 2.5), minpx=20, nmax=8, edge=4, fitdeg=None):
    """one inner line measured inside a window (crop px at 1x: x0, x1, y0, y1) of one part from a looser ridge map: the skeleton's longest path, smoothed, <= nmax points. -> hh points or None"""
    x0, x1, y0, y1 = [int(v * S4) for v in win]; L = o["_L"]; allm = o["_allm"]; names = o["_names"]
    w = np.zeros(L.shape, bool); w[y0:y1, x0:x1] = True
    r = (o["_ev"] > thr[0]) & (o["_bg"] - o["_Ls"] > thr[1]) & w & (allm == names.index(part) + 1) & (o["_dbn"] > edge)
    sk = morphology.skeletonize(morphology.closing(r, morphology.disk(2))); paths = trace_skeleton(sk, minpx)
    if not paths: return None
    pth = max(paths, key=len); sm = gsmooth(pth, 5.0, closed=False)
    if sm[0, 1] > sm[-1, 1] and abs(sm[0, 1] - sm[-1, 1]) > abs(sm[0, 0] - sm[-1, 0]): sm = sm[::-1]
    nn = int(min(nmax, max(3, len(sm) / 14))); idx = np.linspace(0, len(sm) - 1, nn)
    q = np.stack([np.interp(idx, np.arange(len(sm)), sm[:, 0]), np.interp(idx, np.arange(len(sm)), sm[:, 1])], 1)
    return np.round(o["_hh"](q), 4).tolist()

def collapse_point(nm, fr, parts, cfg, o):
    """where a hidden part disappears to (hh): behind its near-side twin / the torso's front edge / the ear spot; y = the part's own mid height in the front."""
    ym = float(np.mean(np.array(fr["parts"][nm]["pts"])[:, 1])); band = lambda P, y, w=0.15: P[np.abs(P[:, 1] - y) < w]
    if nm.startswith("ear"):
        x, y = cfg["ear_at"][nm]; W4 = o["_c4"].shape[1]; xm = (W4 - 1 - x * S4) if o["_flip"] else x * S4
        return np.round(o["_hh"](np.array([xm, y * S4 + S4 / 2])), 4).tolist()
    if nm == "jacketL":   # the far half of the jacket goes behind the torso's front edge
        P = np.array(parts["jacketR"]["pts"]); b = band(P, ym); return [round(float(b[:, 0].max()), 4), round(ym, 4)]
    twin = {"shoeL": "shoeR", "sleeveL": "sleeveR", "handL": "handR", "cuffL": "cuffR", "trouserL": "trouserR"}[nm]
    P = np.array(parts[twin]["pts"]); b = band(P, ym); return [round(float(b[:, 0].mean()), 4), round(ym, 4)]

def joints_x(o, doc, parts):
    """joints measured in this view (hh, origin x = leg axes at the hip): shoulder (sleeve centre line 0.17 below the cap top), wrist (cuff centre), leg axes at hip / knee / ankle height, neck."""
    M, hh, hh4, sole = o["_M"], o["_hh"], o["_hh4"], o["_sole"]; P = doc["prop"]; J = {}
    sg = -1.0 if o["_flip"] else 1.0
    for S_ in "LR":
        if "sleeve" + S_ not in M or parts["sleeve" + S_].get("hidden"): continue
        ys, xs = np.nonzero(M["sleeve" + S_]); yc = (sole - ys.min()) / hh4
        cuff = np.array(np.nonzero(M["cuff" + S_])).mean(1)[::-1]; cy = (sole - cuff[1]) / hh4
        ax = o["_axis"](M["sleeve" + S_], cy + 0.5, yc - 0.6); k = np.polyfit(ax[:, 0], ax[:, 1], 1); ysh = yc - 0.17
        J["shoulder" + S_] = hh(np.array([np.polyval(k, ysh), sole - ysh * hh4])).tolist()
        J["wrist" + S_] = hh(cuff).tolist()
    for S_ in o["_legs"]:
        k = o["_kk"][S_]; q = S_[-1]
        for nm_, yv in (("hip", P["hip"]), ("knee", P["knee"]), ("ankle", P["ankle"])):
            J[nm_ + q] = hh(np.array([np.polyval(k, yv), sole - yv * hh4])).tolist()
    yn = o["landmarks"]["chin"] - 0.2
    for dy in (0, 0.05, -0.05, 0.1, -0.1, 0.15, -0.15, 0.2, -0.2):
        r_ = int(round(sole - (yn + dy) * hh4)); xs_ = np.nonzero(M["neck"][r_])[0]
        if len(xs_): break
    J["neck"] = hh(np.array([(xs_.min() + xs_.max()) / 2, sole - yn * hh4])).tolist()
    return {k: [round(v[0], 4), round(v[1], 4)] for k, v in J.items()}

def rest_projection(doc, yaw):
    """the prop's rest joints (all at depth 0) projected at this yaw: x' = x cos(yaw)"""
    P = doc["prop"]; R = doc["views"]["front"]["rest"]; c = math.cos(math.radians(yaw)); J = {}
    for S_, sd in (("L", 1), ("R", -1)):
        J["shoulder" + S_] = [R["shoulderJ"][S_][0] * c, P["shoulder"]]; J["wrist" + S_] = [R["hands"][S_]["at"][0] * c, R["hands"][S_]["at"][1]]
        J["hip" + S_] = [sd * P["hw"] * c, P["hip"]]; J["knee" + S_] = [(sd * P["hw"] + R["ankleX"][S_]) / 2 * c, P["knee"]]; J["ankle" + S_] = [R["ankleX"][S_] * c, P["ankle"]]
    J["neck"] = [0.0, P["neck"]]
    return J

def fit_error(doc, meas, yaw, ykeys=("shoulder", "wrist", "neck")):
    """measured joints vs the prop's projected rest joints: distance in % of the prop height (x always; y only where the joint's height is measured, not set by the prop)."""
    pr = rest_projection(doc, yaw); H = doc["prop"]["H"]; per = {}
    for k, v in meas.items():
        dx = v[0] - pr[k][0]; dy = (v[1] - pr[k][1]) if k.rstrip("LR") in ykeys else 0.0; per[k] = round(math.hypot(dx, dy) / H * 100, 2)
    return per

def silhouette_width(parts, y, w=0.06):
    P = np.vstack([np.array(v["pts"]) for k, v in parts.items() if (k.startswith("jacket") or k.startswith("vest") or k.startswith("sleeve")) and not v.get("hidden")]); b = P[np.abs(P[:, 1] - y) < w]
    return float(b[:, 0].max() - b[:, 0].min())

def build_view(name, doc, with_lines=True):
    cfg = CFG[name]; fr = doc["views"]["front"]; o = measure_x(name, doc); parts = o["parts"]
    for nm, z in cfg.get("hidden", {}).items():
        n = fr["parts"][nm]["n"]; cp = collapse_point(nm, fr, parts, cfg, o)
        parts[nm] = {"z": z, "n": n, "fill": fr["parts"][nm]["fill"], "pts": [cp] * n, "corners": [False] * n, "shade": [], "hidden": True}
    o["parts"] = {nm: parts[nm] for nm in fr["parts"] if nm in parts}   # the front's part order
    lines = curate_lines(o, name, doc) if with_lines else []
    meas = joints_x(o, doc, o["parts"]); o["_meas"] = meas
    return o, lines

PFX = "lean"
def yaw_of(name, doc, views):
    """front 0, profile 90, back 180; 3/4 from the shoulder-line width ratio (elliptical torso section: w^2 = (W cos)^2 + (D sin)^2, W from the front, D from the profile)."""
    if name == PFX + "-profile": return 90.0
    if name == PFX + "-back": return 180.0
    ysh = doc["prop"]["shoulder"] - 0.3; W = silhouette_width(doc["views"]["front"]["parts"], ysh); D = silhouette_width(views[PFX + "-profile"]["parts"], ysh); w = silhouette_width(views[name]["parts"], ysh)
    return round(math.degrees(math.acos(math.sqrt(max(0.0, (w * w - D * D) / (W * W - D * D))))), 1), dict(W=round(W, 3), D=round(D, 3), w=round(w, 3))

K0 = dict(thr=(0.3, 2.0), minpx=14, nmax=6, edge=3)
LINE_WIN = {   # (lean + compact) hand-set WHICH inner lines each view has (windows in crop px at 1x: x0, x1, y0, y1); where they run is measured
 "lean-3q": dict(flap=[("jacketR", (40, 62, 143, 153))], ear=(46, 62, 26, 46)),
 "lean-profile": dict(flap=[("jacketR", (62, 80, 143, 153))], ear=(46, 64, 26, 48)),
 "lean-back": dict(seam=((60, 70), (84, 180))),
 "compact-front": dict(ridges=[("trouserR", (64, 71, 141, 172), "fly", dict(thr=(0.3, 2.0), minpx=20, nmax=4, edge=2)), ("sleeveR", (14, 42, 144, 153), "gather", K0), ("sleeveL", (97, 125, 144, 153), "gather", K0)]),
 "compact-3q": dict(ridges=[("sleeveR", (22, 48, 144, 153), "gather", K0), ("sleeveL", (98, 122, 144, 153), "gather", K0), ("sleeveL", (100, 118, 112, 134), "crease", K0)], ear=(46, 62, 26, 46)),
 "compact-profile": dict(ridges=[("sleeveR", (46, 70, 144, 153), "gather", K0)], ear=(50, 66, 24, 46)),
 "compact-back": dict(ridges=[("sleeveL", (14, 38, 112, 134), "crease", K0), ("sleeveR", (100, 124, 112, 134), "crease", K0), ("sleeveL", (14, 40, 144, 153), "gather", K0), ("sleeveR", (100, 124, 144, 153), "gather", K0)]),
}
def curate_lines(o, name, doc):
    if name.startswith("compact"): return curate_c(o, name)
    ls = lines_x(o); hh = o["_hh"]; spec = LINE_WIN[name]; out = [l for l in ls if len(l["pts"]) >= 3]
    for part, win in spec.get("flap", []):   # pocket flap: closed 4-corner shape from the ridge pixels in a window (min-area rectangle), as in the front
        x0, x1, y0, y1 = [int(v * S4) for v in win]; w = np.zeros(o["_L"].shape, bool); w[y0:y1, x0:x1] = True
        r = (o["_ev"] > 0.35) & (o["_bg"] - o["_Ls"] > 2.5) & w & (o["_allm"] == o["_names"].index(part) + 1) & (o["_dbn"] > 4)
        ys_, xs_ = np.nonzero(r)
        if len(xs_) > 60:
            box = cv2.boxPoints(cv2.minAreaRect(np.stack([xs_, ys_], 1).astype(np.float32))); box = box[np.argsort(np.arctan2(box[:, 1] - box[:, 1].mean(), box[:, 0] - box[:, 0].mean()))]
            if o["_flip"]: box = box[::-1]
            out = [l for l in out if not (l["part"] == part and 560 < ((np.array(l["pts"]) * [o["_hh4"], -o["_hh4"]] + [o["_cxo"], o["_sole"]])[:, 1].mean()) < 620 and len(l["pts"]) <= 4)]
            out.append({"part": part, "closed": True, "corners": [True] * 4, "pts": np.round(hh(box), 4).tolist()})
    if "ear" in spec:   # the ear's rim: an open curve on the head (the ears are not separate shapes in this view)
        q = ridge_line(o, spec["ear"], "head", thr=(0.3, 2.0), minpx=18, nmax=7, edge=3)
        if q: out.append({"part": "head", "pts": q, "kind": "ear"})
    if "seam" in spec:   # centre seam: per row the darkest column near the seam, smoothed
        (xa, xb), (ya, yb) = spec["seam"]; L = o["_Ls"]; flipx = (lambda x: (o["_c4"].shape[1] - 1 - x)) if o["_flip"] else (lambda x: x)
        rows = np.arange(int(ya * S4), int(yb * S4), 4); xs_ = []
        for r_ in rows:
            c0, c1 = sorted([int(flipx(xa * S4)), int(flipx(xb * S4))]); xs_.append(c0 + int(np.argmin(L[r_, c0:c1])))
        xs_ = gsmooth(np.stack([np.array(xs_, float), rows.astype(float)], 1), 4.0, closed=False)[:, 0]; idx = np.linspace(0, len(rows) - 1, 8).astype(int)
        out.append({"part": "jacketR", "kind": "seam", "pts": np.round(hh(np.stack([xs_[idx], rows[idx].astype(float)], 1)), 4).tolist()})
    return out

# compact inner lines: the ridge detector finds what is there (pleats, cuff gathers, rib lines, elbow creases); LINE_WIN['compact-*']['ridges'] adds the ones the sheet has but the detector's strict map missed
# (part, window in crop px at 1x: x0, x1, y0, y1, kind), measured from a looser ridge map inside the window; 'drop' removes detector lines by (part, window of the line's middle).
def curate_c(o, name):
    spec = LINE_WIN.get(name, {}); out = [l for l in lines_x(o) if len(l["pts"]) >= 3]; hh4, cxo, sole = o["_hh4"], o["_cxo"], o["_sole"]
    # what the detector finds and the sheet really has: hand (finger) and shoe (welt) lines, and the long pleat / crease runs down the trousers; the vest, waistband and neck show no lines on this sheet (the detector's hits there are shading at the armholes and the head's shadow)
    out = [l for l in out if l["part"] not in ("vest", "waistband", "neck") and not (l["part"].startswith("trouser") and len(l["pts"]) < 20)]
    sg = -1.0 if o.get("_flip") else 1.0
    def mid(l):   # middle of a line in crop px at 1x (real orientation)
        pp = np.array(l["pts"]); x = (sg * pp[:, 0] * hh4 + cxo); x = (o["_c4"].shape[1] - 1 - x) if o.get("_flip") else x
        return (float(np.mean(x)) / S4, float(np.mean(sole - pp[:, 1] * hh4)) / S4)
    flip = bool(o.get("_flip")); Wp = o["_c4"].shape[1] / S4
    for i_, l in enumerate(out):   # the pleats start at the waistband: the strict detector loses their top, so each long trouser line is re-read in a window from the waistband down, from the looser ridge map
        if not l["part"].startswith("trouser"): continue
        pp = np.array(l["pts"]); xr = sg * pp[:, 0] * hh4 + cxo; xr = ((o["_c4"].shape[1] - 1 - xr) if flip else xr) / S4; yr = (sole - pp[:, 1] * hh4) / S4
        wr = (xr.min() - 5, xr.max() + 5); wm = (Wp - wr[1], Wp - wr[0]) if flip else wr
        best = None; span = lambda q_: np.ptp(np.array(q_)[:, 1])
        for thr_ in ((0.3, 2.0), (0.2, 1.2), (0.15, 0.8)):   # looser until the line reaches the waistband
            q = ridge_line(o, (wm[0], wm[1], 142.0, yr.max() + 3), l["part"], thr=thr_, minpx=40, nmax=40, edge=2)
            if q and len(q) >= 3 and (best is None or span(q) > span(best) + 0.05): best = q
            if best is not None and (sole - np.array(best)[:, 1].max() * hh4) / S4 - 142.0 < 12 and False: break
        if best and span(best) > span(l["pts"]): out[i_] = dict(l, pts=best)
    for part, (x0, x1, y0, y1) in spec.get("drop", []):
        out = [l for l in out if not (l["part"] == part and x0 <= mid(l)[0] <= x1 and y0 <= mid(l)[1] <= y1)]
    for part, win, kind, kw in spec.get("ridges", []):
        wx = (o["_c4"].shape[1] / S4 - win[1], o["_c4"].shape[1] / S4 - win[0]) if o.get("_flip") else (win[0], win[1])
        q = ridge_line(o, (wx[0], wx[1], win[2], win[3]), part, **kw)
        if q: out.append({"part": part, "pts": q, "kind": kind})
    if "ear" in spec:   # the ear's rim: an open curve on the head (the ears are not separate shapes in this view)
        q = ridge_line(o, spec["ear"], "head", thr=(0.3, 2.0), minpx=18, nmax=7, edge=3)
        if q: out.append({"part": "head", "pts": q, "kind": "ear"})
    return out

def run_views(doc, outdir_img=None):
    views = {}; lines = {}; res = {}
    for nm in (PFX + "-profile", PFX + "-3q", PFX + "-back"):
        o, ln = build_view(nm, doc); views[nm] = o; lines[nm] = ln
    for nm in (PFX + "-3q", PFX + "-profile", PFX + "-back"):
        o = views[nm]; y = yaw_of(nm, doc, views); info = None
        if isinstance(y, tuple): y, info = y
        pe = fit_error(doc, o["_meas"], y); err, rig, dref, eg = silhouette_error(o, o["parts"])
        res[nm] = dict(yaw=y, yaw_info=info, fit=pe, fit_mean=round(float(np.mean(list(pe.values()))), 2), fit_max=round(float(max(pe.values())), 2), outline={k: round(v, 2) for k, v in err.items()})
    return views, lines, res


VIEWKEY = {"lean-3q": "threeQuarter", "lean-profile": "profile", "lean-back": "back", "compact-3q": "threeQuarter", "compact-profile": "profile", "compact-back": "back"}
OVERLAY_JPG = "/mnt/project-files/videos/old-cartoon/crime-base/sheetmeasure-lean-4views.jpg"

def main_views(out_path, jpg=OVERLAY_JPG):
    """measure the 3/4, profile and back views (SHEET-RIG-PLAN step 2b) into the existing lean.json (front untouched), write the 4-view overlay."""
    doc = json.load(open(out_path)); fr = doc["views"]["front"]
    views, lines, res = run_views(doc)
    doc["matching"] = {"rule": "each part's point 0 = its top-most point (flat top: left corner); then the outermost point on the screen-right chain at fixed height fractions, the lowest point (flat bottom: right corner), the outermost points on the screen-left chain back up; the front's own vertex counts between those anchors fix the counts in every view, corners found in a view are kept as points; the back view is measured mirrored so the walk visits the same body places (stored counter-clockwise on screen); hidden parts: hidden=true, all points at one place",
                       "anchors": {nm: dict(zip(*front_counts(fr["parts"][nm]["pts"], levels_of(nm))[::2])) for nm in fr["parts"]}}
    for nm, o in views.items():
        r = res[nm]; meas = o["_meas"]
        rest = dict(yaw=r["yaw"], yawFrom=r["yaw_info"] or ("set (profile 90, back 180)"), joints=meas, fit=dict(perJoint=r["fit"], mean=r["fit_mean"], max=r["fit_max"], unit="% of prop height H", projection="prop rest joints at depth 0, x' = x cos(yaw)"),
                    hands={S_: {"at": [meas["wrist" + S_][0], meas["wrist" + S_][1], 0.0]} for S_ in "LR" if "wrist" + S_ in meas},
                    shoulderJ={S_: meas["shoulder" + S_] for S_ in "LR" if "shoulder" + S_ in meas}, ankleX={S_: meas["ankle" + S_][0] for S_ in "LR" if "ankle" + S_ in meas}, outlineError=r["outline"])
        parts = {k: v for k, v in o["parts"].items()}
        doc["views"][VIEWKEY[nm]] = {"hh_px": fr["hh_px"], "scale": S4, "walk": o["walk"], "paper": fr["paper"], "line": o["line"], "parts": parts, "lines": lines[nm], "landmarks": o["landmarks"], "rest": rest,
                                     "hidden": [k for k, v in parts.items() if v.get("hidden")]}
    json.dump(doc, open(out_path, "w"), separators=(",", ":")); print("wrote", out_path, os.path.getsize(out_path), "bytes")
    # overlay: front (from the stored parts) + the three measured views, 50 %
    fo = dict(_c4=load(CFG[PFX + "-front"])[1], _flip=False, _cxo=fr["landmarks"]["x0_px"], _sole=fr["landmarks"]["sole_px"], _hh4=fr["landmarks"]["hh4"])
    panels = [overlay(fo, fr["parts"], fr["lines"])] + [overlay(views[n], views[n]["parts"], lines[n]) for n in (PFX + "-3q", PFX + "-profile", PFX + "-back")]
    h = max(p.shape[0] for p in panels); pan = [cv2.copyMakeBorder(p, 0, h - p.shape[0], 0, 6, cv2.BORDER_CONSTANT, value=(255, 255, 255)) for p in panels]
    img = cv2.resize(np.hstack(pan), None, fx=0.75, fy=0.75, interpolation=cv2.INTER_AREA)
    for i, (t, w) in enumerate(zip((PFX + " front", "three-quarter", "profile", "back"), [p.shape[1] for p in pan])): cv2.putText(img, t, (int(sum(q.shape[1] for q in pan[:i]) * 0.75) + 6, 16), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 0), 1, cv2.LINE_AA)
    os.makedirs(os.path.dirname(jpg), exist_ok=True); cv2.imwrite(jpg, img, [cv2.IMWRITE_JPEG_QUALITY, 90]); print("overlay", jpg)
    ff = measure_view(CFG[PFX + "-front"], PFX); ff["_flip"] = False; ferr = silhouette_error(ff, fr["parts"])[0]   # the front's outline error (stored parts vs the sheet), same measure as the other views
    print("front", json.dumps({"fit": "by construction (the prop is fitted to this view)", "outline": {k: round(v, 2) for k, v in ferr.items()}}))
    for nm in views: print(VIEWKEY[nm], json.dumps({k: res[nm][k] for k in ("yaw", "yaw_info", "fit_mean", "fit_max", "outline")}))

def refit_legs(path):
    """Compact (SHEET-RIG-PLAN, open item): on the sheet both bases have the same leg length and height, but the compact's wide pleated trousers hide the crotch gap, so the measured crotch / hip / knee sit too low
    (2.78 / 1.56 hh against the lean's 3.23 / 1.77). Refit prop.hip and prop.knee = the lean's hip and knee heights as a fraction of its height x the compact's height, and move every view's rest hip / knee joints to match
    (the joints that only repeat the prop). Widths and everything else stay as measured. Idempotent: running it twice gives the same json."""
    lean = json.load(open(os.path.join(os.path.dirname(path), "lean.json")))["prop"]; doc = json.load(open(path)); P = doc["prop"]
    hip, knee = round(lean["hip"] / lean["H"] * P["H"], 3), round(lean["knee"] / lean["H"] * P["H"], 3)
    print("refit", path, "hip %.3f -> %.3f, knee %.3f -> %.3f" % (P["hip"], hip, P["knee"], knee)); P["hip"], P["knee"] = hip, knee
    for V in doc["views"].values():
        J = V.get("rest", {}).get("joints")
        if not J: continue
        for S in ("L", "R"):
            if "hip" + S in J: J["hip" + S][1] = hip
            if "knee" + S in J: J["knee" + S][1] = knee
    json.dump(doc, open(path, "w"), separators=(",", ":")); print("wrote", path)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--refit", action="store_true", help="compact only: refit the hip and knee from the lean's leg ratio (the sheet's pleated trousers hide the crotch), idempotent"); ap.add_argument("--fig", default="lean", choices=["lean", "compact", "talker", "teller"], help="which figure row of the sheet (lean: row 1, compact: row 2)"); ap.add_argument("--cfg", default=None); ap.add_argument("--out", default=None); ap.add_argument("--debug", default=None); ap.add_argument("--compare", default=None); ap.add_argument("--views", action="store_true", help="measure 3/4, profile, back into --out (front kept)")
    a = ap.parse_args()
    if a.refit: refit_legs(a.out or os.path.join(ROOT, "tools/svg2d/lib/crime/cast/sheets/%s.json" % a.fig)); return
    if a.fig in ("talker", "teller"): main_heads(a.fig, a.out); return
    global PFX; PFX = a.fig
    a.cfg = a.cfg or (a.fig + "-front"); a.out = a.out or os.path.join(ROOT, "tools/svg2d/lib/crime/cast/sheets/%s.json" % a.fig)
    if a.views: main_views(a.out, OVERLAY_JPG.replace("lean", a.fig)); return
    if a.compare: compare(a.compare, a.cfg); return
    cfg = CFG[a.cfg]; o = measure_view(cfg, a.cfg.split("-")[0])
    prop, rest = fit_prop(o)
    view = {k: v for k, v in o.items() if not k.startswith("_")}; view["rest"] = rest
    if cfg.get("fig") == "compact": view["lines"] = curate_c(o, a.cfg)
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


# ---- THE TALKER and THE TELLER: the identity layer (hair, face, ears) measured from the model sheets onto the lean / compact base heads -------------------------------
# USAGE  python3 tools/svg2d/sheetmeasure.py --fig talker|teller [--out lib/crime/cast/sheets/<fig>.json]
#  turnaround heads (front, 3q, profile, back) -> hair silhouette (fixed 120 points from the top, clockwise, adjSkin flags where the outline touches the face), hairFront (hair over the face side), hair shade blobs, strand lines, ear;
#  the neutral close-up (3q, same drawing as the other three) -> the 3q node's hair + features (brows, eyes with lids and iris + catch light, nose line, mouth line, cheek line, jaw shade); front / profile features are DERIVED from the 3q ones by a cylinder turn;
#  expressions = feature deltas of the amused / concerned / speaking close-ups against the neutral one. All in head heights in the base head's frame (see registration in the json).
#  Colours: k-means in Lab (fixed RNG seed) on the sheet. Deterministic. Not measured yet: accessories (collar, tie, earring), lip colour is a median of the lip pixels.
from scipy.ndimage import binary_fill_holes
DESIGN = os.path.join(ROOT, "tools/svg2d/lib/crime/design")

def hd_prep(png, box, S=4):
    im = cv2.imread(os.path.join(DESIGN, png)); x0, y0, x1, y1 = box; c = im[y0:y1, x0:x1]
    c4 = cv2.resize(c, None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC); lab = cv2.cvtColor(c4, cv2.COLOR_BGR2LAB).astype(np.float32)
    paper = np.median(np.concatenate([lab[:6].reshape(-1, 3), lab[:, :3].reshape(-1, 3)]), axis=0)
    d = np.linalg.norm(lab - paper, axis=2); fg = d > 9
    lb = measure.label(fg, connectivity=1); fg = lb == (np.argmax(np.bincount(lb.ravel())[1:]) + 1)
    fg = morphology.remove_small_holes(morphology.binary_closing(fg, morphology.disk(2)), 400)
    return c4, lab, fg

def hd_classes(lab, fg, seeds, box, S=4):
    """k-means (fixed seed) in Lab on the figure pixels -> role label images: skin, skinShade, hair, ink (darkest = lines + hair shade), cream (eye white / collar)"""
    cv2.setRNGSeed(5); X = lab[fg]
    _, lb, cen = cv2.kmeans(X, 8, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 60, 0.05), 3, cv2.KMEANS_PP_CENTERS)
    lbl = np.full(fg.shape, -1, np.int32); lbl[fg] = lb[:, 0]
    at = lambda p: int(lbl[int((p[1] - box[1]) * S), int((p[0] - box[0]) * S)])
    role = {}
    role["skin"] = at(seeds["face"]); role["hair"] = at(seeds["hair"])
    ink = int(np.argmin(cen[:, 0])); role["ink"] = ink
    cand = [i for i in range(8) if i not in role.values() and 125 < cen[i][0] < cen[role["skin"]][0] - 15 and cen[i][2] >= 148 and cen[i][1] <= role_a_max(cen, role)]
    role["shade"] = cand[0] if cand else role["skin"]
    return lbl, cen, role

def role_a_max(cen, role): return 143

def hd_auto(lab, fg, ycut_px, S=4):
    """8 Lab clusters (fixed RNG seed) -> role images. skin = brightest warm cluster with most pixels above the cut; hair = dark non-ink cluster with most pixels above the cut; ink = darkest; shade = warm cluster darker than skin"""
    cv2.setRNGSeed(5); X = lab[fg]
    _, lb, cen = cv2.kmeans(X, 8, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 60, 0.05), 3, cv2.KMEANS_PP_CENTERS)
    lbl = np.full(fg.shape, -1, np.int32); lbl[fg] = lb[:, 0]
    up = lbl[:int(ycut_px)]; cnt = lambda i: int((up == i).sum())
    warm = [i for i in range(8) if cen[i][2] >= 148 and 120 < cen[i][0] < 235 and cen[i][1] <= 144]
    skin = max([i for i in warm if cen[i][0] > 175] or warm or [int(np.argmax(cen[:, 2]))], key=cnt)
    shade = [i for i in warm if i != skin and cen[i][0] < cen[skin][0] - 12]
    shade = max(shade, key=lambda i: cnt(i)) if shade else skin
    ink = int(np.argmin(cen[:, 0]))
    hairc = [i for i in range(8) if i != ink and cen[i][0] < 112 and cen[i][1] < 141.5 and cen[i][2] < 148]
    hair = max(hairc, key=cnt)
    return lbl, cen, dict(skin=skin, shade=shade, ink=ink, hair=hair, hairs=[i for i in hairc if i != skin and (cnt(i) > 0.15 * cnt(hair))])   # hairs: every hair-toned cluster (the mid and the dark band of the hair, e.g. the Teller's back hair bottom), not only the biggest


HEADS = {
 "talker": dict(base="lean", png="ref-C-talker-sheet.png", sole=482.0, pxN=None,
   turn={"front": ((250, 50, 345, 140), 127, None), "threeQuarter": ((555, 50, 650, 140), 130, (597, 95)), "profile": ((880, 50, 975, 140), 130, (923, 97)), "back": ((1195, 50, 1295, 140), 134, None)},
   close={"neutral": (180, 806, 380, 1024), "amused": (490, 806, 690, 1024), "concerned": (810, 806, 1010, 1024), "speaking": (1135, 806, 1335, 1024)}, cy=950, off=(180, 800),
   lm=dict(eyeN=(120, 86), eyeF=(149, 86), browN=(118, 75), browF=(148, 73), nose=(150, 116), mouth=(135, 131), ear=(70, 108), cheek=(95, 108))),
 "teller": dict(base="compact", png="ref-C-teller-sheet.png", sole=463.0, pxN=None,
   turn={"front": ((330, 50, 420, 135), 122, None), "threeQuarter": ((590, 50, 685, 135), 123, (632, 98)), "profile": ((855, 50, 945, 135), 123, (911, 99)), "back": ((1110, 50, 1205, 135), 123, None)},
   close={"neutral": (205, 806, 400, 1024), "amused": (515, 806, 710, 1024), "concerned": (820, 806, 1015, 1024), "speaking": (1125, 806, 1320, 1024)}, cy=965, off=(205, 805),
   lm=dict(eyeN=(120, 77), eyeF=(152, 79), browN=(120, 64), browF=(150, 62), nose=(150, 106), mouth=(135, 121), ear=(72, 112), cheek=(102, 115))),
}
def A(lmv, off): return (lmv[0] + off[0], lmv[1] + off[1])

def hd_head(png, box, ycut, S=4, ear=None, close=False, multi=False):
    """segment one head image -> dict of masks (4x crop px)"""
    c4, lab, fg = hd_prep(png, box); lbl, cen, role = hd_auto(lab, fg, (ycut - box[1]) * S)
    x0, y0 = box[0], box[1]; H, W = fg.shape; r, lw4, dt, _ = ridge_offset(lab, fg)
    yy = np.arange(H)[:, None] * np.ones((1, W)); cut = yy < (ycut - y0) * S
    ink = lbl == role["ink"]; hairc = np.isin(lbl, role["hairs"]); skin = (lbl == role["skin"]) | (lbl == role["shade"])
    hm = morphology.opening((hairc | ink) & cut, morphology.disk(6)); lb = measure.label(hm, connectivity=1)
    sizes = np.bincount(lb.ravel()); sizes[0] = 0; hm = np.isin(lb, [j for j in range(1, len(sizes)) if sizes[j] >= (0.2 if multi else 1.0) * sizes.max()])
    hm = morphology.remove_small_holes(morphology.closing(hm, morphology.disk(3)), 300)
    hole = binary_fill_holes(hm) & ~hm; hole = morphology.opening(hole, morphology.disk(4))   # the face opening inside a hair ring (front view)
    hmc = morphology.dilation(hm, morphology.disk(3))           # stroke centre of the hair outline
    sk = skin & ~morphology.dilation(ink, morphology.disk(1)) & ~hmc; sk = morphology.opening(sk, morphology.disk(2)); lb = measure.label(sk, connectivity=1)
    sizes = np.bincount(lb.ravel()); sizes[0] = 0; face = lb == int(np.argmax(sizes))
    return dict(hole=morphology.dilation(hole, morphology.disk(3)), c4=c4, lab=lab, fg=fg, lbl=lbl, cen=cen, role=role, hair=hmc, face=morphology.dilation(face, morphology.disk(3)), ink=ink, skin=skin, r=r, lw4=lw4, box=box, ycut=ycut)

def hd_chin(h, S=4):
    """chin = lowest point of the face skin (the jaw line cuts the neck off): abs px"""
    ys, xs = np.nonzero(h["face"]); i = np.argmax(ys); lowx = xs[ys > ys.max() - 6 * S]
    return (lowx.mean() / S + h["box"][0], ys.max() / S + h["box"][1])

CHIN_OVR = {("teller", "profile"): 117.5}
VK = {"front": "front", "threeQuarter": "threeQuarter", "profile": "profile", "back": "back"}
def hd_eroded(m, k): return morphology.erosion(m, morphology.disk(max(1, int(round(k)))))
def hd_closed_shape(mask, N, sig, thr=75, win=None, blur=2.0):
    raw = mask_contour(mask, blur)
    if raw is None or len(raw) < 12: return None
    return fit_closed(raw, N, sigma=sig, win=win or max(5, int(sig * 1.2)), thr=thr)
def hd_open_line(mask, N, sig, minlen=14):
    sk = morphology.skeletonize(morphology.closing(mask, morphology.disk(1))); paths = trace_skeleton(sk, minlen)
    if not paths: return None
    p = max(paths, key=len); p = gsmooth(p, sig, closed=False)
    if p[0, 0] > p[-1, 0] + 1e-9: p = p[::-1]
    s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))]); t = np.linspace(0, s[-1], N)
    return np.stack([np.interp(t, s, p[:, 0]), np.interp(t, s, p[:, 1])], 1)

def hd_reg(nm, heads, base):
    """per view: abs px -> hh relative to the base head's frame. y: chin (hh from the base head's chin in that view); x: face centroid (front), ear (3q, profile), hair bbox centre (back, mirrored like the lean back)"""
    cfg = HEADS[nm]; B = base["views"]; chin = {v: (hd_chin(h) if v != "back" else None) for v, h in heads.items()}
    for (n_, v), y in CHIN_OVR.items():
        if n_ == nm: chin[v] = (chin[v][0], y)
    s = (cfg["sole"] - chin["front"][1]) / B["front"]["landmarks"]["chin"]; reg = {}
    ear_at = lambda pfx, vk, key: CFG[pfx + "-" + vk]["ear_at"][key]
    for v, h in heads.items():
        L = B[VK[v]]["landmarks"]; hh4 = L["hh4"]; x0 = L["x0_px"]; sole = L["sole_px"]
        eb = lambda e: ((4 * e[0] - x0) / hh4, (sole - 4 * e[1]) / hh4)
        pf = cfg["base"]
        if v == "front":
            xa = float(np.nonzero(h["face"])[1].mean()) / 4 + h["box"][0]; xb = 0.0; sg = 1; ya, yb = chin[v][1], L["chin"]
        elif v in ("threeQuarter", "profile"):
            xa = cfg["turn"][v][2][0]; xb = eb(ear_at(pf, "3q" if v == "threeQuarter" else "profile", "earR"))[0]; sg = 1; ya, yb = chin[v][1], L["chin"]
        else:
            xs = np.nonzero(h["hair"])[1]; xa = (xs.min() + xs.max()) / 8 + h["box"][0]
            xb = 0.5 * (eb(CFG[pf + "-back"]["ear_at"]["earL"])[0] + eb(CFG[pf + "-back"]["ear_at"]["earR"])[0]); sg = -1; ya, yb = chin["front"][1], B["front"]["landmarks"]["chin"]
        reg[v] = dict(xa=xa, xb=xb, ya=ya, yb=yb, sg=sg, s=s, chin=chin[v], baseChin=L["chin"])
    return s, reg

def hd_to_hh(R, k=1.0, t=(0.0, 0.0)):
    """4x crop px of an image (box origin ox, oy; close-ups pass k, t = their similarity into the 3q turnaround's abs frame) -> hh"""
    def f(P, box):
        P = np.asarray(P, float); ax = P[..., 0] / 4 * k + box[0] * k + t[0]; ay = P[..., 1] / 4 * k + box[1] * k + t[1]
        return np.stack([R["xb"] + R["sg"] * (ax - R["xa"]) / R["s"], R["yb"] + (R["ya"] - ay) / R["s"]], -1)
    return f

def hd_fit_close(ht, hc):
    """similarity (scale k, shift t) of the close-up's head mask (hair + face) into the turnaround 3q's, max IoU at 2x"""
    mk = lambda h: (h["hair"] | h["face"]).astype(np.float32)
    Mt = cv2.resize(mk(ht), None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA); Mc = cv2.resize(mk(hc), None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA)
    best = (0, None)
    for k in np.arange(0.30, 0.60, 0.004):
        Mk = cv2.resize(Mc, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); pad = np.pad(Mt, ((Mk.shape[0],) * 2, (Mk.shape[1],) * 2))
        inter = cv2.matchTemplate(pad, Mk, cv2.TM_CCORR); un = Mt.sum() + Mk.sum() - inter; iou = inter / np.maximum(un, 1)
        j = np.unravel_index(np.argmax(iou), iou.shape)
        if iou[j] > best[0]: best = (float(iou[j]), (k, j[1] - Mk.shape[1], j[0] - Mk.shape[0]))
    iou, (k, sx, sy) = best   # sx, sy: shift of the scaled close-up's origin in the 2x turnaround crop
    k = float(k); tx = sx / 2 * 1.0 + ht["box"][0]; ty = sy / 2 + ht["box"][1]   # abs_t = k * (abs_c - box_c0) + (box_t0 + shift)  -> expressed below as k*abs_c + t
    t = (tx - k * hc["box"][0], ty - k * hc["box"][1]); return k, t, iou

def hx(c): return "#%02X%02X%02X" % tuple(int(v) for v in cv2.cvtColor(np.uint8([[np.clip(c, 0, 255)]]), cv2.COLOR_LAB2RGB)[0, 0])
def rd(a, n=4): return np.round(np.asarray(a, float), n).tolist()
def hd_silh(h, hh4, N=120, rowfill=False):
    hs = binary_fill_holes(h["hair"])
    if rowfill:   # front view: the hair is a bowl round the face; the outer mass fills between its two sides
        hs = hs.copy()
        for y in range(hs.shape[0]):
            xs = np.nonzero(hs[y])[0]
            if len(xs) > 1 and (np.diff(xs) > 1).any(): hs[y, xs.min():xs.max() + 1] = True
    hs = morphology.opening(hs, morphology.disk(max(2, int(0.03 * hh4)))); lb_ = measure.label(hs, connectivity=1); sz_ = np.bincount(lb_.ravel()); sz_[0] = 0; hs = lb_ == int(np.argmax(sz_))
    pts, fl = hd_closed_shape(hs, N, 0.028 * hh4, thr=75, win=int(0.05 * hh4))
    fd = cv2.distanceTransform((~morphology.dilation(h["face"], morphology.disk(2))).astype(np.uint8), cv2.DIST_L2, 5)
    adj = [bool(fd[min(max(int(p[1]), 0), fd.shape[0] - 1), min(max(int(p[0]), 0), fd.shape[1] - 1)] < 2.2 * h["r"]) for p in pts]
    return hs, pts, fl, adj

def hd_hair_parts(h, hh4, hs, ear):
    """hairFront (the hair lying over the face side: hair inside the convex hull of face + ear), shade blobs, strand lines (ink inside the hair, away from its outline)"""
    out = {}
    pts = np.argwhere(h["face"])[:, ::-1]
    if ear is not None: ex, ey = (ear[0] - h["box"][0]) * 4, (ear[1] - h["box"][1]) * 4; pts = np.vstack([pts, [[ex + dx, ey + dy] for dx in (-24, 24) for dy in (-48, 48)]])
    hull = np.zeros(h["hair"].shape, np.uint8)
    if len(pts) > 20: cv2.fillConvexPoly(hull, cv2.convexHull(pts.astype(np.int32)), 1)
    hf = morphology.opening(h["hair"] & hull.astype(bool), morphology.disk(3)); lb = measure.label(hf, connectivity=1); sz = np.bincount(lb.ravel()); sz[0] = 0
    out["hf"] = (lb == int(np.argmax(sz))) if sz.max() > 0.012 * hh4 ** 2 else None
    inner = hd_eroded(h["hair"], 2.4 * h["r"]); ink = h["ink"] & inner
    sh = morphology.opening(ink, morphology.disk(max(3, int(0.012 * hh4)))); lb = measure.label(sh, connectivity=1); sz = np.bincount(lb.ravel()); sz[0] = 0
    blobs = [lb == j for j in np.argsort(-sz)[:4] if j > 0 and sz[j] > 0.012 * hh4 ** 2]; out["shade"] = blobs
    strand = ink & ~morphology.dilation(sh, morphology.disk(3)); out["strand"] = strand
    return out

def hd_lines(mask, hh4, n=3, N=10):
    sk = morphology.skeletonize(morphology.closing(mask, morphology.disk(2))); paths = trace_skeleton(sk, int(0.15 * hh4)); res = []
    for p in sorted(paths, key=lambda q: -len(q))[:n]:
        p = gsmooth(p, 0.02 * hh4, closed=False)
        if p[0, 1] > p[-1, 1]: p = p[::-1]
        s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))]); t = np.linspace(0, s[-1], N); res.append(np.stack([np.interp(t, s, p[:, 0]), np.interp(t, s, p[:, 1])], 1))
    return res

def hd_features(h, cfg, hh4, sh=(0.0, 0.0)):
    """face features of a close-up: all in 4x crop px. windows from the landmark seeds (cfg lm, sheet px read off the sheet), shapes measured from the Lab clusters"""
    nb = cfg["close"]["neutral"]; lm = {k: ((v[0] + cfg["off"][0] - nb[0] + sh[0]) * 4, (v[1] + cfg["off"][1] - nb[1] + sh[1]) * 4) for k, v in cfg["lm"].items()}; Hh, Ww = h["fg"].shape
    ink = h["ink"] & ~h["hair"]; skin = h["skin"]; lab = h["lab"]; role = h["role"]; lbl = h["lbl"]; f = {}
    def win(c, x0, x1, y0, y1):
        w = np.zeros((Hh, Ww), bool); w[max(0, int(c[1] + y0 * 4)):int(c[1] + y1 * 4), max(0, int(c[0] + x0 * 4)):int(c[0] + x1 * 4)] = True; return w
    nonskin = h["fg"] & ~skin & ~h["hair"]
    Ls = cv2.GaussianBlur(lab[..., 0], (0, 0), 1.0); sL = float(np.median(lab[..., 0][lbl == role['skin']])); dk = lambda d: (Ls < sL - d) & ~h['hair'] & h['fg']
    for side, e, b in (("N", lm["eyeN"], lm["browN"]), ("F", lm["eyeF"], lm["browF"])):
        wb = win(b, -22, 14, -8, 6) & dk(60); wb = morphology.opening(wb, morphology.disk(2)); lb = measure.label(wb, connectivity=1); sz = np.bincount(lb.ravel()); sz[0] = 0
        if sz.max() > 150: f["brow" + side] = hd_closed_shape(lb == int(np.argmax(sz)), 16, 0.02 * hh4, thr=999)[0]
        we = win(e, -19, 13, -7, 7) & nonskin & ~win(b, -30, 20, -30, -3) ; we = morphology.closing(we, morphology.disk(2)); lb = measure.label(we, connectivity=1)
        if lb.max() == 0: continue
        j = lb[int(e[1]), int(e[0])] or int(np.argmax(np.bincount(lb.ravel())[1:])) + 1; em = morphology.remove_small_holes(lb == j, 200)
        f["eye" + side] = hd_closed_shape(em, 20, 0.013 * hh4, thr=999)[0]
        cols = np.nonzero(em.any(0))[0]; top = np.array([[c, np.nonzero(em[:, c])[0].min()] for c in cols], float); top = gsmooth(top, 3.0, closed=False)
        t = np.linspace(0, len(top) - 1, 9); f["lid" + side] = np.stack([np.interp(t, np.arange(len(top)), top[:, 0]), np.interp(t, np.arange(len(top)), top[:, 1])], 1)
        dark = em & (lab[..., 0] < 120); dark = morphology.opening(dark, morphology.disk(4)); lb = measure.label(dark, connectivity=1); sz = np.bincount(lb.ravel()); sz[0] = 0
        if sz.max() > 60:
            ir = lb == int(np.argmax(sz)); ys, xs = np.nonzero(ir); cx, cy = xs.mean(), ys.mean(); rr = min(float(np.sqrt(ir.sum() / np.pi)), 0.075 * hh4)
            f["iris" + side] = np.array([cx, cy, rr]); hl = em & ~ir & False
            lit = ir & (lab[..., 0] > np.median(lab[..., 0][ir]) + 22); f["catch" + side] = np.array([*np.argwhere(lit).mean(0)[::-1], 0.3 * rr]) if lit.sum() >= 4 else None
    wn = win(lm["nose"], -22, 9, -34, 4) & dk(38) & ~win(lm["eyeF"], -30, 30, -12, 7); nl = hd_open_line(wn, 8, 4.0); f["nose"] = nl
    wm = win(lm["mouth"], -24, 22, -9, 9) & dk(24); f["mouth"] = hd_open_line(wm, 9, 3.0, minlen=20)
    mouthdark = win(lm["mouth"], -24, 22, -12, 14) & ~skin & ~h["hair"] & (lab[..., 0] < 150); mouthdark = morphology.opening(mouthdark, morphology.disk(3)); lb = measure.label(mouthdark, connectivity=1); sz = np.bincount(lb.ravel()); sz[0] = 0
    f["mouthOpen"] = hd_closed_shape(lb == int(np.argmax(sz)), 16, 0.013 * hh4, thr=999)[0] if sz.max() > 0.0015 * hh4 ** 2 else None
    wk = win(lm["cheek"], -14, 14, -14, 14) & (ink | (lbl == role["shade"])) & ~h["hair"]; f["cheekLine"] = hd_open_line(morphology.opening(wk, morphology.disk(1)), 6, 3.0, minlen=10)
    # cheek / jaw shadow shapes: skin-shade blobs inside the face hull, away from the neck
    shd = (lbl == role["shade"]) & ~h["hair"] & (np.arange(Hh)[:, None] < (h['ycut'] + 20 - h['box'][1]) * 4); shd = morphology.opening(shd, morphology.disk(4)); lb = measure.label(shd, connectivity=1); sz = np.bincount(lb.ravel()); sz[0] = 0
    f["shade"] = [hd_closed_shape(lb == j, 18, 0.02 * hh4, thr=999)[0] for j in np.argsort(-sz)[:3] if j > 0 and sz[j] > 0.006 * hh4 ** 2]
    lipc = None; wlip = win(lm["mouth"], -20, 18, -7, 9) & ~ink & (lab[..., 1] > np.median(lab[..., 1][skin]) + 2.5)
    f["lipLab"] = np.median(lab[wlip], axis=0) if wlip.sum() > 30 else None
    return f

SHEETS = os.path.join(ROOT, "tools/svg2d/lib/crime/cast/sheets")
HEAD_JPG = "/mnt/project-files/videos/old-cartoon/crime-base/sheetmeasure-heads.jpg"
def hd_edge_err(fit_mask, ref_mask, hh4):
    e = lambda m: segmentation.find_boundaries(m, mode="inner"); a, b = e(fit_mask), e(ref_mask)
    d1 = cv2.distanceTransform((~b).astype(np.uint8), cv2.DIST_L2, 5); d2 = cv2.distanceTransform((~a).astype(np.uint8), cv2.DIST_L2, 5)
    v = np.concatenate([d1[a], d2[b]]) / hh4 * 100; return dict(max=round(float(v.max()), 2), mean=round(float(v.mean()), 2), p99=round(float(np.percentile(v, 99)), 2))
def hd_raster(pts, shape):
    m = np.zeros(shape, np.uint8); cv2.fillPoly(m, [np.round(spline(pts, [False] * len(pts))).astype(np.int32).reshape(-1, 1, 2)], 1); return m.astype(bool)
def hd_shape(P, T, box, fl=None): return dict(pts=rd(T(P, box)), **({"corners": fl} if fl is not None else {}))
def hd_cyl(pts, xa3, yaw3, R, xa_v, yaw_v):
    p = np.asarray(pts, float).copy(); ph = np.arcsin(np.clip((p[..., 0] - xa3) / R, -1, 1)) - np.radians(yaw3)
    p[..., 0] = xa_v + R * np.sin(ph + np.radians(yaw_v)); return p, bool(np.any(np.degrees(ph) + yaw_v > 95))
FEATS = ("browN", "browF", "eyeN", "eyeF", "lidN", "lidF", "nose", "mouth", "mouthOpen", "cheekLine")

def hd_face_opening(h, hh4, N=48, NL=24):
    """front view: where the hair meets the face. The face skin (filled, eyes and brows closed) up to the lowest row where hair touches it -> closed shape N, its points flagged adjHair where it touches hair; hairline = the longest run of touching points (forehead + both temples), an open polyline NL left to right"""
    fc = h["face"] | (h["skin"] & ~h["hair"]); fm = binary_fill_holes(morphology.closing(fc, morphology.disk(max(2, int(0.14 * hh4))))); lb = measure.label(fm, connectivity=1); sz = np.bincount(lb.ravel()); sz[0] = 0; fm = lb == int(np.argmax(sz))
    fm = morphology.opening(fm & ~h["hair"], morphology.disk(max(2, int(0.05 * hh4)))); lb = measure.label(fm, connectivity=1); sz = np.bincount(lb.ravel()); sz[0] = 0; fm = lb == int(np.argmax(sz))   # eyes, brows and the nose line bridged by the closing; the hair stroke stays out
    near = morphology.dilation(h["hair"], morphology.disk(max(2, int(2.5 * h["r"]))))
    ys = np.nonzero(fm & near)[0]
    if len(ys) < 30: return None
    ycut = int(np.percentile(ys, 99.5)); fm = fm.copy(); fm[ycut + 1:] = False
    raw = mask_contour(fm, 2.0)
    if raw is None or len(raw) < 12: return None
    pts, fl = fit_closed(raw, N, sigma=0.02 * hh4, win=max(5, int(0.024 * hh4)), thr=999)
    dt = cv2.distanceTransform((~near).astype(np.uint8), cv2.DIST_L2, 5); tch = lambda q: bool(dt[min(max(int(q[1]), 0), dt.shape[0] - 1), min(max(int(q[0]), 0), dt.shape[1] - 1)] < 1.5)
    adj = [tch(q) for q in pts]
    dense = uniform(np.asarray(raw, float), 1.0); df = np.array([tch(q) for q in dense]); n = len(dense)
    best = (0, 0)
    for st in range(n):   # longest cyclic run of touching points
        if df[st] and not df[st - 1]:
            L = 0
            while L < n and df[(st + L) % n]: L += 1
            if L > best[0]: best = (L, st)
    L, st = best
    if L < 10: return None
    run = dense[[(st + i) % n for i in range(L)]]; run = gsmooth(run, 0.02 * hh4, closed=False)
    if run[0, 0] > run[-1, 0]: run = run[::-1]
    sg = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(run, axis=0).T))]); t = np.linspace(0, sg[-1], NL)
    return dict(pts=pts, adj=adj, ycut=ycut, hairline=np.stack([np.interp(t, sg, run[:, 0]), np.interp(t, sg, run[:, 1])], 1))

def hd_meas_face(h, hh4):
    """what the small turnaround head itself shows (4x crop px): eye line y (dark blobs, brows excluded), brow y, mouth y (the lip line), nose tip and the face's facing-side silhouette (profile: x extent per row, nose tip / lips / chin); None when not found"""
    face = h["face"]; ys, xs = np.nonzero(face)
    if len(ys) < 100: return {}
    y0, y1 = ys.min(), ys.max(); fh = y1 - y0; lab = h["lab"]; L = cv2.GaussianBlur(lab[..., 0], (0, 0), 1.0); sk = float(np.median(L[face])); hull = cv2.fillConvexPoly(np.zeros(face.shape, np.uint8), cv2.convexHull(np.stack([xs, ys], 1).astype(np.int32)), 1).astype(bool)
    dk = (L < sk - 45) & hull & ~morphology.dilation(h["hair"], morphology.disk(3)); dk = morphology.opening(dk, morphology.disk(2)); lb = measure.label(dk, connectivity=1); out = {}
    blobs = []
    for j in range(1, lb.max() + 1):
        yy, xx = np.nonzero(lb == j)
        if len(yy) > 0.0035 * hh4 ** 2: blobs.append((float(yy.mean()), float(xx.mean()), len(yy), float(xx.max() - xx.min()), float(yy.max() - yy.min())))
    eyes = sorted([b for b in blobs if y0 + 0.2 * fh < b[0] < y0 + 0.55 * fh], key=lambda b: -b[2])
    if eyes:   # the eye line: the lowest of the two big dark blobs in the upper-middle face (brows sit above the eyes); in a profile one eye
        top = eyes[:2] if len(eyes) > 1 else eyes; out["eye"] = float(np.mean([b[0] for b in sorted(top, key=lambda b: b[0])[-2:] if True][-1:] if len(top) < 2 else [max(b[0] for b in top)]))
    mo = sorted([b for b in blobs if y0 + 0.62 * fh < b[0] < y0 + 0.95 * fh and b[3] > 0.1 * hh4], key=lambda b: -b[2])
    if mo: out["mouth"] = mo[0][0]
    br = sorted([b for b in blobs if y0 + 0.08 * fh < b[0] < out.get("eye", y0 + 0.5 * fh) - 0.02 * hh4 and b[3] > 0.1 * hh4], key=lambda b: -b[2])
    if br: out["brow"] = br[0][0]
    # facing side silhouette per row (right-most face pixel), for the profile
    rows = np.arange(y0, y1 + 1); xr = np.array([np.nonzero(face[y])[0].max() if face[y].any() else -1 for y in rows], float)
    out["sil"] = np.stack([xr, rows.astype(float)], 1)[xr >= 0]; out["face_box"] = (float(xs.min()), float(y0), float(xs.max()), float(y1))
    return out

ACCDBG = {}
def measure_heads(nm):
    cfg = HEADS[nm]; base = json.load(open(os.path.join(SHEETS, cfg["base"] + ".json"))); BV = base["views"]
    heads = {v: hd_head(cfg["png"], b, yc, ear=e, multi=(v == "front")) for v, (b, yc, e) in cfg["turn"].items()}; s, reg = hd_reg(nm, heads, base); hh4t = 4 * s
    cl = {e: hd_head(cfg["png"], b, cfg["cy"], close=True) for e, b in cfg["close"].items()}
    k, t, iou = hd_fit_close(heads["threeQuarter"], cl["neutral"]); hh4c = hh4t / k
    cen = cl["neutral"]["cen"]; ro = cl["neutral"]["role"]
    cols = dict(skin=hx(cen[ro["skin"]]), skinShade=hx(cen[ro["shade"]]), hair=hx(cen[ro["hair"]]), hairDark=hx(cen[ro["ink"]]))
    doc = dict(name=nm, base=cfg["base"], units="head heights (crown to chin of the base head), +y up; x,y = the base head's frame in that view (chin y of the base head; face centre x (front), ear (3q, profile), mirrored like the base's back view (back))", sheet=cfg["png"], colours=cols,
               registration=dict(hhPx=round(s, 3), rule="hh = (sole - chin) / base chin height in the front view (sole px = %.1f); per view y = base chin of that view + (chin px - y)/hh; x: front = face centroid -> 0, threeQuarter/profile = ear centre seen on the sheet -> the base's ear_at (earR) x, back = hair bbox centre -> base back ear mid x, mirrored (x = -dx). Close-ups: similarity (scale %.4f) into the 3q turnaround, head-mask IoU %.3f" % (cfg["sole"], k, iou), closeupScale=round(k, 4), closeupIoU=round(iou, 3)), views={}, expressions={})
    errs = {}; panels = []
    for v in ("front", "threeQuarter", "profile", "back"):
        src = cl["neutral"] if v == "threeQuarter" else heads[v]; hh4 = hh4c if v == "threeQuarter" else hh4t
        if v == "threeQuarter": T0 = hd_to_hh(reg[v], k, t)
        else: T0 = hd_to_hh(reg[v])
        T = lambda P, box, T0=T0: T0(P, box)
        ear = cfg["turn"][v][2]
        if v == "threeQuarter": ear_px = np.array([(A(cfg["lm"]["ear"], cfg["off"])[0] - src["box"][0]) * 4, (A(cfg["lm"]["ear"], cfg["off"])[1] - src["box"][1]) * 4]); ear_abs = A(cfg["lm"]["ear"], cfg["off"])
        else: ear_abs = ear
        hs, pts, fl, adj = hd_silh(src, hh4); hp = hd_hair_parts(src, hh4, hs, ear_abs if ear_abs else None); P = {}
        P["hair"] = dict(**hd_shape(pts, T, src["box"], fl), adjSkin=adj, fill=cols["hair"], dark=cols["hairDark"], z=11, n=len(pts))
        if v == "front":
            fo = hd_face_opening(src, hh4)
            if fo: P["hair"]["faceOpening"] = dict(**hd_shape(fo["pts"], T, src["box"]), adjHair=fo["adj"], n=len(fo["pts"]), cutY=round(float(T(np.array([[0.0, fo["ycut"]]]), src["box"])[0, 1]), 4), src="measured: skin region between the hair's inner edge (forehead, temples, sides), cut straight at the lowest row where the hair touches the face"); P["hair"]["hairline"] = rd(T(fo["hairline"], src["box"]))
        errs[v] = dict(hair=hd_edge_err(hd_raster(pts, hs.shape), hs, hh4))
        if hp["hf"] is not None:
            q = hd_closed_shape(hp["hf"], 48, 0.02 * hh4, thr=999)
            if q: P["hairFront"] = dict(**hd_shape(q[0], T, src["box"]), fill=cols["hair"], z=12, n=48)
        P.setdefault("hairFront", dict(hidden=True, pts=P["hair"]["pts"][:1] * 48, n=48))
        P["hairShade"] = [dict(**hd_shape(hd_closed_shape(b, 18, 0.02 * hh4, thr=999)[0], T, src["box"]), col=cols["hairDark"]) for b in hp["shade"]]
        P["hairLines"] = [rd(T(l, src["box"])) for l in hd_lines(hp["strand"], hh4)]
        if ear_abs: P["ear"] = dict(at=rd(T(np.array([(ear_abs[0] - src["box"][0]) * 4, (ear_abs[1] - src["box"][1]) * 4]), src["box"])), src="sheet")
        doc["views"][v] = dict(parts=P, reg={k_: (rd(x, 4) if not isinstance(x, (str,)) else x) for k_, x in dict(xa=reg[v]["xa"], xb=reg[v]["xb"], ya=reg[v]["ya"], yb=reg[v]["yb"]).items()}, source=("close-up neutral" if v == "threeQuarter" else "turnaround head"))
        panels.append((v, src, pts, P, errs[v]["hair"]))
    # ---- features, expressions (close-ups; 3q node), derived front/profile
    T3 = hd_to_hh(reg["threeQuarter"], k, t); FE = {}
    SH = {}
    mkf = lambda h: (h["hair"] | h["face"]).astype(np.float32)[::4, ::4]
    for e, h in cl.items():
        SH[e] = (0.0, 0.0) if e == "neutral" else tuple(float(q) for q in cv2.phaseCorrelate(mkf(cl["neutral"]).astype(np.float64), mkf(h).astype(np.float64))[0])
        FE[e] = hd_features(h, cfg, hh4c, SH[e])
    def feats_hh(f, h, sh):
        o = {}
        for key in FEATS:
            if f.get(key) is not None: o[key] = T3(np.asarray(f[key]) - 4 * np.array(sh), cl["neutral"]["box"])
        for key in ("irisN", "irisF", "catchN", "catchF"):
            if f.get(key) is not None: c = T3(f[key][:2] - 4 * np.array(sh), cl["neutral"]["box"]); o[key] = np.array([c[0], c[1], f[key][2] / hh4c])
        o["shade"] = [T3(q - 4 * np.array(sh), cl["neutral"]["box"]) for q in f["shade"]]; return o
    F3 = {e: feats_hh(FE[e], cl[e], SH[e]) for e in FE}; N3 = F3["neutral"]
    lipc = FE["neutral"]["lipLab"]; cols["lip"] = hx(lipc) if lipc is not None else cols["skinShade"]
    def pack(o): return {k_: (rd(v) if not isinstance(v, list) else [rd(x) for x in v]) for k_, v in o.items()}
    doc["views"]["threeQuarter"]["parts"]["features"] = dict(pack(N3), src="measured on the neutral close-up", brow=cols["hairDark"], iris=cols["hairDark"])
    # derived views: cylinder rule
    xa3 = 0.5 * (BV["threeQuarter"]["parts"]["head"]["pts"][0][0] * 0 + (min(p[0] for p in BV["threeQuarter"]["parts"]["head"]["pts"]) + max(p[0] for p in BV["threeQuarter"]["parts"]["head"]["pts"])))
    yaw3 = BV["threeQuarter"]["rest"]["yaw"]; allx = np.concatenate([np.asarray(v)[..., 0].ravel() for k_, v in N3.items() if k_ in FEATS or k_.startswith("iris")] or [np.zeros(1)])
    R = max(0.5 * (BV["front"]["parts"]["head"]["pts"][0][0] * 0 + max(p[0] for p in BV["front"]["parts"]["head"]["pts"]) - min(p[0] for p in BV["front"]["parts"]["head"]["pts"])), 1.05 * float(np.abs(allx - xa3).max()))
    for v, yv in (("front", 0.0), ("profile", 90.0)):
        hp_ = BV[v]["parts"]["head"]["pts"]; xav = 0.5 * (min(p[0] for p in hp_) + max(p[0] for p in hp_)) if v == "profile" else 0.0; o = {}; hid = []
        for key, val in N3.items():
            if key in FEATS: o[key], hf_ = hd_cyl(val, xa3, yaw3, R, xav, yv)
            elif key.startswith(("iris", "catch")): c, hf_ = hd_cyl(val[:2][None, :], xa3, yaw3, R, xav, yv); o[key] = np.array([c[0, 0], c[0, 1], val[2]])
            else: continue
            if hf_: hid.append(key)
        o["shade"] = [hd_cyl(q, xa3, yaw3, R, xav, yv)[0] for q in N3["shade"]]
        doc["views"][v]["parts"]["features"] = dict(pack(o), derived=True, hiddenKeys=hid, rule="cylinder: x' = xAxis + R sin(asin((x - xAxis3q) / R) - yaw3q + yawView), R=%.3f hh (max of the base head half width and 1.05 x the widest feature offset), yaw3q=%.1f deg (the base rig's 3q node), y kept; features with azimuth > 95 deg are hidden" % (R, yaw3), irisColour=cols["hairDark"])
    # ---- check the derived front / profile features against the turnaround heads (eye line, brow line, mouth height; the profile's facing-side silhouette is measured); residual = derived - measured, in hh (+y up)
    for v in ("front", "profile"):
        mf = hd_meas_face(heads[v], hh4t); T0v = hd_to_hh(reg[v]); fe = doc["views"][v]["parts"]["features"]; prov = {}
        yv = lambda yy: float(T0v(np.array([[0.0, yy]]), heads[v]["box"])[0, 1]); ymean = lambda keys: float(np.mean([np.asarray(fe[k])[..., 1].mean() for k in keys if k in fe and k not in fe.get("hiddenKeys", [])] or [np.nan]))
        for name, keys, mk in (("eyeLine", ("eyeN", "eyeF"), "eye"), ("browLine", ("browN", "browF"), "brow"), ("mouthHeight", ("mouth",), "mouth")):
            d = ymean(keys); m = yv(mf[mk]) if mk in mf else None
            prov[name] = dict(src="derived (cylinder turn of the 3q close-up)", derived=round(d, 4), measured=None if m is None else round(m, 4), residual=None if m is None else round(d - m, 4), note="turnaround head blob found" if m is not None else "no clean blob in the turnaround head")
        sil = mf.get("sil")
        if v == "profile" and sil is not None and len(sil) > 20:
            q = gsmooth(sil, 0.012 * hh4t, closed=False); sg = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(q, axis=0).T))]); t = np.linspace(0, sg[-1], 24); q = np.stack([np.interp(t, sg, q[:, 0]), np.interp(t, sg, q[:, 1])], 1)
            doc["views"][v]["parts"]["faceSilhouette"] = dict(pts=rd(T0v(q, heads[v]["box"])), n=24, src="measured: facing-side extent of the turnaround face (forehead to chin: nose, lips, chin), open polyline top to bottom")
            ptip = int(np.argmax(q[:, 0])); prov["noseTip"] = dict(src="measured", at=rd(T0v(q[ptip][None], heads[v]["box"])[0]))
        fe["provenance"] = prov
    doc["views"]["back"]["parts"]["features"] = dict(none=True)
    for e in ("neutral", "amused", "concerned", "speaking"):
        d = {"src": "close-up %s, same registration as the 3q node" % e}
        for key in FEATS + ("irisN", "irisF", "catchN", "catchF"):
            a, b_ = F3[e].get(key), N3.get(key)
            if a is None and b_ is None: continue
            if a is None or b_ is None: d[key] = dict(present=a is not None, pts=None if a is None else rd(a)); continue
            if np.asarray(a).shape == np.asarray(b_).shape: d[key] = rd(np.asarray(a) - np.asarray(b_))
            else: d[key] = dict(pts=rd(a))
        doc["expressions"][e] = d
    acc = acc_measure(nm, doc); ACCDBG[nm] = acc
    for v, o in acc.items():
        doc["views"][v]["parts"]["accessories"] = dict(o["parts"], tipSrc=o["stat"]["tips"], src="turnaround view: colour classes in Lab, contour -> fixed counts (collar 60, tieKnot 14, tieBlade 28, tieShade 16, neckline 24 per side, lines 10); hidden = true: all points at one place")
        pc = o["parts"]["collar"]; Bp = BV[v]["parts"]; sh_ = Bp.get("shirt", {}).get("pts")
        if not pc.get("hidden") and sh_: o["parts"]["collar"]["baseCheck"] = dict(collarTopY=round(min(p_[1] for p_ in pc["pts"]), 4), baseShirtTopY=round(max(p_[1] for p_ in sh_), 4), residual=round(min(p_[1] for p_ in pc["pts"]) - max(p_[1] for p_ in sh_), 4) if False else round(max(p_[1] for p_ in pc["pts"]) - max(p_[1] for p_ in sh_), 4), note="top of the collar vs the base body's shirt top (hh)")
    doc["colours"] = cols; doc["registration"]["expressionShiftPx"] = {e: [round(x, 2) for x in v] for e, v in SH.items()}
    return doc, panels, FE, cl, (k, t), cfg

# ---- accessories (3 Dec/9 Dec): shirt or blouse collar, tie, jacket or vest neckline, earring studs: from the turnaround views (full length of the tie), colour classes in Lab (cv2 8 bit), seeds hand-set in sheet px (the only hand-set numbers),
#  shapes = contour of the class region -> fixed N; registered with the head's per-view registration (reg), so they sit on the base body (lean for the Talker, compact for the Teller).
ACC = {
 "talker": dict(png="ref-C-talker-sheet.png", kind="tie", views={
   "front":        dict(box=(255, 118, 345, 205), cx=299.5, cream=[(293, 155), (310, 155)], tie=(300, 161), jacket=[(269, 161), (329, 161)], tips=[(293, 146), (311, 146)], skin=(300, 126)),
   "threeQuarter": dict(box=(555, 118, 645, 205), cx=608.0, cream=[(602, 147), (621, 155)], tie=(616, 161), jacket=[(579, 165), (636, 165)], tips=[(608, 147), (620, 145)], skin=(603, 126)),
   "profile":      dict(box=(885, 118, 975, 205), cx=930.0, cream=[(932, 139)], tie=(943, 145), jacket=[(921, 161)], tips=[(940, 144), None], skin=(930, 126)),
   "back":         dict(box=(1195, 118, 1285, 205), cx=1234.0, cream=[(1233, 123)], tie=None, jacket=[(1233, 154)], tips=[None, None], skin=(1234, 120))}),
 "teller": dict(png="ref-C-teller-sheet.png", kind="stud", views={
   "front":        dict(box=(325, 95, 435, 175), cx=378.0, cream=[(364, 134), (388, 134), (377, 147)], jacket=[(354, 154), (399, 154)], tips=[(364, 143), (393, 143)], skin=(376, 123), studs=[(358, 102), (395, 102)]),
   "threeQuarter": dict(box=(585, 95, 695, 175), cx=650.0, cream=[(635, 134), (652, 141), (660, 137)], jacket=[(618, 154), (672, 154)], tips=[(641, 144), (664, 141)], skin=(652, 127), studs=[(634, 102), None]),
   "profile":      dict(box=(850, 95, 960, 175), cx=900.0, cream=[(897, 126)], jacket=[(893, 138)], tips=[(916, 140), None], skin=(904, 123), studs=[(897, 103), None]),
   "back":         dict(box=(1105, 95, 1215, 175), cx=1152.0, cream=[(1152, 127)], jacket=[(1152, 144)], tips=[(1139, 130), (1171, 130)], skin=(1152, 121), studs=[None, None])}),
}
def acc_classes(lab):
    L, a, b = lab[..., 0], lab[..., 1], lab[..., 2]
    paper = L > 234; skin = (L > 150) & (a >= 137) & ~paper; cream = (L > 150) & (a < 137) & (b < 150) & ~paper
    brick = (a >= 145) & (L < 150); dark = (L < 135) & (a < 141) & ~brick
    return dict(paper=paper, skin=skin, cream=cream, brick=brick, dark=dark)
def acc_comp(mask, seeds, box, S=4, r=8):
    lb = measure.label(mask, connectivity=1); ids = set()
    for s in seeds:
        if s is None: continue
        x, y = int((s[0] - box[0]) * S), int((s[1] - box[1]) * S); w = lb[max(0, y - r):y + r + 1, max(0, x - r):x + r + 1]; w = w[w > 0]
        if len(w): ids.add(int(np.bincount(w).argmax()))
    return np.isin(lb, list(ids)) if ids else np.zeros_like(mask)
def acc_shape(mask, N, sig, thr=999):
    if mask.sum() < 40: return None
    raw = mask_contour(mask, 1.5)
    if raw is None or len(raw) < 12: return None
    p, fl = fit_closed(raw, N, sigma=sig, win=max(4, int(sig * 1.2)), thr=thr); return p, fl
def acc_chain(mask, win, N, sig, side=0):
    """open polyline: the mask's outline inside the window (x0, x1, y0, y1; 4x px), longest run, resampled to N, ordered from the outer end (side -1: left end first, +1: right end first, 0: left to right)"""
    f = cv2.GaussianBlur(mask.astype(np.float32), (0, 0), 1.5); cs = measure.find_contours(np.pad(f, 1), 0.5); best = None
    for c in cs:
        p = np.stack([c[:, 1] - 1, c[:, 0] - 1], 1); ins = (p[:, 0] > win[0]) & (p[:, 0] < win[1]) & (p[:, 1] > win[2]) & (p[:, 1] < win[3])
        if ins.all(): continue
        k = int(np.argmin(ins)); p, ins = np.roll(p, -k, 0), np.roll(ins, -k, 0); i = 0; n = len(p)
        while i < n:
            if ins[i]:
                j = i
                while j < n and ins[j]: j += 1
                if best is None or j - i > len(best): best = p[i:j]
                i = j
            else: i += 1
    if best is None or len(best) < 8: return None
    best = gsmooth(best, sig, closed=False)
    if side == 0: first = best[0, 0] <= best[-1, 0]
    else: first = (best[0, 0] - best[-1, 0]) * side >= 0
    if not first: best = best[::-1]
    s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(best, axis=0).T))]); t = np.linspace(0, s[-1], N)
    return np.stack([np.interp(t, s, best[:, 0]), np.interp(t, s, best[:, 1])], 1)
def acc_measure(nm, doc):
    """-> {view: {parts, dbg}} accessories in the base head's hh frame"""
    cfg = ACC[nm]; out = {}; hhPx = doc["registration"]["hhPx"]; hh4 = 4 * hhPx; sig = 0.012 * hh4
    for v, c in cfg["views"].items():
        box = c["box"]; c4, lab, fg = hd_prep(cfg["png"], box); lab = cv2.GaussianBlur(lab, (0, 0), 1.0); K = acc_classes(lab); H, W = fg.shape
        rg = doc["views"][v]["reg"]; R = dict(xa=rg["xa"], xb=rg["xb"], ya=rg["ya"], yb=rg["yb"], sg=-1 if v == "back" else 1, s=hhPx); T0 = hd_to_hh(R)
        Tm = lambda P: T0(np.asarray(P, float), box); sd = lambda s: ((s[0] - box[0]) * 4, (s[1] - box[1]) * 4)
        cx4 = (c["cx"] - box[0]) * 4; anchor = rd(Tm([sd((c["cx"], c["skin"][1] + 4))])[0]); P = {}; dbg = dict(c4=c4, shapes={}, pts={}); stat = {}
        def hid(N, key=None, closed=True): return dict(hidden=True, pts=[anchor] * N)
        cream = acc_comp(K["cream"], c["cream"], box); cream = morphology.remove_small_holes(morphology.opening(cream, morphology.disk(1)), 60)
        tie = acc_comp(K["brick"], [c["tie"]], box) if c.get("tie") else np.zeros_like(cream); tie = morphology.opening(tie, morphology.disk(2))
        # shirt / blouse collar: the visible cream (with the tie's part over it), down to the lowest cream row; tips = the lowest point of the collar's free edge (a darker line inside the cream), snapped from the seed
        ylow = int(np.nonzero(cream.any(1))[0].max()) if cream.any() else 0; shirt = (cream | (tie & (np.arange(H)[:, None] <= ylow)))
        shirt = morphology.closing(shirt, morphology.disk(3)); shirt = morphology.remove_small_holes(shirt, 400)
        sh = acc_shape(shirt, 60, sig, thr=70); P["collar"] = dict(pts=rd(Tm(sh[0])), corners=sh[1], n=60, fill=hx(np.median(lab[cream], axis=0))) if sh else hid(60)
        if sh: dbg["shapes"]["collar"] = sh[0]
        medL = np.median(lab[..., 0][cream]) if cream.any() else 200; dl = hd_eroded(cream, 4) & (lab[..., 0] < medL - 12); dl = morphology.skeletonize(morphology.opening(dl, morphology.disk(1)))
        tips = []; stat["tips"] = []
        for s in c["tips"]:
            if s is None: tips.append(None); stat["tips"].append("hidden"); continue
            x, y = sd(s); yy, xx = np.nonzero(dl); m = (np.hypot(xx - x, yy - y) < 28)
            cr = [q for q, f_ in zip(sh[0], sh[1]) if f_ and np.hypot(q[0] - x, q[1] - y) < 40] if sh else []
            if m.sum() <= 6 and cr: q = min(cr, key=lambda q: np.hypot(q[0] - x, q[1] - y)); tips.append((float(q[0]), float(q[1]))); stat["tips"].append("measured, snapped to the collar outline corner %.1f px from the seed" % (np.hypot(q[0] - x, q[1] - y) / 4)); continue
            if m.sum() > 6: i = np.argmax(np.where(m, yy, -1)); tips.append((float(xx[i]), float(yy[i]))); stat["tips"].append("measured, snapped %.1f px from the seed" % (np.hypot(xx[i] - x, yy[i] - y) / 4))
            else: tips.append((x, y)); stat["tips"].append("seeded")
        P["tips"] = [dict(at=rd(Tm([t])[0]), hidden=False) if t is not None else dict(at=anchor, hidden=True) for t in tips]; dbg["pts"]["tips"] = [t for t in tips if t is not None]
        P["apexV"] = dict(at=rd(Tm([(float(np.nonzero(cream[ylow])[0].mean()), float(ylow))])[0])) if cream.any() else dict(at=anchor, hidden=True)   # the lowest visible point of the collar / shirt opening
        # tie: knot above the narrowest row (waist) in the top 45 %, blade below; shade = the darker tone inside
        if tie.any():
            ys = np.nonzero(tie.any(1))[0]; y0, y1 = ys.min(), ys.max(); wd = tie.sum(1).astype(float); lo, hi = y0 + int(0.12 * (y1 - y0)), y0 + int(0.45 * (y1 - y0))
            yw = lo + int(np.argmin(gsmooth(np.stack([np.arange(lo, hi), wd[lo:hi]], 1), 3, closed=False)[:, 1])) if hi > lo + 4 else y0 + int(0.25 * (y1 - y0))
            rows = np.arange(H)[:, None]; kn = tie & (rows <= yw); bl = tie & (rows > yw); kp = acc_shape(kn, 14, sig * 0.7, 70); bp = acc_shape(bl, 28, sig, 70)
            P["tieKnot"] = dict(pts=rd(Tm(kp[0])), corners=kp[1], n=14) if kp else hid(14); P["tieBlade"] = dict(pts=rd(Tm(bp[0])), corners=bp[1], n=28) if bp else hid(28)
            tl = lab[..., 0][tie]; cl2 = np.where(tl < np.median(tl), 0, 1); mlo, mhi = tl[cl2 == 0].mean(), tl[cl2 == 1].mean(); P["tieColour"] = dict(fill=hx(np.median(lab[tie][cl2 == 1], axis=0)), shade=hx(np.median(lab[tie][cl2 == 0], axis=0)), spread=round(float(mhi - mlo), 1))
            shd = tie & (lab[..., 0] < np.median(tl) - 0.5 * (mhi - mlo) * 0.5); shd = morphology.opening(shd, morphology.disk(2)); lb = measure.label(shd, connectivity=1); sz = np.bincount(lb.ravel()); sz[0] = 0
            sp = acc_shape(lb == int(np.argmax(sz)), 16, sig, 999) if sz.max() > 80 and (mhi - mlo) > 10 else None
            P["tieShade"] = dict(pts=rd(Tm(sp[0])), n=16) if sp else hid(16)
            for k_, q in (("tieKnot", kp), ("tieBlade", bp), ("tieShade", sp)):
                if q: dbg["shapes"][k_] = q[0]
        else: P["tieKnot"], P["tieBlade"], P["tieShade"] = hid(14), hid(28), hid(16)
        # jacket / vest neckline: the garment's outline near the neck, per side, from the outer end (shoulder) to the lower end (the V / the lapel)
        gm = K["dark"] if cfg["kind"] == "tie" else K["brick"]; gm = morphology.opening(gm, morphology.disk(2)); ch = {}
        win = (cx4 - 38 * 4, cx4 + 38 * 4, 3, (ylow + 8) if cream.any() and v != "back" else (c["jacket"][0][1] - box[1]) * 4 + 40)
        if v == "back":
            comp = acc_comp(gm, c["jacket"], box); full = acc_chain(comp, win, 2 * 24 + 1, sig, 0)
            if full is not None: ch["L"] = full[:25]; ch["R"] = full[24:][::-1]
        elif v == "profile":
            comp = acc_comp(gm, c["jacket"], box); full = acc_chain(comp, win, 24, sig, 0); ch["R"] = full
        else:
            for sidename, sideval, seed in (("L", -1, c["jacket"][0]), ("R", 1, c["jacket"][1])):
                comp = acc_comp(gm, [seed], box); w2 = (win[0], cx4, win[2], win[3]) if sideval < 0 else (cx4, win[1], win[2], win[3]); ch[sidename] = acc_chain(comp, w2, 24, sig, sideval)
        P["neckline"] = {}
        for sidename in "LR":
            q = ch.get(sidename); P["neckline"][sidename] = dict(pts=rd(Tm(q)), n=24) if q is not None else hid(24); 
            if q is not None: dbg["pts"]["neckline" + sidename] = q
        # ink lines on the garment near the neck (lapel notch, collar band): darker ridge inside the garment, longest paths
        inner = hd_eroded(gm, 3) & (np.arange(H)[:, None] < win[3] + 40) & (np.abs(np.arange(W)[None, :] - cx4) < 40 * 4)
        if gm.any():
            gl = np.median(lab[..., 0][gm]); ink = inner & (lab[..., 0] < gl - 9); ink = morphology.opening(ink, morphology.disk(1)); lns = hd_lines(ink, hh4, n=3, N=10)
        else: lns = []
        P["lines"] = [rd(Tm(l)) for l in lns]; dbg["lines"] = lns; P["garmentColour"] = dict(fill=hx(np.median(lab[gm], axis=0))) if gm.any() else None
        if cfg["kind"] == "stud":
            P["studs"] = []; dbg["studs"] = []
            for side, s in zip("RL", c["studs"]):
                if s is None: P["studs"].append(dict(side=side, hidden=True, at=anchor, r=0.0)); continue
                x, y = sd(s); w = np.zeros((H, W), bool); w[int(y - 8):int(y + 9), int(x - 8):int(x + 9)] = True; L0 = lab[..., 0]
                pk = float(np.max(np.where(w & (L0 < 195) & (L0 > 135), L0, 0))); m = w & (L0 > 0.8 * pk) & (L0 < 195); lb = measure.label(m, connectivity=1); sz = np.bincount(lb.ravel()); sz[0] = 0   # the stud: the pale-gold blob (brighter than the ink and hair round it, darker than the lobe)
                if sz.max() > 8:
                    ys_, xs_ = np.nonzero(lb == int(np.argmax(sz))); cc = Tm([(xs_.mean(), ys_.mean())])[0]; rr = float(np.sqrt(len(xs_) / np.pi)) / hh4
                    P["studs"].append(dict(side=side, hidden=False, at=rd(cc), r=round(rr, 4), fill=hx(np.median(lab[lb == int(np.argmax(sz))], axis=0)))); dbg["studs"].append((xs_.mean(), ys_.mean(), np.sqrt(len(xs_) / np.pi)))
                else: P["studs"].append(dict(side=side, hidden=True, at=anchor, r=0.0, note="not found at the seed"))
        out[v] = dict(parts=P, dbg=dbg, stat=stat)
    return out

def acc_debug(out, nm, path=None):
    ims = []
    for v, o in out.items():
        im = o["dbg"]["c4"].copy(); d = o["dbg"]
        for k, p in d["shapes"].items(): cv2.polylines(im, [np.int32(spline(p, [False] * len(p))).reshape(-1, 1, 2)], True, (0, 160, 0) if k == "collar" else (0, 0, 220), 1, cv2.LINE_AA)
        for k, p in d["pts"].items():
            if k == "tips":
                for t in p: cv2.circle(im, (int(t[0]), int(t[1])), 5, (0, 220, 255), 2, cv2.LINE_AA)
            else: cv2.polylines(im, [np.int32(p).reshape(-1, 1, 2)], False, (255, 120, 0) if k.endswith("L") else (255, 0, 160), 2, cv2.LINE_AA)
        for l in d["lines"]: cv2.polylines(im, [np.int32(l).reshape(-1, 1, 2)], False, (0, 255, 255), 1, cv2.LINE_AA)
        for (x, y, r) in d.get("studs", []): cv2.circle(im, (int(x), int(y)), max(3, int(r) + 3), (255, 255, 0), 1, cv2.LINE_AA)
        cv2.putText(im, "%s %s" % (nm, v), (6, 18), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 0), 2, cv2.LINE_AA); cv2.putText(im, "%s %s" % (nm, v), (6, 18), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 1, cv2.LINE_AA); ims.append(im)
    h = max(i.shape[0] for i in ims); ims = [cv2.copyMakeBorder(i, 0, h - i.shape[0], 0, 4, cv2.BORDER_CONSTANT, value=(255, 255, 255)) for i in ims]
    return ims

def hd_px(R, k, t, box, P):
    P = np.asarray(P, float); ax = R["xa"] + R["sg"] * (P[..., 0] - R["xb"]) * R["s"]; ay = R["ya"] - (P[..., 1] - R["yb"]) * R["s"]
    return np.stack([((ax - t[0]) / k - box[0]) * 4, ((ay - t[1]) / k - box[1]) * 4], -1)
def hd_panel(src, pts, P, err, label, FEpx=None, hh4=220):
    im = src["c4"].copy(); lay = im.copy(); sp = np.round(spline(pts, [False] * len(pts))).astype(np.int32)
    cv2.fillPoly(lay, [sp.reshape(-1, 1, 2)], (50, 70, 120)); out = cv2.addWeighted(im, 0.5, lay, 0.5, 0)
    cv2.polylines(out, [sp.reshape(-1, 1, 2)], True, (30, 30, 230), 1, cv2.LINE_AA)
    if FEpx:
        for kk, v in FEpx.items():
            if kk == "shade":
                for q in v: cv2.polylines(out, [np.int32(spline(q, [False] * len(q))).reshape(-1, 1, 2)], True, (255, 140, 0), 1, cv2.LINE_AA)
            elif v is None or kk.startswith(("catch", "lipLab")): continue
            elif kk.startswith("iris"): cv2.circle(out, (int(v[0]), int(v[1])), max(2, int(v[2])), (0, 0, 255), 1, cv2.LINE_AA)
            else:
                cl_ = kk.startswith(("brow", "eye", "mouthOpen")); q = np.asarray(v)
                cv2.polylines(out, [np.int32(spline(q, [False] * len(q)) if cl_ else q).reshape(-1, 1, 2)], cl_, (0, 170, 0) if cl_ else (200, 0, 200), 1, cv2.LINE_AA)
    cv2.putText(out, label, (6, 18), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 0), 2, cv2.LINE_AA); cv2.putText(out, label, (6, 18), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 1, cv2.LINE_AA)
    cv2.putText(out, "max %.2f mean %.2f %%hh" % (err["max"], err["mean"]), (6, out.shape[0] - 8), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (0, 0, 0), 2, cv2.LINE_AA)
    cv2.putText(out, "max %.2f mean %.2f %%hh" % (err["max"], err["mean"]), (6, out.shape[0] - 8), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (255, 255, 255), 1, cv2.LINE_AA)
    return out
def hd_overlay(all_, jpg=HEAD_JPG):
    rows = []
    for nm, (doc, panels, FE, cl, (k, t), cfg) in all_.items():
        row1 = [hd_panel(src, pts, P, err, "%s %s" % (nm, v)) for v, src, pts, P, err in panels]
        for i, (v, src, pts, P, err) in enumerate(panels):
            if v == "front" and "faceOpening" in P["hair"]:
                rg = doc["views"]["front"]["reg"]; Rd = dict(xa=rg["xa"], xb=rg["xb"], ya=rg["ya"], yb=rg["yb"], sg=1, s=doc["registration"]["hhPx"]); fo = P["hair"]["faceOpening"]
                q = hd_px(Rd, 1.0, (0.0, 0.0), src["box"], fo["pts"]); cv2.polylines(row1[i], [np.int32(spline(q, [False] * len(q))).reshape(-1, 1, 2)], True, (0, 200, 0), 2, cv2.LINE_AA)
                for pt, a_ in zip(q, fo["adjHair"]):
                    if a_: cv2.circle(row1[i], (int(pt[0]), int(pt[1])), 3, (0, 255, 255), -1)
                hl = hd_px(Rd, 1.0, (0.0, 0.0), src["box"], P["hair"]["hairline"]); cv2.polylines(row1[i], [np.int32(hl).reshape(-1, 1, 2)], False, (255, 0, 0), 2, cv2.LINE_AA)
        row2 = []
        for e, h in cl.items():
            hh4c = 4 * doc["registration"]["hhPx"] / k; hs, pts, fl, adj = hd_silh(h, hh4c)
            err = hd_edge_err(hd_raster(pts, hs.shape), hs, hh4c); row2.append(hd_panel(h, pts, {}, err, "%s %s" % (nm, e), FE[e], hh4c))
        rows += [row1, row2, acc_debug(ACCDBG[nm], nm)]
    H = 440
    def fit(p): return cv2.resize(p, (int(p.shape[1] * H / p.shape[0]), H), interpolation=cv2.INTER_AREA)
    lines = [np.hstack([fit(p) for p in r]) for r in rows]; W = max(l.shape[1] for l in lines)
    lines = [cv2.copyMakeBorder(l, 0, 0, 0, W - l.shape[1], cv2.BORDER_CONSTANT, value=(255, 255, 255)) for l in lines]
    os.makedirs(os.path.dirname(jpg), exist_ok=True); cv2.imwrite(jpg, cv2.resize(np.vstack(lines), None, fx=0.6, fy=0.6, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 90]); return jpg


def main_heads(nm, out=None):
    out = out or os.path.join(SHEETS, nm + ".json"); res = {n: measure_heads(n) for n in HEADS}
    doc = res[nm][0]; json.dump(doc, open(out, "w"), separators=(",", ":")); print("wrote", out, os.path.getsize(out), "bytes")
    print("overlay", hd_overlay(res)); print("registration", json.dumps(doc["registration"]))
    for v, _, _, _, e in res[nm][1]: print(nm, v, "hair outline error (%% of head height): max %.2f mean %.2f p99 %.2f" % (e["max"], e["mean"], e["p99"]))

if __name__ == "__main__":
    import warnings; warnings.filterwarnings("ignore"); main()
