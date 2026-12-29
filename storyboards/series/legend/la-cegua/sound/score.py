#!/usr/bin/env python3
# La Cegua: THE SCORE, from notes. Recorded instruments only, all CC0: no synth, no drone, no choir pad.
#   strings, brass, drums:            VSCO 2 CE (CC0) https://github.com/sgossner/VSCO-2-CE          -> out/instruments/vsco
#   bowed cymbal, bowed brake drum:   VCSL (CC0) https://github.com/sgossner/VCSL                     -> out/instruments/vcsl
#   nylon guitar:                     FreePats Spanish Classical Guitar (CC0) https://freepats.zenvoid.org/Guitar/acoustic-guitar.html
#                                     (SpanishClassicalGuitar-SFZ+FLAC 7z, its samples/ unpacked)     -> out/instruments/guitar
#   get them: git clone --depth 1 --filter=blob:none --sparse <address> out/instruments/{vsco,vcsl}, then `git sparse-checkout set` the folders named below; needs numpy, scipy
#   nice -n 19 python3 storyboards/series/legend/la-cegua/sound/score.py [out/instruments]
# -> sound/{orch,drums,gtr,metal}.ogg + score.json. EVERY position comes from ../timing.json; then run ../ce-mix.mjs.
# THE BAR (our own, 3/4, A minor then C): E4 A4 C5 . B4 C5 | G4 . E5 D5 C5 D5. Shot 4: warm, cut at cut4 in the middle of a note.
# Shot 24-26: the same, slower, the B string 35 cents flat; it stops on a flat note at face26.
import glob, importlib.util, json, os, subprocess, sys, warnings
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt, fftconvolve
warnings.filterwarnings("ignore")
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END = TJ["end"]; Q = TJ["cues"]
S = lambda n, s=0.0: SH[n]["t0"] + s
def FR(n, k): return next(f[1] for f in SH[n]["framings"] if f[0] == k)
INS = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else ROOT + "/out/instruments"
hc.INST.update({
    "vas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vns": ("Strings/Violin Section/susVib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "vno": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)", "p", "f", 0),
    "tbn": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "horn": ("Brass/F Horn/sus", r"_sus_([A-G]#?\d)_(v\d)", "v1", "v2", 12)})
hc.INST = {k: hc.INST[k] for k in "vln vc cb vcs cbs vas vns vno tbn horn".split()}
bank = hc.Bank(INS + "/vsco")
VI = hc.V2 + "Idiophones/Struck Idiophones/"; BOWC, BOWI = VI + "Suspended Cymbal 1/susCymb1_bow_%d.wav", VI + "Brake Drum/BrakeDrum%d_Bowed_rr%d_Mid.wav"

seed = [23]
def rnd(): seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
N = int(round(END * SR)); STEMS = {k: np.zeros((N, 2)) for k in ("orch", "drums", "gtr", "metal")}; ROWS = []
def lay(stem, t0, x):
    o = STEMS[stem]; i = int(round(t0 * SR))
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), N - i)
    if n > 0: o[i:i + n] += x[:n]
def lvl(x, db): w = int(.4 * SR); m = np.pad(x.mean(1), w); return x * 10 ** (db / 20) / (np.sqrt(np.convolve(m * m, np.ones(w) / w, "same").max()) + 1e-12)
class Seg:
    """one passage: t0; stop = everything damped there; db = level of its loudest 400 ms; pres = more bow and wood (400-3200 Hz) so that low strings are heard on a phone"""
    def __init__(s, name, t0, db, stop, damp=.05, stem="orch", pres=0.):
        s.name, s.t0, s.db, s.stop, s.damp, s.stem, s.pres = name, t0, db, stop, damp, stem, pres; s.c = hc.Cue(bank, max(.1, stop - t0))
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
        lay(s.stem, s.t0, lvl(x, s.db)); ROWS.append((s.name, round(s.t0, 3), round(s.stop, 3), s.db))
def bows(s, inst, n, a, b, step=.9, g=.4, lo=.5, **k):
    """one pitch held from a to b, never a drone: a new bow every `step` s, each swells"""
    m = midi(n) if isinstance(n, str) else n; t = a
    while t < b - .08:
        d = min(step * (1 + .12 * rnd()), b - t); s.note(inst, m, t, d + (.08 if t + d < b - .08 else 0), g=g, swell=(lo, 1.1), **{"att": .1, "rel": .1, **k}); t += d

# ---- the nylon guitar
G = {}
for f in glob.glob(INS + "/guitar/**/samples/*.flac", recursive=True):
    a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
    a = a[max(0, int(np.argmax(np.abs(a) > .06 * np.abs(a).max())) - int(.002 * SR)):]; G[midi(os.path.basename(f)[:-5])] = a / np.abs(a).max()
