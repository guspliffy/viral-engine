#!/usr/bin/env python3
# Which one is your dog: timing (1x board clock; posted = 1x / 1.08). Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-lh/vo and timing.json.
import json, os, wave, sys
import numpy as np
# CUT=licked-hand-told: the second cut (its own lines.json, timing.json, shots.json = the rows of S that differ); the same in score.py and licked-mix.mjs.
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../.."); CUT = os.environ.get("CUT", "licked-hand"); HERE = ROOT + "/storyboards/series/legend/" + CUT; TOLD = CUT != "licked-hand"
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/licked-hand/" + ("told/vo" if TOLD else "vo"); OUT = ROOT + ("/out/legend-lh-told/vo" if TOLD else "/out/legend-lh/vo"); os.makedirs(OUT, exist_ok=True)
GAP = {"L01": [0.5], "L05": [0.45], "L15": [0.5], "L11": [0.25, 0.25], "L18": [0.3], "L19": [0.3], "L16": [0.4], "L24": [0.45], "L23": [0.6, 0.6], "L29": [0.6], "L30": [0.45]}
# THE LENGTH IS LOCKED (STORY.md, ~100 s): min seconds = the table's times, silent beats stay. shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("after", line, s))])
# tail = ("word", line, n, d): the shot ends ON that word and the line runs on into the next picture (1 -> 2)
S = [
 (1, "FLOOR", "lamp", 1.9, ("word", "L01", 8, -.06), [("L01", .12)]), (2, "FACE", "lamp", 1.5, .3, []), (3, "OVERDOOR", "lamp", 1.15, 0, []), (4, "BEDSIDE", "lamp", 1.9, 1.35, [("L02", .1)], [("A", 0), ("B", ("after", "L02", .42))]),
 (5, "OVERDOOR", "lamp", .9, ("word", "L03", 3, -.07), [("L03", .28)]), (6, "BEDSIDE", "lamp", 2.5, 0, []), (7, "CLOSE", "lamp", 1.8, .4, [("L04", .2)]), (8, "CLOSE", "lamp", 2.2, .4, [("L05", .25)]), (9, "DOORDOG", "lamp", 1.2, 0, []),
 (10, "BEDWIDE", "lamp", 2.6, .7, [("L06", .95)]), (11, "BEDWIDE", "lamp", 3.4, .9, [("L07", .3)], [("A", 0), ("B", 1.3)]), (12, "FIGHT", "lamp", 2.0, 0, []), (13, "TWODOGS", "floor", 2.5, .3, [("L08", .75)]), (14, "PUZZLE", "floor", 2.3, 1.05, [("L09", .35)]),
 (15, "TWODOGS", "floor", 3.8, .35, [("L10", 1.75)], [("A", 0), ("B", 1.45)]), (16, "LAP", "floor", 2.4, 0, []), (17, "SCREAM", "floor", 2.4, .3, [("L11", .08)]), (18, "DOORDOG", "floor", 2.4, 0, []), (19, "DOORIN", "floor", 3.2, 0, []),
 (20, "HALLSIDE", "hall", 2.4, .5, [("L12", .25)]), (21, "FLOOR", "shut", 2.8, .7, [("L13", .8)]),
 # THE REAL LEGEND as a look back (Jonny, 26 Dec 2026): 40-46 stand between 21 and 22, 47 between 25 and 26. The list order is the film's order, the number is only a name.
 (40, "FLOOR", "old", 2.2, .15, [("L26", .35)]), (41, "BEDWIDE", "old", 2.6, .3, [("L27", .15)]), (42, "FACE", "old", 2.6, .3, [("L28", .15)]), (43, "HALLSIDE", "oldday", 4.4, .75, [("L29", .25)], [("A", 0), ("B", ("word", "L29", 6, -.2))]),
 (44, "PUZZLE", "old", 3.4, .75, [("L30", .25)]), (45, "PUZZLE", "old", 2.2, .3, [("L31", .3)]), (46, "PUZZLE", "old", 2.6, .95, [("L32", .5)]), (22, "FACE", "shut", 3.4, 1.0, [("L14", .55)]), (23, "PALM", "shut", 3.0, .9, [("L15", .35)]), (24, "FIVE", "shut", 3.0, 0, []),
 (25, "RISE", "shut", 3.4, .35, [("L16", 1.3)]), (47, "RISE", "shut", 2.4, .55, [("L33", .2)]), (26, "MUZZLE", "shut", 3.0, .9, [("L17", .95)]), (27, "THING", "shut", 4.4, .5, [("L24", .3)]), (28, "DOORIN", "shut", 2.6, 0, []), (29, "KEY", "shut", 2.0, 0, []),
 (30, "TWOGIRLS", "open", 3.8, 1.1, [("L18", .75)]), (31, "DOGFACE", "open", 2.6, .6, [("L20", .3)]), (32, "SNIFF", "open", 3.0, .7, [("L25", .75)]), (33, "TWOFACES", "open", 2.6, .85, [("L21", 1.0)]), (34, "DOORDOG", "open", 1.2, 0, []),
 (35, "TWOGIRLS", "open", 2.8, .7, [("L22", 1.25)]), (36, "DOGFACE", "open", 2.0, 0, [], [("A", 0), ("B", .85)]), (37, "SMILE", "open", 3.0, .45, [("L23", .3)]), (38, "DOGFACE", "open", 2.7, 0, [], [("A", 0), ("B", .75), ("C", 1.75)]),
 (39, "HALLEND", "hall", 3.7, 0, [], [("A", 0), ("BLACK", 2.9)])]
