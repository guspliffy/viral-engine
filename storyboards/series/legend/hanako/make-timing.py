#!/usr/bin/env python3
# Hanako-san: timing (1x board clock; posted = 1x / 1.08), from Hachishakusama's. Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-hn/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/hanako/vo"; OUT = ROOT + "/out/legend-hn/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L09": [.5, .28], "L10": [.55, .5], "L11": [.4], "L12": [.4, .22, .25, .45], "L13": [.45], "L15": [.5], "L16": [.45], "L20": [.35], "L24": [1.0]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("line", line, d) | ("after", line, s) | ("end", line, n, d))])
S = [
 (4, "HOPS", "gold", 2.7, .35, [("L04", .95)], [("A", 0), ("B", ("line", "L04", -.05))]),
 (5, "BLURTS", "gold", 1.6, .4, [("L05", .2)], [("A", 0)]),
 (6, "HIDING", "gold", 3.8, 1.0, [("L06", 1.0)], [("A", 0), ("B", .95), ("C", ("after", "L06", -.35))]),
 (7, "ANDYOU", "teal", 2.6, .8, [("L07", .45)], [("A", 0), ("B", ("word", "L07", 2, .1))]),
 (8, "KEY", "teal", 5.6, .4, [("L08", .35), ("L09", .5)], [("A", 0), ("B", ("line", "L09", -.3)), ("C", ("word", "L09", 4, -.05)), ("D", ("word", "L09", 8, -.1))]),
 (9, "CLOCK", "teal", 5.6, .7, [("L10", .15)], [("A", 0), ("B", ("word", "L10", 4, .0)), ("C", ("word", "L10", 8, -.1)), ("D", ("word", "L10", 12, -.08)), ("E", ("word", "L10", 15, .7))]),
 (10, "QUIET", "teal", 4.4, .8, [("L11", .55)], [("A", 0), ("B", ("word", "L11", 2, -.25)), ("C", ("word", "L11", 5, -.05))]),
 (11, "FORGOT", "teal", 8.0, .55, [("L12", .3)], [("A", 0), ("B", ("word", "L12", 5, -.1)), ("C", ("word", "L12", 13, -.1)), ("D", ("word", "L12", 17, -.08))]),
 (12, "ZIP", "teal", 3.6, 1.0, [("L13", .2)], [("A", 0), ("B", ("word", "L13", 4, .1))]),
 (13, "SILENCE", "dark", 4.6, 0, [], [("A", 0), ("B", 1.9), ("C", 3.1)]),
 (14, "NOBREATH", "dark", 5.2, 1.7, [("L14", .5)], [("A", 0), ("B", ("word", "L14", 4, .0)), ("C", ("after", "L14", .75))]),
 (15, "WALL", "dark", 4.6, .9, [("L15", .7)], [("A", 0), ("B", ("after", "L15", -.45))]),
 (16, "YES", "dark", 7.0, 1.0, [("L16", .4), ("L17", 1.6)], [("A", 0), ("B", ("after", "L16", .15)), ("C", ("line", "L17", .15))]),
 (17, "FINGER", "dark", 6.0, 0, [], [("A", 0), ("B", 1.2), ("C", 4.0)]),
 (18, "TUNE", "tune", 4.6, .45, [("L18", 1.5)], [("A", 0), ("B", .8), ("C", ("word", "L18", 2, .0))]),
 (19, "TOWN", "town", 5.4, .4, [("L19", .15)], [("A", 0), ("B", ("word", "L19", 3, .1)), ("C", ("word", "L19", 10, -.15))]),
 (20, "HOME", "tune", 4.2, .75, [("L20", .3)], [("A", 0), ("B", ("word", "L20", 4, -.08))]),
 (21, "RUN", "tune", 3.6, 2.0, [("L21", .75)], [("A", 0), ("B", ("after", "L21", .05)), ("C", ("after", "L21", .95))]),
 (22, "EVERYBODY", "tune", 4.0, 1.0, [("L22", 1.9)], [("A", 0), ("B", 1.3)]),
 (23, "THRESHOLD", "tune", 5.0, .75, [("L23", .4)], [("A", 0), ("B", ("word", "L23", 3, .0)), ("C", ("word", "L23", 7, .15))]),
 (24, "FOUR", "road", 0, .5, [("L24", .5)], [("A", 0), ("B", ("word", "L24", 3, .1))]),
 (25, "YOURHOUSE", "road", 0, .75, [("L25", .7)], [("A", 0), ("B", .6)])]
# THE OPENING (1 Jan 2027, Jonny: the first 5 to 6 s lose the most viewers): shots 1 to 3 come from opening.json (one of open/*.json); they last OPEN_END together, as long as the first version, so everything after it stays where it was
OP = json.load(open(HERE + "/opening.json")); OPEN_END = OP.get("end", 6.2); TUP = lambda f: tuple(f) if isinstance(f, list) else f
if OP.get("ending") == "fast":   # 1 Jan: no silent holds between "Hanako." and the last line
    GAP["L24"] = [.45]; R = {23: dict(mn=3.95), 24: dict(tail=.25, at=.2), 25: dict(tail=.45, at=.5)}
    S = [(r[0], r[1], r[2], R[r[0]].get("mn", r[3]), R[r[0]].get("tail", r[4]), [(l, R[r[0]].get("at", v)) for l, v in r[5]], [(k, .4 if (r[0], k) == (25, "B") else v) for k, v in r[6]]) if r[0] in R else r for r in S]
