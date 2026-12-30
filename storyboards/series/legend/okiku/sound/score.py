#!/usr/bin/env python3
# Okiku: THE SCORE, from notes. Recorded instruments only: no synth, no hum, no choir pad. (Pattern: ../../rozafa/sound/score.py)
#   low strings, high strings, solo violin, brass, drums: VSCO 2 CE (CC0) https://github.com/sgossner/VSCO-2-CE   (it has no solo cello: the cello section, soft)
#   the koto: nearest = a Dan Tranh (plucked zither); bowed cymbal, bowed brake drum (the bowed iron): VCSL (CC0) https://github.com/sgossner/VCSL
#   the toy piano: freesound 764711 (CC0), cut by cuts.py -> fx/toy.ogg
#   get them: git clone --depth 1 <address> out/instruments/{vsco,vcsl} (sparse: Strings, Brass, Percussion, "VSCO 1 Percussion" | Dan Tranh, "Idiophones/Struck Idiophones"); needs numpy, scipy
#   nice -n 19 python3 storyboards/series/legend/okiku/sound/score.py [out/instruments]
# -> sound/{orch,pluck,drum,tune}.ogg + score.json. EVERY position comes from timing.json; then run ../ok-mix.mjs.
import importlib.util, json, os, subprocess, sys, warnings
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt, hilbert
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
INS = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else ROOT + "/out/instruments"
hc.INST.update({
    "vas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vns": ("Strings/Violin Section/susVib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "vno": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)", "p", "f", 0), "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12), "vns_s": ("Strings/Violin Section/Spic", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "tuba": ("Brass/Tuba/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "tbn": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "horn": ("Brass/F Horn/sus", r"_sus_([A-G]#?\d)_(v\d)", "v1", "v2", 12)})
hc.PLUCK |= {"cbp", "vns_s"}
hc.INST = {k: hc.INST[k] for k in "lut vln vla vc vcs cbs vas vns vns_s vno cbp spc tbn horn tuba".split()}
bank = hc.Bank(INS + "/vsco")
OFF = dict([("B1", .04), ("B2", .27), ("B3", -.05), ("B4", -.1), ("C#2", .3), ("C#3", .55), ("C#4", -.04), ("D#2", .3), ("D#3", .12), ("D#4", .02), ("F#2", .2), ("F#3", -.07), ("F#4", -.08), ("G#2", .24), ("G#3", -.04), ("G#4", -.02)])
bank.notes["lut"] = [(m + OFF.get(os.path.basename(p).split("_")[0], 0), v, p) for m, v, p in bank.notes["lut"]]   # the Dan Tranh's strings are up to .6 of a semitone off their names (measured in oiwa/sound/score.py)
VI = hc.V2 + "Idiophones/Struck Idiophones/"; BOWC, BOWI = VI + "Suspended Cymbal 1/susCymb1_bow_%d.wav", VI + "Brake Drum/BrakeDrum%d_Bowed_rr%d_Mid.wav"

seed = [29]
def rnd(): seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
N = int(round(END * SR)); STEMS = {k: np.zeros((N, 2)) for k in ("orch", "pluck", "pulse", "tune")}; ROWS = []
def lay(stem, t0, x):
    o = STEMS[stem]; i = int(round(t0 * SR))
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), N - i)
    if n > 0: o[i:i + n] += x[:n]
