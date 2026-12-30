#!/usr/bin/env python3
# Frau Trude: timing (1x board clock; posted = 1x / 1.08), from Hachishakusama's. Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-ft/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/frau-trude/vo"; OUT = ROOT + "/out/legend-ft/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("line", line, d) | ("after", line, s))])
S = [
 (1, "PALE", "gold", 2.1, .3, [("L01", .12)], [("A", 0)]),
 (2, "STAIRS", "gold", 3.4, .25, [("L02", .15)], [("A", 0), ("B", ("word", "L02", 7, -.15))]),
 (3, "DROP", "gold", 1.6, 0, [], [("A", 0)]),
 (4, "COAL", "gold", 2.5, .85, [("L03", .15)], [("A", 0), ("B", ("word", "L03", 2, -.1))]),
 (5, "HOWIN", "gold", 2.5, .25, [("L04", .35)], [("A", 0), ("B", ("word", "L04", 2, -.1))]),
 (6, "TOLD", "gold", 4.0, .2, [("L05", .15)], [("A", 0), ("B", ("word", "L05", 6, -.15))]),
 (7, "GREEN", "gold", 1.6, .35, [("L06", .3)], [("A", 0)]),
 (8, "HUNTER", "gold", 2.6, .8, [("L07", .5)], [("A", 0), ("B", ("after", "L07", -.15))]),
 (9, "ABOVE", "gold", 4.2, .3, [("L08", .1)], [("A", 0), ("B", ("word", "L08", 5, -.12))]),
 (10, "ONELEFT", "gold", 2.4, .65, [("L09", .35)], [("A", 0), ("B", ("after", "L09", -.1))]),
 (11, "SNOW", "snow", 4.4, .25, [("L10", .55), ("L11", .3)], [("A", 0), ("B", ("word", "L10", 3, -.12)), ("C", ("line", "L11", -.1))]),
 (12, "RED", "red", 3.4, .6, [("L12", .5)], [("A", 0), ("B", ("word", "L12", 3, -.15))]),
 (13, "HOME", "orange", 2.9, .95, [("L13", .3)], [("A", 0), ("B", ("after", "L13", -.05))]),
 (14, "DRIP", "orange", 4.8, .55, [("L14", .15), ("L15", .4)], [("A", 0), ("B", ("line", "L15", -.35)), ("C", ("word", "L15", 4, .05))]),
 (15, "PARENTS", "orange", 2.0, .35, [("L16", .2)], [("A", 0)]),
 (16, "FATHER", "orange", 4.0, .45, [("L17", .15)], [("A", 0), ("B", ("word", "L17", 4, -.12))]),
 (17, "NOBODY", "orange", 3.4, .45, [("L18", .15)], [("A", 0), ("B", ("word", "L18", 3, -.12))]),
 (18, "INTHERE", "orange", 2.4, .55, [("L19", .2)], [("A", 0), ("B", ("word", "L19", 4, -.1))]),
 (19, "FIREHEAD", "pane", 3.4, .55, [("L20", .3)], [("A", 0), ("B", ("word", "L20", 5, -.1))]),
 (20, "PLAY", "pane", 4.4, .4, [("L21", .15)], [("A", 0), ("B", ("word", "L21", 7, -.12)), ("C", ("word", "L21", 11, -.1))]),
 (21, "NOTHING", "pane", 1.7, .55, [("L22", .5)], [("A", 0)]),
 (22, "LASTGIRL", "pane", 4.4, .3, [("L23", .15)], [("A", 0), ("B", ("word", "L23", 3, -.1)), ("C", ("word", "L23", 6, -.12))]),
 (23, "FIREWOOD", "pane", 3.0, .75, [("L24", .1)], [("A", 0), ("B", ("after", "L24", -.1))]),
 (24, "BURNED", "ember", 5.0, .4, [("L25", .35)], [("A", 0), ("B", ("word", "L25", 4, -.15)), ("C", ("word", "L25", 8, -.12))]),
 (25, "FIST", "ember", 3.1, 0, [], [("A", 0), ("B", .85), ("C", 1.75)]),
 (26, "ONEMORE", "ember", 3.4, .35, [("L26", .3)], [("A", 0), ("B", ("word", "L26", 2, -.12))]),
 (27, "THREE", "ember", 2.1, .55, [("L27", .25)], [("A", 0)]),
 (28, "TALL", "ember", 3.8, .35, [("L28", .2)], [("A", 0), ("B", ("word", "L28", 3, -.12)), ("C", ("word", "L28", 5, -.12))]),
 (29, "WHO", "ember", 3.2, 1.75, [("L29", .3)], [("A", 0), ("B", ("after", "L29", .15))]),
 (30, "MADEUP", "ember", 3.2, .75, [("L30", .25)], [("A", 0), ("B", ("after", "L30", -.02))]),
 (31, "WAVE", "cold", 3.7, 0, [], [("A", 0), ("B", 1.0), ("C", 2.05)]),
 (32, "CANDLE", "cold", 3.4, .4, [("L31", .75)], [("A", 0), ("B", ("word", "L31", 5, .0))]),
 (33, "KIND", "cold", 3.4, .75, [("L32", .2)], [("A", 0), ("B", ("word", "L32", 5, -.15))]),
 (34, "PALEAGAIN", "cold", 3.4, 1.35, [("L33", .8)], [("A", 0)])]