if not G: sys.exit("no guitar samples under " + INS + "/guitar")
def pluck(m, dur, g, flat=0.):
    k0 = min(G, key=lambda z: abs(z - m)); a = G[k0]; r = 2 ** ((m - flat - k0) / 12); n = min(int(dur * SR), int((len(a) - 2) / r)); pos = np.arange(n) * r; i = pos.astype(int); f = pos - i
    y = (a[i] * (1 - f) + a[i + 1] * f) * g; z = min(n, int(.05 * SR)); y[-z:] *= np.linspace(1, 0, z); return y
n_ = int(.9 * SR); IR = np.random.RandomState(9).randn(n_) * np.exp(-np.arange(n_) / SR * 7); IR = sosfiltfilt(butter(2, [200, 4000], "band", fs=SR, output="sos"), IR); IR /= np.sqrt((IR ** 2).sum())
#       beat, note, beats it rings, strength
BAR = [(0, "A2", 3, .7), (0, "E4", .5, .8), (.5, "A4", .5, .8), (1, "C5", 1, 1.), (1, "E3", 1, .3), (1, "A3", 1, .3), (2, "B4", .5, .8), (2, "A3", 1, .25), (2.5, "C5", .5, .85),
       (3, "C3", 3, .7), (3, "G4", 1, .9), (4, "E5", .5, 1.), (4, "E3", 1, .3), (4, "G3", 1, .3), (4.5, "D5", .5, .85), (5, "C5", .5, .9), (5, "G3", 1, .25), (5.5, "D5", .5, .85)]
B_STRING = {"B4", "C5", "D5"}
def guitar(name, t0, bpm, stop, db, flat=0., damp=.008, last=None):
    q = 60 / bpm; x = np.zeros(int((stop - t0 + 2) * SR)); k = 0; used = []
    while t0 + 6 * q * k < stop:
        for b, n, d, g in BAR:
            t = t0 + q * (6 * k + b) + .006 * rnd()
            if t >= stop - .03 or (last and t > stop - last[1] - .12): continue
            y = pluck(midi(n), max(.35, d * q * 1.6), g, flat if n in B_STRING else 0.); i = int(max(0, t - t0) * SR); x[i:i + len(y)] += y[:len(x) - i]; used.append((round(t, 3), n))
        k += 1
    if last:                                                              # the wrong note that it stops on
        y = pluck(midi(last[0]), 1.2, 1., flat); i = int((stop - last[1] - t0) * SR); x[i:i + len(y)] += y[:len(x) - i]; used.append((round(stop - last[1], 3), last[0] + " flat"))
    x = x[:int((stop - t0 + 1) * SR)]; x = x + .16 * fftconvolve(x, IR)[:len(x)]; x = x[:int((stop - t0) * SR)]; z = int(damp * SR); x[-z:] *= np.linspace(1, 0, z)
    st = np.stack([x, x], 1); lay("gtr", t0, lvl(st, db)); ROWS.append((name, round(t0, 3), round(stop, 3), db)); return used

