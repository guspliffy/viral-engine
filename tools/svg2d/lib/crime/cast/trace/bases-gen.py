# Builds the LEAN and COMPACT base bodies' traces (one-off builder). Needs: python3 with opencv-python-headless numpy vtracer, and torch (cpu) for the x4 upscale.
#   python3 bases-gen.py up [view ...]            x4 upscale (Real-ESRGAN anime 6B, tools/esr/up.py of base-folklore; set ESR_DIR to a folder holding up.py + anime6b.pth)
#                                                 of each key's panel crop -> /mnt/project-files/base-crime/sheets/<who>-<view>-x4.png (kept)
#   python3 bases-gen.py trace <lean|compact> [view ...]   write the seeds configs + trace each view with trace_crime.py (read-only) -> trace/<who>/<view>.json.gz
#                                                 sheet views (front tq profile back): trace/<who>-seeds.json (the bases sheet, ref-C-bases-x4.png)
#                                                 key views (panel crops): trace/<who>/cfg/<view>.json, one per panel crop (its own src)
#   python3 bases-gen.py cfg <lean|compact>       write the configs only
# Notes: seed boxes of the sheet views are in sheet px, every seed in x4 crop px. smooth=3, lineGrow=0, inkL=28 (smooth 5 deletes thin lines); the line: LINE SETTINGS.
# Hpx is fixed per build for the sheet views (lean 177, compact 171); a key's Hpx is set so the figure's height in H matches the sheet views
# (a Codex panel's figures have their own size). floorShadow rgb [208,170,146], paper [253,241,227]. Paper slivers between sleeve and torso are an undrawn part "void".
# trace_vt writes `limbs` rows up to limbMax H (7.6 here: the bodies are 7.4 H tall).
#
# LINE SETTINGS (10 Dec 2026, review-1 A1-A4; the Talker / Teller body traces copy these). The folklore tracer (trace_vt.py, unchanged) is run through
# trace_crime.py (read-only) with LINE_PATCH below (this file's `_tracer` mode) which swaps its line handling: every traced line (contour, crease, seam,
# pleat, pocket flap, finger and face marks) is cut from ONE line mask of the x4 source, the same on head, hands and cloth, for every view and key:
#   lineRGB   [58, 44, 38] = #3a2c26 flat (the sheet's warm dark brown as it reads at sheet size; the folklore default came out near-black #1c1412)
#   lineMask  core 24 (L*, 0-100: every pixel darker than this is line) + ridge 1.5 / ridgeMax 72 / valley 3 (a thin crease or finger line that fades to L 30-70
#             is line where the largest Hessian eigenvalue of L (sigma 1.5, scale-normalised) is > 1.5 AND the pixel is >= 3 L darker than both sides 3 px
#             across it: a true valley, never a step edge or a fill next to a narrow bright gap), link 14 / cone 40 (each stroke end reaches for the nearest
#             other stroke within 14 x4 px that lies within 40 degrees of its own direction, so a dashed crease becomes one stroke while two lines running
#             side by side, the sliver between a sleeve and a vest, are never joined), rmax 2.6 (the mask is rebuilt from its skeleton with the local
#             half-width capped at 2.6 x4 px: contour 5-6 px, a junction blob or armhole wedge no wider, a thin crease keeps its own width; edges smoothed
#             by a 1 px blur), minLen 22 (a component whose skeleton is shorter than 22 x4 px = 1.7 % of body height is a speck: dropped).
#   lineGrow 0 (the old +1 px grow made the line fatter than the sheet's), smooth 3, inkL 28 stays the watershed wall threshold (regions, not drawing).
#   width (measured, same method on sheet and coded renders at H 310 px, 8 sheet views): outer contour median 5.0 px (mean 5.4-6.6) against the sheet's 5.0-5.5 (mean 5.5-7.0);
#   before: 5-7 px, 7 on compact, colour #140f0c-#1c1412. The review's 0.9 % coded vs 0.55 % sheet is not reproduced; if it still reads heavy at phone size, lower lineMask rmax (2.6 -> 2.2) or darken lineRGB.
#   A key's neck: under=dict(UV, neck=[face, ear]) lets the neck run up under the face (compact kneel).
# After the trace the file's `line` is set to the same colour (the rig's hidden-limb tubes stroke with it).
import json, sys, os, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
SHEETS = "/mnt/project-files/base-crime/sheets"
PANELS = "/mnt/project-files/base-crime/codex/out"
ESR = os.environ.get("ESR_DIR", "/mnt/project-files/base-folklore/tools/esr")
def mir(pts, c): return [[c - x, y] for x, y in pts]
LINE_RGB = [58, 44, 38]   # #3a2c26, see LINE SETTINGS
COMMON = dict(smooth=3, lineGrow=0, inkL=28, lineRGB=LINE_RGB, underSpan=['legN', 'legF', 'leg'], lineRmaxPart=dict(umbrella=1.6), lineMask=dict(core=24, ridge=1.5, ridgeMax=72, valley=3, link=14, cone=40, rmax=2.6, minLen=22), K=dict(jacket=6, legN=5, legF=5, leg=5, vest=5), freckles=False, seedScale=4,
              floorShadow=dict(rgb=[208, 170, 146], tol=18, below=0.88))
