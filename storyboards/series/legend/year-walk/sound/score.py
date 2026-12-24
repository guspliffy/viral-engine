#!/usr/bin/env python3
# The empty seat: THE SCORE. Silence is the instrument: short passages on recorded instruments (VSCO 2 CE + VCSL, both
# CC0), every one placed from timing.json (shot starts, framings, bells, pats, word times), never from a typed time.
# No synth, no hum, no held bed tone. The signature is a low church bell (sfx, in the mix); the score has THE TUNE,
# a cradle song in D minor, 3/4, 8 bars (the same notes in D major when she is happy), a low-string figure of 4 short
# notes ending in a minor second (shot 1 and 32), and strings that stop dead.
#   python3 storyboards/series/legend/year-walk/sound/score.py out/instruments     (folder with vsco/ and vcsl/)
# -> sound/score.ogg (mono, board 1x clock) + sound/score.json. Run again when timing.json moves (about 1 min).
import importlib.util, json, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END = TJ["end"]; BELLS = TJ["bells"]; PATS = TJ["pats"]
S = lambda n, s=0.0: SH[n]["t0"] + s
E = lambda n, s=0.0: SH[n]["t1"] + s
def FR(n, k, s=0.0): return next(f[1] for f in SH[n]["framings"] if f[0] == k) + s
def W(i, word, s=0.0): return next(w[1] for w in TJ["lines"][i]["words"] if w[0].lower().startswith(word.lower())) + s
def WE(i, word, s=0.0): return next(w[2] for w in TJ["lines"][i]["words"] if w[0].lower().startswith(word.lower())) + s
LN = lambda i: TJ["lines"][i]

hc.INST.update({
    "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12),
    "sv": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_([fp])\.wav$", "p", "f", 12),            # the fiddle
    "svp": ("Strings/Solo Violin/Pizz", r"_([A-G]#?\d)_([fp])_RR1", "p", "f", 0),                  # violin plucked (names are true pitch)
    "vlas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)_1", "v1", "v2", 12),
    "horn": ("Brass/F Horn/sus", r"_sus_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "tbn": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "tuba": ("Brass/Tuba/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12)})
hc.PLUCK.update({"cbp", "svp"})
USE = ["psp", "psb", "lut", "harp", "cbp", "svp", "sv", "vcs", "cbs", "vc", "vlas", "spc", "tbn", "tuba", "horn"]
hc.INST = {k: hc.INST[k] for k in USE}
bank = hc.Bank(sys.argv[1] + "/vsco")

seed = [41]
def rnd():
    seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
OUT = np.zeros(int((END + 4) * SR)); ROWS = []

class Seg:
    """one passage: t0 on the board; stop = strings damped there (dead); db = level of its loudest 400 ms"""
    def __init__(s, name, t0, length, db, stop=None, damp=0.05):
        s.name, s.t0, s.db, s.stop, s.damp = name, t0, db, stop, damp
        s.c = hc.Cue(bank, (stop - t0) if stop else length)
    def note(s, inst, n, t, dur, g=.5, hum=True, **k):
        if s.stop and t >= s.stop - .01: return
        u = t - s.t0 + (.012 * rnd() if hum else 0); s.c.note(inst, n, max(0, u), dur, g=g * (1 + .1 * rnd() if hum else 1), **k)
    def drum(s, p, t, g=.8, **k): s.c.drum(p, max(0, t - s.t0), g, **k)
    def end(s):
        x = s.c.done(bool(s.stop)).mean(1)
        if s.stop:
            x = x[:int((s.stop - s.t0) * SR)]; k = int(s.damp * SR); x[-k:] *= np.linspace(1, 0, k) ** 2
        w = int(.4 * SR); e = np.convolve(x * x, np.ones(w) / w, "same"); x = x * 10 ** (s.db / 20) / (np.sqrt(e.max()) + 1e-12)
        i = int(s.t0 * SR); n = min(len(x), len(OUT) - i); OUT[i:i + n] += x[:n]
        ROWS.append((s.name, s.t0, s.stop or s.t0 + len(x) / SR, s.db))

# ---- THE TUNE (D minor, 8 bars of 3): (note, beats). Bars: Dm, Bb, Gm, A, C7, F, A, Dm.
TUNE = [("D5", 1), ("F5", 1), ("A5", 1),  ("Bb5", 2), ("A5", 1),  ("G5", 1), ("F5", 1), ("E5", 1),  ("D5", 3),
        ("E5", 1), ("G5", 1), ("Bb5", 1),  ("A5", 2), ("G5", 1),  ("F5", 1), ("E5", 1), ("C#5", 1),  ("D5", 3)]
