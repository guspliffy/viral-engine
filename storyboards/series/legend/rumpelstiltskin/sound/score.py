#!/usr/bin/env python3
# Rumpelstiltskin: THE SCORE, from notes. Recorded instruments only: no synth, no hum. ONE PIECE OF MUSIC through the whole film (Jonny, 30 Dec 2026, on Frau Trude); it holds its breath only at 5, 22-24, 35-36 and 41.
# (Helpers from ../../frau-trude/sound/score.py)  strings, winds, brass, drums: VSCO 2 CE (CC0) https://github.com/sgossner/VSCO-2-CE | harp, bowed cymbal: VCSL (CC0) https://github.com/sgossner/VCSL
#   get them: git clone --depth 1 <address> out/instruments/{vsco,vcsl}; then  nice -n 19 /tmp/vv/bin/python3 storyboards/series/legend/rumpelstiltskin/sound/score.py [out/instruments]
# -> sound/{orch,drum,pluck,solo}.ogg + score.json. EVERY position comes from timing.json; then run ../rs-mix.mjs.
# THE SPINNING TUNE (our own), 6/8, A minor, goes round like the wheel: A C E | D C B | C B A G# | A ... second half C D E | F E D | E C B G# | A. Under it the WHEEL: six plucks a bar, root - fifth - third - fifth - third - fifth.
#   1 = 43 the same music to the note | 10 the whole wheel, he hums (sound/hums.py, same key) | 11 horns, a crown | 12 lullaby in C | 17 she hums it, 18 the violas say it again TWO SEMITONES DEEPER, like his copy of her voice
#   22-24 nothing | 27 the king whistles it | 28 fiddle and drums, wild, a stamp = half a bar | 30 it comes back: she knows | 35 silence | 36 brass | 37 cello, it does not end: it stays on the G# | 38 the king's plucks again | 43 it stops on the G#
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
    "harp": (hc.V2 + "Chordophones/Composite Chordophones/Concert Harp", r"KSHarp_([A-G]#?\d)_(mf|f)\d", "mf", "f", 0)})
hc.PLUCK |= {"cbp", "vcp", "harp"}
hc.INST = {k: hc.INST[k] for k in "harp vln vla vc vcs cbs vas vns vno cbp vcp spc tbn horn tuba cl bsn".split()}
bank = hc.Bank(INS + "/vsco")
VI = hc.V2 + "Idiophones/Struck Idiophones/"; BOWC, BOWI = VI + "Suspended Cymbal 1/susCymb1_bow_%d.wav", VI + "Brake Drum/BrakeDrum%d_Bowed_rr%d_Mid.wav"

