# Cabin set layers (deterministic): cuts the approved night-room plate into depth layers and fills what is behind each cut.
#   python3 -I tools/svg2d/lib/folklore/cast/sets/prep-cabin-layers.py      (needs /mnt/project-files/base-folklore/sets/cabin/plate-2160x3840.png from prep-cabin.sh)
# writes to /mnt/project-files/base-folklore/sets/cabin/: wall.png (ceiling, back wall, window frame: depth 0.9), mid.png (floor, rug, fireplace, stool top, basket,
# door wall: depth 1.0, the actor plane), sky.png (what is behind the window panes: depth 0.8), door-NN.png (the door panel swung NN/DOORN: hinge right),
# layers.json (sizes, offsets, door quad). Everything is 2x the 1080x1920 frame (2160x3840); polygons are measured on the 941x1672 plate.
import json, os
import numpy as np, cv2
D = '/mnt/project-files/base-folklore/sets/cabin'
SX, SY = 2160 / 941, 3840 / 1672
img = cv2.imread(f'{D}/plate-2160x3840.png', cv2.IMREAD_COLOR)
H, W = img.shape[:2]
def poly(pts, grow=0):
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.round(np.array(pts) * [SX, SY]).astype(np.int32)], 255)
    return m
def union(*ms):
    o = np.zeros((H, W), np.uint8)
    for m in ms: o = np.maximum(o, m)
    return o
DQ = [(784, 408), (923, 328), (923, 986), (783, 921)]
FLOOR = poly([(0, 1672), (941, 1672), (941, 1000), (752, 918), (752, 890), (264, 890), (264, 950), (150, 1010), (0, 1012)])
FIRE = poly([(0, 372), (60, 376), (120, 392), (190, 422), (240, 438), (274, 488), (277, 545), (262, 604), (238, 598), (232, 560), (229, 640), (229, 800), (264, 880), (264, 950), (150, 1010), (0, 1012)])
STOOL = union(poly([(205, 828), (207, 818), (225, 811), (272, 807), (320, 811), (337, 818), (339, 828), (335, 846), (315, 852), (272, 855), (228, 852), (208, 846)]),
              poly([(214, 846), (252, 850), (242, 898), (210, 898)]), poly([(262, 852), (292, 852), (292, 898), (262, 898)]), poly([(302, 850), (338, 845), (348, 898), (316, 898)]))
BASKET = poly([(612, 772), (628, 746), (650, 735), (674, 738), (698, 752), (714, 772), (716, 792), (736, 800), (737, 842), (724, 882), (702, 906), (640, 913), (598, 906), (577, 862), (574, 796), (598, 790)])
RIGHT = poly([(752, 262), (941, 262), (941, 1000), (752, 918)])
# fireplace: the garland and mantle edge against the cream wall are refined with GrabCut inside a band around the rough polygon
def refine(rough, pad=14):
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * int(pad * SX) + 1,) * 2)
    gc = np.full((H, W), cv2.GC_BGD, np.uint8); band = cv2.dilate(rough, k) > 0; gc[band] = cv2.GC_PR_BGD
    gc[cv2.erode(rough, k) > 0] = cv2.GC_FGD; gc[(rough > 0) & band & (gc != cv2.GC_FGD)] = cv2.GC_PR_FGD
    ys, xs = np.where(band); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    sub = gc[y0:y1, x0:x1].copy(); bg = np.zeros((1, 65), np.float64); fg = np.zeros((1, 65), np.float64)
    cv2.setRNGSeed(7); cv2.grabCut(img[y0:y1, x0:x1], sub, None, bg, fg, 4, cv2.GC_INIT_WITH_MASK)
    out = np.zeros((H, W), np.uint8); out[y0:y1, x0:x1] = np.where((sub == cv2.GC_FGD) | (sub == cv2.GC_PR_FGD), 255, 0)
    return out
