#!/usr/bin/env python3
# La Cegua: timing (1x board clock; posted = 1x / 1.08), from Yuki-onna's. Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-ce/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/la-cegua/vo"; OUT = ROOT + "/out/legend-ce/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L02": [.42], "L04": [.35, .22], "L05": [.4], "L08": [.45], "L11": [.25, .5, .25], "L16": [.4], "L18": [.45], "L20": [.45], "L21": [.35], "L25": [.35], "L27": [.42]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("line", line, d) | ("after", line, s))])
S = [
 (1, "FACE", "ride", 2.2, .5, [("L01", .12)], [("A", 0)]),
 (2, "BUCK", "ride", 2.9, .55, [("L02", .2)], [("A", 0), ("B", ("word", "L02", 4, -.12))]),
 (3, "EAR", "ride", 3.6, .55, [("L03", .2)], [("A", 0), ("B", ("word", "L03", 6, -.15))]),
 (4, "VOICE", "dusk", 4.4, .5, [("L04", .2)], [("A", 0), ("B", ("word", "L04", 6, -.1)), ("C", ("word", "L04", 10, -.12))]),
 (5, "BOLT", "ride", 3.6, .55, [("L05", .15)], [("A", 0), ("B", ("word", "L05", 5, -.15))]),
 (6, "BITE", "dark", 1.9, 0, [], [("A", 0)]),
 (7, "BAG", "ride", 4.3, .35, [("L06", .15)], [("A", 0), ("B", ("word", "L06", 3, -.1)), ("C", ("word", "L06", 7, -.1))]),
 (8, "THROW", "ride", 3.8, .55, [("L07", .3)], [("A", 0), ("B", ("word", "L07", 4, -.1))]),
 (9, "PICK", "ride", 3.6, 0, [], [("A", 0), ("B", 1.75)]),
 (10, "LOST", "fog", 5.4, .55, [("L08", .35)], [("A", 0), ("B", ("word", "L08", 11, -.25))]),
 (11, "GIRL", "girl", 3.3, 1.0, [("L09", 1.15)], [("A", 0), ("B", ("line", "L09", -.12))]),
 (12, "HAND", "girl", 2.6, .5, [("L10", .45)], [("A", 0)]),
 (13, "CHOICE", "girl", 5.0, .6, [("L11", .2)], [("A", 0), ("B", ("word", "L11", 8, -.2)), ("C", ("word", "L11", 11, -.1))]),
 (14, "PAST", "girl", 3.7, .85, [("L12", .75)], [("A", 0), ("B", ("word", "L12", 4, -.1))]),
 (15, "ASK", "girl", 4.4, .9, [("L13", .2), ("L14", .6)], [("A", 0), ("B", ("line", "L14", -.3)), ("C", ("after", "L14", .12))]),
 (16, "ARMS", "near", 3.3, 1.5, [("L15", .35)], [("A", 0), ("B", ("after", "L15", .2))]),
 (17, "CHIN", "near", 3.8, .5, [("L16", .3), ("L17", .5)], [("A", 0), ("B", ("line", "L17", -.2))]),
 (18, "WAVE", "near", 3.6, .55, [("L18", .3)], [("A", 0), ("B", ("word", "L18", 5, -.12))]),
 (19, "LOOK", "near", 3.4, .8, [("L19", .4)], [("A", 0), ("B", ("after", "L19", .05))]),
 (20, "FINGERS", "near", 5.4, .7, [("L20", 1.5)], [("A", 0), ("B", 1.15), ("C", ("line", "L20", -.05)), ("D", ("word", "L20", 4, -.15))]),
 (21, "ROAD", "girl", 3.2, .6, [("L21", .4)], [("A", 0), ("B", ("word", "L21", 1, -.15))]),
 (22, "KICK", "girl", 4.2, 1.0, [("L22", .5)], [("A", 0), ("B", ("after", "L22", -.1))]),
 (23, "DOOR", "house", 3.2, .5, [("L23", .3)], [("A", 0), ("B", ("word", "L23", 4, -.1))]),
 (24, "LATE", "house", 2.4, .65, [("L24", .45)], [("A", 0)]),
 (25, "RELIEF", "house", 3.6, .45, [("L25", .3)], [("A", 0), ("B", ("word", "L25", 6, -.1))]),
 (26, "SILL", "house", 3.4, 1.35, [("L26", .5)], [("A", 0), ("B", ("after", "L26", .45))]),
 (27, "SMILE", "house", 4.6, .75, [("L27", .75)], [("A", 0)]),
 (28, "PAPA", "dark", 2.0, .7, [("L28", .95)], [("A", 0), ("BLACK", ("after", "L28", .2))])]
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
fr = f0; A = lambda n: T0[n]
cues = dict(
 buck2=[A(2) + .05, A(2) + .75], pull2=[fr(2, "B") + .1, fr(2, "B") + .6, fr(2, "B") + 1.1], clicks3=[round(q[1], 3) for q in L["L03"]["words"]], cut4=fr(4, "C"), bolt5=fr(5, "A"), whips5=[round(fr(5, "B") + .12 + .24 * i, 3) for i in range(7)],
 open6=[A(6) + .1, A(6) + 1.5], press7=A(7) + .1, bag7=fr(7, "B") + .25, tear7=fr(7, "C") + .5, throw8=A(8) + .12, letgo8=wd("L07", 3) + .05, fall8=[fr(8, "B") + .3, fr(8, "B") + 1.15], ticks9=[A(9) + .35, A(9) + .95, A(9) + 1.45, fr(9, "B") + .35, fr(9, "B") + 1.0, fr(9, "B") + 1.5],
 ticks10=[A(10) + .2, A(10) + .85, A(10) + 1.6, A(10) + 2.5], stop10=A(10) + 2.7, cry11=A(11), look11=vo("L09") + .1, hand12=[A(12), A(12) + .35], die12=wd("L10", 0) + .1, stop14=wd("L12", 1) + .1, drop15=fr(15, "C") + .15, close16=[A(16) + .05, A(16) + .55], breath16=fr(16, "B") + .75, near17=fr(17, "B"),
 wave18=[A(18) + .5, fr(18, "B")], down19=fr(19, "B") + .1, open20=[A(20) + .55, fr(20, "B") + .5, fr(20, "C") + .45], set20=fr(20, "D"), call22=[A(22) + .1, vo("L22") + .35], kick22=wd("L22", 3), go22=wd("L22", 7), door23=A(23) + .1, scream23=fr(23, "B") + .15, still24=A(24), laugh25=A(25) + .1, back25=fr(25, "B"),
 seeds26=[A(26) + .25, A(26) + .5, A(26) + .8], ticks26=[vo("L26") + .1, vo("L26") + .32, vo("L26") + .6], face26=fr(26, "B") + .35, smile27=[A(27) + .15, vo("L27") - .1], ember27=wd("L27", 6), crack27=[A(27) + .5, wd("L27", 6) - .1, vo("L27") + .1], call28=L["L28"]["at"], black=fr(28, "BLACK"))
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-ce/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, black=cues["black"], cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
