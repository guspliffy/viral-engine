#!/usr/bin/env python3
# Eglė, Queen of Serpents: THE SCORE, from notes. Recorded instruments only: no synth, no hum. ONE PIECE OF MUSIC through the whole film (Jonny, 30 Dec 2026); it is gone only in 14 and from her breath in 18 to the boat's end in 20.
# (Helpers from ../../satori/sound/score.py)  strings, brass, drums: VSCO 2 CE (CC0) https://github.com/sgossner/VSCO-2-CE | the kankles (Lithuanian zither) = a concert harp plucked dry, recorders: VCSL (CC0) https://github.com/sgossner/VCSL
#   get them: git clone --depth 1 <address> out/instruments/{vsco,vcsl}; then  nice -n 19 /tmp/vv/bin/python3 storyboards/series/legend/egle-new/sound/score.py [out/instruments]
# -> sound/{orch,drum,pluck,solo}.ogg + score.json. EVERY position comes from timing.json; then run ../eq-mix.mjs.
# THE LULLABY (our own, not a folk song), D minor: A F G E | F D E A,  under it the kankles rocks: D A F' A D' A. THE NAME, three notes: A C' A, the way you call somebody across water.
#   1 uncle's lullaby | 5 cello: the legend | 14 nothing | 17 it lies under water | 18-20 nothing | 21 all of it | 22 the cello speaks with him | 24 he gives up: the lullaby | 26 cut | 27 in pieces | 30 the name, full of hope
#   31 the name falls | 32 cello alone | 34 = 1 | 36 one string | 37 it runs and stops at her mouth | 40 strings: Mama | 41 = 1 | 42 the lullaby trembles; its last note is missing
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
def FR(n, k, s=0.0): return next(f[1] for f in SH[n]["framings"] if f[0] == k) + s
V0 = lambda i: LN[i]["voiced"][0][0]
VE = lambda i: LN[i]["voEnd"]
def WD(i, w, last=False): c = [x[1] for x in LN[i]["words"] if w in x[0].lower()]; return (c[-1] if last else c[0]) if c else V0(i)
INS = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else ROOT + "/out/instruments"
hc.INST.update({
    "vas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vns": ("Strings/Violin Section/susVib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "vno": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)", "p", "f", 0), "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12), "vcp": ("Strings/Cello Section/pizzT", r"_([A-G]#?\d)_(v\d)_RR1", "v1", "v2", 12),
    "tuba": ("Brass/Tuba/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "tbn": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "horn": ("Brass/F Horn/sus", r"_sus_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "cl": ("Woodwinds/Clarinet/susLong", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "bsn": ("Woodwinds/Bassoon/vib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "rec": (hc.V2 + "Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib", r"_([A-G]#?\d)_(rr1)", "rr1", "rr1", 12), "brec": (hc.V2 + "Aerophones/Edge-blown Aerophones/Baroque Bass Recorder/SusVib", r"_([A-G]#?\d)_(rr1)", "rr1", "rr1", 12),
    "harp": (hc.V2 + "Chordophones/Composite Chordophones/Concert Harp", r"KSHarp_([A-G]#?\d)_(mf|f)\d", "mf", "f", 0)})
hc.PLUCK |= {"cbp", "vcp", "harp", "lut"}
hc.INST = {k: hc.INST[k] for k in "lut rec brec harp vln vla vc cb vcs cbs vas vns vno cbp vcp spc tbn horn tuba cl bsn".split()}
bank = hc.Bank(INS + "/vsco")
OFF = dict([("B1", .04), ("B2", .27), ("B3", -.05), ("B4", -.1), ("C#2", .3), ("C#3", .55), ("C#4", -.04), ("D#2", .3), ("D#3", .12), ("D#4", .02), ("F#2", .2), ("F#3", -.07), ("F#4", -.08), ("G#2", .24), ("G#3", -.04), ("G#4", -.02)])
bank.notes["lut"] = [(m + OFF.get(os.path.basename(p).split("_")[0], 0), v, p) for m, v, p in bank.notes["lut"]]   # its strings are up to .6 of a semitone off their names (measured in oiwa/sound/score.py)
VI = hc.V2 + "Idiophones/Struck Idiophones/"; BOWC, BOWI = VI + "Suspended Cymbal 1/susCymb1_bow_%d.wav", VI + "Brake Drum/BrakeDrum%d_Bowed_rr%d_Mid.wav"

seed = [41]
def rnd(): seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
N = int(round(END * SR)); STEMS = {k: np.zeros((N, 2)) for k in ("orch", "drum", "pluck", "solo")}; ROWS = []
def lay(stem, t0, x):
    o = STEMS[stem]; i = int(round(t0 * SR))
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), N - i)
    if n > 0: o[i:i + n] += x[:n]
def lvl(x, db): w = int(.4 * SR); m = np.pad(x.mean(1), w); c = np.cumsum(m * m); return x * 10 ** (db / 20) / (np.sqrt((c[w:] - c[:-w]).max() / w) + 1e-12)
class Seg:
    """one passage: t0 on the board; stop = its end (damp = how fast); db = level of its loudest 400 ms; pres = more of the bow and wood (400-3200 Hz) so that low strings are heard on a phone"""
    def __init__(s, name, t0, db, stop, damp=.05, stem="orch", pres=0., dense=0.):
        s.name, s.t0, s.db, s.stop, s.damp, s.stem, s.pres, s.dense = name, max(0, t0), db, min(stop, END), damp, stem, pres, dense; s.c = hc.Cue(bank, max(.1, s.stop - s.t0))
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
        if len(x) < 100: return
        k = min(len(x), int(s.damp * SR)); x[-k:] *= np.cos(np.linspace(0, np.pi / 2, k))[:, None]
        if s.pres: x = x + s.pres * sosfiltfilt(butter(1, [400, 3200], "band", fs=SR, output="sos"), x, axis=0)
        if s.dense: x = np.tanh(x * s.dense / np.abs(x).max()) / np.tanh(s.dense)
        lay(s.stem, s.t0, lvl(x, s.db)); ROWS.append((s.name, s.t0, s.stop, s.db))
XF = .28                                                       # every passage runs this long into the next one: no hole at a cut
def chords(name, a, z, db, seq, pres=.9, damp=XF, over=XF, step=1.7, stem="orch"):
    """seq: (weight, [(inst, note, gain, pan) ...]); every chord is bowed anew, a long one gets a new bow every `step` s; each bow swells: it breathes, it never drones"""
    s = Seg(name, a - .02, db, z + over, damp=damp, stem=stem, pres=pres); W = sum(w for w, _ in seq); t = a
    for k, (w, notes) in enumerate(seq):
        d = (z - a) * w / W; e = d + (over if k == len(seq) - 1 else .14)
        for j, (inst, n, g, pan) in enumerate(notes):
            m = max(1, round(e / (step * (1 + .1 * j)))); q = e / m
            for i in range(m): s.note(inst, n, t + i * q - .02, q + (.12 if i < m - 1 else 0), g=g * (1 + .08 * rnd()), swell=(.7, 1.12) if (i + j) % 2 == 0 else (1.12, .72), att=.09, rel=.16, loud=g > .52, pan=pan)
        t += d
    s.end()
LO = lambda *n: [("vcs", x, .55 - .06 * i, (-.2, .15, .3)[i % 3]) for i, x in enumerate(n)]
MD = lambda *n: [("vas", x, .4, (.25, -.3, .05)[i % 3]) for i, x in enumerate(n)]
HI = lambda *n: [("vns", x, .26, (-.35, .35, 0)[i % 3]) for i, x in enumerate(n)]
CB = lambda n, g=.5: [("cbs", n, g, .05)]

# ---- a line that SLIDES from note to note on one player: solo violin (thin, high) or SOLO CELLO (real single notes, fx/vc-*)
def ogg(n): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{HERE}/../../frau-trude/sound/fx/{n}.ogg", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
VC = [(m, ogg(n)) for m, n in ((36.13, "vc-c2"), (41.86, "vc-fs2"), (48.13, "vc-c3"), (51.10, "vc-ds3"), (67.12, "vc-g4"), (72.08, "vc-c5"))]
VC = [(m, x / (np.sqrt((x[int(.4 * SR):int(2.4 * SR)] ** 2).mean()) + 1e-9) * .1) for m, x in VC]
VC_G = sosfiltfilt(butter(2, 700, "low", fs=SR, output="sos"), VC[4][1])[int(.35 * SR):] * 1.4   # its bow noise and 4th, 5th partial are louder than its tone: taken off
def pick_vc(m): k, x = VC[1] if m < 47 else (VC[4][0], VC_G) if m < 69 else VC[5]; return SR, x, k, .02   # c2, c3 and ds3 have hardly any first partial and sound like a warbling synth: not used
def pick_vno(m):
    z = [z for z in bank.notes["vno"] if z[1] == "p"]; b = min(z, key=lambda z: abs(z[0] - m)); r, a = bank.load(b[2], True); return r, a.mean(1), b[0], .02
def pick_rec(m):
    k = "rec" if m >= 60 else "brec"; b = min(bank.notes[k], key=lambda z: abs(z[0] - m)); r, a = bank.load(b[2], True); return r, a.mean(1), b[0], .03
def slide(notes, pick, sec, porta=.16, dip=.35, att=.09, bend=0.):
    """notes: (midi, start, length, gain) in s from the passage's beginning; bend = semitones over the whole length"""
    n_ = int(sec * SR); u = np.arange(n_) / SR; p = np.full(n_, float(notes[0][0])); out = np.zeros(n_)
    for (m0, *_), (m1, t1, *_) in zip(notes, notes[1:]): p += (m1 - m0) * .5 * (1 - np.cos(np.pi * np.clip((u - t1 + .7 * porta) / porta, 0, 1)))
    p += bend * (u / sec) ** 1.5
    for k, (m, t, d, g) in enumerate(notes):
        gap = k + 1 < len(notes) and notes[k + 1][1] - (t + d) > .03; last = k + 1 == len(notes); fresh = not k or notes[k - 1][1] + notes[k - 1][2] < t - .03
        a = max(0, t - (0 if fresh else .7 * porta)); z = min(sec, t + d + (0 if gap or last else .02)); i0, i1 = int(a * SR), int(z * SR)
        if i1 - i0 < 200: continue
        r, x, k0, lo = pick(m); q = lo * r + np.cumsum(2 ** ((p[i0:i1] - k0) / 12) * r / SR); L, hi = len(x) - 2, len(x) - int(.3 * r); o = q > hi; w = max(1, hi - (lo + .4) * r); z_ = (q[o] - hi) % (2 * w); q[o] = np.where(z_ < w, hi - z_, hi - 2 * w + z_)
        i = np.clip(q.astype(int), 0, L); f = q - i; y = x[i] * (1 - f) + x[i + 1] * f; c = len(y); fi, fo = min(c // 2, int((att if fresh else .6 * porta) * SR)), min(c // 2, int((.16 if gap or last else .05) * SR))
        e = np.ones(c); e[:fi] *= np.sin(np.linspace(0, np.pi / 2, fi)); e[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo)); v = np.linspace(0, 1, c); out[i0:i1] += g * y * e * (1 - dip * (.5 + .5 * np.cos(2 * np.pi * v)) * (1 if d > .25 else .4))
    return out
def st(x, late=.011, w=.18): d = int(late * SR); y = np.zeros_like(x); y[d:] = x[:-d]; return np.stack([x + w * y, x - w * y], 1)
def solo(name, a, notes, db, pick=pick_vc, pres=.4, damp=XF, porta=.16, bend=0., dip=.35, stop=None, att=.09):
    """notes: (name, start on the board, length, gain)"""
    z = stop or max(t + d for _, t, d, _ in notes); s = Seg(name, a, db, z, damp=damp, pres=pres); s.add(a, st(slide([(midi(n) if isinstance(n, str) else n, t - a, d, g) for n, t, d, g in notes], pick, z - a, porta=porta, bend=bend, dip=dip, att=att))); s.end()
def thin(name, a, z, n, db, bend=0., damp=.2, att=.25, step=2.6):
    """one very high string (solo violin), a new bow every `step` s"""
    m = midi(n) if isinstance(n, str) else n; k = max(1, round((z - a) / step)); q = (z - a) / k; solo(name, a, [(m, a + i * q, q, 1.) for i in range(k)], db, pick=pick_vno, pres=0, damp=damp, bend=bend, dip=.3, stop=z, att=att)

# ---- plucks; a plucked note is set by where it is HEARD to begin
def sample(inst, m, q):
    z = [z for z in bank.notes[inst] if z[1] == q] or bank.notes[inst]; k = min(z, key=lambda z: abs(z[0] - m)); r, a = bank.load(k[2], False); return r, a.mean(1)[int(.004 * r):], k[0]
def pluck(n, dur, inst="harp", q="mf", body=0.):
    N_ = int(dur * SR); m = midi(n) if isinstance(n, str) else n; x = np.zeros(N_)
    for ins, mm, g, qq in ((inst, m, 1., q), ("cbp", m - 12, body, "v3")):
        if not g: continue
        r, a, k0 = sample(ins, mm, qq); pos = np.arange(N_) * 2 ** ((mm - k0) / 12) * r / SR; L = len(a) - 2; ok = pos < L; i = np.minimum(pos.astype(int), L); f = pos - i; y = (a[i] * (1 - f) + a[i + 1] * f) * ok; x += g * y / (np.abs(y).max() + 1e-9)
    a, z = int(.0012 * SR), min(N_, int(min(.6, dur / 3) * SR)); x[:a] *= np.linspace(0, 1, a); x[-z:] *= np.linspace(1, 0, z) ** 2; return st(x, .012, .14)
def front(x):
    y = sosfiltfilt(butter(2, 150, "high", fs=SR, output="sos"), x[:int(.12 * SR)].mean(1)); e = np.sqrt(np.convolve(y * y, np.ones(132) / 132, "full")[131:]); g = e[176:4000] - e[:3824]; k = int(np.argmax(g > .5 * g.max())); return (k + int(np.argmax(g[k:k + 176])) + 176) / SR
def pan2(x, p): return x * [min(1, 1 - p), min(1, 1 + p)]
def PL(t, n, db, dur=1.4, inst="harp", p=0., body=0., stop=None, q="mf"):
    x = pluck(n, dur, inst, q, body); f = front(x)
    if stop: x = x[:max(200, int((stop - t + f) * SR))].copy(); z = min(len(x), int(.03 * SR)); x[-z:] *= np.linspace(1, 0, z)[:, None]
    lay("pluck", t - f, pan2(lvl(x, db), p))
def grid(a, z, beat): n = max(1, round((z - a) / beat)); return [a + (z - a) * i / n for i in range(n)], (z - a) / n
def pizz(name, ts, notes, db, dur=.9, p=0., body=.0, inst="cbp", q="v3", stop=None):
    for k, t in enumerate(ts): PL(t, notes[k % len(notes)], db + (1.5 if k % 2 == 0 else -1), dur, inst, p, body, stop, q)
    if len(ts): ROWS.append((name, ts[0], ts[-1], db))

def drums(name, t, db, p="ff_1", giant=.0, z=None, rate=1.):
    s = Seg(name, t - .01, db, z or t + 2.2, damp=.5, stem="drum", pres=1.); s.drum(hc.BD % p, t - .008, .9, dur=2., fade=.8, rate=rate); s.drum(hc.TIMP % (2, "v3"), t - .006, .5, dur=2., fade=.8)
    if giant: s.drum(hc.GIANT % "ff_1", t - .008, giant, dur=2.2, rate=.8, fade=.8)
    s.end()
def trem(name, a, z, db, ns, sw=(.3, 1.2), damp=.1, glide=0., pres=.5):
    """many short bows: strings that shiver"""
    s = Seg(name, a - .02, db, z + damp, damp=damp, pres=pres); t, k = a, 0
    while t < z + damp - .02:
        u = (t - a) / max(.1, z - a); g = sw[0] + (sw[1] - sw[0]) * u
        for j, (i, n) in enumerate(ns): s.note(i, midi(n) + glide * u, t, .13, g=.45 * g, att=.012, rel=.04, loud=g > .8, pan=(-.35, .35, 0, .2)[j % 4])
        t += .083 + .006 * rnd(); k += 1
    s.end()
def says(notes, t, e, tr=0):
    o = []
    for n, l in notes: o.append((midi(n) + tr, t, l * e)); t += l * e
    return o
def sings(name, notes, t, e, db, pick, tr=0, att=.06, pres=.3, stop=None, porta=.12, damp=.3):
    q = says(notes, t, e, tr); solo(name, t - .02, [(m, u, d * 1.02, 1. if i % 2 == 0 else .85) for i, (m, u, d) in enumerate(q)], db, pick=pick, pres=pres, att=att, porta=porta, stop=stop or q[-1][1] + q[-1][2] + .35, damp=damp)
def under(name, a, z, db, n="D2", up="A2", pres=1.4, sw=(.5, 1.), damp=.35, loud=False):   # ONE long low bow under its voice: friendly, near
    s = Seg(name, a, db, z, damp=damp, pres=pres); s.note("cbs", n, a, z - a, g=.55, swell=sw, att=.3, rel=.3, loud=loud, pan=.05); s.note("vcs", up, a + .08, z - a - .08, g=.4, swell=sw, att=.35, rel=.3, loud=loud, pan=-.15); s.end()
def steps(name, ts, db, rate=.9, giant=True, fade=.5, grow=0.):                  # a big drum far away, one soft blow each
    if not len(ts): return
    s = Seg(name, ts[0] - .02, db, ts[-1] + 1.4, damp=.5, stem="drum", pres=1.2)
    for k, t in enumerate(ts): s.drum((hc.GIANT % "f_1") if giant else (hc.BD % "mp_1"), t, .5 * (1 + grow * k / max(1, len(ts) - 1)), dur=1.2, rate=rate, fade=fade)
    s.end()
# ==== the kankles and the lullaby
H = lambda t, n, db, dur=1.9, p=-.1, stop=None, q="mf", body=0.: PL(t, n, db - 3, dur, "harp", p, body, stop, q)
ROCK, LOWR = ("D3", "A3", "F4", "A3", "D4", "A3"), ("D2", "A2", "D3", "A2", "F3", "A2")
def rock(name, a, z, e, db, pat=ROCK, first=0, tr=0, dur=1.6, stop=None, skip=(), acc=2., grow=0.):
    ts, q = grid(a, z, e); n = len(ts)
    for k, t in enumerate(ts):
        i = (k + first) % 6
        if i in skip: continue
        H(t + .007 * rnd(), midi(pat[i]) + tr, db + (acc if i == 0 else 0) + grow * k / max(1, n) + .7 * rnd(), dur, -.22 + .08 * i, stop)
    ROWS.append((name, a, z, db))
LUL = (("A4", 2), ("F4", 1), ("G4", 2), ("E4", 1), ("F4", 2), ("D4", 1), ("E4", 2), ("A3", 3)); NAME = (("A4", 1), ("C5", 1), ("A4", 2.4))
def tune(name, notes, t, e, db, tr=0, stop=None, p=.15, skip=()):
    for k, (m, u, d) in enumerate(says(notes, t, e, tr)):
        if k not in skip: H(u, m, db, max(1.8, d + 1.1), p, stop)
    ROWS.append((name, t, t + e * sum(l for _, l in notes), db))
Dm, Bb, Gm, Am, Cc, Fm = LO("D2", "A2") + CB("D2"), LO("A#1", "F2") + CB("A#1"), LO("G2", "D3") + CB("G1"), LO("A1", "E2") + CB("A1"), LO("C2", "G2") + CB("C2"), LO("F2", "C3") + CB("F1")

# ==== 1: his lullaby, from the first instant; the blade: one thin string
rock("1 the lullaby rocks", .02, S(2), .225, -22)
tune("1 the lullaby", LUL[:5], V0("L01") + .02, .225, -20)
chords("1 low strings", 0, S(2), -25, [(1, Dm + MD("A3")), (1, Gm + MD("A#3"))], pres=1.5)
thin("1 the blade", Q["glint1"], S(2) + .1, "A5", -33, att=.3)
# ==== 2: she calls; the strings wait; under the water nothing but one low bow
chords("2 the strings wait", S(2), FR(2, "B"), -27, [(1, Dm + MD("F3", "A3"))], pres=1.2); H(VE("L02") + .02, "D4", -21, 1.8); under("2 he sleeps", FR(2, "B") - .1, S(3) + .15, -23, "D2", "A2", damp=.3); H(FR(2, "B") + .1, "D2", -19, 2.4, 0, body=.5)
# ==== 3, 4: the rule: held chords, one string before every part; what tells it must tremble: the strings tremble
rock("3 slower", S(3), S(4), .3, -23, skip=(1, 3))
chords("3 he asks", S(3), S(4), -26, [(1, Bb + MD("D3", "F3")), (1, Am + MD("C3", "E3"))], pres=1.2); H(FR(3, "B"), "E4", -20)
a = WD("L04", "trembl") - .05; chords("4 not allowed", S(4), a, -27, [(1, Dm + MD("F3")), (1, Gm + MD("G3"))], pres=1.1); [H(t, n, -21, 2.) for t, n in ((V0("L04") - .03, "D4"), (WD("L04", "mama") - .05, "G4"), (WD("L04", "whoever") - .04, "F4"))]
trem("4 they tremble", a, S(5), -23, (("vas", "A3"), ("vns", "D#5"), ("vas", "F4")), sw=(.5, 1.)); under("4 low", a, S(5), -24, "D2", "D#2")
# ==== 5: the legend: a cello has the lullaby, slow, over the sleeping giant
sings("5 the legend, cello", LUL[:6], S(5) + .05, .42, -21, pick_vc, tr=-12)
chords("5 deep", S(5), S(6), -23, [(1, Dm + MD("A3")), (1, Bb + MD("F3")), (1, Gm + MD("D3"))], pres=1.6); [H(t, n, -20, 2.4, 0, body=.4) for t, n in ((S(5), "D2"), (Q["breath5"] + 1.7, "A#1"), (FR(5, "B"), "G2"))]
# ==== 6: good girl; four men wave: four low plucks
rock("6 good girl", S(6), S(7), .24, -23); chords("6 warm", S(6), S(7), -27, [(1, Fm + MD("A3"))], pres=1.1)
[H(Q[k], n, -19, 1.8, .3, body=.5) for k, n in (("stroke6", "D2"), ("wave6", "F2"), ("third6", "G2"), ("fourth6", "G#2"))]
# ==== 7: white foam: the only bright place. 8: he stops. 9: two notes. Never red.
rock("7 white foam", S(7), Q["wipe7"] + 1.5, .2, -21, ("F3", "C4", "A4", "C4", "F4", "C4")); chords("7 bright", S(7), S(8), -26, [(1, Fm + MD("A3", "C4")), (1, Cc + MD("G3", "C4")), (1, Fm + MD("A3", "C4"))], pres=.9)
under("8 and when it's red", S(8), S(9) + .1, -24, "C#2", "G#2"); H(Q["stop8"], "C#3", -20, 2.2); H(VE("L08") + .1, "G#3", -21, 2.)
H(Q["tilt9"], "A4", -21); H(Q["drop9"], "E4", -22); chords("9 never", S(9), S(10), -27, [(1, Am + MD("E3", "A3"))], pres=1.1)
# ==== 10: stay with us: the lullaby, and with every man on the dune a wrong low pluck
rock("10 stay with us", S(10), S(11), .24, -22); chords("10 warm and wrong", S(10), S(11), -25, [(1, Dm + MD("F3")), (1, LO("A#1", "E2") + CB("A#1") + MD("F3"))], pres=1.4); pizz("10 one man after the other", Q["rise10"], ("D2", "D#2", "E2", "F2", "F#2", "G2"), -18, 1., .1)
# ==== 11, 12: Papa would cry. A little. Not for long: the bow goes down
sings("11 Papa would cry", (("F4", 2), ("E4", 1), ("D4", 3)), Q["think11"], .3, -24, pick_vc, tr=-12); H(Q["pull11"], "A3", -20); chords("11 low", S(11), S(12), -27, [(1, Bb + MD("D3"))], pres=1.2)
rock("11 on", S(11), S(12), .3, -25, skip=(1, 3)); s = Seg("12 the bow goes down", S(12), -22, S(13) + .1, damp=.15, pres=1.4); [s.note(i, n, S(12), S(13) - S(12) + .1, g=g, swell=(.6, 1.1), att=.15, rel=.1, loud=True, pan=p, glide=-2) for i, n, g, p in (("vcs", "A2", .6, -.2), ("cbs", "D2", .55, .1), ("vas", "F3", .35, .3))]; s.end(); H(Q["thumb12"], "D#3", -19, 1.6)
# ==== 13: awake already: a drum, a shiver that climbs; it stops dead
drums("13 awake", Q["seen13"], -19, giant=.6, z=S(14)); trem("13 it climbs", S(13), S(14) - .02, -19, (("vas", "D4"), ("vns", "A4"), ("vas", "F4"), ("vla", "D#4")), sw=(.3, 1.3), damp=.22, glide=2.); pizz("13 a heart", grid(Q["back13"], S(14) - .1, .24)[0], ("D2", "D2", "D#2"), -19, .5, stop=S(14) + .2)
# ==== 14: NOTHING. 15: it breaks loose. 16: under his hand it beats on
z = Q["inhale18"]; rock("15 it runs", S(15), S(17), .115, -23, ("D3", "A3", "D#4", "A3", "D4", "G#3"), dur=.8, grow=2); trem("15 shivering", S(15), S(16), -24, (("vas", "A3"), ("vns", "D5"), ("vas", "D#4")), sw=(1.2, .7)); steps("15 far drum", grid(S(15) + .05, S(17) - .1, .36)[0], -23, 1.1, False, .3, .5)
s = Seg("15-16 low strings", S(15), -22, S(17), damp=.12, pres=1.5); [s.note(i, n, t, 1.1, g=.6, swell=(1.2, .6), att=.01, rel=.1, loud=True, pan=p) for t in (S(15), S(15) + 1.1, S(16), S(16) + 1.) for i, n, p in (("vcs", "D2" if t < S(16) else "C2", -.2), ("cbs", "D2" if t < S(16) else "C2", .1), ("vcs", "A2" if t < S(16) else "F#2", .25))]; s.end()
# ==== 17: under water: slow, low, far: the lullaby nobody hears; it ends in her breath. 18, 19, 20: NOTHING
under("17 the deep", S(17), z, -25, "D2", "A2", damp=.05); [H(S(17) + d, n, -21, 2.4, p, stop=z, body=.5) for d, n, p in ((.1, "A2", -.2), (.95, "F2", .2), (1.45, "G2", -.2), (2.3, "E2", .2))]; thin("17 one thread", S(17) + .4, z, "D6", -34, bend=1., damp=.03, att=.8)
# ==== 21: the sea stands up: all of it. The biggest place of the film
a, b, c = Q["run21"], Q["stand21"], Q["crown21"]
s = Seg("21 it rises", a, -15, b, damp=.03, pres=1.4); [s.note(i, n, a + d, b - a - d, g=g, swell=(.12, 1.5), att=.2, rel=.02, loud=True, pan=p, glide=gl) for i, n, g, p, d, gl in (("vcs", "D2", .7, -.2, 0, 1), ("cbs", "D2", .6, .1, 0, 1), ("vas", "A3", .5, .3, .2, 3), ("vas", "D#4", .45, -.3, .3, 3), ("vns", "A4", .35, .2, .5, 5))]; s.end()
steps("21 drums run", grid(a, b - .05, .16)[0], -17, 1., True, .3, 1.4); drums("21 it stands", b, -11, giant=1., z=S(22) + .3); drums("21 the crown", c, -13, giant=.9, z=S(22) + .3)
s = Seg("21 all of it", b, -13.5, S(22) + .25, damp=.35, pres=1.4); [s.note(i, n, t, l, g=g, swell=(1.25, .8), att=.008, rel=.25, loud=True, pan=p) for t, l, w in ((b, c - b + .05, (("vcs", "D2", .7, -.2), ("cbs", "D2", .65, .1), ("tbn", "D3", .5, .2), ("tuba", "D2", .5, 0), ("horn", "A3", .45, -.3), ("vas", "F4", .45, .3), ("vns", "A4", .4, -.3), ("vns", "D5", .35, .3))), (c, S(22) - c + .25, (("vcs", "A#1", .7, -.2), ("cbs", "A#1", .65, .1), ("tbn", "D3", .5, .2), ("tuba", "A#1", .5, 0), ("horn", "F3", .5, -.3), ("vas", "F4", .45, .3), ("vns", "A#4", .4, -.3), ("vns", "D5", .4, .3)))) for i, n, g, p in w]; s.end()
# ==== 22: he bends down: you called me, little one? only a cello, and one low bow
under("22 he bends down", S(22), S(23), -23, "A#1", "F2", sw=(1., .7)); sings("22 the name", NAME, Q["fall22"], .27, -23, pick_vc, tr=-12); H(VE("L18") + .02, "F3", -21, 2.)
# ==== 23: a blade a hand's breadth from her: one thin string, one low heart
chords("23 so small", S(23), FR(23, "B"), -26, [(1, Bb + MD("D3", "F3"))], pres=1.1); thin("23 the blade", FR(23, "B"), S(24), "D#6", -30, bend=-.5, damp=.05, att=.2); under("23 low", FR(23, "B") - .1, S(24), -23, "D2", "D#2", loud=True, damp=.05); steps("23 one heart", [Q["blade23"] + d for d in (0, .7, 1.4) if Q["blade23"] + d < S(24) - .1], -21, .9)
# ==== 24: one blow would have killed them all: brass, held back under the voice. And her: it all falls away
o, l = Q["open24"], Q["look24"]; drums("24 he rears", Q["rear24"], -14, giant=.8, z=o + 1.6)
s = Seg("24 the jaws", Q["rear24"], -17, l - .05, damp=.3, pres=1.4); [s.note(i, n, Q["rear24"], l - Q["rear24"], g=g, swell=(.7, 1.2), att=.05, rel=.25, loud=True, pan=p, glide=gl) for i, n, g, p, gl in (("vcs", "D2", .7, -.2, 0), ("cbs", "D#2", .6, .1, 0), ("tbn", "A2", .45, .2, 0), ("tuba", "D2", .45, 0, 0), ("vas", "G#3", .4, .3, 1))]; s.end(); trem("24 above it", o, l - .1, -23, (("vas", "D4"), ("vns", "G#4")), sw=(.6, 1.1))
sings("24-25 he gives up: the lullaby", LUL[:7], l, .36, -20, pick_vc, tr=-12, stop=S(26) + .05); chords("24-25 he gives up", l, S(26), -25, [(1, Bb + MD("D3", "F3")), (1, Fm + MD("C3", "A3")), (1, Gm + MD("D3", "A#3"))], pres=1.2)
[H(t, n, -21, 2.2) for t, n in ((l, "A#3"), (Q["lay25"], "F3"), (Q["sand25"], "G3"), (VE("L21") + .03, "D3"))]
# ==== 26: the scythes go up; down: cut
u, d = Q["up26"], Q["down26"]; under("26 before it", S(26), u, -25, "D2", "D#2", damp=.05); trem("26 up", u - .1, d, -20, (("vas", "A3"), ("vns", "D#5"), ("vas", "D4"), ("vla", "G#4")), sw=(.3, 1.5), damp=.008, glide=3.); steps("26 heart", grid(S(26) + .1, d - .1, .42)[0], -18, .95, True, .3, .8); drums("26 down", d + .02, -13, giant=.9, z=Q["wave26"] + 1.3)
s = Seg("26 what is left", Q["wave26"], -26, S(27) + .5, damp=.4, pres=1.2); s.note("cbs", "D2", Q["wave26"], S(27) - Q["wave26"] + .5, g=.5, swell=(1., .3), att=.3, rel=.4); s.end()
# ==== 27: the lullaby is broken: half its notes are gone. Papa swam home: a wrong one
tune("27 in pieces", LUL, S(27) + .3, .3, -21, skip=(1, 3, 4)); under("27 low", S(27) + .3, S(28), -26, "A#1", "E2"); H(VE("L22") + .05, "G#3", -21, 2.)
# ==== 28, 29: Mama comes, light; something is wrong below. He won't listen: two dry plucks
rock("28 Mama", S(28), Q["hide28"], .2, -21, ("F3", "C4", "A4", "C4", "F4", "C4")); chords("28 light", S(28), Q["hide28"], -26, [(1, Fm + MD("A3", "C4"))], pres=.9); chords("28 and nobody says it", Q["hide28"], S(29), -25, [(1, LO("C#2", "G#2") + CB("C#2") + MD("F3"))], pres=1.3); H(Q["hide28"], "C#3", -19, 2.2, body=.4)
chords("29 call him", S(29), S(30), -26, [(1, Dm + MD("F3")), (1, Am + MD("E3"))], pres=1.3); [H(t, n, -20, 1.4, p) for t, n, p in ((V0("L24") - .03, "D4", 0), (Q["turn29"], "A3", .2), (Q["ears29"], "D#3", .3), (Q["ears29"] + .16, "D3", -.3))]
# ==== 30: the name, full of hope; the strings open
rock("30 hope", S(30), S(31), .2, -23); chords("30 the strings open", S(30), S(31), -23, [(1, Fm + MD("A3", "C4") + HI("F4")), (1, Cc + MD("G3", "E4") + HI("G4"))], pres=.9); tune("30 the name", NAME, V0("L25"), .22, -20); sings("30 the name again", NAME, VE("L25") + .1, .2, -23, pick_rec, tr=0, pres=.1)
# ==== 31: a red light on her face: the name falls; then the foam
r, f = Q["red31"], Q["foam31"]; chords("31 the wave comes", S(31), r, -26, [(1, Dm + MD("A3"))], pres=1.2); s = Seg("31 red", r, -20, f, damp=.05, pres=1.3); [s.note(i, n, r, f - r, g=g, swell=(.25, 1.3), att=.4, rel=.03, loud=True, pan=p, glide=gl) for i, n, g, p, gl in (("vcs", "D2", .6, -.2, 0), ("cbs", "D#2", .5, .1, 0), ("vas", "G#3", .4, .3, 1), ("vns", "D5", .3, -.3, 1))]; s.end()
drums("31 the foam", f, -15, giant=.8, z=S(32) + .4); s = Seg("31 red foam", f, -16, S(32) + .3, damp=.3, pres=1.4); [s.note(i, n, f, S(32) - f + .3, g=g, swell=(1.2, .6), att=.01, rel=.25, loud=True, pan=p) for i, n, g, p in (("vcs", "D2", .7, -.2), ("cbs", "D2", .6, .1), ("vcs", "D#3", .5, .3), ("horn", "A3", .35, -.2), ("vas", "D4", .4, .3), ("vns", "A4", .35, -.3))]; s.end(); [H(f + .3 + .24 * k, n, -20 - k, 2.2, .1) for k, n in enumerate(("A4", "C5", "G#4"))]
# ==== 32: a cello alone. 33: his amber in the red water
sings("32 only you and I", LUL[:6], S(32), .33, -21, pick_vc, tr=-12, stop=S(33) + .3); under("32 low", S(32), S(33), -27, "A#1", "F2"); H(Q["eyes32"], "D3", -20, 2.4)
trem("33 her hand", S(33), Q["drop33"], -26, (("vas", "A3"), ("vas", "D#4")), sw=(.5, 1.), damp=.04); under("33 low", S(33), S(34), -24, "D2", "D#2", damp=.1); H(Q["drop33"] - .1, "A4", -22, 1.); H(Q["splash33"], "D2", -18, 2.4, body=.5)
# ==== 34 = 1: the same lullaby, the same words almost; no strings under it, no blade
rock("34 = 1", S(34), S(35), .225, -21); tune("34 the lullaby", LUL[:5], V0("L28") + .02, .225, -21); under("34 empty below", S(34), S(35), -29, "A1", "E2")
# ==== 35: she says it: one held chord. 36: ONE string, nothing else, till the curse is out; the sea answers
chords("35 I said it", S(35), S(36), -26, [(1, Dm + MD("F3"))], pres=1.1); H(VE("L29") + .03, "D3", -20, 2.4)
s = Seg("36 one string", S(36), -24, S(37) + .05, damp=.08, pres=1.2); m_ = S(37) - S(36) + .05; [s.note("vc", "D3", S(36) + k * m_ / 2, m_ / 2 + .1, g=.6, swell=(.6, 1.1) if k == 0 else (.9, 1.35), att=.25, rel=.1) for k in (0, 1)]; s.end(); a = WD("L30", "forever"); drums("36 forever", a + .55, -21, giant=.8, z=S(37))
# ==== 37: her feet: it runs, and with the leaves it stops at her mouth
z = Q["mouth37"] + .75; rock("37 it runs", Q["roots37"], z, .12, -21, ("D3", "A3", "F4", "A3", "D#4", "A3"), dur=.9, grow=3, stop=z); s = Seg("37 it grows", S(37), -18, z, damp=.02, pres=1.3); [s.note(i, n, S(37) + d, z - S(37) - d, g=g, swell=(.2, 1.4), att=.3, rel=.01, loud=True, pan=p, glide=gl) for i, n, g, p, d, gl in (("vcs", "D2", .6, -.2, 0, 1), ("cbs", "D2", .55, .1, 0, 1), ("vas", "A3", .4, .3, .5, 3), ("vns", "F4", .35, -.3, 1.2, 4))]; s.end(); trem("37 leaves", Q["leaves37"], z, -26, (("vns", "D5"), ("vas", "A4"), ("vas", "F4")), sw=(.4, 1.4), damp=.01, glide=1.)
# ==== 38: he takes his hat off: low strings, nearly kind. NOT an ending: the bass stays open
trem("38 leaves on", z + .15, S(39), -30, (("vns", "A5"), ("vns", "F5")), sw=(1., .7), damp=.2); chords("38 to save him", S(38) + .1, S(39), -24, [(1, Gm + MD("A#3", "D3")), (1, Am + MD("C#3", "E3"))], pres=1.3); H(Q["hat38"], "G3", -21, 2.); H(VE("L32") + .03, "C#4", -21, 2.)
# ==== 39: she tears at the bark: three hard plucks, a cello that can't
chords("39 she throws herself", Q["throw39"] - .1, S(40), -23, [(1, Dm + MD("F3")), (1, LO("C#2", "A2") + CB("C#2") + MD("E3"))], pres=1.5); pizz("39 bark", Q["tear39"], ("D2", "D#2", "C#2"), -18, 1., 0); sings("39 back", (("A4", 1), ("A#4", 1), ("A4", 1), ("F4", 2), ("E4", 2)), Q["throw39"], .36, -20, pick_vc, tr=-12, stop=S(40) + .1)
# ==== 40: you wanted me to stay, brother: all the strings, warm, and they turn to wood
n = Q["needles40"]; chords("40 stay", S(40), n, -23, [(1, Bb + MD("D3", "F3")), (1, Fm + MD("C3", "A3"))], pres=1.1); [H(t, m, -20, 2.) for t, m in ((V0("L34") - .03, "F4"), (WD("L34", "stay") - .02, "A4"))]
s = Seg("40 the spruce grows", n - .1, -19, S(41) + .1, damp=.12, pres=1.3); [s.note(i, m, n + d, S(41) + .1 - n - d, g=g, swell=(.3, 1.2), att=.3, rel=.1, loud=True, pan=p, glide=gl) for i, m, g, p, d, gl in (("vcs", "G2", .65, -.2, -.1, 0), ("cbs", "G1", .6, .1, -.1, 0), ("vas", "D4", .45, .3, .2, 0), ("vas", "A#3", .4, -.3, .1, 0), ("vns", "G4", .35, .2, .5, 0), ("horn", "D3", .3, -.2, .4, 0))]; s.end(); pizz("40 wood", Q["crack40"], ("G2", "D2", "C#2"), -17, 1.)
# ==== 41 = 1: his lullaby again. Nobody holds her any more
rock("41 = 1", S(41), S(42), .225, -20); tune("41 the lullaby", LUL[:5], V0("L35") + .02, .225, -20); chords("41 low strings", S(41), S(42), -26, [(1, Dm + MD("A3")), (1, Gm + MD("A#3"))], pres=1.4)
# ==== 42: one leaf; then all of them: the strings tremble as her hands did; the lullaby goes on, and its last note is missing
al, en = Q["all42"], Q["end42"]; H(Q["one42"], "A5", -24, 1.4, -.2); rock("42 on", S(42), en, .26, -23, skip=(3,)); tune("42 the lullaby", LUL[:7], S(42) + .3, .34, -21); trem("42 it trembles", al, END, -23, (("vns", "D5"), ("vns", "A5"), ("vas", "F4"), ("vas", "A4")), sw=(.5, 1.1), damp=.04)
chords("42 in Lithuania", S(42), en, -25, [(1, Dm + MD("F3")), (1, Bb + MD("D3", "F3")), (1, Gm + MD("D3", "A#3"))], pres=1.3); H(Q["pull42"], "C#4", -21, 2.); under("42 stays open", en - .1, END, -23, "A1", "E2", damp=.05); [H(en + d, n, -21, 2.) for d, n in ((.05, "A4"), (.4, "C5"))]

SC = {}; TMP = f"{ROOT}/out/legend-eq/stems"; os.makedirs(TMP, exist_ok=True)
for k, o in STEMS.items():
    g = float(min(1.0, .89 / (np.abs(o).max() + 1e-9))); SC[k] = round(g, 4); tmp = f"{TMP}/{k}.wav"; wavfile.write(tmp, SR, (o * g).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "4", f"{HERE}/{k}.ogg"], check=True)
json.dump({"end": END, "cues": Q, "scale": SC, "segments": [[n, round(float(a), 3), round(float(b), 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in sorted(ROWS, key=lambda r: r[1]): print(f"{r[0]:38s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]:.1f} dB")
