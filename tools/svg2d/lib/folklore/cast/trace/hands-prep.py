# Hand macros, sheet X1: prep steps for trace_vt.py (one-off helper, no edit of the tracer).
#   python3 hands-prep.py paper                 recolour the sheet's warm paper to the tracer's (250,237,224); writes X1-x4-prep.png
#   python3 hands-prep.py grid <view> <out.png> the view's box with a labelled grid in SHEET px (look at it, read seed points)
# The paper is found by flood fill from the sheet border (colour within TOL of the local paper, closed by the ink lines),
# so skin and oatmeal cloth, which sit close to the paper's colour, are never recoloured.
import cv2, numpy as np, json, sys, os
SRC = "/mnt/project-files/base-folklore/sheets/kelpie/X1-x4.png"
PREP = "/mnt/project-files/base-folklore/kelpie-cast/X1-x4-prep.png"
TOL = 3.2
GAPS = [(981, 679)]
BOX = {"index": [30, 170, 480, 450], "pocket": [545, 15, 990, 510], "knife": [1060, 20, 1420, 510],
       "stump": [225, 515, 545, 1005], "cuff": [620, 540, 1440, 1005]}
if sys.argv[1] == "paper":
    im = cv2.imread(SRC); lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
    # local paper colour: heavy blur of the border band's colour, here a 2-D fit from the top/bottom rows is overkill; use the
    # median of a 3x3 grid of sheet corners/edges nearest each pixel via a big median of the paper-like pixels
    h, w = im.shape[:2]
    pap = cv2.cvtColor(np.uint8([[[185, 222, 254]]]), cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32)
    near = np.linalg.norm(lab - pap, axis=2) < 14
    sm = lambda x: cv2.resize(cv2.GaussianBlur(cv2.resize(x, (w // 8, h // 8), interpolation=cv2.INTER_AREA), (0, 0), 15), (w, h), interpolation=cv2.INTER_LINEAR)
    num = sm(np.where(near[..., None], lab, 0).astype(np.float32)); den = sm(near.astype(np.float32))[..., None] + 1e-6
    loc = num / den
    cand = (np.linalg.norm(lab - loc, axis=2) < TOL).astype(np.uint8)
    n, lb = cv2.connectedComponents(cand, connectivity=4)
    edge = set(np.unique(np.concatenate([lb[0], lb[-1], lb[:, 0], lb[:, -1]]))) - {0}
    m = np.isin(lb, list(edge))
    # enclosed paper (the gap between Mama's thumb and finger; sheet px point): the cloth's own cream is as pale as the paper, so only named gaps
    for (gx, gy) in GAPS:
        m |= lb == lb[gy * 4, gx * 4]
    m = cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0   # the anti-aliased rim next to it is paper-ish too
    m &= np.linalg.norm(lab - loc, axis=2) < TOL * 2.6
    im[m] = (224, 237, 250); os.makedirs(os.path.dirname(PREP), exist_ok=True); cv2.imwrite(PREP, im); print("wrote", PREP, m.mean())
elif sys.argv[1] == "grid":
    v = sys.argv[2]; x0, y0, x1, y1 = BOX[v]; im = cv2.imread(PREP if os.path.exists(PREP) else SRC)[y0 * 4:y1 * 4, x0 * 4:x1 * 4]
    s = min(1180 / (x1 - x0), 1180 / (y1 - y0)); im = cv2.resize(im, None, fx=s / 4, fy=s / 4, interpolation=cv2.INTER_AREA)
    for X in range((x0 // 25 + 1) * 25, x1, 25):
        u = int((X - x0) * s); cv2.line(im, (u, 0), (u, im.shape[0]), (255, 255, 255) if X % 100 == 0 else (150, 150, 150), 1)
        if X % 50 == 0: cv2.putText(im, str(X), (u + 2, 12), cv2.FONT_HERSHEY_SIMPLEX, 0.4, (0, 0, 255), 1)
    for Y in range((y0 // 25 + 1) * 25, y1, 25):
        w = int((Y - y0) * s); cv2.line(im, (0, w), (im.shape[1], w), (255, 255, 255) if Y % 100 == 0 else (150, 150, 150), 1)
        if Y % 50 == 0: cv2.putText(im, str(Y), (2, w - 2), cv2.FONT_HERSHEY_SIMPLEX, 0.4, (0, 0, 255), 1)
    cv2.imwrite(sys.argv[3], im); print(im.shape)
elif sys.argv[1] == "anchors":
    # hands/anchors.json: each view's wrist point in H units from the traced origin (x right, y up) + the drawing's bbox
    import gzip
    here = os.path.dirname(os.path.abspath(__file__)); cfg = json.load(open(os.path.join(here, "hands-seeds.json"))); A = {}
    for n, V in cfg["views"].items():
        T = json.load(gzip.open(os.path.join(here, "hands", n + ".json.gz"), "rt"))
        A[n] = {"anchor": [0, round((T["origin"][1] - V["anchorY"]) / T["Hpx"], 4)], "parts": T["order"]}
    json.dump(A, open(os.path.join(here, "hands", "anchors.json"), "w"), indent=1); print(A)
