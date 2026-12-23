#!/usr/bin/env python3
# Two mouths timing (1x board clock; posted = 1x / 1.08). Reads the takes in VO (HANDOFF vo/), shortens the pauses INSIDE a take to the gaps below,
# writes tightened wavs + words to out/legend-two-mouths/vo and timing.json. Re-run after a new take: python3 make-timing.py
import json, os, re, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/two-mouths/vo"; OUT = ROOT + "/out/legend-two-mouths/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L01": [0.2], "L03": [0.3], "L04": [0.32], "L05": [0.42], "L06": [0.35], "L08": [0.32], "L09": [0.38], "L10": [0.2, 0.42, 0.18], "L14": [0.42], "L16": [0.22], "L17": [0.42], "L20": [0.35], "L21": [0.77, 0.75], "L22": [0.35], "L23": [0.4], "L25": [0.35]}
CHUNK = {"L10": ["Eat,", "dear.", "You're so", "thin."], "L22": ["The mouth couldn't see him.", "But it could hear the money."]}
AT = {"L01": 0.12, "L02": 4.5, "L03": 5.65, "L04": 10.9, "L05": 13.2, "L06": 19.7, "L07": 21.5, "L08": 23.0, "L09": 25.2, "L10": 28.5, "L11": 31.6, "L12": 35.9, "L13": 37.2, "L14": 39.4, "L15": 41.5, "L16": 43.9, "L17": 46.1, "L18": 49.3, "L19": 50.3, "L20": 54.9,
      "L21": 60.1, "L22": 63.3, "L23": 72.7, "L24": 79.6, "L25": 81.4, "L26": 86.2, "L27": 87.4, "L28": 94.4}
# BEATS (whole frames at 30 fps): dinner tune 0.5 s a beat (15 f), grid from 0.0, holds for shots 1-18 and 33-38; march 0.6 s a step (18 f), grid from 59.5, shots 25-29. beat(t) lives in board.mjs.
#      shot, t0, mood, view, framings [[name, t0]]
SHOTS = [(1, 0, "cosy", "BEAM"), (2, 2.5, "cosy", "NOSE", [["A", 2.5], ["B", 3.1]]), (3, 4.0, "cosy", "TOP"), (4, 5.5, "cold", "POST"), (5, 7.8, "cold", "NOSE"), (6, 10.0, "cosy", "NOSE"), (7, 13.0, "cold", "BEAM"), (8, 15.5, "cold", "HATCH"), (9, 17.0, "moon", "DOORS"),
  (10, 19.2, "cosy", "HEARTH", [["A", 19.2], ["B", 21.3]]), (11, 22.7, "cosy", "HEARTH", [["A", 22.7], ["B", 25.0]]), (12, 27.0, "cosy", "NECK"), (13, 28.4, "cosy", "HEARTH", [["A", 28.4], ["B", 29.9]]), (14, 31.4, "cosy", "HEARTH"), (15, 33.6, "cosy", "NECK"), (16, 35.2, "cold", "FACE"), (17, 36.9, "cold", "FACE"),
  (18, 39.1, "cold", "HEARTH", [["A", 39.1], ["B", 41.2]]), (19, 42.6, "moon", "DOORS", [["A", 42.6], ["B", 43.8]]), (20, 45.9, "neigh", "INSIDE"), (21, 49.2, "neigh", "INSIDE", [["A", 49.2], ["B", 51.0]]), (22, 52.4, "embers", "EMPTY"), (23, 54.6, "embers", "BEAM", [["A", 54.6], ["B", 56.2], ["C", 57.3]]), (24, 58.6, "embers", "BEAM"),
  (25, 59.8, "moon", "ROAD", [["A", 59.8], ["B", 61.9]]), (26, 63.1, "moon", "RIM", [["A", 63.1], ["B", 65.2]]), (27, 66.7, "moon", "RIM"), (28, 69.3, "moon", "ROAD"), (29, 70.9, "moon", "CLEARING"), (30, 74.4, "moon", "CLEARING", [["A", 74.4], ["B", 75.5]]), (31, 77.0, "moon", "IN"), (32, 79.0, "moon", "EDGE"),
  (33, 81.2, "morning", "ROW"), (34, 86.0, "morning", "DOORS"), (35, 88.7, "moon", "DOORS"), (36, 90.2, "cosy", "COIN"), (37, 92.2, "cosy", "COIN"), (38, 93.8, "cosy", "BEAM")]