seed = [31]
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
def pick_vc(m): k, x = min(VC, key=lambda v: abs(v[0] - m)); return SR, x, k, .02
def pick_vno(m):
    z = [z for z in bank.notes["vno"] if z[1] == "p"]; b = min(z, key=lambda z: abs(z[0] - m)); r, a = bank.load(b[2], True); return r, a.mean(1), b[0], .02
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
c = lambda *n: [("vcs", x, .5, (-.2, .2, .3)[i % 3]) for i, x in enumerate(n)]
# ---- the tune and the wheel
T1 = [("A4", 0, 2), ("C5", 2, 1), ("E5", 3, 3), ("D5", 6, 2), ("C5", 8, 1), ("B4", 9, 3), ("C5", 12, 2), ("B4", 14, 1), ("A4", 15, 2), ("G#4", 17, 1), ("A4", 18, 6), ("C5", 24, 2), ("D5", 26, 1), ("E5", 27, 3), ("F5", 30, 2), ("E5", 32, 1), ("D5", 33, 3), ("E5", 36, 2), ("C5", 38, 1), ("B4", 39, 2), ("G#4", 41, 1), ("A4", 42, 6)]
HAR = [("A2", "E3", "C4"), ("G2", "D3", "B3"), ("E2", "E3", "G#3"), ("A2", "E3", "C4"), ("C3", "G3", "E4"), ("D3", "A3", "F4"), ("E2", "E3", "G#3"), ("A2", "E3", "C4")]
PAT = (0, 1, 2, 1, 2, 1)
def wheel(name, a, z, e, db, first=0, inst="harp", tr=0, body=0., q="mf", soft=5, dur=1.1, stop=None, detune=0.):
    """six plucks a bar, from eighth note `first` of the tune; e = seconds an eighth"""
    n = int(np.ceil((z - a) / e - .05))
    for k in range(n):
        K = first + k; h = HAR[(K // 6) % 8]; PL(a + k * e, midi(h[PAT[K % 6]]) + tr + detune, db - (0 if K % 6 == 0 else soft - (1.5 if K % 6 == 3 else 0)), dur, inst, p=(-.2, .12, .28, .05, .3, -.05)[K % 6], body=body if K % 6 == 0 else 0, q=q, stop=stop)
    ROWS.append((name, a, z, db)); return a + n * e
def tn(first, a, z, e, tr=0, g=1.):
    """the notes of the tune from eighth `first`, as (midi, start, length, gain)"""
    o = []
    for lap in range(3):
        for n, at, ln in T1:
            t = a + (at + 48 * lap - first) * e
            if at + 48 * lap >= first and t < z - .06: o.append((midi(n) + tr, t, min(ln * e, z - t), g * (1. if (at % 6) == 0 else .85)))
    return o
def tune(name, a, z, e, db, first=0, tr=0, inst="cl", stem="solo", att=.03, legato=1.0, damp=XF, pres=0., stop=None, pan=.1, glide=0.):
    """the tune on a wind or a string section; the last note rings `damp` on"""
    s = Seg(name, a - .01, db, min(z + damp, stop or 1e9), damp=damp if not stop else .03, stem=stem, pres=pres); N_ = tn(first, a, z, e, tr)
    for i, (m, t, d, g) in enumerate(N_): s.note(inst, m, t, d * legato + (damp if i == len(N_) - 1 else .03), g=.5 * g, swell=(.85, 1.05) if d > .4 else (1, .9), att=att, rel=.08, pan=pan, glide=glide)
    s.end()
def hp(name, a, z, e, db, first=0, tr=0, dur=1.6, stop=None, p=.1, det=0.):
    for m, t, d, g in tn(first, a, z, e, tr): PL(t, m + det, db - (0 if g == 1 else 2), dur, "harp", p=p, stop=stop)
    ROWS.append((name, a, z, db))
def fiddle(name, a, z, e, db, first=0, tr=0, **k):
    N_ = tn(first, a, z, e, tr); solo(name, a, [(m, t, d * .93, g) for m, t, d, g in N_], db, pick=pick_vno, stop=z + .02, **{"damp": .06, "pres": 0, "porta": .05, "dip": .2, **k})
def swell(name, a, z, db, ns, pres=1.3, lo=.15, hi=1.3, cut=.02):
    """a chord that grows from nothing and breaks off"""
    s = Seg(name, a, db, z, damp=cut, pres=pres)
    for j, (i, n) in enumerate(ns): s.note(i, n, a, z - a + .05, g=.55, swell=(lo, hi), att=.15, rel=.02, loud=True, pan=(-.3, .3, 0, .2)[j % 4])
    s.end()
E8 = .215

# ==== 1-2: the king's music: warm harp wheel, a soft clarinet line; low strings from the first instant: something in the straw listens
def KING(a, z, db=0, n1=None, stop=None):
    wheel("the king's wheel", a, z, E8, -21 + db, 0, stop=stop)
    chords("low, under the king", max(0, a - .02), n1 or z, -23 + db, [(6, LO("A1", "E2") + CB("A1") + MD("C3")), (6, LO("G1", "D2") + CB("G1") + MD("B2")), (6, LO("E2", "B2") + MD("G#2"))], pres=1.5, damp=XF if not stop else .02, over=XF if not stop else 0)
    tune("the king's tune", a, n1 or z, E8, -25 + db, 0, 0, "cl", stop=stop, att=.05)
KING(0, S(2)); wheel("2 the wheel, thin", S(2), S(3) - .3, E8, -24, 17); chords("2 nobody helps", S(2), S(3), -24, [(1, LO("A1", "E2") + MD("C3")), (1.2, LO("F1", "C2") + MD("A2", "D3"))], pres=1.4)
# ==== 3-4: straw slides: violins on the bridge creep, a low pizzicato wheel: he
a, z = S(3), S(5); swell("3 it moves", Q["arm3"] - .1, FR(3, "B"), -20, [("vcs", "E2"), ("vas", "F3"), ("vla", "G#3"), ("vln", "B4")], cut=.06); drums("3 his face", FR(3, "B"), -20, "f_1")
wheel("3-4 HIS wheel, low", FR(3, "B"), z - .2, .27, -21, 0, "vcp", tr=0, body=.5, q="v1", dur=.7); chords("3-4 under him", FR(3, "B"), z - .1, -25, [(1, LO("A1", "E2") + MD("C3")), (1, LO("A1", "D#2") + MD("C3")), (1, LO("G#1", "D#2") + MD("B2", "F3"))], pres=1.5)
tune("4 the ring", FR(4, "B"), z - .1, .27, -26, 6, -12, "bsn", att=.05)
# ==== 5-7: "give me your first child": ONE high thread; then a slow low pluck under her laugh
thin("5 one thread", S(5) - .1, S(6) + .1, "E6", -25, bend=-.4, att=.2, damp=.1); s = Seg("5 low", S(5) + .1, -27, S(6), damp=.3, pres=1.8); s.note("cbs", "A1", S(5) + .1, S(6) - S(5), g=.4, swell=(.4, .8), att=.4, loud=True); s.end()
pizz("6-7 low plucks", [S(6) + .05, S(6) + .85, S(7) + .1, S(7) + .95], ("A1", "E2", "A1", "D#2"), -20, 1.1); chords("6-7 under it", S(6), S(8), -26, [(1, MD("C3", "E3")), (1.2, LO("A1") + MD("C3", "D#3")), (.8, LO("G#1") + MD("B2", "D3"))], pres=1.2)
# ==== 8-9: boots, an axe; she gives in
a, z = S(8), S(10); drums("8 the boots", a + .05, -17, "f_1", .3); chords("8 the boots", a, S(9), -21, [(1, LO("E2", "B2") + CB("E1") + MD("F3"))], pres=1.8)
trem("9 yes", S(9), z, -22, [("vc", "E3"), ("vla", "G#3"), ("vla", "B3"), ("vln", "E4")], (.5, 1.3), damp=.02, glide=.4)
# ==== 10: THE WHEEL: all of it, fast, golden; he hums the tune (hums.py: .185 an eighth from Q hum10)
a, z = Q["hum10"], S(11); e = .185
wheel("10 the wheel, harp", S(10), z, e, -21, 0, soft=3, dur=1.0); wheel("10 the wheel, basses", S(10), z, e, -24, 0, "vcp", tr=0, body=.6, q="v2", dur=.5)
chords("10 gold", S(10), z, -26, [(6, LO("A1", "E2") + MD("C4", "E3") + HI("A4")), (6, LO("G1", "D2") + MD("B3", "D3") + HI("B4")), (5, LO("E2") + MD("G#3", "E4") + HI("B4", "E5"))], pres=.8); trem("10 glitter", S(10) + 1.2, z, -31, [("vln", "E5"), ("vln", "G#5"), ("vln", "B5")], (.3, 1.2), pres=0)
# ==== 11: a crown: horns have the tune, broad, in C
a, z = S(11), S(12); m = (z - a) / 12; s = Seg("11 horns", a, -17, z + XF, damp=XF, pres=.5)
for n, at, ln in (("E3", 0, 2), ("G3", 2, 1), ("C4", 3, 3), ("D4", 6, 2), ("C4", 8, 1), ("G3", 9, 3)): s.note("horn", n, a + at * m, ln * m + .05, g=.6, swell=(1, .9), att=.03, rel=.1, loud=True, pan=.2); s.note("tbn", midi(n) - 12, a + at * m, ln * m + .05, g=.35, swell=(1, .9), att=.04, rel=.1, pan=-.2)
s.end(); chords("11 strings", a, z, -20, [(6, LO("C2", "G2") + CB("C2") + MD("E3", "C4") + HI("G4", "C5")), (3, LO("G1", "D2") + MD("B3", "G3") + HI("G4", "D5")), (3, LO("G1") + MD("B3", "F3") + HI("G4", "B4"))], pres=.7); wheel("11 harp runs up", a, z, m / 2, -21, 24, tr=0, dur=1.2)
drums("11 a drum for the queen", a + .02, -21, "mp_1")
# ==== 12: a lullaby: high harp, soft violas; at the finger one low string is suddenly there
a, b, z = S(12), FR(12, "B"), S(13); hp("12 lullaby", a, b + .1, .2, -19, 0, 3, dur=1.8); chords("12 cradle", a, b, -27, [(1, MD("G3", "E4")), (1, MD("A3", "F4"))], pres=.4)
s = Seg("12 the finger", b - .02, -20, z + XF, damp=XF, pres=1.9); s.note("vcs", "G#1", b, z - b + .4, g=.6, swell=(.6, 1.2), att=.03, loud=True); s.note("vas", "A3", b, z - b + .4, g=.3, swell=(.3, 1.1), att=.2, pan=.3); s.end(); PL(b + .02, "G#5", -24, 2., "harp")
# ==== 13, 15: he is in love: his low wheel, the bassoon has the lullaby; tender, and wrong
def LOVE(a, z, first, db=0): wheel("his wheel, tender", a, z, .29, -23 + db, first, "vcp", body=.4, q="v1", dur=.7); chords("under his love", a, z, -25 + db, [(1, LO("A1", "E2") + MD("C3")), (1, LO("G#1", "E2") + MD("C3")), (1, LO("G1", "E2") + MD("C#3"))], pres=1.4); tune("his lullaby", a, z, .29, -24 + db, first, -12, "bsn", att=.06)
LOVE(S(13), S(14), 0)
a, z = S(14), S(15); trem("14 take it all", a, z, -20, [("vc", "A2"), ("vla", "E3"), ("vla", "C4"), ("vln", "A4")], (.9, 1.2), damp=.05); pizz("14 she runs", grid(a, z, .16)[0], ("A2", "E3", "C3", "E3"), -21, .4, inst="vcp", q="v2"); drums("14 the chest", Q["pour14"], -20, "f_1")
LOVE(S(15), S(16), 12)
# ==== 16: three days: three low plucks, one for each finger; the thread of hope goes up
a, z = S(16), S(17); chords("16 he wipes a tear", a, Q["fing16"][0], -25, [(1, LO("F1", "C2") + MD("A2", "C3"))], pres=1.2); chords("16 three days", Q["fing16"][0], z, -23, [(1, LO("D2", "A2") + MD("F3")), (1, LO("E2", "B2") + CB("E1") + MD("G#3")), (1, LO("E2", "B2") + CB("E1") + MD("G#3", "D4"))], pres=1.3)
for k, t in enumerate((Q["fing16"][0], Q["fing16"][0] + .24, Q["fing16"][0] + .48)): PL(t, ("D2", "E2", "G#2")[k], -16 + k, 1.6, "cbp", body=.3, q="v3")
tune("16 find out my name", V0("L14") + 2.3, z, .26, -26, 24, 0, "cl", att=.05)
# ==== 17: she hums it (hums.py); harp alone. 18: the same three bars again, two semitones DEEPER, out of the dark, on dull violas; nothing else
a, z = S(17), S(18); wheel("17 harp for her", a + .1, z - .3, .25, -25, 0, dur=1.6, soft=4); chords("17 the door is locked", a, z, -30, [(1, MD("E3", "C4")), (1, MD("E3", "B3"))], pres=.4)
a, z = S(18), S(19); s = Seg("18 HIS COPY", a + .15, -21, z + .1, damp=.1, pres=.2)
for m, t, d, g in tn(0, a + .15, z, .25, -2): s.note("vas", m - 12, t, d + .04, g=.45 * g, swell=(.6, 1.05), att=.08, rel=.12, pan=.45); s.note("vns", m, t, d + .04, g=.12 * g, swell=(.5, 1.), att=.1, rel=.12, pan=.5, glide=-.3)
s.end(); wheel("18 the harp, wrong", a + .15, z - .2, .25, -25, 0, tr=-2, dur=1.6, detune=-.18); s = Seg("18 deep", a, -26, z, damp=.02, pres=1.9); s.note("cbs", "G1", a, z - a, g=.5, swell=(.2, 1.3), att=.4, loud=True); s.note("vcs", "G#2", a, z - a, g=.3, swell=(.1, 1.3), att=.5, loud=True, pan=-.3); s.end()
# ==== 19: folded into the cradle: a cluster, a drum, and at once his friendly wheel again
a, z = S(19), S(20); b = FR(19, "B"); drums("19 there he is", b, -13, "ff_1", .6, z=b + 2.2); s = Seg("19 cluster", b - .01, -16, b + 1.6, damp=1.2, pres=.6)
for n, i, p in (("E2", "tbn", -.3), ("A#2", "tbn", .3), ("F3", "horn", 0), ("B3", "horn", .2), ("C5", "vln", -.4), ("C#5", "vln", .4), ("G5", "vln", 0)): s.note(i, n, b - .01, 1.6, g=.55, swell=(1.35, .2), att=.005, rel=.5, loud=True, pan=p)
s.end(); swell("19 the candle finds him", a, b, -24, [("vcs", "E2"), ("vas", "F3"), ("vln", "B4")], cut=.01); wheel("19 his wheel", b + .8, z, .29, -23, 0, "vcp", body=.4, q="v1", dur=.7); chords("19 under him", b + .6, z, -26, [(1, LO("A1", "D#2") + MD("C3"))], pres=1.4)
# ==== 20: a pluck with every name; no; he sinks
a, z = S(20), S(21); chords("20 names", a, V0("L19") - .1, -24, [(1, LO("A1", "E2") + MD("C3", "G3"))], pres=1.2); [PL(t, n, -18, 1.4, "harp") for t, n in ((Q["close20"][0], "E5"), (Q["close20"][1], "F5"))]; pizz("20 no", [V0("L19") + .02, V0("L19") + .74], ("E2", "D#2"), -17, 1.2)
s = Seg("20 he sinks", FR(20, "B"), -22, z + XF, damp=XF, pres=1.6); s.note("vcs", "D#2", FR(20, "B"), z - FR(20, "B") + .3, g=.6, swell=(.8, 1.1), glide=-1.5, att=.1, loud=True); s.note("vas", "A2", FR(20, "B"), z - FR(20, "B") + .3, g=.4, swell=(.6, 1.), glide=-1.5, att=.2, loud=True, pan=.3); s.end()
# ==== 21: safe: the lullaby, very small. 22: one soft chord that goes out. 23, 24: NOTHING
a, z = S(21), S(22); hp("21 safe", a + .1, z, .27, -21, 0, 0, dur=2.); chords("21 warm", a, z, -27, [(1, MD("E3", "C4")), (1, MD("D3", "B3")), (.6, MD("E3", "G#3"))], pres=.5)
chords("22 it goes out", z, S(23), -28, [(1, MD("E3", "C4"))], pres=.4, over=.25, damp=.9); hp("22 the last two notes", z + .25, z + 1., .27, -24, 18, 0, dur=1.8, stop=S(23) + .2)
# ==== 25: she tears away. 26: he goes down, one finger waves
a, z = S(25), S(26); drums("25 not her child", a, -10, "ff_1", 1., z=a + 2.4); s = Seg("25 brass", a - .005, -14, a + 1.5, damp=.8, pres=1.2, dense=1.3)
for k, (n, i) in enumerate((("E1", "tuba"), ("A#2", "tbn"), ("F3", "tbn"), ("B3", "horn"))): s.note(i, n, a, 1.4, g=.8, swell=(1.35, .3), att=.004, rel=.3, loud=True, pan=(-.2, .3, .1, -.4)[k])
s.end(); trem("25-26 she searches", a, FR(26, "B"), -18, [("vc", "E3"), ("vla", "A#3"), ("vln", "E4"), ("vln", "F5")], (1.3, .5), damp=.25)
z = S(27); chords("26 one day left", S(26), z, -22, [(1, LO("E2", "A#2") + CB("E1")), (1.2, LO("D#2", "A2") + CB("D#1"))], pres=1.8); wheel("26 his wheel under the bed", FR(26, "B"), z, .27, -21, 0, "vcp", body=.5, q="v1", dur=.6); drums("26 one", FR(26, "B"), -20, "f_1")
# ==== 27: the king comes home in a good mood: he whistles (hums.py, .13 an eighth); plucks, a clarinet laughs along
a, z = S(27), S(28); wheel("27 the king's plucks", a + .04, z, .2, -21, 0, "harp", dur=.7); wheel("27 cellos", a + .04, z, .2, -23, 0, "vcp", body=.5, q="v2", dur=.4); tune("27 a funny little man", V0("L25") + .05, z, .2, -26, 24, 0, "cl", att=.03, legato=.8)
# ==== 28: THE DANCE: a stamp = half a bar; solo fiddle, drums, low strings; faster than the king's laugh. It breaks off
a, z = S(28), S(29); e = .64 / 3; a0 = Q["stamp28"][0] - 3 * e; fiddle("28 fiddle", a + .02, z, e, -20, first=0 + round((a + .02 - a0) / e) if a > a0 else 0); fiddle("28 second fiddle", a + .02, z, e, -25, first=0, tr=-12, porta=.03)
wheel("28 cellos", a0, z, e, -21, 0, "vcp", body=.8, q="v2", dur=.45, stop=z); chords("28 low strings", a, z, -24, [(6, LO("A1", "E2") + CB("A1") + MD("C3", "A3")), (6, LO("G1", "D2") + CB("G1") + MD("B2", "G3")), (4, LO("E2", "B2") + CB("E1") + MD("G#3", "D4"))], pres=1.6, damp=.03, over=.03)
for k, t in enumerate(Q["stamp28"]): drums(f"28 stamp {k + 1}", t, -17 + (k % 2), "f_1" if k % 2 else "ff_1", .5, z=min(t + 1.2, z + .3))
# ==== 29: she must not show it: one held string over the cut; 30: he laughs, plucks; then the tune, quite small: SHE KNOWS
a, z = S(29), S(30); thin("29 one held note", a, FR(30, "B") + .2, "A5", -23, att=.02, damp=.3); pizz("29 a heart", [a + .1, a + .5, a + 1.1, a + 1.5], ("A1", "A1"), -23, .5)
z = S(31); wheel("30 the king laughs", S(30), FR(30, "B"), .2, -23, 24, "harp", dur=.6); tune("30 SHE KNOWS", FR(30, "B"), z, .24, -20, 0, -12, "vcs", stem="orch", att=.05, pres=.5); chords("30 under it", FR(30, "B"), z, -25, [(1, LO("A1") + CB("A1") + MD("E3")), (1, LO("F1") + CB("F1") + MD("E3"))], pres=1.3)
# ==== 31: she smiles too fast; he looks at her hands
a, z = S(31), S(32); pizz("31 a pulse", grid(a + .05, z, .4)[0], ("A2", "E2", "A2", "D#2"), -21, .5, inst="vcp", q="v2"); chords("31 she still can", a, z, -23, [(1, LO("F1", "C2") + MD("A2", "E3")), (1.2, LO("E2", "B2") + CB("E1") + MD("G#2", "D3", "F3"))], pres=1.5); PL(Q["spill31"], "F5", -23, 1.6, "harp"); PL(Q["spill31"] + .12, "E5", -24, 1.6, "harp")
# ==== 32-34: the third night: his lullaby, kindly; her pleading: solo cello; "Be quick": it slows down, and stops
a, b, z = S(32), FR(32, "B"), S(33); swell("32 the bed is empty", a, b, -21, [("vcs", "E2"), ("vas", "A#2"), ("vln", "E4")], cut=.05); drums("32 the window", b, -19, "f_1", .3); LOVE(b + .1, z, 0, 1)
a, z = S(33), S(34); k = (z - a) / 9; solo("33 cello, she begs", a, [("A3", a, 2 * k, .9), ("C4", a + 2 * k, k, .9), ("E4", a + 3 * k, 2.6 * k, 1.), ("D4", a + 5.6 * k, k, .9), ("B3", a + 6.6 * k, 2.4 * k + .2, .8)], -20, pres=.6); chords("33 under her", a, z, -25, [(1, LO("A1", "E2") + MD("C3")), (1, LO("F1", "C2") + MD("A2", "D3")), (.8, LO("G1", "D2") + MD("B2"))], pres=1.1)
a, z = S(34), S(35); T, t, d = [], a + .05, .29
while t < z - .35: T.append(t); t += d; d *= 1.14
for i, t in enumerate(T): PL(t, HAR[0][PAT[i % 6]], -21 - .6 * i, .8, "vcp", body=.3 if i % 6 == 0 else 0, q="v1")
chords("34 his hand stays a moment", a, z, -26, [(1, LO("A1", "E2") + MD("C3", "A3"))], pres=1.1, over=.1, damp=.7); ROWS.append(("34 the wheel runs out", a, z, -21))
# ==== 35: silence. 36: silence, then EVERYTHING; the tune in the brass, torn
t = Q["scream36"] ; z = S(37); swell("36 straw begins to slip", Q["fall36"], t, -25, [("vla", "A#3"), ("vln", "B4"), ("vln", "C6")], lo=.02, hi=1.2, cut=.01)
drums("36 the first tear", t, -9, "ff_1", 1., z=t + 3., rate=.9); drums("36 the second", t + 1.05, -13, "ff_1", .8, z=z + .8); s = Seg("36 brass", t - .005, -12, z + .5, damp=.8, pres=1.3, dense=1.4)
for k, (i, seq) in enumerate((("tuba", (("E1", 1.05), ("D#1", 9))), ("tbn", (("A#2", 1.05), ("A2", 9))), ("tbn", (("E3", 1.05), ("D#3", 9))), ("horn", (("A3", .35), ("C4", .17), ("E4", .53), ("F4", 9))), ("horn", (("B3", 1.05), ("A#3", 9))))):
    u = t
    for n, d in seq: d = min(d, z + .4 - u); s.note(i, n, u - .005, d + .04, g=.8, swell=(1.3, .7), att=.006, rel=.2, loud=True, glide=-1.2 if d > 1.2 else 0, pan=(-.2, .3, .1, -.4, .4)[k]); u += d
s.end(); trem("36 strings tear", t, z + .1, -16, [("vc", "E3"), ("vla", "A#3"), ("vln", "F5"), ("vln", "B5")], (1.4, .9), damp=.5, glide=3.); s = Seg("36 cymbal", t, -19, z + .3, damp=.6); s.drum(BOWC % 13, t, .6, dur=2.8, rate=.65, swell=(1.2, .4), fade=1.); s.end()
# ==== 37: NOT an ending: cello, the tune; the wheel turns on under it; morning; it climbs and stays open on the G#
a, z = S(37), S(38); b = Q["dawn37"]; solo("37 cello, he never came back", a + .5, [(m - 12, t, d, g) for m, t, d, g in tn(24, a + .5, z, .27)], -21, pres=.5, stop=z + .02, damp=.05); wheel("37 the wheel goes on", b, z, .27, -24, 6 * 5, dur=1.)
chords("37 night, then day", a, z, -24, [(1, LO("A1") + CB("A1") + MD("C3")), (1, LO("F1", "C2") + MD("A2", "D3")), (1.3, LO("E2", "B2") + MD("G#3", "D4"))], pres=1.2, over=.04, damp=.05)
# ==== 38-39: the king's music again, exactly as in 1; the big door
a, z = S(38), S(39); wheel("38 the king's wheel", a, z, E8, -21, 0); tune("38 the king's tune", a, z, E8, -25, 0, 0, "cl", att=.05); chords("38 one coin", a, z, -24, [(6, LO("A1", "E2") + MD("C3")), (6, LO("G1", "D2") + MD("B2"))], pres=1.5)
a, z = S(39), S(40); b = Q["open39"]; drums("39 straw", b + .45, -20, "ff_1", .6, z=z + .5); s = Seg("39 so much straw", b, -22, z + .5, damp=.6, pres=1.5)
for n, i, p in (("E1", "cbs", 0), ("E2", "vcs", -.2), ("A#2", "vcs", .2), ("F3", "tbn", .3), ("B2", "tbn", -.3)): s.note(i, n, b, z - b + .5, g=.55, swell=(.4, 1.25), att=.25, rel=.3, loud=True, pan=p)
s.end(); wheel("39 the king strolls", a, b + .5, E8, -24, 12)
# ==== 40: her whisper: three notes of the harp, one thread. 41: nothing. 42: she digs
a, z = S(40), S(41); thin("40 a thread", a + .3, z - .1, "E5", -29, att=.5, damp=.5, bend=-.3); hp("40 three notes", a + .15, a + 1.3, .3, -23, 0, 0, dur=2.2)
a, z = S(42), S(43); trem("42 she digs", a, z, -17, [("vc", "E3"), ("vla", "G#3"), ("vla", "D4"), ("vln", "B4"), ("vln", "F5")], (.6, 1.5), damp=.01, glide=1.5); pizz("42 her hands", grid(a, z, .16)[0], ("E2", "F2"), -19, .3, inst="vcp", q="v2", stop=z); s = Seg("42 low", a, -20, z, damp=.01, pres=1.8); s.note("cbs", "E1", a, z - a, g=.6, swell=(.4, 1.3), att=.05, loud=True); s.note("tbn", "A#2", a, z - a, g=.4, swell=(.1, 1.3), att=.3, loud=True); s.end()
# ==== 43 = 1, to the note; it thins out before the key; the last pluck is the G#, and nothing answers
a = S(43); k = Q["key43"]; KING(a, k - .25, 0, n1=k - .35); PL(k - .12, "G#4", -21, 1.8, "harp"); s = Seg("43 he is not coming back", k - .4, -27, END, damp=.35, pres=1.8); s.note("cbs", "E1", k - .4, END - k + .4, g=.5, swell=(.7, .9), att=.25, loud=True); s.note("vcs", "B1", k - .4, END - k + .4, g=.3, swell=(.6, .8), att=.3, loud=True); s.end()

SC = {}; TMP = f"{ROOT}/out/legend-rs/a1/stems"; os.makedirs(TMP, exist_ok=True)
for k, o in STEMS.items():
    g = float(min(1.0, .89 / (np.abs(o).max() + 1e-9))); SC[k] = round(g, 4); tmp = f"{TMP}/{k}.wav"; wavfile.write(tmp, SR, (o * g).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "4", f"{HERE}/{k}.ogg"], check=True)
json.dump({"end": END, "cues": Q, "scale": SC, "segments": [[n, round(float(a), 3), round(float(b), 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in sorted(ROWS, key=lambda r: r[1]): print(f"{r[0]:38s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]:.1f} dB")