BARS_M = [("D2", ["F4", "A4", "D5"]), ("Bb1", ["F4", "Bb4", "D5"]), ("G1", ["G4", "Bb4", "D5"]), ("A1", ["E4", "A4", "C#5"]),
          ("C2", ["E4", "G4", "Bb4"]), ("F2", ["F4", "A4", "C5"]), ("A1", ["E4", "A4", "C#5"]), ("D2", ["F4", "A4", "D5"])]
BARS_D = [("D2", ["F#4", "A4", "D5"]), ("G1", ["G4", "B4", "D5"]), ("G1", ["G4", "B4", "D5"]), ("A1", ["E4", "A4", "C#5"]),
          ("E2", ["E4", "G4", "B4"]), ("D2", ["F#4", "A4", "D5"]), ("A1", ["E4", "A4", "C#5"]), ("D2", ["F#4", "A4", "D5"])]
def maj(n): return {"F": "F#", "Bb": "B"}.get(n[:-1], n[:-1]) + n[-1]
up = lambda n, k: midi(n) + k

def tune(s, t0, until, beat, major=False, mel="sv", mel2=None, bass=True, pah=True, double=False, skip=None, bassoff=None, wrong=None, k0=0, hb=False, rit=0.0, g=.62):
    """beat = seconds per beat (number or f(t)); skip(k) drops a melody note; bassoff(t) True = no bass/chords; wrong={k: semitones}; rit = each beat slower by this share"""
    t, b, k = t0, 0, k0; bars = BARS_D if major else BARS_M
    bf = beat if callable(beat) else (lambda _t: beat); mult = 1.0
    while t < until - .02:
        n, ln = TUNE[k % len(TUNE)]; n = maj(n) if major else n; step = bf(t) * mult
        if not (skip and skip(k, t)):
            m = midi(n) + (wrong or {}).get(k, 0)
            s.note(mel, m, t, ln * step * .96 + .25, g=g, att=.035, rel=.22, swell=(.85, 1.05) if ln > 1 else (1, 1))
            if mel2: s.note(mel2, m - 12 if mel2 == "harp" else m, t + .006, ln * step + .5, g=.3, att=.002, rel=.4)
            if double and ln == 3: s.note(mel, m - (4 if major else 3), t + .02, ln * step * .9, g=.4, att=.06, rel=.25)
        for j in range(ln):
            tb = t + j * bf(t) * mult; bar = bars[(b // 3) % 8]
            if tb >= until - .02: break
            if not (bassoff and bassoff(tb)):
                if b % 3 == 0 and bass: s.note("cbp", bar[0], tb, 1.1, g=.7, att=.002, rel=.3, loud=True)
                if b % 3 and pah:
                    for q, c in enumerate(bar[1]): s.note("harp", c, tb + q * .004, .4, g=.2, att=.002, rel=.12)
            b += 1
        t += ln * step; mult *= 1 + rit * ln; k += 1
    return k

def figure(s, t, db_g=.7, soft=1.0):
    """the low string figure of shot 1 and 32: 4 short notes, a minor second at the end (cello plucked/spiccato)"""
    for i, (n, d, dt) in enumerate([("D3", .22, .0), ("F3", .22, .42), ("A2", .22, .84), ("Ab2", .5, 1.24)]):
        s.note("spc", n, t + dt, d, g=db_g * soft * (1.0 if i < 3 else 1.2), att=.002, loud=i == 3)
        s.note("cbp", midi(n) - 12, t + dt, .5, g=.7 * soft, att=.002, loud=i == 3)

# ================= 1-3: the impossible picture: only the figure, one high note
s = Seg("1 low figure", S(1, 1.2), 2.2, -20, stop=E(1) + .02, damp=.04); figure(s, S(1, 1.2)); s.end()
s = Seg("2 figure under L02", W("L02", "can't", -.05), 2.4, -27, stop=S(2, 1.35)); figure(s, W("L02", "can't", -.05), soft=.8); s.end()
ear = S(2, 1.7)
s = Seg("2 high note, breaks off with the ear", S(2, .95), 1.0, -25, stop=ear, damp=.015)
s.note("sv", "E6", S(2, .95), 1.0, g=.6, swell=(.15, 1.5), att=.35, rel=.004, glide=.35, hum=False); s.end()
# ================= 4-5: THE TUNE, slow, warm and thin; stops when the cough stops
cough_stop = WE("L05", "child", .2); a = S(4, .15)
s = Seg("4-5 cradle tune (2 bars)", a, 0, -21, stop=cough_stop, damp=.06)
tune(s, a, cough_stop, (cough_stop - a) / 6.0, mel="sv", mel2="harp", pah=False, bass=False, g=.55)
s.end()
s = Seg("4-5 harp bass", a, 0, -26, stop=cough_stop, damp=.06)
bt = (cough_stop - a) / 6.0
for i, (bn, ch) in enumerate([("D2", ["F4", "A4", "D5"]), ("Bb1", ["F4", "Bb4", "D5"])]):
    s.note("cbp", bn, a + i * 3 * bt, 1.4, g=.7, att=.002, loud=True)
    for j in (1, 2):
        for q, c in enumerate(ch): s.note("harp", c, a + (i * 3 + j) * bt + q * .004, .5, g=.2, att=.002, rel=.2)
s.end()
# ================= 6-7: walking plucks, a second rhythm for the saw, the fir, the circle, silence
STEP = .56
s = Seg("6 walk plucks", S(6, .1), 0, -21, stop=E(6), damp=.03)
t, i = S(6, .1), 0
while t < E(6) - .1:
    s.note("cbp", ["D2", "A1"][i % 2], t, .6, g=.8, att=.002, loud=True); t += STEP; i += 1
s.end()
s = Seg("6 saw rhythm (faster)", S(6, .8), 0, -23, stop=E(6), damp=.03)
t, i = S(6, .8), 0
while t < E(6) - .1:
    u = (t - S(6, .8)) / max(.1, E(6) - S(6, .8)); s.note("spc", ["Eb2", "Eb2", "E2", "Eb2"][i % 4] if i % 4 else "Eb3", t, .2, g=.5 + .3 * u, att=.002, loud=True); t += .27 - .06 * u; i += 1
s.end()
fall = S(7, .9)
s = Seg("7A string stab, the fir falls", fall, 1.6, -15, stop=FR(7, "B", .0), damp=.1)
for n in ["D2", "Eb2", "A2"]: s.note("vc", n, fall, 1.0, g=.7, swell=(1.3, .1), att=.004, rel=.2, loud=True, hum=False)
s.note("sv", "A5", fall, .9, g=.5, swell=(1.3, .1), att=.004, rel=.2, loud=True, hum=False)
s.drum(hc.BD % "f_1", fall, .6); s.end()
rs, re_ = FR(7, "B"), E(7) - .25
s = Seg("7B plucks run round, stop dead at the sink", rs, 0, -19, stop=re_, damp=.01)
t, i = rs, 0
while t < re_ - .03:
    s.note("svp", midi(["D4", "F4", "A4", "D5", "C5", "A4", "F4", "E4"][i % 8]), t, .25, g=.5 + .03 * i, att=.002, loud=True); t += max(.075, .17 - .008 * i); i += 1
s.end()
# ================= 8: the sow
hit8 = S(8, .2)
s = Seg("8 drum + low brass hit, strings rise", hit8, 2.2, -13, stop=E(8) - .02, damp=.08)
s.drum(hc.BD % "fff_1", hit8, 1.0); s.drum(hc.GIANT % "ff_1", hit8, .7)
for inst, n in [("tuba", "D2"), ("tbn", "A2"), ("tbn", "Eb3")]: s.note(inst, n, hit8, 1.0, g=.7, swell=(1.3, .2), att=.01, rel=.3, loud=True, hum=False)
for j, (inst, n) in enumerate([("vcs", "D3"), ("vcs", "Eb3"), ("sv", "A4"), ("sv", "Bb4")]):
    t0 = hit8 + .3 + .25 * j; s.note(inst, n, t0, E(8) - t0, g=.45, swell=(.2, 1.4), glide=4, att=.4, rel=.01, loud=True)
s.end()
# ================= 9: everything gone but one scraping low string that climbs until the bite
bite = W("L08", "kills", .12)
s = Seg("9 scraping string climbs, stops at the bite", S(9, .2), 0, -22, stop=bite, damp=.02)
for n in ["C2", "Db2"]: s.note("vc", n, S(9, .2), bite - S(9, .2), g=.8, swell=(.25, 1.5), glide=7, att=.6, rel=.004, loud=True, hum=False)
s.end()
# ================= 10: roar + full hit; then only her nose
s = Seg("10A roar hit", S(10), 1.2, -11, stop=FR(10, "B"), damp=.025)
s.drum(hc.BD % "fff_1", S(10, .02), 1.0); s.drum(hc.GIANT % "ff_1", S(10, .02), .8); s.drum(hc.GONG % "f", S(10, .02), .35, dur=1.2, fade=.2)
for inst, n in [("tuba", "C2"), ("tbn", "G2"), ("tbn", "Db3"), ("cbs", "C2"), ("vcs", "Db3")]: s.note(inst, n, S(10, .02), 1.1, g=.7, swell=(1.4, .5), att=.01, rel=.05, loud=True, hum=False)
for n in ["C5", "Db5", "F#5"]: s.note("sv", n, S(10, .03), 1.1, g=.45, swell=(1.4, .6), att=.01, rel=.05, loud=True, hum=False)
s.end()
# ================= 11: descending plucks, one per ember eye, the last alone
s = Seg("11 descending plucks", S(11, .08), 2.4, -22, stop=E(11) - .05, damp=.25)
eyes = ["D6", "C6", "Bb5", "A5", "G5", "F5", "E5"]; t = S(11, .1)
for i, n in enumerate(eyes[:-1]): s.note("psp", n, t, 1.0, g=.6 - .04 * i, att=.002, rel=.3); t += .15 + .008 * i
s.note("psp", eyes[-1], FR(11, "A", .75) , 2.0, g=.6, att=.002, rel=.5); s.end()
# ================= 12-14: bell on time; two low strings a semitone apart in slow bow strokes; frost = bowed psaltery
for n in (12, 13):
    s = Seg(f"{n} two low strings", S(n, .2), 0, -22, stop=E(n) - .05, damp=.2)
    d = E(n) - .05 - S(n, .2)
    s.note("cbs", "D2", S(n, .2), d * .55, g=.9, swell=(.2, 1.1), att=.5, rel=.3, loud=True, hum=False); s.note("vcs", "Eb2" if n == 12 else "D2", S(n, .25), d * .55, g=.8, swell=(.2, 1.1), att=.5, rel=.3, loud=True, hum=False)
    t2 = S(n, .2) + d * .5; s.note("cbs", "Eb2" if n == 13 else "C#2", t2, d * .5, g=.9, swell=(1, .15), att=.4, rel=.3, loud=True, hum=False); s.note("vcs", "D2" if n == 13 else "D2", t2 + .05, d * .5, g=.8, swell=(1, .15), att=.4, rel=.3, loud=True, hum=False)
    s.end()
s = Seg("13 frost: bowed psaltery", S(13, 1.1), 0, -27, stop=E(13), damp=.15)
s.note("psb", "E6", S(13, 1.1), 1.6, g=.5, swell=(.1, 1), att=.7, rel=.3, glide=.2); s.note("psb", "A6", S(13, 2.0), 1.3, g=.4, swell=(.1, 1), att=.6, rel=.3); s.end()
s = Seg("14 frost: bowed psaltery harmonics", S(14, .35), 0, -24, stop=E(14), damp=.05)
for i, n in enumerate(["B6", "E7", "F#6"]): s.note("psb", n, S(14, .35 + .4 * i), 1.0, g=.5, swell=(.1, 1.2), att=.35, rel=.2, glide=.1 * i)
s.end()
# ================= 15: the last stroke: a crack in ONE beat, then nothing
b15 = BELLS["15"][0]
s = Seg("15 crack in one beat", b15, .5, -9, stop=b15 + .34, damp=.03)
s.drum(hc.BD % "fff_2", b15, 1.0); s.drum(hc.GIANT % "ff_1", b15, .6)
for inst, n in [("vc", "C2"), ("vc", "Db2"), ("vc", "F#2")]: s.note(inst, n, b15, .5, g=.8, swell=(1.4, .8), att=.003, rel=.01, loud=True, hum=False)
s.end()
# ================= 16: one low cello stroke per face
for lab, t0, n1, n2, stp in [("baker", S(16, .08), "D2", "A2", FR(16, "B", -.05)), ("teacher", FR(16, "B", .03), "Eb2", "Bb2", E(16))]:
    s = Seg(f"16 cello stroke {lab}", t0, 0, -19, stop=stp, damp=.12)
    s.note("vcs", n2, t0, stp - t0, g=.7, swell=(.2, 1.2), att=.35, rel=.02, loud=True, hum=False)
    s.note("cbs", n1, t0, stp - t0, g=.9, swell=(.2, 1.2), att=.35, rel=.02, loud=True, hum=False); s.end()
# ================= 17: the clock from home (sfx), then the tune's first three notes on one string
t17 = FR(17, "B", .2)
s = Seg("17 first three notes", t17, 0, -24, stop=E(17) - .02, damp=.1)
for i, n in enumerate(["D5", "F5", "A5"]): s.note("sv", n, t17 + i * .9, 1.3 if i < 2 else 2.0, g=.5, att=.05, rel=.3, swell=(.7, 1.1))
s.end()
# ================= 18: one rising bowed psaltery, cut before 19
s = Seg("18 rising psaltery", S(18, .3), 0, -23, stop=E(18) - .04, damp=.015)
s.note("psb", "E5", S(18, .3), E(18) - .04 - S(18, .3), g=.6, swell=(.2, 1.5), glide=7, att=.8, rel=.004, hum=False); s.end()
# ================= 19: first warm chord (D major), the tune in major, 1.5 bars; broken off when the breath leaves her
stop19 = S(20, .5); ch = max(S(19, 1.5), W("L14", "Axel", -.05))
if ch > stop19 - 2.4: ch = stop19 - 2.4
B19 = max(.42, min(.8, (stop19 - ch - .35) / 4.5))
s = Seg("19 warm chord + tune in major", ch, 0, -18, stop=stop19, damp=.012)
for inst, n, g in [("cbs", "D2", .6), ("vcs", "A2", .5), ("vlas", "F#4", .45), ("vlas", "A4", .4), ("vcs", "D3", .45)]: s.note(inst, n, ch, 1.3, g=g, swell=(.5, 1), att=.12, rel=.4)
for q, c in enumerate(["D3", "A3", "D4", "F#4", "A4", "D5"]): s.note("harp", c, ch + q * .05, 1.5, g=.35, att=.002, rel=.5)
tune(s, ch + .35, stop19, B19, major=True, mel="sv", mel2="harp", pah=False, bass=False, g=.6)
s.end()
# 20-22: nothing (the sigh, the cloud, the wait). 22 end: the wood is a sound effect, no music.
# ================= 23: wood, wood, wood, each with a low plucked bass a step lower
s = Seg("23 low plucks under the wood", S(23, .5), 2.2, -19)
for i, (t, n) in enumerate([(S(23, .5), "D2"), (S(23, 1.0), "C2"), (S(23, 1.6), "Bb1")]): s.note("cbp", n, t, 1.4, g=.9, att=.002, loud=True, hum=False)
s.end()
# ================= 24: two pats (sfx), one low string after the second
p2 = PATS["24"][1]
s = Seg("24 one low string after the second pat", p2 + .12, 1.8, -21, stop=E(24) - .02, damp=.2)
s.note("cbs", "D2", p2 + .12, 1.6, g=.9, swell=(.3, 1), att=.3, rel=.4, loud=True, hum=False); s.note("vcs", "D3", p2 + .15, 1.5, g=.5, swell=(.3, 1), att=.3, rel=.4); s.end()
# ================= 25: a low drum with the latch (the door shuts at +1.35)
latch = S(25, 1.35)
s = Seg("25 low drum with the latch", latch, 1.6, -15)
s.drum(hc.BD % "ff_1", latch, .9); s.note("cbs", "D2", latch, .9, g=.6, swell=(1.2, .1), att=.01, rel=.2, loud=True, hum=False); s.end()
# ================= 26-30: the tune whole in D major, dancing; gets faster; a string that does not belong; thins; stops on the first pat
t26 = S(26, .05); stop30 = PATS["30"][0] - .003
l20 = LN("L20"); wrong0, wrong1 = l20["at"] + .1, l20["voEnd"] + .6
bB = FR(28, "B", .0)
def beatf(t):
    if t < S(28): return .5
    u = min(1, (t - S(28)) / max(.5, FR(28, "B") - S(28))); return .5 - .09 * u * (1 if t < bB else 1) if t < bB else .41 + .02 * min(1, (t - bB) / 4)
dsk = lambda k, t: t >= S(29) and k % 3 == 2                 # 29 on: single notes missing
s = Seg("26-30 the tune, full (until 28B)", t26, 0, -17, stop=bB, damp=.02)
k_after = tune(s, t26, bB, beatf, major=True, mel="sv", mel2="harp", double=True, g=.66); s.end()
# find where the full band stopped, so the thin one goes on in the same bar
t, kk = t26, 0
while t < bB - .02:
    n, ln = TUNE[kk % len(TUNE)]; t += ln * beatf(t); kk += 1
s = Seg("28B-30 thin: fiddle + harp, notes missing, stops on the first pat", t, 0, -22, stop=stop30, damp=.012)
tune(s, t, stop30, beatf, major=True, mel="sv", mel2="harp", bass=False, pah=False, skip=dsk, k0=kk, g=.6); s.end()
s = Seg("27 the string that does not belong (E flat)", wrong0, 0, -26, stop=wrong1, damp=.25)
s.note("cbs", "Eb2", wrong0, wrong1 - wrong0, g=.8, swell=(.2, 1.1), att=.5, rel=.2, loud=True, hum=False); s.note("vcs", "Eb3", wrong0 + .2, wrong1 - wrong0 - .2, g=.4, swell=(.1, 1), att=.6, rel=.2); s.end()
s = Seg("28 the string comes nearer, stops thin on 28B", S(28, .3), 0, -21, stop=bB, damp=.02)
s.note("cbs", "Eb2", S(28, .3), bB - S(28, .3), g=.8, swell=(.3, 1.5), glide=3, att=.6, rel=.004, loud=True, hum=False)
s.note("vcs", "E3", S(28, .6), bB - S(28, .6), g=.5, swell=(.2, 1.6), glide=2, att=.8, rel=.004, loud=True, hum=False); s.end()
# ================= 31: silence, boots, laugh; a low string rises under it, cut at the bell
t31 = S(31, .45)
s = Seg("31 low string rises under the laugh", t31, 0, -22, stop=E(31) - .004, damp=.004)
s.note("cbs", "D2", t31, E(31) - t31, g=.9, swell=(.1, 1.6), glide=5, att=1.0, rel=.004, loud=True, hum=False)
s.note("vcs", "A2", t31 + .4, E(31) - t31 - .4, g=.5, swell=(.1, 1.5), glide=5, att=1.0, rel=.004, loud=True, hum=False); s.end()
# ================= 32: bell at 0 (sfx), the figure of shot 1, the tune's first three notes in minor, one swell with her hand, black
b32 = BELLS["32"][0]; hand = W("L25", "dies", .0)
s = Seg("32 figure", b32 + .9, 0, -21, stop=END, damp=.012); figure(s, b32 + .9); s.end()
s = Seg("32 first three notes (minor)", b32 + 1.5, 0, -23, stop=END, damp=.012)
for i, n in enumerate(["D5", "F5", "A5"]): s.note("sv", n, b32 + 1.5 + i * .9, 1.5 if i < 2 else 3.2, g=.5, att=.05, rel=.3, swell=(.7, 1.1))
s.end()
s = Seg("32 one swell with her hand, cut to black", hand - .2, 0, -15, stop=END, damp=.012)
for inst, n in [("cbs", "D2"), ("vcs", "Eb3"), ("tbn", "A2")]: s.note(inst, n, hand - .2, END - hand + .2, g=.7, swell=(.1, 1.5), att=1.0, rel=.004, loud=True, hum=False)
for n in ["A4", "Bb4"]: s.note("sv", n, hand, END - hand, g=.45, swell=(.1, 1.6), glide=2, att=1.0, rel=.004, loud=True, hum=False)
s.drum(hc.GIANT % "mf_1", hand + .6, .5); s.end()

OUT = OUT[:int(END * SR)]
peak = np.abs(OUT).max(); SCALE = min(1.0, .89 / peak); OUT *= SCALE
tmp = "/tmp/year-walk-score.wav"; wavfile.write(tmp, SR, OUT.astype(np.float32))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "5", HERE + "/score.ogg"], check=True)
import hashlib
json.dump({"timing": hashlib.sha1(open(HERE + "/../timing.json", "rb").read()).hexdigest(), "scale": round(float(SCALE), 4), "segments": [[n, round(a, 3), round(b, 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"))
for r in ROWS: print(f"{r[0]:52s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]} dB")
print("score.ogg", round(len(OUT) / SR, 2), "s, scale", round(float(SCALE), 3))
