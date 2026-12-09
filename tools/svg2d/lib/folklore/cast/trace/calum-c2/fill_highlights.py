# Calum C2 prep 2: C2-x4p.png (prep.py paper) has paper-white highlights INSIDE the figure that the tracer takes for paper and cuts out.
# Every small (< BIG px) paper-coloured component not touching the outer paper gets the median colour of the ring around it.
# Big ones (teeth, tear, knife blade) listed in RECOL (x4 sheet px box = x0 y0 x1 y1) are recoloured to a cool white (rgb 228,238,248: one channel <= 232,
# or trace_vt.py drops it as a hole). Others >= BIG px are printed: they are real gaps (arm/body) or need a RECOL entry.
# Keeps the original once as C2-x4p.pre.png.   python3 fill_highlights.py
import cv2, numpy as np, shutil, os
D = "/mnt/project-files/base-folklore/sheets/kelpie/"; P = D + "C2-x4p.png"; PRE = D + "C2-x4p.pre.png"
if not os.path.exists(PRE): shutil.copy(P, PRE)
BIG = 400; RECOL = []   # filled in below after the first listing
RECOL = [tuple(b) for b in __import__("json").load(open(os.path.dirname(os.path.abspath(__file__)) + "/recol.json"))] if os.path.exists(os.path.dirname(os.path.abspath(__file__)) + "/recol.json") else []
im = cv2.imread(PRE); lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
bgc = cv2.cvtColor(np.uint8([[[0xe0, 0xed, 0xfa]]]), cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32)
bg = np.linalg.norm(lab - bgc, axis=2) < 24
n, l, st, c = cv2.connectedComponentsWithStats(bg.astype(np.uint8), connectivity=4)
K3 = np.ones((3, 3), np.uint8); cnt = 0; rc = 0
for i in range(1, n):
    x, y, w, h = st[i, :4]; a = st[i, 4]
    if x == 0 or y == 0 or x + w >= im.shape[1] or y + h >= im.shape[0]: continue
    X0, Y0, X1, Y1 = max(0, x - 12), max(0, y - 12), x + w + 12, y + h + 12
    m = (l[Y0:Y1, X0:X1] == i).astype(np.uint8)
    hit = [b for b in RECOL if b[0] <= x + w / 2 <= b[2] and b[1] <= y + h / 2 <= b[3]]
    if hit:
        mm = cv2.dilate(m, K3) > 0; light = lab[Y0:Y1, X0:X1, 0] > 0.80 * 255
        im[Y0:Y1, X0:X1][mm & light] = (248, 238, 228); rc += 1; continue
    ringI = (cv2.dilate(m, K3, iterations=4) > 0) & (m == 0)
    if a >= 400 and (lab[Y0:Y1, X0:X1, 0][ringI] / 255 * 100 < 35).mean() >= 0.35:
        print("kept as a gap (ink all round): area", a, "box x4 px", x, y, x + w, y + h); continue
    inner = cv2.dilate(m, K3, iterations=3); ring = (cv2.dilate(m, K3, iterations=7) > 0) & (inner == 0)
    sub = im[Y0:Y1, X0:X1]; px = sub[ring & (lab[Y0:Y1, X0:X1, 0] > 120)]
    if len(px) < 8: continue
    sub[inner > 0] = np.median(px, axis=0).astype(np.uint8); cnt += 1
cv2.imwrite(P, im); print("filled", cnt, "specks; recoloured", rc, "big ones in", P)
