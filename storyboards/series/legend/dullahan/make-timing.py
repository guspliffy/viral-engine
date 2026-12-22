#!/usr/bin/env python3
# Dullahan timing (1x board clock; posted = 1x / 1.08). Reads the takes in VO (HANDOFF vo/), shortens the pauses INSIDE a take to the gaps below,
# writes tightened wavs + words to out/legend-dullahan/vo and timing.json. Re-run after a new take: python3 make-timing.py
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/dullahan/vo"; OUT = ROOT + "/out/legend-dullahan/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L02": [0.3, 0.3], "L03": [0.38], "L04": [0.42], "L05": [0.42], "L08": [0.26, 0.5], "L09": [0.42], "L11": [0.36], "L12": [0.6], "L13": [0.42], "L14": [0.36], "L16": [0.5], "L20": [0.5], "L22": [0.26, 0.6]}
AT = {"L01": 1.2, "L02": 2.5, "L03": 5.05, "L04": 8.75, "L05": 12.85, "L06": 15.95, "L07": 17.95, "L08": 20.35, "L09": 23.33, "L10": 32.0, "L11": 33.1, "L12": 35.0, "L13": 38.3, "L14": 41.85, "L15": 45.35, "L16": 46.45,
      "L17": 51.6, "L18": 54.7, "L19": 56.7, "L20": 59.6, "L21": 63.0, "L22": 69.0, "L23": 80.3, "L24": 88.2}
#      shot, t0, mood, view, framings [[name, t0]]
SHOTS = [(1, 0, "cold", "DOOR"), (2, 2.4, "cold", "DOOR"), (3, 5.0, "cold", "OVER", [["A", 5.0], ["B", 6.7]]), (4, 8.5, "cold", "OVER"), (5, 11.1, "cold", "DOOR", [["A", 11.1], ["B", 12.0]]), (6, 12.7, "room", "CLOCKW"),
  (7, 15.9, "room", "CLOCKW"), (8, 17.8, "room", "HEARTH"), (9, 20.3, "room", "HEARTH"), (10, 23.2, "room", "HEARTH"), (11, 25.3, "room", "DOOR"), (12, 27.0, "cold", "DOOR"), (13, 29.3, "cold", "UNDER"), (14, 30.9, "cold", "UNDER"),
  (15, 32.9, "cold", "UNDER"), (16, 34.9, "cold", "UNDER"), (17, 37.4, "cold", "UNDER"), (18, 40.0, "cold", "UNDER"), (19, 41.6, "room", "UNDER"), (20, 44.3, "cold", "DOOR", [["A", 44.3], ["B", 46.1]]), (21, 49.1, "glass", "HEARTH"),
  (22, 51.3, "glass", "HEARTH"), (23, 54.1, "glass", "CLOCKW"), (24, 56.3, "glass", "ROOM"), (25, 58.6, "glass", "ROOM", [["A", 58.6], ["B", 61.1]]), (26, 62.5, "glass", "KWALL"), (27, 65.1, "glass", "ROOM"), (28, 67.2, "glass", "ROOM"),
  (29, 68.8, "glass", "ROOM", [["A", 68.8], ["B", 71.0]]), (30, 73.2, "yard", "SILL"), (31, 75.3, "yard", "YARD"), (32, 78.0, "room", "HEARTH"), (33, 80.1, "room", "HEARTH"), (34, 82.1, "midnight", "CLOCKW"), (35, 84.7, "midnight", "CLOCKW"), (36, 86.4, "midnight", "KWALL")]
