# Kelpie sheet K1-f: prep steps for trace_vt.py (one-off helper, no edit of the tracer).
#   python3 kelpie-prep.py paper                 recolour the sheet's warm paper (254,226,195) to the tracer's (250,237,224)
#   python3 kelpie-prep.py grid <view> <out.png>  the view's box with a labelled grid in SHEET px (look at it, read stroke points)
#   python3 kelpie-prep.py joints                measured joints -> kelpie-joints.json (read by kelpie-rig.mjs)
#   python3 kelpie-prep.py seeds                 kelpie-strokes.json (hand strokes in sheet px) + auto weed/mane/tail -> kelpie-seeds.json
# Strokes: the sheet draws the hide as one mass (no lines between FORE / BARREL / HIND / neck / legs), so each part is
# marked by a short polyline inside it; trace_vt.py splits the shared region between the strokes' points (watershed).
import cv2, numpy as np, json, sys, os, gzip, re
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = "/mnt/project-files/base-folklore/sheets/kelpie/K3-d-x4.png"
PREP = "/mnt/project-files/base-folklore/kelpie-cast/K3-d-x4-prep.png"
BOX = {"stand": [10, 15, 870, 435], "kneel": [10, 590, 900, 890], "tqkneel": [945, 80, 1615, 435], "tq": [945, 445, 1570, 925]}
# ---- joints: python3 kelpie-prep.py joints  -> trace/kelpie-joints.json (10 Dec 2026, replaces the eyeballed sheet-px joints of v1)
# Every joint is MEASURED from the traced outlines (trace/kelpie/<view>.json.gz): masses by the distance-transform centre; neck base =
# the neck's thickest point inside the fore overlap; poll / ear root = the overlap centre with the head; fetlock = where the boot meets its leg;
# shoulder / hip = the leg centre 0.2 H above the row where it leaves the fore / hind mass; fore knee = the bulge above the taper (folded
# legs: the thickest point near the far end); hock = the corner of the rear edge (HOCKY/KNEEH below are the few read off the overlay
# picture because the leg has no clean corner); stifle = the thick gaskin. Units: H, y up, origin = the view's traced origin.
SC = 100.0
VIEWS = ["stand", "kneel", "tqkneel", "tq"]
FOLD = {"kneel": ["FN", "FF"], "tqkneel": ["FN", "FF"]}   # folded fore legs (knee on the ground)
# hocks with no clean rear corner (a straight or 3/4 leg), read off the overlay picture: the y (H, up) of the hock; the pivot is the leg's row centre there
HOCKY = {}
# a fold read off the picture (x, y in H): the knee corner of the far fore in the half-kneel; snapped to the leg's thickest point within 0.3 H
KNEEH = {}
# hips hidden behind the near leg / belly (the far hind of the 3/4 stand: the visible leg tops out at the hock, the thigh runs up behind the belly):
# y (H, up) of the pivot, x = the leg's row centre there (read off the overlay: the far thigh's thick part at y 3.5-4.0)
HIPY = {}
# TRIED 10 Dec: the hind pivot at the hip JOINT (= the hind-mass centre "croup") gives thigh/cannon 1.2-1.3 like a real horse (HIPJ below), but a swung far
# hind (upperHF -8 deg) then pokes the flat top of its outline out under the belly (a 15 px stub at H 110): so the pivots stay at the visible leg top and
# the gate's human LEG_RATIO band is replaced by the proposed creature check (reports3/e-kelpie.md). Set HIPJ to try again.
HIPJ = {}   # e.g. {"stand": ["HN", "HF"], "half": ["HF"], "bowl": ["HF"], "tq": ["HN"], "tqhalf": ["HF"]}
FOREARM_SKIP = []   # views whose fore legs keep the old pivot
FACE = {"stand": 1, "bowl": 1, "half": 1, "tq": 0.7, "tqhalf": 0.7, "front": 0}
def load(v):
    T = json.load(gzip.open(f"{HERE}/kelpie-long/{v}.json.gz"))
    return T
