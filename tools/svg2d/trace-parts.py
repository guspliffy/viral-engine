#!/usr/bin/env python3
"""Cut a Sol parts sheet (parts on one flat key colour) into single parts and trace each into a flat SVG.

Usage: python3 tools/svg2d/trace-parts.py <sheet.png> <out_dir> <name1,name2,...> [--merge PX] [--min AREA]

- Key: pixels close to the sheet's corner colour (green #00b140 by default) become transparent; greenish edge pixels
  are despilled (green clamped to max(red, blue)).
- Parts: connected components of the opaque mask after a dilation of --merge px (so catkins, drops and icicles stay
  with their head), sorted in reading order (rows by top edge with a tolerance of 12 % of the sheet height, then
  left to right). Names are given in that order; a count mismatch stops with the list of boxes.
- Out: <name>.png (RGBA crop, 8 px pad) and <name>.svg (vtracer, flat colours, transparent background), plus
  parts.json with each part's box in sheet pixels. Deterministic: same sheet, same output.
Needs numpy, Pillow, vtracer (pip, free; Jonny OK 3 Dec 2026 for tracing Sol's Erlking).
"""
import json, os, sys
from collections import deque
import numpy as np
from PIL import Image
import vtracer


def key_mask(rgb, key):
    d = np.abs(rgb.astype(int) - np.array(key, int)).sum(axis=2)
    r, g, b = rgb[..., 0].astype(int), rgb[..., 1].astype(int), rgb[..., 2].astype(int)
    greenish = (g - np.maximum(r, b)) > 45
    bg = (d < 90) | (greenish & (g > 110) & (r < 110))
    return ~bg


def components(mask, merge):
    s = 4
    h, w = mask.shape
    small = mask[: h - h % s, : w - w % s].reshape(h // s, s, w // s, s).any(axis=(1, 3))
    rad = max(1, merge // s)
    grown = small.copy()
    for dy in range(-rad, rad + 1):
        for dx in range(-rad, rad + 1):
            grown |= np.roll(np.roll(small, dy, 0), dx, 1)
    lab = np.zeros(grown.shape, int)
    n = 0
    H, W = grown.shape
    for y in range(H):
        for x in range(W):
            if grown[y, x] and not lab[y, x]:
                n += 1
                q = deque([(y, x)])
                lab[y, x] = n
                while q:
                    cy, cx = q.popleft()
                    for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
                        if 0 <= ny < H and 0 <= nx < W and grown[ny, nx] and not lab[ny, nx]:
                            lab[ny, nx] = n
                            q.append((ny, nx))
    full = np.kron(lab, np.ones((s, s), int))
    out = np.zeros(mask.shape, int)
    out[: full.shape[0], : full.shape[1]] = full
    return out * mask, n


def main():
    a = sys.argv[1:]
    sheet, out_dir, names = a[0], a[1], a[2].split(",")
    merge = int(a[a.index("--merge") + 1]) if "--merge" in a else 24
    min_area = int(a[a.index("--min") + 1]) if "--min" in a else 400
    os.makedirs(out_dir, exist_ok=True)
    rgb = np.array(Image.open(sheet).convert("RGB"))
    key = rgb[:6, :6].reshape(-1, 3).mean(axis=0)
    mask = key_mask(rgb, key)
    lab, n = components(mask, merge)
    boxes = []
    for i in range(1, n + 1):
        ys, xs = np.nonzero(lab == i)
        if len(ys) < min_area:
            continue
        boxes.append((int(ys.min()), int(xs.min()), int(ys.max()), int(xs.max()), i))
    tol = 0.12 * rgb.shape[0]
    boxes.sort(key=lambda b: b[0])
    rows, cur = [], []
    for b in boxes:
        if cur and b[0] - cur[0][0] > tol:
            rows.append(cur)
            cur = []
        cur.append(b)
    if cur:
        rows.append(cur)
    order = [b for r in rows for b in sorted(r, key=lambda b: b[1])]
    if len(order) != len(names):
        print(f"{sheet}: {len(order)} parts found, {len(names)} names given")
        for b in order:
            print("  box y0,x0,y1,x1 =", b[:4])
        sys.exit(1)
    # despill: clamp green on opaque pixels next to the key
    r, g, b = rgb[..., 0].astype(int), rgb[..., 1].astype(int), rgb[..., 2].astype(int)
    g2 = np.where(g > np.maximum(r, b) + 20, np.maximum(r, b) + 20, g)
    clean = np.stack([r, g2, b], axis=2).astype(np.uint8)
    meta = {}
    pad = 8
    for name, (y0, x0, y1, x1, i) in zip(names, order):
        y0, x0 = max(0, y0 - pad), max(0, x0 - pad)
        y1, x1 = min(rgb.shape[0] - 1, y1 + pad), min(rgb.shape[1] - 1, x1 + pad)
        alpha = ((lab[y0 : y1 + 1, x0 : x1 + 1] == i) * 255).astype(np.uint8)
        im = np.dstack([clean[y0 : y1 + 1, x0 : x1 + 1], alpha])
        png = os.path.join(out_dir, name + ".png")
        Image.fromarray(im, "RGBA").save(png)
        vtracer.Config(color_precision=6, filter_speckle=4, layer_difference=16, corner_threshold=60,
                       length_threshold=4.0, splice_threshold=45, path_precision=1).convert_file(
            png, os.path.join(out_dir, name + ".svg"))
        meta[name] = {"box": [x0, y0, x1 - x0 + 1, y1 - y0 + 1], "sheet": os.path.basename(sheet)}
        print(f"{name}: box {meta[name]['box']}, svg {os.path.getsize(os.path.join(out_dir, name + '.svg')) // 1024} KB")
    pj = os.path.join(out_dir, "parts.json")
    allm = json.load(open(pj)) if os.path.exists(pj) else {}
    allm.update(meta)
    json.dump(allm, open(pj, "w"), indent=1, sort_keys=True)


if __name__ == "__main__":
    main()
