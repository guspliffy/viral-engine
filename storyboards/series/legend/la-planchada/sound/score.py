#!/usr/bin/env python3
# La Planchada: THE SCORE, from notes. Recorded instruments only, all CC0: no synth, no hum drone, no choir pad.
#   strings, brass, drums, timpani, cymbals: VSCO 2 CE (CC0) github.com/sgossner/VSCO-2-CE -> out/instruments/vsco (sparse: Strings, Brass/*/sus, Percussion, "VSCO 1 Percussion")
#   bowed cymbal, bowed brake drum (the bowed metal): VCSL (CC0) github.com/sgossner/VCSL -> out/instruments/vcsl
#   nylon guitar: FreePats "Spanish classical guitar" (CC0), SFZ+FLAC 7z from freepats.zenvoid.org/Guitar/acoustic-guitar.html -> unpack into out/instruments/guitar
#   music box: two real single notes (sound/cuts.py: fx/mbox-1, mbox-2)
#   nice -n 19 python3 storyboards/series/legend/la-planchada/sound/score.py [out/instruments]     (needs numpy, scipy)
# -> sound/{mus,hit,box,gtr}.ogg + score.json. EVERY position comes from timing.json; then run ../lp-mix.mjs.
# THE WALTZ (our own, 3/4, D minor, about 92): D F A | A - G | F E F | D - - | D F A | Bb - A | G F E | D - -. Only while she is tender; on the music box, a few notes 15-35 cents flat, the A always late.
import glob, importlib.util, json, os, subprocess, sys, warnings
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt, sosfilt, fftconvolve
warnings.filterwarnings("ignore")
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END, BLACK = TJ["end"], TJ["black"]; Q = TJ["cues"]; LN = TJ["lines"]
S = lambda n, s=0.0: SH[n]["t0"] + s
E = lambda n, s=0.0: SH[n]["t1"] + s
def FR(n, k, s=0.0): return next(f[1] for f in SH[n]["framings"] if f[0] == k) + s
def W(i, word): l, w = LN[i]["words"], word.lower(); return next((v for v in l if v[0].lower().strip(".,!?") == w), l[-1])[1]
V0 = lambda i: LN[i]["voiced"][0][0]
INS = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else ROOT + "/out/instruments"
hc.INST.update({
    "vas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vns": ("Strings/Violin Section/susVib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "vno": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)", "p", "f", 0), "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12),
    "tbn": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "horn": ("Brass/F Horn/sus", r"_sus_([A-G]#?\d)_(v\d)", "v1", "v2", 12)})
hc.PLUCK |= {"cbp"}
hc.INST = {k: hc.INST[k] for k in "vln vla vc cb vcs cbs vas vns vno cbp tbn horn".split()}
bank = hc.Bank(INS + "/vsco")
VI = hc.V2 + "Idiophones/Struck Idiophones/"; BOWC, BOWI = VI + "Suspended Cymbal 1/susCymb1_bow_%d.wav", VI + "Brake Drum/BrakeDrum%d_Bowed_rr%d_Mid.wav"
seed = [23]
def rnd(): seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
N = int(round(END * SR)); STEMS = {k: np.zeros((N, 2)) for k in ("mus", "hit", "box", "gtr")}; ROWS = []
def lay(stem, t0, x):
    o = STEMS[stem]; i = int(round(t0 * SR))
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), N - i)
    if n > 0: o[i:i + n] += x[:n]
def lvl(x, db): w = int(.4 * SR); m = np.pad(x.mean(1), w); return x * 10 ** (db / 20) / (np.sqrt(np.convolve(m * m, np.ones(w) / w, "same").max()) + 1e-12)
class Seg:
    """one passage: t0 on the board; stop = everything damped there; db = level of its loudest 400 ms; pres = more bow and wood (400-3200 Hz) so that low strings are heard on a phone"""
    def __init__(s, name, t0, db, stop, damp=.05, stem="mus", pres=0., dense=0.):
        s.name, s.t0, s.db, s.stop, s.damp, s.stem, s.pres, s.dense = name, t0, db, stop, damp, stem, pres, dense; s.c = hc.Cue(bank, max(.1, stop - t0))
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
        lay(s.stem, s.t0, lvl(x, s.db)); ROWS.append((s.name, s.t0, s.stop, s.db))
