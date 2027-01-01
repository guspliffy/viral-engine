#!/usr/bin/env python3
# The Waterman: timing (1x board clock; posted = 1x / 1.08), from Rumpelstiltskin's. Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-wm/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/waterman/vo"; OUT = ROOT + "/out/legend-wm/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L07": [.3, .5], "L14": [.35, .3, .3], "L17": [.4], "L18": [.45], "L19": [.4, .25], "L20": [.45], "L11": [.4], "L16": [.4], "L08": [.35], "L23": [.25], "L26": [.5]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("line", line, d) | ("after", line, s))])
S = [
 (1, "SLEEPING", "room", 1.0, ("w", "L02", 2, -.06), [("L01", .06), ("L02", .1)], [("A", 0)]),
 (2, "BOY", "room", .97, 0, [], [("A", 0)]),
 (3, "KNOCK", "room", 1.6, .1, [("L03", .68)], [("A", 0)]),
 (4, "CHEEK", "room", 1.37, .12, [("L04", .13)], [("A", 0)]),
 (5, "WINDOW", "room", 1.0, 0, [], [("A", 0)]),
 (6, "UNDER", "room", 2.3, .6, [("L05", .1)], [("A", 0), ("B", 1.1)]),
 (7, "WHICH", "room", 1.3, .35, [("L06", .32)], [("A", 0)]),
 (8, "HOST", "room", 3.4, .5, [("L07", .1)], [("A", 0), ("B", ("word", "L07", 7, -.12))]),
 (9, "RUN", "room", 4.6, .3, [("L08", .2)], [("A", 0), ("B", ("word", "L08", 4, -.1)), ("C", ("word", "L08", 11, -.12))]),
 (10, "WHITE", "room", 2.2, .2, [("L09", 1.05)], [("A", 0), ("B", ("line", "L09", -.12))]),
 (11, "FINISHED", "room", 1.9, .55, [("L10", .3)], [("A", 0)]),
 (12, "BELOW", "below", 5.0, .45, [("L11", .25)], [("A", 0), ("B", ("word", "L11", 9, -.12))]),
 (13, "REDONE", "room", 2.3, .35, [("L12", .6)], [("A", 0)]),
 (14, "BOTH", "room", 1.6, 0, [], [("A", 0)]),
 (15, "ROW", "room", 2.0, 0, [], [("A", 0)]),
 (16, "ALLRED", "room", 2.4, .75, [("L13", .3)], [("A", 0), ("B", ("after", "L13", .05))]),
 (17, "CODE", "room", 4.2, .25, [("L14", .25)], [("A", 0), ("B", ("word", "L14", 1, -.12)), ("C", ("word", "L14", 8, -.1))]),
 (18, "AREYOU", "room", 1.4, .5, [("L15", .25)], [("A", 0)]),
 (19, "YES", "room", 1.5, 0, [], [("A", 0)]),
 (20, "REACH", "room", 1.15, 0, [], [("A", 0)]),
 (21, "ALLJUMP", "room", 2.6, 0, [], [("A", 0), ("B", 1.15)]),
 (22, "CAT", "room", 4.2, .4, [("L16", .25)], [("A", 0), ("B", ("word", "L16", 6, -.12))]),
 (23, "BLUELINE", "room", 2.3, 0, [], [("A", 0)]),
 (24, "CHOOSE", "room", 3.0, .95, [("L17", .15)], [("A", 0), ("B", ("word", "L17", 3, -.12))]),
 (25, "WANT", "heart", 2.6, .35, [("L18", .3)], [("A", 0)]),
 (26, "THEYALL", "heart", 1.6, 0, [], [("A", 0)]),
 (27, "ONE", "heart", 2.2, 0, [], [("A", 0)]),
 (28, "STOPS", "heart", 1.25, 0, [], [("A", 0)]),
 (29, "NO", "heart", 2.6, .4, [("L19", .55)], [("A", 0), ("B", ("word", "L19", 1, -.12))]),
 (30, "HEARD", "heart", 4.0, .65, [("L20", .25)], [("A", 0), ("B", ("word", "L20", 5, -.3))]),
 (31, "RIBBON", "heart", 2.1, 0, [], [("A", 0)]),
 (32, "SHAKES", "heart", 2.5, 0, [], [("A", 0)]),
 (33, "KISS", "heart", 3.0, 0, [], [("A", 0), ("B", 1.35)]),
 (34, "IFISTAY", "heart", 2.0, .45, [("L21", .55)], [("A", 0), ("B", .5)]),
 (35, "PULL", "bright", 2.0, .35, [("L22", .1)], [("A", 0), ("B", .75)]),
 (36, "NOTALL", "bright", 1.9, .15, [("L23", .05)], [("A", 0)]),
 (37, "LIGHTS", "bright", 3.9, 0, [], [("A", 0), ("B", 1.1), ("C", 2.15)]),
 (38, "STAYS", "after", 2.6, .6, [("L24", .9)], [("A", 0)]),
 (39, "OVERHER", "after", 2.3, 0, [], [("A", 0)]),
 (40, "JETTY", "jetty", 2.8, .45, [("L25", 1.75)], [("A", 0), ("B", 1.35)]),
 (41, "RISES", "jetty", 4.8, .45, [("L26", .25)], [("A", 0), ("B", ("word", "L26", 8, -.15))]),
 (42, "TEETH", "jetty", 2.6, .4, [("L27", 1.75)], [("A", 0), ("B", .8), ("C", 1.6)]),
 (43, "INCUP", "incup", 3.2, .75, [("L28", .3)], [("A", 0)]),
 (44, "LAST", "jetty", 3.6, 0, [], [("A", 0)])]
