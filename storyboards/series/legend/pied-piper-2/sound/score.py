#!/usr/bin/env python3
# The Pied Piper: THE SCORE, from notes. Recorded orchestra (VSCO 2 CE, CC0, https://github.com/sgossner/VSCO-2-CE) + a real flute made of a sheep's bone (fx/pipe-*, CC0) + the hums of the two film voices laid on the tune (sound/hum.py). No synth, no pad.
#   python3 storyboards/series/legend/pied-piper-2/sound/score.py [out/instruments]   -> out/legend-pp/stems/{pipe,orch,pulse,hum}.wav; then sound/mix.py. Every position comes from timing.json.
# HIS TUNE (our own, eight notes in eight beats of half a second, one grid from the first sample to the last): A C# E F# E C# D G# | a little too cheerful, and it ends on the note before home, so it always has to go round again.
#   1 pipe, loud | 3 pipe + plucked strings, a march | 4 muffled, inside her head | 10 Lena hums it, Mama joins | 11 Mama hums it, scrubbing | 14 Mama + pipe | 17 one violin, half as fast, warm | 19 pipe, near | 20 everything, breaks off in the middle; at the very end the pipe alone, seven of the eight notes
import importlib.util, json, os, sys, warnings
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt
warnings.filterwarnings("ignore")
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); OUT = ROOT + "/out/legend-pp/stems"; os.makedirs(OUT, exist_ok=True)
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
# ==== 1 the pipe from the first sample, a blow, cellos that run with the feet; 2 they sink into one warm chord, the pipe goes away
blow(.012, 2.2, -14, ("A1", "A#1"), ("E5", "F5")); pipe(0, S(2, .1), -17, wet=.4)
s = Seg(0, S(2, .1), -16.5, .08, "pulse", 1.)
for i in range(int(S(2) / .25)):
    m = 45 + (0, 0, 1, 0, 3, 0, 1, 0)[i % 8]; s.note("spc", m, i * .25, .3, g=.75 if i % 2 == 0 else .5, att=.001, loud=True); s.note("spc", m + 12, i * .25, .3, g=.3, att=.001, loud=True, pan=.3)
s.end(); pipe(S(2, .1), S(2, 2.6), -34, wet=.7, far=.6, cut=.6)
s = Seg(S(2), S(3, .1), -25, .3, pres=.4)
for i, n, g in (("vcs", "A2", .5), ("vas", "E3", .35), ("vas", "C#4", .25), ("vns", "E4", .15)): bows(s, i, n, S(2), S(3), 1.6, g, att=.25)
s.end()
# ==== 3 the march of the children: plucked strings and one drum on every beat, the pipe over it; the hill shuts and everything is cut off; one thin violin stays with Lena
a, z = S(3), Q["shut3"] + .72; s = Seg(a, z, -19, .012, "pulse", .8); t = grid(a); k = 0
while t < z - .05:
    s.drum(hc.GIANT % "ff_1", t, .45 if k % 2 == 0 else .25, dur=.6, rate=1.05, fade=.2); s.note("cbp", 45 if k % 2 == 0 else 40, t, .8, g=.8, att=.001, loud=True); s.note("vcp", (57, 61, 57, 56)[k % 4], t + .25, .6, g=.5, att=.001); t += B; k += 1
