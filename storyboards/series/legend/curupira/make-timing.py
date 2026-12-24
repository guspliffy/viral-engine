#!/usr/bin/env python3
# The footprints: timing (1x board clock; posted = 1x / 1.08). Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-curupira/vo and timing.json.
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/curupira/vo"; OUT = ROOT + "/out/legend-curupira/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L02": [0.4], "L05": [0.5], "L06": [0.4], "L08": [0.45], "L09": [0.45], "L12": [0.42, 0.5], "L13": [0.45, 0.5], "L15": [0.7], "L16": [0.45], "L17": [0.5], "L21": [0.5], "L22": [0.6], "L24": [0.55]}
# shot: (view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, "start" | ("word", line, n, d) | ("after", line, s) | ("line", line, s) | seconds)])
S = [
 (1, "ROOTS", "night", 2.6, .26, [("L01", .1)]), (2, "PRINTLOW", "night", 2.7, .4, [("L02", .2)], [("A", 0), ("B", ("word", "L02", 2, -.08))]), (3, "TREEDAY", "day", 2.9, .5, [("L03", .1)], [("A", 0), ("B", ("word", "L03", 6, -.05))]),
 (4, "TREEDAY", "day", 4.2, .5, [("L04", .15), ("L05", .6)], [("A", 0), ("B", ("line", "L05", -.4))]), (5, "CLEAR", "day", 2.4, .8, [("L06", .1)]),
 (6, "YARD", "eve", 5.0, .5, [("L07", .45), ("L08", 1.35)], [("A", 0), ("B", ("line", "L08", -.45))]),
 (7, "CLEAR", "day", 3.8, 1.25, [("L09", .1)], [("A", 0), ("B", ("word", "L09", 3, -.1)), ("C", ("word", "L09", 6, -.05))]), (8, "FENCE", "eve", 3.7, 1.15, [("L10", .7)]),
 (9, "GIANT", "night", 4.3, 2.25, [("L11", .3)]), (10, "ABOVE", "night", 5.2, .5, [("L12", .15)]), (11, "ROOTS", "night", 3.8, .45, [("L13", .15)]),
 (12, "FACE", "night", 2.75, 0, [], [("A", 0), ("B", .45), ("C", 1.25)]), (13, "FALL", "night", 3.7, 1.45, [("L14", .1)], [("A", 0), ("B", ("after", "L14", .4))]),
 (14, "EYES", "night", 3.6, 1.5, [("L15", .8)]), (15, "SEARCH", "night", 5.6, .7, [("L16", .2), ("L17", .4)], [("A", 0), ("B", ("word", "L17", 3, -.1))]),
 (16, "TOES", "night", 2.8, .4, [("L18", .15)]), (17, "YARD", "rain", 3.6, 1.2, [("L19", .9)]), (18, "BED", "room", 3.6, 1.1, [("L20", 1.0)]),
 (19, "TREES", "rain", 4.6, .6, [("L21", .1)], [("A", 0), ("B", ("word", "L21", 8, -.1))]), (20, "SLEEP", "room", 4.2, 1.0, [("L22", 1.4)]),
 (21, "SHADOWS", "ember", 5.3, 0, [], [("A", 0), ("B", 1.9)]), (22, "MORNING", "morn", 2.8, .5, [("L23", .3)]), (23, "YARDTOP", "morn", 5.8, 1.6, [("L24", .3)]),
 (24, "TREES", "morn", 5.4, 1.5, [("L25", .3), ("L26", 1.1)])]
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
# THE BEATS the picture and the sound share (board time): shots of the gun, the whistle
V = lambda i: L[i]["voEnd"]; s0 = lambda n: sh[n-1]["t0"]; fr = lambda n, k: next(f[1] for f in sh[n-1]["framings"] if f[0] == k)
beats = {"5": [("bang", s0(5) + .55)], "7": [("bang", s0(7) + .12), ("bang", fr(7, "B") + .08), ("bang", fr(7, "B") + .33), ("bang", fr(7, "C") + .3), ("bang", fr(7, "C") + .62), ("bang", fr(7, "C") + .94)],
  "9": [("whistle", V("L11") + 1.2)], "13": [("bang", V("L14") + .28)]}
beats = {k: [[n, F(t)] for n, t in v] for k, v in beats.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-curupira/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, beats=beats, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}" for q in sh))
