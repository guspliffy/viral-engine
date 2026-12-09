#!/usr/bin/env python3
"""handmeasure.py: measure the crime sheets' hand close-ups into a hand library the sheet rig draws -> lib/crime/cast/sheets/hands.json
USAGE  python3 tools/svg2d/handmeasure.py [--only railGrip,flatRest] [--out <hands.json>] [--overlay <jpg>] [--debug <dir>]
Method = sheetmeasure.py's (imported, not edited): crop + upscale (cubic), Lab colour masks, stroke-centre contours (outer edge grown by half the measured line width, so the
fitted curve runs along the middle of the drawn outline), corner-preserving smooth fit to FIXED point counts (fit_closed), inner lines = black-hat ridges -> skeleton -> open curves.
Per hand shape (relaxed flatRest railGrip shaftGrip pinchPalm pinchGive pinchTake boxSupport boxSupportFar openPalm):
  - skin blobs: each connected skin region (fingers merged over the finger-separation strokes) is one PART with a layer: 'behind' (the prop covers it) or 'front' (drawn over the prop);
  - per part: outline pts (closed, counter-clockwise, y up), corner flags, and an edge label per point: free | cuff (where the cuff sits on the wrist) | prop (touching the held prop);
  - inner lines (finger separations, knuckle creases, thumb line) as open curves with a kind and the part they belong to;
  - cuffEdge: the open curve where cuff meets hand; the wrist ORIGIN = the middle of its chord (cuff and hand share it); 'forearm' = the cuff edge's normal into the hand;
  - the hand AXIS = origin -> longest fingertip. Frame: origin (0,0), +y along the axis, hand length = 1 (origin to the longest fingertip), x to the viewer's right (y up);
  - grip: the point on the prop the hand holds, the prop axis (rail/shaft centre line, envelope/box long axis) and half width in the same frame;
  - colours: skin, shade (the darkest skin tone), line (outline stroke), cuff, sampled from the sheet.
Two detail levels from the SAME outline: close (all separations) and full (full-figure shots: silhouette with the finger notches closed + at most one finger separation + the thumb line).
Mirror rule (the library stores each hand as measured, `side` = the anatomical hand): the OTHER hand = negate x of everything (points, lines, grip, forearm); never rotate 180 or flip y.
The thumb then lands on the opposite side, which is the correct mirror hand seen from the same side (back of hand stays back of hand). `thumb` = which side of +x the thumb lies on as stored.
Deterministic: no random, fixed seeds in CFG (the seeds, crop boxes and thresholds are the only hand-set numbers)."""
import argparse, json, os, sys, math
import numpy as np, cv2
from skimage import measure, morphology
from scipy import ndimage as ndi
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sheetmeasure as sm   # imported only: fit_closed, mask_contour, trace_skeleton, gsmooth, uniform, lab2hex, spline, corners_of

ROOT = sm.ROOT
DESIGN = os.path.join(ROOT, "tools/svg2d/lib/crime/design/")
OUT = os.path.join(ROOT, "tools/svg2d/lib/crime/cast/sheets/hands.json")
OVERLAY = "/mnt/project-files/videos/old-cartoon/crime-base/handmeasure.jpg"
HH_PX_BASE = 43.25   # head height (crown to chin) of the lean base in the bases sheet, px at 1x (lean.json front hh_px)

G, I = "ref-C-movement-grips.png", "ref-C-interior-poses.png"
# ---- per hand: sheet, crop box (x0,y0,x1,y1 sheet px), S = upscale, skin seed(s) (crop px at 1x) -> part name, layer; cuff seed; prop kind + seed; thr = skin colour distance limit.
# parts: list of (name, layer, seed).  Seeds in different parts that fall in one merged skin blob become ONE part (first name wins).
CFG = {
 "relaxed": dict(sheet="ref-C-bases.png", box=(335, 430, 372, 480), S=10, side="R", view="dorsal", thumb="-x", thumbtip=(28.5, 31.5), thr=17, minline=0.2, parts=[("hand", "front", (18, 22))], cuff=(18, 11.7), prop=None,
                 note="lean base, front view, figure's right hand hanging (image left); thumb side next to the leg"),
 "flatRest": dict(sheet=I, box=(25, 715, 503, 995), S=4, side="R", view="ulnar edge", thumb=None, thr=17, parts=[("hand", "front", (250, 165))], cuff=(135, 160),
                 prop=dict(kind="surface", seed=(250, 235), tol=26), note="seated, near (right) hand flat on the desk, thumb hidden on the far side"),
 "railGrip": dict(sheet=G, box=(20, 700, 506, 1000), S=4, side="R", view="dorsal", thumb="-x", thumbtip=(375, 125), thr=17,
                 parts=[("palm", "behind", (240, 145)), ("fingers", "front", (335, 215)), ("fingers", "front", (287, 257)), ("fingers", "front", (312, 235)), ("fingers", "front", (359, 206))], cuff=(160, 165),
                 prop=dict(kind="rail", seed=(225, 235), tol=34), note="palm + thumb lie on the rail (the rail's near edge covers the heel of the hand); the four curled fingertips come round under it, in front"),
 "shaftGrip": dict(sheet=G, box=(1030, 700, 1515, 1000), S=4, side="R", view="dorsal", thumb=None, thr=17, parts=[("fist", "front", (260, 150))], cuff=(205, 220),
                 prop=dict(kind="shaft", seed=(272, 50), tol=36), note="four fingers curled round the vertical shaft, all in front of it; the thumb is wrapped out of sight"),
 "pinchPalm": dict(sheet=G, box=(528, 700, 1010, 1000), S=4, side="R", view="dorsal", thumb="-x", thumbtip=(310, 155), thr=17, parts=[("hand", "front", (200, 175))], cuff=(125, 165),
                 prop=dict(kind="sheet", seed=(400, 185), tol=20), note="folder pulled from the shelf: thumb on top of its edge, fingers under it (the folder covers the finger ends)"),
 "pinchGive": dict(sheet=I, box=(995, 715, 1510, 995), S=4, side="R", view="dorsal", thumb="-x", thumbtip=(190, 125), thr=17, parts=[("hand", "front", (125, 150))], cuff=(60, 150),
                 prop=dict(kind="sheet", seed=(260, 135), tol=14), cuffcol_seed=(60, 150), note="giving hand (figure's right, image left): thumb on the envelope, fingers beneath it"),
 "pinchTake": dict(sheet=I, box=(995, 715, 1510, 995), S=4, side="L", view="dorsal", thumb="+x", thumbtip=(327, 137), thr=17, parts=[("hand", "front", (400, 165))], cuff=(465, 190),
                 prop=dict(kind="sheet", seed=(260, 135), tol=14), note="taking hand (figure's left, image right): thumb on the envelope, curled fingers below it"),
 "boxSupport": dict(sheet=I, box=(522, 715, 975, 995), S=4, side="R", view="dorsal", thumb="-x", thumbtip=(170, 215), thr=17, parts=[("hand", "front", (130, 210))], cuff=(75, 185),
                 prop=dict(kind="sheet", seed=(250, 175), tol=18), note="figure's right hand (image left) under the box's side: fingers below, thumb on the box front"),
 "boxSupportFar": dict(sheet=I, box=(522, 715, 975, 995), S=4, side="L", view="dorsal", thumb="+x", thumbtip=(360, 215), thr=17, parts=[("hand", "front", (385, 200))], cuff=(392, 167),
                 prop=dict(kind="sheet", seed=(250, 175), tol=18), note="figure's left hand (image right) at the box's other side, measured too so the mirror rule can be checked"),
 "openPalm": dict(sheet="ref-C-talker-sheet.png", box=(1180, 575, 1235, 615), S=12, side="R", view="palmar", thumb="-x", thumbtip=(26.7, 10.8), thr=22, minline=0.22, parts=[("hand", "front", (27, 21))], cuff=(12, 33), prop=None,
                 note="the talker's open-palm gesture (palm up, small on the sheet: ~30 px long, outline thin)"),
}
ORDER = ["relaxed", "flatRest", "railGrip", "shaftGrip", "pinchPalm", "pinchGive", "pinchTake", "boxSupport", "boxSupportFar", "openPalm"]

