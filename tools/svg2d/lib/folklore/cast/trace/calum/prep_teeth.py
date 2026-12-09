# Prep copy of the C1 upscale for the head tracer: head 3's gritted teeth are paper-coloured (warm white) and the tracer drops paper-coloured pixels
# anywhere, so the teeth would be holes. Recolour them to a warm cream (rgb 244,226,190; LAB distance > 16 from the paper). Writes C1-x4q.png (the seeds' "src").
#   python3 trace/calum/prep_teeth.py
import cv2, numpy as np
D = "/mnt/project-files/base-folklore/sheets/kelpie/"
im = cv2.imread(D + "C1-x4p.png")
x0, y0 = 805 * 4 + 540, 755 * 4 + 500; x1, y1 = 805 * 4 + 720, 755 * 4 + 600       # mouth box of head 3 (p3), full x4 px
sub = im[y0:y1, x0:x1]; lab = cv2.cvtColor(sub, cv2.COLOR_BGR2LAB).astype(np.float32)
bgc = cv2.cvtColor(np.uint8([[[0xe0, 0xed, 0xfa]]]), cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32)
m = np.linalg.norm(lab - bgc, axis=2) < 16
m = cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0   # the anti-aliased rim of the teeth too
lab2 = cv2.cvtColor(sub, cv2.COLOR_BGR2LAB).astype(np.float32); light = lab2[..., 0] > 0.80 * 255   # only light pixels (not the black outline)
sub[m & light] = (190, 226, 244)   # BGR = rgb (244,226,190), warm cream like the sheet's teeth: min channel <= 232 or the tracer drops it as a transparent hole
cv2.imwrite(D + "C1-x4q.png", im); print("teeth px", int((m & light).sum()))
