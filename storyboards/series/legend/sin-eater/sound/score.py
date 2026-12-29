#!/usr/bin/env python3
# The Sin-Eater: THE SCORE, from notes. Recorded instruments only, all CC0: no synth, no drone, no choir pad.
#   strings, solo violin, trombone, drums: VSCO 2 CE (CC0) https://github.com/sgossner/VSCO-2-CE ; bowed metal: VCSL (CC0) https://github.com/sgossner/VCSL
#   get them: git clone --depth 1 <address> out/instruments/{vsco,vcsl} (a sparse checkout of the folders in INST is enough); needs numpy, scipy
#   nice -n 19 python3 storyboards/series/legend/sin-eater/sound/score.py [out/instruments]
# -> sound/{orch,pulse,tune}.ogg + score.json. EVERY position comes from timing.json; then run ../se-mix.mjs.
# THE FIVE NOTES (our own): E G A G D. 10 and 16 the child hums them (E4..A4); 25 Mama, the woman's own pitch, a fifth lower (A C D C G: the same intervals).
#   One real voice (three hummed notes, fx/hum-*, CC0), bent from note to note. No instrument ever plays them. After 23 only the one bow at table23.
import importlib.util, json, os, subprocess, sys, warnings
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt, fftconvolve
warnings.filterwarnings("ignore")
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END = TJ["end"]; Q = TJ["cues"]; LN = TJ["lines"]
S = lambda n, s=0.0: SH[n]["t0"] + s
E = lambda n, s=0.0: SH[n]["t1"] + s
V0 = lambda i: LN[i]["voiced"][0][0]
VE = lambda i: LN[i]["voEnd"]
def WORD(i, w): return next(a for t, a, b in LN[i]["words"] if t.strip('.,!?').lower() == w)
INS = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else ROOT + "/out/instruments"
hc.INST.update({
    "vas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vns": ("Strings/Violin Section/susVib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "vno": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)", "p", "f", 0), "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12),
    "tbn": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12)})
hc.PLUCK |= {"cbp"}
hc.INST = {k: hc.INST[k] for k in "vln vla vc cb vcs cbs vas vns vno cbp spc tbn".split()}
bank = hc.Bank(INS + "/vsco")
BOWC = hc.V2 + "Idiophones/Struck Idiophones/Suspended Cymbal 1/susCymb1_bow_%d.wav"
seed = [29]
def rnd(): seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
N = int(round(END * SR)); STEMS = {k: np.zeros((N, 2)) for k in ("orch", "pulse", "tune")}; ROWS = []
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
# ---- one voice or one string that SLIDES from note to note: the pitch is one unbroken curve, the recordings are changed under it (as near to a haegeum as the solo violin comes)
def slide(notes, pick, sec, porta=.16, dip=.35, att=.09, vib=0.):
    """notes: (midi, start, length) in s from the passage's beginning; pick(midi) -> rate, mono recording, its pitch, first s that may be used"""
    n_ = int(sec * SR); u = np.arange(n_) / SR; p = np.full(n_, float(notes[0][0])); out = np.zeros(n_)
    for (m0, *_), (m1, t1, _) in zip(notes, notes[1:]): p += (m1 - m0) * .5 * (1 - np.cos(np.pi * np.clip((u - t1 + .7 * porta) / porta, 0, 1)))
    if vib: p += vib * np.sin(2 * np.pi * np.cumsum(5.1 + .5 * np.sin(2 * np.pi * .7 * u)) / SR) * np.clip((u % 1.7) / .5, 0, 1)
    for k, (m, t, d) in enumerate(notes):
        gap = k + 1 < len(notes) and notes[k + 1][1] - (t + d) > .03; last = k + 1 == len(notes)                    # a gap = she breathes / the bow is lifted
        a = max(0, t - (.7 * porta if k and not (notes[k - 1][1] + notes[k - 1][2] < t - .03) else 0)); z = min(sec, t + d + (0 if gap or last else .02)); i0, i1 = int(a * SR), int(z * SR)
        if i1 - i0 < 200: continue
        r, x, k0, lo = pick(m); q = lo * r + np.cumsum(2 ** ((p[i0:i1] - k0) / 12) * r / SR); L, hi = len(x) - 2, len(x) - int(.12 * r); o = q > hi; w = max(1, hi - (lo + .15) * r); z_ = (q[o] - hi) % (2 * w); q[o] = np.where(z_ < w, hi - z_, hi - 2 * w + z_)
        i = np.clip(q.astype(int), 0, L); f = q - i; y = x[i] * (1 - f) + x[i + 1] * f; c = len(y); fi, fo = min(c // 2, int((att if not k or (notes[k - 1][1] + notes[k - 1][2] < t - .03) else .6 * porta) * SR)), min(c // 2, int((.12 if gap or last else .05) * SR))
        e = np.ones(c); e[:fi] *= np.sin(np.linspace(0, np.pi / 2, fi)); e[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo)); v = np.linspace(0, 1, c); out[i0:i1] += y * e * (1 - dip * (.5 + .5 * np.cos(2 * np.pi * np.clip(v, 0, 1))) * (1 if d > .25 else .4))
    return out
