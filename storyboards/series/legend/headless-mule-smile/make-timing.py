#!/usr/bin/env python3
# The Headless Mule (new story): timing (1x board clock; posted = 1x / 1.08), from the tiger film's. Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-hs/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/headless-mule/new-story-2026-12-27/vo"; OUT = ROOT + "/out/legend-hs/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L03": [0.22, 0.22], "L04": [0.2, 0.34, 0.2], "L05": [0.2, 0.34, 0.2], "L06": [0.45, 0.4], "L09": [0.2, 0.35], "L10": [0.4], "L11": [0.4, 0.45, 0.2], "L13": [0.35, 0.35], "L14": [0.2, 0.7], "L15": [0.45, 0.2], "L16": [0.6], "L19": [0.4], "L20": [0.45], "L21": [0.65]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("after", line, s))])
S = [
 (1, "WARN", "red", 2.5, .3, [("L01", .06)]), (2, "CHAIR", "red", 2.3, .6, [("L02", .4)]),
 (3, "CLOTH", "red", 4.0, .3, [("L03", .1)], [("A", 0), ("B", ("word", "L03", 5, -.08))]),
 (4, "KEY", "red", 5.6, 1.75, [("L04", .1)], [("A", 0), ("B", ("word", "L04", 6, -.1)), ("C", ("after", "L04", .85))]),
 (5, "HOLE", "dark", 5.0, .75, [("L05", .25)], [("A", 0), ("B", ("word", "L05", 10, -.08))]),
 (6, "GAP", "dark", 5.0, .75, [("L06", .3)], [("A", 0), ("B", ("word", "L06", 6, -.12))]),
 (7, "PROUD", "dark", 2.2, .3, [("L07", .1)]), (8, "HEARS", "dark", 3.0, 1.0, [("L08", .75)]),
 (9, "CRY", "dark", 6.6, .5, [("L09", 1.7)], [("A", 0), ("B", 1.35), ("C", ("word", "L09", 7, -.1))]),
 (10, "HAND", "dark", 3.0, .4, [("L10", .55)]), (11, "BREATH", "dark", 3.2, .95, [("L11", .15)], [("A", 0), ("B", ("word", "L11", 2, -.15))]),
 (12, "TURN", "dark", 3.0, 1.35, [("L12", .45)], [("A", 0), ("B", ("after", "L12", .12))]),
 (13, "FLOOR", "lamp", 4.2, .45, [("L13", 1.0)]),
 (14, "MILK", "lamp", 8.0, 1.05, [("L14", 2.35)], [("A", 0), ("B", 1.15), ("W", ("line", "L14", -.12)), ("C", ("word", "L14", 6, -.35))]),
 (15, "BURN", "fire", 7.0, 3.1, [("L15", .2)], [("A", 0), ("G", ("word", "L15", 3, -.3)), ("B", ("after", "L15", .1)), ("C", ("after", "L15", 1.6))]),
 (16, "NECK", "fire", 7.0, 1.75, [("L16", 1.5)], [("A", 0), ("B", ("word", "L16", 4, -.15)), ("C", ("after", "L16", .35))]),
 (17, "SPOON", "fire", 3.0, .45, [("L17", .45)], [("A", 0), ("B", ("word", "L17", 5, -.35))]),
 (18, "RIP", "fire", 2.9, 1.35, [("L18", .1)], [("A", 0), ("B", ("after", "L18", .0))]),
 (19, "THROW", "fire", 5.4, 0, [], [("A", 0), ("B", 1.45), ("C", 2.15), ("D", 3.35)]),
 (20, "LEAN", "hug", 5.0, .55, [("L19", .35)], [("A", 0), ("B", ("word", "L19", 3, -.2))]),
 (21, "SMILE", "hug", 5.0, 1.0, [("L20", .8)], [("A", 0), ("B", ("word", "L20", 3, -.25))]),
 (22, "WHITE", "white", 4.6, 2.1, [("L21", .7)], [("A", 0), ("B", ("word", "L21", 3, -.3)), ("BLACK", ("after", "L21", 1.35))])]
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
cues = dict(flare1=wd("L01", 6)-.1, slide1=[wd("L01", 5)-.25, wd("L01", 7)+.05], print2=T0[2]+.8, down2=[T0[2]+.45, T0[2]+1.5], pull3=[T0[3]+.1, T0[3]+.85], shut3=[f0(3, "B")+.5, T1[3]-.12], slam3=T1[3]-.12,
 turn4=[T0[4]+.5, T0[4]+1.3], glint4=f0(4, "B")+.35, blow4=f0(4, "B")+.95, red4=f0(4, "B")+1.0, hide4=[f0(4, "C")-.25, f0(4, "C")+.2], dark4=[f0(4, "C")+.25, f0(4, "C")+.6],
 crawl5=[T0[5], f0(5, "B")], look5=f0(5, "B")+.75, steps5=[round(T0[5]+.3+.62*i, 3) for i in range(5)], slide6=[T0[6]+.1, f0(6, "B")-.3], stop6=f0(6, "B")+.85, still8=T0[8]+.1, out9=[T0[9]+.15, T0[9]+.75], cry9=[T0[9]+.8, L["L10"]["at"]-.3], look9=f0(9, "B")+.55,
 touch10=T0[10]+.5, stop11=T0[11]+.12, turn12=[f0(12, "B")+.15, f0(12, "B")+.85], clack12=f0(12, "B")+.85, open13=[T0[13]+.0, T0[13]+.9], feel13=T0[13]+1.3, pour14=[T0[14]+.15, f0(14, "W")], miss14=f0(14, "B"), smile14=f0(14, "C")+.7,
 lips15=f0(15, "A")+.35, burn15=[f0(15, "B")+.1, f0(15, "C")], hoof15=f0(15, "C")+.45, past16=[T0[16]+.1, f0(16, "B")], glint16=f0(16, "B")+.35, whip16=f0(16, "C")+.1, throw16=f0(16, "C")+.05, stamp16=f0(16, "C")+.72,
 look17=f0(17, "B"), rip18=T0[18]+.45, flash18=f0(18, "B")+.4, snap18=f0(18, "B")+.5, throw19=T0[19]+.15, leap19=[T0[19]+.45, T0[19]+1.25], slam19=f0(19, "B")+.35, key19=[f0(19, "C")+.15, f0(19, "C")+.95], breath19=f0(19, "D")+.3,
 lean20=[f0(20, "B")+.1, f0(20, "B")+1.0], tear21=T0[21]+.3, smile21=[wd("L20", 3)+.1, wd("L20", 3)+1.0], white22=T0[22]+.15, red22=T0[22]+.55, melt22=[f0(22, "B"), f0(22, "BLACK")], black=f0(22, "BLACK"))
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-hs/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, black=cues["black"], cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
