#!/usr/bin/env python3
# Rumpelstiltskin: timing (1x board clock; posted = 1x / 1.08), from Frau Trude's. Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-rs/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/rumpelstiltskin/vo"; OUT = ROOT + "/out/legend-rs/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L04": [.5, .55], "L14": [.5, .5], "L20": [.55], "L03": [.45], "L31": [.45], "L35": [.55]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("line", line, d) | ("after", line, s))])
S = [
 (1, "FACE", "hall", 3.6, .3, [("L01", .1)], [("A", 0), ("B", ("word", "L01", 5, -.12))]),
 (2, "LOCKED", "hall", 2.4, .25, [("L02", .2)], [("A", 0), ("B", ("word", "L02", 3, -.12))]),
 (3, "CLIMB", "hall", 3.0, .25, [("L03", .35)], [("A", 0), ("B", ("word", "L03", 2, -.12))]),
 (4, "RING", "hall", 3.8, .3, [("L04", .15)], [("A", 0), ("B", ("word", "L04", 4, -.12)), ("C", ("word", "L04", 8, -.12))]),
 (5, "CHIN", "hall", 2.6, .45, [("L05", .5)], [("A", 0)]),
 (6, "NOCHILD", "hall", 1.6, .3, [("L06", .2)], [("A", 0)]),
 (7, "NOTYET", "hall", 1.6, .75, [("L07", .3)], [("A", 0)]),
 (8, "BOOTS", "hall", 1.7, 0, [], [("A", 0)]),
 (9, "JUSTSPIN", "hall", 1.4, .15, [("L08", .1)], [("A", 0)]),
 (10, "WHEEL", "hall", 3.0, 0, [], [("A", 0), ("B", 1.6)]),
 (11, "CROWN", "dawn", 2.6, .3, [("L09", .1)], [("A", 0)]),
 (12, "CRADLE", "nurse", 2.4, .85, [("L10", .15)], [("A", 0), ("B", ("after", "L10", .0))]),
 (13, "MINE", "nurse", 2.2, .4, [("L11", .25)], [("A", 0)]),
 (14, "TAKE", "nurse", 2.0, .3, [("L12", .1)], [("A", 0)]),
 (15, "WARM", "nurse", 3.0, .35, [("L13", .15)], [("A", 0), ("B", ("word", "L13", 7, -.12))]),
 (16, "THREE", "nurse", 4.0, .3, [("L14", .3)], [("A", 0), ("B", ("word", "L14", 2, -.72)), ("C", ("word", "L14", 2, -.1))]),
 (17, "HUSH", "night", 3.6, .25, [("L15", 1.45)], [("A", 0)]),
 (18, "HERVOICE", "night", 3.0, .5, [("L16", .5)], [("A", 0), ("B", ("word", "L16", 3, -.1))]),
 (19, "FOLDED", "night", 3.2, .2, [("L17", .85)], [("A", 0), ("B", .55)]),
 (20, "GUESS", "night", 3.4, .55, [("L18", .1), ("L19", .15)], [("A", 0), ("B", ("line", "L19", -.1))]),
 (21, "BED", "night", 3.2, .25, [("L20", .2)], [("A", 0), ("B", ("word", "L20", 6, -.1))]),
 (22, "COLD", "night", 2.0, .5, [("L21", .3)], [("A", 0)]),
 (23, "ARM", "night", 3.4, 0, [], [("A", 0), ("B", 1.65)]),
 (24, "MYHAND", "night", 2.0, .6, [("L22", .7)], [("A", 0)]),
 (25, "WHERE", "night", 1.9, .2, [("L23", .45)], [("A", 0)]),
 (26, "BESIDE", "night", 2.4, .35, [("L24", .15)], [("A", 0), ("B", ("word", "L24", 3, -.12))]),
 (27, "HUNTER", "table", 4.0, .3, [("L25", .9)], [("A", 0), ("B", ("word", "L25", 11, -.12))]),
 (28, "DANCE", "forest", 3.4, .7, [("L26", .2)], [("A", 0), ("B", ("word", "L26", 5, -.1))]),
 (29, "WHATELSE", "table", 1.6, .25, [("L27", .15)], [("A", 0)]),
 (30, "PALE", "table", 2.8, .3, [("L28", .1)], [("A", 0), ("B", ("word", "L28", 3, -.15))]),
 (31, "POUR", "table", 3.2, .3, [("L29", .1)], [("A", 0), ("B", ("word", "L29", 4, -.12))]),
 (32, "WINDOW", "night", 2.9, .3, [("L30", 1.05)], [("A", 0), ("B", .95)]),
 (33, "GOODBYE", "night", 2.6, .25, [("L31", .15)], [("A", 0)]),
 (34, "QUICK", "night", 2.1, .7, [("L32", .6)], [("A", 0)]),
 (35, "NAME", "night", 2.4, .6, [("L33", .8)], [("A", 0)]),
 (36, "DEVIL", "night", 3.5, .6, [("L34", .85)], [("A", 0), ("B", ("after", "L34", .1))]),
 (37, "GRIMM", "night", 4.0, .3, [("L35", .3)], [("A", 0)]),
 (38, "SPENT", "day", 2.6, .35, [("L36", .4)], [("A", 0)]),
 (39, "DOOR", "hall", 2.0, 0, [], [("A", 0)]),
 (40, "WHISPER", "hall", 2.2, .6, [("L37", .55)], [("A", 0)]),
 (41, "NOBODY", "hall", 1.9, 0, [], [("A", 0)]),
 (42, "DIG", "hall", 1.8, .15, [("L38", .1)], [("A", 0)]),
 (43, "LAST", "hall", 4.0, 1.5, [("L39", .35)], [("A", 0)])]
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
cues = dict(tear1=A(1) + .5, look1=A(1) + 1.6, hammer2=A(2) + .1, turn2=fr(2, "B") + .1, arm3=A(3) + .15, out3=fr(3, "B"), glint4=fr(4, "B") + .35, chin5=A(5) + .1, grow7=vo("L07"), axe8=A(8) + .75, turn12=fr(12, "B"), pour14=A(14) + .45, smell15=wd("L13", 4), wipe16=A(16) + .3, fing16=[wd("L14", 2), wd("L14", 2) + .22, wd("L14", 3) + .05],
 rock18=A(18) + .1, lift19=A(19) + .1, close20=[wd("L18", 0) + .35, wd("L18", 1) + .3], sink20=vo("L19") + .05, grab21=fr(21, "B") + .1, eyes23=A(23) + .3, down23=fr(23, "B"), rise24=A(24) + .1, tear25=A(25) + .1, sink26=fr(26, "B") + .1, stamp28=[A(28) + .32 + .64 * i for i in range(int((T1[28] - A(28) - .32) / .64) + 1)], slap30=A(30) + .5, look30=fr(30, "B") + .1, spill31=fr(31, "B") + .4, bow32=fr(32, "B") + .2, give34=A(34) + .55, step35=A(35) + .15, chin35=wd("L33", 0) - .25,
 fall36=A(36) + .35, scream36=wd("L34", 0) - .1, run37=A(37) + .2, dawn37=wd("L35", 4) - .2, turn38=A(38) + .3, open39=A(39) + .2, kneel40=A(40) + .1, slide41=A(41) + .7, dig42=A(42) + .1, thumb43=A(43) + .6, hum10=A(10) + .06, hum17=A(17) + .1, whistle27=A(27) - .12, whistle39=A(39) + .1, key43=vo("L39") + .45)
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-rs/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
