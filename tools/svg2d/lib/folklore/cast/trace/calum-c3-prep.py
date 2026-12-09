# Calum C3-b prep (Codex paper), jobs, no other files touched.
#   python3 calum-c3-prep.py paper     -> C3-b-x4p.png: copy of C3-b-x4.png with the paper (255,223,188) recoloured to the tracer's (250,237,224)
#   python3 calum-c3-prep.py grid <x0> <y0> <x1> <y1> <out.png> [sx0 sy0 sx1 sy1]   -> view box (sheet px) with a labelled grid every 100 x4 crop px
#   python3 calum-c3-prep.py legs      -> leg colour fix on trace/calum-c3/*.json.gz (C3-b: the cream leg is C1's brown breeches; far leg 25 % darker)
import cv2, numpy as np, sys, gzip, json, os, re
D = "/mnt/project-files/base-folklore/sheets/kelpie/"
# (box x0, box y0 in sheet px, seed x, y in crop px of that box)
HOLES = [(30, 40, 383, 736), (30, 40, 1419, 867), (480, 40, 104, 888), (480, 40, 1149, 632), (835, 40, 304, 848), (835, 40, 1368, 880),
         (1295, 40, 104, 976), (1295, 40, 1144, 616)]
HERE = os.path.dirname(os.path.abspath(__file__))
def rrect(im, x0, y0, x1, y1, r, col):
    cv2.rectangle(im, (x0 + r, y0), (x1 - r, y1), col, -1); cv2.rectangle(im, (x0, y0 + r), (x1, y1 - r), col, -1)
    for cx, cy in ((x0 + r, y0 + r), (x1 - r, y0 + r), (x0 + r, y1 - r), (x1 - r, y1 - r)): cv2.circle(im, (cx, cy), r, col, -1)
def crawl_cuffs(im):
    """Crawl drawing: the two brown mitten hands are erased and each sleeve ends in a flat rib cuff lying on the ground (Fable check C3-b).
    Coordinates are x4 crop px of the crawl box [570,550,1010,900] (the unit of the seeds)."""
    OX, OY = 570 * 4, 550 * 4
    P = lambda x, y: (OX + int(x), OY + int(y))
    paper = (224, 237, 250)
    for (a, b, c, d) in ((1015, 1165, 1380, 1330), (1395, 1128, 1700, 1300), (1335, 1175, 1700, 1300), (1548, 1118, 1700, 1150)):   # hand boxes (the far one starts right of the near one)
        im[OY + b:OY + d, OX + a:OX + c] = paper
    cream = np.median(im[OY + 1115:OY + 1160, OX + 1090:OX + 1250].reshape(-1, 3), axis=0).astype(int).tolist()
    INK, RIB = (24, 32, 52), (120, 150, 200)
    # flat cuff ends: the sleeve's own width (the far sleeve slants right, so its box is narrower than the old square one), a rounded bottom (big corner radius, like the
    # run cuffs' rounded rib ends) and the run cuffs' outline weight (about 10 px at x4, was 13 + the trace's growth)
    LW = 10
    for (x0, x1, ytop, ybot, nrib) in ((1034, 1270, 1165, 1262, 5), (1348, 1546, 1128, 1230, 4)):
        R = 46
        rrect(im, *P(x0, ytop), *P(x1, ybot), R, INK); cv2.rectangle(im, P(x0, ytop), P(x1, ytop + R), INK, -1)
        rrect(im, *P(x0 + LW, ytop), *P(x1 - LW, ybot - LW), R - LW, cream); cv2.rectangle(im, P(x0 + LW, ytop), P(x1 - LW, ytop + R), cream, -1)
        cv2.line(im, P(x0 + LW, ytop + 2), P(x1 - LW, ytop + 2), (70, 100, 150), 6, cv2.LINE_AA)   # fold line between the rolled band and the flat cuff
        for k in range(1, nrib + 1):
            x = x0 + LW + (x1 - x0 - 2 * LW) * k / (nrib + 1); cv2.line(im, P(x, ytop + 8), P(x, ybot - 40), RIB, 3, cv2.LINE_AA)
