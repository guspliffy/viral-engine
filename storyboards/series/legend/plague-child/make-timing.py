#!/usr/bin/env python3
# Pesta, the plague child: timing (1x board clock; posted = 1x / 1.08). Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-pc/vo and timing.json.
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/pesta/new-story-2026-12-27/vo"; OUT = ROOT + "/out/legend-pc/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L01": [0.3], "L05": [0.45], "L10": [0.55], "L11": [0.3, 0.5], "L12": [1.0], "L14": [0.25, 0.3], "L15": [0.4], "L16": [0.45], "L26": [0.55, 0.3], "L28": [0.12], "L29": [0.45, 0.6, 0.6], "L30": [0.3], "L34": [0.35], "L35": [0.25]}
# THE LENGTH: STORY.md's table is the film, silent beats stay. shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("after", line, s))])
S = [
 (1, "FACE0", "yard", 2.2, .2, [("L01", .1)], [("FACE0", 0), ("ASK0", ("word", "L01", 4, -.06))]), (2, "NEIGH", "yard", 1.4, .15, [("L02", .15)]), (3, "SMILE", "yard", 1.9, .3, [("L03", .35)]), (4, "SWEEP", "yard", 2.95, .2, [("L04", .35)], [("SWEEP", 0), ("HOUSE", 1.6)]),
 (5, "WINDOW", "yard", 3.6, .35, [("L05", .35)], [("A", 0), ("B", ("word", "L05", 4, -.12))]), (6, "LINE", "yard", 1.5, 0, []), (7, "LATCH", "warm", 2.2, .1, [("L06", .45)]), (8, "OPEN", "yard", 3.0, .4, [("L07", .85)], [("OPEN", 0), ("COMEIN", ("word", "L07", 4, -.15))]),
 (9, "BUN", "warm", 2.8, .3, [("L08", .35), ("L09", .1)]), (10, "JAW", "warm", 3.5, .35, [("L10", .35)], [("A", 0), ("B", ("word", "L10", 7, -.15))]), (11, "FACE", "warm", 4.4, .35, [("L11", .3)], [("A", 0), ("B", ("word", "L11", 10, -.15))]),
 (12, "ASK", "warm", 3.6, .35, [("L12", .3), ("L13", .3)], [("ASK", 0), ("SPOON", ("word", "L12", 2, -.1))]), (13, "PULL", "warm", 4.4, .25, [("L14", .08), ("L15", .15)], [("PULL", 0), ("HANDS13", ("word", "L15", 3, -.2))]),
 (14, "TABLE", "uneasy", 3.8, .3, [("L16", .35)], [("TABLE", 0), ("TEETH", ("word", "L16", 4, -.2))]), (15, "RIBBON", "uneasy", 3.8, .45, [("L17", .5), ("L18", .3)], [("RIBBON", 0), ("STARE", ("after", "L17", .15))]), (16, "CHAIR", "uneasy", 3.2, .95, [("L19", .25)]),
 (17, "FLAMES", "uneasy", 2.6, 0, [], [("FLAMES", 0), ("LASH", 1.35)]), (18, "BASKET", "uneasy", 2.9, .3, [("L20", .2), ("L21", .45)]), (19, "NOD", "uneasy", 2.4, 0, [("L22", .15)], [("NOD", 0), ("SKIP", ("after", "L22", .1))]),
 (20, "BOLT", "uneasy", 2.6, 0, [], [("BOLT", 0), ("LEAN", 1.25)]), (21, "LEAN", "cold", 3.3, 0, [], [("LEAN", 0), ("WRIST", 1.2)]), (22, "BEHIND", "cold", 2.6, .55, [("L23", .75)]), (23, "SHUT", "cold", 3.0, .9, [("L24", .7)]),
 (24, "GOWN", "cold", 2.6, .5, [("L25", .3)]), (25, "TAKE", "cold", 5.0, .35, [("L26", .4)], [("TAKE", 0), ("QUESTION", ("word", "L26", 6, -.35))]), (26, "RAKE", "cold", 2.2, .5, [("L27", .75), ("L28", .06)]), (27, "HAIR", "cold", 2.8, 0, [], [("HAIR", 0), ("CHANGE", 1.4)]),
 (28, "FINGER", "ember", 4.4, .8, [("L29", .3)], [("FINGER", 0), ("WHO", ("word", "L29", 7, -.25))]), (29, "TWO", "ember", 3.4, .6, [("L30", .45)]), (30, "MAMA", "ember", 4.2, 1.1, [("L31", 1.5), ("L32", .55)], [("MAMA", 0), ("YES", ("line", "L32", -.25))]),
 (31, "BEDTOP", "bed", 4.3, .6, [("L33", .5)]), (32, "PILLOW", "morning", 3.0, .6, [("L34", .4)]), (33, "WAKE", "morning", 2.9, 0, [], [("WAKE", 0), ("STOVE", 1.35)]), (34, "STOVE", "morning", 2.6, .45, [("L35", .8)], [("STOVE", 0), ("TURN", .7)]),
 (35, "MOM35", "morning", 2.6, 0, []), (36, "BLACK", "morning", 1.4, 0, [])]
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
 breathStop=T(1, 0), creak=T(2, .2) + T(3, .5), tilt1=T(1, .1), claw2=[T(2, 0)[0], end(2, 0)], bend2=T(2, 0), wide3=[T(3, .1)[0], T(3, 1.2)[0]], turn3=[T(3, .3)[0], end(3, -.1)], stroke=[T(4, .15)[0], T(4, 1.7)[0]], dark=[T(4, .75)[0], T(4, 2.15)[0], T(4, 2.35)[0]], crawl4=T(4, 1.0),
 hands5=T(5, .1), twist5=[w_("L05", 4, .05), w_("L05", 7)], drum5=[w_("L05", 7)], wave5=[after("L05", -.1)[0]], KNOCK=T(7, .12, .5, .88), latch7=T(7, .3), slam7=T(7, 0), door8=T(8, 0), pull8=[w_("L07", 4)], sink9=[T(9, .3)[0], L["L08"]["voEnd"]], bun9=[after("L08", -.12)[0]],
 jaw10=[T(10, .1)[0], T(10, .9)[0]], gulp10=T(10, 1.35), smile10=[w_("L10", 7, .1)], feel11=T(11, .8, 2.0, 3.2), tune11=T(11, 0), stop12=[after("L12", 0)[0] - 99], breath12=[w_("L12", 2, .25)], spoon12=[w_("L12", 2)], point13=T(13, .2), hands13=[w_("L15", 3)],
 see14=T(14, .35), creak14=T(14, .2), stripes14=[w_("L16", 4, -.2)], tie15=T(15, .3), pull15=[after("L17", .3)[0]], stop15=T(15, .1), touch16=[after("L19", .1)[0]], look16=[after("L19", .4)[0]], creak16=[after("L19", .3)[0]], fire17=T(17, .15), lash17=T(17, 1.35), shake18=T(18, .2),
 nod19=[L["L22"]["at"]], hop19=[after("L22", .2)[0], after("L22", .55)[0], after("L22", .9)[0]], slam20=T(20, .12), bolt20=T(20, .6), chair20=T(20, 1.3), laugh20=T(20, 1.9), see21=T(21, .35), reach21=T(21, .8), grab21=[T(21, 1.6)[0], T(21, 2.75)[0]], creak21=T(21, 1.65),
 behind22=T(22, 0), woodDrop=T(22, .2), turn22=T(22, .35), look23=T(23, .5), low23=T(23, 0), gown24=T(24, .35), hug24=T(24, 1.3), take25=T(25, .2), down25=[T(25, 1.0)[0], w_("L26", 6)], reach25=[w_("L26", 6), w_("L26", 11)], yawn26=T(26, .05), jump26=[L["L27"]["voEnd"] - .16], clap26=[L["L27"]["voEnd"]], shiver27=T(27, .1), up27=T(27, .8), wall27=T(27, 1.6), rake27=T(27, 2.15),
 eyes28=[T(28, .3)[0], w_("L29", 1, -.2)], finger28=[w_("L29", 2, -.15)], who28=[w_("L29", 7)], laugh29=T(29, .2), stroke29=T(29, .7), look29=T(29, .3), point30=T(30, .7), mama30=[L["L31"]["at"]], turn30=[L["L32"]["at"] - .2], tune30=[L["L32"]["at"]],
 scrape31=[T(31, .7)[0], end(31, -.15)], pass31=[w_("L33", 4, .2)], elsa31=[end(31, -1.0)], bird32=T(32, .15), hollow32=[w_("L34", 3)], pot33=T(33, .3), smile33=T(33, .7), stop34=T(34, .3), turn34=[T(34, .1)[0], T(34, .95)[0]], eyes35=[T(35, .9)[0], T(35, 1.7)[0]], black=T(36, 0))
marks["stop12"] = [L["L12"]["at"]]
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-pc/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, marks=marks, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}" for q in sh)); print("first 10 s over 2.7:", [q["shot"] for q in sh if q["t0"] < 10.8 and q["t1"] - q["t0"] > 2.7])
