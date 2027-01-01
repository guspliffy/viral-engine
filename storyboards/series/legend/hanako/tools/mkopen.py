#!/usr/bin/env python3
# the lines of an opening option (open/<id>.json "picks": {line: take | [take, first word, last word]}) -> <out>/<id>/Lxx.wav + words.json. python3 mkopen.py <folder with the takes> <out> [ids]
import json, os, sys, wave
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)) + "/.."; SRC, OUT = sys.argv[1:3]
for o in sys.argv[3:] or ["a", "b", "d"]:
    os.makedirs(f"{OUT}/{o}", exist_ok=True); P = json.load(open(f"{H}/open/{o}.json")); D = {l[0]: l for l in P["lines"]}
    for i, p in P["picks"].items():
        take, a0, a1 = (p, None, None) if isinstance(p, str) else p; f = take if "/" in take else f"{SRC}/{take}"
        w = wave.open(f + ".wav"); r = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()).mean(1); W = json.load(open(f + ".words.json"))
        h = r // 100; e = np.convolve(np.sqrt((a[:len(a)//h*h].reshape(-1, h) ** 2).mean(1)), np.ones(3) / 3, "same"); q = lambda x, y: (int(x * 100) + int(np.argmin(e[int(x * 100):max(int(x * 100) + 2, int(y * 100))]))) / 100
        if a0 is not None:
            t0 = q(W[a0-1][2] - .05, W[a0][1] + .03) if a0 else 0; t1 = q(W[a1][2], W[a1+1][1] + .08) if a1 + 1 < len(W) else len(a) / r
            a = a[int(t0 * r):int(t1 * r)].copy(); W = [[x, round(max(0, s - t0), 3), round(min(t1, z) - t0, 3)] for x, s, z in W[a0:a1+1]]
        k = int(.008 * r); a[:k] *= np.linspace(0, 1, k); a[-k:] *= np.linspace(1, 0, k); a = a / np.abs(a).max() * 28000; W = [[t, *v[1:]] for t, v in zip(D[i][2].split(), W)]
        v = wave.open(f"{OUT}/{o}/{i}.wav", "wb"); v.setnchannels(1); v.setsampwidth(2); v.setframerate(r); v.writeframes(a.astype(np.int16).tobytes()); v.close(); json.dump(W, open(f"{OUT}/{o}/{i}.words.json", "w")); print(o, i, take, round(len(a) / r, 2), W)
