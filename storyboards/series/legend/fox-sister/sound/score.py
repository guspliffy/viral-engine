#!/usr/bin/env python3
# The Fox Sister: THE SCORE, from notes. Recorded instruments only, all CC0: no synth, no hum drone, no choir pad.
#   strings, solo violin, flute, brass, drums: VSCO 2 CE (CC0) https://github.com/sgossner/VSCO-2-CE
#   gayageum-like pluck = Dan Tranh, bowed cymbal, bowed brake drum (the bowed metal): VCSL (CC0) https://github.com/sgossner/VCSL
#   get them: git clone --depth 1 <address> out/instruments/{vsco,vcsl} (a sparse checkout of the folders named in INST below will do); needs numpy, scipy
#   nice -n 19 python3 storyboards/series/legend/fox-sister/sound/score.py [out/instruments]
# -> sound/{orch,pluck,pulse,tune}.ogg + score.json. EVERY position comes from timing.json; then run ../fs-mix.mjs.
# MOTHER'S TUNE (our own, 3/4, 63 bpm, on A: A C D E G): A . C | D - - | E D C | A - - | G A C | D - C | A - - . Sung by a real voice (three hummed notes, fx/hum-*, CC0), bent from note to note.
#   13: Mother, from hum13, cut in the middle of a note at stop14 | 19: the girl: the same voice a fifth higher, quicker, slightly off the beat. Nowhere else.
# After 15 nothing resolves; 22 has only two thin wrong strings after "nothing"; from 23 on there is no music at all.
import importlib.util, json, os, subprocess, sys, warnings
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt
warnings.filterwarnings("ignore")
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END, BLACK = TJ["end"], TJ["black"]; Q = TJ["cues"]; LN = TJ["lines"]
S = lambda n, s=0.0: SH[n]["t0"] + s
E = lambda n, s=0.0: SH[n]["t1"] + s
def FR(n, k, s=0.0): return next(f[1] for f in SH[n]["framings"] if f[0] == k) + s
V0 = lambda i: LN[i]["voiced"][0][0]
VE = lambda i: LN[i]["voEnd"]
INS = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else ROOT + "/out/instruments"
hc.INST.update({
    "vas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vns": ("Strings/Violin Section/susVib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "vno": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)", "p", "f", 0), "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12),
    "tbn": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "horn": ("Brass/F Horn/sus", r"_sus_([A-G]#?\d)_(v\d)", "v1", "v2", 12)})
hc.PLUCK |= {"cbp"}
hc.INST = {k: hc.INST[k] for k in "lut vln vla vc cb vcs cbs vas vns vno cbp spc tbn horn".split()}
bank = hc.Bank(INS + "/vsco")
OFF = dict([("B1", .04), ("B2", .27), ("B3", -.05), ("B4", -.1), ("C#2", .3), ("C#3", .55), ("C#4", -.04), ("D#2", .3), ("D#3", .12), ("D#4", .02), ("F#2", .2), ("F#3", -.07), ("F#4", -.08), ("G#2", .24), ("G#3", -.04), ("G#4", -.02)])
bank.notes["lut"] = [(m + OFF.get(os.path.basename(p).split("_")[0], 0), v, p) for m, v, p in bank.notes["lut"]]   # the Dan Tranh's strings are up to .6 of a semitone off their names (measured in oiwa/sound/score.py)
VI = hc.V2 + "Idiophones/Struck Idiophones/"; BOWC, BOWI = VI + "Suspended Cymbal 1/susCymb1_bow_%d.wav", VI + "Brake Drum/BrakeDrum%d_Bowed_rr%d_Mid.wav"

seed = [29]
def rnd(): seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
N = int(round(END * SR)); STEMS = {k: np.zeros((N, 2)) for k in ("orch", "pluck", "pulse", "tune")}; ROWS = []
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

# ---- the gayageum-like pluck: a Dan Tranh string (and a double bass pizz under it), the pitch a curve, so that the bend comes when the note already stands
def sample(inst, m, q):
    z = [z for z in bank.notes[inst] if z[1] == q] or bank.notes[inst]; k = min(z, key=lambda z: abs(z[0] - m)); r, a = bank.load(k[2], False); return r, a.mean(1)[int(.006 * r):], k[0]
