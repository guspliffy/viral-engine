# hill-path: remove the plate's moon (+ glow) from sky.webp and save it as moon.webp; hill-path.mjs draws it at A.moon.x over the water streak.
#   python3 -I fix-hill-moon.py <assets/folklore-sets/hill-path>     (run once after prep-hill-path-layers.py; deterministic)
import sys, cv2, numpy as np
from PIL import Image
D = sys.argv[1].rstrip("/") + "/"
im = np.array(Image.open(D + "sky.webp").convert("RGBA")).astype(np.float32); h, w = im.shape[:2]
cx, cy, S = 1522, 390, 260                     # plate moon centre in layer px (2 per frame px)
dd = np.hypot(*np.mgrid[-S:S, -S:S]); crop = im[cy - S:cy + S, cx - S:cx + S].copy(); crop[..., 3] *= np.clip((250 - dd) / 100, 0, 1) ** 1.5
Image.fromarray(crop.astype(np.uint8)).save(D + "moon.webp", quality=92)
yy, xx = np.mgrid[0:h, 0:w]; d = np.hypot(xx - cx, yy - cy); rgb = im[..., :3]
far = (d > 460) & (xx > 700) & (xx < 1300); bg = np.zeros((h, 3), np.float32)
for y in range(h): bg[y] = np.median(rgb[y][far[y]], axis=0) if far[y].sum() > 20 else bg[y - 1]
bg = cv2.GaussianBlur(bg[:, None, :], (1, 0), sigmaX=0.1, sigmaY=12)[:, 0, :]
k = (np.clip((420 - d) / 90, 0, 1) * np.clip((620 - yy) / 80, 0, 1))[..., None]
im[..., :3] = rgb * (1 - k) + bg[:, None, :] * k
Image.fromarray(im.astype(np.uint8)).save(D + "sky.webp", quality=88)
