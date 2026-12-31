#!/usr/bin/env python3
# Don't take the cross: timing (1x board clock; posted = 1x / 1.08). Takes stay whole (VOICES.md: never trim the start), only a 10 ms fade-in; words from CLIP/vo.
# python3 storyboards/series/legend/santa-compana/make-timing.py  -> timing.json + out/legend-santa-compana/vo/*.wav
import json, os, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../.."); OUT = ROOT + "/out/legend-santa-compana/vo"; os.makedirs(OUT, exist_ok=True)
SRC = "/mnt/project-files/videos/folklore-legend/santa-compana/vo"
AT = {"L01": 0.15, "L02": 3.0, "L03": 6.0, "L04": 8.35, "L05": 10.3, "L06": 13.85, "L07": 16.95, "L08": 21.5, "L09": 23.95, "L10": 28.35, "L11": 31.0, "L12": 33.6, "L13": 35.75, "L14": 42.0, "L15": 44.1, "L16": 46.35, "L17": 50.15, "L18": 52.45,
      "L19": 61.35, "L20": 64.45, "L21": 67.95, "L22": 75.4, "L23": 78.95, "L24": 83.7, "L25": 85.35, "L26": 91.85}
#      shot, t0, mood [a, b, u], view, framings
SHOTS = [(1, 0, "night", "FRONT"), (2, 2.95, "night", "EAR"), (3, 5.9, "night", "SIDE"), (4, 8.1, "night", "SNIFF"), (5, 10.1, "evening", "EVENING"), (6, 13.7, "evening", "EVENING"),
  (7, 16.8, "morning", "TABLE", [["A", 16.8], ["B", 18.3], ["C", 19.9]]), (8, 21.3, "morning", "SOUPB"), (9, 23.8, "night", "WALK", [["A", 23.8], ["B", 26.2]]), (10, 28.2, "rain", "FIELD", [["A", 28.2], ["B", 29.6]]),
  (11, 30.9, "candle", "BED"), (12, 33.5, "candle", "PULL"), (13, 35.6, "candle", "WINDOW"), (14, 38.8, "candle", "POUR"), (15, 41.2, "candle", "GLASSAIR"), (16, 44.0, "candle", "EYES"), (17, 46.25, "morning", "TABLE", [["A", 46.25], ["B", 47.55]]),
  (18, 48.55, "night", "CIRCLE", [["A", 48.55], ["B", 50.25]]), (19, 51.55, "night", "SHOULDER"), (20, 53.75, "night", "GRAB"), (21, 56.35, "night", "GRAB", [["A", 56.35], ["B", 57.65], ["C", 58.5], ["D", 59.35]]), (22, 60.45, "dawn", "DAWN", [["A", 60.45], ["B", 62.6]]),
  (23, 63.95, "dawn", "HUG", [["A", 63.95], ["B", 66.25]]), (24, 67.75, "gold", "TABLE", [["A", 67.75], ["B", 69.55], ["C", 71.05]]), (25, 72.65, "gold", "SOUPI"), (26, 75.25, "gold", "ARM"), (27, 78.8, "candle", "DOOR"),
  (28, 82.4, "night", "FRONT"), (29, 85.2, "night", "FRONT"), (30, 91.6, "night", "FRONT", [["A", 91.6], ["B", 93.55], ["C", 95.3]])]
