#!/usr/bin/env python3
# The Satori: THE SCORE, from notes. Recorded instruments only: no synth, no hum. ONE PIECE OF MUSIC through the whole film (Jonny, 30 Dec 2026); it holds its breath where the Satori begins to speak (2, 11, 16, 23, 34, 36, 41).
# (Helpers from ../../rumpelstiltskin/sound/score.py)  strings, brass, drums: VSCO 2 CE (CC0) https://github.com/sgossner/VSCO-2-CE | the koto = a Dan Tranh (plucked zither), the bamboo flute = recorders, bowed cymbal and iron: VCSL (CC0) https://github.com/sgossner/VCSL
#   get them: git clone --depth 1 <address> out/instruments/{vsco,vcsl}; then  nice -n 19 /tmp/vv/bin/python3 storyboards/series/legend/satori/sound/score.py [out/instruments]
# -> sound/{orch,drum,pluck,solo}.ogg + score.json. EVERY position comes from timing.json; then run ../sa-mix.mjs.
# THE QUESTION (our own), in the old Japanese scale D Eb G A Bb: "What are you thinking?" = D G A Bb A, and "Nothing, my love." = G Eb D. Under it the koto by the fire goes round: D A D' Eb' A G.
#   1 question and answer on the koto | 14, 15 the flute has it: the legend | 17 cello, she asks alone | 22 violas: she stands | 27, 28 = 1, lower, with a wrong note | 30 the flute again | 33 the koto walks low, a drum under every step
#   34 the cello asks, 35 the koto answers as in 1 | 37, 38 one thread climbs | 41 the question alone; it stops on the Bb and nobody answers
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
def pick_vc(m): k, x = min(VC, key=lambda v: abs(v[0] - m)); return SR, x, k, .02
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
# ==== the koto and the question
K = lambda t, n, db, dur=1.7, p=-.12, stop=None, q="mf", body=0.: PL(t, n, db - 7, dur, "lut", p, body, stop, q)   # its strings ring into each other: 7 dB under what is written
FIRE = ("D3", "A3", "D4", "D#4", "A3", "G3")                                    # the wheel by the fire
LOW_ = ("D2", "A2", "D3", "D#3", "A2", "G2")
def wheel(name, a, z, e, db, pat=FIRE, first=0, tr=0, dur=1.5, stop=None, skip=(), acc=2.2, grow=0., body=0.):
    ts, q = grid(a, z, e); n = len(ts)
    for k, t in enumerate(ts):
        i = (k + first) % 6
        if i in skip: continue
        K(t + .006 * rnd(), midi(pat[i]) + tr, db + (acc if i == 0 else 0) + grow * k / max(1, n) + .6 * rnd(), dur, -.2 + .08 * i, stop, "ff" if db > -17 and i == 0 else "mf", body)
    ROWS.append((name, a, z, db))
ASK, ANS = (("D4", 1), ("G4", 1), ("A4", 1), ("A#4", 2), ("A4", 2)), (("G4", 1), ("D#4", 1.5), ("D4", 3))
def says(notes, t, e, tr=0):
    o = []
    for n, l in notes: o.append((midi(n) + tr, t, l * e)); t += l * e
    return o
def koto(name, notes, t, e, db, tr=0, stop=None, p=.15):
    for m, u, d in says(notes, t, e, tr): K(u, m, db, max(1.6, d + 1.), p, stop)
    ROWS.append((name, t, t + e * sum(l for _, l in notes), db))
def sings(name, notes, t, e, db, pick, tr=0, att=.06, pres=.3, stop=None, porta=.12, damp=.3):
    q = says(notes, t, e, tr); solo(name, t - .02, [(m, u, d * 1.02, 1. if i % 2 == 0 else .85) for i, (m, u, d) in enumerate(q)], db, pick=pick, pres=pres, att=att, porta=porta, stop=stop or q[-1][1] + q[-1][2] + .35, damp=damp)
