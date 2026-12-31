#!/usr/bin/env python3
# We don't have a clown: timing (1x board clock; posted = 1x / 1.08). Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-clown/vo and timing.json.
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/clown/vo"; OUT = ROOT + "/out/legend-clown/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L02": [0.55], "L03": [0.42], "L05": [0.5, 0.35], "L09": [0.85], "L10": [0.3], "L16": [0.5], "L17": [0.45], "L22": [0.4], "L23": [0.4], "L24": [0.5], "L26": [0.5]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("after", line, s))])
S = [
 (1, "SOFA", "tv", 2.7, .3, [("L01", .12)]), (2, "SOFANEAR", "tv", 2.5, .35, [("L02", .15)]), (3, "SOFABACK", "tv", 3.2, 1.0, [("L03", .1)], [("A", 0), ("B", ("word", "L03", 8, -.05))]),
 (4, "SIDE", "tv", 3.8, 2.0, [("L04", .15)], [("A", 0), ("OFF", ("after", "L04", -.3)), ("B", ("after", "L04", .8))]), (5, "SIDE", "tv", 4.2, .55, [("L05", .2)]),
 (6, "STAIRSUP", "stairs", 3.6, .35, [("L06", .1)]), (7, "TURN", "stairs", 2.9, 0, [("L07", .05)], [("A", 0), ("B", ("after", "L07", -.1))]), (8, "BED", "lamp", 2.6, .4, [("L08", .75)]),
 (9, "BED", "lamp", 4.0, .3, [("L09", .95)], [("A", 0), ("B", ("word", "L09", 4, -.25)), ("C", ("word", "L09", 6, -.05))]), (10, "DOORBACK", "lamp", 2.7, .95, [("L10", .25)]), (11, "ROOMDOOR", "lamp", 3.0, .45, [("L11", .55)]),
 (12, "HOLE", "lamp", 2.6, .7, [("L12", .15)], [("A", 0), ("B", ("word", "L12", 5, .1))]), (13, "KIDWALL", "lamp", 2.6, 1.45, [("L13", .1)], [("A", 0), ("B", ("after", "L13", .1))]), (14, "KIDWALL", "lamp", 1.7, .3, [("L14", .05)]),
 (15, "ROOMDOOR", "lamp", 2.9, 1.0, [("L15", .1)]), (16, "MASK", "lamp", 3.1, .9, [("L16", .05)]), (17, "SQUEEZE", "lamp", 3.4, 1.0, [("L17", .45)]),
 (18, "FOOT", "stairs", 3.4, .7, [("L18", .1)], [("A", 0), ("B", ("word", "L18", 11, .1))]), (19, "PHONEUP", "stairs", 2.7, .6, [("L19", .45)]), (20, "STAIRSDOWN", "stairs", 2.4, 0, []), (21, "SCREEN", "stairs", 2.3, .4, [("L20", .15)]),
 (22, "STAIRSDOWN", "stairs", 2.2, 0, []), (23, "SCREEN", "stairs", 2.6, 0, [], [("A", 0), ("B", 1.1)]), (24, "FRONTDOOR", "dark", 3.1, 0, [], [("A", 0), ("B", 1.3), ("C", 2.15)]), (25, "DOORSIDE", "dark", 3.4, 1.0, [("L21", .65)]),
 (26, "SNOW", "snow", 1.8, 0, []), (27, "ARMNEAR", "warm", 3.9, .45, [("L22", .2)]), (28, "ARMWIDE", "warm", 3.4, 1.15, [("L23", .1)], [("A", 0), ("B", ("word", "L23", 5, -.05))]),
 (29, "NEIWALL", "warm", 3.6, 1.25, [("L24", .15)], [("A", 0), ("B", ("word", "L24", 4, -.12))]), (30, "NEIWALL", "warm", 2.2, .7, [("L25", .35)]), (31, "NEIWALL", "warm", 3.2, .85, [("L26", .2)]),
 (32, "ARMCHAIR", "warm", 3.2, 1.3, [("L27", .35)]), (33, "ARMCHAIR", "warm", 3.6, 2.6, [("L28", .2)], [("A", 0), ("BLACK", ("after", "L28", 1.5))])]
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
# HIS SQUEAKS: one step = one squeak, the same list for the picture and the sound (board seconds). Nobody looks = he steps; somebody looks = none.
f0 = lambda n, name: next(q[1] for q in sh[n-1]["framings"] if q[0] == name); r3 = lambda a: [round(v, 3) for v in a]; b = sh[21]["t0"]; q7 = f0(7, "B")
squeaks = {"1": r3([sh[0]["t0"] + 1.5]), "4": r3([f0(4, "OFF") + .42, f0(4, "OFF") + .8]), "7": r3([q7 - .3] + [q7 + v for v in (.35, .62, .85, 1.05, 1.23, 1.4, 1.56, 1.71)]), "8": r3([sh[7]["t0"] + .08]), "10": r3([sh[9]["t0"] + .45, L["L10"]["voEnd"] + .2]),
 "15": r3([sh[14]["t0"] + .55, L["L15"]["voEnd"] + .2]), "22": r3([b + .08 + .185 * k for k in range(11)]), "25": r3([sh[24]["t0"] + .3]), "29": r3([f0(29, "B") + .1]), "33": r3([f0(33, "BLACK") + .5])}
squeaks = {k: [v for v in a if v < sh[int(k)-1]["t1"]] for k, a in squeaks.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-clown/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, black=f0(33, "BLACK"), squeaks=squeaks, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}" for q in sh))
