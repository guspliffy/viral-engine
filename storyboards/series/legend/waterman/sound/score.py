#!/usr/bin/env python3
# The Waterman: THE SCORE. ONE PIECE OF MUSIC through the whole film (Jonny): the old music box + low strings of the opening he picked, then our own small slow waltz in the same key (D minor, 3/4): a tea party that went on too long.
# Recorded instruments only, no synth, no hum. Helpers from ../../egle-new/sound/score.py. Strings, drums: VSCO 2 CE (CC0) https://github.com/sgossner/VSCO-2-CE | harp: VCSL (CC0) https://github.com/sgossner/VCSL (clone both into out/instruments/{vsco,vcsl})
#   python3 storyboards/series/legend/waterman/sound/score.py  -> sound/{orch,drum,pluck,solo}.ogg + score.json; every position comes from timing.json; then ../wm-mix.mjs
# It thins to ONE held note in 14, 18 and 25-31, stands still half a second before 27 and before 44, and is loud only in 35-37.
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

def shelf(path, a, z, db, skip=0., fi=.02, fo=.5, stem="orch"):   # a piece of music from our own shelf
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-ss", str(skip), "-i", f"{ROOT}/assets/music/ai/{path}.ogg", "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float).reshape(-1, 2)[:int((z - a) * SR)].copy()
    n = int(fi * SR); x[:n] *= np.linspace(0, 1, n)[:, None]; n = min(len(x), int(fo * SR)); x[-n:] *= np.cos(np.linspace(0, np.pi / 2, n))[:, None]; lay(stem, a, lvl(x, db)); ROWS.append((path.split("/")[-1], a, a + len(x) / SR, db))
# ==== THE WALTZ, 16 bars of 3 quarters, E s each. bass on one, two soft plucks after it
EQ = .78; BAR = 3 * EQ
HAR = [Dm, Bb, Gm, Am, Dm, Bb, Am, Dm, Fm, Cc, Gm, Dm, Bb, Gm, Am, Am]
BAS = ["D2", "A#1", "G2", "A1", "D2", "A#1", "A1", "D2", "F2", "C2", "G2", "D2", "A#1", "G2", "A1", "A1"]
UP = [("F3", "A3"), ("F3", "D4"), ("G3", "A#3"), ("E3", "C#4"), ("F3", "A3"), ("F3", "D4"), ("G3", "C#4"), ("F3", "A3"), ("A3", "C4"), ("G3", "C4"), ("G3", "A#3"), ("F3", "A3"), ("F3", "D4"), ("G3", "D4"), ("E3", "A3"), ("G3", "C#4")]
MEL = [(("A4", 2), ("D5", 1)), (("F5", 2), ("D5", 1)), (("A#4", 2), ("D5", 1)), (("C#5", 3),), (("A4", 2), ("D5", 1)), (("F5", 2), ("E5", 1)), (("E5", 2), ("C#5", 1)), (("D5", 3),), (("C5", 2), ("F5", 1)), (("E5", 2), ("G5", 1)), (("D5", 2), ("A#4", 1)), (("A4", 3),), (("F5", 2), ("D5", 1)), (("G5", 2), ("A#4", 1)), (("A4", 2), ("C#5", 1)), (("E5", 3),)]
def waltz(name, a, z, bar, db, mel="harp", low=True, acc=True, e=EQ, strings=-27, up=0, stop=None, glass=False):
    """from a to z, beginning with bar `bar`; mel = harp | cello | None"""
    t, k = a, bar
    while t < z - .25:
        q, L_ = k % 16, min(3 * e, z - t)
        if low: PL(t, BAS[q], db - 1, 1.9, "cbp", .05, 0., stop or z + .25, "v1")
        if acc:
            for b in (1, 2):
                if t + b * e < z - .1: [H(t + b * e + .012 * i + .006 * rnd(), n, db - 5 - b, 1.3, (-.25, .2)[i], stop or z + .4) for i, n in enumerate(UP[q])]
        if mel == "harp":
            u = t
            for n, l in MEL[q]:
                if u < z - .1: H(u, midi(n) + up, db + 1, 1.9, .15, stop or z + .6); (H(u + .01, midi(n) + 12 + up, db - 8, 1.6, .3, stop or z + .6) if glass else None)
                u += l * e
        if mel == "cello":
            sings(f"{name} cello", MEL[q], t, e, db + 2, pick_vc, tr=-12, stop=min(z + .3, t + 3 * e + .3))
        if strings: chords(f"{name} low", t, min(z, t + 3 * e), strings, [(1, HAR[q])], pres=1.2)
        t += 3 * e; k += 1
    ROWS.append((name, a, z, db)); return k
