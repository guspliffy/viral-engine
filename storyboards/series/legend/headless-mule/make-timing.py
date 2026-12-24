#!/usr/bin/env python3
# Hide your teeth: timing (1x board clock; posted = 1x / 1.08). Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-headless-mule/vo and timing.json.
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/headless-mule/vo"; OUT = ROOT + "/out/legend-headless-mule/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L06": [0.42, 0.42], "L07": [0.45, 0.4], "L13": [0.4, 0.55], "L14": [0.55], "L18": [0.5], "L21": [0.6], "L27": [0.75], "L22": [0.5], "L23": [0.4], "L25": [0.75], "L10": [0.4], "L11": [0.3]}
# shot: (view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, "start" | ("word", line, n, d) | ("after", line, s) | ("line", line, s) | seconds)])
S = [
 (1, "BED", "lamp", 2.8, .3, [("L01", .1), ("L02", .1)], [("A", 0), ("B", ("line", "L02", -.06))]), (2, "PALM", "lamp", 4.0, .4, [("L03", .15)], [("A", 0), ("B", ("word", "L03", 5, -.1))]),
 (3, "LOW", "fire", 3.4, .35, [("L04", .4)], [("A", 0), ("B", ("word", "L04", 7, -.1))]), (4, "COIN", "fire", 3.8, .5, [("L05", .25)], [("A", 0), ("B", ("word", "L05", 10, -.15))]),
 (5, "PARTS", "fire", 1.9, .3, [("L06", .05)], [("A", 0), ("B", ("word", "L06", 1, -.08)), ("C", ("word", "L06", 2, -.08))]), (6, "CHEEK", "fire", 4.4, 0, []),
 (7, "LONG", "night", 3.8, .4, [("L07", .35)]), (8, "WELL", "morning", 3.2, .55, [("L08", .15)]), (9, "WELLNEAR", "morning", 3.4, .4, [("L09", .15)]),
 (10, "FACE10", "morning", 3.2, .5, [("L10", .45)], [("A", 0), ("B", 1.35), ("C", 2.1)]), (11, "WALL", "sunset", 5.0, .35, [("L11", .1), ("L12", .35)]), (12, "NEAR", "sunset", 4.2, .45, [("L13", .2)]),
 (13, "HUSH", "sunset", 3.2, .5, [("L14", .35)]), (14, "CANE", "sunset", 2.2, 0, []), (15, "VILLAGE", "night", 3.2, .5, [("L15", .25)]), (16, "FRONT", "night", 2.6, .9, [("L16", .5)], [("A", 0), ("B", 1.35)]),
 (17, "PASS", "fire", 2.4, 0, []), (18, "SMILE", "night", 4.4, 1.35, [("L17", .7)]), (19, "SHOULDER", "night", 2.7, 0, []),
 (20, "GRIP", "fire", 4.2, 1.1, [("L18", .75)], [("A", 0), ("B", 1.15), ("C", ("word", "L18", 5, -.08))]), (21, "TEAR", "fire", 2.2, 0, []), (22, "DAWN", "dawn", 4.0, 1.1, [("L19", .5)]),
 (23, "PORCH", "gold", 5.4, .8, [("L20", .2), ("L21", .3)], [("A", 0), ("B", ("word", "L21", 4, -.15))]), (24, "FENCE", "gold", 5.8, 2.1, [("L22", .2)], [("A", 0), ("B", ("word", "L22", 7, -.12))]),
 (25, "BED2", "lamp", 4.6, .5, [("L23", .1), ("L24", .3)]), (26, "KITCHEN", "dusk", 6.0, 1.0, [("L25", 2.5)], [("A", 0), ("B", 1.5), ("C", ("word", "L25", 9, -.05))]),
 (27, "STEP", "dusk", 4.4, 0, [("L26", .5)], [("A", 0), ("B", 1.7), ("C", 3.2)]), (28, "LOW", "fire", 3.2, 0, []), (29, "CHEEK", "fire", 3.6, 0, []), (30, "LONG", "night", 2.6, 0, []),
 (31, "OPEN", "night", 2.8, .5, [("L27", .1)], [("A", 0), ("B", ("word", "L27", 4, -.25))]), (32, "KNEEL", "night", 2.1, 0, [])]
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
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-headless-mule/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}" for q in sh))
