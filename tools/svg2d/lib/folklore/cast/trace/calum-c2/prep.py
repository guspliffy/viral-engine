# Calum C2 prep (Codex paper). Two jobs:
#   python3 prep.py paper   -> C2-x4p.png: a copy of C2-x4.png with the paper recoloured to the tracer's paper, own copy only
#   python3 prep.py grid <x0> <y0> <x1> <y1> <out.png> [sx0 sy0 sx1 sy1]  -> view box (sheet px) of the copy with a grid every 100 x4 crop px (seed unit, seedScale 4)
import cv2, numpy as np, sys
D = "/mnt/project-files/base-folklore/sheets/kelpie/"
if sys.argv[1] == "paper":
    im = cv2.imread(D + "C2-x4.png"); lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
    p = cv2.cvtColor(np.uint8([[[190, 221, 253]]]), cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32)
    print("corner px (bgr)", im[10, 10], im[-10, -10])
    d = np.linalg.norm(lab - p, axis=2); new = np.uint8([224, 237, 250])
    w = np.clip((12 - d) / 6, 0, 1)[..., None]
    cv2.imwrite(D + "C2-x4p.png", (im * (1 - w) + new * w).astype(np.uint8)); print("wrote", D + "C2-x4p.png")
else:
    x0, y0, x1, y1 = map(int, sys.argv[2:6]); im = cv2.imread(D + "C2-x4p.png")[y0 * 4:y1 * 4, x0 * 4:x1 * 4].copy()
    h, w = im.shape[:2]
    for x in range(0, w, 100):
        cv2.line(im, (x, 0), (x, h), (255, 0, 255) if x % 500 == 0 else (200, 120, 200), 1); cv2.putText(im, str(x), (x + 2, 14), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 0, 255), 1)
    for y in range(0, h, 100):
        cv2.line(im, (0, y), (w, y), (255, 0, 255) if y % 500 == 0 else (200, 120, 200), 1); cv2.putText(im, str(y), (2, y - 3), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 0, 255), 1)
    if len(sys.argv) > 7:
        a, b, c, d_ = map(int, sys.argv[7:11]); im = cv2.resize(im[b:d_, a:c], None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
    s = min(1.0, 1200 / max(im.shape[:2])); im = cv2.resize(im, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    cv2.imwrite(sys.argv[6], im); print(im.shape)
