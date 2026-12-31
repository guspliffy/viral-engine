#!/usr/bin/env python3
# picks -> /mnt/.../vo/Lxx.wav + words.json. A short line inside a longer take is cut out at the pauses round it. python3 mkvo.py <folder with the takes>
import json, os, sys, wave
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)) + "/.."; SRC = sys.argv[1]; OUT = "/mnt/project-files/videos/folklore-legend/rumpelstiltskin/vo"; os.makedirs(OUT, exist_ok=True)
P = json.load(open(H + "/picks.json")); T = {l[0]: l for l in json.load(open(H + "/lines.json"))["lines"]}
for i, p in P.items():
    if i[0] != "L": continue
    if isinstance(p, dict):                                                  # his copy of her voice: her take, 2 semitones deeper, throat a little longer, slower
        import parselmouth
        from parselmouth.praat import call
        SEMI, SLOW, THROAT = -2, 1.14, .95; s0 = parselmouth.Sound(f"{OUT}/{p['from']}.wav"); m = call(s0.to_pitch(), "Get quantile", 0, 0, .5, "Hertz")
        s1 = call(s0, "Change gender", 100, 500, THROAT, m * 2 ** (SEMI / 12), 1, SLOW); s1.save(f"{OUT}/{i}.wav", "WAV"); W = json.load(open(f"{OUT}/{p['from']}.words.json"))
        json.dump([[x, round(a * SLOW, 3), round(b * SLOW, 3)] for x, a, b in W], open(f"{OUT}/{i}.words.json", "w")); print(i, "copy of", p["from"], round(m), "Hz ->", round(m * 2 ** (SEMI / 12))); continue
    take, first, skip = (p, None, 0) if isinstance(p, str) else (*p, 0)[:3];   # skip = seconds more to cut at the start (L14: the end of "Grandma" hung on it)
    w = wave.open(f"{SRC}/{take}.wav"); r = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()).mean(1); W = json.load(open(f"{SRC}/{take}.words.json"))
    if first is not None:
        n = len(T[i][2].split()); h = r // 100; e = np.sqrt((a[:len(a)//h*h].reshape(-1, h) ** 2).mean(1)); e = np.convolve(e, np.ones(3) / 3, "same")
        q = lambda x0, x1: (max(0, int(x0 * 100)) + int(np.argmin(e[max(0, int(x0 * 100)):max(int(x0 * 100) + 2, int(x1 * 100))]))) / 100
        t0 = q((W[first-1][1] + W[first-1][2]) / 2, W[first][1] + .12) if first else 0; last = first + n - 1; t1 = q(W[last][2] - .12, W[last+1][1] + .12) if last + 1 < len(W) else len(a) / r; t0 += skip
        a = a[int(t0 * r):int(t1 * r)].copy(); f = int(.01 * r); a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f); W = [[x, round(max(0, s - t0), 3), round(min(t1, z) - t0, 3)] for x, s, z in W[first:last+1]]; print(i, take, round(t0, 2), round(t1, 2), [x[0] for x in W])
    a = a / max(1, np.abs(a).max()) * 28000
    o = wave.open(f"{OUT}/{i}.wav", "wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(r); o.writeframes(a.astype(np.int16).tobytes()); o.close(); json.dump(W, open(f"{OUT}/{i}.words.json", "w"))
