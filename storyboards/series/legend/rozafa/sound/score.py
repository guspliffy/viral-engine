#!/usr/bin/env python3
# Rozafa: THE SCORE, from notes. Recorded instruments only, all CC0: no synth, no hum drone, no choir pad.
#   strings, solo violin, brass, drums: VSCO 2 CE (CC0) https://github.com/sgossner/VSCO-2-CE
#   the plucked long-neck lute (nearest to a ciftelia: a strumstick, three strings on a long fretted neck, played with the finger), bowed cymbal, bowed brake drum (the bowed metal): VCSL (CC0) https://github.com/sgossner/VCSL
#   get them: git clone --depth 1 <address> out/instruments/{vsco,vcsl} (a sparse checkout of the folders named in INST below will do); needs numpy, scipy
#   nice -n 19 python3 storyboards/series/legend/rozafa/sound/score.py [out/instruments]
# -> sound/{orch,pluck,pulse,tune}.ogg + score.json. EVERY position comes from timing.json; then run ../rz-mix.mjs.
# THE LULLABY (our own, 7/8 = 3+2+2, on G: G A-flat B C D E-flat, 4 bars, narrow, ends open on the second, A-flat): lute = melody + the open G string under each group; fiddle = the solo violin with its vibrato taken out, an octave higher, thin.
#   7: lute alone, whole bars, until the shot ends | 24 A: lute + fiddle, quick and sunny, cut off by the scream | 26: fiddle + lute, it STOPS in the middle of the last bar at shout26 | 27: one lute note, the G it never reached. Nowhere else: in 31 to 36 it is missing.
#   Its tempo follows the picture (a quaver of about .3 s in 7; in 26 so that shout26 falls into the last bar): written into score.json, "sung".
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
hc.INST = {k: hc.INST[k] for k in "lut ban vln vla vc cb vcs cbs vas vns vns_s vno cbp spc tbn horn tuba".split()}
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
def front(x):                                                     # where a plucked string is heard to begin: its first steep rise
    y = sosfiltfilt(butter(2, 200, "high", fs=SR, output="sos"), x[:int(.12 * SR)].mean(1)); e = np.sqrt(np.convolve(y * y, np.ones(132) / 132, "full")[131:]); g = e[176:4000] - e[:3824]; k = int(np.argmax(g > .5 * g.max())); return (k + int(np.argmax(g[k:k + 176])) + 176) / SR
def KP(name, t, x, db, stem="pluck"): t -= front(x); lay(stem, t, lvl(x, db)); ROWS.append((name, t, t + len(x) / SR, db))
def thin(m, sec, dip=.12, q="p", porta=.1): return st(slide([(m, 0, sec)], pick_fid(q), sec, porta=porta, dip=dip, att=.05), .007, .08)

# ---- the one-stringed fiddle: the solo violin, its vibrato measured (the fundamental's own frequency) and played out of it
FID = {}
def straight(p, k0):
    if p not in FID:
        r, a = bank.load(p, True); x = a.mean(1)[:int(9 * r)]; f = 440 * 2 ** ((k0 - 69) / 12); z = hilbert(sosfiltfilt(butter(2, [f * .84, f * 1.19], "band", fs=r, output="sos"), x)); w = np.diff(np.unwrap(np.angle(z))) * r / (2 * np.pi); n = int(.012 * r)
        w = np.convolve(np.pad(np.clip(w, f * .93, f * 1.07), n, "edge"), np.ones(2 * n + 1) / (2 * n + 1), "valid"); pos = np.cumsum(f / w); pos = pos[pos < len(x) - 2]; i = pos.astype(int); y = x[i] * (1 - pos + i) + x[i + 1] * (pos - i)
        FID[p] = (r, y / np.sqrt((y[int(.3 * r):int(3 * r)] ** 2).mean()) * .08)
    return FID[p]
def pick_fid(q="p"):
    def f(m): z = [z for z in bank.notes["vno"] if z[1] == q]; b = min(z, key=lambda z: abs(z[0] - m)); r, y = straight(b[2], b[0]); return r, y, b[0], .05
    return f