HP = dict(lean=177, compact=171)
# key views: panel, crop box in panel px [x0, y0, x1, y1]
KEYS = {
  "lean": {
    "stair": ("lean-actions-notie.png", [170, 85, 640, 695]), "umbrella": ("lean-actions-notie.png", [690, 0, 1115, 695]),
    "carry": ("lean-actions-notie.png", [1190, 85, 1490, 695]), "give": ("lean-actions-notie.png", [1690, 85, 2040, 695]),
    "walk1": ("lean-walk.png", [30, 265, 380, 833]), "walk2": ("lean-walk.png", [425, 285, 740, 833]),
    "walk3": ("lean-walk.png", [870, 250, 1050, 833]), "walk4": ("lean-walk.png", [1145, 245, 1490, 833]),
  },
  "compact": {
    "kneel": ("compact-actions.png", [40, 320, 520, 855]), "desk": ("compact-actions.png", [575, 260, 1045, 855]),
    "take": ("compact-actions.png", [1040, 260, 1470, 855]),
    "walk1": ("compact-walk.png", [40, 135, 450, 792]), "walk2": ("compact-walk.png", [500, 155, 845, 792]),
    "walk3": ("compact-walk.png", [995, 115, 1215, 792]), "walk4": ("compact-walk.png", [1340, 100, 1715, 792]),
  },
}
# ---- LINE_PATCH: the line handling of the folklore tracer, replaced for the crime bases (see LINE SETTINGS at the top) ----
LINE_HELPER = """
import cv2, numpy as np
from skimage.morphology import skeletonize as _skel
from skimage.feature import hessian_matrix as _hm, hessian_matrix_eigvals as _hev
from scipy.ndimage import distance_transform_edt as _edt
def _ell(k): return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))
def crime_line_mask(L, bg, excl, P):
    core, ridge, ridgeMax, rmax, minLen = P.get("core", 24), P.get("ridge", 1.5), P.get("ridgeMax", 72), P.get("rmax", 2.6), P.get("minLen", 22)
    link, cone, valley = P.get("link", 14), P.get("cone", 40), P.get("valley", 3)
    Li = L.astype(np.float32)
    Hrr, Hrc, Hcc = _hm(Li, sigma=1.5, order="rc", use_gaussian_derivatives=False)
    ev = _hev((Hrr, Hrc, Hcc))[0] * 1.5 ** 2   # largest Hessian eigenvalue: > 0 across a dark thin line
    th = 0.5 * np.arctan2(2 * Hrc, Hrr - Hcc)  # direction (in rows, cols) of that eigenvector = across the line
    yy, xx = np.mgrid[0:Li.shape[0], 0:Li.shape[1]].astype(np.float32)
    def at(d): return cv2.remap(Li, xx + d * np.sin(th).astype(np.float32), yy + d * np.cos(th).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    vall = (at(3) - Li > valley) & (at(-3) - Li > valley)   # a true valley: lighter on BOTH sides (a step's foot is not a line)
    cand = ((Li < core) | ((ev > ridge) & vall & (Li < ridgeMax))) & ~bg & ~excl
    m = cv2.morphologyEx(cand.astype(np.uint8), cv2.MORPH_CLOSE, _ell(3))
    # gap bridging: each stroke end reaches for the nearest other stroke ahead of it (within `link` px, `cone` degrees of its own direction): a dashed crease
    # becomes one stroke, two lines running side by side (the sliver between a sleeve and a vest) are never joined
    sk = _skel(m > 0); nb = cv2.filter2D(sk.astype(np.uint8), -1, np.ones((3, 3), np.float32), borderType=cv2.BORDER_CONSTANT) - sk
    ends = np.argwhere(sk & (nb == 1)); ncomp, clab = cv2.connectedComponents(sk.astype(np.uint8), connectivity=8)
    pts = np.argwhere(sk); links = np.zeros_like(m)
    from scipy.spatial import cKDTree
    tree = cKDTree(pts) if len(pts) else None
    for (r, c) in ends:
        # direction: from the point 8 px back along the stroke
        near = [i for i in tree.query_ball_point([r, c], 8) if clab[tuple(pts[i])] == clab[r, c]]
        back = pts[near].mean(0) if near else None
        if back is None or np.hypot(*(np.array([r, c]) - back)) < 2: continue
        d = np.array([r, c]) - back; d /= np.hypot(*d); best = None
        for i in tree.query_ball_point([r, c], link):
            q = pts[i]; v = q - np.array([r, c]); dist = np.hypot(*v)
            if dist < 2 or clab[tuple(q)] == clab[r, c] and dist < 10: continue
            if np.degrees(np.arccos(np.clip(v @ d / dist, -1, 1))) > cone: continue
            if best is None or dist < best[0]: best = (dist, q)
        if best is not None: cv2.line(links, (int(c), int(r)), (int(best[1][1]), int(best[1][0])), 1, 1)
    m = (m > 0) | (cv2.dilate(links, _ell(3)) > 0); m = m.astype(np.uint8)
    D = _edt(m); sk = _skel(m > 0)
    dist, li = cv2.distanceTransformWithLabels((~sk).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    rad = np.zeros(li.max() + 1, np.float32); rad[li[sk]] = np.minimum(D[sk], rmax)
    out = (m > 0) & (dist <= rad[li] + 0.5)
    out = cv2.GaussianBlur(out.astype(np.float32), (0, 0), 1.0) > 0.5
    n, lab = cv2.connectedComponents(out.astype(np.uint8), connectivity=8)
    ln = np.bincount(lab[_skel(out)], minlength=n); keep = ln >= minLen; keep[0] = False
    return keep[lab]
def crime_span_clip(m, occ):
    # a part hidden under another (a trouser leg under the hand): its hidden area stays inside the leg's own silhouette, read off the rows the other part does not touch
    # and interpolated across the rows it does (the convex-hull guess otherwise sticks out beside the leg: a flap when the hand moves away)
    h, w = m.shape; xl = np.full(h, np.nan); xr = np.full(h, np.nan); free = np.zeros(h, bool)
    for r in range(h):
        xs = np.nonzero(m[r])[0]
        if len(xs) == 0: continue
        if occ[r, max(0, xs.min() - 4):xs.max() + 5].any(): continue
        xl[r], xr[r] = xs.min(), xs.max(); free[r] = True
    rows = np.arange(h)
    if free.sum() < 2: return np.ones_like(m, bool)
    L_ = np.interp(rows, rows[free], xl[free]); R_ = np.interp(rows, rows[free], xr[free])
    return (np.arange(w)[None, :] >= L_[:, None] - 1) & (np.arange(w)[None, :] <= R_[:, None] + 1)
def crime_cap(mask, rmax):
    # a thick band rebuilt from its skeleton at the line width (the outline the tracer forces around a hidden area is 9 px wide)
    if not mask.any(): return mask
    sk = _skel(mask); D = _edt(mask)
    dist, li = cv2.distanceTransformWithLabels((~sk).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    rad = np.zeros(li.max() + 1, np.float32); rad[li[sk]] = np.minimum(D[sk], rmax)
    return mask & (dist <= rad[li] + 0.5)
def crime_creases(lab_, cols, K, m, n, V):
    # the trouser creases, seat marks and centre seam (the interior lines of a leg: further than 5 px from the part's own edge) are drawn as the sheet draws them: one thin stroke,
    # in a faint tone (the line colour 45 % over the cloth), at the stroke's own width (the link step of the line mask joins a dashed crease into one stroke)
    if not V.get('creaseTint') or not n.startswith('leg'): return lab_, cols
    ln = (lab_ == 0) & (m > 0); inner = _edt(m > 0) > 5
    cr = ln & inner
    if not cr.any(): return lab_, cols
    fillm = (lab_ > 0) & (lab_ < K) & (m > 0)
    if not fillm.any(): return lab_, cols
    main = np.bincount(lab_[fillm]).argmax(); t = V['creaseTint']
    col = np.round(np.array(V.get('lineRGB', [58, 44, 38])[::-1], float) * t + cols[main].astype(float) * (1 - t)).astype(np.uint8)
    lab_ = lab_.copy(); lab_[cr & ((lab_ == 0) | (lab_ < K))] = len(cols)
    return lab_, np.vstack([cols, col[None, :]])
def crime_underlay(mm, paths, T):
    # the flat paths of one part abut exactly; drawn small their seams let the page show through as pale hairlines (along every crease and fill edge). One flat shape of the
    # part's main fill under all of them (its mask eroded 3 px, so it stays inside the outline) closes the seams.
    best, ba = None, -1
    for q in paths:
        xs = [v for c in q["d"] for v in c[1::2]]; ys = [v for c in q["d"] for v in c[2::2]]
        if not xs: continue
        col = q["fill"]; lum = 0.299 * int(col[1:3], 16) + 0.587 * int(col[3:5], 16) + 0.114 * int(col[5:7], 16)
        a = 0.0   # true area (shoelace per sub-path, holes subtract): a thin crease network spanning a leg has a big bounding box but no area
        sp, cur = [], []
        for cm in q["d"]:
            if cm[0] == "M" and cur: sp.append(cur); cur = []
            if cm[0] != "Z": cur.append((cm[-2], cm[-1]))
        if cur: sp.append(cur)
        a = abs(sum(sum(c[i][0] * c[(i + 1) % len(c)][1] - c[(i + 1) % len(c)][0] * c[i][1] for i in range(len(c))) / 2 for c in sp))
        if lum > 60 and a > ba: best, ba = col, a
    if best is None: return []
    er = cv2.erode((mm > 0).astype(np.uint8), _ell(7))
    cs, hier = cv2.findContours(er, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    d = []
    for c in cs:
        if abs(cv2.contourArea(c)) < 150 and len(c) < 40: continue
        pl = cv2.approxPolyDP(c, 0.7, True)[:, 0, :]
        if len(pl) < 3: continue
        d += [["M", *T(*pl[0])]] + [["L", *T(*p)] for p in pl[1:]] + [["Z"]]
    return [{"fill": best, "d": d}] if d else []
def crime_line_apply(lab_, m, ext, LM, K, rmax=2.6, rpart=None):
    old = lab_ == 0
    if rpart is not None and rpart < rmax: LM = crime_cap(LM & m, rpart)   # a part with its own thinner line (the umbrella's ribs)
    keepOld = crime_cap(old & ext, rmax) if ext is not None and ext.any() else np.zeros_like(old)
    new = (LM & m & ~ext if ext is not None and ext.any() else LM & m) | keepOld; drop = old & ~new   # the lines of the part hiding this one (a hand's outline) are not this part's
    if drop.any():
        fill = (lab_ > 0) & (lab_ < K) & ~drop
        if fill.any():
            _, li = cv2.distanceTransformWithLabels((~fill).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
            lut = np.zeros(li.max() + 1, np.uint8); lut[li[fill]] = lab_[fill]; lab_[drop] = lut[li][drop]
    lab_[new & m] = 0
    return lab_
"""
def line_patch(code):
    a0 = 'bg = np.linalg.norm(lab - bgc, axis=2) < V.get("bgTol", 16)\n'
    assert code.count(a0) == 1
    code = code.replace(a0, a0 + (
        "for _poly in V.get('bgKeep', []):   # a cream collar or cuff next to the paper: inside the polygon only a pixel this close to the paper (LAB 3) is paper\n"
        "    _pm = np.zeros(bg.shape, np.uint8); cv2.fillPoly(_pm, [np.int32(_poly)], 1)\n"
        "    bg = np.where(_pm > 0, np.linalg.norm(lab - bgc, axis=2) < 5, bg)\n"))
    a1 = "bgNear = cv2.dilate(bg.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0\n"
    assert code.count(a1) == 1
    code = code.replace(a1, a1 + (
        "LMASK = None\n"
        "if V.get('lineMask'):\n"
        "    LINEC = np.uint8(V.get('lineRGB', [58, 44, 38])[::-1])\n"
        "    LMASK = crime_line_mask(L, bg, (A_ < -2.5) & (B_ < -1.5) & (L > V.get('inkCore', 15)), V['lineMask'])\n"))
    a2 = '    isLine = lum[srt[0]] < V.get("lineLum", 70)\n'
    assert code.count(a2) == 1
    code = code.replace(a2, a2 + "    if LMASK is not None and isLine: lab_ = crime_line_apply(lab_, m, ext, LMASK, K, V['lineMask'].get('rmax', 2.6), V.get('lineRmaxPart', {}).get(n))\n"
                        "    if LMASK is not None and isLine: lab_, cols = crime_creases(lab_, cols, K, m, n, V)\n")
    a3 = "        ext = (hull > 0) & occ\n"
    assert code.count(a3) == 1
    code = code.replace(a3, a3 + "        if n in V.get('underSpan', []): ext &= crime_span_clip(m > 0, occ)\n")
    a4 = '    out["parts"][n] = {"paths": paths}\n'
    assert code.count(a4) == 1
    code = code.replace(a4, a4 + "    if V.get('underlay', True) and paths and n != 'void': out['parts'][n]['paths'] = crime_underlay(mm, paths, T) + paths\n")
    return LINE_HELPER + code
