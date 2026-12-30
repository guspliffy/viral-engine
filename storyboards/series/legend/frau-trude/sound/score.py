#!/usr/bin/env python3
# Frau Trude: THE SCORE, from notes. Recorded instruments only: no synth, no hum. MUSIC UNDER THE WHOLE FILM, no hole. (Helpers from ../../hachishakusama-2/sound/score.py)
#   strings, brass, drums: VSCO 2 CE (CC0) https://github.com/sgossner/VSCO-2-CE | harp, bowed cymbal, brake drum: VCSL (CC0) https://github.com/sgossner/VCSL
#   music box 732943, 218459, 157263 and solo cello 492981 492975 492980 492974 491156 (freesound, CC0): fx/mb-*.ogg, fx/vc-*.ogg
#   get them: git clone --depth 1 <address> out/instruments/{vsco,vcsl}; then  nice -n 19 python3 storyboards/series/legend/frau-trude/sound/score.py [out/instruments]
# -> sound/{orch,drum,pluck,box}.ogg + score.json. EVERY position comes from timing.json; then run ../ft-mix.mjs.
# THE KITCHEN WALTZ (our own): eight bars, sixths that leap up and sigh down: E C' | B A | G E | F | D B | A G | F D | E. Four voices: music box, a second box voice under it, harp (oom-pah), cello bass.
#   1-3 whole, bright | every man takes one voice away: 4 the second box voice, 8 the harp, 12 the cello; the box alone goes on, slower and out of tune | 16 cello, minor | 22 cello, the last girl
#   25 ONE held note | 28 it comes back, quick and brave | 32 nearly home | 34 whole, minor, slow, under water, and it stops on the last note.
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
hc.INST = {k: hc.INST[k] for k in "harp vln vla vc vcs cbs vas vns vno cbp vcp spc tbn horn tuba".split()}
bank = hc.Bank(INS + "/vsco")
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

W1 = [("E5", 0, 2), ("C6", 2, 1), ("B5", 3, 2), ("A5", 5, 1), ("G5", 6, 2), ("E5", 8, 1), ("F5", 9, 3), ("D5", 12, 2), ("B5", 14, 1), ("A5", 15, 2), ("G5", 17, 1), ("F5", 18, 2), ("D5", 20, 1), ("E5", 21, 3)]
W2 = ["C5", "E5", "G5", "F5", "E5", "C5", "D5", "B4", "D5", "F5", "F5", "D5", "B4", "C5"]
HM = [("C3", "E4", "G4"), ("F2", "C4", "F4"), ("C3", "E4", "G4"), ("D3", "D4", "F4"), ("G2", "B3", "F4"), ("B2", "D4", "F4"), ("G2", "B3", "F4"), ("C3", "C4", "E4")]
def mi(n, bar, minor):
    m = midi(n)
    if minor: m -= {4: 1, 9: 1, 11: 1 if bar == 1 else 0}.get(m % 12, 0)
    return m
def waltz(name, a, beat, z, db, first=0, bars=99, minor=False, v="box two harp cello", cents=lambda u: 0., lift=0, slow=0., stop=None, L=2.6):
    """the tune from bar `first` until z (or `bars`); beat = seconds; slow = how much longer a beat is at the end; cents(u) = out of tune, u = 0..1 through the passage"""
    n = min(bars * 3, int((z - a) / beat) + 1); T = [a]
    for i in range(n + 3): T.append(T[-1] + beat * (1 + slow * i / max(1, n)))
    for b in range(n):
        t = T[b]; B = (first * 3 + b) % 24; bar = B // 3; u = b / max(1, n)
        if t > z - .05: break
        for k, (nt, at, ln) in enumerate(W1):
            if at != B: continue
            if "box" in v: box(t, mi(nt, bar, minor) + lift, db, L=L, stop=stop, cents=cents(u))
            if "two" in v: box(t + .008, mi(W2[k], bar, minor) + lift, db - 6, L=L, stop=stop, cents=cents(u))
        h = HM[bar]; k = B % 3
        if "harp" in v: PL(t, mi(h[k], bar, minor) + (0 if lift < 6 else 0), db - (3 if k == 0 else 7), 1.3, p=(-.2, .15, .25)[k], stop=stop)
        if "pizz" in v and k == 0: PL(t, mi(h[0], bar, minor), db - 1, .9, "vcp", body=.6, q="v2", stop=stop)
        if "pizz" in v and k > 0: PL(t, mi(h[k], bar, minor), db - 8, .5, "vcp", p=.3, q="v1", stop=stop)
    if "cello" in v:
        s = Seg(name + ", cello", a - .02, db - 1, min(z + XF, stop or 1e9), damp=XF if not stop else .02, pres=1.)
        for b in range(0, n, 1):
            if (first * 3 + b) % 3 or T[b] > z - .1: continue
            bar = ((first * 3 + b) % 24) // 3; s.note("vcs", mi(HM[bar][0], bar, minor), T[b] - .02, min(T[min(b + 3, len(T) - 1)], z + XF) - T[b] + .05, g=.5, swell=(1.1, .7), att=.07, rel=.15, pan=-.15)
        s.end()
    ROWS.append((name, a, z, db)); return T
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
S1, S4, S8, S12 = S(1), S(4), S(8), S(12)

