#!/usr/bin/env python3
# Hoichi timing (1x board clock; posted = 1x / 1.08). Reads the takes in VO (wav + words.json), shortens the pauses INSIDE a take to GAP, writes tightened wavs to
# out/legend-hoichi/vo and timing.json. Re-run after a new take or a new AT / SHOTS: python3 storyboards/series/legend/hoichi/make-timing.py
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/hoichi/vo"; OUT = ROOT + "/out/legend-hoichi/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L06": [0.42], "L12": [0.4], "L14": [0.4], "L16": [0.32, 0.42, 0.28], "L21": [0.42, 0.3, 0.34, 0.45], "L26": [0.42], "L32": [0.55]}   # the pauses over 0.25 s of a take, in order
AT = {"L01": 0.2, "L02": 1.95, "L03": 4.85, "L04": 7.05, "L05": 9.4, "L06": 12.2, "L07": 14.7, "L08": 18.35, "L09": 24.1, "L10": 27.2, "L11": 30.3, "L12": 32.05, "L13": 36.4, "L14": 39.0, "L15": 41.35, "L16": 45.0, "L17": 49.95, "L18": 54.0, "L19": 55.45,
      "L20": 56.7, "L21": 58.75, "L22": 66.3, "L23": 68.2, "L24": 70.1, "L25": 72.5, "L26": 75.75, "L27": 78.2, "L28": 85.0, "L29": 88.2, "L30": 96.0, "L31": 99.4, "L32": 101.8, "L33": 104.1, "L34": 106.0, "L35": 109.1}
#      shot, t0, mood, view, framings [[name, t0]]   (views: tools/svg2d/lib/legend-ho-plan.mjs)
SHOTS = [(1, 0, "night", "SEEN"), (2, 1.95, "night", "FACE"), (3, 4.75, "night", "EMPTY"), (4, 7.0, "night", "BESIDE"), (5, 9.3, "eve", "EVE", [["A", 9.3]]), (6, 12.1, "eve", "EVE", [["B", 12.1]]), (7, 14.65, "grave", "FOG"),
  (8, 18.3, "grave", "HALL", [["A", 18.3], ["A2", 20.35], ["B", 22.2]]), (9, 24.1, "grave", "TUNE", [["A", 24.1]]), (10, 27.0, "grave", "SONG"), (11, 29.9, "grave", "DROWN"), (12, 32.0, "grave", "TUNE", [["A", 32.0], ["B", 34.1]]), (13, 36.4, "grave", "SEEK"),
  (14, 38.95, "grave", "ALONE", [["A", 38.95], ["B", 40.25]]), (15, 41.3, "grave", "HUSH", [["A", 41.3], ["B", 42.0]]), (16, 43.7, "grave", "DRAG"), (17, 45.0, "room", "WRIST", [["A", 45.0], ["B", 47.2]]), (18, 49.9, "eve", "PAINT", [["A", 49.9], ["B", 52.0]]),
  (19, 53.95, "eve", "TICKLE", [["A", 53.95]]), (20, 56.7, "eve", "TICKLE", [["B", 56.7]]), (21, 58.7, "eve", "CALLED", [["A", 58.7], ["A2", 60.3], ["B", 62.0]]), (22, 64.7, "night", "BACK", [["A", 64.7], ["foot", 65.35], ["A2", 65.85], ["B", 66.95]]),
  (23, 67.6, "night", "FAR"), (24, 69.5, "night", "LOOM", [["A", 69.5], ["B", 71.15]]), (25, 72.4, "night", "BOY", [["side", 72.4], ["A", 73.1], ["lips", 74.2], ["A2", 74.65]]), (26, 75.7, "night", "SIDE", [["B", 75.7]]), (27, 78.1, "night", "FACE"), (28, 81.3, "night", "LUTE"),
  (29, 82.75, "night", "BOY", [["B", 82.75]]), (30, 84.75, "morn", "MORN", [["A", 84.75], ["A2", 86.6]]), (31, 88.1, "morn", "MORN", [["B", 88.1], ["B2", 90.4]]), (32, 92.4, "rain", "POUR", [["A", 92.4], ["B", 94.1]]), (33, 95.4, "rain", "AWAKE"),
  (34, 98.4, "grave", "STONE"), (35, 101.3, "grave", "EAR"), (36, 103.8, "rain", "BEG", [["A", 103.8]]), (37, 105.9, "rain", "BEG", [["B", 105.9]]), (38, 108.6, "rain", "TAKEN")]