def under(name, a, z, db, n="D2", up="A2", pres=1.4, sw=(.5, 1.), damp=.35, loud=False):   # ONE long low bow under its voice: friendly, near
    s = Seg(name, a, db, z, damp=damp, pres=pres); s.note("cbs", n, a, z - a, g=.55, swell=sw, att=.3, rel=.3, loud=loud, pan=.05); s.note("vcs", up, a + .08, z - a - .08, g=.4, swell=sw, att=.35, rel=.3, loud=loud, pan=-.15); s.end()
def steps(name, ts, db, rate=.9, giant=True, fade=.5, grow=0.):                  # a big drum far away, one soft blow each
    if not len(ts): return
    s = Seg(name, ts[0] - .02, db, ts[-1] + 1.4, damp=.5, stem="drum", pres=1.2)
    for k, t in enumerate(ts): s.drum((hc.GIANT % "f_1") if giant else (hc.BD % "mp_1"), t, .5 * (1 + grow * k / max(1, len(ts) - 1)), dur=1.2, rate=rate, fade=fade)
    s.end()
Dm, Eb, Gm, Ad = LO("D2", "A2") + CB("D2"), LO("D#2", "A#2") + CB("D#2"), LO("G2", "D3") + CB("G1"), LO("A1", "D#2") + CB("A1")
GAPS = .5                                                                       # the music is gone this long before it speaks

