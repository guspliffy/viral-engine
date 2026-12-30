#!/usr/bin/env python3
# The Pocong: THE SCORE, from notes. Recorded instruments only, all CC0: no synth, no hum drone, no choir pad.
#   strings, solo violin (the fiddle), brass, timpani + bass drum + gong + bowed metal: VSCO 2 CE and VSCO 1 (CC0) https://github.com/sgossner/VSCO-2-CE
#   MUSIC BOX = a glockenspiel (soft/medium) and a kalimba (its tines are the box's comb), one sample each per note, a little out of tune: VCSL (CC0) https://github.com/sgossner/VCSL
#   get them: git clone --filter=blob:none --sparse https://github.com/sgossner/VSCO-2-CE out/instruments/vsco  (+ sparse-checkout set Strings Brass Percussion "VSCO 1 Percussion")
#             git clone --filter=blob:none --sparse https://github.com/sgossner/VCSL out/instruments/vcsl  (+ sparse-checkout set the Glockenspiel, Kalimba Kenya, Brake Drum, Suspended Cymbal 1 folders of Idiophones)
#   needs numpy, scipy.   RUN AGAIN ON A NEW TIMING (from the repo root, nothing typed by hand):
#   nice -n 19 python3 storyboards/series/legend/pocong/sound/score.py [out/instruments]     -> sound/{orch,pluck,pulse,tune}.ogg + score.json; then pcg-mix.mjs
# EVERY position comes from timing.json (shots, framings, cues, words); nothing below is a second.
# THE CRADLE TUNE (our own, slow 6/8, narrow, pentatonic on B (B A G D) with ONE wrong half step (B-flat), 8 notes, ends open on the A, the fourth, it never gets home):
#   B A G A | B D B-flat A  = (2 1 2 1)(2 1 2 1+) eighths. Shot 7: the solo fiddle plays it low and warm (the family sings it); 8: its last note bends down, wrong.
#   24: the MUSIC BOX plays it, a little too slow and out of tune; in 25 it slows with every ring of the bell and one more note is missing each time; it stops dead at 26.
#   34: hummed far away (the fiddle, wet); 35: the box again, breaks off in the middle at finger35. The two cello notes of 20 come back at 34, an octave lower, the second one wrong.
import importlib.util, json, os, subprocess, sys, warnings
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt, sosfilt, hilbert, fftconvolve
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
def W(i, w, k=0, end=False):                    # start (or end) of the k-th word of line i that begins with w
    c = [x for x in LN[i]["words"] if x[0].lower().strip(".,?!'\"").startswith(w.lower())]; return c[k][2 if end else 1]