def lvl(x, db): w = int(.4 * SR); m = np.pad(x.mean(1), w); return x * 10 ** (db / 20) / (np.sqrt(np.convolve(m * m, np.ones(w) / w, "same").max()) + 1e-12)
class Seg:
    """one passage: t0 on the board; stop = everything damped there; db = level of its loudest 400 ms; pres = more of the bow and wood (400-3200 Hz) so that low strings are heard on a phone"""
    def __init__(s, name, t0, db, stop, damp=.05, stem="orch", pres=0., dense=0.):
        s.name, s.t0, s.db, s.stop, s.damp, s.stem, s.pres, s.dense = name, t0, db, stop, damp, stem, pres, dense; s.c = hc.Cue(bank, max(.1, stop - t0))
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
        if not len(x): return
        k = min(len(x), int(s.damp * SR)); x[-k:] *= np.linspace(1, 0, k)[:, None] ** 2
        if s.pres: x = x + s.pres * sosfiltfilt(butter(1, [400, 3200], "band", fs=SR, output="sos"), x, axis=0)
        if s.dense: x = np.tanh(x * s.dense / np.abs(x).max()) / np.tanh(s.dense)
        lay(s.stem, s.t0, lvl(x, s.db)); ROWS.append((s.name, s.t0, s.stop, s.db))
def bows(s, inst, n, a, b, step=.9, g=.4, lo=.5, bend=0., g1=None, **k):
    """one pitch held from a to b, never a drone: a new bow every `step` s, each swells; bend = semitones over the whole length"""
    m = midi(n) if isinstance(n, str) else n; t = a
    while t < b - .08:
        d = min(step * (1 + .12 * rnd()), b - t); u, v = (t - a) / (b - a), (t + d - a) / (b - a)
        s.note(inst, m + bend * u, t, d + (.08 if t + d < b - .08 else 0), g=g + ((g1 or g) - g) * u, swell=(lo, 1.1), glide=bend * (v - u), **{"att": .1, "rel": .1, **k}); t += d

# ---- one voice or one string that SLIDES from note to note: the pitch is one unbroken curve, the recordings are changed under it (as near to a haegeum as the solo violin comes)
def slide(notes, pick, sec, porta=.16, dip=.35, att=.09, vib=0.):
    """notes: (midi, start, length) in s from the passage's beginning; pick(midi) -> rate, mono recording, its pitch, first s that may be used"""
    n_ = int(sec * SR); u = np.arange(n_) / SR; p = np.full(n_, float(notes[0][0])); out = np.zeros(n_)
    for (m0, *_), (m1, t1, _) in zip(notes, notes[1:]): p += (m1 - m0) * .5 * (1 - np.cos(np.pi * np.clip((u - t1 + .7 * porta) / porta, 0, 1)))
    if vib: p += vib * np.sin(2 * np.pi * np.cumsum(5.1 + .5 * np.sin(2 * np.pi * .7 * u)) / SR) * np.clip((u % 1.7) / .5, 0, 1)
    for k, (m, t, d) in enumerate(notes):
        gap = k + 1 < len(notes) and notes[k + 1][1] - (t + d) > .03; last = k + 1 == len(notes)                    # a gap = she breathes / the bow is lifted
        a = max(0, t - (.7 * porta if k and not (notes[k - 1][1] + notes[k - 1][2] < t - .03) else 0)); z = min(sec, t + d + (0 if gap or last else .02)); i0, i1 = int(a * SR), int(z * SR)
        if i1 - i0 < 200: continue
        r, x, k0, lo = pick(m); q = lo * r + np.cumsum(2 ** ((p[i0:i1] - k0) / 12) * r / SR); L, hi = len(x) - 2, len(x) - int(.12 * r); o = q > hi; w = max(1, hi - (lo + .15) * r); z_ = (q[o] - hi) % (2 * w); q[o] = np.where(z_ < w, hi - z_, hi - 2 * w + z_)
        i = np.clip(q.astype(int), 0, L); f = q - i; y = x[i] * (1 - f) + x[i + 1] * f; c = len(y); fi, fo = min(c // 2, int((att if not k or (notes[k - 1][1] + notes[k - 1][2] < t - .03) else .6 * porta) * SR)), min(c // 2, int((.12 if gap or last else .05) * SR))
        e = np.ones(c); e[:fi] *= np.sin(np.linspace(0, np.pi / 2, fi)); e[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo)); v = np.linspace(0, 1, c); out[i0:i1] += y * e * (1 - dip * (.5 + .5 * np.cos(2 * np.pi * np.clip(v, 0, 1))) * (1 if d > .25 else .4))
    return out
