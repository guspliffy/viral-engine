#!/usr/bin/env python3
# The Unquiet Grave: THE SCORE, a tune with holes (22 Dec 2026). Notes played with recorded instruments (VSCO 2 CE, CC0, https://github.com/sgossner/VSCO-2-CE), no synth, no hum.
#   python3 storyboards/series/legend/unquiet-grave/unquiet-grave-score.py <VSCO folder> [outdir]   -> fiddle.wav, strings.wav, drums.wav (48 kHz stereo, the board's 1x clock from timing.json)
# TUNE = "Cold Blows the Wind" (Shropshire), noted by Lucy Broadwood, English County Songs, London 1893 (folkinfo.org no. 774): traditional, out of copyright. F minor there, G minor here.
# RULE: every tear takes notes out of the melody, the time goes on (holes, not a shorter tune). After the onion only single notes. Whole again in shot 28, for the first time on TWO fiddles, cut before the last note.
import json, os, re, sys, warnings
warnings.filterwarnings("ignore")
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__)); V = sys.argv[1]; OUT = sys.argv[2] if len(sys.argv) > 2 else "out/legend-unquiet-grave/score"; os.makedirs(OUT, exist_ok=True)
SR = 48000; TJ = json.load(open(HERE + "/timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END = TJ["end"]
S = lambda n, s=0.0: SH[n]["t0"] + s
E = lambda n, s=0.0: SH[n]["t1"] + s
def FR(n, k, s=0.0): return next(f[1] for f in SH[n]["framings"] if f[0] == k) + s
def W(i, k, s=0.0): return TJ["lines"][i]["words"][k][1] + s
VE = lambda i, s=0.0: TJ["lines"][i]["voEnd"] + s
PC = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
TURN, SNAP = .78, 3.75      # read off the finished picture: her face comes round (23), both heads snap to us (28)
def midi(n): m = re.match(r"([A-G])([#b]?)(\d)$", n); return PC[m[1]] + {"#": 1, "b": -1, "": 0}[m[2]] + 12 * (int(m[3]) + 1)
INST = {  # folder, name pattern -> note, quiet / loud tags, octave the file names are off
  "fid": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)\.", "p", "f", 0), "fidt": ("Strings/Solo Violin/Trem", r"_([A-G]#?\d)_(\w+?)[_.]", None, None, 0),
  "vc": ("Strings/Cello Section/susvib", r"_([A-G]#?\d)_(v1|v3)_1", "v1", "v3", 12), "vct": ("Strings/Cello Section/trem", r"_([A-G]#?\d)_(v1|v2)_", "v1", "v2", 12),
  "cb": ("Strings/Solo Contrabass/SusVib", r"_([A-G]#?\d)_(v1|v3)_", "v1", "v3", 12), "cbt": ("Strings/Solo Contrabass/Trem", r"_([A-G]#?\d)_(\w+?)[_.]", None, None, 12), "vlt": ("Strings/Violin Section/Trem", r"_([A-G]#?\d)_(v1|v2)", "v1", "v2", 12) }
BANK, CACHE = {}, {}
for k, (d, pat, q, l, o) in INST.items():
    for f in sorted(os.listdir(f"{V}/{d}")):
        m = re.search(pat, f)
        if m: BANK.setdefault(k, []).append((midi(m[1]) + o, m[2], f"{V}/{d}/{f}"))
def load(p):
    if p in CACHE: return CACHE[p]
    r, a = wavfile.read(p); a = a.astype(np.float64) / (2147483648 if a.dtype == np.int32 else 32768 if a.dtype == np.int16 else 1)
    if a.ndim == 1: a = np.stack([a, a], 1)
    e = np.abs(a).max(1); on = int(np.argmax(e > 0.05 * e.max())); a = a[max(0, on - int(.012 * r)):]
    a = a / (np.sqrt((a[int(.3*r):int(1.6*r)] ** 2).mean()) + 1e-9) * 0.08 if len(a) > r * 1.7 else a / (np.abs(a).max() + 1e-9) * 0.5
    CACHE[p] = (r, a); return CACHE[p]
N = int((END + 3) * SR); BUS = {b: np.zeros((N, 2)) for b in ("fiddle", "strings", "drums")}
def put(bus, x, t, g, pan=0.0):
    i = int(t * SR); 
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), N - i); 
    if n > 0: BUS[bus][i:i+n] += x[:n] * g * np.array([min(1, 1 - pan), min(1, 1 + pan)])
