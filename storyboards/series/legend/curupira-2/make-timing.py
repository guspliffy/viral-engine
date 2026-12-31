#!/usr/bin/env python3
# The Curupira 2: timing (1x board clock; posted = 1x / 1.08), from The Satori's. Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-c2/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/curupira-redo/vo"; OUT = ROOT + "/out/legend-c2/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L01": [.28], "L02": [.4], "L03": [.3], "L05": [.3, .4], "L08": [.35], "L10": [.4], "L14": [.4], "L15": [.4], "L18": [.42, .45], "L22": [.2], "L24": [.25], "L26": [.35], "L28": [.4], "L29": [.4, .4, .45]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("line", line, d) | ("after", line, s))])
S = [
 (1, "WIN", "room", 2.7, .25, [("L01", .1)], [("A", 0), ("B", ("word", "L01", 3, -.08))]),
 (2, "WIN", "room", 2.8, .3, [("L02", .3)], [("A", 0), ("B", ("word", "L02", 2, -.1))]),
 (3, "SHUTTER", "room", 3.2, .3, [("L03", .35)], [("A", 0), ("B", ("word", "L03", 4, -.4))]),
 (4, "WIN", "room", 2.6, .3, [("L04", .3)], [("A", 0), ("B", ("word", "L04", 5, .0))]),
 (5, "WIN", "room", 5.0, .45, [("L05", .15)], [("A", 0), ("B", ("word", "L05", 3, -.1)), ("C", ("word", "L05", 9, -.15)), ("D", ("word", "L05", 13, -.05))]),
 (6, "WIN", "room", 2.1, .2, [("L06", .5)], [("A", 0)]),
 (7, "SHUTTER", "room", 2.4, .45, [("L07", .35)], [("A", 0), ("B", ("word", "L07", 5, -.2))]),
 (8, "WIN", "room", 4.0, .35, [("L08", .3)], [("A", 0), ("B", ("word", "L08", 4, -.12)), ("C", ("word", "L08", 10, .1))]),
 (9, "TABLE", "room", 2.9, .55, [("L09", .75)], [("A", 0), ("B", ("word", "L09", 5, -.35))]),
 (10, "LOW", "room", 2.0, 0, [], [("A", 0), ("B", .9)]),
 (11, "FLOOR", "room", 3.6, .45, [("L10", .45)], [("A", 0), ("B", ("word", "L10", 5, .1))]),
 (12, "FACE", "room", 2.1, .5, [("L11", .45)], [("A", 0)]),
 (13, "DOOR", "room", 2.1, .4, [("L12", .45)], [("A", 0), ("B", ("word", "L12", 1, .05))]),
 (14, "DOOR", "room", 2.9, .95, [("L13", .3)], [("A", 0), ("B", ("word", "L13", 4, -.12))]),
 (15, "WALL", "room", 3.0, .35, [("L14", .35)], [("A", 0), ("B", ("word", "L14", 2, -.12))]),
 (16, "WALL", "room", 5.2, .85, [("L15", .2)], [("A", 0), ("B", ("word", "L15", 7, -.15)), ("C", ("word", "L15", 11, .1))]),
 (17, "TABLE", "room", 2.0, .45, [("L16", .3)], [("A", 0)]),
 (18, "DOOR", "room", 2.1, .8, [("L17", .4)], [("A", 0), ("B", ("after", "L17", .1))]),
 (19, "KNOTS", "room", 3.9, .55, [("L18", .1)], [("A", 0), ("B", ("word", "L18", 4, -.12)), ("C", ("word", "L18", 6, -.12))]),
 (20, "LOW", "room", 2.8, 0, [], [("A", 0), ("B", 1.3)]),
 (21, "FACE", "room", 2.1, .35, [("L19", .35)], [("A", 0)]),
 (22, "DOOR", "room", 2.0, .4, [("L20", .3)], [("A", 0)]),
 (23, "KNOTS", "room", 2.0, .9, [("L21", .3)], [("A", 0)]),
 (24, "YARD", "night", 3.1, .5, [("L22", .5)], [("A", 0), ("B", ("word", "L22", 2, -.1))]),
 (25, "YARD", "night", 2.2, .45, [("L23", .5)], [("A", 0)]),
 (26, "GATE", "night", 3.0, .7, [("L24", .35)], [("A", 0), ("B", ("after", "L24", -.05))]),
 (27, "DOORWAY", "night", 3.5, .7, [("L25", 1.75)], [("A", 0), ("B", ("line", "L25", -.1))]),
 (28, "GATE", "night", 3.8, .7, [("L26", 1.15)], [("A", 0), ("B", ("word", "L26", 4, .1))]),
 (29, "GATE", "night", 2.9, .3, [("L27", .2)], [("A", 0), ("B", ("after", "L27", -.35))]),
 (30, "GATE", "night", 4.0, .95, [("L28", .55)], [("A", 0), ("B", ("word", "L28", 4, -.2))]),
 (31, "LAST", "night", 8.2, 1.9, [("L29", .15)], [("A", 0), ("B", ("word", "L29", 6, -.15)), ("C", ("word", "L29", 10, -.15)), ("D", ("word", "L29", 14, -.2))])]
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
cues = dict(turn1=A(1), lean2=A(2) + .1, cover2=A(2) + .45, feet3=wd("L03", 6), pull3=wd("L03", 6) - .15, shut4=A(4) + .75, toes5=wd("L05", 11), slip6=A(6) + .1, pull6=A(6) + .55, close7=A(7) + .3, hand8=wd("L08", 9) - .1, stop9=wd("L09", 0), drop10=A(10) + .45, land10=fr(10, "B") + .3, crack12=vo("L11") + .05, knees13=fr(13, "B"), reach14=fr(14, "B") - .1, cup14=fr(14, "B") + .35, stop14=fr(14, "B") + .75, wall15=A(15) + .15, find16=A(16) + .75, see16=fr(16, "B") + .35, lay17=wd("L16", 2), knot18=fr(18, "B") + .35,
  knots19=[fr(19, "A") + .35, fr(19, "A") + .85, fr(19, "B") + .35], drop20=A(20) + .35, feet20=fr(20, "B") + .3, tick21=[A(21) + .3, A(21) + 1.1, A(21) + 1.8], bolt22=A(22) + .5, three23=A(23) + .25, dark23=vo("L21") + .1, open24=A(24), kneel24=A(24) + .9, stop25=A(25) + .2, hand26=A(26) + .5, vine27=A(27) + .35, step27=A(27) + .75, grab27=vo("L25") - .1, fingers28=[A(28) + .15 + i * .16 for i in range(5)], pull28=fr(28, "B") + .1, light29=A(29) + .1, hat30=A(30) + .1, nod30=fr(30, "B") + .45, hat31=wd("L29", 9), shirt31=wd("L29", 13), look31=wd("L29", 19) - .05)
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-c2/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
