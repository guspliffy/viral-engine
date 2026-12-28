#!/usr/bin/env python3
# The Demon Lover: timing (1x board clock; posted = 1x / 1.08), from the Headless Mule's. Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-dl/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/demon-lover/vo"; OUT = ROOT + "/out/legend-dl/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L01": [0.26, 0.2], "L02": [0.2, 0.25], "L03": [0.4], "L04": [0.24], "L09": [0.3], "L10": [0.4], "L11": [0.2], "L12": [0.45], "L13": [0.2], "L14": [0.95, 0.4], "L16": [0.25], "L17": [0.3, 0.35], "L19": [0.2, 0.5], "L20": [0.25, 0.45], "L21": [0.45, 0.6], "L25": [0.6], "L26": [0.3, 0.35], "L28": [0.2, 0.3], "L29": [0.35], "L32": [0.2]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("line", line, d) | ("after", line, s))])
S = [
 (1, "WINDOW", "candle", 3.6, .35, [("L01", .1)], [("A", 0), ("B", ("word", "L01", 5, -.1))]),
 (2, "HERSIDE", "candle", 3.0, .55, [("L02", .15)], [("A", 0), ("B", ("word", "L02", 3, .35))]),
 (3, "NEDSEES", "candle", 3.6, .75, [("L03", .45)], [("A", 0), ("B", ("word", "L03", 1, -.15))]),
 (4, "HILL", "ship", 4.4, .55, [("L04", .75)], [("A", 0), ("B", ("word", "L04", 3, -.05))]),
 (5, "WAITED", "candle", 3.6, .5, [("L05", .35), ("L06", .3)], [("A", 0), ("B", ("line", "L06", -.12))]),
 (6, "TOLD", "candle", 3.9, .6, [("L07", .3), ("L08", 1.0)], [("A", 0), ("B", ("after", "L07", .3))]),
 (7, "CURTAIN", "candle", 6.0, 1.25, [("L09", .3), ("L10", .55)], [("A", 0), ("B", ("word", "L09", 2, -.1)), ("C", ("after", "L09", .3)), ("D", ("after", "L10", .1))]),
 (8, "WASHTUB", "day", 6.4, .95, [("L11", .55), ("L12", .5)], [("A", 0), ("B", ("after", "L11", .25)), ("C", ("word", "L12", 5, -.3))]),
 (9, "CONFESS", "candle", 6.6, .75, [("L13", .4), ("L14", .75)], [("A", 0), ("B", ("after", "L13", .3)), ("C", ("word", "L14", 3, -.35)), ("D", ("word", "L14", 6, -.1))]),
 (10, "LETSGO", "candle", 2.4, .4, [("L15", .3)]),
 (11, "FOREHEAD", "candle", 7.0, .7, [("L16", .5), ("L17", .75), ("L18", .7)], [("A", 0), ("B", ("line", "L17", -.4)), ("C", ("line", "L18", -.3))]),
 (12, "THREAT", "candle", 4.6, 1.0, [("L19", .2)], [("A", 0), ("B", ("word", "L19", 4, -.12)), ("C", ("after", "L19", -.15))]),
 (13, "KISS", "candle", 4.6, .5, [("L20", 2.6)], [("A", 0), ("B", 1.35), ("C", ("line", "L20", -.2))]),
 (14, "DOORSTEP", "candle", 6.6, .8, [("L21", .7)], [("A", 0), ("B", ("word", "L21", 6, -.15)), ("C", ("word", "L21", 13, -.15))]),
 (15, "ABOARD", "ship", 4.2, .5, [("L22", .7), ("L23", .45)], [("A", 0), ("B", ("line", "L23", -.3))]),
 (16, "NOTJAMES", "ship", 4.8, .55, [("L24", .4), ("L25", 1.95)], [("A", 0), ("B", ("after", "L24", .15)), ("C", ("after", "L24", 1.05))]),
 (17, "MAST", "ship", 5.1, 1.4, [("L26", .8)], [("A", 0), ("B", ("after", "L26", -.02)), ("C", ("after", "L26", .88))]),
 (18, "FALLS", "deep", 3.2, .3, [("L27", .3)], [("A", 0), ("B", ("word", "L27", 6, -.1))]),
 (19, "TURNED", "candle", 4.4, .5, [("L28", .95)], [("A", 0), ("B", ("word", "L28", 3, -.1))]),
 (20, "IFHE", "candle", 3.4, .45, [("L29", .25)], [("A", 0), ("B", ("word", "L29", 3, -.08))]),
 (21, "BUBBLES", "candle", 3.4, .55, [("L30", .3), ("L31", .35)], [("A", 0), ("B", ("line", "L31", -.15))]),
 (22, "HEHEARD", "candle", 3.6, 1.0, [("L32", .5)], [("A", 0), ("B", ("after", "L32", .1))]),
 (23, "THREETWOONE", "candle", 4.4, 0, [], [("A", 0), ("B", 2.0)]),
 (24, "STOPPED", "candle", 3.8, 1.35, [("L33", .8)], [("A", 0), ("B", ("after", "L33", .2))]),
 (25, "KNOCKING", "candle", 5.6, 3.9, [("L34", .7)], [("A", 0), ("BLACK", ("after", "L34", 3.3))])]