def bows(s, inst, n, a, b, step=.9, g=.4, lo=.5, bend=0., **k):
    """one pitch held from a to b, never a drone: a new bow every `step` s, each swells; bend = semitones over the whole length"""
    m = midi(n) if isinstance(n, str) else n; t = a
    while t < b - .08:
        d = min(step * (1 + .12 * rnd()), b - t); u = (t - a) / (b - a)
        s.note(inst, m + bend * u, t, d + (.08 if t + d < b - .08 else 0), g=g, swell=(lo, 1.1), glide=bend * d / (b - a), **{"att": .1, "rel": .1, **k}); t += d

# ---- THE MUSIC BOX: real notes, repitched; a small wooden room
def rd(p): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
FXI = json.load(open(HERE + "/fx.json")); MB = [(rd(f"{HERE}/fx/{n}.ogg"), 69 + 12 * np.log2(FXI[n]["hz"] / 440)) for n in ("mbox-1", "mbox-2")]
def repitch(x, semis, dur):
    pos = np.arange(int(dur * SR)) * 2 ** (semis / 12); ok = pos < len(x) - 1; y = np.zeros(len(pos)); i = pos[ok].astype(int); f = pos[ok] - i; y[ok] = x[i] * (1 - f) + x[i + 1] * f
    k = min(len(y), int(.15 * SR)); y[-k:] *= np.linspace(1, 0, k); return y
def room(x, wet=.2, dec=5.):
    n = int(.9 * SR); ir = np.random.RandomState(9).randn(n, 2) * np.exp(-np.arange(n) / SR * dec)[:, None]; ir = sosfilt(butter(2, [300, 6000], "band", fs=SR, output="sos"), ir, axis=0); ir /= np.sqrt((ir ** 2).sum(0))
    y = np.pad(x, ((0, n), (0, 0))); return y + wet * np.stack([fftconvolve(y[:, c], ir[:, c])[:len(y)] for c in (0, 1)], 1)
def mbox(m, dur=1.6, cents=0.):
    src, base = min(MB, key=lambda z: abs(z[1] - m)); y = repitch(src, m + cents / 100 - base, dur); y = y / (np.abs(y).max() + 1e-9); return np.stack([y, y], 1)
# (note, beat in the whole tune, beats); octave of a small box
BARS = [[("D5", 1), ("F5", 1), ("A5", 1)], [("A5", 2), ("G5", 1)], [("F5", 1), ("E5", 1), ("F5", 1)], [("D5", 3)], [("D5", 1), ("F5", 1), ("A5", 1)], [("A#5", 2), ("A5", 1)], [("G5", 1), ("F5", 1), ("E5", 1)], [("D5", 3)]]
FLAT = {0: 0, 1: -22, 2: 0, 3: -6, 4: -35, 5: 0, 6: -15, 7: -28}
def waltz(name, t0, bars, bpm, stop, db, slow=0.):
    q = 60 / bpm; t = t0; k = 0; x = np.zeros((int(max(.1, stop - t0 + .5) * SR), 2))
    for b in BARS[:bars]:
        for n, d in b:
            late = .11 if n == "A5" else 0.
            if t + late < stop - .06:
                i = int((t + late - t0) * SR); y = mbox(midi(n), 1.7, FLAT[k % 8])[:len(x) - i] * (1. if d > 1 or k % 3 == 0 else .7); x[i:i + len(y)] += y
                if d >= 2 or k % 3 == 0: y = mbox(midi(n) - 12, 1.2, -12)[:len(x) - i] * .22; x[i:i + len(y)] += y      # the comb's low tooth
            t += d * q * (1 + slow * k); k += 1
    x = room(x[:int((stop - t0) * SR)], .16)[:int((stop - t0) * SR)]; j = int(.04 * SR); x[-j:] *= np.linspace(1, 0, j)[:, None]; lay("box", t0, lvl(x, db)); ROWS.append((name, t0, stop, db))

# ---- THE NYLON GUITAR (far, the only Mexican colour)
GTR = {}
for p in glob.glob(INS + "/guitar/**/samples/*.flac", recursive=True): GTR[midi(os.path.basename(p)[:-5])] = p
if not GTR: sys.exit("no guitar samples under " + INS + "/guitar (see the header)")
def pluck(n, dur):
    m = midi(n); k = min(GTR, key=lambda z: abs(z - m)); a = rd(GTR[k]); e = np.abs(a); a = a[max(0, int(np.argmax(e > .05 * e.max())) - int(.004 * SR)):]
    y = repitch(a, m - k, dur); return np.stack([y, y], 1) / (np.abs(a).max() + 1e-9)

