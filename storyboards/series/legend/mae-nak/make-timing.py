#!/usr/bin/env python3
# Mae Nak: timing (1x board clock; posted = 1x / 1.08). Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft"). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-nak/vo and timing.json.
# cues: name -> seconds into its shot (the number in the name is the shot); picture AND sound read them. CUTS: the cues at which the picture changes inside a shot.
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/mae-nak/vo"; OUT = ROOT + "/out/legend-nak/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L03": [0.35, 0.45, 0.3], "L05": [0.25, 0.35, 0.4], "L06": [0.35], "L09": [0.4], "L10": [0.45, 0.4], "L14": [0.35], "L16": [0.45, 0.45], "L18": [0.45, 0.5], "L19": [0.4], "L22": [0.45], "L24": [0.25]}
# (shot, mood, min seconds, tail after the last word, [(line, offset after the shot's start or after the line before it)], { cue: seconds | ("word", line, n, d) | ("end", line, d) | ("at", line, d) })
S = [
 (1, "house", 2.3, .15, [("L01", .1)], {}), (2, "house", 2.2, .25, [("L02", .15)], {}),
 (3, "house", 5.8, 1.45, [("L03", .15)], dict(gust3=("word", "L03", 9, -.1), grave3=("word", "L03", 13, -.12), hand3=("word", "L03", 16, -.05), close3=("end", "L03", .15))),
 (4, "house", 2.3, .35, [("L04", .4)], {}), (5, "house", 4.4, .4, [("L05", .95)], dict(gap5=.85, under5=("word", "L05", 4, -.12))),
 (6, "field", 3.0, .4, [("L06", .15)], dict(gate6=("word", "L06", 4, -.12))), (7, "house", 2.4, .5, [("L07", 1.2)], {}), (8, "house", 2.2, .35, [("L08", .8)], {}),
 (9, "house", 4.8, .95, [("L09", .1)], dict(toys9=("word", "L09", 8, -.08), button9=("end", "L09", .05))), (10, "house", 4.0, 1.25, [("L10", .35), ("L11", .4)], dict(skin10=("at", "L11", .1))),
 (11, "house", 2.2, 0, [], {}), (12, "house", 2.45, 0, [], dict(stare12=1.05)), (13, "whole", 4.0, .9, [("L13", .5)], dict(shadow13=("end", "L13", -.7))),
 (14, "house", 3.2, .6, [("L14", 1.45)], dict(arm14=1.3)), (15, "under", 3.1, 0, [], {}), (16, "under", 2.75, 0, [], {}), (17, "under", 3.05, 0, [], dict(tap17=1.05)),
 (18, "house", 2.3, .5, [("L15", .3)], {}), (19, "house", 3.6, .45, [("L16", .5)], {}), (20, "house", 4.4, 2.4, [("L17", .2)], dict(hand20=("end", "L17", -.45))),
 (21, "house", 4.0, .55, [("L18", .3)], dict(baby21=("word", "L18", 7, -.15))), (22, "house", 5.6, .8, [("L19", .15), ("L20", .4), ("L21", .7)], dict(knot22=("at", "L20", -.2), down22=("at", "L21", -.4))),
 (23, "field", 3.0, .8, [("L22", .3)], {}), (24, "field", 2.6, 0, [], dict(head24=1.1)), (25, "field", 3.6, 0, [], dict(grab25=1.6)), (26, "gate", 3.5, .55, [("L23", 1.65)], dict(voice26=("at", "L23", 0))),
 (27, "gate", 3.1, 1.25, [("L24", .12)], dict(hush27=("end", "L24", .12))), (28, "gate", 0, .12, [("L25", .8)], {}), (29, "gate", 0, .12, [("L26", .25)], {}),   # v3 (Jonny, 28 Dec): cut away on the last word, nothing here may feel like the end
 (30, "gate", 2.0, 1.15, [("L27", .15)], dict(cry30=("word", "L27", 1, .1))), (31, "gate", 2.3, 0, [], dict(lift31=.75, black31=1.5))]
CUT = ["gust3", "grave3", "hand3", "close3", "gap5", "under5", "gate6", "toys9", "button9", "stare12", "arm14", "hand20", "baby21", "knot22", "down22", "head24", "black31"]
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
L, sh, t0, draft, cues = {}, [], 0.0, [], {}
for n, mood, mn, tail, ls, cu in S:
    t = t0
    for i, off in ls:
        d, voiced, W, dr = take(i); at = round(t + off, 3); draft += [i] if dr else []
        L[i] = dict(who=lines[i][1], text=lines[i][2], at=at, dur=d, voEnd=round(at + voiced[-1][1], 3), voiced=[[round(at+p, 3), round(at+q, 3)] for p, q in voiced], words=[[w, round(at+p, 3), round(at+q, 3)] for w, p, q in W]); t = L[i]["voEnd"]
    t1 = F(max(t0 + mn, t + tail if ls else 0))
    for k, c in cu.items():
        v = t0 + c if not isinstance(c, tuple) else L[c[1]]["words"][min(c[2], len(L[c[1]]["words"]) - 1)][1] + c[3] if c[0] == "word" else L[c[1]]["voEnd"] + c[2] if c[0] == "end" else L[c[1]]["at"] + c[2]
        cues[k] = round(F(v) - t0, 4)
    fr = sorted((round(F(t0 + cues[k]), 4), k) for k in cu if k in CUT); sh.append(dict(shot=n, t0=F(t0), t1=t1, mood=mood, framings=[["A", F(t0), fr[0][0]]] + [[k, a, fr[z+1][0] if z + 1 < len(fr) else t1] for z, (a, k) in enumerate(fr)] if fr else [])); t0 = t1
END = t0
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-nak/vo. Lines in draft have no voice yet: guessed.", draft=draft, end=END, cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}" for q in sh)); print(cues)
pc = [b - a for q in sh if q["t0"] < 10.8 for a, b in ([(f[1], f[2]) for f in q["framings"]] or [(q["t0"], q["t1"])])]; print("first 10 s, longest picture", round(max(pc), 2), "(2.7 = 2.5 posted)")
