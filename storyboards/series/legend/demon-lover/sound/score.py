#!/usr/bin/env python3
# The Demon Lover: THE SCORE. Recorded instruments only, all CC0: no synth, no hum, no choir; every held note has a new bow.
#   solo violin played as a fiddle, strings, brass, drums: VSCO 2 CE (CC0) https://github.com/sgossner/VSCO-2-CE | bowed psaltery, bowed cymbal and iron: VCSL (CC0) https://github.com/sgossner/VCSL
#   get them: git clone --depth 1 <address> out/instruments/{vsco,vcsl} (vcsl: a sparse checkout of "Chordophones/Zithers/Psaltery, Bowed and Plucked/LongBow", "Idiophones/Struck Idiophones/Suspended Cymbal 1" and ".../Brake Drum" will do); needs numpy, scipy (python3 -m venv --system-site-packages /tmp/snd && /tmp/snd/bin/pip install scipy)
#   nice -n 19 python3 storyboards/series/legend/demon-lover/sound/score.py [out/instruments]
# -> sound/fiddle.ogg (THE FIDDLE), sound/orch.ogg (cello, strings, brass, blows), sound/pulse.ogg (low drums), sound/score.json. Every position comes from timing.json; then run dl-mix.mjs.
# THE BALLAD, own tune, D dorian, 3/4, 8 bars:  A - D | F - E | G A B | A - - | C - B | A F D | G E C | D - -     (its first two notes, the falling fifth, are "Jane")
#   2: two notes | 10: a cello tries its beginning | 11: THE WHOLE TUNE; its last note is E, not D: open | 12: the breaking glass cuts that note in two | 13: two notes, two kisses | 18: far away and wrong | 20-22: high strings carry it over the drive | 24: its beginning, alone; it does not finish. The D it is looking for never comes.
# There is no CC0 solo cello: the lonely cello is the solo violin played a major sixth lower (a real bow on one real string), with a breath of the cello section under it.
import importlib.util, json, os, subprocess, sys, warnings
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt
warnings.filterwarnings("ignore")
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END, BLACK = TJ["end"], TJ["black"]; Q = TJ["cues"]
STAMP = round(sum(v["voEnd"] for v in TJ["lines"].values()) + sum(sum(x) if isinstance(x, list) else x for x in Q.values()), 2)      # the mix refuses a score that belongs to another timing
S = lambda n, s=0.0: SH[n]["t0"] + s
E = lambda n, s=0.0: SH[n]["t1"] + s
def FR(n, k, s=0.0): return next(f[1] for f in SH[n]["framings"] if f[0] == k) + s
def wrd(i, word): l, w = TJ["lines"][i]["words"], word.lower(); return next((v for v in l if v[0].lower().strip(".,!?") == w), None) or next(v for v in l if v[0].lower().startswith(w))
def W(i, word, s=0.0): return wrd(i, word)[1] + s
def VE(i, s=0.0): return TJ["lines"][i]["voEnd"] + s
VO0 = lambda i, s=0.0: TJ["lines"][i]["voiced"][0][0] + s


INS = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else ROOT + "/out/instruments"
hc.INST.update({
    "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12), "czp": ("Strings/Cello Section/pizzT", r"_([A-G]#?\d)_(v\d)_RR1", "v1", "v2", 12), "vnp": ("Strings/Solo Violin/Pizz", r"_Pizz_([A-G]#?\d)_(p|f)_RR1", "p", "f", 0),
    "spa": ("Strings/Viola Section/spic", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12), "vas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vns": ("Strings/Violin Section/susVib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "vno": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)", "p", "f", 0), "vce": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)", "p", "f", -9),
    "tbs": ("Brass/Tenor Trombone/stac", r"_stac_([A-G]#?\d)_(v\d)_rr1", "v2", "v4", 12), "tus": ("Brass/Tuba/stac", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12),
    "tbn": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "horn": ("Brass/F Horn/sus", r"_sus_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "tub": ("Brass/Tuba/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12)})
hc.PLUCK |= {"cbp", "czp", "vnp", "spa", "tbs", "tus"}; hc.PLUCK -= {"tub"}
hc.INST = {k: hc.INST[k] for k in "psb vln vla vc cb vcs cbs spc cbp czp vnp spa vas vns vno vce tbs tus tbn horn tub".split()}
bank = hc.Bank(INS + "/vsco")
for k in ("vno", "vce"): bank.notes[k] = [(m + {"C4_p": .22, "G4_f": .11, "G4_p": -.08, "A5_f": -.08, "G5_f": .08}.get(p[-8:-4], 0), v, p) for m, v, p in bank.notes[k]]      # measured: these bows lie so far beside their note
CLAVE, LOG = "Percussion/Claves1_Hit_v%d_rr1_Sum.wav", "Percussion/LogDrumLo_MedM_v%d_rr1_Sum.wav"
STICK, HAND = "VSCO 1 Percussion/drums/other/ethnic/giant/sticks/EthnicLargeSticks_hit_%s.wav", "VSCO 1 Percussion/drums/other/ethnic/giant/hand/EthnicLargeHand_hit_%s.wav"
VI = hc.V2 + "Idiophones/Struck Idiophones/"; BOWC, BOWI, SWELL = VI + "Suspended Cymbal 1/susCymb1_bow_%d.wav", VI + "Brake Drum/BrakeDrum%d_Bowed_rr%d_Mid.wav", VI + "Suspended Cymbal 1/susCymb1_cresc_%s.wav"