# two endings (Jonny, 28 Dec 2026: "the bubbles stopped" feels like the end). ENDING=stopped: the film stops on that sentence. ENDING=knocking: a knock falls on her still face at once, then the last sentence.
ENDING = os.environ.get("ENDING", "stopped")
S = S[:23] + ([(24, "STOPPED", "candle", 0, 1.25, [("L33", .8)], [("A", 0), ("BLACK", ("after", "L33", .75))])] if ENDING == "stopped" else
 [(24, "STOPPED", "candle", 0, .92, [("L33", .8)], [("A", 0)]), (25, "KNOCKING", "candle", 0, 2.55, [("L34", .12)], [("A", 0), ("BLACK", ("after", "L34", 2.05))])])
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
kn = lambda t, g=.42: [round(t + g * i, 3) for i in range(3)]
cues = dict(knock1=kn(.0), look1=f0(1, "B") + .35, latch2=[f0(2, "B") + .15, f0(2, "B") + .75], drop2=f0(2, "B") + .8, silent3=[T0[3], T1[3]], eye3=f0(3, "B") + .8, climb4=[T0[4], T0[4] + 1.7], turn5=[T0[5] + .05, T0[5] + .5], past6=T0[6] + .9, tom6=f0(6, "B") + .1,
 rip7=[T0[7] + .15, T0[7] + .65], blow7=f0(7, "D") + .45, dark7=f0(7, "D") + .55, blow8=[T0[8] + .1, f0(8, "C")], eye8=[wd("L12", 6) - .1, wd("L12", 8) + .1], crack9=f0(9, "D") + .25, go10=[T0[10] + .35, T1[10]], warm11=[f0(11, "B"), f0(11, "C")], jump12=f0(12, "B") + .25, run12=[f0(12, "C"), T1[12]],
 kiss13=[f0(13, "B") + .3, f0(13, "B") + .9], wake13=f0(13, "C") - .15, open14=[T0[14] + .1, T0[14] + .8], part14=[f0(14, "B") + .05, f0(14, "B") + 1.1], back14=[f0(14, "C") + .1, T1[14] - .1], step15=T0[15] + .45, gone15=[f0(15, "B") + .1, f0(15, "B") + .9], turn16=[T0[16] + .9, f0(16, "B") + .35] if False else [f0(16, "B") - .1, f0(16, "B") + .5], hoof16=f0(16, "B") + .62, show16=[f0(16, "C") + .05, f0(16, "C") + .75],
 rise17=[T0[17], T0[17] + 1.2], grab17=[f0(17, "B") - .55, f0(17, "B") + .1], snap17=f0(17, "B") + .3, deck17=f0(17, "C") + .05, cut17=T1[17], home18=f0(18, "B"), knock19=kn(T0[19]), tremble20=[T0[20], T1[20]], pull22=f0(22, "B") + .15,
 fist23=[T0[23] + .1, T0[23] + .75, T0[23] + 1.6, T0[23] + 2.75], bub23=[T0[23] + .35, T0[23] + 1.35, T0[23] + 2.5], last23=T0[23] + 2.5, still24=T0[24], **(dict(black=f0(24, "BLACK")) if ENDING == "stopped" else dict(knock24=[vo("L33") + .36], knock25=[vo("L34") + .42, vo("L34") + 1.14], black=f0(25, "BLACK"))))
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-dl/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, black=cues["black"], cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
