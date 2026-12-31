#!/usr/bin/env python3
# Until one o'clock: timing (1x board clock; posted = 1x / 1.08). Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-lady-midday/vo and timing.json.
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/lady-midday/vo"; OUT = ROOT + "/out/legend-lady-midday/vo"; os.makedirs(OUT, exist_ok=True)
# pauses kept inside a take (seconds, in order). The silences that COST something are the shot's own tails, not pauses in a take.
GAP = {"L01": [.42, .34], "L02": [.42], "L03": [.3], "L04": [.22, .4], "L05": [.24, .5], "L09": [.6, .55], "L10": [.45, .5], "L11": [.5], "L13": [.4, .3], "L14": [.5], "L15": [.24, .75], "L16": [.2, .2], "L18": [.3], "L20": [.7], "L21": [.6], "L23": [.55], "L25": [.62], "L27": [.5], "L28": [.7]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("after", line, s))])
S = [
 (1, "EAR", "noon", 2.8, .3, [("L01", .1)], [("A", 0), ("B", ("word", "L01", 5, -.12))]), (2, "LIPS", "noon", 2.6, .62, [("L02", .06)], [("A", 0), ("B", ("after", "L02", -.02))]),
 (3, "ABOVE", "noon", 3.4, .35, [("L03", .15)], [("A", 0), ("B", ("word", "L03", 4, -.1))]), (4, "BELT", "noon", 4.2, .5, [("L04", .15)], [("A", 0), ("B", ("word", "L04", 6, -.1))]),
 (5, "TOWER", "warm", 4.6, .45, [("L05", .5)], [("A", 0), ("B", ("word", "L05", 8, -.15))]), (6, "SHIRT", "warm", 2.7, .75, [("L06", .3)]),
 (7, "RUN", "warm", 4.4, .3, [("L07", .1), ("L08", .3)], [("A", 0), ("B", ("after", "L07", .15))]), (8, "CART", "warm", 2.4, 0, []), (9, "ALONE", "noon", 3.8, 0, [], [("A", 0), ("B", 2.0)]),
 (10, "GROUND", "noon", 6.0, .45, [("L09", 1.35)], [("A", 0), ("B", ("word", "L09", 6, -.2))]), (11, "HANDS", "noon", 3.6, .3, [("L10", .15)], [("A", 0), ("B", ("word", "L10", 5, .55))]),
 (12, "POND", "noon", 3.6, .55, [("L11", .15), ("L12", .4)], [("A", 0), ("B", ("after", "L11", .2))]), (13, "NAILS", "noon", 3.2, .3, [("L13", .15)]),
 (14, "SHOULDER", "noon", 4.4, .8, [("L14", .15)], [("A", 0), ("B", ("word", "L14", 4, .1))]), (15, "CHIN", "hard", 3.2, 1.45, [("L15", .1)]), (16, "ROUND", "hard", 3.0, .8, [("L16", .05)]),
 (17, "BLADE", "hard", 4.9, 1.9, [("L17", .2), ("L18", .8)], [("A", 0), ("B", ("after", "L17", .05))]), (18, "FACE", "hard", 3.4, .5, [("L19", .15), ("L20", .45)]),
 (19, "FACE", "hard", 4.6, 1.15, [("L21", .3)], [("A", 0), ("B", ("after", "L21", .1))]), (20, "ROPE", "shade", 1.7, 0, [], [("A", 0), ("B", .95)]), (21, "BELL", "hard", 2.3, 0, [], [("A", 0), ("B", 1.25)]),
 (22, "FREE", "free", 2.9, 1.1, [("L22", .15)]), (23, "HANDS", "hard", 2.4, 0, []), (24, "TOWER", "hard", 3.8, .45, [("L23", .3)]),
 (25, "DOWN", "hard", 5.4, .6, [("L24", .5), ("L25", .45), ("L26", .75)], [("A", 0), ("B", ("after", "L24", .25)), ("C", ("after", "L25", .35))]), (26, "LANE", "hard", 3.8, .35, [("L27", .2)], [("A", 0), ("B", ("word", "L27", 6, -.1))]),
 (27, "EYES", "hard", 3.0, 0, [], [("A", 0), ("B", 1.1), ("C", 2.2)]), (28, "TEAR", "hard", 3.6, 1.0, [("L28", .7)]),
 (29, "HAT", "hard", 4.5, 0, [], [("A", 0), ("B", .85), ("C", 1.95)]), (30, "LAST", "hard", 2.7, 0, [])]