# ==== 1-7: the opening as Jonny picked it
shelf("sm-open/sm-open-01", 0, S(8) - .1, -20, fo=1.3); shelf("hs-low-strings/hs-low-strings-01", 0, S(8) + .5, -18.5, fo=1.0)
# ==== 8-13: the host: the waltz
t0 = S(8) + .02; k = waltz("8 the host", t0, S(9), 0, -21, strings=-25); thin("8 one of you", WD("L07", "one") - .05, S(9), "A5", -33, att=.3)
k = waltz("9 she runs", S(9), S(10), 0, -20, mel="cello", strings=-26, e=.62); k = waltz("10 a white cup", S(10), S(12), 8, -21, strings=-27, glass=True); H(Q["brush10"], "A5", -25, 1.6, .3)
waltz("12 the ribbons", S(12), S(13), 12, -21, mel="cello", strings=-24, e=.72); thin("12 under the water", S(12), S(13), "D5", -32, att=.6); H(Q["tug12"] + .02, "D2", -17, 2., 0, body=.6)
waltz("13 the red one", S(13), S(14), 8, -21, strings=-26, e=.55, glass=True)
# ==== 14: one note. 15, 16: it goes on, tired
thin("14 one note", S(14) - .1, S(15) + .1, "A4", -25, att=.1)
waltz("15 red, red, red", S(15), S(16), 4, -23, mel=None, strings=-26, e=.5); waltz("16 they all do", S(16), S(17), 6, -21, strings=-26); thin("17 home", S(17) - .1, S(18), "D5", -32, att=.4)
waltz("17 the code", S(17), S(18), 8, -22, mel=None, strings=-27); thin("18 one note", S(18) - .1, Q["yes19"][0] - .12, "A4", -25, att=.2, damp=.1)
# ==== 19-21: yes! and then all of them
waltz("20 he is here", Q["yes19"][1] + .3, S(21), 8, -23, strings=-27, e=.42, glass=True); trem("21 all of them", S(21), S(22), -26, (("vas", "A3"), ("vns", "D#5"), ("vas", "F4")), sw=(.3, 1.2)); under("21 low", S(21), S(22), -24, "D2", "D#2"); drums("21 all", Q["all21"][0], -19, p="mp_1")
# ==== 22: he strokes the old cup: the cello, sorry. 23: the brush. 24: choose
waltz("22 three hundred years", S(22), S(23), 12, -20, mel="cello", strings=-24); waltz("23 a blue line", S(23), S(24), 14, -22, strings=-28, glass=True); thin("23 blue", Q["line23"], S(24), "E5", -31, att=.5)
chords("24 choose", S(24), S(25), -25, [(1, Gm + MD("A#3")), (1, Am + MD("C#4"))], pres=1.2); H(V0("L17"), "D4", -21); H(WD("L17", "paint") - .04, "C#4", -21); H(Q["blow24"], "A4", -24)
# ==== 25-31: ONE held note, and the room holds its breath before the small cup
one = Q["one27"]; thin("25 one note", S(25) - .1, S(26), "A4", -25, att=.3); under("26 the table", Q["all26"][0], one - .55, -25, "D2", "A2", damp=.25); thin("26 one note", S(26), one - .55, "A4", -26, damp=.2)
thin("28 one note", one + .75, S(30), "D5", -28, att=.8); under("30 if he goes", S(30), S(32), -24, "D2", "A2", sw=(.4, 1.)); thin("30 one note", S(30) - .1, S(32), "A4", -26, att=.3); H(Q["down30"], "D2", -18, 2.6, 0, body=.5); H(Q["up31"] + .5, "A4", -23, 2.4)
# ==== 32: no, no, no. 33: a kiss. 34: if I stay
trem("32 no", S(32), S(33), -25, (("vas", "A3"), ("vas", "D#4")), sw=(.6, 1.)); under("32 low", S(32), S(33), -24, "D2", "D#2")
sings("33 the kiss", (("A4", 2), ("D5", 1), ("F5", 2)), S(33) + .1, .42, -20, pick_vc, tr=-12, stop=S(34)); chords("33 warm", S(33), S(34), -25, [(1, Dm + MD("F3")), (1, Bb + MD("D3", "F3"))], pres=1.2)
trem("34 if I stay", S(34), Q["pull35"], -22, (("vas", "A3"), ("vas", "D4"), ("vns", "F4")), sw=(.3, 1.3), damp=.02, glide=2.); under("34 low", S(34), Q["pull35"], -21, "A1", "E2", sw=(.4, 1.3), damp=.04)
# ==== 35-37: the one loud place: the waltz with everything
f = Q["pull35"]; drums("35 the pull", f, -11, giant=.9, z=f + 1.8); e = .3; t, i = f, 0
LOUD = [("D2", ("vcs", "D3"), ("vas", "A3"), ("vns", "F4"), ("vns", "D5")), ("A#1", ("vcs", "F2"), ("vas", "D4"), ("vns", "F4"), ("vns", "F5")), ("G1", ("vcs", "G2"), ("vas", "D4"), ("vns", "G4"), ("vns", "D5")), ("A1", ("vcs", "A2"), ("vas", "E4"), ("vns", "G4"), ("vns", "C#5"))]
end = Q["rise37"]; s = Seg("35-37 all of them", f, -12, end + .1, damp=.1, pres=1.3)
while t < end - .05:
    c = LOUD[i % 4]; s.note("cbs", c[0], t, 3 * e, g=.7, swell=(1.2, .7), att=.01, rel=.1, loud=True, pan=.05); [s.note(ins, n, t, 3 * e + .05, g=.55, swell=(1.1, .8), att=.02, rel=.1, loud=True, pan=(-.2, .25, -.35, .35)[j]) for j, (ins, n) in enumerate(c[1:])]
    [s.note("horn", n, t, 3 * e, g=.3, swell=(1., .8), att=.03, rel=.1, loud=True, pan=-.1) for n in (c[2][1],)]; (drums(f"35 beat {i}", t, -17, z=t + 1.) if i % 2 == 0 and i else None); [PL(t + b * e, c[1 + b][1], -17, .8, "harp", .2) for b in (1, 2)]; t += 3 * e; i += 1