def run_tracer(cfg, view, out, dbg):
    """in-process: trace_crime.py's source with its final exec preceded by line_patch (trace_crime.py itself is not edited)"""
    tc = os.path.join(HERE, "trace_crime.py"); src = open(tc).read()
    ex = 'exec(compile(code, src, "exec"), {"__name__": "__main__"})'
    assert src.count(ex) == 1
    src = src.replace(ex, "code = LINE_PATCH(code)\n" + ex)
    sys.argv = [tc, cfg, view, out, dbg]
    exec(compile(src, tc, "exec"), {"__name__": "__main__", "__file__": tc, "LINE_PATCH": line_patch, "LINE_HELPER": LINE_HELPER})
def x4(who, v): return f"{SHEETS}/{who}-{v}-x4.png"
def up(who, v):
    panel, box = KEYS[who][v]; out = x4(who, v)
    if os.path.exists(out): return
    subprocess.check_call([sys.executable, "-I", f"{ESR}/up.py", f"{PANELS}/{panel}", out, ",".join(map(str, box))])

# ---- the bases sheet's four views (seeds in x4 crop px, boxes in sheet px) ----
def mk(box, seeds, order, **kw):
    d = dict(COMMON, box=box, seeds=seeds, order=order); d.update(kw); return d
def sheet_lean(V):
    V['front']=mk([325,268,475,612],dict(
      face=[[260,100],[300,150],[230,140],[330,140],[290,60]],earN=[[212,135]],earF=[[350,135]],
      neck=[[250,230],[300,225],[285,300]],
      collar=[[235,265],[330,265],[265,420],[300,420],[265,520]],
      belt=[[283,568]],void=[[150,550],[413,550]],
      jacket=[[200,280],[375,285],[215,400],[350,400],[200,550],[190,650],[370,550],[375,650],[210,700],[330,700],[175,582],[385,582]],
      sleeveN=[[90,450],[85,600],[105,340],[100,690],[110,696]],sleeveF=[[472,450],[477,600],[457,340],[462,690],[452,696]],
      handN=[[110,750],[130,790]],handF=[[452,750],[432,790]],
      legN=[[210,1000],[200,1150],[230,850]],legF=[[360,1000],[370,1150],[335,850]],
      bootN=[[190,1300],[165,1335]],bootF=[[380,1300],[405,1335]]),
      ['legN','legF','bootN','bootF','jacket','sleeveN','sleeveF','handN','handF','belt','neck','collar','earN','earF','face'],
      under=dict(jacket=['sleeveN','sleeveF','handN','handF'],legN=['handN'],legF=['handF']))
    V['tq']=mk([595,268,735,612],dict(
      face=[[280,70],[330,150],[260,130],[300,170]],ear=[[228,135]],
      neck=[[275,240],[315,290],[325,310]],
      collar=[[250,250],[330,275],[335,420],[335,520],[345,285]],belt=[[335,565]],
      jacket=[[220,300],[260,380],[215,500],[250,650],[372,450],[372,560],[260,712],[350,705],[205,582],[357,607]],
      sleeveN=[[110,400],[95,550],[130,320],[140,690],[135,697]],sleeveF=[[415,500],[405,380],[420,640],[420,693]],
      handN=[[140,750],[160,780]],handF=[[415,750]],
      legN=[[190,900],[170,1100],[200,850]],legF=[[330,900],[330,1100],[370,800]],
      bootN=[[190,1310],[165,1340],[160,1315]],bootF=[[350,1290],[380,1320],[300,1305]]),
      ['legN','bootN','legF','bootF','jacket','sleeveF','sleeveN','handF','handN','belt','neck','collar','ear','face'],
      under=dict(jacket=['sleeveN','handN','sleeveF','handF'],legN=['handN']))
    V['profile']=mk([880,268,990,612],dict(
      face=[[200,100],[250,150],[170,60]],ear=[[185,140]],neck=[[200,230],[230,225]],
      collar=[[175,235],[250,280],[262,310]],
      jacket=[[108,450],[265,450],[290,520],[250,583],[130,620],[250,670],[270,700]],
      sleeve=[[165,450],[170,330],[180,600],[200,695]],hand=[[205,750],[190,790]],
      leg=[[170,850],[160,1000],[200,1150]],boot=[[180,1300],[250,1290],[290,1300]]),
      ['leg','boot','jacket','neck','collar','hand','sleeve','ear','face'],
      under=dict(jacket=['sleeve','hand'],leg=['hand','sleeve','jacket']))
    V['back']=mk([1125,268,1275,612],dict(
      face=[[300,100],[300,170]],earN=[[237,135]],earF=[[372,135]],neck=[[270,205],[335,205]],collar=[[300,220]],
      jacket=[[250,450],[360,450],[250,600],[360,600],[240,700],[370,700],[300,300]],
      sleeveN=[[115,500],[110,600],[140,350],[120,690]],sleeveF=[[505,500],[510,600],[480,350],[500,690]],
      handN=[[135,770],[150,800]],handF=[[470,770],[485,800]],
      legN=[[230,900],[220,1100]],legF=[[380,900],[390,1100]],
      bootN=[[200,1300],[180,1330]],bootF=[[400,1300],[430,1320]]),
      ['legN','legF','bootN','bootF','jacket','sleeveN','sleeveF','handN','handF','neck','collar','earN','earF','face'],
      under=dict(jacket=['sleeveN','sleeveF','handN','handF'],legN=['handN'],legF=['handF']))

