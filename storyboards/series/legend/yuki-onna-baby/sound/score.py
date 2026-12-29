#!/usr/bin/env python3
# Yuki-onna "Hold my baby": THE SCORE, from notes. Recorded instruments only, all CC0: no synth, no hum drone, no choir pad.
#   flute, strings, brass, drums, cymbals: VSCO 2 CE (CC0) https://github.com/sgossner/VSCO-2-CE
#   koto-like pluck = Dan Tranh, bowed cymbal, bowed brake drum (the bowed metal): VCSL (CC0) https://github.com/sgossner/VCSL
#   get them: git clone --depth 1 <address> out/instruments/{vsco,vcsl} (a sparse checkout of the folders named in INST below will do); needs numpy, scipy
#   nice -n 19 python3 storyboards/series/legend/yuki-onna-baby/sound/score.py [out/instruments]
# -> sound/{orch,koto,pulse,solo}.ogg + score.json. EVERY position comes from timing.json; then run ../yk-mix.mjs.
# THE LULLABY (our own, 3/4, on E: E F A B C): A . B | C - - | B A F | E - - | A B A | F - - | E - - . It is Kenji's hum, on a low flute alone.
#   12: from hum12, 66 bpm, cut in the middle of a note at whip13 (bars 1-4 if the picture gives 10.9 s, else as far as it gets) | 20: the C alone | 25-26: slower, thin, trembling, the last E never comes (27 = the hole)
import importlib.util, json, os, subprocess, sys, warnings
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt
warnings.filterwarnings("ignore")
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END, BLACK = TJ["end"], TJ["black"]; Q = TJ["cues"]; LN = TJ["lines"]
S = lambda n, s=0.0: SH[n]["t0"] + s
def FR(n, k, s=0.0): return next(f[1] for f in SH[n]["framings"] if f[0] == k) + s
def W(i, word): l, w = LN[i]["words"], word.lower(); return next((v for v in l if v[0].lower().strip(".,!?") == w), l[-1])[1]
V0 = lambda i: LN[i]["voiced"][0][0]
INS = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else ROOT + "/out/instruments"
hc.INST.update({
    "flu": ("Woodwinds/Flute/susNV", r"_([A-G]#?\d)_(v1)_1", "v1", "v1", 12),
    "vas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vns": ("Strings/Violin Section/susVib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "vno": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)", "p", "f", 0), "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12),
    "tbn": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "horn": ("Brass/F Horn/sus", r"_sus_([A-G]#?\d)_(v\d)", "v1", "v2", 12)})
hc.PLUCK |= {"cbp"}
hc.INST = {k: hc.INST[k] for k in "lut flu vln vla vc cb vcs cbs vas vns vno cbp tbn horn".split()}
bank = hc.Bank(INS + "/vsco")
OFF = dict([("B1", .04), ("B2", .27), ("B3", -.05), ("B4", -.1), ("C#2", .3), ("C#3", .55), ("C#4", -.04), ("D#2", .3), ("D#3", .12), ("D#4", .02), ("F#2", .2), ("F#3", -.07), ("F#4", -.08), ("G#2", .24), ("G#3", -.04), ("G#4", -.02)])
bank.notes["lut"] = [(m + OFF.get(os.path.basename(p).split("_")[0], 0), v, p) for m, v, p in bank.notes["lut"]]   # the Dan Tranh's strings are up to .6 of a semitone off their names (measured in oiwa/sound/score.py)
VI = hc.V2 + "Idiophones/Struck Idiophones/"; BOWC, BOWI = VI + "Suspended Cymbal 1/susCymb1_bow_%d.wav", VI + "Brake Drum/BrakeDrum%d_Bowed_rr%d_Mid.wav"

seed = [17]
def rnd(): seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
N = int(round(END * SR)); STEMS = {k: np.zeros((N, 2)) for k in ("orch", "koto", "pulse", "solo")}; ROWS = []
def lay(stem, t0, x):
    o = STEMS[stem]; i = int(round(t0 * SR))
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), N - i)
    if n > 0: o[i:i + n] += x[:n]