# ---- the lullaby: (bar, [(note, quavers)]); every bar 7 quavers, 3+2+2
BARS = [[("B3", 2), ("C4", 1), ("D4", 2), ("C4", 1), ("B3", 1)], [("G#3", 2), ("B3", 1), ("C4", 1), ("B3", 1), ("G3", 2)], [("B3", 2), ("C4", 1), ("D4", 1), ("D#4", 1), ("D4", 1), ("C4", 1)], [("B3", 2), ("C4", 1), ("B3", 2), ("G#3", 2)]]
SUNG = {}
def lute(n, sec, q="vl2", bite=1.):
    m = midi(n) if isinstance(n, str) else n; r, a, k0 = sample("ban", m, q); N_ = int(sec * SR); pos = np.arange(N_) * 2 ** ((m - k0) / 12) * r / SR; L = len(a) - 2; i = np.minimum(pos.astype(int), L); x = (a[i] * (1 - pos + i) + a[i + 1] * (pos - i)) * (pos < L)
    z = min(N_, int(min(.5, sec / 3) * SR)); x[-z:] *= np.linspace(1, 0, z) ** 2; x = x + bite * .35 * sosfiltfilt(butter(1, [1400, 5200], "band", fs=SR, output="sos"), x); d = int(.009 * SR); y = np.zeros_like(x); y[d:] = x[:-d]; return np.stack([x + .1 * y, x + .22 * y], 1)
def lullaby(name, t0, stop, q, db, first=0, fiddle=False, damp=.4, up=0, pluckloud="vl2"):
    """first = the quaver of the 28 it begins with; everything ends at stop (damp = fade before it)"""
    sec = stop - t0; x = np.zeros((int((sec + 1) * SR), 2)); ns, u = [], 0
    for b in BARS:
        for j, (n, d) in enumerate(b): (u >= first) and ns.append((midi(n) + up, (u - first) * q, d * q, u % 7)); u += d
    ns = [n for n in ns if n[1] < sec - .04]; k = 0
    def put(t, y, g):
        i = int(max(0, t) * SR); m = min(len(y), len(x) - i); x[i:i + m] += g * y[:m]
    for m, t, d, w in ns:
        put(t + (.004 * rnd() if t else 0), lute(m, min(2.2, d + 1.1), pluckloud), 1. if w == 0 else .8)
        if w in (0, 3, 5): put(t + .012, lute("G3" if m > 55 + up else "D4", 1.3, "vl1", .4), .34)       # the open string under each group: 3+2+2
        if d >= 1.9 * q and not fiddle: put(t + d - .5 * q, lute(m, .7, "vl1", .5), .3)                    # a soft second stroke on the long notes
    if fiddle:                                                      # one bow over each group, a short upper note before the long ones
        fs = []
        for m, t, d, w in ns:
            if d >= 1.9 * q and t > .02: fs += [(m + 13 if m % 12 in (7, 11) else m + 14, t, min(.055, .2 * d)), (m + 12, t + min(.055, .2 * d), d - min(.055, .2 * d))]
            else: fs.append((m + 12, t, d))
        fs[-1] = (fs[-1][0], fs[-1][1], sec - fs[-1][1] + .02); y = slide(fs, pick_fid("p"), sec + .02, porta=.05, dip=.18, att=.05); y = y + .7 * sosfiltfilt(butter(1, [900, 3200], "band", fs=SR, output="sos"), y); y = st(y, .008, .1)
        x[:len(y)] += y * (1.05 * np.sqrt((x[:int(sec * SR)] ** 2).mean()) / np.sqrt((y ** 2).mean() + 1e-12))
    x = x[:int(sec * SR)]; k = int(damp * SR); x[-k:] *= np.linspace(1, 0, k)[:, None]
    lay("tune", t0, lvl(x, db)); ROWS.append((name, t0, stop, db)); SUNG[name] = dict(quaver=round(q, 4), first=first, notes=[[round(t0 + a, 3), round(min(stop, t0 + a + d), 3), m] for m, a, d, _ in ns])