# ==== 1-3: the whole waltz, bright, all four voices; one low dark string under it from the first instant: something is wrong in this kitchen
q0 = (FR(4, "B") - .1) / 18
waltz("1-3 the whole waltz", .06, q0, FR(4, "B") - .08, -18)
chords("1 dark under it", 0, S(2), -22, [(1, LO("C2", "G2") + CB("C2") + MD("D#3"))], pres=1.6)
chords("2-3 soft strings", S(2), FR(4, "B"), -27, [(1, MD("G3", "E4")), (1, MD("A3", "F4")), (1, MD("F3", "D4")), (1, MD("F3", "B3"))], pres=.5)
# ==== 4-7: the coal man: the first drum; the second box voice is gone, the tune is minor
b4 = FR(4, "B"); drums("4 FIRST DRUM", b4, -19, "f_1"); s = Seg("4 low strings with it", b4, -21, S(5) + XF, damp=XF, pres=1.8); s.note("vcs", "C2", b4, 2.2, g=.7, swell=(1.3, .6), att=.01, loud=True); s.note("cbs", "C2", b4, 2.2, g=.6, swell=(1.3, .6), att=.01, loud=True); s.note("vcs", "F#2", b4, 2.2, g=.3, swell=(.4, .9), att=.1, pan=.3); s.end()
T4 = waltz("4-7 waltz, one voice less", b4 + .35, .47, S8 - .05, -21, minor=True, v="box harp cello", cents=lambda u: -14 * u)
chords("5 he is in", S(5), S(6), -25, [(1, LO("G#1", "D#2") + MD("C3"))], pres=1.4); chords("6-7 too kind", S(6), S8, -28, [(1, MD("G3", "C4")), (1, MD("G#3", "C4")), (1, MD("G3", "B3"))], pres=.6)
# ==== 8-10: the hunter: second drum; the harp is gone; low strings creep
drums("8 SECOND DRUM", S8 + .12, -17, "f_1", .3); s = Seg("8 low strings", S8 + .1, -20, S(9) + XF, damp=XF, pres=1.8)
for n, i, g in (("C2", "vcs", .7), ("C2", "cbs", .6), ("G2", "vcs", .4), ("C#3", "vas", .3)): s.note(i, n, S8 + .1, S(9) - S8 + .2, g=g, swell=(1.2, .7), att=.012, loud=True, pan=.3 * rnd())
s.end(); waltz("8-10 waltz, two voices less", S8 + .75, .52, S(10) - .05, -23, first=4, minor=True, v="box cello", cents=lambda u: -14 - 16 * u)
chords("9 creeping", S(9), S(10), -26, [(1, LO("G#1", "D#2") + MD("C3")), (1, LO("G1", "D2") + MD("B2", "F3"))], pres=1.4)
pizz("9-10 pulse", grid(S(9) + .1, S(10), .52)[0], ("C2", "G2"), -22, .7)
# ==== 10-11: she runs: a quick hopeful pulse; the open door: cold high strings, the box quick
a, p11 = S(10), S(11); pizz("10 she runs", grid(FR(10, "B"), p11, .21)[0], ("C3", "G3", "D#3", "G3"), -22, .4, inst="vcp", q="v2")
chords("10 one was left", a, p11 + .2, -25, [(1, LO("G#1", "D#2") + MD("C3")), (1, LO("A#1", "F2") + MD("D3", "F3"))], pres=1.2)
pizz("11 quick", grid(p11, S12 - .3, .23)[0], ("G#2", "D#3", "C3", "D#3"), -22, .4, inst="vcp", q="v2")
waltz("11 the box, quick, hopeful", p11 + .1, .25, V0("L11") - .1, -23, minor=False, v="box", lift=-4)
trem("11 cold air", p11 + .1, S12, -26, [("vln", "D#5"), ("vln", "G5"), ("vla", "G#4")], (.5, 1.2), pres=.3); chords("11 under it", p11, S12, -26, [(1, LO("G#1", "D#2") + MD("C3")), (1, LO("A#1", "F2") + MD("D3")), (1.2, LO("B1", "F2") + MD("D3", "G#3"))], pres=1.3)
# ==== 12: the red one: heat, brass, third drum, the biggest; the cello voice is gone
h, b = Q["hand12"], FR(12, "B"); s = Seg("12 red light", S12 - .02, -19, b + .1, damp=.1, pres=1.4)
for n, i, gl in (("C2", "vcs", 0), ("C#3", "vas", 1), ("F#3", "vla", 1.5)): s.note(i, n, S12, b - S12 + .1, g=.5, swell=(.3, 1.3), glide=gl, att=.05, loud=True, pan=.3 * rnd())
s.end(); drums("12 THIRD DRUM", b, -13, "ff_1", .7, z=S(13) + .3); s = Seg("12 brass", b - .01, -16, S(13) + .2, damp=.5, pres=1.3)
for k, (n, i) in enumerate((("C2", "tuba"), ("G2", "tbn"), ("C#3", "tbn"), ("F#3", "horn"))): s.note(i, n, b - .01, 1.5, g=.7, swell=(1.3, .5), att=.006, rel=.3, loud=True, pan=(-.2, .2, .35, -.4)[k])
s.note("vcs", "C2", b, S(13) - b + .2, g=.6, swell=(1.2, .6), att=.01, loud=True); s.end()
if S(13) - b > 1.9: drums("12 the door is shut", Q["shut12"], -20, "f_1")
# ==== 13-15: the box alone: slow, out of tune, a long way down; low strings hold her
waltz("13-15 the box alone, warped", S(13) + .15, .62, S(16) - .1, -23, minor=True, v="box", cents=lambda u: -30 - 60 * u, slow=.25, lift=-3)
chords("13-15 low strings", S(13), S(16), -25, [(1, LO("A1", "E2") + MD("C3")), (1, LO("F1", "C2") + MD("A2", "C3")), (1, LO("A1", "E2") + MD("C3")), (1, LO("G#1", "E2") + MD("B2", "D3"))], pres=1.3)
drums("15 one step closer", Q["step15"], -23, "mp_1")
# ==== 16-17: the sad low string: the waltz, solo cello, minor, her father's words
a, z = S(16), S(17); k = (z - a) / 9
solo("16 cello, the waltz", a, [("D#3", a, 2 * k, .8), ("C4", a + 2 * k, k, .9), ("A#3", a + 3 * k, 2 * k, 1.), ("G#3", a + 5 * k, k, .8), ("G3", a + 6 * k, 3 * k + .2, .7)], -20, pres=.6)
chords("16 under it", a, z, -28, [(1, LO("C2", "G2") + MD("D#3")), (1, LO("G#1", "D#2") + MD("C3")), (1, LO("C2", "G2") + MD("D#3"))], pres=1.)
chords("17 nobody is coming", z, S(18), -24, [(1, LO("G#1", "D#2") + CB("G#1") + MD("C3")), (1.2, LO("G1", "D2") + CB("G1") + MD("B2", "F3"))], pres=1.6); drums("17 the last step", Q["step17"], -20, "f_1")
# ==== 18: everything thins out: one thread
thin("18 one thread", S(18) - .2, S(19, -.02), "G5", -25, damp=.02, att=.3); chords("18 almost nothing", S(18), FR(18, "B"), -30, [(1, LO("C2") + MD("G2"))], pres=1.2, over=.4, damp=.4); box(S(18) + .3, "D#5", -26, cents=-60)
# ==== 19: THE FACE IN THE WINDOW: low brass, giant drum, a cluster
a, z = S(19), S(20); drums("19 the face", a, -11, "ff_1", 1., z=a + 2.8, rate=.9); s = Seg("19 low brass", a - .01, -14, z + .4, damp=.8, pres=1.3, dense=1.3)
for k, (n, i) in enumerate((("C2", "tuba"), ("F#2", "tbn"), ("C#3", "tbn"), ("G3", "horn"), ("G#3", "horn"))): s.note(i, n, a - .01, 1.7, g=.8, swell=(1.35, .6), att=.005, rel=.4, loud=True, pan=(-.2, .2, .35, -.4, .1)[k]); s.note(i, midi(n) - (0 if k else 0), a + 1.75, z - a - 1.35, g=.5, swell=(.7, 1.), att=.12, rel=.3, loud=True, pan=(-.2, .2, .35, -.4, .1)[k])
s.end(); s = Seg("19 cluster", a - .01, -19, z + .3, damp=.5, pres=.4)
for n, p in (("C#5", -.4), ("D5", .4), ("G5", 0), ("G#5", .2)): s.note("vln", n, a, z - a + .3, g=.45, swell=(1.2, .4), glide=-.6, att=.005, rel=.4, loud=True, pan=p)
s.drum(BOWC % 13, a, .5, dur=2.6, rate=.7, swell=(1.2, .3), fade=1.); s.end()
# ==== 20-21: the bargain: a slow pulse, one high thread that never lets go; the box knows only two notes now
a, z = S(20), S(22); pizz("20-21 pulse", grid(a + .1, z, .78)[0], ("C2", "C2", "C#2", "C2"), -20, .9); thin("20-21 thread", a, z, "F#5", -28, bend=.5, att=.3)
chords("20-21 low", a, z, -25, [(1, LO("C2", "G2") + CB("C2")), (1, LO("C2", "F#2") + CB("C2")), (.8, LO("C#2", "G#2") + CB("C#2"))], pres=1.6)
for i, t in enumerate(grid(a + .3, S(21), 1.1)[0]): box(t, ("D#5", "D5")[i % 2], -25, cents=-70)
# ==== 22-23: the last girl: the waltz of another kitchen, long ago: solo cello, soft violas; then the wood
a, z = S(22), S(23); k = (z - a) / 12
solo("22 the last girl", a - .05, [("G3", a - .05, 2 * k + .05, .8), ("D#4", a + 2 * k, k, 1.), ("D4", a + 3 * k, 2 * k, .95), ("C4", a + 5 * k, k, .85), ("A#3", a + 6 * k, 2 * k, .8), ("G3", a + 8 * k, k, .75), ("G#3", a + 9 * k, 3 * k + .2, .8)], -21, pres=.6)
chords("22 under it", a, z, -26, [(1, LO("C2", "G2") + MD("D#3", "G3")), (1, LO("G#1", "D#2") + MD("C3", "G#3")), (1, LO("C2", "G2") + MD("D#3")), (1, LO("F2", "C3") + MD("G#3"))], pres=.8)
chords("23 firewood", z, S(24), -22, [(1, LO("C2", "F#2") + CB("C2") + MD("C3")), (1, LO("B1", "F#2") + CB("B1") + MD("D3"))], pres=1.7); drums("23 the log", z + .05, -20, "f_1")
# ==== 24: the glass bends: strings tighten, slowly up; the pulse gets faster; it breaks off at the hiss
a, z = S(24), Q["drop25"]; s = Seg("24 tightening", a - .02, -17, z, damp=.02, pres=1.2)
for n, i, g, gl, p in (("C2", "cbs", .6, 0, 0), ("C3", "vc", .45, 2, -.2), ("G3", "vla", .35, 5, .2), ("C#4", "vla", .35, 6, .3), ("F#4", "vln", .3, 8, -.35)): s.note(i, n, a, z - a + .05, g=g, swell=(.15, 1.35), glide=gl, att=.2, rel=.01, loud=True, pan=p)
s.end(); T, t = [], a + .1
while t < z - .1: T.append(t); t += .8 * (.2 / .8) ** (((t - a) / (z - a)) ** .9)
pizz("24 the pulse tightens", T, ("C2", "C2", "C#2", "C2"), -18, .6, stop=z - .01); s = Seg("24 drum with it", a, -21, z, damp=.02, stem="drum", pres=1.)
for t in T: s.drum(hc.BD % "mp_1", t - .008, .35 + .55 * (t - a) / (z - a), dur=.5, fade=.2)
s.end()
# ==== 25: ONE held note: it stays, over the cut, until she has an idea
thin("25 one held note", z + .02, S(27) + .2, "C6", -18, damp=.3, att=.05, step=3.2); s = Seg("25 the low one", FR(25, "C"), -21, S(27), damp=.3, pres=1.8); s.note("vcs", "C2", FR(25, "C"), S(27) - FR(25, "C"), g=.5, swell=(.2, .9), att=.5, loud=True); s.end()
# ==== 26-27: an idea: small plucks, holding their breath; "only three": two low notes
pizz("26 an idea", grid(FR(26, "B"), S(27), .3)[0], ("C3", "D#3", "G3", "D#3"), -23, .5, inst="vcp", q="v1"); chords("26 warm under it", FR(26, "B"), S(27), -28, [(1, MD("G3", "D#4")), (1, MD("G#3", "C4"))], pres=.6)
a, z = S(27), S(28); chords("27 only three", a, z, -21, [(1, LO("C2", "F#2") + CB("C2") + MD("D#3")), (1, LO("B1", "F2") + CB("B1") + MD("D3", "G#3"))], pres=1.5); pizz("27 two low notes", [a + .1, VE("L27") + .1], ("C2", "B1"), -17, 1.4, body=.0)
# ==== 28: the waltz is back: quick and brave, every phrase one step higher, all the voices
a, z = S(28), S(29); b1, b2 = FR(28, "B"), FR(28, "C"); bt = (z - a) / 15
waltz("28 the waltz, brave", a + .02, bt, z, -18, minor=False, v="box two harp pizz")
chords("28 strings lift it", a, z, -22, [(b1 - a, MD("E4", "G3") + LO("C3")), (b2 - b1, MD("F4", "A3") + LO("F2")), (.5 * (z - b2), MD("G4", "B3") + LO("G2", "D3")), (.5 * (z - b2), MD("G4", "D4") + LO("G2", "F3") + HI("B4"))], pres=.7)
# ==== 29-30: he is on the stairs: a low tremble that grows; one drum per wet step
a, z = S(29), S(31); chords("29 who is that", a, FR(29, "B"), -24, [(1, LO("C2", "G2") + MD("D#3"))], pres=1.5)
trem("29-30 the trembling", FR(29, "B"), z, -19, [("vc", "C3"), ("vla", "G3"), ("vla", "D#4"), ("vln", "C5")], (.25, 1.3), damp=.03, glide=2.)
s = Seg("29-30 deep", FR(29, "B"), -21, z, damp=.03, pres=1.8); s.note("cbs", "C2", FR(29, "B"), z - FR(29, "B"), g=.6, swell=(.4, 1.2), att=.2, loud=True); s.note("vcs", "C2", FR(29, "B"), z - FR(29, "B"), g=.5, swell=(.3, 1.3), glide=2., att=.3, loud=True); s.end()
for k, t in enumerate(Q["slap29"] + Q["slap30"]): drums(f"29-30 step {k + 1}", t, -21 + 2 * k, "f_1", .1 * k)
# ==== 31: THE WAVE: brass and strings, the waltz's leap, huge
a, z = S(31), S(32); drums("31 the door", Q["burst31"], -11, "ff_1", 1., z=a + 2.6); i31 = FR(31, "C"); s = Seg("31 brass", a, -13, z + .2, damp=.25, pres=1.2, dense=1.3); m = (z - a) / 6
for k, (t, d, ns) in enumerate(((Q["burst31"], 2 * m, ("C2", "G2", "D#3", "G3")), (Q["burst31"] + 2 * m, m, ("G#1", "G#2", "C3", "C4")), (Q["burst31"] + 3 * m, 3 * m, ("G1", "G2", "B2", "D4")))):
    for i, n in zip(("tuba", "tbn", "tbn", "horn"), ns): s.note(i, n, t - .01, d + .05, g=.75, swell=(1.25, .8), att=.008, rel=.06, loud=True, pan=.4 * rnd())