# ------------------------------------------------------------------ small helpers
def _k(rad): return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * int(rad) + 1, 2 * int(rad) + 1))
def m_open(m, rad): return cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, _k(rad)) > 0
def m_close(m, rad):
    q = int(rad) + 2; return (cv2.morphologyEx(np.pad(m.astype(np.uint8), q), cv2.MORPH_CLOSE, _k(rad)) > 0)[q:-q, q:-q]
def m_erode(m, rad): return cv2.erode(m.astype(np.uint8), _k(rad)) > 0

def labhex(l): return sm.lab2hex(np.asarray(l, np.float32))
def med_lab(lab, mask): return np.median(lab[mask].reshape(-1, 3), axis=0)
def dist_lab(lab, c, wl=0.35): return np.sqrt(wl * (lab[..., 0] - c[0]) ** 2 + (lab[..., 1] - c[1]) ** 2 + (lab[..., 2] - c[2]) ** 2)
def at(lab, p, S, r=2):
    x, y = int(p[0] * S), int(p[1] * S); return lab[max(0, y - r):y + r + 1, max(0, x - r):x + r + 1].reshape(-1, 3).mean(0)

def load(cfg):
    im = cv2.imread(DESIGN + cfg["sheet"]); x0, y0, x1, y1 = cfg["box"]; c = im[y0:y1, x0:x1]; S = cfg["S"]
    c4 = cv2.resize(c, None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC)
    lab = cv2.cvtColor(c4, cv2.COLOR_BGR2LAB).astype(np.float32)
    return c, c4, lab

def stroke_offset(L, skin, S, maxk=40):
    """distance (px) from the skin boundary out to the centre of the dark outline stroke (median over boundary points of the darkest sample along the outward normal), and its width."""
    cs = measure.find_contours(np.pad(cv2.GaussianBlur(skin.astype(np.float32), (0, 0), 1.5), 1), 0.5)
    c = max(cs, key=len); c = np.stack([c[:, 1] - 1, c[:, 0] - 1], 1); c = sm.uniform(c, 2.0); cs_ = sm.gsmooth(c, 3.0)
    tg = np.roll(cs_, -2, 0) - np.roll(cs_, 2, 0); tg /= (np.linalg.norm(tg, axis=1, keepdims=True) + 1e-9); nrm = np.stack([tg[:, 1], -tg[:, 0]], 1)
    H, W = skin.shape; t_in = skin[np.clip(np.round(cs_[:, 1] + 3 * nrm[:, 1]).astype(int), 0, H - 1), np.clip(np.round(cs_[:, 0] + 3 * nrm[:, 0]).astype(int), 0, W - 1)].mean()
    if t_in > 0.5: nrm = -nrm
    ks = np.arange(0.0, maxk, 0.5); mins = []; wid = []
    for p, n in zip(cs_, nrm):
        xs = np.clip(p[0] + ks * n[0], 0, W - 1); ys = np.clip(p[1] + ks * n[1], 0, H - 1)
        prof = ndi.map_coordinates(L, [ys, xs], order=1); i = int(np.argmin(prof))
        if prof[i] < np.median(prof[:2]) - 35 and 0 < i < len(ks) - 1 and np.mean(prof[-6:]) > prof[i] + 50:
            half = (prof[i] + np.median(prof[:2])) / 2; a = i
            while a > 0 and prof[a] < half: a -= 1
            b = i
            while b < len(ks) - 1 and prof[b] < half: b += 1
            mins.append((ks[a] + ks[b]) / 2); wid.append((b - a) * 0.5)
    return float(np.median(mins)), float(np.median(wid))