# ==== 1: second 0.00 LOUD at once: low bowed strings, one bowed metal scrape (the bell and the crackle are the mix's); the box very quiet under the first line
s = Seg("1 low strings at once", 0, -13, E(2), damp=.3, pres=2.2); s.note("cbs", "D2", 0, E(2), g=.8, swell=(1.3, .35), att=.004, loud=True, rel=.3); s.note("vcs", "D#3", 0, E(2) - .3, g=.6, swell=(1.3, .25), att=.004, loud=True, rel=.3, pan=-.2); s.note("vc", "D2", 0, E(2), g=.6, swell=(1.2, .3), att=.004, loud=True, rel=.3, pan=.2); s.end()
s = Seg("1 bowed metal scrape", 0, -12, E(1) + .2, damp=.4, stem="hit"); s.drum(BOWI % (2, 1), 0, .7, dur=E(1), rate=1.35, fade=.6); s.drum(hc.CYM % "FX_scrape_1", 0, .5, dur=E(1), fade=.5); s.drum(hc.BD % "f_1", 0, .9, dur=1.5); s.end()
waltz("1 box, under the first line", S(1, .12), 2, 92, E(1) - .02, -35)
# ==== 2: a low string slides up
a = Q["hiss2"]; s = Seg("2 a low string slides up", a - .05, -20, E(2, .3), damp=.3, pres=1.6); s.note("vc", "C#2", a - .05, E(2, .3) - a, g=.7, swell=(.3, 1.3), glide=5, att=.12); s.end()
# ==== 3-5: low pulse 80, soft; strings climb with the cloth; at stop5 EVERYTHING stops
STOP = Q["stop5"]
s = Seg("3-5 pulse 80", S(3) - .012, -21, STOP, damp=.006, pres=1.2); t = S(3); q = 60 / 80; k = 0
while t < STOP - .1:
    g = .45 + .45 * max(0, (t - Q["stroke4"][0]) / (STOP - Q["stroke4"][0])); s.drum(hc.BD % "mp_1", t - .008, g, dur=.7, fade=.25); s.note("cbp", "D2", t, .6, g=g, att=.001, rel=.2); s.drum(hc.BD % "mp_1", t + .24, g * .5, dur=.45, fade=.2); t += q; k += 1
s.end()
a = Q["stroke4"][0]; s = Seg("4-5 strings climb with the cloth", a - .05, -13, STOP, damp=.006, pres=1.4)
for inst, n, g, p, gl, u in (("vc", "D3", .6, -.3, 7, 0), ("vla", "D#4", .5, .3, 8, .12), ("vln", "A4", .45, -.15, 9, .35), ("vns", "A#4", .4, .2, 10, .55)):
    t = a + u * (STOP - a); s.note(inst, n, t, STOP - t, g=g, swell=(.15, 1.5), glide=gl, att=.25, rel=.004, loud=True, pan=p)