def lvl(x, db): w = int(.4 * SR); m = np.pad(x.mean(1), w); return x * 10 ** (db / 20) / (np.sqrt(np.convolve(m * m, np.ones(w) / w, "same").max()) + 1e-12)
class Seg:
    """one passage: t0 on the board; stop = everything damped there; db = level of its loudest 400 ms; pres = more of the bow and wood (400-3200 Hz) so that low strings are heard on a phone"""
    def __init__(s, name, t0, db, stop, damp=.05, stem="orch", pres=0., dense=0., trem=0.):
        s.name, s.t0, s.db, s.stop, s.damp, s.stem, s.pres, s.dense, s.trem = name, t0, db, stop, damp, stem, pres, dense, trem; s.c = hc.Cue(bank, max(.1, stop - t0))
    def note(s, inst, n, t, dur, g=.5, **k):
        u = max(0, t - s.t0)
        if u < s.c.sec - .02 and dur > .02: s.c.note(inst, n, u, dur, g=g, **k)
    def drum(s, p, t, g=.8, **k):
        if t - s.t0 < s.c.sec - .02: s.c.drum(p, max(0, t - s.t0), g, **k)
    def end(s):
        x = s.c.done(True)[:int(max(0, s.stop - s.t0) * SR)]
        if not len(x): return
        k = min(len(x), int(s.damp * SR)); x[-k:] *= np.linspace(1, 0, k)[:, None] ** 2
        if s.pres: x = x + s.pres * sosfiltfilt(butter(1, [400, 3200], "band", fs=SR, output="sos"), x, axis=0)
        if s.dense: x = np.tanh(x * s.dense / np.abs(x).max()) / np.tanh(s.dense)
        if s.trem: u = np.arange(len(x)) / SR; x = x * (1 - s.trem * (.5 + .5 * np.sin(2 * np.pi * (5.3 * u + .12 * np.sin(2 * np.pi * .9 * u)))))[:, None]
        lay(s.stem, s.t0, lvl(x, s.db)); ROWS.append((s.name, s.t0, s.stop, s.db))
def bows(s, inst, n, a, b, step=.9, g=.4, lo=.5, bend=0., g1=None, **k):
    """one pitch held from a to b, never a drone: a new bow every `step` s, each swells; bend = semitones over the whole length"""
    m = midi(n) if isinstance(n, str) else n; t = a
    while t < b - .08:
        d = min(step * (1 + .12 * rnd()), b - t); u, v = (t - a) / (b - a), (t + d - a) / (b - a)
        s.note(inst, m + bend * u, t, d + (.08 if t + d < b - .08 else 0), g=g + ((g1 or g) - g) * u, swell=(lo, 1.1), glide=bend * (v - u), **{"att": .1, "rel": .1, **k}); t += d

# ---- the koto-like pluck: a Dan Tranh string (and a double bass pizz under it), the pitch a curve, so that the bend comes when the note already stands
def sample(inst, m, q):
    z = [z for z in bank.notes[inst] if z[1] == q] or bank.notes[inst]; k = min(z, key=lambda z: abs(z[0] - m)); r, a = bank.load(k[2], False); return r, a.mean(1)[int(.006 * r):], k[0]