def hitone(name, t, end, db, low, brass, cluster, big=1.):
    """a blow that ends hard: big drum, low brass, low strings"""
    s = Seg(name, t - .012, db, end, damp=.03, stem="pulse", pres=1.2, dense=1.6); s.drum(hc.BD % "fff_1", t - .012, 1. * big, dur=1.4, fade=.2); s.drum(hc.GIANT % "ff_1", t - .012, .8 * big, dur=1.3, rate=.75, fade=.2); s.drum(hc.TIMP % (2, "v4"), t - .008, .55 * big, dur=1.4, fade=.2); L = end - t + .01
    for n in low: s.note("cbs", n, t - .012, L, g=.8, swell=(1.4, .5), att=.003, rel=.02, loud=True, pan=.1); s.note("spc", midi(n) + 12, t - .012, .5, g=.9, att=.001, loud=True)
    for k, n in enumerate(brass): s.note("tuba" if midi(n) < 38 else "tbn", n, t - .012, L, g=.75, swell=(1.5, .55), att=.004, rel=.02, loud=True, pan=(-.25, .2, .35)[k % 3])
    for k, n in enumerate(cluster): s.note("vla" if midi(n) > 50 else "vc", n, t - .012, L, g=.55, swell=(1.4, .5), att=.003, rel=.02, loud=True, pan=(-.4, .4, 0)[k % 3])
    s.end()
def shake(name, t, d, db):                                          # "no" with his head: three tiny low plucks, the same in 3 and in 34
    for k, n in enumerate(("E2", "D#2", "D2")): KP(f"{name} no {k + 1}", t + d * k, pluck(midi(n) + 12, .55, body=.7, q="mf"), db - k)

# ==== 1: LOUD from the first sample: low bows that scrape on two notes a half step apart, bowed metal over them.  2: it stops; one high string
a, z = 0., S(2); s = Seg("1 low bows, bowed metal", 0, -12, z, damp=.015, pres=2.2); u = 0.
for k, d in enumerate((.62, .5, .85, .55, .95, .7, 1.1, .8, .9)):
    if u >= z - .1: break
    L = min(d, z - u); s.note("vcs", "D2", u, L + .05, g=.75, swell=(1.25, .8), att=.003 if not k else .03, rel=.05, loud=True, pan=-.2, glide=.3); s.note("cbs", "D#2", u, L + .05, g=.7, swell=(1.2, .8), att=.003 if not k else .03, rel=.05, loud=True, pan=.15, glide=-.3); s.note("vc", "A2" if k % 2 else "G#2", u, L, g=.4, swell=(1.3, .5), att=.003, rel=.05, loud=True, pan=.35); u += L
for t, d, rt, g in ((0, .75, .72, .45), (.95, .5, .61, .3), (1.75, .9, .8, .35)):                                 # the metal: three single scrapes, never one long tone
    if t + d < z: s.drum(BOWI % (2, 1), t, g, dur=d, rate=rt, swell=(1.2, .3), fade=.3, pan=.3)
s.drum(BOWC % 13, 0, .22, dur=z, rate=.62, swell=(1., .8), fade=.02, pan=-.4); s.end()
a, z = S(2, .05), S(3); s = Seg("2 one high string", a, -30, z, damp=.02, pres=.2); s.add(a, thin(64, z - a), 1.); s.end()
# ==== 3: he shakes his head.  4: every step of the fingers = one step up; at sit4 nothing
shake("3", Q["no3"], .22, -31)
a, z = Q["tick4"][0], Q["sit4"]; s = Seg("4 a step with each finger", a - .02, -20, z, damp=.006, pres=.9); T = Q["tick4"] + [z]
for k, (t, v) in enumerate(zip(T, T[1:])):
    for inst, n, g, p in (("vla", 50 + k, .6, -.3), ("vc", 38 + k, .6, .2), ("vln", 63 + k, .1 + .05 * k, .35)): s.note(inst, n, t, v - t + .03, g=g * (.5 + .1 * k), swell=(1.1, .8 if k < len(T) - 2 else 1.4), att=.008, rel=.03 if k < len(T) - 2 else .004, loud=True, pan=p)
    s.note("spc", 38 + k, t, .3, g=.5 + .05 * k, att=.001, loud=True)
