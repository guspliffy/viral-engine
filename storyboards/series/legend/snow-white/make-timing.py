#!/usr/bin/env python3
# Snow White: timing (1x board clock; posted = 1x / 1.08), from Rozafa's. Shots are laid one after the other (30 = her own door, between 24 and 25): a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-sw/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/snow-white/vo"; OUT = ROOT + "/out/legend-sw/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L11": [0.32], "L16": [0.3], "L18": [0.28], "L22": [0.3], "L25": [0.28], "L27": [0.3], "L34": [0.3]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("line", line, d) | ("after", line, s))])
S = [
 (1, "C1", "candle", 1.9, .15, [("L01", .06)], [("A", 0)]),
 (2, "C1", "candle", 1.5, .35, [("L02", .12)], [("A", 0)]),
 (3, "C1", "candle", 2.4, .5, [("L03", .35)], [("A", 0)]),
 (4, "WAIST", "candle", 2.7, .65, [("L04", .55)], [("A", 0)]),
 (5, "C1", "candle", 2.5, 0, [], [("A", 0)]),
 (6, "FOREST", "forest", 2.6, .3, [("L05", .2)], [("A", 0)]),
 (7, "HEARTH", "hearth", 3.8, .55, [("L06", .95), ("L07", .5)], [("A", 0)]),
 (8, "BAR", "hearth", 2.8, .65, [("L08", .2)], [("A", 0)]),
 (9, "PEEL", "ice", 3.0, .4, [("L09", 1.35)], [("A", 0)]),
 (10, "MIRROR", "ice", 3.6, 1.15, [("L10", .35)], [("A", 0)]),
 (11, "GUARD", "cosy", 4.0, .45, [("L11", .15)], [("A", 0)]),
 (12, "CUPS", "cosy", 2.3, .45, [("L12", .35)], [("A", 0)]),
 (13, "DOOR", "cosy", 4.4, 2.1, [("L13", .8)], [("A", 0), ("B", ("after", "L13", .25))]),
 (14, "COMB", "cosy", 5.6, .75, [("L14", 1.9), ("L15", 1.35)], [("A", 0), ("B", ("line", "L14", -.35))]),
 (15, "PUSH", "cosy", 2.9, 0, [], [("A", 0), ("B", 1.25)]),
 (16, "FIRE", "fire", 4.6, .6, [("L16", .2), ("L17", .45)], [("A", 0), ("B", ("word", "L16", 1, -.12))]),
 (17, "NAIL", "rain", 4.4, .75, [("L18", .15)], [("A", 0), ("B", ("word", "L18", 6, -.1))]),
 (18, "THIRD", "rain", 5.2, .7, [("L19", 1.15)], [("A", 0)]),
 (19, "MAMA", "rain", 3.6, .7, [("L20", .8)], [("A", 0)]),
 (20, "CRACK", "rain", 3.1, 0, [], [("A", 0)]),
 (21, "HAND", "rain", 5.6, .8, [("L21", .45), ("L22", 1.6)], [("A", 0), ("B", ("line", "L22", -.12))]),
 (22, "ASK", "rain", 6.0, 1.1, [("L23", .35), ("L24", 1.75)], [("A", 0), ("B", ("after", "L23", .3)), ("C", ("after", "L24", .18))]),
 (23, "FINGER", "rain", 2.45, 0, [], [("A", 0)]),
 (24, "GLASS", "autumn", 6.0, 1.25, [("L25", -.2), ("L31", .22)], [("A", 0), ("B", ("word", "L25", 8, -.12)), ("C", ("word", "L31", 4, -.05))]),
 (30, "HERDOOR", "ice", 4.6, .4, [("L32", 1.05), ("L33", .75)], [("A", 0), ("B", ("word", "L32", 3, -.1)), ("C", ("line", "L33", -.28))]),
 (25, "SHOES", "coals", 2.9, .75, [("L26", .5)], [("A", 0)]),
 (26, "DANCE", "coals", 8.0, .55, [("L27", .15), ("L34", .5)], [("A", 0), ("C", ("word", "L27", 10, -.1)), ("B", ("line", "L34", -.3))]),
 (27, "MIRROR", "ice", 3.2, .6, [("L28", .25)], [("A", 0)]),
 (28, "C1", "candle", 2.4, .35, [("L29", .7)], [("A", 0)]),
 (29, "C1", "candle", 3.4, 1.25, [("L30", .55)], [("A", 0)])]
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
cues = dict(pull1=[A(1) + .02, A(1) + .62, A(1) + 1.2], pull3=L["L03"]["at"] + .7, off5=A(5) + .04, pull5=A(5) + 1.15, boots6=[A(6), T1[6]], gasp7=A(7) + .12, bar8=A(8) + .75, peel9=[A(9) + .35, A(9) + 1.3], palm10=vo("L10") - .05, nod11=A(11) + 1.3, cup12=[A(12) + .72, A(12) + 1.3], knock13=[A(13) + .08, A(13) + .33, A(13) + .58], bar13=[wd("L13", 1), vo("L13") + .15], open13=fr(13, "B") + .05, comb14=[A(14), vo("L14") + .2], push15=A(15) + .36, cup15=[fr(15, "B"), fr(15, "B") + .55], eyes15=fr(15, "B") + .9, fire16=A(16) + .74, nail17=[A(17) + .15, A(17) + .62, A(17) + 1.1, A(17) + 1.58], out17=fr(17, "B") + .6, cut18=L["L19"]["at"] - .28, bite18=wd("L19", 5) - .17, crack20=[A(20) + .55, A(20) + 1.85], slide21=vo("L21") + .1, wipe21=L["L22"]["at"] - .1, doubt22=fr(22, "B"), push22=fr(22, "C") + .2, bite23=A(23) + .02, tug23=[A(23) + .62, A(23) + 1.3], roll23=A(23) + 1.5, wipe24=A(24) + .55, spit24=fr(24, "C") + .5, carry24=fr(24, "B"), trip24=wd("L31", 3) + .04, knock30=[A(30) + .08, A(30) + .33, A(30) + .58], bar30=[fr(30, "B") - .75, fr(30, "B") - .1], open30=fr(30, "B") + .03, piece30=fr(30, "C"), shoe25=A(25) + .4, dance26=[A(26), fr(26, "B")], palm27=vo("L28") - .1, pull28=[A(28) + .05, A(28) + .7], wind29=[L["L30"]["at"] + .7, vo("L30") + .25], END=END)
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-sw/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
