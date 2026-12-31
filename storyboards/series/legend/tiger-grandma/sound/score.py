#!/usr/bin/env python3
# What are you eating, Grandma?: THE SCORE. Recorded instruments only (VSCO 2 CE + VCSL, CC0; music box, shakuhachi and rumble: sound/cuts.py, CC0): no synth, no hum, no choir; every held note has a new bow.
#   python3 storyboards/series/legend/tiger-grandma/sound/score.py [out/instruments]     (folder with vsco/ and vcsl/; how to clone them: tools/sound/horror-cues.py; needs scipy)
# -> sound/score.ogg (strings, music box, plucks, hits), sound/pulse.ogg (the low drum), sound/score.json (scale, beats, segments). Every position comes from timing.json; then run tg-mix.mjs.
# THE RULE: she stops chewing = everything stops (the mix cuts it dead: HOLES); nothing here plays across such a stop.
# COLOUR: low D = the thing in the bed. THE LULLABY, own tune, on D: F# A B A | F# E D, on a music box; too slow and bent when SHE is tender (6, 17, 33), one bar at the right speed when the boy believes in his sister (23, the only sunny place)
# THE CLOCK: one low plucked string for every peanut taken (15, 19, 20 twice, 26), a semitone lower each time; at "none" the string is dead: only the finger on it
# THE THREAD: one low plucked zither string (19 pull, 19 tug, 23 three tugs); in 24 it is tuned up until it snaps
# THE LOOP: the low string of frame 0 begins .06 s before the film does; that is written to the end of the file.
import importlib.util, json, os, subprocess, sys, warnings
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt
warnings.filterwarnings("ignore")
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END, BLACK = TJ["end"], TJ["black"]; Q = TJ["cues"]; BITES = [b[0] for b in TJ["bites"]]
S = lambda n, s=0.0: SH[n]["t0"] + s
E = lambda n, s=0.0: SH[n]["t1"] + s
def FR(n, k, s=0.0): return next(f[1] for f in SH[n]["framings"] if f[0] == k) + s
def wrd(i, word): l, w = TJ["lines"][i]["words"], word.lower(); return next((v for v in l if v[0].lower().strip(".,!?") == w), None) or next(v for v in l if v[0].lower().startswith(w))
def W(i, word, s=0.0): return wrd(i, word)[1] + s
def VE(i, s=0.0): return TJ["lines"][i]["voEnd"] + s
VO0 = lambda i, s=0.0: TJ["lines"][i]["voiced"][0][0] + s
nextbite = lambda t: next(b for b in BITES if b >= t)