def tone(inst, note, dur, loud=False, att=.05, rel=.18, cents=0.0, glide=None, start=0.0, swell=None):
    m = midi(note) if isinstance(note, str) else note; _, _, q, l, _ = INST[inst]; tag = l if loud else q
    c = [b for b in BANK[inst] if tag is None or b[1] == tag] or BANK[inst]; b = min(c, key=lambda z: abs(z[0] - m)); r, a = load(b[2])
    n = int(dur * SR); st = np.full(n, 2 ** ((m - b[0] + cents / 100) / 12) * r / SR)
    if glide: st *= 2 ** (np.interp(np.arange(n) / SR, *glide) / 12)       # ([s...], [semitones...])
    pos = np.cumsum(st) + start * r; L = len(a) - 2
    lo, hi = int(.9 * r), max(int(1.8 * r), L - int(.6 * r))
    if pos[-1] > hi: span = hi - lo; over = pos > hi; z = (pos[over] - hi) % (2 * span); pos[over] = np.where(z < span, hi - z, lo + z - span)    # swing back and forth inside the held note
    i = np.clip(pos.astype(int), 0, L); fr = (pos - i)[:, None]; x = a[i] * (1 - fr) + a[i + 1] * fr
    env = np.minimum(1, np.arange(n) / max(1, att * SR)) * np.minimum(1, (n - np.arange(n)) / max(1, rel * SR)); env = np.sin(env * np.pi / 2) ** 1.5
    if swell: env = env * np.interp(np.arange(n) / SR, *swell)
    return x * env[:, None]
# ---- the tune, G minor, 6/8: (eighths, note); | between bars only for reading
A1 = [(1,"D4"), (2,"G4"),(1,"F#4"),(2,"G4"),(1,"A4"), (2,"Bb4"),(.5,"Bb4"),(.5,"C5"),(2,"D5"),(.5,"Bb4"),(.5,"C5"), (2,"D5"),(.5,"C5"),(.5,"Bb4"),(2,"C5"),(.5,"Bb4"),(.5,"G4"), (3,"G4")]
A2 = [(1,"D4"), (1,"G4"),(1,"G4"),(.5,"F#4"),(.5,"F#4"),(2,"G4"),(1,"A4"), (2,"Bb4"),(.5,"Bb4"),(.5,"C5"),(2,"D5"),(.5,"Bb4"),(.5,"C5"), (2,"D5"),(.5,"C5"),(.5,"Bb4"),(2,"C5"),(.5,"Bb4"),(.5,"G4"), (3,"G4")]
B1 = [(1,"D5"), (2,"F5"),(1,"D5"),(2,"C5"),(1,"Bb4"), (2,"C5"),(.5,"D5"),(.5,"E5"),(2,"D5"),(.5,"D5"),(.5,"C5"), (2,"Bb4"),(1,"A4"),(2,"G4"),(1,"F#4"), (3,"G4")]
A3 = A1[:-3] + [(.5,"Bb4"),(1.5,"A4"),(1,"G4"),(3,"G4")]
seed = [11]
def rnd(): seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647
def play(notes, t, ei, gone=(), g=1.0, loud=False, pan=-.1, up=0, late=0.0, cents=0.0, until=1e9):
    for k, (ln, nt) in enumerate(notes):
        d = ln * ei
        if k not in gone and t < until: 
            dd = min(d * 1.04 + .05, until - t); m = midi(nt) + up
            grace = ([0, .055, .09], [-1.0, -.15, 0]) if ln >= 2 and rnd() > .45 else None      # a small slide into the long notes, as a village fiddler does
            put("fiddle", tone("fid", m, dd, loud, att=.05 if ln >= 1 else .025, rel=.1 if until - t > d else .004, cents=cents + (rnd() - .5) * 9, glide=grace, start=.04 + .05 * rnd()), t + late + (rnd() - .5) * .018, g * (1.0 if ln >= 1 else .86), pan)
        t += d
    return t
