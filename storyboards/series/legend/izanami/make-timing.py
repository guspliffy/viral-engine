#!/usr/bin/env python3
# Izanami timing (1x board clock; posted = 1x / 1.08). Reads the takes in VO, shortens the pauses INSIDE a take to GAP, writes tightened wavs + words to
# out/legend-izanami/vo and timing.json. Re-run after a new take or a new AT / SHOTS: python3 storyboards/series/legend/izanami/make-timing.py
import json, os, re, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/izanami/vo"; OUT = ROOT + "/out/legend-izanami/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L02": [0.38], "L03": [0.42], "L05": [0.42], "L06": [0.36], "L07": [0.5], "L08": [0.5, 0.42], "L11": [0.3], "L13": [0.48], "L14": [0.5], "L19": [0.42], "L21": [0.45], "L24": [0.34, 0.55, 0.72]}
CHUNK = {"L22": ["Then fifteen hundred will be born.", "Every day."], "L11": ["Put out the light,", "and we can go."], "L19": ["Now", "look at me."], "L24": ["After that,", "nobody lit just one light at night.", "He did.", "For her."], "L07": ["Almost, my love!", "They may let me go!"]}
AT = {"L01": 0.14, "L02": 1.95, "L03": 6.95, "L04": 10.95, "L05": 12.15, "L06": 13.78, "L07": 17.95, "L08": 24.55, "L09": 28.75, "L10": 35.0, "L11": 37.5, "L12": 41.05, "L13": 42.85, "L14": 47.95, "L15": 51.9, "L16": 58.95, "L17": 63.9, "L18": 68.1, "L19": 70.75,
      "L20": 72.95, "L21": 76.1, "L22": 81.95, "L23": 84.85, "L24": 86.95, "L25": 92.9, "L26": 96.55}
#      shot, t0, mood, view, framings [[name, t0]]   (views: tools/svg2d/lib/legend-iz-plan.mjs)
SHOTS = [(1, 0, "blue", "KISS"), (2, 2.2, "blue", "PALM"), (3, 4.85, "blue", "WAVE"), (4, 6.75, "blue", "SNIFF", [["A", 6.75], ["B", 8.85]]), (5, 10.75, "blue", "RICE"), (6, 13.7, "blue", "BITE", [["A", 13.7], ["B", 15.85]]),
  (7, 17.3, "blue", "BITE", [["A", 17.3], ["B", 18.95]]), (8, 20.4, "blue", "SMILE", [["A", 20.4], ["B", 21.75]]), (9, 23.3, "blue", "SNAP", [["A", 23.3], ["B", 24.95], ["C", 26.8]]), (10, 28.65, "blue", "GLOW"), (11, 30.1, "flame", "SCREAM", [["A", 30.1], ["B", 31.4]]), (12, 32.6, "flame", "GAP"),
  (13, 34.4, "flame", "HALL"), (14, 36.9, "flame", "HANDS", [["A", 36.9], ["B", 38.6]]), (15, 40.3, "flame", "LIPS"), (16, 42.35, "flame", "TURN"), (17, 45.0, "flame", "SHELL"), (18, 47.3, "flame", "STEP", [["A", 47.3], ["B", 48.6]]), (19, 51.3, "flame", "TALL"),
  (20, 53.6, "blue", "HUNT"), (21, 55.9, "blue", "SLOPE"), (22, 58.3, "blue", "GRAPES"), (23, 61.1, "day", "OUT"), (24, 63.2, "blue", "DOWN"), (25, 65.6, "day", "ROCK"), (26, 67.7, "day", "FACEGAP"), (27, 70.2, "day", "OPENHAND"), (28, 72.5, "day", "PUSH", [["A", 72.5], ["B", 74.1]]),
  (29, 75.9, "day", "SHUT", [["A", 75.9], ["B", 78.1]]), (30, 79.8, "valley", "VALLEY"), (31, 81.7, "valley", "SHOUT", [["A", 81.7], ["B", 83.2]]), (32, 84.55, "valley", "HILL"), (33, 86.75, "home", "TEETH", [["A", 86.75], ["B", 89.0], ["C", 90.6]]), (34, 92.3, "hflame", "OFFER"), (35, 94.4, "hflame", "COMES"), (36, 96.1, "home", "KISS")]