F = lambda t: round(round(t * 30) / 30, 4)
lines = {l[0]: l for l in json.load(open(HERE + "/lines.json"))["lines"]}
def take(i):   # -> dur, voiced runs, words (all relative to the take's start)
    who, text = lines[i][1], lines[i][2]
    if not os.path.exists(f"{SRC}/{i}.wav"):
        ws, t, W = text.split(), 0.02, []
        for w in ws:
            d = .13 + .045 * len(w.strip(".,!?")); W.append([w, round(t, 3), round(t + d, 3)]); t += d + (.32 if w[-1] in ".?!" else .12 if w[-1] == "," else .02)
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
            orig = (seg[q+1][0] - p1) / 100; g = max(0.0, min(orig, (GAP.get(i, []) + [0.35]*9)[q]) - 0.13); parts.append(np.zeros((int(g*r), ch))); t += int(g*r)/r
    y = np.concatenate(parts).astype(np.int16); o = wave.open(f"{OUT}/{i}.wav", "wb"); o.setnchannels(ch); o.setsampwidth(2); o.setframerate(r); o.writeframes(y.tobytes()); o.close()
    W = []
    raw = json.load(open(f"{SRC}/{i}.words.json"))
    for word, w0, w1 in raw:
        q = min(range(len(mp)), key=lambda z: 0 if mp[z][0] - .12 <= (w0+w1)/2 <= mp[z][1] + .1 else min(abs((w0+w1)/2 - mp[z][0]), abs((w0+w1)/2 - mp[z][1])))
        p0, p1, n = mp[q]; W.append([word, round(n + min(max(w0, p0), p1 - .1) - p0, 3), round(n + min(max(w1, p0 + .1), p1) - p0, 3)])
    json.dump(W, open(f"{OUT}/{i}.words.json", "w"))
    return round(len(y)/r, 3), [[round(n, 3), round(n + p1 - p0, 3)] for p0, p1, n in mp], W, False
L, sh, t0, draft = {}, [], 0.0, []
for s in S:
    n, view, mood, mn, tail, ls = s[:6]; t = t0
    for i, off in ls:
        d, voiced, W, dr = take(i); at = round(t + off, 3); draft += [i] if dr else []
        L[i] = dict(who=lines[i][1], text=lines[i][2], at=at, dur=d, voEnd=round(at + voiced[-1][1], 3), voiced=[[round(at+p, 3), round(at+q, 3)] for p, q in voiced], words=[[w, round(at+p, 3), round(at+q, 3)] for w, p, q in W]); t = L[i]["voEnd"]
    t1 = F(max(t0 + mn, t + tail if ls else 0)); q = dict(shot=n, t0=F(t0), t1=t1, mood=mood, view=view)
    if len(s) > 6:
        def at_(f):
            if not isinstance(f, tuple): return t0 + f
            if f[0] == "line": return L[f[1]]["at"] + f[2]
            if f[0] == "after": return L[f[1]]["voEnd"] + f[2]
            return L[f[1]]["words"][min(f[2], len(L[f[1]]["words"]) - 1)][1] + f[3]
        st = [F(at_(f)) for _, f in s[6]]; q["framings"] = [[k, st[z], st[z+1] if z + 1 < len(st) else t1] for z, (k, _) in enumerate(s[6])]
    sh.append(q); t0 = t1
END = t0
# THINGS THE PICTURE AND THE SOUND SHARE (board seconds): the bell hits, the blade's steps, the threads, the gusts, the crickets' stop
f0 = lambda n, name: next(q[1] for q in sh[n-1]["framings"] if q[0] == name); T0 = lambda n: sh[n-1]["t0"]; r = lambda v: round(v, 3)
ev = dict(bell5=r(T0(5) + .15), bell7=[r(T0(7) + .1), r(T0(7) + .75)], blade1=r(f0(1, "B") + .16), blade2=r(f0(2, "B") + .1), cricketsStop=r(f0(9, "B") - .45), shadow9=[r(f0(9, "B") + .15), r(f0(9, "B") + .75)], hoof9=r(f0(9, "B") + 1.2),
          hit10=r(T0(10) + .12), uproot11=r(L["L10"]["words"][8][1]), stone12=r(T0(12) + .7), blade12=r(L["L12"]["at"] + .15), knot14=r(f0(14, "B") + .55), chin15=r(L["L15"]["voEnd"] + .12), gape15=[r(L["L15"]["voEnd"] + .15), r(sh[14]["t1"] - .5)],
          snap19=r(f0(19, "B") + .4), rope20=r(T0(20) + .12), eyes20=r(f0(20, "B") + .2), bell21=r(T0(21) + .55), laughEnd23=r(T0(23) + .75), shake25=r(L["L26"]["at"]), beam27=r(f0(27, "B") + .45), snap27=r(f0(27, "C") + .3), tear28=r(L["L28"]["voEnd"] - .5), lids28=r(L["L28"]["voEnd"] + .15),
          blade29=r(T0(29) + .05), loop29=r(T0(29) + .4), hat29=r(f0(29, "B") + .42), turn29=[r(f0(29, "C") + .1), r(sh[28]["t1"] - .1)], shadow30=[r(T0(30) + .55), r(T0(30) + 2.3)], silence15=r(L["L15"]["voEnd"] + .05))
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-lady-midday/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, events=ev, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}" for q in sh))
