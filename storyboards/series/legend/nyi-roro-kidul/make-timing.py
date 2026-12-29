#!/usr/bin/env python3
# Nyi Roro Kidul: timing (1x board clock; posted = 1x / 1.08), from Rozafa's. Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-rk/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/nyi-roro-kidul/vo"; OUT = ROOT + "/out/legend-rk/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L02": [0.18, 0.18], "L04": [0.2], "L05": [0.12, 0.2], "L08": [0.42], "L10": [0.4], "L11": [0.3], "L12": [0.35], "L13": [0.2, 0.12, 0.4], "L15": [0.12], "L18": [0.22, 0.22], "L19": [0.2], "L20": [0.5], "L21": [0.45], "L25": [0.4]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("line", line, d) | ("after", line, s))])
S = [
 (1, "THROAT", "night", 2.5, .25, [("L01", .3)], [("A", 0)]),
 (2, "SLEEVE", "night", 3.0, .3, [("L02", .1)], [("A", 0), ("B", ("word", "L02", 4, -.06))]),
 (3, "NAME", "night", 4.8, .55, [("L03", .15)], [("A", 0), ("B", ("word", "L03", 8, -.08)), ("C", ("word", "L03", 11, -.06))]),
 (4, "MAMA", "night", 4.6, .35, [("L04", .12), ("L05", .45)], [("A", 0), ("B", ("after", "L04", .06)), ("C", ("word", "L05", 4, -.1))]),
 (5, "WAVE1", "night", 3.0, 1.25, [("L06", .55)], [("A", 0), ("B", ("after", "L06", .1))]),
 (6, "LOOSE", "amber", 3.4, 1.9, [("L07", .45)], [("A", 0), ("B", ("after", "L07", .5))]),
 (7, "STROKE", "amber", 3.6, .8, [("L08", .9)], [("A", 0)]),
 (8, "CLOSES", "amber", 2.8, .6, [("L09", .15)], [("A", 0), ("B", ("word", "L09", 3, -.1))]),
 (9, "HEM", "under", 4.4, .6, [("L10", .5)], [("A", 0), ("B", ("word", "L10", 3, -.15))]),
 (10, "WHATIS", "amber", 4.0, .5, [("L11", .45), ("L12", .75)], [("A", 0), ("B", ("line", "L12", -.15))]),
 (11, "BOY", "sand", 7.0, .85, [("L13", .3)], [("A", 0), ("B", ("word", "L13", 3, -.06)), ("C", ("word", "L13", 9, -.06)), ("D", ("word", "L13", 13, -.1))]),
 (12, "PROMISE", "amber", 3.8, .45, [("L14", .4), ("L15", .5)], [("A", 0), ("B", ("line", "L15", -.12))]),
 (13, "DEAD", "glass", 5.2, .9, [("L16", .9)], [("A", 0), ("B", ("word", "L16", 7, -.1))]),
 (14, "EMPTY", "glass", 4.2, 2.6, [("L17", .55)], [("A", 0), ("B", ("after", "L17", .12))]),
 (15, "BITE", "black", 4.6, 1.0, [("L18", .7)], [("A", 0), ("B", ("after", "L18", .05))]),
 (16, "RISE", "black", 2.9, 0, [], [("A", 0), ("B", 1.7)]),
 (17, "OUT", "black", 4.2, 1.9, [("L19", .4)], [("A", 0), ("B", ("after", "L19", .3)), ("C", ("after", "L19", 1.15))]),
 (18, "TAKE", "black", 5.2, .9, [("L20", .55)], [("A", 0), ("B", ("word", "L20", 2, -.05)), ("C", ("word", "L20", 7, -.45))]),
 (19, "BEG", "silver", 4.4, .8, [("L21", .5), ("L22", .75)], [("A", 0), ("B", ("line", "L22", -.45))]),
 (20, "FINGERS", "silver", 3.8, 0, [], [("A", 0), ("B", 1.75)]),
 (21, "DECIDES", "silver", 3.3, 0, [], [("A", 0), ("B", 1.05)]),
 (22, "HUG", "silver", 3.6, 1.35, [("L23", .95)], [("A", 0)]),
 (23, "WARM", "warm", 3.0, 0, [], [("A", 0), ("B", 1.55)]),
 (24, "THIRD", "last", 4.6, 2.9, [("L24", .6)], [("A", 0), ("B", ("after", "L24", .15))]),
 (25, "KNOT", "last", 4.2, .85, [("L25", 1.35)], [("A", 0), ("B", ("word", "L25", 1, -.12))]),
 (26, "LAST", "last", 4.6, 2.4, [("L26", .8)], [("A", 0)])]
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
cues = dict(still=[[A(1), wd("L01", 0) + .1], [wd("L06", 0) - .5, vo("L06") + .1], [wd("L17", 0) - .5, vo("L17") + .1], [wd("L24", 0) - .55, vo("L24") + .15]], tear2=A(2) + .35, hair3=A(3) + .4, pull3=fr(3, "B") + .55, reach4=A(4) + .25, run4=[fr(4, "B"), fr(4, "C")], catch4=fr(4, "C") + .3, break5=fr(5, "B") + .25, up6=A(6), strain6=vo("L07") - .15, loose6=fr(6, "B"), stroke7=[A(7) + .5, T1[7] - .3], tug8=A(8) + .55, close8=fr(8, "B") + .35, hem9=A(9) + .3, lift10=A(10) + .1, hide10=vo("L11") + .15, turn10=fr(10, "B") + .3,
 look11=A(11), boy11=fr(11, "B"), shirt11=fr(11, "C"), drip11=[fr(11, "B") + .4, fr(11, "B") + 1.3, fr(11, "D") + .5, fr(11, "D") + 1.4, fr(11, "D") + 2.3], wrists12=A(12) + .2, point12=fr(12, "B") + .15, rise13=A(13), step13=fr(13, "B") + .15, under14=fr(14, "B") + .25, aside14=fr(14, "B") + .95, bite15=A(15) + .15, stitch15=[A(15) + .5, T1[15]], grab15=wd("L18", 0) - .1, sea16=A(16), shove16=A(16) + 1.0, tear16=[fr(16, "B"), T1[16]], snap17=A(17) + .22, sink17=A(17) + .5, cough17=fr(17, "B") + .1, turn17=fr(17, "C") + .1,
 grey18=fr(18, "B"), cough18=fr(18, "B") + .3, run18=fr(18, "C") + .1, stop18=fr(18, "C") + .95, press19=A(19) + .35, nowords20=A(20), close20=[round(fr(20, "B") + .25 + .36 * i, 3) for i in range(4)], kneel21=A(21) + .15, breath21=fr(21, "B") + .35, fist21=fr(21, "B") + 1.15, hug22=A(22) + .1, breath23=A(23) + .35, joy23=fr(23, "B") + .3, open24=A(24) + .15, back24=fr(24, "B") + .2, lift24=fr(24, "B") + 1.35, see25=A(25) + .45, pull25=[A(25) + 1.0, fr(25, "B") + .7], wave26=A(26), arms26=A(26) + .3)
rd = lambda v: [rd(x) for x in v] if isinstance(v, list) else round(v, 3)
cues = {k: rd(v) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-rk/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
