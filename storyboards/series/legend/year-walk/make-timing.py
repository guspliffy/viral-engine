#!/usr/bin/env python3
# The empty seat: timing (1x board clock; posted = 1x / 1.08). Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-year-walk/vo and timing.json.
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/year-walk/vo"; OUT = ROOT + "/out/legend-year-walk/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L02": [0.5], "L03": [0.3], "L05": [0.45], "L09": [0.5], "L10": [0.5], "L11": [0.55], "L12": [0.4], "L14": [0.5], "L16": [0.7], "L19": [0.4], "L20": [0.3], "L21": [0.35], "L22": [0.45], "L23": [0.3, 0.45], "L24": [0.35]}
# shot: (view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, "start" | ("word", line, n, d) | ("after", line, s) | ("line", line, s) | seconds)])
S = [
 (1, "CUT", "church", 2.5, .3, [("L01", .1)]), (2, "INHOLE", "church", 2.9, .3, [("L02", .1)], [("A", 0), ("B", ("word", "L02", 7, -.04))]), (3, "DOOR", "church", 3.1, .35, [("L03", .12)], [("A", 0), ("B", ("word", "L03", 2, -.08))]),
 (4, "BED", "home", 3.2, .45, [("L04", .1)], [("A", 0), ("B", ("word", "L04", 6, -.04))]), (5, "STOVE", "home", 3.0, 1.0, [("L05", .15)], [("A", 0), ("B", ("word", "L05", 4, -.05)), ("C", ("after", "L05", .1))]), (6, "PATH", "night", 2.8, .45, [("L06", .15)]), (7, "PATH", "night", 2.7, 0, [], [("A", 0), ("B", 1.4)]),
 (8, "BURST", "sow", 2.5, .45, [("L07", .3)]), (9, "SNOUT", "sow", 2.8, .75, [("L08", .1)]), (10, "SNOUT", "sow", 2.4, 0, [], [("A", 0), ("B", 1.1)]), (11, "BURST", "sow", 2.1, 0, [], [("A", 0), ("B", 1.1)]),
 (12, "FAR", "night", 2.6, .35, [("L09", .15)]), (13, "BENCH", "church", 3.4, .5, [("L10", .15)]), (14, "RING", "church", 1.8, 0, []), (15, "BENCH", "church", 2.2, 0, []), (16, "FACE", "church", 2.2, .5, [("L11", .1)], [("A", 0), ("B", ("word", "L11", 2, -.08))]),
 (17, "FACE", "church", 2.8, 1.1, [("L12", .1)], [("A", 0), ("B", ("word", "L12", 4, -.05))]), (18, "BENCH", "church", 2.4, .9, [("L13", .1)]), (19, "FACE", "church", 3.2, .45, [("L14", .1)], [("A", 0), ("B", ("word", "L14", 5, -.1))]),
 (20, "SIGH", "church", 2.2, .5, [("L15", .4)]), (21, "BENCH", "church", 1.9, 0, []), (22, "DOOR", "church", 3.6, 1.35, [("L16", .15)]), (23, "BENCH", "church", 2.8, .5, [("L17", .1)]), (24, "SEAT", "church", 2.8, .45, [("L18", .1)]),
 (25, "RING", "church", 1.7, 0, []), (26, "BED", "morning", 2.6, 1.1, [("L19", .2)]), (27, "HOMEDOOR", "morning", 3.0, .5, [("L20", .4)]), (28, "FRONT", "morning", 3.4, .95, [("L21", .4)], [("A", 0), ("B", ("after", "L21", .3))]),
 (29, "BENCH", "gold", 3.0, .6, [("L22", .15)], [("A", 0), ("B", ("word", "L22", 3, -.1))]), (30, "BENCH", "gold", 3.2, 1.1, [("L23", .1)], [("A", 0), ("B", ("word", "L23", 6, -.05))]), (31, "BENCH", "gold", 2.4, .4, [("L24", .5)]), (32, "CUT", "gold", 4.2, .55, [("L25", .9)])]
F = lambda t: round(round(t * 30) / 30, 4)
lines = {l[0]: l for l in json.load(open(HERE + "/lines.json"))["lines"]}
def take(i):   # -> dur, voiced runs, words (all relative to the take's start)
    who, text = lines[i][1], lines[i][2]
    if i == "L15": return 1.0, [[0.1, 0.9]], [["Haah...", 0.1, 0.9]], False   # the sigh is a recorded breath in the mix, not a voice take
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
    if i == "L19": raw[0][0] = "Elin?"   # said "Ay-lin", shown "Elin"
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
# THE BELL: board times of the strokes, by shot (shot 1 and 15: the stroke that turns the heads). 24 and 30B: the same two pats, .45 s apart
at = lambda n, *o: [round(sh[n-1]["t0"] + x, 3) for x in o]
bells = {"1": at(1, .3), "11": at(11, 1.75), "12": at(12, 1.3), "13": at(13, .35, 2.3), "14": at(14, .9), "15": at(15, .35), "32": at(32, 0.0)}
f30 = sh[29]["framings"][1][1]; pats = {"24": at(24, 1.65, 2.1), "30": [round(f30 + .3, 3), round(f30 + .75, 3)]}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-year-walk/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, bells=bells, pats=pats, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}" for q in sh))