# ==== 1: second 0.00, LOUD: one deep hit, big drum + low brass; thin high strings under her voice
s = Seg("1 the deep hit, drums", 0, -8, 2.0, damp=.8, stem="drums"); s.drum(hc.GIANT % "ff_1", 0, 1., dur=1.9, rate=.8); s.drum(hc.BD % "fff_1", 0, .9, dur=1.9); s.drum(hc.TIMP % (2, "v4"), 0, .5, dur=1.6, rate=.85); s.end()
s = Seg("1 the deep hit, brass", 0, -11, 1.7, damp=.6, pres=1.)
for i, n, g, p in (("tbn", "E2", .9, -.2), ("tbn", "B2", .6, .2), ("horn", "E3", .5, 0)): s.note(i, n, 0, 1.5, g=g, swell=(1.2, .25), att=.004, rel=.4, loud=True, pan=p)
s.note("cbs", "E2", 0, 1.5, g=.7, swell=(1.2, .3), att=.004, rel=.4, loud=True); s.end()
a, z = .1, S(4); s = Seg("1-3 high strings, very thin", a, -29, z, damp=.4); bows(s, "vns", "E6", a, z, step=1.7, g=.4, lo=.6, pan=.35); bows(s, "vns", "F6", a + .9, z, step=2.1, g=.25, lo=.3, pan=-.35); s.end()
# ==== 4: the guitar, two bars, cut in the middle of a note
cut = Q["cut4"]; g0 = S(4, .1); bpm = float(np.clip(60 * 4.72 / (cut - g0), 72, 132)); GTR4 = guitar("4 the bar", g0, bpm, cut, -19)
# cut4: after the bone click, one low string hit
a = cut + .42; s = Seg("4 low string hit", a, -13, min(Q["bolt5"] + .3, a + 1.4), damp=.5, pres=1.8)
for i, n, p in (("cbs", "E2", -.1), ("vcs", "E2", .1), ("vcs", "F2", .2)): s.note(i, n, a, 1.2, g=.8, swell=(1.3, .2), att=.008, rel=.4, loud=True, pan=p)
s.drum(hc.BD % "f_1", a, .5, dur=1.0); s.end()
# ==== 5-8: low drums 150 bpm from bolt5; the strings climb and do not stop until letgo8; all out in 6
B5, OP, PR, LG = Q["bolt5"], S(6), Q["press7"], Q["letgo8"]
def drums150(name, a, b, db):
    s = Seg(name, a, db, b, damp=.03, stem="drums"); t = a; k = 0; q = 60 / 150
    while t < b - .1:
        acc = k % 4 == 0; s.drum(hc.BD % ("f_1" if acc else "mp_1"), t, .85 if acc else .55, dur=.8, fade=.25); s.drum(hc.GIANT % "ff_1", t, .45 if acc else .18, dur=.5, rate=1.0, fade=.2)
        if k % 4 == 3: s.drum(hc.BD % "mp_1", t + q / 2, .35, dur=.4, fade=.15)
        t += q; k += 1
    s.end()
drums150("5 drums 150", B5, OP, -16); drums150("7-8 drums 150", PR, LG, -15)
def climb(name, a, b, db):
    s = Seg(name, a, db, b, damp=.012, pres=.9); t = a; span = LG - B5
    pitch = lambda t: 50 + 33 * (max(0, t - B5) / span) ** 1.1
    while t < b - .06:
        L = min(.62, b - t); u = max(0, t - B5) / span
        for inst, off, g, p in (("vc", -12, .55 - .2 * u, -.3), ("vln", 0, .2 + .45 * u, .3), ("vno", 12, .05 + .3 * u, 0)):
            s.note(inst, pitch(t) + off, t, L + .1, g=g, swell=(.7, 1.1), glide=pitch(min(b, t + L + .1)) - pitch(t), att=.05, rel=.1, loud=u > .45, pan=p)
        t += .5
    s.end()
climb("5 strings climb", B5, OP, -18); climb("7-8 strings climb, to the throw", PR, LG, -13)
# ==== 9: no music: a single low cello note that bends down
a, z = FR(9, "B"), S(10); s = Seg("9 one low cello note, bends down", a, -22, z, damp=.3, pres=1.4); s.note("vcs", "E2", a, z - a, g=.7, swell=(.5, .9), glide=-2.2, att=.25, rel=.35); s.end()
# ==== 12: one low string, soft
a = Q["die12"]; z = min(S(13), a + 2.4); s = Seg("12 one low string", a, -24, z, damp=.6, pres=1.4); s.note("vcs", "D2", a, z - a, g=.6, swell=(.9, .4), att=.15, rel=.5); s.end()
# ==== 13: a deep heartbeat drum very soft at 60; at the window framing one warm high string note
s = Seg("13 heartbeat 60", S(13, .25), -28, S(14), damp=.2, stem="drums"); t = S(13, .25)
while t < S(14) - .35: s.drum(hc.BD % "mp_1", t, .6, dur=.7, rate=.75, fade=.3); s.drum(hc.BD % "mp_1", t + .28, .35, dur=.6, rate=.7, fade=.3); t += 1.0
s.end()
a, z = FR(13, "C"), S(14); s = Seg("13 one warm high note", a, -25, z + .2, damp=.5); s.note("vas", "E5", a, z + .2 - a, g=.5, swell=(.4, 1), att=.35, rel=.5); s.note("vns", "E5", a + .1, z - a, g=.25, swell=(.3, 1), att=.5, rel=.5); s.end()
# ==== 15: one tender guitar note
a = Q["drop15"] + .35; x = pluck(midi("E4"), 1.9, .8); y = pluck(midi("A3"), 1.9, .35); x[:len(y)] += y; z = min(len(x), int((Q["breath16"] - .35 - a) * SR)); x = x[:z]; x[-int(.3 * SR):] *= np.linspace(1, 0, int(.3 * SR))
x = x + .16 * fftconvolve(x, IR)[:len(x)]; lay("gtr", a, lvl(np.stack([x, x], 1), -23)); ROWS.append(("15 one tender note", round(a, 3), round(a + z / SR, 3), -23))
# ==== 17-19: strings very low, two notes, a tone higher with every picture, until down19
pics = [S(17), FR(17, "B"), S(18), FR(18, "B"), S(19), Q["down19"]]
for k in range(len(pics) - 1):
    a, z = pics[k], pics[k + 1]; last = k == len(pics) - 2
    s = Seg(f"17-19 two low notes, step {k + 1}", a, -26 + 2.6 * k, z + (0 if last else .08), damp=.006 if last else .08, pres=1.8)
    bows(s, "cbs", midi("E2") + 2 * k, a, z + .08, step=1.5, g=.6, lo=.75, loud=k > 2); bows(s, "vcs", midi("B2") + 2 * k, a, z + .08, step=1.3, g=.45, lo=.7, loud=k > 2); s.end()