def pick_vno(q="p", inst="vno"):
    def f(m):
        z = [z for z in bank.notes[inst] if z[1] == q] or bank.notes[inst]; b = min(z, key=lambda z: abs(z[0] - m)); r, a = bank.load(b[2], True); return r, a.mean(1), b[0], .02
    return f
def st(x, late=.011, w=.18): d = int(late * SR); y = np.zeros_like(x); y[d:] = x[:-d]; return np.stack([x + w * y, x - w * y], 1)
def seg(name, a, b, db, **k): return Seg(name, a, db, b, **k)
def pulse(name, a, b, bpm, db, heavy=0., n="E2"):
    s = Seg(name, a - .01, db, b, damp=.02, stem="pulse", pres=1.4); t = a; q = 60 / bpm; k = 0
    while t < b - .12:
        s.drum(hc.BD % ("f_1" if heavy > .5 else "mp_1"), t - .008, .6, dur=.9, fade=.3); s.drum(hc.GIANT % "ff_1", t - .008, .08 + .35 * heavy, dur=.5, rate=.8, fade=.2); s.note("cbp", n, t, min(q, .8), g=.6, att=.001, rel=.2, loud=heavy > .3)
        if t + .5 * q < b - .08 and heavy > .7: s.drum(hc.BD % "mp_1", t + .5 * q, .3, dur=.5, fade=.2)
        t += q; k += 1
    s.end()
def blow(name, t, db, b=None, deep=1.0):
    s = Seg(name, t - .012, db, min(b or t + 1.4, t + 1.4), damp=.2, stem="pulse"); s.drum(hc.BD % "fff_1", t - .012, 1., dur=1.3); s.drum(hc.GIANT % "ff_1", t - .012, .6, dur=1.1, rate=.8 * deep); s.end()

GULP2, GULP22 = Q["gulp2"] - .12, Q["gulp22"] - .12
# ==== 1: from 0.00 low strings in a fast ugly tremolo that climbs; cut 0.12 s before the swallow
a, z = 0., GULP2; s = seg("1 ugly tremolo climbs", a, z, -13, damp=.01, pres=2.)
for inst, n, gl, g, p in (("vc", "D2", 7, .75, -.2), ("vc", "D#2", 8, .6, .2), ("cb", "D2", 6, .6, .05), ("vla", "G#3", 9, .4, -.4), ("vln", "A3", 10, .22, .4)):
    s.note(inst, n, a, z - a, g=g, swell=(.75, 1.35), glide=gl, att=.004, rel=.01, loud=True, pan=p)
t = a
while t < z - .12: s.note("spc", "D2" if int(t / .15) % 3 else "D#2", t, .2, g=.4 + .35 * t / z, loud=True, att=.002); t += .15
s.end()
# ==== 2 and 22: ONE high bow that bends up (the green eye): the same notes both times
def green(name, a, z):
    d = z - a; s = seg(name, a, z, -18, damp=.05, pres=.3); s.add(a, st(slide([(81, 0, .35 * d), (83.6, .35 * d, .65 * d)], pick_vno("f"), d + .02, porta=min(.5, .4 * d), vib=.12, dip=.1))); s.end()