def polys(d):
    out, cur, sub = [], None, []
    for m in re.finditer(r"([MLCQZ])([^MLCQZ]*)", d):
        n = [float(x) / 1000 for x in m.group(2).split()] if m.group(2).strip() else []
        if m.group(1) == "M": 
            if len(sub) > 2: out.append(sub)
            sub = [(n[0], n[1])]; cur = sub[0]
        elif m.group(1) == "L": cur = (n[0], n[1]); sub.append(cur)
        elif m.group(1) == "C":
            for i in range(1, 7):
                t = i / 6; u = 1 - t; x1, y1, x2, y2, x3, y3 = n
                sub.append((u**3*cur[0]+3*u*u*t*x1+3*u*t*t*x2+t**3*x3, u**3*cur[1]+3*u*u*t*y1+3*u*t*t*y2+t**3*y3))
            cur = (n[4], n[5])
        elif m.group(1) == "Z":
            if len(sub) > 2: out.append(sub)
            sub = []
    return out
def masks(T):
    P = {n: [pl for p in ps["paths"] for pl in polys(p["d"])] for n, ps in T["parts"].items()}
    pts = [p for v in P.values() for pl in v for p in pl]
    x0 = min(p[0] for p in pts) - .3; x1 = max(p[0] for p in pts) + .3; y0 = min(p[1] for p in pts) - .3; y1 = max(p[1] for p in pts) + .3
    W, Hh = int((x1 - x0) * SC), int((y1 - y0) * SC); M = {}
    for n, pls in P.items():
        m = np.zeros((Hh, W), np.uint8)
        for pl in pls: cv2.fillPoly(m, [np.array([[(a - x0) * SC, (y1 - b) * SC] for a, b in pl], np.int32)], 255)
        M[n] = m
    return M, (x0, y1)
H2P = lambda o, p: ((p[0] - o[0]) * SC, (o[1] - p[1]) * SC)
def P2H(o, x, y): return (round(o[0] + x / SC, 3), round(o[1] - y / SC, 3))
def dil(m, r): k = int(r * SC) * 2 + 1; return cv2.dilate(m, np.ones((k, k), np.uint8))
def dtc(m, where=None):
    d = cv2.distanceTransform((m > 0).astype(np.uint8), cv2.DIST_L2, 5)
    if where is not None: d = d * (where > 0)
    i = np.unravel_index(np.argmax(d), d.shape); return (i[1], i[0]), d[i] / SC
def cent(m):
    ys, xs = np.nonzero(m); return (xs.mean(), ys.mean()) if len(xs) else None
def section(m, p, u, rng=1.0):
    # cross-section of mask m through p perpendicular to unit u: (mid point, width, rear/front offsets)
    n = np.array([-u[1], u[0]]); ts = np.arange(-rng * SC, rng * SC, 1.0); best = None
    pts = np.array(p) + ts[:, None] * n
    ok = np.array([(0 <= int(round(q[1])) < m.shape[0] and 0 <= int(round(q[0])) < m.shape[1] and m[int(round(q[1])), int(round(q[0]))] > 0) for q in pts])
    if not ok.any(): return None
    runs, s = [], None
    for i, o in enumerate(ok):
        if o and s is None: s = i
        if (not o or i == len(ok) - 1) and s is not None: runs.append((s, i if not o else i + 1)); s = None
    r = min(runs, key=lambda r: abs((r[0] + r[1]) / 2 - len(ok) / 2)); a, b = ts[r[0]], ts[r[1] - 1]
    return np.array(p) + (a + b) / 2 * n, (b - a) / SC, a / SC, b / SC