bows(s, "cbs", "D2", a, STOP, g=.55, loud=True); s.end()
# ==== 6: after half a second of ward air: one high string; one plucked low note with the face
a, z = STOP + .5, S(7, .1); s = Seg("6 one high string", a, -29, z, damp=.5); s.note("vno", "A5", a, z - a, g=.5, swell=(.25, 1), att=.8, rel=.3); s.end()
s = Seg("6 one plucked low note", Q["face6"] - .006, -19, Q["face6"] + 1.6, damp=.5); s.note("cbp", "D2", Q["face6"], 1.6, g=.8, att=.001, rel=.4, loud=True); s.end()
# ==== 7: low strings under her, the waltz bars 1-4; the box stops with the lamp
a, z = Q["unfold7"][0], Q["off7"]; s = Seg("7 low strings", a, -27, z + .3, damp=.4, pres=1.4); bows(s, "vcs", "D2", a, z + .3, step=1.6, g=.5); bows(s, "vas", "F3", a + 2.0, z + .3, step=1.7, g=.25, lo=.3); s.end()
a = S(7, .25); waltz("7 waltz, bars 1-4", a, 4, float(np.clip(10 * 60 / (z - a - .15), 90, 108)), z, -33.5)
# ==== 9: low brass swells under the one breath in the cloth
a, z = Q["breath9"] - .9, E(9) + .1; s = Seg("9 low brass swells", a, -17, z, damp=.35, pres=1.)
for i, n, g, p in (("tbn", "D2", .8, -.25), ("tbn", "D#2", .5, .25), ("horn", "A2", .5, 0)): s.note(i, n, a, z - a, g=g, swell=(.12, 1.3), att=.5, rel=.2, loud=True, pan=p)
s.end()
# ==== 10: waltz A again, very small, until he is asked "Who?"
waltz("10 waltz A", S(10, .05), 2, 94, FR(10, "B"), -35)
# ==== 11: SCARY HIT ONE: bowed metal screams, one big low drum, then nothing
def scary(name, a, z, slow):
    s = Seg(name, a - .03, -5.5 if not slow else -7, z, damp=.5, stem="hit", dense=2.2); d = .03 if slow else .012      # the slowed drum speaks later
    s.drum(hc.GIANT % "ff_1", a - d, 1., rate=.85 if not slow else .65); s.drum(hc.BD % "fff_1", a - d, 1.); s.drum(hc.TIMP % (2, "v4"), a - d, .5, rate=.85)
    for p_, g, r, pn, sw in ((BOWI % (2, 1), .75, 1.7 if not slow else 1.15, -.3, (1.4, .5)), (BOWI % (1, 2), .5, 2.1 if not slow else 1.4, .4, (1.1, .5)), (BOWC % 13, .55, 1.1 if not slow else .8, .2, (1.2, .5))):
        s.drum(p_, a - .012, g, dur=z - a, rate=r, swell=sw, fade=.35, pan=pn)
    for n, gl, pn in (("D#5", -1.5 if slow else -.6, -.4), ("E5", 1.5 if slow else .6, .4)): s.note("vln", n, a, z - a, g=.5, swell=(1.3, .3), glide=gl, att=.03 if slow else .004, rel=.3, loud=True, pan=pn)
    s.note("vc", "C#2", a, z - a, g=.8, swell=(1.4, .3), att=.004, rel=.3, loud=True); s.end()
