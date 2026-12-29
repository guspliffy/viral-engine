#!/usr/bin/env python3
# The Soucouyant: THE SCORE. Recorded instruments only, all CC0: no synth, no hum, no choir pad; every held note has a new bow.
#   strings, brass, drums: VSCO 2 CE (CC0) https://github.com/sgossner/VSCO-2-CE | kalimba, conga, frame drum, psaltery, bowed cymbal and iron: VCSL (CC0) https://github.com/sgossner/VCSL
#   get them: git clone --depth 1 <address> out/instruments/{vsco,vcsl} (vcsl: a sparse checkout of "Idiophones/Plucked Idiophones/Kalimba, Kenya", ".../Struck Idiophones/Suspended Cymbal 1", ".../Brake Drum",
#   "Chordophones/Zithers/Psaltery, Bowed and Plucked/LongBow", "Membranophones/Struck Membranophones/Conga", ".../Frame Drum"); needs numpy, scipy (/tmp/vv from pick-voices.py has both)
#   nice -n 19 /tmp/vv/bin/python storyboards/series/legend/soucouyant/sound/score.py [out/instruments]
# -> sound/song.ogg (HER SONG: kalimba, plucked strings), sound/strings.ogg (bows, brass, bowed metal), sound/drum.ogg, sound/score.json (melody + beats + clicks). Every position comes from timing.json; then run sou-mix.mjs.
# THE COUNTING SONG (the melody pick-voices.py laid on her voice, 3/4, six notes: One / for the / moon / Two / for the / sea) is the film:
#   5: two notes | 7: one soft struck note under each stressed word | 8-10: plucked, morning, one note goes wrong, thins out to a drum | 18-20: its rhythm in the clicks | 29: two notes, the third never comes.
# No steel pan in the CC0 collections used here: the kalimba is her instrument.
import importlib.util, json, os, subprocess, sys, warnings
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt
warnings.filterwarnings("ignore")
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END = TJ["end"]; Q = TJ["cues"]
STAMP = round(sum(v["voEnd"] for v in TJ["lines"].values()) + sum(sum(x) if isinstance(x, list) else x for x in Q.values()), 2)      # the mix refuses a score that belongs to another timing
S = lambda n, s=0.0: SH[n]["t0"] + s
E = lambda n, s=0.0: SH[n]["t1"] + s
def FR(n, k, s=0.0): return next(f[1] for f in SH[n]["framings"] if f[0] == k) + s
def W(i, word, s=0.0):
    l, w = TJ["lines"][i]["words"], word.lower(); v = next((v for v in l if v[0].lower().strip(".,!?") == w), None) or next(v for v in l if v[0].lower().startswith(w)); return v[1] + s
def VE(i, s=0.0): return TJ["lines"][i]["voEnd"] + s

