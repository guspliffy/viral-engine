#!/usr/bin/env python3
# Snow White: THE SCORE, from notes. Recorded instruments only, all CC0 (VSCO 2 CE https://github.com/sgossner/VSCO-2-CE, VCSL https://github.com/sgossner/VCSL): no synth, no hum, no pad.
#   nice -n 19 python3 storyboards/series/legend/snow-white/sound/score.py [out/instruments]   -> sound/{orch,harp,pulse,tune}.ogg + score.json; then run ../sw-mix.mjs. Every position comes from timing.json.
# MAMA'S CRADLE TUNE (our own, four notes in three-time, E G F# B, the last one falls): 2 harp | 14 harp + a low bow | 22 harp, very quiet | 24 opened up, for a breath | 26 THE SAME FOUR NOTES as a waltz, far too fast,
#   by one fiddle; it breaks off in the middle | 29 only three of the four: the last note never comes. No music in 5, 13 (until the door opens), 15, 19 to 21, 23.
import importlib.util, json, os, subprocess, sys, warnings
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt, hilbert
warnings.filterwarnings("ignore")
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END = TJ["end"]; Q = TJ["cues"]; LN = TJ["lines"]
S = lambda n, s=0.0: SH[n]["t0"] + s
E = lambda n, s=0.0: SH[n]["t1"] + s
def FR(n, k, s=0.0): return next(f[1] for f in SH[n]["framings"] if f[0] == k) + s
V0 = lambda i: LN[i]["voiced"][0][0]
VE = lambda i: LN[i]["voEnd"]
INS = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else ROOT + "/out/instruments"
hc.INST.update({
    "vas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vns": ("Strings/Violin Section/susVib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "vno": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)", "p", "f", 0), "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12), "vns_s": ("Strings/Violin Section/Spic", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "tuba": ("Brass/Tuba/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "tbn": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "horn": ("Brass/F Horn/sus", r"_sus_([A-G]#?\d)_(v\d)", "v1", "v2", 12)})
hc.PLUCK |= {"cbp", "vns_s"}
hc.INST = {k: hc.INST[k] for k in "vln vla vc cb vcs cbs vas vns vns_s vno cbp spc tbn horn tuba harp gls chm psb".split()}
bank = hc.Bank(INS + "/vsco")
VI = hc.V2 + "Idiophones/Struck Idiophones/"; BOWC, BOWI = VI + "Suspended Cymbal 1/susCymb1_bow_%d.wav", VI + "Brake Drum/BrakeDrum%d_Bowed_rr%d_Mid.wav"

seed = [29]
def rnd(): seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
N = int(round(END * SR)); STEMS = {k: np.zeros((N, 2)) for k in ("orch", "harp", "pulse", "tune")}; ROWS = []
def lay(stem, t0, x):
    o = STEMS[stem]; i = int(round(t0 * SR))
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), N - i)
    if n > 0: o[i:i + n] += x[:n]
def lvl(x, db): w = int(.4 * SR); m = np.pad(x.mean(1), w); return x * 10 ** (db / 20) / (np.sqrt(np.convolve(m * m, np.ones(w) / w, "same").max()) + 1e-12)
class Seg:
    """one passage: t0 on the board; stop = everything damped there; db = level of its loudest 400 ms; pres = more of the bow and wood (400-3200 Hz) so that low strings are heard on a phone"""
    def __init__(s, name, t0, db, stop, damp=.05, stem="orch", pres=0., dense=0.):
        s.name, s.t0, s.db, s.stop, s.damp, s.stem, s.pres, s.dense = name, t0, db, stop, damp, stem, pres, dense; s.c = hc.Cue(bank, max(.1, stop - t0))
    def note(s, inst, n, t, dur, g=.5, **k):
        u = max(0, t - s.t0)
        if u < s.c.sec - .02 and dur > .02: s.c.note(inst, n, u, dur, g=g, **k)
    def drum(s, p, t, g=.8, **k):
        if t - s.t0 < s.c.sec - .02: s.c.drum(p, max(0, t - s.t0), g, **k)
    def add(s, t, x, g=1.):
        i = int(max(0, t - s.t0) * SR); n = min(len(x), len(s.c.x) - i)
        if n > 0: s.c.x[i:i + n] += g * x[:n]
    def end(s):
        x = s.c.done(True)[:int(max(0, s.stop - s.t0) * SR)]
        if not len(x): return
        k = min(len(x), int(s.damp * SR)); x[-k:] *= np.linspace(1, 0, k)[:, None] ** 2
        if s.pres: x = x + s.pres * sosfiltfilt(butter(1, [400, 3200], "band", fs=SR, output="sos"), x, axis=0)
        if s.dense: x = np.tanh(x * s.dense / np.abs(x).max()) / np.tanh(s.dense)
        lay(s.stem, s.t0, lvl(x, s.db)); ROWS.append((s.name, s.t0, s.stop, s.db))
