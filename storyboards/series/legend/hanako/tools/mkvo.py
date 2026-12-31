#!/usr/bin/env python3
# picks -> /mnt/.../vo/Lxx.wav + words.json. A short line inside a longer take is cut out at the pauses round it. python3 mkvo.py <folder with the takes>
import json, os, sys, wave
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)) + "/.."; SRC = sys.argv[1]; OUT = "/mnt/project-files/videos/folklore-legend/hanako/vo"; os.makedirs(OUT, exist_ok=True)
P = json.load(open(H + "/picks.json")); T = {l[0]: l for l in json.load(open(H + "/lines.json"))["lines"]}
for i, p in P.items():
    if i[0] != "L": continue
    take, first, skip = (p, None, 0) if isinstance(p, str) else (*p, 0)[:3];   # skip = seconds more to cut at the start (L14: the end of "Grandma" hung on it)
    w = wave.open(f"{SRC}/{take}.wav"); r = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()).mean(1); W = json.load(open(f"{SRC}/{take}.words.json"))
    if i in P.get("_tails", {}):   # the end of the line from another take, joined in the pause (L12: its "I" was swallowed, heard as "It")
        t2, wi = P["_tails"][i]; w2 = wave.open(f"{SRC}/{t2}.wav"); b = np.frombuffer(w2.readframes(w2.getnframes()), np.int16).reshape(-1, w2.getnchannels()).mean(1); W2 = json.load(open(f"{SRC}/{t2}.words.json"))
        mid = lambda V: (V[wi-1][2] + V[wi][1]) / 2; c1, c2 = mid(W) + .06, mid(W2) + .06; lv = lambda x, V: np.sqrt((x[int(V[wi-3][1] * r):int(V[wi-1][2] * r)] ** 2).mean()); g = lv(a, W) / lv(b, W2)
        a = np.concatenate([a[:int(c1 * r)], b[int(c2 * r):] * g]); W = W[:wi] + [[x, round(y - c2 + c1, 3), round(z - c2 + c1, 3)] for x, y, z in W2[wi:]]; print(i, "tail from", t2, round(c1, 2), round(float(g), 2))
    if first is not None:
        n = len(T[i][2].split()); h = r // 100; e = np.sqrt((a[:len(a)//h*h].reshape(-1, h) ** 2).mean(1)); e = np.convolve(e, np.ones(3) / 3, "same")
        q = lambda x0, x1: (max(0, int(x0 * 100)) + int(np.argmin(e[max(0, int(x0 * 100)):max(int(x0 * 100) + 2, int(x1 * 100))]))) / 100
        t0 = q((W[first-1][1] + W[first-1][2]) / 2, W[first][1] + .12) if first else 0; last = first + n - 1; t1 = q(W[last][2] - .12, W[last+1][1] + .12) if last + 1 < len(W) else len(a) / r; t0 += skip
        a = a[int(t0 * r):int(t1 * r)].copy(); f = int(.01 * r); a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f); W = [[x, round(max(0, s - t0), 3), round(min(t1, z) - t0, 3)] for x, s, z in W[first:last+1]]; print(i, take, round(t0, 2), round(t1, 2), [x[0] for x in W])
    W = P.get("_words", {}).get(i, W)   # word times measured by ear and sound level where the recogniser was wrong
    a = a / max(1, np.abs(a).max()) * 28000
    o = wave.open(f"{OUT}/{i}.wav", "wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(r); o.writeframes(a.astype(np.int16).tobytes()); o.close(); json.dump(W, open(f"{OUT}/{i}.words.json", "w"))
