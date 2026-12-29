#!/usr/bin/env python3
# The Sin-Eater: timing (1x board clock; posted = 1x / 1.08). Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-sin/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/sin-eater/vo"; OUT = ROOT + "/out/legend-sin/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L02": [0.18, 0.3], "L04": [0.2, 0.25], "L06": [0.42], "L07": [0.2], "L08": [0.15, 0.5], "L09": [0.25], "L10": [0.18, 0.38], "L11": [0.2, 0.4], "L13": [0.25], "L14": [0.25], "L15": [0.15, 0.35], "L17": [0.38], "L18": [0.2, 0.15], "L19": [0.38], "L20": [0.45], "L21": [0.5], "L22": [0.45], "L23": [0.15, 0.3], "L24": [0.15, 0.3], "L25": [0.2, 0.35], "L27": [0.15]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("line", line, d) | ("after", line, s))])
S = [
 (1, "BITE", "snow", 2.9, .35, [("L01", .1)], [("A", 0), ("B", ("word", "L01", 5, -.06))]),
 (2, "SWALLOW", "snow", 1.3, 0, [], [("A", 0)]),
 (3, "HOME", "snow", 2.0, .4, [("L02", -.3)], [("A", 0)]),
 (4, "REACH", "snow", 3.6, .35, [("L03", .35), ("L04", .4)], [("A", 0), ("B", ("line", "L04", -.22)), ("C", ("word", "L04", 4, -.1))]),
 (5, "HANDS", "snow", 3.3, 1.0, [("L05", .4)], [("A", 0), ("B", ("word", "L05", 5, -.05))]),
 (6, "BLACK", "snow", 5.0, .55, [("L06", .75)], [("A", 0), ("B", ("word", "L06", 3, -.1)), ("C", ("word", "L06", 6, -.1))]),
 (7, "DOG", "fire1", 4.0, 1.3, [("L07", .85)], [("A", 0), ("B", ("after", "L07", .08))]),
 (8, "TOM", "fire1", 5.0, .8, [("L08", .45), ("L09", .75)], [("A", 0), ("B", ("after", "L08", .06)), ("C", ("after", "L09", .1))]),
 (9, "SIXPENCE", "fire1", 5.0, .7, [("L10", .2)], [("A", 0), ("B", ("word", "L10", 3, -.1)), ("C", ("word", "L10", 8, -.12))]),
 (10, "SING", "fire2", 5.6, 1.1, [("L11", 2.35)], [("A", 0), ("B", ("line", "L11", -.15)), ("C", ("after", "L11", .1))]),
 (11, "EAR", "fire2", 6.2, .7, [("L12", 1.9), ("L13", 1.15)], [("A", 0), ("B", ("line", "L13", -.3))]),
 (12, "SPLIT", "fire2", 5.4, .6, [("L14", .35), ("L15", .5)], [("A", 0), ("B", ("line", "L15", -.22))]),
 (13, "CRUST", "fire3", 5.0, .75, [("L16", .2), ("L17", .3)], [("A", 0), ("B", ("line", "L17", -.15)), ("C", ("word", "L17", 4, -.18))]),
 (14, "STICKS", "storm", 6.4, .5, [("L18", .25), ("L19", .75)], [("A", 0), ("B", ("line", "L19", -.55)), ("C", ("word", "L19", 5, -.05)), ("D", ("word", "L19", 9, -.12))]),
 (15, "DOOR", "storm", 3.7, 0, [], [("A", 0), ("B", 1.2)]),
 (16, "NIGHT", "night", 4.9, 0, [], [("A", 0), ("B", 2.55)]),
 (17, "GLASS", "night", 6.4, .7, [("L20", .35), ("L21", .75)], [("A", 0), ("B", ("line", "L21", -.45))]),
 (18, "BRAMBLE", "night", 3.8, 1.35, [("L22", .5)], [("A", 0), ("B", ("after", "L22", .1))]),
 (19, "BOLT", "pre", 4.7, 0, [], [("A", 0), ("B", 1.7), ("C", 3.35)]),
 (20, "KNEES", "pre", 4.8, 1.0, [("L23", .75)], [("A", 0), ("B", ("word", "L23", 3, -.1)), ("C", ("after", "L23", -.12))]),
 (21, "PUSH", "pre", 6.4, 1.15, [("L24", .3), ("L25", .55)], [("A", 0), ("B", ("line", "L25", -.4)), ("C", ("after", "L25", .08))]),
 (22, "SWALLOW", "pre", 2.4, 0, [], [("A", 0)]),
 (23, "WHOLE", "sun", 6.6, 1.5, [("L26", .7), ("L27", .8)], [("A", 0), ("B", ("line", "L27", -.35)), ("C", ("after", "L27", .15))]),
 (24, "WHATSONG", "sun", 2.5, .85, [("L28", .7)], [("A", 0)]),
 (25, "LAST", "sun", 6.2, 1.5, [("L29", 2.6)], [("A", 0), ("B", 1.9)])]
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
# CUES: one list for picture and sound (board seconds)
fr = f0; A = lambda n: T0[n]
def notes(t, d=.36): return [round(t + d * i + (.16 if i == 4 else 0), 3) for i in range(5)]   # the five notes: four even, the fifth a little late
cues = dict(tear1=[.03, 1.05], chew1=fr(1, "B") + .1, gulp2=A(2) + .16, green2=A(2) + .5, turn3=A(3), reach4=A(4) + .15, grab4=fr(4, "B") + .1, clap5=A(5) + .12, red5=fr(5, "B") + .1, step5=A(5) + .9,
 break6=[A(6) + .15, A(6) + .5], push6=[fr(6, "B") + .25, fr(6, "B") + 1.2], bite7=A(7) + .1, collar7=fr(7, "B") + .2, white8=fr(8, "B") + .1, slide8=L["L09"]["at"] + .1, bite8=fr(8, "C") + .2, coin9=[A(9) + .1, A(9) + .55], grab9=A(9) + .75, scar9=fr(9, "B") + .2, see9=fr(9, "C") + .3,
 hum10=notes(A(10) + .3), stop10=fr(10, "C") + .15, stroke11=[A(11) + .3, A(11) + 1.7], twist11=L["L12"]["voEnd"] + .12, beam11=fr(11, "B"), tearoff12=A(12) + .1, split12=[A(12) + .15, A(12) + .9], hits13=[A(13) + .45, A(13) + .95], crust13=fr(13, "B") + .35, fist13=fr(13, "C") + .2,
 shove14=A(14) + .1, air14=fr(14, "B"), strike14=[fr(14, "C") + .12, fr(14, "C") + .85], out14=fr(14, "D") + .2, slam15=A(15) + .22, bolt15=A(15) + .7, eye15=fr(15, "B") + .45, hum16=notes(A(16) + .35), silent16=[fr(16, "B") - .1, T1[16]], breath17=[A(17) + .1, fr(17, "B") + .3], grey17=fr(17, "B") + .4, collar18=fr(18, "B") + .1,
 climb19=[A(19) + .3, A(19) + 1.1], bolt19=[round(fr(19, "B") + .2 + .4 * i, 3) for i in range(4)], twitch19=[fr(19, "C") + .25, fr(19, "C") + .7], fall20=A(20) + .4, clamp20=fr(20, "C") + .1, crust21=[A(21) + .2, fr(21, "B")], fist21=fr(21, "B") + .15, feed21=fr(21, "C") + .35, tear22=A(22) + .3, gulp22=A(22) + 1.1, green22=A(22) + 1.45,
 sun23=A(23), lock23=[round(fr(23, "B") + .25 + .28 * i, 3) for i in range(5)], wake23=fr(23, "C") + .15, table23=fr(23, "C") + .8, eyes24=A(24) + .25, hum25=notes(A(25) + .25, .4), tear25=A(25) + .7, lift25=fr(25, "B") + .5, veins25=[fr(25, "B"), T1[25]], close25=T1[25] - 1.25, last25=T1[25])
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-sin/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
