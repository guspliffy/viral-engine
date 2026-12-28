#!/usr/bin/env python3
# La Planchada: timing (1x board clock; posted = 1x / 1.08), from the Yuki-onna's. Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-lp/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/la-planchada/vo"; OUT = ROOT + "/out/legend-lp/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L02": [0.2], "L03": [0.3], "L07": [0.2], "L08": [0.32], "L10": [0.35, 0.16], "L14": [0.42], "L15": [0.35], "L16": [0.35], "L18": [0.35], "L20": [0.22], "L25": [0.35], "L27": [0.3], "L31": [0.3], "L33": [0.3]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("line", line, d) | ("after", line, s))])
S = [
 (1, "ASK", "ward", 2.0, .2, [("L01", .05)], [("A", 0)]),
 (2, "HAND", "ward", 1.7, .3, [("L02", .2)], [("A", 0)]),
 (3, "OLDMAN", "ward", 2.3, .35, [("L03", .3)], [("A", 0)]),
 (4, "STROKE1", "ward", 2.0, .95, [("L04", .2)], [("A", 0)]),
 (5, "STROKE2", "ward", 1.9, 0, [], [("A", 0), ("B", 1.0)]),
 (6, "FLATBED", "cold", 5.4, 1.35, [("L05", .5), ("L06", .5)], [("A", 0), ("M", ("word", "L05", 7, -.08)), ("B", ("line", "L06", -.12))]),
 (7, "UNFOLD", "ward", 5.6, .7, [("L07", .35), ("L08", .5)], [("A", 0), ("B", ("word", "L07", 6, -.05)), ("C", ("line", "L08", -.12))]),
 (8, "WAKES", "lamp", 2.6, .75, [("L09", .55)], [("A", 0)]),
 (9, "FEELS", "ward", 4.3, .7, [("L10", .35)], [("A", 0), ("B", ("word", "L10", 6, -.1))]),
 (10, "PROUD", "ward", 4.0, .35, [("L11", .25), ("L12", .4), ("L13", .35)], [("A", 0), ("B", ("line", "L12", -.2)), ("C", ("line", "L13", -.1))]),
 (11, "OPENS1", "cold", 2.7, 1.25, [("L14", .35)], [("A", 0), ("B", ("after", "L14", .12))]),
 (12, "BELLS", "cold", 7.2, .5, [("L15", .4), ("L16", .4)], [("A", 0), ("B", ("word", "L15", 2, -.1)), ("C", ("word", "L15", 9, -.35)), ("D", ("line", "L16", -.15)), ("E", ("word", "L16", 5, -.12))]),
 (13, "STROKE3", "cold", 2.4, .85, [("L17", .15)], [("A", 0)]),
 (14, "THIN", "ward", 4.2, .6, [("L18", .7)], [("A", 0), ("B", ("line", "L18", -.12)), ("C", ("word", "L18", 5, -.1))]),
 (15, "RUN", "run", 4.2, .5, [("L19", .35)], [("A", 0), ("B", 1.0), ("C", 1.95), ("D", 2.9)]),
 (16, "WATER", "ward", 4.2, .3, [("L20", .1), ("L21", .75)], [("A", 0), ("B", ("line", "L21", -.45))]),
 (17, "TRUE", "cold", 3.0, .85, [("L22", .2), ("L23", .35), ("L24", .4)], [("A", 0), ("B", ("line", "L23", -.1)), ("C", ("line", "L24", -.15))]),
 (18, "TURNS", "ward", 5.6, .5, [("L25", .6), ("L26", .55)], [("A", 0), ("B", ("word", "L25", 1, -.1)), ("C", ("line", "L26", -.12))]),
 (19, "MUTE", "cold", 4.8, .4, [("L27", .2), ("L28", .4)], [("A", 0), ("B", ("word", "L27", 4, -.1))]),
 (20, "UNDER", "low", 2.4, .5, [("L29", .3), ("L30", .5)], [("A", 0)]),
 (21, "POINTS", "low", 5.0, 1.35, [("L31", .2)], [("A", 0), ("B", ("after", "L31", .02))]),
 (22, "WHERE", "ward", 2.3, .7, [("L32", .55)], [("A", 0)]),
 (23, "EYES", "cold", 4.0, .75, [("L33", .25)], [("A", 0), ("B", ("word", "L33", 4, -.32)), ("C", ("word", "L33", 10, .16))]),
 (24, "AGAIN", "ward", 2.2, .3, [("L34", .12)], [("A", 0)]),
 (25, "OPENS2", "cold", 5.4, 1.3, [("L35", .15), ("L36", .4), ("L37", .55), ("L38", .6)], [("A", 0), ("B", ("line", "L36", -.1)), ("C", ("line", "L37", -.12)), ("D", ("line", "L38", -.12))]),
 (26, "DROP", "cold", 3.0, .7, [("L39", .3)], [("A", 0), ("B", ("word", "L39", 4, -.05))]),
 (27, "WHO", "cold", 2.1, 1.05, [("L40", .35)], [("A", 0)]),
 (28, "NOBODY", "ward", 2.0, .75, [("L41", .55)], [("A", 0)]),
 (29, "PALM", "cold", 2.0, 1.1, [("L42", .2)], [("A", 0), ("BLACK", ("after", "L42", .3))])]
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
cues = dict(ring1=[0, T0[5] + 1.32], stop5=T0[5] + 1.32, crackle1=.05, hiss2=A(2) + .3, stroke4=[wd("L04", 2) + .1, wd("L04", 2) + .95], stroke5=[A(5) + .1, fr(5, "B") + .05], still6=A(6), face6=fr(6, "B") + .1, blink6=vo("L06") + .55,
 unfold7=[A(7) + .1, A(7) + .5, A(7) + .95], glide7=[fr(7, "B"), fr(7, "C") + .2], lamp7=fr(7, "C") + .35, off7=vo("L08") + .1, wake8=A(8) + .5, bend8=A(8) + 1.5, touch9=A(9) + .8, breath9=vo("L10") + .1, step10=A(10) + .2, eyes11=A(11) + .2, open11=fr(11, "B") + .1,
 hang12=A(12), ring12=fr(12, "B") + .1, bare12=fr(12, "C") + .15, bells12=[round(fr(12, "D") + .1 + .38 * i, 3) for i in range(5)], stroke13=vo("L17") + .05, thin14=[A(14) + .12, A(14) + .5], look14=fr(14, "C"), steps15=[round(A(15) + .29 * i, 3) for i in range(15)], cloth15=fr(15, "B") + .3, pillow15=fr(15, "C") + .3, water15=fr(15, "D") + .3,
 open16=[fr(16, "B") + .02, fr(16, "B") + .32, fr(16, "B") + .62], drop16=vo("L21") - .1, hand17=A(17), lift17=vo("L24") + .15, turn18=[A(18) + .15, A(18) + .45, fr(18, "B") + .1], hands19=fr(19, "B") + .2, hem20=A(20), point21=wd("L31", 9), slide21=[fr(21, "B") + .1, fr(21, "B") + .85],
 gone22=A(22), eyes23=[round(fr(23, "B") + (fr(23, "C") - fr(23, "B")) * i / 3 + .13, 3) for i in range(3)], fold24=A(24) + .03, open25=fr(25, "D") + .35, hang25=fr(25, "D"), eyes26=fr(26, "A") + .3, drop26=[round(fr(26, "B") + (A(27) - fr(26, "B")) * i / 3 + .22, 3) for i in range(3)], lips27=vo("L40") + .25, mouth28=L["L41"]["at"], bell28=A(28) + .22, palm29=[vo("L42") - .35, fr(29, "BLACK")], black=fr(29, "BLACK"))
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-lp/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, black=cues["black"], cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