s.end(); drums("37 the window", Q["burst37"], -11, giant=1., z=Q["burst37"] + 1.6)
# 37 C: the lights carry him: D major, wide, not loud any more; it does not close
s = Seg("37 home", end - .05, -15, S(38) + .5, damp=.5, pres=1.); [s.note(ins, n, end + d, S(38) + .5 - end - d, g=g, swell=(.8, .6), att=.15, rel=.4, loud=True, pan=p) for ins, n, g, p, d in (("cbs", "D2", .5, .05, 0), ("vcs", "A2", .5, -.2, 0), ("vas", "F#3", .42, .3, .1), ("vas", "D4", .4, -.3, .1), ("vns", "A4", .4, .35, .2), ("vns", "F#5", .34, -.35, .5))]; s.end(); [H(end + .12 + .16 * i, n, -17 - .4 * i, 2.4, -.3 + .07 * i) for i, n in enumerate(("D4", "F#4", "A4", "D5", "F#5", "A5", "D6"))]
# ==== 38: and one stays: the waltz, as if nothing had happened. 39: it goes dark and stops
waltz("38 and one stays", S(38) + .35, S(39), 0, -21, strings=-25); chords("39 the cup comes down", S(39), S(40) - .1, -26, [(1, Gm + MD("A#3")), (1, LO("D#2", "A2") + CB("D#2"))], pres=1.3, damp=.5); [H(S(39) + .15 + .45 * i, n, -22 - i, 1.8) for i, n in enumerate(("D5", "A#4", "A4", "D#4"))]
# ==== 40: the jetty: one thin string. 41: the theme, very soft
thin("40 grey", S(40), S(41), "A4", -32, att=.5); waltz("41 the ribbon", S(41), S(42), 0, -23, strings=-28, glass=True, e=.72); thin("41 her", FR(41, "B"), S(42), "D5", -32, att=.5)
# ==== 42: the theme breaks off; low under the boards. 43: one note, and then nothing at all
H(S(42) + .05, "A4", -22, 1.2); H(S(42) + .4, "D5", -22, 1.); under("42 the eyes", Q["eyes42"] - .1, S(43), -19, "D2", "D#2", sw=(.7, 1.2), damp=.15); trem("42 under the boards", Q["eyes42"], S(43), -28, (("vas", "A3"), ("vas", "D#4")), sw=(.4, 1.1))
thin("43 one note", S(43) - .05, Q["one44"] - .62, "D5", -27, att=.3, damp=.35); under("43 deep", S(43), Q["one44"] - .62, -27, "D2", "A2", damp=.4); H(VE("L28") - .28, "A4", -24, 1., stop=Q["one44"] - .6)

SC = {}; TMP = f"{ROOT}/out/legend-wm/stems"; os.makedirs(TMP, exist_ok=True)
for k, o in STEMS.items():
    g = float(min(1.0, .89 / (np.abs(o).max() + 1e-9))); SC[k] = round(g, 4); tmp = f"{TMP}/{k}.wav"; wavfile.write(tmp, SR, (o * g).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "4", f"{HERE}/{k}.ogg"], check=True)
json.dump({"end": END, "cues": Q, "scale": SC, "segments": [[n, round(float(a), 3), round(float(b), 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in sorted(ROWS, key=lambda r: r[1]): print(f"{r[0]:38s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]:.1f} dB")
