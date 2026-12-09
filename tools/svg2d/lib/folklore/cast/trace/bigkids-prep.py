# Prep for the big kids' sheets (B1-b, B3: Codex paper ~ rgb 254,222,190, warmer than the tracer's 250,237,224):
# writes a COPY of the x4 sheet with the paper recoloured to the tracer's paper (big paper regions only: skin and
# lines are untouched), into <sheets>/prep/<ID>-x4-paper.png.   python3 bigkids-prep.py B1-b [B3 ...]
import cv2, numpy as np, sys, os
D = "/mnt/project-files/base-folklore/sheets/kelpie/"; os.makedirs(D + "prep", exist_ok=True)
POCKETS = {"B3": [(2764, 1271), (4684, 1281)]}   # boy K tq, profile nape pockets
for n in sys.argv[1:]:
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
    # small paper pockets (between hair tip, neck and collar) kept a peach fleck of anti-aliasing that traced as a reddish scrap:
    # flood them from a paper pixel inside (fixed range 75 blue, 45 green, 45 red: the fleck is 65 away in blue, skin 97). abs x4 px, per sheet.
    for (px, py) in POCKETS.get(n, []):   # inside a 90 px window only (the fill must not run out into the page's paper and its fringes)
        win = np.ascontiguousarray(out[py - 90:py + 90, px - 90:px + 90]); m = np.zeros((182, 182), np.uint8)
        cv2.floodFill(win, m, (90, 90), (0xe0, 0xed, 0xfa), (75, 45, 45), (75, 45, 45), 4 | cv2.FLOODFILL_FIXED_RANGE)
        out[py - 90:py + 90, px - 90:px + 90] = win
    cv2.imwrite(D + "prep/" + n + "-x4-paper.png", out); print(n, paper[::-1], big.mean())