s.end()
# ==== 5: nothing; then the hand closes: one low bow that tightens and breaks off just before the blow.  6: HIT ONE
a, z = Q["up5"] + .35, Q["snap6"] - .07; s = Seg("5 it closes", a, -20, z, damp=.004, pres=1.7); s.note("vcs", "D2", a, z - a, g=.6, swell=(.08, 1.4), glide=2, att=.2, rel=.004, loud=True, pan=-.1); s.note("vc", "D#2", a, z - a, g=.5, swell=(.06, 1.4), glide=3, att=.2, rel=.004, loud=True, pan=.2); s.end()
hitone("6 HIT ONE", Q["snap6"], min(Q["snap6"] + .95, S(7)), -7, ("D1", "D2"), ("D1", "G#2", "D2"), ("D#3", "D3"))
# ==== 7: THE LULLABY, lute alone: as many whole bars as the shot holds.  8: the lute rests; soft low strings; on "never tell her" the held note turns sour
a, z = S(7, .3), S(8, .12); nb = max(2, min(3, round((z - a) / (7 * .3)))); lullaby("7 THE LULLABY, lute alone", a, z, (z - a) / (7 * nb), -20, damp=.35)
a, b, z = S(8, .1), Q["thumb8"], S(9, .1); s = Seg("8 soft, then sour", a, -23, z, damp=.25, pres=1.1); bows(s, "vcs", "G2", a, z, step=2.2, g=.45, lo=.6, pan=-.2); bows(s, "vas", "D3", a + .3, z, step=2.4, g=.35, lo=.5, pan=.3); s.note("vas", "B3", a + .6, b - a - .5, g=.35, swell=(.4, 1), att=.4, rel=.15, pan=-.3)
s.note("vas", "B3", b, z - b, g=.5, swell=(.9, 1.2), glide=-.75, att=.05, rel=.2, pan=-.3); s.note("vas", "G#3", b + .15, z - b - .15, g=.42, swell=(.3, 1.2), att=.3, rel=.2, pan=.2); s.end()
# ==== 9: the light runs out: everything slides down; the stone wakes, and low bows shiver
a, z = S(9, .15), Q["shut9"] - .03; s = Seg("9 dusk, one low bow", a, -26, z, damp=.02, pres=1.4); bows(s, "cbs", "G2", a, z, step=1.6, g=.5); s.note("vas", "D#4", a + .3, z - a - .3, g=.3, swell=(.4, 1), att=.4, rel=.02); s.end()
a, z = FR(9, "C", .1), Q["wake9"]; d = z - a; s = Seg("9 the light runs out", a, -17, z, damp=.02, pres=.9)
for inst, n, gl, g, p in (("vln", "D5", -14, .4, .35), ("vla", "G#4", -13, .5, -.35), ("vcs", "D3", -12, .6, 0), ("cbs", "D#2", -5, .5, .1)): s.note(inst, n, a, d, g=g, swell=(.5, 1.2), glide=gl, att=.12, rel=.02, loud=True, pan=p)
s.end()
a, z = Q["wake9"], S(10); s = Seg("9 it wakes", a, -18, z, damp=.02, pres=1.6); s.note("vc", "D2", a, z - a, g=.6, swell=(.3, 1.3), att=.05, rel=.02, loud=True, pan=-.2); s.note("vc", "D#2", a, z - a, g=.5, swell=(.2, 1.3), att=.05, rel=.02, loud=True, pan=.2); s.drum(BOWC % 7, a, .35, dur=z - a, rate=.7, swell=(.2, 1.2), fade=.02, pan=.3); s.end()
# ==== 10: a slow low pulse, 60: only a drum and a string, far under the two breaths.  11: ear11: everything stops
def pulse(name, a, b, bpm, db, heavy=0., n="D2", half=False):
    s = Seg(name, a - .01, db, b, damp=.006, stem="pulse", pres=1.5); t = a; q = 60 / bpm; k = 0
    while t < b - .1:
        s.drum(hc.BD % ("f_1" if heavy > .5 else "mp_1"), t - .008, .6, dur=.9, fade=.3); s.drum(hc.GIANT % "ff_1", t - .008, .08 + .35 * heavy, dur=.5, rate=.8, fade=.2); s.note("cbp", n, t, min(q, .9), g=.7, att=.001, rel=.2, loud=heavy > .3)
        if half and t + .5 * q < b - .08: s.drum(hc.BD % "mp_1", t + .5 * q, .3 + .15 * heavy, dur=.5, fade=.2)
        t += q; k += 1
    s.end()
