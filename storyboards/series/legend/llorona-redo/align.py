#!/usr/bin/env python3
"""The recogniser's word times run past the end of some short takes. Put the words back onto the measured stretches of voice (seconds in the take)."""
import json
D = "/mnt/project-files/videos/folklore-legend/llorona-redo/vo/"
FIX = {"L24": [(0, .52, 1), (.98, 2.64, 8)], "L25": [(0, .64, 1), (1.12, 1.94, 3)], "L33": [(0, .56, 1), (.78, 1.34, 3)], "L34": [(0, .42, 1), (.98, 1.88, 3)], "L35": [(0, .78, 4), (1.28, 2.02, 3)]}
for l, parts in FIX.items():
    p = D + l + ".words.json"; W = json.load(open(p)); i = 0; out = []
    for a, b, n in parts:
        g = W[i:i + n]; i += n; w = [len(x[0]) + 1.5 for x in g]; t = a
        for x, v in zip(g, w): e = t + (b - a) * v / sum(w); out.append([x[0], round(t, 3), round(e, 3)]); t = e
    assert i == len(W), l
    json.dump(out, open(p, "w")); print(l, out)
