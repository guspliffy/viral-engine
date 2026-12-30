#!/usr/bin/env python3
# Bloody Mary, "The third time": timing (1x board clock; posted = 1x / 1.08), from Hachishakusama's. Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-bm/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/bloody-mary/new-story-2026-12-30/vo"; OUT = ROOT + "/out/legend-bm/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L01": [.3], "L05": [.34], "L06": [.26], "L07": [.36], "L08": [.34], "L10": [.24, .3], "L11": [.34], "L12": [.2, .34, .2, .42, .4], "L14": [.4], "L17": [.34], "L18": [.2], "L19": [.38, .34], "L21": [.36], "L22": [.36], "L23": [.46], "L27": [.36, .36], "L28": [.34, .34], "L29": [.3]}
HANDED = {"L18": 1.13}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("line", line, d) | ("after", line, s))])
S = [
 (1, "EXAM", "candle", 3.0, .22, [("L01", .06)], [("A", 0), ("B", ("word", "L01", 4, -.1))]),
 (2, "NAME", "candle", 2.0, 1.0, [("L02", .12)], [("A", 0), ("B", ("after", "L02", .02))]),
 (3, "TWO", "glass", 1.9, .55, [("L03", .35)], [("A", 0), ("B", ("after", "L03", -.12))]),
 (4, "CLOSE", "glass", 2.8, 1.95, [("L04", .12)], [("A", 0), ("B", ("after", "L04", .06)), ("C", ("after", "L04", 1.0))]),
 (5, "HOLD", "hall", 4.0, .4, [("L05", .3)], [("A", 0), ("B", ("word", "L05", 4, -.02)), ("C", ("word", "L05", 6, -.1))]),
 (6, "COPY", "glass", 4.0, .55, [("L06", .15)], [("A", 0), ("B", ("word", "L06", 3, -.1)), ("C", ("after", "L06", -.15))]),
 (7, "WINK", "hall", 4.8, .5, [("L07", .15)], [("A", 0), ("B", ("word", "L07", 7, -.1)), ("C", ("word", "L07", 11, -.12))]),
 (8, "LETGO", "hall", 4.2, .35, [("L08", .15), ("L09", .4)], [("A", 0), ("B", ("word", "L08", 3, -.05)), ("C", ("line", "L09", -.3))]),
 (9, "HUG", "glass", 3.8, .85, [("L10", .12)], [("A", 0), ("B", ("word", "L10", 3, -.1)), ("C", ("word", "L10", 6, -.12))]),
 (10, "OWNGRIN", "glass", 4.8, .7, [("L11", .15)], [("A", 0), ("B", ("word", "L11", 4, -.12)), ("C", ("word", "L11", 9, -.1))]),
 (11, "RULES", "glass", 8.0, .3, [("L12", .12)], [("A", 0), ("B", ("word", "L12", 7, -.1)), ("C", ("word", "L12", 14, -.15)), ("D", ("word", "L12", 16, -.1)), ("E", ("word", "L12", 19, -.1))]),
 (12, "STAIRS", "past", 5.2, .45, [("L13", .5)], [("A", 0), ("B", ("word", "L13", 4, -.1)), ("C", ("word", "L13", 8, -.1)), ("D", ("word", "L13", 12, -.05))]),
 (13, "WEDDING", "past", 4.6, .75, [("L14", .12)], [("A", 0), ("B", ("word", "L14", 7, -.05)), ("C", ("after", "L14", -.35))]),
 (14, "HUSBAND", "glass", 3.6, .35, [("L15", .3), ("L16", .4)], [("A", 0), ("B", ("line", "L16", -.2))]),
 (15, "CALL", "glass", 4.6, .02, [("L17", .4), ("L18", .3)], [("A", 0), ("B", ("word", "L17", 1, -.05)), ("C", ("line", "L18", -.12))]),
 (16, "WRONG", "glass", 5.2, .5, [("L19", .35)], [("A", 0), ("B", ("word", "L19", 4, -.12)), ("C", ("word", "L19", 10, -.15))]),
 (17, "FACE", "cold", 4.1, 0, [], [("A", 0), ("B", 1.25), ("C", 2.45), ("D", 3.45)]),
 (18, "REAL", "lamp", 4.0, .3, [("L20", 1.35)], [("A", 0), ("B", ("word", "L20", 3, -.12))]),
 (19, "RELIEF", "lamp", 2.3, .4, [("L21", .15)], [("A", 0), ("B", ("word", "L21", 1, -.15))]),
 (20, "LAUGH", "lamp", 2.9, .3, [("L22", .2)], [("A", 0), ("B", ("word", "L22", 2, -.15))]),
 (21, "MOUTH", "lamp", 5.0, .75, [("L23", 1.1)], [("A", 0), ("B", ("line", "L23", -.12)), ("C", ("word", "L23", 3, -.2))]),
 (22, "NOTHING", "lamp", 2.8, 1.1, [("L24", .6)], [("A", 0), ("B", ("after", "L24", .0))]),
 (23, "BED", "lamp", 2.9, .8, [("L25", .45)], [("A", 0), ("B", ("after", "L25", .0))]),
 (24, "NEVER", "dead", 3.4, .75, [("L26", .3)], [("A", 0), ("B", ("word", "L26", 4, -.1))]),
 (25, "GRIP", "old", 5.0, .4, [("L27", .25)], [("A", 0), ("B", ("word", "L27", 2, .1)), ("C", ("word", "L27", 8, -.15))]),
 (26, "CAR", "car", 6.0, .3, [("L28", .15)], [("A", 0), ("B", ("word", "L28", 5, -.1)), ("C", ("word", "L28", 11, -.12))]),
 (27, "AGAIN", "candle", 5.0, 2.5, [("L29", .06)], [("A", 0), ("B", ("word", "L29", 4, -.1))])]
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
    y = np.concatenate(parts)
    if i in HANDED:   # his hand closes over her mouth here: what is left of the word is only a dull hum behind his palm
        n = int(HANDED[i] * r); u = y[n:].copy(); g = np.exp(-2 * np.pi * 380 / r)
        for _ in range(3):
            z = np.zeros(ch)
            for q in range(len(u)): z = g * z + (1 - g) * u[q]; u[q] = z
        f = int(.03 * r); w = np.minimum(1, np.arange(len(u)) / f)[:, None]; y[n:] = y[n:] * (1 - w) + u * w * .5; mp = [(a0, a0 + min(a1 - a0, HANDED[i] - m0), m0) for a0, a1, m0 in mp]
    y = y.astype(np.int16); o = wave.open(f"{OUT}/{i}.wav", "wb"); o.setnchannels(ch); o.setsampwidth(2); o.setframerate(r); o.writeframes(y.tobytes()); o.close()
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
cues = dict(ear1=fr(1, "B") + .12, dead2=fr(2, "B") + .1, look3=A(3) + .75, raise4=A(4) + .1, knock4=[fr(4, "B") + .16, fr(4, "B") + .56], off4=fr(4, "C") + .08, rattle5=[A(5) + .1, A(5) + .9], back6=A(6) + .15, pound6=[A(6) + .7, A(6) + .95, A(6) + 1.2, fr(6, "C") + .2, fr(6, "C") + .42], come6=[fr(6, "B"), fr(6, "C")],
 pound7=[A(7) + .25, A(7) + .55, A(7) + .85, A(7) + 1.35, A(7) + 1.65, fr(7, "C") + .3, fr(7, "C") + .6], wink7=fr(7, "B") + .45, fall8=fr(8, "B") + .1, open8=fr(8, "C") + .3, burst9=A(9) + .1, hug9=fr(9, "B"), turn9=fr(9, "C") + .5, slam10=A(10) + .02, slip10=A(10) + .95, giggle10=fr(10, "C") + .1,
 knock11=[fr(11, "B") + .35, fr(11, "B") + 1.0], flinch11=fr(11, "C") + .05, clear12=A(12) + .1, steps12=[round(fr(12, "B") + .15 + .62 * i, 3) for i in range(3)], bells13=[A(13) + .1, A(13) + 1.25, A(13) + 2.4], bellcut13=A(13) + 3.0, out14=A(14) + .25, back15=A(15) + .02, call15=A(15) + .4, cut15=vo("L18"), clamp16=A(16) + .02, stop16=fr(16, "C") - .1,
 fall17=A(17) + .25, face17=fr(17, "B"), knock17=[fr(17, "C") + .12, fr(17, "D") + .06], key18=A(18) + .05, open18=A(18) + .3, lamp18=A(18) + .45, laugh20=vo("L22") + .02, knock21=A(21) + .35, off21=[round(fr(21, "C") + .75 + .24 * i, 3) for i in range(4)], out22=A(22) + 1.0, turn23=A(23) + .1, take23=fr(23, "B") + .1, shake24=fr(24, "B") + .6,
 steps25=[round(A(25) + .2 + .62 * i, 3) for i in range(6)], ring26=[A(26) + .2, fr(26, "B") + .1, fr(26, "C") + .4], ring27=[A(27) + .3, A(27) + 2.4], ear27=fr(27, "B") + .12, knock27=[vo("L29") + .7, vo("L29") + 1.15])
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-bm/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