EI = .345
# 1-5: phrase by phrase; the tears of 2, 3 and 5 take notes away
t = play(A1, .02 - EI + .345, EI, g=1.0)                                      # whole, from the first frame
t = play(A2, t, EI, gone=(4, 5, 10, 11), g=.95)
stop6 = VE("L08", -.35)                                                       # the tune stops at "morning"
t = play(B1, t, EI, gone=(2, 6, 7, 12), g=.95, until=stop6)
# 7: only the end of the phrase, sinking
play([(2,"Bb4"),(1,"A4"),(2,"G4"),(1,"F#4")], S(7, .35), EI * 1.25, gone=(1,), g=.7)
# 8: silence round the one tear. 9: more holes, slower
t = play(A1, S(9, .15), EI * 1.08, gone=(3, 5, 6, 8, 9, 11, 12, 14), g=.8, until=FR(9, "B", 1.2))
play([(3,"D5"),(2,"C5"),(1,"Bb4")], S(10, .1), EI, gone=(1,), g=.75, until=E(10))
play([(2,"Bb4")], S(13, .25), EI, g=.5); play([(3,"A4")], W("L14", 8, .1), EI, g=.5)
play([(1,"D4"),(2,"G4"),(1,"A4"),(4,"G4")], S(14, .4), EI * 1.2, gone=(2,), g=.6)
play([(3,"D5")], S(15, .15), EI, g=.55); play([(3,"G4")], W("L16", 3, 0), EI, g=.5)
# 20: one note a night, warm
for w, nt in ((0, "Bb4"), (2, "C5"), (4, "D5")): put("fiddle", tone("fid", nt, 1.5, att=.12, rel=.7), W("L20", w, .1), .75, -.1)
# 23: almost only holes
for s, nt, d in ((.25, "G4", 1.0), (W("L23", 4) - S(23) + .5, "Bb4", .7), (E(23) - S(23) - .7, "A4", .8)): put("fiddle", tone("fid", nt, d, att=.1, rel=.35, cents=-8), S(23, s), .6, -.1)
# 28: whole, two fiddles, cut dead before the last note
last = [(2,"Bb4"),(.5,"Bb4"),(.5,"C5"),(2,"D5"),(.5,"Bb4"),(.5,"C5"), (2,"D5"),(.5,"C5"),(.5,"Bb4"),(.5,"Bb4"),(1.5,"A4"),(1,"G4")]
ei28 = (END - S(28, .12)) / 12.0
play(last, S(28, .12), ei28, g=1.1, loud=True, pan=-.35, until=END - .005)
play([(l, midi(q) - (3 if q in ("Bb4", "D5") else 4)) if 0 else (l, q) for l, q in last], S(28, .12), ei28, g=.62, pan=.4, up=-12, late=.03, cents=6, until=END - .035)
# ---- low strings, high ice, drums: only where the story turns. held(note, from, to, gain, from-to swell)
def held(inst, note, a, b, g, sw=(.3, 1.0), att=.4, rel=.5, pan=0.0, loud=False, gl=None): put("strings", tone(inst, note, b - a, loud, att, rel, swell=([0, b - a], list(sw)), glide=gl), a, g, pan)
def chord(inst, ns, a, b, g, **k):
    for i, q in enumerate(ns): held(inst, q, a, b, g * (.9 if i else 1), pan=(i - (len(ns) - 1) / 2) * .35, **k)
