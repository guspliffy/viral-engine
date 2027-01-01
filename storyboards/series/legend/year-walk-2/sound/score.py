#!/usr/bin/env python3
# The Year Walk: THE SCORE, from notes. Recorded instruments only: no synth, no hum. ONE PIECE OF MUSIC through the whole film (Jonny, 30 Dec 2026): a Swedish-feeling lullaby of our own in 3/4.
# (Helpers from ../../satori/sound/score.py)  strings, harp, drums: VSCO 2 CE (CC0) https://github.com/sgossner/VSCO-2-CE | the plucked zither and the harp: VCSL (CC0) https://github.com/sgossner/VCSL
#   get them: git clone --depth 1 <address> out/instruments/{vsco,vcsl}; then  nice -n 19 /tmp/vv/bin/python3 storyboards/series/legend/year-walk-2/sound/score.py [out/instruments]
# -> sound/{orch,drum,pluck,solo}.ogg + score.json. EVERY position comes from timing.json; then run ../es-mix.mjs.
# THE LULLABY (ours, D minor): D F A | Bb A F | G F E | D . A, | D F A | C' Bb G | A F E | D . .   on a solo fiddle with its open strings ringing under it. With every letter that is cut ONE of its notes goes wrong for good:
#   E: A -> G#   L: the low A, -> Bb,   I: C' -> C#'   N: E -> Eb, F -> F#, and at last D -> Eb. In 28 it is played as in 1, with every wrong note in it.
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
# ==== the lullaby
LUL = [[("D4", 1), ("F4", 1), ("A4", 1)], [("A#4", 1), ("A4", 1), ("F4", 1)], [("G4", 1), ("F4", 1), ("E4", 1)], [("D4", 2), ("A3", 1)], [("D4", 1), ("F4", 1), ("A4", 1)], [("C5", 1), ("A#4", 1), ("G4", 1)], [("A4", 1), ("F4", 1), ("E4", 1)], [("D4", 3)]]
HAR = [("D2", "A2", "F3"), ("D2", "A2", "F3"), ("G2", "D3", "A#3"), ("D2", "A2", "F3"), ("D2", "A2", "F3"), ("C2", "G2", "E3"), ("A1", "E2", "C#3"), ("D2", "A2", "F3")]
WRONG = [(0, 2, "G#4"), (3, 1, "A#3"), (5, 0, "C#5"), (2, 2, "D#4"), (1, 2, "F#4"), (7, 0, "D#4")]     # bar, note, what it becomes
CUT = [Q["E5"], Q["L11"], Q["I16"], Q["N18"], Q["N20"], Q["N22"], 1e9]
def tune(t, bar, i, n):
    for k, (b, j, w) in enumerate(WRONG):
        if t >= CUT[k] and (b, j) == (bar % 8, i): return w
    return n
pos = [0]                                                                       # the lullaby goes on where it stopped
def lull(name, a, z, e, db, pick=pick_vno, tr=0, pl=-23, pad=-27, stem_stop=None, att=.05, pres=.35, drone=True, start=None, inst="harp", bars=None, damp=.25):
    """from a to z in beats of about e s; the fiddle at db, plucks at pl (None: none), low strings at pad"""
    nb = max(1, round((z - a) / (3 * e))); q = (z - a) / (3 * nb); b0 = pos[0] if start is None else start; N_ = []; seq = []
    for b in range(nb):
        t = a + b * 3 * q; bar = b0 + b; u = t
        for i, (n, l) in enumerate(LUL[bar % 8]): N_.append((midi(tune(u, bar, i, n)) + tr, u + .008 * rnd(), l * q * 1.01, (1., .82, .88)[i % 3])); u += l * q
        h = HAR[bar % 8]; seq.append((1, [(("cbs", "vcs", "vas")[j], midi(n) + (tr if tr > -12 else 0), (.42, .4, .34)[j], (.05, -.2, .3)[j]) for j, n in enumerate(h)]))
        if pl is not None:
            for i, (n, d) in enumerate(((h[0], 0), (h[1], -3), (h[2], -4))): PL(t + i * q, midi(n) + 12 + (tr if tr > -12 else 0), pl + d + .5 * rnd(), 1.5, inst, (-.25, .1, .25)[i], .15 if i == 0 else 0, stem_stop)
    pos[0] = b0 + nb
    if db is not None: solo(name, a, N_, db, pick=pick, pres=pres, porta=.09, att=att, stop=stem_stop or z + .12, damp=damp)
    if db is not None and drone: thin(name + ", open string", a, stem_stop or z, "D4" if tr == 0 else midi("D4") + tr, db - 10, att=.12, damp=damp, step=3 * q)
    if pad is not None: chords(name + ", low strings", a, z, pad, seq, pres=1.2, over=0 if stem_stop else XF, damp=.1 if stem_stop else XF)
