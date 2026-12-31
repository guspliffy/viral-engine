#!/usr/bin/env python3
# Hachishakusama 2: THE SCORE, from notes. Recorded instruments only: no synth, no hum, no choir pad. MUSIC UNDER THE WHOLE FILM, no hole. (Pattern: ../../okiku/sound/score.py)
#   low and high strings, brass, drums, timpani: VSCO 2 CE (CC0) https://github.com/sgossner/VSCO-2-CE
#   harp (Concert Harp), koto-like pluck (nearest: Dan Tranh), bowed cymbal, bowed brake drum: VCSL (CC0) https://github.com/sgossner/VCSL
#   music box and SOLO CELLO: single notes from freesound (CC0), cut by cuts.py -> fx/mb-*.ogg, fx/vc-*.ogg
#   get them: git clone --depth 1 <address> out/instruments/{vsco,vcsl} (sparse: Strings, Brass, Percussion, "VSCO 1 Percussion" | "Concert Harp", "Dan Tranh/Normal", "Suspended Cymbal 1", "Brake Drum"); needs numpy, scipy
#   nice -n 19 python3 storyboards/series/legend/hachishakusama-2/sound/score.py [out/instruments]
# -> sound/{orch,drum,pluck,box}.ogg + score.json. EVERY position comes from timing.json; then run ../ha-mix.mjs.
# THE CHILDREN'S HEIGHT (our own): five notes that climb, F G A C# D in D minor: the C# wants home to the D. Bright version (4, 5): the same steps with C natural, F major.
#   1 whole | 4 bright, one note per line | 5 bright | 10 breaks off before the D | 12 cello, first three | 22 climbs down C# A G F E, never home | 24 strings F G A C# | 25 music box F G A C# and, at note25, the D.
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
    "harp": (hc.V2 + "Chordophones/Composite Chordophones/Concert Harp", r"KSHarp_([A-G]#?\d)_(mf|f)\d", "mf", "f", 0)})
hc.PLUCK |= {"cbp", "vcp", "harp"}
hc.INST = {k: hc.INST[k] for k in "lut harp vln vla vc vcs cbs vas vns vno cbp vcp spc tbn horn tuba".split()}
bank = hc.Bank(INS + "/vsco")
OFF = dict([("B1", .04), ("B2", .27), ("B3", -.05), ("B4", -.1), ("C#2", .3), ("C#3", .55), ("C#4", -.04), ("D#2", .3), ("D#3", .12), ("D#4", .02), ("F#2", .2), ("F#3", -.07), ("F#4", -.08), ("G#2", .24), ("G#3", -.04), ("G#4", -.02)])
bank.notes["lut"] = [(m + OFF.get(os.path.basename(p).split("_")[0], 0), v, p) for m, v, p in bank.notes["lut"]]   # the Dan Tranh's strings are up to .6 of a semitone off their names (measured in oiwa/sound/score.py)
VI = hc.V2 + "Idiophones/Struck Idiophones/"; BOWC, BOWI = VI + "Suspended Cymbal 1/susCymb1_bow_%d.wav", VI + "Brake Drum/BrakeDrum%d_Bowed_rr%d_Mid.wav"

seed = [31]
def rnd(): seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
N = int(round(END * SR)); STEMS = {k: np.zeros((N, 2)) for k in ("orch", "drum", "pluck", "box")}; ROWS = []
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
def ogg(n): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{HERE}/fx/{n}.ogg", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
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

# ---- plucks and the music box; a plucked note is set by where it is HEARD to begin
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
MB = [(76.29, ogg("mb-e5")), (79.28, ogg("mb-g5")), (90.07, ogg("mb-f6"))]
IR = np.random.RandomState(7).randn(int(.7 * SR), 2) * np.exp(-np.arange(int(.7 * SR)) / SR * 9)[:, None]; IR = sosfiltfilt(butter(1, [500, 6000], "band", fs=SR, output="sos"), IR, axis=0); IR /= np.sqrt((IR ** 2).sum(0))
BOX = []
def box(t, n, db, L=2.6, stop=None, cents=0.):
    m = (midi(n) if isinstance(n, str) else n) + cents / 100; k, x = min(MB, key=lambda v: abs(v[0] - m)); r = 2 ** ((m - k) / 12); pos = np.arange(int(L * SR)) * r; pos = pos[pos < len(x) - 2]; i = pos.astype(int); y = x[i] * (1 - pos + i) + x[i + 1] * (pos - i)
    z = int(.25 * len(y)); y[-z:] *= np.linspace(1, 0, z); y = np.stack([y, y], 1); y = np.concatenate([y, np.zeros((int(.5 * SR), 2))]); y = y + .22 * np.stack([fftconvolve(y[:, c], IR[:, c])[:len(y)] for c in (0, 1)], 1)       # a small wooden room
    if stop: y = y[:max(200, int((stop - t) * SR))].copy(); z = min(len(y), int(.012 * SR)); y[-z:] *= np.linspace(1, 0, z)[:, None]
    lay("box", t - .004, lvl(y, db)); BOX.append([n if isinstance(n, str) else round(n, 2), round(t, 3)])
