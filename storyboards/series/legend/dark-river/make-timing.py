#!/usr/bin/env python3
# Dark River timing (1x board clock; posted = 1x / 1.08). Reads the takes in VO (HANDOFF vo/), shortens the pauses INSIDE a take to the gaps below,
# writes tightened wavs + words to out/legend-dark-river/vo and timing.json. Re-run after a new take: python3 make-timing.py
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/dark-river/vo"; OUT = ROOT + "/out/legend-dark-river/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L01": [0.3], "L02": [0.4], "L04": [0.35], "L05": [0.35], "L06": [0.4], "L08": [0.4], "L09": [0.4, 0.35], "L10": [0.4], "L12": [0.35], "L14": [0.4], "L18": [0.35], "L21": [0.45], "L22": [0.45], "L25": [0.25], "L26": [0.35]}
AT = {"L01": 0.15, "L02": 2.75, "L03": 5.5, "L04": 9.05, "L05": 11.7, "L06": 14.45, "L07": 17.4, "L08": 20.4, "L09": 22.9, "L10": 26.6, "L11": 30.8, "L12": 33.0, "L13": 35.9, "L14": 41.7, "L15": 45.8, "L16": 50.9, "L17": 53.3, "L18": 55.1,
      "L19": 59.6, "L20": 63.5, "L21": 65.5, "L22": 70.3, "L23": 75.3, "L24": 79.35, "L25": 80.55, "L26": 84.25, "L27": 87.35}
EST = {"L03": 3.0, "L07": 3.3, "L15": 3.4, "L16": 1.9, "L19": 3.0, "L23": 3.0, "L27": 2.0}   # estimated seconds while a take is missing
#      shot, t0, mood, view, framings [[name, t0, view]]
SHOTS = [(1, 0.0, "tender", "SIDE"), (2, 2.6, "tender", "FRONT"), (3, 5.3, "tender", "SADDLE"), (4, 8.9, "tender", "PAIR"), (5, 11.6, "cold", "UNDER"), (6, 14.3, "tender", "HERFACE"), (7, 17.0, "cold", "NECK"), (8, 20.2, "tender", "SMILE"),
  (9, 22.7, "cold", "FAR", [["A", 22.7, "FAR"], ["B", 24.6, "SIDE"]]), (10, 26.4, "cold", "LEAP", [["A", 26.4, "LEAP"], ["B", 27.8, "GRIP"], ["C", 28.9, "WINDOW"]]), (11, 30.5, "cold", "PORCH"), (12, 32.8, "cold", "PULL"),
  (13, 35.3, "cold", "BELL", [["A", 35.3, "BELL"], ["B", 36.4, "DRAG"], ["C", 38.3, "FIST"]]), (14, 39.9, "cold", "MOUND"), (15, 41.6, "cold", "MOUND", [["A", 41.6, "MOUND"], ["B", 43.2, "TWO"]]), (16, 45.6, "lamp", "ROOM", [["A", 45.6, "ROOM"], ["B", 47.2, "STAND"]]),
  (17, 49.6, "lamp", "WATER", [["A", 49.6, "WATER"], ["B", 50.7, "SPLIT"]]), (18, 53.1, "lamp", "SPLIT", [["A", 53.1, "SPLIT"], ["B", 54.9, "MUTE"], ["C", 56.8, "BOLT"]]), (19, 58.6, "lampLow", "EARS"), (20, 63.1, "lamp", "BOLT"),
  (21, 69.6, "cold", "STEP", [["A", 69.6, "STEP"], ["B", 71.8, "STEP"], ["C", 73.4, "WEAR"]]), (22, 75.0, "cold", "PRINTS"), (23, 78.95, "lampLow", "ROOM", [["A", 78.95, "ROOM"], ["B", 81.95, "ROOM"]]), (24, 83.65, "cold", "WEAR"), (25, 86.25, "tender", "LAST")]
END = 90.4
F = lambda t: round(round(t * 30) / 30, 4)
lines = json.load(open(HERE + "/lines.json"))["lines"]; L = {}
for i, who, text, tone in lines:
    if not os.path.exists(f"{SRC}/{i}.wav"):
        ws = text.split(); d = EST[i]; q = (d - .2) / len(ws); W = [[w, round(AT[i]+.05+k*q, 3), round(AT[i]+.05+(k+.85)*q, 3)] for k, w in enumerate(ws)]; L[i] = dict(who=who, text=text, at=AT[i], dur=d, voEnd=round(AT[i]+d-.1, 3), voiced=[[AT[i], AT[i]+d-.1]], words=W, estimated=1); print('MISSING', i); continue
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
    if len(s) > 4: d["framings"] = [[n, F(a), F(s[4][k+1][1] if k+1 < len(s[4]) else t1), v] for k, (n, a, v) in enumerate(s[4])]
    sh.append(d)
cues = dict(black=90.0, hatOff=0.35, spadeKnock=5.6, hatPress=9.7, hatFly=15.2, whiteLight=15.6, skullTurn=[17.6, 19.6], bellFar=23.9, handsOpen=[24.05, 25.3], leap=[26.6, 27.6], freeze=[28.1, 28.7], windowPass=[29.2, 30.3], ropeGrab=34.6, bell=[35.45, 36.6, 37.8], drag=[35.65, 38.1], under=[38.7, 39.6], lift=40.6, handUp=43.6, bolt=46.3, water=[49.7, 50.7], muteTry=[55.0, 55.7, 56.3], steps=[59.0, 59.5, 60.0], boltLift=[68.6, 69.3], doorOpen=69.6, sink=71.9, slipOn=[73.4, 74.6], tighten=79.35, runOff=81.95, finger=[83.85, 84.75], handOut=[84.75, 85.95], bellEnd=[88.9, 90.0])
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. Tightened takes in out/legend-dark-river/vo (make-timing.py). Mouth closes at voEnd. A black frame from cues.black.", end=END, shots=sh, cues=cues, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
prev = 0
for i, l in sorted(L.items(), key=lambda z: z[1]["at"]): print(i, l["at"], "->", l["voEnd"], "gap", round(l["at"] - prev, 2), l["who"], l["text"][:30]); prev = l["voEnd"]
