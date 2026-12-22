#!/usr/bin/env python3
"""The Sandman v2: the lullaby "Die Bluemelein, sie schlafen", played from notes with sampled instruments (FluidR3_GM through fluidsynth).
    python3 storyboards/series/legend/sandman-v2/sound/lullaby.py
Melody: 17th century ("Zu Bethlehem geboren", 1638; with the Sandman words 1840): public domain. The arrangement is ours. F major.
Beats are laid on timing.json: first phrase over shots 6-9, the clock's first stroke = the first beat of the second phrase, seven = the tutti,
the last chord of the real morning lands on the cut to Mina's open eyes (29). Writes one stem per layer to assets/music/ai/s2-l-*/ + their
manifest entries + lullaby.json (start second of every stem on the 1x board clock). Deterministic: seeded timing and loudness."""
import json, os, struct, subprocess, tempfile, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); OUT = ROOT + "/assets/music/ai"
SF2 = "/usr/share/sounds/sf2/FluidR3_GM.sf2"; SR = 44100
TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; ST = TJ["strokes"]
S = lambda n, d=0: SH[n]["t0"] + d
FR = lambda n, k, d=0: next(f[1] for f in SH[n]["framings"] if f[0] == k) + d
WORD = lambda i, k: TJ["lines"][i]["words"][k][1]
HARP, DULC, CEL, GLOCK, MBOX, VLN, VLA, VC, CB, TREM, STR1, STR2, HORN, OBOE, CLAR, FLUTE, TIMP, TUBE = 46, 15, 8, 9, 10, 40, 41, 42, 43, 44, 48, 49, 60, 68, 71, 73, 47, 14
N = dict(c=0, d=2, e=4, f=5, g=7, a=9, b=10, h=11)   # German names: b = B flat, h = B natural
def P(s):   # "c4", "fis2", "ges3" -> midi
    n, o = s[:-1], int(s[-1]); return 12 * (o + 1) + N[n[0]] + (1 if n.endswith("is") else -1 if len(n) > 1 else 0)

class Part:   # one instrument line = one midi channel
    def __init__(s, prog, vol=100, seed=1, loose=.010, pan=64): s.prog, s.vol, s.ev, s.pairs, s.r, s.loose = prog, vol, [], [], np.random.RandomState(seed), loose
    def note(s, t, d, p, v=70, exact=False):
        p = P(p) if isinstance(p, str) else p; j = 0 if exact else float(np.clip(s.r.normal(0, s.loose), -.022, .022)); v = int(np.clip(v + (0 if exact else s.r.normal(0, 3.2)), 1, 127))
        s.pairs.append(((t + j, 2, 0x90, p, v), t + j + d))
    def bend(s, t, cents): x = int(np.clip(8192 + cents / 200 * 8192, 0, 16383)); s.ev.append((t, 0, 0xE0, x & 127, x >> 7))
    def cc(s, t, n, v): s.ev.append((t, 0, 0xB0, n, int(np.clip(v, 0, 127))))
    def swell(s, t0, t1, a, b, n=11):
        for k in range(max(2, int((t1 - t0) / .04))):
            u = k / max(1, int((t1 - t0) / .04) - 1); s.cc(t0 + u * (t1 - t0), n, a + (b - a) * u)

