#!/usr/bin/env python3
# The bride without a ring finger: timing (1x board clock; posted = 1x / 1.08). Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-bn/vo and timing.json.
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else ROOT + "/out/legend-bn/vo-src"; OUT = ROOT + "/out/legend-bn/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L01": [0.4], "L02": [0.5, 0.2], "L03": [0.35], "L04": [0.25], "L05": [0.35, 0.2], "L06": [0.3], "L09": [0.2, 0.4], "L10": [0.35], "L12": [0.4], "L13": [0.45], "L16": [0.5, 0.7], "L17": [0.5], "L22": [0.4], "L23": [0.4], "L24": [0.6, 0.35], "L26": [0.45], "L27": [0.5, 0.3], "L28": [0.35], "L29": [0.6, 0.2]}
# Words by index in <take>.words.json. min seconds = the picture's own time (silent beats stay, HANDOFF 1). shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("after", line, s) | ("line", line, d))])
S = [
 (1, "KEY", "feast", 4.2, .3, [("L01", .12)], [("A", 0), ("B", ("word", "L01", 6, -.1))]),
 (2, "SHH", "feast", 3.1, .25, [("L02", .15)], [("A", 0), ("B", ("word", "L02", 1, -.12))]),
 (3, "CRACK", "chamber", 5.8, .95, [("L03", .1)], [("A", 0), ("B", ("word", "L03", 4, -.05)), ("C", ("word", "L03", 11, -.15)), ("D", ("after", "L03", .05))]),
 (4, "HOLD", "feast", 3.6, .55, [("L04", .1)], [("A", 0), ("B", ("word", "L04", 6, -.15))]),
 (5, "FEAST", "feast", 5.8, .5, [("L05", .15)], [("A", 0), ("B", ("word", "L05", 4, -.12)), ("C", ("word", "L05", 7, -.1))]),
 (6, "BREAD", "feast", 4.2, .15, [("L06", .3), ("L07", .25)], [("A", 0), ("B", ("line", "L07", -.12))]),
 (7, "PIANEAR", "feast", 2.6, 1.15, [("L08", .3)]),
 (8, "NIGHT", "night", 4.8, .5, [("L09", .2)], [("A", 0), ("B", ("word", "L09", 4, -.15))]),
 (9, "RAIN", "rain", 4.0, .3, [("L10", .1)], [("A", 0), ("B", ("word", "L10", 5, -.15))]),
 (10, "BOWL10", "chapel", 5.0, .3, [("L11", .7), ("L12", .4)], [("A", 0), ("B", ("line", "L12", -.15))]),
 (11, "FRIAR11", "chapel", 5.4, .75, [("L13", .15)], [("A", 0), ("B", ("word", "L13", 4, -.15)), ("C", ("word", "L13", 9, -.1))]),
 (12, "ALTAR", "church", 3.4, .35, [("L14", .6), ("L15", .45)], [("A", 0), ("B", ("line", "L15", -.3))]),
 (13, "COUNT", "church", 3.6, .35, [("L16", .55)], [("A", 0), ("B", ("word", "L16", 1, -.35)), ("C", ("word", "L16", 2, -.12))]),
 (14, "RINGON", "church", 4.0, .55, [("L17", .1)], [("A", 0), ("B", ("word", "L17", 4, -.15))]),
 (15, "BEND", "church", 2.2, .3, [("L18", .35)]),
 (16, "WAX", "church", 4.2, 0, [("L19", 1.25)], [("A", 0), ("B", .95), ("C", ("after", "L19", .7))]),
 (17, "PUSH", "church", 2.8, .5, [("L20", .05)], [("A", 0), ("B", ("word", "L20", 3, -.1))]),
 (18, "TEAR", "church", 3.0, 0, [], [("A", 0), ("B", 1.45)]),
 (19, "OVERPIA", "violet", 3.4, .7, [("L21", .7)]),
 (20, "AISLE", "violet", 4.6, .8, [("L22", .35), ("L23", .75)], [("A", 0), ("B", ("line", "L23", -.4))]),
 (21, "COUGH", "violet", 2.3, 0, [], [("A", 0), ("B", 1.35)]),
 (22, "YEARS", "violet", 6.0, 1.1, [("L24", .25)], [("A", 0), ("B", ("word", "L24", 4, -.2)), ("C", ("word", "L24", 8, -.1))]),
 (23, "THUMB23", "violet", 4.8, 0, [("L25", .2)], [("A", 0), ("B", 2.6), ("C", 3.75)]),
 (24, "DOOR24", "dusk", 4.0, .7, [("L26", .3)], [("A", 0), ("B", ("word", "L26", 4, -.15))]),
 (25, "CLOTH25", "feast50", 4.6, .4, [("L27", .2)], [("A", 0), ("B", ("word", "L27", 6, -.15))]),
 (26, "GRAND", "feast50", 3.2, .85, [("L28", .35)], [("A", 0), ("B", ("after", "L28", .0))]),
 (27, "KEY50", "feast50", 5.0, 1.35, [("L29", .25)], [("A", 0), ("B", ("word", "L29", 1, -.2))]),
 (28, "BLACK", "feast50", .7, 0, [])]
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
    run = isinstance(tail, tuple); t1 = F(max(t0 + mn, L[tail[1]]["words"][tail[2]][1] + tail[3])) if run else F(max(t0 + mn, t + tail if ls else 0)); q = dict(shot=n, t0=F(t0), t1=t1, mood=mood, view=view)
    if len(s) > 6:
        def at_(f):
            if not isinstance(f, tuple): return t0 + f
            if f[0] == "line": return L[f[1]]["at"] + f[2]
            if f[0] == "after": return L[f[1]]["voEnd"] + f[2]
            return L[f[1]]["words"][min(f[2], len(L[f[1]]["words"]) - 1)][1] + f[3]
        st = [F(at_(f)) for _, f in s[6]]; q["framings"] = [[k, st[z], st[z+1] if z + 1 < len(st) else t1] for z, (k, _) in enumerate(s[6])]
    sh.append(q); t0 = t1