s.end(); s = Seg(a, z, -23, .012, pres=.4); tune_on(s, "vnp", a, z, 69, .6); bows(s, "vas", "A3", a, z, 1.2, .2, g1=.5); bows(s, "vas", "G#3", a + 1.5, z, 1.0, .1, g1=.5); s.end(); pipe(a, z, -19.5, wet=.5, cut=.012)
blow(z, S(3, 6.4), -14.5, ("A1", "G#1"), ("G#4", "A4")); s = Seg(z + .5, S(4), -30, .3, pres=.2); bows(s, "vno", "E5", z + .5, S(4), 1.4, .35, lo=.3); s.end()
# ==== 4 inside her head: the pipe through wood and wool, a harp that knows it too; 5 one pluck for every toe
pipe(S(4), S(5), -26, lp=950, wet=.5, cut=.3); s = Seg(S(4), S(5), -27, .05, pres=.3); tune_on(s, "hrp", S(4), S(5), 69, .4); bows(s, "vcs", "A2", S(4), S(5), 1.6, .3, g1=.55); bows(s, "vcs", "G#2", S(4, 2.6), S(5), 1.3, .15, g1=.55); s.end()
s = Seg(S(5), S(6), -22, .02, pres=.3)
for k, t in enumerate(Q["tap5"]): s.note("cbp", 45, t, .9, g=.8, att=.001, loud=True); s.note("vnp", (69, 73, 76)[k], t, .8, g=.6, att=.001)
s.end()
# ==== 6 the feet pull her off: running cellos, a line that climbs until Mama has her; the crash; cut
a, z = S(6), Q["catch6"] + .1; s = Seg(a, z, -15.5, .02, "pulse", 1.); n = int((z - a) / .125)
for i in range(n):
    t = grid(a) - .5 + i * .125
    if t >= a: m = 45 + (0, 0, 3, 0, 1, 0, 3, 4)[i % 8] + 2 * (i // 8); s.note("spc", m, t, .25, g=.7 if i % 4 == 0 else .45, att=.001, loud=True); s.note("spc", m + 12, t, .25, g=.3, att=.001, loud=True, pan=.3)
    if t >= a and i % 4 == 0: s.drum(hc.GIANT % "ff_1", t, .5, dur=.6, rate=1.1, fade=.2)
for k, m in enumerate((69, 70, 73, 74, 76, 77)): s.note("vns", m, a + k * (z - a) / 6, (z - a) / 6 + .06, g=.2 + .08 * k, swell=(.7, 1.2), att=.05, rel=.05, loud=True)
s.end(); pipe(a, z, -22, base=81, wet=.4); s = Seg(z, S(7), -26, .2, pres=.4); bows(s, "vcs", "A2", z, S(7), 1.5, .5); bows(s, "vas", "F3", z, S(7), 1.4, .3); s.end()
# ==== 7 night: low bows that press on each pull of the knot; then the cold morning: a blow, and the cellos sink
z = FR(7, "B"); s = Seg(S(7), z, -24, .02, pres=1.); T = [S(7)] + Q["knot7"] + [z]
for k, (a, b) in enumerate(zip(T, T[1:])): [s.note(i, n, a, b - a + .05, g=g, swell=(1.1 if k else .5, .7), att=.02 if k else .2, rel=.05, loud=k > 0, pan=p) for i, n, g, p in (("vcs", "A2", .6, -.2), ("cbs", "A#2", .5, .2), ("vcs", "E3", .3, 0))]
s.end(); blow(z, z + 2.4, -17, ("A1", "D#1"), ("A4", "D#5")); s = Seg(z + .2, S(8), -24, .15, pres=.8); bows(s, "vcs", "A2", z + .2, S(8), 1.5, .5, bend=-1); bows(s, "vas", "D#3", z + .2, S(8), 1.4, .4, bend=-1); bows(s, "vno", "A5", Q["wake7"], S(8), 1.3, .25, lo=.3); s.end()
# ==== 8 HE bends down: nothing but rain, then from far below a tremolo that opens step by step with him, until the palms lie on the glass; 9 it holds its breath, drops when he looks at her feet
a, z = Q["bend8"]; s = Seg(a, z, -20, .008, pres=.8)
for k, (i, n) in enumerate((("cb", "A2"), ("vc", "A#2"), ("vc", "E3"), ("vla", "A3"), ("vla", "A#3"), ("vln", "E4"), ("vln", "F4"))): t = a + k * (z - a) / 8; s.note(i, n, t, z - t, g=.42, swell=(.05, 1.1), glide=1., loud=k > 2, att=.3, rel=.004, pan=(-.3, .3)[k % 2])
s.end(); blow(z, S(9, .2), -13, ("A1", "G#1"), ("A4", "A#4", "E5")); pipe(S(8, .2), Q["bend8"][0] + 1.6, -35, base=69, wet=.9, far=.8, cut=.5)
a, z = S(9), FR(9, "B"); s = Seg(a, z, -21, .05, pres=.6); [s.note(i, n, a, z - a, g=.45, swell=(.4, 1.1), loud=True, att=.05, rel=.05, pan=p) for i, n, p in (("vla", "A3", -.3), ("vla", "A#3", .3), ("vc", "E3", 0), ("vln", "F4", .2))]; s.end()
s = Seg(z, S(10), -25, .3, pres=.8); bows(s, "vcs", "A2", z, S(10), 1.8, .5, bend=-3); bows(s, "cbs", "A2", Q["down9"], S(10), 1.6, .5, bend=-2); s.note("cbp", 45, Q["nod9"] + .3, 1.2, g=.9, att=.001, loud=True); s.end()
# ==== 10 only the two hums and one low bow
s = Seg(S(10, .4), S(11), -34, .3, pres=.4); bows(s, "vcs", "A2", S(10, .4), S(11), 1.8, .35); s.end()
# ==== 11 a warm kitchen: harp and one cello under her hum, dead the moment Lena speaks; a cold viola comes in when Mama thinks; 12 it climbs with the running child; 13 almost nothing
s = Seg(S(11), Q["stop11"], -28, .012, pres=.3); tune_on(s, "hrp", S(11), Q["stop11"], 57, .45); bows(s, "vcs", "A2", S(11), Q["stop11"], 1.6, .35); bows(s, "vas", "C#4", S(11), Q["stop11"], 1.6, .2); s.end()
s = Seg(VE("L10"), S(12), -31, .02, pres=.4); bows(s, "vas", "G#3", VE("L10"), S(12), 1.4, .3, g1=.7); bows(s, "vas", "A3", VE("L11"), S(12), 1.0, .3, g1=.7); s.end()
a, z = S(12), VE("L12") + .05; s = Seg(a, z, -23, .02, pres=.6); [s.note(i, n, a + u, z - a - u, g=.4, swell=(.2, 1.1), glide=1., att=.1, rel=.02, pan=p) for i, n, u, p in (("vc", "A2", 0, 0), ("vc", "A#2", .3, .2), ("vla", "E3", .6, -.3), ("vla", "F3", 1.0, .3))]; s.end()
s = Seg(z + .15, S(14), -31, .2, pres=.5); bows(s, "vcs", "A2", z + .15, S(14), 1.8, .4); bows(s, "vno", "G#4", VE("L14"), S(14), 1.4, .25, lo=.3); s.end()
# ==== 14 run! and in the middle of the sentence the strings turn round and smile
a, z = V0("L15"), Q["out14"]; s = Seg(a, z, -18, .15, "pulse", 1.); t = np.floor(a / .125) * .125 + .125; i = 0
while t < z: s.note("spc", 45 + (0, 0, 3, 0, 1, 0, 3, 4)[i % 8], t, .25, g=.7 if i % 4 == 0 else .45, att=.001, loud=True); s.note("spc", 57 + (0, 1)[i % 2], t, .25, g=.3, att=.001, loud=True, pan=.3); t += .125; i += 1
s.end(); s = Seg(z, S(15), -25, .02, pres=.3)
for k, n in enumerate(("A3", "E4", "A4", "C#5")): h(s, n, z + .05 + .08 * k, .5)
tune_on(s, "hrp", z + .2, S(15), 69, .45)
for i, n, g in (("vcs", "A2", .5), ("vas", "E3", .35), ("vas", "C#4", .3), ("vns", "E4", .2)): bows(s, i, n, z, S(15), 1.5, g, att=.3)
s.end(); pipe(z, S(15), -29, wet=.7, far=.5, cut=.02)
# ==== 15 the storm of feet: drums and cellos faster than anything before; one breath, then the whole orchestra opens in the light; 16 it waits with her; joy
a, z = S(15), Q["lift15"] - .1; s = Seg(a, z, -15.5, .01, "pulse", 1.); t = np.ceil(a / .125) * .125; i = 0
while t < z:
    s.note("spc", 45 + (0, 1, 0, 3, 0, 1, 3, 4)[i % 8] + i // 6, t, .25, g=.7 if i % 4 == 0 else .5, att=.001, loud=True); s.note("spc", 57 + (0, 1, 0, 3, 0, 1, 3, 4)[i % 8] + i // 6, t, .25, g=.35, att=.001, loud=True, pan=.3)
    if i % 2 == 0: s.drum(hc.GIANT % "ff_1", t, .4 + .2 * (i % 4 == 0), dur=.5, rate=1.15, fade=.2)
    t += .125; i += 1
s.end(); a, z = Q["lift15"] + .05, Q["still16"][0]; s = Seg(a, z, -18.5, .5, pres=.4); s.drum(hc.CYM % "f_1" if os.path.exists(f"{INS}/vsco/{hc.CYM % 'f_1'}") else hc.BD % "fff_1", a, .16, dur=2.5, fade=1.)
for k, n in enumerate(("A2", "E3", "A3", "C#4", "E4", "A4", "C#5", "E5")): h(s, n, a + .05 * k, .55)
for i, n, g in (("cbs", "A2", .55), ("vcs", "E3", .45), ("vas", "A3", .4), ("vas", "C#4", .4), ("vns", "E4", .4), ("vns", "A4", .4), ("vns", "C#5", .3)): bows(s, i, n, a, z, 2.0, g, lo=.7, att=.12, g1=g * .5)
tune_on(s, "vns", a + .2, z, 81, .4, slow=2, att=.08); s.end()
a, z = Q["still16"][0], Q["joy16"]; s = Seg(a, z, -34, .05, pres=.3); bows(s, "vas", "E4", a, z, 1.5, .3); s.end()
a = Q["joy16"]; s = Seg(a, S(17, .3), -20.5, .4, pres=.4)
for k, n in enumerate(("A3", "C#4", "E4", "A4", "C#5", "E5", "A5")): h(s, n, a + .06 * k, .5)
for i, n, g in (("cbs", "D2", .5), ("vcs", "A2", .5), ("vas", "F#3", .4), ("vas", "A3", .4), ("vns", "D4", .35), ("vns", "F#4", .35), ("vns", "A4", .3)): bows(s, i, n, a, S(17, .3), 1.8, g, lo=.6, att=.15)
s.end()
# ==== 17 the warmest place of the film: one violin plays HIS tune, half as fast, over soft low strings; 18 it goes on until she opens her eyes. Then the ground gives way, a half step at a time, with every step Mama takes
z = Q["open18"] + .35; s = Seg(S(17), z, -23.5, .25, pres=.4); tune_on(s, "vno", S(17), z, 69, .5, slow=2, att=.08, rel=.08)
for i, n, g in (("vcs", "A2", .4), ("vas", "E3", .3), ("vas", "C#4", .25)): bows(s, i, n, S(17), z, 1.8, g, att=.3)
s.end(); a, z = Q["open18"] + .3, S(19); s = Seg(a, z, -22, .1, pres=.9)
for i, n, g in (("vcs", "A2", .5), ("vas", "E3", .35), ("vla", "C#4", .3), ("vln", "E4", .15)): bows(s, i, n, a, z, 1.0, g, lo=.4, bend=-2, g1=g * 1.4)
s.end(); blow(FR(18, "B"), S(19), -19.5, ("A1", "G#1"), ())
# ==== 19 the march is back, far away and all in step; his pipe behind the fog comes nearer
a, z = S(19), S(20); s = Seg(a, z, -22, .02, "pulse", .8); t = grid(a); k = 0
while t < z - .05: g = .3 + .5 * (t - a) / (z - a); s.drum(hc.GIANT % "ff_1", t, g * (.6 if k % 2 else 1), dur=.6, rate=.95, fade=.2); s.note("cbp", 45 if k % 2 == 0 else 40, t, .8, g=g, att=.001, loud=True); s.note("vcp", (57, 61, 57, 56)[k % 4], t + .25, .6, g=g * .5, att=.001); t += B; k += 1
s.end(); pipe(a, VE("L20") + .3, -31, wet=.8, far=.6, cut=.1); pipe(VE("L20") + .3, z, -26, wet=.7, far=.35, cut=.02); s = Seg(a, z, -26, .02, pres=.6); bows(s, "vas", "G#3", a, z, 1.3, .2, g1=.6); bows(s, "vcs", "A2", a, z, 1.3, .4); bows(s, "vno", "A4", V0("L21"), z, 1.3, .3); s.end()
# ==== 20 HIM: everything at once, his tune over it; it breaks off. One small voice. Then her feet; the strings climb with the camera going down; at the end the pipe alone, seven of its eight notes
z = V0("L22") - .1; blow(S(20) + .01, z, -13, ("A1", "G#1"), ("A4", "A#4", "E5")); s = Seg(S(20), z, -18, .008, pres=.6); [s.note(i, n, S(20), z - S(20), g=.45, swell=(.8, 1.2), loud=True, att=.01, rel=.004, pan=p) for i, n, p in (("vc", "A2", 0), ("vla", "G#3", -.3), ("vla", "A3", .3), ("vln", "E4", 0))]; s.end(); pipe(S(20) - .3, z, -16.5, wet=.4, cut=.012)
a, z = VE("L22") + .1, grid(Q["sink20"] + 1.35); s = Seg(a, z, -18, .01, pres=.8)
for k, (i, n) in enumerate((("cb", "A2"), ("vc", "G#2"), ("vc", "E3"), ("vla", "A3"), ("vla", "A#3"), ("vln", "E4"), ("vln", "F4"))): t = a + k * (z - a) / 9; s.note(i, n, t, z - t, g=.42, swell=(.06, 1.1), glide=1., loud=k > 2, att=.2, rel=.004, pan=(-.3, .3)[k % 2])
s.end(); blow(z, END, -13.5, ("A1", "G#1"), ("A4", "E5")); pipe(z, END, -17.5, wet=.5, notes=7, cut=.05); json.dump(dict(last=float(z)), open(OUT + "/score.json", "w"))
for k in ("pipe", "orch", "pulse"): wavfile.write(f"{OUT}/{k}.wav", SR, ST[k].astype(np.float32))
print("score ok", {k: round(20 * np.log10(np.abs(v).max() + 1e-9), 1) for k, v in ST.items()}, "last blow", z)