if TOLD:
    R = json.load(open(HERE + "/shots.json")); GAP.update(R["gap"])
    for k, r in R["shots"].items(): j = next(j for j, s in enumerate(S) if s[0] == int(k)); S[j] = S[j][:3] + (r["min"], r["tail"], [tuple(q) for q in r["lines"]]) + (([(a, tuple(b) if isinstance(b, list) else b) for a, b in r["framings"]],) if "framings" in r else S[j][6:])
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
    run = isinstance(tail, tuple); t1 = F(max(t0 + mn, L[tail[1]]["words"][tail[2]][1] + tail[3])) if run else F(max(t0 + mn, t + tail if ls else (L["L01"]["voEnd"] + tail if n == 2 else 0))); q = dict(shot=n, t0=F(t0), t1=t1, mood=mood, view=view)
    if len(s) > 6:
        def at_(f):
            if not isinstance(f, tuple): return t0 + f
            if f[0] == "line": return L[f[1]]["at"] + f[2]
            if f[0] == "after": return L[f[1]]["voEnd"] + f[2]
            return L[f[1]]["words"][min(f[2], len(L[f[1]]["words"]) - 1)][1] + f[3]
        st = [F(at_(f)) for _, f in s[6]]; q["framings"] = [[k, st[z], st[z+1] if z + 1 < len(st) else t1] for z, (k, _) in enumerate(s[6])]
    sh.append(q); t0 = t1
END = t0
# L19 = the thing screams the same words at the same moment as L18 (another take); same start, same shot
d, voiced, W, dr = take("L19"); at = L["L18"]["at"]; draft += ["L19"] if dr else []
L["L19"] = dict(who="T", text=lines["L19"][2], at=at, dur=d, voEnd=round(at + voiced[-1][1], 3), voiced=[[round(at+p, 3), round(at+q, 3)] for p, q in voiced], words=[[w, round(at+p, 3), round(at+q, 3)] for w, p, q in W])
# MARKS: the moments picture AND sound share (board seconds). Nobody types one of these again.
by = {q["shot"]: q for q in sh}; T = lambda n, *v: [round(by[n]["t0"] + x, 3) for x in v]; after = lambda i, *v: [round(L[i]["voEnd"] + x, 3) for x in v]; end = lambda n, v: round(by[n]["t1"] + v, 3)
marks = dict(
 lick=sorted(T(40, .3, 1.3, 2.2) + T(42, .4, 1.35, 2.3) + T(1, 0, .72, 1.44, 2.16) + T(2, .62, 1.24) + T(3, .55) + T(6, 2.0) + T(16, .45) + T(21, .45, 1.9) + T(22, .15, .8, 1.4, 1.95) + T(27, .35, 1.65, 2.95)), lickSoft=T(22, .15, .8, 1.4, 1.95),
 drop=T(3, .25) + after("L09", .75) + T(18, .6) + T(31, 1.9), bump=after("L02", .04), snoutOut=after("L02", .5), step=T(5, .3), sit=T(9, .28) + T(34, .28), THUMP=T(10, .22) + T(35, .55), nose=T(6, .2),
 crawl=[T(11, 0)[0], T(11, 2.6)[0]], faceHit=T(11, 1.9), fight=T(12, .15, .7, 1.25), lampFall=T(12, .4), lampStop=T(13, .5), tilt=after("L09", .08), ballRoll=T(15, .2), ballLay=T(15, 2.7), jump=T(16, 1.15), teethGo=T(18, .15), walk18=[T(18, .8)[0], end(18, 0)],
 doorShut=T(19, .3), keyLock=T(19, .8), hindUp=[T(19, .95)[0], T(19, 1.5)[0]], turnRound=T(19, 2.45), smileStops=T(22, 2.35), scratch=[after("L15", .15)[0], end(23, -.25)], palm=T(24, .9), close=[T(24, 1.7)[0], T(24, 2.5)[0]],
 fade=T(40, .1), eyes41=[after("L27", -.45)[0]], stand43=T(43, 1.1), dead43=T(43, 0)[:0] + [round(L["L29"]["words"][6][1] - .2, 3)], write44=[round(L["L30"]["words"][k][1], 3) for k in (6, 7, 8, 9)], men45=T(45, .1), stay46=[round(L["L32"]["words"][2][1] - .3, 3), round(L["L32"]["words"][4][1], 3)], back22=T(22, 0), shadow47=T(47, .3),
 rise=[T(25, .1)[0], T(25, 1.9)[0]], riseHit=T(25, 1.0), become=T(27, .6, 1.9, 3.2), bang=T(28, .12, .72, 1.3, 1.95), keyGrab=T(29, .35), face2=[T(29, .5)[0], T(29, 1.3)[0]], keyTurn=T(29, 1.55), doorOpen=T(30, .08), lookL=T(31, .7), lookR=T(31, 1.5),
 sniffL=T(32, .35), sniffR=T(32, 1.35), teethUp=T(36, .1), growlStop=T(38, .12), walk38=[T(38, .95)[0], end(38, 0)], smile39=T(39, .5), tongue39=T(39, 1.0), doorFall=T(39, 2.25), doorClick=T(39, 2.75), black=T(39, 2.9))
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-lh/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, marks=marks, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}" for q in sh)); print("first 10 s over 2.7:", [q["shot"] for q in sh if q["t0"] < 10.8 and q["t1"] - q["t0"] > 2.7])