def regrow(lab, seed, S, tol, wl=0.5):
    c = at(lab, seed, S, 3); m = dist_lab(lab, c, wl) < tol
    m = m_open(m, 2 * S // 2)
    lb = measure.label(m, connectivity=1); x, y = int(seed[0] * S), int(seed[1] * S)
    if lb[y, x] == 0: return np.zeros_like(m), c
    return lb == lb[y, x], c

# ------------------------------------------------------------------ frame
class Frame:
    """crop px (S-scaled, y down) <-> hand frame (origin = wrist, +y = axis, hand length 1, y up)."""
    def __init__(s, origin, axis_px, L):
        s.o = np.asarray(origin, float); s.L = L; a = np.asarray(axis_px, float); a /= np.linalg.norm(a); s.a = a   # axis in image px (y down)
        s.ang = math.atan2(-a[1], a[0])   # axis angle in y-up coordinates
        s.rot = math.pi / 2 - s.ang       # rotation taking the axis to +y (counter-clockwise, y up)
        s.c, s.s_ = math.cos(s.rot), math.sin(s.rot)
    def fwd(s, p):
        p = np.asarray(p, float); q = (p - s.o) / s.L; x, y = q[..., 0], -q[..., 1]
        return np.stack([s.c * x - s.s_ * y, s.s_ * x + s.c * y], -1)
    def inv(s, q):
        q = np.asarray(q, float); x = s.c * q[..., 0] + s.s_ * q[..., 1]; y = -s.s_ * q[..., 0] + s.c * q[..., 1]
        return np.stack([x * s.L + s.o[0], -y * s.L + s.o[1]], -1)
    def dir_fwd(s, d):
        d = np.asarray(d, float); x, y = d[0], -d[1]; return np.array([s.c * x - s.s_ * y, s.s_ * x + s.c * y])

# ------------------------------------------------------------------ outline helpers
def resample_open(p, n):
    p = np.asarray(p, float); s = np.concatenate([[0], np.cumsum(np.hypot(*(p[1:] - p[:-1]).T))])
    t = np.linspace(0, s[-1], n); return np.stack([np.interp(t, s, p[:, 0]), np.interp(t, s, p[:, 1])], 1)

def fit_edges(raw_px, S):
    """closed outline (dense px) -> (pts, flags) via fit_closed with the sigma tuned to the scale"""
    return None

def label_run(flags, n):
    """longest circular run of True in flags -> (start, length) or None"""
    f = np.asarray(flags, bool)
    if not f.any(): return None
    if f.all(): return (0, n)
    best = (0, 0); i0 = int(np.nonzero(~f)[0][0]); j = 0
    while j < n:
        k = (i0 + j) % n
        if f[k]:
            l = 0
            while j + l < n and f[(i0 + j + l) % n]: l += 1
            if l > best[1]: best = ((i0 + j) % n, l)
            j += l
        else: j += 1
    return best

def tip_corners(c, L):
    return c

def classify_edge(dense, mask, lab, S, r, cuffc, propc, cuff_seed):
    """label each dense contour point free / cuff / prop by the colour just outside the outline stroke."""
    n = len(dense); ps = sm.gsmooth(dense, 6.0); tg = np.roll(ps, -3, 0) - np.roll(ps, 3, 0); tg /= (np.linalg.norm(tg, axis=1, keepdims=True) + 1e-9)
    nrm = np.stack([tg[:, 1], -tg[:, 0]], 1)   # one of the two normals; choose the outward one by testing the mask
    H, W = mask.shape; off = 2.0 * r + 3
    def samp(sg):
        q = np.round(dense + sg * nrm * off).astype(int); q[:, 0] = np.clip(q[:, 0], 0, W - 1); q[:, 1] = np.clip(q[:, 1], 0, H - 1); return q
    qa, qb = samp(1), samp(-1)
    ina = mask[qa[:, 1], qa[:, 0]].mean(); sg = -1 if ina > 0.5 else 1
    q = samp(sg); out = np.stack([cv2.GaussianBlur(lab[..., k], (0, 0), 2)[q[:, 1], q[:, 0]] for k in range(3)], 1)
    dc = dist_lab(out, cuffc, 0.5); lab_ = np.zeros(n, np.int8)   # 0 free, 1 cuff, 2 prop
    if propc is not None: lab_[dist_lab(out, propc, 0.5) < 22] = 2
    iscuff = dc < 20
    # keep only the cuff run nearest the cuff seed
    run = label_run(iscuff, n)
    cs = np.array(cuff_seed) * S
    if run is not None:
        # choose among runs the one whose centroid is closest to the seed
        f = iscuff; runs = []; i0 = int(np.nonzero(~f)[0][0]) if (~f).any() else 0; j = 0
        while j < n:
            k = (i0 + j) % n
            if f[k]:
                l = 0
                while j + l < n and f[(i0 + j + l) % n]: l += 1
                if l > 8: runs.append([(i0 + j + t) % n for t in range(l)])
                j += l
            else: j += 1
        if runs:
            best = min(runs, key=lambda ix: np.linalg.norm(dense[ix].mean(0) - cs) + 1e-3 * (-len(ix)))
            lab_[:] = np.where(lab_ == 2, 2, 0); lab_[best] = 1
    return lab_, nrm * sg, out

# ------------------------------------------------------------------ lines
def ridge_lines(L, comp, r, S, hl, thr_bh, minlen):
    """inner lines of one part: black-hat of L (thin dark ridges) inside the part, away from the outline ring -> skeleton -> paths (px, S-scaled)."""
    k = max(3, int(round(r * 1.1)) + 2)
    Ls = cv2.GaussianBlur(L, (0, 0), 0.8 * S / 2)
    bh = cv2.morphologyEx(Ls, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * k + 1, 2 * k + 1))) - Ls
    inner = cv2.erode(comp.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * int(r + 2.5 * S / 2) + 1,) * 2)) > 0
    m = (bh > thr_bh) & inner
    m = m_close(m, 1); m = morphology.remove_small_objects(m, max_size=int(minlen * 0.6))
    sk = morphology.skeletonize(m)
    return sm.trace_skeleton(sk, int(minlen)), bh

def line_kind(path, frame_pts, tip_dir):
    return "line"