def phrase(name, ts, notes, db, **k):
    for t, n in zip(ts, notes): box(t, n, db + (1 if n == notes[-1] else 0), **k)
    ROWS.append((name, ts[0], ts[-1], db))
def grid(a, z, beat): n = max(1, round((z - a) / beat)); return [a + (z - a) * i / n for i in range(n)], (z - a) / n
def pizz(name, ts, notes, db, dur=.9, p=0., body=.0, inst="cbp", q="v3", stop=None):
    for k, t in enumerate(ts): PL(t, notes[k % len(notes)], db + (1.5 if k % 2 == 0 else -1), dur, inst, p, body, stop, q)
    if len(ts): ROWS.append((name, ts[0], ts[-1], db))

HEIGHT, BRIGHT = ("F5", "G5", "A5", "C#6", "D6"), ("F5", "G5", "A5", "C6", "D6")

# ==== 1: second 0.00 full: low bowed strings and the music box, all five notes, home just after his question
a, z = 0., S(2); q = (VE("L01") + .22 - .1) / 4
s = Seg("1 low strings, frame 0", 0, -17, z + XF, damp=XF, pres=1.8)
s.note("vcs", "D2", 0, z * .55, g=.75, swell=(1.25, .8), att=.004, rel=.25, loud=True, pan=-.2); s.note("cbs", "D2", 0, z * .55, g=.6, swell=(1.2, .8), att=.004, rel=.25, loud=True, pan=.15); s.note("vcs", "A2", 0, z * .55, g=.45, swell=(1.2, .8), att=.004, rel=.25, loud=True, pan=.3); s.note("vas", "F3", 0, z * .55, g=.4, swell=(1.2, .8), att=.004, rel=.25, pan=-.3)
b = .1 + 3 * q - .05; s.note("vcs", "A2", z * .5, b - z * .5 + .25, g=.6, swell=(.6, 1.2), att=.1, rel=.2, loud=True, pan=-.2); s.note("vas", "C#3", z * .5, b - z * .5 + .25, g=.4, swell=(.6, 1.2), att=.1, rel=.2, pan=.3)
s.note("vcs", "D2", b + .1, z + XF - b, g=.6, swell=(.9, .7), att=.08, rel=.2, loud=True); s.note("vas", "F3", b + .1, z + XF - b, g=.38, swell=(.9, .7), att=.08, rel=.2, pan=.3); s.note("vas", "A3", b + .1, z + XF - b, g=.35, swell=(.9, .7), att=.08, rel=.2, pan=-.3)
s.drum(hc.BD % "mp_1", 0, .4, dur=1.2, fade=.4); s.end()
phrase("1 music box, all five", [.1 + i * q for i in range(5)], HEIGHT, -20)
# ==== 2 and 3: a tender lullaby in the strings, rocking; one wrong note held high above it (E flat over D minor)
def lullaby(name, a, z, db, down=0, beat=.62, wrong=True, box_=True):
    n = lambda x: midi(x) - down
    chords(name, a, z, db, [(2, LO(n("D3"), n("A2")) + MD(n("F3"), n("A3"))), (2, LO(n("A#2"), n("F3")) + MD(n("D3"), n("A#3"))), (2, LO(n("G2"), n("D3")) + MD(n("A#3"), n("G3"))), (2, LO(n("A2"), n("E3")) + MD(n("C#4") - 12, n("A3")))], pres=.7)
    ts, q = grid(a + .05, z, beat)
    for i, t in enumerate(ts): u = (t - a) / (z - a); c = min(3, int(u * 4)); PL(t, n((("D3", "A3", "F4"), ("A#2", "F3", "D4"), ("G2", "D3", "A#3"), ("A2", "E3", "C#4"))[c][i % 3]), db - 3, 1.5, p=(-.2, .1, .3)[i % 3])
