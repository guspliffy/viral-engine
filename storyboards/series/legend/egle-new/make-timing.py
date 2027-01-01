#!/usr/bin/env python3
# Eglė, Queen of Serpents: timing (1x board clock; posted = 1x / 1.08), from the Satori's. Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-eq/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/egle-new/vo"; OUT = ROOT + "/out/legend-eq/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L03": [.35], "L04": [.3, .35, .45], "L05": [.45], "L07": [.3], "L13": [.3], "L14": [.25], "L16": [.3], "L17": [.4], "L19": [.4], "L20": [.55], "L21": [.35], "L23": [.35], "L24": [.4], "L27": [.35], "L28": [.4], "L30": [.6, .6], "L31": [.25, .25, .3], "L34": [.35], "L36": [.45]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("line", line, d) | ("after", line, s))])
S = [
 (1, "CUT", "dawn", 2.7, .35, [("L01", .05)], [("A", 0)]),
 (2, "CALL", "dawn", 2.0, .75, [("L02", .3)], [("A", 0), ("B", ("line", "L02", .55))]),
 (3, "ASKS", "dawn", 2.8, .2, [("L03", .15)], [("A", 0), ("B", ("word", "L03", 4, -.12))]),
 (4, "SECRET", "dawn", 4.0, .3, [("L04", .35)], [("A", 0), ("B", ("word", "L04", 4, -.12)), ("C", ("word", "L04", 9, -.12))]),
 (5, "DEEP", "deep", 4.4, .35, [("L05", .2)], [("A", 0), ("B", ("word", "L05", 11, -.15))]),
 (6, "GOODGIRL", "dawn", 2.3, .9, [("L06", .3)], [("A", 0)]),
 (7, "FOAM", "dawn", 3.0, .25, [("L07", .35)], [("A", 0), ("B", ("word", "L07", 3, -.12))]),
 (8, "ANDRED", "dawn", 1.9, .45, [("L08", .4)], [("A", 0)]),
 (9, "NEVER", "dawn", 1.6, .35, [("L09", .25)], [("A", 0)]),
 (10, "WARM", "dawn", 3.0, .4, [("L10", .35)], [("A", 0), ("B", ("word", "L10", 5, -.1))]),
 (11, "CRY", "dawn", 2.0, .3, [("L11", .55)], [("A", 0)]),
 (12, "NOTLONG", "dawn", 1.9, .6, [("L12", .35)], [("A", 0)]),
 (13, "LOOK", "dawn", 2.9, .7, [("L13", .15)], [("A", 0), ("B", ("word", "L13", 1, .25))]),
 (14, "JUMP", "dawn", 2.9, 0, [], [("A", 0), ("B", 1.2)]),
 (15, "GOBACK", "dawn", 2.2, .5, [("L14", .35)], [("A", 0)]),
 (16, "STILLCANT", "dawn", 1.9, .5, [("L15", .3)], [("A", 0)]),
 (17, "UNDER", "deep", 3.0, 0, [], [("A", 0)]),
 (18, "SCREAM", "dawn", 2.8, .7, [("L16", .95)], [("A", 0), ("B", ("line", "L16", -.12))]),
 (19, "EYE", "deep", 1.5, 0, [], [("A", 0)]),
 (20, "ABOAT", "dawn", 3.8, .5, [("L17", 1.15)], [("A", 0), ("B", ("line", "L17", -.12))]),
 (21, "THESEA", "rise", 3.7, 0, [], [("A", 0), ("B", 1.25)]),
 (22, "YOUCALLED", "rise", 3.0, .45, [("L18", 1.1)], [("A", 0), ("B", ("line", "L18", -.12))]),
 (23, "PUSH", "rise", 3.4, .35, [("L19", 1.25)], [("A", 0), ("B", ("line", "L19", -.12))]),
 (24, "JAWS", "rise", 4.0, .7, [("L20", .75)], [("A", 0), ("B", ("word", "L20", 7, -.15))]),
 (25, "LAYDOWN", "rise", 3.2, .6, [("L21", 1.25)], [("A", 0)]),
 (26, "SHADOWS", "rise", 2.8, 0, [], [("A", 0)]),
 (27, "SWAMHOME", "grey", 3.4, .6, [("L22", 1.9)], [("A", 0), ("C", .95), ("B", ("line", "L22", -.15))]),
 (28, "MAMA", "late", 3.0, .3, [("L23", .45)], [("A", 0), ("B", ("word", "L23", 4, -.1))]),
 (29, "WONTLISTEN", "late", 2.7, .4, [("L24", .25)], [("A", 0), ("B", ("word", "L24", 3, -.12))]),
 (30, "CALLS", "late", 2.5, .45, [("L25", 1.1)], [("A", 0)]),
 (31, "RED", "drain", 3.4, 1.35, [("L26", 1.25)], [("A", 0), ("B", ("after", "L26", .05))]),
 (32, "ONLYYOU", "drain", 2.7, .4, [("L27", .5)], [("A", 0), ("B", ("word", "L27", 3, -.12))]),
 (33, "FIST", "drain", 2.4, 0, [], [("A", 0), ("B", 1.25)]),
 (34, "TELLME", "tree", 3.0, .45, [("L28", .4)], [("A", 0)]),
 (35, "ISAIDIT", "tree", 1.8, .5, [("L29", .75)], [("A", 0)]),
 (36, "CURSE", "tree", 3.6, .6, [("L30", .3)], [("A", 0), ("B", ("word", "L30", 4, -.2))]),
 (37, "ROOTS", "tree", 4.4, 1.1, [("L31", .25)], [("A", 0), ("B", ("word", "L31", 1, -.1)), ("C", ("word", "L31", 5, -.12))]),
 (38, "LITTLETREE", "tree", 2.9, .45, [("L32", 1.0)], [("A", 0), ("B", ("line", "L32", -.12))]),
 (39, "TAKEBACK", "tree", 2.8, .45, [("L33", 1.05)], [("A", 0)]),
 (40, "STAY", "tree", 4.0, 1.75, [("L34", .45)], [("A", 0), ("B", ("after", "L34", .1))]),
 (41, "AGAIN", "tree", 3.2, .6, [("L35", 1.1)], [("A", 0)]),
 (42, "TREMBLE", "tree", 4.8, 1.3, [("L36", .7)], [("A", 0), ("B", ("word", "L36", 6, -.12))])]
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
            if f[0] == "end": return L[f[1]]["words"][f[2]][2] + f[3]
            if f[0] == "after": return L[f[1]]["voEnd"] + f[2]
            return L[f[1]]["words"][min(f[2], len(L[f[1]]["words"]) - 1)][1] + f[3]
        st = [F(at_(f)) for _, f in s[6]]; q["framings"] = [[k, st[z], st[z+1] if z + 1 < len(st) else t1] for z, (k, _) in enumerate(s[6])]
    sh.append(q); t0 = t1
