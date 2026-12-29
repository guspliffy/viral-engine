#!/usr/bin/env python3
# The Yellow Weasel: timing (1x board clock; posted = 1x / 1.08), from Yuki-onna's. Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-yw/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/huang-daxian/vo"; OUT = ROOT + "/out/legend-yw/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L02": [0.2, 0.35], "L05": [0.2, 0.2, 0.45], "L06": [0.3], "L07": [0.3], "L08": [0.4], "L09": [0.35], "L12": [0.4, 0.2, 0.35], "L14": [0.5], "L16": [0.55], "L20": [0.55], "L22": [0.2], "L23": [0.45, 0.95], "L24": [0.7, 0.7]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("line", line, d) | ("after", line, s))])
S = [
 (1, "GLASS", "night", 2.3, .5, [("L01", .1)], [("A", 0)]),
 (2, "WRISTS", "night", 3.6, .6, [("L02", .15)], [("A", 0), ("B", ("word", "L02", 5, -.12))]),
 (3, "ALMOST", "night", 1.5, .45, [("L03", .4)], [("A", 0)]),
 (4, "MISSING", "night", 2.4, 1.25, [("L04", .2)], [("A", 0), ("B", ("after", "L04", .12))]),
 (5, "BEFORE", "night", 5.0, .6, [("L05", .25)], [("A", 0), ("B", ("word", "L05", 7, -.2)), ("C", ("word", "L05", 10, -.1))]),
 (6, "VOICE", "night", 3.2, 1.35, [("L06", .15)], [("A", 0), ("B", ("after", "L06", .1))]),
 (7, "MORNING", "morn", 3.6, 1.2, [("L07", .95)], [("A", 0), ("B", ("word", "L07", 5, -.15))]),
 (8, "FENCE", "morn", 3.0, .45, [("L08", .2)], [("A", 0)]),
 (9, "TOUCHED", "morn", 4.6, .5, [("L09", .12)], [("A", 0), ("B", ("word", "L09", 7, -.12))]),
 (10, "NOVOICE", "morn", 4.6, 2.75, [("L10", .15)], [("A", 0), ("B", ("after", "L10", .95)), ("C", ("after", "L10", 1.95))]),
 (11, "THROAT", "morn", 4.6, .75, [("L11", .25)], [("A", 0), ("B", ("word", "L11", 8, -.1))]),
 (12, "DOOR", "near", 4.2, .6, [("L12", .75)], [("A", 0), ("B", ("word", "L12", 3, -.15))]),
 (13, "GAP", "near", 4.6, .5, [("L13", .25)], [("A", 0), ("B", ("word", "L13", 8, -.12))]),
 (14, "PAPERHAND", "near", 6.6, 1.15, [("L14", .25), ("L15", .5)], [("A", 0), ("B", ("word", "L14", 4, -.15)), ("C", ("word", "L14", 8, -.1)), ("D", ("line", "L15", -.3)), ("E", ("after", "L15", .15))]),
 (15, "HOLES", "near", 5.0, .75, [("L16", .25)], [("A", 0), ("B", ("word", "L16", 8, -.2)), ("C", ("word", "L16", 12, -.1))]),
 (16, "INSIDE", "near", 3.4, .6, [("L17", 1.75)], [("A", 0), ("B", ("line", "L17", -.2))]),
 (17, "HUNDRED", "near", 4.4, .95, [("L18", .35), ("L19", .75)], [("A", 0), ("B", ("line", "L19", -.4)), ("C", ("after", "L19", .2))]),
 (18, "LEAN", "near", 4.8, .55, [("L20", .25)], [("A", 0), ("B", ("word", "L20", 9, -.2))]),
 (19, "DIE", "stop", 2.4, .85, [("L21", .7)], [("A", 0)]),
 (20, "TWOHANDS", "near", 3.3, 0, [], [("A", 0), ("B", 1.15), ("C", 2.15)]),
 (21, "HOLDING", "near", 3.6, 1.2, [("L22", .35)], [("A", 0), ("B", ("word", "L22", 3, -.1)), ("C", ("after", "L22", .2))]),
 (22, "COUGH", "near", 3.7, 0, [], [("A", 0), ("B", 2.1)]),
 (23, "HAT", "after", 6.6, 1.0, [("L23", .1)], [("T", 0), ("A", ("word", "L23", 5, -.08)), ("B", ("word", "L23", 7, .12)), ("C", ("word", "L23", 11, -.2))]),
 (24, "BENCH", "y1", 4.7, .7, [("L24", .3)], [("A", 0), ("B", ("word", "L24", 3, -.25)), ("C", ("word", "L24", 6, -.25))]),
 (25, "GRAVE", "snow", 3.8, .8, [("L25", .7)], [("A", 0), ("B", ("word", "L25", 5, -.15))]),
 (26, "LAST", "city", 3.4, 1.3, [("L26", .75)], [("A", 0), ("B", ("after", "L26", .18)), ("BLACK", ("after", "L26", .85))])]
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
fr = f0; vo23 = L["L23"]["words"][10][2]; A = lambda n: T0[n]
cues = dict(palms1=0.02, creak2=[A(2) + .1, A(2) + .9], tailor2=fr(2, "B"), smile3=A(3) + .25, taps4=[round(fr(4, "B") + .16 + .17 * i, 3) for i in range(5)], paws5=A(5) + .1, hat5=[fr(5, "B") + .05, fr(5, "B") + .55], bow5=[fr(5, "B") + .3, fr(5, "B") + 1.1], bow6=[fr(6, "B") + .1, fr(6, "B") + .55], gone6=fr(6, "B") + .72,
 cough7=[A(7) + .12, A(7) + .5], prints7=fr(7, "B"), fence8=A(8), grab9=A(9) + .05, tap9=wd("L09", 4) - .2, hands9=fr(9, "B"), cut10=vo("L10"), mute10=[vo("L10"), T1[10]], empty10=fr(10, "C"), throat11=A(11) + .2, lull11=[fr(11, "B") - 1.2, T1[11]],
 pat12=[A(12) + .1, A(12) + .4], lift13=[A(13) + .7, A(13) + 1.5], fingers13=A(13) + 1.6, cough13=[fr(13, "B") + .3, fr(13, "B") + .7], pull14=fr(14, "B") + .35, palm14=fr(14, "C") + .45, letgo14=fr(14, "E") + .15, drop14=fr(14, "E") + .42, tear15=fr(15, "B") + .12, slide15=[fr(15, "C") + .1, T1[15] - .05],
 bend16=[A(16) + .1, A(16) + 1.5], step17=[A(17) + .1, A(17) + .8], stop17=[fr(17, "C"), T1[17]], palm18=A(18) + .5, lean18=[fr(18, "B"), T1[18]], hush19=[A(19), T1[19]], reach20=[A(20) + .2, A(20) + 1.0], close20=fr(20, "B") + .4, slip20=fr(20, "C") + .35,
 look21=[A(21) + .1, wd("L22", 1)], turn21=[wd("L22", 2), wd("L22", 3)], cough21=[fr(21, "C") + .25, fr(21, "C") + .62], open22=A(22) + .25, cough22=[A(22) + .75, A(22) + 1.15], fall22=fr(22, "B") + .3, land22=fr(22, "B") + .85, roll23=[fr(23, "A") - .1, fr(23, "A") + .85], mei23=round(vo23 + .12, 3), breath23=fr(23, "C") + .3,
 bench24=[A(24), fr(24, "B"), fr(24, "C")], lull24=[A(24), T1[24] - .3], wind25=A(25), move25=fr(25, "B") + .6, palms26=A(26) + .05, black=fr(26, "BLACK"))
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-yw/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, black=cues["black"], cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
