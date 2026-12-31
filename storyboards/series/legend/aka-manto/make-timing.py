#!/usr/bin/env python3
# Red or blue?: timing (1x board clock; posted = 1x / 1.08). Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-aka-manto/vo and timing.json.
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/aka-manto/vo"; OUT = ROOT + "/out/legend-aka-manto/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L01": [0.45], "L05": [0.42, 0.42], "L06": [0.45], "L07": [0.4], "L08": [0.4], "L09": [0.45], "L12": [0.25], "L14": [0.45, 0.3, 0.45], "L16": [0.35], "L19": [0.55, 0.85], "L20": [0.4], "L21": [0.35, 0.6], "L23": [0.35], "L27": [0.5], "L28": [0.5]}
# shot: (view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, "start" | ("word", line, n, d) | ("after", line, s) | ("line", line, s) | seconds)])
S = [
 (1, "WALL", "bulb", 2.3, .4, [("L01", .1)]), (2, "BUCKET", "bulb", 2.2, .3, [("L02", .1)]), (3, "PLANKS", "bulb", 2.4, .45, [("L03", .1)]), (4, "ROOM", "bulb", 2.5, .35, [("L04", .1)]),
 (5, "ROW", "bulb", 4.4, 1.15, [("L05", .1)], [("A", 0), ("B", ("word", "L05", 8, -.3)), ("C", ("after", "L05", -.1))]), (6, "PLANKS", "dim", 3.0, .45, [("L06", .1)]),
 (7, "DOOR", "bulb", 3.1, .45, [("L07", .05)]), (8, "HANDLE", "bulb", 3.2, .6, [("L08", .15)]), (9, "RIM", "dim", 2.4, .35, [("L09", .35)]), (10, "PLANKS", "bulb", 2.2, 1.35, [("L10", .2)]),
 (11, "ROOM", "dim", 3.6, 1.0, [("L11", .2)], [("A", 0), ("B", ("word", "L11", 5, -.05))]), (12, "ROOM", "dim", 2.4, .4, [("L12", .15)]), (13, "ROOM", "dim", 2.4, .95, [("L13", .45)]),
 (14, "TENT", "dim", 4.6, .4, [("L14", .1)], [("A", 0), ("B", ("word", "L14", 8, -.08))]), (15, "TENT", "tent", 3.0, .9, [("L15", .1)]), (16, "TENT", "tent", 3.6, .5, [("L16", .55)]),
 (17, "TENT", "offer", 3.2, 1.5, [("L17", .5)]), (18, "TENT", "tent", 1.9, .6, [("L18", .3)]), (19, "ROOM", "full", 2.8, 0, [("L19", .2)]), (20, "YARD", "rain", 2.5, 1.3, []),
 (21, "GATE", "rain", 4.0, .65, [("L20", .7)]), (22, "EDGE", "rain", 3.4, .7, [("L21", .25)]), (23, "GATE", "rain", 2.9, 1.5, [("L22", .3)], [("A", 0), ("B", ("after", "L22", .25))]),
 (24, "STREET", "rain", 3.4, .8, [("L23", .3)]), (25, "LAMP", "lamp", 3.5, .9, [("L24", .1)]), (26, "LAMP", "lamp", 2.8, 1.15, [("L25", .45)]), (27, "LAMPNEAR", "lamp", 3.1, .95, [("L26", .55)]),
 (28, "LAMP", "lamp", 4.4, .7, [("L27", .3)]), (29, "LAMP", "lamp", 3.0, .85, [("L28", .85)])]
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
    t1 = F(max(t0 + mn, t + tail if ls else 0))
    if n == 19: t1 = F(L["L19"]["words"][8][1] - .2)   # the line goes on in 20
    if n == 20: t1 = F(max(t0 + mn, L["L19"]["voEnd"] + tail))
    q = dict(shot=n, t0=F(t0), t1=t1, mood=mood, view=view)
    if len(s) > 6:
        def at_(f):
            if not isinstance(f, tuple): return t0 + f
            if f[0] == "line": return L[f[1]]["at"] + f[2]
            if f[0] == "after": return L[f[1]]["voEnd"] + f[2]
            return L[f[1]]["words"][min(f[2], len(L[f[1]]["words"]) - 1)][1] + f[3]
        st = [F(at_(f)) for _, f in s[6]]; q["framings"] = [[k, st[z], st[z+1] if z + 1 < len(st) else t1] for z, (k, _) in enumerate(s[6])]
    sh.append(q); t0 = t1
END = t0
# THE KEYS: one clink of the same ring per move of the cloak
c = lambda n, off: round(sh[n-1]["t0"] + off, 3)
keys = {"1": [c(1, .34)], "4": [c(4, .55)], "7": [c(7, 1.15)], "11": [c(11, .35)], "14": [c(14, .5)], "19": [c(19, 1.5)], "20": [c(20, 1.35)], "21": [c(21, .3)], "28": [c(28, 2.05)]}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-aka-manto/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, keys=keys, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}" for q in sh))