def sheet_compact(V):
    V['front']=mk([325,648,475,980],dict(
      face=[[260,100],[300,150],[230,140],[330,140],[290,60]],earN=[[212,135]],earF=[[350,135]],
      neck=[[260,230],[300,225]],collar=[[240,270],[330,270],[285,320]],
      vest=[[270,420],[250,350],[330,350],[230,480],[340,500],[285,380]],belt=[[285,548]],
      sleeveN=[[140,400],[130,520],[110,590],[130,330],[130,640]],sleeveF=[[430,400],[440,520],[460,590],[430,330],[440,640]],
      handN=[[115,720],[130,770]],handF=[[450,720],[435,770]],
      legN=[[200,700],[190,900],[200,1100],[175,600],[245,600]],legF=[[370,700],[380,900],[370,1100],[395,600],[325,600]],
      bootN=[[180,1230],[150,1260]],bootF=[[400,1230],[430,1260]]),
      ['legN','legF','bootN','bootF','vest','sleeveN','sleeveF','handN','handF','belt','neck','collar','earN','earF','face'],
      under=dict(vest=['sleeveN','sleeveF'],legN=['handN'],legF=['handF']))
    V['tq']=mk([595,648,735,980],dict(
      face=[[280,80],[330,150],[240,110]],ear=[[230,140]],neck=[[270,230],[300,235]],
      collar=[[250,250],[310,290],[330,290],[345,270],[320,320]],
      vest=[[200,300],[250,400],[300,450],[360,340],[350,500],[300,520]],belt=[[300,548]],
      sleeveN=[[150,400],[120,520],[150,620],[200,340]],sleeveF=[[395,400],[420,500],[420,640]],
      handN=[[150,720],[170,770]],handF=[[420,730]],
      legN=[[190,900],[170,1100],[200,850]],legF=[[330,900],[330,1100],[370,800]],
      bootN=[[190,1260],[150,1260]],bootF=[[330,1240],[400,1240]]),
      ['legN','bootN','legF','bootF','vest','sleeveF','sleeveN','handF','handN','belt','neck','collar','ear','face'],
      under=dict(vest=['sleeveN','sleeveF'],legN=['handN']))
    V['profile']=mk([880,648,990,980],dict(
      face=[[200,100],[250,150]],ear=[[190,145]],neck=[[200,225],[225,215]],collar=[[185,240],[250,265],[258,285]],
      vest=[[135,400],[270,420],[255,520],[275,330]],belt=[[260,545]],
      sleeve=[[190,400],[190,600],[190,330]],hand=[[205,745],[190,780]],
      leg=[[200,800],[170,1000],[140,700],[140,620]],boot=[[180,1250],[260,1260]]),
      ['leg','boot','vest','belt','neck','collar','hand','sleeve','ear','face'],
      under=dict(vest=['sleeve'],leg=['hand','sleeve']))
    V['back']=mk([1125,648,1275,980],dict(
      face=[[310,100],[310,170]],earN=[[237,135]],earF=[[372,135]],neck=[[270,205],[345,205]],collar=[[300,225]],
      vest=[[300,300],[300,450],[240,450],[380,450]],belt=[[300,540]],
      sleeveN=[[150,400],[120,550],[130,640],[170,330]],sleeveF=[[470,400],[500,550],[490,640],[450,330]],
      handN=[[140,730],[150,780]],handF=[[470,730],[485,780]],
      legN=[[230,700],[230,900],[220,1100]],legF=[[380,700],[380,900],[390,1100]],
      bootN=[[195,1250],[185,1270]],bootF=[[385,1250],[410,1270]]),
      ['legN','legF','bootN','bootF','vest','sleeveN','sleeveF','handN','handF','belt','neck','collar','earN','earF','face'],
      under=dict(vest=['sleeveN','sleeveF']))

SHEET = {"lean": sheet_lean, "compact": sheet_compact}