chord("vc", ["G2", "D3"], S(1), S(5, .8), .42, sw=(.5, .8), att=.05)                                  # a floor under the fiddle from frame 0
chord("vc", ["Eb3", "Bb3"], S(4, .1), S(5, .8), .3); chord("vc", ["C3", "G3"], S(5, .7), VE("L06"), .45); held("cb", "C2", S(5, .7), S(6), .5)
chord("vc", ["D3", "A3"], S(6, .2), stop6, .4, sw=(.5, 1)); held("cb", "D2", W("L08", 5), stop6, .5)
chord("vc", ["G2", "Eb3"], S(7), E(7, -.2), .42, sw=(.9, .3))
chord("vlt", ["F#5", "G5", "Ab5"], FR(8, "B", -.02), E(8, .1), .75, sw=(1, .5), att=.01, loud=True); chord("cbt", ["F#1", "G1"], FR(8, "B", -.02), E(8, .1), .9, sw=(1, .6), att=.01)   # her eyes
held("cb", "G1", S(9), FR(9, "B"), .5); chord("vct", ["G2", "Ab2"], FR(9, "B", -.1), E(9), .75, sw=(.15, 1.25), att=.3, rel=.1); held("vlt", "D5", FR(9, "B", .5), E(9), .4, sw=(0, 1), rel=.08)
chord("vc", ["Eb3", "G3"], S(10), E(10), .35); held("cb", "Ab1", S(10, .9), E(11), .6, sw=(.2, 1))
chord("vlt", ["C5", "Db5"], S(11, .1), S(12, .2), .4, sw=(.1, 1), rel=.12)
chord("vct", ["C3", "Db3"], FR(13, "A") if "framings" in SH[13] else W("L14", 7, .12), W("L14", 7, .95), .9, sw=(1.2, .5), att=.01, loud=True); held("vlt", "G5", W("L14", 7, .12), W("L14", 7, 1.1), .6, sw=(1.1, .2), att=.01)    # the snap of her head
chord("vc", ["G2", "Bb2"], S(14, .2), E(14), .4, sw=(.9, .3)); held("vc", "D3", S(15), FR(15, "B"), .3)
chord("cbt", ["C#2", "D2"], S(16, .75), S(17, .1), .6, sw=(.1, 1), rel=.05)
chord("vct", ["C#3", "D3", "G#3"], S(17, .13), S(18), .85, sw=(1.3, .75), att=.01, rel=.2, loud=True); chord("vlt", ["G#5", "A5"], S(17, .13), S(17, 1.6), .7, sw=(1.2, .2), att=.01, loud=True); held("cb", "C#2", S(17, .13), S(18), .8)
b18 = FR(18, "B"); chord("vct", ["G2", "Ab2", "D3"], S(18), b18, .9, sw=(.4, 1.5), att=.2, rel=.03, loud=True); chord("vlt", ["D5", "Eb5", "Ab5"], S(18, .5), b18, .7, sw=(.1, 1.4), rel=.03, loud=True, gl=([0, b18 - S(18, .5)], [-2, 1]))
for i in range(int((E(18) - b18) / .19)): held("vct", "C2" if i % 4 else "Db2", b18 + i * .19, b18 + i * .19 + .17, 1.25, sw=(1, .6), att=.008, rel=.05, loud=True)   # he crawls
chord("vlt", ["Ab4", "D5"], b18, E(18), .55, sw=(.6, 1.2), rel=.03, loud=True)
chord("vc", ["G2", "D3", "Bb3"], S(19, .1), FR(19, "B"), .35, sw=(.8, .3), att=.2)
chord("vc", ["Eb3", "Bb3"], S(20, .1), W("L20", 4), .34, att=.3); chord("vc", ["G2", "D3", "B3"], W("L20", 4), E(20, -.1), .4, att=.3)                                  # G major on the third night: hope
held("cb", "F#1", S(21, .1), E(21), .65, sw=(.1, 1)); chord("vct", ["F#2", "G2"], W("L21", 6), E(21, .1), .6, sw=(.1, 1), rel=.1)
chord("vlt", ["C#5", "D5"], S(22, .05), S(22, 1.0), .5, sw=(1, .1), att=.01); chord("vc", ["G2", "Bb2"], S(23), E(23), .36, sw=(.6, .9)); held("vc", "Eb3", W("L23", 5), E(23), .34)
# 22-23 she is in his bed (the scariest stretch): a cluster creeps up behind him, breaks on her face, and lies under her calm voice
chord("vct", ["F#2", "G2", "C#3"], S(22, .5), S(23, TURN), .62, sw=(.12, 1.25), att=.5, rel=.03); chord("vlt", ["C#5", "D5", "Ab4"], S(22, 1.7), S(23, TURN), .46, sw=(.03, 1.1), att=.6, rel=.03, gl=([0, S(23, TURN) - S(22, 1.7)], [-3, 0]))
chord("vct", ["G2", "Ab2", "D3", "G#3"], S(23, TURN), S(23, TURN + 1.3), .95, sw=(1.4, .25), att=.01, rel=.3, loud=True); chord("vlt", ["G5", "Ab5"], S(23, TURN), S(23, TURN + .9), .6, sw=(1.2, .1), att=.01, rel=.3, loud=True)
chord("cbt", ["F#1", "G1"], S(23, TURN + .2), E(23), .7, sw=(.5, 1.1), att=.3, rel=.3)
chord("vct", ["C2", "Db2", "G2"], S(28, SNAP), END, 1.1, sw=(1.4, 1.1), att=.008, rel=.004, loud=True); chord("vlt", ["Ab5", "A5"], S(28, SNAP), END, .5, sw=(1.2, .9), att=.008, rel=.004, loud=True)   # both heads snap to us
c24 = FR(24, "C"); held("cb", "D2", S(24), c24 + .75, .85, sw=(.4, 1.5), att=.3, rel=.02, gl=([0, c24 + .75 - S(24)], [0, -2])); chord("vct", ["D3", "Eb3"], FR(24, "B"), c24 + .75, .6, sw=(.1, 1.5), rel=.02)      # one low string, cut with the candle
chord("vlt", ["Eb5", "E5"], S(26, 1.4), E(26), .42, sw=(.05, 1.1), rel=.02)
chord("vc", ["G2", "D3"], S(28, .12), END, .4, sw=(.7, .9), att=.08, rel=.004)
# ---- drums (recorded bass drum, timpani, gong)
def drum(f, t, g, d=2.6, rate=1.0):
    r, a = load(f"{V}/VSCO 1 Percussion/{f}" if not f.startswith("Perc") else f"{V}/{f}"); n = int(min(d, len(a) / r / rate - .01) * SR); p = np.arange(n) * r * rate / SR; i = p.astype(int); fr = (p - i)[:, None]; x = a[i] * (1 - fr) + a[np.minimum(i + 1, len(a) - 1)] * fr
    x = x * np.minimum(1, (n - np.arange(n)) / (.4 * SR))[:, None]; put("drums", x, t - .012, g)
