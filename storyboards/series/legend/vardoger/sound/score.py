#!/usr/bin/env python3
# He is already home: THE SCORE (A2, 24 Dec 2026). One tune of 8 bars, D major, 3/4 like a springar (own notes), played by a solo fiddle (violin) with
# a bowed open fifth beneath that moves (viola section), harp / plucked strings; it comes back warm (5-9), thin and broken (10), cut off in the man's
# mouth (25), whole and huge for the hug (27-28), and then it is gone. The rest: low strings, brass, timpani, wood clicks for the col legno (the
# collections hold no col legno: claves and wood clicks play it). Recorded instruments only (VSCO 2 CE + VCSL, CC0). No synth, no hum.
#   python3 storyboards/series/legend/vardoger/sound/score.py out/instruments       (folder with vsco/ and vcsl/; needs scipy)
# -> sound/score.ogg (STEREO, the board's 1x clock from ../timing.json), score.json. Run again when timing.json moves.
import importlib.util, json, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END = TJ["end"]; EV = TJ["events"]
S = lambda n, s=0.0: SH[n]["t0"] + s
E = lambda n, s=0.0: SH[n]["t1"] + s
def FR(n, k, s=0.0): return next(f[1] for f in SH[n]["framings"] if f[0] == k) + s
def W(i, word, s=0.0): return next(w[1] for w in TJ["lines"][i]["words"] if w[0].lower().startswith(word.lower())) + s
# the tune's beat: the wrong note of shot 7 (beat 8 of the tune from S(7)) falls on the word "see"
B = round((W("L06", "see") - S(7)) / 8, 4)
# shot 33 / 34 body clock (CAST/vd-thing.mjs STAGE, linear u over the shot): the boots leave the floor, the elbows bend
U33 = lambda u: S(33) + u / 0.52 * (SH[33]["t1"] - SH[33]["t0"])
LIFT, ELBOW = U33(0.07), U33(0.18)
KNOCKS34 = [S(34) + 1.33 + (u - 0.52) / 0.25 * 1.583 for u in [0.5925 + 0.011 * i for i in range(16)]]   # STATE[34] of legend-vd-scene-b.mjs: u .52 at 1.33 s, .77 at 2.913 s

