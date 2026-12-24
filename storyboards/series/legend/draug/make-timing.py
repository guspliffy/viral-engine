#!/usr/bin/env python3
# Wake the dead timing (1x board clock; posted = 1x / 1.08). Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-draug/vo and timing.json.
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/draug/vo"; OUT = ROOT + "/out/legend-draug/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L03": [.35, .4], "L07": [.5], "L08": [.45, .4], "L12": [.4], "L14": [.4], "L19": [.55, .55], "L23": [.3, .3, .35, .4]}   # seconds of quiet kept per pause
# shot: (shot, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, "text", s) | ("line", line, s) | ("after", line, s))])
S = [
 (1, "ROW", "sea", 2.2, .3, [("L01", .1)]), (2, "CLOSE", "sea", 2.5, .3, [("L02", .1)]), (3, "GROUND", "sea", 1.3, 0, []),
 (4, "TABLE", "home", 4.6, .3, [("L03", .15)], [("A", 0), ("B", ("word", "L03", "help", -.15))]), (5, "WINDOW", "home", 3.6, .35, [("L04", .15)]), (6, "PATH", "night", 3.0, .5, [("L05", .25)]),
 (7, "BACK", "night", 3.2, .6, [("L06", .35)]), (8, "DOOR", "home", 1.4, 0, []), (9, "BACK", "night", 4.2, .7, [("L07", .9)], [("A", 0), ("B", ("word", "L07", "and", -.2))]), (10, "FACE", "sea", 1.7, 0, []),
 (11, "OUT", "sea", 4.0, .45, [("L08", .2)], [("A", 0), ("B", ("word", "L08", "and", -.15))]), (12, "OUT", "sea", 2.6, 0, [("L09", .1)], [("A", 0), ("B", 1.05)]), (13, "LONG", "sea", 4.0, .4, [("L10", .2)]),
 (14, "LOW", "sea", 4.8, .8, [("L11", .15)]), (15, "LONG", "sea", 3.4, 1.05, [("L12", .3)]), (16, "WALL", "sea", 3.3, .35, [("L13", .15)]),
 (17, "ROW", "sea", 6.0, 1.2, [("L14", .1), ("L15", .25)], [("A", 0), ("B", ("word", "L14", "didn't", -.3)), ("C", ("line", "L15", -.1)), ("D", ("after", "L15", .55))]),
 (18, "LONGROW", "sea", 3.6, .8, [("L16", 1.0)], [("A", 0), ("E", ("after", "L16", -.25))]), (19, "WALL", "sea", 4.3, .5, [("L17", .4)], [("A", 0), ("B", 1.0)]), (20, "CHURCH", "sea", 3.6, 0, [], [("A", 0), ("B", 1.35)]),
 (21, "WALL", "won", 3.6, 1.25, [("L18", .5)], [("A", 0), ("B", ("word", "L18", "opened", 0)), ("C", ("after", "L18", .45))]), (22, "WALL", "won", 2.6, .3, [("L19", .1)]), (23, "CHURCH", "won", 2.7, 0, [], [("A", 0), ("B", .8)]),
 (24, "STRAW", "straw", 4.4, .4, [("L20", .15)]), (25, "NIGHTWIN", "straw", 2.2, 0, []), (26, "STRAWM", "morn", 2.8, .35, [("L21", .3)]), (27, "LONGROW", "morn", 4.8, .35, [("L22", .1)]),
 (28, "END", "morn", 4.6, .35, [("L23", .15)], [("A", 0), ("B", ("word", "L23", "there", -.25))]), (29, "END", "morn", 1.7, 0, []), (30, "END", "morn", 2.8, 1.1, [("L24", .15)]), (31, "PIT", "morn", 2.5, 0, [])]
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
            return next((w[1] for w in L[f[1]]["words"] if w[0].lower().replace("’", "'").startswith(f[2])), L[f[1]]["at"] + .5 * L[f[1]]["dur"]) + f[3]
        st = [F(at_(f)) for _, f in s[6]]; q["framings"] = [[k, st[z], st[z+1] if z + 1 < len(st) else t1] for z, (k, _) in enumerate(s[6])]
    if LOCK:
        o = LOCK[n]; room = o["t1"] - t
        if ls and room < min(tail, .2) - .001: sys.exit(f"shot {n}: {ls[-1][0]} ends {t:.2f}, the shot ends {o['t1']:.2f}: read it shorter")
        q = dict(o); t1 = o["t1"]
    sh.append(q); t0 = t1
END = t0
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-draug/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}" for q in sh))
