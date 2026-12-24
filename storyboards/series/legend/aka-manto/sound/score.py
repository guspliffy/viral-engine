#!/usr/bin/env python3
# Red or blue? (Aka Manto): THE SCORE. Recorded instruments only (VSCO 2 CE + VCSL, both CC0), no synth, no hum, no music box.
#   git clone --depth 1 --filter=blob:none --sparse https://github.com/sgossner/VSCO-2-CE out/instruments/vsco   (then `git sparse-checkout set --no-cone <the folders in INST + Percussion/Timpani, VSCO 1 Percussion/...>`)
#   git clone --depth 1 --filter=blob:none --sparse https://github.com/sgossner/VCSL out/instruments/vcsl
#   nice -n 19 python3 storyboards/series/legend/aka-manto/sound/score.py out/instruments
# -> sound/score.ogg + score.json (mono, the board's 1x clock from timing.json; every time is computed from shots, words and keys).
# The two ideas:  THE QUESTION = two plucked notes, B4 on "Red" and Bb4 (a semitone lower) on "blue" (shots 1, 9 low tremolo, 29).
#                 THE WARM WRONG CHORD = G major (G B D, strings) with one wrong note, Ab (8, 17); the same chord WITHOUT it, full
#                 and beautiful, as an 8-bar tune (22-24); in 25 the Ab comes in and the whole chord glides down a semitone.
# Japan: koto-like = Dan Tranh (VCSL), shakuhachi-like = breathy flute, taiko-like = giant mallet drum + bass drum.
import importlib.util, json, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END = TJ["end"]
S = lambda n, s=0.0: SH[n]["t0"] + s
E = lambda n, s=0.0: SH[n]["t1"] + s
def FR(n, k, s=0.0): return next(f[1] for f in SH[n]["framings"] if f[0] == k) + s
def W(i, word, s=0.0): return next(w[1] for w in TJ["lines"][i]["words"] if w[0].lower().startswith(word.lower())) + s
def VE(i, s=0.0): return TJ["lines"][i]["voEnd"] + s