FL = "../vcsl/Chordophones/Zithers/Dan Tranh/"
hc.INST.update({
    "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12), "czp": ("Strings/Cello Section/pizzT", r"_([A-G]#?\d)_(v\d)_RR1", "v1", "v2", 12),
    "cbn": ("Strings/Solo Contrabass/SusNV", r"_([A-G]#?\d)_(v\d)", "v1", "v3", 12), "vap": ("Strings/Viola Section/pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12),
    "spa": ("Strings/Viola Section/spic", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12), "vas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "vns": ("Strings/Violin Section/susVib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vno": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)", "p", "f", 0),
    "tbs": ("Brass/Tenor Trombone/stac", r"_stac_([A-G]#?\d)_(v\d)_rr1", "v2", "v4", 12), "tus": ("Brass/Tuba/stac", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12),
    "kot": (FL + "Normal", r"^([A-G]#?\d)_(f|ff|mf)_", "f", "ff", 12), "kov": (FL + "Vibrato", r"^([A-G]#?\d)_vib_(ff|mf)_", "mf", "ff", 12)})
hc.PLUCK |= {"cbp", "czp", "vap", "spa", "tbs", "tus", "kot", "kov"}
hc.INST = {k: hc.INST[k] for k in ["psb", "vln", "vla", "vc", "cb", "vcs", "cbs", "cbn", "spc", "cbp", "czp", "vap", "spa", "vas", "vns", "vno", "tbs", "tus", "kot", "kov"]}
bank = hc.Bank((sys.argv[1] if len(sys.argv) > 1 else ROOT + "/out/instruments") + "/vsco")
CLAVE, LOG, WB = "Percussion/Claves1_Hit_v%d_rr1_Sum.wav", "Percussion/LogDrumLo_MedM_v%d_rr1_Sum.wav", "../vcsl/Idiophones/Struck Idiophones/Woodblock/wood_click_%s.wav"
STICK, HAND = "VSCO 1 Percussion/drums/other/ethnic/giant/sticks/EthnicLargeSticks_hit_%s.wav", "VSCO 1 Percussion/drums/other/ethnic/giant/hand/EthnicLargeHand_hit_%s.wav"
def own(n): x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{HERE}/fx/{n}.ogg", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float); return x / np.abs(x).max()
BOX = [(76.25, own("mb-e5")), (79.28, own("mb-g5")), (88.05, own("mb-e6"))]

seed = [41]
def rnd(): seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
N = int(round(END * SR)); STEMS = {k: np.zeros((N + 4 * SR, 2)) for k in ("score", "pulse")}; ROWS = []
def lay(stem, t0, x):                                      # what begins before 0.0 is written to the end of the film
    o = STEMS[stem]; i = int(round(t0 * SR))
    if i < 0: o[N + i:N] += x[:-i]; x = x[-i:]; i = 0
    n = min(len(x), len(o) - i); o[i:i + n] += x[:n]
class Seg:
    """one passage: t0 on the board; stop = everything damped there (dead); db = level of its loudest 400 ms; pres = more of the bow and the wood (450-3200 Hz): low strings must be heard on a phone; dense = a soft limit"""
    def __init__(s, name, t0, length, db, stop=None, damp=.05, stem="score", pres=0., dense=0.):
        s.pres, s.dense, s.name, s.t0, s.db, s.stop, s.damp, s.stem = pres, dense, name, t0, db, stop, damp, stem; s.c = hc.Cue(bank, (stop - t0) if stop else length)
    def note(s, inst, n, t, dur, g=.5, hum=True, **k):
        u = max(0, t - s.t0 + (.012 * rnd() if hum else 0))
        if u < s.c.sec - .02 and dur > .02: s.c.note(inst, n, u, dur, g=g * (1 + .1 * rnd() if hum else 1), **k)
    def drum(s, p, t, g=.8, **k):
        if t - s.t0 < s.c.sec - .02: s.c.drum(p, max(0, t - s.t0), g, **k)
    def play(s, x, r, t, dur, g=.5, bend=0., late=0., att=.001, rel=.1, pan=0.):
        """an own recording x, read r times as fast; bend = semitones it slides, from `late` (0..1 of its length) on"""
        n = int(dur * SR); u = np.arange(n) / n; pos = np.cumsum(r * 2 ** (bend * np.clip((u - late) / (1 - late), 0, 1) ** 1.3 / 12)); y = np.interp(pos, np.arange(len(x)), x, right=0)
        y *= np.minimum(1, np.arange(n) / (att * SR)) * np.minimum(1, (n - np.arange(n)) / (rel * SR)); s.c.put(np.stack([y, y], 1), t - s.t0, g, pan)
    def box(s, n, t, dur=1.6, g=.5, bend=0., late=0., rel=.3, pan=0.):
        m = up(n, 0); k, x = min(BOX, key=lambda z: abs(z[0] - m)); s.play(x, 2 ** ((m - k) / 12), t, dur, g, bend, late, .001, rel, pan)
    def end(s):
        x = s.c.done(bool(s.stop))
        if s.pres: x = x + s.pres * sosfiltfilt(butter(1, [450, 3200], "band", fs=SR, output="sos"), x, axis=0)
        if s.stop: x = x[:int((s.stop - s.t0) * SR)]; k = min(len(x), int(s.damp * SR)); x[-k:] *= np.linspace(1, 0, k)[:, None] ** 2
        if s.dense: x = np.tanh(x * s.dense / np.abs(x).max()) / np.tanh(s.dense)
        w = int(.4 * SR); m = x.mean(1); e = np.convolve(m * m, np.ones(w) / w, "same"); x = x * 10 ** (s.db / 20) / (np.sqrt(e.max()) + 1e-12)
        lay(s.stem, s.t0, x); ROWS.append((s.name, s.t0, s.stop or s.t0 + len(x) / SR, s.db))
up = lambda n, k: (midi(n) if isinstance(n, str) else n) + k
def bows(s, inst, n, a, b, step=.8, g=.4, lo=.45, bend=0., g1=None, **k):
    """one note held from a to b, but never a hold: a new bow every `step` seconds, each swells; bend = semitones over the whole length; g1 = strength at the end"""
    m = up(n, 0); t = a
    while t < b - .08:
        d = min(step * (1 + .12 * rnd()), b - t); u, v = (t - a) / (b - a), (t + d - a) / (b - a)
        s.note(inst, m + bend * u, t, d + (.06 if t + d < b - .08 else 0), g=g + ((g1 or g) - g) * u, swell=(lo, 1.1), glide=bend * (v - u), hum=False, **{"att": .09, "rel": .09, **k}); t += d
def low(name, a, b, db, n="D2", bend=0., g1=.75, damp=.03, step=.75, pres=1.8, third=None):      # the thing: solo bass and cellos on one low note, a new bow all the time
    s = Seg(name, a, 0, db, stop=b, damp=damp, pres=pres); bows(s, "cbs", n, a, b, step=step, g=.6, lo=.4, g1=g1, loud=True, bend=bend, att=.1); bows(s, "vcs", n, a, b, step=step * 1.3, g=.35, lo=.35, bend=bend)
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
def pulse(a, b, bpm, db, bpm1=None, dub=.5, hard=0., stop=None, name=None, pluck=1.):
    """low drum and low plucked string: a heart; pluck 0 = the drum alone"""
    s = Seg(name or f"pulse {bpm}", a, 0, db, stop=stop or b, damp=.03 if stop else .2, stem="pulse", pres=1.2); t, k = a, 0
    while t < b - .1:
        u = (t - a) / max(.1, b - a); q = 60 / (bpm + ((bpm1 or bpm) - bpm) * u); n = ["D2", "D2", "Eb2", "D2"][k % 4]; BEATS.append(round(t, 3))
        s.drum(hc.BD % ("f_1" if hard > .5 else "mp_1"), t, .42, dur=.9, fade=.3); s.drum(HAND % ("f_1" if hard > .5 else "mp_1"), t, .6 + .3 * hard, dur=.6, fade=.2); s.drum(LOG % (3 if hard > .5 else 2), t, .5, dur=.3, rate=.8, fade=.2)
        if pluck: s.note("cbp", n, t, min(q, .9), g=.45 * pluck, att=.001, rel=.2, loud=hard > .3, hum=False); s.note("czp", up(n, 12), t, .45, g=.8 * pluck, att=.001, rel=.15, loud=hard > .3, hum=False); s.note("kot", up(n, 12), t, .26, g=.5 * pluck, att=.001, rel=.16, hum=False)
        if t + .34 * q < b - .05: s.drum(hc.BD % "mp_1", t + .34 * q, dub * .6, dur=.6, fade=.2); s.drum(HAND % "p_1", t + .34 * q, .4, dur=.4, fade=.15); s.drum(LOG % 1, t + .34 * q, .45 * dub, dur=.25, rate=.72, fade=.18)
        t += q; k += 1
    s.end(); return t
def lullaby(s, notes, t, q, g=.5, slow=0., last_bend=0., ring=1.8, pan=0., low8=False):
    """notes [(name, beats)] on the music box; slow = every beat longer by this part (it is running down); last_bend = the last note sinks out of tune"""
    for j, (n, d) in enumerate(notes):
        end = j == len(notes) - 1; s.box(n, t, ring, g * (1 - .06 * (j % 2)), last_bend if end else 0, .12, pan=pan)
        if low8: s.box(up(n, -12), t + .004, ring, g * .35, last_bend if end else 0, .12, pan=-pan)
        t += d * q; q *= 1 + slow
    return t
TUNE = [("F#5", 1), ("A5", 1), ("B5", 1), ("A5", 1), ("F#5", 1), ("E5", 1), ("D5", 2)]

# ==== 1: ONE LOW STRING, hard, already sounding at 0.0; it stops with her jaw (stop2). It is back with the next bite (3), and bends down under "Grandma has no teeth"
def OPEN(name, a, b, db, n="D2", bend=0., att=.03, at=0.):
    s = Seg(name, a, 0, db, stop=b, damp=.012, pres=2.2); d = b - a
    s.note("cbs", n, a, .8, g=1., swell=(1.35, .8), att=att, rel=.1, loud=True, hum=False); s.note("cbn", n, a, d, g=.5, swell=(1.2, .7), glide=bend, att=att, rel=.02, loud=True, hum=False, pan=.2); s.note("vcs", n, a, d, g=.7, swell=(1.3, .8), glide=bend, att=att, rel=.02, loud=True, hum=False, pan=-.2)
    if d > .75: bows(s, "cbs", n, a + .72, b, step=.7, g=.8, lo=.6, loud=True, att=.06, bend=bend)
    s.drum(hc.GIANT % "f_1", max(a, at) - .008 if at else a, .5, dur=.5, fade=.3); s.end()
OPEN("1 the low string", -.06, Q["stop2"], -15.5)
a = nextbite(Q["stop2"]); k = W("L03", "no"); s = Seg("3 it bends", a, 0, -17, stop=E(3), damp=.03, pres=2.2)
for i, g, p in (("cbs", .9, 0), ("vcs", .5, -.2), ("cbn", .4, .2)): s.note(i, "D2", a, k - a + .04, g=g, swell=(1., 1.), att=.04, rel=.04, loud=True, hum=False, pan=p); s.note(i, "D2", k, E(3) - k, g=g, swell=(1.05, .8), glide=-2.2, att=.04, rel=.03, loud=True, hum=False, pan=p)
s.note("vas", "Ab3", k, E(3) - k, g=.3, swell=(.3, 1.1), glide=-1, att=.2, rel=.03, hum=False); s.end()
# ==== 4: under the vertebrae a bow that presses harder and harder; dead stop with the head. The smile: a high thin string, it climbs over the cut and stops on the flat blanket
a, b = S(4, .02), Q["turn4"][1]; s = Seg("4 it presses", a, 0, -20, stop=b, damp=.012, pres=1.5); s.note("cbs", "C2", a, b - a, g=.7, swell=(.3, 1.3), glide=3, att=.06, rel=.01, loud=True, hum=False); s.note("vc", "Db3", a, b - a, g=.4, swell=(.15, 1.3), glide=3, att=.1, rel=.01, loud=True, hum=False); s.end()
a, b = Q["smile4"], Q["press5"]; s = Seg("4 smile, a high string", a, 0, -20, stop=b, damp=.010)
for i, n, g, p in (("vno", "A5", .5, 0), ("vln", "Bb5", .5, -.4), ("vln", "E5", .35, .4)): s.note(i, n, a, b - a, g=g, swell=(.35, 1.4), glide=6, att=.02, rel=.008, loud=True, hum=False, pan=p)
s.end()
# ==== 5 B: "Asleep, darling": one low note and a soft wrong one over it
low("5 asleep", FR(5, "B"), S(6, .05), -22, third="Ab3", damp=.1)
# ==== 6: THE LULLABY on the music box, much too slow; on "Tiger" its note sinks out of tune; then only the low string, a semitone lower
a = S(6, .06); T = W("L06", "Tiger"); q = (T - a) / 6.45; s = Seg("6 lullaby, too slow", a, 0, -20, stop=E(6, -.1), damp=.4); lullaby(s, [("F#5", 1), ("A5", 1), ("B5", 1), ("A5", 1), ("F#5", 1), ("E5", 1), ("D5", 1)], a, q, slow=.025, last_bend=-3.2, ring=1.7, low8=True)
s.end(); low("6 the low string", T, S(7, .1), -20.5, n="Db2", bend=.8, third="G3", damp=.12)
# ==== 7: a held breath.   8: silence round the hand; the fist opens: a warm chord with one wrong note in it
a, b = Q["open8"][0], S(9, .05); s = Seg("8 warm and wrong", a, 0, -20, stop=b, damp=.25)
for i, n, g, sw, p in (("vcs", "D3", .5, (.5, 1), -.2), ("vcs", "A3", .4, (.4, 1), .2), ("vas", "F#4", .4, (.4, 1), -.3), ("vas", "G#4", .26, (.05, 1.2), .3)): s.note(i, n, a, b - a, g=g, swell=sw, att=.2, rel=.2, hum=False, pan=p)
s.note("czp", "D3", a, 1.2, g=.5, att=.001, rel=.4, hum=False); s.end()
# ==== 9: small quick feet, plucked: he runs, he lays it in the hand, he is gone
a = S(9, .06); s = Seg("9 small feet", a, 0, -19.5, stop=S(10), damp=.05); q = .125
for j, n in enumerate(["D4", None, "F4", "D4", None, "Ab4", "D4", "F4", None, "D4", "Eb4", None]):
    if n and a + j * q < E(9) - .2: s.note("vap", n, a + j * q, .2, g=.55 + .1 * (j % 3 == 0), att=.001, rel=.08, hum=False, pan=-.3 + .05 * j)
    if j % 3 == 0 and a + j * q < E(9) - .2: s.note("czp", "D3", a + j * q, .25, g=.5, att=.001, rel=.1, hum=False)
s.note("cbp", "D2", Q["nut9"], .7, g=.8, att=.001, rel=.2, hum=False); s.end()
# ==== 10: she hangs down to him: low bows creep up; the jaw stops: nothing at all (five claws, in the mix)
a, b = S(10), Q["stop10"]; s = Seg("10 creeps", a, 0, -20, stop=b, damp=.010, pres=1.5); s.note("cbs", "D2", a, b - a, g=.7, swell=(.4, 1.2), glide=2, att=.08, rel=.008, loud=True, hum=False); s.note("vc", "A2", a, b - a, g=.4, swell=(.2, 1.3), glide=2, att=.1, rel=.008, loud=True, hum=False); s.note("vla", "Eb4", a + .2, b - a - .2, g=.4, swell=(.1, 1.4), glide=2, att=.15, rel=.008, loud=True, hum=False); s.end()
# ==== 11: whisper-close: a heart, the drum alone; it misses a beat at the claws. 12: the plucked string joins: the first notes of the PULSE, 68 to the minute
nx = pulse(S(11, .1), Q["take11"] - .2, 64, -22, name="11 a heart", pluck=0); pulse(Q["clawsin11"] + .3, E(11, -.1), 64, -23, name="11 the heart again", pluck=0)
pulse(S(12), Q["snap13"] - .05, 68, -18.5, stop=Q["snap13"] - .02)
# ==== 13: the tail: HIT, then low strings. 14: they go on until he bites; then nobody answers
HIT("13 HIT the tail", Q["snap13"], min(Q["snap13"] + .5, E(13)), -14, dense=1.4)
low("13 low strings", Q["snap13"] + .42, Q["bite14"], -18, n="C2", bend=1, third="F#3", damp=.02)
# ==== 15, 16: the PULSE, 76; her hand clamps: HIT, and with her jaw everything stands still
nx = pulse(S(15), E(15), 76, -19); pulse(max(S(16), nx), Q["grab16"] - .02, 78, -18, bpm1=88, stop=Q["grab16"] - .02)
HIT("16 HIT her wrist", Q["grab16"], Q["grab16"] + .24, -15.5, top=("Eb4", "E4", "A4", "Bb4"), damp=.012, dense=1.4)
# ==== THE CLOCK OF THE COUNT
def taken(t, n, db=-18.5, dead=False):
    s = Seg(f"count {n}{' DEAD' if dead else ''}", t - .004, .5 if dead else 1.5, db)
    if dead: s.note("cbp", n, t, .05, g=.7, att=.001, rel=.03, hum=False); s.drum(HAND % "p_1", t, .5, dur=.15, rate=1.5, fade=.1)
    else: s.note("cbp", n, t, 1.4, g=.8, att=.001, rel=.5, hum=False); s.note("czp", up(n, 12), t, 1.1, g=.6, att=.001, rel=.4, hum=False); s.note("kot", up(n, 12), t, .5, g=.4, att=.001, rel=.3, hum=False)
    s.end()
first26 = nextbite(S(26)); COUNT = [(Q["take15"][0], "A2"), (Q["take19"][0], "Ab2"), (Q["take20"][0], "G2"), (Q["take20"][2], "F#2"), (first26, "F2"), (Q["take26"][0], "E2")]
for t, n in COUNT: taken(t, n, -20 if t > S(26) else -18.5)
taken(Q["take26"][1], "Eb2", -24, dead=True)
# ==== 17: the lullaby while she ties the thread, too slow; it breaks off at "stop chewing", in the middle of its bar; the rope tightens over nothing
a, b = S(17, .1), W("L14", "stop"); q = (b - a) / 6.6; s = Seg("17 lullaby breaks off", a, 0, -20, stop=b, damp=.012); lullaby(s, TUNE[:6] + [("D5", 1)], a, q, slow=.02, ring=1.6, low8=True)
for j, n in enumerate(("D3", "C#3", "C3")): s.note("vcs", n, a + 2.2 * q * j, 2.2 * q + .1, g=.35, swell=(.5, 1), att=.2, rel=.15, hum=False)
s.end(); a = Q["tight17"]; s = Seg("17 it tightens", a, 0, -19, stop=E(17), damp=.03, pres=1.8); s.note("cbs", "Eb2", a, E(17) - a, g=.8, swell=(.3, 1.2), glide=1.5, att=.05, rel=.03, loud=True, hum=False); s.note("vc", "D3", a, E(17) - a, g=.4, swell=(.1, 1.2), glide=2, att=.1, rel=.03, loud=True, hum=False); s.end()
# ==== 18: the open door: a long lonely breath of a bamboo flute, it sinks at the end
FLB = own("flute-b"); a = S(18, .12); s = Seg("18 flute", a, 0, -21, stop=S(19, .3), damp=.35); s.play(FLB[int(.12 * SR):], 2 ** (-.8 / 12), a, S(19, .3) - a, .6, bend=-.7, late=.6, att=.12, rel=.4); s.note("psb", "D4", Q["gone18"], 1.2, g=.2, swell=(.2, .8), glide=-.5, att=.3, rel=.3, hum=False); s.end()
# ==== THE THREAD: one low plucked string
def thread(name, t, n="D3", db=-18, dur=1.3, bend=0., g=.8): s = Seg(name, t - .003, dur, db); s.note("kov", n, t, dur, g=g, att=.001, rel=.3, hum=False, glide=bend); s.note("czp", up(n, -12), t, .7, g=.4, att=.001, rel=.3, hum=False); s.end()
thread("19 he pulls", Q["pull19"], db=-20, dur=.9); thread("19 it is pulled", Q["tug19"], db=-18, dur=1.1)
# ==== 20: 92, and in it the two takes.   21: her face comes down: the cellos slide down with it, and are gone when she is there: nothing but her voice
pulse(S(20), Q["down21"][0], 92, -18, bpm1=104, stop=Q["down21"][0])
a, b = Q["down21"]; s = Seg("21 down with her head", a, 0, -16, stop=b, damp=.015, pres=1.6)
for i, n, g, p in (("vc", "D3", .7, -.3), ("vcs", "Eb3", .5, .3), ("cbs", "Ab2", .6, 0), ("vla", "D4", .35, .4)): s.note(i, n, a, b - a, g=g, swell=(.7, 1.25), glide=-11, att=.04, rel=.012, loud=True, hum=False, pan=p)
s.end()
# ==== 22: one thin bow on the edge of the string while he holds it out; it stops at her lips
a, b = Q["hold22"], Q["lips22"][0]; s = Seg("22 thin", a, 0, -27, stop=b, damp=.02); s.note("psb", "D5", a, b - a, g=.4, swell=(.3, 1.2), glide=.8, att=.08, rel=.02, hum=False); s.end()
# ==== 23: tug, tug, tug. The only sunshine of the film: ONE bar of the lullaby at the right speed, with a warm major chord
for j, t in enumerate(Q["tug23"]): thread(f"23 tug {j + 1}", t, db=[-17, -17.5, -20][j], dur=[.22, .8, .8][j])
a, b = Q["point23"] + .02, S(24); q = (b - a) / 4.6; s = Seg("23 SUNSHINE", a, 0, -17, stop=b + .05, damp=.05); lullaby(s, TUNE[:4], a, q, g=.6, ring=1.2, pan=.1)
for i, n, g, p in (("vcs", "D3", .55, -.2), ("vas", "A3", .4, .3), ("vns", "F#4", .4, -.3), ("vns", "D5", .3, .3), ("cbs", "D2", .3, 0)): s.note(i, n, a, b - a, g=g, swell=(.55, 1.1), att=.12, rel=.05, hum=False, pan=p)
for j, (n, _) in enumerate(TUNE[:4]): s.note("vns", n, a + j * q, q + .06, g=.35, swell=(.8, 1), att=.05, rel=.08, hum=False); s.note("vap", ["D3", "A3", "F#3", "A3"][j], a + j * q, .3, g=.4, att=.001, rel=.12, hum=False)
s.end()
# ==== 24: she winds: the thread is a string that is tuned up, plucked again and again, always higher, a violin crying along on it; the wood outside snaps: silence. Then it comes, loose, without a tone
a, t1, b = Q["wind24"][0], Q["tight24"], Q["snap24"]; s = Seg("24 tuned up", a, 0, -15.5, stop=b - .004, damp=.004, pres=.6); t, k = a, 0
while t < b - .05:
    u = (t - a) / (b - a); m = 50 + 19 * u ** 1.25; s.note("kov", m, t, .5, g=.7 + .3 * u, att=.001, rel=.12, hum=False, glide=1.6, loud=u > .6); s.note("kot", m + 12, t, .3, g=.25 + .35 * u, att=.001, rel=.1, hum=False, glide=1.2); t += .30 - .19 * u; k += 1
n = 5; st = (b - a - .25) / n
for k in range(n): u = k / n; s.note("vno", 62 + 21 * u ** 1.2, a + .25 + k * st, st + (.03 if k < n - 1 else 0), g=.12 + .4 * u, swell=(.7, 1.15), glide=21 * (((k + 1) / n) ** 1.2 - u ** 1.2), att=.03, rel=.004 if k == n - 1 else .03, loud=True, hum=False)
s.note("vla", "Eb4", t1 - .1, b - t1 + .1, g=.5, swell=(.2, 1.4), glide=7, att=.05, rel=.004, loud=True, hum=False, pan=-.3); s.end()
for j, t in enumerate((Q["loose24"] + .04, Q["loose24"] + .42, Q["loose24"] + .82)):
    if t < E(24) - .15: s = Seg("24 loose", t, .35, -25 - j); s.note("czp", "Bb1", t, .3, g=.6, att=.002, rel=.2, glide=-3, hum=False); s.end()
low("24 the light goes out", Q["stare24"] + .1, Q["stop25"], -21.5, n="Db2", bend=-1, damp=.06, third="G3")
# ==== 25: "Not your sister, darling": the warm chord of the sunshine again, one note of it wrong, and it sinks
a, b = Q["stop25"] + .06, E(25, .05); s = Seg("25 the chord, wrong", a, 0, -20.5, stop=b, damp=.2)
for i, n, g, gl, p in (("vcs", "D3", .5, -1, -.2), ("vas", "A3", .4, -.3, .3), ("vns", "F#4", .35, 0, -.3), ("vns", "Eb5", .3, .4, .3), ("cbs", "D2", .4, -1, 0)): s.note(i, n, a, b - a, g=g, swell=(.7, .9), glide=gl, att=.15, rel=.2, hum=False, pan=p)
lullaby(s, [("F#5", 1), ("A5", 1), ("Bb5", 1)], VE("L19", .05), .27, g=.35, last_bend=-1.5, ring=.9); s.end()
# ==== 26: the PULSE gives up: 104, slower and slower; with the last peanut it is out
pulse(S(26), Q["take26"][1] - .1, 104, -18, bpm1=48, stop=Q["take26"][1] - .02)
# ==== 27: a bow that creeps with his fingers; the smash is in the mix; then, in the dark, very low, until her last bite
a, b = S(27, .05), Q["fall27"] - .04; s = Seg("27 his fingers", a, 0, -23, stop=b, damp=.012)
for n, p in (("D4", -.3), ("Eb4", .3)): s.note("vla", n, a, b - a, g=.4, swell=(.12, 1.4), glide=4, att=.1, rel=.01, loud=True, hum=False, pan=p)
s.end(); low("27 dark", Q["out27"] + .1, FR(27, "C"), -21.5, n="C2", bend=1.2, third="F#3", damp=.05); low("27 she chews his teeth", FR(27, "C"), max(b_ for b_ in BITES if b_ < E(27)) + .2, -21, n="Db2", bend=1, damp=.05)
# ==== 28: SILENCE. Very thin, a string begins to climb as his hand closes, cut by the yard
a, b = Q["grab28"] - .12, E(28); s = Seg("28 he has the idea", a, 0, -21, stop=b, damp=.006)
for i, n, g, p in (("vno", "D5", .3, 0), ("vln", "Eb5", .35, -.4), ("vla", "Ab4", .3, .4)): s.note(i, n, a, b - a, g=g, swell=(.05, 1.5), glide=7, att=.1, rel=.005, loud=True, hum=False, pan=p)
s.end()
# ==== 29: STORM, the loudest music of the film: low strings and drums, 168 to the minute, everything climbs; cut dead in the dark door
a, b = S(29), S(30); s = Seg("29 STORM", a, 0, -8.5, stop=b, damp=.012, dense=1.9, pres=.8); q = 60 / 168 / 2; k = 0; PAT = ["D2", "D2", "Eb2", "D2", "D2", "Ab2", "G2", "Eb2"]
while a + k * q < b - .03:
    t = a + k * q; u = (t - a) / (b - a); m = up(PAT[k % 8], 0 if u < .5 else 1 if u < .75 else 3); ac = k % 4 == 0
    s.note("spc", m, t, .3, g=.95 if ac else .65, loud=True, att=.002, hum=False); s.note("spc", m + 12, t + .003, .25, g=.55, loud=True, att=.002, hum=False, pan=.3); s.note("spa", m + 24, t, .2, g=.3 + .3 * u, loud=True, att=.002, hum=False, pan=-.3)
    if k % 8 in (0, 3, 6): s.drum(hc.GIANT % ("ff_1" if k % 8 == 0 else "f_1"), t, .9 if k % 8 == 0 else .6, dur=.9, fade=.2)
    if k % 2: s.drum(STICK % ("f_1" if k % 4 == 1 else "f_2"), t, .4 + .3 * u, dur=.4, fade=.15, pan=.3)
    if k % 8 == 4: s.drum(hc.BD % "fff_1", t, .8, dur=.8, fade=.2)
    k += 1
d = b - a
for i, n, u0, gl, g, p in (("vc", "D3", 0, 7, .5, -.3), ("vla", "Ab3", .1, 9, .45, .4), ("vla", "D4", .3, 9, .45, -.4), ("vln", "Ab4", .5, 8, .5, .3), ("vln", "Eb5", .66, 7, .5, 0)): s.note(i, n, a + u0 * d, (1 - u0) * d, g=g, swell=(.35, 1.35), glide=gl, att=.05, rel=.01, loud=True, hum=False, pan=p)
s.end()
# ==== 30: her shoulders drop: one relieved chord, warm; it does not know better
a, b = W("L22", "peanuts"), S(31, .5); s = Seg("30 relieved", a, 0, -21, stop=b, damp=.4)
for i, n, g, p in (("vcs", "D3", .5, -.2), ("vas", "A3", .4, .3), ("vns", "F#4", .35, -.2)): s.note(i, n, a, b - a, g=g, swell=(.4, .9), att=.2, rel=.35, hum=False, pan=p)
s.end()
# ==== 31: she looks in: a thin bow that asks, higher and higher, gone when the sack goes
a, b = S(31, .5), Q["drop31"]; s = Seg("31 where is he", a, 0, -23, stop=b, damp=.05); s.note("psb", "D5", a, b - a, g=.4, swell=(.25, 1.1), glide=2, att=.15, rel=.05, hum=False); s.note("vla", "Eb4", a, b - a, g=.3, swell=(.15, 1.), glide=1, att=.2, rel=.05, hum=False); s.end()
low("31 it is empty", Q["flat31"] + .08, Q["still32"], -22, n="D2", bend=-1, damp=.012, third="Ab3")
# ==== 32: silence.   33: THE LULLABY, one hand, slow, with her two kind words; it runs down.   34: nothing
a = VO0("L24", -.02); s = Seg("33 lullaby, one hand", a, 0, -20.5, stop=E(33, .02), damp=.35); lullaby(s, [("F#5", 1), ("A5", 1), ("B5", 1), ("A5", 1), ("F#5", 1)], a, (E(33) - a) / 6.6, slow=.09, last_bend=-1.8, ring=1.9, low8=True); s.end()
# ==== 35: the moon: low strings swell down along the tail; at the empty loop a cold high note; all of it stops when the tip flicks
a, c, z = Q["moon35"], Q["pan35"][1], Q["flick36"]; s = Seg("35 down the tail", a, 0, -15, stop=z, damp=.010, pres=1.4); d = c - a
for i, n, u0, g, gl, p in (("cbs", "D2", 0, .8, 0, 0), ("vcs", "D2", .05, .5, 0, -.3), ("vc", "A2", .15, .45, 1, .3), ("vc", "Eb3", .35, .45, 1, -.2), ("vla", "Ab3", .5, .45, 2, .4), ("vla", "D4", .65, .45, 2, -.4)): s.note(i, n, a + u0 * d, (1 - u0) * d + .05, g=g, swell=(.12, 1.35), glide=gl, att=.12, rel=.09, loud=True, hum=False, pan=p)
s.drum(hc.GIANT % "f_1", c - .008, .7, dur=1.2, fade=.5); s.drum(hc.BD % "f_1", c - .008, .7, dur=1.1, fade=.5)
for i, n, g, p in (("vno", "D6", .32, 0), ("vln", "Eb6", .4, -.3), ("vln", "A5", .3, .3)): s.note(i, n, c - .02, z - c + .02, g=g, swell=(1.1, .8), att=.02, rel=.01, loud=True, hum=False, pan=p)
bows(s, "cbs", "Db2", c, z, step=.7, g=.4, lo=.5, loud=True); s.end()
# ==== 36, 37, 38: no more music. Only breath, wood, joints

SC = {}
for k, o in STEMS.items():
    o = o[:N]; g = min(1.0, .89 / np.abs(o).max()); SC[k] = round(float(g), 4); tmp = f"{ROOT}/out/tg/a1/{k}.wav"; os.makedirs(os.path.dirname(tmp), exist_ok=True); wavfile.write(tmp, SR, (o * g).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "5", f"{HERE}/{k}.ogg"], check=True)
json.dump({"end": END, "scale": SC, "beats": BEATS, "count": [[round(t, 3), n] for t, n in COUNT], "segments": [[n, round(float(a), 3), round(float(b), 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in ROWS: print(f"{r[0]:26s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]} dB")
print("scale", SC, "| beats", len(BEATS))