lullaby("2-3 tender lullaby", S(2), S(4), -23)
thin("2-3 the wrong note", FR(2, "B") - .3, S(4, -.05), "D#6", -33, damp=.4, att=.7)
for t, n in ((FR(2, "D", .5), "A5"), (FR(2, "D", 1.1), "G5"), (FR(2, "D", 1.7), "F5")): box(t, n, -24, stop=None)
for t, n in ((VE("L03") + .02, "A5"), (VE("L04") + .05, "F5")): box(t, n, -24)
# ==== 4: snow light: light plucks; the pencil lines, one note each; he hangs and stretches: hopeful
def walk(name, a, z, db, prog, beat, lift=0, koto=True, dur=1.1):
    """harp on the beat, koto-like answer off it: prog = per chord (bass, three upper notes)"""
    ts, q = grid(a + .02, z, beat)
    for i, t in enumerate(ts):
        c = prog[min(len(prog) - 1, int((t - a) / (z - a) * len(prog)))]; k = i % 4
        PL(t, midi(c[0]) + lift, db + (0 if k in (0, 2) else -6), dur, p=-.15) if k in (0, 2) else None
        PL(t, midi(c[1 + (i * 2) % 3]) + lift, db - 2.5, dur, "lut" if koto and k % 2 else "harp", p=.3 if k % 2 else -.05)
    ROWS.append((name, a, z, db))
b4, c4 = FR(4, "B"), FR(4, "C")
F_, C_, Bb, Gm = ("F2", "A3", "C4", "F4"), ("C3", "G3", "C4", "E4"), ("A#2", "F3", "A#3", "D4"), ("G2", "A#3", "D4", "G4")
walk("4A plucks in the snow", S(4), b4, -23, (F_, C_), .31)
chords("4A soft strings", S(4), b4, -28, [(1, LO("F2", "C3") + MD("A3")), (1, LO("C3") + MD("G3", "E3"))], pres=.5)
phrase("4B one note per line", [t + .004 for t in Q["lines4"]], BRIGHT, -20)
chords("4B strings go up with it", b4, c4, -25, [(1, LO("F2", "C3") + MD("A3")), (1, LO("A#2", "F3") + MD("A#3")), (1, LO("C3") + MD("G3", "C4"))], pres=.6)
for t, n in zip(Q["lines4"], ("F3", "G3", "A3", "C4", "D4")): PL(t, n, -25, 1.0, p=-.2)
chords("4C he stretches", c4, S(5), -24, [(1, LO("A#2", "F3") + MD("D4") + HI("F4")), (1, LO("C3") + MD("E4", "G3") + HI("G4"))], pres=.7); walk("4C plucks", c4 + .1, S(5), -26, (Bb, C_), .31)
# ==== 5 and 6: the warm kitchen: the theme in plucks, soft strings; two hops up at jump5
a5, b5 = S(5), FR(5, "B")
walk("5-6 plucks", a5, S(7), -24, (F_, C_, Bb, F_, Gm, Bb, C_, F_), .33)
chords("5-6 warm strings", a5, S(7), -24, [(1, LO("F2", "C3") + MD("A3", "C4")), (1, LO("C3") + MD("G3", "E4")), (1, LO("A#2", "F3") + MD("D4")), (1, LO("F2", "C3") + MD("A3", "F4")), (1, LO("G2", "D3") + MD("A#3", "D4")), (1, LO("A#2", "F3") + MD("D4", "F4")), (1, LO("C3") + MD("E4", "G3")), (1, LO("F2", "C3") + MD("A3", "C4"))], pres=.6)
q = (b5 - a5 - .3) / 4.6; phrase("5 the height, bright, whole", [a5 + .25 + i * q for i in range(5)], BRIGHT, -21)
for t, n in zip([a5 + .25 + i * q for i in range(5)], ("F4", "G4", "A4", "C5", "D5")): PL(t, n, -23, .9, "lut", p=.25)
for t, n in zip(Q["jump5"], ("A4", "C5")): PL(t, n, -21, .8, p=.1); PL(t + .07, midi(n) + 3 + (n == "A4"), -23, .8, "lut", p=.3)
b6 = FR(6, "B"); phrase("6 two notes", [b6 + .15, b6 + .15 + q], ("A5", "C6"), -25)
# ==== 7: the strings thin out to one high note; at clock7 only one low held solo cello (with the bass under it) through 8
a, o7, c7 = S(7), Q["over7"], Q["clock7"]
chords("7 it thins out", a, o7 + .3, -26, [(1, MD("A3", "F4") + LO("D3")), (1, MD("G#3", "F4"))], pres=.5, over=.5, damp=.5)
thin("7 one high note", a + .2, c7 + .15, "F5", -29, damp=.15, att=.4)
q = (S(9) - c7) / 2; solo("7-8 one low held cello", c7 - .06, [("D2", c7 - .06, q + .06, 1.), ("D2", c7 + q, S(9) + XF - c7 - q, .8)], -23, pres=1.6)
bz = FR(8, "B"); s = Seg("8 the bass wakes", bz - .05, -27, S(9) + XF, damp=XF, pres=1.6); s.note("cbs", "D#2", bz, S(9) + XF - bz, g=.6, swell=(.3, 1.1), att=.2, loud=True); s.end()
# ==== 9: the phone light: a cold bowed harmonic, the height BACKWARDS deep down; then the march, one step per palm; brass at the name; a hard swell that stops at the cut
a, m0 = S(9), Q["palm9"][0]; thin("9 cold harmonic", a, m0 + .2, "A6", -30, bend=-.6, damp=.2, att=.05)
s = Seg("9 bowed metal", a, -27, m0 + .3, damp=.3, pres=.6); s.drum(BOWC % 17, a, .5, dur=min(4., m0 - a), rate=.7, swell=(1., .5), fade=.8, pan=-.3); s.drum(BOWC % 20, a + .45 * (m0 - a), .5, dur=min(4., m0 - a), rate=.55, swell=(.4, 1.2), fade=.6, pan=.3); s.end()
q = (m0 - a) / 5; s = Seg("9 the height backwards, deep", a, -21, m0 + .12, damp=.12, pres=1.8)
for k, n in enumerate(("D3", "C#3", "A2", "G2", "F2")): s.note("vcs", n, a + k * q, q + .12, g=.6 + .04 * k, swell=(.8, 1.1), att=.06, loud=True, pan=-.15); s.note("cbs", midi(n) - 12 if midi(n) > 46 else n, a + k * q, q + .12, g=.45, swell=(.7, 1.1), att=.08, loud=True, pan=.15)
s.end()
P = list(Q["palm9"]); st_ = P[1] - P[0]; z = S(10); T = P[:]
while T[-1] + 1.35 * st_ < z: T.append(T[-1] + st_)
nm = WD("L12", "hachi"); LOW = ("D2", "D2", "D#2", "D2", "F2", "E2", "D#2", "D2"); s = Seg("9 the march, low strings", m0 - .02, -17, z, damp=.012, pres=1.8, dense=1.3); d = Seg("9 the march, drum", m0 - .02, -18, z, damp=.012, stem="drum", pres=1.)
for k, t in enumerate(T):
    n = LOW[k % 8]; L = (T[k + 1] if k + 1 < len(T) else z) - t; g = .6 + .35 * k / len(T)
    s.note("spc", midi(n) + 12, t - .008, .5, g=g + .2, att=.001, loud=True, pan=-.1); s.note("vcs", n, t - .012, L + .03, g=g, swell=(1.3, .6), att=.006, rel=.04, loud=True, pan=-.2); s.note("cbs", n, t - .012, L + .03, g=g, swell=(1.3, .6), att=.006, rel=.04, loud=True, pan=.2); s.note("vla", midi(n) + 24 + (k % 2), t, L + .03, g=.16 + .16 * k / len(T), swell=(.6, 1.2), att=.08, rel=.05, pan=.35)
    d.drum(hc.BD % ("f_1" if k < len(T) - 3 else "ff_1"), t - .008, .9, dur=min(1.2, L), fade=.2); d.drum(hc.TIMP % (2, "v3"), t - .006, .4, dur=min(1.2, L), fade=.2)
    if k + 1 < len(T): d.drum(hc.BD % "mp_1", t + .5 * L - .008, .3, dur=.4, fade=.2)