END = 89.3
F = lambda t: round(round(t * 30) / 30, 4)
lines = json.load(open(HERE + "/lines.json"))["lines"]; L = {}
for i, who, text, tone in lines:
    w = wave.open(f"{SRC}/{i}.wav"); r, ch = w.getframerate(), w.getnchannels(); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, ch)
    h = r // 100; m = a.astype(float).mean(1); e = np.sqrt((m[:len(m)//h*h].reshape(-1, h) ** 2).mean(1)); v = e > 0.06 * e.max(); seg, s = [], None
    for k in range(len(v)):
        if v[k] and s is None: s = k
        if s is not None and not v[k] and not v[k:k+18].any(): seg.append([s, k]); s = None
    if s is not None: seg.append([s, len(v)])
    # each voiced run keeps 40 ms before and 90 ms after; silence between runs is cut to the wanted gap
    parts, mp, t = [], [], 0.0
    for q, (p0, p1) in enumerate(seg):
        pre, post = (9, 14) if i in ("L14", "L22") else (4, 9)   # these two had audible level at a cut edge
        c0 = max(0, p0 - pre) if q else max(0, p0 - 2); c1 = min(len(v), p1 + post) if q < len(seg) - 1 else len(v)
        if q == len(seg) - 1: c1 = min(len(v), p1 + 22)
        x = a[c0*h:c1*h].astype(float); f = min(len(x), int(.008*r)); x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]
        mp.append((p0/100, p1/100, t + (p0 - c0)/100)); parts.append(x); t += len(x)/r
        if q < len(seg) - 1:
            g = max(0.0, (GAP.get(i, [0.35]*9) + [0.35]*9)[q] - (pre + post) / 100); parts.append(np.zeros((int(g*r), ch))); t += int(g*r)/r
    y = np.concatenate(parts).astype(np.int16); o = wave.open(f"{OUT}/{i}.wav", "wb"); o.setnchannels(ch); o.setsampwidth(2); o.setframerate(r); o.writeframes(y.tobytes()); o.close()
    ws = json.load(open(f"{SRC}/{i}.words.json")); voiced = [[round(n, 3), round(n + p1 - p0, 3)] for p0, p1, n in mp]
    # words: spread the take's words over the runs by the nearest run, then clamp into it
    W = []
    for word, w0, w1 in ws:
        q = min(range(len(mp)), key=lambda z: 0 if mp[z][0] - .12 <= (w0+w1)/2 <= mp[z][1] + .1 else min(abs((w0+w1)/2 - mp[z][0]), abs((w0+w1)/2 - mp[z][1])))
        p0, p1, n = mp[q]; W.append([word, round(n + min(max(w0, p0), p1 - .1) - p0, 3), round(n + min(max(w1, p0 + .1), p1) - p0, 3)])
    json.dump(W, open(f"{OUT}/{i}.words.json", "w")); L[i] = dict(who=who, text=text, at=AT[i], dur=round(len(y)/r, 3), voEnd=round(AT[i] + voiced[-1][1], 3), voiced=[[round(AT[i]+p, 3), round(AT[i]+q, 3)] for p, q in voiced], words=[[w, round(AT[i]+p, 3), round(AT[i]+q, 3)] for w, p, q in W])
sh = []
for q, s in enumerate(SHOTS):
    t1 = SHOTS[q+1][1] if q + 1 < len(SHOTS) else END
    d = dict(shot=s[0], t0=F(s[1]), t1=F(t1), mood=s[2], view=s[3])
    if len(s) > 4: d["framings"] = [[n, F(a), F(s[4][k+1][1] if k+1 < len(s[4]) else t1)] for k, (n, a) in enumerate(s[4])]
    sh.append(d)
STR = [round(82.35 + i * 0.205, 3) for i in range(12)]
cues = dict(black=88.95, rainStop=0.95, call1=1.2, slam=11.95, bolt=12.35, slide=[12.8, 15.4], boltBack=25.55, topOpen=[25.95, 26.7], armIn=[27.0, 29.2], cloth=29.75, sink=[30.9, 31.8], gone=[40.55, 41.0], chest=[44.4, 45.3], call2=45.35, fireStop=45.85,
  fiddle=49.1, call3=54.7, clockStop=55.15, headLaid=59.0, heartOld=[59.0, 65.4], heartKate=[62.6, 65.4], eyesStop=65.45, lunge=67.3, grip=67.75, grinShut=[71.3, 72.6], release=75.6, fireGo=78.05, clockGo=78.35, hoovesStop=81.9, strokes=STR, rainStop2=84.95, face=86.6)
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. Tightened takes in out/legend-dullahan/vo (make-timing.py). Mouth closes at voEnd. A black frame from cues.black.", end=END, shots=sh, cues=cues, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
prev = 0
for i, l in sorted(L.items(), key=lambda z: z[1]["at"]): print(i, l["at"], "->", l["voEnd"], "gap", round(l["at"] - prev, 2), l["who"], l["text"][:30]); prev = l["voEnd"]