END = 96.6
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
    # words: one chunk of text per voiced run (sentence ends, L22 at its comma, L10 by hand), spread over the run by word length: Whisper's own times were up to 0.7 s late on short lines
    ch_ = CHUNK.get(i) or [c.strip() for c in re.findall(r"[^.?!]+[.?!]+", text)]
    if len(ch_) != len(mp): ch_ = [text] if len(mp) == 1 else sys.exit(f"{i}: {len(ch_)} chunks, {len(mp)} runs")
    W = []
    for c, (p0, p1, n) in zip(ch_, mp):
        ws = c.split(); wt = [len(re.sub(r"[^A-Za-z]", "", w)) + 1.5 for w in ws]; q = n
        for w, k in zip(ws, wt): e = q + (p1 - p0) * k / sum(wt); W.append([w, round(q, 3), round(e, 3)]); q = e
    json.dump(W, open(f"{OUT}/{i}.words.json", "w")); L[i] = dict(who=who, text=text, at=AT[i], dur=round(len(y)/r, 3), voEnd=round(AT[i] + voiced[-1][1], 3), voiced=[[round(AT[i]+p, 3), round(AT[i]+q, 3)] for p, q in voiced], words=[[w, round(AT[i]+p, 3), round(AT[i]+q, 3)] for w, p, q in W])
sh = []
for q, s in enumerate(SHOTS):
    t1 = SHOTS[q+1][1] if q + 1 < len(SHOTS) else END
    d = dict(shot=s[0], t0=F(s[1]), t1=F(t1), mood=s[2], view=s[3])
    if len(s) > 4: d["framings"] = [[n, F(a), F(s[4][k+1][1] if k+1 < len(s[4]) else t1)] for k, (n, a) in enumerate(s[4])]
    sh.append(d)
cues = dict(chew=[0.0, 0.5, 1.0, 1.5, 2.0, 2.5], dropFall=[2.8, 3.3], dropLand=3.3, lick=[[4.0, 4.4], [34.3, 34.7], [72.1, 72.5], [95.3, 95.7]], fishPush=[10.05, 10.6], fishGrip=10.8, fishPull=11.4, breathOut=12.4, scrape=[13.0, 14.0], turn=14.2, pull1=16.2, land=17.5, burnDoor=18.3, doorOpen=[19.25, 19.75],
    knife=[21.5, 35.0], burp=27.4, armFeel=[30.0, 31.2], wipe=[32.1, 33.2], musicCut=35.2, bow=39.6, fan=[41.1, 41.9], doorSlide=[41.6, 42.2], run=[42.6, 44.6], burnHouse=[45.0, 45.8], emptyArms=48.2, sprigTear=51.2, irisSlip=55.9, irisLand=56.7, hairBehind=57.4, rattle=[58.0, 58.6], grab=58.7, tubBoom=59.5, march=[59.5, 71.5],
    branchHand=66.7, boxSlip=68.5, singFar=69.7, boxUp=[70.9, 71.5], bite=71.5, faceTurn=[74.5, 75.2], dive=76.7, burnMarsh=[77.3, 78.9], sell=[82.0, 83.0, 84.0, 85.0], leafFall=[89.2, 90.0], ton=[90.5, 91.0, 91.5], handStop=91.7, tuneBack=92.5, dropLast=93.3, black=96.0)
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. Tightened takes in out/legend-two-mouths/vo (make-timing.py). Mouth closes at voEnd. A black frame from cues.black.", end=END, shots=sh, cues=cues, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
prev = 0
for i, l in sorted(L.items(), key=lambda z: z[1]["at"]): print(i, l["at"], "->", l["voEnd"], "gap", round(l["at"] - prev, 2), l["who"], l["text"][:30]); prev = l["voEnd"]