def bows(s, inst, n, a, b, step=.9, g=.4, lo=.5, bend=0., g1=None, **k):
    """one pitch held from a to b, never a drone: a new bow every `step` s, each swells; bend = semitones over the whole length"""
    m = midi(n) if isinstance(n, str) else n; t = a
    while t < b - .08:
        d = min(step * (1 + .12 * rnd()), b - t); u, v = (t - a) / (b - a), (t + d - a) / (b - a)
        s.note(inst, m + bend * u, t, d + (.08 if t + d < b - .08 else 0), g=g + ((g1 or g) - g) * u, swell=(lo, 1.1), glide=bend * (v - u), **{"att": .1, "rel": .1, **k}); t += d


def hp(s, n, t, g=.6, d=2.6, **k): s.note("harp", n, t, d, g=g, att=.001, rel=.5, **k)
TUNE = ("E4", "G4", "F#4", "B3")
SUNG = {}
def cradle(name, t0, q, stop, db, n=4, low=True, stem="tune", bars=1, inst="harp", damp=.25):
    """the four notes: long short | long, falling; q = one beat of three"""
    s = Seg(name, t0, db, stop, damp=damp, stem=stem); SUNG[name] = []
    for b in range(bars):
        for k, (m, u) in enumerate(list(zip(TUNE, (0, 2, 3, 5)))[:n if b == bars - 1 else 4]):
            t = t0 + (b * 6 + u) * q
            if t < stop - .1: hp(s, midi(m) + 12, t, .62 if k else .7, 2.8); hp(s, m, t + .012, .3, 2.6); SUNG[name].append(round(t, 3))
            if low and u in (0, 3) and t < stop - .1: hp(s, ("E2", "G2")[u == 3], t + .02, .5, 3.); hp(s, ("B2", "D3")[u == 3], t + q, .28, 2.)
    s.end()
def blow(name, t, end, db, low=("E1", "F1"), high=(), big=1., stem="pulse"):
    s = Seg(name, t - .012, db, end, damp=.03, stem=stem, pres=1., dense=1.4); L = max(.2, end - t)
    s.drum(hc.BD % "fff_1", t - .012, .9 * big, dur=1.5, fade=.3); s.drum(hc.GIANT % "ff_1", t - .012, .7 * big, dur=1.5, rate=.8, fade=.3)
    for n in low: s.note("cbs", midi(n) + 12, t - .012, min(L, 2.4), g=.7, swell=(1.4, .15), att=.004, rel=.1, loud=True); s.note("vcs", midi(n) + 24, t - .012, min(L, 2.), g=.5, swell=(1.4, .12), att=.004, rel=.1, loud=True)
    for k, n in enumerate(high): s.note("vln", n, t - .01, min(L, 1.8), g=.5, swell=(1.4, .12), att=.004, rel=.1, loud=True, pan=(-.4, .4, 0)[k % 3])
    s.end()

# ==== 1: LOUD from the first sample: a blow, low bows on two notes a half step apart that press on with every pull of the lace, bowed metal.  2: they sink; the four notes for the first time
blow("1 first blow", .012, S(1, 1.6), -13, ("E1", "F1"), ("B4", "C5", "F5"))
s = Seg("1 low bows", 0, -13, S(2, .12), damp=.12, pres=1.8); T = [0] + Q["pull1"][1:] + [S(2)]
for k, (t, v) in enumerate(zip(T, T[1:])):
    for inst, n, g, p in (("vcs", "E2", .75, -.2), ("cbs", "F2", .7, .2), ("vcs", "B2", .3 + .1 * k, 0)): s.note(inst, n, t, v - t + .06, g=g, swell=(.8, 1.3), att=.003 if not k else .04, rel=.05, loud=True, pan=p, glide=.25)