s.end(); d.end()
zn = nm + 1.7; s = Seg("9 brass at the name", nm - .012, -15, zn, damp=.7, stem="drum", pres=1.3, dense=1.4)
for k, (n, i) in enumerate((("D2", "tuba"), ("A2", "tbn"), ("D#3", "tbn"), ("G#3", "horn"))): s.note(i, n, nm - .012, zn - nm + .02, g=.75, swell=(1.3, .7), att=.006, rel=.03, loud=True, pan=(-.2, .2, .35, -.4)[k])
s.drum(hc.GIANT % "ff_1", nm - .012, .7, dur=1.4, rate=.75, fade=.4); s.end()
f9 = FR(9, "F"); s = Seg("9F the swell", f9, -13, z, damp=.008, pres=1.2)
for n, i, gl in (("D3", "vc", 3), ("G#3", "vla", 4), ("D4", "vla", 5), ("D#5", "vln", 6), ("A5", "vln", 5)): s.note(i, n, f9, z - f9, g=.5, swell=(.12, 1.4), glide=gl, att=.1, rel=.008, loud=True, pan=.35 * rnd())
s.drum(BOWC % 13, f9, .5, dur=z - f9, rate=.8, swell=(.1, 1.3), fade=.01); s.end()
# ==== 10: an old warm lullaby: harp and music box; first phrase falls, the second is the height and breaks off BEFORE the fifth note; cold metal in B; happy in C; low strings stay
a, bo, br, z = S(10), Q["box10"], Q["sandals10"][0], S(11); q = min(.62, (br - bo - .2) / 4); t0 = br - 4 * q; k = max(3, round((t0 - a - .1) / q)); w = (t0 - a - .1) / k; FALL = ("A5", "F5", "G5", "E5", "F5", "D5", "E5")
phrase("10 lullaby, first phrase", [a + .1 + i * w for i in range(k)], [FALL[i % 7] for i in range(k)], -21, stop=br - .004)
phrase("10 the height, broken off after four", [t0 + i * q for i in range(4)], HEIGHT[:4], -19, stop=br - .004)
for i in range(k + 4):
    t = a + .1 + i * w if i < k else t0 + (i - k) * q; c = (("D3", "F4", "A3"), ("A#2", "D4", "F3"), ("G2", "A#3", "D4"), ("A2", "C#4", "E3"))[int(4 * (t - a) / (br - a)) % 4]; PL(t, c[i % 3], -25, 1.4, p=(-.25, .2, 0)[i % 3], stop=br - .004)
