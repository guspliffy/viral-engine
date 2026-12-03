#!/usr/bin/env python3
"""plate-holes.py <sheet.png> [panel 0-3 = 3] [shift = 0.06] : share of magenta (#ff00ff) in panel 4 of a bodom-plates-sheet still
(the shift test). > 0.1 % FAILS the plan's hole rule for a camera move of that size. Sheet geometry: 4 equal panels, gap 8, head 74."""
import sys
from PIL import Image
import numpy as np
f = sys.argv[1]; k = int(sys.argv[2]) if len(sys.argv) > 2 else 3
a = np.asarray(Image.open(f).convert("RGB")).astype(int)
H, W, _ = a.shape
pw = (W - 5 * 8) // 4; ph = H - 74 - 16
x0 = 8 + k * (pw + 8); y0 = 74 + 8
shift = float(sys.argv[3]) if len(sys.argv) > 3 else 0.06
p = a[y0:y0 + ph, x0:int(x0 + pw * (1 - 1.6 * shift))]   # the right strip a layer slides off the plate edge is camera coverage, not a hole
m = (p[..., 0] > 240) & (p[..., 1] < 20) & (p[..., 2] > 240)
print("magenta %.3f %% of the panel (%d px)" % (100 * m.mean(), m.sum()))