# ==== 1: by the fire: the koto goes round from the first instant, low strings under it: question and answer lie on their words
o2 = V0("L03") - GAPS
wheel("1 koto by the fire", .02, o2 - .1, .27, -20, stop=o2)
chords("1 low strings", 0, o2, -24, [(1, Dm + MD("A3")), (1, Eb + MD("G3")), (1, Dm + MD("A3"))], pres=1.5, over=0, damp=.12)
koto("1 the question", ASK[1:], V0("L01") + .1, .19, -22, stop=o2); koto("1 the answer", ANS, V0("L02") + .05, .2, -20, stop=o2)
s = Seg("1 something at the window", Q["up1"] - .4, -25, o2, damp=.05, pres=.9); s.note("vns", "D#5", Q["up1"] - .4, o2 - Q["up1"] + .4, g=.3, swell=(.15, 1.1), att=.4, rel=.05, pan=.3, glide=1.); s.note("vas", "A3", Q["up1"] - .2, o2 - Q["up1"] + .2, g=.35, swell=(.2, 1.1), att=.3, rel=.05, pan=-.3); s.end()
# ==== 2: it speaks: one low bow, nothing else; behind the last word the koto falls a half step
under("2 its voice", V0("L03") - .1, S(3) + .1, -27)
K(VE("L03") + .04, "D#3", -21); K(VE("L03") + .04, "A2", -23)
# ==== 3: she sees it; then she looks at him
chords("3 the strings hold still", S(3), S(4), -26, [(1, LO("D2") + MD("G#3") + HI("D5"))], pres=1.1)
K(Q["see3"], "D#4", -20, 2.); K(Q["him3"], "A3", -20, 2.); K(VE("L04") + .03, "D3", -19, 1.6)
# ==== 4: he smiles no more; an arm grows past him: low plucks, one for every joint; the latch
under("4 low bow", S(4), Q["slam5"] - .05, -26, "C#2", "G#2", damp=.06)
a, z = FR(4, "B"), Q["latch4"]; pizz("4 the arm", [a + (z - a) * f for f in (.05, .3, .55, .8)], ("D2", "D#2", "E2", "F2"), -21, .8, .2)
s = Seg("4 up to the latch", a, -24, Q["slam5"] - .04, damp=.02, pres=.8); [s.note(i, n, a + d, Q["slam5"] - a - d, g=g, swell=(.12, 1.3), att=.2, rel=.01, pan=p, glide=1.5) for i, n, g, p, d in (("vla", "D#3", .5, -.3, 0), ("vla", "A3", .45, .3, .3), ("vln", "D#4", .3, .1, .7))]; s.end()
# ==== 5: the door: all of it, then running plucks that go round too fast
t = Q["slam5"]; drums("5 the door", t, -14, giant=.8)
s = Seg("5 low brass and strings", t, -17, S(6) + .1, damp=.35, pres=1.5); [s.note(i, n, t, S(6) - t + .1, g=g, swell=(1.3, .35), att=.006, rel=.3, loud=True, pan=p) for i, n, g, p in (("vcs", "D2", .7, -.2), ("cbs", "D2", .6, .1), ("tbn", "D#2", .4, .2), ("vas", "G#3", .4, -.3), ("vas", "A3", .4, .3))]; s.end()
wheel("5 the koto runs", t + .12, V0("L07") - .3, .135, -20, first=1, dur=.8, stop=V0("L07") - .25)
trem("5 shivering", t + .1, S(6) - .1, -25, (("vas", "A3"), ("vas", "D#4")), sw=(1.1, .5))
# ==== 6, 7: the axe: its voice; her eyes; iron slides over the floor: a bowed low string goes with it
under("6 its voice", V0("L07") - .15, S(7), -26); K(Q["eyes6"], "D#4", -20, 1.6)
a, z = Q["slide7"] - .15, S(8); s = Seg("7 slides away", a, -21, z + .15, damp=.2, pres=1.3)
[s.note(i, n, a, z - a + .15, g=g, swell=(.6, 1.1), att=.12, rel=.15, loud=l, pan=p, glide=gl) for i, n, g, l, p, gl in (("vcs", "A2", .6, True, .2, -3), ("cbs", "D2", .55, True, 0, -1), ("vas", "D#4", .3, False, -.3, -2))]; s.end()
# ==== 8: the rule, as clear as glass: three held chords, one koto string before every part of the sentence
chords("8 the rule", S(8), S(9), -27, [(1, Dm + MD("G3")), (1, Eb + MD("A#3")), (1.2, Ad + MD("G3"))], pres=1.2)
K(V0("L08") - .02, "D4", -20); K(FR(8, "B") - .02, "G3", -20); K(WD("L08", "when") - .05, "D#4", -19, 2.2); K(VE("L08") + .06, "D3", -18, 2., body=.4)
# ==== 9: he thinks of himself: a quick heart; the koto hurries low
under("9 its voice", S(9), S(10), -27, "C#2", "G#2"); a, z = FR(9, "B") - .1, S(10); wheel("9 he would run", a, z, .16, -24, LOW_, dur=.7, grow=4)
steps("9 his heart", [S(9) + .3 + d for d in (0, .28, 1.0, 1.28, 2.0, 2.24, 2.9, 3.12) if S(9) + .5 + d < z], -23, 1.1, False, .3)
# ==== 10: they look at each other: two strings, nearly tender; it stops in the middle, because the door is empty
z = Q["empty11"]; chords("10 they look at each other", S(10), z, -25, [(1, LO("D2", "A2") + MD("F3", "A3")), (1, LO("D#2") + MD("G3", "A#3"))], pres=1., over=0, damp=.02)
for t, n in ((Q["turn10"], "A3"), (Q["turn10"] + .3, "A#3"), (V0("L10") + .1, "G4"), (V0("L10") + .45, "D#4")): K(t, n, -21, 1.6, stop=z)
# ==== 11: NOTHING. 12: it is between them: a rising shiver, cut dead by her eyes. 13: nothing; one low string when it smiles
j, e = Q["jaws12"], Q["stop13"]
s = Seg("12 jaws", j, -18, e, damp=.008, pres=1.3); [s.note(i, n, j + d, e - j - d, g=g, swell=(.1, 1.5), att=.25, rel=.004, loud=True, pan=p, glide=gl) for i, n, g, p, d, gl in (("vc", "D2", .7, -.2, 0, 1), ("cb", "D#2", .6, .1, 0, 1), ("vla", "G#3", .5, .3, .2, 2), ("vla", "A3", .5, -.3, .4, 2), ("vln", "D#5", .35, .2, .7, 3))]; s.end()
K(Q["shut13"] + .35, "D2", -18, 2.6, 0, body=.5); K(Q["shut13"] + .95, "D#3", -22, 2., .2)
# ==== 14, 15: the legend: the koto is back, slower, and a flute has the question
e_ = .36; a, z = S(14) - .02, V0("L14") - GAPS
wheel("14-15 koto, slower", a + .1, z - .1, e_, -23, dur=2.2, stop=z, skip=(3,))
chords("14 low strings", a, S(15), -27, [(1, Dm), (1, Gm + MD("A#3"))], pres=1.2); chords("15 low strings", S(15), z, -26, [(1, Eb + MD("G3")), (1.4, Dm + MD("A3"))], pres=1.2, over=0, damp=.3)
sings("14 the flute asks", ASK, S(14) + .05, .42, -25, pick_rec, tr=0, att=.09, stop=S(15) + .1)
sings("15 the flute answers, too low", ANS, S(15) + .3, .55, -26, pick_rec, att=.09)
for t, n in zip(Q["heads15"], ("D4", "D#4")): K(t, n, -19, 2., .3)
# ==== 16: warm, almost sorry. 17: she asks alone: a cello
under("16 its voice", V0("L14") - .12, S(17), -27, "G1", "D2")
chords("17 one tear", S(17), Q["grab18"], -27, [(1, LO("G2", "D3") + MD("A#3")), (1, LO("D#2", "A#2") + MD("G3"))], pres=.9, over=0, damp=.05)
sings("17 the cello asks", (("D4", 1), ("G4", 1), ("A#4", 1.6), ("A4", 3)), S(17) + .12, .33, -22, pick_vc, stop=Q["grab18"], damp=.04)
# ==== 18: he grabs her; the bowl: the koto falls with the chestnuts, string by string
t = Q["grab18"]; s = Seg("18 he grabs", t, -17, FR(18, "B") + .5, damp=.4, pres=1.4); [s.note("spc", n, t + d, .3, g=.8, loud=True, pan=p) for n, d, p in (("D2", 0, -.2), ("A2", 0, .2), ("D#2", .28, -.2), ("A#2", .28, .2))]; s.note("vcs", "D2", t, FR(18, "B") + .5 - t, g=.4, swell=(1.1, .4), att=.02); s.end()
t = Q["tip18"]; [K(t + .055 * k, n, -18 - .3 * k, 1.1, -.4 + .1 * k) for k, n in enumerate(("D5", "A#4", "A4", "G4", "D#4", "D4", "A#3", "A3", "G3"))]; ROWS.append(("18 the bowl falls", t, t + .6, -18)); K(t + .62, "D2", -17, 2.2, 0, body=.5)
# ==== 19: it smiles: its low bow, and one string for the grin
under("19 its voice", S(19), S(20), -26, "D2", "G#2"); K(Q["grin19"], "D#4", -21, 1.8); K(Q["grin19"] + .02, "D4", -23, 1.8)
# ==== 20, 21, 22: they glow: a tick that nobody can read (it never comes evenly), one thin string; the strings hold their breath
a, z = S(20), Q["crack23"] - .05
for k, t in enumerate(Q["crack20"]): K(t, "A#4", -19, .9, .3)
tick = [.0, .38, .62, 1.12, 1.3, 1.92, 2.16, 2.74, 3.3, 3.44, 4.1, 4.62, 4.8, 5.46]
for k, d in enumerate(tick):
    if a + .1 + d < S(22): PL(a + .1 + d, ("D3", "D3", "D#3")[k % 3], -26 + (2 if k % 3 == 2 else 0), .5, "vcp", (-.3, .3)[k % 2], 0., None, "v1")