BD = "drums/bass/bdrum_%s.wav"
drum(BD % "ff_1", S(1, .02), .9); drum(BD % "mp_1", S(2, .14), .55); drum(BD % "ff_1", FR(8, "B", -.02), 1.0)
for i in range(7):                                                                                      # her late hand: a heart, slower and slower
    q = FR(9, "B", .05) + i * .62 + i * i * .015
    if q < E(9, -.3): drum(BD % "mp_1", q, .5 + .05 * i, 1.0); drum(BD % "p_1" if os.path.exists(f"{V}/VSCO 1 Percussion/drums/bass/bdrum_p_1.wav") else BD % "mp_2", q + .19, .3, .8)
drum(BD % "ff_1", W("L14", 7, .12), .7); drum(BD % "fff_1", S(17, .13), 1.0); drum("varMetal/Gong/gong_hit_f.wav", S(17, .13), .4, 3.5, .8)
drum(BD % "fff_2", S(18), 1.15); drum(BD % "fff_1", W("L18", 4, 0), .9)
for i in range(int((E(18) - b18) / .38)): drum(BD % ("fff_1" if i % 2 == 0 else "ff_1"), b18 + i * .38, 1.0 if i % 2 == 0 else .65, 1.2)
drum(BD % "fff_1", S(23, TURN), .95); drum("varMetal/Gong/gong_hit_f.wav", S(23, TURN), .22, 2.5, .7); drum(BD % "fff_2", S(28, SNAP), 1.1); drum(BD % "f_1", W("L21", 6), .7); drum(BD % "ff_1", FR(24, "C", .74), 1.0); drum(BD % "mp_1", S(27, .16), .6); drum(BD % "ff_1", S(28, .14), .8)
# ---- a room round it, soft low cut, and out
ir_n = int(1.5 * SR); rng = np.random.RandomState(5); ir = rng.randn(ir_n, 2) * np.exp(-np.arange(ir_n) / SR * 4.2)[:, None]; ir = sosfilt(butter(2, [250, 5200], "band", fs=SR, output="sos"), ir, axis=0); ir /= np.sqrt((ir ** 2).sum(0))
for b, wet, hp in (("fiddle", .16, 170), ("strings", .2, 42), ("drums", .1, 32)):
    x = BUS[b]; x = x + wet * np.stack([fftconvolve(x[:, c], ir[:, c])[:N] for c in (0, 1)], 1); x = sosfilt(butter(2, hp, "high", fs=SR, output="sos"), x, axis=0)[:int(END * SR)]; x[-int(.004 * SR):] *= np.linspace(1, 0, int(.004 * SR))[:, None]
    p = np.abs(x).max(); x = x * (.7 / p); wavfile.write(f"{OUT}/{b}.wav", SR, (x * 32767).astype(np.int16)); print(b, "peak was", round(p, 3), "rms", round(20 * np.log10(np.sqrt((x ** 2).mean())), 1), "dB", round(len(x) / SR, 2), "s")