green("2 green, one bow bends up", Q["green2"] - .025, E(2))
# ==== 3: one tender viola note under her, slightly out of tune
a, z = S(3, .3), VE("L02") + .25; s = seg("3 one tender viola", a, z, -25, damp=.3, pres=.8); s.note("vas", midi("C4") - .28, a, z - a, g=.5, swell=(.55, 1), att=.35, rel=.4); s.end()
# ==== 4: low drum at grab4
blow("4 drum, grabbed", Q["grab4"], -11)
# ==== 5: strings creep
a, z = Q["clap5"], E(5); s = seg("5 strings creep", a, z, -22, damp=.08, pres=1.6)
for inst, n, gl, g, p in (("vcs", "E2", 3, .5, -.2), ("cbs", "E2", 2, .4, .1), ("vc", "F2", 3, .35, .3)): s.note(inst, n, a, z - a, g=g, swell=(.2, 1.2), glide=gl, att=.5, rel=.1, pan=p)
s.end()
# ==== 6: one very low brass note under "or her mother stays"
a, z = WORD("L06", "or") - .08, E(6); s = seg("6 low brass, her mother stays", a, z, -18, damp=.3, pres=1.2); s.note("tbn", "E2", a, z - a, g=.6, swell=(.5, 1.15), att=.12, rel=.3, loud=True); s.note("cbs", "E1", a, z - a, g=.35, swell=(.4, 1), att=.3, rel=.3); s.end()
# ==== 7-8: the pulse, 84 bpm, from the bite to the coin; white8: strings slide down a semitone
pulse("7-8 pulse 84", Q["bite7"], Q["coin9"][0] - .05, 84, -20, heavy=.2)
a, z = Q["white8"], Q["coin9"][0] - .05; s = seg("8 he goes white", a, z, -21, damp=.25, pres=1.); d = z - a
for inst, n, g, p in (("vla", "E4", .4, -.3), ("vas", "B3", .4, .3), ("vcs", "E3", .35, 0)): s.add(a, st(slide([(midi(n), 0, min(.45, d / 3)), (midi(n) - 1, min(.45, d / 3), d - min(.45, d / 3))], pick_vno("v1", inst), d, porta=.4, dip=.15)), g)
s.end()
# ==== 9: thin high, two notes a semitone apart (scar9)
a, z = Q["scar9"], E(9, -.1); s = seg("9 scar, a semitone", a, z, -27, damp=.3); s.note("vno", "E6", a, z - a, g=.4, swell=(.3, 1), att=.25, rel=.3, pan=-.3); s.note("vno", "F6", a + .35, z - a - .35, g=.35, swell=(.2, 1), att=.4, rel=.3, pan=.3); s.end()
# ==== 10: everything thin; under L11 one low bowed open fifth, tender
a, z = V0("L11") - .25, VE("L11") + .2; s = seg("10 one low fifth, tender", a, z, -24, damp=.3, pres=1.4); s.note("vcs", "A2", a, z - a, g=.55, swell=(.5, 1), att=.3, rel=.4, pan=-.1); s.note("vcs", "E3", a + .12, z - a - .12, g=.45, swell=(.4, 1), att=.4, rel=.4, pan=.2); s.end()
# ==== 11: the only tender bar of the first half; cut at twist11; then nothing; beam11 a major chord that turns sour
a, z = Q["stroke11"][0], Q["twist11"]; d = z - a; s = seg("11 warm viola", a, z, -18, damp=.006, pres=.7)
s.add(a, st(slide([(midi("E4"), 0, .3 * d), (midi("G4"), .3 * d, .2 * d), (midi("F4"), .5 * d, .2 * d), (midi("C4"), .7 * d, .3 * d)], pick_vno("v1", "vas"), d + .02, porta=.18, vib=.18, dip=.2))); s.note("vcs", "C3", a, d, g=.06, swell=(.6, 1), att=.3, rel=.01); s.end()
a, z = Q["beam11"], E(11); h = a + .5 * (z - a); s = seg("11 beam: major, turns sour", a, z, -18, damp=.02, pres=.2); d = z - a
for n, to, g, p in (("C5", 0., .45, -.4), ("E5", -.8, .4, .1), ("G5", .7, .35, .4)): s.add(a, st(slide([(midi(n), 0, h - a), (midi(n) + to, h - a, z - h)], pick_vno("v1", "vns"), d, porta=.5, dip=.05, att=.12)), g)
s.end()
# ==== 12: under L14 frantic low strings; under L15 they stop and ONE soft viola line stays, sweet
a, z = V0("L14") - .2, VE("L14") + .12; s = seg("12 frantic low strings", a, z, -14, damp=.03, pres=1.8); t = a; k = 0
while t < z - .1: s.note("spc", ("E2", "E2", "G2", "F2", "E2", "A#2", "A2", "F2")[k % 8], t, .22, g=.9 if k % 3 == 0 else .6, loud=True, att=.002, pan=-.15); t += .14; k += 1
s.note("vc", "E2", a, z - a, g=.4, swell=(.5, 1.2), att=.05, rel=.03, loud=True, pan=.2); s.note("cb", "F2", a, z - a, g=.35, swell=(.5, 1.2), att=.05, rel=.03, loud=True); s.end()
a, z = V0("L15") - .1, E(12); d = z - a; s = seg("12 one viola stays, sweet", a, z, -22, damp=.25, pres=.6)
s.add(a, st(slide([(midi("A4"), 0, .3 * d), (midi("C5"), .3 * d, .25 * d), (midi("B4"), .55 * d, .15 * d), (midi("G4"), .7 * d, .3 * d)], pick_vno("v1", "vas"), d, porta=.25, vib=.15, dip=.25, att=.15))); s.end()
# ==== 13-14: drums 116; fist13 they drop out, one deep note; 14 they come back, stop when everything holds its breath
pulse("13 drums 116", S(13), Q["fist13"] - .06, 116, -13, heavy=.85, n="A1")
a, z = S(13), Q["fist13"]; s = seg("13 low bows", a, z, -20, damp=.02, pres=1.4); s.note("vc", "A2", a, z - a, g=.5, swell=(.5, 1.2), att=.05, rel=.01, loud=True, pan=-.2); s.note("vc", "A#2", a + .5 * (z - a), .5 * (z - a), g=.4, swell=(.3, 1.2), att=.2, rel=.01, loud=True, pan=.2); s.end()
a, z = Q["fist13"], E(13); s = seg("13 one deep note", a, z, -18, damp=.2, pres=1.8); s.note("cbs", "D2", a, z - a, g=.6, swell=(1, .6), att=.02, rel=.2, loud=True); s.note("vcs", "D2", a, z - a, g=.35, swell=(1, .5), att=.05, rel=.2); s.end()
pulse("14 drums back", S(14), Q["air14"] - .08, 116, -13, heavy=.85, n="A1")
# ==== 15: eye15, a very low bowed note that starts from nothing
a, z = Q["eye15"], E(15); s = seg("15 eye: low note from nothing", a, z, -23, damp=.1, pres=2.); s.note("cbs", "E2", a, z - a, g=.6, swell=(.03, 1.2), att=.8, rel=.1); s.note("vcs", "E2", a + .3, z - a - .3, g=.25, swell=(.05, 1), att=.6, rel=.1); s.end()
# ==== 17: pulse very slow
pulse("17 pulse, very slow", S(17, .1), E(17) - .1, 48, -25, heavy=.1)
# ==== 18: one low string note that means yes
a, z = Q["collar18"] + .25, E(18); s = seg("18 one low note: yes", a, z, -20, damp=.3, pres=2.); s.note("vcs", "A2", a, z - a, g=.6, swell=(1.1, .5), att=.03, rel=.3, loud=True); s.note("cbs", "A2", a, z - a, g=.3, swell=(1, .4), att=.05, rel=.3); s.end()
# ==== 19: one high note, thinner and thinner
a, z = S(19), Q["fall20"] - .03; s = seg("19 one high note, thinner", a, z, -22, damp=.02); s.note("vno", "E6", a, z - a, g=.5, swell=(1.1, .12), glide=.25, att=.15, rel=.02); s.end()
# ==== 20: pulse 120
pulse("20 pulse 120", Q["fall20"], E(20) - .02, 120, -16, heavy=.6, n="E2")
# ==== 21: strings climb under L24/L25; feed21: all strings run up; cut dead at tear22 (then only breath, then the swallow)
a, f, z = V0("L24"), Q["feed21"], Q["tear22"]; s = seg("21 strings climb, all run up", a, z, -12, damp=.008, pres=.8)
pitch = lambda t: 50 + 10 * (t - a) / (f - a) if t < f else 60 + 16 * ((t - f) / (z - f)) ** 1.3
t = a
while t < z - .06:
    L = min(.7, z - t, f - t if t < f - .06 else 9); u = (t - a) / (z - a)
    for inst, off, g, p in (("vc", -12, .55, 0), ("vla", 0, .45, -.3), ("vla", 1, .25, .3), ("vln", 12, .08 + .42 * u, .35), ("cb", -24, .3, .1)):
        s.note(inst, pitch(t) + off, t, L + .1, g=g * (.15 + u ** 1.6), swell=(.85, 1.1), glide=pitch(min(z, t + L + .1)) - pitch(t), att=.1, rel=.1 if t + L < z - .08 else .008, loud=u > .45, pan=p)
    t += L
