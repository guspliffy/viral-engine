#!/usr/bin/env python3
# Which one is your dog?: the picked voice takes -> /mnt/project-files/videos/folklore-legend/licked-hand/vo/Lxx.wav + Lxx.words.json
#   python3 storyboards/series/legend/licked-hand/sound/pick.py [takes folder]      then: node tools/svg2d/wordcheck.mjs <vo> --fix, then make-timing.py
# voice-picks.json: line -> { take, cut: [from, to] seconds in the take (at a silence), like: line whose word starts it must meet (semi: its pitch moved by so many semitones), pause: [[second in the cut take, seconds of silence put in there]], note }.
# `like` (L19): the take's spoken pieces are laid (stretched without changing the pitch only when they are over 12 % too long or short: stretching costs naturalness) onto the pieces of the other line, so that both start their words together.
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); SRC = sys.argv[1] if len(sys.argv) > 1 else ROOT + "/out/legend-lh/takes"
CUT = os.environ.get("CUT", "licked-hand"); TOLD = CUT != "licked-hand"; OUT = "/mnt/project-files/videos/folklore-legend/licked-hand/" + ("told/vo" if TOLD else "vo"); CD = ROOT + "/storyboards/series/legend/" + CUT; os.makedirs(OUT, exist_ok=True); SR = 44100
P = json.load(open(CD + "/voice-picks.json"))["picks"]; TEXT = {l[0]: l[2] for l in json.load(open(CD + "/lines.json"))["lines"]}
def load(p, af="anull"): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-af", af, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
def fade(x, a=.004, b=.02): x = x.copy(); n, m = int(a * SR), int(b * SR); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def save(p, x): subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s16le", p], input=x.astype(np.float32).tobytes(), check=True)
def runs(x, gap=.09, th=.06):
    h = SR // 200; e = np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)); v = e > th * e.max(); o, s = [], None; g = int(gap * 200)
    for k in range(len(v)):
        if v[k] and s is None: s = k
        if s is not None and not v[k] and not v[k:k + g].any(): o.append([s / 200, k / 200]); s = None
    if s is not None: o.append([s / 200, len(v) / 200])
    return [r for r in o if r[1] - r[0] > .03]
def stretch(x, f, semi=0.):
    t = f"{ROOT}/out/legend-lh/_st.wav"; save(t, x); return load(t, f"rubberband=tempo={f:.5f}:pitch={2 ** (semi / 12):.5f}:formant=preserved")
def words(i, x):
    """the line's words laid over its spoken pieces by their length in letters; a comma or full stop falls on a pause"""
    W, R = TEXT[i].split(), runs(x, .12); parts, cur = [], []
    for w in W:
        cur.append(w)
        if w[-1] in ".,?!": parts.append(cur); cur = []
    if cur: parts.append(cur)
    while len(R) > len(parts): k = min(range(len(R) - 1), key=lambda k: R[k + 1][0] - R[k][1]); R[k][1] = R[k + 1][1]; del R[k + 1]
    while len(parts) > len(R): k = min(range(len(parts) - 1), key=lambda k: len(" ".join(parts[k] + parts[k + 1]))); parts[k] += parts[k + 1]; del parts[k + 1]
    o = []
    for ws, (a, b) in zip(parts, R):
        L = [len(w.strip(".,?!'")) + 1.2 for w in ws]; t = a
        for w, l in zip(ws, L): d = (b - a) * l / sum(L); o.append([w, round(t, 3), round(t + d, 3)]); t += d
    return o
DONE = {}
for i, p in sorted(P.items(), key=lambda kv: bool(kv[1].get("like"))):
    x = load(f"{SRC}/{p['take']}.wav"); a, b = p.get("cut", [0, len(x) / SR]); x = fade(x[int(a * SR):int(b * SR)])
    for t, sec in sorted(p.get("pause", []), reverse=True):      # `sec` more silence at second t of the cut take (the quietest 10 ms near it)
        w = int(.01 * SR); k = min(range(int((t - .04) * SR), int((t + .04) * SR), w // 4), key=lambda q: np.abs(x[q:q + w]).max()) + w // 2; u = int(.008 * SR); l, r_ = x[:k].copy(), x[k:].copy(); l[-u:] *= np.linspace(1, 0, u); r_[:u] *= np.linspace(0, 1, u); x = np.concatenate([l, np.zeros(int(sec * SR)), r_])
    if p.get("like"):
        y = DONE[p["like"]]; A, B = runs(y, p.get("gap", .09)), runs(x, p.get("gap", .09)); n = min(len(A), len(B)); print(i, "pieces of", p["like"], A, "own", B)
        if len(A) != len(B): sys.exit(f"{i}: {len(B)} pieces, {p['like']} has {len(A)}: choose gap")
        o = np.zeros(len(y) + SR // 2)
        for (c, d), (e, f) in zip(A, B):
            r = (f - e) / (d - c); r = 1. if .88 < r < 1.14 and not p.get("semi") else min(1.35, max(.72, r)); s = (lambda z, *_: z) if r == 1. else stretch; s = s(x[int(max(0, e - .01) * SR):int((f + .05) * SR)], r, p.get("semi", 0.)); on = runs(s, .3)[0][0]; s = fade(s[int(max(0, on - .01) * SR):], .004, .04); k = int(max(0, c - .01) * SR); m = min(len(s), len(o) - k); o[k:k + m] += s[:m]
        x = o[:len(y)]; C = runs(x, p.get("gap", .09)); print(i, "starts off by ms", [round(1000 * (u[0] - v[0])) for u, v in zip(C, A)])
    DONE[i] = x; save(f"{OUT}/{i}.wav", x)
    src = f"{SRC}/{p['take']}.words.json"; W = json.load(open(src)); T = TEXT[i].split(); a0 = a
    norm = lambda w: w.strip(".,?!'").lower()
    ok = len(W) == len(T) and all(norm(u[0]) == norm(v) for u, v in zip(W, T)) and not p.get("like") and not p.get("cut") and not p.get("pause") and W[-1][2] < runs(x)[-1][1] + .12 and p.get("asr", True)
    W = [[t, round(w[1] - a0, 3), round(w[2] - a0, 3)] for t, w in zip(T, W)] if ok else words(i, x)
    json.dump(W, open(f"{OUT}/{i}.words.json", "w")); print(i, p["take"], f"{len(x) / SR:.2f} s", "heard" if ok else "laid ", W)