seed = [243]
def rnd(): seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
N = int(round(END * SR)); STEMS = {k: np.zeros((N + 4 * SR, 2)) for k in ("fiddle", "orch", "pulse")}; ROWS = []
def lay(stem, t0, x, wrap=False):                                      # what begins before 0.0 is written to the end of the film
    o = STEMS[stem]; i = int(round(t0 * SR))
    if i < 0: o[N + i:N] += x[:-i]; x = x[-i:]; i = 0
    n = min(len(x), N - i); o[i:i + n] += x[:n]; r = x[n:]                      # what rings beyond the end rings on over second 0.0
    if len(r) and wrap: m = min(len(r), N); o[:m] += r[:m]
class Seg:
    """one passage: t0 on the board; stop = everything damped there (dead); db = level of its loudest 400 ms; pres = more of the bow and the wood (450-3200 Hz): low strings must be heard on a phone; dense = a soft limit"""
    def __init__(s, name, t0, length, db, stop=None, damp=.05, stem="orch", pres=0., dense=0.):
        s.pres, s.dense, s.name, s.t0, s.db, s.stop, s.damp, s.stem = pres, dense, name, t0, db, stop, damp, stem; s.wrap = False; s.c = hc.Cue(bank, (stop - t0) if stop else length)
    def note(s, inst, n, t, dur, g=.5, hum=True, **k):
        u = max(0, t - s.t0 + (.012 * rnd() if hum else 0))
        if u < s.c.sec - .02 and dur > .02: s.c.note(inst, n, u, dur, g=g * (1 + .1 * rnd() if hum else 1), **k)
    def drum(s, p, t, g=.8, **k):
        if t - s.t0 < s.c.sec - .02: s.c.drum(p, max(0, t - s.t0), g, **k)
    def end(s):
        if s.stop and s.stop - s.t0 < .12: return                                # a new timing left no room for it
        x = s.c.done(bool(s.stop))
        if s.pres: x = x + s.pres * sosfiltfilt(butter(1, [450, 3200], "band", fs=SR, output="sos"), x, axis=0)
        if s.stop: x = x[:int((s.stop - s.t0) * SR)]; k = min(len(x), int(s.damp * SR)); x[-k:] *= np.linspace(1, 0, k)[:, None] ** 2
        if s.dense: x = np.tanh(x * s.dense / np.abs(x).max()) / np.tanh(s.dense)
        w = int(.4 * SR); m = x.mean(1); e = np.convolve(m * m, np.ones(w) / w, "same"); x = x * 10 ** (s.db / 20) / (np.sqrt(e.max()) + 1e-12)
        lay(s.stem, s.t0, x, s.wrap); ROWS.append((s.name, s.t0, s.stop or s.t0 + len(x) / SR, s.db))
up = lambda n, k: (midi(n) if isinstance(n, str) else n) + k
def bows(s, inst, n, a, b, step=.8, g=.4, lo=.45, bend=0., g1=None, **k):
    """one note held from a to b, but never a hold: a new bow every `step` seconds, each swells; bend = semitones over the whole length; g1 = strength at the end"""
    m = up(n, 0); t = a
    while t < b - .08:
        d = min(step * (1 + .12 * rnd()), b - t); u, v = (t - a) / (b - a), (t + d - a) / (b - a)
        s.note(inst, m + bend * u, t, d + (.06 if t + d < b - .08 else 0), g=g + ((g1 or g) - g) * u, swell=(lo, 1.1), glide=bend * (v - u), hum=False, **{"att": .09, "rel": .09, **k}); t += d
def low(name, a, b, db, n="D2", bend=0., g1=.75, damp=.03, step=.75, pres=1.8, third=None, lo=.4):      # solo bass and cellos on one low note, a new bow all the time
    s = Seg(name, a, 0, db, stop=b, damp=damp, pres=pres); bows(s, "cbs", n, a, b, step=step, g=.6, lo=lo, g1=g1, loud=True, bend=bend, att=.1); bows(s, "vcs", n, a, b, step=step * 1.3, g=.35, lo=.35, bend=bend)
    if third: bows(s, "vas", third, a, b, step=step * 1.6, g=.2, lo=.2, bend=bend)
    s.end()
def HIT(name, t, stop, db, top=("Db4", "D4", "G4", "Ab4"), low=("C2", "Db2", "F#2"), drum=1., damp=.03, wood=.6, dense=0.):
    t -= .010; s = Seg(name, t, 0, db, stop=stop, damp=damp, dense=dense)                       # the drum head answers late: the blow itself falls on the cue
    s.drum(hc.GIANT % "ff_1", t, drum); s.drum(hc.BD % "fff_1", t, .9 * drum); s.drum(hc.TIMP % (2, "v4"), t, .5); s.drum(CLAVE % 3, t, wood, dur=.25, rate=.7, fade=.15); s.drum(STICK % "fff_1", t + .003, .7)
    for n in low: s.note("vc", n, t, stop - t, g=.9, swell=(1.4, .5), att=.003, rel=.02, loud=True, hum=False); s.note("spc", n, t, .4, g=.8, att=.001, loud=True, hum=False)
    for j, n in enumerate(top): s.note("vla", n, t, stop - t, g=.55, swell=(1.4, .35), att=.003, rel=.02, loud=True, hum=False, pan=(j - 1.5) * .3)
    for i, n in [("tus", "C2"), ("tbs", "C3"), ("tbs", "Db3"), ("tbs", "F#3")]: s.note(i, n, t, .45, g=.7, att=.001, rel=.03, loud=True, hum=False)
    s.end()