s.drum(BOWC % 13, 0, .24, dur=S(2), rate=.6, swell=(1., .7), fade=.05, pan=-.3); s.end()
cradle("2 cradle", S(2, .05), .235, S(3, .9), -25, low=False)
# ==== 3: a bow under her words that grows out of nothing.  4: a warm harp chord that has one wrong note; the high strings hold still.  5: NOTHING
s = Seg("3 under her words", S(3), -27, S(4), damp=.05, pres=.8); bows(s, "vcs", "E2", S(3), S(4), 1.2, .4, g1=.7); bows(s, "vas", "F3", S(3, .8), S(4), 1.0, .15, g1=.4); s.end()
s = Seg("4 soft hands", S(4), -25, S(5), damp=.012, pres=.3)
for k, n in enumerate(("E3", "B3", "G4", "D#5")): hp(s, n, S(4, .05 + .13 * k), .5)
bows(s, "vns", "B4", S(4, .4), S(5), 1.3, .2, lo=.3, g1=.5); bows(s, "vns", "C5", S(4, 1.2), S(5), 1.0, .1, lo=.3, g1=.5); s.end()
# ==== 6: seven pairs of boots: low short bows that run, a drum, a rising line
a, z = S(6), S(7); s = Seg("6 they run", a, -14, z, damp=.02, stem="pulse", pres=1.); st_ = .163; n = int((z - a) / st_)
for i in range(n):
    t = a + i * st_; m = 40 + (0, 0, 3, 0, 1, 0, 3, 5)[i % 8] + (2 if i >= 8 else 0); s.note("spc", m, t, .3, g=.75 if i % 4 == 0 else .5, att=.001, loud=True); s.note("spc", m + 12, t, .3, g=.3, att=.001, loud=True, pan=.3)
    if i % 4 == 0: s.drum(hc.GIANT % "ff_1", t, .5, dur=.6, rate=1.1, fade=.2)
for k, m in enumerate((59, 60, 62, 64)): s.note("vns", m + 12, a + k * (z - a) / 4, (z - a) / 4 + .06, g=.18 + .08 * k, swell=(.7, 1.2), att=.05, rel=.05, loud=True)
s.end()
# ==== 7: one held viola, a harp note after the lie.  8: two low notes, slow; the bar falls
s = Seg("7", S(7, .5), -29, S(8), damp=.3, pres=.5); bows(s, "vas", "E3", S(7, .5), S(8), 1.5, .35); bows(s, "vas", "G3", S(7, .5), S(8), 1.7, .2); hp(s, "D#4", VE("L07") + .1, .6); hp(s, "D#3", VE("L07") + .12, .4); s.end()
s = Seg("8", S(8), -27, S(9), damp=.3, pres=.8); bows(s, "vcs", "E2", S(8), S(8, 1.7), 1.7, .5); bows(s, "vcs", "D#2", S(8, 1.6), S(9), 1.6, .5); bows(s, "vas", "B2", S(8), S(9), 1.5, .25); s.end(); blow("8 the bar", Q["bar8"], S(8, 2.2), -23, ("E1",), big=.7)
# ==== 9, 10 and 27: wet glasses, half steps: what the mirror sounds like; it grows into the slap of the palm
def mirror(tag, a, hit, z, db):
    s = Seg(f"{tag} glasses", a, db, z, damp=.25, pres=.2); L = hit - a
    for k, (n, u) in enumerate((("E5", 0), ("F5", .22), ("B5", .45), ("A#4", .62))): t = a + u * L; s.note("gls", n, t, z - t, g=.4, swell=(.35, 1.1), att=.4, rel=.2, pan=(-.4, .4, .1, -.1)[k])
    s.end(); s = Seg(f"{tag} rising", hit - min(1.5, L), db + 6, hit, damp=.006, pres=.8); t = hit - min(1.5, L)
    for n, p in (("E3", -.3), ("F3", .3), ("B3", 0)): s.note("vla", n, t, hit - t, g=.5, swell=(.05, 1.3), att=.2, rel=.004, loud=True, pan=p, glide=1.)
    s.end(); blow(f"{tag} the palm", hit, z, -15.5, ("E1", "D#1"), ("A#4", "B4", "F5"))