def pick_vno(q="p", inst="vno"):
    def f(m):
        z = [z for z in bank.notes[inst] if z[1] == q] or bank.notes[inst]; b = min(z, key=lambda z: abs(z[0] - m)); r, a = bank.load(b[2], True); return r, a.mean(1), b[0], .02
    return f
def st(x, late=.011, w=.18): d = int(late * SR); y = np.zeros_like(x); y[d:] = x[:-d]; return np.stack([x + w * y, x - w * y], 1)

# ---- the gayageum-like pluck: a Dan Tranh string (and a double bass pizz under it), the pitch a curve, so that the bend comes when the note already stands
def sample(inst, m, q):
    z = [z for z in bank.notes[inst] if z[1] == q] or bank.notes[inst]; k = min(z, key=lambda z: abs(z[0] - m)); r, a = bank.load(k[2], False); return r, a.mean(1)[int(.006 * r):], k[0]
def pluck(n, dur, bend=0., b0=.4, b1=1.0, body=0., q="ff"):
    N_ = int(dur * SR); u = np.arange(N_) / SR; c = bend * .5 * (1 - np.cos(np.pi * np.clip((u - b0) / max(.01, b1 - b0), 0, 1))); m = midi(n) if isinstance(n, str) else n; x = np.zeros(N_)
    for inst, mm, g, qq in (("lut", m, 1., q), ("lut", m - 12, .45, q), ("cbp", m - 24, body, "v3")):
        if not g: continue
        r, a, k0 = sample(inst, mm, qq); pos = np.cumsum(2 ** ((mm + c - k0) / 12) * r / SR); L = len(a) - 2; ok = pos < L; i = np.minimum(pos.astype(int), L); f = pos - i; x += g * (a[i] * (1 - f) + a[i + 1] * f) * ok
    a, z = int(.0012 * SR), min(N_, int(min(.6, dur / 3) * SR)); x[:a] *= np.linspace(0, 1, a); x[-z:] *= np.linspace(1, 0, z) ** 2
    d = int(.012 * SR); y = np.zeros_like(x); y[d:] = x[:-d]; return np.stack([x + .12 * y, x + .2 * y], 1)
def front(x):                                                     # where a plucked string is heard to begin: its first steep rise
    y = sosfiltfilt(butter(2, 200, "high", fs=SR, output="sos"), x[:int(.12 * SR)].mean(1)); e = np.sqrt(np.convolve(y * y, np.ones(132) / 132, "full")[131:]); g = e[176:4000] - e[:3824]; k = int(np.argmax(g > .5 * g.max())); return (k + int(np.argmax(g[k:k + 176])) + 176) / SR
def KP(name, t, x, db, stem="pluck"): t -= front(x); lay(stem, t, lvl(x, db)); ROWS.append((name, t, t + len(x) / SR, db))
def thin(m, sec, dip=.12, q="p", porta=.1): return st(slide([(m, 0, sec)], pick_fid(q), sec, porta=porta, dip=dip, att=.05), .007, .08)

def thin(m, sec, dip=.12, q="p", porta=.1): return st(slide([(m, 0, sec)], pick_vno(q), sec, porta=porta, dip=dip, att=.08), .007, .08)
def hitone(name, t, end, db, low, brass, cluster, big=1.):
    """a blow that ends hard: big drum, low brass, low strings"""
    s = Seg(name, t - .012, db, end, damp=.03, stem="pulse", pres=1.2, dense=1.6); s.drum(hc.BD % "fff_1", t - .012, 1. * big, dur=1.4, fade=.2); s.drum(hc.GIANT % "ff_1", t - .012, .8 * big, dur=1.3, rate=.75, fade=.2); s.drum(hc.TIMP % (2, "v4"), t - .008, .55 * big, dur=1.4, fade=.2); L = end - t + .01
    for n in low: s.note("cbs", n, t - .012, L, g=.8, swell=(1.4, .5), att=.003, rel=.02, loud=True, pan=.1); s.note("spc", midi(n) + 12, t - .012, .5, g=.9, att=.001, loud=True)
    for k, n in enumerate(brass): s.note("tuba" if midi(n) < 38 else "tbn", n, t - .012, L, g=.75, swell=(1.5, .55), att=.004, rel=.02, loud=True, pan=(-.25, .2, .35)[k % 3])
    for k, n in enumerate(cluster): s.note("vla" if midi(n) > 50 else "vc", n, t - .012, L, g=.55, swell=(1.4, .5), att=.003, rel=.02, loud=True, pan=(-.4, .4, 0)[k % 3])
    s.end()