INS = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else ROOT + "/out/instruments"
hc.INST.update({
    "vas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vns": ("Strings/Violin Section/susVib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "vno": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)", "p", "f", 0), "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12), "vns_s": ("Strings/Violin Section/Spic", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "vcz": ("Strings/Cello Section/pizzT", r"_([A-G]#?\d)_(v\d)_RR1", "v1", "v2", 12), "tuba": ("Brass/Tuba/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "tbn": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "horn": ("Brass/F Horn/sus", r"_sus_([A-G]#?\d)_(v\d)", "v1", "v2", 12)})
hc.PLUCK |= {"cbp", "vns_s", "vcz"}
hc.INST = {k: hc.INST[k] for k in "vln vla vc cb vcs cbs vas vns vns_s vno cbp vcz spc tbn horn tuba".split()}
bank = hc.Bank(INS + "/vsco")
VI = INS + "/vcsl/Idiophones/"; GLK, KAL = VI + "Struck Idiophones/Glockenspiel/", VI + "Plucked Idiophones/Kalimba, Kenya/"
BOWC = hc.V2 + "Idiophones/Struck Idiophones/Suspended Cymbal 1/susCymb1_bow_%d.wav"

seed = [31]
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

# ---- the solo violin as ONE FIDDLE: its vibrato measured and played out of it, the pitch one unbroken curve
def slide(notes, pick, sec, porta=.16, dip=.35, att=.09, vib=0.):
    """notes: (midi, start, length) in s from the passage's beginning; pick(midi) -> rate, mono recording, its pitch, first s that may be used"""
    n_ = int(sec * SR); u = np.arange(n_) / SR; p = np.full(n_, float(notes[0][0])); out = np.zeros(n_)
    for (m0, *_), (m1, t1, _) in zip(notes, notes[1:]): p += (m1 - m0) * .5 * (1 - np.cos(np.pi * np.clip((u - t1 + .7 * porta) / porta, 0, 1)))
    if vib: p += vib * np.sin(2 * np.pi * np.cumsum(5.1 + .5 * np.sin(2 * np.pi * .7 * u)) / SR) * np.clip((u % 1.7) / .5, 0, 1)
    for k, (m, t, d) in enumerate(notes):
        gap = k + 1 < len(notes) and notes[k + 1][1] - (t + d) > .03; last = k + 1 == len(notes)
        a = max(0, t - (.7 * porta if k and not (notes[k - 1][1] + notes[k - 1][2] < t - .03) else 0)); z = min(sec, t + d + (0 if gap or last else .02)); i0, i1 = int(a * SR), int(z * SR)
        if i1 - i0 < 200: continue
        r, x, k0, lo = pick(m); q = lo * r + np.cumsum(2 ** ((p[i0:i1] - k0) / 12) * r / SR); L, hi = len(x) - 2, len(x) - int(.12 * r); o = q > hi; w = max(1, hi - (lo + .15) * r); z_ = (q[o] - hi) % (2 * w); q[o] = np.where(z_ < w, hi - z_, hi - 2 * w + z_)
        i = np.clip(q.astype(int), 0, L); f = q - i; y = x[i] * (1 - f) + x[i + 1] * f; c = len(y); fi, fo = min(c // 2, int((att if not k or (notes[k - 1][1] + notes[k - 1][2] < t - .03) else .6 * porta) * SR)), min(c // 2, int((.12 if gap or last else .05) * SR))
        e = np.ones(c); e[:fi] *= np.sin(np.linspace(0, np.pi / 2, fi)); e[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo)); v = np.linspace(0, 1, c); out[i0:i1] += y * e * (1 - dip * (.5 + .5 * np.cos(2 * np.pi * np.clip(v, 0, 1))) * (1 if d > .25 else .4))
    return out
def st(x, late=.011, w=.18): d = int(late * SR); y = np.zeros_like(x); y[d:] = x[:-d]; return np.stack([x + w * y, x - w * y], 1)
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
def thin(m, sec, dip=.12, q="p", porta=.1): return st(slide([(m, 0, sec)], pick_fid(q), sec, porta=porta, dip=dip, att=.05), .007, .08)
def far(x, wet=.7, sec=2.4, lo=1900):                              # very far, wet: dark, and most of it room
    n = int(sec * SR); ir = np.random.RandomState(9).randn(n, 2) * np.exp(-np.arange(n) / SR * 2.1)[:, None]; ir = sosfilt(butter(2, [200, 2600], "band", fs=SR, output="sos"), ir, axis=0); ir /= np.sqrt((ir ** 2).sum(0))
    d = sosfiltfilt(butter(2, lo, "low", fs=SR, output="sos"), x, axis=0); w = np.stack([fftconvolve(d[:, c], ir[:, c])[:len(d)] for c in (0, 1)], 1); return (1 - wet) * d + wet * w * 2.2

# ---- THE CRADLE TUNE
TUNE = [(71, 2), (69, 1), (67, 2), (69, 1), (71, 2), (74, 1), (70, 2), (69, 1)]            # B4 A4 G4 A4 | B4 D5 Bb4 A4, in eighths of a 6/8 bar; the last one is held
MISS = [5, 2, 6, 1, 4, 7]                                                                  # the order in which the box loses its notes, one more with every ring of the bell
GL = {}
def glk(m):
    if not GL:
        for f in sorted(os.listdir(GLK)):
            if "_soft_" in f or "_medium_" in f:
                n = f.split("_")[2]; GL.setdefault(("s" if "_soft_" in f else "m"), []).append((midi(n.replace("G#", "G#")) + 12, f))
    return GL
KL = {}
def kal(m):
    if not KL:
        for f in sorted(os.listdir(KAL)):
            n = f.split("_")[3]; KL[f] = midi(n) + 12
    return KL
def rate_read(path, ratio, dur):
    r, a = wavfile.read(path); a = a.astype(float) / np.iinfo(a.dtype).max if a.dtype != np.float32 else a.astype(float); a = a.mean(1) if a.ndim > 1 else a
    a = a[int(max(0, np.argmax(np.abs(a) > .03 * np.abs(a).max()) - .004 * r)):]; n = int(dur * SR); pos = np.arange(n) * ratio * r / SR; i = np.minimum(pos.astype(int), len(a) - 2); f = pos - i
    return (a[i] * (1 - f) + a[i + 1] * f) * (pos < len(a) - 2)
def boxnote(m, dur=1.6, cents=0., hard=.8):
    """one tooth of a music box: glockenspiel (soft/medium) + kalimba tine of the same pitch, short and bright, a little out of tune"""
    m = m + cents / 100; g = glk(m); allg = [(k, f) for kk in ("s", "m") for k, f in g[kk]]; k, f = min(allg, key=lambda z: abs(z[0] - m)); x = rate_read(GLK + f, 2 ** ((m - k) / 12), dur)
    kf, kk = min(kal(m).items(), key=lambda z: abs(z[1] - m)); y = rate_read(KAL + kf, 2 ** ((m - kk) / 12), dur)
    e = np.exp(-np.arange(int(dur * SR)) / SR / (.55 + .25 * hard)); x = (x / (np.abs(x).max() + 1e-9) * hard + .75 * y / (np.abs(y).max() + 1e-9)) * e; x[-int(.05 * SR):] *= np.linspace(1, 0, int(.05 * SR))
    return st(x, .006, .14)
def box(name, t0, d, stop, db, miss_at=None, slow=None, up=12, loop=True, stem="tune"):
    """plays the tune from t0 with eighth d until stop (dead stop); miss_at = ring times of the bell: after each, d grows by `slow` and one more note is missing"""
    x = np.zeros((N, 2)); t = t0; seq = []; k = 0
    while t < stop - .02:
        nb = sum(1 for b in (miss_at or []) if b <= t + 1e-6); dd = d * (1 + (slow or 0) * nb)
        for j, (m, e8) in enumerate(TUNE):
            if t >= stop - .02: break
            if j not in MISS[:nb]:
                y = boxnote(m + up, 2.0 if j < 7 else 3.2, cents=22 * rnd(), hard=.85 if j % 3 == 0 else .7); i = int(t * SR); n = min(len(y), N - i, int((stop - t) * SR)); x[i:i + n] += y[:n] * (1. if j in (0, 4) else .8)
                seq.append(round(t, 3))
            t += e8 * dd
        if not loop: break
        t += 2 * dd                                                    # the tune breathes between two rounds
    k = int(.006 * SR); i1 = int(stop * SR); x[i1 - k:i1] *= np.linspace(1, 0, k)[:, None]; x[i1:] = 0
    lay(stem, 0, lvl(x, db)); ROWS.append((name, t0, stop, db)); return seq
def fiddle_tune(name, t0, d, last_hold_to, bend_at, stop, db, oct_=-12, vib=.14):
    """the family's tune on the solo fiddle: low, warm; the last note is held to bend_at and then bends down (wrong) until stop"""
    notes = []; u = 0
    for j, (m, e8) in enumerate(TUNE):
        a = u * d; ln = e8 * d
        if j == 7: ln = bend_at - t0 - a
        notes.append((m + oct_, a, ln + (.04 if j < 7 else 0))); u += e8
    sec = stop - t0; y = slide(notes, pick_fid("p"), sec, porta=.07, dip=.22, att=.07, vib=vib)
    # the wrong bend: after bend_at the pitch slips down a semitone and a half: the recording is read slower over the last stretch
    k0 = int((bend_at - t0) * SR); n = len(y) - k0
    if n > 0:
        pos = np.cumsum(2 ** (-1.6 * np.clip(np.arange(n) / (.7 * SR), 0, 1) / 12)); z = y[k0:]; i = np.minimum(pos.astype(int), n - 2); y = np.concatenate([y[:k0], z[i]])
    y = y[:int(sec * SR)]; y = st(y, .008, .1); y = y + .5 * sosfiltfilt(butter(1, [900, 3200], "band", fs=SR, output="sos"), y, axis=0)
    s = Seg(name, t0, db, stop, damp=.35, stem="tune", pres=.3); s.add(t0, y, 1.); s.end()

def hitone(name, t, end, db, low, brass, cluster, big=1., damp=.03):
    """a blow that ends hard: big drum, low brass, low strings"""
    s = Seg(name, t - .012, db, end, damp=damp, stem="pulse", pres=1.2, dense=1.6); s.drum(hc.BD % "fff_1", t - .012, 1. * big, dur=1.4, fade=.2); s.drum(hc.GIANT % "ff_1", t - .012, .8 * big, dur=1.3, rate=.75, fade=.2); s.drum(hc.TIMP % (2, "v4"), t - .008, .55 * big, dur=1.4, fade=.2); L = end - t + .01
    for n in low: s.note("cbs", n, t - .012, L, g=.8, swell=(1.4, .5), att=.003, rel=.02, loud=True, pan=.1); s.note("spc", midi(n) + 12, t - .012, .5, g=.9, att=.001, loud=True)
    for k, n in enumerate(brass): s.note("tuba" if midi(n) < 38 else "tbn", n, t - .012, L, g=.75, swell=(1.5, .55), att=.004, rel=.02, loud=True, pan=(-.25, .2, .35)[k % 3])
    for k, n in enumerate(cluster): s.note("vla" if midi(n) > 50 else "vc", n, t - .012, L, g=.55, swell=(1.4, .5), att=.003, rel=.02, loud=True, pan=(-.4, .4, 0)[k % 3])
    s.end()
def drum1(name, t, db, size, dur=1.2, bd="mp_1", deep=True):
    """one low drum on a knot: size 0..1 = soft ... enormous (bass drum + giant drum + timpani)"""
    s = Seg(name, t - .008, db, t + dur, damp=.25, stem="pulse", pres=1.2 + size); s.drum(hc.BD % bd, t - .008, .55 + .5 * size, dur=dur, fade=.3)
    if size > .25: s.drum(hc.GIANT % "ff_1", t - .008, .1 + .7 * size, dur=dur * .8, rate=.8, fade=.25)
    if size > .5: s.drum(hc.TIMP % (2, "v4"), t - .006, .6 * size, dur=dur, fade=.3)
    s.end()
def pulse2(name, a, b, bpm0, bpm1, db0, db1, n="D2", heavy=.4):
    """a low pulse (bass drum + a plucked double bass) that speeds up from bpm0 to bpm1 and gets louder; ends dead at b"""
    t = a; k = 0; ts = []
    while t < b - .06: ts.append(t); u = (t - a) / max(.1, b - a); t += 60 / (bpm0 + (bpm1 - bpm0) * u)
    for k, t in enumerate(ts):
        u = k / max(1, len(ts) - 1); s = Seg(f"{name} {k + 1}", t - .01, db0 + (db1 - db0) * u, min(b, t + .7), damp=.05, stem="pulse", pres=1.4)
        s.drum(hc.BD % ("f_1" if heavy > .5 or u > .6 else "mp_1"), t - .008, .7, dur=.8, fade=.3); s.drum(hc.GIANT % "ff_1", t - .008, .08 + .35 * heavy * (.5 + u), dur=.5, rate=.8, fade=.2); s.note("cbp", n, t, min(60 / bpm0, .7), g=.7, att=.001, rel=.2, loud=u > .4); s.end()
    ROWS.append((name + " (pulse)", a, b, db0))

# ==== 1: second 0.00 LOUD: a low string cluster swelling + ONE struck low gong, nothing before it.  2: the cluster hangs as one high thin string
z = S(2); s = Seg("1 low cluster + gong", 0, -9, z + .25, damp=.5, pres=2.0)
for inst, n, g, p in (("vcs", "D2", .8, -.2), ("cbs", "D#2", .8, .15), ("vc", "G#2", .5, -.35), ("vas", "A3", .45, .3), ("vcs", "D3", .5, .1)):
    s.note(inst, n, 0, z + .25, g=g, swell=(.7, 1.5), att=.004, rel=.3, loud=True, pan=p)
s.drum(hc.GONG % "ff", 0, 1., dur=z + .2, rate=.74, fade=.3, pan=-.1); s.drum(BOWC % 13, 0, .18, dur=z, rate=.62, swell=(1., .8), fade=.1, pan=.3); s.end()
a, z = S(2, .12), Q["hop3"][0] - .07; s = Seg("2 one high thin string", a, -28, z, damp=.04, pres=.2); s.add(a, thin(88, z - a), 1.); s.end()
# ==== 3: hop3: every hop = one heavy wet blow, strings step down with it (D, C#, C); "still tied": a low brass note
for k, t in enumerate(Q["hop3"]):
    nxt = Q["hop3"][k + 1] if k + 1 < len(Q["hop3"]) else S(4)
    hitone(f"3 hop {k + 1}", t, min(t + 1.0, nxt - .03), -10 - k, ("E2", "D2")[k % 2:][:1] + ("D1",), ("G1",) if k else (), ("D3", "A3") if k == 0 else ("C#3", "G#3"), big=.8, damp=.2)
a = W("L03", "still") - .05; z = min(E(3), VE("L03") + .55); s = Seg("3 still tied: low brass", a, -23, z, damp=.3, pres=.9); s.note("tuba", "G1", a, z - a, g=.7, swell=(.5, 1), att=.12, rel=.3, loud=True, pan=-.1); s.note("horn", "G2", a + .1, z - a - .1, g=.35, swell=(.3, 1), att=.2, rel=.3, pan=.25); s.end()
# ==== 4: the strings hold their breath, one small plucked note at hide4.  5: listen5 EVERYTHING stops; tip5 -> ankle5: one string drawn tight
a, z = S(4, .1), Q["listen5"] - .02; s = Seg("4 holding breath", a, -30, z, damp=.02, pres=.9); s.note("vcs", "D2", a, z - a, g=.5, swell=(.3, .7), att=.5, rel=.02, pan=-.2); s.note("vas", "A3", a + .3, z - a - .3, g=.3, swell=(.2, .6), att=.6, rel=.02, pan=.3); s.end()
s = Seg("4 hide4 plucked", Q["hide4"] - .02, -21, Q["hide4"] + 1.4, damp=.4, stem="pluck", pres=.4); s.note("vcz", "A3", Q["hide4"], 1.3, g=.9, att=.001, loud=True, pan=.2); s.end()
a, z = Q["tip5"], Q["ankle5"] - .01; s = Seg("5 tip5-ankle5 tightening", a, -29, z, damp=.005, pres=.4); s.add(a, st(slide([(80, 0, (z - a) / 2), (82.5, (z - a) / 2, (z - a) / 2)], pick_fid("p"), z - a, porta=(z - a) / 2, dip=.05, att=.3) * np.geomspace(.12, 1, int((z - a) * SR)), .007, .1), 1.); s.end()
# ==== 6: knot1: ONE soft low drum.  7: the family sings it: the tune on the solo fiddle, low and warm.  8: the last note bends down wrong at earth8
drum1("6 knot1", Q["knot1"], -17, .1, dur=1.0)
fiddle_tune("7 the tune, solo fiddle", S(7, .2), .40, Q["earth8"], Q["earth8"], S(9, .02), -21)
# ==== 11: knot2 (bigger drum), knot3 (two drums, bigger); then a pulse 72 -> 100 bpm in low strings; shut11 HIT; the pulse goes on.  12: strings climbing.  13: twist13: the high strings scream, short.  14: letgo14 EVERYTHING stops
drum1("11 knot2", Q["knot2"], -14, .45, dur=1.2, bd="f_1"); drum1("11 knot3 a", Q["knot3"], -12, .6, dur=1.0, bd="f_1"); drum1("11 knot3 b", Q["knot3"] + .21, -10.5, .75, dur=1.3, bd="ff_1")
a, z = Q["out11"] - .1, Q["letgo14"] - .012
pulse2("11 pulse 72-100", a, z, 72, 100, -22, -14, "D2", heavy=.35)
s = Seg("11 pulse: low strings", a, -24, z, damp=.01, pres=1.4); bows(s, "vcs", "D2", a, z, step=1.2, g=.45, lo=.5, bend=1.5, g1=.7, att=.12, pan=-.2); bows(s, "cbs", "D#2", a, z, step=1.5, g=.35, lo=.5, bend=1., g1=.55, pan=.2); s.end()
hitone("11 SHUT11", Q["shut11"], Q["shut11"] + .9, -8, ("D1", "D2"), ("D1", "G#2", "D2"), ("D#3", "D3", "A3"), big=1., damp=.15)
a, z = S(12, .05), Q["twist13"] - .005; d = z - a; s = Seg("12 strings climbing", a, -20, z, damp=.005, pres=.9)
for inst, n, gl, g, p in (("vas", "A3", 7, .5, -.3), ("vns", "E4", 8, .45, .35), ("vcs", "G2", 5, .55, 0), ("vns", "B4", 9, .3, .4)): s.note(inst, n, a, d, g=g, swell=(.25, 1.5), glide=gl, att=.3, rel=.004, loud=True, pan=p)
s.end()
a, z = Q["twist13"], min(Q["twist13"] + .75, Q["letgo14"] - .02); s = Seg("13 twist13: they scream", a - .01, -11, z, damp=.1, pres=.5, dense=1.2)
for inst, n, gl, g, p in (("vns", "E5", 1.2, .6, -.3), ("vns", "F5", 1.5, .55, .35), ("vas", "B4", 1.6, .5, 0)): s.note(inst, n, a, z - a, g=g, swell=(1.5, .6), glide=gl, att=.004, rel=.05, loud=True, pan=p)
s.add(a, thin(94, z - a, q="f") * 1.0, .7); s.end()
a, z = Q["twist13"] + .5, Q["letgo14"] - .012; s = Seg("13 tension", a, -22, z, damp=.01, pres=.6); s.note("vas", "B4", a, z - a, g=.4, swell=(.5, .9), glide=.6, att=.2, rel=.004, loud=True, pan=.3); s.note("vcs", "A2", a, z - a, g=.5, swell=(.6, 1), att=.1, rel=.004, loud=True, pan=-.2); s.end()
# ==== 14: stroke14: one tender low cello note, unsure.  15: lift15: a high string from nothing, gone before the knocks
a, z = Q["stroke14"][0] + .12, S(15, .4); s = Seg("14 one tender low note", a, -22, z, damp=.5, pres=.8); s.note("vcs", "A2", a, z - a, g=.6, swell=(.45, 1.1), glide=-.4, att=.5, rel=.4, pan=-.1); s.note("vas", "E3", a + .5, z - a - .5, g=.18, swell=(.2, 1), att=.7, rel=.4, pan=.25); s.end()
a, z = Q["lift15"], Q["knock16"][0] - .08; y = thin(90, z - a, q="p", dip=.05, porta=.2) * np.geomspace(.03, 1, int((z - a) * SR))[:, None]; s = Seg("15 a high string from nothing", a, -26, z, damp=.05, pres=.2); s.add(a, y, 1.); s.end()
# ==== 16: knock16 and then rain only; one held low note under "Nobody opened"
a, z = W("L16", "nobody") - .05, S(17, .0) - .04; s = Seg("16 held low note", a, -25, z, damp=.5, pres=1.0); s.note("vcs", "D2", a, z - a, g=.55, swell=(.3, 1), att=.5, rel=.5, pan=-.15); s.end()
# ==== 17 to 19: NO music.  20: a small warm cello, two notes on "She always comes" (the same two come back at 34, an octave lower and wrong)
for k, (n, w) in enumerate((("A3", "she"), ("G3", "comes"))):
    a = W("L20", w) - .02; z = (W("L20", "comes") if k == 0 else VE("L20") + .7); s = Seg(f"20 cello note {k + 1}", a, -23, z + (.25 if k == 0 else 0), damp=.3, pres=.9); s.note("vcs", n, a, z - a + .25, g=.6, swell=(.6, 1), att=.12, rel=.3, pan=-.1); s.end()
# ==== 21: knot4: the fourth drum, low strings under it.  touch21: a low drum pulse 60 starts, till the steps stop at stop23 (dead)
drum1("21 knot4", Q["knot4"], -10.5, .85, dur=1.4, bd="ff_1")
a, z = Q["knot4"], Q["stop23"] - .01; s = Seg("21 low strings under", a, -24, z, damp=.01, pres=1.4); s.note("vcs", "D2", a, z - a, g=.5, swell=(.7, 1.1), att=.1, rel=.004, glide=1.2, loud=True, pan=-.2); s.note("cbs", "D2", a, z - a, g=.4, swell=(.6, 1), att=.2, rel=.004, pan=.2); s.end()
pulse2("21 pulse 60", Q["touch21"], Q["stop23"] - .01, 60, 60, -21, -16, "D2", heavy=.3)
a, z = Q["dig22"], Q["stop23"] - .01; s = Seg("22 one string tightens", a, -27, z, damp=.005, pres=.6); s.note("vas", "A#3", a, z - a, g=.4, swell=(.3, 1.4), glide=2, att=.4, rel=.004, loud=True, pan=.3); s.end()
# ==== 23: the door opens, the warm light: ONE soft warm chord that is a little too sweet (a major seventh)
a, z = Q["stop23"] + .55, Q["box24"] - .08; s = Seg("23 warm light, one sweet chord", a, -28, z, damp=.25, pres=.5)
for inst, n, p in (("vcs", "C3", -.3), ("vas", "G3", .2), ("vas", "B3", -.2), ("vns", "E4", .3), ("vns", "G#4", .1)): s.note(inst, n, a, z - a, g=.45, swell=(.35, 1), att=.5, rel=.25, pan=p)
s.end()
# ==== 24, 25: the MUSIC BOX from box24: a little too slow, out of tune, sweet; the bell slows it, one more note missing with every ring; it stops dead with the bell at 26
BELL = Q["bell25"]; BOXSEQ = box("24 THE MUSIC BOX", Q["box24"], .36, S(26) - .004, -19, miss_at=BELL, slow=.08)
# ==== 26 to 28: no music.  29: pull29 twice, strings stacked tighter and tighter; rip29 = the biggest blow; everything falls away at once
a, z = S(29), Q["rip29"] - .012; s = Seg("29 stacked tighter", a, -22, z, damp=.004, pres=1.0); P = Q["pull29"]
for k, (inst, n, gl, g, t0, p) in enumerate((("vcs", "D2", 3, .55, a, -.2), ("cbs", "D#2", 2, .5, a + .3, .2), ("vas", "A3", 4, .45, P[0] - .1, -.35), ("vns", "E4", 5, .4, P[0] + .1, .35), ("vns", "B4", 6, .38, P[1] - .1, 0), ("vns", "F#5", 7, .35, P[1] + .15, .4))):
    s.note(inst, n, t0, z - t0, g=g * (.7 + .15 * k), swell=(.15, 1.6), glide=gl, att=.35, rel=.004, loud=True, pan=p)
s.end()
t = Q["rip29"]; L = min(2.2, E(29) - t - .05)
s = Seg("29 RIP: the biggest blow", t - .015, -4.5, t + L, damp=.5, stem="pulse", pres=1.6, dense=1.5); s.drum(hc.BD % "fff_1", t - .012, 1.1, dur=1.6, fade=.3); s.drum(hc.GIANT % "ff_1", t - .012, 1., dur=1.5, rate=.7, fade=.3); s.drum(hc.TIMP % (2, "v4"), t - .008, .8, dur=1.6, fade=.3); s.drum(hc.GONG % "fff", t - .012, .5, dur=1.8, rate=.6, fade=.3)
for inst, n, g, p in (("cbs", "D1", .9, 0), ("cbs", "D2", .7, .15), ("tuba", "D1", .9, -.1), ("tbn", "A1", .7, .25), ("tbn", "D2", .7, -.3), ("horn", "A2", .6, .35), ("vcs", "D2", .8, -.2), ("vcs", "A2", .7, .2), ("vas", "D3", .55, .3), ("vns", "F#4", .45, -.4), ("vns", "A5", .3, .4)): s.note(inst, n, t - .012, L, g=g, swell=(1.6, .05), att=.005, rel=.4, loud=True, pan=p)
s.end()
# ==== 30: breath30, one warm open string chord, very soft.  31: NO closing chord: fall31, then the run: drum 140
a, z = Q["breath30"] + .55, S(31) + .02; s = Seg("30 one warm open chord", a, -30, z, damp=.45, pres=.4)
for inst, n, p in (("vcs", "D3", -.3), ("vas", "A3", .2), ("vns", "E4", .3), ("vno", "A4", -.1)): s.note(inst, n, a, z - a, g=.4, swell=(.25, 1), att=.8, rel=.4, pan=p)
s.end()
def panic(name, a, z, db, bpm=140):
    q = 60 / bpm / 2; s = Seg(name, a - .008, db, z, damp=.01, pres=1.3); t = a; k = 0
    while t < z - .06:
        s.note("spc", midi(("D2", "D2", "D#2", "D2", "G#2", "D2", "G2", "D#2")[k % 8]), t, .3, g=1. if k % 4 == 0 else .65, att=.001, loud=True, pan=-.1); s.note("vns_s", midi(("D4", "D#4")[k % 2]), t, .25, g=.4, att=.001, loud=True, pan=.35); t += q; k += 1
    s.note("vla", 57, a, z - a, g=.4, swell=(.5, 1.3), glide=2, att=.05, rel=.006, loud=True, pan=-.35); s.end(); s = Seg(name + ", drum", a - .01, db - 1, z, damp=.01, stem="pulse", pres=1.); t = a; k = 0
    while t < z - .06: s.drum(hc.BD % "f_1", t - .008, .8 if k % 2 == 0 else .4, dur=.5, fade=.2); s.drum(hc.GIANT % "ff_1", t - .008, .4 if k % 2 == 0 else .15, dur=.4, rate=.85, fade=.2); t += 60 / bpm; k += 1
    s.end()
panic("31 the run, 140", Q["run31"], Q["crack32"] - .015, -15)
# ==== 32: crack32: everything holds still; one high string, a quarter tone at a time until down32; stops dead before the scream.  33: NOTHING under her voice
a, z = Q["crack32"] + .08, S(33) - .03; K = max(3, int((z - a) / .45)); y = slide([(76 + .5 * k, k * (z - a) / K, (z - a) / K) for k in range(K)], pick_fid("p"), z - a, porta=.12, dip=.05, att=.3) * np.geomspace(.1, 1, int((z - a) * SR)); s = Seg("32 one high string", a, -28, z, damp=.006, pres=.2); s.add(a, st(y, .007, .1), 1.); s.end()
# ==== 34: hummed far away (the fiddle, wet), the two cello notes of 20 come back an octave lower, the second wrong.  35: the box again, broken off at finger35, then nothing
hum0 = max(S(34) + .6, VE("L33") + .5 + .5)
a, z = hum0, Q["rise34"] - .01; hs = Seg("34 hummed far away", a, -34, z + .4, damp=.5, stem="tune", pres=0.); hd = .36
nt = []; u = 0
for j, (m, e8) in enumerate(TUNE[:4]): nt.append((m - 12, u * hd, e8 * hd + .03)); u += e8
y = st(slide(nt, pick_fid("p"), z + .4 - a, porta=.09, dip=.3, att=.15, vib=.18), .008, .1); y = far(y, .6) * np.geomspace(.2, 1, len(y))[:, None]; hs.add(a, y, 1.); hs.end()
for k, (n, dt, ln) in enumerate((("A2", 0, .9), ("G#2", .85, 1.6))):
    a = Q["rise34"] + dt; s = Seg(f"34 rise34 cello {k + 1}", a, -22 - 2 * k, a + ln, damp=.3, pres=1.0); s.note("vcs", n, a, ln, g=.6, swell=(.6, 1), att=.2, rel=.3, pan=-.15); s.end()
dB = .30; b0 = Q["finger35"] - 7.6 * dB
box("35 THE MUSIC BOX, broken off", b0, dB, Q["finger35"], -19, loop=False)

SC = {}; TMP = f"{ROOT}/out/legend-pcg/a1"; os.makedirs(TMP, exist_ok=True)
for k, o in STEMS.items():
    g = min(1.0, .89 / (np.abs(o).max() + 1e-9)); SC[k] = round(float(g), 4); tmp = f"{TMP}/{k}.wav"; wavfile.write(tmp, SR, (o * g).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "5", f"{HERE}/{k}.ogg"], check=True)
json.dump({"end": END, "cues": Q, "scale": SC, "boxseq": BOXSEQ, "box35": round(b0, 3), "segments": [[n, round(float(a), 3), round(float(b), 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in ROWS: print(f"{r[0]:34s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]:.1f} dB")
print("scale", SC)
