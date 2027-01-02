#!/usr/bin/env python3
# Wendigo timing (1x board clock; posted = 1x / 1.08). Reads the takes in VO (HANDOFF vo/), shortens the pauses INSIDE a take to the gaps below,
# writes tightened wavs + words to out/legend-wendigo/vo and timing.json. Re-run after a new take: python3 make-timing.py
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/wendigo/vo"; OUT = ROOT + "/out/legend-wendigo/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L09": [0.3], "L02": [0.35], "L03": [0.66], "L05": [0.35], "L06": [0.25, 0.3], "L10": [0.25], "L18": [0.35], "L19": [0.28, 0.24], "L22": [0.4], "L23": [0.35], "L24": [0.4], "L25": [0.25, 0.35], "L26": [0.45], "L29": [0.45], "L33": [0.3]}
AT = {"L01": 0.15, "L02": 2.45, "L03": 6.7, "L04": 10.95, "L05": 14.0, "L06": 17.9, "L07": 23.7, "L08": 26.0, "L09": 28.05, "L10": 32.0, "L11": 34.05, "L12": 36.8, "L13": 40.65, "L14": 42.35,
      "L15": 44.0, "L16": 45.2, "L17": 46.6, "L18": 49.2, "L19": 53.0, "L20": 58.5, "L21": 61.8, "L22": 67.9, "L23": 71.7, "L24": 73.75, "L25": 78.8, "L26": 82.6, "L27": 85.0, "L28": 89.5, "L29": 92.5, "L31": 95.95, "L32": 99.45, "L33": 101.2}   # L30 and shot 29 are out since 2 Jan 2027 (shorter morning)
#      shot, t0, mood, view, framings [[name, t0]]
SHOTS = [(1, 0, "candle", "TABLE"), (2, 2.3, "candle", "FACE"), (3, 3.45, "candle", "BOWL"), (4, 6.55, "candle", "FRAME", [["A", 6.55], ["B", 8.85]]), (5, 10.75, "candle", "RING", [["A", 10.75], ["B", 12.2]]),
  (6, 13.85, "candle", "WINDOW", [["A", 13.85], ["B", 16.3]]), (7, 17.7, "candle", "DOOR", [["A", 17.7], ["B", 19.7]]), (8, 21.4, "moon", "LAKE"), (9, 23.6, "moon", "WINDOW", [["A", 23.6], ["B", 25.8]]),
  (10, 27.9, "candle", "TABLE2", [["A", 27.9], ["B", 29.9]]), (11, 31.7, "candle", "TABLE2"), (12, 33.8, "candle", "FACE"), (13, 36.5, "candle", "TABLE2", [["A", 36.5], ["B", 38.6]]), (14, 40.45, "candle", "RING", [["A", 40.45], ["B", 42.2]]),
  (15, 43.8667, "candle", "BED", [["A", 43.8667], ["B", 46.35]]), (16, 49.0, "dying", "DOOR", [["A", 49.0], ["B", 51.1]]), (17, 52.8, "dying", "STOVE", [["A", 52.8], ["B", 54.6]]), (18, 58.0, "dying", "STOVE"), (19, 60.1, "dying", "STOVE", [["A", 60.1], ["B", 61.6], ["C", 63.4]]),
  (20, 64.5, "stove", "STOVE"), (21, 66.7, "stove", "WINDOW"), (22, 70.2, "stove", "DOOR", [["A", 70.2], ["B", 71.4]]), (23, 73.3, "stove", "RING"), (24, 75.7333, "moon", "GIANT"), (25, 78.5, "moon", "HAND", [["A", 78.5], ["B", 81.0]]),
  (26, 82.3, "moon", "HAND", [["A", 82.3], ["B", 84.85], ["C", 86.5]]), (27, 87.9, "moon", "SNOW", [["A", 87.9], ["B", 89.3]]), (28, 91.9, "morning", "SNOW", [["A", 91.9], ["B", 93.3]]),
  (30, 95.7, "morning", "FRAME", [["A", 95.7], ["B", 97.7]]), (31, 99.25, "morning", "FACE", [["A", 99.25], ["B", 101.1]]), (32, 102.9, "morning", "BOWL")]
END = 105.7
F = lambda t: round(round(t * 30) / 30, 4)
lines = json.load(open(HERE + "/lines.json"))["lines"]; L = {}
for i, who, text, tone in lines:
    if i not in AT: continue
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
cues = dict(black=105.7, growl=[0.05, 4.45], growlJosie=103.35, grow=[49.35, 49.9, 50.5, 51.85], beats=[90.5, 90.8, 91.4, 91.68], creak=[0.0, 1.2], cut1=7.6, hum=[12.3, 13.7], humStop=16.35, doorOut=18.2, steps=[21.5, 22.1, 22.7, 23.2], lightOut1=25.5, potDown=28.7, crawl=[29.9, 31.6], eat=39.0, breathStop=47.9, candles=[60.3, 61.25, 62.2, 63.05, 63.8], lightOut2=61.25,
  lid=65.0, blink=67.2, doorBreak=70.35, armIn=[70.5, 71.6], boyLetGo=73.0, grab=[73.4, 73.9], lift=[75.7333, 77.6], mouthOpen=77.6, lidOff=81.15, mouthSelf=86.0, pour=[86.55, 87.7], crack=87.95, iceFall=89.0, avalanche=[88.3, 89.6], hug=92.2, turns=[93.45, 94.95], knife=96.15, smileDies=[97.75, 99.2])
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. Tightened takes in out/legend-kuntilanak/vo (make-timing.py). Mouth closes at voEnd. A black frame from cues.black.", end=END, shots=sh, cues=cues, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
prev = 0
for i, l in sorted(L.items(), key=lambda z: z[1]["at"]): print(i, l["at"], "->", l["voEnd"], "gap", round(l["at"] - prev, 2), l["who"], l["text"][:30]); prev = l["voEnd"]