fc = FR(10, "C"); chords("10 warm strings", a, br, -26, [(fc - a, LO("D3", "A2") + MD("F3", "A3")), (.5 * (br - fc), LO("A#2", "F3") + MD("D4", "F4") + HI("A#4")), (.5 * (br - fc), LO("A2", "E3") + MD("C#4", "G4") + HI("A4"))], pres=.6, over=.0, damp=.012)
fb = FR(10, "B"); s = Seg("10B cold breath of metal", fb, -28, fc + .2, damp=.5, pres=.4); s.drum(BOWC % 20, fb, .5, dur=fc - fb + .2, rate=.62, swell=(.3, 1.1), fade=.4); s.drum(BOWI % (1, 2), fb, .16, dur=fc - fb, rate=.8, swell=(.4, 1.), fade=.4, pan=.3); s.end()
chords("10D low strings stay", br - .02, z, -23, [(1, LO("D2", "A2") + CB("D2") + MD("F3"))], pres=1.4)
# ==== 11: soft and low; the glass: a high cold string; one deep bell-like string note at "knees"
b, kn = FR(11, "B"), WD("L15", "knees"); chords("11 low strings", S(11), S(12), -26, [(b - S(11), LO("D2", "A2") + MD("F3")), (kn - b, LO("A#1", "F2") + MD("D3", "F3")), (S(12) - kn, LO("G2", "D3") + MD("A#2"))], pres=1.2)
thin("11 glass", b, S(12, .1), "A5", -32, damp=.4, att=.3)
PL(kn, "D3", -17, 2.4, "harp", body=1.2, q="f"); PL(kn, "D2", -21, 2.6, "harp"); ROWS.append(("11 one deep string note at knees", kn, kn + 2.4, -17))
# ==== 12: the solo cello alone, warm: the first three notes of the height, then it stays bent
a, h, z = S(12), Q["stop12"], S(13); q = (h - a) / 2
solo("12 solo cello, three notes", a - .05, [("F3", a - .05, q + .05, .9), ("G3", a + q, q, 1.), ("A3", h, max(.4, .55 * (z - h)), 1.1), ("G3", h + .55 * (z - h), .22 * (z - h), .8), ("F3", h + .77 * (z - h), .23 * (z - h) + XF, .7)], -21, pres=.8)
chords("12 under it", a, z, -30, [(h - a, LO("D2") + MD("A3")), (z - h, LO("A#1", "F2") + MD("D3"))], pres=.8)
# ==== 13: brave and warm: the strings climb one step with each of hers, the fullest moment
a0, a = S(13), FR(13, "A"); chords("13Z any bed", a0, a, -23, [(1, LO("D2", "A2") + CB("D2") + MD("F3")), (1, LO("D#2", "A2") + CB("D#2") + MD("F#3"))], pres=1.4); thin("13Z the hand", Q["creep13"], a + .1, "G#5", -29, bend=.8, att=.5, damp=.15)
a, z, ST = FR(13, "A"), S(14), Q["steps13"]; c = [ST[0], ST[1], ST[2], ST[3], z]; seqs = [LO("D2", "A2") + MD("F3", "A3") + HI("F4"), LO("A#1", "F2") + MD("G3", "D4") + HI("G4"), LO("F2", "C3") + MD("A3", "F4") + HI("A4"), LO("G2", "D3") + MD("A#3", "G4") + HI("A#4")]
chords("13 the climb", a, z, -20, [(max(.05, c[1] - a), seqs[0]), (c[2] - c[1], seqs[1]), (c[3] - c[2], seqs[2]), (c[4] - c[3], seqs[3])], pres=.7, step=1.2)
for i, t in enumerate(ST): PL(t, ("D3", "G3", "F3", "G3")[i], -24, 1.4, body=.6); PL(t + .33, ("A3", "D4", "C4", "D4")[i], -27, 1.2, p=.3)
solo("13 cello sings", a, [("A3", a, c[1] - a, .8), ("A#3", c[1], c[2] - c[1], .9), ("C4", c[2], c[3] - c[2], 1.), ("D4", c[3], .5 * (z - c[3]), 1.), ("A#3", c[3] + .5 * (z - c[3]), .5 * (z - c[3]) + XF, .8)], -22, pres=.6)
# ==== 14: heartbeat-like low plucks, a soft viola chord.  15: one held soft string
a, z = S(14), S(15); chords("14 soft", a, z, -27, [(1, LO("A#1", "F2") + MD("D3", "F3")), (1, LO("F2", "C3") + MD("A3"))], pres=1.)
ts, _ = grid(a + .1, z, .95); pizz("14 heartbeat", [t + d for t in ts for d in (0, .24)], ("D2", "D2"), -21, .7)
chords("15 one held string", z, S(16), -29, [(1, MD("F3", "A3"))], pres=.6)
# ==== 16: low strings creep up a half step at a time, a slow pulse; back16: high strings
a, k0, z = S(16), Q["back16"], S(17); W = ["D2", "D#2", "E2", "F2", "F#2"]; L = (z - a) / 5; s = Seg("16 creeping up", a - .02, -21, z + XF, damp=XF, pres=1.9)
for k, n in enumerate(W): s.note("vcs", n, a + k * L, L + .2, g=.5 + .06 * k, swell=(.6, 1.2), glide=.5, att=.1, loud=True, pan=-.2); s.note("cbs", n, a + k * L, L + .2, g=.5, swell=(.6, 1.2), att=.1, loud=True, pan=.2); s.note("vc", midi(n) + 7, a + k * L, L + .2, g=.12 + .05 * k, swell=(.5, 1.1), att=.12, pan=.35)
s.end()
s = Seg("16C high strings", k0 - .02, -22, z + .9, damp=.9, pres=.4)
for n, p in (("D#5", -.4), ("E5", .4), ("A5", 0)): s.note("vln", n, k0, z + .9 - k0, g=.4, swell=(.35, 1.), glide=-.7, att=.05, rel=.5, loud=True, pan=p)
s.end()
# ==== 15 to 20: the pulse in low plucks: slow in 16, 17; it gets faster while his knees bend; at touch18 everything thins out
pizz("16-17 pulse", grid(S(16, .3), S(18), 1.05)[0], ("D2", "A1"), -20, 1.0)
a, z = S(17), S(18); chords("17 cold low chord", a, z, -25, [(1, LO("D2", "G#2") + CB("D2")), (1, LO("D2", "A2") + CB("D2"))], pres=1.6); thin("17 one high string", a + .5, z + .1, "G#5", -31, att=.6)
a, tch = S(18), Q["touch18"]; T, t, u = [], a + .02, 0
while t < tch - .16: T.append(t); u = (t - a) / (tch - a); t += .78 * (.24 / .78) ** (u ** .8)
pizz("18 the pulse tightens", T, ("D2", "D2", "D#2", "D2"), -18, .6, stop=tch - .05); s = Seg("18 low drum with it", a, -23, tch - .03, damp=.03, stem="drum", pres=1.)
for i, t in enumerate(T): s.drum(hc.BD % "mp_1", t - .008, .35 + .5 * (t - a) / (tch - a), dur=.5, fade=.2)
s.end(); s = Seg("18 strings tighten", a, -21, tch - .02, damp=.05, pres=1.2)
for n, i, g, gl, p in (("D2", "vc", .45, 1, -.2), ("A2", "vc", .35, 2, .2), ("D#3", "vla", .35, 5, .3), ("G#4", "vln", .3, 6, -.35)): s.note(i, n, a, tch - a, g=g, swell=(.2, 1.35), glide=gl, att=.15, rel=.04, loud=True, pan=p)
s.end(); thin("18 one thread", a + .4 * (tch - a), S(19, .15), "D#6", -31, bend=.5, att=.8, damp=.25)
s = Seg("18-19 the bass holds its breath", tch - .02, -28, S(19) + XF, damp=XF, pres=1.8); s.note("cbs", "D2", tch, S(19) + XF - tch, g=.5, swell=(1., .6), att=.05, loud=True); s.end()
# ==== 19: a high string bends slowly with her face.  20: one note of the solo cello
a, z = S(19), S(20); thin("19 the string bends", a, z + .15, "D#6", -27, bend=-3.2, damp=.15, att=.1, step=9)
s = Seg("19 deep", a, -26, z + XF, damp=XF, pres=1.8); s.note("cbs", "D2", a, .55 * (z - a), g=.55, swell=(.6, 1.), att=.15, loud=True); s.note("cbs", "D#2", a + .5 * (z - a), .5 * (z - a) + XF, g=.55, swell=(.6, 1.2), att=.15, loud=True); s.note("vcs", "D2", a + .5 * (z - a), .5 * (z - a) + XF, g=.35, swell=(.3, 1.2), glide=.5, att=.2, loud=True); s.end()
pizz("19-20 pulse, far apart", grid(a + .15, S(21), 1.4)[0], ("D2", "A1"), -23, 1.0)
a, z = S(20), S(21); solo("20 one cello note", a - .05, [("A2", a - .05, z - a + .05 + XF, 1.)], -25, pres=1.2)
# ==== 21: NOT relief yet (no false ending): an open fifth that is only held, a dark step under "went back", the pulse goes on; at stop21 all of it stops but one very high string
a, h, z = S(21), Q["stop21"], S(22) + .25; w = max(.8, h - a)
chords("21 held, uneasy", a, h, -22, [(1, LO("D2", "A2") + MD("D3", "A3")), (1, LO("D2", "A2") + MD("D3", "G3")), (.9, LO("D2", "A#2") + MD("D3", "G3"))], pres=.6, over=.02, damp=.03)
pizz("21 the pulse does not let go", grid(a + .1, h - .2, 1.1)[0], ("D2", "A1"), -22, .9)
thin("21C-22 one very high string, it waits", h - .4, z + .3, "A6", -26, damp=.6, att=.35, step=2.2)
# ==== 22: she looks into the closet: the tender wrong lullaby, lower and slower; at the post the music box climbs DOWN the height (C# A G F E) while low strings creep up; on the line a deep stroke and the pulse
a, b, c, d, z = S(22), FR(22, "B"), FR(22, "C"), FR(22, "D"), S(23)
lullaby("22 the lullaby, lower", a + .1, c + .1, -21, down=5, beat=.8); thin("22 the wrong note", a, c + .2, "D#6", -29, att=.3, damp=.25); chords("22 under it", a, c, -28, [(1, LO("D2", "A2") + CB("D2")), (1, LO("D2", "G#2") + CB("D2"))], pres=1.4)
q = (Q["line22"] - c - .2) / 5; phrase("22 music box climbs down", [c + .1 + i * q for i in range(5)], ("C#6", "A5", "G5", "F5", "E5"), -20)
W = ["D2", "D#2", "E2", "F2", "F#2", "G#2"]; L = (z - c) / 6; s = Seg("22 creeping up to the line", c - .02, -20, z + .05, damp=.05, pres=1.8)
for k, n in enumerate(W): s.note("vcs", n, c + k * L, L + .2, g=.45 + .07 * k, swell=(.6, 1.2), glide=.5, att=.1, loud=True, pan=-.2); s.note("cbs", n, c + k * L, L + .2, g=.5, swell=(.6, 1.2), att=.1, loud=True, pan=.2); s.note("vla", midi(n) + 13, c + k * L, L + .2, g=.12 + .05 * k, swell=(.5, 1.1), att=.12, pan=.35)
s.end(); l = Q["line22"]; s = Seg("22 on the line", l - .012, -17, z + .3, damp=.3, stem="drum", pres=1.2); s.drum(hc.GIANT % "ff_1", l - .012, .6, dur=1.6, rate=.75, fade=.6); s.drum(hc.TIMP % (2, "v3"), l - .01, .5, dur=1.4, fade=.4)
for t in grid(l + .55, z, .55)[0]: s.drum(hc.BD % "mp_1", t - .008, .5, dur=.4, fade=.2)
s.end()
# ==== 23: he shouts: everything pulls upwards and is cut off
a, z = S(23), S(24); s = Seg("23 strings pull up", a, -18, z, damp=.03, pres=1.2)
for n, i, g, gl, p in (("D3", "vc", .5, 4, -.2), ("A3", "vla", .4, 5, .2), ("G#4", "vln", .4, 6, -.35), ("D5", "vln", .35, 6, .35)): s.note(i, n, a, z - a, g=g, swell=(.4, 1.35), glide=gl, att=.06, rel=.03, loud=True, pan=p)
s.end(); s = Seg("23 the pulse tightens", a, -21, z, damp=.03, stem="drum", pres=1.)
for i, t in enumerate(grid(a + .02, z, .3)[0]): s.drum(hc.BD % "mp_1", t - .008, .4 + .08 * i, dur=.4, fade=.2)
s.end()
# ==== 24: the strings climb the height one by one with her back: F, G, A, C#; they hold their breath under "I grew up."; then an open fifth
a, (r0, r1), sm, nt = S(24), Q["rise24"], Q["smile24"][0], Q["note25"]; L = r1 - r0; J = [r0 + L * k / 4 for k in range(5)]; hold = V0("L30") - .12; e25 = S(25)
chords("24A bent, low", a, r0, -25, [(1, LO("D2", "A2") + CB("D2") + MD("F3"))], pres=1.3)
CH = [(LO("D2", "A2") + CB("D2") + MD("F3", "A3"), "F4"), (LO("A#1", "G2") + CB("G2") + MD("G3", "D4"), "G4"), (LO("F2", "C3") + CB("F2") + MD("A3", "F4"), "A4"), (LO("A2", "E3") + CB("A1") + MD("G4", "E4"), "C#5")]
for k, (c, top) in enumerate(CH):
    u, v = J[k], (J[k + 1] if k < 3 else hold); chords(f"24 the back rises, {k + 1}: {top}", u, v, -21 + 1.7 * k, [(1, c + [("vns", top, .55, -.3), ("vns", midi(top) - 12, .4, .3)] + ([("horn", midi(top) - 12, .3, .2)] if k > 1 else []))], pres=.8, step=1.4, over=.1 if k < 3 else .12, damp=.1 if k < 3 else .12)
