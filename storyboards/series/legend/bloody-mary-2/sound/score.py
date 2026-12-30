#!/usr/bin/env python3
# Bloody Mary 2: THE SCORE, from notes. Recorded instruments only: no synth, no hum, no choir pad. MUSIC UNDER THE WHOLE FILM, but dead silent for about a second before every knock. (Pattern: ../../hachishakusama-2/sound/score.py)
#   low and high strings, brass, drums, timpani: VSCO 2 CE (CC0) https://github.com/sgossner/VSCO-2-CE
#   harp (Concert Harp), Dan Tranh, bowed cymbal, bowed brake drum, church organ (Pipe Organ): VCSL (CC0) https://github.com/sgossner/VCSL
#   music box and SOLO CELLO: single notes from freesound (CC0) -> fx/mb-*.ogg, fx/vc-*.ogg (see cuts.py)
#   get them: git clone --depth 1 <address> out/instruments/{vsco,vcsl} (sparse: Strings, Brass, Percussion, "VSCO 1 Percussion" | --no-cone "Concert Harp", "**/Dan Tranh/Normal/*", "Suspended Cymbal 1", "Brake Drum", "**/Pipe Organ/**"); needs numpy, scipy
#   nice -n 19 python3 storyboards/series/legend/bloody-mary-2/sound/score.py [out/instruments]
# -> sound/{orch,drum,pluck,box}.ogg + score.json. EVERY position comes from timing.json; then run ../bm-mix.mjs.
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
hc.INST = {k: hc.INST[k] for k in "lut harp vln vla vc vcs cbs vas vns vno cbp vcp spc tbn horn tuba org orq orp".split()}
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
# ==== THE TUNE (our own, a small waltz in F): eight notes and home.  1 whole and innocent | 8 three notes | 10 in minor, out of tune | 13 the wedding organ plays it | 23 all but the last note | 25 in the plucks, old | 27 eight notes, then his silence, two knocks, and the home note where the third knock would be
TUNE = ("A5", "C6", "A5", "F5", "G5", "A5", "G5", "E5"); HOME = "F5"
STEP = (.05, .3, .55, 1.12, 1.34, 1.56, 1.78, 2.0)              # it leaves "sweetie" free
def low(name, a, z, db, *n, **k): chords(name, a, z, db, [(1, LO(*n) + CB(n[0]))], **{"pres": 1.5, **k})
def quietly(z): return dict(over=0., damp=.32)                   # a passage that has died away at z: before each knock everything is silent for about a second
kn4, kn11, kn17, kn21, kn27 = Q["knock4"], Q["knock11"], Q["knock17"], Q["knock21"], Q["knock27"]
# ==== 1: second 0 full: soft strings and the music box, warm and whole
a, z = 0., S(2); s = Seg("1 soft strings, frame 0", 0, -21, z + XF, damp=XF, pres=1.)
for n, i, g, p in (("F2", "vcs", .7, -.2), ("C3", "vcs", .5, .25), ("A3", "vas", .4, .3), ("C4", "vas", .32, -.3)): s.note(i, n, 0, 1.5, g=g, swell=(1.2, .75), att=.004, rel=.3, loud=g > .5, pan=p)
for n, i, g, p in (("C3", "vcs", .6, -.2), ("E3", "vas", .4, .3), ("A#3", "vas", .34, -.3)): s.note(i, n, 1.42, 1.0, g=g, swell=(.8, 1.), att=.12, rel=.25, loud=g > .5, pan=p)
for n, i, g, p in (("F2", "vcs", .6, -.2), ("C3", "vcs", .4, .25), ("G#3", "vas", .4, .3)): s.note(i, n, 2.34, z + XF - 2.34, g=g, swell=(.9, 1.), att=.1, rel=.25, loud=g > .5, pan=p)
s.end(); phrase("1 the tune, whole", list(STEP) + [2.36], TUNE + (HOME,), -19)
# ==== 2: one held thread; the candle goes out: the floor drops.  3: something low comes nearer; from "So close" on nothing at all
thin("2 one thread", S(2) - .1, Q["dead2"] + .1, "C6", -30, damp=.1, att=.2)
s = Seg("2 the floor drops", Q["dead2"] - .02, -18, S(3) + XF, damp=XF, pres=1.6); s.note("cbs", "D2", Q["dead2"], S(3) + XF - Q["dead2"], g=.7, swell=(1.2, .7), att=.02, loud=True); s.note("vcs", "D#2", Q["dead2"] + .02, S(3) + XF - Q["dead2"], g=.5, swell=(1.1, .8), att=.05, loud=True, pan=-.2); s.drum(hc.BD % "mp_1", Q["dead2"] - .008, .6, dur=1.4, fade=.4); s.end()
z = kn4[0] - .98; s = Seg("3 it comes nearer", S(3) - .02, -20, z, damp=.25, pres=1.3)
for n, i, g, p in (("D2", "vcs", .6, -.2), ("A2", "vcs", .4, .2), ("D#4", "vla", .3, .35), ("A4", "vln", .22, -.35)): s.note(i, n, S(3), z - S(3), g=g, swell=(.4, 1.25), att=.15, rel=.1, loud=True, pan=p)
s.end()
# ==== 4: two knocks into silence; where the third would come only a very low breath begins
t = Q["off4"]; s = Seg("4 a low breath", t, -23, S(5) + XF, damp=XF, pres=1.6); s.note("cbs", "D2", t, S(5) + XF - t, g=.6, swell=(.3, 1.1), att=.3, loud=True); s.note("vcs", "D#2", t + .1, S(5) + XF - t - .1, g=.4, swell=(.3, 1.1), att=.3, loud=True); s.end(); PL(t + .02, "D#4", -24, 1.4, "lut", p=.2)
# ==== 5 and 7: his joke: tiptoe plucks in minor, cheeky, with one wrong step.  6: hers
def tiptoe(name, a, z, db, beat=.29, lift=0, grow=0):
    B = ("D3", None, "A3", "F3", "D3", "C#4", "A3", None, "G2", None, "A#3", "D4", "A2", "G#3", "A3", "C#4"); ts, q = grid(a + .02, z, beat)
    for i, t in enumerate(ts):
        n = B[i % 16]
        if n: PL(t, midi(n) + lift, db + (1.5 if i % 4 == 0 else -1) + grow * (t - a) / (z - a), .7, "harp" if i % 4 else "lut", p=(-.2, .25)[i % 2], body=.6 if i % 4 == 0 else 0)
    ROWS.append((name, a, z, db))
