#!/usr/bin/env python3
# Say "black" (Karakoncolos): timing (1x board clock; posted = 1x / 1.08). Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-karakoncolos/vo and timing.json.
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/karakoncolos/vo"; OUT = ROOT + "/out/legend-karakoncolos/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L01": [0.5], "L03": [0.35], "L04": [0.42], "L07": [0.45, 0.4], "L10": [0.55], "L12": [0.45, 0.6], "L15": [0.42, 0.45], "L20": [0.42], "L21": [0.5], "L22": [0.3, 0.3], "L23": [0.5], "L28": [0.45], "L29": [0.4]}
# shot: (view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("after", line, s) | ("line", line, s))])
S = [
 (1, "FRONT", "snow", 3.3, .1, [("L01", .06)], [("A", 0), ("B", ("word", "L01", 4, -.1))]),
 (2, "FACES", "snow", 2.3, .55, [("L02", .55)]),
 (3, "EYES", "snow", 2.4, .45, [("L03", .15)]),
 (4, "COMB", "snow", 5.3, .3, [("L04", .05)], [("A", 0), ("B", ("word", "L04", 4, -.1)), ("C", ("word", "L04", 8, -.08))]),
 (5, "FACES", "snow", 3.9, .95, [("L05", .2), ("L06", .75)], [("A", 0), ("B", ("line", "L06", -.12))]),
 (6, "COMB", "snow", 6.6, .3, [("L07", .1)], [("A", 0), ("B", ("word", "L07", 7, -.15)), ("C", ("word", "L07", 16, .15))]),
 (7, "FACES", "snow", 2.9, .3, [("L08", .15), ("L09", .16)], [("A", 0), ("B", ("line", "L09", -.1))]),
 (8, "FRONT", "snow", 2.5, .12, [("L10", .1)]),
 (9, "FRONT", "snow", 2.8, .75, [("L11", .0)]),
 (10, "FRONT", "snow", 4.0, .4, [("L12", .15)], [("A", 0), ("B", ("word", "L12", 8, -.12))]),
 (11, "THROUGH", "snow", 4.1, .35, [("L13", .6), ("L14", .35)], [("A", 0), ("B", ("line", "L14", -.1))]),
 (12, "RUN", "snow", 5.8, .25, [("L15", .1)], [("A", 0), ("B", ("word", "L15", 6, -.1)), ("C", ("word", "L15", 14, -.12))]),
 (13, "CORNER", "snow", 3.1, .3, [("L16", .15)]),
 (14, "CORNER", "snow", 3.1, .7, [("L17", .2)], [("A", 0), ("B", ("word", "L17", 2, -.1))]),
 (15, "WHITE", "storm", 2.7, .55, [("L18", .3)]),
 (16, "WHITE", "storm", 2.2, .6, [("L19", .3)]),
 (17, "WHITE", "storm", 3.7, .3, [("L20", .1)]),
 (18, "OVER", "storm", 4.0, 1.0, [("L21", .95)]),
 (19, "TEARS", "storm", 2.4, 0, []),
 (20, "HOME", "snow", 3.3, 0, [], [("A", 0), ("B", 1.35)]),
 (21, "GAP", "fire", 3.4, .2, [("L22", 1.1)], [("A", 0), ("B", 1.0)]),
 (22, "FIRESIDE", "fire", 3.5, .3, [("L23", .85)]),
 (23, "WALL", "fire", 3.8, 0, []),
 (24, "NEAR", "fire", 3.6, .35, [("L24", .15), ("L25", .5)]),
 (25, "WALL", "fire", 2.1, .55, [("L26", .65)]),
 (26, "RISE", "fire", 3.4, .5, [("L27", .3)]),
 (27, "WINDOW", "fire", 2.5, .4, [("L28", .3)]),
 (28, "FIRE", "fire", 4.2, .35, [("L29", .2)]),
 (29, "FIRE", "fire", .72, 0, []),
 (30, "BLACK", "fire", 2.0, 0, [])]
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
        st = [F(at_(f)) for _, f in s[6]]; q["framings"] = [[k, st[z], st[z+1] if z + 1 < len(st) else t1] for z, (k, _) in enumerate(s[6])]
    sh.append(q); t0 = t1
END = t0
# the last word: she gets as far as "Bl-": the picture is cut off inside L30, CUT = the film goes black (shot 30)
CUT = sh[-1]["t0"]; d, voiced, W, dr = take("L30"); at = round(CUT - voiced[0][0] - .13, 3)
L["L30"] = dict(who="G", text="Bl–", at=at, dur=round(CUT - at, 3), voEnd=CUT, voiced=[[round(at + voiced[0][0], 3), CUT]], words=[["Bl–", round(at + voiced[0][0], 3), CUT]])
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-karakoncolos/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, cut=CUT, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}" for q in sh))