def wrong(t, k, db=-19):                                                        # a letter: the wrong note, plucked and bowed against the right one
    w = ("G#3", "A#2", "C#4", "D#3", "F#3", "D#3")[k]; r = ("A3", "A2", "C4", "E3", "F3", "D3")[k]; PL(t, w, db, 2.2, "lut", .2, .3); PL(t + .02, r, db - 5, 2.0, "lut", -.2)
    s = Seg(f"letter {k + 1}", t, db - 5, t + 1.5, damp=.6, pres=1.); s.note("vas", w, t, 1.5, g=.4, swell=(1.2, .3), att=.02, rel=.4, pan=.3); s.note("vas", r, t, 1.5, g=.34, swell=(1.1, .3), att=.02, rel=.4, pan=-.3); s.end()
D5 = lambda *n: [("vns", x, .24, (-.35, .35, 0)[i % 3]) for i, x in enumerate(n)]

# 1, 2: from the first instant: the lullaby, tender, on a fiddle
lull("1-2 the lullaby", .0, S(3), .40, -21, pl=-22, start=0)
s = Seg("2 the heads", Q["heads2"], -24, S(3) + .1, damp=.2, pres=1.); [s.note("vns", n, Q["heads2"] + d, S(3) - Q["heads2"] - d, g=.32, swell=(.2, 1.2), att=.2, rel=.1, pan=p, glide=g) for n, d, p, g in (("D5", 0, -.3, .5), ("G#4", .1, .3, 0))]; s.end()
# 3, 4: the crack: one bow slides down; she pulls: short bows
lull("3-4 the lullaby", S(3), S(5) - .1, .40, -24, pl=-24, pad=-26)
s = Seg("3 the crack", Q["crack3"], -20, S(4), damp=.25, pres=1.2); [s.note(i, n, Q["crack3"] + .02, S(4) - Q["crack3"], g=g, swell=(1.2, .5), att=.01, rel=.2, loud=True, pan=p, glide=gl) for i, n, g, p, gl in (("vas", "G#3", .42, -.3, -1), ("vcs", "D2", .5, .1, 0), ("vns", "D#5", .2, .3, -2))]; s.end()
trem("4 she pulls", S(4) + .05, S(5) - .05, -25, (("vas", "D4"), ("vas", "D#4")), sw=(.5, 1.2))
# 5: E. from here the tune is wrong
wrong(Q["E5"], 0, -17); chords("5 low", S(5), S(6), -25, [(1, LO("D2", "A2") + CB("D2") + MD("G#3"))], pres=1.2)
# 6: the rule: three held chords, one string before every part; the tune rests
chords("6 the rule", S(6), S(7), -26, [(1, LO("D2", "A2") + CB("D2") + MD("F3")), (1, LO("A#1", "F2") + CB("A#1") + MD("D3")), (1, LO("A1", "E2") + CB("A1") + MD("C#3"))], pres=1.2)
for t, n in ((V0("L06") - .02, "D4"), (FR(6, "B") - .02, "A#3"), (FR(6, "C"), "A3")): PL(t, n, -19, 2.4, "harp", 0, .3)
pos[0] = 0
# 7, 8: her Grandma: warm; the cello has it, low
lull("7-8 the cello", S(7), S(9), .42, -22, pick=pick_vc, tr=-12, pl=-23, pad=-27, drone=False)
# 9, 10: the custom, told: full strings, and it goes on walking
lull("9-10 the lullaby", S(9), S(11) - .05, .40, -22, pl=-21, pad=-24)
chords("9 the church fills up", FR(9, "B"), S(10), -26, [(1, MD("A3") + D5("F4", "D5")), (1, MD("A#3") + D5("D4", "D5")), (1, MD("G3") + D5("E4", "C#5"))], pres=.8)
# 11: she runs: the same tune, three times as fast, drums; every bench a blow; then she turns round
a, z = Q["rip11"], FR(11, "C"); ts, q = grid(a + .2, z - .05, .15); seqr = [n for bar in LUL for n, l in bar for _ in range(1)]
s = Seg("11 she runs", a, -17, z + .1, damp=.12, pres=1.3)
for k, t in enumerate(ts): n = seqr[k % len(seqr)]; s.note("spc", midi(n) - 12, t, .2, g=.72, loud=True, pan=(-.3, .3)[k % 2]); (k % 3 == 0) and s.note("spc", "D2", t, .22, g=.8, loud=True)
s.note("vcs", "D2", a, z - a, g=.42, swell=(.6, 1.2), att=.05, rel=.1, loud=True); s.note("vas", "G#3", a + .8, z - a - .8, g=.34, swell=(.2, 1.3), att=.3, rel=.1, loud=True, pan=.3, glide=1); s.end()
for k, t in enumerate(Q["shut11"]): drums(f"11 bench {k + 1}", t + .2, -21 + .8 * k, p="mp_1", giant=.5, z=t + 1.3, rate=1.1 - .03 * k)
wrong(Q["L11"], 1, -17); chords("11 the bench behind her", FR(11, "C"), S(12), -25, [(1, LO("D2", "A#2") + CB("D2") + MD("F3"))], pres=1.3)
# 12-14: the baker: the tune alone, very low, slow
pos[0] = 0; lull("12-13 the baker", S(12), S(14), .46, -23, pick=pick_vc, tr=-12, pl=-25, pad=-27, drone=False, inst="lut")
lull("14 a name is a name", S(14), S(15), .42, -23, pl=-22, pad=-26)
# 15: an idea: for a moment the tune is happy (F major), 16: and is not
s_ = S(15); chords("15 hope", s_, Q["I16"] - .02, -25, [(1, LO("F2", "C3") + CB("F1") + MD("A3")), (1, LO("A#1", "F2") + CB("A#1") + MD("D4")), (1, LO("C2", "G2") + CB("C2") + MD("E4")), (1.4, LO("F2", "C3") + CB("F1") + MD("A3"))], pres=1.1, over=.1)
solo("15 the fiddle, up", s_ + .1, [("F4", s_ + .1, .3, .8), ("A4", s_ + .4, .3, .9), ("C5", s_ + .7, .6, 1.), ("D5", s_ + 1.3, .3, .9), ("C5", s_ + 1.6, 1.0, 1.), ("A4", S(16) + .2, .4, .8), ("G4", S(16) + .6, .4, .8), ("F4", S(16) + 1.0, .9, .8)], -22, pick=pick_vno, porta=.08, att=.05, damp=.2)
wrong(Q["I16"], 2, -16); chords("16 one letter left", Q["I16"], S(17), -24, [(1, LO("D2", "A#2") + CB("D2") + MD("C#4", "E3"))], pres=1.2)
# 17, 18: they lean in: strings that come nearer from every side, the tune in tatters above; at its loudest she bites her lip, and it stops
a, z = S(17), Q["bite18"]; s = Seg("17-18 they lean in", a, -17, z, damp=.02, pres=1.2)
for i, n, g, p, d, gl in (("cbs", "D2", .5, .05, 0, 0), ("vcs", "D2", .45, -.2, 0, 1), ("vcs", "A#2", .4, .2, .15, 1), ("vas", "F3", .36, -.35, .3, 1), ("vas", "G#3", .36, .35, .45, 2), ("vns", "C#5", .24, -.3, .6, 1), ("vns", "D5", .24, .3, .75, 1)): L_ = z - a; s.note(i, n, a + d * L_, L_ * (1 - d), g=g, swell=(.12, 1.4), att=.4, rel=.02, loud=d < .2, pan=p, glide=gl)
s.end(); lull("17 the tune, far", S(17) + .1, Q["open18"], .44, -25, pl=None, pad=None, tr=0, damp=.1)
wrong(Q["N18"], 3, -17); chords("18 low", Q["bite18"] + .15, S(19), -26, [(1, LO("D2", "D#3") + CB("D2"))], pres=1.2, over=0)
# 19: she turns it round: the tune marches; all heads: one stroke
a, z = S(19), Q["jerk19"]; ts, q = grid(a + .05, z - .05, .21); s = Seg("19 it marches", a, -20, z, damp=.03, pres=1.2); seq2 = ("D2", "A2", "D3", "D2", "A#2", "D3")
for k, t in enumerate(ts): s.note("spc", seq2[k % 6], t, .24, g=.5 + .3 * k / len(ts), loud=True, pan=(-.2, .2)[k % 2])
s.end(); lull("19 the fiddle", a, z - .1, .42, -23, pl=None, pad=None, start=0, damp=.05)
drums("19 all heads", z, -17, giant=.8); s = Seg("19 all heads", z, -20, S(20) + .1, damp=.3, pres=1.2); [s.note(i, n, z, S(20) - z + .1, g=g, swell=(1.3, .3), att=.006, rel=.3, loud=True, pan=p) for i, n, g, p in (("vcs", "D2", .6, -.2), ("vas", "G#3", .4, .3), ("vas", "D4", .36, -.3))]; s.end()
# 20: nearly. 21: her real name: the cello asks, slowly, and stops on a wrong step
pos[0] = 4; lull("20 the lullaby, kind", S(20), Q["N20"] - .02, .42, -23, pl=-23, pad=-26); wrong(Q["N20"], 4, -16)
lull("21 the cello", S(21), S(22), .46, -22, pick=pick_vc, tr=-12, pl=-24, pad=-26, drone=False, start=0)
# 22: the fingers: strings that shiver higher and higher with the last stroke. 23: she reads: nothing; the name
a, z = S(22), S(23); trem("22 higher", a, z - .02, -20, (("vas", "D4"), ("vas", "G#3"), ("vns", "D#4")), sw=(.25, 1.3), damp=.02, glide=5.)
s = Seg("22 low", a, -21, z, damp=.02, pres=1.3); s.note("cbs", "D2", a, z - a, g=.5, swell=(.4, 1.3), att=.2, rel=.02, loud=True, glide=2); s.note("vcs", "D#2", a, z - a, g=.5, swell=(.4, 1.3), att=.2, rel=.02, loud=True, glide=2); s.end()
for k, t in enumerate(Q["bend22"]): [PL(t + .1 + .16 * j, n, -21, .9, "lut", .2) for j, n in enumerate(("D#4", "G#3", "D3"))]
thin("23 a held breath", S(23), V0("L20") + .1, "A5", -31, damp=.05, att=.1)
t = V0("L20"); chords("23 her name: major", t, Q["off23"], -20, [(1, LO("D2", "A2") + CB("D2") + MD("F#3", "A3") + D5("D5")), (1, LO("G2", "D3") + CB("G1") + MD("B3", "D4") + D5("D5"))], pres=1., over=.05)
s = Seg("23 a splinter", Q["off23"], -25, S(24) + .1, damp=.3, pres=1.); s.note("vns", "D5", Q["off23"], S(24) - Q["off23"] + .1, g=.3, swell=(1., .4), att=.05, rel=.3); s.note("vas", "G#3", Q["splint23"], S(24) - Q["splint23"] + .1, g=.35, swell=(1.1, .4), att=.02, rel=.3); s.end()
# 24: proud: the lullaby, full and warm as never before. 25: she pats: it hesitates; nothing
lull("24-25 the lullaby, full", S(24), FR(25, "B"), .42, -19, pl=-20, pad=-22, start=0, damp=.1)
z = S(26); s = Seg("25 all look at her", FR(25, "B"), -24, z + .1, damp=.2, pres=1.); [s.note(i, n, FR(25, "B"), z - FR(25, "B") + .1, g=g, swell=(.9, .6), att=.05, rel=.2, pan=p) for i, n, g, p in (("cbs", "D2", .5, .05), ("vas", "G#3", .3, .3), ("vns", "D#5", .2, -.3))]; s.end()
# 26: the benches make way: almost nothing: one high thread, the harp picks the tune out, single notes; his word stands alone
thin("26 a thread", S(26), V0("L23") - .1, "D6", -31, att=.3, damp=.15); chords("26 low", S(26), S(27), -27, [(1, LO("D2", "A2") + CB("D2"))], pres=1.2, over=0, damp=.15)
for k, n in enumerate(("D4", "F4", "G#4", "A#4", "G#4", "F#4")):
    t = S(26) + .35 + .42 * k
    if t < V0("L23") - .3: PL(t, n, -19, 2., "harp", (-.2, .2)[k % 2])
