#!/usr/bin/env python3
# picks -> /mnt/.../vo/Lxx.wav + words.json. A short line inside a longer take is cut out at the pauses round it. python3 mkvo.py <folder with the takes>
import json, os, sys, wave
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)) + "/.."; SRC = sys.argv[1]; OUT = "/mnt/project-files/videos/folklore-legend/curupira-redo/vo"; os.makedirs(OUT, exist_ok=True)
P = json.load(open(H + "/picks.json")); T = {l[0]: l for l in json.load(open(H + "/lines.json"))["lines"]}
for i, p in P.items():
    if i[0] != "L": continue
    if isinstance(p, dict) and "scream" in p:                                # 36: the calm voice breaks: pitch climbs, the last word is dragged out, throat rough, a second, deeper voice under it
        import parselmouth
        from parselmouth.praat import call
        a, b = p["cut"]; s0 = call(parselmouth.Sound(f"{SRC}/{p['scream']}.wav"), "Extract part", a, b, "rectangular", 1, "no"); W = [[x, u - a, z - a] for x, u, z in json.load(open(f"{SRC}/{p['scream']}.words.json")) if u >= a - .02]; d = b - a; lw = W[-1][1]
        m = call(s0, "To Manipulation", .01, 60, 300); pt = call(m, "Extract pitch tier"); n = call(pt, "Get number of points"); Pn = [(call(pt, "Get time from index", k + 1), call(pt, "Get value at index", k + 1)) for k in range(n)]
        call(pt, "Remove points between", 0, d); [call(pt, "Add point", t, (p["f0"] + (p["f1"] - p["f0"]) * min(1, t / lw)) * (min(f, 220) / 165) ** .45 + 14 * np.sin(t * 57) * (t > lw)) for t, f in Pn]; call([m, pt], "Replace pitch tier")
        dt = call("Create DurationTier", "d", 0, d); [call(dt, "Add point", t, v) for t, v in ((0, 1.12), (lw - .02, 1.12), (lw + .06, p["drag"]), (d, p["drag"]))]; call([m, dt], "Replace duration tier"); s1 = call(m, "Get resynthesis (overlap-add)"); low = call(s1, "Change gender", 60, 500, .82, 0, 1, 1); lo = call(low, "Change gender", 60, 500, .9, p["f0"] * .56, 1, 1)
        x = s1.values[0]; y = np.resize(lo.values[0], len(x)); y[min(len(y), len(lo.values[0])):] = 0; r = int(s1.sampling_frequency); T_ = np.arange(len(x)) / r; x = x / np.abs(x).max(); y = y / np.abs(y).max(); g = np.minimum(1, T_ / .5)
        z = np.tanh(3.2 * x * (1 + .55 * g * np.sin(2 * np.pi * 71 * T_ + 2 * np.sin(2 * np.pi * 9 * T_)))) * .75 + .5 * np.tanh(2.5 * y); f = int(.12 * r); z[-f:] *= np.linspace(1, 0, f); z = z / np.abs(z).max() * 28000
        o = wave.open(f"{OUT}/{i}.wav", "wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(r); o.writeframes(z.astype(np.int16).tobytes()); o.close(); k = lambda t: round(max(0, min(t, lw)) * 1.12 + max(0, t - lw) * p["drag"], 3); json.dump([[x_, k(u), min(k(z_), round(len(x) / r, 3))] for x_, u, z_ in W], open(f"{OUT}/{i}.words.json", "w")); print(i, "scream from", p["scream"], round(len(x) / r, 2), "s"); continue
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
    for z in range(len(W)):                                                   # the recogniser writes the name as three words
        if W[z][0].lower().startswith("kuru") and z + 2 < len(W) and W[z+1][0].lower().startswith("p"): W[z:z+3] = [["Curupira", W[z][1], W[z+2][2]]]; break
    a = a / max(1, np.abs(a).max()) * 28000
    o = wave.open(f"{OUT}/{i}.wav", "wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(r); o.writeframes(a.astype(np.int16).tobytes()); o.close(); json.dump(W, open(f"{OUT}/{i}.words.json", "w"))