s = Seg("9 wax", S(9), -26, S(10), damp=.3, pres=.6); bows(s, "vcs", "E2", S(9), S(10), 1.3, .4, bend=-.5); bows(s, "cbs", "F2", S(9, .3), S(10), 1.4, .4, bend=-.5); s.note("gls", "A#4", Q["peel9"][1], S(10) - Q["peel9"][1], g=.35, att=.5, rel=.3); s.end()
mirror("10", S(10), Q["palm10"], S(11), -27)
# ==== 11, 12: sly: low plucks on tiptoe; at 12 the harp asks a question that is not answered
s = Seg("11 tiptoe", S(11), -22, S(13), damp=.02, stem="harp", pres=.3); q = .427
for i in range(int((S(13) - S(11)) / q)):
    t = S(11) + i * q; m = (40, 0, 43, 42, 0, 47, 40, 0, 43, 46, 0, 0)[i % 12]
    if m: s.note("cbp", m, t, .8, g=.8 if i % 3 == 0 else .55, att=.001, loud=True); s.note("harp", m + 12, t, 1.2, g=.35, att=.001)
for k, n in enumerate(("B3", "E4", "G4", "A#4")): hp(s, n, S(12, .55 + .32 * k), .55)
s.end()
# ==== 13: only knocks and her voice; the door opens: low bows creep up until the face is there.  14: her cradle tune, whole, slow, a comb's pace, under it one low bow.  15: NOTHING
a, z = Q["bar13"][0], Q["open13"]; s = Seg("13 the bar", a, -28, z, damp=.02, pres=.8); bows(s, "vcs", "E2", a, z, 1.2, .3, g1=.7); s.end()
blow("13 the face", Q["open13"] + .28, S(14), -16, ("D#1", "E1"), ("A4", "A#4", "E5"))
s = Seg("13 she bends down", Q["open13"] + .3, -20, S(14), damp=.15, pres=.9); bows(s, "vc", "E3", Q["open13"] + .3, S(14), 1.4, .5, bend=-2); bows(s, "vc", "F3", Q["open13"] + .3, S(14), 1.4, .5, bend=-2); s.end()
cradle("14 cradle", S(14, .1), .3, S(15), -23, bars=4, damp=.012)
s = Seg("14 a low bow", S(14, .4), -29, S(15), damp=.012, pres=.6); bows(s, "vcs", "E2", S(14, .4), S(15), 1.8, .35); bows(s, "vas", "F3", V0("L15"), S(15), 1.2, .15, lo=.3, g1=.6); s.end()
# ==== 16: one tutti blow on his word; then a warm cello for her
blow("16 poison", S(16, .1), FR(16, "B"), -15.5, ("E1", "A#1"), ("A#4", "E5"))
a = V0("L17") - .25; s = Seg("16 gentle", a, -28, S(17), damp=.05, pres=.4); bows(s, "vcs", "E3", a, S(17), 1.6, .4); bows(s, "vas", "B3", a, S(17), 1.4, .25); hp(s, "G4", a + .2, .4); hp(s, "F#4", a + 1.1, .4); s.end()
# ==== 17: a bow on every hammer blow; when she is alone, one viola.  18: the longest rise of the film: strings one after the other, until she bites; then one thin note, and it goes out before the girl speaks
s = Seg("17 nails", S(17), -17, FR(17, "B"), damp=.02, stem="pulse", pres=1.)
for k, t in enumerate(Q["nail17"]):
    if t < FR(17, "B"): [s.note("spc", m, t - .008, .35, g=.8, att=.001, loud=True) for m in (40, 41 + k, 52)]
s.end(); s = Seg("17 alone", FR(17, "B"), -27, S(18), damp=.1, pres=.4); bows(s, "vas", "E3", FR(17, "B"), S(18), 1.4, .4, bend=1); bows(s, "vns", "B4", FR(17, "B", 1.), S(18), 1.2, .15, g1=.4); s.end()
a, z = S(18), Q["bite18"]; s = Seg("18 the rise", a, -23.5, z, damp=.008, pres=.7)
for k, (i, n) in enumerate((("vc", "E2"), ("vc", "F2"), ("vla", "B3"), ("vla", "C4"), ("vln", "F#4"), ("vln", "G4"))):
    t = a + k * (z - a) / 7; s.note(i, n, t, z - t, g=.42, swell=(.06, 1.1), glide=1.2, loud=k > 2, att=.3, rel=.004, pan=(-.3, .3)[k % 2])
