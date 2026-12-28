#!/usr/bin/env python3
# Mae Nak: THE SCORE. Recorded instruments only, all CC0: no synth, no hum. Every position comes from timing.json; then run nak-mix.mjs.
#   strings, drums: VSCO 2 CE https://github.com/sgossner/VSCO-2-CE | plucked zither (Dan Tranh, stands in for a Thai jakhe), bowed psaltery, wine glasses, gongs, hand bells: VCSL https://github.com/sgossner/VCSL
#   get them: git clone --depth 1 <address> out/instruments/{vsco,vcsl}; needs numpy, scipy
#   nice -n 19 python3 storyboards/series/legend/mae-nak/sound/score.py [out/instruments]   -> sound/zither.ogg (THE LULLABY = MAE NAK), sound/orch.ogg, sound/drum.ogg, sound/score.json
# THE LULLABY, own tune, five notes (D E F# A B), 4 bars:  A. B A F# | E F# E - | A. B D' B | A F# E D
#   its first two notes that fall (A, F#) = a mother calling. 3, 4: only those two | 9: its first bar, one note wrong | 13: whole, with warm strings | 21: slow, the two notes | 29: one single note, and nothing after it
import importlib.util, json, os, subprocess, sys, warnings
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt
warnings.filterwarnings("ignore")
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END = TJ["end"]
S = lambda n, s=0.0: SH[n]["t0"] + s
E = lambda n, s=0.0: SH[n]["t1"] + s
C = lambda k, s=0.0: SH[int("".join(c for c in k if c.isdigit()))]["t0"] + TJ["cues"][k] + s
V0 = lambda i, s=0.0: TJ["lines"][i]["voiced"][0][0] + s
VE = lambda i, s=0.0: TJ["lines"][i]["voEnd"] + s