INS = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else ROOT + "/out/instruments"
KAL = "Idiophones/Plucked Idiophones/Kalimba, Kenya"
hc.INST.update({
    "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12), "czp": ("Strings/Cello Section/pizzT", r"_([A-G]#?\d)_(v\d)_RR1", "v1", "v2", 12), "vnp": ("Strings/Solo Violin/Pizz", r"_Pizz_([A-G]#?\d)_(p|f)_RR1", "p", "f", 0),
    "vas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vns": ("Strings/Violin Section/susVib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "tbn": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "horn": ("Brass/F Horn/sus", r"_sus_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "tub": ("Brass/Tuba/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "kal": (hc.V2 + KAL, r"_([A-G]#?\d)_k\d+_(vl3)_rr2", "vl3", "vl3", 12)})
hc.PLUCK |= {"cbp", "czp", "vnp", "kal"}
hc.INST = {k: hc.INST[k] for k in "vln vla vc cb vcs cbs cbp czp vnp vas vns tbn horn tub psb kal".split()}
bank = hc.Bank(INS + "/vsco")
def f0_midi(p):                                   # the kalimba's tines are named an octave low and lie beside their names: measured
    r, a = bank.load(p, False); a = a.mean(1); x = a[int(.05 * r):int(.45 * r)]; n = 1 << 18
    S_ = np.abs(np.fft.rfft(x * np.hanning(len(x)), n)); f = np.fft.rfftfreq(n, 1 / r); i = np.where((f > 60) & (f < 1500))[0]; return 69 + 12 * np.log2(f[i[np.argmax(S_[i])]] / 440)
bank.notes["kal"] = [(f0_midi(p), v, p) for _, v, p in bank.notes["kal"]]
VI = hc.V2 + "Idiophones/Struck Idiophones/"; BOWC, BOWI = VI + "Suspended Cymbal 1/susCymb1_bow_%d.wav", VI + "Brake Drum/BrakeDrum%d_Bowed_rr%d_Mid.wav"
MB = hc.V2 + "Membranophones/Struck Membranophones/"
CONGA, TUMBA, FRAME = MB + "Conga/Conga_HitN_v%d_rr1_Sum.wav", MB + "Conga/Tumba_HitN_v%d_rr1_Sum.wav", MB + "Frame Drum/HDrumL_Hand_rr1_Sum.wav"

SC = json.load(open(HERE + "/score.json")) if os.path.exists(HERE + "/score.json") else {}
MEL = SC.get("melody") or dict(speak_hz=190, beat_s=.34, notes=[dict(semi=s, beats=b) for s, b in ((4, 2), (2, 1), (0, 3), (5, 2), (2, 1), (-3, 3))])
T = int(round(69 + 12 * np.log2(MEL["speak_hz"] / 440)))             # the song's C; the film stands in the minor key a third below (A = T - 3)
A1 = (T - 3) % 12 + 33                                               # low A of that key, A1..G#2
NOTE = [n["semi"] for n in MEL["notes"]]; BT = [n["beats"] for n in MEL["notes"]]
K = lambda semi, octv=2: T + 12 * octv + semi                        # a note of her song on the kalimba
while K(0) < 66: T += 12
while K(0) > 77: T -= 12
L = lambda d, o=0: A1 + d + 12 * o                                   # d semitones above the low A

seed = [77]
def rnd(): seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
N = int(round(END * SR)); STEMS = {k: np.zeros((N + 4 * SR, 2)) for k in ("song", "strings", "drum")}; ROWS = []
def lay(stem, t0, x):
    o = STEMS[stem]; i = max(0, int(round(t0 * SR))); n = min(len(x), N - i); o[i:i + n] += x[:n]
class Seg:
    """one passage: t0 on the board; stop = everything damped there (dead); db = level of its loudest 400 ms; pres = more of the bow and the wood (450-3200 Hz): low strings must be heard on a phone"""
    def __init__(s, name, t0, length, db, stop=None, damp=.05, stem="strings", pres=0., dense=0.):
        s.pres, s.dense, s.name, s.t0, s.db, s.stop, s.damp, s.stem = pres, dense, name, t0, db, stop, damp, stem; s.c = hc.Cue(bank, max(.1, (stop - t0) if stop else length))
    def note(s, inst, n, t, dur, g=.5, hum=True, **k):
        u = max(0, t - s.t0 + (.008 * rnd() if hum else 0))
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
        lay(s.stem, s.t0, x); ROWS.append((s.name, round(s.t0, 2), round(s.stop or s.t0 + len(x) / SR, 2), s.db))
def bows(s, inst, n, a, b, step=.9, g=.4, lo=.45, bend=0., g1=None, **k):
    """one note held from a to b, but never a hold: a new bow every `step` seconds, each swells; g1 = strength at the end"""
    t = a
    while t < b - .08:
        d = min(step * (1 + .12 * rnd()), b - t); u = (t - a) / (b - a)
        s.note(inst, n + bend * u, t, d + (.07 if t + d < b - .08 else 0), g=g + ((g1 or g) - g) * u, swell=(lo, 1.1), glide=bend * d / (b - a), hum=False, **{"att": .1, "rel": .1, **k}); t += d
def pluck(s, t, n, g=.7, dur=2.2, pan=0.): s.note("kal", n, t - .006, dur, g=g, att=.001, rel=.5, hum=False, pan=pan)
BEATS = []
def heart(a, b, bpm, db, bpm1=None, name="heart", miss=()):
    """a low hand drum like a heart: tumba and bass drum, the second beat softer; stops dead at b"""
    s = Seg(name, a - .008, 0, db, stop=b, damp=.04, stem="drum", pres=.8); t, k = a, 0
    while t < b - .12:
        q = 60 / (bpm + ((bpm1 or bpm) - bpm) * (t - a) / max(.1, b - a))
        if not any(abs(t - m) < q * .6 for m in miss):
            BEATS.append(round(t, 3)); s.drum(TUMBA % 3, t - .008, .9, dur=.7, fade=.2, rate=.9); s.drum(hc.BD % "mp_1", t - .008, .45, dur=.8, fade=.3)
            if t + .3 * q < b - .08: s.drum(TUMBA % 2, t + .3 * q, .45, dur=.5, fade=.15, rate=.86); s.drum(hc.BD % "mp_1", t + .3 * q, .2, dur=.5, fade=.2)
        t += q; k += 1
    s.end()

# ==== 1: from frame 0 low strings, one dark swell; her breath in: a half step rubs against it
a, z = 0.0, S(2, .15); br = Q["breath1"]; s = Seg("1 a dark swell", a, 0, -15, stop=z, damp=.2, pres=2.2)
for i, n, g, p in (("cbs", L(0), .8, 0), ("vcs", L(0, 1), .6, -.3), ("vcs", L(7, 1), .35, .3), ("vc", L(0), .45, .1)): s.note(i, n, a, br, g=g, swell=(.55, 1.2), att=.02, rel=.2, loud=True, hum=False, pan=p); s.note(i, n, br, z - br, g=g, swell=(1.2, .45), att=.08, rel=.15, loud=True, hum=False, pan=p)
s.note("vc", L(1, 1), br, z - br, g=.4, swell=(.15, 1.), att=.4, rel=.15, loud=True, hum=False, pan=.3); s.end()
# ==== 2: what is left of her stands: a low tremolo creeping up, gone with the suck, dead
a, z = Q["stand2"], Q["suck2"][1]; s = Seg("2 a low tremolo climbs", a, 0, -22, stop=z, damp=.006, pres=1.5)
for i, n, g, p in (("cb", L(1), .7, 0), ("vc", L(7), .5, -.3), ("vla", L(1, 2), .3, .3)): s.note(i, n, a, z - a, g=g, swell=(.1, 1.3), glide=3, att=.4, rel=.006, loud=True, hum=False, pan=p)
s.end()
# ==== 3: a sleeping woman: high strings, thin; at the mark they slide apart
a, b, z = Q["hover3"], Q["mark3"][0], E(3); s = Seg("3 high strings", a, 0, -21, stop=z, damp=.05)
s.note("vns", L(7, 3), a, b - a + .1, g=.5, swell=(.2, .9), att=.4, rel=.15, hum=False, pan=-.3); s.note("vln", L(8, 3), a + .5, b - a - .4, g=.3, swell=(.1, .9), att=.4, rel=.15, hum=False, pan=.35)
s.note("vns", L(7, 3), b, z - b, g=.6, swell=(.9, 1.3), glide=-1, att=.05, hum=False, pan=-.3); s.note("vln", L(8, 3), b, z - b, g=.45, swell=(.8, 1.3), glide=1, att=.05, loud=True, hum=False, pan=.35); s.end()
# ==== 4: salt: a cello pulse
a, z = S(4, .15), E(4, -.05); s = Seg("4 a cello pulse", a - .02, 0, -22, stop=z, damp=.06, pres=1.2); t, k = a, 0
while t < z - .2: s.note("czp", L((0, 0, 0, 1)[k % 4], 1), t, .55, g=.8 if k % 2 == 0 else .5, att=.001, rel=.2, loud=True, hum=False); s.note("cbp", L(0), t, .6, g=.45 if k % 2 == 0 else .2, att=.001, rel=.2, hum=False); t += .68; k += 1
s.end()
# ==== 5: nearly bare: two notes of her song
a = Q["look5"]; s = Seg("5 two notes", a - .05, 0, -23, stop=E(5, .6), damp=.3, stem="song"); pluck(s, a, K(NOTE[0]), .8); pluck(s, a + 2 * MEL["beat_s"] * 1.7, K(NOTE[1]), .65); s.end()
a = S(5, .2); s = Seg("5 one low bow", a, 0, -27, stop=E(5), damp=.3, pres=1.4); bows(s, "vcs", L(0, 1), a, E(5), step=1.6, g=.5, lo=.3); s.end()
# ==== 7: her song alone: one soft struck note under each stressed word
s = Seg("7 under her song", W("L07", "one") - .05, 0, -23, stop=E(7, .25), damp=.4, stem="song")
for word, n, g in (("one", NOTE[0], .6), ("moon", NOTE[2], .6), ("two", NOTE[3], .65), ("sea", NOTE[5], .6)): pluck(s, W("L07", word), K(n, 1 if K(n, 1) >= 60 else 2), g, 2.5)
s.end()
# ==== 8 - 10: MORNING: her song on light plucked strings and kalimba; "No salt": one note goes wrong; 9: it stops at the sleeve; 10: it comes back thin and thins out tug by tug to a low drum
def tune(s, a, b, q, voices=("kal", "vnp", "czp"), wrong=None):
    t, k = a, 0; used = False
    while t < b - .1:
        i = k % 6; n = NOTE[i]
        if wrong is not None and not used and t >= wrong - .05: n += 1; used = True; t = max(t, wrong)
        if "kal" in voices: pluck(s, t, K(n), .6, 1.6, pan=.15)
        if "vnp" in voices: s.note("vnp", K(n, 1), t + .5 * q * BT[i], .5, g=.3, att=.001, rel=.2, hum=False, pan=-.2)
        if "czp" in voices and k % 2 == 0: s.note("czp", L((3, 0, 5, 7)[(k // 2) % 4], 1), t, .5, g=.55, att=.001, rel=.2, hum=False, pan=-.3)
        t += q * BT[i]; k += 1
a, z = S(8, .2), Q["sleeve9"][0]; wr = W("L08", "salt")
s = Seg("8-9 morning, plucked", a - .02, 0, -20, stop=z, damp=.012, stem="song", pres=.3); tune(s, a, z, .27, wrong=wr); s.end()
s = Seg("8 the wrong note", wr - .02, 0, -20, stop=wr + .9, damp=.4, pres=.5); s.note("vcs", L(6, 1), wr, .9, g=.6, swell=(.9, .3), att=.03, loud=True, hum=False); pluck(s, wr, K(NOTE[0] + 1, 1), .5); s.end()
tg = Q["tug10"]; z = W("L10", "one"); parts = (("kal", "vnp", "czp"), ("kal", "czp"), ("kal",))
a = tg[0]; edges = [a, tg[1], tg[2], tg[3], z]
for k, v in enumerate((("kal", "vnp", "czp"), ("kal", "vnp"), ("kal", "czp"), ("kal",))):
    u, w = edges[k], edges[k + 1]
    if w - u > .25: s = Seg(f"10 the tune thins {k + 1}", u - .02, 0, -21 - 1.3 * k, stop=w + .25, damp=.25, stem="song"); tune(s, u, w, .34, voices=v); s.end()
heart(z, E(10), 52, -20, name="10 only a low drum")
# ==== 11: the rice pours: a low bow under it, rising a little
a, z = Q["cut11"], E(11); s = Seg("11 low bows under the rice", a, 0, -20, stop=z, damp=.2, pres=2.)
s.note("cbs", L(0), a, z - a, g=.8, swell=(1.2, .5), att=.01, loud=True, hum=False); s.note("vcs", L(7, 1), a + .1, z - a - .1, g=.45, swell=(.4, .9), att=.4, hum=False, pan=.3); s.end()
# ==== 12: the crowd holds its breath: one thin high bow; low strings come under "She can't get up"
a, b, z = S(12, .3), W("L12", "she"), E(12); s = Seg("12 they wait", a, 0, -24, stop=z, damp=.1, pres=.8)
bows(s, "vns", L(7, 3), a, z, step=2.2, g=.25, lo=.25); bows(s, "cbs", L(1), b, z, step=1.6, g=.7, lo=.3, loud=True); bows(s, "vcs", L(8, 1), b + .3, z, step=1.8, g=.35, lo=.2); s.end()
# ==== 13: hard: the lanterns swing round: one chord, then nothing
a = Q["swing13"] - .004; s = Seg("13 they swing round", a, 0, -13.5, stop=a + .85, damp=.6, dense=1.6, pres=.6)
for i, n, g, p in (("cbs", L(0), .8, 0), ("vc", L(1, 1), .7, -.3), ("vc", L(7, 1), .5, .3), ("vla", L(8, 2), .5, -.4), ("vln", L(1, 3), .45, .4), ("tbn", L(0, 1), .5, -.2)): s.note(i, n, a, .85, g=g, swell=(1.4, .3), att=.003, rel=.3, loud=True, hum=False, pan=p)
s.drum(hc.BD % "fff_1", a - .006, .9, dur=1.); s.drum(TUMBA % 4, a, .8, dur=.8); s.end()
# ==== 14 - 23: THE DRUM, slow like a heart
heart(S(14, .15), Q["foot15"], 54, -17.5, bpm1=58, name="14-15 the drum starts")
heart(Q["foot15"] + .7, S(16), 50, -23, name="15 the drum, thin")
a = S(14, .2); s = Seg("14 bows under the drum", a, 0, -25, stop=Q["look15"], damp=.3, pres=1.6); bows(s, "cbs", L(0), a, Q["look15"], step=1.5, g=.6, lo=.35); bows(s, "vcs", L(1, 1), a + .6, Q["look15"], step=1.8, g=.25, lo=.2); s.end()
a, z = Q["look15"], Q["twitch15"][0]; s = Seg("15 she looks down", a, 0, -18, stop=z - .1, damp=.2, pres=.5)
for i, n, g, p in (("vns", L(1, 3), .5, -.3), ("vln", L(7, 3), .35, .35), ("vla", L(8, 2), .35, .2)): s.note(i, n, a, z - a, g=g, swell=(1.2, .25), glide=-.5, att=.02, rel=.2, hum=False, pan=p)
s.end()
heart(S(16, .3), Q["swing17"], 60, -18, bpm1=66, name="16 the drum")
a = Q["kneel16"] - .004; s = Seg("16 strings jump", a, 0, -15, stop=E(16), damp=.15, dense=1.3, pres=.7)
for j, (i, n) in enumerate((("vln", L(7, 3)), ("vln", L(8, 3)), ("vla", L(1, 2)), ("vc", L(0, 1)), ("cbs", L(0)))): s.note(i, n, a, E(16) - a, g=.55, swell=(1.5, .15), glide=(.6, .9, .4, 0, 0)[j], att=.003, rel=.2, loud=True, hum=False, pan=(j - 2) * .25)
s.drum(TUMBA % 4, a, .7, dur=.7); s.end()
heart(Q["swing17"], Q["rise18"], 70, -16.5, bpm1=84, name="17-18 the drum quickens")
heart(Q["rise18"] + .25, S(19), 72, -17.5, miss=(Q["back18"],), name="18 the drum misses a beat")
a, z = Q["swing17"], E(17); s = Seg("17 tremolo behind him", a, 0, -20, stop=z, damp=.3, pres=1.3)
for i, n, g, p in (("cb", L(0), .7, 0), ("vc", L(1, 1), .5, -.3), ("vla", L(7, 1), .35, .3)): s.note(i, n, a, z - a, g=g, swell=(1.2, .4), glide=1, att=.05, rel=.3, loud=True, hum=False, pan=p)
s.end()
# 18: from back18 her song is in his fingers: CLICKS = its eight syllables, faster to 20
CLICKS = []; a, z = Q["back18"] + .45, Q["burst20"] - .05; t = a; k = 0; PAT = (2, .5, .5, 3, 2, .5, .5, 3)
while t < z:
    u = (t - a) / max(.1, z - a); q = .27 - .15 * u ** .8; CLICKS.append([round(t, 3), k % 8]); t += q * max(.9, PAT[k % 8]) if u < .7 else q * (1.4 if PAT[k % 8] > 1 else 1.0); k += 1
heart(S(19), Q["burst20"], 76, -15.5, bpm1=104, name="19 the drum drives")
a, z = S(19, .1), Q["burst20"]; s = Seg("19 bowed metal climbs", a, 0, -18, stop=z, damp=.006, pres=.3, dense=1.2); d = z - a
s.drum(BOWI % (2, 1), a, .5, dur=d, rate=.7, swell=(.25, 1.), fade=.01); s.drum(BOWI % (1, 2), a + .35 * d, .35, dur=.65 * d, rate=.62, swell=(.2, 1.), fade=.01, pan=.3); s.drum(BOWC % 17, a + .5 * d, .4, dur=.5 * d, rate=1.15, swell=(.15, 1.1), fade=.008, pan=-.3)
for i, n, u0, g, p in (("vc", L(0, 1), 0, .6, -.3), ("vla", L(8, 1), .2, .5, .3), ("vns", L(1, 3), .45, .4, -.4), ("vln", L(7, 3), .65, .4, .4)): s.note(i, n, a + u0 * d, (1 - u0) * d, g=g, swell=(.15, 1.4), glide=3, att=.2, rel=.006, loud=True, hum=False, pan=p)
s.end()
# ==== 20: the button: the strings open wide and cold
a, z = Q["burst20"] + .02, S(21, .5); s = Seg("20 wide and cold", a, 0, -15, stop=z, damp=.6)
for j, (i, n, g) in enumerate((("cbs", L(0), .6), ("vcs", L(7, 1), .5), ("vas", L(2, 2), .45), ("vns", L(3, 3), .45), ("vns", L(7, 3), .45), ("vns", L(2, 4), .3), ("psb", L(0, 4), .2))): s.note(i, n, a + .03 * j, z - a - .03 * j, g=g, swell=(.5, .8), att=.12, rel=.5, hum=False, pan=((j % 5) - 2) * .25)
s.end()
# ==== 21: the empty road: a low warm string offers her the way out; the drum almost gone
a, z = S(21, .3), Q["close21"][0]; s = Seg("21 a way out", a, 0, -19.5, stop=Q["close21"][1], damp=.5, pres=.5); d = (z - a) / 3
for k, (lo, hi) in enumerate(((L(8, 1), L(0, 2)), (L(3, 1), L(10, 1)), (L(8, 1), L(3, 2)))):
    s.note("vcs", hi, a + k * d, d + (.12 if k < 2 else Q["close21"][1] - z), g=.65, swell=(.7, 1.), att=.2, rel=.25, hum=False, pan=-.15); s.note("vcs", lo, a + k * d, d + (.12 if k < 2 else Q["close21"][1] - z), g=.45, swell=(.6, .9), att=.25, rel=.25, hum=False, pan=.2)
s.end()
heart(S(21, .6), Q["close21"][0], 48, -27, name="21 the drum almost gone")
heart(Q["close21"][0], Q["reach22"][0], 58, -20, bpm1=64, name="21-22 they come nearer")
heart(Q["reach22"][0], Q["look23"], 80, -13.5, bpm1=92, name="22-23 the drum loud")
a, z = Q["kneel22"][0], Q["look23"]; s = Seg("22 never calm", a, 0, -19, stop=z, damp=.006, pres=1.4); r = Q["reach22"][0]
for i, n, g, p in (("cbs", L(0), .7, 0), ("vcs", L(1, 1), .5, -.3), ("vas", L(8, 2), .25, .3)): bows(s, i, n, a, z, step=1.1, g=g * .7, g1=g, lo=.4, pan=p)
for i, n, g, p in (("cb", L(1), .7, 0), ("vc", L(6, 1), .6, -.3), ("vla", L(0, 2), .5, .3), ("vln", L(1, 3), .4, -.4)): s.note(i, n, r, z - r, g=g, swell=(.3, 1.4), glide=2, att=.15, rel=.006, loud=True, hum=False, pan=p)
s.end()
# ==== 23: the drum STOPS (nothing). 24: low brass, one step up each time one goes down
for k, t in enumerate(Q["down24"]):
    z = Q["down24"][k + 1] + .1 if k < len(Q["down24"]) - 1 else E(24, .3); s = Seg(f"24 brass step {k + 1}", t - .02, 0, -17.5 + 1.5 * k, stop=z, damp=.15, pres=1.2); n = L((0, 1, 3)[k])
    for i, m, g, p in (("tub", n, .7, 0), ("tbn", n + 12, .5, -.3), ("horn", n + 19, .3, .3), ("cbs", n, .6, 0)): s.note(i, m, t - .02, z - t + .02, g=g, swell=(1.1, .7), att=.04, rel=.2, loud=True, hum=False, pan=p)
    s.drum(TUMBA % 4, t, .6, dur=.9, rate=.8, fade=.3); s.end()
a, z = S(24, .1), Q["down24"][0]; s = Seg("24 a low bow", a, 0, -26, stop=z, damp=.05, pres=1.6); bows(s, "cbs", L(0), a, z, step=1.2, g=.6, lo=.3); s.end()
# ==== 25: the street counts (in the mix); under it one very low bow that dies before the child
a, z = S(25, .1), E(25); s = Seg("25 under the street", a, 0, -27, stop=z, damp=.8, pres=1.8); bows(s, "cbs", L(0), a, z, step=2., g=.7, lo=.45); s.end()
# ==== 26, 27: no music. 28: one grain (mix), then one low string that grows
a, z = Q["open28"][1] + .25, E(28); s = Seg("28 one low string grows", a, 0, -15.5, stop=z + .15, damp=.2, pres=2.2); d = z - a
s.note("cbs", L(1), a, d + .15, g=.8, swell=(.08, 1.3), att=.5, rel=.2, loud=True, hum=False); s.note("vcs", L(1, 1), a + .3 * d, .7 * d + .15, g=.55, swell=(.1, 1.3), att=.4, rel=.2, hum=False, pan=-.2); s.note("vas", L(8, 1), a + .55 * d, .45 * d + .15, g=.35, swell=(.1, 1.2), att=.4, rel=.2, hum=False, pan=.3); s.end()
# ==== 29: two notes of her song, the third never comes; her eyes; bow tremolo rises; black: cut in the middle of it
CUT = Q["black"] - .1; a = Q["hold29"]; t1 = VE("L29", .2) if VE("L29", .2) < Q["shake29"][0] else a
two = max(a, min(t1, Q["shake29"][0] - 1.1)); s = Seg("29 two notes", S(29, .1), 0, -19, stop=CUT, damp=.004, stem="song")
pluck(s, S(29, .2), K(NOTE[0]), .7, 2.5); pluck(s, two + .1, K(NOTE[1]), .6, 2.5); s.end()
a, z = Q["shake29"][0], CUT; s = Seg("29 tremolo rises", a, 0, -12, stop=z, damp=.004, pres=.6, dense=1.5); d = z - a
for i, n, g, p in (("cb", L(0), .7, 0), ("vc", L(1, 1), .6, -.3), ("vla", L(8, 2), .5, .3), ("vln", L(1, 3), .5, -.4), ("vln", L(7, 3), .4, .4)): s.note(i, n, a, d + .1, g=g, swell=(.1, 1.5), glide=4, att=.1, rel=.004, loud=True, hum=False, pan=p)
s.drum(BOWC % 7, a, .35, dur=d, rate=1.2, swell=(.1, 1.2), fade=.005); s.end()
a, z = S(29, .05), Q["shake29"][0]; s = Seg("29 a low bow waits", a, 0, -23, stop=z + .2, damp=.2, pres=1.8); bows(s, "cbs", L(1), a, z + .2, step=1.3, g=.6, lo=.2, g1=.8); s.end()

scale = {}
for k, x in STEMS.items():
    x = x[:N]; p = np.abs(x).max(); sc = .89 / p if p > 0 else 1; scale[k] = float(sc)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:a", "+bitexact", "-c:a", "libvorbis", "-q:a", "4", f"{HERE}/{k}.ogg"], input=(x * sc).astype(np.float32).tobytes(), check=True)
SC.update(end=END, stamp=STAMP, scale=scale, key_midi=int(T), beats=sorted(BEATS), clicks=CLICKS, rows=ROWS)
json.dump(SC, open(HERE + "/score.json", "w"), indent=1)
for r in ROWS: print(*r)
print("score", round(END, 2), "s,", len(CLICKS), "clicks, key midi", T, {k: round(v, 2) for k, v in scale.items()})