tiptoe("5 tiptoe", S(5), S(6), -20, grow=2); chords("5 a grin in the low strings", S(5), S(6), -28, [(1, LO("D2", "A2") + MD("F3")), (1, LO("G2", "D3") + MD("A#2")), (1, LO("A2") + MD("C#3", "G3"))], pres=1.)
a, z = S(6), S(7); s = Seg("6 she comes up in the glass", a - .02, -17, z + .05, damp=.05, pres=1.2, dense=1.2); T, q = grid(a, z, .25)
for i, t in enumerate(T): u = i / len(T); n = ("D2", "D2", "D#2", "D2", "F2", "E2")[i % 6]; s.note("spc", midi(n) + 12, t - .008, .3, g=.4 + .4 * u, att=.001, loud=True, pan=-.1); s.note("vcs", n, t - .012, q + .03, g=.45 + .3 * u, swell=(1.3, .5), att=.006, rel=.04, loud=True, pan=-.2)
for n, i, gl, p in (("D4", "vla", 3, .35), ("G#4", "vln", 5, -.35), ("D#5", "vln", 6, .2)): s.note(i, n, a + .4, Q["back6"] + 2.0 - a, g=.34, swell=(.15, 1.4), glide=gl, att=.2, rel=.06, loud=True, pan=p)
s.end(); d = Seg("6 low drum", a, -20, z, damp=.05, stem="drum", pres=1.)
for i, t in enumerate(T[::2]): d.drum(hc.BD % "mp_1", t - .008, .45 + .4 * i / len(T), dur=.6, fade=.2)
d.end()
tiptoe("7 tiptoe again, thinner", S(7), S(8) - .3, -21, lift=-2); chords("7 but the strings know", S(7), S(8), -26, [(1, LO("C2", "G2") + MD("D#3")), (1, LO("G#2", "D#3") + MD("C3")), (1, LO("D2", "G#2") + MD("F3"))], pres=1.2)
# ==== 8: the voice through the wood is friendly: three notes of the tune; his grin falls: one long low bow
for t, n in ((WD("L08", "sweetie") + .34, "A5"), (WD("L08", "just") + .02, "F5"), (VE("L08") + .03, "G5")): box(t, n, -22)
thin("8 one high note", S(8) - .1, Q["fall8"] + .1, "G#5", -30, damp=.15, att=.3)
solo("8 the grin falls", Q["fall8"] - .05, [("A2", Q["fall8"] - .05, .55, 1.), ("G#2", Q["fall8"] + .5, .75, .9), ("D2", Q["fall8"] + 1.25, S(9) - Q["fall8"] - 1.25, 1.)], -21, pres=1.1, damp=.1); low("8 under it", Q["fall8"], S(9), -27, "D2", "A2", damp=.1, over=0.)
# ==== 9: he bursts in: one rush of strings; the hug: warm; her reflection turns: ice
a, h, t9, z = Q["burst9"], Q["hug9"], Q["turn9"], S(10); s = Seg("9 the rush", a - .02, -16, h + .15, damp=.15, pres=1.)
for n, i, gl, p in (("D3", "vc", 5, -.2), ("A3", "vla", 5, .3), ("D4", "vla", 7, -.3), ("F4", "vln", 7, .3)): s.note(i, n, a, h + .1 - a, g=.5, swell=(1.1, .8), glide=gl, att=.01, rel=.1, loud=True, pan=p)
s.drum(hc.BD % "f_1", a - .008, .8, dur=1.2, fade=.3); s.end()
chords("9 the hug", h, t9, -22, [(1, LO("A#1", "F2") + MD("D4", "F3")), (1, LO("F2", "C3") + MD("A3", "C4"))], pres=.8, over=.05, damp=.08); solo("9 cello holds her", h, [("D4", h, .6 * (t9 - h), .9), ("C4", h + .6 * (t9 - h), .4 * (t9 - h), .9)], -22, pres=.5, damp=.1)
thin("9 ice", t9, z + .02, "G#5", -23, bend=1.1, att=.05, damp=.03, step=9); s = Seg("9 bowed metal", t9, -26, z + .02, damp=.03, pres=.6); s.drum(BOWC % 17, t9, .5, dur=z - t9, rate=.6, swell=(.4, 1.2), fade=.02, pan=-.2); s.note("cbs", "D2", t9, z - t9, g=.5, swell=(.4, 1.2), att=.1, loud=True); s.end()
# ==== 10: the door shut: a blow; pulling: a stubborn low figure; in the glass he holds it: the tune in minor, out of tune
a, g10, z = Q["slam10"], FR(10, "C"), S(11); s = Seg("10 the blow", a - .012, -14, a + 1.6, damp=.8, stem="drum", pres=.9, dense=1.3); s.drum(hc.GIANT % "ff_1", a - .012, .8, dur=1.6, rate=.8, fade=.8); s.note("cbs", "D2", a, 1.4, g=.7, swell=(1.3, .5), att=.006, loud=True); s.note("vcs", "G#2", a, 1.4, g=.6, swell=(1.3, .5), att=.006, loud=True); s.end()
s = Seg("10 pulling", a + .2, -19, g10 + .1, damp=.1, pres=1.5); T, q = grid(a + .3, g10, .31)
for i, t in enumerate(T): s.note("vcs", ("D2", "D2", "D#2", "F2", "E2", "D#2")[i % 6], t - .012, q + .03, g=.6, swell=(1.3, .6), att=.006, rel=.04, loud=True, pan=-.2); s.note("spc", ("D3", "D3", "D#3", "F3", "E3", "D#3")[i % 6], t - .008, .3, g=.6, att=.001, loud=True, pan=.1)
s.end(); q = (z - g10 - .15) / 8
phrase("10 the tune in minor, out of tune", [g10 + .1 + i * q for i in range(8)], ("G#5", "C6", "G#5", "F5", "G5", "G#5", "G5", "E5"), -20, cents=-30)
s = Seg("10 the wrong floor", g10 - .02, -22, z + XF, damp=XF, pres=1.4)
for n, i, gg, p in (("C#2", "vcs", .6, -.2), ("G2", "vcs", .4, .25), ("D4", "vla", .22, .35), ("G#4", "vln", .2, -.35)): s.note(i, n, g10, z + XF - g10, g=gg, swell=(.7, 1.1), att=.12, loud=True, pan=p)
s.end()
# ==== 11: the rule: one step per word, a slow procession; it dies a second before she knocks. After the gap: a held question
a, z = S(11), kn11[0] - .98; pizz("11 procession", grid(a + .05, z - .15, .62)[0], ("D2", "A2"), -18, .9, stop=z); chords("11 the rule", a, z, -24, [(1, LO("D2", "A2") + MD("F3"))], pres=1.2, over=0., damp=.3)
t, z = kn11[1] + .68, S(12); s = Seg("11 And three?", t, -20, z + XF, damp=XF, pres=1.2)
for n, i, gg, gl, p in (("A#1", "cbs", .5, 0, .1), ("A#2", "vcs", .5, 0, -.2), ("E3", "vas", .3, 0, .3), ("D4", "vla", .3, 1, .35), ("G#4", "vln", .28, 2, -.35)): s.note(i, n, t, z + XF - t, g=gg, swell=(.35, 1.2), glide=gl, att=.25, rel=.25, loud=True, pan=p)
s.end(); pizz("11 the pulse goes on", grid(t + .1, z, .8)[0], ("D2", "A1"), -20, .9); PL(t, "D#4", -23, 1.6, "lut", p=.2)
# ==== 12: long ago: the most beautiful place in the film: harp, warm strings, a cello that sings. When the face in the little mirror smiles too much one string goes sour
a, d12, z = S(12), FR(12, "D"), S(13); prog = (("F2", "A3", "C4", "F4"), ("D2", "A3", "D4", "F4"), ("A#2", "F3", "A#3", "D4"), ("C3", "G3", "C4", "E4")); ts, _ = grid(a + .05, z, .2)
for i, t in enumerate(ts): c = prog[min(3, int(4 * (t - a) / (z - a)))]; PL(t, midi(c[(0, 1, 2, 3, 2, 1)[i % 6]]) + (12 if i % 6 == 3 else 0), -21 - (2 if i % 6 else 0), 1.6, p=(-.3, -.1, .1, .3, .1, -.1)[i % 6])
ROWS.append(("12 harp", a, z, -21)); chords("12 warm strings", a, z, -22, [(1, LO("F2", "C3") + MD("A3", "C4") + HI("F4")), (1, LO("D2", "A2") + MD("F3", "D4") + HI("A4")), (1, LO("A#1", "F2") + MD("D3", "A#3") + HI("F4")), (1, LO("C2", "G2") + MD("E3", "A#3") + HI("G4"))], pres=.6)
q = (z - a) / 8; solo("12 the cello sings", a + .1, [("A3", a + .1, 1.6 * q, .8), ("C4", a + 1.7 * q, 1.3 * q, 1.), ("F4", a + 3 * q, 1.6 * q, 1.), ("D4", a + 4.6 * q, 1.4 * q, .9), ("C4", a + 6 * q, 2 * q, .9)], -20, pres=.4, damp=.3)
thin("12 one sour string", d12, z + .1, "C#6", -27, bend=-.4, att=.5, damp=.1, step=9)
# ==== 13: the wedding: a church organ plays the tune, too bright; it breaks off with the third bell
a, cut, z = S(13), Q["bellcut13"], S(14); q = .355; m = [a + .08 + i * q for i in range(8)]; s = Seg("13 the wedding organ", a - .02, -18, cut, damp=.012, pres=.5)
for t, n in zip(m, TUNE): s.note("orq", midi(n) - 12, t, min(q, cut - t) + .05, g=.55, att=.02, rel=.06, loud=True)
for u, v, c in ((a, a + 3 * q, ("F2", "F3", "A3", "C4")), (a + 3 * q, a + 6 * q, ("A#1", "F3", "A#3", "D4")), (a + 6 * q, cut + .1, ("C2", "E3", "A#3", "F#4"))):
    for n in c: s.note("orq" if midi(n) > 45 else "orp", n, u, v - u + .05, g=.32, att=.03, rel=.08)