# ---- the Codex panels' key views: one config per key (its own x4 crop as src; seeds in x4 crop px; cx = the pelvis centre, the figure's x origin) ----
def kv(who, v, cx, Hpx, seeds, order, **kw):
    import cv2
    h, w = cv2.imread(x4(who, v)).shape[:2]
    d = dict(COMMON, K=dict(COMMON["K"], collar=3), floorFill=0.97,   # the panels' floor line is one full row; set pieces + figure can fill 85% of a row
             box=[0, 0, w // 4, h // 4], seeds=seeds, order=order, cx=cx, Hpx=Hpx); d.update(kw); return d
def keys_lean(K):
    UJ = dict(jacket=["sleeveN", "handN", "sleeveF", "handF"], legN=["handN"], legF=["handN", "handF"])
    FIG = ["jacket", "sleeveN", "handN", "neck", "collar", "ear", "face"]
    K["stair"] = kv("lean", "stair", 640, 310, dict(
        face=[[800, 180], [860, 280], [740, 150]], ear=[[700, 250]], neck=[[760, 390]], collar=[[700, 470], [820, 560], [860, 480], [820, 680]],
        jacket=[[580, 900], [560, 1100], [760, 1150], [850, 750], [500, 600], [640, 1230], [900, 1000], [740, 700], [640, 1010]],
        sleeveN=[[400, 900], [395, 1100], [395, 1252]], handN=[[410, 1400], [380, 1450]],
        sleeveF=[[1050, 830], [950, 800], [1180, 820], [1213, 860]], handF=[[1300, 810], [1380, 800], [1430, 850], [1330, 880]],
        legN=[[800, 1350], [1000, 1380], [950, 1700], [1000, 1800]], legF=[[500, 1700], [400, 2000], [330, 2150], [560, 1450]],
        bootN=[[900, 1990], [1000, 2000], [800, 2000]], bootF=[[200, 2330], [300, 2350], [150, 2310]],
        void=[[1650, 720], [1380, 1000], [1100, 1180], [1340, 1020], [1350, 1130], [1350, 1500], [1340, 1650], [1340, 1760],
              [1650, 880], [1650, 1000], [1650, 1450], [1650, 1560], [700, 2070], [700, 2200], [1200, 1860], [1300, 2100], [1650, 1630], [1650, 1900], [400, 2330]]),
        ["void", "legF", "bootF", "sleeveF", "handF", "legN", "bootN"] + FIG, under=UJ)
    K["umbrella"] = kv("lean", "umbrella", 480, 310, dict(
        face=[[680, 540], [760, 690], [600, 600], [800, 600]], ear=[[610, 650]], neck=[[700, 790]], collar=[[680, 880], [760, 900], [820, 880], [740, 1120]],
        jacket=[[520, 1000], [620, 1300], [700, 1450], [560, 1100], [640, 960], [560, 1500], [770, 1100], [780, 1400]],
        sleeveN=[[330, 1200], [310, 1450], [350, 1050], [320, 1590]], handN=[[300, 1720], [280, 1800], [340, 1700]],
        sleeveF=[[900, 1200], [950, 1250], [880, 1300]], handF=[[1000, 1000], [1060, 1040], [1060, 1100], [980, 1080], [960, 1020]],
        legN=[[800, 2100], [600, 1900], [1000, 2400], [700, 1800]], legF=[[300, 2100], [400, 1900], [150, 2400], [450, 1800]],
        bootN=[[1000, 2620], [1100, 2600]], bootF=[[150, 2620], [100, 2560]],
        umbrella=[[500, 350], [800, 250], [1000, 150], [1200, 250], [1450, 350], [1000, 350], [800, 450], [1250, 470], [1100, 480], [700, 460], [900, 480], [1300, 380], [1560, 450], [420, 420], [990, 90], [1000, 700], [1000, 820], [1020, 1150]]),
        ["umbrella", "legF", "bootF", "sleeveF", "legN", "bootN", "jacket", "sleeveN", "handN", "neck", "collar", "ear", "face", "handF"], under=UJ)
    K["carry"] = kv("lean", "carry", 580, 310, dict(
        face=[[600, 150], [700, 300], [520, 150]], ear=[[520, 250]], neck=[[640, 380]], collar=[[600, 480], [700, 520], [660, 660]],
        jacket=[[400, 700], [520, 860], [800, 600], [860, 760], [380, 1300], [520, 600], [660, 1345]],
        sleeveN=[[300, 840], [280, 1040], [400, 1200], [450, 1180]], handN=[[520, 1260], [600, 1250], [560, 1300], [620, 1280]],
        sleeveF=[[910, 880], [1070, 1120]], handF=[[1060, 1240], [1090, 1200], [1040, 1300]],
        legN=[[720, 1800], [700, 1500]], legF=[[300, 1800], [250, 1500]], bootN=[[900, 2320], [800, 2300]], bootF=[[180, 2320], [120, 2300]],
        box=[[760, 960], [600, 1160], [1000, 1200], [840, 1100], [500, 940]]),
        ["legF", "bootF", "legN", "bootN", "jacket", "sleeveF", "handF", "box", "sleeveN", "handN", "neck", "collar", "ear", "face"], under=dict(jacket=["sleeveN", "handN", "box"]))
    K["give"] = kv("lean", "give", 230, 310, dict(
        face=[[200, 160], [300, 300], [150, 120]], ear=[[180, 260]], neck=[[240, 380], [200, 400]], collar=[[330, 440], [350, 520], [300, 420]],
        jacket=[[150, 600], [100, 850], [300, 950], [430, 1100], [200, 1200], [340, 660]],
        sleeveN=[[400, 780], [600, 820], [700, 860], [750, 830]], handN=[[840, 830], [900, 880], [960, 820], [920, 790]],
        handF=[[410, 1320], [405, 1400]],
        legN=[[150, 1800], [200, 1500]], legF=[[350, 1700], [370, 2000]], bootN=[[150, 2350]], bootF=[[450, 2330]],
        envelope=[[1060, 790], [1180, 770], [1200, 830], [1000, 830], [1250, 860]]),
        ["legF", "bootF", "legN", "bootN", "handF", "jacket", "sleeveN", "envelope", "handN", "neck", "collar", "ear", "face"], under=dict(jacket=["sleeveN", "handN"]))
    WO = ["void", "legF", "bootF", "legN", "bootN", "sleeveF", "handF", "jacket", "sleeveN", "handN", "neck", "collar", "ear", "face"]
    K["walk1"] = kv("lean", "walk1", 640, 290, dict(
        face=[[780, 160], [700, 100], [860, 260]], ear=[[700, 230]], neck=[[780, 350], [690, 360], [730, 352], [710, 375], [745, 370]], collar=[[730, 400], [800, 470], [820, 560], [670, 388], [705, 408], [740, 432], [770, 458], [790, 472]],
        jacket=[[500, 700], [560, 900], [700, 900], [640, 1050], [820, 720], [500, 1100], [700, 1170], [660, 980]],
        sleeveN=[[380, 1000], [300, 900], [460, 700], [330, 1090]], handN=[[300, 1250], [260, 1300], [240, 1280]],
        sleeveF=[[900, 880], [1000, 950], [1060, 1000]], handF=[[1150, 1020], [1200, 1060], [1170, 1100], [1100, 1050]],
        legN=[[400, 1700], [300, 1900], [500, 1400]], legF=[[820, 1350], [950, 1700], [1050, 1950]],
        bootN=[[100, 2100], [200, 2200]], bootF=[[1130, 2150], [1250, 2060], [1050, 2140]]), WO, under=UJ)
    K["walk2"] = kv("lean", "walk2", 600, 290, dict(
        face=[[780, 170], [700, 100], [860, 280]], ear=[[705, 240]], neck=[[790, 360], [700, 370], [740, 360], [720, 390], [760, 380]], collar=[[730, 410], [790, 480], [810, 560], [670, 388], [700, 405], [730, 425], [755, 450], [775, 460], [765, 475]],
        jacket=[[520, 700], [560, 900], [700, 1000], [780, 700], [500, 1090], [660, 1170]],
        sleeveN=[[350, 900], [240, 1000], [310, 720], [300, 1090]], handN=[[270, 1250], [230, 1300], [310, 1260]],
        sleeveF=[[900, 900], [980, 980], [1020, 1010]], handF=[[1100, 1080], [1150, 1100], [1070, 1140], [1170, 1160]],
        legN=[[400, 1500], [300, 1700], [250, 1800]], legF=[[850, 1400], [900, 1600], [800, 1800], [780, 1980]],
        bootN=[[170, 2020], [210, 2100], [280, 2160]], bootF=[[800, 2080], [960, 2100], [1000, 2140]]), WO, under=UJ)
    K["walk3"] = kv("lean", "walk3", 280, 290, dict(
        face=[[300, 150], [420, 250], [240, 100]], ear=[[300, 230]], neck=[[320, 370], [280, 350], [310, 340], [295, 370]], collar=[[300, 430], [400, 470], [420, 600]],
        jacket=[[200, 600], [300, 900], [380, 700], [300, 1000], [180, 1100], [330, 1190]],
        sleeveN=[[150, 900], [130, 1100], [165, 1170]], handN=[[150, 1280], [200, 1340], [120, 1320]],
        sleeveF=[[500, 1000], [530, 1090], [545, 1115]], handF=[[540, 1200], [590, 1250], [560, 1310], [520, 1250]],
        legN=[[150, 1400], [100, 1800], [130, 2000], [200, 2160]], legF=[[400, 1450], [560, 1500], [450, 1800], [380, 1900], [330, 1350]],
        bootN=[[150, 2250], [300, 2260]], bootF=[[400, 2050], [500, 2130], [560, 2150]]), WO, under=UJ)
    K["walk4"] = kv("lean", "walk4", 650, 290, dict(
        face=[[780, 160], [700, 100], [860, 260]], ear=[[700, 230]], neck=[[770, 360], [690, 365], [730, 355], [715, 385], [750, 375]], collar=[[730, 410], [790, 470], [830, 560], [670, 382], [705, 400], [740, 422], [770, 448], [788, 465]],
        jacket=[[520, 720], [540, 900], [700, 1000], [820, 700], [520, 1100], [700, 1180]],
        sleeveN=[[400, 900], [330, 1050], [450, 700], [360, 1130]], handN=[[330, 1250], [280, 1300], [400, 1220]],
        sleeveF=[[900, 880], [980, 960], [1040, 1000]], handF=[[1150, 1050], [1200, 1080], [1230, 1100], [1100, 1080]],
        legN=[[450, 1400], [300, 1800], [200, 2000], [500, 1500]], legF=[[800, 1400], [850, 1700], [950, 1900], [1000, 2100]],
        bootN=[[120, 2100], [150, 2250]], bootF=[[1000, 2170], [1150, 2180], [1050, 2250]]), WO, under=UJ)
def keys_compact(K):
    SH = dict(floorShadow=dict(rgb=[240, 203, 176], tol=30, below=0.9))   # the compact-actions panel's soft peach floor shadow (the sheet's is darker)
    UV = dict(vest=["sleeveN", "handN", "sleeveF", "handF"], legN=["handN"], legF=["handN", "handF"])
    FIG = ["vest", "belt", "sleeveN", "handN", "neck", "collar", "ear", "face"]
    shelf = [[1370, 300], [1370, 700], [1380, 1100], [1380, 1500], [1380, 1900], [1830, 300], [1840, 800], [1840, 1500], [1840, 2000],
             [1480, 400], [1650, 300], [1500, 800], [1650, 850], [1500, 1850], [1700, 1900], [1550, 560], [1550, 1030], [1550, 1550], [1560, 1950], [1650, 1580],
             [1650, 1450], [1650, 1480], [1700, 1530], [1700, 1570], [1500, 1150], [1600, 150], [1600, 1250], [1500, 1650], [1600, 2050]]
    K["kneel"] = kv("compact", "kneel", 350, 310, dict(
        face=[[700, 550], [800, 650], [620, 480]], ear=[[700, 590]], neck=[[780, 740]], collar=[[760, 790], [840, 850], [800, 940]],
        vest=[[620, 1000], [700, 1150], [800, 950], [560, 850]],
        sleeveN=[[400, 900], [330, 1050], [420, 1250], [500, 1300], [580, 1300]], handN=[[720, 1290], [800, 1330], [860, 1350], [650, 1270]],
        sleeveF=[[950, 1050], [1100, 1180], [1200, 1230], [1300, 1250]], handF=[[1400, 1270], [1430, 1300], [1340, 1310]],
        legN=[[800, 1500], [850, 1750], [900, 1850], [700, 1350]], legF=[[400, 1900], [300, 1800], [450, 2000], [330, 1550]],
        bootN=[[800, 2030], [950, 2050], [1000, 2000]], bootF=[[100, 1900], [130, 2000], [80, 1800]],
        folder=[[1650, 1320], [1750, 1350], [1500, 1300]], void=shelf),
        ["void", "legF", "bootF", "legN", "bootN", "sleeveF", "folder", "handF"] + FIG, under=dict(UV, neck=["face", "ear"]))   # the neck runs on up under the face: the sheet head put on it (a smaller head) leaves no gap behind the jaw
    K["desk"] = kv("compact", "desk", 350, 310, dict(
        face=[[480, 430], [560, 560], [400, 350]], ear=[[370, 530]], neck=[[480, 680]], collar=[[430, 720], [520, 760], [570, 840], [590, 800]],
        vest=[[540, 900], [600, 1100], [500, 1200], [640, 1000]],
        sleeveN=[[260, 1000], [300, 1200], [420, 1350], [500, 1390], [240, 860], [545, 1365]], handN=[[700, 1440], [760, 1480], [820, 1500], [650, 1420]],
        sleeveF=[[780, 950], [880, 1050], [1000, 1120], [1100, 1160]], handF=[[1230, 1150], [1320, 1170], [1370, 1180], [1180, 1140]],
        legN=[[600, 1600], [900, 1550], [950, 1900], [1000, 2100], [500, 1500]], bootN=[[900, 2300], [800, 2250]], bootF=[[1100, 2250], [1150, 2300]],
        void=[[100, 950], [180, 1100], [150, 1300], [90, 1600], [250, 1700], [300, 1800], [180, 1880], [240, 1760], [260, 2000], [380, 2000], [160, 2100], [280, 2150],
              [130, 2330], [330, 2300], [200, 2250], [400, 2110], [1000, 1210], [1500, 1215], [1700, 1190], [1500, 1500], [1500, 1800], [1350, 1700], [1780, 1900],
              [1180, 1450], [1180, 1700], [1180, 2000], [1300, 2000], [1850, 1700], [650, 1800], [640, 2000], [650, 2200], [500, 1740], [500, 2110], [1220, 2100],
              [250, 1520], [240, 1570], [385, 1680], [285, 1670], [425, 1850], [415, 2020], [400, 2210], [810, 1300], [950, 1310], [865, 1375], [300, 2345], [702, 1900], [714, 2117]]),
        ["void", "bootF", "legN", "bootN", "sleeveF", "handF"] + [p for p in FIG if p != "belt"], under=UV)
    K["take"] = kv("compact", "take", 1330, 310, dict(
        face=[[1300, 200], [1250, 320], [1420, 150]], ear=[[1450, 250]], neck=[[1380, 420], [1420, 380]], collar=[[1360, 470], [1300, 520], [1450, 430], [1280, 580]],
        vest=[[1300, 800], [1400, 700], [1360, 900], [1250, 650]], belt=[[1350, 1003]],
        sleeveN=[[1530, 800], [1600, 1000], [1560, 1200], [1470, 700], [1600, 600], [1530, 1220]], handN=[[1500, 1330], [1560, 1400], [1460, 1380]],
        sleeveF=[[1000, 800], [900, 870], [1100, 760], [1150, 900], [1080, 900], [850, 800]], handF=[[760, 740], [700, 780], [660, 720], [800, 800], [740, 820]],
        legN=[[1500, 1800], [1480, 1300]], legF=[[1280, 1600], [1220, 1900]], bootN=[[1450, 2310], [1550, 2290]], bootF=[[1150, 2300], [1250, 2290]],
        envelope=[[560, 720], [480, 700], [600, 680]], void=[[100, 640], [200, 760], [60, 700], [300, 720]]),
        ["void", "legF", "bootF", "legN", "bootN", "sleeveF", "envelope", "handF"] + FIG, **SH, under=dict(vest=["sleeveN", "handN", "sleeveF", "handF"], envelope=["void"]))
    WO = ["void", "legF", "bootF", "legN", "bootN", "sleeveF", "handF", "vest", "belt", "sleeveN", "handN", "neck", "collar", "ear", "face"]
    K["walk1"] = kv("compact", "walk1", 800, 355, dict(
        face=[[900, 150], [1000, 280], [800, 100]], ear=[[830, 270]], neck=[[900, 420]], collar=[[800, 480], [900, 500], [960, 560], [990, 600]],
        vest=[[880, 700], [960, 800], [900, 950], [800, 1000], [960, 1040], [940, 620]], belt=[[800, 1120], [900, 1125], [950, 1118]],
        sleeveN=[[600, 650], [480, 800], [400, 950], [380, 1100], [360, 1220]], handN=[[300, 1400], [260, 1500], [340, 1350], [380, 1500]],
        sleeveF=[[1060, 960], [1120, 1050], [1180, 1130], [1260, 1170]], handF=[[1400, 1250], [1450, 1320], [1420, 1380], [1350, 1280]],
        legN=[[800, 1500], [900, 1800], [1050, 2100], [1200, 2300]], legF=[[400, 1800], [300, 2000], [250, 2200], [500, 1500]],
        bootN=[[1300, 2480], [1450, 2420], [1400, 2540], [1500, 2400]], bootF=[[150, 2500], [250, 2560], [100, 2420]]), WO, under=UV)
    K["walk2"] = kv("compact", "walk2", 640, 355, dict(
        face=[[900, 200], [940, 330], [800, 150], [720, 260]], ear=[[730, 290]], neck=[[820, 440]], collar=[[700, 480], [800, 520], [870, 570]],
        vest=[[800, 800], [860, 950], [700, 1050], [900, 1100], [850, 650]], belt=[[700, 1130], [820, 1135]],
        sleeveN=[[500, 820], [360, 950], [300, 1100], [280, 1250], [310, 1320]], handN=[[250, 1500], [220, 1560], [300, 1450]],
        sleeveF=[[900, 1000], [1000, 1100], [1060, 1180]], handF=[[1150, 1220], [1230, 1300], [1280, 1380], [1200, 1330]],
        legN=[[800, 1500], [900, 1800], [960, 2100], [900, 2300]], legF=[[500, 1600], [400, 1900], [300, 2100], [250, 2250], [550, 1800]],
        bootN=[[900, 2460], [1000, 2480], [1100, 2480]], bootF=[[100, 2300], [200, 2450], [130, 2350]]), WO, under=UV)
    K["walk3"] = kv("compact", "walk3", 470, 355, dict(
        face=[[400, 200], [560, 280], [300, 150], [450, 340]], ear=[[380, 280]], neck=[[400, 440]], collar=[[340, 500], [420, 540], [500, 570]],
        vest=[[480, 700], [540, 900], [500, 1050], [440, 1000]], belt=[[440, 1150], [500, 1150]],
        sleeveN=[[260, 800], [220, 1000], [240, 1200], [270, 1360]], handN=[[300, 1580], [320, 1650], [240, 1560], [280, 1700]],
        sleeveF=[[540, 1180], [600, 1290]], handF=[[650, 1400], [690, 1480], [620, 1450]],
        legN=[[150, 1700], [150, 2100], [100, 2400], [300, 1500], [420, 1250], [420, 1400], [480, 1300], [490, 1380]], legF=[[560, 1700], [700, 1750], [500, 2000], [450, 2150]],
        bootN=[[200, 2620], [400, 2640], [100, 2600]], bootF=[[380, 2350], [500, 2450], [540, 2480]]), WO, under=UV)
    K["walk4"] = kv("compact", "walk4", 720, 355, dict(
        face=[[700, 200], [850, 320], [620, 200], [700, 100]], ear=[[700, 280]], neck=[[780, 420]], collar=[[700, 480], [800, 520], [850, 560], [860, 600]],
        vest=[[560, 900], [580, 1050], [900, 800], [900, 950], [640, 540], [760, 560]], belt=[[560, 1160], [800, 1180], [720, 1175]],
        sleeveN=[[700, 700], [740, 900], [900, 1100], [1000, 1200], [1070, 1260]], handN=[[1200, 1380], [1250, 1450], [1150, 1400], [1230, 1330]],
        sleeveF=[[400, 900], [300, 1100], [300, 1200], [330, 1290]], handF=[[260, 1400], [200, 1500], [300, 1450], [230, 1560]],
        legN=[[500, 1500], [400, 1900], [300, 2150], [500, 1700]], legF=[[850, 1700], [900, 2000], [1000, 2200], [1100, 2350]],
        bootN=[[130, 2600], [200, 2700], [100, 2500]], bootF=[[1100, 2500], [1300, 2480], [1150, 2600], [1350, 2450]]),
        ["void", "legF", "bootF", "legN", "bootN", "sleeveF", "handF", "vest", "belt", "sleeveN", "handN", "neck", "collar", "ear", "face"], under=UV)
# a cream collar next to the cream paper (LAB distance 8-23 from it, the default bgTol is 16): the collar's polygon (x4 crop px of each walk panel crop) keeps those pixels
BGKEEP = {"lean": {
    "walk1": [[640, 355], [660, 358], [720, 390], [785, 435], [822, 450], [828, 500], [788, 498], [755, 470], [690, 428], [640, 405]],
    "walk2": [[630, 362], [655, 362], [720, 395], [790, 430], [822, 450], [830, 500], [798, 505], [765, 470], [700, 430], [635, 408]],
    "walk4": [[638, 356], [660, 358], [720, 388], [785, 425], [828, 442], [832, 490], [800, 490], [765, 460], [695, 422], [640, 400]]}}
KEYS_DATA = {"lean": keys_lean, "compact": keys_compact}
def write_cfg(who):
    V = {}; SHEET[who](V)
    for v in V.values():
        v["Hpx"] = HP[who]
        if who == "compact": v["creaseTint"] = 0.45   # the trouser creases / seat marks: one thin stroke, 45 % line colour over the cloth (the sheet only hints at them)
    sheet = dict(sheet="/home/user/viral-engine/tools/svg2d/lib/crime/design/ref-C-bases.png", src="/mnt/project-files/base-crime/sheets/ref-C-bases-x4.png", srcScale=4, paper=[253, 241, 227], limbMax=7.6, views=V)
    json.dump(sheet, open(f"{HERE}/{who}-seeds.json", "w"), indent=0)
    K = {}; KEYS_DATA[who](K); os.makedirs(f"{HERE}/{who}/cfg", exist_ok=True)
    for v, d in K.items():
        d["panelBox"] = KEYS[who][v][1]; d["panelFile"] = KEYS[who][v][0]   # the proof's comparison row crops the 1x Codex panel (not the x4)
        if v in BGKEEP.get(who, {}): d["bgKeep"] = [BGKEEP[who][v]]; d["keepPaper"] = ["collar"]   # the collar's cream fill is close to the paper: kept as a real fill
        json.dump(dict(sheet=f"{PANELS}/{KEYS[who][v][0]}", src=x4(who, v), srcScale=4, paper=[253, 241, 227], limbMax=7.6, views={v: d}), open(f"{HERE}/{who}/cfg/{v}.json", "w"), indent=0)
    return list(V), list(K)
def drop_flecks(path):
    # the panels' soft floor shadow leaves pale peach flecks (fill b >= 0xa0, a boot is brown, a sock skin-orange) at the soles: drop the fills lying wholly within 0.16 H of the floor
    import gzip, re
    d = json.load(gzip.open(path, "rt")); n = 0
    for name, P in d["parts"].items():
        if not name.startswith(("boot", "leg")): continue
        keep = []
        for q in P["paths"]:
            ys = [int(x) for x in re.findall(r"-?\d+", q["d"])][1::2]
            if ys and max(ys) <= 160 and min(ys) >= -40 and int(q["fill"][5:7], 16) >= 0xa0 and int(q["fill"][1:3], 16) >= 0xd0: n += 1
            else: keep.append(q)
        P["paths"] = keep
    with gzip.open(path, "wt") as fh: json.dump(d, fh, separators=(",", ":"))
    return n
SHADOW_RGB = "#caa690"   # the sheet's soft oval under the feet: fitted on ref-C-bases-x4 (centre #cea992, the sample's mean over the soft rim lower): flat oval, same on every standing view
SHADOW = dict(rx=260, ry=27, up=25)   # x4 px: half width 260 (the sheet's oval is 520 px = 2.9 H, 1.6 x the 325 px stance), half height 27, centre 25 px above the soles
SHADOW_CX = {"lean": dict(front=284, tq=273, profile=214, back=313), "compact": dict(front=286, tq=274, profile=214, back=314)}   # x4 crop px, measured on the sheet
def shadow_part(d, who, v):
    ox, oy = d["origin"]; H = d["Hpx"]; cx = SHADOW_CX[who][v]; cy = oy - SHADOW["up"]; rx, ry, k = SHADOW["rx"], SHADOW["ry"], 0.5523
    P = lambda X, Y: f"{round((X - ox) / H * 1000)} {round((oy - Y) / H * 1000)}"
    dd = (f"M{P(cx - rx, cy)}C{P(cx - rx, cy + k * ry)} {P(cx - k * rx, cy + ry)} {P(cx, cy + ry)}C{P(cx + k * rx, cy + ry)} {P(cx + rx, cy + k * ry)} {P(cx + rx, cy)}"
          f"C{P(cx + rx, cy - k * ry)} {P(cx + k * rx, cy - ry)} {P(cx, cy - ry)}C{P(cx - k * rx, cy - ry)} {P(cx - rx, cy - k * ry)} {P(cx - rx, cy)}Z")
    return {"paths": [{"fill": SHADOW_RGB, "d": dd}]}
def unify_pairs(d):
    # the two sleeves (hands, legs, shoes, ears) of one drawing share ONE main colour: each part was clustered on its own, so they came out a shade apart
    # (review 16: the compact's viewer-left sleeve read yellower). Both go to the mean of their two mains, their other fills shift by the same step.
    import re
    def area(q): return _parea(q)
    lum = lambda c: 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]
    rgb = lambda h: [int(h[i:i + 2], 16) for i in (1, 3, 5)]
    for a, b in (("sleeveN", "sleeveF"), ("handN", "handF"), ("legN", "legF"), ("bootN", "bootF"), ("earN", "earF")):
        if a not in d["parts"] or b not in d["parts"]: continue
        mains = []
        for n in (a, b):
            fl = [q for q in d["parts"][n]["paths"] if lum(rgb(q["fill"])) > 60 and q["fill"] != d["line"]]
            mains.append(rgb(max(fl, key=area)["fill"]) if fl else None)
        if mains[0] is None or mains[1] is None: continue
        mean = [round((u + w) / 2) for u, w in zip(*mains)]
        for n, m0 in zip((a, b), mains):
            step = [x - y for x, y in zip(mean, m0)]
            for q in d["parts"][n]["paths"]:
                if q["fill"] == d["line"]: continue
                q["fill"] = "#" + "".join("%02x" % max(0, min(255, c + t)) for c, t in zip(rgb(q["fill"]), step))
CREAM_ENV, CREAM_LABEL, BOX_RGB, CANOPY_RGB = "#f4ead6", "#eadcc2", [0xc9, 0xa7, 0x7a], [0x6e, 0x5e, 0x5b]   # canopy: the panel's warm grey-brown (review-2 note 64: #6e5e5b; the traced main was #543d34)
def _pts(q):
    import re
    n = [int(x) for x in re.findall(r"-?\d+", q["d"])]; return list(zip(n[0::2], n[1::2]))
def _parea(q):
    # the path's true area (shoelace over its sub-paths, holes subtract): a thin crease network spanning a whole leg has a big bounding box but a tiny area
    import re
    tot = 0.0
    for sp in q["d"].split("M")[1:]:
        n = [int(x) for x in re.findall(r"-?\d+", sp)]; p = list(zip(n[0::2], n[1::2]))
        tot += sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p))) / 2
    return abs(tot)
