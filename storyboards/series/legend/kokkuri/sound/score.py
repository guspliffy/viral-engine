#!/usr/bin/env python3
# The coin game: THE SCORE and THE COIN. Recorded instruments only (VSCO 2 CE + VCSL, both CC0), no synth, no hum, no choir: every held note has a new bow.
#   python3 storyboards/series/legend/kokkuri/sound/score.py [out/instruments]       (folder with vsco/ and vcsl/; how to clone them: tools/sound/horror-cues.py; needs scipy)
# THE CLOCK runs from 7, stands still in 9, comes back in 40 and stops as the coin glides home in 42 (the only relief of the film: the low string goes with it); it is back when the shadow's chin begins to grow (47)
# -> sound/score.ogg (strings, koto, hits), sound/pulse.ogg (the clock), sound/coin.ogg (the four scrapes, the light ways home in 8 and 42, the short jerk of 5 and the tear of 11; its own bus in the mix), sound/score.json (scale, pulse beats, moments, segments)
# Every position is computed from timing.json (cues, shots, framings, words). Run it again after every new timing, then kokkuri-mix.mjs.
# COLOUR: low D = the thing; it comes back a semitone lower (Db). THE SISTERS' PHRASE, own five notes, warm, on D: A4 B4 D5 F#5 E5 (up like two children, and one step back). The koto is a dan tranh, its Vietnamese sister (VCSL).
#   10 whole and quick, then too loud and too fast, cut dead by the jaw | 42 to 45 (the false end) whole and slow on the koto, then in the violins, at its loveliest, a third time as she jumps up: it stops one note too early | 18 its high note bends out of tune | 25B its last note alone
#   26B torn: the strings pull its notes upward and never reach the last one | 26C one warm string, four notes; her hand opens before the fifth | 29 whole, from the hand on her shoulder; the fifth note at last, after "didn't" | 30 its first note
# THE COIN: three real recordings (paper grit, a heavy disc, its squeal), read at the speed of the coin in the picture (board.mjs coinAt) and sent through the same wooden table every time.
# THE LOOP: the low string of frame 0 begins .1 s before the film does; that .1 s is written to the end of the file.
import importlib.util, json, os, subprocess, sys, warnings
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt, fftconvolve
warnings.filterwarnings("ignore")
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END, BLACK = TJ["end"], TJ["black"]; Q = TJ["cues"]
S = lambda n, s=0.0: SH[n]["t0"] + s
E = lambda n, s=0.0: SH[n]["t1"] + s
def FR(n, k, s=0.0): return next(f[1] for f in SH[n]["framings"] if f[0] == k) + s
def wrd(i, word):                                          # the whole word first ("I" is not "It"), else the first one that begins so
    l, w = TJ["lines"][i]["words"], word.lower(); return next((v for v in l if v[0].lower().strip(".,!?") == w), None) or next(v for v in l if v[0].lower().startswith(w))
def W(i, word, s=0.0): return wrd(i, word)[1] + s
def WE(i, word, s=0.0): return wrd(i, word)[2] + s
def VE(i, s=0.0): return TJ["lines"][i]["voEnd"] + s
VO0 = lambda i, s=0.0: TJ["lines"][i]["voiced"][0][0] + s

