#!/usr/bin/env python3
# sheet.py out.jpg w cols time time ..  = look.mjs in four processes at once, one contact sheet
import sys, subprocess, os
from PIL import Image
out, w, cols, *ts = sys.argv[1:]; n = min(4, len(ts)); P = []
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.abspath(here + "/../../../../..")
for i, q in enumerate(ts): pass
grp = [ts[i::n] for i in range(n)]
for i, g in enumerate(grp): P.append(subprocess.Popen(["node", here + "/look.mjs", f"{out}.{i}.jpg", w, "1", *g], cwd=root))
for p in P: p.wait()
W, H = int(w) + 4, round(1920 * int(w) / 1080) + 18; c = int(cols); r = -(-len(ts) // c); S = Image.new("RGB", (c * W, r * H), "#111")
for i, g in enumerate(grp):
    f = f"{out}.{i}.jpg"; f = f if os.path.exists(f) else os.path.join(root, f); im = Image.open(f)
    for j in range(len(g)): k = j * n + i; S.paste(im.crop((0, j * H, W, (j + 1) * H)), ((k % c) * W, (k // c) * H))
    os.remove(f)
S.save(out, quality=88)