s.end(); s = Seg("13 what is left", cut - .02, -25, z + .1, damp=.1, pres=1.2); s.note("vcs", "F#2", cut, z + .1 - cut, g=.5, swell=(.5, 1.), att=.15, loud=True); s.note("vla", "C4", cut, z + .1 - cut, g=.25, swell=(.3, 1.1), glide=1, att=.2, loud=True, pan=.3); s.end(); thin("13 her smile", cut, z + .1, "F#5", -29, att=.3, damp=.1)
# ==== 14: sweet and sly; then Josie: two cheeky plucks
a, b, z = S(14), FR(14, "B"), S(15); chords("14 sly", a, b, -23, [(1, LO("D2", "A2") + MD("F3", "C#4"))], pres=1.1)
for i, n in enumerate(("A5", "F5", "E5")): box(a + .3 + i * .42, n, -22, cents=-25)
s = Seg("14 the glass gives", Q["out14"], -23, b + .15, damp=.15, pres=.8); s.drum(BOWC % 20, Q["out14"], .5, dur=b - Q["out14"], rate=.7, swell=(.2, 1.2), fade=.05, pan=.2); s.end()
tiptoe("14 Josie says no", b, z, -21, beat=.24, lift=3); chords("14 under her", b, z, -27, [(1, LO("G2", "D3") + MD("A#3")), (1, LO("A2", "E3") + MD("C#4"))], pres=.8)
# ==== 15: Mama is there! Tender and full of hope; the cut takes it all
a, c, cut = S(15), FR(15, "C"), Q["cut15"]; mid = WD("L17", "who")
chords("15 Mama's voice", a, cut, -22, [(mid - a, LO("A#1", "F2") + MD("D3", "A#3")), (V0("L18") - mid - .5, LO("F2", "C3") + MD("A3", "F3")), (.5, LO("G2", "D3") + MD("A#3", "D4")), (cut - V0("L18"), LO("C3", "G2") + MD("E4", "G3") + HI("G4", "C5"))], pres=.7, over=0., damp=.02)
for i, t in enumerate(grid(a + .1, cut - .1, .33)[0]): PL(t, (("A#2", "F3", "D4") if t < mid else ("F2", "C4", "A3") if t < c else ("C3", "G3", "E4"))[i % 3], -24, 1.2, p=(-.2, .1, .3)[i % 3], stop=cut)
thin("15 and one wrong string", mid, cut, "B5", -31, att=.5, damp=.02)
# ==== 16: his hand: low, tight; "sweetie" and "monkeys" stand alone; then it winds up
a, sw, mk, z = S(16), WD("L19", "sweetie"), WD("L19", "monkeys"), S(17); s = Seg("16 the hand", a - .012, -16, a + 1.2, damp=.6, pres=1.2); s.drum(hc.BD % "f_1", a - .01, .8, dur=1.2, fade=.5); s.note("vcs", "D2", a, 1.1, g=.7, swell=(1.3, .5), att=.006, loud=True); s.note("vla", "D#4", a, 1.1, g=.35, swell=(1.3, .4), att=.006, loud=True, pan=.3); s.end()
low("16 held breath", a + .3, sw - .02, -24, "D2", "G#2", over=0., damp=.1); pizz("16 pulse", grid(a + .5, sw - .25, .5)[0], ("D2", "D2"), -20, .5)
low("16 between the two words", sw + .34, mk - .04, -23, "D#2", "A2", over=0., damp=.06); thin("16 thread", sw + .3, mk - .02, "D#5", -30, att=.1, damp=.05)
t = mk + .36; s = Seg("16 it winds up", t, -15, z + .3, damp=.3, pres=1.2)
for n, i, gg, gl, p in (("D2", "vc", .5, 1, -.2), ("A2", "vc", .4, 2, .2), ("D#4", "vla", .4, 5, .3), ("G#4", "vln", .36, 6, -.35), ("D5", "vln", .3, 7, .1)): s.note(i, n, t, z + .3 - t, g=gg, swell=(.1, 1.4), glide=gl, att=.1, rel=.2, loud=True, pan=p)
s.end()
# ==== 17: the smile goes: everything slides down into one low note and is gone before her face is seen. NO CHORD on the face
a, f = S(17), Q["face17"]; s = Seg("17 it slides away", a, -18, f - .12, damp=.25, pres=1.2)
for n, i, gg, gl, p in (("D#4", "vla", .4, -9, .3), ("A3", "vla", .4, -9, -.3), ("D3", "vc", .5, -6, .1)): s.note(i, n, a, f - a, g=gg, swell=(1., .3), glide=gl, att=.02, rel=.2, loud=True, pan=p)
s.end()
# ==== 18, 19, 20: the real Mama: warm light: strings and harp; "monkeys" free; it gets easy, nearly funny
a, z19, z20, z = Q["open18"], S(19), S(20), Q["laugh20"]; mk = WD("L20", "monkeys"); s = Seg("18 the light", a, -22, a + 1.5, damp=.8, pres=.6)
for n, i, gg, p in (("F2", "vcs", .5, -.2), ("C3", "vcs", .5, .2), ("A3", "vas", .45, .3), ("F4", "vns", .3, -.3), ("C5", "vns", .25, .3)): s.note(i, n, a, 1.4, g=gg, swell=(.5, 1.), att=.12, rel=.4, loud=gg > .45, pan=p)
s.end(); 
for i, n in enumerate(("F3", "A3", "C4", "F4", "A4")): PL(a + .02 + .07 * i, n, -21, 1.6, p=-.2 + .1 * i)
chords("18 home", a + 1.0, mk - .05, -26, [(1, LO("F2", "C3") + MD("A3"))], pres=.6, over=0., damp=.12)
chords("18-19 home", mk + .3, z19, -23, [(1, LO("A#1", "F2") + MD("D3", "A#3")), (1, LO("C2", "G2") + MD("E3", "C4"))], pres=.6); chords("19 it was really her", z19, z20, -21, [(1, LO("F2", "C3") + MD("A3", "C4") + HI("F4")), (1, LO("D2", "A2") + MD("F3", "D4") + HI("A4"))], pres=.6)
solo("19 the cello breathes out", z19, [("C4", z19, .9, .9), ("A3", z19 + .9, .8, .9), ("F3", z19 + 1.7, z20 - z19 - 1.7 + .2, .8)], -21, pres=.4)
walkp = (("A#2", "F3", "D4"), ("C3", "G3", "E4")); 
for i, t in enumerate(grid(z20 + .05, z - .1, .28)[0]): PL(t, walkp[int(2 * (t - z20) / (z - z20)) % 2][i % 3], -22, .9, p=(-.2, .1, .3)[i % 3], stop=z)
chords("20 nearly funny", z20, z, -25, [(1, LO("A#1", "F2") + MD("D3", "A#3")), (1, LO("C2", "G2") + MD("E3"))], pres=.6, over=0., damp=.1)
# ==== 21: ONE knock into silence. Then a thread so high and thin that it is almost nothing, and a pulse far down
t, o, z = V0("L23") + .0, Q["off21"][0], S(22); thin("21 a thread", kn21 + .55, z + .3, "D6", -28, att=.4, damp=.3, step=2.6); low("21 far down", o - .3, z, -26, "D2", "D#2", pres=1.6)
for i, u in enumerate(Q["off21"]): PL(u, ("A3", "G#3", "G3", "F#3")[i], -25, .9, "lut", p=.2 - .1 * i)
# ==== 22: nobody plays: a held breath; when the candle in there goes out even the thread stops
u = Q["out22"]; thin("22 the thread", z - .05, u, "D6", -28, att=.05, damp=.03, step=9); chords("22 held breath", z, u, -26, [(1, LO("D2", "A2") + MD("D3", "G#3"))], pres=1.2, over=0., damp=.03)
low("22 dark", u + .02, S(23), -23, "C#2", "D2", pres=1.7)
# ==== 23: the tune, all of it but the last note, slow; under it the wrong floor
a, z = S(23), S(24); sw = WD("L25", "sweetie"); ts = [a + .06, a + .3, sw + .32]; q = (z - .12 - ts[2] - .0) / 6; ts = ts + [ts[2] + q * (i + 1) for i in range(5)]
phrase("23 the tune without its last note", ts, TUNE, -22); s = Seg("23 the wrong floor", a - .02, -23, z + XF, damp=XF, pres=1.3)
for n, i, gg, p in (("C#2", "vcs", .6, -.2), ("G#2", "vcs", .4, .25), ("F3", "vas", .3, .3), ("B3", "vas", .24, -.3)): s.note(i, n, a, z + XF - a, g=gg, swell=(.7, 1.1), att=.1, loud=gg > .5, pan=p)
s.end()
# ==== 24: the cello mourns, alone and near
a, z = S(24), S(25); w = z - a; solo("24 the cello mourns", a - .05, [("A3", a - .05, .26 * w, .9), ("G#3", a + .21 * w, .2 * w, .9), ("F3", a + .41 * w, .24 * w, 1.), ("C#3", a + .65 * w, .35 * w + XF, 1.)], -19, pres=.7, porta=.24)
chords("24 under it", a, z, -25, [(1, LO("D2", "A2") + MD("F3")), (1, LO("C#2", "G#2") + MD("F3", "B2"))], pres=1.)
# ==== 25: thirty years: the tune as an old, slow waltz in low plucks; the organ far away; with every step a little louder
a, z = S(25), S(26); ST = Q["steps25"]; OLD = ("A4", "C5", "A4", "F4", "G4", "A4", "G4", "E4")
for i, t in enumerate(ST): PL(t, ("F2", "D2")[i % 2], -19, 1.2, body=.8)
q = (ST[-1] - ST[0]) / 8
for i in range(8): PL(ST[0] + .02 + i * q, midi(OLD[i]) - 0, -21, 1.4, "lut", p=.2); 
ROWS.append(("25 the tune, old", ST[0], ST[-1], -21)); s = Seg("25 the organ, far away", a, -24, z + .1, damp=.1, pres=.4)
for u, v, c in ((a, a + .5 * (z - a), ("F2", "C3", "G#3")), (a + .5 * (z - a), z + .1, ("C#2", "G#2", "F3", "B3"))):
    for n in c: s.note("orq" if midi(n) > 45 else "orp", n, u, v - u + .1, g=.4, att=.25, rel=.2)