# ---- the toy piano: one recorded note (764711, CC0; sounds a hair under F#5), pitched to each note
def toy_sample():
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", HERE + "/fx/toy.ogg", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).astype(float)
TOY, TOY_M = toy_sample(), 77.9
def toy(n, sec=1.4):
    r = 2 ** ((n - TOY_M) / 12); pos = np.arange(int(sec * SR)) * r; pos = pos[pos < len(TOY) - 2]; i = pos.astype(int); x = TOY[i] * (1 - pos + i) + TOY[i + 1] * (pos - i)
    z = int(.3 * len(x)); x[-z:] *= np.linspace(1, 0, z) ** 2; d = int(.008 * SR); y = np.zeros_like(x); y[d:] = x[:-d]; return np.stack([x + .2 * y, x - .1 * y], 1)
# ---- OUR COUNTING TUNE: 8 notes in the Japanese in-scale (D E-flat G A B-flat); (midi, length in units). A missing note stays a HOLE in the rhythm.
TUNE = ((74, 1), (81, 1), (79, 1), (82, 2), (81, 1), (75, 1), (79, 1), (74, 2))
GONE = [6, 3, 5, 2, 7, 1, 4, 0]                    # the order in which the cuts take them
TUNES = []
def tune(name, t0, q, count=8, db=-21, stop=None, koto=True, warm=False, low=0):
    keep = set(range(8)) - set(GONE[:8 - count]); u = 0
    for k, (m, d) in enumerate(TUNE):
        t = t0 + u * q; u += d
        if k not in keep or (stop and t > stop - .05): continue
        L = min(1.5, stop - t) if stop else 1.5
        x = toy(m - low, 1.5)[:int(L * SR)]; z = min(len(x), int(.03 * SR)); x[-z:] *= np.linspace(1, 0, z)[:, None]
        lay("tune", t - .002, lvl(x, db + (1.5 if k in (0, 3) else 0)))
        if koto and k in (0, 3, 4, 7): y = pluck(m - 12, max(.3, min(.9, L)), q="mf"); f = front(y); y = y[:int(L * SR)]; lay("tune", t - f, lvl(y, db - 7))
        if warm and k in (0, 3, 6): y = pluck(m - 24, min(1.2, L), q="mf"); lay("tune", t - front(y), lvl(y, db - 8))
    TUNES.append((name, count, round(t0, 3))); ROWS.append((name, t0, t0 + 10 * q, db))

C = lambda n, k: FR(n, k)
def bed_(name, a, z, db, parts, stem="orch", pres=1.2, damp=.02, dense=0.):
    """parts: (inst, note, gain, start fraction, end fraction, swell, glide, pan)"""
    s = Seg(name, a, db, z, damp=damp, stem=stem, pres=pres, dense=dense); d = z - a
    for inst, n, g, u, v, sw, gl, p in parts: s.note(inst, n, a + u * d, (v - u) * d, g=g, swell=sw, glide=gl, att=.04, rel=min(.2, .2 * d), loud=True, pan=p)
    s.end()