def render(parts, t0, t1):   # -> mono float array from t0 to t1
    vl = lambda n: bytes([n & 127]) if n < 128 else vl(n >> 7)[:-1] + bytes([(vl(n >> 7)[-1]) | 128, n & 127])
    trk = []
    for i, p in enumerate(parts):
        ch = i if i < 9 else i + 1; ev = [(t0 - .3, -2, 0xC0, p.prog, None), (t0 - .3, -1, 0xB0, 7, p.vol), (t0 - .3, -1, 0xB0, 11, 127)] + p.ev
        for e in p.pairs:   # the same pitch struck again: the older sound ends just before, or its note-off would kill the new one
            nx = [o[0] for o, _ in p.pairs if o[3] == e[0][3] and o[0] > e[0][0] + 1e-6]; ev += [e[0], (min([e[1]] + [n - .012 for n in nx]), 1, 0x80, e[0][3], 0)]
        ev.sort(key=lambda e: (e[0], e[1])); b, last = b"", 0
        for t, _, st, a, c in ev:
            tk = max(last, int(round((t - t0 + .3) * 1000))); b += vl(tk - last) + bytes([st | ch, a] + ([] if c is None else [c])); last = tk
        b += b"\0\xff\x2f\0"; trk.append(b"MTrk" + struct.pack(">I", len(b)) + b)
    tempo = b"\0\xff\x51\3" + (500000).to_bytes(3, "big") + b"\0\xff\x2f\0"   # 500 ticks a beat at 120 = 1 tick a millisecond
    mid = b"MThd" + struct.pack(">IHHH", 6, 1, len(trk) + 1, 500) + b"MTrk" + struct.pack(">I", len(tempo)) + tempo + b"".join(trk)
    with tempfile.TemporaryDirectory() as d:
        open(d + "/a.mid", "wb").write(mid)
        subprocess.run(["fluidsynth", "-ni", "-g", "0.5", "-R", "0", "-C", "0", "-r", str(SR), "-F", d + "/a.wav", SF2, d + "/a.mid"], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        w = wave.open(d + "/a.wav"); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()).astype(float).mean(1) / 32768
    x = x[int(.3 * SR):]; n = int((t1 - t0) * SR); return np.pad(x, (0, max(0, n - len(x))))[:n]

def room(x, wet=.16, rt=.65):   # a small wooden room: a few early reflections and a short soft tail, no long reverb
    r = np.random.RandomState(7); n = int(rt * SR); t = np.arange(n) / SR; ir = r.normal(0, 1, n) * 10 ** (-3 * t / rt); ir[: int(.012 * SR)] = 0
    k = np.ones(9) / 9; ir = np.convolve(ir, k, "same"); ir /= np.sqrt((ir ** 2).sum())
    for d, g in ((.0113, .5), (.0187, -.42), (.0271, .33), (.0389, -.26)): ir[int(d * SR)] += g
    m = 1 << int(np.ceil(np.log2(len(x) + n))); return x + wet * np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(ir, m), m)[: len(x)]

# ---- the beats. Beat 0 = the clock's first stroke = the pickup to "Es ruettelt sich"; beat -16 = the very first note
BT = {n: ST[n] for n in range(6)}
a0, a1, a2 = S(6, .05), S(7), FR(7, "B")                       # first note, "a" on the cut to the warm light, bar 2 on the cut to the larks
for k in range(4): BT[-16 + k] = a0 + (a1 - a0) * k / 3
BT[-12] = (a1 + a2) / 2
for k in range(5): BT[-11 + k] = a2 + .6 * k
for k in range(1, 7): BT[-7 + k] = BT[-7] + (ST[0] - BT[-7]) * k / 7
GRAIN, THUMB, SEVEN, CUT = S(10, 2.35), S(10, 3.2), S(11), FR(12, "B")
BT[7] = THUMB; BT[8] = (THUMB + SEVEN) / 2; BT[6] = (BT[5] + BT[7]) / 2; BT[9] = SEVEN
for k in range(1, 8): BT[9 + k] = SEVEN + .65 * k
def B(x): n = int(np.floor(x)); return BT[n] + (BT[n + 1] - BT[n]) * (x - n) if x != n else BT[n]
# (beat, beats, note): phrase one, the start of phrase two (held on the d), then "Eia, eia" as the tutti
MEL = [(-16, 1, "c4"), (-15, 1.5, "f4"), (-13.5, .5, "g4"), (-13, 1, "a4"), (-12, 1, "g4"), (-11, 2, "f4"), (-9, 1, "e4"), (-8, 1, "f4"), (-7, 1, "g4"), (-6, .5, "f4"), (-5.5, .5, "g4"), (-5, 1, "a4"), (-4, 1, "g4"), (-3, 2, "f4"),
       (0, 1, "c5"), (1, 1, "c5"), (2, 1, "a4"), (3, 1, "b4"), (4, 1, "c5"), (5, 2, "d5"), (7, 1, "b4"), (8, 1, "b4")]