ROWS.append(("20-21 uneven ticks", a, S(22), -26))
chords("20 low", S(20), S(21), -26, [(1, Dm + MD("G#3"))], pres=1.2); thin("20-21 a thread", S(20) + .6, S(22), "D6", -33, bend=.5, att=.5)
s = Seg("21 the face shoots up", Q["shoot21"] - .02, -18, S(22) + .1, damp=.2, pres=1.3); [s.note(i, n, Q["shoot21"], S(22) - Q["shoot21"] + .1, g=g, swell=(1.2, .3), att=.008, rel=.2, loud=True, pan=p) for i, n, g, p in (("vcs", "D2", .6, -.2), ("cbs", "D#2", .55, .1), ("vas", "G#3", .4, .3))]; s.end()
chords("22 she stands", S(22), S(23) - .05, -25, [(1, LO("D2", "A2") + CB("D2")), (1, LO("G2", "D3") + CB("G1"))], pres=1.2, over=0, damp=.25)
sings("22 the violas ask back", (("D4", 1), ("G4", 1), ("A4", 1), ("A#4", 3)), V0("L20") - .05, .4, -25, pick_vno, tr=0, stop=S(23) - .02, damp=.25)
# ==== 23: silence; ONE thread. 24: the chestnut (no music on it: it is the one loud thing); a drum a moment behind it
thin("23 one thread", S(23) + .1, Q["bang24"] - .28, "A5", -34, att=.6, damp=.01)
b = Q["bang24"]; drums("24 behind the bang", b + .06, -16, giant=.9, z=b + 1.8)
# ==== 25: it runs: drums, the koto in tatters; it goes out through the wall
a, z = b + .12, Q["wind26"]; cr = Q["crash25"]
s = Seg("25 it runs", a, -17, z + .1, damp=.5, pres=1.3)
for k, t in enumerate(grid(a, cr, .125)[0]): s.note("spc", ("D2", "D2", "D#2", "D2", "G#2", "D2", "D#2")[k % 7], t, .22, g=.75, loud=True, pan=(-.3, .3)[k % 2])
[s.note(i, n, a, cr - a + .4, g=g, swell=(.6, 1.2), att=.03, rel=.3, loud=True, pan=p, glide=gl) for i, n, g, p, gl in (("vln", "D#4", .35, .3, 3), ("vla", "A3", .4, -.3, 3), ("tbn", "D#2", .35, .1, 0))]
s.note("vcs", "D2", cr, z - cr, g=.6, swell=(1.2, .3), att=.01, rel=.3, loud=True); s.note("cbs", "D2", cr, z - cr, g=.6, swell=(1.2, .3), att=.01, rel=.3, loud=True); s.end()
drums("25 through the wall", cr, -15, giant=.9)
# ==== 26: the fire goes out: the music freezes to one cold line; behind her, iron
chords("26 cold", Q["wind26"], S(27), -25, [(1, LO("D2", "A2") + CB("D2") + MD("A3")), (1.4, LO("D#2", "A2") + CB("D#2") + MD("G3"))], pres=1.1)
sings("26 the flute, alone", (("A4", 1), ("A#4", .5), ("A4", 1.5), ("G4", 1)), Q["out26"] - .1, .34, -25, pick_rec, att=.08)
s = Seg("26 the axe is lifted", Q["axe26"] - .1, -21, S(27) + .15, damp=.2, pres=1.2); s.note("vcs", "D2", Q["axe26"] - .1, S(27) - Q["axe26"] + .25, g=.6, swell=(.4, 1.1), att=.15, rel=.2, loud=True, glide=1); s.note("cbs", "C#2", Q["axe26"] - .1, S(27) - Q["axe26"] + .25, g=.55, swell=(.4, 1.1), att=.15, rel=.2, loud=True); s.end()
# ==== 27, 28: = 1, the same music, a fourth lower, slower; one string of the koto is wrong (E instead of Eb)
BAD = ("D3", "A3", "D4", "E4", "A3", "G#3"); a, z = S(27), S(29)
wheel("27-28 the koto again, wrong", a + .1, z, .3, -23, BAD, tr=-5, dur=1.8); chords("27 low strings", a, S(28), -26, [(1, LO("D2", "A2") + CB("A1")), (1, LO("D#2", "A2") + CB("A1"))], pres=1.4)
chords("28 low strings", S(28), z, -25, [(1, LO("D2", "G#2") + CB("D2") + MD("F3")), (1, LO("D2", "A2") + CB("D2") + MD("F3"))], pres=1.4)
koto("27 the question, his", ASK[1:], VE("L22") - .1, .2, -21, tr=-5); K(Q["see28"], "D#4", -20, 1.8, .2); koto("28 the answer, hers", ANS, V0("L23") + .02, .24, -19)
# ==== 29: snow on the bed: warm strings, and under them the wrong bass
chords("29 take me over the bridge", S(29), S(30), -25, [(1, LO("D2", "A2") + MD("F3", "A3")), (1, LO("A#1", "F2") + CB("A#1") + MD("D3")), (1.2, Ad + MD("G3"))], pres=1.1); wheel("29 koto", S(29) + .05, S(30), .3, -25, tr=0, dur=1.8, skip=(1, 4))
K(FR(29, "B") - .02, "D#3", -19, 2.4, 0, body=.5)
# ==== 30: = 14: the flute tells it; the axe is laid down; outside one eye
chords("30 low strings", S(30), S(31), -26, [(1, Dm), (1, Gm + MD("A#3")), (1, Eb + MD("G3"))], pres=1.2); wheel("30 koto, slower", S(30) + .1, Q["eye30"] - .1, .36, -24, dur=2.2, skip=(3,))
sings("30 the flute asks", ASK, S(30) + .1, .4, -25, pick_rec, att=.09)
K(Q["eye30"] + .05, "D2", -18, 2.6, 0, body=.5); thin("30 one eye", Q["eye30"], S(31) + .1, "D#6", -32, att=.3)
# ==== 31-33: the bridge: the koto walks, low; a far drum under the steps; it all comes nearer
a, z = S(31), S(33); wheel("31-32 the koto walks", a + .02, z, .31, -22, LOW_, dur=1.4, skip=(3,), body=.25)
chords("31 the storm", a, S(32), -25, [(1, Dm + MD("A3")), (1, LO("D2", "G#2") + CB("D2") + MD("A#3"))], pres=1.2); chords("32 low strings", S(32), S(33), -25, [(1, Gm + MD("A#3")), (1, Eb + MD("A3")), (1, Ad + MD("G3"))], pres=1.2)
koto("31 after you", (("A3", 1), ("A#3", 1), ("A3", 2)), V0("L26") + .05, .28, -22); thin("32 the eye below", Q["eye32"] - .1, S(33) + .2, "D6", -31, att=.4, bend=.5)
a, z = S(33), V0("L28") - GAPS; ts, _ = grid(a + .05, z - .15, .52); steps("33 a drum under every step", ts, -23, .85, grow=.7)
wheel("33 it climbs along with her", a + .05, z - .08, .26, -21, LOW_, dur=1.1, stop=z, grow=3, body=.3)
s = Seg("33 from rope to rope", a, -22, z, damp=.02, pres=1.3); [s.note(i, n, a + d * (z - a), (z - a) * (1 - d), g=g, swell=(.3, 1.3), att=.2, rel=.02, loud=True, pan=p, glide=gl) for i, n, g, p, d, gl in (("vcs", "D2", .55, -.2, 0, 1), ("cbs", "D2", .5, .1, 0, 1), ("vas", "A3", .35, .3, .3, 1), ("vns", "D#5", .22, -.3, .55, 2))]; s.end()
# ==== 34: silence, his question; then the cello says it again. 35: her answer = his, on the koto
z = V0("L30") - GAPS; under("34 one low bow", V0("L28") - .05, S(35), -28, "D2", "A2")
sings("34 the cello asks", ASK[1:], V0("L28") + .05, .27, -24, pick_vc, stop=S(35) + .1)
chords("35 nearly tender", S(35), z, -27, [(1, LO("D2", "A2") + MD("F3")), (1, LO("D#2", "A#2") + MD("G3"))], pres=1., over=0, damp=.1); koto("35 the answer", ANS, V0("L29") + .05, .24, -19, stop=z)
# ==== 36: it speaks: nothing; then the drum. 37: one thread that climbs, a heart that slows; it waits. 38: higher; her eyes close, and it stops
p_ = Q["stop36"]; drums("36 his hand stops", VE("L30") + .05, -23, giant=.8); under("36 low", VE("L30") + .02, S(37) + .2, -24, "D2", "D#2", loud=True)
a, z = S(37), Q["shut39"]; under("37 its voice", a, S(38) + .1, -26, "C#2", "G#2")
steps("37 one heart", [a + d for d in (.3, 1.25, 2.3, 3.45, 4.7) if a + d < S(38) - .1], -23, .9)
thin("37-38 one thread climbs", a + .4, z, "A5", -29, bend=5., att=.6, damp=.01, step=2.2)
s = Seg("38 it waits", S(38), -21, z, damp=.01, pres=1.3); [s.note(i, n, S(38), z - S(38), g=g, swell=(.25, 1.4), att=.3, rel=.01, loud=True, pan=p, glide=gl) for i, n, g, p, gl in (("vc", "D2", .6, -.2, .5), ("cb", "D#2", .55, .1, .5), ("vla", "A3", .45, .3, 1.5), ("vla", "G#3", .4, -.3, 1.5))]; s.end()
# ==== 39: her eyes are shut: NOTHING, a snap. NOT an ending: a low bow turns on, the koto asks for him left, right, below
n39 = Q["snap39"]; s = Seg("39 it turns on", n39 + .35, -24, Q["ear41"] + .1, damp=.12, pres=1.4)
L_ = Q["ear41"] - n39 - .25; s.note("cbs", "D2", n39 + .35, L_, g=.55, swell=(.4, 1.1), att=.5, rel=.1, pan=.05); s.note("vcs", "D#2", n39 + .6, L_ - .25, g=.4, swell=(.4, 1.1), att=.5, rel=.1, pan=-.2); s.note("vas", "A3", Q["open40"], Q["ear41"] - Q["open40"] + .1, g=.3, swell=(.3, 1.2), att=.4, rel=.1, pan=.3); s.end()
for t, n in zip([Q["open40"]] + Q["look40"], ("D4", "G4", "A4", "D#4")): K(t, n, -20, 1.8, (0, -.5, .5, 0)[("D4", "G4", "A4", "D#4").index(n)])
# ==== 41 = 11: nothing; its voice; then the question's last two notes, and nobody answers
v = VE("L32"); K(v + .28, "A4", -21, 2.2, .1); K(v + .56, "A#4", -20, 2.6, .1)
s = Seg("41 what stays", v + .2, -30, END, damp=.05, pres=1.3); s.note("cbs", "D2", v + .2, END - v - .2, g=.5, swell=(.5, 1.), att=.5, rel=.05); s.end()

SC = {}; TMP = f"{ROOT}/out/legend-sa/a1/stems"; os.makedirs(TMP, exist_ok=True)
for k, o in STEMS.items():
    g = float(min(1.0, .89 / (np.abs(o).max() + 1e-9))); SC[k] = round(g, 4); tmp = f"{TMP}/{k}.wav"; wavfile.write(tmp, SR, (o * g).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "4", f"{HERE}/{k}.ogg"], check=True)
json.dump({"end": END, "cues": Q, "scale": SC, "segments": [[n, round(float(a), 3), round(float(b), 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in sorted(ROWS, key=lambda r: r[1]): print(f"{r[0]:38s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]:.1f} dB")
