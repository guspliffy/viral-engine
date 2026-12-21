# Kelpie close-up heads (K2 drawings 1,2,3,5,6 + K2-b drawing 4): prep + trace, one-off helper (no edit of the tracer).
#   python3 kelpie-heads-prep.py paper          recolour the warm paper of K2 / K2-b copies (254,226,195 -> 250,237,224), paste K2-b's drawing 4 into the K2 copy
#   python3 kelpie-heads-prep.py seeds          -> kelpie-heads-seeds.json (hand points below, in x4 SHEET px; mane blades found automatically)
#   python3 kelpie-heads-prep.py trace [view..] runs trace_vt.py per view, then moves the origin / scale to the head's own (see ORIGIN) -> kelpie-heads/<view>.json.gz
# Views: soft (K2 1: side, soft eye), flat (K2 2: side, flat eye, ears pinned), low (K2 3: 3/4 lowered, soft), front (K2-b 4: front, flat eyes),
#        eye (K2 5: eye macro), muzzle (K2 6: muzzle macro).
# SCALE: Hpx = x4 sheet px per H. DESIGN: head poll to muzzle = 2 H; soft: poll (1440,470) -> muzzle tip (1985,1190) = 903 px -> 452. flat = the same head, same 452.
# low / front: the same HEAD at their own drawn size, matched by eye -> muzzle length (soft 594 px). Macros: matched to the head's own feature (eye width 135 px in soft;
# nostril length) so a macro drawn at H is the true crop of the head at H, magnified by ZOOM (kelpie-heads.mjs).
import cv2, numpy as np, json, sys, os, gzip, re, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = "/mnt/project-files/base-folklore/kelpie-cast"
SRC1 = "/mnt/project-files/base-folklore/sheets/kelpie/K2-x4.png"; SRC2 = "/mnt/project-files/base-folklore/sheets/kelpie/K2-b-x4.png"
PREP = OUT + "/K2-heads-x4-prep.png"
# view: x4 sheet px box [x0,y0,x1,y1], Hpx, ORIGIN (x4 sheet px; the neck cut's middle for the neck heads, the crop centre for macros), hand seeds (sheet px)
V = {
 "soft": dict(box=[40, 100, 2040, 1850], Hpx=452, origin=(1180, 1790), mane=True,
   seeds=dict(head=[(1024, 1280), (1500, 800), (1800, 1000), (1300, 1500)], earN=[(1407, 333)], earF=[(1545, 330)])),
 "flat": dict(box=[2045, 200, 4070, 1850], Hpx=452, origin=(3175, 1790), mane=True,
   seeds=dict(head=[(3300, 700), (2870, 1530), (3700, 1000)], earN=[(3300, 540)], earF=[(3299, 436)]), extra=dict(mane0=[(2597, 292)])),
 "low": dict(box=[4075, 150, 5990, 1850], Hpx=520, origin=(4900, 1790), mane=True,
   seeds=dict(head=[(5500, 750), (4750, 1450), (5632, 1280)], earN=[(5613, 533)], earF=[(5813, 600)])),
 "front": dict(box=[60, 1990, 1720, 3960], Hpx=560, origin=(900, 3900), mane=True, seeds=dict(head=[(1254, 3072), (1200, 3400), (1250, 3700)])),
 "eye": dict(box=[2060, 2110, 3800, 3850], Hpx=3650, origin=(2930, 2980), mane=False, K=dict(head=8, eyeball=6), tcfg=dict(smoothP=dict(eyeball=15), speckle=dict(eyeball=40)), rim=True,
   seeds=dict(head=[(2253, 2304), (3000, 3500), (3600, 3600)], eyeball=[(3072, 3040)])),
 "muzzle": dict(box=[4130, 2090, 5850, 3890], Hpx=3000, origin=(4990, 2990), mane=False, seeds=dict(head=[(4608, 2560), (5400, 3000), (5000, 3400)], whisk=[(4812, 3569), (4917, 3642), (5031, 3703), (5171, 3643), (5386, 3655), (5297, 3697)])),
}
cmd = sys.argv[1]
EYESRC = OUT + "/K2-heads-eye-src.png"
def eye_src(C):
    """eye macro: the wet lower rim (pink band + its white core) is lifted out of the source (inpainted) and returned as one smooth polyline, drawn by code as a continuous stroke"""
    im = cv2.imread(PREP); x0, y0, x1, y1 = C["box"]; c = im[y0:y1, x0:x1]
    b, g, r = [c[..., i].astype(int) for i in range(3)]; lum = .299 * r + .587 * g + .114 * b
    pink = ((r > g + 18) & (r > b + 8) & (lum > 100) & (lum < 215)).astype(np.uint8)
    n, l, st, cen = cv2.connectedComponentsWithStats(pink, connectivity=8)
    keep = np.isin(l, [i for i in range(1, n) if st[i, 4] > 60 and cen[i][0] > 500])
    near = cv2.dilate(keep.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
    core = near & (lum >= 215) & (r >= b)
    rm = (keep | core).astype(np.uint8)
    rgb = [int(v) for v in np.median(c[keep], 0)[::-1]]
    cols = np.nonzero(rm.any(0))[0]; X = np.arange(cols.min(), cols.max() + 1); Y = np.full(len(X), np.nan); Wd = []
    for i, x in enumerate(X):
        ys = np.nonzero(rm[:, x])[0]
        if len(ys): Y[i] = ys.mean(); Wd.append(len(ys))
    ok = ~np.isnan(Y); Y = np.interp(X, X[ok], Y[ok])
    k = 41; pad = np.pad(Y, k // 2, mode="edge"); Ys = np.convolve(pad, np.ones(k) / k, mode="valid")
    Ys[:12] = Y[:12]; Ys[-12:] = Y[-12:]   # the ends keep their own height
    idx = np.arange(0, len(X), 12); pts = [[int(X[i] + x0), float(Ys[i] + y0)] for i in idx] + [[int(X[-1] + x0), float(Ys[-1] + y0)]]
    inp = cv2.inpaint(c, (cv2.dilate(rm, np.ones((7, 7), np.uint8)) > 0).astype(np.uint8) * 255, 5, cv2.INPAINT_TELEA)
    im[y0:y1, x0:x1] = inp; cv2.imwrite(EYESRC, im)
    print("rim", len(pts), "pts, width", round(float(np.median(Wd)), 1), "rgb", rgb)
    return {"pts": pts, "w": float(np.median(Wd)) * 0.9, "rgb": rgb}
ER = 14   # erosion radius that separates blades whose roots touch
if cmd == "paper":
    def fix(path):
        im = cv2.imread(path); lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
        p = cv2.cvtColor(np.uint8([[[195, 226, 254]]]), cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32)
        m = np.linalg.norm(lab - p, axis=2) < 12; im[m] = (224, 237, 250); print(path, "paper", round(m.mean(), 3)); return im
    a = fix(SRC1); b = fix(SRC2); x0, y0, x1, y1 = V["front"]["box"]; a[y0:y1, x0:x1] = b[y0:y1, x0:x1]
    os.makedirs(OUT, exist_ok=True); cv2.imwrite(PREP, a); print("wrote", PREP)
elif cmd == "seeds":
    im0 = cv2.imread(PREP); out = {"sheet": SRC1, "src": PREP, "srcScale": 4, "views": {}}
    for v, C in V.items():
        x0, y0, x1, y1 = C["box"]; cvp = lambda p: [int(p[0] - x0), int(p[1] - y0)]
        seeds = {n: [cvp(p) for p in ps] for n, ps in C["seeds"].items()}
        names = []
        if C["mane"]:
            im = im0[y0:y1, x0:x1]; lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32); L = lab[..., 0] * 100 / 255
            bgc = cv2.cvtColor(np.uint8([[[0xe0, 0xed, 0xfa]]]), cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32)
            bg = np.linalg.norm(lab - bgc, axis=2) < 16; ink = (L < 12) & ~bg
            n_, comp = cv2.connectedComponents((~ink & ~bg).astype(np.uint8), connectivity=4); regs = []
            for r in range(1, n_):
                m = comp == r; a = int(m.sum())
                if a < 400: continue
                col = im[m].mean(0)
                if not (col[2] - col[0] > 14 and col[1] - col[0] > 14): continue
                # blades whose roots touch are one region: erode, and every body that stays (> 2500 px) is a blade of its own
                core = cv2.erode(m.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * ER + 1, 2 * ER + 1))); nc, cl, st, cen = cv2.connectedComponentsWithStats(core, connectivity=8)
                parts = [i for i in range(1, nc) if st[i, 4] > 2500] if a > 6000 else []
                if len(parts) < 2: parts = None
                if parts is None:
                    d = cv2.distanceTransform(m.astype(np.uint8), cv2.DIST_L2, 5); y_, x_ = np.unravel_index(d.argmax(), d.shape)
                    ys, xs = np.nonzero(m); regs.append(dict(a=a, c=(xs.mean(), ys.mean()), p=[int(x_), int(y_)]))
                else:
                    for i in parts:
                        mi = (cl == i).astype(np.uint8); d = cv2.distanceTransform(mi, cv2.DIST_L2, 5); y_, x_ = np.unravel_index(d.argmax(), d.shape)
                        regs.append(dict(a=int(st[i, 4]) + 6001, c=tuple(cen[i]), p=[int(x_), int(y_)]))
            big = sorted([g for g in regs if g["a"] > 6000], key=lambda g: g["c"][1])
            for i, g in enumerate(big): seeds[f"mane{i + 1}"] = [g["p"]]
            for g in regs:
                if g not in big and big:
                    j = min(range(len(big)), key=lambda i: np.hypot(*(np.array(g["c"]) - big[i]["c"]))); seeds[f"mane{j + 1}"].append(g["p"])
            print(v, len(regs), "olive regions ->", len(big), "blades")
        if C.get("whisk"):
            im = im0[y0:y1, x0:x1]; lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32); L = lab[..., 0] * 100 / 255
            bgc = cv2.cvtColor(np.uint8([[[0xe0, 0xed, 0xfa]]]), cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32)
            bg = np.linalg.norm(lab - bgc, axis=2) < 16; ink = (L < 12) & ~bg
            n_, comp = cv2.connectedComponents((~ink & ~bg).astype(np.uint8), connectivity=4); seeds["whisk"] = []
            for r in range(1, n_):
                m = comp == r
                if m.sum() < 150 or m.sum() > 60000: continue
                col = im[m].mean(0)
                if not (col[2] - col[0] > 14 and col[1] - col[0] > 14): continue
                d = cv2.distanceTransform(m.astype(np.uint8), cv2.DIST_L2, 5); y_, x_ = np.unravel_index(d.argmax(), d.shape); seeds["whisk"].append([int(x_), int(y_)])
            print(v, len(seeds["whisk"]), "whisker regions")
        for n, ps in C.get("extra", {}).items(): seeds[n] = [cvp(p) for p in ps]
        order = sorted([n for n in seeds if n.startswith("mane")]) + [n for n in ("earF", "head", "eyeball", "earN", "whisk") if n in seeds]
        # fine-clean settings: manes (K 4, median 9, speckles < 40 px), heads (median 7, speckles < 30 px) so no blobs / specks in blades, front eyes, hide
        mn = [n for n in seeds if n.startswith("mane")]
        tc = dict(smoothP={**{n: 9 for n in mn}, "head": 7}, speckle={**{n: 40 for n in mn}, "head": 30}); tc.update(C.get("tcfg", {}))
        C["tcfg"] = {k: {**tc[k], **C.get("tcfg", {}).get(k, {})} for k in tc}; C.setdefault("K", {}).update({n: 4 for n in mn}) if mn else None
        out["views"][v] = {"box": [x0 // 4, y0 // 4, -(-x1 // 4), -(-y1 // 4)], "seedScale": 4, "inkL": 12, "Hpx": C["Hpx"], "cx": 0, "freckles": False, "lineGrow": 1,
                           "seeds": seeds, "order": order, "Kdef": 5, "clipTop": 0, **({"K": C["K"]} if "K" in C else {}), **C.get("tcfg", {})}
        bx = out["views"][v]["box"]; out["views"][v]["cx"] = 0   # cx / origin fixed after the trace (shift below)
        # seeds are crop px of the box rounded to 1x px: recompute from the rounded box
        for n in seeds: seeds[n] = [[int(p[0] + x0 - bx[0] * 4), int(p[1] + y0 - bx[1] * 4)] for p in seeds[n]]
    json.dump(out, open(HERE + "/kelpie-heads-seeds.json", "w"), indent=0); print("wrote kelpie-heads-seeds.json")
elif cmd == "trace":
    cfg = json.load(open(HERE + "/kelpie-heads-seeds.json"))
    for v in (sys.argv[2:] or list(V)):
        bx = cfg["views"][v]["box"]; ox, oy = V[v]["origin"]; Hpx = V[v]["Hpx"]
        cfg["views"][v]["cx"] = float(ox - bx[0] * 4)      # origin x in crop px; trace_vt's y origin = crown + Hpx, re-based below
        rim = None
        if V[v].get("rim"): rim = eye_src(V[v]); cfg["src"] = EYESRC
        else: cfg["src"] = PREP
        tmp = HERE + f"/kelpie-heads/.{v}.cfg.json"; json.dump(cfg, open(tmp, "w"))
        dst = HERE + f"/kelpie-heads/{v}.json.gz"
        subprocess.run([sys.executable, HERE + "/trace_vt.py", tmp, v, dst, OUT + f"/kelpie-heads-{v}-debug.png"], check=True); os.remove(tmp)
        T = json.load(gzip.open(dst)); soleCrop = T["origin"][1]; oyCrop = oy - bx[1] * 4; dy = (oyCrop - soleCrop) / Hpx   # y' = y + dy
        for P in T["parts"].values():
            for q in P["paths"]:
                q["d"] = re.sub(r"([MLCQ])([^MLCQZ]*)", lambda m: m.group(1) + " ".join(str(int(round(float(a) + (dy * 1000 if i % 2 else 0)))) for i, a in enumerate(m.group(2).split())), q["d"])
        if rim: T["rim"] = {"pts": [[round((X - ox) / Hpx, 5), round((oy - Y) / Hpx, 5)] for X, Y in rim["pts"]], "w": round(rim["w"] / Hpx, 5), "rgb": rim["rgb"]}
        T["origin"] = [ox, oy]; T["originNote"] = "x4 sheet px (K2-heads prep); y of the head units' 0 = this point"
        with gzip.open(dst, "wt") as fh: json.dump(T, fh, separators=(",", ":"))
        print(v, "origin", T["origin"], "dy", round(dy, 3))
elif cmd == "extras":
    # part 5 (K2 fix round): hand-extracted shapes that the cluster trace gets wrong, written INTO the existing json.gz (no retrace):
    #   soft / low: T.iris = the brown iris of the sheet as polygons with holes (pupil, highlight), H units; drawn as a gradient over the head
    #   muzzle:     T.whisk = the 6 whiskers, each {o: outline polygon (olive mask grown by the ink line), i: olive polygon, rgb}; replaces the traced "whisk" part
    im0 = cv2.imread(PREP)
    def poly(m, x0, y0, ox, oy, Hpx, eps=1.0):
        cs, hi = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); out = []
        for c in cs:
            if cv2.contourArea(c) < 12: continue
            a = cv2.approxPolyDP(c, eps, True)[:, 0, :]
            out.append([[round((x + x0 - ox) / Hpx, 5), round((oy - (y + y0)) / Hpx, 5)] for x, y in a])
        return out
    for v in (sys.argv[2:] or ["soft", "low", "muzzle"]):
        C = V[v]; x0, y0, x1, y1 = C["box"]; ox, oy = C["origin"]; Hpx = C["Hpx"]
        c = im0[y0:y1, x0:x1].astype(int); b, g, r = c[..., 0], c[..., 1], c[..., 2]; lum = .299 * r + .587 * g + .114 * b
        dst = HERE + f"/kelpie-heads/{v}.json.gz"; T = json.load(gzip.open(dst))
        if v in ("soft", "low"):
            m = ((r > g + 12) & (r > b + 16) & (lum < 170) & (lum > 20)).astype(np.uint8)
            n, l, st, cen = cv2.connectedComponentsWithStats(m, connectivity=8)
            i = max(range(1, n), key=lambda k: st[k, 4]); mi = (l == i).astype(np.uint8)
            mi = cv2.morphologyEx(mi, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
            mi = cv2.GaussianBlur(mi * 255, (5, 5), 0); mi = (mi > 127).astype(np.uint8)
            col = c[l == i].mean(0)[::-1]; X, Y, Wd, Ht = st[i][:4]
            T["iris"] = {"polys": poly(mi, x0, y0, ox, oy, Hpx), "rgb": [int(round(v_)) for v_ in col], "box": [round((X + x0 - ox) / Hpx, 5), round((oy - (Y + Ht + y0)) / Hpx, 5), round((X + Wd + x0 - ox) / Hpx, 5), round((oy - (Y + y0)) / Hpx, 5)]}
            print(v, "iris", len(T["iris"]["polys"]), "polys rgb", T["iris"]["rgb"])
        else:
            m = ((g > b + 14) & (r > b + 14) & (lum < 200) & (lum > 25)).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
            n, l, st, cen = cv2.connectedComponentsWithStats(m, connectivity=8); W = []
            for i in sorted([k for k in range(1, n) if st[k, 4] > 1500], key=lambda k: cen[k][0]):
                mi = cv2.GaussianBlur((l == i).astype(np.uint8) * 255, (7, 7), 0); mi = (mi > 127).astype(np.uint8)
                ink = ((lum < 36) & (cv2.dilate(mi, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (29, 29))) > 0) & (np.arange(lum.shape[0])[:, None] > st[i][1] + 0.6 * st[i][3])).astype(np.uint8)   # the dark tip of the whisker (+ the chin line at its root)
                mo = cv2.GaussianBlur((cv2.dilate(cv2.morphologyEx(mi | ink, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13))), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))) * 255, (5, 5), 0); mo = (mo > 127).astype(np.uint8)
                W.append({"o": poly(mo, x0, y0, ox, oy, Hpx, 1.5), "i": poly(mi, x0, y0, ox, oy, Hpx, 1.2), "rgb": [int(round(v_)) for v_ in c[l == i].mean(0)[::-1]]})
            T["whisk"] = W; print(v, len(W), "whiskers")
        with gzip.open(dst, "wt") as fh: json.dump(T, fh, separators=(",", ":"))
