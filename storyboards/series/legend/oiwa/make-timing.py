#!/usr/bin/env python3
# Oiwa: timing (1x board clock; posted = 1x / 1.08), from the mule film's. Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-oi/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/oiwa/vo-v2"; OUT = ROOT + "/out/legend-oi/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L03": [0.3], "L04": [0.4, 0.4, 0.25], "L08": [0.3], "L09": [0.35], "L10": [0.25, 0.5], "L11": [0.4], "L13": [0.4], "L15": [0.5], "L16": [0.35], "L19": [0.4, 0.35], "L20": [0.4], "L32": [0.2], "L34": [0.2], "L37": [0.2, 0.4], "L38": [0.4], "L23": [0.4], "L24": [0.25], "L27": [0.6, 0.6], "L28": [0.45]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("line", line, d) | ("after", line, s))])
S = [
 (1, "FACE", "lamp", 2.1, .35, [("L01", .06)]), (2, "HIDE", "lamp", 2.1, .35, [("L02", .15)]), (3, "LIE", "lamp", 1.7, .4, [("L03", .22)]),
 (4, "RUB", "lamp", 5.0, .65, [("L04", .2)], [("A", 0), ("B", ("word", "L04", 8, -.62))]),
 (5, "NO", "lamp", 3.4, .8, [("L31", .1), ("L05", .25), ("L06", .95)], [("A", 0), ("B", ("after", "L05", .1))]),
 (6, "SHADOW", "lamp", 3.0, .45, [("L07", .3), ("L32", .3)], [("A", 0), ("B", ("line", "L32", -.1))]),
 (7, "DOOR", "lamp", 5.6, .45, [("L08", .2), ("L09", .25)], [("A", 0), ("B", ("line", "L09", -.1)), ("C", ("word", "L09", 5, -.12))]),
 (8, "THREAT", "lamp", 4.6, .6, [("L33", .15), ("L10", .2)], [("A", 0), ("B", ("word", "L10", 8, -.15))]),
 (9, "THUMB", "lamp", 3.8, 1.2, [("L11", .55)], [("A", 0), ("B", ("word", "L11", 1, .75))]),
 (10, "GAP", "yard", 4.4, 1.4, [("L34", .15), ("L12", .55)], [("WIDE", 0), ("A", ("word", "L34", 6, -.12)), ("B", ("line", "L12", .05)), ("C", ("after", "L12", .35))]),
 (11, "TELL", "lamp", 6.0, .9, [("L35", .1), ("L13", .25), ("L14", .12), ("L15", 1.75)], [("WIDE", 0), ("A", ("line", "L13", -.35)), ("B", ("line", "L14", -.08)), ("C", ("after", "L14", .3)), ("D", ("after", "L14", 1.25))]),
 (12, "COMB", "lamp", 7.4, 3.9, [("L16", .2)], [("A", 0), ("B", ("after", "L16", .75)), ("C", ("after", "L16", 2.35))]),
 (13, "BABY", "lamp", 4.4, .5, [("L36", .1), ("L17", 1.75)], [("A", 0), ("B", ("line", "L17", -.35))]),
 (14, "GLASS", "lamp", 6.2, .75, [("L18", 3.7)]),
 (15, "CREAM", "yard", 4.6, .5, [("L19", .25)], [("A", 0), ("B", ("word", "L19", 12, -.35))]),
 (16, "CLOTH", "blue", 4.8, .45, [("L20", .5)], [("A", 0), ("B", ("word", "L20", 5, -.12))]),
 (17, "VEIL", "red", 5.6, 1.15, [("L21", .2), ("L22", .55)], [("A", 0), ("B", ("line", "L22", -.45)), ("C", ("after", "L22", .15))]),
 (18, "SWORD", "red", 3.6, .4, [("L37", .1)], [("A", 0), ("B", ("word", "L37", 4, -.1)), ("C", ("word", "L37", 7, -.1))]),
 (19, "ONLYHIM", "blue", 5.2, 1.4, [("L38", .1), ("L23", .4), ("L24", .1)], [("WIDE", 0), ("A", ("word", "L38", 3, -.12)), ("B", ("line", "L24", -.05)), ("C", ("after", "L24", .15))]),
 (20, "LANTERN", "blue", 4.25, 0, [], [("A", 0), ("B", 1.4), ("C", 3.1)]),
 (21, "AGAIN", "blue", 3.3, .4, [("L25", .06), ("L26", .5)], [("A", 0), ("B", .42)]),
 (22, "YES", "blue", 2.8, .4, [("L27", .4)]),
 (23, "THUMB2", "blue", 2.9, .45, [("L28", .5)]),
 (24, "CHEEK", "blue", 3.4, 2.0, [("L29", .35)], [("A", 0), ("BLACK", ("after", "L29", 1.1))])]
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
cues = dict(hide2=[T0[2]+.35, T0[2]+1.25], slip4=T0[4]+1.3, slip4b=f0(4, "B")+.9, shake5=[f0(5, "B")+.1, T1[5]], low6=[T0[6]+.7, T0[6]+2.6], say8=L["L10"]["at"], jar7=f0(7, "C")+.3, wipe9=wd("L11", 0)+.35, turn10=f0(10, "B")+.55,
 jump11=f0(11, "B")+.1, fall11=f0(11, "C")+.34, off12=f0(12, "B")+.35, back12=f0(12, "C"), scream13=vo("L36")+.12, silence14=[T0[14], L["L18"]["at"]], say14=L["L18"]["at"], fall15=wd("L19", 8), hand15=f0(15, "B")+.34, cloth16=T0[16]+.4, crawl16=[T0[16]+.3, T1[16]],
 lift17=T0[17]+.5, stare17=f0(17, "C"), face18=T0[18], sword18=f0(18, "B"), floor18=f0(18, "C"), see19=max(f0(19, "A")+.6, L["L23"]["at"]-.15), scream19=f0(19, "B")+.1, raise19=f0(19, "C")+.2, tear20=T0[20]+.35, grab20=f0(20, "B")+.25, eye20=f0(20, "C")+.45, dark21=[T0[21], f0(21, "B")], reach23=T0[23]+.5, slip24=T0[24]+.75, scream24=wd("L29", 4), black=f0(24, "BLACK"))
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-oi/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, black=cues["black"], cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
