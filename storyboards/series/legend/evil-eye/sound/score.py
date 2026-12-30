#!/usr/bin/env python3
# The Evil Eye: THE SCORE, from notes. Recorded instruments only, all CC0: no synth, no hum drone, no choir pad.
#   strings, solo violin, brass, drums: VSCO 2 CE (CC0) https://github.com/sgossner/VSCO-2-CE | the nylon-string guitar: FreePats Spanish classical guitar (CC0) https://github.com/freepats/spanish-classical-guitar
#   get them: git clone --depth 1 <address> out/instruments/{vsco,guitar} (for vsco a sparse checkout of the folders named in INST below will do); needs numpy, scipy, pyworld
#   nice -n 19 python3 storyboards/series/legend/evil-eye/sound/score.py [out/instruments]
# -> sound/{orch,pluck,pulse,solo,tune,hum}.ogg + score.json. EVERY position comes from timing.json (the lullaby's notes from the words heard in the takes, see lullaby.py); then run ../ee-mix.mjs.
# THE LULLABY (lullaby.py): 13 guitar under Elena's voice | 14 an octave higher, she hums it; tug15 cuts it after two notes | 23 the same, note for note, under Mama's voice, with a cello. Its first two notes alone: 8 and 22 ("Hold my hand"), 20 (the hand that goes out).
# WHAT THE EYE OFFERS (12, a trace in 21): a solo violin plays the same tune turned into major, higher.  19 and 20 have no chord that comes to rest.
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
hc.INST = {k: hc.INST[k] for k in "vln vla vc cb vcs cbs vas vns vns_s vno cbp spc tbn horn tuba".split()}
bank = hc.Bank(INS + "/vsco")
sys.path.insert(0, HERE); os.environ.setdefault("GUITAR", INS + "/guitar/samples"); os.environ.setdefault("VSCO", INS + "/vsco"); import lullaby as LU

seed = [31]
def rnd(): seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
N = int(round(END * SR)); STEMS = {k: np.zeros((N, 2)) for k in ("orch", "pluck", "pulse", "solo", "tune", "hum")}; ROWS = []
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

# ---- single plucks and high strings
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

def hitone(name, t, end, db, low, brass, cluster, big=1.):
    """a blow that ends hard: big drum, low brass, low strings"""
    s = Seg(name, t - .012, db, end, damp=.03, stem="pulse", pres=1.2, dense=1.6); s.drum(hc.BD % "fff_1", t - .012, 1. * big, dur=1.4, fade=.2); s.drum(hc.GIANT % "ff_1", t - .012, .8 * big, dur=1.3, rate=.75, fade=.2); s.drum(hc.TIMP % (2, "v4"), t - .008, .55 * big, dur=1.4, fade=.2); L = end - t + .01
    for n in low: s.note("cbs", n, t - .012, L, g=.8, swell=(1.4, .5), att=.003, rel=.02, loud=True, pan=.1); s.note("spc", midi(n) + 12, t - .012, .5, g=.9, att=.001, loud=True)
    for k, n in enumerate(brass): s.note("tuba" if midi(n) < 38 else "tbn", n, t - .012, L, g=.75, swell=(1.5, .55), att=.004, rel=.02, loud=True, pan=(-.25, .2, .35)[k % 3])
    for k, n in enumerate(cluster): s.note("vla" if midi(n) > 50 else "vc", n, t - .012, L, g=.55, swell=(1.4, .5), att=.003, rel=.02, loud=True, pan=(-.4, .4, 0)[k % 3])
    s.end()
KEYS = {}                                                            # moments the mix checks and uses
GP = lambda name, t, n, sec, db, soft=.3, rel=.4: KP(name, t, st(LU.guitar(n, sec, 1., soft, rel), .009, .12), db)          # a single nylon string

