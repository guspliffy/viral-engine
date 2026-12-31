# Kelpie tail/mane blades: list the ink-bounded regions of one view's tail box so each blade gets its own seed
# (trace_vt.py claims one region per seed; unseeded regions join the nearest claimed part).
#   python3 kelpie-tail.py regions <view> x0 y0 x1 y1 <out.png>   # box in x4 crop px; prints id, area, best interior point; ids drawn on out.png
#   python3 kelpie-tail.py auto <view> 5 out.png                   # cores of the tail's blade fills at growing erosion (lists core ids)
#   python3 kelpie-tail.py set <views...>                          # CORES table -> tail1..5 seeds in kelpie-seeds.json
#   python3 kelpie-tail.py apply                                   # re-trace all 6 views from kelpie-seeds.json, atomically into kelpie/<view>.json.gz
import cv2, numpy as np, json, sys, os, subprocess, shutil
HERE = os.path.dirname(os.path.abspath(__file__)); cfg = json.load(open(HERE + "/kelpie-seeds.json"))
def regions(v, box, out):
    V = cfg["views"][v]; x0, y0, x1, y1 = V["box"]; U = cfg["srcScale"]
    img = cv2.imread(cfg["src"])[y0 * U:y1 * U, x0 * U:x1 * U].copy()
    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB).astype(np.float32); L = lab[..., 0] * 100 / 255
    bgc = cv2.cvtColor(np.uint8([[[0xe0, 0xed, 0xfa]]]), cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32)
    bg = np.linalg.norm(lab - bgc, axis=2) < V.get("bgTol", 16)
    A_, B_ = lab[..., 1] - 128, lab[..., 2] - 128
    ink = (L < V.get("inkL", 35)) & ~bg & ~((A_ < -2.5) & (B_ < -1.5) & (L > V.get("inkCore", 15)))
    cnt, comp = cv2.connectedComponents((~ink & ~bg).astype(np.uint8), connectivity=4)
    X0, Y0, X1, Y1 = box; vis = img.copy(); dt = cv2.distanceTransform((~ink & ~bg).astype(np.uint8), cv2.DIST_L2, 5)
    ids = np.unique(comp[Y0:Y1, X0:X1]); rng = np.random.RandomState(5)
    for r in ids:
        if r == 0: continue
        m = comp == r; a = int(m.sum())
        if a < 150: continue
        d = np.where(m, dt, 0); yy, xx = np.unravel_index(d.argmax(), d.shape)
        vis[m] = (0.5 * vis[m] + 0.5 * rng.randint(60, 255, 3)).astype(np.uint8)
        cv2.putText(vis, str(r), (int(xx) - 10, int(yy)), 0, 0.7, (0, 0, 0), 2)
        print(r, "area", a, "seed", [int(xx), int(yy)])
    cv2.imwrite(out, vis[Y0:Y1, X0:X1])
