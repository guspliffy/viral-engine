#!/usr/bin/env python3
# Hanako-san: THE SCORE, from notes. Recorded instruments only: no synth, no hum. MUSIC UNDER THE WHOLE FILM, no hole. (Pattern: ../../hachishakusama-2/sound/score.py)
#   strings, brass, drums: VSCO 2 CE (CC0) https://github.com/sgossner/VSCO-2-CE | glockenspiel, hand chimes, harp, Dan Tranh, bowed cymbal: VCSL (CC0) https://github.com/sgossner/VCSL
#   get them: git clone --depth 1 <address> out/instruments/{vsco,vcsl} (sparse: Strings, Brass, Percussion, "VSCO 1 Percussion" | Glockenspiel, Hand Chimes, Concert Harp, Dan Tranh/Normal, Suspended Cymbal 1, Brake Drum); needs numpy, scipy
#   nice -n 19 python3 storyboards/series/legend/hanako/sound/score.py [out/instruments]
# -> sound/{orch,drum,pluck,tune}.ogg + score.json. EVERY position comes from timing.json; then run ../hn-mix.mjs.
# THE FIVE O'CLOCK TUNE (our own; NOT "Yuyake Koyake"): it begins A C D F. Pictures 1 to 12 hide only its first three notes, A C D, on a child's glockenspiel, over D minor. In 18 it comes over the roofs from many
#   loudspeakers a moment apart, in F major, with the fourth note. In 24 the four shadows are counted A, C, D, F: the fourth shadow is the note that was missing. It never comes home and breaks off in the middle at cut25.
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
    "glk": (hc.V2 + "Idiophones/Struck Idiophones/Glockenspiel", r"(?=.*_([A-G]#?\d)_\d)glock_(loud|medium|soft)", "medium", "loud", 12),
    "harp": (hc.V2 + "Chordophones/Composite Chordophones/Concert Harp", r"KSHarp_([A-G]#?\d)_(mf|f)\d", "mf", "f", 0)})
hc.PLUCK |= {"cbp", "vcp", "harp", "glk"}
hc.INST = {k: hc.INST[k] for k in "lut harp glk chm vln vla vc cb vcs cbs vas vns vno cbp vcp spc tbn horn tuba".split()}
bank = hc.Bank(INS + "/vsco")
OFF = dict([("B1", .04), ("B2", .27), ("B3", -.05), ("B4", -.1), ("C#2", .3), ("C#3", .55), ("C#4", -.04), ("D#2", .3), ("D#3", .12), ("D#4", .02), ("F#2", .2), ("F#3", -.07), ("F#4", -.08), ("G#2", .24), ("G#3", -.04), ("G#4", -.02)])
bank.notes["lut"] = [(m + OFF.get(os.path.basename(p).split("_")[0], 0), v, p) for m, v, p in bank.notes["lut"]]   # the Dan Tranh's strings are up to .6 of a semitone off their names (measured in oiwa/sound/score.py)
VI = hc.V2 + "Idiophones/Struck Idiophones/"; BOWC, BOWI = VI + "Suspended Cymbal 1/susCymb1_bow_%d.wav", VI + "Brake Drum/BrakeDrum%d_Bowed_rr%d_Mid.wav"

seed = [57]
def rnd(): seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
N = int(round(END * SR)); STEMS = {k: np.zeros((N, 2)) for k in ("orch", "drum", "pluck", "tune")}; ROWS = []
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
VC = []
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
def solo(name, a, notes, db, pick=None, pres=.4, damp=XF, porta=.16, bend=0., dip=.35, stop=None, att=.09):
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
IR = np.random.RandomState(7).randn(int(.7 * SR), 2) * np.exp(-np.arange(int(.7 * SR)) / SR * 9)[:, None]; IR = sosfiltfilt(butter(1, [500, 6000], "band", fs=SR, output="sos"), IR, axis=0); IR /= np.sqrt((IR ** 2).sum(0))
def grid(a, z, beat): n = max(1, round((z - a) / beat)); return [a + (z - a) * i / n for i in range(n)], (z - a) / n
def pizz(name, ts, notes, db, dur=.9, p=0., body=.0, inst="cbp", q="v3", stop=None):
    for k, t in enumerate(ts): PL(t, notes[k % len(notes)], db + (1.5 if k % 2 == 0 else -1), dur, inst, p, body, stop, q)
    if len(ts): ROWS.append((name, ts[0], ts[-1], db))
