#!/usr/bin/env python3
# The Pocong: timing (1x board clock; posted = 1x / 1.08), from Rozafa's. Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-pcg/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/pocong/vo"; OUT = ROOT + "/out/legend-pcg/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L26": [0.12, 0.3, 0.42], "L19": [0.55], "L20": [0.45], "L33": [0.45, 0.4], "L02": [0.22, 0.4], "L06": [0.3, 0.3], "L11": [0.55, 0.45, 0.4], "L25": [0.3, 0.3, 0.3, 0.3], "L32": [0.35]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("line", line, d) | ("after", line, s))])
S = [
 (1, "FACE", "moon", 2.45, .3, [("L01", .2)], [("A", 0)]),
 (2, "CHEEK", "moon", 2.6, .4, [("L02", .3)], [("A", 0), ("B", ("word", "L02", 1, -.1))]),
 (3, "BUNDLE", "moon", 3.75, .3, [("L03", .25)], [("A", 0), ("B", ("word", "L03", 2, -.1)), ("C", ("word", "L03", 4, -.1))]),
 (4, "NEVER", "moon", 2.5, .4, [("L04", .3)], [("A", 0), ("B", ("word", "L04", 2, -.05))]),
 (5, "HELP", "moon", 4.0, .35, [("L05", .5)], [("A", 0), ("B", ("word", "L05", 3, -.12)), ("C", ("word", "L05", 7, -.1))]),
 (6, "FEET", "moon", 3.9, .75, [("L06", .1)], [("A", 0), ("B", ("word", "L06", 4, -.35))]),
 (7, "GRAVE", "burial", 3.7, .35, [("L07", .15)], [("A", 0), ("B", ("word", "L07", 4, -.1))]),
 (8, "FORGET", "burial", 3.3, .8, [("L08", .2)], [("A", 0), ("B", ("word", "L08", 3, -.1))]),
 (9, "SAID", "moon", 1.8, .4, [("L09", .3)], [("A", 0)]),
 (10, "DIDSHE", "moon", 1.8, .75, [("L10", .45)], [("A", 0)]),
 (11, "HANDS", "moon", 5.0, .6, [("L11", .1)], [("A", 0), ("B", ("word", "L11", 4, -.35)), ("C", ("word", "L11", 8, -.3))]),
 (12, "PULL", "moon", 2.6, .4, [("L12", .15)], [("A", 0), ("B", ("word", "L12", 3, -.1))]),
 (13, "HURT", "moon", 2.0, .15, [("L13", .1)], [("A", 0)]),
 (14, "SORRY", "moon", 3.4, .5, [("L14", .55)], [("A", 0), ("B", ("word", "L14", 1, -.12))]),
 (15, "BRUISE", "moon", 2.6, .85, [("L15", .4)], [("A", 0), ("B", ("after", "L15", -.35))]),
 (16, "KNOCK", "moon", 4.3, .8, [("L16", 2.05)], [("A", 0), ("B", ("word", "L16", 3, -.1))]),
 (17, "LINE", "deep", 3.2, .35, [("L17", .55)], [("A", 0), ("B", ("word", "L17", 4, -.08))]),
 (18, "NOBODY", "deep", 1.8, .4, [("L18", .25)], [("A", 0)]),
 (19, "SSH", "deep", 2.8, .45, [("L19", .45)], [("A", 0)]),
 (20, "ALWAYS", "deep", 2.7, .7, [("L20", .3)], [("A", 0), ("B", ("word", "L20", 1, -.05))]),
 (21, "FOURTH", "deep", 3.8, .55, [("L21", .1)], [("A", 0), ("B", ("word", "L21", 2, -.1))]),
 (22, "TIGHT", "deep", 2.6, 1.0, [("L22", .25)], [("A", 0), ("B", ("after", "L22", .05))]),
 (23, "DOOR", "warm", 2.9, .7, [("L23", .25)], [("A", 0)]),
 (24, "HUG", "warm", 4.0, .5, [("L24", .5)], [("A", 0)]),
 (25, "YEARS", "sick", 5.6, .55, [("L25", .1)], [("A", 0), ("B", ("word", "L25", 5, -.12)), ("C", ("word", "L25", 7, -.12)), ("D", ("word", "L25", 8, -.12)), ("E", ("word", "L25", 9, -.12)), ("F", ("after", "L25", .02))]),
 (26, "DEAD", "warm", 2.9, .5, [("L26", .35)], [("A", 0)]),
 (27, "NEARLY", "warm", 2.9, .95, [("L27", 1.3)], [("A", 0)]),
 (28, "GROUND", "rain", 4.4, 1.35, [("L28", 1.5)], [("A", 0), ("B", ("after", "L28", .1))]),
 (29, "RIP", "white", 4.4, .7, [("L29", .1)], [("A", 0), ("B", ("word", "L29", 6, -.12))]),
 (30, "BREATH", "white", 4.0, .3, [("L30", 1.25)], [("A", 0), ("B", ("word", "L30", 0, -.1))]),
 (31, "EMPTY", "white", 3.8, .3, [("L31", .25)], [("A", 0), ("B", ("word", "L31", 4, -.08))]),
 (32, "SEVEN", "leaves", 6.0, .5, [("L32", .45)], [("A", 0), ("B", ("word", "L32", 4, -.4)), ("C", ("word", "L32", 9, -.1))]),
 (33, "SCREAM", "leaves", 2.6, .45, [("L33", .05)], [("A", 0)]),
 (34, "LAMP", "lamp", 3.0, .7, [("L34", .7)], [("A", 0), ("B", ("word", "L34", 3, -.05))]),
 (35, "LAST", "lamp", 4.6, 1.9, [("L35", .7)], [("A", 0)])]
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
cues = dict(sink1=.9, reach2=fr(2, "B"), hop3=[A(3) + .5, fr(3, "B") + .95], hide4=fr(4, "B") + .15, listen5=A(5) + .2, tip5=fr(5, "B"), ankle5=fr(5, "C") + .35, tug6=[A(6) + .25, A(6) + .8, A(6) + 1.3], knot1=fr(6, "B") - .06, step6=fr(6, "B") + .3, ties7=[fr(7, "B") + .25, fr(7, "B") + 1.0], palm8=A(8) + .3, nod8=fr(8, "B") + .75, earth8=T1[8] - .55, creak10=vo("L10") + .15,
 knot2=wd("L11", 1) + .05, knot3=wd("L11", 3) + .05, out11=fr(11, "B") + .25, shut11=wd("L11", 9) - .05, pull12=A(12), heels12=[fr(12, "B"), T1[12]], twist13=A(13), letgo14=A(14) + .1, stroke14=[fr(14, "B") + .2, T1[14] - .5], lift15=A(15) + .5, back15=fr(15, "B"), knock16=[A(16) + .75, A(16) + 1.12, A(16) + 1.49], away16=fr(16, "B") + .2, light17=A(17) + .22, arms18=A(18) + .1, finger19=A(19) + .3, push20=A(20) + .3, draw20=fr(20, "B"),
 knot4=wd("L21", 1) + .1, hair21=wd("L21", 1) + .3, touch21=fr(21, "B") + 1.2, dig22=A(22), step22=vo("L22") + .35, stop23=A(23) + .1, hug24=A(24), box24=A(24) + .3, bell25=[round(x, 3) for x in (A(25) + .15, fr(25, "B"), fr(25, "C"), fr(25, "D"), fr(25, "E"), fr(25, "F"))], turn26=A(26) + .15, tuck27=[A(27) + .3, T1[27] - .5], knock28=[A(28) + .4, A(28) + .77, A(28) + 1.14], smooth28=fr(28, "B"), pull29=[A(29) + .5, fr(29, "B")], rip29=wd("L29", 8), breath30=A(30) + .12, wrists30=fr(30, "B"),
 fall31=A(31) + .1, run31=fr(31, "B"), crack32=fr(32, "B") + .7, down32=fr(32, "C") + .1, scream33=[wd("L33", 0), wd("L33", 1), wd("L33", 2)], lamp34=A(34), rise34=fr(34, "B"), finger35=wd("L35", 0), strip35=vo("L35") + .35)
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-pcg/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