s.end(); s = Seg("31 strings", a, -17, z + .2, damp=.25, pres=.6)
for t, d, n in ((Q["burst31"], 2 * m, "D#5"), (Q["burst31"] + 2 * m, m, "C6"), (Q["burst31"] + 3 * m, 2 * m, "B5"), (Q["burst31"] + 5 * m, m + .2, "G#5")): s.note("vln", n, t, d + .05, g=.55, swell=(1.1, .9), att=.03, loud=True); s.note("vln", midi(n) - 12, t, d + .05, g=.5, swell=(1.1, .9), att=.03, loud=True, pan=-.3); s.note("vla", midi(n) - 24, t, d + .05, g=.45, att=.03, loud=True, pan=.3)
s.end(); drums("31 he bends in", i31, -14, "ff_1", .6)
# ==== 32: his hand: the strings hold one low chord; the hiss is alone; then the waltz, nearly home, but the bass is wrong
a, z = S(32), S(33); h = Q["hand32"]; chords("32 he puts out his hand", a, h + .05, -19, [(1, LO("C2", "G2") + CB("C2") + MD("C#3"))], pres=1.6, over=.02, damp=.05)
chords("32 out like a candle", h, z, -26, [(1, LO("G#1", "D#2") + MD("C3", "G3")), (1.2, LO("G1", "D#2") + MD("C3", "G3")), (.9, LO("F#1", "C2") + CB("F#1") + MD("C3", "F#3"))], pres=1.3); b = FR(32, "B")
waltz("32 nearly home", V0("L31") + .1, .5, z, -25, first=4, minor=False, v="box", slow=.3)
# ==== 33: not kind: the waltz sinks a half step at a time; low pulse
a, z = S(33), S(34); b = FR(33, "B"); chords("33 he bends down", a, z, -23, [(b - a, LO("C2", "G2") + CB("C2") + MD("D#3")), (.5 * (z - b), LO("C2", "F#2") + CB("C2") + MD("D3", "G#3")), (.5 * (z - b), LO("B1", "F2") + CB("B1") + MD("D3", "G#3"))], pres=1.6)
thin("33 thread", b, z + .3, "D6", -29, bend=-1., att=.4, damp=.4); pizz("33 pulse", grid(a + .1, z, .85)[0], ("C2", "B1"), -20, 1.); solo("33 cello", b, [("G#3", b, .6 * (z - b), 1.), ("G3", b + .6 * (z - b), .4 * (z - b) + .3, .8)], -24, pres=.7)
# ==== 34: the waltz, whole, minor, slow: its last phrase ends on the last frame; the mix lays it under water
a, z = S(34), END; bt = (z - .75 - a - .1) / 9; T = waltz("34 whole, under water", a + .1, bt, z, -18, first=5, bars=3, minor=True, v="box two harp cello", stop=None, cents=lambda u: -25 + 20 * np.sin(9 * u), L=3.5)
s = Seg("34 deep", a, -23, END, damp=.4, pres=1.7); s.note("cbs", "G1", a, .75 * (z - a), g=.6, swell=(.9, .8), att=.1, loud=True); s.note("cbs", "C2", a + .75 * (z - a), .25 * (z - a), g=.7, swell=(1.2, .6), att=.02, loud=True); s.note("vcs", "G2", a, z - a, g=.35, swell=(.6, .9), att=.2, loud=True, pan=.3); s.end()

SC = {}; TMP = f"{ROOT}/out/legend-ft/a1/stems"; os.makedirs(TMP, exist_ok=True)
for k, o in STEMS.items():
    g = float(min(1.0, .89 / (np.abs(o).max() + 1e-9))); SC[k] = round(g, 4); tmp = f"{TMP}/{k}.wav"; wavfile.write(tmp, SR, (o * g).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "4", f"{HERE}/{k}.ogg"], check=True)
json.dump({"end": END, "cues": Q, "scale": SC, "box": BOX, "segments": [[n, round(float(a), 3), round(float(b), 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in ROWS: print(f"{r[0]:38s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]:.1f} dB")