FL = "../vcsl/Chordophones/Zithers/Dan Tranh/"
hc.INST.update({
    "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12), "czp": ("Strings/Cello Section/pizzT", r"_([A-G]#?\d)_(v\d)_RR1", "v1", "v2", 12),
    "cbn": ("Strings/Solo Contrabass/SusNV", r"_([A-G]#?\d)_(v\d)", "v1", "v3", 12), "vap": ("Strings/Viola Section/pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12),
    "spa": ("Strings/Viola Section/spic", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12), "vas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "vns": ("Strings/Violin Section/susVib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vno": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)", "p", "f", 0),
    "tbs": ("Brass/Tenor Trombone/stac", r"_stac_([A-G]#?\d)_(v\d)_rr1", "v2", "v4", 12), "tus": ("Brass/Tuba/stac", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12),
    "flt": ("Woodwinds/Flute/susNV", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "kot": (FL + "Normal", r"^([A-G]#?\d)_(f|ff|mf)_", "f", "ff", 12), "kov": (FL + "Vibrato", r"^([A-G]#?\d)_vib_(ff|mf)_", "mf", "ff", 12)})
hc.PLUCK |= {"cbp", "czp", "vap", "spa", "tbs", "tus", "kot", "kov"}
hc.INST = {k: hc.INST[k] for k in ["psb", "vln", "vla", "vc", "cb", "vcs", "cbs", "cbn", "spc", "cbp", "czp", "vap", "spa", "vas", "vns", "vno", "tbs", "tus", "flt", "kot", "kov"]}
bank = hc.Bank((sys.argv[1] if len(sys.argv) > 1 else ROOT + "/out/instruments") + "/vsco")
CLAVE, LOG, WB = "Percussion/Claves1_Hit_v%d_rr1_Sum.wav", "Percussion/LogDrumLo_MedM_v%d_rr1_Sum.wav", "../vcsl/Idiophones/Struck Idiophones/Woodblock/wood_click_%s.wav"
STICK, HAND = "VSCO 1 Percussion/drums/other/ethnic/giant/sticks/EthnicLargeSticks_hit_%s.wav", "VSCO 1 Percussion/drums/other/ethnic/giant/hand/EthnicLargeHand_hit_%s.wav"

seed = [41]
def rnd():
    seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
N = int(round(END * SR)); STEMS = {k: np.zeros((N + 4 * SR, 2)) for k in ("score", "pulse", "coin")}; ROWS = []
def lay(stem, t0, x):                                      # what begins before 0.0 is written to the end of the film
    o = STEMS[stem]; i = int(round(t0 * SR))
    if i < 0: o[N + i:N] += x[:-i]; x = x[-i:]; i = 0
    n = min(len(x), len(o) - i); o[i:i + n] += x[:n]
class Seg:
    """one passage: t0 on the board; stop = everything damped there (dead); db = level of its loudest 400 ms"""
    def __init__(s, name, t0, length, db, stop=None, damp=.05, stem="score", pres=0., dense=0.):      # pres = more of the bow and the wood (450-3200 Hz): low strings must be heard on a phone
        s.pres = pres; s.dense = dense; s.name, s.t0, s.db, s.stop, s.damp, s.stem = name, t0, db, stop, damp, stem; s.c = hc.Cue(bank, (stop - t0) if stop else length)
    def note(s, inst, n, t, dur, g=.5, hum=True, **k):
        u = max(0, t - s.t0 + (.012 * rnd() if hum else 0))
        if u < s.c.sec - .02 and dur > .02: s.c.note(inst, n, u, dur, g=g * (1 + .1 * rnd() if hum else 1), **k)
    def drum(s, p, t, g=.8, **k):
        if t - s.t0 < s.c.sec - .02: s.c.drum(p, max(0, t - s.t0), g, **k)
    def end(s):
        x = s.c.done(bool(s.stop))
        if s.pres: x = x + s.pres * sosfiltfilt(butter(1, [450, 3200], "band", fs=SR, output="sos"), x, axis=0)
        if s.stop:
            x = x[:int((s.stop - s.t0) * SR)]; k = min(len(x), int(s.damp * SR)); x[-k:] *= np.linspace(1, 0, k)[:, None] ** 2
        if s.dense: x = np.tanh(x * s.dense / np.abs(x).max()) / np.tanh(s.dense)      # the skin of the drum is at its end: body instead of a spike
        w = int(.4 * SR); m = x.mean(1); e = np.convolve(m * m, np.ones(w) / w, "same"); x = x * 10 ** (s.db / 20) / (np.sqrt(e.max()) + 1e-12)
        lay(s.stem, s.t0, x); ROWS.append((s.name, s.t0, s.stop or s.t0 + len(x) / SR, s.db))
up = lambda n, k: (midi(n) if isinstance(n, str) else n) + k
def bows(s, inst, n, a, b, step=.8, g=.4, lo=.45, bend=0., g1=None, **k):
    """one note held from a to b, but never a hold: a new bow every `step` seconds, each swells; bend = semitones over the whole length; g1 = strength at the end"""
    m = up(n, 0); t = a
    while t < b - .08:
        d = min(step * (1 + .12 * rnd()), b - t); u, v = (t - a) / (b - a), (t + d - a) / (b - a)
        s.note(inst, m + bend * u, t, d + (.06 if t + d < b - .08 else 0), g=g + ((g1 or g) - g) * u, swell=(lo, 1.1), glide=bend * (v - u), hum=False, **{"att": .09, "rel": .09, **k}); t += d

# ==== 1 and 30: THE SAME STRING. Already sounding hard at 0.0, slides down a semitone with the thing, stops dry; a held breath of strings stops with it
def FALL(name, a, drop, cut, db):
    s = Seg(name, a - .1, 0, db, stop=cut, damp=.035, pres=1.8); t = a - .1; d = drop - t
    s.note("cbs", "Eb2", t, d, g=.95, swell=(.8, 1.25), glide=-1, att=.1, rel=.012, loud=True, hum=False); s.note("vcs", "Eb2", t, d, g=.6, swell=(.8, 1.3), glide=-1, att=.1, rel=.012, loud=True, hum=False, pan=-.2)
    s.note("cbn", "Eb2", t, d, g=.5, swell=(.8, 1.2), glide=-1, att=.1, rel=.012, loud=True, hum=False, pan=.2)
    for j, n in enumerate(["D4", "Eb4", "Ab4"]): s.note("vla", n, a + .03, drop - a - .03, g=.42, swell=(.06, 1.4), glide=1.5, att=.1, rel=.006, loud=True, hum=False, pan=(j - 1) * .5)
    s.drum(hc.GIANT % "ff_1", drop - .008, 1.3, dur=.32, fade=.25); s.drum(CLAVE % 3, drop, .5, dur=.2, rate=.62, fade=.12); s.note("spc", "D2", drop, .3, g=1., att=.001, loud=True, hum=False); s.note("cbp", "D2", drop, .6, g=.7, att=.001, loud=True, hum=False)
    bows(s, "cbs", "D2", drop + .05, cut, step=.95, g=.6, lo=.6, att=.05, rel=.08, loud=True); bows(s, "vcs", "D2", drop + .05, cut, step=1.1, g=.3, lo=.6, att=.05, rel=.08)
    s.end()
FALL("1 the low string", 0.0, Q["drop1"], S(3), -13)
# ==== 3: nothing but the coin.   4: it comes back a semitone lower
s = Seg("4 a semitone lower", S(4, .06), 0, -17.5, stop=S(5, .02), damp=.03, pres=1.5); bows(s, "cbs", "Db2", S(4, .06), S(5, .02), step=.68, g=.6, lo=.35, g1=.8, loud=True, att=.12); bows(s, "vcs", "Db2", S(4, .1), S(5, .02), step=.68, g=.35, lo=.3); s.end()
# ==== 5a: it climbs with the black finger and stops with her slip.   5b: a held breath; at "belongs" it goes only half way home
s = Seg("5 climbs to the slip", S(5), 0, -15, stop=Q["slip5"], damp=.012); d = Q["slip5"] - S(5)
for i, n, g in [("cbs", "D2", .8), ("vc", "D3", .6), ("vc", "Eb3", .5), ("vla", "A3", .5), ("vla", "Bb3", .4)]: s.note(i, n, S(5), d, g=g, swell=(.12, 1.5), glide=5, att=.06, rel=.008, loud=True, hum=False)
s.end()
s = Seg("5 half way home", Q["back5"], 0, -18.5, stop=S(6), damp=.04, pres=1.2)
s.note("cbs", "Eb2", Q["back5"], .28, g=.7, swell=(1.1, .8), glide=-1, att=.02, rel=.05, loud=True, hum=False); s.note("cbs", "D2", Q["back5"] + .25, S(6) - Q["back5"] - .25, g=.6, swell=(1, .8), att=.05, rel=.04, loud=True, hum=False); s.note("cbp", "D2", Q["back5"], .8, g=.8, att=.001, loud=True, hum=False)
s.note("vas", "Ab3", Q["back5"] + .1, S(6) - Q["back5"] - .1, g=.4, swell=(.5, 1.1), att=.15, rel=.04, hum=False); s.end()
# ==== 6: a short pull up, the braid: HIT
s = Seg("6 pull", S(6), 0, -20, stop=Q["yank6"], damp=.008); d = Q["yank6"] - S(6)
for i, n in [("vla", "Eb4"), ("vla", "E4"), ("vc", "Eb3")]: s.note(i, n, S(6), d, g=.5, swell=(.06, 1.5), glide=3, att=.15, rel=.006, loud=True, hum=False)
s.end()
def HIT(name, t, stop, db, top=("Db4", "D4", "G4", "Ab4"), low=("C2", "Db2", "F#2"), drum=1., damp=.03, wood=.6):
    t -= .010; s = Seg(name, t, 0, db, stop=stop, damp=damp)                       # the drum head answers late: the blow itself falls on the cue
    s.drum(hc.GIANT % "ff_1", t, drum); s.drum(hc.BD % "fff_1", t, .9 * drum); s.drum(hc.TIMP % (2, "v4"), t, .5); s.drum(CLAVE % 3, t, wood, dur=.25, rate=.7, fade=.15)
    for n in low: s.note("vc", n, t, stop - t, g=.9, swell=(1.4, .5), att=.003, rel=.02, loud=True, hum=False); s.note("spc", n, t, .4, g=.8, att=.001, loud=True, hum=False)
    for j, n in enumerate(top): s.note("vla", n, t, stop - t, g=.55, swell=(1.4, .35), att=.003, rel=.02, loud=True, hum=False, pan=(j - 1.5) * .3)
    for i, n in [("tus", "C2"), ("tbs", "C3"), ("tbs", "Db3"), ("tbs", "F#3")]: s.note(i, n, t, .45, g=.7, att=.001, rel=.03, loud=True, hum=False)
    s.end()
HIT("6 HIT braid", Q["yank6"], min(Q["yank6"] + .42, VO0("L05", -.02)), -15)
# ==== THE CLOCK: a heart on a low drum and a low plucked string
BEATS = []
def pulse(a, b, bpm, db, bpm1=None, dub=.5, hard=0., stop=None, name=None):
    s = Seg(name or f"pulse {bpm}", a, 0, db, stop=stop or b, damp=.03 if stop else .2, stem="pulse", pres=1.2); t, k = a, 0
    while t < b - .1:
        u = (t - a) / max(.1, b - a); q = 60 / (bpm + ((bpm1 or bpm) - bpm) * u); n = ["D2", "D2", "Eb2", "D2"][k % 4]; BEATS.append(round(t, 3))
        s.drum(hc.BD % ("f_1" if hard > .5 else "mp_1"), t, .42, dur=.9, fade=.3); s.drum(HAND % ("f_1" if hard > .5 else "mp_1"), t, .6 + .3 * hard, dur=.6, fade=.2); s.note("cbp", n, t, min(q, .9), g=.45, att=.001, rel=.2, loud=hard > .3, hum=False)
        s.note("czp", up(n, 12), t, .45, g=.8, att=.001, rel=.15, loud=hard > .3, hum=False); s.note("kot", up(n, 12), t, .26, g=.5, att=.001, rel=.16, hum=False); s.drum(LOG % (3 if hard > .5 else 2), t, .5, dur=.3, rate=.8, fade=.2)    # what a phone can play of it: a damped koto string, a hollow wood
        if t + .34 * q < b - .05: s.drum(hc.BD % "mp_1", t + .34 * q, dub * .6, dur=.6, fade=.2); s.drum(HAND % "p_1", t + .34 * q, .4, dur=.4, fade=.15); s.drum(LOG % 1, t + .34 * q, .45 * dub, dur=.25, rate=.72, fade=.18)
        t += q; k += 1
    s.end(); return t                                                                     # where the next beat falls: the next stretch goes on from there, without a stumble
nx = pulse(VO0("L06"), E(7), 66, -17.5); pulse(max(S(8), nx), E(8), 72, -17)
# ==== 7: one low bow that leans on the word "lie"
a = FR(7, "B"); s = Seg("7 leans on lie", a, 0, -20, stop=S(8, .05), damp=.1, pres=1.5); b = W("L06", "lie")
bows(s, "cbs", "D2", a, b, step=1., g=.45, lo=.4, g1=.7); s.note("cbs", "D2", b, S(8, .05) - b, g=.8, swell=(1.1, .5), glide=-1, att=.03, rel=.1, loud=True, hum=False); s.note("vas", "Ab3", b, S(8, .05) - b, g=.4, swell=(1, .3), glide=-1, att=.05, rel=.1, hum=False); s.end()
# ==== 8 T: under the coin that goes home by itself: one bow on the edge of the string, hardly there, and it sinks
a, b = Q["home8"][0], Q["home8"][1] + .2; s = Seg("8 it goes home", a, 0, -29, stop=b, damp=.12); s.note("psb", "D5", a, b - a, g=.4, swell=(.2, 1.), glide=-2, att=.2, rel=.1, hum=False); s.end()
# ==== 9: the clock stops. A bamboo breath that asks "?" with the tilting head
t = Q["tilt9"]; s = Seg("9 the flute asks", t - .05, 0, -20, stop=S(10), damp=.05); s.note("flt", "D4", t - .05, .5, g=.6, swell=(.6, 1.1), glide=2.6, att=.05, rel=.12, loud=True, hum=False); s.note("cbp", "D2", t, .7, g=.6, att=.001, rel=.3, hum=False); s.end()
# ==== THE SISTERS' PHRASE
PH = ["A4", "B4", "D5", "F#5", "E5"]
def phrase(s, t, q, g=.8, shift=0, ring=1.2, pan=0., inst="kot", **k):
    for j, n in enumerate(PH): s.note(inst, up(n, shift), t + j * q, ring if j < 4 else ring * 1.5, g=g * (1.15 if j == 3 else 1), pan=pan, hum=False, **{"att": .001, "rel": .35, **k})
a, cut, C10 = Q["laugh10"], Q["snap11"], FR(10, "C"); q = (C10 - a) / 5
BASS10 = ["D3", "A3", "F#3", "A3", "D3", "A3", "B2", "F#3", "G2", "D3", "A2", "E3", "D3", "A3"]
s = Seg("10 the phrase, laughing", a, 0, -18.5, stop=C10 + .02, damp=.05); phrase(s, a, q, pan=.3)
for j, n in enumerate(BASS10[:5]): s.note("vap" if j % 2 else "czp", n, a + j * q, .25, g=.4, att=.001, rel=.08, hum=False)
s.end()
# 10C: and once more, too loud and too fast: the jaw bites it off
b = C10 + .01; q = .1; s = Seg("10 the phrase, too loud", b, 0, -16.5, stop=cut, damp=.008); phrase(s, b, q, pan=.3); phrase(s, b + .05, q, shift=-12, g=.7, pan=-.3); phrase(s, b + 5 * q, q * .85, g=.9, pan=.3)
for j, n in enumerate(BASS10): s.note("vap" if j % 2 else "czp", n, b + j * q, .2, g=.45, att=.001, rel=.06, loud=True, hum=False)
s.end()
# ==== 11: STORM: drums that fall over each other, strings that tear, all of it into the candle dish
a, r0, r1 = cut + .07, Q["tear11"][0], Q["tear11"][1]; stop = r1 + .55
s = Seg("11 storm", a, 0, -11, stop=stop, damp=.4); t, k, q = a, 0, .15
while t < r1 - .02:
    u = (t - a) / (r1 - a); s.drum(STICK % ("fff_1" if k % 3 == 0 else "f_2" if k % 3 == 1 else "f_1"), t, .7 + .3 * u, dur=.8, fade=.3, pan=[-.4, .4, 0][k % 3])
    if k % 2 == 0: s.drum(hc.GIANT % "ff_2", t, .75, dur=1., fade=.3); s.note("spc", up("D2", [0, 1, 6, 7][k // 2 % 4]), t, .3, g=1., att=.001, loud=True, hum=False)
    t += q * (1 - .45 * u); k += 1
for j, (i, n) in enumerate([("vla", "D4"), ("vla", "Eb4"), ("vln", "A4"), ("vln", "Bb4"), ("vc", "D3")]): s.note(i, n, a, r0 - a, g=.4, swell=(.5, 1), glide=2, att=.02, rel=.02, loud=True, hum=False); s.note(i, up(n, 2), r0, r1 - r0, g=.6, swell=(.9, 1.5), glide=9, att=.004, rel=.006, loud=True, hum=False, pan=(j - 2) * .25)
s.drum(hc.GIANT % "ff_1", r1 - .008, 1.6); s.drum(hc.BD % "fff_1", r1 - .008, 1.5); s.drum(STICK % "fff_1", r1 - .004, 1.2)
for n in ["C2", "Db2", "F#2"]: s.note("vc", n, r1, stop - r1, g=.9, swell=(1.4, .1), glide=-1, att=.003, rel=.2, loud=True, hum=False)
s.end()
# ==== 40, 41: the clock and the low string, hot wax over it: two violas that rub and climb; the head tilts (tilt41): the violas stop, only the low string listens on
pulse(S(40, .06), Q["home42"][0], 78, -17.5)
a, b, z = S(40, .02), Q["tilt41"], Q["home42"][0] + .5; s = Seg("40 the low string", a, 0, -17.5, stop=z, damp=.45, pres=1.5)
bows(s, "cbs", "D2", a, z, step=.72, g=.6, lo=.4, loud=True, att=.1); bows(s, "vcs", "D2", a, z, step=.9, g=.35, lo=.35)
for n, g, p in (("Eb3", .5, -.3), ("A3", .4, .3), ("Bb3", .4, 0)): bows(s, "vla", n, a, b, step=.42, g=g * .6, g1=g, lo=.35, bend=3, att=.05, rel=.02 if n != "A3" else .03, loud=True, pan=p)
s.end()
# ==== 42 - 45: THE FALSE END. The clock has stopped, the low string dies away under the coin. When the coin lies still, the sisters' tune, slow, a plucked string over a cello: the only real relief of the film, nothing in it is wrong.
#      44: violins and a full warm orchestra while Mama speaks. 45: the third time, as Mio jumps up: A, B, D, F#, and where the last note has to come (lift45, the end of the thread) there is nothing
KN, LT, STOP = Q["knock44"], Q["light44"], Q["lift45"][1]; a = Q["home42"][1] + .06; q1 = (KN[0] - .2 - a) / 4; q3 = .33; a3 = STOP - 4 * q3; a2 = LT + .08; q2 = (a3 - a2) / 8
s = Seg("42 the tune, a relief", a, 0, -19.5, stop=a2 + .4, damp=.4); phrase(s, a, q1, inst="kov", ring=1.6, rel=.5, pan=.1)
s.note("vcs", "D3", a, 2 * q1 + .1, g=.4, swell=(.35, 1), att=.25, rel=.2, hum=False, pan=-.2); s.note("vcs", "B2", a + 2 * q1, q1 + .1, g=.42, swell=(.8, 1), att=.12, rel=.2, hum=False, pan=-.2); s.note("vcs", "A2", a + 3 * q1, q1 + .1, g=.42, swell=(.9, 1), att=.12, rel=.2, hum=False, pan=-.2)
s.note("vcs", "D3", a + 4 * q1, a2 - a - 4 * q1 + .3, g=.42, swell=(.9, .5), att=.12, rel=.3, hum=False, pan=-.2); s.note("vas", "F#3", a + q1, 2 * q1, g=.25, swell=(.3, 1), att=.25, rel=.25, hum=False, pan=.3); s.note("vas", "G3", a + 3 * q1, a2 - a - 3 * q1 + .2, g=.25, swell=(.9, .5), att=.15, rel=.3, hum=False, pan=.3); s.end()
s = Seg("44 the tune, loveliest", a2 - .02, 0, -16.5, stop=STOP, damp=.02)
MEL = [("A4", 0, 1), ("B4", 1, 1), ("D5", 2, 1), ("F#5", 3, 1), ("E5", 4, 2), ("D5", 6, 1), ("B4", 7, 1)]
for n, k, d in MEL: s.note("vns", n, a2 + k * q2, d * q2 + .08, g=.55, swell=(.75, 1.05), att=.07, rel=.12, hum=False, pan=-.15); s.note("vas", up(n, -12), a2 + k * q2, d * q2 + .08, g=.32, swell=(.7, 1.), att=.08, rel=.12, hum=False, pan=.25); s.note("kot", n, a2 + k * q2, 1.3, g=.55, att=.001, rel=.4, hum=False, pan=.1)
CH = [(0, 3, "D3", ("A3", "F#4")), (3, 3, "G2", ("B3", "D4")), (6, 2, "A2", ("E3", "D4"))]                                # D, G (the tune leans on it), A
for k, d, n, ch in CH:
    s.note("vcs", n, a2 + k * q2, d * q2 + .15, g=.55, swell=(.7, 1.), att=.12, rel=.2, hum=False, pan=-.1); s.note("czp", n, a2 + k * q2, .9, g=.5, att=.001, rel=.3, hum=False); s.note("cbs", up(n, -12) if n != "G2" else "G1", a2 + k * q2, d * q2 + .1, g=.3, swell=(.7, 1.), att=.12, rel=.2, hum=False)
    for j, m in enumerate(ch): s.note("vas" if j == 0 else "vns", m, a2 + k * q2, d * q2 + .15, g=.24, swell=(.6, 1.), att=.18, rel=.2, hum=False, pan=.5 - j)
    for h in range(d): s.note("vap", ch[h % 2], a2 + (k + h + .5) * q2, .3, g=.28, att=.001, rel=.12, hum=False, pan=.35)
for j, n in enumerate(PH[:4]): last = j == 3; s.note("vns", n, a3 + j * q3, q3 + (0 if last else .06), g=.6 + .05 * j, swell=(.8, 1.15), att=.05, rel=.02 if last else .1, loud=j > 1, hum=False, pan=-.15); s.note("kot", n, a3 + j * q3, 1., g=.7, att=.001, rel=.3, hum=False, pan=.1); s.note("vas", up(n, -12), a3 + j * q3, q3 + (0 if last else .06), g=.35, swell=(.8, 1.1), att=.06, rel=.02 if last else .1, hum=False, pan=.25)
for t, d, n, m in ((a3, 2 * q3, "D3", "A3"), (a3 + 2 * q3, q3, "B2", "F#3"), (a3 + 3 * q3, q3, "A2", "C#4")): s.note("vcs", n, t, d + .05, g=.55, swell=(.8, 1.1), att=.08, rel=.03, hum=False, pan=-.1); s.note("vas", m, t, d + .05, g=.28, swell=(.8, 1.1), att=.1, rel=.03, hum=False, pan=.5); s.note("czp", n, t, .5, g=.5, att=.001, rel=.2, hum=False)
s.end()
# ==== 46: nothing at all.   47: it never arrives: low strings, violas, violins, one above the other; each climbs, and as the highest fades a lower one has long begun: it only ever goes up. The clock is back with the first inch of the chin. Cut off just before the paper breaks
BU, PR = Q["burst48"], Q["press48"]; a, b = Q["tilt47"], BU - .07; d = b - a; s = Seg("47 it never arrives", a, 0, -16, stop=b, damp=.006)
for i, n, u0, u1, up_, g, p in (("cbs", "D2", 0, .62, 5, .5, 0), ("vcs", "Eb2", .0, .62, 5, .4, -.3), ("vc", "D3", .10, .74, 9, .35, .3), ("vla", "Ab3", .24, .86, 10, .35, -.4), ("vla", "D4", .40, 1, 10, .45, .4), ("vln", "Ab4", .55, 1, 9, .5, -.2), ("cbs", "D2", .55, 1, 7, .7, 0), ("vc", "Eb3", .62, 1, 9, .6, .2), ("vln", "Eb5", .74, 1, 8, .5, .3), ("vns", "A5", .82, 1, 6, .5, 0)):
    top = u1 == 1; s.note(i, n, a + u0 * d, (u1 - u0) * d, g=g, swell=(.08, 1.5) if top else (.3, .8), glide=up_, att=.12, rel=.006 if top else .3, loud=True, hum=False, pan=p)
s.end(); pulse(Q["jaw47"][0], b, 92, -19, bpm1=132, stop=b, name="heart 47")
# ==== 48 A: IT BREAKS THROUGH: the biggest blow before the shove, and strings that are torn upward with its scream; all of it stops at the finger.   48 B: her finger: one dry low blow
t = BU - .010; s = Seg("48 THE BURST", t, 0, -12, stop=PR - .02, damp=.02, dense=1.6); k = PR - .02 - t
s.drum(hc.GIANT % "ff_1", t, 1.5); s.drum(hc.BD % "fff_1", t, 1.4); s.drum(hc.TIMP % (2, "v4"), t, .8); s.drum(STICK % "fff_1", t + .004, 1.1); s.drum(CLAVE % 3, t, .7, dur=.2, rate=.6, fade=.12); s.drum(STICK % "fff_1", t + .13, .7, pan=.4); s.drum(STICK % "f_2", t + .23, .5, pan=-.4)
for n in ("C2", "Db2", "F#2"): s.note("vc", n, t, k, g=1., swell=(1.5, .5), glide=-1, att=.003, rel=.02, loud=True, hum=False); s.note("spc", n, t, .4, g=1., att=.001, loud=True, hum=False)
for i, n in (("tus", "C2"), ("tbs", "C3"), ("tbs", "Db3"), ("tbs", "F#3"), ("tbs", "G3")): s.note(i, n, t, .5, g=.9, att=.001, rel=.03, loud=True, hum=False)
for j, (i, n) in enumerate((("vla", "Eb4"), ("vla", "E4"), ("vln", "Bb4"), ("vln", "B4"), ("vns", "F5"))): s.note(i, n, t, k, g=.6, swell=(1.3, .9), glide=6, att=.003, rel=.012, loud=True, hum=False, pan=(j - 2) * .3)
s.end()
t = PR - .010; s = Seg("48 the finger", t, 0, -17, stop=PR + .24, damp=.12); s.drum(hc.GIANT % "ff_2", t, 1., dur=.4); s.drum(hc.BD % "ff_1", t, .8, dur=.4); s.drum(CLAVE % 3, t + .006, .4, dur=.12, rate=.5, fade=.08); s.note("spc", "D2", t, .2, g=.9, att=.001, loud=True, hum=False); s.end()
# ==== 12A: without a breath on: the claw that pulls: one line climbs, new bows all the time, and is gone when she looks up.   12B: on "sister" ONE low note that bends down: the first doubt
a, b = PR + .3, FR(12, "B"); s = Seg("12 climbs as it pulls", a, 0, -16.5, stop=b, damp=.03); n12 = max(5, round((b - a) / .5)); st = (b - a) / n12
for k in range(n12):
    u = k / n12
    for i, n, g in [("vc", "D3", .5), ("vc", "Eb3", .4), ("vla", "A3", .35 + .2 * u)]: s.note(i, up(n, k), a + k * st, st + .05, g=g * (.7 + .5 * u), swell=(.35, 1.1), glide=1, att=.05, rel=.05, loud=True, hum=False)
    if u > .45: s.note("vln", up("Bb4", k), a + k * st, st + .05, g=.4 * u, swell=(.3, 1.2), glide=1, att=.06, rel=.04, loud=True, hum=False)
s.end()
t = W("L12", "sister", -.02); b = S(13, .05); s = Seg("12 sister: it bends", t, 0, -17, stop=b, damp=.12, pres=1.7); k = min(.32, (b - t) * .35)
for i, n, g in (("cbs", "D2", .9), ("vcs", "D3", .35), ("cbn", "D2", .4)): s.note(i, n, t, k + .05, g=g, swell=(1., 1.), att=.03, rel=.05, loud=True, hum=False); s.note(i, n, t + k, b - t - k, g=g, swell=(1., .55), glide=-1.7, att=.05, rel=.12, loud=True, hum=False)
s.end()
pulse(FR(12, "B"), Q["ear13"], 84, -20)        # it stops at the ear: the whisper is alone there
# ==== 13: under the whisper: one bow on the edge of the string
s = Seg("13 one cold bow", S(13, .1), 0, -25.5, stop=S(14, -.02), damp=.05); bows(s, "psb", "D5", S(13, .1), S(14), step=.8, g=.4, lo=.3, bend=1.5, att=.12, rel=.12); s.end()
# ==== 14 - 16: nothing.   17: the clock is back.   18: the high note of the phrase, and it bends out of tune
nx = pulse(S(17), E(17), 96, -17); nx = pulse(max(S(18), nx), E(18), 98, -20)
s = Seg("17 a bow that trembles", S(17, .1), 0, -22, stop=S(18), damp=.1); [bows(s, "vla", n, S(17, .1), S(18), step=.7, g=.35, lo=.35, g1=.6, bend=1) for n in ("A3", "Bb3")]; s.end()
t = VE("L16", -.32); s = Seg("18 bends out of tune", t, 0, -16.5, stop=E(18, .02), damp=.09)     # the same string, let go slowly: the glide starts late
k0 = min((z for z in bank.notes["kot"] if z[1] == "f"), key=lambda z: abs(z[0] - midi("F#5"))); r, x = bank.load(k0[2], False); n = int((E(18, .04) - t) * SR); u = np.arange(n) / SR
pos = np.cumsum(2 ** ((midi("F#5") - k0[0] - 1.45 * np.clip((u - .2) / max(.2, u[-1] - .35), 0, 1) ** 1.3) / 12)) * r / SR; s.c.put(np.stack([np.interp(pos, np.arange(len(x)), x[:, c], right=0) for c in (0, 1)], 1), 0, .9); s.end()
# ==== 19: she is sure. One thin warm string that goes on into the glide of the coin; it is gone when the coin stands still
pulse(max(S(19), nx), Q["scrape20"][0], 104, -17.5)
a, b = S(19, .2), Q["scrape20"][1]; s = Seg("19 a thin hope", a, 0, -23, stop=b, damp=.015); bows(s, "vno", "F#5", a, b, step=.95, g=.4, lo=.5, att=.14, rel=.12); s.end()
# ==== 20: it swerves: HIT at the turn, a second blow as it stands on YES
HIT("20 HIT swerve", Q["swerve20"][0], S(21), -15, top=("Eb4", "E4", "A4", "Bb4"), damp=.12)
t = Q["swerve20"][1] - .010; s = Seg("20 YES", t, .9, -19); s.drum(hc.GIANT % "ff_2", t, .9, dur=.8); s.drum(hc.BD % "ff_1", t, .7, dur=.7); s.end()
# ==== 21, 23: the fastest clock; one string climbs from her first tear to the shove, in the middle of a bow it is torn off: two frames of nothing, and then the blow
sh = Q["shove24"]; CUT = sh - .055
nx = pulse(S(21), S(23), 124, -17, dub=.4); pulse(max(S(23), nx), CUT, 138, -15.5, bpm1=160, hard=1., dub=.8, stop=CUT, name="heart 23")
s = Seg("21 thin and high", S(21, .1), 0, -24, stop=S(23), damp=.05); bows(s, "vns", "Bb5", S(21, .1), S(23), step=.6, g=.4, lo=.4, bend=1, loud=True); s.end()
a = S(21, .05); s = Seg("21 the climb", a, 0, -14.5, stop=CUT, damp=.006); n22 = max(6, round((CUT - a) / .42)); st = (CUT - a) / n22
for k in range(n22):
    u = k / n22; m = 12 * u ** 1.2; m1 = 12 * ((k + 1) / n22) ** 1.2; sw = (.4 + .4 * u, 1.15); kw = dict(swell=sw, glide=m1 - m, att=.05, rel=.012 if k == n22 - 1 else .05, hum=False)
    s.note("vno", up("D4", m), a + k * st, st + .05, g=.10 + .30 * u, loud=True, **kw); s.note("vla", up("D4", m), a + k * st, st + .05, g=.05 + .55 * u ** 1.5, loud=True, **kw)
    if u > .35: s.note("vla", up("Eb4", m), a + k * st, st + .05, g=.6 * u ** 2, loud=True, pan=-.4, **kw); s.note("vc", up("Eb3", m), a + k * st, st + .05, g=.7 * u ** 2, loud=True, pan=.4, **kw)
    if u > .6: s.note("vln", up("D5", m), a + k * st, st + .05, g=.6 * u ** 2, loud=True, **kw); s.note("vln", up("Eb5", m), a + k * st, st + .05, g=.5 * u ** 2, loud=True, **kw)
s.end()
# ==== 24: the clock is dead for good. THE SHOVE: every low skin and wood we have, once, dry, damped after .2 s (palm, cloth and body are real, in the mix).   Her body on the floor: one low blow, less
t = sh - .010; s = Seg("24 THE SHOVE", t, 0, -11, stop=sh + .21, damp=.13, dense=3.5)
for d, g in ((hc.GIANT % "ff_1", 1.5), (hc.GIANT % "ff_2", 1.), (hc.BD % "fff_1", 1.5), (STICK % "fff_1", 1.1), (HAND % "f_1", 1.)): s.drum(d, t, g, dur=.3, fade=.2)
s.drum(CLAVE % 3, t + .006, .8, dur=.12, rate=.5, fade=.08); s.drum(LOG % 3, t + .006, .9, dur=.15, rate=.6, fade=.1)
for n in ("C2", "Db2", "F#2"): s.note("spc", n, t + .004, .2, g=1., att=.001, loud=True, hum=False)
s.end()
t = Q["thud24"] - .010; s = Seg("24 thud", t, 0, -16, stop=Q["thud24"] + .2, damp=.12); s.drum(hc.GIANT % "ff_1", t, 1., dur=.4); s.drum(hc.BD % "fff_2", t, 1., dur=.4); s.end()
# ==== 25: the slip is in the mix, alone.   25B: the last note of the phrase, alone
t = WE("L20", "slipping", .06); s = Seg("25 one note", t, 1.6, -19.5); s.note("kov", "E5", t, 1.6, g=.8, att=.001, rel=.6, hum=False); s.end()
# ==== 26A: she is dragged off: low strings begin with his first pull and go on, without a hole, into 26B
B26, CAT, SEE, OPEN, GONE = FR(26, "B"), Q["catch26"], Q["see26"], Q["open26"], Q["gone26"]; a = Q["grip26"][1]
s = Seg("26 the dark pulls", a, 0, -18, stop=CAT + .03, damp=.05)
for j, (i, n) in enumerate([("cb", "D2"), ("vc", "Eb2"), ("vc", "A2"), ("vla", "D3"), ("vla", "Ab3")]): s.note(i, n, a + .3 * j, CAT + .03 - a - .3 * j, g=.6, swell=(.12, 1.5), glide=2, att=.2, rel=.03, loud=True, hum=False, pan=(j - 2) * .25)
s.end()
# ==== 26B: Mio between the coin and her sister, no words, the loudest feeling of the film. The sisters' tune in the violins, every note is pulled up toward the next one and tears before it gets there (A, D, F#, and the fifth never comes);
#      the basses slide the other way: the chord itself is stretched. The two pulls are the picture's (scene-b, 26B: .12-.5 and .62-end after the catch). It lands nowhere: her eyes go down (see26) and it is gone
P1, P2 = CAT + .12, CAT + .62; t = B26 - .02; s = Seg("26B stretched", t, 0, -10.5, stop=SEE, damp=.13, pres=.5)
def tear(n, t0, t1, up_, g, lo, hi):                       # one pull of the whole string orchestra: n = the tune's note
    d = t1 - t0
    for i, k, w, pan in (("vns", 0, 1., -.25), ("vno", 0, .55, .1), ("vln", 0, .45, .3), ("vas", -8, .7, -.4), ("vcs", -12, .8, .35)): s.note(i, up(n, k), t0, d, g=g * w, swell=(lo, hi), glide=up_, att=.05, rel=.05, loud=True, hum=False, pan=pan)
tear("A4", t, CAT + .02, 1.6, .45, .25, 1.)
tear("D5", CAT, P1 + .4, 2.8, .5, .6, 1.2); tear(up("D5", 2.8), P1 + .38, P2 + .03, .4, .34, 1., .8)      # the first pull; it holds, and trembles
tear("F#5", P2, SEE, 1.8, .85, .7, 1.4)                    # it leans over the E it wants to fall to, and away from it
for i, k, g in (("cbs", 0, .8), ("vc", 12, .55), ("cbn", 0, .4)): s.note(i, up("D2", k), CAT, P2 - CAT + .03, g=g * .8, swell=(1.1, .7), glide=-1, att=.02, rel=.05, loud=True, hum=False); s.note(i, up("Db2", k), P2, SEE - P2, g=g * 1.15, swell=(.9, 1.3), glide=-2, att=.04, rel=.05, loud=True, hum=False)
s.drum(hc.GIANT % "f_1", CAT - .008, .9, dur=.9, fade=.4); s.drum(hc.BD % "f_1", CAT - .008, .8, dur=.8, fade=.3); s.drum(hc.GIANT % "ff_2", P2 - .008, .9, dur=.9, fade=.4); s.drum(hc.BD % "ff_1", P2 - .008, .8, dur=.8, fade=.3)
s.end()
# ==== 26C: she understands. One soft warm string: the tune, low in the cellos: A, B, D at "I'm", F# at "leaving"; it holds while her fingers open, then the warmth is sucked out of it (gone26). The fifth note is missing
v, l = max(VO0("L28"), SEE + .3), max(W("L28", "leaving"), SEE + .6); TUNE = [("A3", SEE + .02), ("B3", (SEE + v) / 2 + .02), ("D4", v), ("F#4", l), (None, GONE + .03)]
s = Seg("26C one warm string", SEE, 0, -20.5, stop=GONE + .03, damp=.05)
for (n, t0), (_, t1) in zip(TUNE, TUNE[1:]):
    last = n == "F#4"; s.note("vcs", n, t0, t1 - t0 + (0 if last else .07), g=.55, swell=(.75, .38) if last else (.6, 1.), att=.09, rel=.10, hum=False, pan=-.1)
s.end()
# ==== 27: nothing.   28: one low string stays while it goes up, and is gone with it
a, b = Q["leave28"], S(29); s = Seg("28 one string stays", a, 0, -21, stop=b, damp=.25, pres=1.5); bows(s, "cbs", "D2", a, b, step=.85, g=.6, lo=.5, loud=True, att=.1); bows(s, "vcs", "D2", a, b, step=1., g=.3, lo=.4)
s.end()
# ==== 29: the arm comes in silence. With the hand on her shoulder the phrase begins, whole and slow; its fifth note, missing in 26C, falls when he has said "didn't"
h = Q["hand29"]; q = float(np.clip((VE("L24", .06) - h) / 4, .24, .56)); a = h + .01; P29 = [round(a + j * q, 3) for j in range(5)]
s = Seg("29 the phrase, whole", a, 0, -18, stop=S(30, -.05), damp=.25); phrase(s, a, q, ring=1.9, inst="kov", rel=.5)
b, m = S(30, -.05), P29[4]; s.note("vcs", "D3", a, m - a + .1, g=.45, swell=(.35, 1), att=.2, rel=.15, hum=False); s.note("vcs", "A2", m, b - m, g=.6, swell=(.9, .5), att=.1, rel=.3, hum=False); s.note("cbs", "A1", m, b - m, g=.4, swell=(.8, .4), att=.12, rel=.3, hum=False); s.note("vas", "C#4", m, b - m, g=.25, swell=(.7, .4), att=.15, rel=.3, hum=False); s.end()
# ==== 30: frame 0 again; and the first note of the phrase after her question.   31: nothing
FALL("30 the low string again", S(30), Q["drop30"], S(31), -13.5)
t = VE("L25", .07); s = Seg("30 the first note", t, 0, -18, stop=S(31), damp=.04); s.note("kov", "A4", t, S(31) - t, g=.8, att=.001, rel=.05, hum=False); s.end()

# ==== THE COIN (board.mjs coinAt, the same curves)
rdx = lambda p: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
GRIT, DISC, SQUEAL = [rdx(f"{HERE}/fx/coin-{k}.ogg") for k in ("grit", "disc", "squeal")]; GRIT, DISC, SQUEAL = [x / np.sqrt((x ** 2).mean()) for x in (GRIT, DISC, SQUEAL)]
filt = lambda x, f, kind, n=2: sosfiltfilt(butter(n, f, kind, fs=SR, output="sos"), x)
TABLE = rdx(ROOT + "/assets/sfx/real/thump-wood/thump-wood-01.ogg")[:int(.16 * SR)]; TABLE = filt(TABLE, [110, 1500], "band", 1) * np.exp(-np.arange(len(TABLE)) / SR / .035); TABLE /= np.sqrt((TABLE ** 2).sum())   # one knock on wood = what the table adds to every scrape
CLICK = rdx(ROOT + "/assets/sfx/real/coin-wood/coin-wood-01.ogg")[:int(.05 * SR)]; CLICK = CLICK / np.abs(CLICK).max() * np.exp(-np.arange(len(CLICK)) / SR / .012)
ease = lambda u: u * u * (3 - 2 * u); lin = lambda t, q: np.clip((t - q[0]) / (q[1] - q[0]), 0, 1); zone = [0.0]
def scrape(name, q, way, db, length=1., bright=1., stop=1., squeal=.5, env=None):
    """q = [start, end], way(t) = part of the way 0..1; length = how far it goes (1 = NO to YES)"""
    n = int((q[1] - q[0]) * SR); t = q[0] + np.arange(n) / SR; v = np.abs(np.gradient(way(t), 1 / SR)) * length; k = int(.003 * SR); v = np.convolve(np.pad(v, k, "edge"), np.ones(k) / k, "same")[k:-k]
    v = np.minimum(v, 6.); amp = np.minimum(v / 1.4, 2.5) ** .75; amp = amp if env is None else amp * env(t); rate = np.clip((v / 1.4) ** .3, .45, 1.5)
    def lay3(x, r, off): p = (off * len(x) + np.cumsum(rate * r)) % (len(x) - 2); return np.interp(p, np.arange(len(x)), x)
    z = zone[0]; zone[0] += .23
    grit = lay3(GRIT, .82, z); disc = lay3(DISC, .60, z + .1); deep = lay3(DISC, .30, z + .4); sq = lay3(SQUEAL, .74, z + .2)
    jud = 1 + .5 * np.clip(filt(np.abs(lay3(GRIT, .5, z + .6)), 38, "low") - .7, -.9, 1.2)         # it judders: small jumps on the paper
    y = (.75 * bright * filt(grit, 700, "high") + .85 * disc + .55 * filt(deep, 900, "low") + 1.5 * squeal * bright * filt(sq, [1700, 5200], "band") * np.minimum(1, v / 1.2)) * jud * amp
    e = min(n // 6, int(.004 * SR)); y[:e] *= np.linspace(0, 1, e); f = int(.003 * SR); y[-f:] *= np.linspace(1, 0, f)
    y = np.r_[y, np.zeros(int(.12 * SR))]; y = y + .9 * fftconvolve(y, TABLE)[:len(y)]; y = np.tanh(y * .55) / .55
    y[n:] *= np.exp(-np.arange(len(y) - n) / SR / .010)                                                # it stops dead
    w = int(.1 * SR); lev = np.sqrt(np.convolve(y * y, np.ones(w) / w, "same").max()); y *= 10 ** (db / 20) / lev; y = filt(y, 60, "high")
    if stop: c = CLICK * stop * 10 ** ((db + 6) / 20); y[n:n + len(c)] += c; b = TABLE * stop * 10 ** ((db + 14) / 20); m = min(len(b), len(y) - n); y[n:n + m] += b[:m]
    lay("coin", q[0], np.stack([y, y], 1)); ROWS.append((name, q[0], q[1], db))
def way3(t): u = lin(t, Q["scrape3"]); return np.where(u < .16, .1 * ease(np.clip(u / .16, 0, 1)), np.where(u < .3, .1, .1 + .9 * np.clip((u - .3) / .7, 0, 1) ** .7))
scrape("SCRAPE 3", Q["scrape3"], way3, -10.5, squeal=.6)
j5 = [Q["slip5"] - .07, Q["slip5"] + .06]; scrape("jerk 5", j5, lambda t: 1 - (1 - lin(t, j5)) ** 2, -17.5, length=.22, stop=.7, squeal=.35)       # the finger drags the coin: short and dry
def way8(t): u = lin(t, Q["home8"]); return .6 * ease(np.clip(u / .55, 0, 1)) + .4 * ease(np.clip((u - .67) / .33, 0, 1))      # home by itself, light, one tiny stop
scrape("SCRAPE 8 home", Q["home8"], way8, -23.5, length=.55, bright=.55, stop=.25, squeal=.3, env=lambda t: np.where(lin(t, Q["home8"]) < .6, 1., .4))      # softer after the stop: "left" is spoken there
scrape("SCRAPE 42 home", Q["home42"], lambda t: ease(lin(t, Q["home42"])), -26, length=.5, bright=.4, stop=.2, squeal=.08)       # she is allowed to go home: soft, no squeal
scrape("SCRAPE 10", Q["scrape10"], lambda t: ease(lin(t, Q["scrape10"])), -15.5, length=.55, squeal=.7)
scrape("tear 11", Q["tear11"], lambda t: lin(t, Q["tear11"]) ** 1.6, -13, length=1.2, stop=.6, squeal=.8)
scrape("SCRAPE 15", Q["scrape15"], lambda t: lin(t, Q["scrape15"]) * .94 + .06 * ease(lin(t, Q["scrape15"])), -12, length=1.4, squeal=.55)
scrape("SCRAPE 20 glide", Q["scrape20"], lambda t: ease(lin(t, Q["scrape20"])), -21, length=.5, bright=.6, stop=.0, squeal=.25)
scrape("SCRAPE 20 swerve", Q["swerve20"], lambda t: 1 - (1 - lin(t, Q["swerve20"])) ** 2.2, -12, length=1.1, squeal=.9)

SC = {}
for k, o in STEMS.items():
    o = o[:N]; g = min(1.0, .89 / np.abs(o).max()); SC[k] = round(float(g), 4); tmp = f"{ROOT}/out/a1/{k}.wav"; os.makedirs(os.path.dirname(tmp), exist_ok=True); wavfile.write(tmp, SR, (o * g).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, *(["-ac", "1"] if k == "coin" else []), "-c:a", "libvorbis", "-q:a", "5", f"{HERE}/{k}.ogg"], check=True)
json.dump({"end": END, "scale": SC, "beats": BEATS, "phrase29": P29, "segments": [[n, round(float(a), 3), round(float(b), 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in ROWS: print(f"{r[0]:26s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]} dB")
print("scale", SC, "| beats", len(BEATS), "last", BEATS[-1])