s.end(); chords("25 the strings come back", ST[2], z, -22, [(1, LO("F2", "C3") + MD("G#3")), (1, LO("C#2", "G#2") + MD("F3", "B3")), (1, LO("C2", "G2") + MD("E3", "A#3") + HI("C#5"))], pres=1.)
# ==== 26: he drives too fast: a low motor of strings, drums; it climbs with every sentence and breaks off at the cut
a, z = S(26), S(27); T, q = grid(a, z, .21); s = Seg("26 the motor", a - .02, -17, z, damp=.012, pres=1.8, dense=1.3); d = Seg("26 drums", a - .02, -19, z, damp=.012, stem="drum", pres=1.); R26 = ("D2", "D2", "F2", "D2", "D#2", "D2", "G#2", "G2")
for i, t in enumerate(T):
    u = i / len(T); up = 0 if u < .33 else 1 if u < .62 else 3; n = midi(R26[i % 8]) + up; s.note("spc", n + 12, t - .008, .3, g=.5 + .35 * u, att=.001, loud=True, pan=(-.15, .15)[i % 2]); s.note("vcs", n, t - .012, q + .03, g=.4 + .35 * u, swell=(1.3, .5), att=.006, rel=.04, loud=True, pan=-.2)
    if i % 4 == 0: s.note("cbs", midi("D2") + up, t - .012, 4 * q, g=.5 + .3 * u, swell=(1.2, .7), att=.008, rel=.05, loud=True, pan=.2); d.drum(hc.BD % ("mp_1" if u < .5 else "f_1"), t - .008, .5 + .4 * u, dur=.8, fade=.2)
    if i % 4 == 3 and u > .3: d.drum(hc.TIMP % (2, "v3"), t - .006, .2 + .3 * u, dur=.5, fade=.2)
