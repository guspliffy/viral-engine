#!/usr/bin/env python3
# "Who is crying?" (The Unquiet Grave redo): THE SCORE, 25 Dec 2026. The first film's tune and players, new music for the new story. Notes played with recorded instruments (VSCO 2 CE, CC0, https://github.com/sgossner/VSCO-2-CE), no synth, no hum.
#   python3 storyboards/series/legend/unquiet-grave-redo/ugr-score.py <VSCO folder> [outdir]   -> fiddle.wav, strings.wav, drums.wav (48 kHz stereo, the board's 1x clock from timing.json)
# TUNE = "Cold Blows the Wind" (Shropshire), noted by Lucy Broadwood, English County Songs, London 1893 (folkinfo.org no. 774): traditional, out of copyright. F minor there, G minor here.
# RULE: every drip takes notes out of the tune (holes, not a shorter tune). It stops at the sob. Nothing at all in shot 17. Two fiddles play it whole for the first time when Tom sings Nell to sleep (22). It never gets its last note.
import json, os, re, sys, warnings
warnings.filterwarnings("ignore")
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__)); V = sys.argv[1]; OUT = sys.argv[2] if len(sys.argv) > 2 else "out/legend-unquiet-grave-redo/score"; os.makedirs(OUT, exist_ok=True)
SR = 48000; TJ = json.load(open(HERE + "/timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END = TJ["end"]
S = lambda n, s=0.0: SH[n]["t0"] + s
E = lambda n, s=0.0: SH[n]["t1"] + s
def FR(n, k, s=0.0): return next(f[1] for f in SH[n]["framings"] if f[0] == k) + s
def W(i, k, s=0.0): return TJ["lines"][i]["words"][k][1] + s
VE = lambda i, s=0.0: TJ["lines"][i]["voEnd"] + s
PC = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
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
def hit(t, g=1.0, k="ff_1"): drum(BD % k, t, g)
def held(inst, note, a, b, g, sw=(.3, 1.0), att=.4, rel=.5, pan=0.0, loud=False, gl=None): put("strings", tone(inst, note, b - a, loud, att, rel, swell=([0, b - a], list(sw)), glide=gl), a, g, pan)
def chord(inst, ns, a, b, g, **k):
    for i, q in enumerate(ns): held(inst, q, a, b, g * (.9 if i else 1), pan=(i - (len(ns) - 1) / 2) * .35, **k)
# ---- drums (recorded bass drum, timpani, gong)
def drum(f, t, g, d=2.6, rate=1.0):
    r, a = load(f"{V}/VSCO 1 Percussion/{f}" if not f.startswith("Perc") else f"{V}/{f}"); n = int(min(d, len(a) / r / rate - .01) * SR); p = np.arange(n) * r * rate / SR; i = p.astype(int); fr = (p - i)[:, None]; x = a[i] * (1 - fr) + a[np.minimum(i + 1, len(a) - 1)] * fr
    x = x * np.minimum(1, (n - np.arange(n)) / (.4 * SR))[:, None]; put("drums", x, t - .012, g)
BD = "drums/bass/bdrum_%s.wav"

# ---- 1-3 the tune, whole, from the first frame; the drop (3) takes notes away
t = play(A1, .02 - EI + .345, EI, g=1.0)
chord("vc", ["G2", "D3"], S(1), S(4), .42, sw=(.5, .8), att=.05); chord("vc", ["Eb3", "Bb3"], S(3, .4), FR(4, "B"), .34); hit(S(1, .02), .9); hit(S(3, .36), .6, "mp_1")
# ---- 4 a tear falls into the grass: the music holds its breath, then her eyes
b4 = FR(4, "B"); eye = W("L03", 6, 0); held("cb", "G1", S(4, .1), b4 + .1, .55, sw=(.3, 1), rel=.06)
chord("vct", ["F#2", "G2"], W("L03", 5), eye, .6, sw=(.1, 1.2), rel=.02); chord("vlt", ["F#5", "G5", "Ab5"], eye, E(4, .1), .8, sw=(1.1, .4), att=.01, loud=True); chord("cbt", ["F#1", "G1"], eye, E(4, .15), .9, sw=(1, .5), att=.01); hit(eye, 1.0)
# ---- 5 the tune again with holes, until somebody sobs behind the wall
sob = SH[5]["sob"]; t = play(A2, S(5, .1), EI, gone=(1, 4, 5, 9), g=.8, until=sob); chord("vc", ["G2", "Bb2"], S(5), sob, .38, sw=(.7, .9), rel=.03)
held("vlt", "D5", sob + .3, E(6), .42, sw=(.05, 1), att=.3, rel=.05); held("cb", "F#1", sob + .4, E(6), .6, sw=(.1, 1))
# ---- 6-7 the kiss: a tremolo flutters like the moth and stops when it lands
b7 = FR(7, "B"); chord("vlt", ["Ab4", "D5"], S(7, .1), W("L06", 4, .3), .5, sw=(.2, 1.1), rel=.03, gl=([0, 2], [-2, 1])); chord("vct", ["G2", "C#3"], S(7, .2), b7, .55, sw=(.3, 1.1), rel=.03)
hit(b7 + .16, .9); chord("cbt", ["C#2", "D2"], b7 + .16, S(8, .1), .8, sw=(1, .4), att=.01)
# ---- 8 at the door: a slow heart
held("cb", "Ab1", S(8), E(8, .05), .75, sw=(.5, 1.2), att=.05, rel=.03); [hit(S(8, u), g, "mp_1") for u, g in ((.1, .6), (.3, .35), (.8, .65), (1.0, .4))]
# ---- 9 his shout cuts it; her mouth comes down to his eye
b9 = FR(9, "B"); chord("vct", ["G2", "Ab2", "D3"], b9, E(9), .8, sw=(.1, 1.3), att=.3, rel=.03); held("vlt", "Ab5", b9 + .5, E(9), .42, sw=(0, 1.1), rel=.03, gl=([0, E(9) - b9 - .5], [-3, 0]))
# ---- 10 the onion: basses creep, cut on the knife; a last high thread on the dry eye
cut = SH[10]["cut"]; chord("cbt", ["C#2", "D2"], S(10, .1), cut, .6, sw=(.2, 1.1), rel=.02); hit(cut, .7); held("vlt", "C5", FR(10, "B"), E(10), .5, sw=(.3, 1.1), rel=.05); held("vc", "Ab2", FR(10, "B"), E(10), .5, sw=(.3, 1))
# ---- 11 three soft notes, too kind
# ---- 12 candle out: only the bass; the open door
held("cb", "F#1", S(12, .45), S(31), .8, sw=(.1, 1.1), att=.3); chord("vlt", ["C#5", "D5"], FR(12, "B"), S(30, .3), .36, sw=(.1, .9), rel=.1)
# ---- 30-33 a heart, and one low thread that climbs while her feet come nearer
[hit(S(30, u), g, "mp_1") for u, g in ((.1, .5), (.32, .3), (.9, .55), (1.12, .3))]
held("cb", "G1", S(31, .1), S(33), .55, sw=(.2, 1), att=.4, rel=.05, gl=([0, S(33) - S(31, .1)], [0, 1])); held("vlt", "G5", VE("L23"), S(38, 1.0), .34, sw=(.05, 1.2), att=.6, rel=.01, gl=([0, S(38, 1.0) - VE("L23")], [-2, 1])); [hit(S(33, u), g, "mp_1") for u, g in ((.1, .6), (.32, .35), (.95, .65), (1.17, .4), (1.75, .7), (1.97, .45))]
chord("vct", ["G2", "Ab2"], S(33), S(38, 1.0), .5, sw=(.2, 1.2), att=.4, rel=.01)
# ---- 38 the clatter cuts everything; 45 the tune dares to begin again and breaks off
play([(1, "D4"), (2, "G4"), (1, "F#4"), (2, "G4"), (1, "A4"), (2, "Bb4")], S(38, 2.1), .33, g=.62, until=E(45, -.58)); held("vc", "G2", S(45), E(45, -.58), .34, sw=(.3, .8), rel=.02)
# ---- 39 the hair: a cluster that creeps upward with it, gone at the hanging tear (34, 35: nothing)
chord("vct", ["C#3", "D3", "Eb3"], E(45, -.55), E(39), .75, sw=(.15, 1.5), att=.5, rel=.02, gl=([0, E(39) - E(45, -.55)], [-3, 3])); chord("vlt", ["Ab4", "A4"], S(39, .6), E(39), .5, sw=(.05, 1.4), att=.6, rel=.02, gl=([0, E(39) - S(39, .6)], [-2, 4])); held("cb", "C#2", S(39), E(39), .6, sw=(.2, 1.1), rel=.02)
# ---- 36 the cloth is torn up; 14 her lips, his hand
h36 = S(36, .02); hit(h36, 1.2, "fff_1"); chord("vct", ["F#2", "G2", "C#3"], h36, W("L11", 0), .95, sw=(1.5, .5), att=.004, rel=.02, loud=True); chord("vlt", ["G5", "Ab5", "D6"], h36, S(36, 1.1), .75, sw=(1.3, .2), att=.004, rel=.2, loud=True, gl=([0, 1.1], [2, -2]))
sh = W("L11", 0); hit(S(14, .02), .9); chord("vct", ["G2", "Ab2", "D3"], sh, E(14), .7, sw=(1.2, .3), att=.01, rel=.1); held("cb", "C#2", sh, E(14), .6, sw=(1, .3), att=.01)
# ---- 15 "I'm not crying for Rose.": two bare notes; 16 the tear goes through both hands
play([(4, "G4")], S(15, .15), EI, g=.6); play([(4, "F#4")], TJ["lines"]["L12"]["voEnd"] + .05, EI, g=.6, until=E(15)); held("vc", "Eb3", S(15), E(15), .36, sw=(.7, .9))
h16 = S(16, .26); hit(h16, 1.1, "fff_1"); drum("varMetal/Gong/gong_hit_f.wav", h16, .35, 1.4, .8); chord("vct", ["C#3", "D3", "G#3"], h16, E(16, -.02), .9, sw=(1.3, .5), att=.01, rel=.02, loud=True); chord("vlt", ["G#5", "A5"], h16, E(16, -.02), .6, sw=(1.1, .5), att=.01, rel=.02, loud=True)
# ---- 37 one bare bass note under the crawl; 17 NOTHING.
held("cb", "Eb2", S(37), E(37), .45, sw=(.6, .1), att=.1, rel=.3)
# ---- 18 his chest: the light comes through him
r18 = FR(18, "B"); chord("vc", ["G2", "D3", "Bb3"], S(18, .1), r18, .42, sw=(.1, 1), att=.4, rel=.02); held("vlt", "D5", S(18, .7), r18, .4, sw=(.1, 1), rel=.02); hit(r18 - .02, .95); chord("vct", ["G2", "Ab2", "D3"], r18, E(18), .55, sw=(1.2, .4), att=.01, rel=.1)
# ---- 19 the kiss a week ago, warm; it goes grey
b19 = FR(19, "B"); chord("vct", ["Eb3", "Bb3", "G3"], S(19), b19, .6, sw=(.5, 1.1), att=.05, gl=([0, b19 - S(19)], [0, -3])); held("cb", "C#2", S(19, .2), E(19, -.1), .7, sw=(.1, 1))
chord("vlt", ["Eb5", "E5"], b19, E(19), .42, sw=(.1, 1), rel=.05); held("vct", "G2", W("L15", 4), E(19), .6, sw=(.4, 1.1), rel=.05)
# ---- 21 the bed: safe, then it sinks twice
chord("vc", ["Eb3", "Bb3"], S(21, .05), W("L16", 8), .36, att=.3); hit(W("L16", 0, .4), .7, "mp_1"); held("cb", "Eb2", W("L16", 0, .3), W("L16", 8), .5, sw=(1, .4)); hit(W("L16", 8, .3), 1.0); chord("cbt", ["F#1", "G1"], W("L16", 8, .1), E(21, .05), .9, sw=(1, .6), att=.05); held("vlt", "D5", W("L16", 8, .2), E(21), .34, sw=(.1, 1))
# ---- 40 her fingers; 41 the lullaby finds its first notes; 44 the light: high and rising; 42 faster and faster until his hand
chord("vct", ["F#2", "G2"], S(40), E(40), .6, sw=(.7, 1.1), att=.05, rel=.03); held("vlt", "D5", S(40, .8), E(40), .36, sw=(.1, 1.1), rel=.03, gl=([0, E(40) - S(40, .8)], [0, 1])); hit(S(40, .03), .7, "mp_1")
play([(1, "D4"), (2, "G4"), (1, "F#4"), (2, "G4"), (1, "A4"), (3, "Bb4")], S(41, .1), .36, g=.7, until=E(41)); chord("vc", ["Eb3", "Bb3"], S(41, .1), E(41), .34, att=.3, rel=.05)
n42 = E(42, -.72); chord("vlt", ["D5", "Eb5"], S(44), n42, .6, sw=(.1, 1.5), att=.5, rel=.01, gl=([0, n42 - S(44)], [-2, 5])); chord("vct", ["C#3", "D3"], S(44, .4), n42, .7, sw=(.2, 1.5), att=.3, rel=.01, gl=([0, n42 - S(44, .4)], [-1, 4]), loud=True)
q42, st42 = S(44, .5), .5
while q42 < n42 - .06: hit(q42, .5 + .5 * (q42 - S(44)) / (n42 - S(44)), "mp_1"); q42 += st42; st42 = max(.12, st42 * .87)
hit(n42, 1.1, "fff_1"); held("cb", "F#1", S(43, .35), S(22, .1), .5, sw=(.1, .8), att=.4)
# ---- 22-23 the whole tune for the first time, two fiddles, as a lullaby
last = [(2, "Bb4"), (.5, "Bb4"), (.5, "C5"), (2, "D5"), (.5, "Bb4"), (.5, "C5"), (2, "D5"), (.5, "C5"), (.5, "Bb4"), (.5, "Bb4"), (1.5, "A4"), (1, "G4"), (2, "F#4")]; t24 = FR(24, "B", .1); e22 = (t24 - S(22, .1)) / sum(l for l, _ in last)
play(last, S(22, .1), e22, g=.95, pan=-.3, until=t24); play(last, S(22, .1), e22, g=.5, pan=.4, up=-12, late=.03, cents=6, until=t24); chord("vc", ["G2", "D3"], S(22), S(23), .38, att=.2); chord("vc", ["Eb3", "Bb3"], S(23), FR(24, "B"), .38, att=.2)
# ---- 24 one long note over a rising cluster; dead stop when the tear lets go; one hit when the lips close
go = E(24, -1.5); held("fid", "F#4", FR(24, "B"), go, .8, sw=(.6, 1.2), att=.1, rel=.02); held("vlt", "D5", FR(24, "B", .3), go, .5, sw=(.1, 1.2), att=.3, rel=.02); chord("vct", ["D3", "Eb3", "Ab3"], FR(24, "B", .5), go, .8, sw=(.05, 1.5), att=.4, rel=.02, loud=True); held("cb", "D2", FR(24, "B", .2), go, .8, sw=(.2, 1.3), rel=.02)
for i, u in enumerate((.5, 1.05, 1.55)): 
    if FR(24, "B", u) < go - .1: hit(FR(24, "B", u), .6 + .12 * i, "mp_1")
hit(E(24, -.14), 1.2, "fff_2"); chord("vct", ["C2", "Db2", "G2"], E(24, -.14), END, 1.1, sw=(1.4, 1.2), att=.004, rel=.004, loud=True)
# ---- a room round it, soft low cut, and out
ir_n = int(1.5 * SR); rng = np.random.RandomState(5); ir = rng.randn(ir_n, 2) * np.exp(-np.arange(ir_n) / SR * 4.2)[:, None]; ir = sosfilt(butter(2, [250, 5200], "band", fs=SR, output="sos"), ir, axis=0); ir /= np.sqrt((ir ** 2).sum(0))
for b, wet, hp in (("fiddle", .16, 170), ("strings", .2, 42), ("drums", .1, 32)):
    x = BUS[b]; x = x + wet * np.stack([fftconvolve(x[:, c], ir[:, c])[:N] for c in (0, 1)], 1); x = sosfilt(butter(2, hp, "high", fs=SR, output="sos"), x, axis=0)[:int(END * SR)]; x[-int(.004 * SR):] *= np.linspace(1, 0, int(.004 * SR))[:, None]
    p = np.abs(x).max(); x = x * (.7 / p); wavfile.write(f"{OUT}/{b}.wav", SR, (x * 32767).astype(np.int16)); print(b, "peak was", round(p, 3), "rms", round(20 * np.log10(np.sqrt((x ** 2).mean())), 1), "dB", round(len(x) / SR, 2), "s")
