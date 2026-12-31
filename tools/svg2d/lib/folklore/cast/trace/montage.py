# montage.py out.jpg img1 img2 ... : debug images side by side, each shrunk to the same height (<= 1150 total width 1200)
import cv2, sys
ims = [cv2.imread(p) for p in sys.argv[2:]]; hgt = int(min(1000, 1180 * min(i.shape[0] for i in ims) / sum(i.shape[1] * min(j.shape[0] for j in ims) / i.shape[0] for i in ims)))
rs = [cv2.resize(i, (int(i.shape[1] * hgt / i.shape[0]), hgt), interpolation=cv2.INTER_AREA) for i in ims]
cv2.imwrite(sys.argv[1], cv2.hconcat(rs)); print(cv2.hconcat(rs).shape)
