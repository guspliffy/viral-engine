#!/usr/bin/env python3
# Nobody touches her neck: timing (1x board clock; posted = 1x / 1.08). Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-greenbrier/vo and timing.json.
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/greenbrier/vo"; OUT = ROOT + "/out/legend-greenbrier/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L02": [0.6], "L10": [], "L11": [0.45], "L12": [0.5], "L14": [0.5], "L19": [0.5], "L25": [0.45], "L27": [0.4]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("after", line, s) | ("line", line, s))])
S = [
 (1, "COFFIN", "candle", 2.6, .2, [("L01", .1)]), (2, "BOW", "candle", 3.0, .3, [("L02", .1)], [("A", 0), ("B", .75)]), (3, "BOW", "candle", 2.0, .55, [("L03", .5)]),
 (4, "FACE", "candle", 2.4, .4, [("L04", .35)]), (5, "FACE", "candle", 2.5, .5, [("L05", .1)]), (6, "INSIDE", "candle", 4.0, .75, [("L06", .15)], [("A", 0), ("B", ("after", "L06", -.2))]),
 (7, "HILL", "day", 3.8, .45, [("L07", .25)]), (8, "BED", "night", 4.0, 1.0, [("L08", .1)], [("A", 0), ("B", .7)]), (9, "BED", "night", 2.9, 0, []), (10, "UNDER", "night", 2.8, 0, []),
 (11, "STREET", "day", 2.6, .85, [("L09", .15)]), (12, "BED", "night", 2.9, .9, [("L10", 1.1)]), (13, "CRAWL", "night", 3.0, .95, [("L11", .25)], [("A", 0), ("B", ("word", "L11", 1, -.05))]),
 (14, "FRONT", "night", 4.0, .5, [("L12", .3)]), (15, "SHOP", "day", 2.6, .35, [("L13", .75)]), (16, "SHOP", "day", 3.6, .8, [("L14", .15)]),
 (17, "FRONT", "night", 4.0, .45, [("L15", .15)], [("A", 0), ("B", ("word", "L15", 8, -.1))]), (18, "FRONT", "night", 2.7, .5, [("L16", 1.15)]), (19, "BACK", "night", 2.6, .9, [("L17", .9)]),
 (20, "WINDOW", "night", 3.8, 1.2, [("L18", .1)], [("A", 0), ("B", ("after", "L18", -.6))]), (21, "BACK", "love", 4.2, .4, [("L19", .9)]), (22, "FRONT", "love", 2.6, 1.1, [("L20", .5)]),
 (23, "NECK", "love", 2.9, 0, []), (24, "BACK", "love", 4.0, 0, []), (25, "LOVE", "love", 3.6, 1.6, [("L21", .45)]), (26, "SNOW", "blue", 2.2, 0, []), (27, "SHEET", "dawn", 2.6, .7, [("L22", .1)]),
 (28, "STEPS", "dawn", 3.2, .5, [("L23", 1.0)]), (29, "EAR", "grave", 2.6, .7, [("L24", .35)]), (30, "INSIDE", "grave", 4.4, 1.25, [("L25", 1.0)]), (31, "CELL", "cell", 3.0, 1.85, [("L26", .1)]),
 (32, "CELL", "cell", 2.9, .35, [("L27", .9)], [("A", 0), ("B", .82)]), (33, "HANDS", "cell", 2.3, .3, [("L28", .15)]), (34, "HANDS", "cell", 1.8, 0, [])]