def pluck(n, dur, bend=0., b0=.4, b1=1.0, body=0., q="ff"):
    N_ = int(dur * SR); u = np.arange(N_) / SR; c = bend * .5 * (1 - np.cos(np.pi * np.clip((u - b0) / max(.01, b1 - b0), 0, 1))); m = midi(n); x = np.zeros(N_)
    for inst, mm, g, qq in (("lut", m, 1., q), ("lut", m - 12, .45, q), ("cbp", m - 24, body, "v3")):
        if not g: continue
        r, a, k0 = sample(inst, mm, qq); pos = np.cumsum(2 ** ((mm + c - k0) / 12) * r / SR); L = len(a) - 2; ok = pos < L; i = np.minimum(pos.astype(int), L); f = pos - i; x += g * (a[i] * (1 - f) + a[i + 1] * f) * ok
    a, z = int(.0012 * SR), min(N_, int(min(.6, dur / 3) * SR)); x[:a] *= np.linspace(0, 1, a); x[-z:] *= np.linspace(1, 0, z) ** 2
    d = int(.012 * SR); y = np.zeros_like(x); y[d:] = x[:-d]; return np.stack([x + .12 * y, x + .2 * y], 1)
def KP(name, t, x, db, stem="koto"): lay(stem, t, lvl(x, db)); ROWS.append((name, t, t + len(x) / SR, db))

# ---- THE LULLABY
TUNE = [[("A4", 2), ("B4", 1)], [("C5", 3)], [("B4", 1), ("A4", 1), ("F4", 1)], [("E4", 3)], [("A4", 1), ("B4", 1), ("A4", 1)], [("F4", 3)], [("E4", 3)]]
HUM = []
def hum(name, t0, bpm, bars, stop, db, trem=0., damp=.02, flat=0.):
    q = 60 / bpm; s = Seg(name, t0 - .04, db, stop, damp=damp, stem="solo", trem=trem); t = t0
    for b in TUNE[:bars]:
        for n, d in b:
            if t < stop - .05: s.note("flu", midi(n) - flat, t - .03, d * q * 1.02 + .06, g=.6, swell=(.85, .8), att=.07, rel=.14, glide=-.12 if trem else 0.); HUM.append((round(t, 3), n))
            t += d * q
    s.end()

# ==== 1: second 0.0, loud: the pluck that bends; high bowed strings
OPEN = pluck("E4", 2.4, bend=-2.3, b0=.45, b1=1.15, body=.9); KP("1 THE PLUCK", 0, OPEN, -7)
z = S(2, .5); s = Seg("1 high bows", 0, -15, z, damp=.4); s.note("vln", "E6", 0, z, g=.6, swell=(1.2, .45), att=.004, rel=.2, loud=True, pan=.3); s.note("vln", "F6", 0, z, g=.45, swell=(1.1, .5), glide=-.4, att=.004, rel=.2, loud=True, pan=-.3); s.note("vno", "B5", 0, z, g=.4, swell=(1.1, .4), att=.01, rel=.2, loud=True); s.note("vc", "E2", 0, z, g=.6, swell=(1.2, .3), att=.004, rel=.3, loud=True); s.end()
# ==== 2: a small high string looks at something
a = Q["hand2"]; s = Seg("2 a small high string", a, -24, S(3), damp=.25); s.note("vno", "B6", a, .5, g=.4, swell=(.3, 1.1), att=.12, rel=.1); s.note("vno", "C7", a + .5, S(3) - a - .5, g=.4, swell=(1, .4), att=.05, rel=.3); s.end()
# ==== 3: one dull deep blow into snow: a soft-headed low drum, no click
a = Q["hit3"]; s = Seg("3 the blow", a - .012, -11, a + 1.3, damp=.5, stem="pulse"); s.drum(hc.BD % "f_1", a - .012, .9, dur=1.3); s.drum(hc.GIANT % "ff_1", a - .012, .35, dur=.8, rate=.7); s.end()
# ==== 4: low strings under the neck; at framing B a little warmth
a, z = Q["neck4"][0], S(5); b = FR(4, "B"); s = Seg("4 low strings", a - .05, -17, z, damp=.3, pres=1.6); bows(s, "cb", "E2", a, z, g=.6, loud=True); bows(s, "vc", "F2", a, b + 1.0, g=.4); s.end()
s = Seg("4 warm, the lantern", b + .3, -23, z, damp=.3, pres=.8); s.note("vcs", "E3", b + .3, z - b, g=.5, swell=(.3, 1), att=.5); s.note("vas", "B3", b + .6, z - b, g=.3, swell=(.3, 1), att=.6); s.end()
# ==== 5: the low pulse, 84; at the fist one violin note
def pulse(name, a, b, bpm, db, heavy=0., n="E2"):
    s = Seg(name, a - .01, db, b, damp=.03, stem="pulse", pres=1.2); t = a; q = 60 / bpm
    while t < b - .12:
        s.drum(hc.BD % ("f_1" if heavy > .5 else "mp_1"), t - .008, .6, dur=.9, fade=.3); s.drum(hc.GIANT % "ff_1", t - .008, .1 + .2 * heavy, dur=.5, rate=.8, fade=.2); s.note("cbp", n, t, min(q, .8), g=.6, att=.001, rel=.2, loud=heavy > .3)
        if t + .34 * q < b - .08: s.drum(hc.BD % "mp_1", t + .34 * q, .3 + .15 * heavy, dur=.6, fade=.2)
        t += q
    s.end()