END = 97.4
cues = dict(stopAll=0.35, tilt=[0.4, 0.95], push=[1.2, 1.7], suck1=1.9, bend=[2.95, 3.75], suck2=[3.75, 4.95], dropSwell=4.55, dropLand=5.15, crossStop=6.8, sniff=[8.2, 9.9], dropOnLine=9.55, feetStep=11.2, reach=12.6, takes=13.35, manWakes=[13.7, 14.7], manRuns=15.2, heSleeps=[13.9, 15.4], clothRise=[15.1, 16.7],
    waxOff=[18.6, 19.5], line11=[20.35, 20.75], lids=22.4, sink=[22.75, 23.6], look=26.6, slide=[28.7, 29.4], stamp=[30.05, 30.5], earth=31.9, smile=[31.7, 32.8], blanket=33.8, fingers=[34.9, 35.4], faces=[35.7, 36.2, 36.55, 36.85, 37.05, 37.25, 37.5], full=37.7, bend13=[37.8, 38.8], burst=38.85, standUp=[39.0, 40.0], close=40.9, clothArrives=41.05,
    handFlat=41.4, slideDown=[41.7, 43.0], eyesFoot=42.5, eyesHim=43.3, eyesCross=[44.6, 45.4], decide=45.5, spoon=[46.4, 47.3], grip=47.8, circle=[48.55, 50.1], stamp18=50.4, flames=[50.6, 50.85, 51.1, 51.3], hold=51.55, handUp=[52.0, 53.3], overLine=[54.1, 55.0], grab=55.35, hisOpen=55.65, turnAll=56.4, clothArm=[56.5, 56.9], scream=[56.5, 59.9], gaps=[57.65, 58.5, 59.35],
    rooster=60.5, sinkAway=[60.55, 61.9], mist=[61.9, 63.2], emptyHand=62.9, sitUp=[63.95, 64.5], fly=66.35, fallOver=66.9, flourStep=[69.8, 70.8], tableSink=[71.05, 71.7], lids25=73.35, sink25=[73.7, 74.55], hisLaughStops=74.75, armUp=[75.3, 76.3], cuffTurns=76.75, drain=[76.8, 78.2], chalkLeft=78.8, sill=80.6, looksBack=[80.6, 81.5], gone=82.2,
    handIn=[82.9, 84.1], swaps=[85.6, 86.7, 87.75, 88.75, 89.75, 90.65], ages=[0, 0, 0, 1, 2, 3], snow29=[87.2, 88.4], leaves29=[86.2, 87.2], handOver=[93.7, 94.4], thumb=94.8, eyesOpen=[95.35, 95.9], allTurn=96.2, black=97.0)
F = lambda t: round(round(t * 30) / 30, 4)
L = {}
for i, who, text, tone in json.load(open(HERE + "/lines.json"))["lines"]:
    w = wave.open(f"{SRC}/{i}.wav"); r, ch = w.getframerate(), w.getnchannels(); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, ch).astype(float)
    f = int(.01 * r); a[:f] *= np.linspace(0, 1, f)[:, None]
    o = wave.open(f"{OUT}/{i}.wav", "wb"); o.setnchannels(ch); o.setsampwidth(2); o.setframerate(r); o.writeframes(a.astype(np.int16).tobytes()); o.close()
    W = json.load(open(f"{HERE}/vo/{i}.words.json")); t = AT[i]
    L[i] = dict(who=who, text=text, at=t, dur=round(len(a) / r, 3), voEnd=round(t + W[-1][2], 3), words=[[q[0], round(t + q[1], 3), round(t + q[2], 3)] for q in W])
sh = []
for q, s in enumerate(SHOTS):
    t1 = SHOTS[q + 1][1] if q + 1 < len(SHOTS) else END
    d = dict(shot=s[0], t0=F(s[1]), t1=F(t1), mood=s[2], view=s[3])
    if len(s) > 4: d["framings"] = [[n, F(a), F(s[4][k + 1][1] if k + 1 < len(s[4]) else t1)] for k, (n, a) in enumerate(s[4])]
    sh.append(d)
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. Voices in out/legend-santa-compana/vo (make-timing.py). Mouth closes at voEnd. Black from cues.black.", end=END, shots=sh, cues=cues, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
prev = 0
for i, l in L.items():
    s = [x for x in sh if x["t0"] <= l["at"] + 1e-6][-1]; print(i, l["at"], "->", l["voEnd"], "gap", round(l["at"] - prev, 2), f"S{s['shot']} ends {s['t1']}", "" if l["voEnd"] <= s["t1"] else "OVER", l["text"][:36]); prev = l["voEnd"]