pulse("10 pulse 60", Q["breath10"][0] + .25, Q["ear11"], 60, -19)
a, z = Q["breath10"][0] + .6, Q["ear11"]; s = Seg("10 a low shiver", a, -27, z, damp=.006, pres=1.3); s.note("vc", "D2", a, z - a, g=.5, swell=(.2, 1.3), att=.4, rel=.004, pan=-.2); s.note("vla", "A3", a + .5 * (z - a), .5 * (z - a), g=.3, swell=(.1, 1.2), att=.4, rel=.004, pan=.3); s.end()
# ==== 12: nothing. 13: one high harmonic, almost nothing; gone when he holds his breath
a, z = S(13, .05), Q["inhale13"]; s = Seg("13 almost nothing", a, -31, z, damp=.03, pres=.2); s.add(a, thin(91, z - a, q="p"), 1.); s.end()
# ==== 14, 15: SILENCE. In 15 C one very high bowed string, a quarter tone up at a time, cut by the cough
a, z = Q["strain15"]; st_ = .24; K = max(3, int((z - a) / st_)); y = slide([(86 + .5 * k, k * (z - a) / K, (z - a) / K) for k in range(K)], pick_fid("f"), z - a, porta=.04, dip=.05, att=.12); y *= np.geomspace(.16, 1, len(y)); s = Seg("15 a quarter tone at a time", a, -20, z, damp=.004, pres=.4); s.add(a, st(y, .007, .1), 1.); s.end()
# ==== 16: the cough: one big low blow, then low strings that run after the hand
t = Q["cough16"][0]; hitone("16 THE COUGH", t, min(t + 1.1, S(17)), -8, ("C1", "G#1"), ("G#1", "D2", "C1"), ("C#3", "D3"), big=1.1)
a, z = t + .3, S(17); s = Seg("16 the hand whips round", a, -15, z, damp=.02, pres=1.5); q = .11; k = 0; u = a
while u < z - .1: s.note("spc", ("D2", "D#2", "F2", "D#2", "G#2", "F2", "A2", "G#2")[k % 8], u, .28, g=.9 if k % 3 == 0 else .6, att=.001, loud=True, pan=-.2); u += q; k += 1
s.note("vla", "D4", a, z - a, g=.45, swell=(1.2, .3), glide=-3, att=.02, rel=.02, loud=True, pan=.35); s.end()
# ==== 17: warm, and wrong: G major, and the lowered second creeps in under it.  18: single high notes, like fingertips
a, z = S(17, .05), S(18, .2); s = Seg("17 warm, wrong", a, -21, z, damp=.3, pres=1.2); s.note("vcs", "G2", a, z - a, g=.5, swell=(.5, 1), att=.2, rel=.3, pan=-.2); s.note("vas", "B3", a + .1, z - a - .1, g=.35, swell=(.4, 1), att=.3, rel=.3, pan=.25); s.note("vcs", "D3", a + .2, z - a - .2, g=.3, swell=(.5, 1), att=.3, rel=.3); s.note("vcs", "G#2", a + .45 * (z - a), .55 * (z - a), g=.45, swell=(.15, 1.2), att=.4, rel=.3, pan=.2); s.end()
a, z = S(18, .25), S(19); n = max(3, int((z - a) / .55))
for k in range(n): t = a + (z - a) * k / n; s = Seg(f"18 a fingertip {k + 1}", t, -27, min(t + .62, z), damp=.25, pres=.2); s.add(t, thin((86, 87, 83, 84, 80, 83)[k % 6], .62, dip=.05), 1.); s.end()
# ==== 19: bowed metal, very low.  20: silence for her question; one low note when he hides the hand, and a shiver that is cut off by the morning
a, z = Q["scratch19"][0] + .1, Q["scratch19"][1] + .15; s = Seg("19 bowed metal, low", a, -21, z, damp=.3, pres=1.4)
t = a; k = 0
while t < z - .4:                                                   # single strokes of the bow, each from another place, each swells and dies: never one long tone
    d = min((.95, .7, 1.15)[k % 3], z - t); s.drum((BOWI % (1, 2), BOWI % (2, 1), BOWC % 7)[k % 3], t, (.8, .6, .9)[k % 3], dur=d, rate=(.5, .41, .55, .46)[k % 4], swell=(.12, 1.2), fade=.45 * d, pan=(-.2, .25, 0)[k % 3]); s.note("cbs", 38 - k % 3, t + .1, d, g=.3, swell=(.2, 1.1), glide=-.6, att=.2, rel=.3); t += d * 1.12; k += 1