V = "(v\\d)"
hc.INST = {   # folder, note + loudness in the file name, quiet tag, loud tag, semitones the names are off
    "vln": ("Strings/Violin Section/susVib", r"_([A-G]#?\d)_" + V, "v1", "v2", 12), "vlt": ("Strings/Violin Section/Trem", r"_([A-G]#?\d)_" + V, "v1", "v2", 12),
    "vla": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_" + V, "v1", "v2", 12), "vc": ("Strings/Cello Section/trem", r"_([A-G]#?\d)_" + V, "v1", "v2", 12),
    "vcs": ("Strings/Cello Section/susvib", r"_([A-G]#?\d)_" + V, "v1", "v3", 12), "cbs": ("Strings/Solo Contrabass/SusVib", r"_([A-G]#?\d)_" + V, "v1", "v3", 12),
    "cb": ("Strings/Solo Contrabass/Trem", r"_([A-G]#?\d)_" + V, "v1", "v2", 12), "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_" + V + "_rr1", "v1", "v3", 12),
    "flt": ("Woodwinds/Flute/susNV", r"_([A-G]#?\d)_" + V, "v1", "v3", 12),
    "horn": ("Brass/F Horn/sus", r"_sus_([A-G]#?\d)_" + V, "v1", "v2", 12), "tbn": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_" + V, "v1", "v2", 12), "tuba": ("Brass/Tuba/sus", r"_([A-G]#?\d)_" + V, "v1", "v2", 12),
    "lut": ("../vcsl/Chordophones/Zithers/Dan Tranh/Normal", r"^([A-G]#?\d)_(ff|mf)_", "mf", "ff", 12),
    "psp": ("../vcsl/Chordophones/Zithers/Psaltery, Bowed and Plucked/Pluck", r"_([A-G]#?\d)_()", "", "", 12),
    "harp": ("../vcsl/Chordophones/Composite Chordophones/Folk Harp", r"Normal_([A-G]#?\d)_" + V, "v2", "v3", 12)}
hc.PLUCK = {"cbp", "lut", "psp", "harp"}
BD, GIANT, TIMP = hc.BD, hc.GIANT, hc.TIMP
bank = hc.Bank(sys.argv[1] + "/vsco")

seed = [31]
def rnd():
    seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
OUT = np.zeros(int((END + 4) * SR)); ROWS = []

class Seg:
    """one passage: t0 on the board; stop = strings damped there (dead); db = level of its loudest 400 ms; lp = lowpass (the tent)"""
    def __init__(s, name, t0, length, db, stop=None, damp=0.05, lp=0):
        s.name, s.t0, s.db, s.stop, s.damp, s.lp = name, t0, db, stop, damp, lp
        s.c = hc.Cue(bank, (stop - t0) if stop else length)
    def note(s, inst, n, t, dur, g=.5, hum=True, **k):
        u = t - s.t0 + (.012 * rnd() if hum else 0); s.c.note(inst, n, max(0, u), dur, g=g * (1 + .1 * rnd() if hum else 1), **k)
    def drum(s, p, t, g=.8, **k): s.c.drum(p, max(0, t - s.t0), g, **k)
    def end(s):
        x = s.c.done(bool(s.stop)).mean(1)
        if s.lp: x = sosfilt(butter(2, s.lp, "low", fs=SR, output="sos"), x)
        if s.stop:
            x = x[:int((s.stop - s.t0) * SR)]; k = int(s.damp * SR); x[-k:] *= np.linspace(1, 0, k) ** 2
        w = int(.4 * SR); e = np.convolve(x * x, np.ones(w) / w, "same"); x = x * 10 ** (s.db / 20) / (np.sqrt(e.max()) + 1e-12)
        i = int(s.t0 * SR); n = min(len(x), len(OUT) - i); OUT[i:i + n] += x[:n]
        ROWS.append((s.name, s.t0, s.stop or s.t0 + len(x) / SR, s.db))

def warm(s, t, until, wrong_at=None, g=1.0, att=1.2, brass=False, lowest=True):
    """THE WARM CHORD, G major: cello G2 D3, viola B3 D4, violins G4 B4 D5 (+ bass G1). wrong_at = when the wrong inner note Ab2/Ab3 comes in."""
    d = until - t
    if lowest: s.note("cbs", "G1", t, d, g=.55 * g, swell=(.3, 1), att=att, rel=.5)
    for inst, ns, gg in [("vcs", ["G2", "D3"], .6), ("vla", ["B3", "D4"], .5), ("vln", ["G4", "B4", "D5"], .38)]:
        for j, n in enumerate(ns): s.note(inst, n, t + .03 * j, d - .03 * j, g=gg * g, swell=(.3, 1), att=att, rel=.5, pan=(j - .5) * .3)
    if brass: s.note("horn", "G3", t + .3, d - .3, g=.4 * g, swell=(.2, 1), att=att, rel=.5)
    if wrong_at:
        dw = until - wrong_at
        s.note("vcs", "Ab2", wrong_at, dw, g=.5 * g, swell=(.1, 1.1), att=.5, rel=.4, hum=False); s.note("vla", "Ab3", wrong_at + .1, dw - .1, g=.35 * g, swell=(.1, 1.1), att=.6, rel=.4, hum=False)
def drum(s, t, g, big=False):
    s.drum(GIANT % ("ff_1" if big else "f_1"), t, g); s.drum(BD % ("fff_1" if big else "f_1"), t, g * .85)

# ==== 1: low strings short bowed, then THE QUESTION: pluck B4 on "Red", Bb4 (a semitone lower) on "blue"
s = Seg("1 low strings", S(1), 1.4, -23, stop=S(1, .55), damp=.25)
s.note("vcs", "G2", S(1, .02), .5, g=.7, swell=(.5, 1.1), att=.12, rel=.15); s.note("cbs", "G1", S(1, .04), .5, g=.6, swell=(.5, 1.1), att=.12, rel=.15); s.end()
s = Seg("1 question", S(1), 3.0, -20, stop=E(1), damp=.3)
s.note("lut", "B4", W("L01", "Red", .02), 2.0, g=.95, att=.002, hum=False); s.note("lut", "Bb4", W("L01", "blue", .02), 2.0, g=.95, att=.002, hum=False); s.end()
# 2: nothing but the drop (a sound effect), then one deep string stroke
s = Seg("2 deep stroke", S(2, .6), 2.4, -17, stop=S(3, .2), damp=.3)
s.note("cbs", "G1", S(2, .6), 2.2, g=.9, swell=(1.3, .1), att=.006, rel=.4, loud=True, hum=False); s.note("vcs", "G2", S(2, .62), 2.0, g=.7, swell=(1.3, .1), att=.006, rel=.4, loud=True, hum=False); s.end()
# 3: a flute with only breath (low, soft, no vibrato), stops when her breath is gone
gone = W("L03", "takes", .78)
s = Seg("3 breath flute", S(3, .15), 0, -27, stop=gone, damp=.3)
s.note("flt", "D5", S(3, .15), gone - S(3, .15) - .6, g=.6, swell=(.2, 1), att=.55, rel=.3, glide=-.3, hum=False); s.note("flt", "C5", W("L03", "and"), gone - W("L03", "and"), g=.5, swell=(.9, .3), att=.3, rel=.3, hum=False); s.end()
# 4: strings slide down with him, low brass at the end
s = Seg("4 slide down", S(4, .1), 0, -20, stop=E(4), damp=.05)
for inst, n, g in [("cbs", "G2", .8), ("vcs", "D3", .6), ("vla", "B3", .45)]: s.note(inst, n, S(4, .1), E(4) - S(4, .1), g=g, swell=(.15, 1.1), glide=-7, att=.5, rel=.05, loud=True)
for inst, n, g in [("tuba", "G1", .7), ("tbn", "D2", .5)]: s.note(inst, n, E(4, -1.1), 1.1, g=g, swell=(.05, 1.3), att=.5, rel=.04, loud=True)
s.end()
# 5: three plucked counts, one per bucket, the third unresolved (F# wants G and never gets it)
s = Seg("5 three counts", S(5), 6.2, -21, stop=E(5), damp=.5)
for t, n in [(FR(5, "A", .3), "G4"), (FR(5, "B", .05), "D5"), (FR(5, "C", .05), "F#5")]: s.note("lut", n, t, 2.5, g=.9, att=.002, hum=False)
s.end()
# 6: strings rise, very slowly, thin
s = Seg("6 thin rise", S(6, .2), 0, -25, stop=E(6), damp=.06)
s.note("vln", "A5", S(6, .2), E(6) - S(6, .2), g=.6, swell=(.06, 1.2), glide=2, att=1.0, rel=.05, loud=True); s.note("vla", "E5", S(6, .6), E(6) - S(6, .6), g=.5, swell=(.05, 1.1), glide=2, att=1.0, rel=.05); s.end()
# 7: drums from the first step, HIT on "cloak"; the fold opens (+.4)
cloak = W("L07", "cloak")
s = Seg("7 drums + HIT", S(7), 0, -13, stop=E(7, -.1), damp=.3)
for i, t in enumerate([.05, .4, .72, 1.0]): drum(s, S(7, t), .45 + .12 * i)
drum(s, cloak, 1.0, True); s.drum(TIMP % (1, "v3"), cloak + .01, .9)
for n in ["G1", "D2", "Ab2", "G3"]: s.note("vc", n, cloak, 1.6, g=.8, swell=(1.4, .1), att=.004, rel=.4, loud=True, hum=False)
drum(s, cloak + .42, .35); drum(s, cloak + 1.35, .3); drum(s, cloak + 2.2, .25)
s.note("tuba", "G1", cloak + .4, E(7, -.1) - cloak - .4, g=.6, swell=(.1, 1.1), att=.6, rel=.2, loud=True); s.end()
# 8: THE WARM WRONG CHORD, soft: warm from the start, the wrong note comes in on "cold"; snatched away with the hand
snatch = VE("L08", -.5 + .2)
s = Seg("8 warm wrong chord", S(8, .1), 0, -22, stop=snatch, damp=.15)
warm(s, S(8, .1), snatch + .3, wrong_at=W("L08", "cold", -.1)); s.end()
# 9: the question's two notes, low tremolo; it holds and stops dead on "Yellow!"
dead = W("L10", "Yellow", -.01)
s = Seg("9 question low", W("L09", "Red", -.05), 0, -17, stop=dead, damp=.03)
s.note("vc", "B2", W("L09", "Red", -.05), W("L09", "blue", .06) - W("L09", "Red", -.05), g=.8, swell=(.4, 1), att=.12, rel=.1, loud=True); s.note("cb", "B1", W("L09", "Red"), 1.0, g=.7, swell=(.4, 1), att=.12, rel=.1)
t = W("L09", "blue", -.02)
s.note("vc", "Bb2", t, dead - t, g=.9, swell=(.6, 1.5), att=.1, rel=.02, loud=True); s.note("cb", "Bb1", t, dead - t, g=.8, swell=(.6, 1.5), att=.12, rel=.02, loud=True)
s.note("vlt", "Bb4", t + .3, dead - t - .3, g=.4, swell=(.1, 1.3), att=.5, rel=.02, loud=True); s.end()
# 10: real silence from "Yellow!"
# 11-12: drums, strings, up; full orchestra; dead at the end of 12 (the gloves stop)
top = E(12)
s = Seg("11-12 up", S(11), 0, -11, stop=top, damp=.02)
t, i = S(11, .1), 0
while t < S(12, -.1):
    drum(s, t, min(1, .38 + .05 * i), big=(i % 4 == 0)); t += max(.4, .64 - .045 * i); i += 1
while t < top - .12:
    drum(s, t, min(1, .55 + .05 * (i - 6)), big=True); t += .3 if t < W("L12", "it") else .2; i += 1
for inst, n, g, a in [("cb", "G1", .8, 0), ("vc", "G2", .8, .2), ("vc", "Ab2", .6, 1.5), ("vlt", "D5", .5, .5), ("vlt", "Ab5", .45, 1.8), ("vla", "B3", .5, .4)]:
    s.note(inst, n, S(11, a), top - S(11, a), g=g, swell=(.08, 1.4), glide=2 if inst in ("vlt", "cb") else 1, att=.7, rel=.02, loud=True)
for inst, n, g in [("tuba", "G1", .8), ("tbn", "D2", .6), ("horn", "G3", .55), ("tbn", "Ab2", .5)]: s.note(inst, n, S(12, -.4), top - S(12, -.4), g=g, swell=(.15, 1.3), att=.35, rel=.02, loud=True)
for t, big in [(W("L12", "No"), 1), (W("L12", "it", -.02), 1)]:
    drum(s, t, 1.0, True); s.drum(TIMP % (2, "v4"), t, .8)
    for n in ["G1", "Ab1", "D2"]: s.note("cbs", n, t, .8, g=.6, swell=(1.3, .5), att=.004, rel=.1, loud=True, hum=False)
s.end()
# 13: silence, one drop (a sound effect)
# 14: a big low stroke; then in the blue everything is muffled and close
cut = FR(14, "B")
s = Seg("14 stroke", S(14), 0, -13, stop=cut, damp=.02)
s.drum(BD % "fff_1", S(14, .02), 1.0); s.drum(GIANT % "ff_1", S(14, .02), .8); s.drum(hc.GONG % "f", S(14, .04), .35, dur=3.5, rate=.8)
s.note("cbs", "G1", S(14), 3.4, g=.9, swell=(1.3, .15), att=.006, rel=.3, loud=True, hum=False); s.note("vcs", "G2", S(14, .02), 3.2, g=.8, swell=(1.3, .15), att=.006, rel=.3, loud=True, hum=False); s.end()
s = Seg("14B muffled", cut, 0, -25, stop=E(14), damp=.1, lp=900)
s.note("cbs", "G1", cut, E(14) - cut, g=.8, swell=(.3, 1.2), att=.5, rel=.1, loud=True); s.note("vc", "G2", cut + .2, E(14) - cut - .2, g=.6, swell=(.1, 1.3), att=.8, rel=.1); s.end()
# 15: only one bowed harmonic (the two breaths are sound effects)
s = Seg("15 harmonic", S(15, .35), 3.2, -29, stop=E(15), damp=.4, lp=3000)
s.note("vln", "D6", S(15, .35), 2.6, g=.6, swell=(.05, 1.1), att=1.0, rel=.8, hum=False); s.end()
# 16: a low string line rises with her, determined, to a real chord at voEnd (G major, true)
real = VE("L16")
s = Seg("16 line + chord", W("L16", "You"), 0, -19, stop=E(16), damp=.15, lp=3500)
line = [("G2", "You"), ("A2", "let"), ("B2", "go"), ("D3", "can't"), ("E3", "have"), ("G3", "unless"), ("A3", "take")]
for j, (n, w) in enumerate(line):
    t = W("L16", w, -.02); nx = W("L16", line[j + 1][1], .1) if j + 1 < len(line) else real + .1
    s.note("vcs", n, t, nx - t, g=.5 + .09 * j, swell=(.5, 1.1), att=.07, rel=.12, loud=j > 2); s.note("cbs", midi(n) - 12, t, nx - t, g=.5 + .06 * j, swell=(.5, 1.1), att=.08, rel=.12, loud=j > 2)
warm(s, real, E(16), g=1.5, att=.06, brass=True); s.end()
# 17: the warm wrong chord again, closer (louder, horn in it); the wrong note comes in on "freezing"; the warm light dies in .3 s
warm_end = S(18, .3)
s = Seg("17 warm wrong chord", S(17, .2), 0, -19, stop=warm_end, damp=.28)
warm(s, S(17, .2), warm_end + .3, wrong_at=W("L17", "freezing", -.05), g=1.1, att=.7, brass=True); s.end()
# 18: silence under the line, HIT at voEnd, silence
hit = VE("L18")
s = Seg("18 HIT", hit, 0, -11, stop=S(19, -.01), damp=.08)
s.drum(BD % "fff_1", hit, 1.0); s.drum(GIANT % "ff_1", hit, .8)
for n, inst in [("G1", "cbs"), ("G2", "vcs"), ("D3", "vcs")]: s.note(inst, n, hit, .6, g=.8, swell=(1.3, .5), att=.004, rel=.05, loud=True, hum=False)
s.end()
# 19: only one held soft string (the rain and the clink are sound effects); it is still there when the first chord blooms
s = Seg("19 held string", S(19, .5), 0, -27, stop=S(20, .6), damp=.4)
s.note("vla", "D4", S(19, .5), S(20, .6) - S(19, .5), g=.6, swell=(.2, 1), att=1.0, rel=.4, hum=False); s.end()
# 20: the first warm chord (G B D, no wrong note), soft; one clink in it
s = Seg("20 first warm chord", S(20, .1), 0, -23, stop=E(20, .3), damp=.5)
warm(s, S(20, .1), E(20, .4), g=1.0, att=1.1, lowest=False); s.end()
# 21: one plucked note when he holds out the coat (B4: the "red" note); then only rain
s = Seg("21 one pluck", S(21, 1.5), 3.2, -23, stop=E(21), damp=.3)
s.note("lut", "B4", S(21, 1.5), 2.5, g=.9, att=.002, hum=False); s.end()
# 22: one held string, bowed and moving (G up a tone), it becomes the tune's first note
T0, T1 = VE("L21"), S(25)
s = Seg("22 moving string", S(22, .3), 0, -24, stop=T0 + .3, damp=.3)
s.note("vla", "G3", S(22, .3), T0 + .3 - S(22, .3), g=.7, swell=(.2, 1), glide=2, att=1.0, rel=.3, hum=False); s.end()
# 23-24: THE BEAUTIFUL ONE: 8 bars of 6/8 (2 beats a bar, G major pentatonic), strings, flute from bar 5, full by the end
B = (T1 - T0) / 16
MEL = [("A4", 1), ("B4", 1), ("D5", 2), ("B4", 1), ("A4", 1), ("G4", 2), ("A4", 1), ("B4", 1), ("D5", 1), ("E5", 1), ("D5", 1), ("B4", 1)]
BASS = ["G2", "E2", "C2", "G2", "G2", "E2", "D2", "G2"]; PAD = [["B3", "D4"], ["G3", "B3"], ["G3", "E4"], ["B3", "D4"], ["B3", "D4"], ["G3", "B3"], ["A3", "F#4"], ["B3", "D4"]]
s = Seg("23-24 the tune", T0, 0, -13, stop=T1 - .02, damp=.02)
t = T0
for j, (n, ln) in enumerate(MEL):
    bar = int((t - T0) / (2 * B) + 1e-6); g = .45 + .07 * bar
    s.note("vla" if bar < 2 else "vln", n, t, ln * B + .25, g=g * 1.1, swell=(.8, 1), att=.08, rel=.3, loud=bar > 4)
    if bar >= 2: s.note("vla", n, t + .01, ln * B + .2, g=g * .5, att=.1, rel=.3)
    if bar >= 4: s.note("flt", midi(n) + 12 - 12, t + .02, ln * B + .2, g=g * .9, swell=(.8, 1), att=.1, rel=.25, loud=bar > 5)
    t += ln * B
for b in range(8):
    tb = T0 + b * 2 * B; g = .4 + .08 * b
    s.note("vcs", BASS[b], tb, 2 * B + .2, g=g, swell=(.7, 1), att=.12, rel=.3); s.note("cbs", midi(BASS[b]) - 12, tb, 2 * B + .2, g=g * .8, att=.14, rel=.3)
    for q, n in enumerate(PAD[b]): s.note("vla" if q == 0 else "vln", n, tb + .03 * q, 2 * B, g=g * .7, swell=(.8, 1), att=.25, rel=.3, loud=b > 4)
    if b >= 3: s.note("harp", n if False else PAD[b][0], tb + B, .9, g=.2 + .03 * b, att=.002, rel=.2)
s.end()
# 25: the chord holds (full, G major), the wrong note comes in on "every" as the light climbs, the whole chord tips over a semitone down, brass under it
every, blk = W("L24", "every"), W("L24", "black", .6)
s = Seg("23-25 the chord", T1 - 2 * B, 0, -12, stop=E(25, .1), damp=.25)
tip = every - .05
warm(s, T1 - 2 * B, tip + .15, g=1.7, att=.1, brass=True)
for inst, ns, g in [("cbs", ["G1"], .9), ("vcs", ["G2", "D3"], .8), ("vla", ["B3", "D4"], .7), ("vln", ["G4", "B4", "D5"], .6), ("horn", ["G3"], .6)]:
    for n in ns: s.note(inst, n, tip, E(25, .1) - tip, g=g * 1.7, swell=(1, 1.35), glide=-1, att=.08, rel=.05, loud=True, hum=False)
for inst, n, g in [("vcs", "Ab2", .8), ("vla", "Ab3", .6), ("vln", "Ab4", .5)]: s.note(inst, n, tip + .05, E(25, .1) - tip - .05, g=g * 1.7, swell=(.05, 1.4), glide=-1, att=.7, rel=.05, loud=True, hum=False)
for inst, n, g in [("tuba", "G1", .9), ("tbn", "D2", .8), ("tbn", "Ab2", .7), ("tuba", "Ab1", .7)]: s.note(inst, n, tip + .3, E(25, .1) - tip - .3, g=g, swell=(.05, 1.4), glide=-1, att=.8, rel=.05, loud=True, hum=False)
s.end()
# 26: a drum per button (the five clicks, .22 s each from voEnd), heavier each time; low strings on the last
btn = [VE("L25") + .22 * i for i in range(5)]
s = Seg("26 drum per button", btn[0] - .02, 0, -13, stop=E(26), damp=.1)
for i, t in enumerate(btn):
    drum(s, t, .5 + .12 * i, big=(i >= 3)); s.note("cbs", "G1" if i % 2 == 0 else "Ab1", t, .6, g=.4 + .12 * i, swell=(1.3, .3), att=.005, rel=.05, loud=True)
for n in ["G1", "D2", "G2"]: s.note("vcs", n, btn[4], E(26) - btn[4], g=.8, swell=(1.3, .8), att=.01, rel=.05, loud=True, hum=False)
s.end()
# 27: the breath in, no music
# 28: brass low, the keys fall on stone, a deep string line up to the last word
fall = TJ["keys"]["28"][0]; end28 = VE("L27", .15)
s = Seg("28 brass + line", S(28, .05), 0, -15, stop=end28, damp=.12)
for inst, n, g in [("tuba", "G1", .8), ("tbn", "D2", .6), ("tbn", "G2", .45)]: s.note(inst, n, S(28, .05), end28 - S(28, .05), g=g, swell=(.2, 1.1), att=1.2, rel=.1, loud=True)
s.note("cbs", "G1", fall, .9, g=1.0, swell=(1.3, .5), att=.004, rel=.1, loud=True, hum=False)
line = [("G2", fall), ("A2", W("L27", "It", 0)), ("B2", W("L27", "was", 0) + .0), ("D3", W("L27", "the", 0) + .0), ("G3", W("L27", "coat", -.02))]
line = [("G2", fall), ("A2", W("L27", "It")), ("B2", W("L27", "It") + .24), ("D3", W("L27", "It") + .52), ("G3", W("L27", "coat", -.02))]
for j, (n, t) in enumerate(line):
    nx = line[j + 1][1] + .1 if j + 1 < len(line) else end28
    s.note("vcs", n, t, nx - t, g=.5 + .12 * j, swell=(.7, 1.2), att=.06, rel=.1, loud=True); s.note("cbs", midi(n) - 12, t, nx - t, g=.5 + .1 * j, swell=(.7, 1.1), att=.07, rel=.1, loud=True)
s.end()
# 29: silence, the question's two notes on "Red" and "blue" (voice in front), cut dead on the last sample
s = Seg("29 question", W("L28", "Red", -.02), 0, -19, stop=END, damp=.012)
s.note("lut", "B4", W("L28", "Red", .02), 2.5, g=.95, att=.002, hum=False); s.note("lut", "Bb4", W("L28", "blue", .02), 2.5, g=.95, att=.002, hum=False); s.end()

OUT = OUT[:int(END * SR)]
peak = np.abs(OUT).max(); SCALE = min(1.0, .89 / peak); OUT *= SCALE
tmp = "/tmp/aka-manto-score.wav"; wavfile.write(tmp, SR, OUT.astype(np.float32))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "5", HERE + "/score.ogg"], check=True)
json.dump({"scale": round(float(SCALE), 4), "segments": [[n, round(a, 3), round(b, 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"))
for r in ROWS: print(f"{r[0]:24s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]} dB")
print("score.ogg", round(len(OUT) / SR, 2), "s, scale", round(float(SCALE), 3))
