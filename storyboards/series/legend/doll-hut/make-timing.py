#!/usr/bin/env python3
# The doll in the hut: timing (1x board clock; posted = 1x / 1.08). Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-doll-in-the-hut/vo and timing.json.
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/doll-in-the-hut/vo"; OUT = ROOT + "/out/legend-doll-hut/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L01": [0.62], "L03": [0.5], "L06": [0.5, 0.42], "L16": [0.55], "L17": [0.6], "L18": [0.6], "L26": [0.62]}
# shot: (view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, "start" | ("word", line, n, d) | ("after", line, s) | ("line", line, s) | seconds)])
S = [
 (1, "TABLE", "lamp", 2.6, .35, [("L01", .1)]), (2, "BOY", "lamp", 1.45, 0, []), (3, "SPOON", "lamp", 1.7, 0, []), (4, "BOWL", "lamp", 2.35, .25, [("L02", 1.35)]),
 (5, "FACE", "lamp", 3.9, .3, [("L03", .12)], [("A", 0), ("B", ("word", "L03", 8, -.1))]), (6, "NECK", "lamp", 2.4, .3, [("L04", .1)]),
 (7, "BREAD", "lamp", 4.0, 2.7, [("L05", .3)], [("A", 0), ("B", ("after", "L05", 1.25))]), (8, "NIGHT", "moon", 5.2, .35, [("L06", .15)], [("A", 0), ("B", ("word", "L06", 5, -.12))]),
 (9, "TEAR", "moon", 2.2, .45, [("L07", .1)]), (10, "BOARDS", "moon", 3.2, 0, [], [("A", 0), ("B", 1.0)]), (11, "TABLE", "lamp", 3.2, .3, [("L08", 2.2)]), (12, "SEW", "moon", 2.9, .55, [("L09", .2)]),
 (13, "GORGE", "moon", 3.2, 1.0, [("L10", .1)]), (14, "BEAMS", "moon", 4.4, .5, [("L11", 2.45)], [("A", 0), ("B", 1.15)]), (15, "HEARTH", "fire", 3.0, .9, [("L12", .2)]),
 (16, "TABLE", "lamp", 4.1, 1.9, [("L13", .2)]), (17, "BACKS", "lamp", 2.1, 0, []), (18, "FREEZE", "ember", 2.0, 0, []), (19, "HEARTH", "ember", 3.9, .35, [("L14", 1.5)]),
 (20, "TABLE", "ember", 2.6, .45, [("L15", .85)]), (21, "MOUTH", "ember", 5.6, .8, [("L16", .15)], [("A", 0), ("B", ("after", "L16", -.35))]), (22, "GIFT", "ember", 4.3, .6, [("L17", .35)]),
 (23, "RUNG", "dawn", 2.1, 0, []), (24, "DOOR", "dawn", 5.2, .7, [("L18", .1)], [("A", 0), ("B", ("word", "L18", 11, -.1))]), (25, "RISE", "dawn", 3.0, .35, [("L19", 1.35)]),
 (26, "PUSH", "dawn", 3.0, .3, [("L20", .35), ("L21", .15)]), (27, "OVER", "dawn", 4.2, 0, [], [("A", 0), ("B", 1.5), ("C", 2.75)]), (28, "OPEN", "dawn", 2.9, 1.35, [("L22", .35)]),
 (29, "SHUT", "dawn", 2.9, .8, [("L23", 1.0)]), (30, "PATH", "sun", 4.6, .5, [("L24", .35), ("L25", .35)]), (31, "PATH2", "sun", 2.5, 0, []), (32, "TABLE", "lamp", 3.4, .55, [("L26", .15)]), (33, "EYES", "lamp", 1.9, 0, [])]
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
    if i == "L03": k = [w[0] for w in raw].index("Toon"); raw[k:k+2] = [["Tuntschi.", raw[k][1], raw[k+1][2]]]   # said "Toon Chi", shown "Tuntschi"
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
# HER KNOCKS: three, always the same rhythm (0.42 s apart = the three beats of the waltz); the last shot only two, then the cut before the third
B = .42; k3 = lambda n, off, c=3: [round(sh[n-1]["t0"] + off + i*B, 3) for i in range(c)]
knocks = {"4": k3(4, .3), "11": k3(11, .25), "14": k3(14, 1.25), "18": k3(18, .3), "25": k3(25, .15), "31": k3(31, .75), "33": k3(33, .95, 2), "16": k3(16, 2.35, 1)}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-doll-in-the-hut/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, knocks=knocks, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}" for q in sh))