if sys.argv[1] == "paper":
    im = cv2.imread(D + "C3-b-x4.png"); lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
    p = cv2.cvtColor(np.uint8([[[188, 223, 255]]]), cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32)
    d = np.linalg.norm(lab - p, axis=2); new = np.uint8([224, 237, 250])
    w = np.clip((12 - d) / 6, 0, 1)
    # only the big paper areas are recoloured: pale coat highlights (cable shine) are within 12 of the paper and must stay figure
    n, lb, st, _ = cv2.connectedComponentsWithStats((d < 12).astype(np.uint8), connectivity=4)
    edge = np.unique(np.concatenate([lb[0], lb[-1], lb[:, 0], lb[:, -1]])); big = np.isin(lb, [i for i in edge if i and st[i, 4] > 20000])   # the outer paper touches the sheet's edge
    # the glow round the outline: pale pixels connected to the big paper without crossing ink are outside the figure -> paper too
    nn, lb2, st2, _ = cv2.connectedComponentsWithStats((d < 20).astype(np.uint8), connectivity=4)
    outer = np.isin(lb2, np.unique(lb2[big & (d < 20)]))
    w = np.maximum(w * (cv2.dilate(big.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0), outer.astype(np.float32))[..., None]
    im = (im * (1 - w) + new * w).astype(np.uint8)
    # the tracer drops any fill with min(r,g,b) > 232 as a hole (trace_vt.py line 248): pale cable highlights keep a blue channel <= 226
    fig = (w[..., 0] < 0.5); im[..., 0] = np.where(fig, np.minimum(im[..., 0], 226), im[..., 0])
    # closed rib cuffs (Fable check C3-b): the open-sleeve hole (dark brown ellipse) of each run drawing is filled with a shaded rib cream
    # seeds = a point inside each hole, in sheet px of the full x4 sheet (box origin x4 + crop px)
    CAP = (150, 196, 232)   # BGR: rib cream, a shade darker than the cuff face
    for (bx, by, sx, sy) in HOLES:
        X, Y = bx * 4 + sx, by * 4 + sy; m = np.zeros((im.shape[0] + 2, im.shape[1] + 2), np.uint8)
        cv2.floodFill(im, m, (X, Y), CAP, loDiff=(22,) * 3, upDiff=(22,) * 3, flags=4 | cv2.FLOODFILL_FIXED_RANGE)
    crawl_cuffs(im)
    cv2.imwrite(D + "C3-b-x4p.png", im); print("wrote", D + "C3-b-x4p.png")
elif sys.argv[1] == "grid":
    x0, y0, x1, y1 = map(int, sys.argv[2:6]); im = cv2.imread(D + "C3-b-x4p.png")[y0 * 4:y1 * 4, x0 * 4:x1 * 4].copy()
    h, w = im.shape[:2]
    for x in range(0, w, 100):
        cv2.line(im, (x, 0), (x, h), (255, 0, 255) if x % 500 == 0 else (200, 120, 200), 1); cv2.putText(im, str(x), (x + 2, 14), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 0, 255), 1)
    for y in range(0, h, 100):
        cv2.line(im, (0, y), (w, y), (255, 0, 255) if y % 500 == 0 else (200, 120, 200), 1); cv2.putText(im, str(y), (2, y - 3), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 0, 255), 1)
    if len(sys.argv) > 7:
        a, b, c, d_ = map(int, sys.argv[7:11]); im = cv2.resize(im[b:d_, a:c], None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
    s = min(1.0, 1200 / max(im.shape[:2])); im = cv2.resize(im, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    cv2.imwrite(sys.argv[6], im); print(im.shape)
else:   # legs: python3 calum-c3-prep.py legs [view ...]   (run once per fresh trace; marks the json with "legFix")
    # 1. breeches: the sheet draws one leg cream/tan, one brown; both become C1's brown (legN) / 25 % darker (legF). Each fill is mapped by its
    #    luminance relative to the main fill of ITS family (cream family: lum >= 125; brown family), so cream-leg shadows stay shadows.
    # 2. the sock (grey, plus its beige shade) is kept: paths of low saturation, and any path whose bbox lies inside the bbox of the sock's main fill.
    # 3. ink: near-black fills (lum < 40, warm) of every part are lifted to the sheet's brown line (T["line"] too), so outlines read brown, not black.
    C1 = (0x70, 0x44, 0x29)   # C1's breeches, as traced (trace/calum/front.json.gz legN main fill)
    INKB = (0x3a, 0x1e, 0x0e)
    views = sys.argv[2:] or ["run1", "run2", "run3", "run4", "crawl"]
    hexv = lambda c: [int(c[i:i + 2], 16) for i in (1, 3, 5)]
    lum = lambda q: 0.299 * q[0] + 0.587 * q[1] + 0.114 * q[2]
    sat = lambda q: (max(q) - min(q)) / max(1, max(q))
    def bbox(d):
        n = [int(t) for t in re.findall(r"-?\d+", d)]; xs, ys = n[0::2], n[1::2]; return min(xs), min(ys), max(xs), max(ys)
    for v in views:
        P = f"{HERE}/calum-c3/{v}.json.gz"; T = json.load(gzip.open(P, "rt"))
        if T.get("legFix"): print(v, "already fixed"); continue
        for n, k in (("legN", 1.0), ("legF", 0.75)):
            paths = T["parts"].get(n, {}).get("paths", [])
            socks = [p for p in paths if sat(hexv(p["fill"])) < 0.27 and 45 <= lum(hexv(p["fill"])) < 200]
            sb = None
            for p in socks:   # union bbox of the sock's grey fills
                bb = bbox(p["d"]); sb = bb if sb is None else (min(sb[0], bb[0]), min(sb[1], bb[1]), max(sb[2], bb[2]), max(sb[3], bb[3]))
            def is_sock(p):
                q = hexv(p["fill"])
                if lum(q) < 45: return False
                if sat(q) < 0.27 and lum(q) < 200: return True
                if sb is None or q[0] - q[2] >= 70: return False   # the sock's beige shade: warm-grey, inside the sock's box
                b = bbox(p["d"]); mg = 70; return b[0] >= sb[0] - mg and b[1] >= sb[1] - mg and b[2] <= sb[2] + mg and b[3] <= sb[3] + mg
            cloth = [p for p in paths if lum(hexv(p["fill"])) >= 45 and not is_sock(p)]
            ref = {}
            for fam in (0, 1):
                a = {}
                for p in cloth:
                    if (lum(hexv(p["fill"])) >= 125) == bool(fam): a[p["fill"]] = a.get(p["fill"], 0) + len(p["d"])
                if a: ref[fam] = lum(hexv(max(a, key=a.get)))
            tgt = [c * k for c in C1]; tl = lum(tgt)
            for p in cloth:
                L = lum(hexv(p["fill"])); fam = int(L >= 125); r = max(0.5, min(1.12, L / ref[fam]))
                p["fill"] = "#" + "".join("%02x" % max(0, min(255, round(t * r))) for t in tgt)
            print(v, n, "cloth", len(cloth), "sock", sum(1 for p in paths if is_sock(p)), "ref lum", {f: round(x) for f, x in ref.items()})
        # backing: pale highlights vtracer dropped leave holes through which the coat shows (cream slivers on the thigh): each leg gets, under its fills,
        # the outer contour of its biggest ink path filled with the leg's brown (the sock and boot paths draw over it)
        for n, k in (("legN", 1.0), ("legF", 0.75)):
            paths = T["parts"].get(n, {}).get("paths", [])
            inks = [p for p in paths if lum(hexv(p["fill"])) < 40]
            if not inks: continue
            big = max(inks, key=lambda p: len(p["d"])); subs = ["M" + s_ for s_ in big["d"].split("M") if s_.strip()]
            area = lambda sd: (lambda b: (b[2] - b[0]) * (b[3] - b[1]))(bbox(sd))
            outer = max(subs, key=area)
            paths.insert(0, {"fill": "#" + "".join("%02x" % round(c * k * 0.95) for c in C1), "d": outer})
        # ink -> the sheet's brown line
        T["line"] = "#%02x%02x%02x" % INKB; ni = 0
        for part in T["parts"].values():
            for p in part["paths"]:
                q = hexv(p["fill"])
                if lum(q) < 40 and q[0] >= q[2]:
                    p["fill"] = "#" + "".join("%02x" % round(0.35 * c + 0.65 * i_) for c, i_ in zip(q, (0x70, 0x40, 0x22))); ni += 1
        print(v, "ink paths lifted", ni)
        T["legFix"] = True; json.dump(T, gzip.open(P, "wt"), separators=(",", ":"))
