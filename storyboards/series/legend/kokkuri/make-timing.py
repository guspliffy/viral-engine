#!/usr/bin/env python3
# The coin game: timing (1x board clock; posted = 1x / 1.08). Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-kokkuri/vo and timing.json.
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/kokkuri/vo"; OUT = ROOT + "/out/legend-kokkuri/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L06": [0.42], "L07": [0.3], "L10": [0.16], "L12": [0.36], "L15": [0.2, 0.3], "L20": [0.45], "L21": [0.5], "L31": [0.2], "L33": [0.45, 0.3], "L35": [0.42], "L36": [0.4]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("after", line, s))])
S = [
 (1, "MIO", "gold", 1.75, .3, [("L01", .05)]), (2, "YUI", "gold", .95, .36, [("L02", .2)]), (3, "TOP", "gold", 1.15, 0, []), (4, "MIONEAR", "gold", 1.35, .36, [("L03", .3)]),
 (5, "COIN", "gold", 2.8, .28, [("L04", .55)], [("A", 0), ("B", ("word", "L04", 1, -.06)), ("C", ("word", "L04", 7, -.1))]), (6, "SIDE", "gold", 2.1, .4, [("L05", 1.08)], [("A", 0), ("B", .92)]),
 (7, "SIDENEAR", "gold", 2.8, .3, [("L06", .15)], [("A", 0), ("B", ("word", "L06", 4, -.1))]), (8, "YUI", "gold", 2.6, .2, [("L07", .05)], [("T", 0), ("A", 1.05), ("B", ("word", "L07", 6, -.08))]),
 (9, "SIDENEAR", "gold", 1.6, .4, [("L08", .15)]), (10, "SIDE", "gold", 2.2, 1.5, [("L09", .1)], [("A", 0), ("C", 1.4)]), (11, "SIDE", "cold", 2.6, .3, [("L11", .5)], [("A", 0), ("B", .75)]),
 # 40-48: the game seems to be over, Mama at the door (v10, Jonny 25 Dec 17:38 Berlin)
 (40, "TOPWIDE", "cold", 1.7, 0, []), (41, "YUI", "cold", .8, ("word", "L31", 1, -.04), [("L31", .12)]), (42, "TOP", "cold", 1.45, 0, []), (43, "MIO", "gold", 1.5, .06, [("L32", .8)]),
 (44, "MIOWIDE", "gold", 3.4, .25, [("L33", .75)], [("A", 0), ("B", ("word", "L33", 3, -.1))]), (45, "MIONEAR", "gold", 1.9, 1.25, [("L34", .12)], [("A", 0), ("B", ("after", "L34", .12))]),
 (46, "YUI", "gold", 2.4, .5, [("L35", .35)], [("A", 0), ("B", ("word", "L35", 1, -.12)), ("C", ("after", "L35", .06))]), (47, "MIONEAR", "gold", 2.4, .3, [("L36", 1.0)]), (48, "MIO", "cold", 1.4, 0, [], [("A", 0), ("B", .55)]),
 (12, "TOPWIDE", "cold", 2.6, .28, [("L12", .1)], [("A", 0), ("B", ("word", "L12", 7, -.1))]), (13, "MIONEAR", "cold", 1.6, 0, []),
 (14, "MIONEAR", "cold", 2.2, .6, [("L14", .15)], [("A", 0), ("B", ("word", "L14", 6, -.02))]), (15, "TOPWIDE", "cold", 1.35, 0, []), (16, "YUIFACE", "cold", 1.15, 0, []),
 (17, "YUI", "cold", 2.0, .28, [("L15", .05)]), (18, "MIONEAR", "gold", 2.0, .4, [("L16", .3)]), (19, "MIONEAR", "gold", 1.7, .35, [("L18", .12)]), (20, "TOP", "cold", 1.55, 0, []),
 (21, "MIOFACE", "cold", 2.0, .5, [("L19", .55)]), (23, "YUIGRAB", "cold", 1.0, 0, [("L10", .05)]), (24, "SIDE", "cold", 1.7, 0, [], [("A", 0), ("B", .53)]),
 (25, "YUIFLOOR", "cold", 3.4, .4, [("L20", .85)], [("A", 0), ("W", .62), ("B", ("word", "L20", 4, -.06))]), (26, "YUIFLOOR", "cold", 5.0, 1.3, [("L21", .05), ("L28", 2.45)], [("A", 0), ("B", ("after", "L21", .08)), ("C", ("after", "L21", 1.8))]),
 (27, "SKULL", "cold", 2.0, .45, [("L23", .55)]), (28, "MIOWIDE", "cold", 1.55, 0, []), (29, "MIOWIDE", "moon", 2.9, .8, [("L24", 1.85)]),
 (30, "MIO", "moon", 1.85, .5, [("L25", .15)]), (31, "MIOFACE", "moon", .9, .2, [("L26", .35)], [("A", 0), ("BLACK", ("after", "L26", 0))])]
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
# CUES: one list for picture and sound (board seconds)
T0 = {q["shot"]: q["t0"] for q in sh}; f0 = lambda n, name: next(q[1] for s_ in sh if s_["shot"] == n for q in s_["framings"] if q[0] == name); wd = lambda i, n: L[i]["words"][n][1]
cues = dict(drop1=T0[1]+.45, spit1=T0[1]+1.15, scrape3=[T0[3]+.12, T0[3]+.75], black5=T0[5]+.3, slip5=f0(5, "B")+.45, back5=wd("L04", 7)+.08, hand6=T0[6]+.02, grab6=T0[6]+.45, yank6=T0[6]+.62,
 come7=T0[7]+.5, hush7=T0[7]+1.1, home8=[T0[8]+.08, T0[8]+.95], tilt9=wd("L08", 4), scrape10=[T0[10]+.24, T0[10]+.5], laugh10=T0[10]+.72, snap11=T0[11]+.1, tear11=[f0(11, "B")+.04, f0(11, "B")+.42], wax12=[T0[12]+.12, T0[12]+.95], wax40=[T0[40]+.12, T0[40]+.95], mark=[T0[3]+.8, T0[10]+.56, T0[15]+1.2, T0[20]+1.24], tilt41=T0[41]+.3, home42=[T0[42]-.1, T0[42]+1.0], turn43=[T0[43]+.02, T0[43]+.62], knock44=[T0[44]+.06, T0[44]+.28, T0[44]+.5], light44=T0[44]+.42,
 lift45=[f0(45, "B")+.1, f0(45, "B")+.7], two46=wd("L35", 1)+.05, look46=f0(46, "C")+.08, tilt47=T0[47]+.2, jaw47=[T0[47]+.55, L["L36"]["voEnd"]], burst48=T0[48]+.06, press48=f0(48, "B")+.12,
 ear13=T0[13]+.5, lips13=T0[13]+.9,
 scrape15=[T0[15]+.05, T0[15]+1.12], look16=T0[16]+.5, scrape20=[T0[20]+.08, T0[20]+.8], swerve20=[T0[20]+.92, T0[20]+1.2], slip25=[f0(25, "W")+.12, f0(25, "W")+1.0], reach23=[T0[23]+.15, T0[23]+.85], shove24=T0[24]+.13, thud24=T0[24]+.92,
 grip26=[T0[26]+.02, T0[26]+.55], turn27=T0[27]+.45, catch26=f0(26, "B")+.3, see26=f0(26, "C")+.12, open26=L["L28"]["voEnd"]+.1, gone26=L["L28"]["voEnd"]+.6, leave28=T0[28]+.08, out28=T0[28]+.45, hand29=T0[29]+1.4, drop30=T0[30]+.45, black=f0(31, "BLACK"))
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-kokkuri/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, black=f0(31, "BLACK"), cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}" for q in sh))
