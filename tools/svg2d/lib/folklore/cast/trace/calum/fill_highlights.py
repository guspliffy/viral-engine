# Calum prep 2: C1-x4p.png (calum-prep.py paper) has paper-white highlights INSIDE the figure (cuff shine, eye shine) that the
# tracer takes for paper and cuts out as holes. Every small paper-coloured component that is not the outer paper gets the
# median colour of the ring around it. Components >= BIG px (teeth) are left for a per-view recolour (see views file).
# Keeps the original once as C1-x4p.pre.png.   python3 fill_highlights.py
import cv2, numpy as np, shutil, os
D = "/mnt/project-files/base-folklore/sheets/kelpie/"; P = D + "C1-x4p.png"; PRE = D + "C1-x4p.pre.png"
if not os.path.exists(PRE): shutil.copy(P, PRE)
im = cv2.imread(PRE); lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
bgc = cv2.cvtColor(np.uint8([[[0xe0, 0xed, 0xfa]]]), cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32)
bg = np.linalg.norm(lab - bgc, axis=2) < 24
n, l, st, c = cv2.connectedComponentsWithStats(bg.astype(np.uint8), connectivity=4)
K3 = np.ones((3, 3), np.uint8); cnt = 0
for i in range(1, n):
    if st[i, 4] >= 400 or st[i, 4] < 1: continue
    x, y, w, h = st[i, :4]
    if x == 0 or y == 0 or x + w >= im.shape[1] or y + h >= im.shape[0]: continue
    X0, Y0, X1, Y1 = max(0, x - 12), max(0, y - 12), x + w + 12, y + h + 12
    m = (l[Y0:Y1, X0:X1] == i).astype(np.uint8)
    inner = cv2.dilate(m, K3, iterations=3); ring = (cv2.dilate(m, K3, iterations=7) > 0) & (inner == 0)
    sub = im[Y0:Y1, X0:X1]; px = sub[ring & (lab[Y0:Y1, X0:X1, 0] > 120)]    # skip the dark line pixels
    if len(px) < 8: continue
    col = np.median(px, axis=0).astype(np.uint8); sub[inner > 0] = col; cnt += 1
cv2.imwrite(P, im); print("filled", cnt, "enclosed highlight specks in", P)