def pluck(n, dur, bend=0., b0=.4, b1=1.0, body=0., q="ff"):
    N_ = int(dur * SR); u = np.arange(N_) / SR; c = bend * .5 * (1 - np.cos(np.pi * np.clip((u - b0) / max(.01, b1 - b0), 0, 1))); m = midi(n) if isinstance(n, str) else n; x = np.zeros(N_)
    for inst, mm, g, qq in (("lut", m, 1., q), ("lut", m - 12, .45, q), ("cbp", m - 24, body, "v3")):
        if not g: continue
        r, a, k0 = sample(inst, mm, qq); pos = np.cumsum(2 ** ((mm + c - k0) / 12) * r / SR); L = len(a) - 2; ok = pos < L; i = np.minimum(pos.astype(int), L); f = pos - i; x += g * (a[i] * (1 - f) + a[i + 1] * f) * ok
    a, z = int(.0012 * SR), min(N_, int(min(.6, dur / 3) * SR)); x[:a] *= np.linspace(0, 1, a); x[-z:] *= np.linspace(1, 0, z) ** 2
    d = int(.012 * SR); y = np.zeros_like(x); y[d:] = x[:-d]; return np.stack([x + .12 * y, x + .2 * y], 1)
def KP(name, t, x, db, stem="pluck"): lay(stem, t, lvl(x, db)); ROWS.append((name, t, t + len(x) / SR, db))