TUT = [(9, 2, "c5"), (11, 2, "g4"), (13, 2, "a4")]
# (beat, beats, chord from below, root)
HAR = [(-15, 3, "f3 a3 c4", "f"), (-12, 1, "e3 g3 c4", "c"), (-11, 2, "f3 a3 d4", "d"), (-9, 1, "g3 b3 c4", "c"), (-8, 1, "a3 c4 f4", "f"), (-7, 2, "g3 b3 d4", "g"), (-5, 1, "f3 a3 c4", "f"), (-4, 1, "e3 b3 c4", "c"), (-3, 3, "f3 a3 c4", "f"),
       (0, 1, "f3 a3 c4", "f"), (1, 2, "f3 a3 c4", "f"), (3, 1, "g3 b3 d4", "g"), (4, 1, "a3 c4 f4", "f"), (5, 2, "f3 b3 d4", "b"), (7, 1, "g3 b3 d4", "g"), (8, 1, "e3 b3 c4", "c")]
span = lambda x, n: B(x + n) - B(x)
stems = {}

# 1. PLUCKED, alone in shot 6: an old zither-like dulcimer with a harp; its third sound sags like a slipping peg
h, z = Part(HARP, 118, 11, .012), Part(DULC, 60, 12, .012)
for b, n, p in MEL:
    v = 82 if b < -13 else 66 if b < 0 else 58
    if b < -13:   # one string slips flat and comes back: the first wrong thing
        for q in (h, z):
            if b == -15:
                for k in range(24): q.bend(B(b) + .16 + k * .035, -62 * np.sin(np.pi * min(1, k / 30)))
            if b == -13.5: q.bend(B(b) - .02, -30)
    if b == -13: [q.bend(B(b) - .02, 0) for q in (h, z)]
    h.note(B(b), max(.9, span(b, n) * 1.6), p, v); z.note(B(b), .8, p, v - 14)
for b, n, ch, r in HAR:   # soft broken chords once the light is there
    if b < -11: continue
    c = ch.split()
    for k in range(int(n * 2)):
        if 5 <= b < 7 and k > 0: continue
        h.note(B(b + k / 2) if b + k / 2 <= 9 else 0, .9, P(c[k % len(c)]) , 44 if k else 50)
stems["pluck"] = ([h, z], a0 - .05, SEVEN + .4, .14, "harp and dulcimer, the tune alone, one string slipping flat")

# 2. WARM STRINGS from 7A (the light on her lids), fuller in 8
def pad(hi, ens, lo, items, v0, v1, t0, t1):
    for b, n, ch, r in items:
        a = B(b) - .05; d = span(b, n) + .10; u = (B(b) - t0) / (t1 - t0); v = v0 + (v1 - v0) * u
        for q, k in ((ens[0], 0), (ens[1], 1), (ens[0], 2)): q.note(a, d, ch.split()[k], v)
s1, s2, vl, va = Part(STR1, 88, 21), Part(STR2, 88, 22), Part(VLN, 58, 23), Part(VLA, 70, 24)
s2.bend(0, 5); H7 = [(-13, 1, "f3 a3 c4", "f")] + [x for x in HAR if x[0] >= -12]
pad(None, (s1, s2), None, H7, 58, 74, a1, SEVEN)
s1.swell(a1 - .06, a1 + .6, 40, 105); s2.swell(a1 - .06, a1 + .6, 40, 105)
for b, n, p in MEL:   # violins take the tune with the wiping hand
    if b >= -7: s1.note(B(b) - .04, span(b, n) + .06, P(p), 70); vl.note(B(b) - .03, span(b, n) + .05, P(p), 62)
