# Prep helper for the big kids (Isla, boy K): crop a view's box from the x4 sheet with a labelled grid (x4 crop px, the
# unit trace_vt.py seeds use when seedScale is 4), shrunk to <= 1200 px, to read seeds / joints off.
#   python3 bigkids-grid.py <seeds.json> <view> <out.jpg> [step=100] [x0 y0 x1 y1 (x4 crop px sub-window)]
import cv2, json, sys
cfg = json.load(open(sys.argv[1])); V = cfg["views"][sys.argv[2]]; U = cfg.get("srcScale", 4)
x0, y0, x1, y1 = V["box"]; img = cv2.imread(cfg["src"])[y0 * U:y1 * U, x0 * U:x1 * U].copy()
step = int(sys.argv[4]) if len(sys.argv) > 4 else 100
sub = [int(v) for v in sys.argv[5:9]] if len(sys.argv) > 8 else [0, 0, img.shape[1], img.shape[0]]
for X in range(0, img.shape[1], step):
    cv2.line(img, (X, 0), (X, img.shape[0]), (255, 0, 0) if X % (step * 5) == 0 else (255, 180, 120), 1); cv2.putText(img, str(X), (X + 2, sub[1] + 14 if sub[1] else 14), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 200), 1)
for Y in range(0, img.shape[0], step):
    cv2.line(img, (0, Y), (img.shape[1], Y), (255, 0, 0) if Y % (step * 5) == 0 else (255, 180, 120), 1); cv2.putText(img, str(Y), (sub[0] + 2 if sub[0] else 2, Y - 2), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 200), 1)
img = img[sub[1]:sub[3], sub[0]:sub[2]]
s = min(1.0, 1150 / max(img.shape[:2])); img = cv2.resize(img, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
cv2.imwrite(sys.argv[3], img); print("scale", s, img.shape)