c = FR(26, "C")
for n, i, gl, p in (("D4", "vla", 3, .35), ("A4", "vln", 4, -.35), ("D#5", "vln", 5, .1)): s.note(i, n, c - .6, z - c + .6, g=.4, swell=(.1, 1.45), glide=gl, att=.2, rel=.01, loud=True, pan=p)
s.end(); d.end()
# ==== 27 = 1: the same strings, the same box; it stops one note before home. Silence. Knock. Knock. And where the third would come: the last note
a = S(27); z = kn27[0] - .98; s = Seg("27 soft strings, as at the beginning", a, -21, z + .1, damp=.3, pres=1.)
for n, i, g, p in (("F2", "vcs", .7, -.2), ("C3", "vcs", .5, .25), ("A3", "vas", .4, .3), ("C4", "vas", .32, -.3)): s.note(i, n, a, 1.5, g=g, swell=(1.2, .75), att=.004, rel=.3, loud=g > .5, pan=p)
for n, i, g, p in (("C3", "vcs", .6, -.2), ("E3", "vas", .4, .3), ("A#3", "vas", .34, -.3)): s.note(i, n, a + 1.42, z + .1 - a - 1.42, g=g, swell=(.8, 1.), att=.12, rel=.25, loud=g > .5, pan=p)
s.end(); phrase("27 the tune, up to the last note", [a + u for u in STEP], TUNE, -19, stop=z + .14)
h = kn27[1] + (kn27[1] - kn27[0]); box(h, HOME, -16, L=3.); s = Seg("27 HOME, and the floor under it is wrong", h - .02, -20, END, damp=.05, pres=1.5)
for n, i, gg, p in (("C#2", "vcs", .65, -.2), ("C#2", "cbs", .6, .1), ("G#2", "vcs", .45, .25), ("B3", "vas", .22, .3)): s.note(i, n, h, END - h, g=gg, swell=(.7, 1.1), att=.05, rel=.05, loud=gg > .4, pan=p)
s.end(); ROWS.append(("27 THE LAST NOTE", h, END, -16))

SC = {}; TMP = f"{ROOT}/out/legend-bm/stems"; os.makedirs(TMP, exist_ok=True)
for k, o in STEMS.items():
    g = float(min(1.0, .89 / (np.abs(o).max() + 1e-9))); SC[k] = round(g, 4); tmp = f"{TMP}/{k}.wav"; wavfile.write(tmp, SR, (o * g).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "4", f"{HERE}/{k}.ogg"], check=True)
json.dump({"end": END, "cues": Q, "scale": SC, "box": BOX, "segments": [[n, round(float(a), 3), round(float(b), 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in ROWS: print(f"{r[0]:38s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]:.1f} dB")