def _poly(pts): return "M" + "L".join(f"{round(x)} {round(y)}" for x, y in pts) + "Z"
def _rgb(h): return [int(h[i:i + 2], 16) for i in (1, 3, 5)]
def _hex(c): return "#" + "".join("%02x" % max(0, min(255, round(v))) for v in c)
def _lum(c): return 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]
def props_fix(d, who, v):
    P = d["parts"]; line = d["line"]
    if "envelope" in P and (who, v) in (("compact", "take"), ("lean", "give")):
        # review 18 / 29: a clean four-corner envelope 0.22 x 0.10 m (0.93 x 0.42 H; 1 H = 0.236 m), cream, one outline. Placed on the traced one's axis with its GRIP
        # end where the traced grip end was (it runs under the hand); the free end (the end the other person holds: left of the compact take, right of the lean give) is 0.93 H back.
        import numpy as np
        pts = np.array([p for q in P["envelope"]["paths"] for p in _pts(q)], float) / 1000.0
        c = pts - pts.mean(0); w, vec = np.linalg.eigh(c.T @ c); u = vec[:, 1]
        if (who == "compact") != (u[0] > 0): u = -u          # u points from the free end toward the grip: compact take: free end left, lean give: free end right
        pr = pts @ u; E = pts[pr > pr.max() - 0.06].mean(0)   # E = the GRIP end (it runs under the hand: no gap to the fingers); the free end is 0.93 H back from it
        # review-2 note 64: the panels' card is slanted (the free end hangs about 10 degrees below the hand) and has the flap V; one outline at the figure's line width (0.03 H)
        a = np.radians(10); rot = lambda w_, sg: np.array([w_[0] * np.cos(sg * a) - w_[1] * np.sin(sg * a), w_[0] * np.sin(sg * a) + w_[1] * np.cos(sg * a)])
        u = max((rot(u, 1), rot(u, -1)), key=lambda w_: w_[1])   # y is up: the free end is E - u * L, lower when u points up
        L, W, t, tf = 0.93, 0.42, 0.03, 0.022; nrm = np.array([-u[1], u[0]]); top = nrm if nrm[1] > 0 else -nrm
        quad = lambda l, wd, e: [E + u * e + nrm * wd / 2, E + u * e - nrm * wd / 2, E + u * (e + l) - nrm * wd / 2, E + u * (e + l) + nrm * wd / 2]
        out = quad(L, W, -L); inn = quad(L - 2 * t, W - 2 * t, -L + t)
        def seg(p0, p1, w_):
            d_ = (p1 - p0) / np.linalg.norm(p1 - p0); n_ = np.array([-d_[1], d_[0]]) * w_ / 2; return _poly(np.array([p0 + n_, p1 + n_, p1 - n_, p0 - n_]) * 1000)
        yt = W / 2 - t; cl = E + u * (-L + t) + top * yt; cr = E + u * (-t) + top * yt; tip = E + u * (-L / 2) + top * (yt - (W - 2 * t) * 0.55)
        P["envelope"] = {"paths": [{"fill": line, "d": _poly((np.array(out) * 1000))}, {"fill": CREAM_ENV, "d": _poly((np.array(inn) * 1000))},
                                   {"fill": line, "d": seg(cl, tip, tf)}, {"fill": line, "d": seg(tip, cr, tf)}]}
    if "folder" in P and (who, v) == ("compact", "kneel"):
        # review 22: the folder is one flat thin folder with a label: the traced one's oriented bounding box, one outline, its own main fill, a cream label tab
        import numpy as np
        pts = np.array([p for q in P["folder"]["paths"] for p in _pts(q)], float) / 1000.0
        c = pts.mean(0); w, vec = np.linalg.eigh((pts - c).T @ (pts - c)); u = vec[:, 1]; nrm = np.array([-u[1], u[0]])
        a = (pts - c) @ u; b = (pts - c) @ nrm; a0, a1, b0, b1 = a.min(), a.max(), b.min(), b.max(); t = 0.035
        box = lambda x0, x1, y0, y1: np.array([c + u * x0 + nrm * y0, c + u * x1 + nrm * y0, c + u * x1 + nrm * y1, c + u * x0 + nrm * y1]) * 1000
        fl = [q for q in P["folder"]["paths"] if q["fill"] != line and _lum(_rgb(q["fill"])) > 120]
        ar = lambda q: (lambda p: (max(x for x, _ in p) - min(x for x, _ in p)) * (max(y for _, y in p) - min(y for _, y in p)))(_pts(q))
        main = max(fl, key=ar)["fill"] if fl else "#efbe8c"
        P["folder"] = {"paths": [{"fill": line, "d": _poly(box(a0, a1, b0, b1))}, {"fill": main, "d": _poly(box(a0 + t, a1 - t, b0 + t, b1 - t))},
                                 {"fill": line, "d": _poly(box(a0 + 0.12, a0 + 0.12 + t, b0 + t, b1 - t))}, {"fill": CREAM_LABEL, "d": _poly(box(a0 + 0.2, a0 + 0.55, b0 + 0.35 * (b1 - b0), b1 - 0.2 * (b1 - b0)))}]}
    if "box" in P and (who, v) == ("lean", "carry"):
        # review 21: box #c9a77a, blank cream label #eadcc2 (no marks on it)
        fl = [q for q in P["box"]["paths"] if q["fill"] != line and _lum(_rgb(q["fill"])) > 120]
        ar = lambda q: (lambda p: (max(x for x, _ in p) - min(x for x, _ in p)) * (max(y for _, y in p) - min(y for _, y in p)))(_pts(q))
        main = max([q for q in fl if _lum(_rgb(q["fill"])) < 215], key=ar); step = [a - b for a, b in zip(BOX_RGB, _rgb(main["fill"]))]
        lab = [q for q in P["box"]["paths"] if _lum(_rgb(q["fill"])) > 215 and 0.05e6 < ar(q) < 0.3e6]
        if lab:
            lb = max(lab, key=ar); lp = _pts(lb); x0, x1, y0, y1 = min(x for x, _ in lp), max(x for x, _ in lp), min(y for _, y in lp), max(y for _, y in lp)
            keep = []
            for q in P["box"]["paths"]:
                if q is not lb and ar(q) < 0.1e6 and all(x0 <= x <= x1 and y0 <= y <= y1 for x, y in _pts(q)): continue   # marks inside the label
                keep.append(q)
            P["box"]["paths"] = keep; lb["fill"] = CREAM_LABEL
        for q in P["box"]["paths"]:
            if q["fill"] != line and q["fill"] != CREAM_LABEL and _lum(_rgb(q["fill"])) < 215: q["fill"] = _hex([a + b for a, b in zip(_rgb(q["fill"]), step)])
    if "umbrella" in P and (who, v) == ("lean", "umbrella"):
        # review 23: canopy #6b5d5b (the light canopy fills go there, the dark underside panels keep their offset)
        cs = [q for q in P["umbrella"]["paths"] if q["fill"] != line and _lum(_rgb(q["fill"])) >= 45]   # the main canopy fill came out #543d34 (dark brown): it is the canopy too
        ar = lambda q: (lambda p: (max(x for x, _ in p) - min(x for x, _ in p)) * (max(y for _, y in p) - min(y for _, y in p)))(_pts(q))
        if cs:
            main = _rgb(max(cs, key=ar)["fill"]); step = [a - b for a, b in zip(CANOPY_RGB, main)]
            for q in cs: q["fill"] = _hex([a + b for a, b in zip(_rgb(q["fill"]), step)])
