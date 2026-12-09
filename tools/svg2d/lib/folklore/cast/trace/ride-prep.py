# Prep for the riding sheet B2 (Codex paper ~ rgb 253,220,187, warmer than the tracer's 250,237,224): writes a COPY of the x4 sheet with
# the paper recoloured to the tracer's paper (big paper regions + their soft fringe only: skin, lines, the grey beam are untouched),
# into <sheets>/prep/B2-x4-paper.png. Small paper pockets (between arm and body, under a thigh) are flooded in a window (POCKETS: abs x4 px).
#   python3 ride-prep.py
import cv2, numpy as np, os
D = "/mnt/project-files/base-folklore/sheets/kelpie/"; os.makedirs(D + "prep", exist_ok=True)
POCKETS = []   # (x, y) abs x4 px: a paper pixel inside each pocket
n = "B2"
im = cv2.imread(D + n + "-x4.png"); lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
paper = np.median(im[20:200, 20:200].reshape(-1, 3), axis=0)
pl = cv2.cvtColor(np.uint8([[paper]]), cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32)
near = (np.linalg.norm(lab - pl, axis=2) < 9).astype(np.uint8)
near = cv2.morphologyEx(near, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
k, cc, st, _ = cv2.connectedComponentsWithStats(near, connectivity=4)
big = np.isin(cc, [i for i in range(1, k) if st[i, 4] > 4000])
big = cv2.dilate(big.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
near2 = np.linalg.norm(lab - pl, axis=2) < 16   # the soft fringe next to the paper
big |= cv2.dilate(big.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool) & near2
out = im.copy(); out[big] = (0xe0, 0xed, 0xfa)
for (px, py) in POCKETS:
    win = np.ascontiguousarray(out[py - 90:py + 90, px - 90:px + 90]); m = np.zeros((182, 182), np.uint8)
    cv2.floodFill(win, m, (90, 90), (0xe0, 0xed, 0xfa), (75, 45, 45), (75, 45, 45), 4 | cv2.FLOODFILL_FIXED_RANGE)
    out[py - 90:py + 90, px - 90:px + 90] = win
cv2.imwrite(D + "prep/" + n + "-x4-paper.png", out); print(n, paper[::-1], big.mean())
