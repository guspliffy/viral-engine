#!/usr/bin/env python3
# Hachishakusama: timing (1x board clock; posted = 1x / 1.08), from Okiku's. Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-ha/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/hachishakusama-redo/vo"; OUT = ROOT + "/out/legend-ha/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L02": [.42, .34, .25], "L05": [.32, .3], "L10": [.75], "L12": [.45, .25, .3, .3, .3], "L31": [.25, .4], "L32": [.2], "L16": [.4], "L26": [.35, .45], "L27": [.2, .45], "L28": [.3], "L13": [.32, .3, .4, .4], "L17": [.3, .2, .32], "L25": [.5], "L30": [.55], "L33": [.2]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("line", line, d) | ("after", line, s))])
S = [
 (1, "MEASURE", "warm", 3.3, .55, [("L01", .1)], [("A", 0), ("B", 1.1), ("C", 1.75)]),
 (2, "LINE", "warm", 6.0, .3, [("L02", .15)], [("A", 0), ("B", ("word", "L02", 6, -.1)), ("C", ("word", "L02", 9, -.1)), ("D", ("word", "L02", 12, -.05))]),
 (3, "WHERE", "warm", 3.0, .35, [("L03", .2), ("L04", .35)], [("A", 0), ("B", ("line", "L04", -.15))]),
 (4, "SMALLEST", "school", 7.0, .3, [("L05", .15)], [("A", 0), ("B", ("word", "L05", 7, -.1)), ("C", ("word", "L05", 17, -.08))]),
 (5, "BREAKFAST", "gold", 4.2, .25, [("L06", .15), ("L07", .2)], [("A", 0), ("B", ("line", "L07", -.12))]),
 (6, "UNTIL", "gold", 3.4, .2, [("L08", .3), ("L09", .22)], [("A", 0), ("B", ("line", "L09", -.1))]),
 (7, "DUST", "cloud", 4.4, .35, [("L10", .35)], [("A", 0), ("B", ("end", "L10", 0, .1)), ("C", ("word", "L10", 4, -.05))]),
 (8, "WHO", "cloud", 2.0, .7, [("L11", .25)], [("A", 0), ("B", ("after", "L11", -.12))]),
 (9, "COMES", "phone", 8.0, .95, [("L12", .3)], [("E", 0), ("A", ("word", "L12", 1, -.15)), ("B", ("word", "L12", 9, -.12)), ("C", ("word", "L12", 12, -.12)), ("D", ("word", "L12", 15, -.1)), ("F", ("word", "L12", 19, -.15))]),
 (10, "BROTHER", "gold", 9.0, .75, [("L31", .15), ("L13", .4)], [("L", 0), ("M", ("word", "L31", 11, -.12)), ("A", ("line", "L13", -.15)), ("B", ("word", "L13", 5, -.1)), ("C", ("word", "L13", 8, -.1)), ("D", ("word", "L13", 13, -.12))]),
 (11, "KNEES", "past", 4.5, .35, [("L14", .2), ("L15", .5), ("L32", .35)], [("A", 0), ("B", ("line", "L15", -.3)), ("C", ("line", "L32", -.1))]),
 (12, "HALF", "gold", 3.0, .35, [("L16", .15)], [("A", 0), ("B", ("word", "L16", 5, -.12))]),
 (13, "CLIMB", "dusk", 5.6, .3, [("L17", .15)], [("Z", 0), ("A", ("word", "L17", 7, -.1)), ("B", ("word", "L17", 11, -.12)), ("C", ("word", "L17", 14, -.12))]),
 (14, "CLOSET", "half", 3.6, .25, [("L18", .15)], [("A", 0), ("B", ("word", "L18", 5, -.08)), ("C", ("word", "L18", 8, -.12))]),
 (15, "STAYSMALL", "half", 1.9, .9, [("L19", .15)], [("A", 0), ("B", ("after", "L19", -.1))]),
 (16, "MIDNIGHT", "cold", 4.0, 1.0, [("L20", .2)], [("A", 0), ("B", ("word", "L20", 3, -.1)), ("C", ("after", "L20", .0))]),
 (17, "AGAIN", "cold", 2.6, .35, [("L21", 1.05)], [("A", 0), ("B", ("line", "L21", -.1))]),
 (18, "BENT", "cold", 5.2, 1.3, [("L22", .1)], [("A", 0), ("B", ("word", "L22", 2, -.1)), ("C", ("word", "L22", 7, -.1)), ("D", ("word", "L22", 9, -.05))]),
 (19, "SHRUNK", "cold", 2.9, 1.05, [("L23", .7)], [("A", 0), ("B", ("after", "L23", -.05))]),
 (20, "RICE", "cold", 2.4, 1.05, [("L24", .45)], [("A", 0), ("B", ("after", "L24", .0))]),
 (21, "STEPS", "cold", 4.4, .75, [("L25", 1.35)], [("A", 0), ("B", ("line", "L25", -.12)), ("C", ("word", "L25", 7, -.12))]),
 (22, "FITS", "cold", 7.0, .45, [("L26", .35), ("L27", .75)], [("A", 0), ("B", ("word", "L26", 3, -.12)), ("C", ("line", "L27", -.3)), ("D", ("word", "L27", 9, -.1))]),
 (23, "SHOUT", "cold", 1.8, .15, [("L28", .15)], [("A", 0)]),
 (24, "STRAIGHT", "out", 6.0, 1.3, [("L29", .1), ("L30", .5)], [("A", 0), ("B", ("word", "L29", 5, -.05)), ("C", ("line", "L30", -.12))]),
 (25, "NOBODY", "out", 6.4, 2.0, [("L33", 2.45)], [("A", 0), ("B", ("line", "L33", -.85)), ("C", ("word", "L33", 3, -.1))])]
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
cues = dict(po1=[A(1) + .05, vo("L01") + .1], pencil1=fr(1, "B") + .1, stroke2=A(2) + .3, draw2=[fr(2, "C") - .5, fr(2, "C") + .1], gap2=fr(2, "C") + .3, tilt3=fr(3, "B") + .1,
 pat4=A(4) + .7, lines4=[round(fr(4, "B") + .25 + .42 * i, 3) for i in range(5)], hang4=fr(4, "C") + .1, jump5=[fr(5, "B") + .1, fr(5, "B") + .75], pour5=A(5) + .2, laugh6=A(6) + .15, over7=fr(7, "B") + .1, clock7=fr(7, "C"), sink8=A(8) + .4, board8=fr(8, "B") + .05,
 head9=fr(9, "B") + .2, palm9=[fr(9, "C") + .15, fr(9, "C") + .85, fr(9, "D") + .3, fr(9, "D") + 1.0], lift9=A(9) + .1, po9=[fr(9, "A") + .5, fr(9, "B") + .3, fr(9, "D") + .7], lost10=A(10) + .3, hand10=fr(10, "A") + .4, take10=fr(10, "C") + .7, sandals10=[fr(10, "D") + .12, fr(10, "D") + .3], box10=fr(10, "B"), glass11=fr(11, "B"), pat11=fr(11, "C") + .3,
 rise12=A(12) + .3, stop12=A(12) + 1.4, creep13=A(13) + .3, steps13=[fr(13, "A") + .2, fr(13, "A") + .95, fr(13, "B") + .2, fr(13, "B") + .95], slide14=A(14) + .35, take14=fr(14, "B") + .35, thumb15=A(15) + .5, nod15=fr(15, "B") + .1, hands16=[A(16) + .45, A(16) + .8], under16=fr(16, "B") + .2, po16=[A(16) + .1, A(16) + .95, fr(16, "B") + .7], back16=fr(16, "C"),
 joints17=[round(A(17) + .08 * i, 3) for i in range(8)], face17=A(17) + .3, bend18=fr(18, "B") + .05, down18=[fr(18, "D"), T1[18] - .5], touch18=T1[18] - .35, turn19=A(19) + .1, hole19=[A(19) + 1.4, T1[19]], swallow20=A(20) + .12, shut20=fr(20, "B") + .1, press21=A(21) + .3, steps21=[fr(21, "B") + .25, fr(21, "B") + .95, fr(21, "B") + 1.6], stop21=fr(21, "C"),
 slide22=fr(22, "B") - .4, chin22=fr(22, "B") + .3, press22=fr(22, "C") + .55, line22=fr(22, "D") + .3, shout23=L["L28"]["at"], rise24=[fr(24, "B") - .1, vo("L29") + .15], pdrop24=fr(24, "B") + .35, smile24=[wd("L30", 5) - .1, vo("L30") + .5], leave25=A(25) + .1, fade25=[fr(25, "B") + .1, fr(25, "C") + .2], note25=vo("L33") + .3)
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-ha/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