END = t0
# MARKS: the moments picture AND sound share (board seconds). Nobody types one of these again.
by = {q["shot"]: q for q in sh}; T = lambda n, *v: [round(by[n]["t0"] + x, 3) for x in v]; after = lambda i, *v: [round(L[i]["voEnd"] + x, 3) for x in v]; end = lambda n, v: round(by[n]["t1"] + v, 3)
w_ = lambda i, k, v=0: round(L[i]["words"][min(k, len(L[i]["words"]) - 1)][1] + v, 3)
fr = lambda n, k: next(a for q, a, b in by[n]["framings"] if q == k)
f_ = lambda n, k, *v: [round(fr(n, k) + x, 3) for x in v]
marks = dict(
 cutoff=[w_("L01", 5, .28)], shh2=[L["L02"]["at"]], lips2=f_(2, "B", .25), ringUp3=f_(3, "A", .3), touch3=f_(3, "B", .2), bite3=[w_("L03", 13, .05)], stump3=f_(3, "D", .15), eye3=f_(3, "D", .5),
 hold4=T(4, .35), white4=f_(4, "B", .1, .5, .95), inst=[f_(4, "B", .4)[0], T(8, .9)[0]], dance5=T(5, 0), fold5=f_(5, "B", .3), stroke5=f_(5, "C", .25), pull6=T(6, .1), cut6=T(6, .5, 1.1, 1.7) + f_(6, "B", .15, .5, .85, 1.15), knife7=[w_("L08", 3, .2)],
 clock8=T(8, .3, 1.3, 2.3, 3.3), look8=f_(8, "B", .7), run9=T(9, 0), door9=f_(9, "B", .3), reach10=T(10, .4), shadow10=[after("L11", -.1)[0]], step11=T(11, .3, 1.0), shape11=f_(11, "B", .1), back11=f_(11, "C", .1, .55, 1.0),
 ask12=[L["L14"]["at"]], yes12=[L["L15"]["at"]], glove13=T(13, 0), three=[L["L16"]["words"][0][1]], four=[L["L16"]["words"][1][1]], five=[L["L16"]["words"][2][1]], slide14=T(14, .15), SLID=[w_("L17", 3, .15)], smile14=f_(14, "B", .5), bend15=T(15, .1), near15=T(15, 1.0),
 drip=T(16, .05, .5) + f_(16, "B", .3), sag16=[w_("L19", 1)], FALL=[after("L19", .3)[0]], roll16=[fr(16, "C"), end(16, -.1)], grab17=T(17, .1), HISS=[w_("L20", 6, .1)], smoke17=[w_("L20", 6, .1)],
 scream=T(18, .75), rise18=f_(18, "B", 0), low19=T(19, .1), bench19=T(19, .15, .5, .95, 1.5), silence20=[L["L23"]["at"] - .4], cough=T(21, .55, .85) + [after("L27", -.05)[0]], red21=f_(21, "B", .25),
 gold22=f_(22, "B", .3), cheek22=f_(22, "C", .1), open23=T(23, .35, .8), ringOff23=T(23, 1.55), close23=f_(23, "B", .1), CLINK=f_(23, "C", .3), walk24=T(24, 0), lookBack24=f_(24, "B", .5), spot25=T(25, .4), laugh26=T(26, .1), glove26=f_(26, "B", .15), shh27=[L["L29"]["at"]], stroke27=f_(27, "B", .3), eyes27=[after("L29", .25)[0]], black=T(28, 0))
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-bn/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, marks=marks, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}" for q in sh)); print("first 10 s over 2.7:", [q["shot"] for q in sh if q["t0"] < 10.8 and q["t1"] - q["t0"] > 2.7])
