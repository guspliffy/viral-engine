"""No red anywhere before the last wave: python3 redcheck.py <png|jpg ...>  prints every picture with more than 60 red pixels (at 540 wide) and where they sit."""
import sys, numpy as np
from PIL import Image
bad = 0
for f in sys.argv[1:]:
    im = Image.open(f).convert("RGB"); im = im.resize((540, round(540 * im.height / im.width)), Image.BOX)
    a = np.asarray(im).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = (r > 70) & (r - np.maximum(g, b) > 0.42 * r) & (np.abs(g - b) < 0.24 * r)
    n = int(m.sum())
    if n > 60:
        y, x = np.nonzero(m); bad += 1; print(f"RED {f}: {n} px, around x {int(np.median(x))*2} y {int(np.median(y))*2}, mean rgb {a[m].mean(0).round().tolist()}")
print(f"redcheck: {len(sys.argv)-1} pictures, {bad} with red"); sys.exit(1 if bad else 0)
