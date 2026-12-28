#!/usr/bin/env python3
# The Soucouyant: timing (1x board clock; posted = 1x / 1.08), from The Demon Lover's. Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-sou/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/soucouyant/vo"; OUT = ROOT + "/out/legend-sou/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L07": [0.5, 0.5], "L08": [0.3, 0.45], "L10": [0.5, 0.2], "L12": [0.2, 0.4], "L15": [0.4], "L17": [0.22, 0.22], "L18": [0.15], "L19": [0.25], "L20": [0.5], "L21": [0.5], "L22": [0.35], "L24": [0.6, 0.6], "L25": [0.4]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("line", line, d) | ("after", line, s))])
S = [
 (1, "MORTAR", "coal", 3.7, .4, [("L01", .1)], [("A", 0), ("B", ("word", "L01", 9, -.1))]),
 (2, "KEYHOLE", "coal", 2.5, .3, [("L02", .3)], [("A", 0), ("B", ("after", "L02", -.35)), ("C", ("after", "L02", .2))]),
 (3, "SLEEPER", "coal", 3.0, .75, [("L03", .3)], [("A", 0), ("B", ("word", "L03", 4, .1))]),
 (4, "SALT", "coal", 3.6, .45, [("L04", .3)], [("A", 0), ("B", ("word", "L04", 4, -.1))]),
 (5, "ALLHEHAD", "coal", 2.9, .7, [("L05", .35)], [("A", 0), ("B", ("word", "L05", 4, .05))]),
 (6, "HISS", "coal", 3.4, .55, [("L06", 1.25)], [("A", 0), ("B", ("word", "L06", 2, -.05))]),
 (7, "TUCKIN", "coal", 5.4, .7, [("L07", .35)], [("A", 0), ("B", ("word", "L07", 4, -.25)), ("C", ("after", "L07", -.75))]),
 (8, "COLLAR", "morning", 4.2, .5, [("L08", .35)], [("A", 0), ("B", ("word", "L08", 2, -.15)), ("C", ("word", "L08", 4, -.1))]),
 (9, "WHATSTHAT", "morning", 3.3, 1.0, [("L09", .45)], [("A", 0), ("B", ("word", "L09", 5, -.2))]),
 (10, "SLEEVES", "morning", 6.4, .6, [("L10", .3)], [("A", 0), ("B", ("word", "L10", 5, -.1)), ("C", ("word", "L10", 9, -.2)), ("D", ("word", "L10", 14, -.05))]),
 (11, "SACK", "dusk", 3.2, .7, [("L11", .35)], [("A", 0), ("B", ("word", "L11", 4, .05))]),
 (12, "RULE", "dusk", 5.6, .7, [("L12", .25)], [("A", 0), ("B", ("word", "L12", 5, -.05)), ("C", ("word", "L12", 11, .05))]),
 (13, "NEXT", "dusk", 2.4, 1.4, [("L13", .25)], [("A", 0), ("B", ("after", "L13", .15))]),
 (14, "DONTLOOK", "dusk", 3.7, 1.35, [("L14", .5)], [("A", 0), ("B", ("after", "L14", .05))]),
 (15, "ONESTEP", "dusk", 4.7, 2.3, [("L15", .25)], [("A", 0), ("B", ("after", "L15", .1)), ("C", ("after", "L15", .95))]),
 (16, "KNELT", "night", 2.7, .7, [("L16", .15)], [("A", 0)]),
 (17, "RUN", "night", 4.3, .9, [("L17", .15), ("L18", .5)], [("A", 0), ("B", ("line", "L18", -.2))]),
 (18, "PLAYING", "night", 3.9, 1.75, [("L19", .3)], [("A", 0), ("B", ("after", "L19", .1))]),
 (19, "CANTSTOP", "night", 3.6, .8, [("L20", .45)], [("A", 0), ("B", ("word", "L20", 1, -.15))]),
 (20, "BUTTON", "night", 2.4, 0, [], [("A", 0), ("B", 1.0)]),
 (21, "COULDRUN", "night", 5.4, 1.3, [("L21", .35)], [("A", 0), ("B", ("word", "L21", 8, -.35)), ("C", ("after", "L21", .3))]),
 (22, "WASME", "night", 4.4, .55, [("L22", 1.15)], [("A", 0), ("B", ("line", "L22", -.15))]),
 (23, "ONE", "night", 3.1, .95, [("L23", 1.0)], [("A", 0), ("B", ("after", "L23", .1))]),
 (24, "ANDYOU", "night", 4.0, .75, [("L24", .4)], [("A", 0), ("B", ("word", "L24", 1, -.1)), ("C", ("word", "L24", 3, -.1)), ("D", ("word", "L24", 5, -.1))]),
 (25, "ABOVE", "low", 4.2, .5, [("L25", .2)], [("A", 0)]),
 (26, "MAMA", "low", 3.9, 1.3, [("L26", 1.35)], [("A", 0), ("B", ("line", "L26", -.2))]),
 (27, "ALLHEADS", "low", 4.4, 2.3, [("L27", .2)], [("A", 0), ("B", ("after", "L27", .25))]),
 (28, "GRAIN", "low", 4.8, .6, [("L28", .7)], [("A", 0), ("B", ("word", "L28", 7, -.1))]),
 (29, "OPEN", "low", 4.2, 1.7, [("L29", .75)], [("A", 0), ("B", ("after", "L29", .25))])]
