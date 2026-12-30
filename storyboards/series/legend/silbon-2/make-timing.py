#!/usr/bin/env python3
# El Silbón (new film): timing (1x board clock; posted = 1x / 1.08), from La Llorona's. Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-slb/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/silbon-redo/vo"; OUT = ROOT + "/out/legend-slb/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L01": [.12, .3], "L04": [.12, .3], "L07": [.85], "L09": [.3], "L11": [.12], "L12": [.4], "L14": [.12], "L15": [.3], "L18": [.6], "L19": [.12, .55], "L21": [.12, .4], "L22": [.45], "L23": [.55], "L25": [.12, .4, .5]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("line", line, d) | ("after", line, s))])
# a framing "A2" = the picture A goes on, seen by another camera (CROP in legend-slb-kit.mjs). Pictures 1 to 4 are cut into short ones of 1 to 2 seconds (Jonny, 30 Dec)
w = lambda l, n, d=-.08: ("word", l, n, d)
S = [
 (1, "SACK", "lamp", 3.6, .25, [("L01", .3)], [("A", 0), ("B", w("L01", 4)), ("A2", w("L01", 6))]),
 (2, "FAR", "lamp", 4.8, .3, [("L02", .95), ("L03", .3)], [("A", 0), ("A2", w("L02", 3)), ("B", ("line", "L03", -.1))]),
 (3, "PLAIN", "lamp", 6.4, 1.0, [("L04", .15)], [("A", 0), ("A2", w("L04", 3)), ("B", w("L04", 7)), ("B2", w("L04", 12)), ("C", ("after", "L04", .1))]),
 (4, "PAPA", "lamp", 4.6, .45, [("L05", .15), ("L06", .5)], [("A", 0), ("P", w("L05", 3)), ("B", ("after", "L05", .12)), ("C", w("L06", 3))]),
 (5, "CARRIED", "lamp", 7.0, .9, [("L07", .7)], [("A", 0), ("B", w("L07", 0)), ("C", w("L07", 4)), ("D", w("L07", 6)), ("E", w("L07", 9, -.12)), ("E2", ("after", "L07", .15))]),
 (6, "HEM", "lamp", 4.8, 1.3, [("L08", .3)], [("A", 0), ("A2", w("L08", 4)), ("B", ("after", "L08", -.05)), ("B2", ("after", "L08", 1.3))]),
 (7, "STICKS", "sack", 5.0, .7, [("L09", 1.05), ("L10", .55)], [("A", 0), ("A2", ("line", "L09", -.1)), ("B", ("line", "L10", -.15))]),
 (8, "RUN", "plain", 4.2, 1.2, [("L11", .35)], [("A", 0), ("B", w("L11", 4)), ("B2", ("after", "L11", .5))]),
 (9, "FASTER", "sack", 6.0, .5, [("L12", 2.2)], [("A", 0), ("A2", 1.1), ("B", ("line", "L12", -.12)), ("A3", w("L12", 1)), ("B2", w("L12", 5))]),
 (10, "TEETH", "sack", 5.6, .55, [("L13", .3), ("L14", .55)], [("A", 0), ("B", w("L13", 2, 0)), ("C", ("line", "L14", -.12)), ("B2", w("L14", 3)), ("C2", ("after", "L14", .02))]),
 (11, "KICK", "sack", 7.6, .5, [("L15", 2.5), ("L16", .35)], [("A", 0), ("B", 1.0), ("B2", ("line", "L15", -.1)), ("B3", w("L15", 4)), ("C", ("line", "L16", -.12))]),
 (12, "BACK", "sack", 5.4, 1.0, [("L17", 1.5)], [("A", 0), ("A2", 1.3), ("B", ("after", "L17", -.05)), ("B2", ("after", "L17", 1.2))]),
 (13, "DOWN", "sack", 4.4, .9, [("L18", .5)], [("A", 0), ("B", w("L18", 3)), ("B2", ("after", "L18", .25))]),
 (14, "NEVER", "sack", 5.8, 1.1, [("L19", .7)], [("A", 0), ("A2", w("L19", 4)), ("B", ("after", "L19", .1))]),
 (15, "WHO", "sack", 3.0, 1.1, [("L20", .5)], [("A", 0), ("A2", ("after", "L20", .1))]),
 (16, "CURSE", "wall", 7.8, 1.2, [("L21", .5)], [("A", 0)]),
 (17, "BELOW", "high", 7.4, 1.4, [("L22", .7)], [("A", 0), ("A2", w("L22", 4)), ("B", w("L22", 9)), ("B2", w("L22", 14))]),
 (18, "GIANT", "giant", 7.6, 5.0, [("L23", .4)], [("A", 0), ("B", w("L23", 4)), ("C", ("after", "L23", .1)), ("B2", ("after", "L23", 2.9))]),
 (19, "CORNER", "dark", 4.5, .6, [("L24", 1.3)], [("A", 0), ("A2", ("line", "L24", -.12)), ("A3", ("after", "L24", .25))]),
 (20, "EYE", "dark", 6.6, .6, [("L25", 1.0)], [("A", 0), ("A2", w("L25", 4)), ("B", w("L25", 9)), ("B2", ("after", "L25", .45))])  ,
 (21, "SHIRT", "red", 8.0, 3.5, [("L26", .75)], [("A", 0), ("A2", w("L26", 4)), ("A3", ("after", "L26", 1.3)), ("A4", ("after", "L26", 3.1))])]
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
# HIS STEPS, one list for the whole film: he runs (8 to 11), and from 12 on he walks, slow and very long. The foot comes down at these seconds
steps = []; t = fr(8, "B") + .05
while t < A(12) + .1: steps.append(t); t += .4 if t < A(11) + .5 else .34
t = A(12) + .55
while t < A(21) - .2: steps.append(t); t += 1.95
hold = [(wd("L18", 3) + .3, A(14) + 3.6), (A(19) + 2.6, A(21))]; steps = [q for q in steps if not any(a < q < b for a, b in hold)]   # he stands still here
steps += [A(21) + .3, A(21) + 2.6, T1[21] - 1.5]
cues = dict(steps=steps, far=[A(1) + .02, A(2) + .1, A(3) + .1, vo("L04") + .25, fr(8, "B2") + .35, A(9) + 1.25, A(10) - .3, A(13) + .1, vo("L21") + .1, vo("L23") + .15, T1[21] - 2.6], growl1=fr(1, "B"), listen2=A(2) + .5, point2=fr(2, "A2") + .05, bend2=fr(2, "B"), stare3=fr(3, "B"), grab4=A(4) + .1, down4=fr(4, "B") + .05, hand4=wd("L06", 0) + .2, glow5=A(5) + .05, foot5=[fr(5, "E") + .15, wd("L07", 11)], pull6=A(6) + .1, jaw6=fr(6, "A2") + .1, rip6=fr(6, "B") + .35, feel7=A(7) + .35, knock7=A(7) + .75, shut7=vo("L10") - .15, swing8=A(8) + .25, hold9=A(9) + .4, drum9=[round(fr(9, "B") + .05 + .24 * i, 3) for i in range(3)] + [round(fr(9, "B2") + .02 + .24 * i, 3) for i in range(4)], teeth10=fr(10, "B"), shake10=fr(10, "B") + .55, throw10=fr(10, "C"), bite11=A(11), kick11=A(11) + .42, yelp11=A(11) + .5, hands11=A(11) + 1.5, anger11=L["L15"]["at"] - .25, slow12=A(12) + .3, got12=fr(12, "B") + .1, press13=fr(13, "B") + .05, stop13=wd("L18", 3), sink14=A(14) + .2, lift14=fr(14, "B") + .15, knock14=fr(14, "B") + .45, side15=fr(15, "A2") + .05, cover16=A(16) + .5, creep17=A(17) + .2, see17=fr(17, "B"), up18=A(18) + .1, whistle18=vo("L23") + .1, back19=A(19) + .1, dark20=A(20) + .1, eye20=A(20) + .55, blink20=wd("L25", 4) - .5, lit21=[A(21) + .1, wd("L26", 4), wd("L26", 5), vo("L26") + .9], touch21=vo("L26") + 1.0, turn21=vo("L26") + 2.0, tilt21=T1[21] - 1.5)
rd = lambda v: [rd(x) for x in v] if isinstance(v, list) else round(v, 3)
cues = {k: rd(v) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-slb/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", draft); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh)); print("shortest framings", sorted([(round(f[2]-f[1],2), str(q["shot"])+f[0]) for q in sh for f in q["framings"]])[:10])
