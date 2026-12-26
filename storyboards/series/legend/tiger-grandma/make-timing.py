#!/usr/bin/env python3
# What are you eating, Grandma?: timing (1x board clock; posted = 1x / 1.08), from the coin game's. Shots are laid one after the other: a shot lasts max(MIN, its lines + tail). Voice takes come from SRC (vo/Lxx.wav + .words.json);
# a missing take is guessed from its text ("draft": true). Pauses inside a take are cut to GAP. Writes tightened wavs + words to out/legend-tg/vo and timing.json (shots, framings, lines, cues, bites).
import json, os, wave, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/tiger-grandma/vo"; OUT = ROOT + "/out/legend-tg/vo"; os.makedirs(OUT, exist_ok=True)
GAP = {"L01": [0.28], "L02": [0.16], "L05": [0.2], "L06": [0.4], "L08": [0.45], "L09": [0.25], "L13": [0.3], "L14": [0.2, 0.42, 0.3], "L17": [0.4, 0.5], "L19": [0.2], "L23": [0.35], "L24": [0.3]}
# shot: (n, view, mood, min seconds, tail after the last word, [(line, offset after the shot start or after the line before it)], [framings: (name, seconds | ("word", line, n, d) | ("after", line, s))])
S = [
 (1, "BED", "lamp", 1.8, .22, [("L01", .12)]), (2, "CHEEK", "lamp", 1.7, .5, [("L02", .5)]), (3, "GLASS", "lamp", 1.6, .13, [("L03", .3)]), (4, "POV", "lamp", 1.3, 0, []),
 (5, "POV", "lamp", 2.9, .6, [("L04", .08), ("L05", .55)], [("A", 0), ("B", ("line", "L05", -.12))]), (6, "SHADOW", "lamp", 3.6, .35, [("L06", .15)], [("A", 0), ("B", ("word", "L06", 8, -.1))]),
 (7, "ASK", "lamp", 1.9, .3, [("L07", .85)]), (8, "NUT", "lamp", 3.0, .5, [("L08", .75)]), (9, "EDGE", "lamp", 2.3, 0, []), (10, "UNDER", "lamp", 2.9, 0, [], [("A", 0), ("B", 1.75)]),
 (11, "BOYF", "lamp", 3.0, .75, [("L09", .3)]), (12, "BOWL", "lamp", 1.3, .35, [("L10", .3)]), (13, "UNDER", "lamp", 1.6, 0, [], [("A", 0), ("B", .6)]), (14, "BOYF", "lamp", 2.1, 0, []),
 (15, "TWO", "lamp", 2.3, .5, [("L12", .1)]), (16, "BEDOUT", "lamp", 1.9, .45, [("L13", .1)]), (17, "THREAD", "lamp", 3.4, .55, [("L14", .2)], [("A", 0), ("B", ("word", "L14", 8, -.1))]),
 (18, "DOOR", "lamp", 2.3, .75, [("L15", .35)], [("A", 0), ("B", ("after", "L15", .12))]), (19, "UNDER", "lamp", 2.2, 0, []), (20, "BOWL", "lamp", 1.8, .3, [("L16", 1.4)]),
 (21, "FACEDOWN", "lamp", 4.2, .4, [("L17", 1.0)]), (22, "LIPS", "lamp", 2.1, 0, []), (23, "BOYF", "lamp", 1.9, .35, [("L18", .5)], [("A", 0), ("B", .45)]),
 (24, "WIND", "lamp", 2.7, 0, [], [("A", 0), ("B", 1.9)]), (25, "TWIG", "lamp", 3.0, .7, [("L19", 1.25)]), (26, "BOYF", "lamp", 3.1, 0, [], [("A", 0), ("B", .65)]),
 (27, "TABLE", "lamp", 5.1, 1.1, [("L20", 2.15)], [("A", 0), ("B", 1.75), ("C", ("after", "L20", .2))]), (28, "BOYF", "moon", 4.4, 0, [], [("A", 0), ("T", 2.3), ("B", 2.95)]),
 (29, "YARD", "yard", 2.7, .5, [("L21", .7)], [("A", 0), ("B", 1.75)]), (30, "DOORWAY", "moon", 2.3, .4, [("L22", .8)]), (31, "LOOK", "moon", 2.7, 0, [], [("A", 0), ("B", 1.35)]),
 (32, "GIRLUP", "moon", 2.0, .4, [("L23", .3)]), (33, "DARK", "moon", 2.9, 1.0, [("L24", .5)]), (34, "SOUTH", "moon", 2.3, 0, []), (35, "TALL", "moon", 3.5, 0, []),
 (36, "END", "moon", 3.1, 0, [], [("A", 0), ("B", 1.15)]), (37, "SHUT", "moon", 1.9, 0, []), (38, "LAST", "moon", 2.3, .75, [("L25", 1.35)], [("A", 0), ("BLACK", ("after", "L25", .5))])]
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
# BITES: every CRUNCH of the film, board seconds: the jaw is shut exactly then, the sound hits then. [t, loud 0..1, kind: nut | far (from above, heard under the bed or in the dark) | teeth | tail]
B = []
def chew(t, end, gap, loud=1, kind="nut"):
    while t < end - .04: B.append([round(t, 3), loud, kind]); t += gap