# ==== 1: second 0.00 LOUD: one low bowed string swell with bowed metal; the tune (all 8 notes) from 0.3
z = S(2); s = Seg("1 low swell, bowed metal", 0, -13, z + .2, damp=.25, pres=2.2)
s.note("vcs", "D2", 0, z + .2, g=.75, swell=(1.1, .7), att=.004, rel=.3, loud=True, pan=-.2, glide=.4); s.note("cbs", "D#2", 0, z + .2, g=.65, swell=(1., .7), att=.004, rel=.3, loud=True, pan=.15); s.note("vc", "A2", .5, z - .4, g=.35, swell=(.2, 1.3), att=.2, rel=.3, loud=True, pan=.35)
s.drum(BOWI % (2, 1), 0, .5, dur=1.6, rate=.72, swell=(1.2, .35), fade=.5, pan=.3); s.drum(BOWC % 13, 0, .2, dur=z, rate=.62, swell=(1., .6), fade=.3, pan=-.4); s.drum(hc.BD % "mp_1", 0, .5, dur=1.2, fade=.4); s.end()
tune("1 tune, all 8", .3, min(.26, (S(2) + .35 - .3) / 10), 8, -20)
# ==== 2: one high string.  3: strings down
a, z = S(2), S(3); s = Seg("2 one high string", a, -30, z, damp=.05, pres=.2); s.add(a, thin(86, z - a), 1.); s.end()
bed_("3 strings down", S(3), S(4), -28, (("vas", "D4", .45, 0, 1, (.8, .5), -3, -.3), ("vcs", "G3", .5, 0, 1, (.5, .9), -3, .2), ("vcs", "D3", .4, .5, 1, (.3, 1), -2, 0)), pres=.9)
# ==== 4: on the red sandals one single low pluck: sad, not scary
y = lay_h = None; y = pluck("D3", 1.8, body=1.0, q="mf"); KP("4 one low pluck", C(4, "C") + .15, y, -20)
# ==== 5: warm strings that turn sour exactly at 0.6 of the shot (the doll's wide eye).  The tune after snip5: 7 notes
a, z = S(5, .05), S(6); w = a + .6 * (z - a); u = (w - a) / (z - a)
bed_("5 warm, then sour", a, z, -24, (("vcs", "G2", .5, 0, 1, (.6, 1.1), 0, -.2), ("vas", "A#3", .4, 0, u, (.6, 1), 0, .25), ("vas", "D4", .35, 0, u, (.6, 1), 0, -.3), ("vas", "A#3", .45, u, 1, (.9, 1.3), -.8, .25), ("vas", "D#4", .45, u, 1, (.8, 1.3), .6, -.3), ("vc", "G#2", .4, u, 1, (.5, 1.2), 0, .1)))
tune("5 tune, 7", Q["snip5"] + .3, min(.25, (S(6) - Q["snip5"] - .4) / 10), 7, -23)
# ==== 7: the strings climb a step with every cut; the tune loses a note after each
a = [S(7, .1)] + list(Q["snip7"]) + [S(8)]
for k, (t, v) in enumerate(zip(a, a[1:])):
    n = (50, 51, 55, 57)[k]
    bed_(f"7 step {k + 1}", t, v + .02, -27 + 1.6 * k, (("vcs", n - 12, .6, 0, 1, (.8, 1.2), 0, -.2), ("vas", n, .45, 0, 1, (.6, 1.2), 0, .25), ("vas", n + 7, .3, 0, 1, (.4, 1.2), 0, -.3)), damp=.01)
for k, t in enumerate(Q["snip7"]):
    v = Q["snip7"][k + 1] if k + 1 < len(Q["snip7"]) else S(8)
    tune(f"7 tune, {6 - k}", t + .1, min(.15, (v - t - .15) / 8), 6 - k, -26, stop=v - .03, koto=True, low=12)
