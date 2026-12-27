#!/usr/bin/env python3
# The bowl of rings: timing (1x board clock; posted = 1x / 1.08). Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-br/vo and timing.json.
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/succubus-house/vo"; OUT = ROOT + "/out/legend-br/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L01": [0.45], "L02": [0.45], "L03": [0.3], "L05": [0.5, 0.35, 0.55], "L08": [0.3, 0.4], "L10": [0.4], "L11": [0.45, 0.5], "L12": [0.45], "L13": [0.35], "L14": [0.5], "L15": [0.5], "L16": [0.45], "L18": [0.55], "L19": [0.5, 0.4, 0.5], "L21": [0.3, 0.65], "L22": [0.45]}
# THE LENGTH IS LOCKED (STORY.md, ~108 s): min seconds = the table's times, silent beats stay. shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("after", line, s))])
S = [
 (1, "THRESH", "porch", 1.0, 0, []), (2, "BOWL", "porch", 3.6, .1, [("L01", .02)], [("A", 0), ("B", ("word", "L01", 9, -.12))]), (3, "OUTLOOK", "porch", 3.2, .2, [("L02", .15)], [("A", 0), ("B", ("word", "L02", 6, -.2))]), (4, "DIG", "porch", 1.05, 0, []),
 (5, "INTO", "porch", 3.4, .2, [("L03", .25), ("L04", .25)], [("A", 0), ("B", ("after", "L03", .1))]), (6, "FRIAR", "porch", 4.4, .3, [("L05", .15)], [("A", 0), ("B", ("word", "L05", 2, -.1)), ("C", ("word", "L05", 10, -.15))]),
 (7, "CORR", "gold", 4.6, .4, [("L06", .3)], [("A", 0), ("B", ("word", "L06", 10, -.1))]), (8, "INSIDE", "gold", 2.8, .3, [("L07", .5)]), (9, "NICHE", "gold", 5.8, .5, [("L08", .5)], [("A", 0), ("B", ("word", "L08", 8, -.12))]),
 (10, "HALF", "gold", 2.0, .3, [("L09", .35)]), (11, "HANDOUT", "gold", 2.8, .7, [("L10", .15)]), (12, "RUN", "gold", 5.6, .25, [("L11", .1)], [("A", 0), ("B", ("word", "L11", 8, -.15)), ("C", ("word", "L11", 13, -.12))]),
 (13, "ROOM", "room", 4.6, .5, [("L12", 1.0)], [("A", 0), ("B", ("word", "L12", 4, -.1))]), (14, "FACES", "room", 2.3, 0, []), (15, "REFUSE", "room", 3.6, .55, [("L13", .85)]), (16, "FIST", "room", 3.0, 0, [], [("A", 0), ("B", 1.7)]), (17, "KNEEL", "room", 2.6, .35, [("L14", .55)]),
 (18, "LOOK", "room", 2.8, 0, [], [("A", 0), ("B", 1.2)]), (19, "TEAR", "room", 2.6, 0, []), (20, "MONSTER", "violet", 3.6, .7, [("L15", 1.0)]), (21, "DRAG", "violet", 2.6, 0, []),
 (22, "OUTSIDE", "porch", 4.8, .45, [("L16", .3)], [("A", 0), ("B", ("word", "L16", 11, -.15))]), (23, "NOFRIAR", "porch", 1.4, .5, [("L17", .15)]), (24, "FOOT", "porch", 2.2, 0, []), (25, "HANDS", "porch", 5.0, .9, [("L18", .3)], [("A", 0), ("B", ("word", "L18", 6, -.2))]),
 (26, "MOUNTAIN", "out", 6.6, .5, [("L19", .25)], [("A", 0), ("B", ("word", "L19", 4, -.15)), ("C", ("word", "L19", 12, -.1))]), (27, "WINDOWS", "out", 4.0, .4, [("L20", .3)]),
 (28, "BEDROOM", "home", 6.4, .8, [("L21", .35)], [("A", 0), ("B", ("word", "L21", 6, -.1)), ("C", ("word", "L21", 14, -.3))]), (29, "KNOCK", "home", 2.3, 0, []), (30, "LISTEN", "home", 2.0, .4, [("L22", .3)]), (31, "DOOR", "moon", 4.0, .8, [("L23", 1.7)]),
 (32, "RINGOFF", "moon", 4.2, 0, [], [("A", 0), ("B", 1.0), ("C", 1.85)]), (33, "BLACK", "moon", 2.0, 0, [])]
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
marks = dict(
 clink=T(1, .5) + T(27, .95, 2.0, 3.05) + T(33, .32), spin=[T(2, 0)[0], T(2, 1.5)[0]], boots=T(2, .35, .95), shadow2=[w_("L01", 9), end(2, 0)], run3=T(3, 0), digIn=[w_("L02", 6, -.1)], creep=[w_("L02", 9), end(3, 0)], lift4=T(4, .05), touch4=T(4, .42), jerk4=T(4, .52),
 smile5=[w_("L03", 1)], throat=[w_("L04", 2)], pull6=T(6, .02), ringLight=[w_("L05", 4), w_("L05", 12, -.1)], heads7=T(7, .5, .95, 1.4, 1.85, 2.3), turn7=[w_("L06", 11, .1)], tear8=T(8, .1), step8=T(8, .55), rock8=T(8, .8), catch8=T(8, 1.25), look8=T(8, 2.0),
 chin9=[w_("L08", 6)], stroke9=[w_("L08", 9)], call10=[L["L09"]["at"]], spin10=T(10, .75), hand11=T(11, .1), burn11=[after("L10", .1)[0]], stop12=[w_("L11", 8, -.15)], cloth12=[w_("L11", 15)],
 curtain=T(13, .15), smile13=[after("L12", .05)[0]], stroke=T(14, .5) + T(15, 2.6) + T(16, .35, 1.25, 2.2), inst=T(14, .8) + T(15, 2.9) + T(16, .6, 1.5, 2.5), offer15=T(15, .1), fist15=T(15, .7), pry16=T(16, .1, .9, 1.8), kneel17=T(17, 0), look18=T(18, .45), open18=T(18, 1.35), CLICK=T(18, 2.25),
 smoke19=T(19, .1), lookUp19=T(19, .6), tear19=T(19, 1.0), scream=T(19, 1.55), rise20=T(20, 0), drag21=T(21, .1, .7, 1.3, 1.9), back22=T(22, .9), kneel22=[w_("L16", 11, .1)], lift22=[w_("L16", 13, .1)], out22=[w_("L16", 13, .3)], no23=[L["L17"]["at"]], foot24=[T(24, .35)[0], T(24, 1.0)[0]], step24=T(24, 1.7),
 hands25=T(25, .7) + [w_("L18", 3), w_("L18", 6), w_("L18", 8), w_("L18", 10)], white25=[w_("L18", 6), end(25, 0)], gate26=[w_("L19", 12)], turn26=[w_("L19", 21, -.1)], win27=T(27, 0, 1.25, 2.3), thumb28=[w_("L21", 6), w_("L21", 9), w_("L21", 12)], pushRing=[w_("L21", 13, .2)], KNOCK=T(29, .3, .85, 1.4), cover29=T(29, 1.0),
 lift30=[L["L22"]["at"] + .55], open31=T(31, .15), hand31=[after("L23", .1)[0]], feet32=T(32, 0), old32=T(32, 1.0), turn32=[T(32, 2.1)[0], T(32, 3.9)[0]], black=T(33, 0))
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-br/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, marks=marks, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}" for q in sh)); print("first 10 s over 2.7:", [q["shot"] for q in sh if q["t0"] < 10.8 and q["t1"] - q["t0"] > 2.7])
