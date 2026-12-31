#!/usr/bin/env python3
# Unquiet Grave timing (1x board clock; posted = 1x / 1.08). Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-unquiet-grave/vo and timing.json.
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else ""+ROOT+"/out/ug/vo-src"; OUT = ROOT + "/out/legend-unquiet-grave/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L01": [0.3], "L03": [0.35], "L06": [0.3], "L08": [0.3, 0.2], "L09": [0.35], "L10": [0.35, 0.2], "L11": [0.25, 0.5, 0.25], "L13": [0.3], "L14": [0.3, 0.3], "L16": [0.45], "L19": [0.25, 0.2], "L20": [0.5, 0.5, 0.35], "L22": [0.35], "L23": [0.4], "L27": [0.4]}
# shot: (view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, "start" | ("word", line, n) | ("after", line, s) | seconds)])
S = [
 (1, "SIDE", "tender", 2.2, .12, [("L01", .1)]), (2, "TOP", "tender", 2.3, .15, [("L02", .05)]), (3, "TOP", "tender", 3.4, .3, [("L03", .1)], [("A", 0), ("B", 1.35)]),
 (4, "TWO", "tender", 1.9, .25, [("L04", .1), ("L05", .3)]), (5, "CUT", "tender", 4.4, .3, [("L06", .9)]), (6, "KISS", "tender", 4.6, .35, [("L07", .1), ("L08", .3)]), (7, "SINK", "tender", 3.0, .5, [("L09", .1)]),
 (8, "TOMFACE", "cold", 3.0, .75, [("L10", .25)], [("A", 0), ("B", ("after", "L10", -.35))]), (9, "KISS", "cold", 4.6, .9, [("L11", .1)], [("A", 0), ("B", ("word", "L11", 7, -.1))]), (10, "COAT", "cold", 1.9, .5, [("L12", .15)]),
 (11, "NELL", "cold", 1.9, .15, [("L13", .15)]), (12, "BEAMS", "cold", 2.7, 0, [], [("A", 0), ("B", 1.5)]), (13, "SLEEVE", "cold", 4.4, .7, [("L14", .15)]), (14, "GATE", "cold", 2.6, .7, [("L15", .15)]),
 (15, "CUT", "cold", 4.4, .7, [("L16", .35)], [("A", 0), ("B", ("word", "L16", 6, -.1))]), (16, "STONETOP", "cold", 2.3, 0, [], [("A", 0), ("B", .8)]), (17, "TOP", "cold", 3.0, .45, [("L17", .75)]),
 (18, "LOW", "cold", 3.8, 1.9, [("L18", .3)], [("A", 0), ("B", ("after", "L18", .15))]), (19, "DOOR", "lamp", 3.6, 1.1, [("L19", .3)], [("A", 0), ("B", ("after", "L19", .05))]),
 (20, "SUPPER", "lamp", 4.6, .4, [("L20", .3)], [("A", 0), ("B", ("word", "L20", 2, -.2)), ("C", ("word", "L20", 4, -.2))]), (21, "BEDTOP", "bed", 3.2, .6, [("L21", .15)]), (22, "BEDSIDE", "bed", 2.8, .2, [("L22", .15)]), (23, "BEDSIDE", "bed", 4.2, .35, [("L23", .5)]),
 (24, "BEDSIDE", "bed", 4.6, 1.7, [("L24", .1), ("L25", .55)], [("A", 0), ("B", ("after", "L24", .1)), ("C", ("after", "L25", .1))]), (25, "BEDTOP", "lantern", 2.7, .4, [("L26", .3)]),
 (26, "NELLFACE", "lantern", 3.6, 1.5, [("L27", .2)]), (27, "HANDS", "lantern", 1.7, 0, []), (28, "BEDTOP", "lantern", 4.2, 1.15, [("L28", .35), ("L29", .5)])]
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
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-unquiet-grave/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}" for q in sh))
