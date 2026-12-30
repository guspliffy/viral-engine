#!/usr/bin/env python3
# The Pied Piper of Hamelin: timing (1x board clock; posted = 1x / 1.08), from Snow White's. Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-ph/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/pied-piper-redo/real-legend/vo"; OUT = ROOT + "/out/legend-ph/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L01": [0.12], "L02": [0.3], "L03": [0.28], "L04": [0.3], "L05": [0.3, 0.3], "L08": [0.12], "L09": [0.25], "L10": [0.12], "L11": [0.35], "L12": [0.4], "L13": [0.32, 0.45], "L15": [0.45], "L16": [0.3], "L19": [0.15], "L21": [0.4], "L22": [0.4], "L23": [0.1], "L07": [0.22]}
W = lambda i, n, d=-.08: ("word", i, n, d)
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("line", line, d) | ("after", line, s))])
S = [
 (1, "HAND", "gold", 3.0, .22, [("L01", .22)], [("A", 0), ("B", W("L01", 4))]),
 (2, "PAPA", "gold", 4.0, .2, [("L02", .12)], [("A", 0), ("B", W("L02", 6))]),
 (3, "COMES", "gold", 5.0, .3, [("L03", .15)], [("A", 0), ("B", W("L03", 5)), ("C", W("L03", 9))]),
 (4, "ALONG", "gold", 5.0, .45, [("L04", .2)], [("A", 0), ("B", W("L04", 5)), ("C", W("L04", 8))]),
 (5, "BACK", "teal", 8.6, .4, [("L05", .75)], [("A", 0), ("B", .7), ("C", W("L05", 5)), ("D", W("L05", 12)), ("E", W("L05", 16))]),
 (6, "TABLE", "room", 5.2, .55, [("L06", .35), ("L07", .35)], [("A", 0), ("B", ("line", "L07", -.1)), ("C", W("L07", 2))]),
 (7, "PLEAD", "gold", 5.4, .4, [("L08", .1), ("L09", .25)], [("A", 0), ("B", ("line", "L09", -.1)), ("C", W("L09", 5))]),
 (8, "BOY", "gold", 3.4, .75, [("L10", .5)], [("A", 0), ("B", W("L10", 5))]),
 (9, "SMILE", "gold", 3.6, .55, [("L11", .7)], [("A", 0), ("B", W("L11", 4))]),
 (10, "RIBBON", "gold", 5.6, .6, [("L12", .75)], [("A", 0), ("B", W("L12", 2)), ("C", W("L12", 7))]),
 (11, "STREAM", "gold", 7.0, 1.15, [("L13", .1)], [("A", 0), ("B", W("L13", 3)), ("C", W("L13", 8)), ("D", W("L13", 11))]),
 (12, "OVER", "gold", 3.2, 1.0, [("L14", .8)], [("A", 0), ("B", ("after", "L14", .12))]),
 (13, "COUNT", "gold", 5.0, 1.35, [("L15", .15)], [("A", 0), ("B", W("L15", 2)), ("C", W("L15", 5, .1))]),
 (14, "FOLDS", "blue", 6.6, .9, [("L16", 1.0), ("L17", .5)], [("A", 0), ("B", ("line", "L16", -.12)), ("C", ("line", "L17", -.25))]),
 (15, "FINGER", "blue", 5.0, .35, [("L18", .2), ("L19", .35)], [("A", 0), ("B", ("line", "L19", -.15))]),
 (16, "COIN", "blue", 4.2, .75, [("L20", 1.15)], [("A", 0), ("B", W("L20", 3))]),
 (17, "SHUTS", "blue", 5.6, 1.15, [("L21", .2)], [("A", 0), ("B", W("L21", 8, -.1)), ("C", ("after", "L21", .12))]),
 (18, "HILL", "sun", 8.0, .5, [("L22", .2)], [("A", 0), ("B", W("L22", 7)), ("C", W("L22", 11, -.1)), ("D", W("L22", 13, .1))]),
 (19, "REACH", "warm", 4.0, .45, [("L23", 1.3)], [("A", 0), ("B", ("line", "L23", -.35))]),
 (20, "LATER", "warm", 5.6, 2.9, [("L24", 1.35)], [("A", 0), ("B", 1.0)])]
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
cues = dict(comes3=A(3), doors3=[fr(3, "B") + .1, fr(3, "B") + .55], bend4=[fr(4, "C") - .7, fr(4, "C") - .1, fr(4, "C") + .5], spring4=[fr(4, "C") + .9, fr(4, "C") + 1.05, fr(4, "C") + 1.2], eye5=A(5), rats5=fr(5, "B"), pay5=wd("L05", 18) + .02, eyeOut6=T1[6], close6=wd("L07", 2) + .15, hum8=A(8) + .1, hum9=A(9) + .3, tear10=A(10) + .32, hook10=fr(10, "B") + .75, taut10=wd("L12", 7) + .1, last11=wd("L13", 8), stop11=wd("L13", 12) + .05, stand12=A(12) + .1, shadow12=vo("L14") + .1, count13=[A(13) + .2 + .32 * i for i in range(5)], stop13=wd("L15", 5), crack13=vo("L15") + .35, folds14=[A(14) + .05, A(14) + .3, A(14) + .55], look14=wd("L17", 0), move15=wd("L18", 5) - .05, light15=L["L19"]["at"], white16=A(16) + .1, coin16=A(16) + .95, shut17=wd("L21", 9) + .05, slide17=wd("L21", 9) + .5, fall17=fr(17, "C"), in18=A(18), last18=fr(18, "B"), wake18=fr(18, "C") + .1, run18=fr(18, "D"), run19=A(19), arm19=fr(19, "B") + .1, turn20=L["L24"]["at"] - .3, bow20=vo("L24") + .2, END=END)
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-ph/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