# 27: too late: one low bow; a second of nothing; then it scratches (no music on it), and a low string turns on under it
s = Seg("27 too late", S(27), -24, S(27) + .75, damp=.35, pres=1.3); s.note("cbs", "D#2", S(27), .75, g=.55, swell=(1.1, .3), att=.02, rel=.3); s.note("vas", "D4", S(27), .75, g=.3, swell=(1.1, .3), att=.02, rel=.3); s.end()
s = Seg("27 it scratches", Q["scratch27"] + .15, -23, S(28) + .1, damp=.15, pres=1.3); s.note("vcs", "D2", Q["scratch27"] + .15, S(28) - Q["scratch27"], g=.5, swell=(.2, 1.3), att=.4, rel=.1); s.note("cbs", "D#2", Q["scratch27"] + .15, S(28) - Q["scratch27"], g=.5, swell=(.2, 1.3), att=.4, rel=.1); s.end()
# 28 = 1: the lullaby from its first note, tender, on the fiddle, every wrong note in it. It ends on Eb, and nobody puts it right
lull("28 the lullaby, wrong", S(28), END - .02, .40, -20, pl=-21, pad=-24, start=0, stem_stop=END, damp=.05)

SC = {}; TMP = f"{ROOT}/out/legend-es/a1/stems"; os.makedirs(TMP, exist_ok=True)
for k, o in STEMS.items():
    g = float(min(1.0, .89 / (np.abs(o).max() + 1e-9))); SC[k] = round(g, 4); tmp = f"{TMP}/{k}.wav"; wavfile.write(tmp, SR, (o * g).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "4", f"{HERE}/{k}.ogg"], check=True)
json.dump({"end": END, "cues": Q, "scale": SC, "segments": [[n, round(float(a), 3), round(float(b), 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in sorted(ROWS, key=lambda r: r[1]): print(f"{r[0]:38s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]:.1f} dB")