hc.INST.update({
    "fid": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)\.wav", "p", "f", 0),                      # solo violin, names are real pitch
    "fpz": ("Strings/Solo Violin/Pizz", r"_([A-G]#?\d)_(p|f)_RR1", "p", "f", 0),
    "vls": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "vlp": ("Strings/Viola Section/pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12),
    "vns": ("Strings/Violin Section/susVib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12),
    "horn": ("Brass/F Horn/sus", r"_sus_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "tbn": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "tuba": ("Brass/Tuba/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12)})
hc.PLUCK.update({"fpz", "vlp", "cbp"})
USE = ["fid", "fpz", "vls", "vlp", "vns", "vln", "vcs", "cbs", "vc", "spc", "cbp", "harp", "psp", "horn", "tbn", "tuba"]
hc.INST = {k: hc.INST[k] for k in USE}
bank = hc.Bank(sys.argv[1] + "/vsco")
CLAVES, CLICK = "VSCO 1 Percussion/varWood/claves_mf.wav", "VSCO 1 Percussion/varWood/wood_click_f.wav"
BD, GIANT, ROLL = hc.BD, hc.GIANT, hc.ROLL

seed = [41]
def rnd():
    seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
OUT = np.zeros((int((END + 4) * SR), 2)); ROWS = []

class Seg:
    """one passage: t0 on the board; stop = the strings are damped dead there; db = level of its loudest 400 ms"""
    def __init__(s, name, t0, length, db, stop=None, damp=0.05):
        s.name, s.t0, s.db, s.stop, s.damp = name, t0, db, stop, damp
        s.c = hc.Cue(bank, (stop - t0) if stop else length)
    def note(s, inst, n, t, dur, g=.5, hum=True, **k):
        u = t - s.t0 + (.01 * rnd() if hum else 0); s.c.note(inst, n, max(0, u), dur, g=g * (1 + .08 * rnd() if hum else 1), **k)
    def drum(s, p, t, g=.8, dur=4., **k): s.c.drum(p, max(0, t - s.t0), g, dur, **k)
    def end(s):
        x = s.c.done(bool(s.stop))
        if s.stop:
            x = x[:int((s.stop - s.t0) * SR)]; k = int(s.damp * SR); x[-k:] *= (np.linspace(1, 0, k) ** 2)[:, None]
        m = x.mean(1); w = int(.4 * SR); e = np.convolve(m * m, np.ones(w) / w, "same"); x = x * 10 ** (s.db / 20) / (np.sqrt(e.max()) + 1e-12)
        i = int(s.t0 * SR); n = min(len(x), len(OUT) - i); OUT[i:i + n] += x[:n]
        ROWS.append((s.name, s.t0, s.stop or s.t0 + len(x) / SR, s.db))

# ---- THE TUNE: (note, beats). 8 bars of 3. Springar lilt: a long and a short in the second beat group.
TUNE = [("A4", 1), ("D5", 1), ("F#5", 1),  ("A5", 1.5), ("G5", .5), ("F#5", 1),  ("E5", 1), ("A4", 1), ("C#5", 1),  ("E5", 2), ("A4", 1),
        ("D5", 1), ("F#5", 1), ("A5", 1),  ("B5", 1.5), ("A5", .5), ("G5", 1),  ("F#5", 1), ("E5", 1), ("C#5", 1),  ("D5", 3)]
DRONE = [("D3", "A3"), ("D3", "A3"), ("A2", "E3"), ("A2", "E3"), ("D3", "A3"), ("G2", "D3"), ("A2", "E3"), ("D3", "A3")]   # the open fifth beneath, bowed
PLK = [("F#4", "A4", "D5"), ("F#4", "A4", "D5"), ("E4", "A4", "C#5"), ("E4", "A4", "C#5"), ("F#4", "A4", "D5"), ("G4", "B4", "D5"), ("E4", "A4", "C#5"), ("F#4", "A4", "D5")]
MORD = {0, 3, 5, 11, 14, 17, 20}                        # notes that get a mordent (note, the one above, note)
CUM, c = [], 0.0
for n, ln in TUNE: CUM.append(c); c += ln                # beat position of each note; 24 beats in all
def tune(s, t0, until, beat=B, start=0, mode="warm", wrong=None, gm=1.0, soft_from=None):
    """mode: warm (fiddle, bowed fifth, plucks), thin (fiddle only, one pluck), full (orchestra); wrong = {note index: semitones};
    soft_from = time after which everything is half as loud. Returns the onset of every note played."""
    wrong = wrong or {}; k, out = start, []; base = CUM[start % len(TUNE)] + 24 * (start // len(TUNE))
    while True:
        i = k % len(TUNE); n, ln = TUNE[i]; bp = CUM[i] + 24 * (k // len(TUNE)) - base; t = t0 + bp * beat
        if t >= until - 0.02: break
        soft = .5 if soft_from and t >= soft_from else 1.0; g = gm * soft
        m = midi(n) + wrong.get(k, 0); d = ln * beat; out.append((t, n))
        if i in MORD:
            s.note("fid", m, t, .055, g=.5 * g, att=.004, rel=.01, hum=False); s.note("fid", m + 2, t + .05, .055, g=.45 * g, att=.004, rel=.01, hum=False)
            s.note("fid", m, t + .1, max(.1, d * .92 - .1), g=.55 * g, att=.01, rel=.12, swell=(1, .75), loud=mode == "full")
        else: s.note("fid", m, t, d * .92, g=.58 * g, att=.012, rel=.12, swell=(1.05, .72), glide=wrong.get(k, 0) * .0, loud=mode == "full")
        if mode == "full":
            s.note("vns", m, t + .01, d * .95 + .1, g=.5 * g, att=.04, rel=.2, swell=(1, .8)); s.note("vns", m - 12, t + .01, d * .95 + .1, g=.3 * g, att=.05, rel=.2)
            if i in (0, 3, 6, 9, 11, 14, 17, 20): s.note("horn", m - 12, t, d * .9, g=.35 * g, att=.08, rel=.2, swell=(.9, .7))
        j = bp - (bp % 3)                                  # bar start (beats)
        if (CUM[i] + 24 * (k // len(TUNE))) % 3 == 0:      # a bar begins on this note
            bar = int(((CUM[i]) // 3)) % 8; tb = t
            if mode != "thin":
                for q, dn in enumerate(DRONE[bar]):        # the second bowed string, moving
                    s.note("vls", dn, tb, 3 * beat + .15, g=(.32 if mode == "warm" else .42) * g, att=.12, rel=.3, swell=(.7, 1.05), glide=(.18 if (bar + q) % 2 else -.18))
                s.note("cbp", DRONE[bar][0][0] + "1" if False else midi(DRONE[bar][0]) - 12, tb, .9, g=.55 * g, att=.002, rel=.2, loud=True)
                if mode == "full": s.note("vcs", midi(DRONE[bar][0]) - 12, tb, 3 * beat, g=.5 * g, att=.08, rel=.3, swell=(.8, 1))
            else:
                s.note("vls", DRONE[bar][1], tb, 2 * beat, g=.16 * g, att=.2, rel=.3, swell=(.4, 1))
            if mode != "thin":
                for bt in (1, 2):                          # the springar plucks on 2 and 3
                    for q, pn in enumerate(PLK[bar]): s.note("harp", pn, tb + bt * beat + q * .006, .5, g=(.2 if mode == "warm" else .26) * g, att=.002, rel=.15)
            elif bar % 2 == 0: s.note("fpz", PLK[bar][1], tb + 2 * beat, .6, g=.35 * g, att=.002, rel=.2)
        k += 1
    return out

def wood(s, t, g=.6, p=CLAVES, rate=1.0): s.drum(p, t, g, rate=rate, dur=.5, fade=.1)

# ===== 1-4: no tune. low strokes; a line that rises and stops dead
s = Seg("1 step", EV["step1"][0], 1.4, -14)
s.note("cbs", "D2", EV["step1"][0], 1.0, g=.9, att=.015, rel=.3, swell=(1.3, .3), loud=True, hum=False); s.note("vcs", "D3", EV["step1"][0] + .01, .9, g=.7, att=.015, rel=.3, swell=(1.3, .3), loud=True, hum=False); s.end()
s = Seg("2 handle", EV["handle"][0], 1.9, -13)
for i, (t, n) in enumerate(zip(EV["handle"], ["Eb2", "D2"])):
    s.note("cbs", n, t, .7, g=.95, att=.01, rel=.25, swell=(1.35, .3), loud=True, hum=False); s.note("vcs", midi(n) + 12, t + .005, .6, g=.8, att=.01, rel=.2, swell=(1.35, .3), loud=True, hum=False)
s.end()
s = Seg("3 rise", S(3), 0, -14, stop=S(4), damp=.008)
for j, (inst, n, dt, gl) in enumerate([("vc", "D3", 0, 7), ("vls", "A3", .25, 6), ("vcs", "Eb3", .6, 6), ("fid", "A4", 1.0, 5), ("vns", "E5", 1.5, 4), ("fid", "Bb5", 1.9, 3)]):
    s.note(inst, n, S(3, dt), SH[3]["t1"] - SH[3]["t0"] + SH[4]["t1"] - SH[4]["t0"], g=.38 + .07 * j, att=.5 if j < 4 else .3, rel=.004, swell=(.08, 1.5), glide=gl, loud=j > 1)
s.end()
# 4: everything out, only the candle.

# ===== 5-9: the warm tune
s = Seg("5 tune enters", S(5), 0, -20, stop=S(6) - .03, damp=.1); tune(s, S(5), S(6) - .05); s.end()
# 6: it holds its breath: the three sounds are alone.
s = Seg("7-8 tune, one wrong note", S(7), 0, -20, stop=EV["ding"][0] - .12, damp=.12)
tune(s, S(7), EV["ding"][0] - .2, wrong={8: -1}); s.end()
s = Seg("9 warm chord", EV["doorOpen"][1], 0, -15, stop=E(9) + .2, damp=.35)
t = EV["doorOpen"][1]
for inst, ns, gg in [("vns", ["D4", "A4", "F#5", "D5"], .6), ("vls", ["D3", "A3", "F#4"], .55), ("vcs", ["D2", "A2"], .6), ("horn", ["D3", "A3"], .35), ("fid", ["D5", "A5"], .4)]:
    for j, n in enumerate(ns): s.note(inst, n, t + .02 * j, 2.0, g=gg, att=.05, rel=.9, swell=(1.1, .55), hum=False)
for q, n in enumerate(["D3", "A3", "D4", "F#4", "A4", "D5", "F#5", "A5"]): s.note("harp", n, t + .035 * q, 1.4, g=.35, att=.002, rel=.5)
s.end()

# ===== 10: thin, broken off at "nothing"; silence on the stairs; one cello stroke and a high harmonic on "sat"
brk = W("L09", "nothing", .2)
s = Seg("10 tune thin, breaks", S(10), 0, -24, stop=brk, damp=.03); tune(s, S(10), brk + .5, mode="thin", gm=.9); s.end()
sat = W("L09", "sat")
s = Seg("10 sat: cello + harmonic", sat, 2.4, -19)
s.note("vcs", "D2", sat, 1.2, g=.9, att=.02, rel=.5, swell=(1.3, .2), loud=True, hum=False); s.note("cbs", "D2", sat + .01, 1.0, g=.7, att=.02, rel=.5, swell=(1.3, .2), loud=True, hum=False)
s.note("fid", "E6", sat + .02, 1.1, g=.5, att=.05, rel=.5, swell=(1, .15), hum=False); s.end()

# ===== 11: four boots, a big low drum under each, growing; 12B: slow drum pulse + low strings in half steps, to "empty house"
b1 = EV["boots"][1]
s = Seg("11 drums under the boots", b1[0], 2.0, -12)
for i, t in enumerate(b1):
    s.drum(BD % ["mp_1", "f_1", "ff_1", "fff_1"][i], t, .45 + .2 * i, 1.8); s.drum(GIANT % ["mf_1", "f_1", "ff_1", "ff_1"][i], t + .005, .3 + .15 * i, 1.0)
    s.note("cbs", ("D2", "D2", "Eb2", "D2")[i], t, .55, g=.5 + .15 * i, att=.01, rel=.2, swell=(1.2, .4), loud=True, hum=False)
s.end()
a, z = FR(12, "BETWEEN"), W("L11", "house", .3)
s = Seg("12B pulse + half steps", a, 0, -14, stop=E(12), damp=.12)
t, i = a, 0
while t < z:
    u = (t - a) / (z - a)
    s.drum(BD % ("mp_1" if u < .5 else "f_1"), t, .35 + .6 * u, 1.6)
    n = ["D2", "Eb2", "D2", "C#2", "D2"][i % 5]
    s.note("cbs", n, t, .95, g=.35 + .4 * u, att=.2, rel=.2, swell=(.5, 1.2), glide=.3, loud=u > .45); s.note("vcs", midi(n) + 12, t + .02, .9, g=.3 + .4 * u, att=.25, rel=.2, swell=(.4, 1.2), glide=-.3, loud=u > .5)
    t += .86 - .12 * u; i += 1
for q, n in enumerate(["D3", "Eb3", "A3", "Bb3"]): s.note("vc", n, z - .1, E(12) - z + .1, g=.5 + .1 * q, swell=(.5, 1.3), att=.08, rel=.05, loud=True)
s.end()
# 13: one string
s = Seg("13 one string", S(13, .1), 0, -24, stop=E(13), damp=.3)
s.note("fid", "A4", S(13, .1), E(13) - S(13, .1), g=.6, att=.4, rel=.3, swell=(.3, 1.1), glide=-.35, hum=False); s.end()
# 14: three cello strokes, one per clue (face, soup, boots), each a step lower; the last with a col legno rattle
for j, (k, n) in enumerate([("DADSEAT", "A2"), ("SOUP", "Ab2"), ("CLOTH", "G2")]):
    t = FR(14, k, .05)
    s = Seg(f"14 stroke {j + 1}", t, 1.9, -15 + j)
    s.note("vcs", n, t, 1.5, g=.9, att=.02, rel=.5, swell=(1.35, .2), loud=True, hum=False); s.note("cbs", midi(n) - 12, t + .01, 1.2, g=.6, att=.02, rel=.4, swell=(1.3, .2), loud=True, hum=False)
    if j == 2:
        for q, dt in enumerate([.02, .09, .15, .22, .28, .37]): wood(s, t + dt, g=.45 + .08 * (q % 3), rate=.9 + .05 * (q % 4))
    s.end()
# 15: ticking plucks that accelerate
s = Seg("15 ticks", S(15, .1), 0, -19, stop=E(15) - .03, damp=.03)
t, i, gap = S(15, .1), 0, .52
while t < E(15) - .08:
    s.note("vlp", ["D4", "Eb4", "D4", "C#4"][i % 4], t, .15, g=.8, att=.001, rel=.04, loud=True); wood(s, t, g=.2 + .015 * i, p=CLICK)
    t += gap; gap = max(.09, gap * .84); i += 1
s.end()
# 16: strings rise with the arms, hard; cut off dead by 17
s = Seg("16 strings rise", S(16), 0, -13, stop=S(17), damp=.008)
for j, (inst, n, dt, gl) in enumerate([("vcs", "D3", 0, 7), ("vc", "A3", .1, 7), ("tbn", "D3", .25, 5), ("vls", "D4", .4, 6), ("vns", "A4", .6, 6), ("fid", "D5", .8, 6), ("vln", "A5", 1.2, 5)]):
    s.note(inst, n, S(16, dt), E(16) - S(16, dt), g=.4 + .06 * j, att=.4, rel=.004, swell=(.1, 1.5), glide=gl, loud=True)
s.drum(ROLL % (2, "v5"), S(16, .3), .7, 2.4, swell=(.05, 1.2), fade=.004); s.end()
# 17: only wax and flame, then the ding (an effect). 18: true silence (the mix gate).

# ===== 19: knocks (effects); from "It's me" one warm thin fiddle line (hope); 20: low strings, bows only; 21: the hit on his back
me = W("L15", "me")
s = Seg("19 hope line", me, 0, -22, stop=S(20, .1), damp=.25)
for q, (n, dt, dd) in enumerate([("A4", 0, .5), ("D5", .52, .5), ("F#5", 1.0, .62), ("A5", 1.64, 1.0), ("G5", 2.7, .4)]):
    if S(20, .1) - (me + dt) > .1: s.note("fid", n, me + dt, dd, g=.55, att=.03, rel=.2, swell=(1, .8))
s.end()
s = Seg("20 low bows", S(20), 0, -21, stop=S(21, .25), damp=.2)
for j, (inst, n, dt, gl) in enumerate([("cbs", "D2", 0, .4), ("vcs", "A2", .4, -.6), ("vls", "D3", .8, .5)]):
    s.note(inst, n, S(20, dt), 1.6, g=.5, att=.4, rel=.35, swell=(.3, 1), glide=gl, loud=j == 0)
s.note("cbs", "Eb2", S(20, 1.2), 1.0, g=.5, att=.35, rel=.3, swell=(.2, 1), glide=.5); s.end()
hit = S(21, .35)
s = Seg("21 hit on his back", hit, 1.6, -13)
s.drum(BD % "fff_1", hit, .95, 1.2); s.note("cbs", "D2", hit, 1.0, g=.9, att=.005, rel=.3, swell=(1.4, .2), loud=True, hum=False); s.note("vc", "Eb2", hit, .8, g=.6, att=.005, rel=.2, swell=(1.4, .2), loud=True, hum=False); s.end()
# 22: held-breath tremolo, very soft; 23: two fiddles, one left, one right, drifting a quarter tone apart; 24: strings climb to 25
s = Seg("22 held breath", S(22, .1), 0, -26, stop=E(22), damp=.12)
s.note("vln", "E6", S(22, .1), E(22) - S(22, .1), g=.4, att=.9, rel=.1, swell=(.15, 1.0)); s.note("vln", "F6", S(22, .5), E(22) - S(22, .5), g=.28, att=.9, rel=.1, swell=(.1, .9)); s.end()
s = Seg("23 two fiddles", S(23), 0, -20, stop=E(23), damp=.1)
d23 = E(23) - S(23)
s.note("fid", "A4", S(23), d23, g=.7, att=.3, rel=.1, swell=(.5, 1.1), glide=-.25, pan=-.9, hum=False)
s.note("fid", "A4", S(23, .03), d23, g=.7, att=.3, rel=.1, swell=(.5, 1.1), glide=.25, pan=.9, hum=False); s.end()
s = Seg("24 climb", S(24), 0, -19, stop=E(24), damp=.012)
steps = ["D3", "Eb3", "E3", "F3", "F#3", "G3", "Ab3", "A3"]; dt = (E(24) - S(24) - .4) / len(steps)
for j, n in enumerate(steps):
    t = S(24, .1 + j * dt); inst = ["vcs", "vls", "vc", "vns"][j % 4]
    s.note(inst, n, t, E(24) - t, g=.28 + .05 * j, att=.25, rel=.004, swell=(.3, 1.0 + .08 * j), glide=.7, loud=j > 3)
s.end()
# 25: the fiddle tries to start the warm tune and is cut off twice (he cannot speak)
for q, (t0, cut) in enumerate([(S(25, .05), S(25, .8)), (S(25, 1.35), S(26, -.05))]):
    s = Seg(f"25 fiddle try {q + 1}", t0, 0, -20, stop=cut, damp=.02)
    tune(s, t0, cut + 1.0, mode="thin", gm=1.1); s.end()
# 26: a low string swells to the lock; dead at events.unlock
s = Seg("26 to the lock", S(26, .05), 0, -22, stop=EV["unlock"][0], damp=.008)
s.note("cbs", "D2", S(26, .05), EV["unlock"][0] - S(26, .05), g=.7, att=.9, rel=.004, swell=(.2, 1.4), loud=True); s.note("vls", "A3", S(26, .4), EV["unlock"][0] - S(26, .4), g=.4, att=.8, rel=.004, swell=(.1, 1.4), glide=.5); s.end()

# ===== 27-28: the hug: the full warm tune (the biggest and loveliest), then soft, cut in the middle of a note at the second boot step
hug, cutt = W("L21", "I'm"), EV["boots"][2][1]
RB = .345
s = Seg("27-28 warm tune full", hug, 0, -12, stop=cutt, damp=.012)
tune(s, hug, cutt + 1.0, beat=RB, mode="full", gm=1.0, soft_from=E(27, 0) + 0.0)
for q, n in enumerate(["D3", "A3", "D4", "F#4", "A4", "D5"]): s.note("harp", n, hug + .03 * q, 1.5, g=.4, att=.002, rel=.5)
s.end()
# 29-31: only the three sounds. 32: nothing under the line (the scrape is laid in the mix, after it)

# ===== 33: two low col legno hits: the boots leave the floor, the elbows bend
for j, t in enumerate([LIFT, ELBOW]):
    s = Seg(f"33 col legno {j + 1}", t, .9, -17)
    wood(s, t, g=.9, p=CLAVES, rate=.75); wood(s, t + .004, g=.8, p=CLICK, rate=.7); s.note("cbp", "D2" if j == 0 else "Eb2", t, .7, g=.9, att=.001, rel=.2, loud=True, hum=False); s.end()
# ===== 34: low brass + strings swell up and up to the jaw, a high cluster of fiddles sliding up; dead at events.lockLast
LK = EV["lockLast"][0]; a34 = S(34, .15)
s = Seg("34 unfolding", a34, 0, -9, stop=LK, damp=.004)
for j, (inst, n, dt, gl) in enumerate([("tuba", "D2", 0, 2), ("tbn", "A2", .3, 3), ("cbs", "D2", .1, 3), ("vcs", "A2", .5, 5), ("tbn", "D3", .9, 4), ("vls", "D3", 1.0, 6), ("vc", "F3", 1.4, 6), ("horn", "A3", 1.7, 4)]):
    t = S(34, .15 + dt); s.note(inst, n, t, LK - t, g=.45 + .05 * j, att=1.2 - .1 * j, rel=.004, swell=(.08, 1.6), glide=gl, loud=True)
for j, (n, dt) in enumerate([("A5", 1.4), ("Bb5", 1.55), ("B5", 1.7), ("C6", 1.9), ("Db6", 2.1)]):
    t = S(34, dt); s.note("vln", n, t, LK - t, g=.28 + .05 * j, att=.9, rel=.004, swell=(.05, 1.5), glide=5 + j * .5, loud=True, pan=(j - 2) * .3); s.note("fid", n, t + .1, LK - t, g=.3, att=.8, rel=.004, swell=(.05, 1.5), glide=6, loud=True, pan=(2 - j) * .3)
s.drum(ROLL % (2, "v5"), S(34, 1.0), .7, 3.3, swell=(.04, 1.3), fade=.004); s.end()

OUT = OUT[:int(END * SR)]
peak = np.abs(OUT).max(); SCALE = min(1.0, .89 / peak); OUT *= SCALE
tmp = "/tmp/vardoger-score.wav"; wavfile.write(tmp, SR, OUT.astype(np.float32))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "6", HERE + "/score.ogg"], check=True)
json.dump({"scale": round(float(SCALE), 4), "beat": B, "lift": round(LIFT, 3), "elbow": round(ELBOW, 3), "knocks34": [round(k, 3) for k in KNOCKS34], "segments": [[n, round(a, 3), round(b, 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"))
for r in ROWS: print(f"{r[0]:28s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]} dB")
print("score.ogg", round(len(OUT) / SR, 2), "s, scale", round(float(SCALE), 3), "beat", B)
