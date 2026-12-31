#!/usr/bin/env python3
# He is already home: timing (1x board clock; posted = 1x / 1.08). Shots lie one after the other: a shot lasts max(MIN, its lines + tail). Takes: SRC (vo/Lxx.wav + .words.json, word times fixed by wordcheck).
# Writes tightened wavs + words to out/legend-vardoger/vo and timing.json (shots, framings with their mood, lines, events = every sound that the picture shows).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else ROOT + "/out/legend-vardoger/vo-src"; OUT = ROOT + "/out/legend-vardoger/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L01": [0.5], "L02": [0.5], "L05": [0.45, 0.62, 0.45], "L06": [0.36], "L09": [0.5, 0.55], "L10": [0.5], "L11": [0.45], "L13": [0.6, 0.62], "L15": [0.36, 0.5], "L17": [0.42], "L18": [0.32, 0.6], "L19": [0.5], "L21": [0.36]}
# shot: (view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name = VP view, mood, "start" | ("word", line, n, d) | ("after", line, s) | seconds)])
S = [
 (1, "ROOM", "uneasy", 2.4, .12, [("L01", .08)]), (2, "DOORLOW", "uneasy", 1.8, 0, []), (3, "PAIR", "uneasy", 2.5, .3, [("L02", .1)]), (4, "DADSEAT", "uneasy", 1.6, .4, [("L03", .4)]),
 (5, "TABLE", "candle", 2.4, .35, [("L04", .1)]), (6, "GAP", "candle", 4.4, .5, [("L05", .1)], [("GAP", "candle", 0), ("DOORWAY", "candle", ("word", "L05", 5, -.25))]),
 (7, "WALL", "candle", 4.5, .35, [("L06", .1)], [("WALL", "candle", 0), ("DOORWAY", "candle", ("word", "L06", 11, -.1))]), (8, "TOP", "candle", 2.0, .3, [("L07", .1)]),
 (9, "TOP", "candle", 2.3, .4, [("L08", .1)], [("TOP", "candle", 0), ("DOORWAY", "candle", .85)]),
 (10, "TABLE", "uneasy", 3.8, .65, [("L09", .1)], [("TABLE", "uneasy", 0), ("STAIRS", "stairs", ("word", "L09", 2, -.1)), ("TABLE", "uneasy", ("word", "L09", 5, -.12))]),
 (11, "LANDING", "stairs", 3.4, .45, [("L10", .15)], [("LANDING", "stairs", 0), ("GAP", "uneasy", ("word", "L10", 4, -.2))]),
 (12, "TOP", "uneasy", 5.2, .35, [("L11", .12)], [("TOP", "uneasy", 0), ("BETWEEN", "uneasy", ("word", "L11", 5, -.15))]),
 (13, "PAIR", "uneasy", 2.2, .4, [("L12", .15)]),
 (14, "DADSEAT", "uneasy", 4.6, .5, [("L13", .1)], [("DADSEAT", "uneasy", 0), ("SOUP", "uneasy", ("word", "L13", 3, -.15)), ("CLOTH", "uneasy", ("word", "L13", 7, -.2))]),
 (15, "TOP", "uneasy", 1.9, 0, []), (16, "LAP", "uneasy", 2.7, .75, [("L14", .75)]), (17, "NAIL", "uneasy", 1.7, 0, []), (18, "ROOM", "uneasy", 1.8, 0, []),
 (19, "LISTEN", "door", 4.0, .3, [("L15", .85)]), (20, "ROOM", "door", 1.9, 0, []), (21, "GUARD", "door", 1.8, .45, [("L16", .65)]), (22, "FLOORFACE", "door", 3.0, .5, [("L17", .45)]),
 (23, "CUTOPEN", "door", 2.2, 0, []), (24, "CORNER", "door", 4.4, .45, [("L18", .1)], [("CORNER", "door", 0), ("GUARD", "door", ("word", "L18", 7, -.35))]),
 (25, "DADSEAT", "door", 2.2, .3, [("L19", .15)]), (26, "LOCK", "door", 2.2, 1.05, [("L20", .2)], [("LOCK", "door", 0), ("GUARD", "door", ("after", "L20", .5))]),
 (27, "DOORWAY", "door", 3.0, .4, [("L21", .95)], [("DOORWAY", "door", 0), ("FROMDOOR", "glad", 1.25)]), (28, "FROMDOOR", "glad", 2.5, .3, [("L22", .6)]), (29, "FROMDOOR", "uneasy", 1.5, 0, []),
 (30, "WALL", "uneasy", 1.5, 0, []), (31, "GAP", "door", 1.7, 0, []), (32, "WALL", "door", 2.8, .75, [("L23", .55)]), (33, "LEGS", "black", 2.8, 0, []), (34, "REVEAL", "black", 4.35, 0, [("L24", .45)])]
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
    said = text.split(); assert len(said) == len(raw), (i, len(said), len(raw)); raw = [[said[z], a0, a1] for z, (_, a0, a1) in enumerate(raw)]   # shown = the script's own words
    for word, w0, w1 in raw:
        q = min(range(len(mp)), key=lambda z: 0 if mp[z][0] - .12 <= (w0+w1)/2 <= mp[z][1] + .1 else min(abs((w0+w1)/2 - mp[z][0]), abs((w0+w1)/2 - mp[z][1])))
        p0, p1, n = mp[q]; W.append([word, round(n + min(max(w0, p0), p1 - .1) - p0, 3), round(n + min(max(w1, p0 + .1), p1) - p0, 3)])
    json.dump(W, open(f"{OUT}/{i}.words.json", "w"))
    return round(len(y)/r, 3), [[round(n, 3), round(n + p1 - p0, 3)] for p0, p1, n in mp], W, False
