#!/usr/bin/env python3
# The Pied Piper: timing (1x board clock; posted = 1x / 1.08), from Snow White's. Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-ph/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/pied-piper-redo/vo"; OUT = ROOT + "/out/legend-ph/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L03": [0.34, 0.34], "L05": [0.3], "L06": [0.34], "L15": [0.3, 0.5], "L16": [0.34, 0.34], "L19": [0.34], "L22": [0.4]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("line", line, d) | ("after", line, s))])
S = [
 (1, "BED", "moon", 3.6, .3, [("L01", .3)], [("A", 0), ("B", ("word", "L01", 4, -.06))]),
 (2, "SIDE", "moon", 3.2, .5, [("L02", .25)], [("A", 0), ("B", ("word", "L02", 3, -.1))]),
 (3, "HILL", "fog", 6.4, .75, [("L03", .15)], [("A", 0), ("C", ("word", "L03", 7, -.1)), ("B", ("line", "L03", 3.6))]),
 (4, "TABLE", "morn", 5.2, .35, [("L04", .5)], [("A", 0), ("B", ("word", "L04", 7, -.1))]),
 (5, "TOES", "morn", 1.9, 0, [], [("A", 0)]),
 (6, "DRAG", "morn", 4.8, .9, [("L05", .1)], [("A", 0)]),
 (7, "ROPE", "amber", 7.4, 1.5, [("L06", .15)], [("A", 0), ("B", ("word", "L06", 10, -.1))]),
 (8, "WINDOW", "teal", 4.6, 1.5, [("L07", .1)], [("A", 0)]),
 (9, "PAY", "teal", 5.6, 1.2, [("L08", .1), ("L09", 1.0)], [("A", 0), ("B", ("after", "L08", .25))]),
 (10, "PILLOW", "teal", 3.7, 0, [], [("A", 0)]),
 (11, "SCRUB", "gold", 5.2, .7, [("L10", 1.95), ("L11", .45)], [("A", 0)]),
 (12, "SLEEVES", "gold", 4.2, .5, [("L12", .75)], [("A", 0)]),
 (13, "TWO", "gold", 4.4, 1.1, [("L13", .4), ("L14", .7)], [("A", 0)]),
 (14, "RUN", "gold", 6.4, 1.0, [("L15", .35)], [("A", 0), ("B", ("word", "L15", 6, -.34))]),
 (15, "LIFT", "warm", 7.4, .7, [("L16", .1)], [("A", 0), ("B", ("word", "L16", 9, -.12))]),
 (16, "STILL", "warm", 4.6, .7, [("L17", 1.35)], [("A", 0)]),
 (17, "CHEEK", "warm", 3.2, .5, [("L18", .4)], [("A", 0)]),
 (18, "OVER", "street", 5.6, .8, [("L19", .35)], [("A", 0), ("B", ("word", "L19", 5, -.15))]),
 (19, "FACES", "street", 5.8, .8, [("L20", .5), ("L21", .6)], [("A", 0), ("B", ("line", "L21", -.12))]),
 (20, "ALL", "street", 7.8, 3.6, [("L22", .7)], [("A", 0)])]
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
cues = dict(shut3=fr(3, "B") + .1, down4=wd("L04", 10) - .1, tap5=[A(5) + .35, A(5) + .85, A(5) + 1.35], pull6=A(6) + .35, crash6=[A(6) + .9, A(6) + 1.35, A(6) + 1.9], catch6=T1[6] - 1.6, knot7=[A(7) + .5, A(7) + 1.3], wake7=fr(7, "B") + 1.6, bend8=[A(8) + .5, A(8) + 3.6], pay9=A(9) + .3, down9=fr(9, "B") + .5, nod9=vo("L09") + .15, lips10=A(10) + 1.7, stop11=L["L10"]["at"] - .05, touch11=L["L11"]["at"] + .2, grab12=A(12) + .55, up14=L["L15"]["at"] + .1, out14=wd("L15", 6) - .3, kneel14=vo("L15") + .1, run15=A(15), lift15=fr(15, "B") + .15, still16=[A(16), A(16) + 1.25], joy16=L["L17"]["at"], open18=A(18) + .9, face19=A(19) + .2, look20=vo("L22") + .15, sink20=vo("L22") + .55, END=END)
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-ph/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