F = lambda t: round(round(t * 30) / 30, 4)
lines = {l[0]: l for l in json.load(open(HERE + "/lines.json"))["lines"]}
def take(i):   # -> dur, voiced runs, words (all relative to the take's start)
    who, text = lines[i][1], lines[i][2]
    if not os.path.exists(f"{SRC}/{i}.wav"):
        ws, t, W = text.split(), 0.02, []
        for w in ws:
            d = .12 + .04 * len(w.strip(".,!?")); W.append([w, round(t, 3), round(t + d, 3)]); t += d + (.32 if w[-1] in ".?!" else .12 if w[-1] == "," else .02)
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
            orig = (seg[q+1][0] - p1) / 100; G = GAP.get(i, []); g = max(0.0, (G[q] if q < len(G) else min(orig, 0.35)) - 0.13); parts.append(np.zeros((int(g*r), ch))); t += int(g*r)/r
    y = np.concatenate(parts).astype(np.int16); o = wave.open(f"{OUT}/{i}.wav", "wb"); o.setnchannels(ch); o.setsampwidth(2); o.setframerate(r); o.writeframes(y.tobytes()); o.close()
    W = []
    raw = json.load(open(f"{SRC}/{i}.words.json"))
    for word, w0, w1 in raw:
        q = min(range(len(mp)), key=lambda z: 0 if mp[z][0] - .12 <= (w0+w1)/2 <= mp[z][1] + .1 else min(abs((w0+w1)/2 - mp[z][0]), abs((w0+w1)/2 - mp[z][1])))
        p0, p1, n = mp[q]; W.append([word, round(n + min(max(w0, p0), p1 - .1) - p0, 3), round(n + min(max(w1, p0 + .1), p1) - p0, 3)])
    txt = text.split()
    if len(W) == len(txt): W = [[a, w[1], w[2]] for a, w in zip(txt, W)]
    else:
        V = [[n, n + p1 - p0] for p0, p1, n in mp]; tot = sum(b - a for a, b in V); let = sum(len(w) + 1 for w in txt); c = 0; W = []
        def pos(q):
            q *= tot
            for a, b in V:
                if q <= b - a + 1e-9: return a + q
                q -= b - a
            return V[-1][1]
        for w in txt: s0 = pos(c / let + 1e-6); c += len(w) + 1; W.append([w, round(s0, 3), round(pos(c / let), 3)])
    json.dump(W, open(f"{OUT}/{i}.words.json", "w"))
    return round(len(y)/r, 3), [[round(n, 3), round(n + p1 - p0, 3)] for p0, p1, n in mp], W, False
