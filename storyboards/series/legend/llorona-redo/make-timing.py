#!/usr/bin/env python3
# La Llorona (new film): timing (1x board clock; posted = 1x / 1.08), from Nyi Roro Kidul's. Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-llr/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/llorona-redo/vo"; OUT = ROOT + "/out/legend-llr/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L01": [0.12], "L04": [0.3, 0.16], "L06": [0.28, 0.28], "L07": [0.12, 0.3, 0.25], "L08": [0.12, 0.3], "L12": [0.25, 0.12], "L13": [0.12, 0.3], "L15": [0.35, 0.12], "L16": [0.35], "L17": [0.6, 0.75], "L19": [0.12, 0.3], "L20": [0.35], "L21": [0.3, 0.25], "L22": [0.35, 0.3], "L24": [0.5, 0.5], "L25": [0.45], "L26": [0.2], "L29": [0.35, 0.35], "L30": [0.4], "L31": [0.4], "L33": [0.3], "L34": [0.4], "L35": [0.2]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("line", line, d) | ("after", line, s))])
# a framing "A2" = the picture A goes on, seen by another camera (CROP in legend-llr-kit.mjs). Second cut after Jonny (30 Dec): a cut every 1.1 s at the start, about every 1.7 s later.
w = lambda l, n, d=-.1: ("word", l, n, d)
S = [
 (1, "FEET", "night", 2.0, .2, [("L01", .12)], [("A", 0), ("A2", w("L01", 1, -.08))]),
 (2, "WHISPER", "night", 2.0, .15, [("L02", .2)], [("A", 0), ("A2", w("L02", 4))]),
 (3, "DROWNED", "night", 2.0, .7, [("L03", .2)], [("A", 0), ("B", w("L03", 2))]),
 (4, "SHE", "night", 6.0, .3, [("L04", .15)], [("A", 0), ("A2", w("L04", 6)), ("B", w("L04", 12)), ("B2", w("L04", 15)), ("C", w("L04", 17))]),
 (5, "HOME", "night", 2.0, .3, [("L05", .15)], [("A", 0), ("A2", w("L05", 2))]),
 (6, "POINTS", "night", 5.0, .3, [("L06", .1)], [("A", 0), ("A2", w("L06", 2, -.05)), ("B", w("L06", 4)), ("C", w("L06", 10)), ("C2", w("L06", 13))]),
 (7, "HIDE", "night", 4.0, .4, [("L07", .1)], [("A", 0), ("A2", w("L07", 4)), ("B", w("L07", 7)), ("C", w("L07", 8))]),
 (8, "MAMA", "night", 4.0, .4, [("L08", .15)], [("R", 0), ("A", w("L08", 5)), ("B", w("L08", 10))]),
 (9, "SONG", "night", 3.0, .5, [("L09", .2), ("L10", .3)], [("A", 0), ("B", ("line", "L10", -.12))]),
 (10, "HAND", "hand", 3.4, .5, [("L11", .15)], [("A", 0), ("A2", w("L11", 4)), ("A3", w("L11", 7))]),
 (11, "FIVE", "hand", 4.4, .6, [("L12", .1)], [("A", 0), ("A2", w("L12", 3)), ("B", w("L12", 6)), ("C", w("L12", 10))]),
 (12, "DROPS", "hand", 3.6, .5, [("L13", .55)], [("A", 0), ("B", w("L13", 1)), ("B2", w("L13", 7))]),
 (13, "QUIETER", "blue", 2.0, .35, [("L14", .4)], [("A", 0), ("A2", w("L14", 2, .1))]),
 (14, "CLOSER", "blue", 5.6, .5, [("L15", .15)], [("A", 0), ("A2", w("L15", 4)), ("B", w("L15", 9)), ("B2", w("L15", 12)), ("C", w("L15", 14))]),
 (15, "PRESSED", "blue", 4.4, .4, [("L16", .1)], [("A", 0), ("B", w("L16", 3)), ("C", w("L16", 7)), ("C2", w("L16", 10))]),
 (16, "BEHIND", "blue", 5.2, 1.6, [("L17", .4)], [("A", 0), ("A2", w("L17", 1)), ("B", w("L17", 2))]),
 (17, "JACKET", "gold", 3.2, .35, [("L18", .5)], [("A", 0), ("B", w("L18", 4))]),
 (18, "LABEL", "gold", 3.0, .6, [("L19", .1)], [("A", 0), ("A2", w("L19", 6))]),
 (19, "TRIED", "gold", 3.0, .5, [("L20", .25)], [("A", 0), ("B", w("L20", 5))]),
 (20, "SCREAM", "gold", 2.6, .1, [("L21", .1)], [("A", 0), ("A2", w("L21", 1, -.05)), ("B", w("L21", 3))]),
 (21, "BACK", "glass", 5.0, .5, [("L22", 1.05)], [("A", 0), ("B", w("L22", 4)), ("C", w("L22", 6))]),
 (22, "AGAIN", "glass", 6.0, .45, [("L24", 1.5)], [("A", 0), ("A2", ("line", "L24", -.1)), ("B", w("L24", 1)), ("C", w("L24", 5))]),
 (23, "NOT", "glass", 2.8, .45, [("L25", .8)], [("A", 0), ("B", ("line", "L25", -.12))]),
 (24, "TAKE", "glass", 2.6, .4, [("L26", .1)], [("A", 0), ("B", w("L26", 4))]),
 (25, "TOOK", "glass", 4.6, 1.9, [("L27", .15)], [("A", 0), ("A2", w("L27", 5)), ("B", ("after", "L27", -.1))]),
 (26, "LANTERN", "last", 3.4, .75, [("L29", .25)], [("B", 0), ("C", w("L29", 2))]),
 (27, "MINE", "last", 4.4, .55, [("L30", .5)], [("A", 0), ("A2", w("L30", 4))]),
 (28, "SON", "last", 4.2, .7, [("L31", .3)], [("A", 0), ("B", w("L31", 6))]),
 (29, "LEAVES", "last", 4.0, .5, [("L32", .2)], [("A", 0), ("B", w("L32", 5)), ("C", w("L32", 8, .1))]),
 (30, "THERE", "gold", 2.6, .35, [("L33", .3)], [("A", 0), ("B", w("L33", 1))]),
 (31, "NOTHIM", "gold", 3.0, .5, [("L34", .3)], [("A", 0), ("B", w("L34", 2))]),
 (32, "HISHAND", "gold", 5.0, .55, [("L35", .1), ("L36", .75)], [("A", 0), ("B", w("L35", 4, -.12)), ("C", ("after", "L35", .3))])]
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
cues = dict(step1=[A(1) + .25, A(1) + .95], off2=A(2) + .05, shrug3=A(3) + .15, breath4=[A(4)], drown4=fr(4, "B"), seek4=fr(4, "C"), wrist5=A(5) + .05, crawl5=A(5) + .45, creak6=A(6) + .3, open6=fr(6, "B") + .3, shut6=fr(6, "B") + 1.2, look6=fr(6, "C") + .2, hit7=wd("L07", 5), pat7=fr(7, "B") + .1, roar8=A(8), turn8=fr(8, "A"), tilt9=A(9) + .1,
 down10=[A(10) + .05, A(10) + .95], palm10=[A(10) + 1.15, A(10) + 1.85], lift11=A(11) + .15, near11=fr(11, "B"), catch11=fr(11, "C") + .3, shut12=A(12) + .02, up12=fr(12, "B") + .1, drop12=fr(12, "B") + .25, land12=fr(12, "B") + 1.05, eyes12=fr(12, "B2"), listen13=A(13) + .15, lips14=A(14) + .1, near14=fr(14, "B"), closer14=fr(14, "C"), muffle15=[A(15) + .1, fr(15, "B") + .1, fr(15, "C")], point15=fr(15, "B") + .15, press15=fr(15, "C") + .15, rise16=[A(16) + .1, fr(16, "B") - .15], nothing16=fr(16, "B"),
 out17=A(17) + .05, take17=fr(17, "B") + .6, light18=A(18) + .1, slide19=A(19) + .1, leap20=A(20), ears20=fr(20, "B"), steps21=[A(21) + .1, A(21) + .58], stop21=A(21) + .85, down22=[A(22) + .05, A(22) + .9], palm22=[A(22) + 1.05, A(22) + 1.7], hold22=fr(22, "B") + .1, wrist23=A(23), hide23=fr(23, "B"), pull24=fr(24, "B"), lay25=A(25) + .3, close25=[round(fr(25, "B") + .1 + .34 * i, 3) for i in range(4)], call26=L["L29"]["at"], turn26=fr(26, "C") + .1, up27=wd("L30", 4) - .1,
 away28=A(28), dry28=fr(28, "B") + .1, flow27=fr(28, "B") + 1.0, step29=A(29) + .15, sleeve29=fr(29, "B"), hood29=fr(29, "C"), come30=A(30), hug30=fr(30, "B"), drip31=fr(31, "B"), hold32=fr(32, "B"), face32=fr(32, "C") + .1, finger32=L["L36"]["at"] - .3)
rd = lambda v: [rd(x) for x in v] if isinstance(v, list) else round(v, 3)
cues = {k: rd(v) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-llr/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