s.end()
s = Seg("18 one thin note", z + .1, -30, S(19, -.15), damp=.7, pres=.2); s.note("gls", "F5", z + .1, S(19) - z, g=.4, swell=(1, .4), att=.4, rel=.6); s.note("vns", "B5", z + .3, S(19) - z - .4, g=.2, att=.6, rel=.8); s.end()
# ==== 19, 20, 21: NOTHING but rain.  22: the tune very quietly, once; its last note falls on "Yes"; then nothing (23)
q = (V0("L24") - .05 - Q["doubt22"] - .25) / 5; cradle("22 cradle", Q["doubt22"] + .25, q, Q["push22"] + .35, -29, low=False, damp=.5)
# ==== 24 (ending A): snow: one cold high note over a low one, nothing opens.  B: they carry her: a slow funeral step, two a second; it breaks off when he stumbles.  C: the apple: her four notes, bare; the bass goes a half step down and stays until the knocks
a, z, e = S(24), FR(24, "B"), S(30); s = Seg("24 snow", a, -27, z + .3, damp=.2, pres=.3); bows(s, "vns", "B5", a, z + .2, 1.6, .22, att=.4); bows(s, "vas", "E4", a, z + .2, 1.6, .28, att=.3); bows(s, "vcs", "E2", a, z + .2, 1.6, .4, att=.3); hp(s, "E5", a + .5, .35); hp(s, "B4", a + 1.3, .3); s.end()
b = Q["trip24"]; s = Seg("24 carried", z, -20, b + .05, damp=.02, stem="pulse", pres=.6); k = 0; t = np.ceil(z * 2) / 2
while t < b - .1: s.drum(hc.TIMP % (2, "v4") if k % 2 == 0 else hc.BD % "mp_1", t, (.5, .3)[k % 2], dur=.9, fade=.3); s.note("cbs", ("E2", "E2", "F2", "E2")[k % 4], t, .4, g=.6, att=.01, rel=.15); t += .5; k += 1
bows(s, "vcs", "E3", z, b, 1.0, .5, bend=1); bows(s, "vas", "B3", z, b, 1.0, .4); s.end(); blow("24 he stumbles", b + .1, FR(24, "C"), -19, ("E1", "F1"), ("B4", "F5"), big=.8)
c = FR(24, "C"); s = Seg("24 the apple", c, -26, e, damp=.02, pres=.3)
for k, n in enumerate(TUNE): hp(s, midi(n) + 12, Q["spit24"] + .1 + .3 * k, .5)
for i, n, g in (("cbs", "D#2", .5), ("vcs", "D#3", .35), ("vas", "B3", .2)): bows(s, i, n, Q["spit24"] + .5, e, 1.4, g, lo=.4, g1=g * 1.7, att=.5)
s.end()
# ==== 30: as 13: only knocks; a low bow under the bar; the door; then her own cradle tune, because now SHE says it kindly
a, z = Q["bar30"][0], Q["open30"]; s = Seg("30 the bar", a, -28, z, damp=.02, pres=.8); bows(s, "vcs", "E2", a, z, 1.2, .3, g1=.7); s.end()
blow("30 the face", z + .28, FR(30, "C"), -17.5, ("D#1", "E1"), ("A4", "A#4", "E5"))
s = Seg("30 she stands there", z + .3, -23, S(25), damp=.02, pres=.7); bows(s, "vc", "E3", z + .3, S(25), 1.4, .45, bend=1); bows(s, "vc", "F2", z + .5, S(25), 1.4, .4); s.end()
cradle("30 cradle", FR(30, "C") + .1, .27, S(25), -26, low=False, damp=.02)
# ==== 25: a slow procession: timpani, low brass, one half step; it swells into the dance
a, z = S(25), S(26); s = Seg("25 procession", a, -17, z, damp=.012, stem="pulse", pres=.7); n = 5
for k in range(n): t = a + k * (z - a) / n; s.drum(hc.TIMP % (2, "v4"), t, .5 + .08 * k, dur=1.2, fade=.3); s.drum(hc.BD % "mp_1", t, .4, dur=1., fade=.2)
for k, (i, m) in enumerate((("tuba", "E1"), ("tbn", "E2"), ("tbn", "B2"), ("horn", "F3"))): t = a + .4 * k; s.note(i, m if i != "tuba" else "E2", t, z - t, g=.3, swell=(.3, 1.2), att=.3, rel=.01, loud=k > 1, pan=(0, -.3, .3, .1)[k])
s.note("vla", "E4", z - 1.4, 1.4, g=.35, swell=(.05, 1.3), glide=1, att=.2, rel=.004, loud=True); s.end()
# ==== 26: THE WALTZ: Mama's four notes, one fiddle, 4.4 beats a second = the steps of the shadow; every two bars a half step higher; it breaks off
BT = 4.4; a, z = S(26), Q["dance26"][1]; s = Seg("26 waltz", a, -15, z, damp=.004, stem="tune", pres=.9); k0 = int(np.ceil(a * BT)); BE = []; W0 = "E5 G5 F#5 B4 F#5 G5".split()
for i in range(k0, int(z * BT) + 1):
    t = i / BT; j = i - k0; up = j // 6; m = midi(W0[j % 6]) + up
    if t >= z - .03: break
    BE.append(round(t, 4))
    if j % 3: continue   # one note a bar over the iron steps: fast notes and plucked chords read as a cheerful dance (Gemini twice, 30 Dec)
    v = j // 3; m = midi(W0[v % 6]) - 12 + v // 6; e = min(z - t, 3 / BT + .05)
    s.note("vno", m, t, e, g=.8, swell=(.8, 1.25), att=.05, rel=.03, loud=True, glide=-1 if v % 2 else 0); s.note("vno", m - 1, t + .06, e - .06, g=.34, swell=(.5, 1.3), att=.12, rel=.03, loud=True, pan=.25)
    s.note("cbs", (28 if v % 2 == 0 else 29) + 12, t, e, g=.75, swell=(1.4, .8), att=.02, rel=.08, loud=True); s.note("vcs", 40 if v % 2 == 0 else 41, t, e, g=.5, swell=(1.3, .8), att=.03, rel=.08, loud=True, pan=-.25)