# ---- THE TUNE, sung
TUNE = [("A3", 2), ("C4", 1), ("D4", 3), ("E4", 1), ("D4", 1), ("C4", 1), ("A3", 3), ("G3", 1), ("A3", 1), ("C4", 1), ("D4", 2), ("C4", 1), ("A3", 3)]
FXI = json.load(open(HERE + "/fx.json")); VOX = []
for n in ("hum-a", "hum-c", "hum-d"): VOX.append((SR, np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{HERE}/fx/{n}.ogg", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float), FXI[n]["midi"]))
SUNG = {}
def sing(name, t0, stop, bpm, db, up=0, off=0., breath=.13, damp=.012, porta=.2, final=False):
    """up = semitones higher; off = how far the notes stray from the beat; a phrase ends after every long note: she takes a breath. The cut (stop) must fall INSIDE a note: if it doesn't, the tempo gives way a little"""
    for f in (1, .97, 1.03, .94, 1.06, .9, 1.1):
        q, t, ns = 60 / (bpm * f), 0., []
        for n, d in TUNE:
            ns.append((midi(n) + up, t + (off * rnd() if ns else 0), d * q - (breath if d == 3 else 0))); t += d * q
        cut = stop - t0; k = next((i for i, (_, a, d) in enumerate(ns) if a <= cut < a + d + .2), None)
        if final or (k is not None and ns[k][1] + .4 < cut < ns[k][1] + ns[k][2] - .15): break
    if off:                                                          # quick and cheerful: each note joins the next one again
        ns = [(m, a, (ns[i + 1][1] - a if i + 1 < len(ns) and TUNE[i][1] < 3 else d)) for i, (m, a, d) in enumerate(ns)]
    ns = [(m, a, min(d, cut - a)) for m, a, d in ns if a < cut - (.3 if final else .02)]
    if final: ns[-1] = (ns[-1][0], ns[-1][1], min(ns[-1][2], cut - ns[-1][1]))
    def pick(m): r, x, k0 = min(VOX, key=lambda v: abs(v[2] + up - m)); return r, x, k0, .25
    x = slide(ns, pick, cut + .02, porta=porta, dip=.3, att=.07); n = int(cut * SR); x = x[:n]; k = int(damp * SR); x = x + 1.5 * sosfiltfilt(butter(1, [520, 5000], "band", fs=SR, output="sos"), x)      # close to the ear: more of the nose and the breath, or a phone plays only a whistle
    x[-k:] *= np.linspace(1, 0, k)
    lay("tune", t0, lvl(st(x, .009, .1), db)); ROWS.append((name, t0, stop, db)); SUNG[name] = [[round(t0 + a, 3), round(t0 + a + d, 3), round(m, 2)] for m, a, d in ns]

# ==== 1: ONE long low bowed slide that grows; loud from the first moment.  2: a string slides up, a little too sweet, and stops on her smile
a, z = 0., S(2); s = Seg("1 the long low slide", 0, -13, z, damp=.02, pres=2.)
s.note("vcs", "D2", 0, z, g=.6, swell=(.55, 1.4), glide=3, att=.004, rel=.02, loud=True, pan=-.15); s.note("cbs", "D2", 0, z, g=.6, swell=(.55, 1.4), glide=3, att=.004, rel=.02, loud=True, pan=.1); s.note("vc", "D2", 0, z, g=.35, swell=(.3, 1.5), glide=3.3, att=.004, rel=.02, loud=True, pan=.3); s.note("vas", "A3", 0, z, g=.2, swell=(.2, 1.4), glide=1, att=.004, rel=.02, loud=True, pan=-.4); s.end()
a, z = S(2), max(S(2) + 1.2, VE("L02") + .1); d = z - a; s = Seg("2 a little too sweet", a, -19, z, damp=.02, pres=.3)
s.add(a, st(slide([(69, 0, .32 * d), (72, .32 * d, .22 * d), (76, .54 * d, .2 * d), (81.25, .74 * d, .26 * d)], pick_vno("f"), d + .02, porta=min(.35, .2 * d), vib=.28, dip=.1)), 1.); s.note("vas", "E4", a, d, g=.3, swell=(.4, 1), glide=1, att=.2, rel=.02, pan=-.4); s.end()
# ==== 3: under the bell a low string that waits; close3: four plucks, each one tone lower
a, z = S(3), Q["gulp3"] - .1; s = Seg("3 low, waiting", a, -24, z, damp=.25, pres=1.8); bows(s, "cbs", "E2", a, z, step=1.3, g=.5); bows(s, "vcs", "F2", a + 1.2, z, step=1.5, g=.3, lo=.2); s.end()
def fingers(name, ts, top, db):
    for k, t in enumerate(ts): KP(f"{name} finger {k + 1}", t + (.001 if k < 3 else -.007), pluck(midi(top) - 2 * k, 1.0 if k == 3 else .5, bend=-.5 if k == 3 else 0, b0=.15, b1=.7, body=.35), db + (1.5 if k == 3 else 0))
fingers("3", Q["close3"], "A4", -17)
# ==== 4: the low strings begin to walk.  ears4: one tiny high pluck
def walk(name, a, z, step, ns, db, damp=.1, rise=0., g=.55, bass=True):
    s = Seg(name, a, db, z, damp=damp, pres=1.7); t, k, n = a, 0, max(1, int((z - a) / step))
    while t < z - .15:
        m = ns[k % len(ns)]; v = g * (1 + rise * k / n); s.note("vcs", m, t, min(step * 1.05, z - t), g=v, swell=(1.05, .6), att=.05, rel=.12, loud=True, pan=-.1); bass and s.note("cbp", midi(m) - (0 if midi(m) < 43 else 12), t, min(step, .9), g=.5 * v, att=.001, rel=.2, loud=True); t += step; k += 1
    s.end()
walk("4 low strings walk", S(4, .15), E(4), .62, ("A2", "B2", "C3", "A2", "F2", "E2", "G2", "G#2"), -19, rise=.5)
KP("4 ears", Q["ears4"], pluck("E5", .6, q="mf"), -23)
# ==== 5: under her crying nearly nothing; from B on the drum, 104, dragging; strings climb over it; two bodies fall
a, z = S(5), FR(5, "B"); s = Seg("5 under her crying", a, -25, z, damp=.05, pres=1.); bows(s, "vas", "A3", a, z, g=.4); bows(s, "vas", "A#3", a + .3, z, g=.25, lo=.2); s.end()
def pulse(name, a, b, bpm, db, heavy=0., n="E2", soft=False):
    s = Seg(name, a - .01, db, b, damp=.02, stem="pulse", pres=1.4); t = a; q = 60 / bpm; k = 0
    while t < b - .12:
        s.drum(hc.BD % ("f_1" if heavy > .5 else "mp_1"), t - .008, .6, dur=.9, fade=.3); s.drum(hc.GIANT % "ff_1", t - .008, .08 + .35 * heavy, dur=.5, rate=.8, fade=.2); s.note("cbp", n, t, min(q, .8), g=.6, att=.001, rel=.2, loud=heavy > .3)
        if not soft and t + .5 * q < b - .08 and (k % 2 or heavy > .7): s.drum(hc.BD % "mp_1", t + .5 * q, .3 + .15 * heavy, dur=.5, fade=.2)
        t += q; k += 1
    s.end()
a, z = FR(5, "B"), S(6); q = 60 / 104; pulse("5 drum 104", a, z, 104, -14, heavy=.9, n="A1")
s = Seg("5 low bows hammer", a - .01, -16, z, damp=.02, pres=1.5); t = a; k = 0; n = max(1, int((z - a) / (q / 2)))
while t < z - .1: s.note("spc", ("A2", "A2", "C3", "A2", "A2", "D#3", "D3", "C3")[k % 8], t, .32, g=(.95 if k % 4 == 0 else .6) * (.7 + .5 * k / n), loud=True, att=.002, pan=-.15); t += q / 2; k += 1
s.end()
d = z - a; s = Seg("5 the strings climb", a, -16, z, damp=.02, pres=.4); s.note("vln", "A3", a, d, g=.5, swell=(.12, 1.3), glide=11, att=.3, rel=.02, loud=True, pan=.3); s.note("vla", "E3", a, d, g=.5, swell=(.12, 1.3), glide=10, att=.3, rel=.02, loud=True, pan=-.3); s.note("horn", "A2", a + .4 * d, .6 * d, g=.5, swell=(.1, 1.2), att=.4, rel=.02, pan=.1); s.end()
for k, t in enumerate((Q["shove5"], Q["fall5"])): s = Seg(f"5 body {k + 1}", t - .02, -11 + k, min(t + 1.0, S(6)), damp=.15, stem="pulse"); s.drum(hc.BD % "fff_1", t - .02, .9, dur=1.); s.drum(hc.GIANT % "ff_1", t - .02, .5, dur=.8, rate=.8); s.end()
# ==== 6: silence, and one mocking little figure.  The second blow of the gate has a drum in it
t = Q["wave6"]; q = min(.17, (Q["gate6"][0] - .35 - t) / 6)
for k, (n, u) in enumerate((("D5", 0), ("C5", 1), ("D5", 2), ("A4", 3), ("D#5", 5))): KP(f"6 mocking {k + 1}", t + u * q, pluck(n, .9 if k == 4 else .32, bend=.6 if k == 4 else 0, b0=.08, b1=.3, q="ff"), -22 + (k == 4))
t = Q["gate6"][1]; s = Seg("6 the gate shuts", t - .012, -8, t + 1.3, damp=.7, stem="pulse"); s.drum(hc.BD % "fff_1", t - .012, 1., dur=1.3); s.drum(hc.GIANT % "ff_1", t - .012, .7, dur=1.2, rate=.75); s.end()
# ==== 7: the shadow stands up: low strings slide upwards without a stop; it bends: down again, deeper. Everything dies at stop8
a, z = S(7, .3), Q["rise7"][0]; s = Seg("7 night, one low bow", a, -26, z + .3, damp=.3, pres=1.6); s.note("cbs", "E2", a, z + .3 - a, g=.5, swell=(.3, 1), att=.4, rel=.2); s.end()
a, z, b = Q["rise7"][0], Q["bend7"], Q["stop8"]; d = z - a; s = Seg("7 it stands up", a, -14, z + .05, damp=.05, pres=1.8)
for inst, n, gl, g, p in (("vcs", "E2", 9, .6, -.2), ("cbs", "E2", 5, .5, .15), ("vc", "F2", 10, .45, .3), ("vla", "C3", 12, .25, -.4)): s.note(inst, n, a, d + .05, g=g, swell=(.1, 1.4), glide=gl, att=.25, rel=.05, loud=True, pan=p)
s.drum(BOWI % (2, 1), a + .4 * d, .25, dur=.6 * d, swell=(.05, 1.2), fade=.05, pan=.4); s.end()
s = Seg("7 it bends over her", z, -13, b, damp=.006, pres=2.)
for inst, n, gl, g, p in (("vcs", "A2", -8, .7, -.2), ("cbs", "E2", -4, .7, .15), ("vc", "D#3", -9, .5, .3)): s.note(inst, n, z, b - z, g=g, swell=(.9, 1.3), glide=gl, att=.02, rel=.004, loud=True, pan=p)
s.end()
# ==== 8: nothing.  9: only the recording of the thunder; then low bows shiver, and ONE warm cello note
a, z = Q["run9"], Q["stroke9"] - .25; s = Seg("9 low shiver", a, -23, z, damp=.5, pres=1.4); s.note("vc", "E2", a, z - a, g=.5, swell=(1.1, .3), att=.1, rel=.4); s.note("cb", "F2", a, z - a, g=.4, swell=(1, .2), att=.1, rel=.4); s.end()
a, z = Q["stroke9"], E(9, .15); s = Seg("9 ONE WARM NOTE", a - .03, -15, z, damp=.3, pres=1.1); s.note("vcs", "A2", a - .03, z - a, g=.6, swell=(.6, 1.1), att=.12, rel=.3); s.note("vcs", "E3", a - .03, z - a, g=.35, swell=(.4, 1.1), att=.25, rel=.3, pan=.2); s.end()
# ==== 10: a string holds its breath
a, z = S(10, .15), E(10); s = Seg("10 a string holds its breath", a, -25, z, damp=.03, pres=.4); s.note("vns", "E5", a, z - a, g=.4, swell=(.35, 1), att=.35, rel=.02, pan=-.2); s.note("vns", "F5", a + .5 * (z - a), .5 * (z - a), g=.3, swell=(.2, 1.1), att=.5, rel=.02, pan=.25); s.end()
# ==== 11: much too tight; the cello, really sad (her tune, come down); at sees11 it bends out of tune and STAYS there
a, z = S(11, .1), Q["tears11"]; s = Seg("11 held too tight", a, -21, z + .3, damp=.3, pres=1.); s.note("vas", "A3", a, z + .3 - a, g=.4, swell=(.3, 1), att=.4, rel=.3, pan=-.2); s.note("vcs", "D3", Q["hug11"], z + .3 - Q["hug11"], g=.45, swell=(.6, 1), att=.12, rel=.3); s.end()
a, b, z = Q["tears11"], Q["sees11"], E(11); d = (b - a) / 6; ns = [("E4", 0, 1.3), ("D4", 1.3, .7), ("C4", 2, 1.), ("A3", 3, 1.4), ("G3", 4.4, .6), ("A3", 5, 1.)]
s = Seg("11 THE CELLO, his tears", a - .02, -14, z + .04, damp=.05, pres=1.3); L = z + .04 - a
line = [(midi(n), u * d, k * d) for n, u, k in ns] + [(midi("A3") - .55, b - a, .3 * (z - b) + .1), (midi("A3") - .8, b - a + .3 * (z - b) + .1, z - b)]
s.add(a, st(slide(line, pick_vno("v1", "vcs"), L, porta=.22, vib=.12, dip=.22)), 1.); s.note("vcs", "D3", a, 3 * d, g=.05, swell=(.7, 1), att=.2, rel=.2, pan=.3); s.note("vcs", "F2", a + 3 * d, 3 * d, g=.05, swell=(.8, 1), att=.2, rel=.2, pan=.3); s.note("vas", "A3", b, z - b, g=.035, swell=(.3, 1.2), att=.3, rel=.02, pan=-.4); s.end()
# ==== 12: empty ropes: a little bowed metal; the growl stands alone; from turn12 the low strings walk to the house
a, z = S(12, .15), Q["growl12"] - .1; s = Seg("12 nine shadows grow", a, -22, z, damp=.12, pres=1.); s.drum(BOWC % 7, a, .4, dur=z - a, rate=.8, swell=(.15, 1.1), fade=.1, pan=-.3)
for inst, n, gl, g, p in (("vcs", "E2", 1, .5, -.2), ("cbs", "E2", 0, .4, .1), ("vla", "A#2", 3, .3, .3)): s.note(inst, n, a, z - a, g=g, swell=(.12, 1.2), glide=gl, att=.5, rel=.1, pan=p)
s.end()
a, z = Q["turn12"][0] + .02, E(12); walk("12 it walks to the house", a, z, max(.26, (z - a) / 4), ("E2", "F2", "G2", "G#2", "A2", "A#2"), -14, damp=.02, rise=1.4)      # no last chord: it is cut on its way up, and the next picture is Mother
s = Seg("12 next: Mother", a, -20, z, damp=.02, pres=.3); s.note("vla", "D#4", a, z - a, g=.45, swell=(.15, 1.4), glide=1, att=.25, rel=.01, loud=True, pan=-.3); s.note("vln", "E4", a, z - a, g=.45, swell=(.15, 1.4), glide=2, att=.25, rel=.01, loud=True, pan=.3); s.end()
# ==== 13: MOTHER HUMS. Nothing else.  14: cut off in the middle of a note
sing("13 MOTHER", Q["hum13"][0] + .12, Q["stop14"], 63, -20)
fingers("14", Q["close14"], "D4", -18)
# ==== 15: pulse 92; the strings press; it STOPS half a second before "And they're alive": one long quiet string stays
a, h, z = S(15), V0("L29") - .5, E(15); pulse("15 pulse 92", Q["grab15"], h, 92, -17, heavy=.3, n="E2")
s = Seg("15 the quarrel presses", a, -19, h, damp=.02, pres=1.5); s.note("vc", "E2", a, h - a, g=.5, swell=(.25, 1.2), att=.3, rel=.01, pan=-.2); s.note("vla", "B3", Q["push15"] - 1.5, h - Q["push15"] + 1.5, g=.4, swell=(.1, 1.3), glide=1, att=.4, rel=.01, pan=.3); s.note("tbn", "E2", Q["push15"] - .015, h - Q["push15"], g=.45, swell=(.5, 1.2), att=.03, rel=.01, loud=True, pan=.1); s.end()
s = Seg("15 ONE STRING STAYS", h - .6, -22, z + .15, damp=.3, pres=.5); s.note("vno", "E4", h - .6, z + .15 - h + .6, g=.5, swell=(.55, .9), att=.35, rel=.3); s.end()
# ==== 16: the solo string: her tune, turned to snow. It ends on the wrong note
a, z = S(16, .2), E(16, .1); d = (z - a) / 9.5; ns = [("A4", 0, 1.6), ("C5", 1.6, .9), ("D5", 2.5, 1.8), ("C5", 4.5, .7), ("A4", 5.2, .8), ("G4", 6, 1.3), ("A4", 7.3, .5), ("D#4", 7.8, 1.7)]
s = Seg("16 the solo string", a, -16, z, damp=.12, pres=.3); s.add(a, st(slide([(midi(n), u * d, k * d) for n, u, k in ns], pick_vno("p"), z - a, porta=.3, vib=.16, dip=.3))); s.note("vcs", "A2", a + .5, z - a - .5, g=.04, swell=(.5, 1), att=.6, rel=.1, pan=.2); s.note("vcs", "F2", a + 5 * d, 4.4 * d, g=.05, swell=(.4, 1.1), att=.4, rel=.1, pan=-.2); s.end()
# ==== 17: pulse 100, low tension; it breaks off, and there is ONE heartbeat under a hand (the mix)
a, z = S(17), Q["hand17"] - .12; pulse("17 pulse 100", a + .02, z, 100, -18, heavy=.35, n="E2")
s = Seg("17 low tension", a, -19, z, damp=.02, pres=1.6); s.note("vc", "E2", a, z - a, g=.5, swell=(.4, 1.2), att=.1, rel=.01, pan=-.2); s.note("vc", "F2", a + .3 * (z - a), .7 * (z - a), g=.4, swell=(.2, 1.2), att=.4, rel=.01, pan=.2); s.note("vns", "B4", a + .5 * (z - a), .5 * (z - a), g=.3, swell=(.1, 1.2), glide=1, att=.4, rel=.01); s.end()
a, z = Q["hand17"] + .4, E(17); s = Seg("17 thin", a, -27, z + .3, damp=.3, pres=.4); s.note("vns", "C5", a, z + .3 - a, g=.4, swell=(.3, 1), att=.4, rel=.3); s.end()
# ==== 18: everything thins; ears18: a scratch each; under "I prayed for her" one deep string
a, z = S(18, .3), V0("L19") - .1; s = Seg("18 thinner and thinner", a, -26, z, damp=.3, pres=.3); s.note("vno", "C6", a, z - a, g=.4, swell=(1, .3), glide=-.8, att=.4, rel=.3); s.note("vno", "B5", a + .4, z - a - .4, g=.25, swell=(.8, .3), att=.4, rel=.3, pan=.3); s.end()
for k, u in enumerate((0, .24)): t = Q["ears18"] + u; s = Seg(f"18 ear {k + 1}", t - .005, -27 + k, t + .2, damp=.05); s.note("vno", ("E6", "G6")[k], t, .19, g=.6, swell=(1.3, .5), glide=2.5, att=.003, rel=.04, loud=True, pan=(-.25, .25)[k]); s.drum(hc.CYM % "FX_scrape_2", t, .25, dur=.12, rate=1.6, fade=.05); s.end()
a, z = V0("L19") - .15, E(18); s = Seg("18 one deep string", a, -20, z, damp=.35, pres=2.); s.note("cbs", "D2", a, z - a, g=.6, swell=(.5, 1), att=.2, rel=.3, loud=True); s.note("vcs", "D2", a, z - a, g=.35, swell=(.3, 1), att=.4, rel=.3); s.end()
# ==== 19: THE GIRL HUMS THE SAME TUNE. Nothing under it
sing("19 THE GIRL", S(19, .1), E(19, -.04), 94, -20, up=7, off=.035, porta=.13, damp=.06, final=True)
# ==== 20: strings climb beside the rope, louder and louder; cut hard
a, z = max(S(20, .4), Q["skip20"][0] - .7), S(21); d = z - a; s = Seg("20 the climb", a, -11, z, damp=.004, pres=.7); t = a
pitch = lambda t: 52 + 26 * ((t - a) / d) ** 1.2
while t < z - .06:
    L = min(.9, z - t); u = (t - a) / d
    for inst, off, g, p in (("vla", 0, .5, -.3), ("vln", 12, .1 + .4 * u, .3), ("vc", -12, .5, 0)): s.note(inst, pitch(t) + off, t, L + .12, g=g * (.12 + 1. * u ** 1.4), swell=(.8, 1.08), glide=pitch(min(z, t + L + .12)) - pitch(t), att=.12, rel=.12 if t + L < z - .1 else .004, loud=u > .4, pan=p)
    t += .75
s.end()
s = Seg("20 beside the rope", Q["skip20"][0] - .01, -13, z, damp=.004, stem="pulse", pres=1.4)
for k, t in enumerate(Q["skip20"]):
    v = (k + 1) / len(Q["skip20"]); s.note("spc", ("E2", "F2")[k % 2], t, .3, g=.3 + .6 * v, loud=True, att=.002); s.drum(hc.BD % "f_1", t - .008, .1 + .6 * v, dur=.4, fade=.2)
s.end()
# ==== 21: picture 1 again: the same low slide, but far down and falling; it is gone when his heart is alone (22)
a, z = S(21, .1), Q["tails21"][1]; s = Seg("21 the low slide, falling", a, -24, z, damp=.5, pres=1.8); s.note("vcs", "F2", a, z - a, g=.5, swell=(.5, 1), glide=-3, att=.3, rel=.4); s.note("cbs", "F2", a, z - a, g=.5, swell=(.4, 1), glide=-3, att=.4, rel=.4); s.end()
s = Seg("21 the tails open", Q["tails21"][0], -27, z, damp=.4); s.drum(BOWC % 13, Q["tails21"][0], .4, dur=z - Q["tails21"][0], rate=.7, swell=(.1, 1.1), fade=.4, pan=.3); s.end()
# ==== 22: only the heart. In the hold after "nothing" something small and wrong: two thin strings a quarter tone apart, hardly there, that draw closer; dead at the thunder.  23 to 26: no music
a, z = VE("L24") + .1, Q["thunder23"]; s = Seg("22 small and wrong", a, -33, z, damp=.004, pres=.3); s.note("vno", 88., a, z - a, g=.4, swell=(.2, 1.2), glide=.35, att=.5, rel=.004, pan=-.35); s.note("vno", 88.9, a, z - a, g=.35, swell=(.15, 1.2), glide=-.3, att=.7, rel=.004, pan=.35); s.end()

SC = {}; TMP = f"{ROOT}/out/legend-fs/a1"; os.makedirs(TMP, exist_ok=True)
for k, o in STEMS.items():
    g = min(1.0, .89 / (np.abs(o).max() + 1e-9)); SC[k] = round(float(g), 4); tmp = f"{TMP}/{k}.wav"; wavfile.write(tmp, SR, (o * g).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "4", f"{HERE}/{k}.ogg"], check=True)
json.dump({"end": END, "cues": Q, "scale": SC, "sung": SUNG, "segments": [[n, round(float(a), 3), round(float(b), 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in ROWS: print(f"{r[0]:34s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]:.1f} dB")
print("scale", SC); print("sung", SUNG)