BEATS = []
def pulse(a, b, bpm, db, bpm1=None, dub=.5, hard=0., pluck=1., notes=("D2", "D2", "Eb2", "D2"), name=None):
    """low drum and low plucked string: a heart; pluck 0 = the drum alone; stops dead at b"""
    s = Seg(name or f"pulse {bpm}", a - .008, 0, db, stop=b, damp=.03, stem="pulse", pres=1.2); t, k = a, 0
    while t < b - .1:
        q = 60 / (bpm + ((bpm1 or bpm) - bpm) * (t - a) / max(.1, b - a)); n = notes[k % len(notes)]; BEATS.append(round(t, 3)); v = "f_1" if hard > .5 else "mp_1"
        s.drum(hc.BD % v, t - .008, .5, dur=.9, fade=.3); s.drum(HAND % v, t - .008, .6 + .3 * hard, dur=.6, fade=.2); s.drum(LOG % (3 if hard > .5 else 2), t - .008, .45 * pluck + .15, dur=.3, rate=.8, fade=.2)
        if pluck: s.note("cbp", n, t, min(q, .9), g=.45 * pluck, att=.001, rel=.2, loud=hard > .3, hum=False); s.note("czp", up(n, 12), t, .45, g=.8 * pluck, att=.001, rel=.15, loud=hard > .3, hum=False)
        if dub and t + .34 * q < b - .05: s.drum(hc.BD % "mp_1", t + .34 * q, dub * .7, dur=.6, fade=.2); s.drum(HAND % "p_1", t + .34 * q, .8 * dub, dur=.4, fade=.15)
        t += q; k += 1
    s.end(); return t


# ---- THE BALLAD: (note, beats) in bars of 3; SEC = the soft second string below it
TUNE = [[("A4", 2), ("D4", 1)], [("F4", 2), ("E4", 1)], [("G4", 1), ("A4", 1), ("B4", 1)], [("A4", 3)], [("C5", 2), ("B4", 1)], [("A4", 1), ("F4", 1), ("D4", 1)], [("G4", 1), ("E4", 1), ("C4", 1)], [("E4", 3)]]
SEC = [("F3", "D3"), ("D3", "C3"), ("E3", "G3"), ("F3", "D3"), ("E3", "G3"), ("F3", "D3"), ("C3", "E3"), ("C3", "A2")]
FQ = lambda n, k: next(z[2] for z in SH[n]["framings"] if z[0] == k)
def fid(s, n, t, d, g=.7, legato=.07, bend=0., breath=True, **k):          # one bow of the fiddle: it speaks, swells, thins out; a breath of the bow before it
    if breath: s.note("vno", up(n, 12), t - .03, .07, g=g * .08, att=.02, rel=.04, hum=False, pan=.1)
    s.note("vno", n, t, d + legato, g=g, glide=bend, hum=False, **{"att": .05, "rel": .10, "swell": (.62, 1.05) if d > .7 else (.85, .95), "pan": .06, **k})
def cel(s, n, t, d, g=.7, bend=0., **k):                                   # the lonely cello
    s.note("vce", n, t, d + .08, g=g, glide=bend, hum=False, **{"att": .07, "rel": .14, "swell": (.6, 1.05), "pan": -.12, **k}); s.note("vcs", n, t + .01, d + .06, g=g * .25, glide=bend, hum=False, att=.12, rel=.15, swell=(.5, .9), pan=-.2)

# ==== 1: three knocks (in the mix); under them one dark swell of low bows, from frame 0; the second face looks at us: high strings stab and slide away
a, z = 0, Q["look1"]; s = Seg("1 a dark swell", a, 0, -15, stop=S(2, .12), damp=.14, pres=2.); d = z - a
for i, n, g, p in (("cbs", "D2", .8, 0), ("vcs", "D2", .6, -.3), ("vcs", "A2", .4, .3), ("vc", "D2", .5, .1)): s.note(i, n, a, d, g=g, swell=(.45, 1.25), att=.004, rel=.05, loud=True, hum=False, pan=p); s.note(i, n, z, S(2, .12) - z, g=g, swell=(1.2, .5), glide=-1, att=.02, rel=.1, loud=True, hum=False, pan=p)
s.note("vc", "Eb3", a + .45 * d, .55 * d, g=.45, swell=(.1, 1.3), att=.3, rel=.05, loud=True, hum=False, pan=.3); s.end()
a, z = Q["look1"], S(2, .15); s = Seg("1 the other face: stab", a - .004, 0, -13.5, stop=z, damp=.25, dense=1.3)
for j, n in enumerate(("E5", "F5", "Bb5", "B5")): s.note("vln", n, a, z - a, g=.55, swell=(1.5, .2), glide=(-.8, .4, -.5, .7)[j], att=.003, rel=.2, loud=True, hum=False, pan=(j - 1.5) * .35)
s.note("vno", "F6", a, z - a, g=.4, swell=(1.4, .2), glide=.6, att=.003, rel=.2, loud=True, hum=False); s.note("vc", "C2", a, z - a, g=.7, swell=(1.4, .25), att=.003, rel=.2, loud=True, hum=False); s.drum(hc.GIANT % "ff_1", a - .006, .8, dur=1.6); s.drum(BOWC % 17, a, .5, dur=z - a, rate=1.1, fade=.3); s.end()
# ==== 2: tender: the first two notes of the tune, no more
a = S(2, .10); z = Q["latch2"][0]; d = (z - a) / 3; s = Seg("2 two notes", a - .04, 0, -20.5, stop=S(3, -.02), damp=.25, stem="fiddle"); fid(s, "A4", a, 1.7 * d); fid(s, "D4", a + 1.7 * d, 1.5 * d); s.end()
# ==== 3: EVERYTHING OUT; his eye moves: one low groan of bowed iron and a low bow
a, z = Q["eye3"], S(4); s = Seg("3 a groan", a, 0, -18.5, stop=z, damp=.10, pres=1.6); s.drum(BOWI % (2, 1), a, .5, dur=z - a, rate=.42, swell=(1., .7), fade=.2); s.drum(BOWI % (1, 2), a + .05, .3, dur=z - a, rate=.33, swell=(.6, 1.1), fade=.2, pan=.3); s.note("cbs", "Db2", a, z - a, g=.7, swell=(1., .8), glide=-1.5, loud=True, att=.05, rel=.1, hum=False); s.note("vc", "G2", a + .1, z - a - .1, g=.35, swell=(.3, 1.), glide=-1, loud=True, att=.2, rel=.1, hum=False, pan=-.3); s.end()
# ==== 4: A TOWER OF SEA CLIMBS THE HILL: low strings and brass climb, drums always faster; it leans on the house: the biggest blow so far; it presses; dead at the cut
a, b = Q["climb4"]; z = E(4); s = Seg("4 the sea climbs", a - .008, 0, -13, stop=b - .012, damp=.010, dense=1.8, pres=.9); d = b - a; t, k = a, 0
while t < b - .06:
    u = (t - a) / d; st = .20 - .09 * u; m = up("D2", 14 * u ** 1.2); s.note("spc", m, t, .3, g=.7 + .3 * u, loud=True, att=.0015, hum=False); s.note("spa", m + 24, t, .2, g=.25 + .4 * u, loud=True, att=.0015, hum=False, pan=.3)
    if k % 2 == 0: s.drum(hc.GIANT % "ff_1", t - .008, .5 + .5 * u, dur=.8, fade=.2); s.drum(hc.BD % "f_1", t - .008, .4 + .5 * u, dur=.8, fade=.2)
    t += st; k += 1