S = [(q["n"], q["view"], "gold", q.get("min", 0), q.get("tail", 0), [tuple(v) for v in q["lines"]], [(f[0], TUP(f[1])) for f in q["framings"]]) for q in OP["shots"]] + S; VIEWS = {q["n"]: {f[0]: f[2] for f in q["framings"] if len(f) > 2} for q in OP["shots"]}   # no views ("first") = the pictures of the first version, scene-a
F = lambda t: round(round(t * 30) / 30, 4)
lines = {**{l[0]: l for l in json.load(open(HERE + "/lines.json"))["lines"]}, **{l[0]: l for l in OP["lines"]}}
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
    t1 = F(max(t0 + mn, L[tail[1]]["words"][tail[2]][1] + tail[3] if isinstance(tail, tuple) else t + tail if ls else 0)); 
    if n == 3: assert t + .1 < OPEN_END, f"the opening is {t - OPEN_END + .1:.2f} s too long"; t1 = OPEN_END
    q = dict(shot=n, t0=F(t0), t1=t1, mood=mood, view=view, **({"views": VIEWS[n]} if VIEWS.get(n) else {}))
    if len(s) > 6:
        def at_(f):
            if not isinstance(f, tuple): return t0 + f
            if f[0] == "line": return L[f[1]]["at"] + f[2]
            if f[0] == "end": return L[f[1]]["words"][f[2]][2] + f[3]
            if f[0] == "after": return L[f[1]]["voEnd"] + f[2]
            return L[f[1]]["words"][min(f[2], len(L[f[1]]["words"]) - 1)][1] + f[3]
        st = [F(at_(f)) for _, f in s[6]]; q["framings"] = [[k, st[z], st[z+1] if z + 1 < len(st) else t1] for z, (k, _) in enumerate(s[6])]
    sh.append(q); t0 = t1
END = t0
T0 = {q["shot"]: q["t0"] for q in sh}; T1 = {q["shot"]: q["t1"] for q in sh}; f0 = lambda n, name: next(q[1] for s_ in sh if s_["shot"] == n for q in s_["framings"] if q[0] == name); wd = lambda i, n: L[i]["words"][n][1]; vo = lambda i: L[i]["voEnd"]
# CUES: one list for picture and sound (board seconds)
fr = f0; A = lambda n: T0[n]; we = lambda i, n: L[i]["words"][n][2]
eye3 = next((f for z in sh if z["shot"] == 3 for f in z["framings"] if VIEWS[3].get(f[0], ["EYE" if f[0] == "B" else ""])[0] == "EYE"), [0, T1[3], T1[3]])
cues = dict(knock=([A(1) + .02, A(1) + .36] if VIEWS[1].get("A", [""])[0] == "KNOCK" else [A(1) + .02] if OP.get("first") else []), pose2=A(2) + (.12 if OP.get("first") else .05), stone3=[A(3) + .02, A(3) + .56 if OP.get("first") else fr(3, "B") - .04], fly3=[eye3[1], eye3[2]], hop4=[A(4) + .12, A(4) + .42], tap4=A(4) + .27, run6=[A(6) + .05, A(6) + .22, A(6) + .39, A(6) + .56], slam6=A(6) + .72, open6=fr(6, "B") + .1, palms6=[fr(6, "C") + .22, fr(6, "C") + .5], turn7=A(7) + .1, back7=fr(7, "B") + .05, step8=A(8) + .3, key8=[fr(8, "B") + .05, T1[8] - .2], up9=A(9) + .45, tick9=[fr(9, "B") + .1, fr(9, "B") + 1.1], idea9=fr(9, "C") + .5, home9=[round(fr(9, "D") + .12 + .22 * i, 3) for i in range(3)], finger10=fr(10, "C") + .2, clap11=[A(11) + .15, A(11) + .5], sit11=A(11) + 1.0, war11=[fr(11, "B"), fr(11, "D")], legs11=[fr(11, "C"), fr(11, "D")], finger12=A(12) + .15, zip12=[fr(12, "B") + .7, T1[12] - .45], tick13=fr(13, "B") + .45, fore14=A(14) + .15, dust14=A(14) + .8, chest14=fr(14, "B") + .35, open14=fr(14, "C") + .25, shut14=fr(14, "C") + .95, slide15=[A(15) + .1, L["L15"]["words"][1][1]], palm15=vo("L15") - .5, smile15=fr(15, "B") + .25, palm16=A(16) + .75, lips16=fr(16, "B") + .35, strap16=fr(16, "C") + .1, bite16=fr(16, "C") + .55, tick17=[A(17) + .2, A(17) + .9, fr(17, "B") + .9, fr(17, "B") + 2.1, fr(17, "C") + .9], walk17=[fr(17, "B") + .2, fr(17, "B") + .75, fr(17, "B") + 1.3], finger17=[fr(17, "C"), T1[17]], jump18=A(18) + .1, drop18=A(18) + .3, five18=fr(18, "B") + .12, tune=fr(18, "B") + .2, turn18=fr(18, "C") + .25, stop19=fr(19, "B") + .5, jump20=A(20) + .1, foot21=A(21) + .5, fall21=fr(21, "B") + .15, out21=fr(21, "C"), toes22=A(22), tear22=wd("L22", 0) - .3, lift23=fr(23, "B") + .3, over23=fr(23, "C") - .1, fire23=fr(23, "C") + .5, count24=[round(fr(24, "B") + .3 + (wd("L24", 8) - fr(24, "B") - .3) * i / 3, 3) for i in range(4)], grey25=A(25) + .22, lean25=fr(25, "B") + .03, cut25=T1[25] - .4)
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-hn/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