END = t0
T0 = {q["shot"]: q["t0"] for q in sh}; T1 = {q["shot"]: q["t1"] for q in sh}; f0 = lambda n, name: next(q[1] for s_ in sh if s_["shot"] == n for q in s_["framings"] if q[0] == name); wd = lambda i, n: L[i]["words"][n][1]; vo = lambda i: L[i]["voEnd"]
# CUES: one list for picture and sound (board seconds)
fr = f0; A = lambda n: T0[n]; we = lambda i, n: L[i]["words"][n][2]
cues = dict(glint1=A(1) + .9, hands2=A(2) + .05, dull2=fr(2, "B"), bend3=A(3) + .1, tip3=A(3) + .7, clap4=A(4) + .08, blade4=fr(4, "B") + .5, breath5=A(5) + .3, stroke6=A(6) + .15, wave6=A(6) + .8, third6=A(6) + 1.0, fourth6=A(6) + 1.6, blow7=A(7) + .15, wipe7=fr(7, "B") + .1, stop8=A(8) + .25, tilt9=A(9) + .05, drop9=A(9) + .6, rub10=A(10), rise10=[fr(10, "B") + .15 + .28 * i for i in range(6)], think11=A(11) + .1, pull11=wd("L11", 1), nod12=A(12) + .15, thumb12=vo("L12") - .1, point13=A(13) + .05, seen13=A(13) + .5, back13=fr(13, "B"), land14=[A(14) + .5, A(14) + 1.0], legs14=fr(14, "B"), step14=[fr(14, "B") + .2 + .33 * i for i in range(5)], wave15=A(15) + .1, palm16=A(16) + .15, knock17=[A(17) + .35 + .62 * i for i in range(4)], stumble17=A(17) + 1.6, inhale18=A(18) + .15, scream18=L["L16"]["at"], hands18=vo("L16") + .1, eye19=A(19) + .18, tip20=A(20) + .15, thud20=A(20) + .7, hold20=fr(20, "B"), nod20=wd("L17", 5), run21=A(21) + .05, stand21=fr(21, "B") + .1, crown21=fr(21, "B") + .9, fall22=A(22) + .2, down22=A(22) + .15, stop22=fr(22, "B") - .1, push23=A(23) + .1, arm23=fr(23, "B") + .05, blade23=fr(23, "B") + .55, rear24=A(24) + .02, open24=A(24) + .3, look24=fr(24, "B") + .25, lay25=A(25) + .15, sand25=A(25) + 1.1, up26=A(26) + .5, down26=A(26) + 1.35, spray26=A(26) + 1.55, wave26=A(26) + 1.7, open27=A(27) + .15, pick27=fr(27, "C") + .2, turn27=fr(27, "B") + .1, drip27=fr(27, "B") + .4, run28=[A(28) + .22 * i for i in range(7)], hide28=fr(28, "B") + .1, turn29=fr(29, "B") + .1, ears29=fr(29, "B") + .55, kneel30=A(30) + .1, hand30=A(30) + .7, wave31=A(31) + .3, red31=A(31) + .6, foam31=fr(31, "B"), eyes32=fr(32, "B") + .1, shake33=A(33) + .1, open33=fr(33, "B"), drop33=fr(33, "B") + .25, splash33=fr(33, "B") + .62, hand34=A(34) + .1, up35=A(35) + .15, stop36=fr(36, "B") - .3, sea36=fr(36, "B") + .1, roots37=fr(37, "B"), bark37=fr(37, "B") + .7, leaves37=fr(37, "C") + .1, mouth37=vo("L31") - .35, hat38=fr(38, "B") - .1, throw39=A(39) + .1, tear39=[A(39) + .9, A(39) + 1.6, A(39) + 2.2], look40=A(40) + .15, needles40=fr(40, "B") + .1, plait40=fr(40, "B") + .6, crack40=[fr(40, "B") + .15, fr(40, "B") + .7, fr(40, "B") + 1.2], kneel41=A(41) + .2, hand41=A(41) + .7, one42=A(42) + .25, all42=fr(42, "B") - .35, pull42=fr(42, "B") + .3, end42=vo("L36"))
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-eq/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