BASE_SKIN = "#f2b486"   # review-2 note 57: ONE skin for the lean and the compact, head and hands. Sampled on ref-C-bases.png (1x): the bald heads' flat skin, median of the skin pixels = #f2b486 (front #f3b486,
                        # tq #f2b486, back #f2b68b, compact front #f3b588); the hands there read #f1af80 / #eeaf82 (shaded); the Talker's and Teller's sheet faces #f2b484 / #f2b384.
SKIN_PARTS = ("face", "ear", "neck", "hand")
def skin_fix(d):
    # every skin part's main fill goes to BASE_SKIN; its other fills (shading, highlight) keep their step from the main
    t = _rgb(BASE_SKIN); ar = lambda q: (lambda p: (max(x for x, _ in p) - min(x for x, _ in p)) * (max(y for _, y in p) - min(y for _, y in p)))(_pts(q))
    for n, P in d["parts"].items():
        if not n.startswith(SKIN_PARTS): continue
        fl = [q for q in P["paths"] if q["fill"] != d["line"] and _lum(_rgb(q["fill"])) > 120 and _pts(q)]
        if not fl: continue
        big = max(_parea(q) for q in fl); fl = [q for q in fl if _parea(q) >= 0.25 * big]   # the flat skin (not a small shading shape)
        main = _rgb(min(fl, key=lambda q: sum((a - b) ** 2 for a, b in zip(_rgb(q["fill"]), t)))["fill"]); step = [a - b for a, b in zip(t, main)]
        for q in P["paths"]:
            if q["fill"] != d["line"] and _lum(_rgb(q["fill"])) > 60: q["fill"] = _hex([a + b for a, b in zip(_rgb(q["fill"]), step)])
