#!/usr/bin/env python3
# The Pied Piper of Hamelin: THE SCORE, from notes. Recorded orchestra (VSCO 2 CE, CC0, https://github.com/sgossner/VSCO-2-CE) + a real flute made of a sheep's bone (fx/pipe-*, CC0) + hums of the film's voices (sound/hum.py). No synth, no pad.
#   python3 storyboards/series/legend/pied-piper-hamelin/sound/score.py [out/instruments]   -> out/legend-ph/stems/{pipe,orch,pulse}.wav; then sound/mix.py. Every position comes from timing.json.
# HIS TUNE (eight notes in eight beats of half a second, one grid from the first sample to the last): A C# E F# E C# D G# | too cheerful, ends on the note before home. It lies under the whole film: pipe and march in the street, harp in Papa's room, a slow violin when it hurts.
#   It stops dead in picture 11 and is never whole again; in 20 a violin plays it half as fast and stops one note short.
import importlib.util, json, os, sys, warnings
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt
warnings.filterwarnings("ignore")
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); OUT = ROOT + "/out/legend-ph/stems"; os.makedirs(OUT, exist_ok=True)
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc); SR, midi = hc.SR, hc.midi
TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END, Q, LN = TJ["end"], TJ["cues"], TJ["lines"]
S = lambda n, s=0.0: SH[n]["t0"] + s
def FR(n, k, s=0.0): return next(f[1] for f in SH[n]["framings"] if f[0] == k) + s
V0 = lambda i: LN[i]["voiced"][0][0]
VE = lambda i: LN[i]["voEnd"]
INS = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else ROOT + "/out/instruments"
hc.INST.update({"vas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vns": ("Strings/Violin Section/susVib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vno": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)", "p", "f", 0),
    "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12), "vnp": ("Strings/Violin Section/Pizz", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vcp": ("Strings/Cello Section/pizzT", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "hrp": ("Strings/Harp", r"_([A-G]#?\d)_(mf|f|p)", "mf", "mf", 12)})
hc.PLUCK |= {"cbp", "vnp", "vcp", "hrp"}; hc.INST = {k: hc.INST[k] for k in "vln vla vc cb vcs cbs vas vns vno cbp vnp vcp hrp spc".split()}
bank = hc.Bank(INS + "/vsco"); B = .5; grid = lambda t: np.ceil(t / B - .02) * B
N = int(round(END * SR)); ST = {k: np.zeros((N, 2)) for k in ("pipe", "orch", "pulse", "hum")}; seed = [7]
def rnd(): seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
def lay(stem, t0, x):
    i = int(round(t0 * SR)); x = x[-i:] if i < 0 else x; i = max(0, i); n = min(len(x), N - i)
    if n > 0: ST[stem][i:i + n] += x[:n]
def lvl(x, db): w = int(.4 * SR); m = np.pad(x.mean(1), w); return x * 10 ** (db / 20) / (np.sqrt(np.convolve(m * m, np.ones(w) / w, "same").max()) + 1e-12)
class Seg:
    def __init__(s, t0, stop, db, damp=.05, stem="orch", pres=0., dense=0.): s.t0, s.stop, s.db, s.damp, s.stem, s.pres, s.dense = t0, stop, db, damp, stem, pres, dense; s.c = hc.Cue(bank, max(.1, stop - t0))
    def note(s, inst, n, t, dur, g=.5, **k):
        u = max(0, t - s.t0)
        if u < s.c.sec - .02 and dur > .02: s.c.note(inst, n, u, dur, g=g, **k)
    def drum(s, p, t, g=.8, **k):
        if t - s.t0 < s.c.sec - .02: s.c.drum(p, max(0, t - s.t0), g, **k)
    def end(s):
        x = s.c.done(True)[:int(max(0, s.stop - s.t0) * SR)]; k = min(len(x), int(s.damp * SR)); x[-k:] *= np.linspace(1, 0, k)[:, None] ** 2
        if s.pres: x = x + s.pres * sosfiltfilt(butter(1, [400, 3200], "band", fs=SR, output="sos"), x, axis=0)
        if s.dense: x = np.tanh(x * s.dense / np.abs(x).max()) / np.tanh(s.dense)
        lay(s.stem, s.t0, lvl(x, s.db))
def bows(s, inst, n, a, b, step=1.2, g=.4, lo=.5, bend=0., g1=None, **k):
    m = midi(n) if isinstance(n, str) else n; t = a
    while t < b - .08:
        d = min(step * (1 + .12 * rnd()), b - t); u, v = (t - a) / (b - a), (t + d - a) / (b - a); s.note(inst, m + bend * u, t, d + (.08 if t + d < b - .08 else 0), g=g + ((g1 or g) - g) * u, swell=(lo, 1.1), glide=bend * (v - u), **{"att": .1, "rel": .1, **k}); t += d
def blow(t, end, db, low=("A1", "A#1"), high=(), stem="pulse"):
    s = Seg(t - .012, end, db, .05, stem, 1., 1.4); L = max(.2, end - t); s.drum(hc.BD % "fff_1", t - .012, .9, dur=1.8, fade=.4); s.drum(hc.GIANT % "ff_1", t - .012, .7, dur=1.8, rate=.8, fade=.4)
    for n in low: s.note("cbs", midi(n) + 12, t - .012, min(L, 2.4), g=.7, swell=(1.4, .15), att=.004, rel=.1, loud=True); s.note("vcs", midi(n) + 24, t - .012, min(L, 2.), g=.5, swell=(1.4, .12), att=.004, rel=.1, loud=True)
    for k, n in enumerate(high): s.note("vln", n, t - .01, min(L, 1.8), g=.5, swell=(1.4, .12), att=.004, rel=.1, loud=True, pan=(-.4, .4, 0)[k % 3])
    s.end()
# ---- the bone pipe: every note is the nearest of the flute's five, played slower; between two notes the finger slides a little, each note begins with a push of air
FI = json.load(open(HERE + "/fx.json")); import subprocess
rd = lambda n: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{HERE}/fx/{n}.ogg", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
PIPE = [(FI[f"pipe-{k}"]["hz"], rd(f"pipe-{k}")) for k in range(1, 6)]; TUNE = [(0, 1, 0), (1, .5, 4), (1.5, .5, 7), (2, 1, 9), (3, 1, 7), (4, 1, 4), (5, 1, 5), (6, 2, -1)]
def pnote(hz, dur, bend=0., wob=0.):
    f0, x = min(PIPE, key=lambda p: abs(np.log(p[0] / hz / 1.12))); n = int(dur * SR); u = np.arange(n) / SR; vib = 1 + .0065 * np.sin(2 * np.pi * 5.1 * u) * np.clip((u - .22) / .25, 0, 1) - .02 * np.exp(-u / .035) + bend * np.clip((u - dur + .3) / .3, 0, 1)
    pos = np.cumsum(hz / f0 * vib); L = len(x) - 2; lo, hi = int(.10 * SR), L - int(.05 * SR); o = pos > hi; z = (pos[o] - hi) % (2 * (hi - lo)); pos[o] = np.where(z < hi - lo, hi - z, 2 * lo - hi + z); i = np.clip(pos.astype(int), 0, L); f = pos - i; y = x[i] * (1 - f) + x[i + 1] * f
    return y * np.minimum(1, u / .012) * np.minimum(1, (dur - u) / .07) * (1 + .12 * np.sin(2 * np.pi * 5.1 * u + 1) * np.clip((u - .22) / .25, 0, 1))
def pipe(t0, t1, db, base=81, lp=None, wet=.35, notes=None, slow=1, far=0., cut=.02):
    """the tune from the grid point after t0 until t1; notes = only so many"""
    a = grid(t0); x = np.zeros(int((t1 - t0 + 2.5) * SR)); k = 0; t = a
    while t < t1 - .05:
        for b, d, m in TUNE:
            u = t + b * B * slow
            if u >= t1 - .05 or (notes and k >= notes): break
            y = pnote(440 * 2 ** ((base + m - 69) / 12), min(d * B * slow * (.94 if d > .6 else .98), t1 - u)); i = max(0, int((u - t0) * SR)); x[i:i + len(y)] += y; k += 1
        t += 8 * B * slow
        if notes and k >= notes: break
    n = int(1.6 * SR); ir = np.random.RandomState(5).randn(n, 2) * np.exp(-np.arange(n) / SR * (3.2 if far else 5.))[:, None]; ir = sosfiltfilt(butter(2, [300, 5200], "band", fs=SR, output="sos"), ir, axis=0); ir /= np.sqrt((ir ** 2).sum(0)); from scipy.signal import fftconvolve
    y = (1 - far) * x[:, None] + wet * np.stack([fftconvolve(x, ir[:, c])[:len(x)] for c in (0, 1)], 1)
    if lp: y = sosfiltfilt(butter(2, lp, "low", fs=SR, output="sos"), y, axis=0)
    y = y[:int((t1 - t0 + (0 if cut < .3 else cut)) * SR)]; k = max(1, int(cut * SR)); y[-k:] *= np.linspace(1, 0, k)[:, None] ** 1.5; lay("pipe", t0, lvl(y, db))
def tune_on(s, inst, t0, t1, base, g=.5, slow=1, **k):
    t = grid(t0)
    while t < t1 - .1:
        for b, d, m in TUNE:
            u = t + b * B * slow
            if u < t1 - .1: s.note(inst, base + m, u, min(d * B * slow * (1.02 if inst in ("vno", "vns", "vcs") else 1) + (0 if inst in ("vno", "vns", "vcs") else 1.2), t1 - u), g=g, **k)
        t += 8 * B * slow
h = lambda s, n, t, g=.5, d=2.4, **k: s.note("hrp", n, t, d, g=g, att=.001, rel=.4, **k)

def held(a, z, db, notes, step=1.5, stem="orch", pres=.4, damp=.2, **k):
    s = Seg(a, z, db, damp, stem, pres)
    for i, n, g in notes: bows(s, i, n, a, z, step, g, **k)
    s.end()
def run(a, z, db, step=.125, up=0, drum=.5):
    s = Seg(a, z, db, .02, "pulse", 1.); t = np.ceil(a / step - .02) * step; i = 0
    while t < z - .03:
        m = 45 + (0, 0, 3, 0, 1, 0, 3, 4)[i % 8] + (int(up * (t - a) / (z - a)) if up else 0); s.note("spc", m, t, .25, g=.7 if i % 4 == 0 else .45, att=.001, loud=True); s.note("spc", m + 12, t, .25, g=.3, att=.001, loud=True, pan=.3)
        if drum and i % 4 == 0: s.drum(hc.GIANT % "ff_1", t, drum, dur=.6, rate=1.1, fade=.2)
        t += step; i += 1
    s.end()
def march(a, z, db, pz=69, damp=.02, tune=True, slow=False):
    s = Seg(a, z, db, damp, "pulse", .8); t = grid(a); k = 0
    while t < z - .05:
        s.drum(hc.GIANT % "ff_1", t, .45 if k % 2 == 0 else .25, dur=.6, rate=1.05, fade=.2); s.note("cbp", 45 if k % 2 == 0 else 40, t, .8, g=.8, att=.001, loud=True); s.note("vcp", (57, 61, 57, 56)[k % 4], t + .25, .6, g=.5, att=.001); t += B; k += 1
    s.end()
    if tune: s = Seg(a, z, db - 4, damp, pres=.4); tune_on(s, "vnp", a, z, pz, .6); s.end()
# ==== 1 the pipe from the first sample, a blow, cellos that run with the feet, high strings pull with her
blow(.012, 2.0, -14, ("A1", "A#1"), ("E5", "F5")); pipe(0, S(2, .1), -18, wet=.4); run(0, S(2, .1), -17.5); s = Seg(0, S(2), -21, .1, pres=.4)
for k, m in enumerate((69, 70, 73, 74, 76, 77)): s.note("vns", m, k * S(2) / 6, S(2) / 6 + .06, g=.2 + .06 * k, swell=(.7, 1.2), att=.05, rel=.05, loud=True)
s.end()
# ==== 2 everything stands still but the cold strings; the pipe goes on behind it, one low beat like a heart
pipe(S(2, .1), S(3), -28, wet=.7, far=.5, cut=.1); held(S(2), S(3, .1), -22, (("cbs", "A2", .5), ("vcs", "E3", .4), ("vas", "C4", .4), ("vns", "E4", .3), ("vns", "A4", .2)), 1.3, g1=.6); s = Seg(S(2), S(3), -21, .1, "pulse", .5); t = grid(S(2))
while t < S(3) - .1: s.note("cbp", 33 + 12, t, .9, g=.8, att=.001, loud=True); s.note("cbp", 45, t + .25, .6, g=.35, att=.001, loud=True); t += 1.0
s.end()
# ==== 3 the march of the children, it grows with every door
march(S(3), S(4), -18.5); pipe(S(3), S(4), -19, wet=.5, cut=.05); held(S(3), S(4), -23, (("vas", "A3", .2), ("vas", "G#3", .1), ("vcs", "A2", .4)), 1.1, g1=.6); [blow(t, t + .6, -20, ("A1",)) for t in Q["doors3"]]
# ==== 4 she begs: a violin plays his tune half as fast over warm strings, the pipe behind; every finger that springs open is a plucked string
s = Seg(S(4), S(5), -20.5, .08, pres=.4); tune_on(s, "vno", S(4), S(5), 81, .5, slow=2, att=.08, rel=.08)
for i, n, g in (("vcs", "A2", .5), ("vas", "E3", .4), ("vas", "C4", .35), ("vns", "A4", .2)): bows(s, i, n, S(4), S(5), 1.4, g, att=.2, g1=g * 1.4)
s.end(); pipe(S(4), S(5), -29, wet=.7, far=.5, cut=.05); s = Seg(S(4), S(5), -19, .05, "pulse", .5)
for k, t in enumerate(Q["spring4"]): s.note("cbp", 45 + (0, 1, -1)[k], t, .8, g=.9, att=.001, loud=True); s.note("vnp", (76, 73, 68)[k], t, .8, g=.7, att=.001)
s.end()
# ==== 5 through his eye: a blow, the rats run in the cellos, the pipe in the night; the river swells; then his warm room, a harp that already knows the tune
a, b_, c_, d_, e_ = S(5), FR(5, "B"), FR(5, "C"), FR(5, "D"), FR(5, "E"); blow(b_, b_ + 1.4, -17, ("A1", "A#1"), ("E4",)); run(a + .1, c_ + .5, -18.5, .125, up=3, drum=.4); pipe(a, d_, -22, wet=.7, far=.3, cut=.15); held(a, d_, -20.5, (("cbs", "A2", .5), ("vcs", "A2", .5), ("vcs", "F3", .3), ("vas", "A3", .3), ("vas", "D4", .3)), 1.3, pres=.6, g1=.75)
s = Seg(d_, S(6), -23, .1, pres=.3); tune_on(s, "hrp", d_, S(6), 69, .5); bows(s, "vcs", "A2", d_, S(6), 1.6, .45); bows(s, "vas", "E3", d_, S(6), 1.6, .35); bows(s, "vas", "C#4", d_, e_ + .3, 1.4, .3); bows(s, "vas", "C4", Q["pay5"], S(6), 1.4, .4); s.end(); s = Seg(Q["pay5"], S(6), -21, .1, "pulse"); s.note("cbp", 45, Q["pay5"] + .02, 1.2, g=.9, att=.001, loud=True); s.end()
# ==== 6 "Later, Lena.": harp and one warm cello, too kind; it runs out when the fingers shut
s = Seg(S(6), Q["close6"] + .3, -24, .15, pres=.3); tune_on(s, "hrp", S(6), Q["close6"] + .3, 69, .45); [bows(s, i, n, S(6), Q["close6"] + .3, 1.7, g) for i, n, g in (("vcs", "A2", .45), ("vas", "E3", .35), ("vas", "C#4", .3))]; tune_on(s, "vno", S(6), Q["close6"], 69, .3, slow=2, att=.08); s.end(); blow(Q["close6"] + .25, S(7), -20, ("A1", "G#1"), ())
# ==== 7 back in the street: the whole pain of it, strings that climb; the pipe does not care
a, c_ = S(7), FR(7, "C"); blow(a, a + 1.4, -16, ("A1", "A#1"), ("A4", "C5")); pipe(a, S(8), -24, wet=.6, far=.3, cut=.05); march(a, S(8), -22, tune=False)
s = Seg(a, S(8), -18.5, .06, pres=.5); tune_on(s, "vns", a, S(8), 81, .4, slow=2, att=.08)
for i, n, g in (("cbs", "A2", .5), ("vcs", "F3", .45), ("vas", "C4", .4), ("vns", "A4", .3)): bows(s, i, n, a, FR(7, "B"), 1.2, g, att=.1)
for i, n, g in (("cbs", "D2", .5), ("vcs", "D3", .45), ("vas", "A3", .4), ("vas", "F4", .35)): bows(s, i, n, FR(7, "B"), c_, 1.3, g, att=.15)
for i, n, g in (("cbs", "E2", .5), ("vcs", "E3", .45), ("vas", "G#3", .4), ("vas", "D4", .4)): bows(s, i, n, c_, S(8), 1.0, g, att=.15, g1=g * 1.4)
s.end(); s = Seg(c_, S(8), -26, .02, pres=.5); [s.note(i, n, c_, S(8) - c_, g=.4, swell=(.2, 1.1), glide=0., att=.2, rel=.02, pan=p) for i, n, p in (("vla", "A3", -.3), ("vln", "E4", .3))]; s.end()
# ==== 8 the boy: the march as merry as a fair, his mother's hum inside it; 9 inside her head: harp, wool, a warm chord, too beautiful
march(S(8), S(9), -18, 81, .3); pipe(S(8), S(9), -19.5, wet=.5, cut=.3); s = Seg(S(8), S(9), -23, .3, pres=.3); [bows(s, i, n, S(8), S(9), 1.5, g) for i, n, g in (("vcs", "A2", .5), ("vas", "E3", .4), ("vas", "C#4", .35))]; s.end()
pipe(S(9), S(10), -26, lp=950, wet=.6, cut=.1); s = Seg(S(9), S(10), -20.5, .06, pres=.3); tune_on(s, "hrp", S(9), S(10), 69, .5)
for i, n, g in (("vcs", "A2", .5), ("vas", "E3", .4), ("vas", "C#4", .4), ("vns", "E4", .35), ("vns", "A4", .3)): bows(s, i, n, S(9), S(10), 1.8, g, att=.3, g1=g * 1.3)
s.end()
# ==== 10 no! cellos run, a line that climbs until the ribbon is tight; then, for a moment, she has won
a, z = S(10), Q["taut10"]; blow(Q["tear10"], a + 1.6, -17, ("A1", "A#1"), ("E5",)); run(a, z, -17.5, up=4); pipe(a, S(11), -25, wet=.6, far=.3, cut=.05); s = Seg(a, z + .1, -19.5, .05, pres=.5)
for k, m in enumerate((64, 65, 67, 69, 71, 73, 74, 76)): s.note("vns", m, a + k * (z - a) / 8, (z - a) / 8 + .06, g=.25 + .06 * k, swell=(.7, 1.2), att=.05, rel=.05, loud=True); s.note("vas", m - 12, a + k * (z - a) / 8, (z - a) / 8 + .06, g=.2 + .05 * k, swell=(.7, 1.2), att=.05, rel=.05)
s.end(); s = Seg(z, S(11, .3), -18.5, .3, pres=.4); s.drum(hc.BD % "fff_1", z, .3, dur=1.6, fade=.6)
for i, n, g in (("cbs", "A2", .55), ("vcs", "E3", .5), ("vas", "A3", .45), ("vas", "C#4", .45), ("vns", "E4", .4), ("vns", "A4", .4), ("vns", "C#5", .35)): bows(s, i, n, z, S(11, .3), 1.6, g, lo=.7, att=.1)
s.end()
# ==== 11 the whole town dances past: everything plays; and in the middle of a bar it is gone
a, z = S(11), Q["stop11"]; march(a, z, -16.5, 81, .008); pipe(a, z, -17, wet=.45, cut=.01); s = Seg(a, z, -18.5, .008, pres=.4); tune_on(s, "vns", a, z, 81, .4)
for i, n, g in (("cbs", "A2", .5), ("vcs", "A2", .5), ("vcs", "E3", .4), ("vas", "A3", .4), ("vas", "C#4", .4)): bows(s, i, n, a, z, 1.2, g, lo=.7)
s.end()
# nothing. Then one thin high string, so softly that nobody trusts it; 12 the shadow: the basses slide in from below
s = Seg(z + .9, Q["shadow12"], -31, .1, pres=.3); bows(s, "vno", "E5", z + .9, Q["shadow12"], 1.5, .3, lo=.3); bows(s, "vas", "A3", S(12), Q["shadow12"], 1.4, .3); s.end()
a, z = Q["shadow12"], S(13); s = Seg(a, z + .4, -20, .3, pres=.8); [bows(s, i, n, a, z + .4, 1.0, g, lo=.5, bend=bd, g1=g * 1.5) for i, n, g, bd in (("cbs", "C3", .4, -3), ("vcs", "C3", .4, -3), ("vcs", "G#2", .3, 1), ("vla", "A#3", .25, -1))]; s.end()
# ==== 13 he counts: one pluck for every finger; it stops; the bone cracks: the whole orchestra looks at us
s = Seg(S(13), Q["stop13"] + 1.0, -19.5, .2, "pulse", .5); t = Q["count13"][0]; k = 0
while t < Q["stop13"]: s.note("cbp", (45, 46, 45, 48, 44)[k % 5], t, .9, g=.8, att=.001, loud=True); s.note("vcp", (57, 58, 57, 60, 56)[k % 5], t, .7, g=.5, att=.001); t += .32; k += 1
s.end(); held(S(13), Q["crack13"], -26, (("cbs", "A2", .4), ("vcs", "A#2", .3), ("vno", "E5", .15)), 1.3, pres=.6, damp=.01, g1=.6); z = Q["crack13"]; blow(z, S(14, .3), -12.5, ("A1", "G#1"), ("A4", "A#4", "E5")); s = Seg(z, S(14), -20, .1, pres=.6); [s.note(i, n, z, S(14) - z, g=.45, swell=(1.1, .5), loud=True, att=.01, rel=.05, pan=p) for i, n, p in (("vc", "A2", 0), ("vla", "G#3", -.3), ("vla", "A3", .3), ("vln", "F4", .2))]; s.end()
# ==== 14 he folds down: three steps of a stair into the cellar; then her small defiance: one violin, slowly, over the trembling; "Is he?": the floor sinks
F_ = Q["folds14"]; [blow(t, t + .8, -16 - k, (("A1", "A#1"), ("G1", "G#1"), ("F1", "F#1"))[k], (("E4",), ("D#4",), ("D4",))[k]) for k, t in enumerate(F_)]
b_, c_ = FR(14, "B"), FR(14, "C"); s = Seg(S(14), S(15), -21, .1, pres=.6); [s.note(i, n, S(14) + u, S(15) - S(14) - u, g=.4, swell=(.3, 1.), glide=gl, loud=True, att=.2, rel=.05, pan=p) for i, n, u, gl, p in (("vc", "A2", 0, -2., 0), ("vc", "E3", .3, -1., .2), ("vla", "A#3", .6, -1., -.3))]; tune_on(s, "vno", b_ - .3, c_, 69, .7, slow=2, att=.08, rel=.08); bows(s, "cbs", "A2", c_, S(15), 1.2, .6, bend=-4); s.end()
# ==== 15 it moves: a tremble that climbs, a harp, and then the sun comes out; for one line everybody believes it
a, m_, z = S(15), Q["move15"], S(16); s = Seg(a, m_ + .1, -23, .05, pres=.5); [s.note(i, n, a + u, m_ + .1 - a - u, g=.4, swell=(.15, 1.1), glide=1., att=.2, rel=.03, pan=p) for i, n, u, p in (("vc", "E3", 0, 0), ("vla", "B3", .3, -.3), ("vln", "E4", .6, .3))]; bows(s, "cbs", "E2", a, m_, 1.3, .4); s.end()
s = Seg(m_, z, -18, .08, pres=.4); [h(s, n, m_ + .06 * k, .55) for k, n in enumerate(("A2", "E3", "A3", "C#4", "E4", "A4", "C#5", "E5"))]
for i, n, g in (("cbs", "A2", .5), ("vcs", "E3", .5), ("vas", "A3", .45), ("vas", "C#4", .45), ("vns", "E4", .4), ("vns", "A4", .4), ("vns", "C#5", .35)): bows(s, i, n, m_, z, 1.6, g * .7, lo=.6, att=.15, g1=g * 1.3)
tune_on(s, "vns", m_ + .1, z, 81, .5, att=.05); s.end()
# ==== 16 a hand comes from above: the sun goes sour, note by note; the coin: one harp string, and under it the ground
a, c_ = S(16), Q["coin16"]; s = Seg(a, c_, -20, .03, pres=.6); [bows(s, i, n, a, c_, .8, g, bend=bd, att=.05, g1=g * 1.3) for i, n, g, bd in (("vcs", "E3", .5, -1), ("vas", "C#4", .45, -1), ("vns", "A4", .35, -1), ("vla", "A3", .4, 1))]; s.end()
blow(c_, c_ + 1.6, -15.5, ("A1", "A#1"), ()); s = Seg(c_ + .9, S(17) + .02, -22, .02, "pulse", .5); [s.note("vcp", (57, 56)[k % 2], t, .5, g=.4 + .1 * k, att=.001, loud=True) or s.note("cbp", 45, t, .6, g=.4 * (k % 2 == 0), att=.001, loud=True) for k, t in enumerate(np.arange(c_ + 1.0, S(17), .5))]; s.end(); s = Seg(c_, S(17), -20, .1, pres=.6); h(s, "A4", c_, .8); h(s, "C5", c_ + .02, .6); bows(s, "vcs", "A2", c_, S(17), 1.2, .5); bows(s, "vas", "D#4", c_, S(17), 1.2, .35); bows(s, "vno", "A5", c_ + .3, S(17), 1.2, .2, lo=.3); s.end()
# ==== 17 the second hand of a clock, closer and closer; the fingers shut; the ribbon slides, and the strings slide with it; then, sweet and small, his tune is back
a, z, sl, c_ = S(17), Q["shut17"], Q["slide17"], FR(17, "C"); s = Seg(a, z, -21, .02, "pulse", .5); t = np.ceil(a / .25) * .25; k = 0
while t < z: g = .3 + .6 * (t - a) / (z - a); s.note("vcp", 57 if k % 2 == 0 else 56, t, .4, g=g, att=.001, loud=True); s.note("cbp", 45, t, .5, g=g * (k % 4 == 0), att=.001, loud=True); t += .25; k += 1
s.end(); s = Seg(a, z, -20.5, .01, pres=.6); [s.note(i, n, a + u, z - a - u, g=.4, swell=(.1, 1.2), glide=gl, att=.2, rel=.01, loud=True, pan=p) for i, n, u, gl, p in (("vc", "A2", 0, 1., 0), ("vla", "D#4", .3, 1., -.3), ("vln", "A4", .8, 2., .3), ("vln", "A#4", 1.4, 2., .1))]; s.end()
blow(z, sl + .4, -12, ("A1", "G#1"), ("A4", "A#4", "E5")); held(sl, c_ + .1, -18.5, (("cbs", "A2", .5), ("vcs", "E3", .5), ("vas", "C4", .45), ("vns", "A4", .4)), 1.6, bend=-5, damp=.2); s = Seg(c_, S(18, .1), -23, .2, pres=.3); tune_on(s, "hrp", c_ - .4, S(18), 69, .5); bows(s, "vcs", "A2", c_, S(18), 1.5, .4); bows(s, "vas", "C#4", c_, S(18), 1.5, .3); s.end(); pipe(c_, S(18), -27, wet=.8, far=.5, cut=.05)
# ==== 18 the hill: the march, huge and in broken pieces (the last note always missing); then she goes in: the slow violin; then the wood bursts and everything runs
a, b_, c_, d_, z = S(18), FR(18, "B"), Q["wake18"], FR(18, "D"), S(19); blow(a, a + 2, -13.5, ("A1", "E1"), ("A4",)); march(a, b_ + .3, -18, tune=False, damp=.2); pipe(a, b_, -22, wet=.7, far=.3, notes=7, cut=.1)
s = Seg(a, c_, -18, .05, pres=.5); [bows(s, i, n, a, b_, 1.3, g) for i, n, g in (("cbs", "A2", .5), ("vcs", "E3", .45), ("vas", "A3", .4), ("vas", "C4", .4), ("vns", "E4", .35))]; [bows(s, i, n, b_, c_, 1.3, g) for i, n, g in (("cbs", "F2", .5), ("vcs", "C3", .45), ("vas", "A3", .4), ("vns", "F4", .35))]; tune_on(s, "vno", b_ - .4, c_, 81, .8, slow=2, att=.08); s.end()
blow(c_, c_ + 1.4, -13, ("A1", "A#1"), ("E5",)); run(c_, Q["arm19"], -15.5, up=5, drum=.6); s = Seg(c_, Q["arm19"], -18, .05, pres=.5); L_ = Q["arm19"] - c_
for k, m in enumerate((69, 70, 72, 73, 74, 76, 77, 79, 80, 81)): s.note("vns", m, c_ + k * L_ / 10, L_ / 10 + .08, g=.3 + .05 * k, swell=(.7, 1.2), att=.05, rel=.06, loud=True); s.note("vas", m - 12, c_ + k * L_ / 10, L_ / 10 + .08, g=.3 + .04 * k, swell=(.7, 1.2), att=.05, rel=.06)
bows(s, "cbs", "A2", c_, Q["arm19"], 1., .5); s.end()
# ==== 19 his arm in the stone: one great chord that will not close; 20 inside: all of it falls away; the violin plays the tune half as fast, as softly as he once said "later", and stops one note short
a, z = Q["arm19"], S(20); blow(a, a + 1.6, -14, ("A1", "G#1"), ("A4", "E5")); held(a, z + .05, -16.5, (("cbs", "D2", .55), ("vcs", "A2", .5), ("vcs", "F3", .45), ("vas", "A3", .45), ("vas", "D4", .45), ("vns", "F4", .45), ("vns", "A4", .4), ("vns", "D5", .4)), 1.4, damp=.12, g1=.7, att=.06)
a, z = S(20), END; g0 = grid(a + .1); s = Seg(a, z, -21.5, .04, pres=.35); [bows(s, i, n, a + .1, z, 1.9, g, att=.3, g1=g1) for i, n, g, g1 in (("vcs", "A2", .45, .5), ("vas", "E3", .35, .4), ("vas", "C#4", .3, .25), ("vns", "G#4", .06, .5), ("cbs", "A2", .2, .55))]; k = 0
for b, d, m in TUNE[:7]: u = g0 + b * B * 1.5; (u < z - .3) and s.note("vno", 69 + m, u, min(d * B * 1.53, z - u), g=.7, att=.08, rel=.1)
s.end(); json.dump(dict(last=float(z)), open(OUT + "/score.json", "w"))
for k in ("pipe", "orch", "pulse"): wavfile.write(f"{OUT}/{k}.wav", SR, ST[k].astype(np.float32))
print("score ok", {k: round(20 * np.log10(np.abs(v).max() + 1e-9), 1) for k, v in ST.items()})
