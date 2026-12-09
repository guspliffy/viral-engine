# Prep for the M1 (Mama + shawl) and X1 (hand macros) traces: the Real-ESRGAN x4 files are not there yet, so make a 4x
# copy of each sheet (Lanczos + a light edge-keeping denoise) and recolour the warm Codex paper to the tracer's paper.
# Swap "src" in mama-shawl-seeds.json / hands-seeds.json for <ID>-x4.png once the director's upscale job has written it.
#   python3 shawl-hands-prep.py
import cv2, numpy as np
D = "/mnt/project-files/base-folklore/sheets/kelpie/"; O = "/mnt/project-files/base-folklore/kelpie-cast/prep/"
for n in ["M1", "X1"]:
    im = cv2.imread(D + n + ".png"); h, w = im.shape[:2]
    p = np.median(np.concatenate([im[5:25, 5:25].reshape(-1, 3), im[-25:-5, 5:25].reshape(-1, 3), im[5:25, -25:-5].reshape(-1, 3)]), 0)
    print(n, "paper bgr", p)
    up = cv2.resize(im, (w * 4, h * 4), interpolation=cv2.INTER_LANCZOS4)
    up = cv2.bilateralFilter(up, 7, 18, 5)
    lab = cv2.cvtColor(up, cv2.COLOR_BGR2LAB).astype(np.float32)
    pl = cv2.cvtColor(np.uint8([[p]]), cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32)
    near = (np.linalg.norm(lab - pl, axis=2) < 9).astype(np.uint8)
    near = cv2.morphologyEx(near, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    up[near > 0] = (0xe0, 0xed, 0xfa)
    # the sheet's brown-black line comes out of the upscale thin and leaky (regions merge): paint it solid. The line is warm
    # (blue not above green); the navy vest and the purple shade are not, so they stay fills
    lab2 = cv2.cvtColor(up, cv2.COLOR_BGR2LAB).astype(np.float32); L = lab2[..., 0] * 100 / 255
    b_, g_, r_ = [up[..., i].astype(np.int32) for i in range(3)]
    line = ((L < 24) & (b_ - g_ < 9) & (near == 0)).astype(np.uint8)
    line = cv2.morphologyEx(line, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    line = cv2.morphologyEx(line, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
    up[line > 0] = (20, 25, 47)
    cv2.imwrite(O + n + "-up4.png", up)