s.end()
KP("20 the hidden hand", Q["hide20"], pluck("D3", 1.4, bend=-.7, b0=.2, b1=1.1, body=1.2), -23)
a, z = Q["hide20"] + .25, S(21); s = Seg("20 it shivers", a, -25, z, damp=.02, pres=1.4); s.note("vc", "D#2", a, z - a, g=.5, swell=(.15, 1.3), att=.3, rel=.02, pan=.2); s.note("vla", "A3", a, z - a, g=.35, swell=(.1, 1.3), att=.3, rel=.02, pan=-.3); s.end()
# ==== 21: morning, no music; when the milk drips (C) a low string comes in under the storyteller; from rise21 it climbs beside the fingers and stops just before the grip.  22: HIT TWO
a, z = FR(21, "C", .1), Q["rise21"]; s = Seg("21 under the milk", a, -27, z, damp=.006, pres=1.4); s.note("vcs", "G2", a, z - a, g=.45, swell=(.2, 1), att=.8, rel=.005, pan=-.2); s.note("vcs", "G#2", a + .5 * (z - a), .5 * (z - a), g=.4, swell=(.15, 1.1), att=.6, rel=.005, pan=.2); s.end()
a, z = Q["rise21"] + .12, Q["grip22"] - .2; d = z - a; s = Seg("21 the fingers rise", a, -19, z, damp=.004, pres=1.)
for inst, n, gl, g, p in (("vc", "G2", 3, .5, -.15), ("vla", "D#4", 4, .4, .3), ("vln", "D5", 5, .35, -.35)): s.note(inst, n, a, d, g=g, swell=(.05, 1.4), glide=gl, att=.4, rel=.004, loud=True, pan=p)
s.end()
hitone("22 HIT TWO", Q["grip22"], min(Q["grip22"] + .8, S(23)), -7, ("G1", "G#1"), ("G1", "D2", "G#2"), ("C#4", "D4", "G3"))
a, z = min(Q["grip22"] + .85, S(23) - .3), S(23, .02); s = Seg("22 held fast", a, -20, z, damp=.02, pres=1.2); s.note("vla", "C#4", a, z - a, g=.5, swell=(.4, 1.3), att=.05, rel=.02, loud=True, pan=-.3); s.note("vla", "D4", a, z - a, g=.5, swell=(.4, 1.3), att=.05, rel=.02, loud=True, pan=.3); s.note("vc", "G2", a, z - a, g=.5, swell=(.4, 1.3), att=.05, rel=.02, loud=True); s.end()
# ==== 23: her panic, 140: hammered low bows and drum; the wall falls on fall23 (a blow with it); on the hard cut back the hammering goes on, higher
def panic(name, a, z, up, db):
    q = 60 / 140 / 2; s = Seg(name, a - .008, db, z, damp=.008, pres=1.3); t = a; k = 0
    while t < z - .06:
        s.note("spc", midi(("D2", "D2", "D#2", "D2", "G#2", "D2", "G2", "D#2")[k % 8]) + up, t, .3, g=1. if k % 4 == 0 else .65, att=.001, loud=True, pan=-.1); s.note("vns_s", midi(("D4", "D#4")[k % 2]) + up, t, .25, g=.4, att=.001, loud=True, pan=.35); t += q; k += 1
    s.note("vla", 57 + up, a, z - a, g=.4, swell=(.5, 1.3), glide=2, att=.05, rel=.006, loud=True, pan=-.35); s.end(); s = Seg(name + ", drum", a - .01, db - 1, z, damp=.008, stem="pulse", pres=1.); t = a; k = 0
    while t < z - .06: s.drum(hc.BD % "f_1", t - .008, .8 if k % 2 == 0 else .4, dur=.5, fade=.2); s.drum(hc.GIANT % "ff_1", t - .008, .4 if k % 2 == 0 else .15, dur=.4, rate=.85, fade=.2); t += 60 / 140; k += 1
    s.end()