for i, n, u0, gl, g, p in (("cbs", "D2", 0, 9, .6, 0), ("vc", "D2", 0, 12, .7, -.3), ("vc", "Ab2", .15, 12, .5, .3), ("tub", "D2", 0, 6, .6, 0), ("tbn", "D3", .25, 8, .6, -.3), ("horn", "Ab3", .4, 8, .5, .3), ("vla", "D4", .3, 12, .4, .4), ("vln", "Ab4", .5, 12, .4, -.4)): s.note(i, n, a + u0 * d, (1 - u0) * d, g=g, swell=(.12, 1.4), glide=gl, att=.12, rel=.008, loud=True, hum=False, pan=p)
s.drum(hc.ROLL % (2, "v5"), a, .9, dur=d, swell=(.08, 1.1), fade=.008); s.end()
HIT("4 IT LEANS ON THE HOUSE", b, min(z, b + 1.3), -11.5, top=("D4", "Eb4", "Ab4", "A4"), low=("C2", "Db2", "G2"), damp=.6, dense=1.9)
s = Seg("4 it presses", b + .05, 0, -14.5, stop=z, damp=.012, pres=1.4, dense=1.2); bows(s, "cbs", "C2", b + .05, z, step=.7, g=.7, lo=.6, g1=.8, bend=-1, loud=True)
for i, n, g, p in (("tub", "C2", .5, 0), ("tbn", "Gb2", .4, -.3), ("horn", "Db3", .35, .3)): bows(s, i, n, b + .05, z, step=1.3, g=g, lo=.5, bend=-1, loud=True, pan=p)
[s.drum(hc.GIANT % "f_1", b + .62 * k, .6, dur=1., fade=.3) for k in range(1, 9) if b + .62 * k < z - .1]; s.drum(BOWI % (2, 1), b + .2, .3, dur=z - b - .2, rate=.5, fade=.02); s.end()
# ==== 5: back in the room at once: a cello under his soft voice; she bursts out: the orchestra answers with one hard chord
a, z = S(5, .06), VO0("L06", -.05); d = (z - a) / 6; s = Seg("5 a soft cello", a, 0, -20.5, stop=z + .1, damp=.10, pres=.4)
for n, u, l in (("A3", 0, 2), ("F3", 2, 1), ("G3", 3, 2), ("E3", 5, 1)): cel(s, n, a + u * d, l * d)
s.end(); t = VE("L06", .03); HIT("5 one hard chord", t, S(6, .05), -14, top=("D4", "F4", "A4", "Eb5"), low=("D2", "D2", "Ab2"), damp=.12, wood=.3, dense=1.4)
# ==== 6: one low note bends; at Tom: nothing
a, z = Q["past6"], Q["tom6"]; s = Seg("6 a low note bends", a, 0, -18, stop=z, damp=.008, pres=2.); d = z - a; s.note("cbs", "E2", a, d, g=.9, swell=(.4, 1.1), glide=-2.5, att=.12, rel=.01, loud=True, hum=False); s.note("vce", "B2", a + .1, d - .1, g=.35, swell=(.3, 1.1), glide=-2.5, att=.15, rel=.01, hum=False, pan=-.2); s.note("vc", "E2", a, d, g=.4, swell=(.2, 1.1), glide=-2.5, att=.2, rel=.01, loud=True, hum=False, pan=.3); s.end()
# ==== 7: "how did you know": a pulse of plucked cellos; he blows the candle out: gone; the sea right behind the cloth: one low swell, cut by the morning
pulse(FR(7, "C"), Q["blow7"] - .06, 78, -20.5, bpm1=88, dub=.3, name="7 a cello pulse"); a, z = FR(7, "C") + .3, Q["blow7"]; s = Seg("7 over the pulse", a, 0, -24, stop=z, damp=.05, pres=.4); bows(s, "vce", "D3", a, z, step=1.1, g=.5, lo=.4, bend=1); s.end()
a, z = Q["dark7"], S(8); s = Seg("7 behind the cloth: a swell", a, 0, -14.5, stop=z, damp=.006, pres=1.8); d = z - a
for i, n, g, p in (("cbs", "Db2", .9, 0), ("vc", "Db2", .6, -.3), ("vc", "G2", .5, .3), ("tub", "Db2", .4, 0)): s.note(i, n, a, d, g=g, swell=(.12, 1.4), glide=1, att=.1, rel=.005, loud=True, hum=False, pan=p)
s.end()
# ==== 8: MORNING: the ballad's notes quick and merry on plucked strings; in B the same notes go wrong, one after the other; "And": they stop dead with the bubbles
a, b, z = Q["blow8"][0], FR(8, "B"), Q["blow8"][1]; s = Seg("8 MORNING, plucked", a - .004, 0, -17, stop=z, damp=.03, stem="fiddle", pres=.3); q = .165; k = 0; PL = ["D5", "A5", "F#5", "A5", "E5", "G5", "B5", "A5", "G5", "E5", "D6", "B5", "A5", "F#5", "E5", "D5"]; BP = ["D3", "A3", "D3", "A3", "G2", "D3", "A2", "A3"]; t = a; bad = 0
while t < z - .05:
    w = max(0., (t - b) / max(.2, z - b)); off = 0
    if t >= b: bad += 1; off = [0, -1, 0, 1, -1, -2, 1, -3][bad % 8] * (1 if bad < 5 else 1.35)
    if k % 8 != 7: s.note("vnp", up(PL[k % 16], off), t, .5, g=.75 if k % 2 == 0 else .55, att=.001, rel=.2, hum=False, pan=.15 if k % 2 else -.05, glide=-.7 * w)
    if k % 2 == 0: s.note("czp", up(BP[k // 2 % 8], off if w > .4 else 0), t, .4, g=.6, att=.001, rel=.2, hum=False, pan=-.25); s.note("spa", up(BP[k // 2 % 8], 12 + (off if w > .4 else 0)), t + q, .15, g=.22, att=.001, rel=.06, hum=False, pan=.35)
    t += q * (1 + .9 * w * w); k += 1
s.end()
a, z = Q["eye8"][0], S(9); s = Seg("8 the eye opens", a, 0, -15, stop=z, damp=.006, pres=1.6); d = z - a
for i, n, g, p in (("cbs", "C2", .9, 0), ("vc", "C2", .6, -.3), ("vc", "Gb2", .5, .3)): s.note(i, n, a, d, g=g, swell=(.3, 1.2), glide=-1, att=.05, rel=.006, loud=True, hum=False, pan=p)
s.drum(hc.GIANT % "ff_1", a - .006, .5, dur=1.4); s.end(); s = Seg("8 one wrong high note", a + .1, 0, -20, stop=z, damp=.005); s.note("vno", "C#6", a + .1, z - a - .1, g=.6, swell=(.25, 1.3), glide=.35, att=.12, rel=.005, loud=True, hum=False); s.note("psb", "D5", a + .3, z - a - .3, g=.3, swell=(.1, 1.2), att=.2, rel=.005, hum=False, pan=.3); s.end()
# ==== 9: he teases: a low bow and a thin one; "I didn't know.": nothing at all until the glass begins to crack: one high string climbs with it
a, z = S(9), VO0("L14", -.02); s = Seg("9 he teases", a, 0, -20.5, stop=z, damp=.012, pres=1.7); bows(s, "cbs", "D2", a, z, step=.8, g=.6, lo=.4, bend=1, loud=True); bows(s, "vla", "Ab3", a + .5, z, step=1.0, g=.25, lo=.3, bend=1, loud=True, pan=.3); s.end()
a, z = Q["crack9"], S(10); s = Seg("9 the glass: a string climbs", a, 0, -18.5, stop=z, damp=.008, pres=.4); d = z - a; s.note("vno", "E5", a, d, g=.5, swell=(.1, 1.3), glide=5, att=.2, rel=.008, loud=True, hum=False); s.note("vln", "F5", a + .3 * d, .7 * d, g=.4, swell=(.1, 1.2), glide=4, att=.2, rel=.008, loud=True, hum=False, pan=.35); s.note("vc", "D2", a, d, g=.6, swell=(.15, 1.3), glide=2, att=.2, rel=.008, loud=True, hum=False, pan=-.2); s.drum(BOWC % 7, a, .35, dur=d, rate=1.2, swell=(.2, 1.2), fade=.01); s.end()
# ==== 10: the tune's beginning on a cello that is not sure of it
a, z = Q["go10"]; z = max(z, a + 1.5); d = (z - a) / 5.4; s = Seg("10 the tune, unsure", a, 0, -19, stop=z + .05, damp=.10, pres=.4); cel(s, "A3", a, 2.1 * d, g=.6); cel(s, "D3", a + 2.3 * d, 1.1 * d, g=.55); cel(s, "F3", a + 3.7 * d, 1.7 * d, g=.5, bend=-.5, swell=(.7, .35)); s.end()
# ==== 11: THE WHOLE TUNE, one fiddle, close and tender; from warm11 a soft second string; no danger. 12: its last note stays open ... and the breaking glass cuts it in two
a, w, z = S(11, .06), Q["warm11"][0], Q["jump12"]; q = (S(12) - a) / 21; TQ = q; s = Seg("11 THE WHOLE TUNE", a - .04, 0, -14.5, stop=z - .001, damp=.004, stem="fiddle", pres=.25); t = a
for b, bar in enumerate(TUNE):
    for n, l in bar:
        l_ = z - t if b == 7 else l * q; fid(s, n, t, l_, g=.62 + (.1 if b in (2, 4) else 0) - (.12 if b == 7 else 0), rel=.004 if b == 7 else .1, swell=(.8, .8) if b == 7 else (.65, 1.05) if l > 1 else (.85, .95)); t += l * q
s.end(); s = Seg("11 a soft second string", w, 0, -20.5, stop=z - .001, damp=.004, pres=.3); t = a
for b, (n1, n2) in enumerate(SEC):
    for n, u, l in ((n1, 0, 2), (n2, 2, 1)):
        t0 = a + (3 * b + u) * q; t1 = min(t0 + l * q, z)
        if b == 7 and u: continue
        if b == 7: t1 = z
        if t1 > w + .2 and t0 < z - .05: t0 = max(t0, w); cel(s, n, t0, t1 - t0 - .001, g=.5, att=.16, rel=.18 if b < 7 else .004)
s.end()
# ==== 12: the glass goes (in the mix): low strings push the water over the floor
def DRIVE(name, a, b, db, q=.125, climb=(0, 1, 3), pat=("D2", "D2", "D2", "Eb2", "D2", "D2", "Ab2", "G2"), drums=1., stabs=0., top=1., dense=1.6, brass=0.):
    """low strings hammer, drums on every other beat, brass stabs; everything climbs; dead at b"""
    s = Seg(name, a - .008, 0, db, stop=b, damp=.008, dense=dense, pres=.8); k = 0; d = b - a
    while a + k * q < b - .03:
        t = a + k * q; u = (t - a) / d; c = climb[min(len(climb) - 1, int(u * len(climb)))]; m = up(pat[k % len(pat)], c); ac = k % 4 == 0
        s.note("spc", m, t, .26, g=.95 if ac else .6, loud=True, att=.0015, hum=False); s.note("spc", m + 12, t + .003, .22, g=.5, loud=True, att=.0015, hum=False, pan=.3); s.note("spa", m + 24, t, .2, g=.28 + .25 * u, loud=True, att=.0015, hum=False, pan=-.3)
        if ac and drums: s.drum(hc.GIANT % ("ff_1" if k % 8 == 0 else "f_1"), t - .008, (.9 if k % 8 == 0 else .6) * drums, dur=.9, fade=.2)
        if k % 8 == 4 and drums: s.drum(hc.BD % "fff_1", t - .008, .8 * drums, dur=.8, fade=.2); s.drum(STICK % "f_1", t, .3 * drums * (.5 + u), dur=.4, fade=.15, pan=.3)
        if stabs and k % 8 == 0:
            for i, n in (("tus", "D2"), ("tbs", "D3"), ("tbs", "Eb3"), ("tbs", "Ab3")): s.note(i, up(n, c), t, .4, g=.8 * stabs, loud=True, att=.0015, rel=.06, hum=False)
            for j, n in enumerate(("Ab4", "A4", "D5", "Eb5")): s.note("vln", up(n, c), t, .42, g=.45 * stabs, swell=(1.4, .4), loud=True, att=.004, rel=.05, hum=False, pan=(j - 1.5) * .3)
        k += 1
    if brass:
        for i, n, p in (("tub", "D2", 0), ("tbn", "D3", -.3), ("horn", "A3", .3)): s.note(i, n, a, d, g=.5 * brass, swell=(.25, 1.4), glide=climb[-1], att=.15, rel=.008, loud=True, hum=False, pan=p)
    if top:
        for i, n, u0, gl, g, p in (("vla", "Ab3", .0, 8, .45, .4), ("vla", "D4", .25, 9, .45, -.4), ("vln", "Ab4", .45, 8, .5, .3), ("vln", "Eb5", .62, 7, .5, 0)): s.note(i, n, a + u0 * d, (1 - u0) * d, g=g * top, swell=(.3, 1.35), glide=gl, att=.05, rel=.008, loud=True, hum=False, pan=p)
    s.end()
a = Q["jump12"]; HIT("12 the glass goes", a, a + .55, -12.5, top=("E5", "F5", "Bb5", "B5"), damp=.4, wood=.3, dense=1.5); DRIVE("12 the water runs", a + .25, S(13), -15, climb=(0, 1, 2), drums=.45, top=.7, dense=1.2)
# ==== 13: two kisses, two notes of the tune
a, b = Q["kiss13"]; s = Seg("13 two kisses", a - .04, 0, -21, stop=VO0("L20", .9), damp=.5, stem="fiddle"); fid(s, "A4", a, b - a + .05, g=.55); fid(s, "D4", b, 1.2, g=.5, rel=.6); s.end()
# ==== 14: the door: a huge soft pressure; the sea is drawn aside: a wide shining chord of high strings, no voices; the water runs back: the strings let go
a, b = Q["open14"]; p0, p1 = Q["part14"]; s = Seg("14 the sea at the door", a, 0, -18, stop=p0 + .3, damp=.3, pres=1.4); d = p0 + .3 - a; s.drum(hc.BD % "mp_1", b - .008, .9, dur=2.); s.drum(hc.ROLL % (3, "v5"), a, .35, dur=min(3, d), swell=(.2, .8), fade=.4); [s.note(i, n, a, d, g=g, swell=(.2, 1.1), att=.3, rel=.3, loud=True, hum=False, pan=p) for i, n, g, p in (("cbs", "D2", .8, 0), ("vcs", "A2", .5, -.3), ("vc", "D2", .3, .3))]; s.end()
z = Q["back14"][0]; s = Seg("14 THE SHIP OF GOLD", p0, 0, -14.5, stop=z + .9, damp=.9); d = z - p0
for j, (i, n, g) in enumerate((("vcs", "D3", .5), ("vas", "A3", .45), ("vas", "D4", .45), ("vns", "A4", .5), ("vns", "D5", .5), ("vns", "E5", .42), ("vns", "A5", .4), ("vno", "D6", .28), ("psb", "A4", .25), ("psb", "E5", .22))): t = p0 + min(.07 * j, .4); s.note(i, n, t, z + .9 - t, g=g, swell=(.25, 1.1), att=.35, rel=.7, loud=j in (3, 4, 5, 6), hum=False, pan=((j % 5) - 2) * .22)
s.drum(SWELL % "1.5s", p1 - 1.45, .35, dur=1.45, fade=.1); s.end()
a, z = Q["back14"][0] + .5, S(15, .3); d = (z - a) / 2; s = Seg("14 the strings let go", a, 0, -20, stop=z, damp=.5); [s.note(i, n1, a, d + .15, g=g, swell=(.7, .8), att=.25, rel=.2, hum=False, pan=p) or s.note(i, n2, a + d, d, g=g, swell=(.8, .3), att=.15, rel=.5, hum=False, pan=p) for i, n1, n2, g, p in (("vns", "G4", "F4", .4, .3), ("vas", "E4", "D4", .4, -.3), ("vcs", "C3", "D3", .5, -.1), ("vas", "Bb3", "A3", .35, .2))]; s.end()
# ==== 15: silk and timber; the light of home goes out: the strings fall
a, z = S(15, .3), Q["gone15"][0]; s = Seg("15 on the deck", a, 0, -22.5, stop=z + .02, damp=.02, pres=.8); bows(s, "vcs", "D2", a, z, step=1.1, g=.5, lo=.4); bows(s, "vas", "E4", a + .4, z, step=1.4, g=.3, lo=.3, bend=-.3, pan=.3); s.note("vno", "A5", a + .8, z - a - .8, g=.22, swell=(.1, 1.), glide=.2, att=.4, rel=.02, hum=False); s.end()
a, b = Q["gone15"]; z = S(16); s = Seg("15 the strings fall", a, 0, -15.5, stop=z, damp=.15); d = z - a
for i, n, gl, g, p in (("vln", "E5", -11, .5, -.3), ("vln", "Bb5", -11, .45, .3), ("vla", "F4", -9, .5, .4), ("vla", "B3", -9, .5, -.4), ("vc", "G2", -5, .6, 0)): s.note(i, n, a, d, g=g, swell=(1.1, .12), glide=gl, att=.02, rel=.15, loud=True, hum=False, pan=p)
s.end()
# ==== 16: silence; ONE HOOF (in the mix); he turns his other face: high strings slide; under his line one thin low bow
a, b = Q["show16"]; z = VO0("L25"); s = Seg("16 his other face", a, 0, -15.5, stop=max(b, z) + .1, damp=.12, pres=.3); d = max(b, z) + .1 - a
for i, n, gl, g, p in (("vln", "B4", 7, .5, -.35), ("vln", "C5", 8, .5, .35), ("vno", "F5", 7, .4, 0), ("vla", "F#4", 5, .4, .2)): s.note(i, n, a, d, g=g, swell=(.25, 1.25), glide=gl, att=.06, rel=.1, loud=True, hum=False, pan=p)
s.drum(BOWC % 13, a, .45, dur=d, rate=.9, swell=(.3, 1.1), fade=.1); s.note("cbs", "C2", a, d, g=.7, swell=(.5, 1.1), glide=-1, att=.05, rel=.1, loud=True, hum=False); s.end(); a = max(b, z) + .1; low("16 under his line", a, S(17), -25, n="B1", damp=.02, step=.9)
# ==== 17: HE GROWS: drums at 130, low brass, everything climbs; THE MAST BREAKS: the biggest blow of the film; the ship tears open; dead at the water
a, z = Q["rise17"][0], Q["snap17"]; q = 60 / 130 / 4; DRIVE("17 he grows", a + .008, z - .06, -13.5, q=q, climb=(0, 1, 2, 4), drums=1.1, stabs=.7, brass=1.1, dense=1.9)
HIT("17 THE MAST", z, Q["deck17"] + .15, -6.5, top=("D4", "Eb4", "Ab4", "A4"), low=("C2", "Db2", "F#2"), damp=.25, wood=1., dense=2.6)
a, z = Q["deck17"], Q["cut17"]; s = Seg("17 the deck goes", a - .008, 0, -12.5, stop=z, damp=.003, dense=1.8, pres=.5); d = z - a
for i, n, gl, g, p in (("vln", "E5", -14, .6, -.4), ("vln", "F5", -12, .6, .4), ("vla", "B3", -10, .6, .3), ("vla", "F4", -12, .6, -.3), ("vc", "C2", -2, .8, 0), ("tbn", "F#2", -4, .6, -.2), ("tub", "C2", -3, .7, 0), ("horn", "C#3", -5, .5, .2)): s.note(i, n, a, d, g=g, swell=(1., 1.2), glide=gl, att=.02, rel=.003, loud=True, hum=False, pan=p)
[s.drum(hc.GIANT % "ff_1", a + .23 * k - .008, .9, dur=.8, fade=.2) for k in range(int(d / .23) + 1) if a + .23 * k < z - .1]; s.drum(hc.ROLL % (2, "v5"), a, .8, dur=d, swell=(.6, 1.1), fade=.003); s.end()
# ==== 18: under water: one heartbeat; the fiddle far away and wrong; at her window rising strings: hope
a, b, z = S(18), Q["home18"], S(19, -.10); s = Seg("18 one heartbeat", a + .30, 0, -14, stop=b + .4, damp=.3, stem="pulse", pres=.8); [(s.drum(hc.BD % v, t - .008, g, dur=1.1, fade=.4), s.drum(HAND % v, t - .008, g * .8, dur=.8, fade=.3)) for v, t, g in (("f_1", a + .32, .9), ("mp_1", a + .58, .9))]; s.end()
s = Seg("18 the fiddle, far and wrong", a + .5, 0, -22.5, stop=b + .5, damp=.5, stem="fiddle"); d = (b + .4 - a - .5) / 3; [s.note("vno", up(n, o), a + .5 + u * d, l * d + .2, g=.6, swell=(.4, .8), glide=gl, att=.15, rel=.25, hum=False, pan=p) for n, o, u, l, gl, p in (("A4", -.6, 0, 1.6, -1.2, -.4), ("D4", .5, 1.6, 1.4, -1.6, .4), ("Bb4", 0, .4, 1.8, -1.5, .5))]; s.end()
s = Seg("18 her window: hope", b, 0, -17, stop=z, damp=.012, pres=.3); d = (z - b) / 5
for k, (n1, n2, n3) in enumerate((("D3", "A3", "D4"), ("E3", "B3", "E4"), ("F3", "C4", "G4"), ("G3", "D4", "B4"), ("A3", "E4", "C#5"))):
    for i, n, g, p in (("vcs", n1, .5, -.2), ("vas", n2, .45, .3), ("vns", n3, .5, -.3), ("vns", up(n3, 12), .25, .2)): s.note(i, n, b + k * d, d + (.08 if k < 4 else 0), g=g * (.6 + .12 * k), swell=(.8, 1.15), att=.06, rel=.08 if k < 4 else .012, loud=k > 2, hum=False, pan=p)
s.end()
# ==== 19: the three knocks of frame 0, bare; then the orchestra drives, half hope, half fear: the ballad itself, slow and high, over the drive; it grows through 20 and 21; "He heard you say that": it falls away to one low cello
k0 = Q["knock19"][2] + .40; z = VO0("L32", -.03); q = .13; HP = ("D2", "D2", "A2", "D2", "F2", "D2", "A2", "E2")
for nm, a, b, db, cl, dr in (("19 the drive begins", k0, S(20), -16.5, (0,), .6), ("20 if he opens", S(20), S(21), -15.5, (0, -2), .75), ("21 but she makes bubbles", S(21), z, -14.5, (0, 3), .9)): DRIVE(nm, a, b if b != z else z, db, q=q, climb=cl, pat=HP, drums=dr, top=0, brass=.5 if nm[0:2] != "19" else 0, dense=1.4)
s = Seg("19-22 the ballad over it", k0, 0, -16, stop=z, damp=.010, pres=.3); T = [x for bar in TUNE[:7] for x in bar]; b_ = (z - k0) / sum(l for _, l in T); t = k0
for k, (n, l) in enumerate(T): u = (t - k0) / (z - k0); d = min(l * b_, z - t); [s.note(i, up(n, o), t, d + (.08 if t + d < z - .1 else 0), g=g * (.55 + .5 * u), swell=(.75, 1.1), att=.07, rel=.1 if t + d < z - .1 else .01, loud=u > .5, hum=False, pan=p) for i, o, g, p in (("vns", 12, .5, -.3), ("vns", 0, .4, .3), ("vas", -5, .35, .1), ("horn", -12, .28, .2))]; t += d
s.end(); t = Q["pull22"]; a = z + .03; s = Seg("22 one low cello", a, 0, -20.5, stop=S(23), damp=.02, pres=.8); d = S(23) - a; cel(s, "D3", a, .55 * d, g=.7); cel(s, "Bb2", a + .55 * d, .45 * d, g=.7, bend=-1, rel=.02); s.end()
# ==== 23: no music. 24: nothing; after the line the tune's beginning, one thin fiddle, no second string; it does not finish. 25 and black: no music at all: THE KNOCK
a = VE("L33", .14); z = min(VO0("L34", -.38), a + 5.2 * TQ); q = min(TQ, (z - a) / 4.4); s = Seg("24 it does not finish", a - .04, 0, -20, stop=z, damp=.22, stem="fiddle"); fid(s, "A4", a, 2 * q, g=.5); fid(s, "D4", a + 2 * q, q, g=.45)
if z - a > 3.2 * q: fid(s, "F4", a + 3 * q, z - a - 3 * q, g=.42, swell=(.8, .25), rel=.2, legato=0)
s.end()

SC = {}; TMP = f"{ROOT}/out/dl/a1"; os.makedirs(TMP, exist_ok=True)
for k, o in STEMS.items():
    o = o[:N]; g = min(1.0, .89 / np.abs(o).max()); SC[k] = round(float(g), 4); tmp = f"{TMP}/{k}.wav"; wavfile.write(tmp, SR, (o * g).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:a", "+bitexact", "-c:a", "libvorbis", "-q:a", "5", f"{HERE}/{k}.ogg"], check=True)
json.dump({"end": END, "stamp": STAMP, "scale": SC, "beat": round(TQ, 4), "segments": [[n, round(float(a), 3), round(float(b), 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in ROWS: print(f"{r[0]:34s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]} dB")
print("scale", SC, "| the tune: one beat", round(TQ, 3), "s")
