# Line weight of a traced figure against its sheet / panel crop, as % of body height (one-off check, deterministic).
#   python3 linemeasure.py <src x4 crop.png> <coded render.png> <body height px> [x0 y0 w h]
# Both images are at the same scale (trace/ cmp: the figure drawn at H = Hpx over the crop's px). Line = dark pixels (LAB L < 54 on the anti-aliased sheet (about half way up from its line core to a light fill), < 40 on the render),
# stroke width = area / skeleton length of the strokes (dark masses wider than 18 px removed first, specks under 150 px dropped); also the line's mean colour.
import sys, cv2, numpy as np
from skimage.morphology import skeletonize
from scipy.ndimage import distance_transform_edt
def lw(img, thr, mass=9):
    L = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)[..., 0] * 100.0 / 255
    m = (L < thr).astype(np.uint8)
    solid = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * mass + 1, 2 * mass + 1)))   # dark masses (hair, shoes, a dark suit): not strokes
    st = (m > 0) & ~(cv2.dilate(solid, np.ones((7, 7), np.uint8)) > 0)
    n, lb, stt, _ = cv2.connectedComponentsWithStats(st.astype(np.uint8), connectivity=8)
    keep = np.isin(lb, [i for i in range(1, n) if stt[i, 4] >= 150]); sk = skeletonize(keep)
    col = img[keep & (L < thr - 10)].mean(0)[::-1] if (keep & (L < thr - 10)).any() else None
    return float(keep.sum()) / max(1, sk.sum()), col   # stroke width = area / skeleton length
if __name__ == "__main__":
    a = cv2.imread(sys.argv[1]); b = cv2.imread(sys.argv[2]); body = float(sys.argv[3])
    if len(sys.argv) > 4: x0, y0, w, h = map(int, sys.argv[4:8]); a = a[y0:y0 + h, x0:x0 + w]; b = b[y0:y0 + h, x0:x0 + w]
    h = min(a.shape[0], b.shape[0]); w = min(a.shape[1], b.shape[1]); a, b = a[:h, :w], b[:h, :w]
    (wa, ca), (wb, cb) = lw(a, 54), lw(b, 40)
    print("sheet %.3f%% (px %.1f) colour %s | coded %.3f%% (px %.1f) colour %s" % (100 * wa / body, wa, None if ca is None else "#%02x%02x%02x" % tuple(int(v) for v in ca), 100 * wb / body, wb, None if cb is None else "#%02x%02x%02x" % tuple(int(v) for v in cb)))