panic("23 panic 140", S(23, .02), Q["fall23"][0] - .02, 0, -15); hitone("23 the wall falls", Q["fall23"][0], min(Q["fall23"][1], Q["fall23"][0] + 1.3), -9, ("C1", "D1"), ("D1", "D2"), ("G#2",)); panic("23 back at the wall", Q["fall23"][1], S(24), 2, -14)
# ==== 24 A: the kitchen: two bars, quick and sunny, cut off by the scream.  B: the shiver again, until the stone sets.  25: everything stops
a, z = S(24, .04), FR(24, "B"); lullaby("24 THE LULLABY, sunny", a, z, .2, -18, fiddle=True, damp=.006, pluckloud="vl3")
a, z = FR(24, "B"), Q["stone25"]; s = Seg("24-25 she tells it", a, -20, z, damp=.005, pres=1.2)
for inst, n, gl, g, p in (("vc", "D2", 1, .55, -.2), ("vc", "G#2", 1, .4, .2), ("vla", "D4", 2, .4, -.35), ("vln", "G#4", 3, .3, .35)): s.note(inst, n, a, z - a, g=g, swell=(.5, 1.35), glide=gl, att=.03, rel=.004, loud=True, pan=p)
s.end()
# ==== 26: THE LULLABY, whole: fiddle + lute, a warm low fifth under it. It begins where its last bar can be cut in half by shout26: he closes his mouth
a, z = S(26, .06), Q["shout26"]; first, q = min(((f, (z - a) / (21 + 3.9 - f)) for f in (0, 7, 14)), key=lambda v: abs(np.log(v[1] / .29))); lullaby("26 THE LULLABY, fiddle and lute", a, z, q, -16, first=first, fiddle=True, damp=.008, pluckloud="vl3")
s = Seg("26 a warm fifth", a, -26, z, damp=.008, pres=.8); s.note("vcs", "G2", a, z - a, g=.5, swell=(.5, 1), att=.3, rel=.005, pan=-.2); s.note("vas", "D3", a, z - a, g=.4, swell=(.4, 1), att=.4, rel=.005, pan=.2); s.end()
# ==== 27: one lute note.  28: the same door and key; this time a low string stays under it.  29: three notes of a low cello, each lower
KP("27 one lute note", S(27, .2), lute("G3", min(2.2, E(27) - S(27, .2)), "vl2"), -23, "tune")
a, z = Q["shut28"], FR(29, "A"); s = Seg("28 a low string stays", a - .01, -20, z + .03, damp=.03, pres=1.9); s.note("cbs", "D2", a, z - a + .03, g=.6, swell=(.5, 1), att=.08, rel=.03, loud=True); s.note("vcs", "D2", a, z - a + .03, g=.45, swell=(.4, 1.1), att=.1, rel=.03, pan=-.2); s.end()
T = [FR(29, "A"), FR(29, "B"), FR(29, "C"), S(30, .1)]
for k, n in enumerate(("A2", "F2", "C#2")): t, z = T[k], T[k + 1]; s = Seg(f"29 cello {k + 1}", t, -20, z + .02, damp=.05, pres=1.6); s.note("vcs", n, t, z - t + .02, g=.65, swell=(1.1, .6 if k < 2 else .8), att=.015, rel=.05, loud=True, pan=-.1); s.note("vcs", midi(n) - .3, t, z - t + .02, g=.18, swell=(.6, .9), att=.1, rel=.05, pan=.3); s.end()
# ==== 30: no music: mortar and a heart (the mix).  31: a low pulse, and strings that close in on each other until there is no room between them; touch31: EVERYTHING stops
a, z = S(31), Q["touch31"]; bpm = 72; pulse("31 pulse 72", a + .02, z, bpm, -20, heavy=.45, half=True); d = z - a; s = Seg("31 tighter and tighter", a, -16.5, z, damp=.004, pres=.6); K = 5
for k, (inst, n, to_) in enumerate((("vc", 38, 53), ("vln", 75, 59.6), ("vla", 45, 56), ("vln", 71, 59), ("vla", 50, 57.5))): u = a + .8 * d * k / K; s.note(inst, n + (to_ - n) * k / K * .5, u, z - u, g=.3 + .05 * k, swell=(.12, 1.4), glide=(to_ - n) * (1 - k / K * .5), att=.25, rel=.004, loud=True, pan=(-.1, .4, -.4, .25, 0)[k])
s.end()
# ==== 32: he pulls: one bow that strains; out32: HIT THREE: no big drum, one enormous open chord of low strings and brass (G and D, five octaves) that falls away at once
a, z = S(32, .3), Q["out32"] - .1; s = Seg("32 he pulls", a, -22, z, damp=.004, pres=1.8); s.note("vcs", "D2", a, z - a, g=.5, swell=(.1, 1.3), glide=3, att=.3, rel=.004, loud=True, pan=-.2); s.note("cbs", "D2", a, z - a, g=.5, swell=(.1, 1.2), glide=1, att=.4, rel=.004, loud=True, pan=.2); s.end()
t = Q["out32"]; z = min(t + 2.6, S(33, .3)); L = z - t; s = Seg("32 HIT THREE", t - .034, -6, z, damp=.4, pres=1.3, dense=1.4)
for inst, n, g, p in (("cbs", "G1", .9, 0), ("cbs", "D2", .7, .15), ("tuba", "G1", .8, -.1), ("tbn", "D2", .7, .25), ("tbn", "G2", .7, -.3), ("horn", "D3", .7, .35), ("horn", "G3", .6, -.35), ("vcs", "G2", .8, -.2), ("vcs", "D3", .7, .2), ("vas", "G3", .55, .3), ("vas", "D4", .5, -.4), ("vns", "G4", .3, .4)): s.note(inst, n, t - .034, L, g=g, swell=(1.6, .02), att=.006, rel=.4, loud=True, pan=p)
for n in ("G1", "D2", "G2"): s.note("spc", n, t - .034, .6, g=.7, att=.001, loud=True)
s.end()
# ==== 33: only her breath.  34: he shakes his head again: the same three plucks.  35: nothing.  36: after "Yes." one high string out of nothing; the stone cuts it off. No chord, no swell, no fade
shake("34", Q["no34"] + .15, .22, -26)
a, z = VE("L34") + .12, Q["stone36"]; y = slide([(86, 0, z - a)], pick_fid("p"), z - a, dip=.03, att=.3); y *= np.geomspace(.02, 1, len(y)); s = Seg("36 out of nothing", a, -23, z, damp=.004, pres=.3); s.add(a, st(y, .007, .1), 1.); s.end()

SC = {}; TMP = f"{ROOT}/out/legend-roz/a1"; os.makedirs(TMP, exist_ok=True)
for k, o in STEMS.items():
    g = min(1.0, .89 / (np.abs(o).max() + 1e-9)); SC[k] = round(float(g), 4); tmp = f"{TMP}/{k}.wav"; wavfile.write(tmp, SR, (o * g).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "4", f"{HERE}/{k}.ogg"], check=True)
json.dump({"end": END, "cues": Q, "scale": SC, "sung": SUNG, "segments": [[n, round(float(a), 3), round(float(b), 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in ROWS: print(f"{r[0]:34s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]:.1f} dB")
print("scale", SC); print("sung", SUNG)
