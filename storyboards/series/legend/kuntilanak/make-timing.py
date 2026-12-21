#!/usr/bin/env python3
# Kuntilanak timing (1x board clock; posted = 1x / 1.08). Reads the takes in VO (HANDOFF vo/), shortens the pauses INSIDE a take to the gaps below,
# writes tightened wavs + words to out/legend-kuntilanak/vo and timing.json. Re-run after a new take: python3 make-timing.py
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/kuntilanak/vo"; OUT = ROOT + "/out/legend-kuntilanak/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L07": [0.45], "L11": [0.5], "L12": [0.32, 0.38], "L16": [0.45], "L17": [0.55, 0.5], "L18": [0.42], "L19": [0.6], "L23": [0.42], "L24": [0.3], "L25": [0.42], "L22": [0.18]}
AT = {"L01": 0.15, "L02": 2.5, "L03": 4.65, "L04": 7.0, "L05": 9.5, "L06": 12.35, "L07": 14.95, "L08": 19.5, "L09": 22.5, "L24": 26.4, "L25": 28.3, "L10": 31.0, "L11": 32.45, "L12": 36.8, "L13": 39.95, "L14": 42.15,
      "L15": 45.75, "L16": 49.45, "L17": 57.1, "L18": 64.8, "L19": 70.0, "L20": 75.9, "L21": 79.0, "L22": 84.9, "L23": 86.4}
#      shot, t0, mood, view, framings [[name, t0]]
SHOTS = [(1, 0, "dread", "LAMP"), (2, 2.4, "dread", "NECK"), (3, 4.5, "dread", "FACE"), (4, 6.9, "dread", "FACE"), (5, 9.4, "dread", "FACE"), (6, 12.2, "dread", "FACE"), (7, 14.6, "dread", "FACE", [["A", 14.6], ["B", 16.4]]), (8, 18.0, "dread", "WALL"),
  (9, 19.2, "dread", "BACK", [["A", 19.2], ["B", 21.0]]), (10, 22.4, "dread", "WALL", [["A", 22.4], ["B", 24.4]]), (11, 26.2, "dread", "WALL", [["A", 26.2], ["B", 27.9], ["C", 30.0]]), ("11b", 30.9, "dread", "BACK", [["A", 30.9], ["B", 32.25]]),
  (12, 34.6, "dread", "LAMP"), (13, 36.6, "calm", "LAMP"), (14, 39.8, "dread", "NECK"), (15, 42.0, "dread", "FACE", [["A", 42.0], ["B", 43.9]]), (16, 45.5, "dread", "LONG"), (17, 48.7, "dread", "SHELF"), (18, 52.1, "dread", "FACE"), (19, 53.7, "dread", "SHELF"),
  (20, 54.9, "dread", "GAP"), (21, 57.0, "dread", "LONG"), (22, 60.3, "moon", "LONG"), (23, 62.9, "moon", "LONG"), (24, 64.6, "moon", "DARK"), (25, 67.6, "moon", "DARK"), (26, 69.9, "moon", "DARK"), (27, 72.3, "moon", "DARK"),
  (28, 74.3, "moon", "DARK"), (29, 77.3, "moon", "NECK"), (30, 78.8, "calm", "LAMP"), (31, 81.6, "dread", "NECK"), (32, 83.3, "lantern", "FACE"), (33, 86.2, "dread", "LAMP")]
END = 89.1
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
        c0 = max(0, p0 - 4) if q else max(0, p0 - 2); c1 = min(len(v), p1 + 9) if q < len(seg) - 1 else len(v)
        if q == len(seg) - 1: c1 = min(len(v), p1 + 22)
        x = a[c0*h:c1*h].astype(float); f = min(len(x), int(.008*r)); x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]
        mp.append((p0/100, p1/100, t + (p0 - c0)/100)); parts.append(x); t += len(x)/r
        if q < len(seg) - 1:
            g = max(0.0, (GAP.get(i, [0.35]*9) + [0.35]*9)[q] - 0.13); parts.append(np.zeros((int(g*r), ch))); t += int(g*r)/r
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
cues = dict(lampOut=59.4, black=88.8, tik=[3.3, 18.3, 21.4, 35.9, 39.9, 40.7, 55.4, 55.87, 78.1, 82.3, 88.8], doorShut=30.2, burn=10.55, headTurn=[19.3, 20.7], nailOut=[21.0, 22.3], push=35.9, wristSnatch=11.3, tinOpen=49.2, slip=53.9, grabNew=54.4, fall=[54.9, 55.4, 55.87, 56.2], rise=[60.5, 62.2], flower=68.7, faceDown=72.3, drop=74.5, hug=75.4, pushNew=78.1, combCatch=82.3, run=[83.5, 86.2])
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. Tightened takes in out/legend-kuntilanak/vo (make-timing.py). Mouth closes at voEnd. A black frame from cues.black.", end=END, shots=sh, cues=cues, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
prev = 0
for i, l in sorted(L.items(), key=lambda z: z[1]["at"]): print(i, l["at"], "->", l["voEnd"], "gap", round(l["at"] - prev, 2), l["who"], l["text"][:30]); prev = l["voEnd"]