# ==== 1: from the first sample one high soft string (the last picture ends on the same one).  split1: HIT ONE
a, z = 0., Q["split1"] - .012; y = slide([(88, 0, z)], pick_fid("p"), z, dip=.1, att=.004); u = np.arange(len(y)) / SR; y *= np.interp(u, [0, Q["call1"] - .05, Q["call1"] + .1, z], [1., .75, 1.0, 1.7]); s = Seg("1 one high string", 0, -28, z, damp=.008, pres=.3); s.add(0, st(y, .007, .1), 1.); s.end()
hitone("1 HIT ONE", Q["split1"], S(2) - .03, -9, ("D1", "D#1"), ("D1", "G#2", "D2"), ("D#3", "A3"), big=1.1)
# ==== 2: low strings push, 138; the ball stops and everything stops with it for .3 s; then a low shiver under the last line
def push(name, a, z, bpm, up, db, pat=("D2", "D2", "D#2", "D2", "G#2", "D2", "F2", "D#2"), high=None, drum=.7, grow=1.):
    q = 60 / bpm / 2; s = Seg(name, a - .008, db, z, damp=.006, pres=1.3); t = a; k = 0; n = max(1, (z - a) / q)
    while t < z - .05:
        g = 1. - (1. - 1. / grow) * (1 - k / n); s.note("spc", midi(pat[k % len(pat)]) + up, t, .3, g=g * (1. if k % 4 == 0 else .62), att=.001, loud=True, pan=-.15)
        if high and k % 2 == 0: s.note("vns_s", midi(high[(k // 2) % len(high)]) + up, t, .25, g=.38 * g, att=.001, loud=True, pan=.35)
        t += q; k += 1
    s.end()
    if drum:
        s = Seg(name + ", drum", a - .01, db - 1, z, damp=.006, stem="pulse", pres=1.); t = a; k = 0
        while t < z - .05: g = 1. - (1. - 1. / grow) * (t - a < 0 or 1 - (t - a) / (z - a)); s.drum(hc.BD % "f_1", t - .008, drum * g * (1. if k % 2 == 0 else .5), dur=.5, fade=.2); s.drum(hc.GIANT % "ff_1", t - .008, .5 * drum * g * (1. if k % 2 == 0 else .35), dur=.4, rate=.85, fade=.2); t += 60 / bpm; k += 1
        s.end()
push("2 low strings push", S(2, .02), Q["roll2"], 138, 0, -15, high=("D4", "D#4"))
a, z = Q["roll2"], Q["stop2"]; s = Seg("2 the eye rolls", a, -17, z, damp=.005, pres=1.2); s.note("vc", "D2", a, z - a, g=.5, swell=(.4, 1.3), glide=4, att=.03, rel=.004, loud=True, pan=-.2); s.note("vla", "G#3", a, z - a, g=.45, swell=(.3, 1.3), glide=5, att=.03, rel=.004, loud=True, pan=.3); s.note("vln", "D5", a, z - a, g=.28, swell=(.2, 1.3), glide=3, att=.05, rel=.004, loud=True); s.end()
a, z = Q["stop2"] + .3, S(3); s = Seg("2 it looks at her", a, -19, z, damp=.03, pres=1.4); s.note("vcs", "D2", a, z - a, g=.55, swell=(.4, 1.2), att=.06, rel=.03, loud=True, pan=-.2); s.note("vla", "D#3", a + .1, z - a - .1, g=.4, swell=(.2, 1.3), att=.2, rel=.03, pan=.3); s.note("vla", "A3", a + .5 * (z - a), .5 * (z - a), g=.35, swell=(.1, 1.3), att=.2, rel=.03, pan=-.35); s.end()
# ==== 3: low strings close in on each other while his eyes close
a, z = S(3), S(4, .02); d = z - a; s = Seg("3 they close in", a, -16.5, z, damp=.02, pres=.9)
for k, (i, n, to, g) in enumerate((("vcs", 38, 44, .6), ("vla", 63, 54, .4), ("vc", 45, 49, .5), ("vln", 74, 62, .3), ("cbs", 26, 32, .5))): u = a + .11 * d * k; s.note(i, n, u, z - u, g=g, swell=(.25, 1.4), glide=to - n, att=.15, rel=.02, loud=True, pan=(0, -.35, .2, .4, -.1)[k])
s.end()
# ==== 4: only a heart (the mix) and ONE low guitar string when she hides her hand
GP("4 one low string", Q["hide4"], "E2", min(2.4, S(5) - Q["hide4"] + .25), -19, soft=.1)
# ==== 5: the strings run with the egg, faster and faster; they break off just before the shell; crack5: one hit
a, z = Q["egg5"][0] + .02, Q["crack5"] - .045; s = Seg("5 with the egg", a - .008, -16, z, damp=.005, pres=1.1); t = a; k = 0; q0, q1 = .23, .062
while t < z - .03:
    u = (t - a) / (z - a); m = 38 + int(round(13 * u ** 1.3)) + (0, 1, 0, 6)[k % 4]; s.note("spc", m, t, .26, g=(.55 + .5 * u) * (1. if k % 4 == 0 else .7), att=.001, loud=True, pan=-.2 + .4 * u); u > .35 and s.note("vns_s", m + 24, t, .2, g=.42 * u, att=.001, loud=True, pan=.35); t += q0 + (q1 - q0) * u ** .8; k += 1
s.note("vla", "D#4", a + .4 * (z - a), .6 * (z - a), g=.5, swell=(.05, 1.5), glide=6, att=.3, rel=.004, loud=True, pan=-.35); s.note("vln", "D5", Q["black5"], z - Q["black5"], g=.45, swell=(.2, 1.4), glide=4, att=.05, rel=.004, loud=True, pan=.3); s.end()
hitone("5 the egg bursts", Q["crack5"], min(Q["crack5"] + .75, S(6)), -10, ("E1", "F1"), ("F1", "B2"), ("E3", "F3"), big=.8)
a, z = min(Q["crack5"] + .8, S(6) - .3), S(6, .02); s = Seg("5 one step forward", a, -24, z, damp=.03, pres=1.2); s.note("vla", "F3", a, z - a, g=.45, swell=(.3, 1.1), att=.1, rel=.03, pan=-.2); s.note("vc", "E2", a, z - a, g=.5, swell=(.3, 1.1), att=.1, rel=.03, pan=.2); s.end()
# ==== 6: running strings; on every hand the music hopes one step up and falls back; look6: one low note
T6 = Q["touch6"]; a = S(6, .02); steps = [a] + [t + .62 for t in T6]; ends = T6 + [Q["look6"] - .02]
for k, (u, v) in enumerate(zip(steps, ends)): v - u > .15 and push(f"6 they run {k + 1}", u, v, 144, 2 - k % 4 if k < 3 else -1, -17 + .4 * k, pat=("D2", "F2", "A2", "F2", "D2", "F2", "G#2", "F2"), high=("A4", "G#4"), drum=.45)
for k, t in enumerate(T6):                                       # the hope: a warm chord a whole tone up, then it sinks back
    s = Seg(f"6 hope {k + 1}", t - .02, -17 - k, t + .64, damp=.03, pres=.6); up = -k
    for i, n, g, p in (("vns", 66, .4, .3), ("vas", 62, .45, -.3), ("vas", 57, .4, .2), ("vcs", 50, .55, -.1), ("horn", 57, .35, .1)): s.note(i, n + up, t - .02, .34, g=g, swell=(.7, 1.1), att=.03, rel=.06, loud=True, pan=p); s.note(i, n + up, t + .28, .37, g=g, swell=(.9, .35), glide=-2 if n != 66 else -3, att=.04, rel=.05, loud=True, pan=p)
    s.end()
a, z = Q["look6"], S(7, .05); s = Seg("6 it looks at her: one low note", a - .003, -16, z, damp=.05, pres=1.9); s.note("cbs", "D2", a - .003, z - a, g=.7, swell=(1.2, .7), att=.004, rel=.05, loud=True); s.note("vcs", "D2", a - .003, z - a, g=.5, swell=(1.1, .8), att=.004, rel=.05, loud=True, pan=-.2); s.note("cbp", "D2", a, .9, g=.8, att=.001, loud=True); s.end()
# ==== 7: she runs; the door bangs the music dead
push("7 she runs", S(7, .06), Q["door7"] - .004, 150, 0, -15.5, pat=("D2", "D2", "F2", "D2", "D#2", "D2", "G#2", "F2"), high=("D4", "D#4", "F4", "D#4"), drum=.6, grow=1.5)
a, z = Q["door7"] + .1, S(8); s = Seg("7 alone with him", a, -23, z, damp=.1, pres=1.2); s.note("vcs", "D2", a, z - a, g=.5, swell=(1., .3), att=.05, rel=.1, pan=-.2); s.note("vas", "A3", a + .1, z - a - .1, g=.35, swell=(.8, .3), glide=-1, att=.1, rel=.1, pan=.3); s.end()
# ==== 8: a few lost guitar notes; on "Hold my hand" the first two notes of the lullaby; pull8: the last one is left hanging
W12 = LN["L12"]["words"]; hold = W12[1][1]; hand = W12[3][1]; GP("8 lost note 1", S(8, .12), "A2", 2.6, -24); GP("8 'Hold': the lullaby's first note", hold + .04, "F4", 1.6, -21); GP("8 'hand': its second note", hand + .04, "E4", 2.2, -21)
if FR(8, "B") - hand > 1.2: GP("8 lost note 2", hand + .95, "D3", 2.2, -25); GP("8 lost note 3", min(FR(8, "B") - .1, hand + 1.7), "A3", 1.6, -26)
GP("8 left hanging", Q["pull8"] + .28, "B3", max(.5, S(9, .7) - Q["pull8"]), -22); KEYS["two notes 8"] = [hold + .04, hand + .04]
# ==== 9: the music winds down with her: a low line that sinks, slower and slower, and stops halfway
a, z = Q["dog9"] + .25, S(10) - .1; D = z - a; s = Seg("9 it winds down", a, -21, z, damp=.5, pres=1.2); u = 0.
for k, (n, w) in enumerate((("A2", .8), ("G2", 1.), ("F2", 1.3), ("E2", 1.7))): d = D * w / 4.8; s.note("vcs", n, a + u, d + .1, g=.6 - .09 * k, swell=(1., .7), att=.08 + .03 * k, rel=.2, pan=-.15); s.note("vas", midi(n) + (15, 14, 12, 12)[k], a + u + .08, d, g=.34 - .06 * k, swell=(.7, .8), att=.15, rel=.2, pan=.3); u += d
s.end()
# ==== 10: a low breath of strings that goes under with the room.  11: tiptoe: three soft low plucks, then a low note that bends down
a, z = S(10, .15), Q["dull10"] + .9; s = Seg("10 it goes under", a, -20, z, damp=.5, pres=1.3); s.note("vc", "D2", a, z - a, g=.5, swell=(.15, 1.1), glide=1, att=.3, rel=.4, pan=-.2); s.note("vla", "G#3", a + .2, z - a - .2, g=.4, swell=(.1, 1.1), glide=-1, att=.3, rel=.4, pan=.3); s.end()
a, z = Q["hold10"], S(11); s = Seg("10 she holds on", a, -23, z, damp=.2, pres=1.3); s.note("cbs", "C#2", a, z - a, g=.55, swell=(.3, 1.), att=.25, rel=.2); s.note("vcs", "D2", a + .3 * (z - a), .7 * (z - a), g=.4, swell=(.1, 1.), att=.25, rel=.2, pan=.2); s.end()
for k, t in enumerate(Q["tiptoe11"]): s = Seg(f"11 tiptoe {k + 1}", t - .012, -23, t + .33, damp=.1, stem="pluck", pres=1.); s.note("cbp", 38 + k, t - .004, .33, g=.8, att=.001, rel=.1); s.end()
a, z = LN["L17"]["words"][4][1], S(12, .1); s = Seg("11 'she'll hate you'", a, -22, z, damp=.2, pres=1.4); s.note("vcs", "D2", a, z - a, g=.55, swell=(.3, 1.1), glide=-1, att=.2, rel=.2, pan=-.2); s.note("vas", "F3", a + .1, z - a - .1, g=.4, swell=(.2, 1.), glide=-1.4, att=.2, rel=.2, pan=.25); s.end()
# ==== 12: WHAT THE EYE OFFERS: one warm solo violin, the lullaby turned into major and lifted; it stops at back12, in the middle of its bow
a, z = Q["mirror12"], Q["back12"]; D = z - a; L_ = [(76, 1.1), (78, .55), (76, .55), (73, 1.1), (76, 1.3), (81, 1.2), (80, .5), (78, .5), (76, 1.6)]; tot = sum(w for _, w in L_); ns, u = [], 0.
for n, w in L_: ns.append((n, u, w * D / tot)); u += w * D / tot
y = slide(ns, pick_vno("p"), D, porta=.13, dip=.2, att=.2); s = Seg("12 THE OFFER: solo violin", a, -19, z, damp=.012, stem="solo", pres=.25); s.add(a, st(y, .013, .2), 1.); s.end(); KEYS["offer"] = [a, z]
s = Seg("12 under it", a + .3, -26, z, damp=.02, pres=.8); s.note("vcs", "A2", a + .3, .55 * D, g=.45, swell=(.3, 1), att=.5, rel=.4, pan=-.2); s.note("vas", "C#4", a + .5, .5 * D, g=.3, swell=(.3, 1), att=.5, rel=.4, pan=.3); s.note("vcs", "A2", a + .55 * D, .45 * D, g=.45, swell=(.6, 1), att=.2, rel=.02, pan=-.2); s.note("vas", "C#4", a + .55 * D, .45 * D, g=.32, swell=(.6, 1.1), glide=-1, att=.2, rel=.02, pan=.3); s.end()
# ==== 13, 14: THE LULLABY, sung on the guitar's notes; her humming; tug15: it breaks off after two notes, in the middle of the bar.  15: nothing
VO = os.environ.get("VO", ROOT + "/out/legend-ee/vo"); HRD = LU.heard([i for i in LN if i not in TJ.get("draft", [])], VO)
def anchors(i):
    if i in HRD: an = LU.sung(HRD[i], f"{VO}/{i}.wav"); an = an and [[t + LN[i]["at"] for t in A] for A in an]
    else: an = None
    return an or LU.sung(LN[i]["words"])
def lay1(stem, t0, x, db): x = np.stack([x, x], 1) if x.ndim == 1 else x; lay(stem, t0, x * 10 ** ((db - LU.lufsish(x)) / 20))
SUNG = {}
def lull(i, stop, bar, brk=None, bars=4, tend=None):
    an = anchors(i); t0 = an[0][0]; G = LU.grid([[t - t0 for t in A] for A in an], bars, bar, t_end=None if tend is None else tend - t0, brk=None if brk is None else brk - t0); return an, t0, G
an, t0, G = lull("L19", Q["tug15"], 2.6, brk=Q["tug15"]); sec = Q["tug15"] - t0 + .06; HL = os.environ.get("HUM", "/mnt/project-files/videos/folklore-legend/evil-eye/vo/HUM-L.wav"); HL = HL if os.path.exists(HL) else HERE + "/fx/hum-src.ogg"
G13 = [n for n in G if n[0] < 2]; G14 = [n for n in G if n[0] >= 2]; x = LU.play(G13, sec, stop=sec - .06); lay1("tune", t0, x, -25); ROWS.append(("13 THE LULLABY, guitar", t0, G13[-1][2] + t0, -25))
x = LU.play(G14, sec, octave=1, stop=sec - .06, soft=.55) + .5 * LU.play(G14, sec, stop=sec - .06, soft=.3); lay1("tune", t0, x, -29); h = LU.hum(G14, sec, HL, stop=sec - .06); lay1("hum", t0, h, -23.5); ROWS.append(("14 an octave higher, she hums", G14[0][2] + t0, Q["tug15"], -23.5))
SUNG["13-14"] = dict(anchors=an, notes=[[round(t0 + t, 3), LU.BARS[b % 4][k], b, k] for b, k, t, d in G], bars=[round(t0 + n[2], 3) for n in G if n[1] == 0])
# ==== 16: the strings explode back, 150; push16: a blow; chair16: hard end.  17: SILENCE
a, z = Q["shake16"][0], Q["chair16"]; push("16 don't sleep", a + .01, Q["push16"] - .01, 150, 0, -11.5, pat=("D2", "D#2", "F2", "D#2", "G#2", "F2", "A2", "G#2"), high=("D5", "D#5", "F5", "D#5"), drum=1., grow=1.15)
s = Seg("16 high strings scream", a - .01, -14, Q["push16"], damp=.01, pres=.4); d = Q["push16"] - a; s.note("vln", "D#5", a - .01, d, g=.5, swell=(1.1, 1.3), glide=4, att=.004, rel=.01, loud=True, pan=.35); s.note("vln", "A4", a - .01, d, g=.5, swell=(1.1, 1.3), glide=3, att=.004, rel=.01, loud=True, pan=-.35); s.note("vla", "E4", a - .01, d, g=.5, swell=(1.1, 1.2), glide=2, att=.004, rel=.01, loud=True); s.end()
hitone("16 she pushes her away", Q["push16"], z + .012, -9, ("C1", "C#1"), ("C#1", "G1", "C2"), ("F#3", "G3"))
# ==== 18: a low drum, strings that climb, no melody, until the finger lies on his skin: EVERYTHING stops
a, z = Q["knees18"], Q["touch19"]; d = z - a; q = 60 / 96; s = Seg("18 low drum", a - .01, -17, z, damp=.005, stem="pulse", pres=1.4); t = a; k = 0
while t < z - .1: u = (t - a) / d; s.drum(hc.BD % ("f_1" if u > .4 else "mp_1"), t - .008, .5 + .4 * u, dur=.8, fade=.3); s.note("cbp", "D2" if k % 4 < 3 else "D#2", t, .5, g=.6 + .3 * u, att=.001, loud=u > .5); (u > .35) and s.drum(hc.BD % "mp_1", t + q / 2, .25 + .4 * u, dur=.5, fade=.2); t += q; k += 1
s.end(); s = Seg("18 they climb", a, -14.5, z, damp=.004, pres=.7); K = 6
for k, (i, n) in enumerate((("vcs", 38), ("vla", 50), ("vc", 44), ("vla", 57), ("vln", 63), ("vln", 69))): u = a + .8 * d * k / K; s.note(i, n + k * .5, u, z - u, g=.42, swell=(.08, 1.45), glide=6 - .6 * k, att=.35, rel=.004, loud=True, pan=(-.1, .35, .2, -.35, .4, -.4)[k])
s.end()
# ==== 19: open19: warm strings, at once; no chord that rests: the fourth hangs in it, and with Grandma's question a half step creeps in below.  The ice goes on creaking under it (the mix)
a, b, z = Q["open19"], LN["L27"]["words"][2][1] if len(LN["L27"]["words"]) > 2 else FR(19, "D"), S(20, .05); s = Seg("19 warm, not over", a, -17.5, z, damp=.3, pres=.6)
for i, n, g, p, e_ in (("vcs", "F2", .55, -.1, b + .3), ("vcs", "C3", .45, .2, b + .3), ("vas", "A3", .45, -.3, b + .5), ("vas", "C4", .4, .3, z), ("vns", "G4", .4, .35, z), ("vns", "E5", .28, -.35, b + .6), ("horn", "C3", .3, 0, b)): s.note(i, n, a, e_ - a, g=g, swell=(1.1, .35), att=.05, rel=.5, loud=False, pan=p)
s.note("vcs", "F2", b, z - b, g=.4, swell=(.4, .9), glide=-1, att=.4, rel=.3, pan=-.1); s.note("vas", "B3", b + .2, z - b - .2, g=.42, swell=(.1, 1.1), att=.5, rel=.3, pan=-.3); s.end()
# ==== 20: the warmest music of the film: guitar and strings; as the hand goes out: the first two notes of the lullaby; whimper20: the chord hangs, never resolves, and thins out until the cut
a, h, w, z = S(20, .05), FR(20, "B"), Q["whimper20"], S(21); s = Seg("20 the warmest", a, -18.5, w + .1, damp=.12, pres=.5)
for i, n, g, p in (("vcs", "F2", .55, -.1), ("vcs", "C3", .4, .25), ("vas", "A3", .45, -.3), ("vns", "C5", .3, .35)): s.note(i, n, a, h - a + .2, g=g, swell=(.6, 1.), att=.2, rel=.25, pan=p)
for i, n, g, p in (("vcs", "A2", .5, -.1), ("vcs", "E3", .4, .25), ("vas", "C4", .45, -.3), ("vas", "G4", .35, .2), ("vns", "E5", .32, .35)): s.note(i, n, h, w - h + .1, g=g, swell=(.7, 1.15), att=.15, rel=.1, pan=p)
s.end(); hw = h + .04; w2 = min(hw + .62, w - .6)
for k, (n, f) in enumerate((("F3", 0), ("C4", .33), ("A3", .66))): t = a + .1 + (h - a - .1) * f; GP(f"20 guitar {k + 1}", t, n, min(2.4, w - t + .5), -24)
GP("20 the lullaby's first note", hw, "F4", 1.6, -19.5); GP("20 its second note", w2, "E4", min(2.6, w - w2 + 1.2), -19.5); GP("20 low string", hw, "A2", 2.6, -24); KEYS["two notes 20"] = [hw, w2]
s = Seg("20 it hangs", w, -21, z, damp=.012, pres=.5)
for i, n, g, p, e_ in (("vas", "D4", .45, -.3, 1.), ("vas", "G4", .4, .25, 1.), ("vns", "C5", .32, .35, 1.), ("vns", "E5", .26, -.35, .7), ("vcs", "A2", .4, 0, .45)): s.note(i, n, w, (z - w) * e_, g=g, swell=(1.1, .3), att=.1, rel=.02 if e_ == 1. else .5, pan=p)
s.end()
# ==== 21: NO hit: a cold drop, all warmth slides away.  In the dullness the eye offers it again: four notes of the violin on "Close your eyes"
a = Q["split21"]; z = min(a + 1.5, V0("L29") + .9); s = Seg("21 the cold drop", a, -20, z, damp=.3, pres=.8)
for i, n, gl, g, p in (("vas", "G4", -13, .45, .25), ("vns", "C5", -15, .35, -.35), ("vcs", "A2", -7, .5, 0), ("vas", "D4", -12, .45, -.3)): s.note(i, n, a, z - a, g=g, swell=(1.1, .1), glide=gl, att=.02, rel=.3, loud=False, pan=p)
s.end(); W29 = LN["L29"]["words"]; c = next((w[1] for w in W29 if w[0].lower().startswith("close")), W29[-6][1]); ztouch = next((w[1] for w in W29 if w[0].lower().startswith("touch")), c - 1)
a, z = ztouch, c + .1; s = Seg("21 'she didn't touch you'", a, -23, z, damp=.2, pres=1.4); s.note("vcs", "D2", a, z - a, g=.55, swell=(.3, 1.), glide=-1, att=.2, rel=.2, pan=-.2); s.note("vas", "G#3", a + .1, z - a - .1, g=.4, swell=(.2, 1.), att=.2, rel=.2, pan=.25); s.end()
a, z = c, E(21) - .1; d = z - a; y = slide([(78, 0, .16 * d), (76, .16 * d, .17 * d), (73, .33 * d, .27 * d), (76, .6 * d, .4 * d)], pick_vno("p"), d, porta=.12, dip=.2, att=.15); s = Seg("21 the offer again", a, -24, z, damp=.2, stem="solo", pres=.25); s.add(a, st(y, .013, .2), 1.); s.end()
# ==== 22: the same words as in 8, the same two notes, a little lower down in the room; then nothing but a thin high string with the ice
W30 = LN["L30"]["words"]; H_ = [w[1] for w in W30 if w[0].lower().startswith("hold")] or [W30[-3][1]]; h2 = W30[-1][1]
GP("22 low string", Q["step22"][0], "A2", 2.4, -25); GP("22 'Hold': first note", H_[0] + .04, "F4", 1.5, -23); GP("22 'hand': second note", h2 + .04, "E4", 2.4, -23); KEYS["two notes 22"] = [H_[0] + .04, h2 + .04]
a, z = Q["creak22"], S(23, .25); s = Seg("22 one cold string", a, -29, z, damp=.25, pres=.3); y = slide([(87, 0, z - a)], pick_fid("p"), z - a, dip=.05, att=.4); s.add(a, st(y, .007, .1), 1.); s.end()
# ==== 23: THE SAME LULLABY, note for note, a cello under it; look23: one high string from nothing (it is the string of second 0.00); the guitar's lowest open string rings out under the last picture
an, t0, G = lull("L32", END, 2.73); look = Q["look23"]; G = [n for n in G if n[0] < 2 or n[2] + t0 < look - .3]; last = min(max(look + .5, G[-1][2] + t0 + .45), END - .9); G = [n for n in G if n[2] + t0 < last - .2]; sec = END - t0; x = LU.play(G, sec); y = LU.guitar("E2", END - last + .3, 1., .1, rel=.05); x2 = np.zeros(int(sec * SR)); i = int((last - t0) * SR); x2[i:] += y[:len(x2) - i]
k = int((last - t0) * SR); x[k:] *= np.exp(-np.arange(len(x) - k) / SR * 3.); lay1("tune", t0, x, -25); lay1("tune", t0, x2, -24); ROWS.append(("23 THE LULLABY, guitar", t0, last, -25)); ROWS.append(("23 the last open string", last, END, -24))
c = LU.cello_line(G, sec, last - t0 + .2); lay1("orch", t0, c, -29); ROWS.append(("23 a cello under it", t0, last + .2, -29))
SUNG["23"] = dict(anchors=an, notes=[[round(t0 + t, 3), LU.BARS[b % 4][k], b, k] for b, k, t, d in G], bars=[round(t0 + n[2], 3) for n in G if n[1] == 0]); KEYS["last string"] = last
a, z = look, END; y = slide([(88, 0, z - a)], pick_fid("p"), z - a, dip=.03, att=.3); u = np.linspace(0, 1, len(y)); y *= .015 * (1 / .015) ** np.minimum(1, u * 1.1); s = Seg("23 one high string from nothing", a, -29, z, damp=.001, pres=.3); s.add(a, st(y, .007, .1), 1.); s.end()

SC = {}; TMP = f"{ROOT}/out/legend-ee/a1"; os.makedirs(TMP, exist_ok=True); ir = LU.small_room(); wavfile.write(f"{TMP}/small-room.wav", SR, ir.astype(np.float32))
for k in ("tune", "hum"): STEMS[k] = STEMS[k] + .2 * np.stack([hc.fftconvolve(STEMS[k][:, c], ir[:, c])[:N] for c in (0, 1)], 1)       # the small room round the guitar and the humming; ee-mix.mjs puts Elena's and Mama's sung lines into the same one
for k, o in STEMS.items():
    g = min(1.0, .89 / (np.abs(o).max() + 1e-9)) if k not in ("tune", "hum", "solo") else .7 / (np.abs(o).max() + 1e-9); SC[k] = round(float(g), 5); tmp = f"{TMP}/{k}.wav"; wavfile.write(tmp, SR, (o * g).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "4", f"{HERE}/{k}.ogg"], check=True)
json.dump({"end": END, "cues": Q, "scale": SC, "sung": SUNG, "keys": {k: np.round(v, 3).tolist() for k, v in KEYS.items()}, "segments": [[n, round(float(a), 3), round(float(b), 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in ROWS: print(f"{r[0]:38s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]:.1f} dB")
print("scale", SC)
for k, v in SUNG.items(): print("the lullaby in", k, ": sung on", [[round(t, 2) for t in a] for a in v["anchors"]], "| notes", " ".join(f"{n}@{t:.2f}" for t, n, b, i in v["notes"]))