pulse("5 pulse 84", Q["gust5"][1] + .3, Q["fist5"], 84, -17)
a = Q["gust5"][1] + .3; s = Seg("5 low under the pulse", a, -24, Q["fist5"], damp=.15, pres=1.6); bows(s, "vcs", "E2", a, Q["fist5"], g=.5); bows(s, "vas", "F3", a + 1, Q["fist5"], g=.25, lo=.2); s.end()
a, z = Q["fist5"], S(6, .35); s = Seg("5 one violin note", a, -21, z, damp=.35); s.note("vno", "B5", a, z - a, g=.5, swell=(.7, 1), att=.08); s.end()
# ==== 6: one low cello line, almost tender
a, z = S(6, .15), S(7); d = (z - a) / 5.2; s = Seg("6 cello line", a, -19, z, damp=.2, pres=1.2); t = a
for n, k in (("E3", 1.2), ("A3", 1.2), ("B3", .7), ("C4", 1.1), ("A3", 1.0)): s.note("vcs", n, t, k * d + .1, g=.55, swell=(.7, 1), att=.12, rel=.15); t += k * d
s.end()
# ==== 7: the pulse once more; it stops when the blade is out
pulse("7 pulse 84", S(7, .1), Q["draw7"], 84, -18)
a, z = S(7), Q["draw7"]; s = Seg("7 low bow", a, -24, z, damp=.04, pres=1.5); bows(s, "cbs", "E2", a, z, g=.5); s.end()
# ==== 8-9: the strings step down one tone with every sinking; the pulse slower, heavier; all of it dies at still9
steps = [S(8)] + Q["sink8"] + [Q["still9"]]
for k, n in enumerate(("B2", "A2", "G2", "F2")):
    a, z = steps[k], steps[k + 1]; s = Seg(f"8 low strings on {n}", a - .02, -19 + 1.7 * k, z + (.05 if k < 3 else 0), damp=.06 if k < 3 else .008, pres=1.8)
    bows(s, "cbs", n, a, z + .06, g=.6, loud=k > 1); bows(s, "vcs", n, a, z + .06, step=1.1, g=.45, loud=k > 1); k == 3 and bows(s, "vla", "C4", a, z, g=.15, lo=.2); s.end()
pulse("8 pulse 60, heavy", Q["sink8"][0] + 60 / 60, Q["still9"], 60, -15, heavy=1.)
for k, t in enumerate(Q["sink8"]):
    s = Seg(f"8 weight {k + 1}", t - .012, -15 + 3 * k, t + 1.6, damp=.6, stem="pulse"); s.drum(hc.BD % ("mp_1" if k == 0 else "f_1" if k == 1 else "fff_1"), t - .012, .9, dur=1.6)
    if k == 2: s.drum(hc.GIANT % "ff_1", t - .012, .7, dur=1.5, rate=.75); s.drum(hc.TIMP % (2, "v4"), t - .012, .4, dur=1.4, rate=.8)
    s.end()