def post(path, sheet_view, who=None, v=None):
    # the file's `line` = the one line colour (the rig's hidden-limb tubes stroke with it); the four standing (sheet) views get the sheet's oval ground shadow as part "shadow"
    import gzip
    d = json.load(gzip.open(path, "rt")); d["line"] = "#%02x%02x%02x" % tuple(LINE_RGB)
    for P in d["parts"].values():   # vtracer averages the line pixels' colour a little (#392b26 ... #46352d): every line fill is the one colour exactly
        for q in P["paths"]:
            c = [int(q["fill"][i:i + 2], 16) for i in (1, 3, 5)]
            if sum((a - b) ** 2 for a, b in zip(c, LINE_RGB)) <= 26 ** 2: q["fill"] = d["line"]
    if sheet_view: unify_pairs(d)   # only the turnaround: in a key one sleeve may be shaded or behind the vest, the pair is not one material there
    skin_fix(d)
    props_fix(d, who, v)
    if sheet_view: d["parts"]["shadow"] = shadow_part(d, who, v)
    with gzip.open(path, "wt") as fh: json.dump(d, fh, separators=(",", ":"))
def trace(who, views):
    sv, kvs = write_cfg(who); dbg = f"{SHEETS}/dbg"; os.makedirs(dbg, exist_ok=True)
    for v in (views or sv + kvs):
        cfg = f"{HERE}/{who}-seeds.json" if v in sv else f"{HERE}/{who}/cfg/{v}.json"
        print(who, v, end=": ", flush=True)
        subprocess.check_call([sys.executable, f"{HERE}/bases-gen.py", "_tracer", cfg, v, f"{HERE}/{who}/{v}.json", f"{dbg}/{who}-{v}.png"], cwd=HERE)
        post(f"{HERE}/{who}/{v}.json.gz", v in sv, who, v)
        if v not in sv:
            n = drop_flecks(f"{HERE}/{who}/{v}.json.gz")
            if n: print(f"   dropped {n} floor-shadow flecks")
if __name__ == "__main__":
    c = sys.argv[1]
    if c == "_tracer": run_tracer(*sys.argv[2:6])
    elif c == "up":
        for who in KEYS:
            for v in KEYS[who]:
                if len(sys.argv) == 2 or v in sys.argv[2:] or who + ":" + v in sys.argv[2:]: up(who, v)
    elif c == "cfg": print(write_cfg(sys.argv[2]))
    elif c == "trace": trace(sys.argv[2], sys.argv[3:])
