#!/usr/bin/env python3
# picks -> /mnt/.../waterman/vo/Lxx.wav + words.json. A short line inside a longer take is cut out at the quietest point of the pauses round it. python3 mkvo.py <folder with the takes>
import json, os, sys, wave
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)) + "/.."; SRC = sys.argv[1]; B = "/mnt/project-files/videos/folklore-legend/waterman/"; OUT = B + "vo"; os.makedirs(OUT, exist_ok=True)
P = json.load(open(H + "/picks.json")); T = json.load(open(H + "/lines.json")); T = {l[0]: l for l in (T["lines"] if isinstance(T, dict) else T)}
for i, p in P.items():
    if i[0] != "L": continue
    take, first = p; base = B + "openings/work/vo/" + take[2:] if take.startswith("O:") else f"{SRC}/{take}"
    w = wave.open(base + ".wav"); r = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()).mean(1); W = []
    for x, s, z in json.load(open(base + ".words.json")):
        W += [["three", s, (s + z) / 2], ["hundred", (s + z) / 2, z]] if x.strip(".,") == "300" else [[x, s, z]]
    n = len(T[i][2].split()); h = r // 100; e = np.sqrt((a[:len(a)//h*h].reshape(-1, h) ** 2).mean(1)); e = np.convolve(e, np.ones(3) / 3, "same")
    def q(x0, x1): k0 = max(0, int(x0 * 100)); return (k0 + int(np.argmin(e[k0:max(k0 + 2, int(x1 * 100))]))) / 100
    t0 = q((W[first-1][1] + W[first-1][2]) / 2, W[first][1] + .1) if first else 0; last = first + n - 1; t1 = q(W[last][2], W[last+1][1] + .1) if last + 1 < len(W) else len(a) / r
    a = a[int(t0 * r):int(t1 * r)].copy(); f = int(.01 * r); a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f); V = W[first:last+1]
    print(i, take, round(t0, 2), round(t1, 2), "|", T[i][2], "|", " ".join(x[0] for x in V), "" if len(V) == n else "  <-- WORD COUNT")
    W = [[x, round(max(0, s - t0), 3), round(min(t1, z) - t0, 3)] for x, s, z in V]
    a = a / max(1, np.abs(a).max()) * 28000
    o = wave.open(f"{OUT}/{i}.wav", "wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(r); o.writeframes(a.astype(np.int16).tobytes()); o.close(); json.dump(W, open(f"{OUT}/{i}.words.json", "w"))