END = 111.7
F = lambda t: round(round(t * 30) / 30, 4)
L = {}
for i, who, text, tone in json.load(open(HERE + "/lines.json"))["lines"]:
    w = wave.open(f"{SRC}/{i}.wav"); r, ch = w.getframerate(), w.getnchannels(); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, ch); W = json.load(open(f"{SRC}/{i}.words.json"))
    assert len(W) == len(text.split()), (i, W); cut, k = [], 0      # cut = [from, to] seconds taken out of the middle of a pause
    for q in range(len(W) - 1):
        g = W[q + 1][1] - W[q][2]
        if g > 0.25:
            want = GAP.get(i, [])[k] if k < len(GAP.get(i, [])) else g; k += 1
            if g - want > 0.02: m = (W[q][2] + W[q + 1][1]) / 2; cut.append([m - (g - want) / 2, m + (g - want) / 2])
    keep, p = [], 0.0
    for c0, c1 in cut + [[len(a) / r, None]]: keep.append([p, c0]); p = c1
    X = []
    for p0, p1 in keep:
        x = a[int(p0 * r):int(p1 * r)].astype(float); f = int(.005 * r)
        if p0 > 0: x[:f] *= np.linspace(0, 1, f)[:, None]
        if p1 < len(a) / r - .01: x[-f:] *= np.linspace(1, 0, f)[:, None]
        X.append(x)
    y = np.concatenate(X).astype(np.int16); o = wave.open(f"{OUT}/{i}.wav", "wb"); o.setnchannels(ch); o.setsampwidth(2); o.setframerate(r); o.writeframes(y.tobytes()); o.close()
    sh = lambda t: t - sum(c1 - c0 for c0, c1 in cut if c1 <= t + 1e-6)
    L[i] = dict(who=who, text=text, at=AT[i], dur=round(len(y) / r, 3), voEnd=round(AT[i] + sh(W[-1][2]), 3), words=[[t, round(AT[i] + sh(p), 3), round(AT[i] + sh(q), 3)] for (t, p, q) in ([ow, *z[1:]] for ow, z in zip(text.split(), W))])
wd = lambda i, n, e=1: L[i]["words"][n][e]
cues = dict(feel=[0.4, 1.7], slide=[2.4, 4.2], sweat=3.1, earTwitch=wd("L02", 7), look=4.85, swing=wd("L03", 4), earsStop=6.35, jump=6.65, sink=[7.0, 7.9], swallow=8.5, clank=9.35, luteStops=12.15, collar=[12.6, 13.2], bow=[13.4, 14.3],
    tear=[wd("L08", 12), wd("L08", 12) + 0.7], sit=[22.75, 23.7], tune=[24.5, 25.5], lean=[24.6, 26.8], battle=[27.0, 28.6], sinkMan=[29.95, 31.2], headLow=wd("L11", 4), bowWave=[32.1, 33.6], deadHand=[35.1, 35.5], handCloses=[35.8, 36.3], blink=[40.5, 40.75], turnHeads=[42.0, 43.6],
    wipe=[45.2, 46.2], printBack=[46.55, 47.2], smileGoes=[47.5, 49.4], paint=[49.9, 53.9], chest=[52.6, 53.7], brushAt=54.9, tickle=55.2, wave=[56.75, 57.4], cheek=[57.5, 58.5], jumpUp=59.1, dusk=[62.0, 63.2], gateShut=62.4, drop=65.45, lookDown=65.9, ownEar=66.1, brushFalls=66.65,
    samThere=67.9, waterStop=70.9, crab=[71.15, 72.4], seesIt=73.2, mouthOpens=[73.6, 74.2], lipsPart=[74.25, 74.6], handsOver=[74.75, 75.0], headTurn=[75.9, 76.7], foundEars=76.7, handsUp=[78.5, 79.1], earOne=[79.2, 79.7], earOneAway=80.1, earTwo=[80.15, 80.6], earTwoAway=80.95, tearRuns=[79.8, 81.2],
    snap=81.85, dropCreeps=[82.1, 82.75], walkOut=[82.75, 84.75], turnL=88.7, turnR=90.0, turnBack=91.2, handToBandage=91.6, strike=[92.55, 93.15, 93.6], cheekDown=[94.1, 94.5], print=[94.6, 95.2], musicBack=95.7, eyesUp=96.2, headTurn2=[96.4, 97.4],
    kneel=[101.3, 101.75], marksRun=[103.8, 105.8], feelHand=106.2, stroke=[106.7, 107.6], handOff=[107.8, 108.5], gloveIn=[108.7, 109.2], laid=110.45, close=[110.7, 111.5])
rnd = lambda v: [round(z, 3) for z in v] if isinstance(v, list) else round(v, 3)
sh = []
for q, s in enumerate(SHOTS):
    t1 = SHOTS[q+1][1] if q + 1 < len(SHOTS) else END; d = dict(shot=s[0], t0=F(s[1]), t1=F(t1), mood=s[2], view=s[3])
    if len(s) > 4: d["framings"] = [[n, F(a), F(s[4][k+1][1] if k+1 < len(s[4]) else t1)] for k, (n, a) in enumerate(s[4])]
    sh.append(d)
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. Tightened takes in out/legend-hoichi/vo (make-timing.py). Mouth closes at voEnd.", end=END, shots=sh, cues={k: rnd(v) for k, v in cues.items()}, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
prev = 0; S = [(F(s[1]), s[0]) for s in SHOTS]
for i, l in sorted(L.items(), key=lambda z: z[1]["at"]): print(i, l["at"], "->", l["voEnd"], "gap", round(l["at"] - prev, 2), "next cut", next((f"{a} (S{n})" for a, n in S if a > l["at"] + .06), END), l["who"], l["text"][:34]); prev = l["voEnd"]
