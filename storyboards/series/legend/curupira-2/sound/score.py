#!/usr/bin/env python3
# The Curupira, film 2 ("two Papas"): THE SCORE, from notes. Recorded instruments only: no synth, no hum. ONE PIECE OF MUSIC through the whole film (Jonny, 30 Dec 2026).
# It is silent twice: when she lays the vine in his hand (17) and when the hand closes (28).
# (Helpers from ../../satori/sound/score.py)  strings, brass, drums: VSCO 2 CE (CC0) https://github.com/sgossner/VSCO-2-CE | flute = recorders: VCSL (CC0) https://github.com/sgossner/VCSL | guitar: FreePats Spanish Classical Guitar (CC0) https://freepats.zenvoid.org
#   get them: out/instruments/{vsco,vcsl,freepats-gtr}; then  nice -n 19 /tmp/vv/bin/python3 storyboards/series/legend/curupira-2/sound/score.py [out/instruments]
# -> sound/{orch,drum,pluck,solo}.ogg + score.json. EVERY position comes from timing.json; then run ../c2-mix.mjs.
# A minor with a Bb in it. THE FATHER'S TUNE (our own) = E C B A on the guitar. It is whole only while she believes in one of them; each time a print, a foot or a knot says otherwise a note goes missing or falls to the Bb.
#   the one OUTSIDE has a wooden flute, sweet; the one INSIDE a low bow, warm. 1-4 guitar turns | 5 the legend: flute | 16 the guitar alone: her father's vine | 18-23 the knots | 24 she runs | 25-26 the flute, near | 27 all of it | 31 the tune, slower; its last note stays open
import glob, importlib.util, json, os, subprocess, sys, warnings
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
    "rec": (hc.V2 + "Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib", r"_([A-G]#?\d)_(rr1)", "rr1", "rr1", 12), "brec": (hc.V2 + "Aerophones/Edge-blown Aerophones/Baroque Bass Recorder/SusVib", r"_([A-G]#?\d)_(rr1)", "rr1", "rr1", 12)})
os.makedirs(INS + "/gtr", exist_ok=True)
for f in glob.glob(INS + "/freepats-gtr/samples/*.flac"):
    o = f"{INS}/gtr/{os.path.basename(f)[:-5]}.wav"
    if not os.path.exists(o) and "/A1." not in f: subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f, "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", o], check=True)