# ---- the hidden three notes, on a child's glockenspiel
def motif(name, ts, db, notes=("A5", "C6", "D6"), dur=1.6, stop=None, p=.12):
    for t, n in zip(ts, notes): PL(t, n, db, dur, "glk", p, 0., stop, "medium")
    ROWS.append((name, ts[0], ts[-1], db))
def game(name, a, z, db, prog, beat=.30, answer=True):
    """the game: plucked basses skip, cellos answer off the beat; it hops like a child"""
    ts, q = grid(a + .02, z, beat)
    for i, t in enumerate(ts):
        c = prog[min(len(prog) - 1, int((t - a) / (z - a) * len(prog)))]; k = i % 3
        if k == 0: PL(t, c[0], db, .8, "cbp", -.05, 0., None, "v3")
        elif answer: PL(t + (.03 if k == 2 else 0), c[1 + (i // 2) % 2], db - 4, .6, "vcp", .25 if k == 1 else -.25, 0., None, "v2")
    ROWS.append((name, a, z, db))
Dm, Bb, Gm, A7 = ("D2", "A3", "F3"), ("A#1", "F3", "D3"), ("G2", "D3", "A#3"), ("A1", "E3", "C#4")

# ==== 1: second 0.00 full: low strings bite once, then the game skips; A, C, D hidden on the glockenspiel, just after her question
s = Seg("1 low strings, frame 0", 0, -17, S(2) + XF, damp=XF, pres=1.8); L = S(2)
for i, n, g, p in (("vcs", "D2", .75, -.2), ("cbs", "D2", .6, .15), ("vcs", "A2", .5, .3), ("vas", "F3", .4, -.3)): s.note(i, n, 0, L + XF, g=g, swell=(1.3, .5), att=.004, rel=.25, loud=True, pan=p)
s.drum(hc.BD % "mp_1", 0, .45, dur=1.2, fade=.4); s.end()
game("1-2 the game skips", 0.02, S(3), -21, (Dm, Bb, Dm, A7))
q1 = VE("L01") + .02; motif("1 the hidden three", [q1, q1 + .2, q1 + .4], -20)
thin("1-2 thin string", .6, S(3), "A5", -34, att=.5)
# ==== 3: stone: one blow, the skipping stops dead; low strings grind up a half step with the grey; the fly: nothing resolves
b0, b1 = Q["stone3"]
s = Seg("3 stone", b0 - .02, -15, S(4) + .1, damp=.25, pres=1.6)
s.drum(hc.BD % "ff_1", b0, .7, dur=1.6, fade=.5); s.drum(hc.TIMP % (2, "v3"), b0, .5, dur=1.4, fade=.4)
for i, n, g, p in (("vc", "D2", .8, -.2), ("cb", "D2", .7, .1), ("vla", "D#3", .4, .3)): s.note(i, n, b0, b1 - b0 + .2, g=g, swell=(.7, 1.2), att=.01, rel=.1, loud=True, pan=p, glide=.6)
for i, n, g, p in (("vcs", "D2", .6, -.2), ("cbs", "D2", .55, .1), ("vas", "D#3", .3, .3), ("vas", "A3", .25, -.3)): s.note(i, n, b1, S(4) - b1 + .1, g=g, swell=(1.2, .5), att=.02, rel=.3, pan=p)
s.end(); thin("3 thin string over the stone", b1, S(4, .1), "D#6", -33, bend=-.4)
# ==== 4, 5: the game again, one voice poorer; a hop is a note
game("4-5 the game again, thinner", S(4, .05), S(5) + .35, -23, (Dm, Gm, Bb), answer=True)   # it breaks off when Aiko starts to cry
for k, t in enumerate(Q["hop4"]): PL(t, ("A5", "C6")[k], -23, 1., "glk", .1, 0., None, "medium")
PL(Q["tap4"], "D6", -21, 1.4, "glk", 0., 0., None, "medium")
chords("4-5 cellos under it", S(4), S(6), -29, [(1, LO("D2", "A2")), (1, LO("A#1", "F2")), (1, LO("A1", "E2"))], pres=1.2)
# ==== 6: she runs: strings scurry, the door cuts them off; then low, and two notes where the palms land
t0, sl = S(6), Q["slam6"]
s = Seg("6 scurry", t0 - .02, -21, sl, damp=.02, pres=1.)   # low and in half steps, a heartbeat that runs: a broken chord up here sounded like a jazz band
for k, t in enumerate(grid(t0, sl, .12)[0]): s.note("spc", ("D2", "D2", "D#2", "D2", "D2", "C#2")[k % 6], t, .2, g=.6, loud=True, pan=(-.3, .3)[k % 2])
s.end(); s = Seg("6 the door", sl - .01, -18, sl + 1.6, damp=.5, stem="drum"); s.drum(hc.BD % "ff_1", sl, .7, dur=1.3, fade=.5); s.end()
chords("6 the wall", sl + .1, S(7), -24, [(1, LO("D2", "A2") + CB("D2")), (1.2, LO("D#2", "A#2") + CB("D#2") + MD("G3")), (1, LO("D2", "A2") + CB("D2") + MD("F3"))], pres=1.3)
thin("6 thin string", sl + .4, S(7), "A5", -33, bend=.5)
for k, t in enumerate(Q["palms6"]): PL(t, ("A5", "C6")[k], -25, 1.8, "glk", .2, 0., None, "medium")
# ==== 7 to 12: LOW STRINGS, slow, they breathe; a small step always a half tone from home
walk7 = [(1, LO("D2", "A2") + CB("D2")), (1, LO("A#1", "F2") + CB("A#1") + MD("D3")), (1, LO("G2", "D3") + CB("G1") + MD("A#3")), (1, LO("A1", "E2") + CB("A1") + MD("C#3"))]
chords("7 low strings turn to us", S(7), S(8), -23, [(1, LO("D2", "A2") + CB("D2")), (1.1, LO("C#2", "G#2") + CB("C#2") + MD("E3"))], pres=1.4)
s = Seg("7 her back at the sink", Q["back7"] - .02, -21, Q["back7"] + 1.2, damp=.4, stem="drum"); s.drum(hc.BD % "mp_1", Q["back7"], .7, dur=1.1, fade=.4); s.end()
chords("8 she steps forward", S(8), F8 if (F8 := FR(8, "B")) else 0, -23, [(1, LO("D2", "A2") + CB("D2") + MD("F3")), (1, LO("F2", "C3") + CB("F2") + MD("A3"))], pres=1.2)
chords("8 nobody goes home", FR(8, "B"), S(9), -22, [(1, LO("A#1", "F2") + CB("A#1") + MD("D3")), (1, LO("G2", "D3") + CB("G1") + MD("A#3")), (1.3, LO("A1", "E2") + CB("A1") + MD("C#3", "G3"))], pres=1.3)
kd, kz = Q["key8"]; motif("8 the key swings", [kd + (kz - kd) * f for f in (.12, .5, .88)], -27, ("A5", "C6", "A5"))
# 9: the clock runs in the plucked cellos; at the idea a light goes on: F
a, z, id9 = S(9), S(10), Q["idea9"]
chords("9 the clock", a, z, -25, [(id9 - a, LO("D2", "A2") + CB("D2") + MD("F3")), (z - id9, LO("F2", "C3") + CB("F1") + MD("A3", "C4"))], pres=1.1)
ts, _ = grid(a + .05, z, .5)
for i, t in enumerate(ts): PL(t, "D3" if t < id9 else "F3", -25 if i % 2 else -23, .45, "vcp", -.1 if i % 2 else .1, 0., None, "v2")
thin("9 thin string, the idea", id9 - .1, z + .1, "C6", -31, att=.4)
motif("9 what five o'clock means: the first three notes of the tune", Q["home9"], -21, dur=1.8)
chords("10 quiet the longest", S(10), S(11), -24, [(1, LO("A#1", "F2") + CB("A#1") + MD("D3")), (1, LO("G2", "D3") + CB("G1") + MD("A#3")), (1, LO("A1", "E2") + CB("A1") + MD("C#3"))], pres=1.2)
f10 = Q["finger10"]; motif("10 a finger on her lips", [f10, f10 + .32, f10 + .64], -26)
# 11: she is delighted; then the war behind her: tremolo far away, a drum like something falling very far off; it thins to one viola at "forgot me"
w0, w1 = Q["war11"]
game("11 she claps", S(11, .05), w0, -25, (Dm, Bb))
chords("11 low strings", S(11), w0, -26, [(1, LO("D2", "A2") + CB("D2"))], pres=1.2)
s = Seg("11 the war", w0 - .1, -21, w1 + .5, damp=.5, pres=1.2)
W = w1 - w0
for i, n, g, p, a_ in (("vc", "D2", .7, -.2, 0), ("cb", "D2", .7, .1, 0), ("vla", "G#3", .35, .3, .25), ("vln", "D5", .2, -.3, .5)): s.note(i, n, w0 - .1 + a_ * W, W * (1 - a_) + .5, g=g, swell=(.35, 1.2), att=.4, rel=.4, loud=g > .5, pan=p, glide=-.5 if i == "vla" else 0)
s.end(); s = Seg("11 far blows", w0, -22, w1 + .8, damp=.5, stem="drum")
for k, u in enumerate((.12, .34, .5, .71, .86)): s.drum(hc.GIANT % "ff_1" if k % 2 else hc.BD % "f_1", w0 + u * W, .4 + .08 * k, dur=1.4, rate=.8, fade=.6, pan=(-.4, .3, -.2, .4, 0)[k])
s.end()
chords("11 forgot me", w1, S(12), -27, [(1, LO("D2") + MD("A3")), (1, LO("D2") + MD("F3"))], pres=1.)
f11 = VE("L12") - .02; motif("11 a child's three notes", [f11, f11 + .24, f11 + .48], -27, stop=S(12, .5))
chords("12 first one to speak stays", S(12), S(13), -22, [(1, LO("D2", "A2") + CB("D2") + MD("F3")), (1.2, LO("D#2", "A#2") + CB("D#2") + MD("G3")), (1, LO("D2", "A2") + CB("D2"))], pres=1.4)
s = Seg("12 the bow follows the zip", Q["zip12"][0] - .05, -24, S(13) + .1, damp=.3, pres=.6); s.note("vns", "D5", Q["zip12"][0] - .05, S(13) - Q["zip12"][0] + .1, g=.5, swell=(.5, 1.2), att=.1, rel=.2, glide=7); s.end()
# ==== 13 to 17: ONE held note, a solo violin on a high A, a new bow every few seconds, always there; under it, now and then, one bow of the bass
thin("13-16 THE HELD NOTE", S(13) - .15, S(17), "A5", -31, att=.4, step=3.1)
thin("17 THE HELD NOTE, higher and higher", S(17) - .1, Q["jump18"], "A5", -27, att=.15, step=2.2, bend=1., damp=.03)
def deep(name, t, n, L, db, up=None): s = Seg(name, t, db, t + L, damp=.6, pres=1.6); s.note("cbs", n, t, L, g=.6, swell=(.4, 1.), att=.5, rel=.6, pan=.05); s.note("vcs", up or midi(n) + 12, t + .1, L - .1, g=.45, swell=(.4, 1.), att=.6, rel=.6, pan=-.15); s.end()
deep("13 a bow", S(13) + .1, "D2", 2.6, -31); deep("13 a bow, lower", FR(13, "C") - .4, "C#2", 2., -30)
deep("14 forehead", S(14) + .1, "D2", 2.2, -29); deep("14 no heart", FR(14, "B"), "A#1", E(14) - FR(14, "B"), -27)
deep("15 Aiko calls", S(15) + .2, "G1", 2.6, -28); deep("15 the smile", Q["smile15"] - .3, "G#1", E(15) - Q["smile15"] + .4, -25)
p16 = Q["palm16"]; chords("16 palm on palm", S(16) + .2, FR(16, "B"), -28, [(1, LO("D2", "A2")), (1, LO("A#1", "F2") + MD("D3"))], pres=1.1)
chords("16 her lips", FR(16, "B"), FR(16, "C"), -25, [(1, LO("G2", "D3") + CB("G1") + MD("A#3")), (1, LO("G#2", "D3") + CB("G#1") + MD("B3"))], pres=1.2)
chords("16 she couldn't say yes", FR(16, "C"), S(17), -24, [(1, LO("A1", "E2") + CB("A1") + MD("C#3", "G3")), (1.3, LO("A1", "E2") + CB("A1") + MD("A#2", "G3"))], pres=1.2)
a, z = S(17), Q["jump18"]
s = Seg("17 up the wall", a - .1, -20, z, damp=.015, pres=1.3)
for k, (i, n, g, p, u) in enumerate((("cbs", "A1", .6, .1, 0), ("vc", "A1", .6, -.2, .15), ("vla", "A#2", .45, .3, .4), ("vla", "E3", .4, -.3, .58), ("vln", "A#4", .3, .35, .75))): s.note(i, n, a - .1 + u * (z - a), (z - a) * (1 - u) + .1, g=g, swell=(.12, 1.5), att=.6, rel=.01, loud=k > 0, pan=p, glide=1. if k > 1 else 0)
s.end(); thin("18 a thread of it stays", z - .05, Q["tune"] + 1.6, "D6", -33, att=.02, damp=.6)
for t, n in zip(Q["walk17"], ("A2", "A#2", "B2")): PL(t, n, -22, 1., "cbp", .1, 0., None, "v3")

# ==== 18: THE TUNE. (note, beats) in 3/4, one bar per chord
BEAT = .40
TUNE = [("A5", 1), ("C6", 1), ("D6", 1), ("F6", 2), ("D6", 1), ("C6", 2), ("A5", 1), ("G5", 3), ("A5", 1), ("C6", 1), ("D6", 1), ("G6", 2), ("F6", 1), ("D6", 2), ("C6", 1), ("A5", 3),
        ("F6", 2), ("G6", 1), ("A6", 2), ("F6", 1), ("D6", 2), ("F6", 1), ("C6", 3), ("D6", 2), ("F6", 1), ("C6", 2), ("A5", 1), ("G5", 2), ("A5", 1), ("C6", 3)]
BARS = [("F2", "C3", "A3", "C4"), ("A#1", "F2", "D3", "A#3"), ("F2", "C3", "A3", "C4"), ("C2", "G2", "E3", "C4"), ("F2", "C3", "A3", "C4"), ("G1", "D2", "A#2", "G3"), ("A#1", "F2", "D3", "A#3"), ("A1", "F2", "C3", "A3"),
        ("A#1", "F2", "D3", "A#3"), ("F2", "C3", "A3", "C4"), ("D2", "A2", "F3", "A3"), ("C2", "G2", "E3", "G3"), ("A#1", "F2", "D3", "A#3"), ("F2", "C3", "A3", "C4"), ("G1", "D2", "A#2", "G3"), ("C2", "G2", "E3", "A#3")]
TT, CUT = Q["tune"], Q["cut25"]; bar = lambda t: BARS[int(max(0, t - TT) / (3 * BEAT) + 1e-6) % len(BARS)]; barat = lambda k: TT + 3 * BEAT * k
y = np.zeros(int((CUT - TT + 3) * SR)); t, k, NT = 0., 0, []
while TT + t < CUT - .02:
    n, d = TUNE[k % len(TUNE)]; NT.append((n, round(TT + t, 3)))
    for ins, g, dur in (("chm", 1., 2.4), ("glk", .38, 1.6)):
        x = pluck(n, dur, ins, "medium" if ins == "glk" else "x").mean(1); i = int(t * SR); m = min(len(x), len(y) - i); y[i:i + m] += g * x[:m] / (np.abs(x).max() + 1e-9)
    t += d * BEAT; k += 1
y[int((CUT - TT) * SR):] = 0.                                                                     # the town switches it off in the middle of a note; the echoes from the other roofs still say it
def horn(x, lo, hi, drive): b = sosfiltfilt(butter(3, [lo, hi], "band", fs=SR, output="sos"), x); b = np.tanh(drive * b / (np.abs(b).max() + 1e-9)) / np.tanh(drive); return sosfiltfilt(butter(1, [900, 1900], "band", fs=SR, output="sos"), b) * .9 + b   # a tin horn on a pole
nn = int(1.8 * SR); air = np.random.RandomState(9).randn(nn, 2) * np.exp(-np.arange(nn) / SR * 3.2)[:, None]; air = sosfiltfilt(butter(1, [500, 3000], "band", fs=SR, output="sos"), air, axis=0); air /= np.sqrt((air ** 2).sum(0))
T_ = np.zeros((len(y) + SR, 2))
for late, lo, hi, dr, g, p, cents in ((0, 480, 3600, 2.2, 1., -.1, 0), (.31, 600, 2600, 2.6, .42, .6, -7), (.68, 650, 2100, 2.6, .30, -.7, 6), (1.12, 700, 1700, 2., .20, .35, -4), (1.55, 700, 1500, 2., .13, -.4, 3)):   # five roofs, each a little later, duller, a hair out of tune
    v = 2 ** (cents / 1200); x = np.interp(np.arange(len(y)) * v, np.arange(len(y)), y); h = horn(x, lo, hi, dr); i = int(late * SR); m = min(len(h), len(T_) - i); T_[i:i + m] += g * h[:m, None] * [min(1, 1 - p), min(1, 1 + p)]
T_ = T_ + .3 * np.stack([fftconvolve(T_[:, c], air[:, c])[:len(T_)] for c in (0, 1)], 1); T_ = lvl(T_, 0)
# how near it is: 18 grows from far, 19 wide, 20/21 through the window, 22/23 thin and far, 24 wide again, 25 near
KEY = [(TT, -24), (FR(18, "C"), -19), (S(19), -17), (S(20) - .05, -17), (S(20) + .05, -20), (S(22) - .4, -20), (FR(22, "B"), -28), (S(24) - .4, -27), (S(24) + .1, -19), (S(25) - .1, -18), (S(25) + .1, -20), (CUT, -18), (END + 2, -18)]
g = np.interp(TT + np.arange(len(T_)) / SR, [a for a, _ in KEY], [b for _, b in KEY]); lay("tune", TT, T_ * 10 ** (g / 20)[:, None]); ROWS.append(("18-25 THE TUNE", TT, CUT, -18))
def under(name, a, z, db, voices, pres=.8, step=1.7, damp=XF):
    """strings that follow the tune's own bars from a to z; voices(chord) -> parts"""
    s = Seg(name, a - .02, db, z + XF, damp=damp, pres=pres); k = int((a - TT) / (3 * BEAT))
    while barat(k) < z:
        u, v = max(a, barat(k)), min(z + XF, barat(k + 1) + .14)
        if v - u > .2:
            for j, (i, n, g_, p) in enumerate(voices(BARS[k % 16])): s.note(i, n, u - .02, v - u, g=g_, swell=(.75, 1.1) if (k + j) % 2 else (1.1, .75), att=.09, rel=.16, loud=g_ > .52, pan=p)
        k += 1
    s.end()
V4 = lambda c: LO(c[0], c[1]) + CB(c[0], .35) + MD(c[2], c[3])
under("18 the strings hear it", FR(18, "C") - .2, S(19), -30, lambda c: MD(c[2], c[3]))
under("19 all over Japan", S(19), S(20), -22, lambda c: V4(c) + HI(midi(c[3]) + 12))
under("20 everybody goes home", S(20), S(21), -20, lambda c: V4(c) + HI(midi(c[3]) + 12, midi(c[2]) + 12), pres=1.)
# 21: running: eighths in the strings, bar by bar with the tune; they stop at her open hand
a, z = S(21), FR(21, "C"); s = Seg("21 run", a - .02, -18, z + .15, damp=.12, pres=.9)
kk = int(np.ceil((a - TT) / (BEAT / 2)))
while TT + kk * BEAT / 2 < z:
    t = TT + kk * BEAT / 2; c = bar(t); s.note("spc", c[(0, 2, 3, 2)[kk % 4]], t, .22, g=.7 if kk % 2 == 0 else .5, loud=True, pan=(-.3, .3)[kk % 2]); s.drum(hc.BD % "mp_1", t, .25, dur=.4, fade=.2) if kk % 6 == 0 else None; kk += 1
s.end(); under("21 strings over the running", a, z, -23, lambda c: LO(c[0]) + MD(c[2], c[3]) + HI(midi(c[3]) + 12))
under("21 her open hand", z - .1, S(22), -28, lambda c: LO(c[0]) + MD(c[3]))
# 22, 23: nearly alone: one viola line; when she lifts her foot the cellos take the three notes, slowly: A, C, D, and wait
chords("22 at the threshold", S(22) - .05, S(23), -28, [(1, LO("D2", "A2")), (1, LO("A#1", "F2") + MD("D3"))], pres=1.)
thin("22 thin string", S(22), S(23), "A5", -33, att=.5)
a, l, o, z = S(23), Q["lift23"], Q["over23"], S(24)
chords("23 eighty years", a - .05, l, -26, [(1, LO("G2", "D3") + MD("A#3")), (1, LO("A#1", "F2") + MD("D3"))], pres=1.)
s = Seg("23 the three notes, slowly", l - .1, -23, z + XF, damp=XF, pres=1.1); m1, m2 = l + (o - l) * .5, o
for n, t, e in (("A3", l - .1, m1), ("C4", m1, m2), ("D4", m2, z + XF)): s.note("vcs", n, t, e - t + .12, g=.6, swell=(.7, 1.1), att=.12, rel=.2, loud=True, pan=-.1); s.note("vas", midi(n) + 12, t + .02, e - t + .1, g=.22, swell=(.7, 1.), att=.15, rel=.2, pan=.3)
s.note("vcs", "D2", l - .1, z - l + .4, g=.45, swell=(.6, 1.), att=.3, rel=.3, pan=.2); s.note("cbs", "A#1", o, z - o + XF, g=.45, swell=(.7, 1.), att=.2, rel=.3); s.end()
# ==== 24: under the tune the strings climb, bar by bar; the count: A, C, D and, for the fourth, F
a, c1, z = S(24), Q["count24"], S(25)
under("24 the road", a, z, -21, lambda c: V4(c), pres=1.)
TOP = ("A4", "C5", "D5", "F5", "G5", "A5", "A#5"); n_ = max(3, min(7, round((z - a) / .95))); st_ = (z - a) / n_
s = Seg("24 the violins climb", a, -23, z + .2, damp=.2, pres=.4)
for k in range(n_): s.note("vns", TOP[k], a + k * st_, st_ + .15, g=.35 + .05 * k, swell=(.8, 1.1), att=.08, rel=.15, loud=True, pan=-.2)
s.end()
for t, n in zip(c1, ("A5", "C6", "D6", "F6")): PL(t, n, -15 if n == "F6" else -18, 2.2, "glk", 0., 0., None, "loud" if n == "F6" else "medium"); PL(t, midi(n) - 24, -21, 1.4, "harp", -.1, .3)
s = Seg("24 the fourth", c1[3] - .02, -19, c1[3] + 2.2, damp=.6); s.drum(hc.BD % "f_1", c1[3], .7, dur=1.8, fade=.6); s.note("cbs", "D2", c1[3], 2., g=.8, swell=(1.2, .3), att=.01, rel=.4, loud=True); s.note("vcs", "D2", c1[3], 2., g=.7, swell=(1.2, .3), att=.01, rel=.4, loud=True); s.end()
# ==== 25: the tune goes on, friendly; under it the low strings of 7 are back, then the cluster creeps in with her fingers; at cut25 everything but the last roof stops
a, g0, ln, z = S(25), Q["grey25"], Q["lean25"], END
chords("25 low strings", a, CUT, -23, [(1, LO("D2", "A2") + CB("D2")), (1.2, LO("D2", "A#2") + CB("D2") + MD("F3")), (1.4, LO("C#2", "A2") + CB("A1") + MD("E3", "G3"))], pres=1.5, over=.02, damp=.02)
s = Seg("25 it closes round her wrist", ln, -21, CUT + .01, damp=.012, pres=1.)
for i, n, g_, p, u in (("vc", "D2", .7, -.2, 0), ("vla", "D#3", .4, .3, .3), ("vla", "A3", .35, -.3, .5), ("vln", "D#5", .25, .3, .65)): s.note(i, n, ln + u * (CUT - ln), (CUT - ln) * (1 - u) + .02, g=g_, swell=(.12, 1.4), att=.3, rel=.01, loud=True, pan=p)
s.end(); s = Seg("25 the last blow", CUT - .01, -17, END, damp=.05, stem="drum"); s.drum(hc.BD % "ff_1", CUT, .8, dur=2., fade=.6); s.end()
thin("25 what is left", CUT - .4, END, "D6", -32, att=.3, damp=.05)

SC = {}; TMP = f"{ROOT}/out/legend-hn/a1/stems"; os.makedirs(TMP, exist_ok=True)
for k, o in STEMS.items():
    g = float(min(1.0, .89 / (np.abs(o).max() + 1e-9))); SC[k] = round(g, 4); tmp = f"{TMP}/{k}.wav"; wavfile.write(tmp, SR, (o * g).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "4", f"{HERE}/{k}.ogg"], check=True)
json.dump({"end": END, "cues": Q, "scale": SC, "notes": NT, "segments": [[n, round(float(a), 3), round(float(b), 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in ROWS: print(f"{r[0]:38s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]:.1f} dB")
