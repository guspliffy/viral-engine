#!/usr/bin/env python3
# The Year Walk (new story): timing (1x board clock; posted = 1x / 1.08), from the Satori's. Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-es/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/year-walk-redo/vo"; OUT = ROOT + "/out/legend-es/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L01": [.35], "L06": [.4, .2], "L07": [.3, .2, .3], "L08": [.35, .2], "L09": [.3, .4], "L11": [.35], "L13": [.35], "L14": [.2], "L15": [.35, .3], "L17": [.4], "L18": [.2], "L20": [.45], "L21": [.35], "L24": [.25, .5]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("line", line, d) | ("after", line, s))])
S = [
 (1, "SEAT", "church", 2.6, .15, [("L01", .06)], [("A", 0), ("B", ("word", "L01", 3, -.08))]),
 (2, "NOTMINE", "church", 1.9, .3, [("L02", .3)], [("A", 0)]),
 (3, "WHOSE", "church", 2.4, .35, [("L03", .22)], [("A", 0), ("B", ("after", "L03", -.35))]),
 (4, "NOBODYS", "church", 1.7, .5, [("L04", .2)], [("A", 0)]),
 (5, "LETTER_E", "church", 2.6, .15, [("L05", 1.05)], [("A", 0), ("B", ("word", "L05", 1, -.05))]),
 (6, "RULE", "church", 4.2, .3, [("L06", .15)], [("A", 0), ("B", ("word", "L06", 6, -.12)), ("C", ("word", "L06", 9, -.1))]),
 (7, "HOME", "church", 3.8, .3, [("L07", .25)], [("A", 0), ("B", ("word", "L07", 5, -.12))]),
 (8, "NEXTYEAR", "church", 3.4, .45, [("L08", .2)], [("A", 0), ("B", ("word", "L08", 2, -.12))]),
 (9, "NAMES", "church", 5.5, .25, [("L09", .1)], [("A", 0), ("B", ("word", "L09", 6, -.12)), ("C", ("word", "L09", 10, -.12)), ("D", ("word", "L09", 17, -.12))]),
 (10, "SURE", "church", 2.8, .2, [("L10", .1)], [("A", 0), ("B", ("word", "L10", 5, -.12))]),
 (11, "RUN", "shut", 5.0, 0, [], [("A", 0), ("B", .8), ("C", 3.0)]),
 (12, "BAKER", "shut", 2.7, .3, [("L11", .55)], [("A", 0), ("B", ("word", "L11", 1, -.12))]),
 (13, "WIFE", "shut", 2.2, .4, [("L12", .45)], [("A", 0)]),
 (14, "ANAME", "shut", 3.0, .3, [("L13", .2)], [("A", 0), ("B", ("word", "L13", 5, -.12))]),
 (15, "NILS", "shut", 2.7, .4, [("L14", .5)], [("A", 0), ("B", ("word", "L14", 3, -.12))]),
 (16, "TWICE", "shut", 3.6, .5, [("L15", .25)], [("A", 0), ("B", ("word", "L15", 5, -.12))]),
 (17, "NOBODYMISS", "press", 3.2, .35, [("L16", .45)], [("A", 0)]),
 (18, "MOUTHS", "press", 4.3, 0, [], [("A", 0), ("B", 2.0), ("C", 3.3)]),
 (19, "YOUTAKE", "still", 3.8, .85, [("L17", .4)], [("A", 0), ("B", ("word", "L17", 5, -.12)), ("C", ("after", "L17", -.05))]),
 (20, "NOTANAME", "still", 3.4, .95, [("L18", .3)], [("A", 0), ("B", ("after", "L18", .08))]),
 (21, "NEVERASKED", "still", 3.4, .45, [("L19", .25)], [("A", 0), ("B", ("word", "L19", 5, -.12))]),
 (22, "FINGERS", "still", 5.2, 0, [], [("A", 0), ("B", 2.1), ("C", 3.3)]),
 (23, "ALMA", "still", 3.9, .75, [("L20", .8)], [("A", 0), ("B", ("line", "L20", -.12)), ("C", ("after", "L20", .02))]),
 (24, "MOVEOVER", "still", 4.4, 1.0, [("L21", .2)], [("A", 0)]),
 (25, "WHOSITS", "still", 3.6, 1.3, [("L22", .4)], [("A", 0), ("B", ("after", "L22", .1))]),
 (26, "BOY", "door", 4.1, .3, [("L23", 3.0)], [("A", 0), ("B", 1.75), ("C", 2.6)]),
 (27, "HAND", "door", 3.3, 0, [], [("A", 0)]),
 (28, "KEPT", "door", 5.0, .75, [("L24", .5)], [("A", 0)])]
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
cues = dict(pat1=[A(1) + .16, A(1) + .72, wd("L01", 5) + .1], heads2=A(2) + .75, crack3=wd("L03", 1) + .1, grip3=fr(3, "B") + .3, press4=A(4) + .75, E5=A(5) + .12, lift5=A(5) + .7, tear6=wd("L06", 7), stroke7=A(7) + .35, neck7=fr(7, "B") + .2, nod8=wd("L08", 0) + .1, slide9=[A(9) + .4, A(9) + 1.4], finger10=fr(10, "B") + .3, rip11=A(11) + .32, shut11=[fr(11, "B") + .1 + .24 * i for i in range(6)], turn11=fr(11, "C") + .15, pat11=[fr(11, "C") + .4, fr(11, "C") + .85], L11=fr(11, "C") + 1.05, pat14=[A(14) + .5, A(14) + 1.0], see15=A(15) + .3, I16=fr(16, "B") + .35, lean17=A(17) + .1, open18=A(18) + .55, bite18=fr(18, "B") + .15, N18=fr(18, "C") + .15, point19=A(19) + .2, jerk19=fr(19, "C") + .12, tilt20=A(20) + .2, crack20=A(20) + .5, N20=fr(20, "B") + .22, look21=fr(21, "B") + .2, bend22=[A(22) + .75, fr(22, "C") + .5], N22=A(22) + .5, N22b=T1[22] - .1, read23=A(23) + .1, off23=fr(23, "C") + .15, splint23=fr(23, "C") + .3, slide24=[wd("L21", 2) - .1, wd("L21", 2) + 1.4], turn24=wd("L21", 2) + .7, pat25=[wd("L22", 4) - .1, wd("L22", 4) + .5], look25=fr(25, "B") + .12, open26=[A(26) + .1, A(26) + 1.35], lift26=fr(26, "C") + .1, hand27=A(27) + .1, scratch27=A(27) + 1.75, shut27=A(27) + 2.1, pat28=[wd("L24", 5) + .1, wd("L24", 7) + .1], ELIN28=wd("L24", 0) - .1, end28=vo("L24"))
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-es/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
