#!/usr/bin/env python3
# The Evil Eye: timing (1x board clock; posted = 1x / 1.08), from Rozafa. Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-ee/vo and timing.json (shots, framings, lines, cues).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/evil-eye/vo"; OUT = ROOT + "/out/legend-ee/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L08": [.55], "L19": [.7, .5], "L32": [.75, .5], "L17": [.3], "L18": [.3, .45], "L29": [.35, .5, .3]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("line", line, d) | ("after", line, s))])
S = [
 (1, "CRADLE", "gold", 4.2, .75, [("L01", .1), ("L02", .5)], [("A", 0), ("B", ("after", "L01", -.17)), ("C", ("word", "L02", 1, -.12)), ("D", ("after", "L02", .02))]),
 (2, "SNATCH", "hard", 6.0, .35, [("L03", .35), ("L04", .22), ("L05", .3)], [("A", 0), ("B", ("line", "L04", -.1)), ("C", ("word", "L04", 3, -.1)), ("D", ("line", "L05", -.12))]),
 (3, "LIDS", "hard", 3.6, .45, [("L06", .3)], [("A", 0), ("B", ("word", "L06", 4, -.12))]),
 (4, "SKIRTS", "hard", 4.4, .75, [("L07", .25)], [("A", 0), ("B", ("word", "L07", 6, -.1))]),
 (5, "EGG", "hard", 4.4, .6, [("L08", .25)], [("A", 0), ("B", ("word", "L08", 7, -.1)), ("C", ("word", "L08", 9, -.38))]),
 (6, "TOUCH", "door", 6.0, .5, [("L09", .15), ("L10", .15)], [("A", 0), ("B", ("line", "L10", -.05)), ("C", ("word", "L10", 4, -.08)), ("D", ("word", "L10", 7, -.08)), ("E", ("word", "L10", 10, -.1))]),
 (7, "LANTERN", "door", 3.6, 1.0, [("L11", .2)], [("A", 0), ("B", ("word", "L11", 4, -.15))]),
 (8, "HOLDMY", "walk", 5.4, .95, [("L12", .25), ("L13", .2)], [("A", 0), ("B", ("line", "L13", -.2)), ("C", ("after", "L13", -.15))]),
 (9, "NIGHTS", "night", 5.2, .7, [("L14", .35), ("L15", .4)], [("A", 0), ("B", ("line", "L15", -.1))]),
 (10, "DOORWAY", "deep", 4.2, .6, [("L16", .3)], [("A", 0), ("B", ("word", "L16", 2, -.1)), ("C", ("word", "L16", 5, -.1))]),
 (11, "TIPTOE", "deep", 3.6, .5, [("L17", .8)], [("A", 0), ("B", ("line", "L17", -.1))]),
 (12, "MIRROR", "deep", 6.0, .9, [("L18", .45)], [("A", 0), ("B", ("word", "L18", 7, -.12)), ("C", ("word", "L18", 12, -.1))]),
 (13, "SING", "deep", 4.4, .5, [("L19", .4)], [("A", 0), ("B", ("word", "L19", 5, -.15))]),
 (14, "HAND", "deep", 4.4, .8, [("L20", .3)], [("A", 0), ("B", ("word", "L20", 7, -.1))]),
 (15, "SMILE", "smile", 5.0, 1.0, [("L21", .7)], [("A", 0), ("B", .65), ("C", ("word", "L21", 6, -.1))]),
 (16, "SHAKE", "red", 3.8, .5, [("L22", .1), ("L23", .15)], [("A", 0), ("B", ("line", "L23", -.12)), ("C", ("word", "L23", 2, -.02))]),
 (17, "ITWASME", "red", 4.4, 2.0, [("L24", .5)], [("A", 0), ("B", ("after", "L24", .05)), ("C", ("after", "L24", 1.2))]),
 (18, "TOUCHHIM", "red", 4.4, .6, [("L25", .15), ("L26", .5)], [("A", 0), ("B", ("line", "L26", -.3))]),
 (19, "GONE", "gold2", 7.0, .75, [("L27", 3.9)], [("A", 0), ("B", 1.9), ("C", 2.9), ("D", ("line", "L27", -.35)), ("E", ("word", "L27", 2, -.05))]),
 (20, "STOPPED", "gold2", 6.4, 2.6, [("L28", .7)], [("A", 0), ("B", ("word", "L28", 3, -.1)), ("C", ("after", "L28", .5))]),
 (21, "OPENS", "blue", 7.0, .9, [("L29", 1.3)], [("A", 0), ("B", ("line", "L29", -.35)), ("C", ("word", "L29", 5, -.12)), ("D", ("word", "L29", 9, -.1))]),
 (22, "SLEEVES", "blue", 5.0, .75, [("L30", .6)], [("A", 0), ("B", ("after", "L30", -.55))]),
 (23, "LAST", "blue", 7.5, 2.3, [("L31", .3), ("L32", .55)], [("A", 0), ("B", ("line", "L32", -.1))])]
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
fr = f0; A = lambda n: T0[n]; we = lambda i, n: L[i]["words"][n][2]
cues = dict(lump1=0.0, call1=wd("L02", 0), split1=fr(1, "B") + .02, face1=fr(1, "C"), scream1=fr(1, "D") + .05, snatch2=A(2) + .1, grab2=fr(2, "B"), roll2=fr(2, "C"), stop2=fr(2, "C") + 1.0, veins3=[A(3) + .2, fr(3, "B")], thumb3=fr(3, "B") + .25, slide3=fr(3, "B") + 1.0, hide4=fr(4, "B") + .9, egg5=[A(5), fr(5, "B") + .3], black5=fr(5, "B") + .1, crack5=fr(5, "C"), touch6=[fr(6, "B") + .3, fr(6, "C") + .3, fr(6, "D") + .3], look6=fr(6, "E") + .3, hook7=fr(7, "B") + .05, door7=fr(7, "B") + .75, steps7=[fr(7, "B") + .35, fr(7, "B") + .7],
 steps8=[round(A(8) + .15 + .42 * i, 3) for i in range(12) if A(8) + .15 + .42 * i < fr(8, "B")], pull8=fr(8, "C") + .05, day9=[A(9) + .5, A(9) + 1.5], sit9=fr(9, "B") + .25, drop9=vo("L15") - .35, dog9=vo("L14"), dull10=fr(10, "B"), blink10=[fr(10, "B") + .35, fr(10, "B") + .75], hold10=fr(10, "C") + .25, tiptoe11=[A(11) + .1, A(11) + .45, A(11) + .8], mirror12=A(12) + .1, turn12=fr(12, "B"), back12=fr(12, "C") + .9, song13=wd("L19", 0), wide13=[fr(13, "A") + .5, T1[13]], hum14=[A(14), A(15) + .35], tug15=A(15) + .15, smile15=fr(15, "B") + .5, breath15=A(15) + .4,
 shake16=[A(16), fr(16, "B")], wake16=fr(16, "B"), push16=fr(16, "C") + .02, chair16=fr(16, "C") + .45, silence17=[vo("L23") + .3, A(17) + .4], silence17b=[vo("L24") + .05, T1[17]], knees18=A(18) + .1, touch19=A(19) + .15, lock19=A(19) + 1.35, gone19=A(19) + 1.8, open19=fr(19, "B") + .1, under19=[fr(19, "B"), T1[19]], wipe19=fr(19, "D") + .1, lantern19=fr(19, "E") + .1, whimper20=fr(20, "C") + .02, turn20=fr(20, "C") + 1.0, lump21=A(21) + .1, split21=fr(21, "B") - .1, dull21=[fr(21, "B"), T1[21]], step22=[A(22) + .3, A(22) + .95], air22=vo("L30") - .3, creak22=fr(22, "B") + .1, song23=wd("L32", 0), shut23=wd("L32", 5), look23=vo("L32") + .7)
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-ee/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, cues=cues, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