# ==== 22: one low cello line, sad
a, z = S(22, .15), S(23); d = (z - a) / 5.6; s = Seg("22 the sad cello line", a, -19, z, damp=.4, pres=1.4); t = a
for n, k in (("A3", 1.4), ("G3", .8), ("F3", 1.1), ("E3", 1.0), ("D3", 1.3)): s.note("vcs", n, t, k * d + .12, g=.6, swell=(.7, 1), att=.12, rel=.18); t += k * d
s.end()
# ==== 24-26: the same two bars, slower, the B string flat; it stops on a wrong note at face26
GTR24 = guitar("24-26 the bar, out of tune", Q["still24"] + .1, 66, Q["face26"], -21, flat=.35, last=("C5", .42))
# ==== 26: one very low bowed note begins
a, z = Q["face26"], S(27) + .4; s = Seg("26 one very low note", a, -18, z, damp=.3, pres=1.8); s.note("cbs", "E1", a, z - a, g=.7, swell=(.25, 1), att=.3, rel=.3); s.note("vcs", "E2", a + .2, z - a - .2, g=.35, swell=(.2, 1), att=.4, rel=.3); s.end()
# ==== 27: bowed metal rises under the voice; the biggest dread; cut off into silence at 28
a, z = Q["smile27"][0], S(28); d = z - a
s = Seg("27 bowed metal", a, -14, z, damp=.008, stem="metal")
for n, g, r, p in ((13, .5, .8, -.5), (20, .45, 1.0, .5), (7, .4, .6, 0)): s.drum(BOWC % n, a, g, dur=d, rate=r, swell=(.12, 1.5), fade=.004, pan=p)
for k, (n, r, g) in enumerate(((2, 1.0, .35), (1, .75, .4))): s.drum(BOWI % (n, 1 if n == 2 else 2), a + .5 + k * 1.4, g, dur=d - .5 - k * 1.4, rate=r, swell=(.2, 1.4), fade=.004, pan=.4 - .8 * k)
s.end()
s = Seg("27 the strings under it", a, -15, z, damp=.008, pres=1.2)
for inst, n, u0, g, gl, p in (("cbs", "E2", 0, .8, 0, 0), ("cb", "F2", .08, .6, 0, .1), ("vc", "B2", .2, .5, 1, -.3), ("vc", "C3", .3, .45, 1, .3), ("vln", "E5", .5, .35, 2, -.4), ("vln", "F5", .65, .35, 2, .4), ("tbn", "E2", .7, .5, 0, -.2), ("horn", "F3", .75, .45, 0, .2)):
    s.note(inst, n, a + u0 * d, (1 - u0) * d, g=g, swell=(.15, 1.4), glide=gl, att=.3, rel=.004, loud=u0 > .4, pan=p)
s.drum(hc.ROLL % (3, "v5"), a + .55 * d, .5, dur=.45 * d, swell=(.05, 1.2), fade=.004); s.end()

SC = {}; TMP = ROOT + "/out/legend-ce/snd/score"; os.makedirs(TMP, exist_ok=True)
for k, o in STEMS.items():
    g = min(1.0, .89 / (np.abs(o).max() + 1e-9)); SC[k] = round(float(g), 4); tmp = f"{TMP}/{k}.wav"; wavfile.write(tmp, SR, (o * g).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "3", f"{HERE}/{k}.ogg"], check=True)
json.dump({"end": END, "cues": Q, "scale": SC, "guitar": {"shot4_bpm": round(bpm, 1), "shot4": GTR4, "shot24": GTR24}, "segments": ROWS}, open(HERE + "/score.json", "w"), indent=0)
for r in ROWS: print(f"{r[0]:36s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]} dB")
print("scale", SC, "| guitar shot 4 at", round(bpm), "bpm, last notes before the cut", GTR4[-3:])
