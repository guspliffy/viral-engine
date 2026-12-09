# Hat ribs (Calum fix 6). The 4x upscale smears the hat's brown rib lines into the teal, so the tracer keeps them as faint dashed slivers.
# This writes a copy of the sheet x4 (src of calum-seeds.json) in which, in the tq / profile / back boxes only, every dark pixel next to the teal hat is
# forced to the ink colour (so the tracer sees each rib as a continuous ink wall), and writes one seed per closed teal cell into the views' "hat" seeds
# (the seeds a view had before are kept; cells found here are appended once: marker "hatCells").   python3 trace/calum/prep_hat.py
import cv2, numpy as np, json, os
HERE = os.path.dirname(os.path.abspath(__file__)); SEEDS = f"{HERE}/../calum-seeds.json"
cfg = json.load(open(SEEDS))
SRC_IN = "/mnt/project-files/base-folklore/sheets/kelpie/C1-x4q.png"; SRC_OUT = "/mnt/project-files/base-folklore/sheets/kelpie/C1-x4r.png"
img = cv2.imread(SRC_IN); out = img.copy()
for v in ["tq", "profile", "back"]:
    V = cfg["views"][v]; x0, y0, x1, y1 = V["box"]; U = 4; SEED = V.get("seedScale", 6.0) / U
    X0, Y0 = x0 * U, y0 * U; crop = img[Y0:y1 * U, X0:x1 * U]
    hsv = cv2.cvtColor(crop, cv2.COLOR_BGR2HSV); g = cv2.cvtColor(crop, cv2.COLOR_BGR2GRAY)
    teal = (hsv[..., 0] >= 60) & (hsv[..., 0] <= 115) & (hsv[..., 1] > 20) & (hsv[..., 2] < 150) & (g > 45)
    hs = [(int(a / SEED), int(b / SEED)) for a, b in (V["seeds"]["hat"] if "hatCells" not in V else V["hatSeeds0"])]
    # teal components touching a hat seed's neighbourhood = the hat body
    n, lab, st, cen = cv2.connectedComponentsWithStats(teal.astype(np.uint8), connectivity=8)
    keep = np.zeros(n, bool)
    for (sx, sy) in hs:
        w = lab[max(0, sy - 12):sy + 13, max(0, sx - 12):sx + 13]; keep[np.unique(w)] = True
    keep[0] = False; body = keep[lab]
    # hat body: close the ribs between cells, then everything dark inside / right next to it is rib or outline
    hull = cv2.morphologyEx(body.astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31))) > 0
    dark = (g < 62) & hull
    # skin / hair inside the hull (the hat's rim is over the forehead) is not dark, so it stays; dark = ribs + outline
    cv2.dilate(dark.astype(np.uint8), None)  # (no-op: kept for reading)
    sub = out[Y0:y1 * U, X0:x1 * U]; sub[dark] = (3, 5, 7)
    cells = body & ~dark; cells = cv2.erode(cells.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    nc, cl, cst, _ = cv2.connectedComponentsWithStats(cells, connectivity=4)
    dist = cv2.distanceTransform(cells, cv2.DIST_L2, 5); new = []
    for k in range(1, nc):
        if cst[k, cv2.CC_STAT_AREA] < 150: continue
        m = (cl == k); d = dist * m; yy, xx = np.unravel_index(np.argmax(d), d.shape); new.append([int(xx * SEED), int(yy * SEED)])
    if "hatCells" not in V: V["hatSeeds0"] = V["seeds"]["hat"]
    V["seeds"]["hat"] = V["hatSeeds0"] + new; V["hatCells"] = len(new)
    print(v, "teal cells", len(new), "hat seeds", len(V["seeds"]["hat"]), "dark px", int(dark.sum()))
cv2.imwrite(SRC_OUT, out)
cfg["src"] = SRC_OUT; json.dump(cfg, open(SEEDS, "w"), indent=0)
print("wrote", SRC_OUT)
