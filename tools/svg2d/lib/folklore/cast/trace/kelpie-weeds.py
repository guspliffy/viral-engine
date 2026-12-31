# Kelpie mane / tail blades: one continuous, even ink line round every blade, root to tip (Fable fix 1, 9 Dec 2026).
# The tracer's blade outline is a ragged band (dents, dashes, pale seams at the roots). Per view and per organ (mane / tail):
#   1. rasterise each blade's traced paths (all but paper-tan specks) -> its silhouette; smooth it (gauss) and close the thin gaps between neighbours
#   2. label pixels by blade (later blade wins an overlap), close gaps to the nearest blade
#   3. core_i = blade interior at least W from the free edge and W/2 from a neighbour blade  (W = 0.015 H + half the 0.03 H silhouette stroke "sk" = the body's 0.03 H traced line)
#   4. blade paths become: silhouette (ink) / core (main fill colour) / the old fill + shade paths / ring = silhouette - core (ink, evenodd, "eo": 1)
# (walk: --walk reads/writes kelpie-walk/ the same way.)
# Writes kelpie/<view>.json.gz from kelpie/orig/<view>.json.gz (the tracer's output, kept; rerunnable).   python3 kelpie-weeds.py [view ...]
import cv2, numpy as np, json, gzip, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); R = 400; W = 0.015; SK = 0.03; SIG = 0.012; CLOSE = 0.04; WALK = False; HOLE = 0.12; ISLE = 0.2   # WALK (--walk only): fill paper holes < HOLE H^2 inside the blades, drop detached islands < ISLE x the blade's biggest piece (the walk traces leave specks left of the tail and pale ovals at the mane root)
def unpack(d):
    out = []
    for m in re.finditer(r"([MLCQZ])([^MLCQZ]*)", d):
        n = [float(v) / 1000 for v in m.group(2).split()]; out.append((m.group(1), n))
    return out
def flat(cmds):   # -> list of polylines (H units)
    polys, cur, last = [], [], None
    for c, n in cmds:
        if c == "M":
            if len(cur) > 2: polys.append(cur)
            cur = [(n[0], n[1])]; last = cur[0]
        elif c == "L": cur.append((n[0], n[1])); last = cur[-1]
        elif c == "C":
            p0 = last
            for i in range(0, len(n), 6):
                p1, p2, p3 = (n[i], n[i + 1]), (n[i + 2], n[i + 3]), (n[i + 4], n[i + 5])
                for k in range(1, 9):
                    t = k / 8; u = 1 - t
                    cur.append((u**3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t**3 * p3[0], u**3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t**3 * p3[1]))
                p0 = p3
            last = p0
        elif c == "Q":
            p0 = last
            for i in range(0, len(n), 4):
                p1, p2 = (n[i], n[i + 1]), (n[i + 2], n[i + 3])
                for k in range(1, 7):
                    t = k / 6; u = 1 - t; cur.append((u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]))
                p0 = p2
            last = p0
    if len(cur) > 2: polys.append(cur)
    return polys
hexc = lambda c: [int(c[i:i + 2], 16) for i in (1, 3, 5)]
lum = lambda c: 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]
def tan(fill): c = hexc(fill); return c[0] > c[2] + 25 and c[1] > c[2] and lum(c) > 120
def dark(fill): return lum(hexc(fill)) < 28
def pack(poly):
    return "M" + " L".join(f"{round(x * 1000)} {round(y * 1000)}" for x, y in poly) + " Z"
def contours(m, x0, y1):   # mask -> list of packed-ready polylines (H units)
    cs, hi = cv2.findContours(m.astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); out = []
    for ci, c in enumerate(cs):
        if len(c) < 6 or cv2.contourArea(c) < 6: continue
        if WALK and hi[0][ci][3] >= 0 and cv2.contourArea(c) < HOLE * R * R: continue   # walk: no small pinholes in a blade or its core
        c = cv2.approxPolyDP(c, 0.7, True)[:, 0, :]
        if len(c) >= 3: out.append([(x0 + (p[0] + 0.5) / R, y1 - (p[1] + 0.5) / R) for p in c])
    return out