def blades(v, rid, T, minA, out, step=45, quiet=False):
    # inside region rid (from `regions`), the blade fills = pixels lighter than the blades' outline (L > T): one component per blade
    V = cfg["views"][v]; x0, y0, x1, y1 = V["box"]; U = cfg["srcScale"]
    img = cv2.imread(cfg["src"])[y0 * U:y1 * U, x0 * U:x1 * U].copy()
    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB).astype(np.float32); L = lab[..., 0] * 100 / 255
    bgc = cv2.cvtColor(np.uint8([[[0xe0, 0xed, 0xfa]]]), cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32)
    bg = np.linalg.norm(lab - bgc, axis=2) < V.get("bgTol", 16)
    A_, B_ = lab[..., 1] - 128, lab[..., 2] - 128
    ink = (L < V.get("inkL", 35)) & ~bg & ~((A_ < -2.5) & (B_ < -1.5) & (L > V.get("inkCore", 15)))
    cnt, comp = cv2.connectedComponents((~ink & ~bg).astype(np.uint8), connectivity=4)
    bh = cv2.morphologyEx(L.astype(np.float32), cv2.MORPH_BLACKHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(T), int(T))))   # T = kernel px: thin dark ridge = a blade outline
    fill = np.isin(comp, rid) & (bh < float(os.environ.get("RIDGE", 5))); fill = cv2.morphologyEx(fill.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    E = int(os.environ.get("ERODE", 1)); fill = cv2.erode(fill, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (E, E)))   # ERODE px: cuts the thin bridges where blades touch at the root
    n, cl, st, cen = cv2.connectedComponentsWithStats(fill, connectivity=4)
    vis = img.copy(); res = {}
    for i in range(1, n):
        if st[i, 4] < minA: continue
        m = (cl == i).astype(np.uint8); e = cv2.erode(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))) > 0
        if e.sum() < 30: e = m > 0
        yy, xx = np.nonzero(e); pts = []; 
        for k in np.argsort(yy * 0 + xx):   # grid sample: one point per step x step cell
            c = (int(xx[k]) // step, int(yy[k]) // step)
            if c not in {(p[0] // step, p[1] // step) for p in pts}: pts.append([int(xx[k]), int(yy[k])])
        res[i] = dict(area=int(st[i, 4]), cy=int(cen[i][1]), cx=int(cen[i][0]), pts=pts)
        vis[cl == i] = (0.5 * vis[cl == i] + 0.5 * np.random.RandomState(i).randint(60, 255, 3)).astype(np.uint8)
        for p in pts: cv2.circle(vis, tuple(p), 4, (0, 0, 255), -1)
        cv2.putText(vis, str(i), (int(cen[i][0]), int(cen[i][1])), 0, 0.8, (0, 0, 0), 2)
        if not quiet: print(i, "area", st[i, 4], "centroid", [int(cen[i][0]), int(cen[i][1])], "npts", len(pts))
    json.dump(res, open(out + ".json", "w")); ys, xs = np.nonzero(np.isin(comp, rid))
    cv2.imwrite(out, vis[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
    if not quiet: print("crop origin", xs.min(), ys.min())
    return res
def tailregion(v, name="tail1"):
    V = cfg["views"][v]; x0, y0, x1, y1 = V["box"]; U = cfg["srcScale"]
    img = cv2.imread(cfg["src"])[y0 * U:y1 * U, x0 * U:x1 * U]
    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB).astype(np.float32); L = lab[..., 0] * 100 / 255
    bgc = cv2.cvtColor(np.uint8([[[0xe0, 0xed, 0xfa]]]), cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32)
    bg = np.linalg.norm(lab - bgc, axis=2) < V.get("bgTol", 16); A_, B_ = lab[..., 1] - 128, lab[..., 2] - 128
    ink = (L < V.get("inkL", 35)) & ~bg & ~((A_ < -2.5) & (B_ < -1.5) & (L > V.get("inkCore", 15)))
    cnt, comp = cv2.connectedComponents((~ink & ~bg).astype(np.uint8), connectivity=4)
    return [int(comp[y, x]) for n_, pts in V["seeds"].items() if n_.startswith("tail") for x, y in pts]
def auto(v, name, n, out, Es=range(9, 40, 2)):
    # the blades of region `name`'s ink region: ridge-free fill, eroded until it falls apart into n cores; seeds = grid points of each core
    rid = tailregion(v, name)
    for E in Es:
        os.environ["ERODE"] = str(E); os.environ["RIDGE"] = "3"; r = blades(v, rid, 21, 200, out, quiet=True)
        print(v, "E", E, "cores", len(r), [x["area"] for x in r.values()])
        if len(r) >= n: return r
    return r
# blade cores per view: (erode px, [[core ids of blade 1], [blade 2], ...] top to bottom); ids come from `auto`'s listing
CORES = {"stand": (17, [[1], [2], [3], [7], [12]]), "tq": (17, [[1], [2], [3], [5], [13]]), "bowl": (17, [[1], [2], [6], [3], [10]]),
         "half": (19, [[1, 3], [4], [7], [9], [20]]), "tqhalf": (19, [[1], [2], [4], [7], [10]]), "front": (23, [[1, 4], [5], [9], [11], [20]])}
def setseeds(views, dbg=None):
    # one seed run per blade = grid points of its fill cores; replaces the view's tail seeds (and order entry) in kelpie-seeds.json
    for v in views:
        E, groups = CORES[v]; V = cfg["views"][v]; rid = tailregion(v, "tail")
        os.environ["ERODE"] = str(E); os.environ["RIDGE"] = "3"
        r = blades(v, rid, 21, 200, dbg or "/dev/null.png", quiet=True); new = {}
        for k, p in V["seeds"].items():
            if k.startswith("tail"):
                if "tail1" not in new:
                    for i, g in enumerate(groups): new[f"tail{i + 1}"] = [q for c in g for q in r[c]["pts"]]
            else: new[k] = p
        V["seeds"] = new; od = []
        for n in V["order"]:
            if n.startswith("tail"):
                if "tail1" not in od: od += [f"tail{i + 1}" for i in range(len(groups))]
            else: od.append(n)
        V["order"] = od
    json.dump(cfg, open(HERE + "/kelpie-seeds.json", "w"), indent=0)
if sys.argv[1] == "auto": auto(sys.argv[2], "tail", int(sys.argv[3]), sys.argv[4])
elif sys.argv[1] == "set": setseeds(sys.argv[2:])
elif sys.argv[1] == "blades": blades(sys.argv[2], int(sys.argv[3]), float(sys.argv[4]), int(sys.argv[5]), sys.argv[6])
elif sys.argv[1] == "regions": regions(sys.argv[2], list(map(int, sys.argv[3:7])), sys.argv[7])
elif sys.argv[1] == "apply":
    for v in (sys.argv[2:] or cfg["views"]):
        tmp = f"{HERE}/kelpie/{v}.tmp.json.gz"
        subprocess.run(["python3", HERE + "/trace_vt.py", HERE + "/kelpie-seeds.json", v, tmp], check=True)
        os.replace(tmp, f"{HERE}/kelpie/{v}.json.gz")