t = Q["sink14"] + .06; t -= .025; s = Seg("14 weight 4, the heaviest", t - .012, -7, t + 1.8, damp=.7, stem="pulse"); s.drum(hc.BD % "fff_1", t - .012, .9, dur=1.8); s.drum(hc.GIANT % "ff_1", t - .012, .8, dur=1.7, rate=.7); s.drum(hc.TIMP % (2, "v4"), t - .012, .5, dur=1.6, rate=.75); s.end()
# ==== 9: the joke: one tiny plucked note (in the silence: the solo stem is not cut there)
KP("9 the tiny pluck", Q["grin9"], pluck("B5", .7, q="mf"), -24, stem="solo")
# ==== 10: something rises; then her ice face bursts: bowed metal screams, brass, big drum
hit_at = min(Q["break10"], V0("L10") - .006)                                    # just before her "No!"
a = Q["dim10"][0]; s = Seg("10 it comes back from below", a, -19, hit_at, damp=.004, pres=1.6); s.note("cb", "E2", a, hit_at - a, g=.7, swell=(.1, 1.3), att=.15); s.note("vc", "F2", a + .15, hit_at - a, g=.5, swell=(.1, 1.3), glide=1, att=.15); s.end()
a, z = hit_at, S(11); s = Seg("10 SHE BURSTS", a - .012, -2.5, z, damp=.5, dense=2.6)
s.drum(hc.GIANT % "ff_1", a - .012, 1.); s.drum(hc.BD % "fff_1", a - .012, 1.); s.drum(hc.TIMP % (2, "v4"), a - .012, .6)
s.drum(hc.CYM % "FX_scrape_1", a - .012, .7, dur=z - a, fade=.5)
for n, g, r, p in ((13, .7, 1., -.5), (20, .6, 1.3, .5)): s.drum(BOWC % n, a - .012, g, dur=z - a, rate=r, swell=(1.3, .5), fade=.4, pan=p)
s.drum(BOWI % (2, 1), a - .012, .6, dur=z - a, rate=1.5, fade=.4)
for i, n, g, p in (("tbn", "E2", .9, -.2), ("tbn", "F3", .8, .2), ("horn", "B3", .7, -.4), ("horn", "C4", .7, .4)): s.note(i, n, a, 1.3, g=g, swell=(1.3, .4), att=.004, rel=.5, loud=True, pan=p)
for n, g, gl, p in (("E6", .7, -.7, -.3), ("F6", .7, .7, .3), ("B5", .5, -.5, 0)): s.note("vln", n, a, z - a, g=g, swell=(1.3, .5), glide=gl, att=.003, rel=.3, loud=True, pan=p)
for n, p in (("E2", -.1), ("F2", .1)): s.note("vc", n, a, z - a, g=.8, swell=(1.4, .4), att=.003, rel=.3, loud=True, pan=p)
s.end()
# ==== 11: high strings, very soft, clusters that close in; no pulse; they end on the children's one last step
a, z = Q["child11"], Q["ring12"]; d = z - a; s = Seg("11 clusters close in", a, -23, z, damp=.006, pres=.3)
for n, gl, u0, p in (("E5", 6, 0, -.6), ("F6", -6, 0, .6), ("A5", 2, .2, -.3), ("C6", -1.6, .35, .3), ("B5", .4, .55, 0)): s.note("vns", n, a + u0 * d, (1 - u0) * d, g=.45, swell=(.15, 1.4), glide=gl, att=.6, rel=.01, pan=p)
s.end()
t = W("L11", "gift"); [KP("11 the bright question", t + .02 + d_, pluck(n, l, q="ff"), -17 + k) for k, (n, d_, l) in enumerate((("A4", 0, .5), ("B4", .16, .5), ("E5", .32, 1.1)))]
# ==== 12-13: HIS HUM. The only warm bars of the film; the cry at 13 cuts it in the middle of a note
h0, h1 = Q["hum12"][0], Q["whip13"][0]; bars = 4 if h1 - h0 >= 10.9 else int(np.ceil((h1 - h0) / (3 * 60 / 66)))
hum("12 the hum", h0, 66, bars, h1, -19, damp=.012)
a, z = Q["hill13"], S(14); s = Seg("13 a far string, warm", a, -27, z + .4, damp=.6); s.note("vas", "E4", a, z + .4 - a, g=.5, swell=(.3, 1), att=.35); s.note("vas", "B4", a + .2, z + .2 - a, g=.3, swell=(.2, 1), att=.5); s.end()
# ==== 14-16: one string climbs without stopping, from the sinking to the end of 16
a, z = Q["sink14"], Q["lay16"][1]; d = z - a; s = Seg("14-16 the climbing string", a, -13, z, damp=.008, pres=.8); t = a
pitch = lambda t: 57 + 31 * ((t - a) / d) ** 1.15
while t < z - .1:
    L = min(.95, z - t); u = (t - a) / d
    for inst, off, g, p in (("vln", 0, .5, .25), ("vla", -12, .45 * (1 - .5 * u), -.3), ("vno", 0, .15 + .3 * u, 0)): s.note(inst, pitch(t) + off, t, L + .14, g=g * (.35 + .65 * u), swell=(.75, 1.05), glide=pitch(min(z, t + L + .14)) - pitch(t), att=.14, rel=.16, loud=u > .5, pan=p)
    t += .8
