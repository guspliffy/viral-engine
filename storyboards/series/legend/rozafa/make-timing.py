#!/usr/bin/env python3
# Rozafa: timing (1x board clock; posted = 1x / 1.08), from The Fox Sister's. Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-roz/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/rozafa/vo"; OUT = ROOT + "/out/legend-roz/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L06": [0.15, 0.32], "L08": [0.15, 0.4], "L27": [0.5], "L30": [0.42]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("line", line, d) | ("after", line, s))])
S = [
 (1, "BED", "night", 2.4, .3, [("L01", .08)], [("A", 0), ("B", ("word", "L01", 4, -.05))]),
 (2, "CHEEK", "night", 1.7, .35, [("L02", .15)], [("A", 0)]),
 (3, "FATHER", "night", 2.3, .3, [("L03", 1.75)], [("A", 0), ("B", .55), ("C", 1.7)]),
 (4, "CHAIR", "night", 3.2, .45, [("L04", .7)], [("A", 0), ("B", 1.4)]),
 (5, "ISAT", "night", 1.4, .4, [("L05", .3)], [("A", 0)]),
 (6, "SNAP", "night", 1.8, 0, [], [("A", 0), ("B", .95)]),
 (7, "CHALK", "dawn", 5.0, .35, [("L06", .15)], [("A", 0), ("B", ("word", "L06", 5, -.1)), ("C", ("word", "L06", 11, -.05))]),
 (8, "PROMISE", "dawn", 3.8, .4, [("L07", .25)], [("A", 0), ("B", ("word", "L07", 8, -.08))]),
 (9, "LOCK", "dusk", 5.2, .35, [("L08", .2)], [("A", 0), ("C", ("word", "L08", 8, -.15))]),
 (10, "AGAIN", "deep", 2.7, .35, [("L09", .35), ("L10", .55)], [("A", 0), ("B", ("line", "L10", -.35))]),
 (11, "EAR", "deep", 2.6, .85, [("L11", .7)], [("A", 0), ("B", ("after", "L11", .08))]),
 (12, "ME", "deep", 1.4, .45, [("L12", .5)], [("A", 0)]),
 (13, "HOLDIT", "deep", 2.4, .6, [("L13", .2)], [("A", 0)]),
 (14, "NOAIR", "deep", 2.3, .75, [("L14", .35)], [("A", 0)]),
 (15, "STRAIN", "deep", 5.0, 0, [], [("A", 0), ("B", 2.1), ("C", 3.3)]),
 (16, "COUGH", "deep", 2.7, 0, [], [("A", 0), ("B", 1.8)]),
 (17, "WIPE", "deep", 2.0, .4, [("L15", .4)], [("A", 0)]),
 (18, "BLIND", "deep", 2.2, .45, [("L16", .7)], [("A", 0)]),
 (19, "PLUG", "deep", 4.0, .4, [("L17", .2)], [("A", 0), ("B", ("word", "L17", 8, -.1))]),
 (20, "WHO", "deep", 3.8, 1.75, [("L18", .2), ("L19", .5)], [("A", 0), ("B", ("after", "L19", .02))]),
 (21, "SCRAPE", "milk", 7.0, .85, [("L20", .2)], [("A", 0), ("B", ("word", "L20", 3, -.1)), ("F", ("word", "L20", 9, -.12)), ("C", ("word", "L20", 12, -.08)), ("D", ("word", "L20", 20, -.1)), ("E", ("after", "L20", -.25))]),
 (22, "GRIP", "milk", 1.7, .4, [("L21", .7)], [("A", 0)]),
 (23, "SCREAM", "milk", 3.6, .1, [("L22", .15)], [("A", 0), ("B", ("word", "L22", 2, -.08)), ("C", ("word", "L22", 6, -.08))]),
 (24, "BASKET", "milk", 2.8, .25, [("L23", .1)], [("A", 0), ("B", ("word", "L23", 5, -.08))]),
 (25, "DIDNT", "milk", 3.6, 2.4, [("L24", .25)], [("A", 0), ("B", ("after", "L24", .1)), ("C", ("after", "L24", 1.0))]),
 (26, "HILL", "hill", 5.0, .9, [("L25", .25)], [("A", 0), ("B", ("word", "L25", 7, -.35))]),
 (27, "YOULET", "dusk", 2.6, .45, [("L26", 1.3)], [("A", 0), ("B", 1.2)]),
 (28, "KEPT", "dusk", 3.4, .55, [("L27", .3)], [("A", 0), ("B", ("word", "L27", 5, -.1))]),
 (29, "THUMB", "dusk", 2.6, .35, [("L28", 1.75)], [("A", 0), ("B", .85), ("C", 1.6)]),
 (30, "EYE", "dusk", 3.6, 1.0, [("L29", .5)], [("A", 0)]),
 (31, "REACH", "last", 4.0, 1.2, [("L30", .5)], [("A", 0), ("B", ("after", "L30", .0))]),
 (32, "OPEN", "last", 3.8, .5, [("L31", .8)], [("A", 0)]),
 (33, "ITSME", "last", 3.3, 1.95, [("L32", .45)], [("A", 0), ("B", ("after", "L32", .25)), ("C", ("after", "L32", 1.1))]),
 (34, "NO", "last", 3.0, 1.35, [("L33", .15)], [("A", 0), ("B", ("after", "L33", .0))]),
 (35, "THINKS", "last", 2.0, 0, [], [("A", 0)]),
 (36, "YES", "last", 3.0, 2.6, [("L34", .35)], [("A", 0)])]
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
            if f[0] == "after": return L[f[1]]["voEnd"] + f[2]
            return L[f[1]]["words"][min(f[2], len(L[f[1]]["words"]) - 1)][1] + f[3]
        st = [F(at_(f)) for _, f in s[6]]; q["framings"] = [[k, st[z], st[z+1] if z + 1 < len(st) else t1] for z, (k, _) in enumerate(s[6])]
    sh.append(q); t0 = t1
