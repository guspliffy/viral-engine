#!/usr/bin/env python3
# Okiku: timing (1x board clock; posted = 1x / 1.08), from Rozafa's. Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-ok/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/okiku-doll/vo"; OUT = ROOT + "/out/legend-ok/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L01": [0.42], "L04": [0.3], "L09": [0.4], "L12": [0.95], "L14": [0.7, 0.2], "L18": [0.35], "L25": [0.3, 0.3], "L30": [0.4, 1.2], "L31": [0.25, 0.25], "L32": [0.42]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("line", line, d) | ("after", line, s))])
S = [
 (1, "TURN", "lamp", 2.6, .28, [("L01", .06)], [("A", 0), ("B", ("word", "L01", 4, -.08))]),
 (2, "WHAT", "lamp", 1.8, .45, [("L02", .35)], [("A", 0)]),
 (3, "SECRET", "lamp", 3.4, .5, [("L03", .3)], [("A", 0), ("B", ("word", "L03", 3, -.1))]),
 (4, "SISTER", "lamp", 4.6, .3, [("L04", .2)], [("A", 0), ("B", ("word", "L04", 5, -.08)), ("C", ("word", "L04", 11, -.05))]),
 (5, "NIGHTS", "lamp", 3.8, .25, [("L05", .2)], [("A", 0)]),
 (6, "THANKS", "lamp", 2.2, .95, [("L06", .3)], [("A", 0)]),
 (7, "LONGER", "lamp", 4.3, .4, [("L07", 1.1)], [("A", 0)]),
 (8, "AIR", "morning", 3.2, .4, [("L08", 1.0)], [("A", 0), ("B", ("word", "L08", 1, -.12))]),
 (9, "NOBODY", "morning", 3.0, .3, [("L09", .55)], [("A", 0), ("B", ("word", "L09", 1, -.12))]),
 (10, "GIVE", "morning", 3.1, 1.3, [("L10", .6)], [("A", 0), ("B", ("after", "L10", .02))]),
 (11, "SHAMPOO", "low", 3.8, .95, [("L11", .25)], [("A", 0), ("B", ("word", "L11", 7, -.1))]),
 (12, "PULL", "low", 4.4, .65, [("L12", .2)], [("A", 0), ("B", ("word", "L12", 4, -.05))]),
 (13, "MYHAIR", "low", 1.8, .6, [("L13", .3)], [("A", 0)]),
 (14, "MORE", "low", 5.4, .5, [("L14", .95)], [("A", 0), ("B", ("line", "L14", -.12)), ("C", ("word", "L14", 7, -.1)), ("D", ("word", "L14", 9, -.1))]),
 (15, "EMPTY", "low", 2.5, .45, [("L15", .35)], [("A", 0)]),
 (16, "KNOW", "low", 2.2, .6, [("L16", .95)], [("A", 0)]),
 (17, "NINE", "hair", 4.2, .5, [("L17", .85)], [("A", 0), ("B", .75), ("C", ("word", "L17", 4, -.12))]),
 (18, "NECK", "hair", 2.8, .3, [("L18", .2)], [("A", 0), ("B", ("word", "L18", 1, -.15))]),
 (19, "STILL", "hair", 3.3, .75, [("L19", 1.85)], [("A", 0), ("B", .7), ("C", 1.6)]),
 (20, "DONT", "hair", 2.4, .55, [("L20", .1)], [("A", 0), ("B", ("word", "L20", 2, -.06))]),
 (21, "CUT", "hair", 4.0, 1.1, [("L21", 1.25)], [("A", 0), ("B", 1.15), ("C", ("after", "L21", .0))]),
 (22, "WARM", "gold", 3.4, 1.75, [("L22", .7)], [("A", 0)]),
 (23, "EYES", "gold", 6.0, 1.0, [("L23", 1.0)], [("A", 0)]),
 (24, "SNOW", "snow", 3.3, .25, [("L24", .15)], [("A", 0)]),
 (25, "ITSME", "snow", 3.2, .3, [("L25", .45)], [("A", 0), ("B", ("word", "L25", 1, -.2))]),
 (26, "VOICE", "snow", 2.5, .4, [("L26", .2)], [("A", 0)]),
 (27, "HOWOLD", "snow", 3.6, .35, [("L27", .3), ("L28", .85)], [("A", 0), ("B", ("line", "L28", -.45))]),
 (28, "THREE", "snow", 3.2, 1.5, [("L29", 1.0)], [("A", 0), ("B", ("after", "L29", .45))]),
 (29, "HAND", "snow", 7.0, .75, [("L30", .3)], [("A", 0), ("B", ("word", "L30", 4, -.1)), ("C", ("end", "L30", 10, .04)), ("D", ("word", "L30", 11, -.1))]),
 (30, "TEMPLE", "temple", 4.2, .15, [("L31", .3)], [("A", 0), ("B", ("word", "L31", 7, -.1))]),
 (31, "AGAIN", "temple", 4.0, 1.35, [("L32", .35)], [("A", 0)])]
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
cues = dict(tug1=fr(1, "B") + .3, door3=[fr(3, "B") + .35, fr(3, "B") + 1.25], snip4=A(4) + .55, lock4=A(4) + .6, snip5=wd("L05", 6) + .12, pat6=[vo("L06") + .12, vo("L06") + .55], snip7=[A(7) + .65, A(7) + 1.95, A(7) + 3.2], grab8=A(8) + .72, point9=fr(9, "B") + .15, pick10=A(10) + .15, band10=fr(10, "B") + .4, twitch10=fr(10, "B") + .65,
 stop11=wd("L11", 8) + .1, wind12=[A(12) + .15, fr(12, "B")], pull12=we("L12", 5) + .3, slide13=[A(13) + .1, A(13) + .62], turn14=[A(14) + .16, A(14) + .38, A(14) + .6, A(14) + .76], jaw14=fr(14, "B") + .12, floor14=[fr(14, "C"), fr(14, "D")], eye16=A(16) + .28, shoot17=A(17) + .1, close17=fr(17, "B"), heels18=[round(A(18) + .1 + .16 * i, 3) for i in range(5)], door19=A(19) + .08, knees19=fr(19, "C") + .1, steel19=fr(19, "C") + .35, blades20=fr(20, "B") + .1,
 cut21=A(21) + .42, silence=[A(21) + .5, A(21) + 1.15], limp21=fr(21, "C") + .15, pat22=[vo("L22") + .3, vo("L22") + .72], down22=vo("L22") + 1.05, hands23=[A(23) + 1.9, A(23) + 3.2], breath23=[A(23) + .5, A(23) + 2.1, A(23) + 3.7, A(23) + 5.2], thumb23=A(23) + 4.4, steps24=[round(A(24) + .1 + .32 * i, 3) for i in range(10)], knock25=[A(25) + .1, A(25) + .3, A(25) + .5], lid25=fr(25, "B") + .1, swing26=A(26), stop27=wd("L27", 0), box27=wd("L27", 0) + .7, three28=wd("L29", 0) - .25, tremble28=[A(28), fr(28, "B")], cheek29=fr(29, "B") + .35, lid29=fr(29, "C") + .4, steps29=[round(fr(29, "D") + .24 * i, 3) for i in range(9) if fr(29, "D") + .24 * i < T1[29]], bell30=A(30) + .1, slide30=[fr(30, "B"), T1[30]], mouth31=wd("L32", 0), stop31=T1[31])
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-ok/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