s.end()
green("22 green, the same bow", Q["green22"] - .025, E(22))
# ==== 23: no music of relief; ONE long, low, almost inaudible bow that bends down
a, z = Q["table23"], E(23); s = seg("23 one bow bends down", a, z, -36, damp=.3, pres=2.); s.note("vcs", "E2", a, z - a, g=.6, swell=(.6, 1), glide=-1.6, att=.4, rel=.4); s.end()

# ==== THE FIVE NOTES, hummed
FXI = json.load(open(HERE + "/fx.json")); VOX = []
for n in ("hum-a", "hum-c", "hum-d"): VOX.append((SR, np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{HERE}/fx/{n}.ogg", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float), FXI[n]["midi"]))
CHILD = ["E4", "G4", "A4", "G4", "D4"]; SUNG = {}
def room(x, wet, sec):
    n = int(sec * SR); ir = np.random.RandomState(5).randn(n, 2) * np.exp(-np.arange(n) / SR * 6.9 / sec)[:, None]; ir = sosfiltfilt(butter(1, [250, 3500], "band", fs=SR, output="sos"), ir, axis=0); ir /= np.sqrt((ir ** 2).sum(0))
    y = np.concatenate([x, np.zeros((n, 2))]); return y + wet * np.stack([fftconvolve(y[:, c], ir[:, c])[:len(y)] for c in (0, 1)], 1)
def sing(name, cues, db, down=0, hold=.5, far=False):
    """cues = the five starts (the timing's cue list); down = semitones below the child; hold = the fifth note's length"""
    t0 = cues[0]; ns = []
    for k, (n, t) in enumerate(zip(CHILD, cues)):
        d = cues[k + 1] - t + .01 if k < 4 else hold; ns.append((midi(n) - down, t - t0, d))
    def pick(m): r, x, k0 = min(VOX, key=lambda v: abs(v[2] - m)); return r, x, k0, .25
    sec = ns[-1][1] + hold
    x = slide(ns, pick, sec, porta=.09, dip=.32, att=.05, vib=0.)
    x += (1.5 if not far else .5) * sosfiltfilt(butter(1, [520, 5000], "band", fs=SR, output="sos"), x)
    if far:                                                   # the last note dies the way a voice does, and is still there when the picture stops
        a = int(ns[-1][1] * SR) + int(.25 * SR); m = len(x) - a; u = np.linspace(0, 1, m); x[a:] *= (1 - .55 * u) * (1 + .05 * np.sin(2 * np.pi * 4.6 * u * m / SR) * np.clip(u * 4, 0, 1))
        x = sosfiltfilt(butter(1, 4200, "low", fs=SR, output="sos"), x)
    k = int((.04 if far else .08) * SR); x[-k:] *= np.linspace(1, 0, k)
    y = room(st(x, .009, .1), .32, .9) if far else st(x, .004, .05)
    lay("tune", t0, lvl(y, db)); ROWS.append((name, t0, t0 + sec, db)); SUNG[name] = [[round(t0 + a, 3), round(t0 + a + d, 3), round(m, 2)] for m, a, d in ns]
sing("10 TESS hums", Q["hum10"], -24, hold=.55)
sing("16 TESS hums", Q["hum16"], -23, hold=min(.55, Q["silent16"][0] - Q["hum16"][4]))
sing("25 MAMA hums", Q["hum25"], -18, down=7, hold=END - Q["hum25"][4], far=True)

SC = {}; TMP = f"{ROOT}/out/legend-sin/a1"; os.makedirs(TMP, exist_ok=True)
for k, o in STEMS.items():
    g = min(1.0, .89 / (np.abs(o).max() + 1e-9)); SC[k] = round(float(g), 4); tmp = f"{TMP}/{k}.wav"; wavfile.write(tmp, SR, (o * g).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "4", f"{HERE}/{k}.ogg"], check=True)
json.dump({"end": END, "cues": Q, "scale": SC, "sung": SUNG, "segments": [[n, round(float(a), 3), round(float(b), 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in ROWS: print(f"{r[0]:34s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]:.1f} dB")
print("scale", SC); print("sung", SUNG)