s.note("vc", "E2", a, z - a, g=.4, swell=(.25, 1.4), att=.5, rel=.004); s.note("vc", "F2", a + 1.2, z - a - 1.2, g=.4, swell=(.1, 1.5), att=.8, rel=.004, pan=.2); s.note("vla", "A#3", a + 2.4, z - a - 2.4, g=.35, swell=(.05, 1.5), att=1., rel=.004, loud=True, pan=-.3)
if a * BT < k0 - .1: s.note("vno", "D#4", a, k0 / BT - a, g=.6, att=.01, rel=.02, loud=True, glide=1)
s.end()
# ==== 26 B: the mirror stays: wet glasses, one low bow.  27: as 10
a = Q["dance26"][1] + .25; s = Seg("26 the mirror", a, -27, S(27), damp=.1, pres=.3); s.note("gls", "E5", a, S(27) - a, g=.4, att=.5, rel=.1); s.note("gls", "F5", a + .7, S(27) - a - .7, g=.35, att=.5, rel=.1); bows(s, "cbs", "E2", a, S(27), 1.3, .4); s.end()
mirror("27", S(27), Q["palm27"], S(28), -26)
# ==== 28: low bows, the two notes of the beginning, quiet, nearer with each pull.  29: three of the four notes; the last one never comes
s = Seg("28 the two notes", S(28), -23, S(29, .35), damp=.3, pres=1.3)
for t, v in ((S(28), Q["pull28"][1]), (Q["pull28"][1], S(29, .35))): s.note("vcs", "E2", t, v - t + .06, g=.6, swell=(.6, 1.3), att=.08, rel=.05, loud=True, pan=-.2); s.note("cbs", "F2", t, v - t + .06, g=.55, swell=(.6, 1.3), att=.08, rel=.05, loud=True, pan=.2)
s.end(); cradle("29 cradle", V0("L30") - .1, .3, Q["wind29"][1] + .25, -24, n=3, low=False, damp=.35)

SC = {}; TMP = f"{ROOT}/out/legend-sw/score"; os.makedirs(TMP, exist_ok=True)
for k, o in STEMS.items():
    g = min(1.0, .89 / (np.abs(o).max() + 1e-9)); SC[k] = round(float(g), 4); tmp = f"{TMP}/{k}.wav"; wavfile.write(tmp, SR, (o * g).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "4", f"{HERE}/{k}.ogg"], check=True)
json.dump({"end": END, "cues": Q, "scale": SC, "sung": SUNG, "beats26": BE, "segments": [[n, round(float(a), 3), round(float(b), 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in ROWS: print(f"{r[0]:34s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]:.1f} dB")
print("scale", SC, "sung", SUNG)