# ==== 9: one low plucked note
KP("9 one low pluck", Q["point9"] + .019, pluck("G2", 1.5, body=1.1, q="mf"), -21)
# ==== 10: a high bowed harmonic
a, z = Q["twitch10"], S(11); s = Seg("10 high harmonic", a - .01, -30, z, damp=.15, pres=.1); s.add(a, thin(93, z - a), 1.); s.end()
# ==== 11: the tune, 3 notes; it stops with her breath
tune("11 tune, 3", S(11, .25), min(.3, (Q["stop11"] - S(11, .25)) / 10), 3, -23, stop=Q["stop11"])
# ==== 12 NO MUSIC.  13: the low drum once; no tune
a = Q["slide13"][0]; s = Seg("13 one low drum", a - .01, -15, S(14) - .05, stem="pulse", pres=1.); s.drum(hc.BD % "fff_1", a - .008, .9, dur=1.5, fade=.5); s.drum(hc.GIANT % "ff_1", a - .008, .5, dur=1.3, rate=.75, fade=.4); s.end()
# ==== 14: four porcelain clicks alone, then HIT ONE: low brass + low drum; the strings tighten; at D only one low cello
j = Q["jaw14"]; hitone("14 HIT ONE", j, j + 1.25, -8, ("C1", "D2"), ("D1", "D2", "G#2"), ("D#3",))
a, z = j + 1.1, C(14, "D"); bed_("14 tighter", a, z, -22, (("vc", "D2", .5, 0, 1, (.4, 1.2), 1, -.2), ("vla", "D4", .4, 0, 1, (.2, 1.3), 2, .3), ("vln", "D#5", .3, .2, 1, (.1, 1.3), 1.5, -.35)), pres=1.5, damp=.05)
bed_("14 D one low cello", C(14, "D"), S(15), -27, (("vcs", "D2", .6, 0, 1, (1., .8), 0, 0),), pres=1.6, damp=.1)
# ==== 15: the strings lift for a moment (relief)
bed_("15 relief", S(15, .05), S(16), -27, (("vcs", "D3", .5, 0, 1, (.4, 1), 0, -.2), ("vas", "A3", .45, 0, 1, (.4, 1.1), 2, .2), ("vas", "D4", .4, .15, 1, (.3, 1.1), 1, -.3)), pres=.7, damp=.25)
# ==== 16 NO MUSIC.  17: HIT TWO; B: slow cello over the wave, sad more than angry
t = Q["shoot17"]; hitone("17 HIT TWO", t, C(17, "B") + .1, -6, ("C1", "G1"), ("G1", "D2", "C1"), ("C#4", "D4", "G#3"), big=1.15)
a, z = C(17, "B"), S(18); q = (z - a) / 4
for k, n in enumerate(("A3", "A#3", "G3", "D3")): bed_(f"17 cello {k + 1}", a + k * q, a + (k + 1) * q + .1, -21, (("vcs", n, .7, 0, 1, (.7, 1.1 if k < 3 else .7), 0, -.1), ("cbs", "D2", .35, 0, 1, (.5, 1.), 0, .2)), damp=.15)
# ==== 18: fast strings, 150, and drum; it breaks off at the door
def fast(name, a, z, bpm, db, up=0, rise=0.):
    q = 60 / bpm / 2; s = Seg(name, a - .008, db, z, damp=.008, pres=1.3); t = a; k = 0
    while t < z - .06:
        u = (t - a) / (z - a); s.note("spc", midi(("D2", "D2", "D#2", "D2", "A2", "D2", "G2", "D#2")[k % 8]) + up + int(rise * u), t, .3, g=1. if k % 4 == 0 else .65, att=.001, loud=True, pan=-.15); s.note("vns_s", midi(("D4", "D#4")[k % 2]) + up + int(rise * u), t, .25, g=.3 + .4 * u, att=.001, loud=True, pan=.35); t += q; k += 1
    s.end(); s = Seg(name + ", drum", a - .01, db - 1, z, damp=.008, stem="pulse", pres=1.); t = a; k = 0
    while t < z - .06: s.drum(hc.BD % "f_1", t - .008, .8 if k % 2 == 0 else .4, dur=.45, fade=.2); t += 60 / bpm; k += 1
    s.end()