L, sh, t0, draft = {}, [], 0.0, []
for s in S:
    n, view, mood, mn, tail, ls = s[:6]; t = t0
    for i, off in ls:
        d, voiced, W, dr = take(i); at = round(t + off, 3); draft += [i] if dr else []
        L[i] = dict(who=lines[i][1], text=lines[i][2], at=at, dur=d, voEnd=round(at + voiced[-1][1], 3), voiced=[[round(at+p, 3), round(at+q, 3)] for p, q in voiced], words=[[w, round(at+p, 3), round(at+q, 3)] for w, p, q in W]); t = L[i]["voEnd"]
    t1 = F(max(t0 + mn, L[tail[1]]["words"][tail[2]][1] + tail[3] if isinstance(tail, tuple) else t + tail if ls else 0)); q = dict(shot=n, t0=F(t0), t1=t1, mood=mood, view=view)
    if len(s) > 6:
        def at_(f):
            if not isinstance(f, tuple): return t0 + f
            if f[0] == "line": return L[f[1]]["at"] + f[2]
            if f[0] == "after": return L[f[1]]["voEnd"] + f[2]
            return L[f[1]]["words"][min(f[2], len(L[f[1]]["words"]) - 1)][1] + f[3]
        st = [F(at_(f)) for _, f in s[6]]; q["framings"] = [[k, st[z], st[z+1] if z + 1 < len(st) else t1] for z, (k, _) in enumerate(s[6])]
    sh.append(q); t0 = t1
END = t0
T0 = {q["shot"]: q["t0"] for q in sh}; T1 = {q["shot"]: q["t1"] for q in sh}; f0 = lambda n, name: next(q[1] for s_ in sh if s_["shot"] == n for q in s_["framings"] if q[0] == name); wd = lambda i, n: L[i]["words"][n][1]; vo = lambda i: L[i]["voEnd"]
# CUES: one list for picture and sound (board seconds). tw = the counting finger, the same three twitches for her (15) and for him (23)
tw = lambda t: [round(t + g, 3) for g in (0, .42, .84)]
cues = dict(fold1=[0.0, 1.5], breath1=f0(1, "B") + .2, stand2=T0[2] + .1, crumble2=[T0[2] + 1.0, f0(2, "B") + .1], suck2=[f0(2, "B"), T1[2] - .12], hover3=T0[3], mark3=[f0(3, "B") + .15, T1[3]], trickle4=[T0[4] + .2, T1[4]], look5=T0[5] + .5,
 hiss6=T0[6] + .3, gasp6=T0[6] + .5, drop6=[f0(6, "B") - .15, T1[6]], stroke7=[f0(7, "C"), T1[7]], gap7=[f0(7, "B"), f0(7, "C")], button8=f0(8, "C") + .55, point9=T0[9] + .5, sleeve9=[f0(9, "B") + .75, f0(9, "B") + 1.1], tug10=[f0(10, "A") + .5, f0(10, "A") + 1.0, f0(10, "B") + .5, f0(10, "C") + .4], arm10=f0(10, "D") + .3,
 cut11=T0[11] + .25, pour11=[T0[11] + .3, T1[11]], step12=[f0(12, "B") + .35, f0(12, "B") + 1.3], breath12=f0(12, "C") + .9, swing13=f0(13, "B") + .15, steps14=[round(f0(14, "B") + .1 + .55 * i, 3) for i in range(3) if f0(14, "B") + .1 + .55 * i < T1[14]], look15=f0(15, "B") + .2, foot15=f0(15, "C"), twitch15=tw(f0(15, "C") + .3),
 kneel16=T0[16] + .45, pick16=T0[16] + 1.0, swing17=T0[17] + .5, dark17=[f0(17, "B") + .6, T1[17]], rise18=f0(18, "B") + .15, back18=f0(18, "B") + .85, pull19=f0(19, "B") + .3, burst20=T0[20] + .55, land20=f0(20, "B") + .1, turn21=f0(21, "B") + .2, close21=[f0(21, "C"), T1[21]],
 kneel22=[T0[22] + .1, T0[22] + .8], take22=T0[22] + .95, reach22=[f0(22, "B") + .3, T1[22]], look23=T0[23] + .3, twitch23=tw(wd("L23", 0) - .42), knees23=f0(23, "B") + .15, down24=[f0(24, "B") + .3, f0(24, "C") + .3, f0(24, "D") + .3], door25=T0[25] + 1.9, step26=[T0[26] + .3, T0[26] + 1.0], stop27=vo("L27"), turn27=[f0(27, "B") + .25, f0(27, "B") + 1.05],
 open28=[T0[28] + .25, T0[28] + .8], close28=f0(28, "B") - .35, hold29=T0[29] + .3, shake29=[f0(29, "B"), T1[29]], black=END)
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-sou/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, black=cues["black"], cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
for q in sh:
    for n, a, b in q["framings"]:
        if b - a > 2.7 or b - a < .5: print("long/short", q["shot"], n, round(b - a, 2))
