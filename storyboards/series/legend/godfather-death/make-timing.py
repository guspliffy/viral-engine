#!/usr/bin/env python3
# Godfather Death timing (1x board clock; posted = 1x / 1.08). Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-godfather-death/vo and timing.json.
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else ""+ROOT+"/out/gd/vo-src"; OUT = ROOT + "/out/legend-godfather-death/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L03": [0.3, 0.3, 0.25], "L05": [0.45], "L06": [0.28, 0.5], "L08": [0.45, 0.3], "L11": [0.35], "L13": [0.35, 0.55], "L14": [0.35], "L15": [0.4], "L16": [0.6], "L20": [0.5, 0.2, 0.45], "L21": [0.75], "L23": [0.25, 0.55]}
# shot: (view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, "start" | ("word", line, n) | ("after", line, s) | seconds)])
S = [
 (1, "DOORLOW", "lamp", 2.4, .3, [("L01", .1)]), (2, "HEADJ", "lamp", 1.35, .3, [("L02", .25)]), (3, "TOP", "lamp", 3.8, .3, [("L03", .1)]), (4, "UNDER", "lamp", 2.5, .45, [("L04", 1.0)]),
 (5, "DFACE", "lamp", 1.7, 0, [], [("A", 0), ("B", .95)]), (6, "BESIDE", "lamp", 3.4, .45, [("L05", .15)]), (7, "CRADLE", "past", 4.8, .4, [("L06", .2)]), (8, "EAR", "past", 1.8, .4, [("L07", .5)]),
 (9, "EAR", "lamp", 5.0, 1.3, [("L08", .4)], [("A", 0), ("B", ("after", "L08", .35))]), (10, "FOOT", "cold", 5.0, 1.7, [("L09", .1)], [("A", 0), ("B", ("word", "L09", 8, -.1))]), (11, "WALL", "cold", 2.6, .95, [("L10", .15)]),
 (12, "WALL", "cold", 2.2, 0, []), (13, "WALL", "cold", 2.8, 0, [], [("A", 0), ("B", 1.75)]), (14, "EARWALL", "cold", 2.5, .45, [("L11", .35)]), (15, "BEDSIDE", "cold", 4.0, 2.3, [("L12", .6)], [("A", 0), ("B", ("after", "L12", .4))]),
 (16, "CRADLE", "cold", 4.0, 0, [], [("A", 0), ("B", 1.9)]), (17, "BEDSIDE", "cold", 4.4, .7, [("L13", .2)]), (18, "SIDEBED", "hope", 3.2, .5, [("L14", .15)]), (19, "TOPCARD", "hope", 3.5, .45, [("L15", .15)]),
 (20, "NOSE", "hope", 3.4, 0, []), (21, "FEET", "hope", 3.0, .9, [("L16", .5)]), (22, "FEET", "blue", 6.6, 4.1, [("L17", 1.6)], [("A", 0), ("B", ("after", "L17", .25)), ("C", ("after", "L17", 1.6))]),
 (23, "CAVEWIDE", "cave", 3.8, 1.1, [("L18", 1.0)]), (24, "LEDGE", "cave", 5.8, .5, [("L19", .15), ("L20", .45)], [("A", 0), ("B", ("word", "L20", 3, -.1)), ("C", ("word", "L20", 8, -.15))]), (25, "CAVETWO", "cave", 4.2, 1.5, [("L21", .35)]),
 (26, "LEDGE", "cave", 5.0, .6, [("L22", .4), ("L23", .5)], [("A", 0), ("B", ("line", "L23", -.3))]), (27, "LEDGE", "cave", 2.6, 0, []), (28, "COAT", "cave", 2.6, 0, []), (29, "FEET", "dawn", 2.5, .9, [("L24", .8)]),
 (30, "FEETWIDE", "dawn", 2.5, .8, [("L25", .2)]), (31, "CRADLE", "dawn", 3.6, 1.3, [("L26", 1.2)])]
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
    for word, w0, w1 in json.load(open(f"{SRC}/{i}.words.json")):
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
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-godfather-death/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}" for q in sh))