def measure(v):
    T = load(v); M, o = masks(T); org = T["origin"]; J = {}
    face = np.array([1, 0]) if v in ("stand", "kneel") else None
    # body masses
    def put(k, pxy): J[k] = P2H(o, *pxy)
    c, _ = dtc(M["fore"]); put("chest", c)
    c, _ = dtc(M["hind"]); put("croup", c)
    c, _ = dtc(M["barrel"]); put("waist", c)
    put("root", ((np.array(H2P(o, J["chest"])) + np.array(H2P(o, J["croup"]))) / 2))
    # neck base: the neck's thickest point inside the fore/barrel overlap; poll: the neck/head overlap centre
    ov = (dil(M["neck"], .02) > 0) & (dil(M["fore"], .05) > 0)
    c, _ = dtc(M["neck"], ov.astype(np.uint8)); put("neckBase", c)
    ov = (dil(M["neck"], .03) > 0) & (dil(M["head"], .03) > 0); put("poll", cent(ov))
    ov = (dil(M["earN"], .05) > 0) & (dil(M["head"], .03) > 0); ce = cent(ov); put("earRoot", ce if ce else cent(M["earN"]))
    for L in ["FN", "FF", "HN", "HF"]:
        leg, boot = M["leg" + L], M["boot" + L]
        ov = (dil(leg, .04) > 0) & (boot > 0); fet = cent(ov) if ov.any() else cent(boot); put("fet" + L, fet)
        body = M["fore"] if L[0] == "F" else M["hind"]
        ovb = ((leg > 0) & (dil(body, .02) > 0)).astype(np.uint8)
        ys, xs = np.nonzero(ovb)
        if len(ys) > 30:
            # exit row: lowest row with the overlap at least 0.12 H wide; pivot 0.2 H above it, centred on the leg there
            rows = [y for y in np.unique(ys) if (ovb[y] > 0).sum() > 0.12 * SC]; ye = max(rows) if rows else ys.max()
            row = np.nonzero(leg[max(0, ye - int(.2 * SC))])[0]; top = ((row.min() + row.max()) / 2 if len(row) else xs.mean(), ye - .2 * SC)
        else: top = cent(leg)
        # centre it on the leg (distance-transform ridge within 0.25 H)
        d = cv2.distanceTransform((leg > 0).astype(np.uint8), cv2.DIST_L2, 5)
        r = int(.25 * SC); y0_, x0_ = max(0, int(top[1]) - r), max(0, int(top[0]) - r); w = d[y0_:int(top[1]) + r, x0_:int(top[0]) + r]
        if w.size: i = np.unravel_index(np.argmax(w), w.shape); top = (x0_ + i[1], y0_ + i[0])
        if L[0] == "F" and L not in FOLD.get(v, []) and v not in FOREARM_SKIP:
            # the flared leg top is off the forearm axis (the DT ridge sits in the shoulder flare): put the pivot on the forearm axis =
            # the least-squares line through the leg's row centres from 0.25 H above the knee up to 0.1 H under the pivot row (checked on the drawing)
            # evaluated at the pivot's row. The knee is measured below (needs top: so the knee row is taken from the first pass: pivot -> fetlock thirds).
            ya, yb = int(top[1]) + int(.1 * SC), int(top[1] + (fet[1] - top[1]) * .62)   # y down: from the pivot row +0.1 H to 62 % of the way to the fetlock
            rr = [(y_, (np.nonzero(leg[y_])[0].min() + np.nonzero(leg[y_])[0].max()) / 2) for y_ in range(ya, yb, 4) if leg[y_].any()]
            if len(rr) > 8:
                a_, b_ = np.polyfit([r_[0] for r_ in rr], [r_[1] for r_ in rr], 1); top = (a_ * top[1] + b_, top[1])
        if (v, L) in HIPY:
            yh = int(H2P(o, (0, HIPY[(v, L)]))[1]); row = np.nonzero(leg[yh])[0]; top = ((row.min() + row.max()) / 2, yh)
        put(("sh" if L[0] == "F" else "hip") + L, top)
        T0 = np.array(top); F = np.array(fet); ax = F - T0; Ln = np.linalg.norm(ax); u = ax / Ln
        folded = L in FOLD.get(v, [])
        if folded:
            ys, xs = np.nonzero(leg); dd = np.hypot(xs - T0[0], ys - T0[1]); far = (xs[dd.argmax()], ys[dd.argmax()])
            ov = np.zeros_like(leg); cv2.circle(ov, (int(far[0]), int(far[1])), int(.4 * SC), 255, -1)
            c, wd = dtc(leg, ov); K = np.array(c)
        else:
            lo, hi = (.4, .8) if L[0] == "F" else (.3, .75)
            ss = np.linspace(lo, hi, 25); wid = []; mid = []
            for s_ in ss:
                sec = section(leg, T0 + u * Ln * s_, u, 0.6); wid.append(sec[1] if sec else 0); mid.append(sec[0] if sec else T0 + u * Ln * s_)
            wid = np.array(wid)
            if L[0] == "F":   # knee: the bulge above the straight taper
                base = np.linspace(wid[0], wid[-1], len(wid)); k = int(np.argmax(wid - base))
            else:             # hock: the corner of the rear edge (the point farthest from the chord of the rear edge, hip level -> fetlock level)
                if v != "front":
                    def rear(y):
                        r = np.nonzero(leg[int(y)])[0]; return r.min() if len(r) else None
                    ya, yb = int(T0[1] + .1 * SC), int(F[1] - .15 * SC); pa, pb = None, None
                    for y_ in range(ya, ya + 60):
                        if rear(y_) is not None: pa = (rear(y_), y_); break
                    pb = (rear(yb), yb) if rear(yb) is not None else None
                    if pa and pb:
                        ch = np.array(pb) - np.array(pa); chn = ch / np.linalg.norm(ch); best = (-1, None)
                        for y_ in range(pa[1] + int(.15 * SC), yb - int(.15 * SC)):
                            r_ = rear(y_)
                            if r_ is None: continue
                            dv = np.array([r_, y_]) - np.array(pa); dist = abs(dv[0] * chn[1] - dv[1] * chn[0])
                            if dist > best[0]: best = (dist, y_)
                        yh = best[1]; row = np.nonzero(leg[yh])[0]; row = row[row < row.min() + .75 * SC]
                        K0 = np.array([(row.min() + row.max()) / 2, yh]); k = None
                    else: k = len(ss) // 2
                else: k = len(ss) // 2
            K = K0 if k is None else (np.array(mid[k]) if wid[k] > 0 else T0 + u * Ln * ss[k])
        if (v, L) in HOCKY:
            yh = int(H2P(o, (0, HOCKY[(v, L)]))[1]); row = np.nonzero(leg[yh])[0]; K = np.array([(row.min() + row.max()) / 2, yh])
        if (v, L) in KNEEH:
            ov = np.zeros_like(leg); h = H2P(o, KNEEH[(v, L)]); cv2.circle(ov, (int(h[0]), int(h[1])), int(.3 * SC), 255, -1); c, _ = dtc(leg, ov); K = np.array(c)
        put(("knee" if L[0] == "F" else "hock") + L, K)
        if L[0] == "H":   # stifle: the thick gaskin: distance-transform maximum in the top 35 % of hip -> hock
            Kh = np.array(K); ov = np.zeros_like(leg); cv2.circle(ov, (int((T0[0] + Kh[0]) / 2), int((T0[1] + Kh[1]) / 2)), int(.45 * SC), 255, -1)
            c, _ = dtc(leg, ov); put("stifle" + L, c)
    for L in HIPJ.get(v, []): J["hip" + L] = J["croup"]
    hc = P2H(o, *cent(M["head"])); J["_headC"] = hc
    return J

