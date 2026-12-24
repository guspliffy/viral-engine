#!/usr/bin/env python3
# The flying canoe: timing (1x board clock; posted = 1x / 1.08). Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-flying-canoe/vo and timing.json.
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/flying-canoe/vo"; OUT = ROOT + "/out/legend-flying-canoe/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {}
# shot: (view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, "start" | ("word", line, n, d) | ("after", line, s) | ("line", line, s) | seconds)])
S = [
 (1, "ATUS", "sky", 2.5, .25, [("L01", .08)]), (2, "BARK", "sky", 2.0, .5, [("L02", .25)]), (3, "ATUS", "sky", 3.4, .5, [("L03", .15)], [("A", 0), ("B", ("word", "L03", 4, -.05))]),
 (4, "CABIN", "camp", 3.0, .35, [("L04", .1)]), (5, "GLADE", "camp", 3.5, .5, [("L05", .15)]), (6, "BARK", "camp", 3.8, .35, [("L06", .2)]), (7, "GLADE", "camp", 3.6, 1.15, [("L07", .1)], [("A", 0), ("B", ("after", "L07", -.45))]),
 (8, "GLADE", "camp", 3.0, .45, [("L08", .1)]), (9, "UP", "sky", 2.9, 0, [], [("A", 0), ("B", 1.15)]), (10, "WINDOW", "kitchen", 3.0, .55, [("L09", 1.0)]),
 (11, "DOOR", "kitchen", 3.4, .55, [("L10", .15)]), (12, "ROOM", "kitchen", 3.6, 1.35, [("L11", .15), ("L12", .4)], [("A", 0), ("B", ("after", "L12", .3))]), (13, "ROOM", "kitchen", 3.8, .6, [("L13", .1)]),
 (14, "EDGE", "field", 4.0, .9, [("L14", .1)], [("A", 0), ("B", ("after", "L14", -1.1))]), (15, "TRACKS", "field", 3.2, .7, [("L15", .1)]), (16, "BELOW", "field", 3.4, .4, [("L16", .1)]),
 (17, "SIDE", "sky", 2.6, .55, [("L17", .1)], [("A", 0), ("B", ("after", "L17", -.35))]), (18, "SIDE", "pain", 3.1, 0, [], [("A", 0), ("B", .75), ("C", 1.75)]), (19, "OVER", "pain", 1.9, 1.05, [("L18", .1)]),
 (20, "MITTEN", "pain", 3.0, .4, [("L19", .15)]), (21, "SIDE", "pain", 3.4, 2.1, [("L20", .25)], [("A", 0), ("B", ("after", "L20", .1))]), (22, "FALL", "dead", 2.5, 0, [], [("A", 0), ("B", 1.75)]),
 (23, "ATUS", "sky", 3.4, 1.1, [("L21", .2)]), (24, "CLOSE", "sky", 2.0, .4, [("L22", .7)]), (25, "CLOSE", "dead", 2.3, 0, []), (26, "AHEAD", "dead", 2.2, .4, [("L23", .3)]),
 (27, "UP", "dead", 4.6, 0, [], [("A", 0), ("B", 1.5), ("C", 3.35)]), (28, "YEAR", "year", 3.6, .55, [("L24", .1)]), (29, "ATUS", "year", 2.9, 0, []), (30, "YEAR", "year", 2.8, .95, [("L25", .1)], [("A", 0), ("B", ("after", "L25", .2))]),
 (31, "UP", "year", 2.9, 0, [], [("A", 0), ("B", 1.2)]), (32, "TABLE", "grey", 3.3, 1.2, [("L26", .4)]), (33, "TABLE", "grey", 2.4, .12, [("L27", 1.5)]), (34, "TABLE", "grey", 4.6, 0, [], [("A", 0), ("B", 1.1)])]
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
# THE KNOCKS: two quick, one late; the same recording in 10, 33 and 34
k3 = lambda n, off: [round(sh[n-1]["t0"] + off + d, 3) for d in (0, .27, .92)]
knocks = {"10": k3(10, .0 + .02), "33": k3(33, .3), "34": k3(34, 3.1)}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-flying-canoe/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, knocks=knocks, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}" for q in sh))