s.end()
s = Seg("14 the low weight", a, -17, S(15, 1.0), damp=.8, pres=1.8); bows(s, "cbs", "E2", a, S(15, 1.0), g=.6, loud=True); bows(s, "vcs", "F2", a, S(15, 1.0), g=.4); s.end()
pulse("15 pulse 100", S(15), S(16), 100, -17, heavy=.4)
# ==== 17: drum 132, running; hope in the strings
a, b = S(17), S(18); s = Seg("17 drum 132", a - .012, -15, b, damp=.04, stem="pulse"); t = a; k = 0
while t < b - .1:
    s.drum(hc.BD % ("f_1" if k % 2 == 0 else "mp_1"), t - .012, .8 if k % 2 == 0 else .55, dur=.45, fade=.2); s.drum(hc.GIANT % "ff_1", t - .012, .3 if k % 2 == 0 else .15, dur=.35, rate=1.1, fade=.15); t += 60 / 132; k += 1
s.end()
s = Seg("17 hope", a + .3, -18, b, damp=.1, pres=.5); d = b - a - .3
for inst, n, u0, g, p in (("vas", "E4", 0, .5, -.3), ("vns", "A4", .1, .5, .3), ("vns", "B4", .4, .45, -.2), ("vns", "E5", .65, .5, .2)): s.note(inst, n, a + .3 + u0 * d, (1 - u0) * d, g=g, swell=(.3, 1.3), att=.25, rel=.08, pan=p)
s.end()
# ==== 19: low brass and bowed metal swell under the many voices; at her look the strings fall
a, z = Q["all19"], S(20); b = Q["look19"]; s = Seg("19 brass and bowed metal", a, -15, z, damp=.6, pres=1.)
for i, n, g, p in (("tbn", "E2", .8, -.2), ("tbn", "B2", .6, .2), ("horn", "F3", .5, 0)): s.note(i, n, a, z - a, g=g, swell=(.2, 1.2), att=.8, rel=.5, loud=True, pan=p)
s.drum(BOWC % 7, a, .4, dur=z - a, swell=(.15, 1.2), pan=-.4); s.drum(BOWI % (2, 1), a + .5, .2, dur=z - a - .5, swell=(.15, 1.2), pan=.4); s.end()
s = Seg("19 the strings fall", b, -17, z, damp=.5)
for n, gl, p in (("E5", -9, .3), ("C5", -8, -.3), ("B5", -12, 0)): s.note("vns", n, b, z - b, g=.45, swell=(1.2, .25), glide=gl, att=.05, rel=.5, pan=p)
s.end()
# ==== 20: ONE note of the lullaby. Nothing else
a, z = Q["note20"], S(21) - .02; s = Seg("20 THE ONE NOTE", a - .03, -20, z, damp=.3, stem="solo"); s.note("flu", "C5", a - .03, z - a + .05, g=.6, swell=(1.05, .75), att=.06, rel=.3); s.end(); HUM.append((a, "C5"))
# ==== 22: low cello walks.  23: cello and a high string, it moves on, no ending chord
a, z = S(22, .2), S(23); s = Seg("22 the cello walks", a, -20, z + .1, damp=.12, pres=1.6); t = a; k = 0
while t < z - .2: s.note("vcs", ("E2", "F2", "A2", "F2", "E2", "B1", "C2")[k % 7], t, .82, g=.55, swell=(1, .7), att=.08, rel=.14, loud=True); t += .72; k += 1
s.end()
a, z = S(23), S(24); s = Seg("23 it moves on", a, -18, z, damp=.25, pres=1.4); t = a; k = 0
while t < z - .2: s.note("vcs", ("A2", "B2", "C3", "E3", "F3")[k % 5], t, .7, g=.55, swell=(.7, 1.1), att=.1, rel=.14, loud=True); t += .6; k += 1
s.note("vno", "E5", a, (z - a) / 2 + .1, g=.3, swell=(.4, 1.1), att=.4, rel=.2); s.note("vno", "F5", a + (z - a) / 2, (z - a) / 2, g=.35, swell=(.6, 1.2), att=.25, rel=.1); s.end()
# ==== 24: three winters, a pluck lower each time
for k, (t, n) in enumerate(zip(Q["feet24"], ("E4", "C4", "A3"))): KP(f"24 winter {k + 1}", t + .002, pluck(n, 1.25, bend=-.7, b0=.3, b1=.9, body=.6), -12 - k)
# ==== 25-26: the same bars, slower, thin, trembling; the last E never comes
h0, h1 = Q["hum25"][0], Q["dawn27"]; bpm = float(np.clip(9 * 60 / (h1 - h0 - .25), 50, 63)); bars = 4 if (h1 - h0) * bpm / 60 >= 12 else 3
if bars == 4: TUNE[3] = []                                                        # room for four bars: the fourth (the E) stays empty all the same
hum("25-26 the hum, old and thin", h0 + .05, bpm, bars, h1 - .02, -22, trem=.45, damp=.12, flat=.12)
# ==== 26: one string under it, not resolved.  27: a high uneasy string; no morning music
a, z = Q["hold26"][0], Q["dawn27"]; s = Seg("26 one string, unresolved", a, -27, z, damp=.5); s.note("vas", "F3", a, z - a, g=.5, swell=(.4, 1), att=.5); s.end()
a, z = S(27, .2), S(28); s = Seg("27 high uneasy string", a, -28, z, damp=.3); bows(s, "vno", "F6", a, z, step=1.3, g=.4, lo=.7); bows(s, "vno", "E6", a + 1.2, z, step=1.5, g=.25, lo=.4); s.end()

SC = {}; TMP = f"{ROOT}/out/legend-yk/a1"; os.makedirs(TMP, exist_ok=True)
for k, o in STEMS.items():
    g = min(1.0, .89 / (np.abs(o).max() + 1e-9)); SC[k] = round(float(g), 4); tmp = f"{TMP}/{k}.wav"; wavfile.write(tmp, SR, (o * g).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "4", f"{HERE}/{k}.ogg"], check=True)
json.dump({"end": END, "cues": Q, "scale": SC, "hum": HUM, "segments": [[n, round(float(a), 3), round(float(b), 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in ROWS: print(f"{r[0]:34s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]:.1f} dB")
print("scale", SC, "| lullaby notes", HUM)