END = 98.8
F = lambda t: round(round(t * 30) / 30, 4)
lines = json.load(open(HERE + "/lines.json"))["lines"]; L = {}
for i, who, text, tone in lines:
    w = wave.open(f"{SRC}/{i}.wav"); r, ch = w.getframerate(), w.getnchannels(); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, ch)
    h = r // 100; m = a.astype(float).mean(1); e = np.sqrt((m[:len(m)//h*h].reshape(-1, h) ** 2).mean(1)); v = e > 0.05 * e.max(); seg, s = [], None
    for k in range(len(v)):
        if v[k] and s is None: s = k
        if s is not None and not v[k] and not v[k:k+(14 if i == "L22" else 20)].any(): seg.append([s, k]); s = None
    if s is not None: seg.append([s, len(v)])
    seg = [q for q in seg if q[1] - q[0] >= 5]
    parts, mp, t = [], [], 0.0
    for q, (p0, p1) in enumerate(seg):
        c0 = max(0, p0 - 4) if q else max(0, p0 - 2); c1 = min(len(v), p1 + 9) if q < len(seg) - 1 else min(len(v), p1 + 24)
        x = a[c0*h:c1*h].astype(float); f = min(len(x), int(.006*r)); x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]
        mp.append((p0/100, p1/100, t + (p0 - c0)/100)); parts.append(x); t += len(x)/r
        if q < len(seg) - 1:
            g = max(0.0, (GAP.get(i, []) + [0.35]*9)[q] - 0.13); parts.append(np.zeros((int(g*r), ch))); t += int(g*r)/r
    y = np.concatenate(parts).astype(np.int16); o = wave.open(f"{OUT}/{i}.wav", "wb"); o.setnchannels(ch); o.setsampwidth(2); o.setframerate(r); o.writeframes(y.tobytes()); o.close()
    voiced = [[round(n, 3), round(n + p1 - p0, 3)] for p0, p1, n in mp]
    ch_ = CHUNK.get(i) or [c.strip() for c in re.findall(r"[^.?!]+[.?!]+", text)]
    if len(ch_) != len(mp):
        print(f"  {i}: {len(ch_)} chunks, {len(mp)} runs {voiced}"); ch_ = [text]; mp = [(mp[0][0], mp[-1][1], mp[0][2])]; span = voiced[-1][1] - voiced[0][0]; mp = [(0, span, voiced[0][0])]
    W = []
    for c, (p0, p1, n) in zip(ch_, mp):
        ws = c.split(); wt = [len(re.sub(r"[^A-Za-z]", "", w)) + 1.5 for w in ws]; q = n
        for w, k in zip(ws, wt): e = q + (p1 - p0) * k / sum(wt); W.append([w, round(q, 3), round(e, 3)]); q = e
    L[i] = dict(who=who, text=text, at=AT[i], dur=round(len(y)/r, 3), voEnd=round(AT[i] + voiced[-1][1], 3), voiced=[[round(AT[i]+p, 3), round(AT[i]+q, 3)] for p, q in voiced], words=[[w, round(AT[i]+p, 3), round(AT[i]+q, 3)] for w, p, q in W])
sh = []
for q, s in enumerate(SHOTS):
    t1 = SHOTS[q+1][1] if q + 1 < len(SHOTS) else END
    d = dict(shot=s[0], t0=F(s[1]), t1=F(t1), mood=s[2], view=s[3])
    if len(s) > 4: d["framings"] = [[n, F(a), F(s[4][k+1][1] if k+1 < len(s[4]) else t1)] for k, (n, a) in enumerate(s[4])]
    sh.append(d)
cues = dict(nailLift=0.4, nailStroke=[0.4, 1.6], nailsClose=[2.6, 4.6], wave=[5.05, 6.4], sniff=[6.8, 8.8], riceLaid=11.5, fold=[11.9, 13.4], crawl=[13.7, 17.3], musicCut1=17.3, riceFall=21.35, pull=21.9, knuckles=[22.2, 22.5, 22.85], comb=23.7, snap=24.35, hagJaw=[26.9, 28.4], breath1=[28.7, 29.7], flameOn=29.93, scream=[30.15, 31.4],
    eyesOpen=[31.45, 31.65, 31.82, 31.97, 32.1, 32.22, 32.34], squeeze=[32.6, 33.6], fingersEdge=33.5, nod=34.6, rise=36.9, handsMeet=38.1, flameUp=[40.4, 41.0], roundHer=[42.35, 44.0], shake=[43.0, 44.2], shellIn=[45.0, 46.0], snakeEye=46.4, step=47.75, eyesDown=48.7, eyesUp=[49.6, 50.3], smileOut=50.6, stand=[51.3, 52.4], snakesRise=[51.9, 53.0],
    flameDies=53.65, pour=53.9, hairGrab=57.3, vineTear=58.1, swell=[58.4, 58.9], bite=60.15, pile=60.4, fallOut=61.2, strike=62.0, birds=62.4, stepsHer=[63.3, 63.95, 64.6, 65.25], kick=66.3, grind=[66.4, 78.05], handOut=[70.3, 71.2], palmOpen=71.4, lookDown=73.95, shoulder=74.3, handBack=[74.7, 75.8], shut=78.05, blueRun=[78.1, 79.7],
    wave1=[79.95, 81.6], newLights=[83.25, 84.5], roll=[84.6, 86.3], houseStop=86.3, snap2=89.35, breath2=[90.75, 91.6], breathBehind=91.45, flame2=92.2, eyesShut=92.6, holdOut=[92.7, 93.6], handComes=[94.5, 95.5], handLaid=95.5, pinch=95.95, lift=[96.2, 96.9], leanIn=[96.9, 98.0], black=98.2)
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. Tightened takes in out/legend-izanami/vo (make-timing.py). Mouth closes at voEnd. A black frame from cues.black.", end=END, shots=sh, cues=cues, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
prev = 0
S = [(F(s[1]), s[0]) for s in SHOTS]
for i, l in sorted(L.items(), key=lambda z: z[1]["at"]): print(i, l["at"], "->", l["voEnd"], "gap", round(l["at"] - prev, 2), "next cut", next((f"{a} (S{n})" for a, n in S if a > l["at"]), END), l["who"], l["text"][:34]); prev = l["voEnd"]