FIRE_R = refine(poly([(0, 372), (60, 376), (120, 392), (190, 422), (240, 438), (274, 488), (277, 545), (262, 604), (238, 598), (232, 560), (229, 640), (229, 800), (264, 880), (264, 950), (150, 1010), (0, 1012)]))
# keep the stone body from the clean polygon (below the mantle), the garland / mantle edge from GrabCut
FIRE_M = union(FIRE_R, poly([(0, 560), (229, 560), (229, 800), (264, 880), (264, 950), (150, 1010), (0, 1012)]))
hole = poly([(x + (1.5 if i in (0, 3) else -1.5) * (1 if i in (0, 3) else 1), y + (1.5 if i in (0, 3) else 0)) for i, (x, y) in enumerate(DQ)])
hole = poly([(785.5, 410), (921.5, 331), (921.5, 983), (784.5, 919)])
MID = union(FLOOR, FIRE_M, STOOL, BASKET, RIGHT)
MID = cv2.morphologyEx(MID, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
MIDd = cv2.dilate(MID, np.ones((9, 9), np.uint8))           # the wall layer stops 4 px (2x) short of the object's outline fringe
BAND = 60                                                  # 2x px: how far the wall layer reaches behind a cut object (30 frame px)
band = (MIDd > 0) & (cv2.dilate(255 - MIDd, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * BAND + 1,) * 2)) > 0)
# window panes: holes in the wall layer, content in the sky layer
PANES = [poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)]) for (x0, x1) in ((391.5, 485), (501.5, 593)) for (y0, y1) in ((366.5, 446), (461.5, 543), (560, 641.5))]
panes = union(*PANES); panes_in = cv2.erode(panes, np.ones((5, 5), np.uint8))
# wall layer: everything not mid; behind mid pieces a band of inpainted wall; panes cut out
src = img.copy(); work = np.where(band, 255, 0).astype(np.uint8)
# colour source for the fill: the plate with every mid object removed (Telea from the visible wall)
filled = cv2.inpaint(src, work, 9, cv2.INPAINT_TELEA)
wall_a = np.where((MIDd == 0) | band, 255, 0).astype(np.uint8)
wall_a = np.where(panes_in > 0, 0, wall_a)
wall = np.dstack([filled, wall_a]); cv2.imwrite(f'{D}/wall.png', wall)
# mid layer: object pixels, hole where the door panel lives (+ 1.5 px inset so the panel covers the seam)
mid_a = cv2.GaussianBlur(MID, (0, 0), 1.0); mid_a = np.where(hole > 0, 0, mid_a)
cv2.imwrite(f'{D}/mid.png', np.dstack([img, mid_a]))
# sky layer: the pane content with the mullions painted out, extended by 40 px each way (replicated edge)
x0, x1, y0, y1 = [int(v) for v in (380 * SX, 606 * SX, 358 * SY, 652 * SY)]
crop = img[y0:y1, x0:x1].copy(); pm = (panes[y0:y1, x0:x1] > 0)
fillm = cv2.dilate((~pm).astype(np.uint8) * 255, np.ones((1, 1), np.uint8))
# paint the non-pane area from the nearest pane pixels: iterative inpaint on the frame region
sky = cv2.inpaint(crop, fillm, 7, cv2.INPAINT_TELEA)
ext = 48; sky = cv2.copyMakeBorder(sky, ext, ext, ext, ext, cv2.BORDER_REPLICATE)
cv2.imwrite(f'{D}/sky.png', np.dstack([sky, np.full(sky.shape[:2], 255, np.uint8)]))
# door panel frames: hinge on the RIGHT edge; columns squeezed toward the hinge; top / bottom follow their edge lines; darkened as it opens
WOPEN, N = 0.16, 40
TL, TR, BR, BL = [np.array(p, float) for p in DQ]
bx0, bx1 = int(min(TL[0], BL[0]) * SX) - 2, int(TR[0] * SX) + 2; by0, by1 = int(TR[1] * SY) - 2, int(BR[1] * SY) + 2
top = lambda u: TL + (TR - TL) * u; bot = lambda u: BL + (BR - BL) * u
Wc = (TR[0] - TL[0]) * SX
xs = np.arange(bx0, bx1)
for n in range(N + 1):
    k = n / N; w = 1 - (1 - WOPEN) * k
    # dest column x (2x px) -> fraction p of the closed width from the left; the panel occupies p in [1-w, 1]; source fraction q = 1 - (1-p)/w
    p = (xs - TL[0] * SX) / Wc; q = 1 - (1 - p) / w; inside = (q >= 0) & (q <= 1)
    mx = np.zeros((by1 - by0, len(xs)), np.float32); my = np.zeros_like(mx); alpha = np.zeros_like(mx)
    for j, x in enumerate(xs):
        if not inside[j]: continue
        tp, bp, ts, bs = top(p[j]), bot(p[j]), top(q[j]), bot(q[j])
        ys = np.arange(by0, by1); v = (ys - tp[1] * SY) / ((bp[1] - tp[1]) * SY)
        mx[:, j] = q[j] * Wc + TL[0] * SX; my[:, j] = ts[1] * SY + v * (bs[1] - ts[1]) * SY
        alpha[:, j] = ((v >= 0) & (v <= 1)) * 255
    srcb = cv2.GaussianBlur(img, (0, 0), sigmaX=max(0.3, 0.5 / w), sigmaY=0.3) if w < 1 else img
    out = cv2.remap(srcb, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    dark = 0.1 + 0.34 * k; out = out * (1 - dark) + np.array([40, 16, 14], np.float32) * dark   # BGR of rgba(14,16,40)
    alpha = cv2.GaussianBlur(alpha, (0, 0), 0.7)
    cv2.imwrite(f'{D}/door-{n:02d}.png', np.dstack([np.clip(out, 0, 255).astype(np.uint8), alpha.astype(np.uint8)]))
json.dump({ 'size': [W, H], 'scale': [SX, SY], 'sky': { 'x': x0 - ext, 'y': y0 - ext, 'w': sky.shape[1], 'h': sky.shape[0] }, 'door': { 'n': N, 'x': bx0, 'y': by0, 'w': bx1 - bx0, 'h': by1 - by0, 'wopen': WOPEN, 'quad': DQ },
           'panes': [[391.5, 366.5, 485, 446], [391.5, 461.5, 485, 543], [391.5, 560, 485, 641.5], [501.5, 366.5, 593, 446], [501.5, 461.5, 593, 543], [501.5, 560, 593, 641.5]] }, open(f'{D}/layers.json', 'w'))
# hole test: shift the wall layer by up to +-40 px (2x) in x and +-12 in y against the mid layer: every pixel must stay covered
cover_bad = 0
for dx in (-40, 0, 40):
    for dy in (-12, 0, 12):
        M = np.float32([[1, 0, dx], [0, 1, dy]]); wa = cv2.warpAffine(wall_a, M, (W, H), borderValue=0)
        c = np.maximum(wa, mid_a); c[:, :60] = 255; c[:, -60:] = 255; c[:60] = 255; c[-60:] = 255   # frame edges are covered by the push margin, not by the layers
        c = np.where((cv2.warpAffine(panes_in, M, (W, H)) > 0) | (hole > 0), 255, c)
        bad = int((c < 250).sum()); cover_bad = max(cover_bad, bad)
        if bad and (dx, dy) == (40, 12): ys, xs_ = np.where(c < 250); cv2.imwrite('/tmp/cabin-prep/uncov.png', cv2.resize((c < 250).astype(np.uint8) * 255, (540, 960))); print('uncovered bbox', xs_.min() / 2, ys.min() / 2, xs_.max() / 2, ys.max() / 2, 'frame px')
print('layers written; worst uncovered pixels over shifts +-40/12 px (2x):', cover_bad)