s = Seg("24 low drum under it", r0, -25, hold, damp=.15, stem="drum", pres=.8); T, q = grid(r0, hold - .1, L / 8)
for i, t in enumerate(T): s.drum(hc.BD % "mp_1", t - .008, .35 + .5 * i / len(T), dur=.7, fade=.3)
s.end()
s = Seg("24 the strings hold their breath", hold - .05, -27, sm + .25, damp=.25, pres=1.); s.note("vcs", "A2", hold - .05, sm + .3 - hold, g=.4, swell=(.8, .8), att=.08, pan=-.2); s.note("vns", "C#5", hold - .05, sm + .3 - hold, g=.25, swell=(.9, .7), att=.05, pan=.3); s.note("vas", "F3", hold - .05, sm + .3 - hold, g=.25, swell=(.8, .7), att=.05, pan=.2); s.end()
s = Seg("24 the open fifth", sm - .02, -24, e25 + .3, damp=.3, pres=1.3)
for n, i, g, p in (("D2", "vcs", .55, -.2), ("A2", "vcs", .5, .2), ("D2", "cbs", .5, .05), ("A3", "vas", .28, .3)): s.note(i, n, sm, e25 + .3 - sm, g=g, swell=(.9, .7), att=.14, rel=.3, loud=True, pan=p)
s.end()
# ==== 25: she folds away: the low strings sink with her; then it gets warm, the music box climbs the height at last, and the FIFTH NOTE comes home
b = FR(25, "B"); s = Seg("25A she goes, strings sink", e25, -21, b + .15, damp=.35, pres=1.5)
for n, i, g, gl, p in (("A3", "vla", .4, -9, .3), ("D3", "vc", .5, -9, -.2), ("D#5", "vln", .25, -7, .2)): s.note(i, n, e25, b + .1 - e25, g=g, swell=(1.2, .25), glide=gl, att=.08, rel=.2, loud=True, pan=p)
s.note("cbs", "D2", e25, b + .1 - e25, g=.5, swell=(1., .6), att=.1, loud=True); s.end()
chords("25 warm", b, END, -22, [(1, LO("A#1", "F2") + MD("D3", "F3", "A#3")), (1, LO("C2", "G2") + MD("E3", "G3", "C4")), (1.6, LO("D2", "A2") + CB("D2") + MD("F#3", "A3", "D4") + [("vns", "F#4", .35, -.2)])], pres=.6, damp=.9, over=.0)
q = (nt - b - .1) / 4; phrase("25 the height, whole", [b + .1 + i * q for i in range(4)], HEIGHT[:4], -20); box(nt, "D6", -18, L=3.2); ROWS.append(("25 THE FIFTH NOTE", nt, END, -20))

SC = {}; TMP = f"{ROOT}/out/legend-ha/a1/stems"; os.makedirs(TMP, exist_ok=True)
for k, o in STEMS.items():
    g = float(min(1.0, .89 / (np.abs(o).max() + 1e-9))); SC[k] = round(g, 4); tmp = f"{TMP}/{k}.wav"; wavfile.write(tmp, SR, (o * g).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "4", f"{HERE}/{k}.ogg"], check=True)
json.dump({"end": END, "cues": Q, "scale": SC, "box": BOX, "segments": [[n, round(float(a), 3), round(float(b), 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in ROWS: print(f"{r[0]:38s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]:.1f} dB")