fast("18 strings 150", S(18, .02), Q["door19"] - .03, 150, -18)
# ==== 19: the door: the music breaks open for one beat (warm light); then steel
a = Q["door19"]; bed_("19 it breaks open", a - .022, min(a + 1.1, Q["knees19"]), -15, (("horn", "D3", .6, 0, 1, (1.3, .25), 0, -.3), ("horn", "A3", .5, 0, 1, (1.3, .25), 0, .3), ("vns", "F#4", .45, 0, 1, (1.2, .2), 0, -.4), ("vas", "D4", .45, 0, 1, (1.2, .2), 0, .4), ("vcs", "D2", .7, 0, 1, (1.2, .3), 0, 0)), damp=.3)
bed_("19 after the knees", Q["knees19"], S(20), -24, (("vc", "D2", .6, 0, 1, (.3, 1.3), 1, -.2), ("vc", "G#2", .4, 0, 1, (.2, 1.3), 1, .2)), pres=1.5, damp=.008)
# ==== 20: as high and fast as they go; all of it stops at the cut.  21: the big snip with a low drum and bowed iron; then nothing
a, z = S(20), Q["cut21"] - .012; bed_("20 high", a, z, -16, (("vln", "D5", .6, 0, 1, (.4, 1.4), 7, -.35), ("vln", "D#5", .5, 0, 1, (.3, 1.4), 8, .35), ("vla", "G#4", .5, 0, 1, (.4, 1.3), 6, 0), ("vc", "D2", .5, 0, 1, (.5, 1.3), 1, .1)), pres=.8, damp=.004)
fast("20 fastest", a, z, 200, -20, up=12, rise=5)
t = Q["cut21"]; s = Seg("21 drum and bowed iron", t - .012, -6, Q["silence"][0], damp=.02, stem="pulse", pres=1.4, dense=1.5)
s.drum(hc.BD % "fff_1", t - .012, 1., dur=.6, fade=.1); s.drum(hc.GIANT % "ff_1", t - .012, .8, dur=.6, rate=.7, fade=.1); s.drum(BOWI % (1, 2), t - .012, .5, dur=.4, rate=1.1, swell=(1.5, .3), fade=.05); s.end()
# B: strings like warm light.  22: golden strings + the complete tune at the pats.  No sting
a, z = Q["silence"][1], S(22); bed_("21 B warm light", a, z + .1, -27, (("vcs", "D3", .5, 0, 1, (.2, 1), 0, -.2), ("vas", "F#4", .35, 0, 1, (.15, 1.1), 0, .25), ("vas", "A3", .35, 0, 1, (.2, 1), 0, -.3)), pres=.6, damp=.15)
a, z = S(22), S(23); bed_("22 gold", a, z, -23, (("vcs", "D2", .55, 0, 1, (.8, 1.), 0, -.15), ("vcs", "A2", .45, 0, 1, (.8, 1), 0, .15), ("vas", "F#3", .4, 0, 1, (.7, 1.1), 0, -.3), ("vas", "D4", .4, .1, 1, (.6, 1.1), 0, .3), ("vns", "A4", .2, .25, 1, (.4, 1.1), 0, .1)), pres=.7, damp=.01)
tune("22 tune, complete again", Q["pat22"][0], (S(23) - Q["pat22"][0] - .1) / 9.6, 8, -20, stop=S(23), warm=True)
# ==== 23: one very low string that grows; at thumb23 one note of the toy piano
a, z = S(23, .02), S(24); bed_("23 very low, growing", a, z, -23, (("cbs", "D2", .8, 0, 1, (.12, 1.3), 0, 0), ("vcs", "D2", .3, .4, 1, (.1, 1.2), -.2, -.2)), pres=1.6, damp=.01)
x = toy(74); lay("tune", Q["thumb23"] - .002, lvl(x, -23)); ROWS.append(("23 one note", Q["thumb23"], Q["thumb23"] + 1.4, -23)); TUNES.append(("23 one note", 1, Q["thumb23"]))
# ==== 24: low pulse 130 and low strings until the knocking; 25: a low string holds under the knocks
def pulse(name, a, b, bpm, db):
    s = Seg(name, a - .01, db, b, damp=.01, stem="pulse", pres=1.5); t = a; q = 60 / bpm; k = 0
    while t < b - .1: s.drum(hc.BD % "mp_1", t - .008, .8 if k % 2 == 0 else .5, dur=.6, fade=.25); s.note("cbp", "D2", t, q, g=.7, att=.001, rel=.2, loud=True); t += q; k += 1
    s.end()