# ------------------------------------------------------------------ one hand
def measure_hand(name, debug=None):
    cfg = CFG[name]; S = cfg["S"]; c, c4, lab = load(cfg); H, W = lab.shape[:2]
    labs = cv2.GaussianBlur(lab, (0, 0), 0.6 * S / 2)
    L = labs[..., 0]
    seeds = cfg["parts"]
    skin_c = np.mean([at(labs, p[2], S, 3) for p in seeds], 0)
    d = dist_lab(labs, skin_c, 0.35)
    skin = d < cfg["thr"]
    skin = m_open(skin, max(2, S // 2))
    lb = measure.label(skin, connectivity=1)
    keep = np.zeros_like(skin)
    for pn, ly, sd in seeds:
        v = lb[int(sd[1] * S), int(sd[0] * S)]
        if v == 0:   # nearest skin pixel to the seed
            ys, xs = np.nonzero(skin); j = np.argmin((xs - sd[0] * S) ** 2 + (ys - sd[1] * S) ** 2); v = lb[ys[j], xs[j]]
        keep |= lb == v
    keep = ndi.binary_fill_holes(keep)
    r, lw = stroke_offset(L, keep, S)
    r = max(r, 1.0 * S / 2)
    # the other skin blobs of the hand (fingers split off by the separation strokes): small blobs lying within a stroke width of the seeded ones, a few passes (chain finger to finger)
    slack = 0.5 * S / 2; cuffc0 = at(labs, cfg["cuff"], S, 3)
    for _ in range(4):
        near = cv2.distanceTransform((~keep).astype(np.uint8), cv2.DIST_L2, 5) <= (2.0 * r + slack)
        for v in np.unique(lb[near & skin]):
            if v == 0 or keep[lb == v].any(): continue
            bm = med_lab(labs, lb == v)
            if (lb == v).sum() < 0.35 * keep.sum() and dist_lab(bm, skin_c, 0.35) < 9 and dist_lab(bm, cuffc0, 0.35) > 1.5 * dist_lab(bm, skin_c, 0.35): keep |= (lb == v)
    keep = ndi.binary_fill_holes(keep)
    union_all = ndi.binary_fill_holes(cv2.distanceTransform((~keep).astype(np.uint8), cv2.DIST_L2, 5) <= (r + slack))   # ALL skin blobs grown to the stroke centre (+slack merges fingers over the separation strokes)
    ulb = measure.label(union_all, connectivity=1)
    # parts: union components carrying a seed
    parts = []; seen = {}
    for pn, ly, sd in seeds:
        v = ulb[int(sd[1] * S), int(sd[0] * S)]
        if v == 0: v = ulb[np.unravel_index(np.argmax(ulb > 0), ulb.shape)]
        if v in seen: continue
        seen[v] = pn; parts.append(dict(name=pn, layer=ly, mask=(ulb == v)))
    # the stroke centre contour = union boundary shrunk back by the slack: use mask_contour at 0.5 on a slightly eroded mask
    for p in parts:
        p["mask"] = m_erode(p["mask"], max(1, int(round(0.5 * S / 2))))
    # colours
    cuffc = at(labs, cfg["cuff"], S, 3)
    prop = cfg["prop"]; propmask = None; propc = None
    if prop:
        propmask, propc = regrow(labs, prop["seed"], S, prop["tol"], 0.5)
    allm = np.zeros_like(keep)
    for p in parts: allm |= p["mask"]
    inter = m_erode(keep, int(3 * S / 2) + 2)
    skin_hex = labhex(med_lab(lab, inter)) if inter.any() else labhex(skin_c)
    Lint = L[inter]; q = np.percentile(Lint, 8) if inter.any() else 0
    shade_lab = med_lab(lab, inter & (L <= q)) if inter.any() else skin_c
    ring = allm & ~m_erode(allm, max(2, int(r)))
    ringL = L[ring]; line_lab = med_lab(lab, ring & (L <= np.percentile(ringL, 30)))
    # outlines
    for p in parts:
        cc = sm.mask_contour(p["mask"], 2.0 * S / 4); p["dense"] = sm.uniform(cc, 1.0)
        p["area"] = float(p["mask"].sum())
        p["edge"], p["nrm"], p["out"] = classify_edge(p["dense"], allm, labs, S, r, cuffc, propc, cfg["cuff"])
    # wrist origin: the cuff edge chord (all parts)
    cs_ = np.array(cfg["cuff"]) * S
    owner = [i for i, p in enumerate(parts) if (p["edge"] == 1).any()]
    if owner:
        bi = min(owner, key=lambda i: np.linalg.norm(parts[i]["dense"][parts[i]["edge"] == 1].mean(0) - cs_))
        for i in owner:
            if i != bi: parts[i]["edge"][parts[i]["edge"] == 1] = 0
    cuffpts = np.vstack([p["dense"][p["edge"] == 1] for p in parts if (p["edge"] == 1).any()]) if any((p["edge"] == 1).any() for p in parts) else None
    if cuffpts is None:
        raise SystemExit(f"{name}: no cuff edge found (cuff seed / colour)")
    # chord ends: the two cuff points farthest apart (the run is a short, nearly straight edge)
    cp = sm.gsmooth(cuffpts, 3.0, closed=False)
    dm = np.linalg.norm(cp[:, None] - cp[None], axis=2); i, j = np.unravel_index(np.argmax(dm), dm.shape); ca, cb = cp[i], cp[j]
    origin = (ca + cb) / 2
    # longest fingertip: the farthest non-cuff outline point from the origin
    best = (0, None)
    for p in parts:
        dd = np.linalg.norm(p["dense"] - origin, axis=1); dd[p["edge"] == 1] = 0
        k = int(np.argmax(dd))
        if dd[k] > best[0]: best = (dd[k], p["dense"][k])
    Lpx, tip = best
    fr = Frame(origin, tip - origin, Lpx)
    chord = cb - ca; fa = np.array([chord[1], -chord[0]]); fa /= np.linalg.norm(fa)
    hc = np.mean([p["dense"].mean(0) for p in parts], 0)
    if np.dot(fa, hc - origin) < 0: fa = -fa     # forearm normal points into the hand
    fa_h = fr.dir_fwd(fa); wrist_bend = math.degrees(math.atan2(fa_h[0], fa_h[1]))   # + = the hand axis is rotated to the viewer's right... of the forearm (see doc)
    out = dict(side=cfg["side"], view=cfg["view"], thumb=cfg["thumb"], note=cfg["note"],
               source=dict(sheet=cfg["sheet"], box=list(cfg["box"]), upscale=S, hand_len_px=round(Lpx / S, 1)),
               colors=dict(skin=skin_hex, shade=labhex(shade_lab), line=labhex(line_lab), cuff=labhex(cuffc)),
               lineWidth=round(2 * r / Lpx, 4), wrist=[0.0, 0.0], axis=[0.0, 1.0], forearm=[round(float(fa_h[0]), 4), round(float(fa_h[1]), 4)], wristBend=round(wrist_bend, 1))
    out["_px"] = dict(fr=fr, parts=parts, c4=c4, lab=labs, S=S, r=r, keep=keep, allm=allm, propmask=propmask, skin_c=skin_c, ca=ca, cb=cb, origin=origin, tip=tip, L=L, cuffc=cuffc, propc=propc)
    return out


# ------------------------------------------------------------------ build one record (close + full) from a measurement
BH_THR = {"flatRest": 6.5, "openPalm": 6.0, "relaxed": 10.0}          # per hand black-hat threshold (L units) for inner lines; default 12
def n_counts(rank): return (120, 64, 48)[min(rank, 2)], (40, 28, 24)[min(rank, 2)]

def poly_close_px(fr, pts, flags):
    return sm.spline(fr.inv(np.asarray(pts)), flags, 6)

def fit_part(p, Lpx, fr, N, sigma, win, thr):
    pts, fl = sm.fit_closed(p["dense"], N, sigma=sigma, win=win, thr=thr)
    # edge label of each fitted point = label of the nearest dense point
    dd = np.linalg.norm(pts[:, None] - p["dense"][None], axis=2); lab_ = p["edge"][np.argmin(dd, axis=1)]
    return pts, fl, lab_

def snap_tip(px, tp):
    """the thumb-tip seed (crop px at 1x) snapped to the nearest outline point (S-scaled px)"""
    q = np.array(tp, float) * px["S"]; allp = np.vstack([p["dense"] for p in px["parts"]]); return allp[int(np.argmin(np.linalg.norm(allp - q, axis=1)))]

def hand_lines(o, name, bh_thr):
    px = o["_px"]; S = px["S"]; Lpx = o["source"]["hand_len_px"] * S; fr = px["fr"]; L = px["L"]; r = px["r"]
    res = []
    for p in px["parts"]:
        ridge_paths, bh = ridge_lines(L, p["mask"], r, S, None, bh_thr, 0.07 * Lpx); p["bh"] = bh
        # strokes BETWEEN skin blobs merged into this part (finger separations of a fist): non-skin pixels inside the part, past the outer stroke ring
        gap = p["mask"] & ~px["keep"] & m_erode(p["mask"], int(r + 1.5)); gap = m_open(gap, max(1, int(r * 0.25)))
        gap_paths = sm.trace_skeleton(morphology.skeletonize(gap), int(0.05 * Lpx)) if gap.any() else []
        gp_pts = np.vstack(gap_paths) if gap_paths else np.zeros((0, 2))
        keep_r = [q for q in ridge_paths if not len(gp_pts) or np.min(np.linalg.norm(gp_pts[::3][:, None] - q[::6][None], axis=2), axis=0).mean() > 0.04 * Lpx]
        for pth in gap_paths + keep_r:
            sp = sm.gsmooth(pth, 4.0, closed=False)
            if np.linalg.norm(sp[0] - sp[-1]) < 0.25 * np.sum(np.hypot(*(sp[1:] - sp[:-1]).T)): continue   # a closed loop (a hole), not a line
            # orient wrist -> far end
            if np.linalg.norm(sp[0] - px["origin"]) > np.linalg.norm(sp[-1] - px["origin"]): sp = sp[::-1]
            # extend an end that stops just short of the outline onto the outline
            for end in (0, -1):
                dd = np.linalg.norm(p["dense"] - sp[end], axis=1); j = int(np.argmin(dd))
                if dd[j] < 3.2 * r + 4 and p["edge"][j] == 0:
                    tg = sp[end] - sp[end - 4 if end == -1 else 4]; ex = p["dense"][j] - sp[end]
                    if dd[j] < 1.0 or np.dot(tg, ex) / (np.linalg.norm(tg) * np.linalg.norm(ex) + 1e-9) > 0.7:   # only a straight continuation
                        sp = np.vstack([sp, p["dense"][j][None]]) if end == -1 else np.vstack([p["dense"][j][None], sp])
            ln = float(np.sum(np.hypot(*(sp[1:] - sp[:-1]).T)))
            if ln < CFG[o['_name']].get('minline', 0.09) * Lpx: continue
            q = resample_open(sp, 14)
            touch = [bool(np.min(np.linalg.norm(p["dense"] - q[e], axis=1)) < 1.5 * r + 3) for e in (0, -1)]
            res.append(dict(part=p["name"], px=q, length=ln / Lpx, touch=touch))
    # kinds, in the hand frame
    for l in res:
        h = fr.fwd(l["px"]); l["pts"] = h; d = h[-1] - h[0]; d /= (np.linalg.norm(d) + 1e-9); l["cos"] = abs(float(d[1])); l["mx"] = float(h[:, 0].mean())
    for l in res:
        if any(l["touch"]) and l["cos"] > 0.5: l["kind"] = "finger"
        elif l["cos"] < 0.5: l["kind"] = "knuckle"
        else: l["kind"] = "crease"
    if cfgt := CFG[o["_name"]].get("thumbtip"):
        # the thumb line = the separation (finger / crease line) that runs nearest the thumb tip (the tip is a hand-set seed; where the line runs is measured)
        tp = fr.fwd(snap_tip(px, cfgt)); cand = [l for l in res if l["kind"] in ("finger", "crease")]
        if cand:
            dmin = [(np.min(np.linalg.norm(l["pts"] - tp, axis=1)), l) for l in cand]; dd, th = min(dmin, key=lambda t: t[0])
            if dd < 0.5: th["kind"] = "thumb"
    return res

def full_level(o, parts_fit, lines):
    """full-figure version: silhouette with the finger notches closed + <= 1 finger separation + the thumb line."""
    px = o["_px"]; S = px["S"]; Lpx = o["source"]["hand_len_px"] * S; fr = px["fr"]; out_parts = {}
    rg = max(3, int(round(0.04 * Lpx)))
    for k, p in enumerate(px["parts"]):
        m = m_close(p["mask"], rg)
        m = ndi.binary_fill_holes(m); cc = sm.mask_contour(m, 2.0 * S / 4); dense = sm.uniform(cc, 1.0)
        # labels carried over from the close outline (nearest point)
        dd = np.linalg.norm(dense[:, None] - p["dense"][None], axis=2); lab_dense = p["edge"][np.argmin(dd, axis=1)]
        pts, fl = sm.fit_closed(dense, n_counts(k)[1], sigma=0.012 * Lpx, win=max(6, int(0.02 * Lpx)), thr=75)
        dd = np.linalg.norm(pts[:, None] - dense[None], axis=2); lab_ = lab_dense[np.argmin(dd, axis=1)]
        out_parts[p["name"]] = (pts, fl, lab_, m)
    sel = []
    fing = [l for l in lines if l["kind"] == "finger"]; thumb = [l for l in lines if l["kind"] == "thumb"]
    if fing: sel.append(max(fing, key=lambda l: l["length"]))
    if thumb: sel.append(thumb[0])
    return out_parts, sel

def contact_info(o):
    """grip point + prop axis in the hand frame. -> dict"""
    px = o["_px"]; cfg = CFG[o["_name"]]; fr = px["fr"]; S = px["S"]; Lpx = o["source"]["hand_len_px"] * S
    if not cfg["prop"]: return None
    contact = np.vstack([p["dense"][p["edge"] == 2] for p in px["parts"] if (p["edge"] == 2).any()]) if any((p["edge"] == 2).any() for p in px["parts"]) else None
    hand_c = np.mean([p["dense"].mean(0) for p in px["parts"]], 0)
    if contact is not None and cfg["prop"]["kind"] == "sheet":   # a pinch: the contacts near the longest tip (thumb / index on the edge)
        nt = contact[np.linalg.norm(contact - px["tip"], axis=1) < 0.45 * Lpx]
        contact = nt if len(nt) > 6 else contact
    cp = contact.mean(0) if contact is not None and len(contact) > 6 else hand_c
    pm = px["propmask"]; kind = cfg["prop"]["kind"]
    yy, xx = np.mgrid[0:pm.shape[0], 0:pm.shape[1]]; near = pm & ((xx - cp[0]) ** 2 + (yy - cp[1]) ** 2 < (1.3 * Lpx) ** 2)
    if near.sum() < 200: near = pm
    ys, xs = np.nonzero(near); P = np.stack([xs, ys], 1).astype(float); c0 = P.mean(0)
    w, v = np.linalg.eigh(np.cov((P - c0).T)); ax = v[:, 1]
    res = dict(kind=kind)
    if kind in ("rail", "shaft"):
        # centre line through the prop's visible mass; grip = the projection of the contact centroid onto it
        t = np.dot(cp - c0, ax); g = c0 + ax * t
        dt = cv2.distanceTransform(near.astype(np.uint8), cv2.DIST_L2, 5); hw = float(dt.max()) + px["r"]
        if ax[0] < 0 or (abs(ax[0]) < 1e-6 and ax[1] < 0): ax = -ax
        res.update(pt=g, axis=ax, halfWidth=hw / Lpx)
    elif kind == "sheet":
        cnt = np.round(P[::7]).astype(np.float32); rect = cv2.minAreaRect(cnt); box = cv2.boxPoints(rect)
        e = [box[(i + 1) % 4] - box[i] for i in range(4)]; li = int(np.argmax([np.linalg.norm(x) for x in e])); ax = e[li] / np.linalg.norm(e[li]); sh = min(np.linalg.norm(x) for x in e)
        corner = box[int(np.argmin(np.linalg.norm(box - cp, axis=1)))]
        if ax[0] < 0: ax = -ax
        res.update(pt=cp, axis=ax, halfWidth=sh / 2 / Lpx, corner=corner, cornerHidden=bool(px["allm"][int(np.clip(corner[1], 0, px["allm"].shape[0] - 1)), int(np.clip(corner[0], 0, px["allm"].shape[1] - 1))]))
    else:   # surface: contact line direction
        if contact is not None and len(contact) > 10:
            c1 = contact.mean(0); w2, v2 = np.linalg.eigh(np.cov((contact - c1).T)); ax = v2[:, 1]
        if ax[0] < 0: ax = -ax
        res.update(pt=cp, axis=ax, halfWidth=None)
    out = dict(kind=kind, pt=[round(float(v), 4) for v in fr.fwd(res["pt"])], axis=[round(float(v), 4) for v in fr.dir_fwd(res["axis"])],
               halfWidth=None if res["halfWidth"] is None else round(res["halfWidth"], 4))
    if "corner" in res: out["corner"] = [round(float(v), 4) for v in fr.fwd(res["corner"])]; out["cornerHidden"] = res["cornerHidden"]
    out["_px"] = dict(pt=res["pt"], axis=res["axis"], corner=res.get("corner"))
    return out

def rj(a, nd=4): return np.round(np.asarray(a, float), nd).tolist()

def build(name, bh_thr=None):
    o = measure_hand(name); o["_name"] = name; px = o["_px"]; S = px["S"]; fr = px["fr"]; Lpx = o["source"]["hand_len_px"] * S
    bh = (BH_THR.get(name, 12.0) if bh_thr is None else bh_thr)
    win = max(6, int(0.012 * Lpx)); sigma = max(2.0, 0.006 * Lpx)
    close_parts = {}; order = sorted(range(len(px["parts"])), key=lambda i: -px["parts"][i]["area"])
    for rank, i in enumerate(order):
        p = px["parts"][i]; pts, fl, lab_ = fit_part(p, Lpx, fr, n_counts(rank)[0], sigma, win, 70)
        p["fit"] = (pts, fl, lab_); p["rank"] = rank
    lines = hand_lines(o, name, bh)
    full_parts, full_sel = full_level(o, None, lines)
    grip = contact_info(o)
    # cuff edge curve
    ce = [p["dense"][p["edge"] == 1] for p in px["parts"] if (p["edge"] == 1).any()]; ce = np.vstack(ce)
    ch = px["cb"] - px["ca"]; ce = ce[np.argsort(ce @ ch)]; cuff_px = resample_open(sm.gsmooth(ce, 3.0, closed=False), 8)
    # ---- JSON
    def part_json(p, pts, fl, lab_, layer_z):
        return dict(layer=p["layer"], z=layer_z, n=len(pts), pts=rj(fr.fwd(pts)), corners=[bool(f) for f in fl], edge=["free", "cuff", "prop"] and [["free", "cuff", "prop"][int(e)] for e in lab_])
    close = dict(parts={}, lines=[])
    for p in px["parts"]: close["parts"][p["name"]] = part_json(p, *p["fit"], 1 if p["layer"] == "front" else 0)
    for l in lines: close["lines"].append(dict(part=l["part"], kind=l["kind"], pts=rj(l["pts"]), length=round(l["length"], 3)))
    full = dict(parts={}, lines=[])
    for p in px["parts"]:
        pts, fl, lab_, m = full_parts[p["name"]]; full["parts"][p["name"]] = part_json(p, pts, fl, lab_, 1 if p["layer"] == "front" else 0)
    for l in full_sel: full["lines"].append(dict(part=l["part"], kind=l["kind"], pts=rj(l["pts"][np.round(np.linspace(0, 13, 8)).astype(int)]), length=round(l["length"], 3)))
    if CFG[name].get("thumbtip"): o["thumbTip"] = rj(fr.fwd(snap_tip(px, CFG[name]["thumbtip"])))
    o["close"] = close; o["full"] = full; o["cuffEdge"] = rj(fr.fwd(cuff_px))
    if grip: o["grip"] = {k: v for k, v in grip.items() if k != "_px"}; o["_px"]["grip"] = grip["_px"]
    px["lines"] = lines; px["full_parts"] = full_parts; px["full_sel"] = full_sel; px["cuff_px"] = cuff_px
    return o

# ------------------------------------------------------------------ errors + overlay
def raster(fr, pts, fl, shape):
    m = np.zeros(shape, np.uint8); sp = poly_close_px(fr, fr.fwd(pts) if False else fr.fwd(np.asarray(pts)), fl)
    return m

def errors(o):
    px = o["_px"]; S = px["S"]; fr = px["fr"]; Lpx = o["source"]["hand_len_px"] * S; H, W = px["allm"].shape
    def mk(pts_px, fl): 
        m = np.zeros((H, W), np.uint8); sp = sm.spline(pts_px, fl, 6); cv2.fillPoly(m, [np.round(sp).astype(np.int32).reshape(-1, 1, 2)], 1); return m.astype(bool)
    def bd(a, b):
        ea = measure.find_contours(np.pad(a.astype(float), 1), 0.5); eb = measure.find_contours(np.pad(b.astype(float), 1), 0.5)
        ea = np.vstack(ea) if ea else np.zeros((1, 2)); eb = np.vstack(eb) if eb else np.zeros((1, 2))
        da = ndi.distance_transform_edt(~np.pad(b, 1) ) if False else None
        db = cv2.distanceTransform((~segm(b)).astype(np.uint8), cv2.DIST_L2, 5); da_ = cv2.distanceTransform((~segm(a)).astype(np.uint8), cv2.DIST_L2, 5)
        x = np.concatenate([db[segm(a)], da_[segm(b)]]); return float(x.mean() / Lpx * 100), float(x.max() / Lpx * 100)
    def segm(m): 
        from skimage.segmentation import find_boundaries
        return find_boundaries(m, mode="inner")
    res = {}
    for lev in ("close", "full"):
        ms = np.zeros((H, W), bool); tot = np.zeros((H, W), bool)
        for p in px["parts"]:
            if lev == "close": pts, fl, _ = p["fit"]
            else: pts, fl, _, _ = px["full_parts"][p["name"]]
            ms |= mk(pts, fl); tot |= p["mask"]
        iou = float((ms & tot).sum() / (ms | tot).sum()); mean, mx = bd(ms, tot)
        res[lev] = dict(iou=round(iou, 4), meanPct=round(mean, 2), maxPct=round(mx, 2))
        px["rast_" + lev] = ms
    # lines: mean distance (px -> % hand length) from the fitted curve points to the ridge skeleton of the same part
    ds = []
    for l in px["lines"]:
        p = [q for q in px["parts"] if q["name"] == l["part"]][0]
        ridge = (p["bh"] > 12) & (cv2.erode(p["mask"].astype(np.uint8), np.ones((2 * int(px["r"] + 2) + 1,) * 2, np.uint8)) > 0)
        if ridge.sum() < 10: continue
        dt = cv2.distanceTransform((~ridge).astype(np.uint8), cv2.DIST_L2, 5)
        q = l["px"][2:-2].astype(int); ds.append(dt[np.clip(q[:, 1], 0, H - 1), np.clip(q[:, 0], 0, W - 1)].mean())
    res["lines"] = dict(n=len(px["lines"]), meanPct=round(float(np.mean(ds) / Lpx * 100), 2) if ds else None)
    return res

def panel(o, level, h=340):
    """crop with the fitted fill at 50 % + outlines + lines + cuff edge + origin/axis."""
    px = o["_px"]; fr = px["fr"]; c4 = px["c4"].copy(); lay = c4.copy(); S = px["S"]
    parts = px["parts"]
    for p in sorted(parts, key=lambda p: 0 if p["layer"] == "behind" else 1):
        pts, fl = (p["fit"][:2] if level == "close" else px["full_parts"][p["name"]][:2])
        sp = sm.spline(pts, fl, 6); col = tuple(int(o["colors"]["skin"][i:i + 2], 16) for i in (5, 3, 1))
        cv2.fillPoly(lay, [np.round(sp).astype(np.int32).reshape(-1, 1, 2)], col)
    img = cv2.addWeighted(c4, 0.5, lay, 0.5, 0); lw = max(1, S // 3)
    for p in parts:
        pts, fl = (p["fit"][:2] if level == "close" else px["full_parts"][p["name"]][:2])
        sp = sm.spline(pts, fl, 6); cv2.polylines(img, [np.round(sp).astype(np.int32).reshape(-1, 1, 2)], True, (30, 30, 230), lw, cv2.LINE_AA)
    lines = px["lines"] if level == "close" else px["full_sel"]
    for l in lines:
        cv2.polylines(img, [np.round(l["px"]).astype(np.int32).reshape(-1, 1, 2)], False, {"finger": (200, 0, 200), "thumb": (0, 160, 255), "knuckle": (220, 160, 0), "crease": (0, 200, 200)}[l["kind"]], lw, cv2.LINE_AA)
    cv2.polylines(img, [np.round(px["cuff_px"]).astype(np.int32).reshape(-1, 1, 2)], False, (255, 0, 0), lw + 1, cv2.LINE_AA)
    cv2.circle(img, tuple(int(v) for v in px["origin"]), 3 * lw, (0, 255, 0), -1)
    tipd = fr.inv(np.array([0.0, 1.0])); cv2.arrowedLine(img, tuple(int(v) for v in px["origin"]), tuple(int(v) for v in tipd), (0, 255, 0), lw, tipLength=0.08)
    if "_px" in o.get("grip", {}) or "grip" in px:
        g = px["grip"]; q = np.array(g["pt"]); a = np.array(g["axis"]); Ls = 0.5 * o["source"]["hand_len_px"] * S
        cv2.line(img, tuple(int(v) for v in q - a * Ls), tuple(int(v) for v in q + a * Ls), (0, 140, 255), lw, cv2.LINE_AA); cv2.circle(img, tuple(int(v) for v in q), 3 * lw, (0, 140, 255), -1)
        if g.get("corner") is not None: cv2.circle(img, tuple(int(v) for v in g["corner"]), 3 * lw, (0, 0, 255), 2)
    # crop to the hand bbox + margin
    ys, xs = np.nonzero(px["allm"]); m = int(0.15 * o["source"]["hand_len_px"] * S)
    x0, x1, y0, y1 = max(0, xs.min() - m), min(img.shape[1], xs.max() + m), max(0, ys.min() - m), min(img.shape[0], ys.max() + m)
    img = img[y0:y1, x0:x1]; s = min(h / img.shape[0], 540 / img.shape[1]); return cv2.resize(img, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)

def sheet_overlay(recs, path):
    rows = []; cells = []
    for nm, o in recs:
        e = o["error"]; a = panel(o, "close"); b = panel(o, "full")
        cap = f"{nm} ({o['side']}) close: IoU {e['close']['iou']:.3f} mean {e['close']['meanPct']:.2f}% max {e['close']['maxPct']:.2f}% | lines n={e['lines']['n']} err {e['lines']['meanPct']}% | full: IoU {e['full']['iou']:.3f} mean {e['full']['meanPct']:.2f}% max {e['full']['maxPct']:.2f}%  (% of hand length)"
        w = a.shape[1] + b.shape[1]; cell = np.full((a.shape[0] + 24, w, 3), 255, np.uint8); cell[24:, :a.shape[1]] = a; cell[24:, a.shape[1]:] = b
        cv2.putText(cell, cap, (4, 16), cv2.FONT_HERSHEY_SIMPLEX, 0.44, (20, 20, 20), 1, cv2.LINE_AA); cells.append(cell)
    W = max(c.shape[1] for c in cells)
    for i in range(0, len(cells), 2):
        pair = cells[i:i + 2]; hh = max(c.shape[0] for c in pair); row = np.full((hh, 2 * W + 6, 3), 255, np.uint8)
        for j, c in enumerate(pair): row[:c.shape[0], j * (W + 6):j * (W + 6) + c.shape[1]] = c
        rows.append(row)
    img = np.vstack(rows); cv2.imwrite(path, img, [cv2.IMWRITE_JPEG_QUALITY, 88])

# ------------------------------------------------------------------ main
def mirror_iou(hands, a, b, res=300):
    """IoU of hand a with x negated against hand b, both as stored (hand frame, unit hand length): how well the mirror rule reproduces the opposite hand the sheet drew."""
    def ras(h, sg):
        m = np.zeros((res, res), np.uint8)
        for pr in h["close"]["parts"].values():
            q = np.array(pr["pts"]) * [sg, 1]; q = np.round(q * res * 0.4 + [res / 2, res * 0.75]).astype(np.int32); q[:, 1] = res - q[:, 1]
            cv2.fillPoly(m, [q.reshape(-1, 1, 2)], 1)
        return m > 0
    A, B = ras(hands[a], -1), ras(hands[b], 1); return round(float((A & B).sum() / (A | B).sum()), 3)

MIRROR = ("The library stores each hand as measured; `side` is the anatomical hand (R/L) of the measured figure. To draw the OTHER hand negate x of every point "
          "(outlines, lines, cuffEdge, grip pt/axis/corner, forearm) and keep y, z order and layers; never rotate by 180 degrees or flip y. The thumb lands on the opposite side "
          "(thumb '+x' <-> '-x'), which is the true mirror hand seen from the same side: the back of the hand stays the back of the hand. Draw outlines counter-clockwise (y up); "
          "after a mirror the order is clockwise, reverse the point order (corners/edge arrays with it). Views cannot be swapped by mirroring: a 'dorsal' hand never becomes 'palmar'.")
def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--only"); ap.add_argument("--out", default=OUT); ap.add_argument("--overlay", default=OVERLAY); ap.add_argument("--debug"); a = ap.parse_args()
    names = a.only.split(",") if a.only else ORDER; recs = []
    for nm in names:
        o = build(nm); o["error"] = errors(o); recs.append((nm, o))
        px = o["_px"]; print(f"{nm:14s} side {o['side']} len {o['source']['hand_len_px']:6.1f}px bend {o['wristBend']:6.1f} parts {[(p['name'], p['layer']) for p in px['parts']]} lines {[l['kind'] for l in px['lines']]} err {o['error']}")
    rel = [o for n, o in recs if n == "relaxed"]
    scale = round(rel[0]["source"]["hand_len_px"] / HH_PX_BASE, 3) if rel else None
    doc = dict(name="crime-hands", units="hand length = 1 (wrist origin -> longest fingertip), origin = wrist (centre of the cuff edge), +y = hand axis, x to the viewer's right, y up; outlines counter-clockwise",
               scale=dict(handLengthInHeadHeights=scale, basis="relaxed hand (lean base, bases sheet front view) wrist-origin-to-longest-fingertip / head height (crown to chin, 43.25 px); lean.json rest hand = 0.651 hh is cuff centre to tip",
                          note="every hand shape is drawn at this scale in the rig; the close-ups are zoomed, their own px sizes are in source.hand_len_px"),
               mirror=MIRROR, layers="parts with layer 'behind' are drawn before the prop, 'front' after it; z is the order (0 behind, 1 front). edge: free | cuff (where the cuff sits on the wrist) | prop (touching the held prop; may continue under it)",
               detail="close = every finger separation as in the close-up; full = silhouette with the notches between fingertips closed + at most one finger separation + the thumb line, from the same outline",
               sheet="crime ref-C close-ups", hands={})
    for nm, o in recs:
        d = {k: v for k, v in o.items() if not k.startswith("_")}; d["scale"] = scale; doc["hands"][nm] = d
    doc["mirrorCheck"] = {f"{a} mirrored vs {b}": mirror_iou(doc["hands"], a, b) for a, b in (("pinchGive", "pinchTake"), ("boxSupport", "boxSupportFar")) if a in doc["hands"] and b in doc["hands"]}
    if not a.only:
        os.makedirs(os.path.dirname(a.out), exist_ok=True); json.dump(doc, open(a.out, "w"), separators=(",", ":"))
        print("wrote", a.out, os.path.getsize(a.out) // 1024, "KB")
    ov = a.overlay if not a.only else (a.debug or "/tmp") + "/handmeasure-partial.jpg"
    os.makedirs(os.path.dirname(ov), exist_ok=True); sheet_overlay(recs, ov); print("overlay", ov)

if __name__ == "__main__":
    main()