chew(.2, T1[1], .56); chew(vo("L02")+.2, T1[2], .5); chew(T0[3]+.12, T1[3], .5); chew(vo("L04")+.12, L["L05"]["at"]-.1, .45); chew(vo("L05")+.12, T1[5], .5); chew(T0[6]+.3, T1[6], .6, .7); chew(T0[7]+.15, T1[7], .6, .7); chew(T0[8]+.2, T1[8], .75, .4, "far")
chew(T0[9]+1.75, T1[9], .42); chew(T0[10]+.15, T0[10]+.9, .5, .6, "far"); chew(vo("L09")+.4, T1[11], .4, 1, "far"); chew(T0[12]+.35, T0[12]+.5, 1, .9, "far"); chew(T0[13]+.2, T0[13]+.3, 1, .6, "far"); chew(T0[14]+.7, T1[14], .5, .7, "far"); chew(T1[15]-.35, T1[15], .5, .9, "far")
chew(T0[16]+.1, T0[16]+.75, .45, .8); chew(T0[17]+.15, wd("L14", 5)-.1, .55, .6); chew(vo("L14")+.2, T1[17], .4); chew(T0[18]+.25, T1[18], .7, .5, "far"); chew(T0[19]+1.1, T0[19]+1.6, .45, .8, "far"); chew(T0[20]+.42, T1[20], .32, .9, "far")
B += [[round(x, 3), .8, "nut"] for x in (T0[21]+.25, T0[21]+.7, wd("L17", 4)-.22, wd("L17", 5)-.24, vo("L17")+.22)]; chew(T0[22]+1.25, T1[22], .38); chew(T0[23]+.3, T1[23], .7, .5, "far"); chew(T0[24]+.1, T0[24]+1.0, .42)
chew(T0[26]+.35, T0[26]+.5, 1, .8, "far"); B += [[round(f0(26, "B")+x, 3), 1, "far"] for x in (.55, 1.35)]; chew(f0(27, "C")+.15, T1[27], .36, 1, "teeth"); chew(T0[30]+.15, L["L22"]["at"]-.1, .5, .8, "tail"); chew(vo("L22")+.15, T1[30], .5, .8, "tail"); chew(T0[31]+.3, T1[31], .62, .8, "tail")
chew(vo("L24")+.25, T1[33], .45, 1, "tail"); chew(T0[34]+.2, T1[34], .55, .8, "tail"); chew(T0[35]+.2, T1[35], .5, 1, "tail"); chew(T0[36]+.15, T0[36]+.6, .4, 1, "tail"); B.sort()
# CUES: one list for picture and sound (board seconds)
cues = dict(stop2=T0[2]+.12, eye2=T0[2]+.3, turn4=[T0[4]-.3, T0[4]+.75], smile4=T0[4]+.8, press5=T0[5]+.15, ears6=wd("L06", 9)-.02, look7=T0[7]+.45, reach7=T0[7]+.8, lay8=T0[8]+.25, close8=[T0[8]+.55, T0[8]+1.45], open8=[wd("L08", 3)-.15, wd("L08", 3)+.35],
 hand9=T0[9]+.1, nut9=T0[9]+.85, up9=[T0[9]+1.15, T0[9]+1.6], hang10=[T0[10]+.05, T0[10]+.5], stop10=T0[10]+.95, down10=[T0[10]+1.2, T0[10]+1.7], claws10=[f0(10, "B")+.15, f0(10, "B")+.75], take11=wd("L09", 4)+.05, clawsin11=wd("L09", 5)+.1, count12=L["L10"]["at"],
 crawl13=T0[13]+.05, snap13=f0(13, "B")+.12, bite14=T0[14]+.25, spit14=T0[14]+1.35, take15=[T1[15]-.95, T1[15]-.5], foot16=T0[16]+.15, grab16=T0[16]+.95, wind17=[T0[17]+.1, T0[17]+1.5], tight17=wd("L14", 9)+.05, look18=T0[18]+.15, gone18=f0(18, "B")+.1,
 pull19=T0[19]+.2, take19=[T0[19]+.6, T0[19]+1.05], tug19=T0[19]+1.7, take20=[T0[20]+.05, T0[20]+.3, T0[20]+.75, T0[20]+1.0], down21=[T0[21]+.02, T0[21]+.95], hold22=T0[22]+.15, lips22=[T0[22]+.65, T0[22]+1.05], tug23=[T0[23]+.06, T0[23]+.3, T0[23]+.95], point23=f0(23, "B")+.1,
 wind24=[T0[24]+.05, T0[24]+.95], tight24=T0[24]+1.05, snap24=T0[24]+1.5, loose24=T0[24]+1.62, stare24=f0(24, "B")+.05, drag25=[T0[25]+.03, T0[25]+.95], stop25=T0[25]+1.0, claws25=[T0[25]+.6, T0[25]+1.1],
 take26=[f0(26, "B")+.2, f0(26, "B")+1.0], rock26=f0(26, "B")+1.55, reach27=T0[27]+.1, tip27=T0[27]+.5, fall27=T0[27]+.85, out27=T0[27]+1.15, roll27=T0[27]+1.3, lay27=[f0(27, "B")+.15, f0(27, "B")+.65], up27=[f0(27, "C")-.35, f0(27, "C")+.05],
 down28=[T0[28]+.15, T0[28]+.6], open28=[T0[28]+.6, T0[28]+.9], palms28=T0[28]+1.05, claws28=[T0[28]+1.35+.18*i for i in range(4)], tail28=f0(28, "T"), look28=f0(28, "B")+.1, grab28=f0(28, "B")+.75,
 run29=T0[29], tear29=f0(29, "B")+.05, stop30=T0[30]+.2, sag30=vo("L22")-.1, kneel31=T0[31]+.1, drop31=f0(31, "B")+.1, flat31=f0(31, "B")+.45, nut31=[f0(31, "B")+.5, f0(31, "B")+1.15], still32=wd("L23", 1)-.1, smile33=vo("L24")-.1, hand34=T0[34]+.1, hush34=T0[34]+.75, point34=T0[34]+1.45,
 moon35=T0[35]+.02, pan35=[T0[35]+.85, T0[35]+2.75], flick36=T0[36]+.72, down36=f0(36, "B")+.05, up36=f0(36, "B")+.95, fall36=f0(36, "B")+1.0, shut37=T0[37]+.62, latch37=T0[37]+.95, open37=T0[37]+1.05, face38=[T0[38]+.02, T0[38]+.6], claw38=[T0[38]+.5, T0[38]+1.1], hold38=T0[38]+.8, black=f0(38, "BLACK"))
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. make-timing.py. Tightened takes in out/legend-tg/vo. Lines listed in draft have no voice yet: guessed.", draft=draft, end=END, black=cues["black"], cues=cues, bites=B, shots=sh, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
print("end", END, "posted", round(END/1.08, 2), "draft lines", len(draft)); print(" ".join(f"{q['shot']}:{q['t0']}({round(q['t1']-q['t0'],2)})" for q in sh))