def organ(T, names):
    P = {n: T["parts"][n] for n in names}
    allp = [pp for n in names for p in P[n]["paths"] if not tan(p["fill"]) for pp in flat(unpack(p["d"]))]
    xs = [q[0] for pp in allp for q in pp]; ys = [q[1] for pp in allp for q in pp]
    pad = 0.3; x0, x1, y0, y1 = min(xs) - pad, max(xs) + pad, min(ys) - pad, max(ys) + pad
    wpx, hpx = int((x1 - x0) * R) + 1, int((y1 - y0) * R) + 1
    px = lambda pp: np.array([[(q[0] - x0) * R, (y1 - q[1]) * R] for q in pp]).round().astype(np.int32)
    def raster(paths):
        m = np.zeros((hpx, wpx), np.uint8)
        for p in paths:
            if tan(p["fill"]): continue
            cv2.fillPoly(m, [px(pp) for pp in flat(unpack(p["d"]))], 1)
        return m
    sig = SIG * R; lab = np.zeros((hpx, wpx), np.int32)
    for i, n in enumerate(names, 1):   # later blade wins an overlap
        m = raster(P[n]["paths"]).astype(np.float32); m = cv2.GaussianBlur(m, (0, 0), sig) > 0.5; lab[m] = i
    U = (lab > 0).astype(np.uint8)
    k = int(CLOSE * R); Uc = cv2.morphologyEx(U, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * k + 1, 2 * k + 1)))
    gap = (Uc > 0) & (U == 0)
    if gap.any():   # nearest blade
        dt, ll = cv2.distanceTransformWithLabels((U == 0).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
        tab = np.zeros(ll.max() + 1, np.int32); ys_, xs_ = np.nonzero(U); tab[ll[ys_, xs_]] = lab[ys_, xs_]
        lab[gap] = tab[ll[gap]]
    if WALK:
        for i in range(1, len(names) + 1):   # detached islands of a blade (specks beside the tail)
            m = (lab == i).astype(np.uint8); mo = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))   # hairline slivers
            lab[(m > 0) & (mo == 0)] = 0; m = mo; nc, cl, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
            if nc > 2:
                big = st[1:, cv2.CC_STAT_AREA].max()
                for c in range(1, nc):
                    if st[c, cv2.CC_STAT_AREA] < ISLE * big: lab[cl == c] = 0
        nc, cl, st, _ = cv2.connectedComponentsWithStats((lab == 0).astype(np.uint8), connectivity=4)   # small paper holes between / inside blades
        hole = np.zeros(lab.shape, bool)
        for c in range(1, nc):
            x_, y_, w_, h_, a_ = st[c]
            if a_ < HOLE * R * R and x_ > 0 and y_ > 0 and x_ + w_ < wpx and y_ + h_ < hpx: hole[cl == c] = True
        if hole.any():
            dt, ll = cv2.distanceTransformWithLabels((lab == 0).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
            tab = np.zeros(ll.max() + 1, np.int32); ys_, xs_ = np.nonzero(lab > 0); tab[ll[ys_, xs_]] = lab[ys_, xs_]
            lab[hole] = tab[ll[hole]]
    U = (lab > 0).astype(np.uint8); dtF = cv2.distanceTransform(U, cv2.DIST_L2, 5); w = W * R; res = {}
    for i, n in enumerate(names, 1):
        mine = lab == i
        oth = ((lab > 0) & ~mine).astype(np.uint8); dtO = cv2.distanceTransform(1 - oth, cv2.DIST_L2, 5) if oth.any() else np.full(lab.shape, 1e9, np.float32)
        core = mine & (dtF > w) & (dtO > w / 2)
        core = cv2.morphologyEx(core.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
        sil = contours(mine, x0, y1); cor = contours(core, x0, y1)
        old = P[n]["paths"]; fills = [p for p in old if not tan(p["fill"])]
        areas = {id(p): int(raster([p]).sum()) for p in fills if not dark(p["fill"])}
        main = max((p for p in fills if not dark(p["fill"])), key=lambda p: areas[id(p)], default=None)
        ink = next((p["fill"] for p in old if dark(p["fill"])), "#000805")
        new = [{"fill": ink, "sk": SK, "d": " ".join(pack(q) for q in sil)}]   # sk: the silhouette is also stroked SK H wide at draw time, so swinging neighbours overlap their shared edge (no pale slit); ring W + SK/2 = the 0.03 H line
        if main and cor: new.append({"fill": main["fill"], "d": " ".join(pack(q) for q in cor)})
        for p in fills:   # old fill + shade paths; old ink paths only where they sit wholly inside the core (inner shadows)
            if WALK and not dark(p["fill"]):   # walk: a shade path poking out of the blades (pale hairlines beside the mane) goes
                m = raster([p]).astype(bool)
                if m.sum() > 0 and (m & (lab == 0)).sum() > 0.1 * m.sum(): continue
            if dark(p["fill"]):
                m = raster([p]).astype(bool)
                if m.sum() == 0 or (m & ~core).sum() > 0.02 * m.sum(): continue
            new.append(p)
        new.append({"fill": ink, "eo": 1, "d": " ".join(pack(q) for q in sil + cor)})
        res[n] = new
    return res
def run(v, sub="kelpie"):
    global WALK; WALK = sub == "kelpie-walk"   # sub "kelpie-walk" = the K4-b walk traces (w1..w4, f6); their tracer output is kept in kelpie-walk/orig
    src = f"{HERE}/{sub}/orig/{v}.json.gz"; dst = f"{HERE}/{sub}/{v}.json.gz"
    if not os.path.exists(src):
        os.makedirs(os.path.dirname(src), exist_ok=True); open(src, "wb").write(open(dst, "rb").read())
    T = json.load(gzip.open(src)); n = 0
    for org in ("mane", "tail"):
        names = [k for k in T["order"] if re.fullmatch(org + r"\d+", k)]
        if not names: continue
        for k, paths in organ(T, names).items(): T["parts"][k]["paths"] = paths; n += 1
    tmp = dst + ".tmp"; open(tmp, "wb").write(gzip.compress(json.dumps(T, separators=(",", ":")).encode())); os.replace(tmp, dst)
    print(v, n, "blades")
if __name__ == "__main__":
    a = sys.argv[1:]
    if a and a[0] == "--walk":   # python3 kelpie-weeds.py --walk [w1 w2 w3 w4 f6]: same rebuild on the walk traces; the default (kelpie/) output is untouched
        for v in (a[1:] or ["w1", "w2", "w3", "w4", "f6"]): run(v, "kelpie-walk")
    else:
        for v in (a or ["stand", "bowl", "half", "tq", "tqhalf", "front"]): run(v)
