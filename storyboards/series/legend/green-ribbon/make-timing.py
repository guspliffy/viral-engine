#!/usr/bin/env python3
# The Green Ribbon: timing (1x board clock; posted = 1x / 1.08). Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-gr/vo and timing.json.
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/green-ribbon/vo"; OUT = ROOT + "/out/legend-gr/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L01": [0.25, 0.25], "L04": [0.45], "L06": [0.3, 0.45], "L07": [0.25, 0.4], "L08": [0.2], "L16": [0.3], "L17": [0.6], "L18": [0.45], "L19": [0.45], "L20": [0.25, 0.55, 0.3], "L21": [0.25, 0.5]}
# Words by index in <take>.words.json. min seconds = the picture's own time (silent beats stay, STORY.md's table is the film). shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("after", line, s) | ("line", line, d))])
S = [
 (1, "KEY", "tv", 2.1, ("run", "L01", 5, -.06), [("L01", .08)]), (2, "KNOT", "tv", 1.75, 0, []), (3, "WAKE", "tv", 2.4, .55, [("L02", .45)]),
 (4, "DROP", "tv", 2.2, .75, [("L03", .15)]), (5, "HOLDNECK", "tv", 2.4, .3, [("L04", .4)]),
 (6, "MIRROR", "morning", 4.6, .75, [("L05", .3), ("L06", .4)], [("A", 0), ("B", ("line", "L06", -.15))]),
 (7, "TABLE", "dinner", 3.7, .9, [("L07", .15)], [("A", 0), ("B", ("word", "L07", 5, -.15))]),
 (8, "LUNGE", "dinner", 3.2, .6, [("L08", .95)], [("A", 0), ("B", .8)]),
 (9, "GLASS9", "tv", 3.0, .75, [("L09", .75)], [("A", 0), ("B", ("word", "L09", 4, -.05))]),
 (10, "PHOTO", "tv", 3.4, .45, [("L10", .4)], [("A", 0), ("B", ("word", "L10", 5, -.2))]),
 (11, "SHAKE", "tv", 4.0, 1.1, [("L11", .7)], [("A", 0), ("B", ("after", "L11", -.05))]),
 (12, "KITCHEN", "kitchen", 3.9, 1.1, [("L12", .15)], [("A", 0), ("B", ("word", "L12", 5, -.15))]),
 (13, "BLADE", "tv", 3.0, .5, [("L13", .3)], [("A", 0), ("B", ("word", "L13", 6, -.45))]),
 (14, "WAIT", "tv", 2.4, 0, []), (15, "HALL", "tv", 3.2, 0, [], [("A", 0), ("B", 1.7)]),
 (16, "EAR", "tv", 3.0, .6, [("L14", 1.1)], [("A", 0), ("B", ("word", "L14", 2, .1))]), (17, "SNIP", "tv", 1.6, 0, [], [("A", 0), ("B", .5)]),
 (18, "CARPET", "tv", 3.7, .7, [("L15", .35)], [("A", 0), ("B", ("word", "L15", 4, -.15))]),
 (19, "OPEN", "tv", 3.4, .5, [("L16", 1.15)], [("A", 0), ("B", ("word", "L16", 1, -.1))]),
 (20, "FINGER", "tv", 1.6, 0, []), (21, "RISE", "tv", 2.8, 0, [], [("A", 0), ("B", 1.55)]), (22, "THREADS", "tv", 2.7, 0, [], [("A", 0), ("B", 1.5)]),
 (23, "TVGLASS", "tv", 3.4, 1.35, [("L17", .3)], [("A", 0), ("B", ("after", "L17", .1))]),
 (24, "ROAD", "road", 3.4, .5, [("L18", .3)], [("A", 0), ("B", ("word", "L18", 3, .1))]),
 (25, "RIP", "road", 4.6, .8, [("L19", .75)], [("A", 0), ("B", ("word", "L19", 4, -.15))]),
 (26, "LAUGH", "road", 4.9, .7, [("L20", .3)], [("A", 0), ("B", ("word", "L20", 8, -.15))]),
 (27, "OTHER", "tv", 3.4, .4, [("L21", .1)], [("A", 0), ("B", ("word", "L21", 5, -.12))]),
 (28, "ONEHAND", "tv", 4.9, 1.6, [("L22", .5)], [("A", 0), ("B", ("word", "L22", 2, -.1)), ("C", ("after", "L22", .55))]),
 (29, "FORGIVE", "tv", 2.1, .3, [("L23", .75)]), (30, "LOOP", "tv", 3.2, 0, [], [("A", 0), ("B", 1.0)]), (31, "AIR", "tv", 1.2, 0, []),
 (32, "DEAD", "tv", 1.9, 0, [], [("A", 0), ("B", .95)]), (33, "HANDS", "tv", 1.5, .95, [("L24", .25)]),
 (34, "LAST", "tv", 3.2, .85, [("L25", .75)], [("A", 0), ("BLACK", ("after", "L25", .45))])]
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
 pull=T(1, .15, 1.35), swing1=T(1, .5), knot2=T(2, .1), slide2=T(2, .4), wake3=T(3, 0), line4=[after("L03", .05)[0]], drop4=[after("L03", .4)[0]], smileout5=T(5, .1), push6=[w_("L06", 1, .1)], kiss6=[after("L06", .1)[0]],
 loose7=[after("L07", -.1)[0]], jump8=T(8, .05), plates8=T(8, .3, .42, .7), grab8=f_(8, "B", .05), collar9=T(9, .25), snap9=[end(9, -.25)], thumb10=T(10, .3), stop10=f_(10, "B", .4), shake11=T(11, .1), catch11=f_(11, "B", .3), lift12=f_(12, "B", .2), set12=[end(12, -.5)],
 take13=T(13, .2), behind13=f_(13, "B", .4), slide14=T(14, .4), step15=T(15, .25, 1.0, 1.75, 2.5), swing16=T(16, .2), grip16=f_(16, "B", .15), open17=T(17, .1), SNIP=f_(17, "B", .55), thud18=T(18, .05), drop18=f_(18, "B", .6), strand18=[end(18, -.45)],
 hair19=T(19, .15), eyes19=T(19, .7), creak20=T(20, .3), snatch21=T(21, .1), rise21=T(21, .15), hug21=f_(21, "B", .1), scream21=f_(21, "B", .3), tear22=T(22, .1, .45, .8, 1.1), tip22=f_(22, "B", .1), straight23=f_(23, "B", .15), click23=f_(23, "B", .55), kneel23=f_(23, "B", .7),
 cans24=T(24, .1, .5, .9, 1.3), skid24=f_(24, "B", .15), white24=[end(24, -.35)], rip25=T(25, .35), tie25=f_(25, "B", .3), eyes26=T(26, .15), knot26=[end(26, -.6)], pull27=T(27, .15, 1.25) + f_(27, "B", .4), thread28=T(28, .15), slip28=[after("L22", .3)[0]], crawl28=f_(28, "C", .05), miss28=[end(28, -.45)],
 see29=T(29, .15), letgo30=T(30, .1), loop30=f_(30, "B", .1), grab31=T(31, .03), breath31=T(31, .2), open32=T(32, .1), dead32=f_(32, "B", .3), hands33=[after("L24", -.1)[0]], pull34=[T(34, .1)[0], after("L25", .15)[0]], eyes34=T(34, .5), black=[fr(34, "BLACK")])
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-gr/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, marks=marks, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}" for q in sh)); print("first 10 s over 2.7:", [q["shot"] for q in sh if q["t0"] < 10.8 and q["t1"] - q["t0"] > 2.7])