L, sh, t0, draft = {}, [], 0.0, []
for s in S:
    n, view, mood, mn, tail, ls = s[:6]; t = t0
    for i, off in ls:
        d, voiced, W, dr = take(i); at = round(t + off, 3); draft += [i] if dr else []
        L[i] = dict(who=lines[i][1], text=lines[i][2], at=at, dur=d, voEnd=round(at + voiced[-1][1], 3), voiced=[[round(at+p, 3), round(at+q, 3)] for p, q in voiced], words=[[w, round(at+p, 3), round(at+q, 3)] for w, p, q in W]); t = L[i]["voEnd"]
    t1 = F(max(t0 + mn, t + tail if ls else 0)); q = dict(shot=n, t0=F(t0), t1=t1, mood=mood, view=view)
    if len(s) > 6:
        def at_(f):
            if not isinstance(f, tuple): return t0 + f
            if f[0] == "line": return L[f[1]]["at"] + f[2]
            if f[0] == "after": return L[f[1]]["voEnd"] + f[2]
            return L[f[1]]["words"][min(f[2], len(L[f[1]]["words"]) - 1)][1] + f[3]
        st = [F(at_(f)) for _, _, f in s[6]]; q["framings"] = [[k, st[z], st[z+1] if z + 1 < len(st) else t1, m] for z, (k, m, _) in enumerate(s[6])]
    sh.append(q); t0 = t1
END = t0
# EVENTS (board time): every sound the picture shows. BOOTS = one recording of four steps (0, .38, .76, 1.14 s), COUGH and KEY = one recording each: the same three every time, always in this order.
b = lambda n, off=0: round(sh[n-1]["t0"] + off, 3); w_ = lambda i, n, k=1: L[i]["words"][n][k]; fr = lambda n, z: sh[n-1]["framings"][z][1]; four = lambda t: [round(t + .38 * z, 3) for z in range(4)]
ev = {"step1": [b(1, .4)], "handle": [b(2, .25), b(2, .62)], "cough": [b(2, 1.05), round(w_("L05", 2, 2) + .02, 3), b(30, .3)], "key": [round(w_("L05", 4, 2) - .02, 3), b(9, .8), b(31, .25)],
 "boots": [four(b(5, 1.0)), four(round(fr(11, 1) + .1, 3)), four(round(L["L22"]["voEnd"] - .1, 3))], "bootsShort": [round(w_("L05", 0) + .3 + .3 * z, 3) for z in range(2)],
 "nailIn": [b(8, .35), b(12, .7), b(34, .5)], "ding": [b(9, .3), b(17, 1.05)], "knocks": [b(19, .06), b(19, .3), b(19, .54)], "unlock": [round(L["L20"]["voEnd"] + .2, 3)], "doorOpen": [round(fr(6, 1) + .1, 3), b(9, 1.0), b(27, .08)], "doorShut": [round(sh[6]["t1"] - .35, 3), b(28, .35)], "lockLast": [round(END - .22, 3)]}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-vardoger/vo.", draft=draft, end=END, events=ev, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}" for q in sh)); print(json.dumps(ev))