INS = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else ROOT + "/out/instruments"
hc.INST.update({
    "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12), "czp": ("Strings/Cello Section/pizzT", r"_([A-G]#?\d)_(v\d)_RR1", "v1", "v2", 12), "spa": ("Strings/Viola Section/spic", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12),
    "vas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vns": ("Strings/Violin Section/susVib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vno": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)", "p", "f", 0),
    "tbs": ("Brass/Tenor Trombone/stac", r"_stac_([A-G]#?\d)_(v\d)_rr1", "v2", "v4", 12), "tus": ("Brass/Tuba/stac", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12)})
hc.PLUCK |= {"cbp", "czp", "spa", "tbs", "tus"}
hc.INST = {k: hc.INST[k] for k in "lut psb psp gls vln vla vc cb vcs cbs spc cbp czp spa vas vns vno tbs tus".split()}
bank = hc.Bank(INS + "/vsco")
CLAVE, LOG = "Percussion/Claves1_Hit_v%d_rr1_Sum.wav", "Percussion/LogDrumLo_MedM_v%d_rr1_Sum.wav"
STICK, HAND = "VSCO 1 Percussion/drums/other/ethnic/giant/sticks/EthnicLargeSticks_hit_%s.wav", "VSCO 1 Percussion/drums/other/ethnic/giant/hand/EthnicLargeHand_hit_%s.wav"
VI = hc.V2 + "Idiophones/Struck Idiophones/"; BOWC, BOWI = VI + "Suspended Cymbal 1/susCymb1_bow_%d.wav", VI + "Brake Drum/BrakeDrum%d_Bowed_rr%d_Mid.wav"
BELL, GNG = VI + "Hand Bells, Nepalese/HB_%d.wav", VI + "Gong 1/gong_%s.wav"

seed = [41]
def rnd(): seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
N = int(round(END * SR)); STEMS = {k: np.zeros((N + 4 * SR, 2)) for k in ("zither", "orch", "drum")}; ROWS = []
class Seg:
    """one passage: t0 on the board; stop = everything damped there; db = level of its loudest 400 ms; pres = more bow and wood (450-3200 Hz), so that low strings are heard on a phone; dense = a soft limit"""
    def __init__(s, name, t0, length=0, db=-18, stop=None, damp=.05, stem="orch", pres=0., dense=0.):
        s.pres, s.dense, s.name, s.t0, s.db, s.stop, s.damp, s.stem = pres, dense, name, t0, db, stop, damp, stem; s.c = hc.Cue(bank, (stop - t0) if stop else length)
    def note(s, inst, n, t, dur, g=.5, hum=False, **k):
        u = max(0, t - s.t0 + (.012 * rnd() if hum else 0))
        if u < s.c.sec - .02 and dur > .02: s.c.note(inst, n, u, dur, g=g * (1 + .1 * rnd() if hum else 1), **k)
    def drum(s, p, t, g=.8, **k):
        if t - s.t0 < s.c.sec - .02: s.c.drum(p, max(0, t - s.t0), g, **k)
    def end(s):
        x = s.c.done(bool(s.stop))
        if s.pres: x = x + s.pres * sosfiltfilt(butter(1, [450, 3200], "band", fs=SR, output="sos"), x, axis=0)
        if s.stop: x = x[:int((s.stop - s.t0) * SR)]; k = min(len(x), int(s.damp * SR)); x[-k:] *= np.linspace(1, 0, k)[:, None] ** 2
        if s.dense: x = np.tanh(x * s.dense / np.abs(x).max()) / np.tanh(s.dense)
        w = int(.4 * SR); m = x.mean(1); e = np.convolve(m * m, np.ones(w) / w, "same"); x = x * 10 ** (s.db / 20) / (np.sqrt(e.max()) + 1e-12)
        o = STEMS[s.stem]; i = int(round(max(0, s.t0) * SR)); n = min(len(x), N - i); o[i:i + n] += x[:n]; ROWS.append((s.name, round(s.t0, 3), round(s.stop or s.t0 + len(x) / SR, 3), s.db))
def bows(s, inst, n, a, b, step=.8, g=.4, lo=.45, bend=0., g1=None, **k):
    """one note held from a to b, but never a dead hold: a new bow every `step` seconds, each swells; bend = semitones over the whole length; g1 = strength at the end"""
    m = midi(n) if isinstance(n, str) else n; t = a
    while t < b - .08:
        d = min(step * (1 + .12 * rnd()), b - t); u, v = (t - a) / (b - a), (t + d - a) / (b - a)
        s.note(inst, m + bend * u, t, d + (.06 if t + d < b - .08 else 0), g=g + ((g1 or g) - g) * u, swell=(lo, 1.1), glide=bend * (v - u), **{"att": .09, "rel": .09, **k}); t += d
def low(name, a, b, db, n="D2", bend=0., g1=.75, damp=.03, step=.75, pres=1.8, third=None):
    s = Seg(name, a, 0, db, stop=b, damp=damp, pres=pres); bows(s, "cbs", n, a, b, step=step, g=.6, lo=.4, g1=g1, loud=True, bend=bend, att=.1); bows(s, "vcs", n, a, b, step=step * 1.3, g=.35, lo=.35, bend=bend)
    if third: bows(s, "vas", third, a, b, step=step * 1.6, g=.2, lo=.2, bend=bend)
    s.end()
def HIT(name, t, stop, db, top=("Db4", "D4", "G4", "Ab4"), lows=("C2", "Db2", "F#2"), damp=.03, wood=.6, dense=1.4):
    t = max(0, t - .010); s = Seg(name, t, 0, db, stop=stop, damp=damp, dense=dense)     # the drum head answers late: the blow itself falls on the cue
    s.drum(hc.GIANT % "ff_1", t, 1.); s.drum(hc.BD % "fff_1", t, .9); s.drum(hc.TIMP % (2, "v4"), t, .5); s.drum(CLAVE % 3, t, wood, dur=.25, rate=.7, fade=.15); s.drum(STICK % "fff_1", t + .003, .7)
    for n in lows: s.note("vc", n, t, stop - t, g=.9, swell=(1.4, .5), att=.003, rel=.02, loud=True); s.note("spc", n, t, .4, g=.8, att=.001, loud=True)
    for j, n in enumerate(top): s.note("vla", n, t, stop - t, g=.55, swell=(1.4, .35), att=.003, rel=.02, loud=True, pan=(j - 1.5) * .3)
    for i, n in [("tus", "C2"), ("tbs", "C3"), ("tbs", "Db3"), ("tbs", "F#3")]: s.note(i, n, t, .45, g=.7, att=.001, rel=.03, loud=True)
    s.end()
def pulse(name, a, b, bpm, db, bpm1=None, dub=.5, hard=0., pluck=1., notes=("D2", "D2", "Eb2", "D2"), damp=.03):
    """low drum and low plucked string: a heart; pluck 0 = the drum alone; stops dead at b"""
    s = Seg(name, max(0, a - .008), 0, db, stop=b, damp=damp, stem="drum", pres=1.2); t, k = a, 0
    while t < b - .1:
        q = 60 / (bpm + ((bpm1 or bpm) - bpm) * (t - a) / max(.1, b - a)); n = notes[k % len(notes)]; v = "f_1" if hard > .5 else "mp_1"
        s.drum(hc.BD % v, t - .008, .5, dur=.9, fade=.3); s.drum(HAND % v, t - .008, .6 + .3 * hard, dur=.6, fade=.2); s.drum(LOG % (3 if hard > .5 else 2), t - .008, .45 * pluck + .15, dur=.3, rate=.8, fade=.2)
        if pluck: s.note("cbp", n, t, min(q, .9), g=.45 * pluck, att=.001, rel=.2, loud=hard > .3); s.note("czp", midi(n) + 12, t, .45, g=.8 * pluck, att=.001, rel=.15, loud=hard > .3)
        if dub and t + .34 * q < b - .05: s.drum(hc.BD % "mp_1", t + .34 * q, dub * .7, dur=.6, fade=.2); s.drum(HAND % "p_1", t + .34 * q, .8 * dub, dur=.4, fade=.15)
        t += q; k += 1
    s.end()
TUNE = [("A4", 1.5), ("B4", .5), ("A4", 1), ("F#4", 1), ("E4", 1), ("F#4", 1), ("E4", 2), ("A4", 1.5), ("B4", .5), ("D5", 1), ("B4", 1), ("A4", 1), ("F#4", 1), ("E4", 1), ("D4", 2)]
def zither(name, t, notes, q, db, stop, damp=.4, g=.6, bass=None, ring=1.6, grace=True):
    s = Seg(name, t, 0, db, stop=stop, damp=damp, stem="zither", pres=.4); u = t
    for i, (n, d) in enumerate(notes):
        if grace and d >= 1.5: s.note("lut", midi(n) + (2 if n != "F#4" else 1), u - .07, .2, g=g * .35, att=.001, rel=.08)
        s.note("lut", n, u, d * q + ring, g=g, att=.001, rel=.5, pan=.05); u += d * q
    for n, b in bass or []: s.note("lut", n, t + b * q, 2.5 * q + .5, g=g * .75, att=.001, rel=.5, pan=-.15)
    s.end(); return u

# ==== 1: ONE DEEP HIT at frame 0, then only the lamp; a thin bowed note creeps up behind her smile
HIT("1 THE HIT", 0, 1.5, -10.5, damp=.6)
s = Seg("1-2 a thin note", .7, 0, -22, stop=S(3), damp=.12); bows(s, "psb", "A5", .7, S(3), step=.9, g=.4, lo=.3, bend=.6); bows(s, "vno", "Bb5", S(2), S(3), step=1., g=.3, lo=.2, bend=.4); s.end()
low("2 under her thumb", S(2), S(3), -20, n="D2", bend=-1, damp=.1)
# ==== 3: the lullaby's two notes; the gust; two graves; the tiny hand; the arm
zither("3 two notes", S(3, .15), [("A4", 1.5), ("F#4", 2)], .55, -17, C("gust3", .1), damp=.1)
s = Seg("3 two graves", C("grave3", -.02), 0, -17, stop=C("hand3"), damp=.05, pres=1.5); s.drum(hc.GIANT % "mf_1", C("grave3", -.02), .9); bows(s, "cbs", "D2", C("grave3"), C("hand3"), g=.7, loud=True, bend=-1.5); bows(s, "vc", "Eb3", C("grave3"), C("hand3"), g=.4, lo=.3, bend=-1.5); s.end()
s = Seg("3 the tiny hand", C("hand3"), 0, -19, stop=C("close3"), damp=.02); [s.note("vln", n, C("hand3"), C("close3") - C("hand3"), g=.4, swell=(.5, 1.3), glide=gl, att=.02, rel=.01, loud=True, pan=p) for n, gl, p in (("E6", .5, -.3), ("F6", -.4, .3))]; s.note("lut", "A4", C("hand3", .02), 1.2, g=.6, att=.001); s.end()
a, z = C("close3"), C("close3", .95); s = Seg("3 the arm grows", a, 0, -16, stop=z, damp=.012, pres=.8); [s.note(i, n, a, z - a, g=g, swell=(.25, 1.4), glide=gl, att=.05, rel=.005, loud=True, pan=p) for i, n, gl, g, p in (("vc", "D3", 5, .5, -.2), ("vla", "Ab3", 6, .5, .3), ("cbs", "D2", 2, .6, 0))]; s.end()
# ==== 4: high strings that never settle; 5: silence until "The midwife": a heart
s = Seg("4 it's still warm", S(4), 0, -22, stop=S(5), damp=.05); [bows(s, i, n, S(4), S(5), step=.7, g=.4, lo=.35, bend=b, pan=p) for i, n, b, p in (("vln", "C#5", .7, -.3), ("vln", "D5", -.5, .3), ("vas", "G3", .5, 0))]; s.end()
s = Seg("5 her cheek", S(5), 0, -22, stop=C("gap5"), damp=.012); bows(s, "vln", "E5", S(5), C("gap5"), g=.5, bend=1.2, loud=True); bows(s, "cbs", "D2", S(5), C("gap5"), g=.6, bend=1.); s.end()
pulse("5 his heart", C("under5"), S(6), 72, -20, pluck=.7)
t = TJ["lines"]["L05"]["words"][8][1]; s = Seg("5 dead by morning", t - .03, 0, -19, stop=S(6), damp=.05, pres=1.5); s.drum(hc.GIANT % "mf_1", t - .01, .7); bows(s, "vc", "D2", t, S(6), g=.7, bend=-1.); bows(s, "vas", "Ab3", t, S(6), g=.3, lo=.25); s.end()
# ==== 6: hope, far away: a bell, open fifths
s = Seg("6 the temple", S(6), 0, -20, stop=S(7), damp=.06); [bows(s, i, n, S(6), S(7), step=1.4, g=g, lo=.4) for i, n, g in (("vcs", "D3", .4), ("vas", "A3", .35), ("vns", "E4", .25))]; s.end()
s = Seg("6 the bell", C("gate6"), 0, -19, stop=S(7, .05), damp=.05); s.drum(BELL % 1, C("gate6"), .8, dur=3); s.drum(BELL % 2, C("gate6", .95), .5, dur=3); s.end()
# ==== 7: her head comes round: a bow scrapes up with every crack and stops; 8 a heart
s = Seg("7 her head turns", S(7), 0, -18, stop=S(7, 1.12), damp=.006, pres=.4)
for i, (u, d, n) in enumerate(((0, .28, "C3"), (.32, .28, "Eb3"), (.64, .3, "F#3"), (.97, .15, "A3"))): s.note("vla", n, S(7, u), d, g=.6, swell=(.4, 1.4), glide=2, att=.01, rel=.01, loud=True); s.note("vln", midi(n) + 13, S(7, u), d, g=.4, swell=(.4, 1.4), glide=2, att=.01, rel=.01, loud=True)
s.end(); pulse("8 his heart", S(8), S(9), 88, -20, bpm1=104, pluck=.5)
# ==== 9: the lullaby, one note wrong (F instead of F#); the toys: glass; the button: a string that tightens
zither("9 the lullaby, one note wrong", S(9, .15), [("A4", 1.5), ("B4", .5), ("A4", 1), ("F4", 1), ("E4", 1), ("F4", 1), ("E4", 2)], .40, -17, C("button9"), damp=.3, bass=[("D3", 0), ("D3", 4)])
s = Seg("9 the toys", C("toys9"), 0, -23, stop=C("button9"), damp=.05); [bows(s, i, n, C("toys9"), C("button9"), g=.4, lo=.3, bend=b, step=1.) for i, n, b in (("vns", "F5", 0), ("vno", "F#5", -.3))]; bows(s, "cbs", "D2", C("toys9"), C("button9"), g=.5); s.end()
s = Seg("9 the button", C("button9"), 0, -19, stop=S(10), damp=.02, pres=.5); [bows(s, i, n, C("button9"), S(10), g=.4, g1=.8, bend=3, step=.4, loud=True) for i, n in (("vc", "Bb2"), ("vla", "B3"))]; s.end()
# ==== 10: too sweet; at the skin the strings sink; 11: one string climbs; it stops with the crash
zither("10 so beautiful", S(10, .1), [("A4", 1.5), ("B4", .5), ("A4", 1), ("F#4", 1)], .42, -19, C("skin10"), damp=.15, bass=[("D3", 0)])
s = Seg("10 her cheek", C("skin10"), 0, -19, stop=S(11), damp=.05, pres=.5); [bows(s, i, n, C("skin10"), S(11), g=.5, bend=b, step=.7, loud=True, pan=p) for i, n, b, p in (("vla", "D4", -2, -.3), ("vla", "Eb4", -1, .3), ("vc", "D2", 0, 0))]; s.end()
CR = S(12, .78)
s = Seg("11 one string climbs", S(11), 0, -16.5, stop=CR, damp=.006, pres=.3); a = S(11); s.note("vno", "D5", a, CR - a, g=.6, swell=(.25, 1.4), glide=11, att=.1, rel=.004, loud=True); s.note("vln", "Eb5", a + .8, CR - a - .8, g=.45, swell=(.12, 1.4), glide=10, att=.1, rel=.004, loud=True, pan=.3); s.note("cbs", "D2", a, CR - a, g=.6, swell=(.3, 1.2), glide=2, att=.1, rel=.004, loud=True); s.end()
HIT("12 THE CRASH", CR, CR + .5, -13, damp=.12)
# ==== 13: the lullaby, whole, and warm strings; one note under it that does not belong (the shadow)
q = (S(14) - S(13) - .15) / 15.; zither("13 THE LULLABY", S(13, .06), TUNE, q, -15, S(14), damp=.12, ring=1.1, bass=[("D3", 0), ("A3", 2), ("D3", 4), ("G3", 7.5), ("A3", 11), ("D3", 13)])
s = Seg("13 warm strings", S(13), 0, -20, stop=S(14), damp=.1); [bows(s, i, n, S(13), S(14), step=1.3, g=g, lo=.5) for i, n, g in (("vcs", "D3", .5), ("vas", "F#3", .4), ("vas", "A3", .4), ("vns", "D4", .3))]; s.end()
low("13 her shadow", C("shadow13"), S(14), -19.5, n="Eb2", bend=-1., damp=.05, step=.9)
# ==== 14: nothing but the plop; 15: under each piece of arm the basses go one step down; 16-17: NOTHING
low("14 the arm goes down", C("arm14", .3), S(15), -21, n="D2", bend=1.5, damp=.05, third="G#3")
s = Seg("15 her arm", S(15), 0, -18.5, stop=S(16), damp=.006, pres=1.6)
for i, (u, d, n) in enumerate(((.05, 1.0, "E2"), (1.3, .5, "Eb2"), (2.0, .55, "D2"), (2.55, .53, "C2"))): s.note("vc", n, S(15, u), d, g=.8, swell=(1.1, .7), att=.01, rel=.04, loud=True); s.note("cbs", n, S(15, u), d, g=.7, swell=(1.1, .7), att=.01, rel=.04, loud=True); s.note("vla", midi(n) + 23, S(15, u), d, g=.3, swell=(.3, 1.2), glide=.5, att=.1, rel=.03, loud=True)
s.end()
# ==== 18: she smiles at him: a low blow, and it hangs; 19: a sad line; 20: the same line, then her fingers
t = V0("L15", -.02); s = Seg("18 five toes", S(18), 0, -17, stop=S(19, .05), damp=.15, pres=1.2); s.drum(hc.GIANT % "ff_1", S(18), .8); [bows(s, i, n, S(18), S(19), step=1.1, g=g, lo=.5, bend=b, loud=True) for i, n, g, b in (("cbs", "C2", .7, 0), ("vc", "F#2", .5, .3), ("vla", "C#4", .3, .5))]; s.end()
def cello(name, a, notes, db, stop, damp=.2):
    s = Seg(name, a, 0, db, stop=stop, damp=damp, pres=.8); t = a
    for n, d in notes: s.note("vcs", n, t, d + .1, g=.7, swell=(.7, 1.05) if d > .7 else (1, .9), att=.08, rel=.16, pan=-.1); s.note("cbs", n, t + .01, d + .08, g=.16, swell=(.6, 1), att=.1, rel=.15); t += d
    for n, g in (("D3", .3), ("A3", .22)): bows(s, "vas", n, a, stop, step=1.6, g=g, lo=.4)
    s.end()
x = C("hand20") - S(19); cello("19-20 I missed you", S(19, .1), [("A3", .22 * x), ("B3", .08 * x), ("A3", .14 * x), ("F#3", .2 * x), ("E3", .1 * x), ("F#3", .1 * x), ("D3", .2 * x)], -18, C("hand20"), damp=.03)
low("20 the hand waits", C("hand20"), C("hand20", 1.15), -18, n="C2", bend=0, damp=.004)
low("20 it follows", C("hand20", 1.75), S(21), -17, n="C2", bend=2.5, damp=.02, third="F#3")
# ==== 21: the two notes, slowly; glass; 22: a warm lie, and the string of the knot
zither("21 two notes, slowly", S(21, .1), [("A4", 1.5), ("F#4", 2), ("A4", 1.5), ("F4", 2)], .6, -19, S(22), damp=.3, ring=2.)
s = Seg("21 he never cries", S(21), 0, -23, stop=S(22), damp=.1); [bows(s, i, n, S(21), S(22), step=1.4, g=g, lo=.3, bend=b) for i, n, g, b in (("vns", "A4", .3, 0), ("vns", "Bb4", .25, -.4), ("cbs", "D2", .6, 0))]; s.end()
cello("22 I promise", S(22, .05), [("D3", .9), ("E3", .9), ("F#3", 1.3), ("E3", 1.0), ("C#3", 1.5)], -20, S(23), damp=.3)
s = Seg("22 the knot", C("knot22", .55), 0, -18, stop=C("down22"), damp=.2, stem="zither"); s.note("lut", "D3", C("knot22", .6), 1.5, g=.7, glide=1., att=.001); s.end()
# ==== 23: he must not run: a heart that wants to; it stops one breath before the friend; 24: ONE hit
pulse("23 don't run", S(23, .1), S(24, -.15), 76, -17, bpm1=112, pluck=.9, hard=.4)
s = Seg("23 a thread", S(23, .2), 0, -22, stop=S(24, -.15), damp=.006); bows(s, "vno", "A5", S(23, .2), S(24, -.15), g=.4, g1=.8, bend=1.5, step=.9, loud=True); s.end()
HIT("24 THE LIME", C("head24", .1), S(25), -8.5, top=("Db4", "D4", "Ab4", "A4"), damp=.05, dense=1.7)
# ==== 25: DRUMS; 26: they break off on her voice
B0, B1 = S(25), C("voice26", -.06); q = 60 / 152.; s = Seg("25 THE CHASE, drums", B0 - .008 if B0 > .008 else 0, 0, -11, stop=B1, damp=.004, stem="drum", pres=1., dense=1.6); t, k = B0, 0
while t < B1 - .06:
    acc = k % 6 in (0, 3) or k % 12 in (10,); s.drum(hc.GIANT % ("ff_1" if acc else "mf_1"), t - .008, 1. if acc else .45, dur=.8, fade=.3); s.drum(HAND % "f_1", t - .004, .8 if acc else .55, dur=.4, fade=.15)
    if acc: s.drum(hc.BD % "ff_1", t - .008, .8, dur=.9, fade=.3)
    if k % 2: s.drum(STICK % "f_1", t, .4, dur=.3, fade=.1)
    s.drum(LOG % 3, t, .35, dur=.25, rate=.8 + .1 * (k % 3), fade=.15); t += q / 2 if k % 3 else q / 2; k += 1
s.end()
s = Seg("25 THE CHASE, strings", B0, 0, -12.5, stop=B1, damp=.004, pres=1., dense=1.3); t, k = B0, 0; OST = ("D3", "D3", "Eb3", "D3", "Ab3", "G3")
while t < B1 - .06: u = (t - B0) / (B1 - B0); n = midi(OST[k % 6]) + (0 if u < .3 else 1 if u < .6 else 3); s.note("spc", n, t, .2, g=.9, att=.001, rel=.04, loud=True); s.note("spa", n + 12, t, .2, g=.7, att=.001, rel=.04, loud=True, pan=.2); s.note("spc", n - 12, t, .2, g=.7, att=.001, rel=.04, loud=True); t += q / 2; k += 1
for i, n, g, p in (("vln", "D5", .4, -.3), ("vln", "Ab5", .35, .3)): s.note(i, n, B0, B1 - B0, g=g, swell=(.3, 1.3), glide=5, att=.2, rel=.004, loud=True, pan=p)
g0 = C("grab25"); [s.note(i, n, g0, .5, g=.8, swell=(1.4, .3), att=.003, rel=.1, loud=True) for i, n in (("vla", "C#4"), ("vla", "D4"), ("vc", "C2"))]; s.drum(GNG % "ff" if False else GNG % "f", g0, .6, dur=2.)
s.end()
# ==== 27-28: silence. 28: a glass note, almost nothing, only after "I know." 29: a sad line, ONE lullaby note, nothing after it
s = Seg("28 after I know", VE("L25", .1), 0, -25, stop=S(29, .1), damp=.1); bows(s, "vns", "A4", VE("L25", .1), S(29, .1), g=.4, lo=.2, step=1.2); s.end()
s = Seg("29 nobody would tell you", S(29), 0, -20.5, stop=VE("L26", .35), damp=.3); [bows(s, i, n, S(29), VE("L26", .35), step=1.2, g=g, lo=.4) for i, n, g in (("vcs", "B2", .5), ("vas", "D3", .4), ("vas", "F#3", .35), ("vns", "A4", .3))]; s.end()
zither("29 ONE NOTE", VE("L26", .3), [("A4", 1)], .6, -21, S(30, .5), damp=.5, ring=2., grace=False)
# ==== 30: a low note comes up under her last word and is cut with everything at black
B = C("black31"); low("30-31 it comes up", C("turn30"), B, -17, n="D2", bend=1.5, damp=.004, g1=1.1, third="Eb4")
a = C("cry30"); s = Seg("30-31 strings", a, 0, -17, stop=B, damp=.004); s.note("vln", "A5", a, B - a, g=.5, swell=(.12, 1.4), glide=2, att=.3, rel=.004, loud=True, pan=-.3); s.note("vln", "Bb5", a, B - a, g=.45, swell=(.12, 1.4), glide=2.6, att=.3, rel=.004, loud=True, pan=.3); s.end()

SC = {}
for k, x in STEMS.items():
    x = x[:N]; m = np.abs(x).max(); SC[k] = float(min(1, .89 / m)); p = f"{HERE}/{k}.ogg"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "libvorbis", "-q:a", "6", "-fflags", "+bitexact", "-flags", "+bitexact", p], input=(x * SC[k]).astype("<f4").tobytes(), check=True)
json.dump(dict(end=END, crash=CR, scale={k: round(v, 5) for k, v in SC.items()}, segments=ROWS), open(HERE + "/score.json", "w"), indent=0)
print(len(ROWS), "passages", SC)