for b, n, p in [(-7, 2, "d4"), (-5, 1, "c4"), (-4, 1, "b3"), (-3, 1, "a3"), (-2, 1, "c4"), (-1, 1, "f4"), (0, 1, "e4"), (1, 2, "f4"), (3, 1, "d4"), (4, 1, "e4"), (5, 2, "f4"), (7, 1, "d4"), (8, 1, "e4")]: va.note(B(b) - .03, span(b, n) + .06, p, 66)
for q in (s1, s2, vl, va): q.swell(GRAIN, GRAIN + .3, 105, 62); q.swell(THUMB, SEVEN, 62, 118)
stems["strings"] = ([s1, s2, vl, va], a1 - .08, SEVEN + .3, .18, "warm strings under and with the tune")

# 3. FLUTE with the larks, from 7B; a tender clarinet and horn in 8
fl, cl, ho = Part(FLUTE, 96, 31), Part(CLAR, 62, 32), Part(HORN, 52, 33)
for b, n, p in MEL:
    if b >= -11 and not (-7 <= b < 0): fl.note(B(b), span(b, n) * .96, P(p) + 12, 78 if b < 0 else 68)
for t, p in ((-10.0, "a5"), (-9.75, "b5"), (-9.5, "a5")): pass
for b, n, p in [(-7, .5, "b5"), (-6.5, .5, "a5"), (-6, .5, "g5"), (-5.5, .5, "b5"), (-5, 1, "c6"), (-4, 1, "b5"), (-3, 1.4, "a5"), (-1.5, .25, "g5"), (-1.25, .25, "a5"), (-1, .7, "f5")]: fl.note(B(b), (B(b + n) - B(b)) * .95, p, 66)
for b, n, p in [(-7, 2, "b4"), (-5, 1, "a4"), (-4, 1, "e4"), (-3, 2, "c4"), (1, 2, "a4"), (3, 2, "g4"), (5, 2, "b4")]: cl.note(B(b), span(b, n) * .97, p, 56); ho.note(B(b), span(b, n) * .97, P(p) - 12, 48)
fl.swell(GRAIN, GRAIN + .3, 120, 70); fl.swell(THUMB, SEVEN, 70, 120)
stems["flute"] = ([fl, cl, ho], a2 - .03, SEVEN + .25, .18, "flute with the tune, clarinet and horn below")

# 4. CLOCK-LIKE BELLS from shot 9: a run while he drags the hands round, then little bells on the beats of the strokes
ce, gl, mb = Part(CEL, 96, 41, .004), Part(GLOCK, 52, 42, .004), Part(MBOX, 60, 43, .004)
run = "f4 a4 c5 f5 e5 c5 g4 b4 c5 e5 g5 f5 a5 c6".split(); t9 = S(9)
for k, p in enumerate(run): ce.note(t9 + 1.2 * (k / len(run)) ** .85, .5, p, 60 + k * 2, True)
gl.note(t9 + 1.24, .9, "f6", 62, True)
for b, ps in [(0, "f5 c6"), (1, "a5 f5"), (2, "c6 a5"), (3, "d6 b5"), (4, "c6 f5"), (5, "d6 b5"), (8, "b5 g5"), (8.5, "c6 e5")]:
    p = ps.split(); gl.note(B(b), .9, p[0], 50, True); ce.note(B(b), .9, p[0], 62, True)
    if b < 5: ce.note(B(b + .5), .6, p[1], 48, True); mb.note(B(b + .5), .6, p[1], 44, True)
stems["bells"] = ([ce, gl, mb], t9 - .03, SEVEN + .5, .15, "celesta and glockenspiel like a little clockwork")