F = lambda t: round(round(t * 30) / 30, 4)
lines = {l[0]: l for l in json.load(open(HERE + "/lines.json"))["lines"]}
def take(i):   # -> dur, voiced runs, words (all relative to the take's start)
    who, text = lines[i][1], lines[i][2]
    if not os.path.exists(f"{SRC}/{i}.wav"):
        ws, t, W = text.split(), 0.02, []
        for w in ws:
            d = .13 + .045 * len(w.strip(".,!?")); W.append([w, round(t, 3), round(t + d, 3)]); t += d + (.32 if w[-1] in ".?!" else .12 if w[-1] == "," else .02)
        return round(W[-1][2] + .1, 3), [[W[0][1], W[-1][2]]], W, True
    w = wave.open(f"{SRC}/{i}.wav"); r, ch = w.getframerate(), w.getnchannels(); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, ch)
    h = r // 100; m = a.astype(float).mean(1); e = np.sqrt((m[:len(m)//h*h].reshape(-1, h) ** 2).mean(1)); v = e > 0.06 * e.max(); seg, s = [], None
    for k in range(len(v)):
        if v[k] and s is None: s = k
        if s is not None and not v[k] and not v[k:k+18].any(): seg.append([s, k]); s = None
    if s is not None: seg.append([s, len(v)])
    parts, mp, t = [], [], 0.0
    for q, (p0, p1) in enumerate(seg):
        c0 = max(0, p0 - 4) if q else max(0, p0 - 2); c1 = min(len(v), p1 + 9) if q < len(seg) - 1 else min(len(v), p1 + 22)
        x = a[c0*h:c1*h].astype(float); f = min(len(x), int(.008*r)); x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]
        mp.append((p0/100, p1/100, t + (p0 - c0)/100)); parts.append(x); t += len(x)/r
        if q < len(seg) - 1:
            orig = (seg[q+1][0] - p1) / 100; g = max(0.0, min(orig, (GAP.get(i, []) + [0.35]*9)[q]) - 0.13); parts.append(np.zeros((int(g*r), ch))); t += int(g*r)/r
    y = np.concatenate(parts).astype(np.int16); o = wave.open(f"{OUT}/{i}.wav", "wb"); o.setnchannels(ch); o.setsampwidth(2); o.setframerate(r); o.writeframes(y.tobytes()); o.close()
    W = []
    raw = json.load(open(f"{SRC}/{i}.words.json"))
    for word, w0, w1 in raw:
        q = min(range(len(mp)), key=lambda z: 0 if mp[z][0] - .12 <= (w0+w1)/2 <= mp[z][1] + .1 else min(abs((w0+w1)/2 - mp[z][0]), abs((w0+w1)/2 - mp[z][1])))
        p0, p1, n = mp[q]; W.append([word, round(n + min(max(w0, p0), p1 - .1) - p0, 3), round(n + min(max(w1, p0 + .1), p1) - p0, 3)])
    json.dump(W, open(f"{OUT}/{i}.words.json", "w"))
    return round(len(y)/r, 3), [[round(n, 3), round(n + p1 - p0, 3)] for p0, p1, n in mp], W, False
L, sh, t0, draft = {}, [], 0.0, []
for s in S:
    n, view, mood, mn, tail, ls = s[:6]; t = t0
    for i, off in ls:
        d, voiced, W, dr = take(i); at = round(t + off, 3); draft += [i] if dr else []
        L[i] = dict(who=lines[i][1], text=lines[i][2], at=at, dur=d, voEnd=round(at + voiced[-1][1], 3), voiced=[[round(at+p, 3), round(at+q, 3)] for p, q in voiced], words=[[w, round(at+p, 3), round(at+q, 3)] for w, p, q in W]); t = L[i]["voEnd"]
    t1 = F(max(t0 + mn, t + tail if ls else 0)); q = dict(shot=n, t0=F(t0), t1=t1, mood=mood, view=view)
    if len(s) > 6:
        def at_(f):
            if not isinstance(f, tuple): return t0 + f
            if f[0] == "line": return L[f[1]]["at"] + f[2]
            if f[0] == "after": return L[f[1]]["voEnd"] + f[2]
            return L[f[1]]["words"][min(f[2], len(L[f[1]]["words"]) - 1)][1] + f[3]
        st = [F(at_(f)) for _, f in s[6]]; q["framings"] = [[k, st[z], st[z+1] if z + 1 < len(st) else t1] for z, (k, _) in enumerate(s[6])]
    sh.append(q); t0 = t1
END = t0
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-greenbrier/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}" for q in sh))
