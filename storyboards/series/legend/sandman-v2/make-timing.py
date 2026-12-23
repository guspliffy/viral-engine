#!/usr/bin/env python3
# Sandman v2 timing (1x board clock; posted = 1x / 1.08). Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-sandman-v2/vo and timing.json.
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/sandman-v2/vo"; OUT = ROOT + "/out/legend-sandman-v2/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L02": [0.74], "L03": [0.45], "L04": [0.62], "L15": [0.42], "L16": [0.45], "L26": [0.74], "L28": [0.32]}
# shot: (view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, "start" | ("word", line, n, d) | ("after", line, s) | ("line", line, s) | seconds)])
S = [
 (1, "SIDE", "night", 5.4, .3, [("L01", .1), ("L02", .75)], [("A", 0), ("B", ("line", "L02", -.28))]), (2, "HIM", "night", 2.9, .25, [("L03", .12)], [("A", 0), ("B", ("word", "L03", 4, -.08))]),
 (3, "WINDOW", "night", 4.4, .3, [("L04", .1)], [("A", 0), ("B", ("word", "L04", 8, -.12))]), (4, "TWO", "night", 4.9, .35, [("L05", .35), ("L06", .35)]),
 (5, "LASHES", "night", 3.0, 1.5, [("L07", .15)], [("A", 0), ("B", ("after", "L07", .55))]), (6, "TOP", "night", 2.3, .55, [("L08", .5)]),
 (7, "MINA", "gold", 3.5, 0, [], [("A", 0), ("B", 1.35)]), (8, "MINA", "gold", 3.2, .3, [("L09", .25)]), (9, "CLOCK", "gold", 2.6, 0, []),
 (10, "MINA", "gold", 4.4, 2.1, [("L10", 1.5)]), (11, "TWO", "gold", 1.9, 1.05, [("L11", .15)]), (12, "EMIL", "gold", 2.7, 1.15, [("L12", .65)], [("A", 0), ("B", ("after", "L12", .3))]),
 (13, "EDGE", "cold", 3.0, 0, [], [("A", 0), ("B", 1.0)]), (14, "SIDE", "cold", 3.8, 1.4, [("L13", .4)]), (15, "EAR", "cold", 2.4, .35, [("L14", .25)]), (16, "EDGE", "cold", 4.0, .75, [("L15", .15)]),
 (17, "SACK", "sack", 3.4, .55, [("L16", .55)], [("A", 0), ("B", ("word", "L16", 1, -.25))]), (18, "UP", "sack", 2.5, .4, [("L17", .15), ("L18", .5)]), (19, "UP", "sack", 2.6, .7, [("L19", .75)]),
 (20, "EMIL", "cold", 3.7, .3, [("L20", 1.35), ("L21", .3)]), (21, "SACK", "cold", 4.1, 1.15, [("L22", .3)], [("A", 0), ("B", ("word", "L22", 3, -.12)), ("C", ("after", "L22", .3))]),
 (22, "EDGE", "cold", 1.9, 0, []), (23, "PALM", "cold", 2.4, .6, [("L23", .55)]), (24, "AWAY", "cold", 2.0, 0, []), (25, "RISE", "cold", 4.0, 1.5, [("L24", .5)]),
 (26, "FORE", "sun", 2.9, 1.2, [("L25", .5)]), (27, "FORE", "sun", 3.2, .4, [("L26", .25)]), (28, "EMIL", "sun", 4.3, .45, [("L27", .2), ("L28", .45)]),
 (29, "MORNING", "sun", 2.9, .35, [("L29", .75)]), (30, "EMIL", "sun", 1.5, .75, [("L30", .3)]), (31, "NEST", "nest", 4.6, 2.3, [("L31", .15)], [("A", 0), ("B", ("word", "L31", 3, -.05))])]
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
# the clock's strokes: seven for the false morning (the 5th and 6th under her words, the 7th held back until she trusts it again), then it never stops, up to the middle of L22
s10 = L["L10"]["at"]; strokes = [round(s10 + (z - 4) * .65, 3) for z in range(6)] + [round(sh[10]["t0"], 3)]
last = L["L22"]["words"][4][1]; first = sh[12]["framings"][0][1] + .75; k = round((last - first) / .74); strokes += [round(last - (k - z) * (last - first) / k, 3) for z in range(k + 1)]
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-sandman-v2/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, strokes=strokes, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}" for q in sh))