F = lambda t: round(round(t * 30) / 30, 4)
lines = {l[0]: l for l in json.load(open(HERE + "/lines.json"))["lines"]}
def take(i):   # -> dur, voiced runs, words (all relative to the take's start)
    who, text = lines[i][1], lines[i][2]
    if not os.path.exists(f"{SRC}/{i}.wav"):
        ws, t, W = text.split(), 0.02, []
        for w in ws:
            d = .12 + .04 * len(w.strip(".,!?")); W.append([w, round(t, 3), round(t + d, 3)]); t += d + (.32 if w[-1] in ".?!" else .12 if w[-1] == "," else .02)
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
            orig = (seg[q+1][0] - p1) / 100; G = GAP.get(i, []); g = max(0.0, (G[q] if q < len(G) else min(orig, 0.35)) - 0.13); parts.append(np.zeros((int(g*r), ch))); t += int(g*r)/r
    y = np.concatenate(parts).astype(np.int16); o = wave.open(f"{OUT}/{i}.wav", "wb"); o.setnchannels(ch); o.setsampwidth(2); o.setframerate(r); o.writeframes(y.tobytes()); o.close()
    W = []
    raw = json.load(open(f"{SRC}/{i}.words.json"))
    for word, w0, w1 in raw:
        q = min(range(len(mp)), key=lambda z: 0 if mp[z][0] - .12 <= (w0+w1)/2 <= mp[z][1] + .1 else min(abs((w0+w1)/2 - mp[z][0]), abs((w0+w1)/2 - mp[z][1])))
        p0, p1, n = mp[q]; W.append([word, round(n + min(max(w0, p0), p1 - .1) - p0, 3), round(n + min(max(w1, p0 + .1), p1) - p0, 3)])
    txt = text.split()
    if len(W) == len(txt): W = [[a, w[1], w[2]] for a, w in zip(txt, W)]
    else:
        V = [[n, n + p1 - p0] for p0, p1, n in mp]; tot = sum(b - a for a, b in V); let = sum(len(w) + 1 for w in txt); c = 0; W = []
        def pos(q):
            q *= tot
            for a, b in V:
                if q <= b - a + 1e-9: return a + q
                q -= b - a
            return V[-1][1]
        for w in txt: s0 = pos(c / let + 1e-6); c += len(w) + 1; W.append([w, round(s0, 3), round(pos(c / let), 3)])
    json.dump(W, open(f"{OUT}/{i}.words.json", "w"))
    return round(len(y)/r, 3), [[round(n, 3), round(n + p1 - p0, 3)] for p0, p1, n in mp], W, False
L, sh, t0, draft = {}, [], 0.0, []
for s in S:
    n, view, mood, mn, tail, ls = s[:6]; t = t0
    for i, off in ls:
        d, voiced, W, dr = take(i); at = round(t + off, 3); draft += [i] if dr else []
        L[i] = dict(who=lines[i][1], text=lines[i][2], at=at, dur=d, voEnd=round(at + voiced[-1][1], 3), voiced=[[round(at+p, 3), round(at+q, 3)] for p, q in voiced], words=[[w, round(at+p, 3), round(at+q, 3)] for w, p, q in W]); t = L[i]["voEnd"]
    t1 = F(max(t0 + mn, L[tail[1]]["words"][tail[2]][1] + tail[3] if isinstance(tail, tuple) else t + tail if ls else 0)); q = dict(shot=n, t0=F(t0), t1=t1, mood=mood, view=view)
    if len(s) > 6:
        def at_(f):
            if not isinstance(f, tuple): return t0 + f
            if f[0] == "line": return L[f[1]]["at"] + f[2]
            if f[0] == "end": return L[f[1]]["words"][f[2]][2] + f[3]
            if f[0] == "after": return L[f[1]]["voEnd"] + f[2]
            return L[f[1]]["words"][min(f[2], len(L[f[1]]["words"]) - 1)][1] + f[3]
        st = [F(at_(f)) for _, f in s[6]]; q["framings"] = [[k, st[z], st[z+1] if z + 1 < len(st) else t1] for z, (k, _) in enumerate(s[6])]
    sh.append(q); t0 = t1
END = t0
T0 = {q["shot"]: q["t0"] for q in sh}; T1 = {q["shot"]: q["t1"] for q in sh}; f0 = lambda n, name: next(q[1] for s_ in sh if s_["shot"] == n for q in s_["framings"] if q[0] == name); wd = lambda i, n: L[i]["words"][n][1]; vo = lambda i: L[i]["voEnd"]
# CUES: one list for picture and sound (board seconds)
fr = f0; A = lambda n: T0[n]; we = lambda i, n: L[i]["words"][n][2]
cues = dict(open2=wd("L02", 9) + .12, drop3=A(3) + .42, drop14=fr(14, "B") + .35, drop25=fr(25, "B") + .4, key4=fr(4, "B") + .55, turn5=A(5) + .2, latch8=fr(8, "B") + .3, clap9=A(9) + 1.0, run10=fr(10, "B"), pull11=A(11) + .1, red12=A(12) + .1, hand12=A(12) + .55, bend12=fr(12, "B"), shut12=T1[12] - .3,
 knot13=fr(13, "B") + .45, step15=A(15) + .9, step17=fr(17, "B") + .25, touch20=fr(20, "C") + .2, break24=vo("L25") if False else A(24) + .25, bend24=fr(24, "C"), squeeze25=A(25) + .3, slap29=[fr(29, "B") + .3, fr(29, "B") + 1.05], slap30=[fr(30, "A") + .1, fr(30, "B") + .3], burst31=A(31) + .12, in31=fr(31, "C"),
 hand32=A(32) + .5, sink32=fr(32, "B"), out34=T1[34] - .5, mouth34=L["L33"]["at"] - .45)
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-ft/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
