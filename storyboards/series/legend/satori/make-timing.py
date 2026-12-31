#!/usr/bin/env python3
# The Satori: timing (1x board clock; posted = 1x / 1.08), from Rumpelstiltskin's. Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-sa/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/satori/vo"; OUT = ROOT + "/out/legend-sa/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L03": [.4, .3], "L05": [.35], "L07": [.35], "L08": [.42, .3, .3], "L09": [.35, .3], "L11": [.45], "L14": [.4], "L17": [.4], "L24": [.45], "L27": [.45], "L30": [.45], "L31": [.4, .4], "L32": [.5]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("line", line, d) | ("after", line, s))])
S = [
 (1, "WINDOW", "hut", 3.0, .12, [("L01", .06), ("L02", .22)], [("A", 0), ("B", 1.7)]),
 (2, "LIPS", "hut", 3.4, .25, [("L03", .3)], [("A", 0), ("B", ("word", "L03", 3, -.1))]),
 (3, "PUSHME", "hut", 1.8, .25, [("L04", .75)], [("A", 0)]),
 (4, "LATCH", "hut", 2.6, .4, [("L05", .15)], [("A", 0), ("B", ("word", "L05", 2, -.1))]),
 (5, "DOOR", "hut", 2.7, .2, [("L06", 1.0)], [("A", 0), ("B", ("line", "L06", -.12))]),
 (6, "AXE", "hut", 1.8, .25, [("L07", .15)], [("A", 0)]),
 (7, "HAND", "hut", 1.8, 0, [], [("A", 0)]),
 (8, "RULE", "hut", 4.0, .3, [("L08", .1)], [("A", 0), ("B", ("word", "L08", 5, -.12))]),
 (9, "RUN", "hut", 3.4, .3, [("L09", .35)], [("A", 0), ("B", ("word", "L09", 6, -.12))]),
 (10, "LEAVE", "hut", 2.0, .35, [("L10", .5)], [("A", 0)]),
 (11, "WHERE", "hut", 2.4, .35, [("L11", .75)], [("A", 0)]),
 (12, "BETWEEN", "bite", 1.8, 0, [], [("A", 0)]),
 (13, "STOP", "bite", 2.0, 0, [], [("A", 0)]),
 (14, "GUEST", "guest", 3.8, .3, [("L12", .25)], [("A", 0), ("B", ("word", "L12", 7, -.12))]),
 (15, "NEVERLIED", "guest", 4.6, .4, [("L13", .25)], [("A", 0), ("B", ("word", "L13", 4, -.12))]),
 (16, "SISTER", "guest", 3.0, .3, [("L14", .55)], [("A", 0), ("B", ("word", "L14", 2, -.12))]),
 (17, "MYSISTER", "guest", 2.0, .55, [("L15", .4)], [("A", 0)]),
 (18, "BOWL", "guest", 2.5, 0, [("L16", .1)], [("A", 0), ("B", ("after", "L16", .12))]),
 (19, "NOWSHE", "guest", 2.2, .3, [("L17", .25)], [("A", 0)]),
 (20, "NUTS", "crack", 2.9, .3, [("L18", 1.05)], [("A", 0), ("B", ("line", "L18", -.1))]),
 (21, "WHEN", "crack", 1.9, .6, [("L19", .8)], [("A", 0)]),
 (22, "NOBODY", "crack", 2.6, .4, [("L20", .3)], [("A", 0)]),
 (23, "SEARCH", "crack", 3.7, 0, [], [("A", 0), ("B", 1.75)]),
 (24, "BANG", "crack", 1.1, 0, [], [("A", 0)]),
 (25, "KNEW", "crack", 2.7, .6, [("L21", .1)], [("A", 0), ("B", ("after", "L21", .02))]),
 (26, "BLOWOUT", "storm", 2.7, 0, [], [("A", 0), ("B", 1.1)]),
 (27, "ITLIED", "storm", 2.8, .3, [("L22", .3)], [("A", 0)]),
 (28, "OFCOURSE", "storm", 2.9, .35, [("L23", 1.35)], [("A", 0), ("B", 1.0)]),
 (29, "FREEZE", "storm", 3.6, .3, [("L24", .15)], [("A", 0), ("B", ("word", "L24", 4, -.12))]),
 (30, "NOTSAID", "storm", 4.2, .8, [("L25", .45)], [("A", 0), ("B", ("word", "L25", 4, -.12))]),
 (31, "AFTERYOU", "bridge", 2.9, .35, [("L26", 1.0)], [("A", 0), ("B", ("line", "L26", -.12))]),
 (32, "YOUGO", "bridge", 4.2, .5, [("L27", .15)], [("A", 0), ("B", ("word", "L27", 6, -.12))]),
 (33, "CROSS", "bridge", 2.7, 0, [], [("A", 0)]),
 (34, "MIDDLE", "bridge", 3.0, .4, [("L28", 1.0)], [("A", 0), ("B", ("line", "L28", -.12))]),
 (35, "NOTHING", "bridge", 1.9, .35, [("L29", .3)], [("A", 0)]),
 (36, "NOW", "bridge", 2.8, .4, [("L30", 1.05)], [("A", 0)]),
 (37, "IFI", "bridge", 4.0, .5, [("L31", .3)], [("A", 0), ("B", ("word", "L31", 2, -.12))]),
 (38, "PLEASE", "bridge", 1.7, 0, [], [("A", 0)]),
 (39, "SNAP", "alone", 2.9, 0, [], [("A", 0)]),
 (40, "EMPTY", "alone", 2.3, 0, [], [("A", 0)]),
 (41, "EAR", "alone", 3.6, 1.55, [("L32", .85)], [("A", 0)])]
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
cues = dict(creak1=A(1), up1=A(1) + 1.0, open2=wd("L03", 0) - .1, see3=A(3) + .3, him3=A(3) + .7, off4=A(4) + .15, latch4=fr(4, "B") + .55, slam5=A(5) + .06, eyes6=wd("L07", 1) + .15, slide7=A(7) + .4, lips8=fr(8, "B"), step9=fr(9, "B") - .25, turn10=A(10) + .15, empty11=A(11), jaws12=A(12) + .1, stop13=A(13) + .3, shut13=A(13) + .62, sit14=A(14) + .9, heads15=[A(15) + .5, wd("L13", 4) + .5], tilt16=A(16) + .15, stop17=A(17) + .3, grab18=A(18) + .1, elbow18=vo("L16") - .15, tip18=fr(18, "B"), grin19=A(19) + .1, crack20=[A(20) + .3, A(20) + .85], arm20=fr(20, "B") + .15, smile21=A(21) + .1, shoot21=A(21) + .38, lean22=A(22) + .2, jump23=[A(23) + .15, A(23) + .5, A(23) + .85], crack23=fr(23, "A") + 1.35, turn23=fr(23, "B") + .05, bang24=A(24), run25=A(25) + .15, crash25=fr(25, "B") + .15, wind26=A(26), out26=A(26) + .45, axe26=fr(26, "B") + .55, see28=A(28) + .2, hand28=fr(28, "B") + .5, shiver29=A(29) + .4, lay30=A(30) + .5, lamp30=A(30) + 1.5, eye30=fr(30, "B") + .8, bow31=fr(31, "B") + .1, push32=wd("L27", 1), eye32=fr(32, "B") + .5, put34=A(34) + .3, turn34=A(34) + .55, hand34=fr(34, "B") + .25, press36=A(36) + .25, rise36=A(36) + .1, stop36=wd("L30", 0) + .05, jaws37=A(37) + .05, eyes38=A(38) + .4, shut39=A(39) + .45, snap39=A(39) + 1.55, open40=A(40) + .2, look40=[A(40) + .6, A(40) + 1.15, A(40) + 1.7], ear41=A(41) + .55, end41=vo("L32"))
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-sa/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