# 5. SEVEN: the whole orchestra, a perfect morning ("Eia, eia")
q = dict(s1=Part(STR1, 118, 51), s2=Part(STR2, 118, 52), v=Part(VLN, 84, 53), fl=Part(FLUTE, 92, 54), ob=Part(OBOE, 58, 55), ho=Part(HORN, 92, 56), h=Part(HARP, 108, 57), gl=Part(GLOCK, 62, 58, .004), ti=Part(TIMP, 84, 59), ce=Part(CEL, 70, 60, .004), tu=Part(TUBE, 40, 61))
E1 = B(16) + .1
for b, n, p in TUT:
    a, d = B(b), span(b, n) + .06
    for o, k, v in ((12, "s1", 104), (0, "s2", 100), (12, "v", 92), (24, "fl", 92), (12, "ob", 78)): q[k].note(a - (.03 if k in ("s1", "s2", "v") else 0), d, P(p) + o, v)
    q["gl"].note(a, 1.2, P(p) + 24, 74); q["ce"].note(a, 1.2, P(p) + 12, 74)
for b, n, c in [(9, 2, "f3 a3 c4 f4 a4"), (11, 1, "g3 c4 e4 g4"), (12, 1, "e3 b3 c4 g4"), (13, 2.2, "f3 a3 d4 f4 a4")]:
    a, d = B(b), span(b, 1) * n + .05
    for k, p in enumerate(c.split()): q["s2" if k % 2 else "s1"].note(a - .03, d, p, 88); q["ho"].note(a, d, p, 84) if k in (0, 2, 3) else None
    for j in range(int(n * 4)):
        cc = c.split() ; q["h"].note(a + j * .1625, .8, P(cc[j % len(cc)]) + 12 * (1 + (j // len(cc)) % 2), 72 - (j % 4) * 5)
for j, p in enumerate("f3 a3 c4 f4 a4 c5 f5 a5".split()): q["h"].note(SEVEN - .24 + j * .03, 1.4, p, 70 + j * 3, True)   # the sweep up into "Seven!"
q["ti"].note(SEVEN, 1.0, "f2", 104, True); q["ti"].note(B(13), .9, "f2", 80, True); [q["ti"].note(B(12) + k * .081, .1, "c3", 46 + k * 5, True) for k in range(8)]
q["tu"].note(SEVEN, 2.6, "f4", 74, True)
for b, p in ((10, "c6"), (10.5, "d6"), (12.5, "c6"), (14, "f6"), (14.5, "e6")): q["fl"].note(B(b), .3, p, 74)
stems["tutti"] = (list(q.values()), SEVEN - .26, CUT + .25, .2, "the whole orchestra: strings, winds, horn, harp, bells, timpani")

# 6. THE WRONG LOW STRING: cello and bass a semitone above the true root on the strong beats, from almost nothing to sickening
vc, cb, vc2 = Part(VC, 112, 61, .016), Part(CB, 100, 62, .016), Part(VC, 84, 63, .016)
WR = dict(f=("ges2", "ges1"), c=("des3", "des2"), d=("es2", "es1"), g=("as2", "as1"), b=("h2", "h1")); vc2.bend(0, 14)
def wrong(b, n, r, v, d=None):
    a = B(b) - .05; d = d or span(b, n) + .08; hi, lo = WR[r]; vc.note(a, d, hi, v); vc2.note(a + .02, d, P(hi) + 12, v - 10); cb.note(a, d, P(lo) + (12 if P(lo) < 28 else 0), v)
    for q in (vc, vc2): q.bend(a, -38); [q.bend(a + .03 + k * .03, -38 + 38 * k / 8) for k in range(1, 9)]   # the finger slides up into the wrong place
for b, n, r, v in [(-15, 3, "f", 62), (-12, 1, "c", 60), (-11, 2, "d", 66), (-9, 2, "c", 68), (-7, 2, "g", 72), (-5, 2, "f", 74), (-3, 3, "f", 78), (0, 1, "f", 80), (1, 2, "f", 83), (3, 2, "g", 86), (7, 2, "c", 96)]: wrong(b, n, r, v)
wrong(5, 2, "b", 102, THUMB - B(5) + .05)
wrong(9, 2, "f", 112); wrong(11, 2, "c", 112); wrong(13, 2.4, "f", 120, CUT - B(13) + .3)
for q_ in (vc, vc2, cb): q_.swell(a0 - .04, SEVEN, 84, 110); q_.cc(SEVEN, 11, 122)
stems["wrong"] = ([vc, vc2, cb], a0 - .05, CUT + .25, .14, "cello and double bass a semitone too high under everything")

# 6b. ONE BRIGHT CHORD when Emil's one brown eye pops open (20): a harp run into F major
EYE = S(20, .95); e = dict(h=Part(HARP, 116, 91, .004), s1=Part(STR1, 104, 92), s2=Part(STR2, 100, 93), fl=Part(FLUTE, 74, 94), ce=Part(CEL, 78, 95, .004), gl=Part(GLOCK, 48, 96, .004))
for j, p in enumerate("f3 a3 c4 f4 a4 c5 f5 a5 c6".split()): e["h"].note(EYE - .20 + j * .025, 1.8, p, 74 + j * 4, True)
for k, p in enumerate("f3 c4 f4 a4 c5 f5".split()): e["s1" if k % 2 else "s2"].note(EYE - .02, 1.9, p, 104)
e["fl"].note(EYE, 1.7, "a5", 86); e["ce"].note(EYE, 1.6, "f5", 88, True); e["ce"].note(EYE + .02, 1.6, "c6", 80, True); e["gl"].note(EYE, 1.6, "f6", 78, True)
stems["chord"] = (list(e.values()), EYE - .22, EYE + 2.1, .2, "one bright F major chord with a harp run")

# 7. THE REAL MORNING: the same tune, in tune, light. Last chord = the cut to 29; then one note
R0, R1 = TJ["lines"]["L25"]["voEnd"] + .1, S(29); r = lambda n: R0 + (R1 - R0) * (n + 1) / 13   # pickup at -1, last chord at 12
g = dict(h=Part(HARP, 112, 71), fl=Part(FLUTE, 74, 72), s1=Part(STR1, 74, 73), s2=Part(STR2, 74, 74), vc=Part(VC, 70, 75), v=Part(VLN, 66, 76, .004), cl=Part(CLAR, 52, 77))
for b, n, p in [(m[0] + 15, m[1], m[2]) for m in MEL if m[0] < 0]:
    a = r(b); d = (R1 - R0) / 13 * n; g["h"].note(a, max(1.2, d * 1.6), p, 74 if b < 4 else 62)
    if b >= 4: g["fl"].note(a, d * .97, P(p) + 12, 62)
    if b >= 8: g["s1"].note(a - .04, d + .05, p, 62)
beat = (R1 - R0) / 13
for b, n, ch, low in [(0, 3, "f3 a3 c4", "f2"), (3, 1, "g3 b3 c4", "e3"), (4, 2, "f3 a3 d4", "d3"), (6, 1, "g3 b3 c4", "c3"), (7, 1, "a3 c4 f4", "a2"), (8, 2, "g3 b3 d4", "g2"), (10, 1, "a3 c4 f4", "c3"), (11, 1, "g3 b3 c4", "c3"), (12, 2.3, "f3 a3 c4", "f2")]:
    c = ch.split(); a, d = r(b), n * beat
    if b >= 4:
        for k, p in enumerate(c): g["s2" if k % 2 else "s1"].note(a - .05, d + (.1 if b < 12 else -.2), p, 54 if b < 12 else 66)
        g["vc"].note(a - .04, d + (.08 if b < 12 else -.3), low, 58)
    else: g["h"].note(a, 1.6, low, 58)
    for k in range(int(n * 2)):
        if b < 12 or k < 3: g["h"].note(a + (k + (0 if k else .0)) * beat / 2, .9, c[k % 3], 42 if k else 50)
ONE = R1 + 1.42; g["v"].note(ONE, S(30) - ONE - .12, "c5", 66, True); g["fl"].note(ONE, .9, "c5", 52, True)      # her smile goes: one note is left over
g["v"].swell(S(30) - .55, S(30) - .13, 110, 8)
stems["real"] = (list(g.values()), R0 - .05, S(30) + .05, .18, "the same tune in tune: harp, then flute and strings, thinning to one violin note")

# 8. THE LAST PICTURE: the wrong string is back; three plucked notes of the tune, one for every head that turns
B31 = FR(31, "B"); END = TJ["end"]; k1, k2, k3, hp, dz = Part(VC, 118, 81), Part(CB, 118, 82), Part(VC, 104, 83), Part(HARP, 108, 84), Part(DULC, 66, 85)
k1.note(B31, END - B31 + .3, "ges2", 104, True); k2.note(B31 + .02, END - B31 + .3, "ges1", 108, True); k3.note(B31 + .5, END - B31, "f3", 88, True); k3.note(B31 + 1.6, END - B31, "ges3", 98, True)
for q_ in (k1, k3): q_.bend(B31, -40); [q_.bend(B31 + .02 + k * .04, -40 + 40 * k / 10) for k in range(1, 11)]
for q_ in (k1, k2, k3): q_.swell(B31, END - .3, 58, 127)
for d, p in ((.7, "c4"), (1.0, "f4"), (1.25, "ges4")): hp.note(B31 + d, 1.4, p, 84, True); dz.note(B31 + d, 1.0, p, 74, True)
stems["coda"] = ([k1, k2, k3, hp, dz], B31 - .03, END + .05, .16, "the wrong low string again, three plucked notes of the tune, the last one wrong")

LIC = "Own arrangement and performance (code) of a public-domain melody (1638 / 1840); instruments: FluidR3 GM soundfont (MIT licence, Frank Wen)"
man = json.load(open(OUT + "/manifest.json")); info, new = {}, []
for k, (parts, t0, t1, wet, say) in stems.items():
    x = room(render(parts, t0, t1), wet); f = int(.004 * SR); x[:f] *= np.linspace(0, 1, f); f = int(.03 * SR); x[-f:] *= np.linspace(1, 0, f); pk = np.abs(x).max(); x *= 10 ** (-1.5 / 20) / pk
    i = "s2-l-" + k; os.makedirs(f"{OUT}/{i}", exist_ok=True)
    with tempfile.NamedTemporaryFile(suffix=".wav") as t:
        w = wave.open(t.name, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", t.name, "-c:a", "libvorbis", "-q:a", "7", "-fflags", "+bitexact", "-flags:a", "+bitexact", f"{OUT}/{i}/{i}-01.ogg"], check=True)
    rms = 20 * np.log10(np.sqrt((x ** 2).mean())); info[i] = dict(at=round(t0, 4), dur=round(t1 - t0, 4), rms=round(rms, 1))
    new.append(dict(id=i, kind="music", files=[f"{i}/{i}-01.ogg"], tags=["lullaby", "sandman"], mood="dread" if k in ("wrong", "coda") else "warm", bpm=92.3, bars=0, key="F major", loopable=False, durationSec=round(t1 - t0, 3), prompt=[f"\"Die Bluemelein, sie schlafen\", {say}"], model="fluidsynth + FluidR3_GM.sf2, storyboards/series/legend/sandman-v2/sound/lullaby.py", license=LIC))
    print(f"{i:14s} {t0:8.3f} -{t1:8.3f}  rms {rms:6.1f}  parts {len(parts)}")
man["sounds"] = [s for s in man["sounds"] if s["id"] not in info] + new; json.dump(man, open(OUT + "/manifest.json", "w"), indent=1)
json.dump(dict(_about="start second (1x board clock) of every lullaby stem; written by lullaby.py", stems=info, beats={str(k): round(v, 3) for k, v in sorted(BT.items())}), open(HERE + "/lullaby.json", "w"), indent=1)
