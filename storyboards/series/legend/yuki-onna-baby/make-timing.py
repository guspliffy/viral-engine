#!/usr/bin/env python3
# Yuki-onna (Hold my baby): timing (1x board clock; posted = 1x / 1.08), from the Demon Lover's. Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-yk/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/yuki-onna-baby/vo"; OUT = ROOT + "/out/legend-yk/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L01": [0.28], "L05": [0.25, 0.42], "L06": [0.25], "L07": [0.35], "L08": [0.45, 0.5], "L09": [0.5], "L10": [0.22, 0.22], "L11": [0.2, 0.3], "L13": [0.4], "L18": [0.3], "L20": [0.18, 0.18], "L26": [0.28]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("line", line, d) | ("after", line, s))])
S = [
 (1, "BABY", "storm", 2.5, .55, [("L01", .06)], [("A", 0)]),
 (2, "YES", "forest", 2.05, .45, [("L02", .25)], [("A", 0)]),
 (3, "NO", "forest", 2.1, .45, [("L03", .25)], [("A", 0)]),
 (4, "THIRD", "storm", 3.4, .55, [("L04", .35)], [("A", 0), ("B", ("word", "L04", 1, -.1)), ("C", ("word", "L04", 5, -.1))]),
 (5, "PAST", "storm", 6.0, .75, [("L05", .3)], [("A", 0), ("B", ("word", "L05", 3, -.05)), ("C", ("word", "L05", 11, -.18))]),
 (6, "COLD", "storm", 2.6, .5, [("L06", .3)], [("A", 0)]),
 (7, "KNIFE", "storm", 4.6, .7, [("L07", .25)], [("A", 0), ("B", ("word", "L07", 8, -.15))]),
 (8, "WEIGHT", "weight", 8.0, .7, [("L08", .75)], [("A", 0), ("B", ("word", "L08", 4, -.1)), ("C", ("word", "L08", 11, -.25)), ("D", ("word", "L08", 14, -.35))]),
 (9, "BLADE", "blade", 5.2, .95, [("L09", .35)], [("A", 0), ("T", ("word", "L09", 4, -.05)), ("B", ("word", "L09", 9, .1))]),
 (10, "ANGER", "anger", 3.4, .65, [("L10", .55)], [("A", 0), ("B", ("word", "L10", 0, -.06))]),
 (11, "CHILDREN", "ring", 7.6, .5, [("L11", .5)], [("A", 0), ("B", ("word", "L11", 8, -.1)), ("C", ("word", "L11", 15, .1)), ("D", ("word", "L11", 17, -.12))]),
 (12, "RING", "ring", 8.0, 1.1, [("L12", .3), ("L13", .9)], [("A", 0), ("B", ("word", "L12", 5, -.05)), ("C", ("line", "L13", -.35)), ("D", ("word", "L13", 4, -.1))]),
 (13, "CALL", "false", 2.1, .5, [("L14", .25)], [("A", 0), ("B", ("after", "L14", -.12))]),
 (14, "DROP", "pull", 3.2, 1.75, [("L15", .2)], [("A", 0), ("B", ("after", "L15", .3))]),
 (15, "DONTLET", "pull", 4.4, .75, [("L16", .2), ("L17", .55)], [("A", 0), ("B", ("line", "L17", -.25))]),
 (16, "LAYDOWN", "pull", 4.0, .55, [("L18", .75)], [("A", 0), ("B", ("word", "L18", 2, -.1))]),
 (17, "RUN", "false", 2.6, 0, [], [("A", 0), ("B", 1.35)]),
 (18, "NOTHANA", "dead", 2.9, .6, [("L19", 1.75)], [("A", 0), ("B", 1.05)]),
 (19, "ALL", "dead", 4.6, .55, [("L20", .2), ("L21", .3)], [("A", 0), ("B", ("line", "L21", -.15))]),
 (20, "LOOKBACK", "deep", 3.9, 0, [], [("A", 0), ("B", 1.45)]),
 (21, "FIST", "deep", 2.0, 0, [], [("A", 0)]),
 (22, "ALMOST", "deep", 2.6, .4, [("L22", .4)], [("A", 0)]),
 (23, "REACH", "deep", 2.6, .2, [("L23", .05)], [("A", 0)]),
 (24, "WINTERS", "w1", 3.6, 1.1, [("L24", .15)], [("A", 0), ("B", 1.2), ("C", 2.4)]),
 (25, "OLD", "w3", 4.3, .8, [("L25", .3)], [("A", 0), ("B", ("word", "L25", 6, -.1))]),
 (26, "AGAIN", "w3", 3.8, 1.75, [("L26", .25)], [("A", 0), ("B", ("after", "L26", .15))]),
 (27, "MORNING", "morning", 3.2, 1.2, [("L27", .4)], [("A", 0)]),
 (28, "KNOCK", "house", 3.4, .75, [("L28", 1.45)], [("A", 0), ("BLACK", ("after", "L28", .3))])]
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
cues = dict(push1=[0, .9], hand2=A(2) + .1, hit3=A(3) + .06, feet3=[A(3) + .35, A(3) + 1.15, A(3) + 1.95], neck4=[A(4) + .15, A(4) + .55, A(4) + .95], gust5=[A(5) + .55, A(5) + 1.05], prints5=[round(fr(5, "B") + .1 + .22 * i, 3) for i in range(9)], fist5=fr(5, "C"),
 hand6=[A(6) + .45, A(6) + 1.3], down7=A(7) + .75, draw7=A(7) + 1.35, teeth7=fr(7, "B") + .3, give8=[A(8) + .1, A(8) + .9], sink8=[fr(8, "B") + .15, wd("L08", 7) + .1, fr(8, "D") + .3], creep8=[fr(8, "D") + 1.25, fr(8, "D") + 2.1], strain8=fr(8, "C"), touch9=fr(9, "T") + .3, still9=fr(9, "T") + .42, grin9=fr(9, "B") + .4,
 dim10=[A(10) + .05, fr(10, "B")], crack10=A(10) + .3, break10=fr(10, "B") + .08, child11=A(11) + .5, four11=[fr(11, "B") + .1 + .25 * i for i in range(4)], many11=fr(11, "C"), ring12=A(12), hum12=[fr(12, "C") + .2, T1[12] - .1], close12=fr(12, "D") + .55,
 whip13=[A(13) + .3, A(13) + .62], hill13=fr(13, "B"), knife14=[A(14) + .3, A(14) + .95], land14=A(14) + .95, sink14=fr(14, "B") + .15, grow14=[fr(14, "B") + .45, fr(14, "B") + 1.4], over15=[A(15) + .1, A(15) + .9], scream16=[A(16), fr(16, "B") + .2], lay16=[fr(16, "B") + .1, fr(16, "B") + 1.0],
 steps17=[round(A(17) + .27 * i, 3) for i in range(10)], heads17=fr(17, "B") + .3, turn18=[A(18) + .35, A(18) + .95], open18=L["L19"]["at"] - .3, all19=A(19) + .05, look19=fr(19, "B") + .4, move20=A(20) + .55, out20=[fr(20, "B") + .35, fr(20, "B") + 1.25], note20=fr(20, "B") + 1.2,
 open21=[A(21) + .3, A(21) + .95], walk22=[A(22), T1[23]], reach23=A(23), feet24=[A(24), fr(24, "B"), fr(24, "C")], hum25=[A(25), fr(25, "B") + .8], stop25=fr(25, "B") + .75, hold26=[fr(26, "B") + .1, fr(26, "B") + 1.0], shut26=fr(26, "B") + 1.1, dawn27=A(27), prints27=[round(wd("L27", 3) + .1 + .25 * i, 3) for i in range(7)],
 knock28=[round(A(28) + d, 3) for d in (-.2, .42, .8)], black=fr(28, "BLACK"))
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-yk/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, black=cues["black"], cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
