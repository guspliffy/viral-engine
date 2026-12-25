#!/usr/bin/env python3
# Who is crying? timing (1x board clock; posted = 1x / 1.08). Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-unquiet-grave-redo/vo and timing.json.
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else ""+ROOT+"/out/ugr/vo-src"; OUT = ROOT + "/out/legend-unquiet-grave-redo/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L20": [0.35], "L01": [0.3], "L06": [0.35], "L09": [0.3], "L10": [0.35, 0.2], "L11": [0.25], "L13": [0.55], "L14": [0.35], "L15": [0.25], "L16": [0.35], "L17": [0.35, 0.25]}
BED = ["bed", "cold", 0.35]; KIT = ["lamp", "bed", 0.4]; WARM = ["lamp", "bed", 0.1]
# shot: (view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, s) | ("after", line, s) | ("line", line, s))], extra moments {name: the same})
S = [
 (1, "OVER", BED, 2.4, .12, [("L01", .08)]), (2, "LIPS", BED, 1.1, .2, [("L02", .08)]), (3, "FACE", BED, 1.3, 0, []), (4, "OVER", BED, 2.7, .3, [("L03", .1)], [("A", 0), ("B", ("word", "L03", 5, -.1))]),
 (5, "OVER", BED, 2.2, .78, [("L04", .05)], [], {"sob": ("after", "L04", .06)}), (6, "EAR", BED, 1.2, .25, [("L05", .06)]), (7, "MOTH", BED, 3.0, 1.1, [("L06", .1)], [("A", 0), ("B", ("after", "L06", -.25))]), (8, "DOOR", BED, 1.6, .3, [("L21", .12)]),
 (9, "BEDSIDE", BED, 3.0, 1.15, [("L07", .1), ("L08", .3)], [("A", 0), ("B", ("line", "L08", -.12))]), (10, "ONION", BED, 2.2, .45, [("L10", .72)], [("A", 0), ("B", .62)], {"cut": .3}),   # 11 is out (Jonny 25 Dec: the onion half as long)
 (12, "DARK", BED, 1.6, 0, [], [("A", 0), ("B", .5)]),
 # under the table (the longer film, Jonny 25 Dec 17:24)
 (30, "KITCHEN", KIT, 1.8, 0, []), (31, "UNDER", KIT, 2.3, .5, [("L22", .62)]), (32, "UNDER", KIT, 2.4, .35, [("L23", .45)]), (33, "UNDER", KIT, 2.2, 0, []), (38, "UNDER", KIT, 3.2, 0, []), (45, "UNDER", KIT, 1.9, 0, []), (39, "UNDER", KIT, 3.9, 0, [], [("A", 0), ("B", 2.3)]), (34, "UNDER", KIT, 2.0, 0, []), (35, "UNDER", KIT, 1.5, 0, []), (36, "UNDER", KIT, 2.2, .55, [("L24", .7)]),
 (14, "UNDER", KIT, 2.2, .3, [("L11", .16)]), (15, "UNDER", KIT, 2.1, .5, [("L12", .15)]), (16, "HANDS", KIT, 1.8, 0, []), (37, "UNDER", KIT, 2.3, 0, []), (17, "SUPPER", WARM, 4.0, 1.45, [("L19", 1.35)], [("A", 0), ("B", ("word", "L19", 3, -.04))]),
 (18, "CHEST", KIT, 4.2, .4, [("L20", 2.1)], [("A", 0), ("C", .92), ("B", ("line", "L20", -.12)), ("D", ("word", "L20", 8, -.08))]), (19, "GREY", KIT, 2.4, .4, [("L15", .2)], [("A", 0), ("B", ("word", "L15", 5, -.05))]),
 (21, "BEDTOP", BED, 3.2, .75, [("L16", .1)]), (40, "PILLOW", BED, 3.4, .9, [("L26", .25)]), (41, "HANDS", BED, 3.1, 0, [], [("A", 0), ("B", 1.9)]), (44, "PILLOW", BED, 2.1, 0, []), (42, "PILLOW", BED, 3.0, 0, []), (43, "PILLOW", BED, 1.6, 0, []), (22, "OVER", BED, 2.8, .3, [("L17", .15)]), (23, "NELL", BED, 2.4, 1.6, [("L18", .3)]), (24, "LAST", BED, 5.0, 0, [], [("A", 0), ("B", 1.3)])]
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
    n, view, mood, mn, tail, ls = s[:6]; ls = list(ls); t = t0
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
        for nm, f in (s[7] if len(s) > 7 else {}).items(): q[nm] = F(at_(f))
        st = [F(at_(f)) for _, f in s[6]]
        if s[6]: q["framings"] = [[k, st[z], st[z+1] if z + 1 < len(st) else t1] for z, (k, _) in enumerate(s[6])]
    sh.append(q); t0 = t1
END = t0
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-unquiet-grave-redo/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}" for q in sh))
