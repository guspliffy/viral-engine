#!/usr/bin/env python3
# The Fox Sister: timing (1x board clock; posted = 1x / 1.08), from Yuki-onna's. Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-fs/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/fox-sister/vo"; OUT = ROOT + "/out/legend-fs/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L06": [0.18, 0.22], "L08": [0.35], "L09": [0.2, 0.35], "L10": [0.38, 0.15, 0.2], "L11": [0.2, 0.4], "L14": [0.2, 0.42], "L15": [0.38], "L17": [0.35], "L24": [0.55], "L25": [0.5], "L27": [0.4]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("line", line, d) | ("after", line, s))])
S = [
 (1, "HUG", "lamp", 2.3, .4, [("L01", .1)], [("A", 0)]),
 (2, "SMILE", "lamp", 1.9, .4, [("L02", .2)], [("A", 0)]),
 (3, "BELL", "lamp", 4.0, 1.15, [("L03", .2)], [("A", 0), ("B", ("word", "L03", 5, -.05)), ("C", ("after", "L03", .05))]),
 (4, "TOLD", "snow", 3.6, .35, [("L04", .2)], [("A", 0), ("B", ("word", "L04", 7, -.05))]),
 (5, "LIES", "snow", 5.6, .75, [("L05", .15), ("L06", .3)], [("A", 0), ("B", ("line", "L06", -.12)), ("C", ("word", "L06", 7, -.1)), ("D", ("word", "L06", 12, -.12))]),
 (6, "WAVE", "snow", 2.7, 0, [], [("A", 0), ("B", 1.45)]),
 (7, "BARN", "barn", 5.0, 1.5, [("L07", .3)], [("A", 0), ("B", ("word", "L07", 4, -.05)), ("C", ("after", "L07", .1))]),
 (8, "SHH", "barn", 3.3, 0, [], [("A", 0), ("B", 1.7)]),
 (9, "SLEEVE", "flash", 6.0, 1.3, [("L08", .75)], [("A", 0), ("B", ("word", "L08", 3, -.1)), ("C", ("word", "L08", 7, -.05))]),
 (10, "COWLIE", "rose", 3.8, .5, [("L09", .55)], [("A", 0), ("B", ("word", "L09", 0, -.12)), ("C", ("word", "L09", 5, -.12))]),
 (11, "HELD", "rose", 5.6, 1.35, [("L10", .15)], [("A", 0), ("B", ("word", "L10", 5, -.05)), ("C", ("word", "L10", 9, -.05)), ("D", ("word", "L10", 11, -.05)), ("E", ("after", "L10", .1))]),
 (12, "ROPES", "dusk", 5.2, .6, [("L11", .35)], [("A", 0), ("B", ("word", "L11", 9, -.08)), ("C", ("word", "L11", 13, -.05))]),
 (13, "MOTHER", "warm", 4.4, 1.9, [("L12", .75)], [("A", 0), ("B", ("word", "L12", 3, -.05))]),
 (14, "PIN", "ink", 3.8, .6, [("L13", 2.7)], [("A", 0), ("B", 1.75)]),
 (15, "HATE", "last", 7.0, 1.0, [("L14", .65), ("L28", .35), ("L29", .7)], [("A", 0), ("B", ("word", "L14", 6, -.08)), ("C", ("line", "L28", -.18)), ("D", ("line", "L29", -.45))]),
 (16, "OUTSIDE", "snow", 5.0, .8, [("L15", .4)], [("A", 0), ("B", ("word", "L15", 7, -.08))]),
 (17, "RUN", "last", 5.4, .55, [("L16", .2), ("L17", .45)], [("A", 0), ("B", ("line", "L17", -.25)), ("C", ("word", "L17", 7, -.08))]),
 (18, "DOOR", "last", 5.0, .95, [("L18", .2), ("L19", 2.6)], [("A", 0), ("B", ("after", "L18", .25)), ("C", ("after", "L18", 1.1)), ("D", ("line", "L19", -.2))]),
 (19, "BOWLS", "day", 4.4, 1.7, [("L20", .3)], [("A", 0), ("B", ("after", "L20", .1))]),
 (20, "PRACTISE", "day", 3.9, .85, [("L21", .3)], [("A", 0), ("B", ("word", "L21", 3, -.05))]),
 (21, "HUG", "end1", 4.6, .75, [("L22", 1.0), ("L23", 1.0)], [("A", 0), ("B", ("after", "L22", .3))]),
 (22, "CAGE", "end2", 5.4, .85, [("L24", .8)], [("A", 0), ("B", ("word", "L24", 4, .1)), ("C", ("after", "L24", -.1))]),
 (23, "ONLYSIX", "flash2", 5.2, 1.0, [("L25", .7)], [("A", 0), ("B", ("word", "L25", 2, .2)), ("C", ("word", "L25", 3, -.1))]),
 (24, "OPEN", "end3", 4.0, .95, [("L27", .45)], [("A", 0), ("B", ("word", "L27", 1, -.05)), ("C", ("word", "L27", 4, -.05))]),
 (25, "STOPS", "end3", 1.7, 0, [], [("A", 0)]),
 (26, "HEARD", "end3", 2.0, .36, [("L26", 1.3)], [("A", 0)])]   # no black at the end: the film stops on its last picture (Jonny, 29 Dec 2026)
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
fr = f0; A = lambda n: T0[n]
cues = dict(shut1=1.04, peek1=1.78, ears4=wd("L04", 9) + .017, lick4=vo("L04") - .06, lay3=A(3) + .5, clonk3=A(3) + .75, close3=[round(fr(3, "B") + .15 + .28 * i, 3) for i in range(4)], gulp3=fr(3, "C") + .45, cry5=[A(5), fr(5, "B")], shove5=fr(5, "C") + .35, fall5=fr(5, "D") + .3, gate6=[fr(6, "B") + .5, T1[6] - .05], wave6=A(6) + .25,
 lick7=[round(fr(7, "B") + .2 + .55 * i, 3) for i in range(3)], rise7=[fr(7, "B") + .4, fr(7, "C") + .9], bend7=fr(7, "C") + .5, stop8=A(8), turn8=[A(8) + .55, A(8) + 1.25], shh8=fr(8, "B") + .45, thunder9=A(9), run9=A(9) + .2, crawl9=fr(9, "B"), stroke9=fr(9, "C") + 1.3,
 hug11=fr(11, "B") + .15, tears11=fr(11, "C"), sees11=fr(11, "E") + .3, growl12=fr(12, "B") + .25, turn12=[fr(12, "C") + .35, fr(12, "C") + 1.1], hum13=[A(13), T1[13]], ear13=fr(13, "B") + .35, stop14=A(14), feet14=[round(A(14) + .35 + .42 * i, 3) for i in range(4)], pin14=fr(14, "B") + .3, close14=[round(fr(14, "B") + .75 + .2 * i, 3) for i in range(4)],
 grab15=A(15) + .1, push15=fr(15, "C") + .05, walk16=fr(16, "B"), hand17=fr(17, "C") + .2, ears18=fr(18, "C") + .7, bowl19=[A(19) + .35, A(19) + 1.15], pipe19=fr(19, "B") + .7, skip20=[round(fr(20, "B") + .1 + .5 * i, 3) for i in range(12) if fr(20, "B") + .1 + .5 * i < T1[20]], tails21=[A(21) + .6, T1[21]],
 cage22=[fr(22, "B") + .1, fr(22, "B") + 2.4], thunder23=A(23), letgo23=A(23) + .15, sob23=[fr(23, "C") + .1, T1[25] - .75], fight24=A(24) + .2, open24=[fr(24, "C") - .1, fr(24, "C") + .55], heart24=T1[24] - .5, stop25=T1[25] - .75, eye26=L["L26"]["at"] - .25)
B0 = 60 / 72   # his heart: 72 a minute in 1 (scared), 58 and even in 21-22
cues["heart1"] = [round(.02 + 60 / 104 * i, 3) for i in range(20) if .02 + 60 / 104 * i < T1[2]]
cues["heart22"] = [round(A(21) + 60 / 58 * i, 3) for i in range(20) if A(21) + 60 / 58 * i < T1[22] - .1]
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-fs/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, black=END, cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