scary("11 SCARY HIT ONE", Q["open11"], E(11) - .04, False)
# ==== 12: one lonely nylon guitar, slow, D minor, far; after every bell that stops it has fewer notes, until one is left
a = S(12, .35); last = min(Q["bells12"][-1] + 1.0, Q["stroke13"] - 1.2); beat = .46
CH = [("D3", "A3", "D4", "F4", "D4", "A3"), ("D3", "A3", "D4", "F4", "E4", "A3"), ("A#2", "F3", "D4", "F4", "D4", "F3"), ("A2", "E3", "C#4", "E4", "C#4", "E3")]
g = np.zeros((int((Q["stroke13"] - a + .1) * SR), 2)); t = a; k = 0
while t < last - .25:
    n = CH[(k // 6) % 4][k % 6]; gone = sum(t > b for b in Q["bells12"])                      # 0..5 bells have stopped
    keep = [(0, 1, 2, 3, 4, 5), (0, 1, 2, 3, 4), (0, 2, 3, 4), (0, 2, 3), (0, 3), (0,)][gone]
    if k % 6 in keep: y = pluck(n, 2.4) * (1. if k % 6 == 0 else .75 if k % 6 == 3 else .55); i = int((t - a) * SR); y = y[:len(g) - i]; g[i:i + len(y)] += y
    t += beat * (1 + .03 * (k % 6 == 5) + .012 * k * (gone > 2)); k += 1
i = int((last - a) * SR); y = pluck("D4", 3.0)[:len(g) - i] * .8; g[i:i + len(y)] += y
g = sosfiltfilt(butter(1, [140, 3200], "band", fs=SR, output="sos"), g, axis=0); g = room(g, .55, 2.6)[:int((Q["stroke13"] - a) * SR)]; j = int(.15 * SR); g[-j:] *= np.linspace(1, 0, j)[:, None]
lay("gtr", a, lvl(g, -24)); ROWS.append(("12 nylon guitar, losing notes", a, Q["stroke13"], -24))
# ==== 13: big drum and low brass under the hiss, hard end.   From here on two notes of low strings sit under every hiss she is feared for
def two(name, a, z, db, damp=.05):
    s = Seg(name, a - .02, db, z, damp=damp, pres=2.0); h = (z - a) * .45; bows(s, "vcs", "D2", a, a + h, step=h + .1, g=.6, loud=True); bows(s, "cbs", "D2", a, a + h, step=h + .1, g=.5, loud=True); bows(s, "vcs", "D#2", a + h, z, step=z - a, g=.65, loud=True); bows(s, "cbs", "D#2", a + h, z, step=z - a, g=.5, loud=True); s.end()
a, z = Q["stroke13"], Q["thin14"][0] - .06
s = Seg("13 big drum and low brass, hard end", a - .035, -8, z, damp=.01, stem="hit", dense=1.6); s.drum(hc.GIANT % "ff_1", a - .034, 1., rate=.8); s.drum(hc.BD % "fff_1", a - .034, 1.)
for i, n, g_, p in (("tbn", "D2", .9, -.2), ("tbn", "A2", .6, .2), ("horn", "D#3", .5, 0)): s.note(i, n, a, z - a, g=g_, swell=(1.2, .7), att=.004, rel=.02, loud=True, pan=p)
s.end(); two("13 two notes", a, z, -18, .01)
# ==== 14: a white line of sound, a string harmonic; it follows into 15 and 16 until the last fold
a, z = Q["thin14"][0], Q["open16"][-1]; s = Seg("14-16 the white line (high harmonic)", a, -30, z, damp=.008)
t = a
while t < z - .1:
    d = min(1.9, z - t); s.note("vno", "A6", t, d + .15, g=.5, swell=(.7, 1), att=.05 if t == a else .3, rel=.3); t += d
s.end()
# ==== 15: drum 132, the strings run; to the last fold of open16
a, z = S(15), Q["open16"][-1]; s = Seg("15 drum 132", a - .012, -15, FR(16, "B", 0), damp=.3, stem="mus"); t = a; q = 60 / 132; k = 0
while t < FR(16, "B") - .15:
    g_ = 1. if t < S(16) else .45; s.drum(hc.BD % ("f_1" if k % 2 == 0 else "mp_1"), t - .012, (.8 if k % 2 == 0 else .5) * g_, dur=.45, fade=.2); s.drum(hc.GIANT % "ff_1", t - .012, (.3 if k % 2 == 0 else .12) * g_, dur=.35, rate=1.1, fade=.15); t += q; k += 1
s.end()
s = Seg("15 strings run", a, -17, z, damp=.008, pres=1.6); t = a; k = 0; RUN = ("D3", "F3", "A3", "D4", "C#4", "A3", "F3", "A3")
while t < z - .1:
    low = t >= S(16); s.note("vcs", midi(RUN[k % 8]) + (1 if (k // 8) % 2 else 0), t, q / 2 * 1.05, g=.35 if low else .6, att=.012, rel=.04, loud=not low); k += 1; t += q / 2
bows(s, "vla", "A4", a, S(16), step=.8, g=.3, bend=4); bows(s, "vln", "E5", S(16), z, step=.9, g=.22, bend=1); s.end()
# ==== 18: one deep note when the face finds the empty desk; a low cello walks under L26, ashamed
a = Q["turn18"][-1] + .2; s = Seg("18 one deep note", a, -14, a + 2.4, damp=1.0, pres=2.4); s.note("cbs", "D2", a, 2.4, g=.9, swell=(1.2, .3), att=.05, rel=.6, loud=True); s.note("vc", "D2", a, 2.4, g=.5, swell=(1.1, .2), att=.05, rel=.6); s.end()
a, z = V0("L26") - .1, E(18); s = Seg("18 the cello walks, ashamed", a, -22, z + .15, damp=.2, pres=1.6); t = a; k = 0
while t < z - .2: s.note("vcs", ("A2", "A#2", "A2", "F2", "E2", "D2")[k % 6], t, .66, g=.6, swell=(1, .65), att=.1, rel=.16); t += .56; k += 1
s.end()
# ==== 19: a high tremolo; two low notes under the hiss that comes closer
a, z = S(19), S(20); s = Seg("19 high tremolo", a, -27, z, damp=.3); s.note("vln", "A#5", a, z - a, g=.5, swell=(.15, 1.2), att=.8, rel=.2, pan=-.3); s.note("vln", "B5", a + 1.2, z - a - 1.2, g=.4, swell=(.1, 1.1), att=.8, rel=.2, pan=.3); s.end()
two("19 two notes", Q["hands19"], E(19) - .1, -20, .4)
# ==== 21: tender strings that turn wrong on "pointed"; they end where the paper starts
a, p_, z = S(21, .1), W("L31", "pointed") - .35, Q["slide21"][0]; p_ = max(a + .6, min(p_, z - .7))
s = Seg("21 tender", a, -23, p_ + .12, damp=.25, pres=.6)
for i, n, g_, p in (("vcs", "D3", .5, -.2), ("vas", "A3", .45, .2), ("vns", "F#4", .4, 0)): s.note(i, n, a, p_ + .2 - a, g=g_, swell=(.6, 1), att=.45, rel=.2, pan=p)
s.end()
s = Seg("21 it turns wrong", p_ - .05, -17, z, damp=.006, pres=1.2)
for i, n, g_, p, gl in (("vcs", "D3", .55, -.2, -1), ("vas", "G#3", .5, .2, 0), ("vns", "F4", .4, 0, -.5), ("vns", "F#4", .4, .3, .8), ("cbs", "D#2", .6, 0, 0)): s.note(i, n, p_ - .05, z - p_ + .05, g=g_, swell=(.5, 1.4), glide=gl, att=.1, rel=.004, loud=True, pan=p)
s.end()
# ==== 23: three single plucked notes, each lower; then one long low string to the last bed
for k, (t, n) in enumerate(zip(Q["eyes23"], ("A2", "F2", "D2"))): s = Seg(f"23 pluck {k + 1}", t - .006, -16, t + 1.5, damp=.5); s.note("cbp", n, t, 1.5, g=.9, att=.001, rel=.4, loud=True); s.end()
a, z = Q["eyes23"][-1] + .35, S(24); s = Seg("23 one long low string", a, -21, z, damp=.15, pres=2.0); s.note("vc", "C#2", a, z - a, g=.7, swell=(.25, 1.2), att=.4, rel=.05); s.end()
# ==== 24: exactly like 1 but without the bell: the box
waltz("24 box, the bell is missing", S(24, .08), 2, 92, E(24) - .02, -33)
# ==== 25: the strings hold; at "Lucía was asleep." everything out; SCARY HIT TWO, slower
a, z = S(25), V0("L38") - .02; s = Seg("25 strings hold", a, -27, z, damp=.008, pres=1.0)
for i, n, g_, p, u in (("vas", "D3", .5, -.25, 0), ("vas", "D#3", .35, .25, .25), ("vno", "A5", .25, 0, .5)): s.note(i, n, a + u * (z - a), (1 - u) * (z - a), g=g_, swell=(.4, 1.1), att=.6, rel=.004, pan=p)
s.end()
scary("25 SCARY HIT TWO", Q["open25"], E(25) - .5, True)
# ==== 26: three soft low notes
for k, (t, n) in enumerate(zip(Q["drop26"], ("F2", "E2", "D2"))): s = Seg(f"26 low note {k + 1}", t - .006, -22, t + 1.1, damp=.4); s.note("cbp", n, t, 1.1, g=.6, att=.001, rel=.4); s.note("vcs", n, t, .5, g=.25, att=.05, rel=.2); s.end()
# ==== 27: the waltz dies, slower and slower; the last note does not come
waltz("27 the waltz dies", S(27, .05), 1, 96, E(27) - .03, -35, slow=.45)
# ==== 29: low brass and a drum roll rise from nothing with the iron, cut in the middle at black
a, z = Q["palm29"][0] - .55, BLACK; s = Seg("29 brass and drum roll, cut", a, -8, z, damp=.004, stem="hit", pres=1.2)
for i, n, g_, p in (("tbn", "D2", .9, -.25), ("tbn", "D#2", .7, .25), ("horn", "A2", .6, -.4), ("horn", "A#2", .6, .4)): s.note(i, n, a, z - a + .3, g=g_, swell=(.04, 1.6), att=.15, rel=.004, loud=True, pan=p)
s.drum(hc.ROLL % (2, "v5"), a, .9, dur=z - a + .2, swell=(.06, 1.4), fade=.004); s.drum(hc.ROLL % (3, "v5"), a, .7, dur=z - a + .2, swell=(.04, 1.2), fade=.004)
s.note("vln", "D#5", a, z - a + .3, g=.4, swell=(.03, 1.5), glide=3, att=.2, rel=.004, loud=True); s.end()
two("29 two notes", a, z, -15, .004)

SC = {}; TMP = f"{ROOT}/out/legend-lp/a1"; os.makedirs(TMP, exist_ok=True)
for k, o in STEMS.items():
    g_ = min(1.0, .89 / (np.abs(o).max() + 1e-9)); SC[k] = round(float(g_), 4); tmp = f"{TMP}/{k}.wav"; wavfile.write(tmp, SR, (o * g_).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "4", f"{HERE}/{k}.ogg"], check=True)
json.dump({"end": END, "cues": Q, "voiced": {i: l["voiced"] for i, l in LN.items()}, "scale": SC, "segments": [[n, round(float(a), 3), round(float(b), 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in ROWS: print(f"{r[0]:40s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]:.1f} dB")
print("scale", SC)