END = t0
T0 = {q["shot"]: q["t0"] for q in sh}; T1 = {q["shot"]: q["t1"] for q in sh}; f0 = lambda n, name: next(q[1] for s_ in sh if s_["shot"] == n for q in s_["framings"] if q[0] == name); wd = lambda i, n: L[i]["words"][n][1]; vo = lambda i: L[i]["voEnd"]
# CUES: one list for picture and sound (board seconds)
fr = f0; A = lambda n: T0[n]; we = lambda i, n: L[i]["words"][n][2]
cues = dict(no3=fr(3, "B") + .15, tick4=[round(A(4) + .12 + .19 * i, 3) for i in range(7)], sit4=fr(4, "B") + .25, up5=A(5), snap6=A(6) + .5, chalk7=[fr(7, "B") + .15, T1[7] - .2], thumb8=fr(8, "B"), shut9=we("L08", 7) + .08, wake9=fr(9, "C") + 1.75, breath10=[A(10), wd("L11", 0) - .55], ear11=wd("L11", 0) - .55, lay12=A(12), inhale13=vo("L13"), silence=[vo("L13") + .5, A(16)],
 strain15=[fr(15, "C"), T1[15]], cough16=[A(16) + .6, A(16) + 1.02, A(16) + 1.48], scratch19=[A(19), T1[19]], hide20=fr(20, "B") + .55, scrape21=[A(21), fr(21, "E")], rise21=fr(21, "D") + .3, grip22=A(22) + .12, fall23=[fr(23, "B"), fr(23, "C")], take24=A(24) + .55, stone25=fr(25, "B") + .1, run25=fr(25, "C"), wind26=[A(26), T1[26]], shout26=fr(26, "B") + .4, step27=A(27) + .75,
 shut28=wd("L27", 5) - .42, mortar30=A(30) + 1.0, tick31=[round(A(31) + .1 + .17 * i, 3) for i in range(30) if A(31) + .1 + .17 * i < vo("L30")], touch31=vo("L30") + .3, out32=A(32) + 1.9, tear33=fr(33, "B") + .1, close33=fr(33, "C") + .1, no34=vo("L33") - .1, stone36=vo("L34") + 1.35)
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-roz/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