F = lambda t: round(round(t * 30) / 30, 4)
lines = {l[0]: l for l in (lambda d: d if isinstance(d, list) else d["lines"])(json.load(open(HERE + "/lines.json")))}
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
cues = dict(k3=[A(3) + .09, A(3) + .32], pour4=A(4) + .1, creak5=A(5) + .25, land6=A(6) + .5, push6=[fr(6, "B") + .05, fr(6, "B") + .55], jump7=A(7) + .08, rattle7=[A(7) + .05, A(7) + 1.2], arms8=A(8) + .15, brush10=A(10) + .5, sit10=A(10) + .1, hand12=fr(12, "B") + .15, tug12=wd("L11", 12) - .05, knees13=A(13) + .25, hold14=A(14), paint16=A(16) + .2, slide16=fr(16, "B") + .05,
 tap17=[wd("L14", 1) + .05, wd("L14", 1) + .3, wd("L14", 5) + .05], yes19=[A(19) + .45, A(19) + .7], grab20=A(20) + .1, next21=[A(21) + .1, A(21) + .33], third21=[A(21) + .55, A(21) + .78], all21=[fr(21, "B") + .1, fr(21, "B") + .36], stroke22=A(22) + .3, line23=A(23) + .15, blow24=vo("L17") + .15, trem24=vo("L17") + .5, all26=[A(26) + .25, A(26) + .52], one27=A(27) + 1.0, stop28=A(28) + .2, lay29=A(29) + .15, down30=fr(30, "B") + .35, up31=A(31) + .35,
 no32=[A(32) + .3, A(32) + 1.0, A(32) + 1.7], kiss33=A(33) + .35, head33=fr(33, "B") + .25, fist34=A(34) + .1, pull35=A(35) + .22, fly35=fr(35, "B"), jaw36=A(36) + .05, burst37=fr(37, "B") + .12, rise37=fr(37, "C"), take38=A(38) + .25, cup39=A(39) + .1, cough40=[A(40) + .35, A(40) + .8], rise41=A(41) + .4, lay41=fr(41, "B") + .2, creak42=A(42) + .55, eyes42=fr(42, "B"), fist43=vo("L28") - .55, one44=A(44) + .62)
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-wm/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