a, z = S(24), Q["knock25"][0] - .12; pulse("24 pulse 130", a, z, 130, -18)
bed_("24 low strings", a, z, -23, (("vcs", "D2", .6, 0, 1, (.9, 1.1), 0, -.2), ("vc", "A2", .35, 0, 1, (.5, 1.2), 0, .2), ("vla", "D#3", .25, .4, 1, (.3, 1.2), 0, .3)), damp=.01)
bed_("25 held breath", Q["knock25"][0] - .1, S(26), -31, (("cbs", "D2", .6, 0, 1, (.5, 1.2), 0, 0), ("vas", "D#4", .2, .4, 1, (.1, 1.2), 0, .3)), damp=.2)
# ==== 26: she hums it with the swing: only the toy piano, light
tune("26 tune, light", S(26, .15), (S(27) - S(26, .15) - .25) / 10, 8, -26, stop=Q["stop27"] - .05, koto=False)
# ==== 27 to 29 A: NO MUSIC.  28: after "Three." half a second of nothing, then one very low bow, so soft that it is felt
a = VE("L29") + .56; s = Seg("28 felt, not heard", a, -36, S(29) + .1, damp=.1, pres=.6); s.note("cbs", "D2", a, S(29) + .1 - a, g=.6, swell=(.2, 1.1), att=.6, rel=.2); s.end()
# ==== 29: the cello alone (the nearest: a cello section played soft), warm and broken; when the steps run it is left behind
a, z = S(29, .05), S(30) - .1; L = z - a
for k, (n, u, v, db) in enumerate((("D3", 0, .16, -22), ("G3", .17, .29, -21), ("A3", .31, .48, -20), ("A#3", .49, .55, -21), ("A3", .58, .70, -23), ("G3", .74, .82, -27), ("D3", .87, 1.0, -31))):
    s = Seg(f"29 cello {k + 1}", a + u * L, db, a + v * L + .12, damp=.12, pres=1.3); s.note("vcs", n, a + u * L, (v - u) * L + .12, g=.7, swell=(.7, .9), att=.09, rel=.15, loud=False, pan=-.08); s.end()
# ==== 30: the bell and her hair (the mix).  31: the tune from the first note, under the last line; it breaks off after the 7th note
a, z = Q["mouth31"] + .35, Q["stop31"] - .35; tune("31 tune, again, broken off", a, (z - a) / 8, 8, -22, stop=a + 7 * (z - a) / 8 + (z - a) / 8, koto=True)

SC = {}; TMP = f"{ROOT}/out/legend-ok/a1"; os.makedirs(TMP, exist_ok=True)
for k, o in STEMS.items():
    g = float(min(1.0, .89 / (np.abs(o).max() + 1e-9))); SC[k if k != "pulse" else "drum"] = round(g, 4); tmp = f"{TMP}/{k}.wav"; wavfile.write(tmp, SR, (o * g).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "4", f"{HERE}/{k if k != 'pulse' else 'drum'}.ogg"], check=True)
json.dump({"end": END, "cues": Q, "scale": SC, "tune": TUNES, "segments": [[n, round(float(a), 3), round(float(b), 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in ROWS: print(f"{r[0]:34s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]:.1f} dB")