cmd = sys.argv[1]
if cmd == "paper":
    im = cv2.imread(SRC); lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
    p = cv2.cvtColor(np.uint8([[[195, 226, 254]]]), cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32)
    m = np.linalg.norm(lab - p, axis=2) < 12
    im[m] = (224, 237, 250); os.makedirs(os.path.dirname(PREP), exist_ok=True); cv2.imwrite(PREP, im); print("wrote", PREP, m.mean())
elif cmd == "grid":
    v = sys.argv[2]; x0, y0, x1, y1 = BOX[v]; im = cv2.imread(PREP if os.path.exists(PREP) else SRC)[y0 * 4:y1 * 4, x0 * 4:x1 * 4]
    s = min(1180 / (x1 - x0), 1180 / (y1 - y0)); im = cv2.resize(im, None, fx=s / 4, fy=s / 4, interpolation=cv2.INTER_AREA)
    for X in range((x0 // 25 + 1) * 25, x1, 25):
        u = int((X - x0) * s); cv2.line(im, (u, 0), (u, im.shape[0]), (255, 255, 255) if X % 100 == 0 else (150, 150, 150), 1)
        if X % 50 == 0: cv2.putText(im, str(X), (u + 2, 12), cv2.FONT_HERSHEY_SIMPLEX, 0.4, (0, 0, 255), 1)
    for Y in range((y0 // 25 + 1) * 25, y1, 25):
        w = int((Y - y0) * s); cv2.line(im, (0, w), (im.shape[1], w), (255, 255, 255) if Y % 100 == 0 else (150, 150, 150), 1)
        if Y % 50 == 0: cv2.putText(im, str(Y), (2, w - 2), cv2.FONT_HERSHEY_SIMPLEX, 0.4, (0, 0, 255), 1)
    cv2.imwrite(sys.argv[3], im); print(im.shape)
elif cmd == "seeds":
    # hand strokes (points along the inside of each part): unit "sheet" = sheet px, "grid" = the `grid` picture's px
    S = lambda **k: k
    # strokes in the `grid` pictures' px (python3 kelpie-long-prep.py grid <view> out.png), unit "grid" + s = grid px per sheet px
    ST = {
      "stand": dict(unit="grid", box=BOX["stand"], s=1180 / 860, Hpx=187, tail=5, mane=7, strokes=dict(
        head=[[(1090, 85), (1105, 105), (1120, 125)]], earN=[[(1064, 50)]], earF=[[(1086, 50)]],
        neck=[[(1030, 100), (1028, 130), (1025, 160)]],
        fore=[[(1000, 215), (1020, 240), (1040, 220), (1010, 265)]],
        barrel=[[(450, 240), (600, 252), (750, 250), (880, 235)]],
        hind=[[(180, 230), (200, 260), (220, 215), (195, 200)]],
        legHN=[[(175, 300), (160, 340), (148, 380), (140, 420), (138, 470), (140, 520)]],
        legHF=[[(250, 315), (230, 345), (215, 390), (210, 430), (215, 480), (225, 520)]],
        legFN=[[(1030, 310), (1030, 360), (1030, 420), (1032, 480), (1033, 520)]],
        legFF=[[(982, 310), (982, 360), (982, 420), (985, 480), (986, 520)]],
        bootHN=[[(140, 545)]], bootHF=[[(240, 540)]], bootFN=[[(1030, 540)]], bootFF=[[(982, 538)]])),
      "kneel": dict(unit="grid", box=BOX["kneel"], s=1180 / 890, Hpx=187, tail=5, mane=7, strokes=dict(
        head=[[(1100, 240), (1125, 275), (1148, 292)]], earN=[[(1091, 192)]], earF=[[(1109, 188)]],
        neck=[[(940, 205), (980, 212), (1020, 222), (1050, 232)]],
        fore=[[(800, 260), (840, 280), (780, 300), (860, 300)]],
        barrel=[[(330, 180), (450, 232), (570, 262), (680, 282)]],
        hind=[[(190, 80), (215, 110), (240, 70), (170, 140)]],
        legHN=[[(165, 215), (158, 250), (150, 290), (146, 320)]],
        legHF=[[(228, 215), (222, 250), (218, 290), (222, 320)]],
        legFN=[[(745, 358), (790, 362), (830, 360), (870, 358)]],
        legFF=[[(880, 330), (920, 325), (950, 328)]],
        bootHN=[[(150, 355)]], bootHF=[[(235, 350)]], bootFN=[[(738, 358)]], bootFF=[[(905, 352)]])),
      "tqkneel": dict(unit="grid", box=BOX["tqkneel"], s=1180 / 670, Hpx=187, tail=5, mane=7, strokes=dict(
        head=[[(1060, 300), (1100, 310), (1075, 400), (1085, 450)]], earN=[[(1045, 270)]], earF=[[(1125, 280)]],
        neck=[[(920, 310), (960, 305), (1000, 295)]],
        fore=[[(780, 380), (830, 400), (780, 450), (860, 470), (820, 330)]],
        barrel=[[(330, 220), (450, 290), (560, 350), (660, 400)]],
        hind=[[(200, 120), (230, 160), (215, 200), (180, 150)]],
        legHN=[[(165, 215), (160, 260), (155, 310), (155, 345)]],
        legHF=[[(225, 235), (222, 280), (225, 320), (236, 350)]],
        legFN=[[(780, 560), (840, 570), (890, 580)]],
        legFF=[[(990, 525), (1015, 545), (1025, 570)]],
        bootHN=[[(172, 388)]], bootHF=[[(245, 382)]], bootFN=[[(722, 585)]], bootFF=[[(958, 572)]])),
      "tq": dict(unit="grid", box=BOX["tq"], s=1180 / 625, Hpx=187, tail=5, mane=7, strokes=dict(
        head=[[(1090, 150), (1092, 200), (1090, 260), (1060, 190), (1120, 190)]], earN=[[(1058, 75)]], earF=[[(1130, 78)]],
        neck=[[(1010, 170), (995, 210), (975, 250)]],
        fore=[[(900, 400), (1000, 380), (1060, 420), (960, 470)]],
        barrel=[[(350, 290), (500, 355), (650, 400), (780, 415)]],
        hind=[[(190, 200), (215, 250), (240, 170), (180, 260)]],
        legHN=[[(180, 305), (172, 350), (172, 400)]],
        legHF=[[(255, 320), (250, 360), (258, 410)]],
        legFN=[[(915, 540), (915, 600), (915, 700), (918, 750)]],
        legFF=[[(1010, 540), (1005, 600), (1005, 700), (1020, 760)]],
        bootHN=[[(185, 465)]], bootHF=[[(272, 455)]], bootFN=[[(930, 840)]], bootFF=[[(1030, 845)]])),
    }
    # full-height seed COLUMNS so hind | barrel | fore are cut along near-vertical lines (the watershed meets halfway between two marker
    # columns): (x grid px, y guess inside the body, y limit down or None). The barrel cols replace its stroke. Needed for the stretch (x map).
    def ramp(a, b, n, ys): return [(a + (b - a) * i / (n - 1), float(np.interp(a + (b - a) * i / (n - 1), [q[0] for q in ys], [q[1] for q in ys])), None) for i in range(n)]
    COLS = {
      "stand": dict(hind=[(285, 255, 300)], fore=[(895, 255, 300), (930, 255, 300)], barrel=ramp(335, 845, 10, [(300, 245), (900, 250)])),
      "kneel": dict(hind=[(285, 140, None)], fore=[(760, 275, 300), (800, 280, 310)], barrel=ramp(335, 695, 7, [(330, 180), (450, 232), (570, 262), (680, 282), (720, 295)])),
      "tqkneel": dict(hind=[(300, 195, None)], fore=[(790, 400, 480), (840, 410, 500)], barrel=ramp(350, 700, 8, [(330, 220), (450, 290), (560, 350), (660, 400), (710, 425)])),
      "tq": dict(hind=[(300, 235, 300)], fore=[(900, 400, 500), (950, 400, 500)], barrel=ramp(350, 800, 10, [(350, 290), (500, 355), (650, 400), (780, 415), (810, 418)])),
    }
    INKL = 12
    out = {"sheet": SRC, "src": PREP, "srcScale": 4, "limbMax": 6.0, "views": {}}
    ORDER = ["tail", "mane", "legHF", "bootHF", "legFF", "bootFF", "hind", "barrel", "neck", "fore", "legHN", "bootHN", "legFN", "bootFN", "weed", "earF", "earN", "head"]
    for v, C in ST.items():
        x0, y0, x1, y1 = BOX[v]; s = C.get("s", 1)
        cv = lambda p: ((p[0] - x0) * 4, (p[1] - y0) * 4) if C["unit"] == "sheet" else (p[0] * 4 / s, p[1] * 4 / s)
        seeds = {}
        for n, strokes in C["strokes"].items():
            pts = []
            for st in strokes:
                q = [cv(p) for p in st]
                for a, b in zip(q, q[1:] or [q[0]]):
                    k = max(1, int(np.hypot(b[0] - a[0], b[1] - a[1]) / 16))
                    pts += [(a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k) for i in range(k)]
                pts.append(q[-1])
            seeds[n] = [[round(x), round(y)] for x, y in pts]
        im0 = cv2.imread(PREP)[y0 * 4:y1 * 4, x0 * 4:x1 * 4]; lab0 = cv2.cvtColor(im0, cv2.COLOR_BGR2LAB).astype(np.float32)
        bgc0 = cv2.cvtColor(np.uint8([[[0xe0, 0xed, 0xfa]]]), cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32)
        wall = (lab0[..., 0] * 100 / 255 < 12) | (np.linalg.norm(lab0 - bgc0, axis=2) < 16)
        for nm, lst in COLS[v].items():
            if nm == "barrel": seeds["barrel"] = []
            for (gx, gy, gmax) in lst:
                X = int(gx * 4 / s); Y = int(gy * 4 / s)
                if wall[Y, X]:
                    for dy in range(1, 60):
                        if not wall[Y + dy, X]: Y += dy; break
                        if not wall[Y - dy, X]: Y -= dy; break
                top = Y
                while top > 0 and not wall[top - 1, X]: top -= 1
                bot = Y
                lim = int(gmax * 4 / s) if gmax else 10 ** 9
                while bot < wall.shape[0] - 1 and not wall[bot + 1, X] and bot < lim: bot += 1
                a_, b_ = top + 10, bot - 10
                for yy in range(a_, b_ + 1, 16): seeds.setdefault(nm, []).append([X, yy])
                seeds[nm].append([X, b_])
        # auto: olive regions (weed tufts, mane blades, tail blades) between the ink lines
        im = cv2.imread(PREP)[y0 * 4:y1 * 4, x0 * 4:x1 * 4]
        lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32); L = lab[..., 0] * 100 / 255
        bgc = cv2.cvtColor(np.uint8([[[0xe0, 0xed, 0xfa]]]), cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32)
        bg = np.linalg.norm(lab - bgc, axis=2) < 16; ink = (L < INKL) & ~bg
        n_, comp = cv2.connectedComponents((~ink & ~bg).astype(np.uint8), connectivity=4)
        hoofs = {n[4:]: np.mean(seeds[n], 0) for n in seeds if n.startswith("boot")}
        hindX = np.mean(seeds["hind"], 0)[0]; hX = np.mean(seeds["head"], 0)[0]
        regs = []
        for r in range(1, n_):
            m = comp == r; a = m.sum()
            if a < 400: continue
            col = im[m].mean(0)   # BGR
            if not (col[2] - col[0] > 14 and col[1] - col[0] > 14): continue   # olive: B well under R and G
            d = cv2.distanceTransform(m.astype(np.uint8), cv2.DIST_L2, 5); y_, x_ = np.unravel_index(d.argmax(), d.shape)
            ys, xs = np.nonzero(m); regs.append(dict(r=r, a=a, c=(xs.mean(), ys.mean()), p=(int(x_), int(y_))))
        tailR, maneR = [], []
        for g in regs:
            nh = min(hoofs, key=lambda k: np.hypot(*(np.array(g["c"]) - hoofs[k])))
            if np.hypot(*(np.array(g["c"]) - hoofs[nh])) < 190 and g["a"] < 30000: seeds.setdefault("weed" + nh, []).append(list(g["p"])); continue
            (tailR if g["c"][0] < hindX else maneR).append(g)
        for nm, R_, N in (("tail", tailR, C["tail"]), ("mane", maneR, C["mane"])):
            big = sorted(sorted(R_, key=lambda g: -g["a"])[:N], key=lambda g: g["c"][1])
            for i, g in enumerate(big): seeds[f"{nm}{i + 1}"] = [list(g["p"])]
            for g in R_:
                if g not in big:
                    j = min(range(len(big)), key=lambda i: np.hypot(*(np.array(g["c"]) - big[i]["c"]))); seeds[f"{nm}{j + 1}"].append(list(g["p"]))
            print(v, nm, len(R_), "regions ->", len(big), "blades")
        names = list(seeds); rank = [n for o in ORDER for n in sorted(names) if n.startswith(o)]
        # a hoof tuft ("weedXX") is a green region claimed by one part: drawn in front of its leg
        out["views"][v] = {"box": [x0, y0, x1, y1], "seedScale": 4, "inkL": INKL, "Hpx": C["Hpx"], "cx": 2 * (x1 - x0), "freckles": False,
                           "lineGrow": 1, "seeds": seeds, "order": rank, "Kdef": 5, "K": {"legHF": 3, "legFF": 3, "bootFN": 3, "bootFF": 3, "bootHN": 3, "bootHF": 3},
                           "clipTop": 0}
    json.dump(out, open(os.path.join(HERE, "kelpie-long-seeds.json"), "w"), indent=0)
    print("wrote kelpie-long-seeds.json")
elif cmd == "joints":
    out = {v: measure(v) for v in VIEWS}; json.dump(out, open(os.path.join(HERE, "kelpie-long-joints.json"), "w"), indent=0); print("wrote kelpie-joints.json")