hc.INST["gtr"] = ("../gtr", r"^([A-G]#?\d)()", "", "", 0)
hc.PLUCK |= {"cbp", "vcp", "gtr"}
hc.INST = {k: hc.INST[k] for k in "gtr rec brec vln vla vc cb vcs cbs vas vns vno cbp vcp spc tbn horn tuba".split()}
bank = hc.Bank(INS + "/vsco")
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
# ==== the guitar and the father's tune
G = lambda t, n, db, dur=2., p=-.12, stop=None, body=0.: PL(t, n, db - 5, dur, "gtr", p, body, stop, "")
AM, BB, DM, EE, FF = ("A2", "E3", "A3", "C4", "E4", "C4"), ("A2", "F3", "A#3", "D4", "F4", "D4"), ("D3", "A3", "D4", "F4", "A4", "F4"), ("E2", "B2", "E3", "G#3", "B3", "E3"), ("F2", "C3", "F3", "A3", "C4", "A3")
def wheel(name, a, z, e, db, bars, first=0, tr=0, dur=1.7, stop=None, skip=(), acc=2., grow=0., body=0.):
    ts, q = grid(a, z, e); n = len(ts)
    for k, t in enumerate(ts):
        i = (k + first) % 6
        if i in skip: continue
        G(t + .006 * rnd(), midi(bars[(k + first) // 6 % len(bars)][i]) + tr, db + (acc if i == 0 else 0) + grow * k / max(1, n) + .7 * rnd(), dur, -.2 + .08 * i, stop, body if i == 0 else 0.)
    ROWS.append((name, a, z, db))
PAPA = (("E4", 1), ("C4", 1), ("B3", 1), ("A3", 2.2))                          # the father's tune
PAPB = (("E4", 1), ("C4", 1), ("A#3", 2.2))                                     # ... it falls a step short
FLU = (("A4", 1.5), ("C5", .5), ("B4", 1), ("A4", .5), ("E4", 2))               # the flute that calls from the trees
FLB = (("A4", 1.5), ("C5", .5), ("A#4", 2.5))
def says(notes, t, e, tr=0):
    o = []
    for n, l in notes: o.append((midi(n) + tr, t, l * e)); t += l * e
    return o
def tune(name, notes, t, e, db, tr=0, stop=None, p=.15, body=0.):
    for m, u, d in says(notes, t, e, tr): G(u, m, db, max(1.8, d + 1.2), p, stop, body)
    ROWS.append((name, t, t + e * sum(l for _, l in notes), db))
def sings(name, notes, t, e, db, pick, tr=0, att=.06, pres=.3, stop=None, porta=.12, damp=.3):
    q = says(notes, t, e, tr); solo(name, t - .02, [(m, u, d * 1.02, 1. if i % 2 == 0 else .85) for i, (m, u, d) in enumerate(q)], db, pick=pick, pres=pres, att=att, porta=porta, stop=stop or q[-1][1] + q[-1][2] + .35, damp=damp)
def under(name, a, z, db, n="A1", up="E2", pres=1.4, sw=(.5, 1.), damp=.35, loud=False):   # the one INSIDE: one long low bow, warm, near
    s = Seg(name, a, db, z, damp=damp, pres=pres); s.note("cbs", n, a, z - a, g=.5, swell=sw, att=.25, rel=.3, loud=loud, pan=.05); s.note("vcs", up, a + .06, z - a - .06, g=.45, swell=sw, att=.3, rel=.3, loud=loud, pan=-.15); s.end()
def steps(name, ts, db, rate=.9, giant=True, fade=.5, grow=0.):
    if not len(ts): return
    s = Seg(name, ts[0] - .02, db, ts[-1] + 1.4, damp=.5, stem="drum", pres=1.2)
    for k, t in enumerate(ts): s.drum((hc.GIANT % "f_1") if giant else (hc.BD % "mp_1"), t, .5 * (1 + grow * k / max(1, len(ts) - 1)), dur=1.2, rate=rate, fade=fade)
    s.end()
def rise(name, a, z, db, ns, sw=(.12, 1.4), gl=1.5, damp=.01, pres=1.2):          # strings that climb and are cut dead at z
    s = Seg(name, a, db, z, damp=damp, pres=pres)
    for j, (i, n, g) in enumerate(ns): d = j * .12 * (z - a); s.note(i, n, a + d, z - a - d, g=g, swell=sw, att=.2, rel=.01, loud=g > .5, pan=(-.25, .1, .3, -.3)[j % 4], glide=gl)
    s.end()
def blow(name, t, z, db, ns, damp=.4, pres=1.4):                                  # one hard chord that falls away
    s = Seg(name, t, db, z, damp=damp, pres=pres); [s.note(i, n, t, z - t, g=g, swell=(1.3, .35), att=.006, rel=.3, loud=True, pan=(-.2, .1, .25, -.3, .3)[j % 5]) for j, (i, n, g) in enumerate(ns)]; s.end()
Am, Bb, Dm, F_, E_ = LO("A2", "E3") + CB("A1"), LO("A#2", "F3") + CB("A#1"), LO("D2", "A2") + CB("D2"), LO("F2", "C3") + CB("F1"), LO("E2", "B2") + CB("E2")

# ==== 1: a voice in the night: the guitar turns from the first instant, a flute lies round "Come out to me"
z = V0("L02") - .06
wheel("1 guitar", .02, z, .2, -20, (AM, AM, BB), stop=z + .03); chords("1 low strings", 0, z, -24, [(2, Am + MD("C4")), (1, Bb + MD("D4"))], pres=1.5, over=0, damp=.03)
sings("1 the flute calls", (("E4", 1), ("A4", 1.6), ("G4", 1), ("A4", 2.4)), Q["turn1"] + .12, .26, -26, pick_rec, att=.08, stop=S(2) + .05)
# ==== 2: "Don't answer." The music stops on it; then his low bow, near and warm
under("2 his low bow", V0("L02") + .02, S(3) + .1, -25); G(Q["cover2"], "E4", -21); G(VE("L02") + .06, "C4", -21); G(VE("L02") + .3, "A3", -20, 2.2, body=.3)
# ==== 3, 4: each says it of the other: the same tune, once on the flute, once under the low bow
a, z = S(3), S(5); wheel("3-4 guitar", a + .02, Q["shut4"] - .1, .2, -22, (AM, BB, DM, AM)); chords("3 strings", a, S(4), -26, [(1, Am + MD("C4")), (1, Bb + MD("D4"))], pres=1.2)
sings("3 the flute", FLB, V0("L03") - .02, .24, -27, pick_rec, att=.08); G(Q["feet3"], "A#4", -20, 1.8, .2)
under("4 his low bow", S(4), z, -25, "D2", "A2"); tune("4 papa's tune", PAPA, Q["shut4"] + .1, .3, -21)
# ==== 5: the legend: slower; the flute has it, low strings, one drum under the word "backwards"
a, z = S(5), S(6); wheel("5 guitar, slower", a + .05, z - .05, .3, -23, (AM, FF, BB, AM), dur=2.3, skip=(3,)); chords("5 low strings", a, z, -25, [(1, Am + MD("C4")), (1, F_ + MD("C4")), (1.2, Bb + MD("D4")), (1.2, Am + MD("C4"))], pres=1.2)
sings("5 the flute tells it", FLU, a + .15, .42, -24, pick_rec, att=.09); sings("5 ... and falls", FLB, Q["toes5"] - .9, .4, -25, pick_rec, att=.09, stop=S(6) + .1)
drums("5 the feet", Q["toes5"], -21, giant=.7); s = Seg("5 toes", Q["toes5"], -24, S(6) + .1, damp=.3, pres=1.3); s.note("vcs", "A#1", Q["toes5"], 1.6, g=.55, swell=(1.1, .5), att=.02, rel=.3, loud=True); s.note("vas", "E4", Q["toes5"], 1.6, g=.3, swell=(.4, 1.), att=.3, rel=.3); s.end()
# ==== 6, 7: his shirt; quiet, tender: the tune with holes in it; the blanket comes back over the shoulder
G(S(6) + .06, "A3", -21, 2.4); G(Q["slip6"], "E4", -20, 2.); G(Q["pull6"] + .1, "C4", -21, 2.); thin("6 a thread", S(6) + .3, S(7) + .1, "E5", -34, att=.5)
under("7 his low bow", S(7) - .02, S(8), -25, "F1", "C2"); tune("7 papa's tune, not to its end", PAPB, Q["close7"] + .1, .32, -21)
# ==== 8: the rule: three clear chords, one guitar string before each half; then the hand
chords("8 the rule", S(8), S(9), -25, [(1.2, Am + MD("C4")), (1, F_ + MD("C4")), (1.6, E_ + MD("G#3"))], pres=1.3, damp=.1)
G(V0("L08") - .06, "A3", -20); G(V0("L08") + .5, "C4", -21); G(WD("L08", "not") - .06, "E4", -20); G(WD("L08", "hand") - .03, "G#3", -18, 2.4, body=.4)
rise("8 the hand comes over the table", Q["hand8"], S(9), -25, (("vla", "B3", .4), ("vln", "E5", .3)), gl=1.)
# ==== 9: it creeps on; it stops one finger away
a, z = S(9), Q["stop9"]; ts, _ = grid(a + .04, z - .05, .165); pizz("9 it creeps on", ts, ("A2", "A#2", "A2", "C3", "B2"), -22, .5, .15); PL(z, "E2", -19, 1.6, "cbp", 0., .3)
sings("9 the flute, dry", (("E4", 1), ("A#4", 2.5)), V0("L09") + .1, .3, -27, pick_rec, att=.07); thin("9 one finger away", z, S(10) + .4, "E6", -33, att=.4)
# ==== 10: the ring falls: one thread, a drop
thin("10 a thread", S(10) + .3, S(11) + .1, "F5", -32, bend=-.8, att=.2); G(Q["land10"] + .12, "A#3", -21, 2.4); G(Q["land10"] + .45, "A2", -20, 2.6, 0, body=.4)
# ==== 11: her eyes follow the prints to the door: a low string for each of them
a, z = S(11), S(12); ts = [a + .1 + .4 * i for i in range(8)]; pizz("11 print by print", [t for t in ts if t < z - .1], ("A2", "G2", "F2", "E2", "D2", "C2", "A#1", "A#1"), -20, 1.1, 0., .2)
chords("11 low", a, z, -26, [(1, Am), (1.3, Bb + MD("E4"))], pres=1.3); thin("11 a thread", FR(11, "B"), z, "D#6", -33, att=.4)
# ==== 12: "I only came in." True. The low bow, a half step wrong; his joints
under("12 his low bow, wrong", z, S(13) + .1, -24, "A#1", "E2"); G(VE("L11") + .06, "E4", -20, 1.8); trem("12 shivering", Q["crack12"], S(13), -25, (("vas", "E4"), ("vas", "A#3")), sw=(.9, .4))
# ==== 13: her small voice, her heart
steps("13 her heart", [S(13) + d for d in (.1, .36, 1.0, 1.24, 1.8, 2.02)], -20, 1.05, False, .3); chords("13 low", S(13), S(14), -27, [(1, LO("A#1", "F2") + MD("D4"))], pres=1.3); G(Q["knees13"], "F4", -21, 1.6); G(VE("L12") + .04, "A#3", -20, 2.)
# ==== 14: his hand: it climbs and is cut dead one finger away
a, z = S(14), Q["stop14"]; under("14 his low bow", a, z, -24, "A1", "E2", damp=.02); rise("14 it reaches", a + .1, z, -18, (("vc", "A2", .6), ("cb", "A#2", .5), ("vla", "E4", .45), ("vln", "A#4", .4)), gl=2.)
PL(z + .02, "A1", -18, 2.4, "cbp", 0., 0.); thin("14 nothing moves", z + .12, S(15), "E6", -31, att=.3)
# ==== 15: Papa said: a heart, a thread, then two notes of the tune
a, z = S(15), S(16); steps("15 her heart", [a + d for d in (.12, .4, 1.2, 1.48, 2.3, 2.56)], -22, 1.05, False, .3); thin("15 a thread", a, z, "A5", -33, att=.2); under("15 low", a, z, -28, "A1", "A2")
G(V0("L14") + .02, "E4", -21); G(V0("L14") + .36, "C4", -21); G(WD("L14", "knot"), "B3", -20, 2.4)
# ==== 16: = 5: the legend again; the guitar all alone where his vine hangs; then she understands: a cello
a, z = S(16), S(17); wheel("16 guitar", a + .04, Q["find16"] - .04, .3, -23, (AM,), dur=2.2, skip=(3,)); chords("16 low strings", a, z - .1, -26, [(1, Am + MD("C4")), (1.2, F_ + MD("C4")), (1, Dm + MD("A3")), (1.2, E_ + MD("G#3"))], pres=1.2, over=0, damp=.15)
sings("16 the flute tells it", FLU, a + .1, .4, -25, pick_rec, att=.09); tune("16 papa's tune, whole", PAPA, WD("L15", "father") - .05, .42, -19, stop=z)
sings("16 a cello: she understands", (("E3", 1), ("C4", 1), ("B3", 1.2)), Q["see16"] + 1.2, .5, -24, pick_vc, stop=z + .02, damp=.05)
# ==== 17: NOTHING until the vine lies in his hand; then one string
PL(Q["lay17"] + .03, "A1", -20, 2.2, "cbp", 0., .0); G(VE("L16") + .05, "F4", -22, 1.6)
# ==== 18: he shouldn't. The low bow; one finger. 19: they run: strings, faster and faster with the knots
under("18 his low bow", S(18), S(19) + .1, -25, "A1", "E2"); G(Q["knot18"], "A#3", -19, 1.8); G(Q["knot18"] + .3, "E4", -22, 1.4)
def ticker(name, a, z, e0, e1, db, notes, inst="vcp", body=0., grow=3., dur=.5):   # low plucks that hurry
    t, k = a, 0
    while t < z - .04: PL(t, notes[k % len(notes)], db + grow * (t - a) / (z - a) + (1.5 if k % 4 == 0 else 0), dur, inst, (-.3, .3)[k % 2], body, None, "v2"); t += e0 + (e1 - e0) * (t - a) / (z - a); k += 1
    ROWS.append((name, a, z, db))
ticker("19 the knots run", Q["knots19"][0], S(20), .24, .16, -24, ("A2", "C3", "A2", "A#2", "A2", "E3", "A2", "A#2"))
chords("19 low strings", S(19), S(20), -24, [(1, Am + MD("C4")), (1, Bb + MD("D4")), (1, E_ + MD("G#3", "D4"))], pres=1.4); tune("19 the tune goes with his fingers", PAPB, Q["knots19"][2] + .3, .3, -21); G(WD("L18", "six"), "E3", -18, 2., 0, body=.4)
# ==== 20: his ember hair; the feet: a hard chord. She sees it and must keep still
ticker("20 the knots run", S(20), S(22), .16, .13, -23, ("A2", "A#2", "A2", "E3", "A2", "A#2", "D#3", "A#2"))
rise("20 the blanket slides off", S(20), Q["feet20"], -22, (("vcs", "A2", .55), ("vas", "E4", .4), ("vns", "A#4", .28)), gl=1.); blow("20 its feet", Q["feet20"], S(21) + .2, -17, (("vcs", "A2", .7), ("cbs", "A#1", .6), ("tbn", "E3", .35), ("vas", "A#3", .4), ("vas", "D#4", .4))); steps("20 one low drum", [Q["feet20"]], -17, .85)
# ==== 21, 22: she walks to the bolt: the tune on tiptoe over running plucks
chords("21 held breath", S(21), S(22), -26, [(1, LO("A2") + CB("A1") + MD("E4")), (1, LO("A#2") + CB("A1") + MD("E4"))], pres=1.2); under("21 his low bow", V0("L19") - .08, S(22), -26, "A1", "E2")
ticker("22 the knots run", S(22), Q["three23"], .13, .11, -21, ("A2", "A#2", "C3", "A#2", "D3", "A#2", "D#3", "E3")); trem("22 the bolt", S(22), Q["three23"] - .02, -24, (("vas", "E4"), ("vas", "F4"), ("vns", "A#4")), sw=(.4, 1.2), glide=1.)
steps("22 her heart", [S(22) + d for d in (.05, .3, .7, .95, 1.35, 1.6)], -21, 1.1, False, .3, grow=.6)
# ==== 23: THREE. A drum; the candle is gone; a breath of nothing, then it swells
drums("23 three", Q["three23"], -14, giant=.9); blow("23 three, strings", Q["three23"], Q["dark23"] + .1, -18, (("vcs", "A2", .7), ("cbs", "A1", .6), ("vas", "A#3", .4)), damp=.05)
rise("23 in the dark", Q["dark23"] + .3, Q["open24"], -17, (("vcs", "A#1", .7), ("cbs", "A#1", .6), ("vas", "E4", .45), ("vns", "A#4", .35)), gl=1.)
# ==== 24: the door is open: she runs: guitar, strings, drums; the flute high over it, almost happy
a, z = Q["open24"], Q["stop25"]; drums("24 the door", a, -16, giant=.8)
s = Seg("24 she runs", a, -18, z, damp=.015, pres=1.3)
for k, t in enumerate(grid(a, z, .15)[0]): s.note("spc", ("A2", "A2", "C3", "A2", "D3", "A2", "D#3", "E3")[k % 8], t, .22, g=.7, loud=True, pan=(-.3, .3)[k % 2])
s.note("vcs", "A2", a, 1.6, g=.45, swell=(.8, 1.), att=.03, loud=True); s.note("vcs", "F2", a + 1.6, z - a - 1.6, g=.5, swell=(.8, 1.3), att=.05, loud=True); s.note("cbs", "A1", a, 1.6, g=.45, att=.03); s.note("cbs", "F1", a + 1.6, z - a - 1.6, g=.5, swell=(.8, 1.3), att=.05, loud=True); s.end()
wheel("24 guitar runs", a + .02, z, .15, -19, (AM, AM, FF, EE), dur=.9, stop=z, grow=2.); sings("24 the flute calls her", (("A4", 1), ("C5", 1), ("E5", 2), ("D5", 1), ("C5", 1), ("D5", 1), ("E5", 2.4)), V0("L22") - .1, .27, -23, pick_rec, att=.06, stop=z, damp=.02)
ts, _ = grid(a, z - .1, .3); s = Seg("24 hand drum", a, -20, z + .3, damp=.3, stem="drum", pres=1.2); [s.drum(hc.GIANT % "f_1" if k % 3 == 0 else hc.BD % "mp_1", t, .6 if k % 3 == 0 else .35, dur=.5, rate=1.15, fade=.25) for k, t in enumerate(ts)]; s.end()
# ==== 25: she stops, and all of it stops; one thread. 26: the flute, sweet, very near; the guitar with it
thin("25 one thread", z + .1, S(26) + .3, "E6", -31, att=.3); steps("25 her heart", [z + d for d in (.35, .6, 1.25, 1.5)], -23, 1.05, False, .3)
a, z = S(26), S(27); sings("26 the flute, near", (("E4", 1), ("A4", 1.5), ("C5", .5), ("B4", 1), ("A4", 3.2)), a + .06, .36, -22, pick_rec, att=.09, stop=z + .1); wheel("26 guitar, tender", a + .1, z, .27, -23, (AM, FF), dur=2.); chords("26 warm strings", a, z, -26, [(1, Am + MD("C4", "E4")), (1, F_ + MD("C4"))], pres=1.)
rise("26 his hand", Q["hand26"], z + .02, -25, (("vla", "A#3", .35), ("vln", "E5", .25)), gl=.6, damp=.1)
# ==== 27: her Papa's hand: she runs into it: everything, up to the grip
a, z = S(27), Q["grab27"]; chords("27 all of it", a, z, -17, [(1, Am + MD("C4", "E4") + HI("A4", "E5")), (1.1, F_ + MD("C4", "F4") + HI("A4", "C5")), (1.1, Bb + MD("D4", "F4") + HI("A#4", "F5"))], pres=1.2, over=0, damp=.008)
wheel("27 guitar", a + .02, z, .14, -18, (AM, FF, BB), dur=.8, stop=z, grow=2.); trem("27 shaking", a + .3, z - .02, -22, (("vns", "A4"), ("vns", "E5"), ("vas", "C4")), sw=(.4, 1.3), damp=.01, glide=1.)
ts, _ = grid(Q["step27"], z, .22); s = Seg("27 drums", Q["step27"] - .02, -17, z + .02, damp=.02, stem="drum", pres=1.2); [s.drum(hc.GIANT % "ff_1" if k % 2 == 0 else hc.BD % "ff_1", t, .5 + .06 * k, dur=.6, rate=1.05, fade=.3) for k, t in enumerate(ts)]; s.end()
# ==== 28: NOTHING while the hand closes. Behind his words one warm low flute, too low
sings("28 the flute, an octave down", (("E3", 1), ("A3", 1.8)), VE("L26") - .05, .42, -26, pick_rec, att=.12, stop=S(29) + .1); under("28 low", Q["pull28"] - .1, S(29) + .1, -25, "A#1", "E2")
# ==== 29: he comes into the light: low brass, a slow drum, the tune turned over
a, z = S(29), S(30); blow("29 into the light", Q["light29"], z + .1, -18, (("tbn", "A2", .5), ("tuba", "A1", .5), ("vcs", "A#2", .5), ("horn", "E3", .35), ("vas", "D#4", .3)), damp=.4); steps("29 slow drum", [Q["light29"], Q["light29"] + .95, Q["light29"] + 1.9], -19, .82)
chords("29 strings", a + .5, z, -23, [(1, LO("A#1", "F2") + CB("A#1") + MD("E4")), (1, LO("A1", "E2") + CB("A1") + MD("D#4"))], pres=1.4)
# ==== 30: the other one stands in the door: his low bow, papa's tune; they nod: one drum
a, z = S(30), S(31); under("30 his low bow", a, z, -23, "A1", "E2", loud=True); tune("30 papa's tune", PAPB, V0("L28") - .02, .44, -20); chords("30 strings", a, z, -26, [(1, MD("C4", "E4")), (1, MD("A#3", "E4"))], pres=1.1)
steps("30 they nod", [Q["nod30"]], -17, .8); PL(Q["nod30"], "A1", -18, 2.4, "cbp"); thin("30 a thread", Q["nod30"] + .1, z, "D#6", -33, att=.4)
# ==== 31: the last picture: the tune once more, slow, with a cello; a drum for the hat, a drum for the shirt; its last note stays open
a, z = S(31), END; chords("31 strings", a, WD("L29", "neither") + .5, -24, [(1, Am + MD("C4")), (1, F_ + MD("C4")), (1, Dm + MD("A3")), (1.2, Bb + MD("D4"))], pres=1.2, damp=.6)
wheel("31 guitar, slow", a + .05, Q["hat31"] - .05, .33, -23, (AM, FF), dur=2.4, skip=(3,)); sings("31 a cello has the tune", (("E3", 1), ("C4", 1), ("B3", 1), ("A3", 1.8)), a + .5, .55, -23, pick_vc)
steps("31 hat", [Q["hat31"]], -17, .82); G(Q["hat31"], "A2", -19, 2.4, 0, body=.4); G(Q["hat31"] + .5, "E4", -21, 2.); steps("31 shirt", [Q["shirt31"]], -16, .78); G(Q["shirt31"], "A#2", -19, 2.4, 0, body=.4); G(Q["shirt31"] + .5, "F4", -21, 2.)
v = WD("L29", "neither"); thin("31 a thread", v, z, "E5", -30, att=.5, damp=.4); G(v, "E4", -20, 3.); G(v + .5, "C4", -20, 3.); G(v + 1., "B3", -20, 3.); under("31 what stays", VE("L29") - .3, z, -26, "A#1", "F2", damp=.1)
G(VE("L29") + .35, "C4", -20, 2.4); G(VE("L29") + .85, "A#3", -18, 2.4, .1); sings("31 the flute, far away", (("A4", 1), ("A#4", 3)), VE("L29") + .75, .35, -28, pick_rec, att=.12, stop=z, damp=.1)

SC = {}; TMP = f"{ROOT}/out/legend-c2/a1/stems"; os.makedirs(TMP, exist_ok=True)
for k, o in STEMS.items():
    g = float(min(1.0, .89 / (np.abs(o).max() + 1e-9))); SC[k] = round(g, 4); tmp = f"{TMP}/{k}.wav"; wavfile.write(tmp, SR, (o * g).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "4", f"{HERE}/{k}.ogg"], check=True)
json.dump({"end": END, "cues": Q, "scale": SC, "segments": [[n, round(float(a), 3), round(float(b), 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in sorted(ROWS, key=lambda r: r[1]): print(f"{r[0]:38s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]:.1f} dB")
