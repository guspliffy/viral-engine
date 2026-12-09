"""Outline error of a rig silhouette (black on white, 4x crop scale, real orientation) against the sheet crop's figure (paper-distance mask, stroke eroded to its centre).
holes up to 9000 px (slits between an arm and the body, the gap between the legs under the crotch) are filled in both masks, they are not outline.
usage: sheetrig-overlay-error.py <sheet-crop.png> <rig-sil.png>   -> one line: max / mean / p99 of the boundary distances, % of the figure height (both directions)"""
import sys, cv2, numpy as np
from scipy.ndimage import binary_fill_holes, label
from skimage import segmentation
sh = cv2.imread(sys.argv[1]); rig = cv2.imread(sys.argv[2], cv2.IMREAD_GRAYSCALE) < 128
paper = np.array([229, 241, 252], float)   # BGR of #FCF1E5
dist = np.linalg.norm(sh.astype(float) - paper, axis=2); m = dist > 45
lum = sh.astype(float).mean(axis=2); m[-70:] &= lum[-70:] < 150   # the floor shadow (pale) lies under the soles; shoes are dark
from skimage.morphology import remove_small_holes
m = remove_small_holes(cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)).astype(bool), 9000)
ry, rx = np.nonzero(rig); box = np.zeros_like(m); box[max(0, ry.min() - 40):ry.max() + 4, max(0, rx.min() - 40):rx.max() + 40] = True; m &= box   # the crop's border / neighbours are not the figure
lab, n = label(m); sizes = [(lab == i).sum() for i in range(1, n + 1)]; m = lab == (1 + int(np.argmax(sizes)))
m = cv2.erode(m.astype(np.uint8), np.ones((3, 3), np.uint8), iterations=1).astype(bool)
# the floor shadow lies below the soles: cut both masks at the sole line
ys = np.nonzero(rig.any(axis=1))[0]; sole = ys.max(); m[sole + 3:] = False
H = sole - ys.min(); rig = remove_small_holes(rig, 9000)
edge = lambda a: segmentation.find_boundaries(a, mode="inner")
er, eg = edge(m), edge(rig)
dr = cv2.distanceTransform((~er).astype(np.uint8), cv2.DIST_L2, 5); dg = cv2.distanceTransform((~eg).astype(np.uint8), cv2.DIST_L2, 5)
a = dr[eg] / H * 100; b = dg[er] / H * 100; allv = np.concatenate([a, b])
print("outline error vs sheet (%% of figure height %d px): max %.2f  mean %.2f  p99 %.2f  (rig->sheet max %.2f; sheet->rig max %.2f)" % (H, allv.max(), allv.mean(), np.percentile(allv, 99), a.max(), b.max()))
ys_, xs_ = np.nonzero(eg & (dr > 0.03 * H)); print("far rig points (x,y):", [(int(x), int(y)) for x, y in list(zip(xs_, ys_))[::max(1, len(ys_) // 6)]])
