#!/usr/bin/env python3
# Come tomorrow timing (1x board clock; posted = 1x / 1.08). Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-nale-ba/vo and timing.json.
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/nale-ba/vo-fixed"; OUT = ROOT + "/out/legend-nale-ba/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L13": [.35, 1.15, .5, .4], "L23": [.65], "L10": [.4, .4, .5], "L06": [.45]}   # seconds of quiet kept per pause; L13: she waits for the boy's answer
# shot: (view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, "start" | ("word", line, n) | ("after", line, s) | seconds)])
S = [
 (1, "CUT", "night", 2.6, .3, [("L01", .1)]), (2, "WORDS", "night", 2.5, .3, [("L02", .1)]), (3, "EAR", "night", 3.0, .15, [("L03", .35)]), (4, "KIDS", "night", 1.9, .1, [("L04", .1)]),
 (5, "EAR", "night", 2.6, .4, [("L05", .15)]), (6, "FRONT", "night", 3.8, .45, [("L06", .1)]), (7, "LANE", "night", 5.0, .35, [("L07", .15), ("L08", .2)]), (8, "SPLIT", "night", 2.4, .5, [("L09", .15)]),
 (9, "ROOM", "night", 1.8, 0, [], [("A", 0), ("B", 0.95)]), (10, "EVE", "gold", 4.8, .3, [("L10", .15)]), (11, "BED", "gold", 4.5, .4, [("L11", .15)]), (12, "LANE", "gold", 2.4, .3, [("L12", .1)], [("A", 0), ("B", 1.15)]),
 (13, "TIE", "night", 5.0, .5, [("L13", .3)], [("A", 0), ("B", ("word", "L13", 7, -.9))]), (14, "CUT", "night", 3.6, .3, [("L14", .15)]), (15, "BAR", "night", 2.0, .15, [("L15", .1)]), (16, "ROOM", "night", 1.5, .35, [("L16", .15)]),
 (17, "DRAG", "night", 4.0, 0, []), (18, "MARKS", "moon", 3.3, .3, [("L17", .15)]), (19, "DUSK", "dusk", 3.0, .3, [("L18", .3)]), (20, "WORDS", "rain", 2.8, .6, [("L19", .45)]),
 (21, "ROOM", "rain", 3.4, .15, [("L20", .3)]), (22, "BRACE", "rain", 4.8, 3.0, [("L21", .1)]), (23, "BRACE", "rain", 2.6, 0, [], [("A", 0), ("B", 1.35)]), (24, "EYES", "rain", 2.6, .9, [("L22", .3)]),
 (25, "BRACE", "rain", 4.0, .6, [("L23", .15)], [("A", 0), ("B", ("after", "L23", -.7))]), (26, "HUG", "warm", 2.0, .5, [("L24", .5)]), (27, "HUG", "warm", 4.4, .7, [("L25", 1.35)]), (28, "WORDS", "cold", 3.8, .15, [("L26", .9)])]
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
    for word, w0, w1 in json.load(open(f"{SRC}/{i}.words.json")):
        q = min(range(len(mp)), key=lambda z: 0 if mp[z][0] - .12 <= (w0+w1)/2 <= mp[z][1] + .1 else min(abs((w0+w1)/2 - mp[z][0]), abs((w0+w1)/2 - mp[z][1])))
        p0, p1, n = mp[q]; W.append([word, round(n + min(max(w0, p0), p1 - .1) - p0, 3), round(n + min(max(w1, p0 + .1), p1) - p0, 3)])
    W = [x for x in W if x[0].strip(" -.")]
    for a, b in zip(W, W[1:]): a[2] = round(min(a[2], max(b[1], a[1] + .06)), 3)
    json.dump(W, open(f"{OUT}/{i}.words.json", "w"))
    return round(len(y)/r, 3), [[round(n, 3), round(n + p1 - p0, 3)] for p0, p1, n in mp], W, False
L, sh, t0, draft = {}, [], 0.0, []
# LOCK=<timing.json>: a new voice for some lines, the cut stays (version 2, the narrator): shot times and framings come from that file, a line that no longer fits is an error
LOCK = {q["shot"]: q for q in json.load(open(os.environ["LOCK"]))["shots"]} if os.environ.get("LOCK") else {}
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
    if LOCK:
        o = LOCK[n]; room = o["t1"] - t
        if ls and room < min(tail, .2) - .001: sys.exit(f"shot {n}: {ls[-1][0]} ends {t:.2f}, the shot ends {o['t1']:.2f}: read it shorter")
        q = dict(o); t1 = o["t1"]
    sh.append(q); t0 = t1
END = t0
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-nale-ba/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}" for q in sh))
