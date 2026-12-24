#!/usr/bin/env python3
# Don't take the cross (Santa Compana): THE SCORE + ALL SOUND EFFECTS, placed by cue name (timing.json).
#   python3 storyboards/series/legend/santa-compana/score.py [outdir = out/legend-santa-compana/stems]   (~1 min; santa-compana-mix.mjs runs it)
#   -> music.wav, sfx.wav (44.1 kHz stereo, 1x board clock), music_cues.json, sfx_cues.json. No random, no clock. Needs numpy + scipy + ffmpeg.
# Music = notes of people playing real instruments: VSCO 2 CE (CC0, https://github.com/sgossner/VSCO-2-CE), fetched once into out/legend-santa-compana/vsco (NOTES=dir for another place). No synthesiser, no hum.
# Sounds = assets/sfx: real/ and ai/sc-* are recordings (CC0), the rest of ai/ is the shelf. THE BELL is one sample (ai/sc-bell) everywhere; far = duller + more room.
# THE TUNE (own, 6/8, D dorian, 8 bars) is typed once, below; every place in the film plays these same notes. It is only finished twice: at 73.35 and on his thumb (94.8).
# HARD STOPS: a note or sound that began before a stop dies there in 10 ms, with its echo.
import json, os, re, subprocess, sys, warnings
warnings.filterwarnings("ignore")
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../.."); WORK = ROOT + "/out/legend-santa-compana"
OUT = sys.argv[1] if len(sys.argv) > 1 else WORK + "/stems"; os.makedirs(OUT, exist_ok=True)
V = os.environ.get("NOTES", WORK + "/vsco"); A = ROOT + "/assets/sfx/"
TJ = json.load(open(HERE + "/timing.json")); C = TJ["cues"]; LN = TJ["lines"]; SH = {s["shot"]: s for s in TJ["shots"]}; END = TJ["end"]
SR = 44100; N = int((END + 4) * SR)
S = lambda n: SH[n]["t0"]
E = lambda n: SH[n]["t1"]
def FR(n, k): return next(f[1] for f in SH[n]["framings"] if f[0] == k)
DIRS = ["Woodwinds/Flute/susNV", "Strings/Harp", "Strings/Solo Violin/Arco Vib", "Strings/Solo Violin/Trem", "Strings/Solo Violin/spic", "Strings/Solo Violin/Pizz", "Strings/Viola Section/susvib", "Strings/Viola Section/trem", "Strings/Violin Section/susVib", "Strings/Violin Section/Trem", "Strings/Violin Section/Spic",
        "Strings/Cello Section/susvib", "Strings/Cello Section/trem", "Strings/Cello Section/spic", "Strings/Cello Section/pizzT", "Strings/Solo Contrabass/SusVib", "Strings/Solo Contrabass/Trem", "Strings/Solo Contrabass/Pizz", "VSCO 1 Percussion/drums/bass", "VSCO 1 Percussion/drums/other/ethnic/giant", "VSCO 1 Percussion/varMetal/Cymbals/susp", "Percussion"]
if not os.path.isdir(V + "/Strings/Harp"):
    print("fetching the notes (VSCO 2 CE) ->", V)
    subprocess.run(["git", "clone", "-q", "--filter=blob:none", "--no-checkout", "--depth", "1", "https://github.com/sgossner/VSCO-2-CE", V], check=True)
    subprocess.run(["git", "-C", V, "sparse-checkout", "init", "--no-cone"], check=True); open(V + "/.git/info/sparse-checkout", "w").write("/LICENSE\n" + "".join(f"/{d}/\n" for d in DIRS)); subprocess.run(["git", "-C", V, "checkout", "-q"], check=True)
# ---------------------------------------------------------------- tools
_s = [20261223]
def rnd(): _s[0] = (_s[0] * 16807) % 2147483647; return _s[0] / 2147483647
def sos(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo, "high", fs=SR, output="sos"), x, axis=0)
    if hi: x = sosfilt(butter(o, min(hi, 20000), "low", fs=SR, output="sos"), x, axis=0)
    return x
def ir(sec, lo, hi, seed, pre=.008):
    n = int(sec * SR); r = np.random.RandomState(seed); h = r.randn(n, 2) * np.exp(-np.arange(n) / SR * 6.2 / sec)[:, None]; h = sos(h, lo, hi); h[:int(pre * SR)] = 0; return h / np.sqrt((h ** 2).sum(0))
def wet(x, h): return np.stack([fftconvolve(x[:, c], h[:, c])[:len(x)] for c in (0, 1)], 1)
class Bus:   # one buffer per stretch between two hard stops; each with its dry part and its rooms
    def __init__(s, cuts, rooms): s.cuts = cuts; s.rooms = rooms; s.b = [{k: np.zeros((N, 2), np.float32) for k in ["dry", *rooms]} for _ in range(len(cuts) + 1)]
    def put(s, x, t, pan=0.0, room=None, w=0.0, seg=None):
        i = int(round(t * SR)); k = sum(t + .016 >= c for c, _ in s.cuts) if seg is None else seg
        if i < 0: x = x[-i:]; i = 0
        n = min(len(x), N - i)
        if n <= 0: return
        if x.ndim == 1: x = x[:, None] * np.array([np.sqrt(.5 * (1 - pan)), np.sqrt(.5 * (1 + pan))]) * 1.414
        s.b[k]["dry"][i:i + n] += x[:n]
        if room and w: s.b[k][room][i:i + n] += x[:n] * w
    def out(s):
        y = np.zeros((N, 2))
        for k, b in enumerate(s.b):
            z = b["dry"].astype(np.float64)
            for r, h in s.rooms.items():
                if np.abs(b[r]).max() > 0: z = z + wet(b[r], h)
            if k < len(s.cuts):
                c, f = s.cuts[k]; i = int(c * SR); n = int(f * SR); z[i:i + n] *= np.linspace(1, 0, n)[:, None] ** 1.5; z[i + n:] = 0
            y += z
        return y
MU = Bus([(16.8, .02), (C["sink"][1], .012), (C["blanket"], .008), (C["burst"] - .07, .008), (C["clothArrives"], .008), (C["hold"], .008), (C["rooster"], .006), (C["sink25"][1], .012), (S(30) + .03, .15), (C["black"], .008)], {"hall": ir(1.5, 220, 5200, 5)})
FX = Bus([(S(7), .03), (C["clothArrives"], .012), (C["hold"], .012), (C["rooster"], .09), (C["black"], .012)], {"night": ir(2.0, 260, 3400, 11, .02), "room": ir(.5, 200, 6000, 12, .004)})
MC, SC = [], []
# ---------------------------------------------------------------- the instruments
PC = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
def midi(n):
    if not isinstance(n, str): return n
    m = re.match(r"([A-G])([#b]?)(\d)$", n); return PC[m[1]] + {"#": 1, "b": -1, "": 0}[m[2]] + 12 * (int(m[3]) + 1)
SEC = r"_([A-G]#?\d)_(v\d|p|f|mf|mp)"
INST = {  # folder, quiet / loud tag, octaves the file names are off (measured), held?
  "flute": (0, "v1", "v3", 12, 1), "harp": (1, None, None, 0, 0), "fid": (2, "p", "f", 0, 1), "fidt": (3, None, None, 12, 1), "fids": (4, "v1", "v2", 12, 0), "fidp": (5, "p", "f", 0, 0), "va": (6, "v1", "v2", 12, 1), "vat": (7, "v1", "v2", 12, 1), "vn": (8, "v1", "v2", 12, 1), "vnt": (9, "v1", "v2", 12, 1),
  "vns": (10, "v1", "v2", 12, 0), "vc": (11, "v1", "v3", 12, 1), "vct": (12, "v1", "v2", 12, 1), "vcs": (13, "v1", "v2", 12, 0), "vcp": (14, "v1", "v2", 12, 0), "cb": (15, "v1", "v3", 12, 1), "cbt": (16, None, None, 12, 1), "cbp": (17, None, None, 12, 0)}
BANK, CACHE = {}, {}
for k, (d, q, l, o, h) in INST.items():
    for f in sorted(os.listdir(f"{V}/{DIRS[d]}")):
        m = re.search(r"_([A-G]#?\d)_(\w+?)[_.]", f)
        if m and not (k in ("cbt", "cbp") and re.search(r"_[GE]0_", f)): BANK.setdefault(k, []).append((midi(m[1]) + o, m[2], f"{V}/{DIRS[d]}/{f}"))
def note_file(p, held):
    if p in CACHE: return CACHE[p]
    r, a = wavfile.read(p); a = a.astype(np.float64) / (2147483648 if a.dtype == np.int32 else 32768 if a.dtype == np.int16 else 1)
    if a.ndim == 1: a = np.stack([a, a], 1)
    a = a[:, :2]; e = np.abs(a).max(1); on = int(np.argmax(e > .05 * e.max())); a = a[max(0, on - int(.012 * r)):]
    a = a / (np.sqrt((a[int(.3 * r):int(1.6 * r)] ** 2).mean()) + 1e-9) * .08 if held and len(a) > 1.7 * r else a / (np.abs(a).max() + 1e-9) * .5
    CACHE[p] = (r, a); return CACHE[p]
def tone(inst, n, dur, loud=False, att=.05, rel=.18, cents=0.0, gl=None, start=0.0, sw=None, take=0, lp=None, hp=None):
    m = midi(n); _, q, l, _, held = INST[inst]; tag = l if loud else q
    c = [b for b in BANK[inst] if tag is None or b[1] == tag] or BANK[inst]; d = min(abs(z[0] - m) for z in c); c = [z for z in c if abs(z[0] - m) == d]; b = c[take % len(c)]; r, a = note_file(b[2], held)
    k = int(dur * SR); st = np.full(k, 2 ** ((m - b[0] + cents / 100) / 12) * r / SR)
    if gl: st *= 2 ** (np.interp(np.arange(k) / SR, *gl) / 12)
    pos = np.cumsum(st) + start * r; L = len(a) - 2
    if held:                                                                       # swing back and forth inside a held note that is too short
        lo, hi = int(.9 * r), max(int(1.8 * r), L - int(.8 * r))
        if pos[-1] > hi: sp = hi - lo; ov = pos > hi; z = (pos[ov] - hi) % (2 * sp); pos[ov] = np.where(z < sp, hi - z, lo + z - sp)
    ok = (pos < L)[:, None]; i = np.clip(pos.astype(int), 0, L); fr = (pos - i)[:, None]; x = (a[i] * (1 - fr) + a[i + 1] * fr) * ok
    env = np.minimum(1, np.arange(k) / max(1, att * SR)) * np.minimum(1, (k - np.arange(k)) / max(1, rel * SR)); env = np.sin(env * np.pi / 2) ** 1.5
    if sw: env = env * np.interp(np.arange(k) / SR, *(sw if isinstance(sw[0], (list, tuple)) else ([0, dur], sw)))
    x = x * env[:, None]
    return sos(x, hp, lp) if lp or hp else x
def pl(inst, n, t, dur, g, pan=0.0, w=.22, **k): MU.put(tone(inst, n, dur, **k) * g * np.array([min(1, 1 - pan), min(1, 1 + pan)]), t, room="hall", w=w)
def held(inst, ns, a, b, g, sw=(.4, 1), w=.25, **k):
    ns = [ns] if isinstance(ns, (str, int)) else ns; k.setdefault("att", .35); k.setdefault("rel", .4)
    for i, n in enumerate(ns): pl(inst, n, a, b - a, g, (i - (len(ns) - 1) / 2) * .4, w, sw=sw, take=i, **k)
def drum(f, t, g, d=2.6, rate=1.0, lp=None, w=.12):
    r, a = note_file(f"{V}/{f}", False); n = int(min(d, len(a) / r / rate - .01) * SR); p = np.arange(n) * r * rate / SR; i = p.astype(int); fr = (p - i)[:, None]; x = a[i] * (1 - fr) + a[np.minimum(i + 1, len(a) - 1)] * fr
    x = x * np.minimum(1, (n - np.arange(n)) / (min(.4, d / 2) * SR))[:, None]; MU.put((sos(x, None, lp) if lp else x) * g, t - .012, room="hall", w=w)
BD = "VSCO 1 Percussion/drums/bass/bdrum_%s.wav"; GD = "VSCO 1 Percussion/drums/other/ethnic/giant/%s.wav"; CY = "VSCO 1 Percussion/varMetal/Cymbals/susp/susp_%s.wav"; TB = "Percussion/Tamb1-%s_Sum.wav"
def mc(t, what): MC.append([round(t, 2), what])
# ---------------------------------------------------------------- THE TUNE: (eighths, note), 8 bars of 6/8, D dorian; H = the second voice a third or sixth below; B = bass
T = [[(2, "D5"), (1, "E5"), (2, "F5"), (1, "E5")], [(2, "D5"), (1, "B4"), (3, "A4")], [(2, "C5"), (1, "D5"), (2, "E5"), (1, "G5")], [(3, "E5"), (2, "A4"), (1, "C5")],
     [(2, "D5"), (1, "E5"), (2, "F5"), (1, "G5")], [(2, "A5"), (1, "G5"), (1, "F5"), (1, "E5"), (1, "D5")], [(2, "E5"), (1, "C5"), (2, "B4"), (1, "C5")], [(6, "D5")]]
H = [[(2, "F4"), (1, "G4"), (2, "A4"), (1, "G4")], [(2, "G4"), (1, "G4"), (3, "F4")], [(2, "E4"), (1, "G4"), (2, "G4"), (1, "C5")], [(3, "C5"), (2, "E4"), (1, "A4")],
     [(2, "F4"), (1, "G4"), (2, "A4"), (1, "B4")], [(2, "C5"), (1, "C5"), (1, "A4"), (1, "G4"), (1, "F4")], [(2, "G4"), (1, "E4"), (2, "G4"), (1, "A4")], [(6, "A4")]]
B = [("D3", "A3", "F4"), ("G2", "D4", "B3"), ("C3", "G3", "E4"), ("A2", "E3", "C4"), ("D3", "A3", "F4"), ("F2", "C4", "A3"), ("G2", "D4", "B3"), ("D3", "A3", "D4")]
def bars(X, a, b): return [n for x in X[a - 1:b] for n in x]
def play(inst, seq, t, ei, g=1.0, pan=0.0, up=0, bend=None, gone=(), until=1e9, late=0.0, w=.22, orn=True, **k):
    for i, (l, n) in enumerate(seq):
        d = l * ei
        if i not in gone and t < until - .03:
            cents, gl = (bend or {}).get(i, (0, None))
            if gl is None and orn and l >= 2 and i % 2 == 0: gl = ([0, .045, .06], [2, 2, 0]) if inst == "flute" else ([0, .05, .09], [-.9, -.12, 0])    # the pipers' cut / the fiddler's small slide
            pl(inst, midi(n) + up, t + late + (rnd() - .5) * .014, min(d * 1.05 + .05, until - t), g * (1.0 if l > 1 else .84), pan, w, att=.035, rel=.09, start=.03 + .05 * rnd(), cents=cents + (rnd() - .5) * 7, gl=gl, **k)
        t += d
    return t
def pluck(bar, t, ei, g=.5, inst="harp"):      # x . x x . x
    r, f, c = B[bar - 1]
    for e, n, q in ((0, r, 1), (2, f, .6), (3, c, .75), (3, f, .5), (5, c, .5)): pl(inst, n, t + e * ei + (rnd() - .5) * .01, 1.6, g * q, .3, .2, att=.002, rel=.5)
def tamb(t, ei, g=.3):
    for e, f, q in ((0, "Hit_v2_rr1", 1), (2, "Shake_v1_rr1", .4), (3, "Hit_v1_rr2", .7), (5, "Shake_v1_rr2", .45)): drum(TB % f, t + e * ei, g * q, .5)
def stopnote(a, b, g):       # the same stopped note twice: the face sinks into the soup (his, then hers)
    pl("fid", "A4", a, b - a + .05, g, 0, .2, att=.12, rel=.004, gl=([0, (b - a) * .45, b - a], [0, -.6, -4.2]), sw=(.8, 1.1)); pl("va", "F3", a, b - a + .05, g * .7, .2, .2, att=.2, rel=.004, gl=([0, b - a], [0, -2]), sw=(.4, 1))
def opening(t, g=1.0, stop=.35):   # frame 0 and the picture of the start: the same cluster, stopped with the feet
    held("vct", ["D2", "Eb2", "A2"], t, t + 1.9, .95 * g, (([0, stop, stop + .12, 1.9], [1.25, 1.1, .4, .12])), att=.006, rel=.5, loud=True, w=.3); held("cbt", ["D1", "Eb1"], t, t + 1.6, .9 * g, (([0, stop, stop + .12, 1.6], [1.2, 1, .4, .1])), att=.006, loud=True)
    held("vnt", ["Ab4", "A4"], t, t + stop + .06, .5 * g, (1.2, .9), att=.006, rel=.03, loud=True); drum(BD % "ff_1", t + .012, .9 * g); drum(GD % "hand/EthnicLargeHand_hit_ff_1", t + stop, .5 * g)
    mc(t, "low cluster with the bell, stops with the feet")
# ================================================================ MUSIC
opening(0.0)
t0 = C["tilt"][0]; pl("vc", "D2", t0, 3.4, .55, -.2, .3, loud=True, att=.5, rel=.4, gl=([0, 1, 2.2, 3.4], [0, .15, -1, -1.6]), sw=([0, .8, 1.3, 2.4, 3.4], [.2, .8, 1.1, .7, .3]))
for i, d in enumerate((.0, .19, .33, .55, .82, .97, 1.2, 1.52)): pl("vcs", "D2" if i % 3 else "Eb2", t0 + .1 + d * 1.25, .5, .20 + .035 * i, -.3 + .1 * i, .3, take=i, hp=350, att=.003, rel=.2)      # a scraped cello creeps
held("cbt", ["C#1", "D1"], C["push"][0], C["bend"][1], .55, (.1, .9)); mc(t0, "one scraped cello creeps downwards")
a, b = C["suck2"]
pl("vnt", "D5", a - .25, b - a + .3, .6, -.2, .3, att=.5, rel=.05, gl=([0, b - a + .3], [0, 7]), sw=([0, .6, b - a + .1, b - a + .3], [.03, .35, 1.2, .3])); pl("vnt", "Eb5", a - .1, b - a + .15, .5, .3, .3, att=.5, rel=.05, gl=([0, b - a + .15], [0, 8]), sw=(.05, 1.1))
drum(CY % "FX_scrape_1", a, .30, b - a, .8, 5200, .3); drum(CY % "FX_scrape_2", a + .35, .38, b - a - .35, 1.05, 6500, .3); held("cbt", ["D1", "Eb1"], a - .2, b + .05, .7, (.1, 1.3), rel=.05); mc(a, "bowed metal and high strings rise with the breath in, held back")
held("vc", ["D2", "A2"], C["dropLand"] + .1, 8.05, .42, (([0, 1.3, 1.7, 2.8], [.5, 1.1, .5, .25]))); held("va", "Eb3", 5.95, 8.0, .32, (.1, 1.0)); held("cb", "D1", C["crossStop"], 8.1, .5, (1.1, .2), att=.02); mc(C["dropLand"], "low strings, a half tone comes in")
held("vnt", ["D6", "Eb6"], C["sniff"][0], C["sniff"][1], .13, (.4, 1), att=.8, rel=.1); mc(C["sniff"][0], "almost nothing: two thin high strings")
# 5-6: the tune, friendly, far; from the taking on it slides out of tune
ei = .25; far = dict(lp=3200, hp=250, w=.6); t = play("fid", bars(T, 1, 2), 10.16, ei, 1.4, .15, **far); mc(10.16, "THE TUNE, bars 1-2, one fiddle, far, friendly")
sl = {0: (-10, None), 1: (-28, None), 2: (-55, ([0, .5], [0, -.4])), 3: (-85, ([0, .25], [0, -.5])), 4: (-120, ([0, .3, .75], [0, -.5, -1.4])), 5: (-190, ([0, .6], [0, -1.6])), 6: (-260, ([0, .5], [0, -2.2]))}
play("fid", bars(T, 3, 4), t, ei * 1.06, 1.3, .15, bend=sl, until=C["clothRise"][0] + 1.0, **far); mc(C["manWakes"][0], "it slides out of tune, note by note")
a, b = C["clothRise"]; held("vct", ["C#2", "D2", "G#2"], a - .5, 16.8, 1.0, (.05, 1.6), att=.5, rel=.01, gl=([0, 16.8 - a + .5], [-1, 1.5]), loud=True); held("cbt", ["D1", "Eb1"], a - .2, 16.8, .9, (.1, 1.4), rel=.01); held("vnt", ["Ab4", "A4", "Eb5"], a + .3, 16.8, .6, (.03, 1.3), rel=.01, gl=([0, 1.4], [-2, 0])); mc(a, "low strings swell with the cloth, cut by the kitchen")
# 7-8 kitchen
for t, n, g in ((17.15, "D4", .6), (C["waxOff"][0] + .25, "A4", .5)): pl("harp", n, t, 2.4, g, .1, .3, att=.002, rel=.9); mc(t, "one plucked note, empty")
stopnote(C["sink"][0] - .1, C["sink"][1], .8); mc(C["sink"][0], "THE STOPPED NOTE (his face, soup)")
# 9 the walk
st = .62; w0 = S(9) + .06; WALK = [w0 + st * i for i in range(7)]; EMPTY = 5
for i, t in enumerate(WALK):
    if i != EMPTY: pl("cbp", "D1", t, 1.1, .7, 0, .2, att=.002, rel=.3); drum(BD % "muted_mp_1", t, .35, .8)
held("vc", ["D2", "A2"], S(9), E(9), .55, (([0, 1.5, 2.2, 3.2, 4.4], [.4, 1, .6, 1.1, .7])), loud=True); held("va", "Eb3", S(9) + 1.2, E(9), .5, (.05, 1.1), att=.6); held("vat", ["C#3", "D3"], C["look"], E(9), .5, (.2, 1.2), rel=.05); mc(S(9), "low strings in step, a wrong half tone; one step is missing")
# 10 she buries it: angry fiddle, the tune's rhythm on one low string
ang = [(0, "D4"), (.34, "D4"), (.5, "F4"), (.84, "E4"), (1.0, "D4"), (1.34, "D4"), (1.5, "Ab4"), (1.72, "A4")]
for i, (d, n) in enumerate(ang): pl("fid", n, S(10) + .06 + d, .3 if i % 2 else .34, 1.25, -.1, .15, loud=True, att=.006, rel=.05, start=.02, sw=(1.25, .5)); pl("vcs", midi(n) - 24, S(10) + .06 + d, .5, .5, .2, .15, loud=True, att=.002, take=i)
for t in C["stamp"]: held("vcs", ["D2", "A2"], t, t + .6, .9, (1, .8), att=.002, loud=True); pl("fid", "D4", t, .28, 1.3, -.1, .15, loud=True, att=.006, rel=.04, gl=([0, .28], [0, -1])); drum(BD % "muted_ff_1", t, .6, 1.0)
mc(S(10), "short angry fiddle strokes with the shovel, two on the stamps")
# 11 hope: the flute, one line; the earth trickles, it falters
fl = {7: (-12, None), 8: (-35, ([0, .3], [0, -.4])), 9: (-60, ([0, .3], [0, -.6]))}
play("flute", bars(T, 1, 3), S(11) + .08, .222, 1.5, .05, bend=fl, gone=(6,), until=C["blanket"] - .28, w=.3); held("vc", ["D3", "A3"], S(11), C["earth"] + .3, .34, (.7, .5)); held("cbt", "Eb1", C["earth"], C["blanket"], .5, (.05, 1.1), rel=.005); mc(S(11), "THE TUNE, one flute, warm; from the trickling earth on it falters")
# 12 the blanket
t = C["blanket"]; held("vct", ["C#2", "D2", "G#2"], t, t + 1.5, 1.2, (1.5, .2), att=.004, loud=True); held("vnt", ["G#5", "A5"], t, t + .9, .7, (1.3, .1), att=.004, loud=True); drum(BD % "fff_1", t, .9); mc(t, "blanket off: cluster hit, everything before it is cut")
for i in range(6): pl("fids", ["A3", "Bb3", "B3", "C4", "C#4", "Eb4"][i], C["fingers"][0] + i * .1, .3, .3, -.2 + .1 * i, .2, att=.002, hp=500)
held("cbt", ["D1", "Eb1"], C["fingers"][0] - .3, C["faces"][0], .8, (.1, 1.0), rel=.1)
# 13 the window: every face one stab, a cluster that rises
fa, fu, be = C["faces"], C["full"], C["bend13"]; br = C["burst"]; e1 = br - .07
CH = [["D4", "Eb4"], ["Eb4", "E4", "A4"], ["F4", "F#4", "B4"], ["G4", "Ab4", "C#5"], ["A4", "Bb4", "Eb5"], ["B4", "C5", "F5"], ["C#5", "D5", "G#5"], ["D5", "Eb5", "A5"]]
for i, t in enumerate(fa + [fu]):
    for j, n in enumerate(CH[i]): pl("vns", n, t, .6, .62 + .07 * i, -.4 + .3 * j, .22, loud=True, att=.002, rel=.15, take=j); pl("vnt", n, t, .32, .55 + .06 * i, .4 - .3 * j, .2, loud=True, att=.004, rel=.12, sw=(1.3, .3))
    held("vcs", ["D2", "Ab2"], t, t + .6, .75 + .05 * i, (1, 1), att=.002, loud=True); drum(GD % ("mallet/EthnicLargeMallet_hit_ff_%d" % (1 + i % 2)), t, .5 + .05 * i, 1.2)
held("vct", ["D2", "Eb2", "Ab2", "A2"], fa[0], e1, .95, (.12, 1.7), att=.2, rel=.004, loud=True, gl=([0, 1.6, e1 - fa[0]], [0, 1, 6])); held("vat", ["Eb3", "E3", "Bb3"], fa[2], e1, .85, (.1, 1.6), rel=.004, loud=True, gl=([0, 1, e1 - fa[2]], [0, .5, 7]))
held("vnt", ["C5", "C#5", "F#5"], fa[4], e1, .8, (.1, 1.7), rel=.004, loud=True, gl=([0, .8, e1 - fa[4]], [0, 1, 8])); held("cbt", ["D1", "Eb1"], fa[0], e1, 1.0, (.4, 1.5), rel=.004)
t = fa[0] + .3; k = .36
while t < e1 - .05: drum(BD % ("ff_1" if t > fu else "mp_1"), t, .5 + .3 * (t - fa[0]) / 3, 1.0); t += k; k = max(.13, k * .9)
drum(CY % "FX_scrape_rapid", be[0], .5, e1 - be[0], .7, 6000, .2); mc(fa[0], "every face one stab, denser; a tremolo cluster climbs seven half tones"); mc(be[0], "the bars bend: scraped metal, drums closer and closer")
# 14 THE BURST
cl = C["clothArrives"]; B14 = ([0, .25, .6, 1.2, cl - br], [1.6, 1.1, .55, .85, 1.7]); drum(BD % "fff_2", br, 1.3); drum(BD % "fff_1", br + .02, 1.1, 2, .8); drum(CY % "hit_hardmall_fff", br, .7, 2.3); drum(GD % "sticks/EthnicLargeSticks_hit_fff_1", br, 1.0)
held("vnt", ["G5", "Ab5", "A5", "D6", "Eb6"], br, cl + .05, 1.0, B14, att=.004, rel=.004, loud=True, gl=([0, .5, 1.1, 1.7, cl - br], [2, 0, 1.5, .5, 4])); held("fidt", ["G#5", "D6"], br, cl + .05, .9, B14, att=.004, rel=.004, gl=([0, 1, cl - br], [0, 2, 5]))
held("vat", ["C#4", "D4", "G#4"], br, cl + .05, 1.1, B14, att=.004, rel=.004, loud=True); held("vct", ["D2", "Eb2", "Ab2", "A2"], br, cl + .05, 1.3, B14, att=.004, rel=.004, loud=True); held("cbt", ["D1", "Eb1", "G#1"], br, cl + .05, 1.2, B14, att=.004, rel=.004)
t = br + .3; i = 0
while t < cl - .04:
    f = (t - br) / (cl - br); drum([BD % "fff_1", GD % "sticks/EthnicLargeSticks_hit_f_1", GD % "mallet/EthnicLargeMallet_hit_ff_1", GD % "sticks/EthnicLargeSticks_hit_f_2"][i % 4], t, (1.0 if i % 4 == 0 else .65) * (.85 + .3 * f), .9); held("vcs", ["D2", "Eb2" if i % 3 else "Ab2"], t, t + .3, .9, (1, 1), att=.002, loud=True); t += .15 if f < .6 else .11; i += 1
mc(br, "BURST: drums, screaming strings, everything"); mc(cl, "DEAD: everything stops on the line")
# 15-16
held("cb", "D1", C["slideDown"][0], S(16) + .2, .32, (.2, .8), att=.8, rel=.8, gl=([0, 2.4], [0, -.7])); held("va", ["D3", "F3"], C["eyesFoot"], S(16) + .5, .26, (.1, 1), att=.8, rel=.6); mc(C["slideDown"][0], "one low string slides down with the hand")
a, b = C["eyesCross"]; pl("fid", "D6", a - .1, b - a + .25, .72, -.1, .5, att=.18, rel=.15, sw=(.6, 1)); pl("fid", "E6", b + .05, 46.2 - b, .8, .1, .5, att=.08, rel=.35, sw=(1, .5)); pl("vn", "D5", a, 46.2 - a, .22, .3, .4, att=.6, rel=.3); mc(a, "her idea: the first two notes of the tune, thin and high")
# 17 near nothing
pl("harp", "D3", C["grip"], 1.2, .3, 0, .25, att=.002, rel=.5); mc(C["grip"], "one plucked low note, the chalk in her hand")
# 18 the trick
c0, c1 = C["circle"]; held("va", ["D3", "A3"], c0, C["stamp18"], .42, (.2, .9)); held("vc", "D2", c0 + .4, C["stamp18"], .5, (.2, 1)); drum(BD % "muted_ff_1", C["stamp18"], .55, 1.0)
for t, n in zip(C["flames"], ("D6", "A5", "D6", "Eb6")): pl("fid", n, t, .9, .42, .4 * (rnd() - .5), .7, att=.03, rel=.5, sw=(1.1, .2)); pl("harp", n, t, 1.4, .30, 0, .7, att=.002, rel=.8)
held("vct", ["D2", "Eb2", "A2"], C["stamp18"], C["hold"] + .05, 1.0, (.15, 1.6), rel=.004, loud=True); held("cbt", ["D1", "Eb1"], C["stamp18"] + .1, C["hold"] + .05, .9, (.1, 1.5), rel=.004); held("vnt", ["Ab4", "A4"], C["flames"][0], C["hold"] + .05, .55, (.05, 1.3), rel=.004, gl=([0, .9], [-1, 0]))
mc(c0, "low strings walk round with the chalk"); mc(C["flames"][0], "four flames: four soft high string notes, the last a half tone too high"); mc(C["hold"], "DEAD: no music at all until the turn")
# 21 THE PEAK
tu, ro = C["turnAll"], C["rooster"]; _g = [x - tu for x in C["gaps"]]; B21 = ([0, .3, .7, _g[0] - .16, _g[0] - .1, _g[0] - .01, _g[0], _g[0] + .35, _g[1] - .16, _g[1] - .1, _g[1] - .01, _g[1], _g[1] + .35, _g[2] - .16, _g[2] - .1, _g[2] - .01, _g[2], _g[2] + .35, ro - tu], [1.7, 1.2, .55, .9, .25, .25, 1.6, .6, .95, .25, .25, 1.7, .7, 1.05, .25, .25, 1.8, .8, 1.9]); drum(BD % "fff_2", tu, 1.3); drum(BD % "fff_1", tu + .015, 1.0, 2, .8); drum(CY % "hit_hardmall_fff", tu, .55, 2); drum(GD % "sticks/EthnicLargeSticks_hit_fff_1", tu, 1.0)
held("vnt", ["A5", "Bb5", "D6", "Eb6"], tu, ro + .05, 1.0, B21, att=.004, rel=.02, loud=True, gl=([0, .5, 1.25, 2.1, 2.95, ro - tu], [-3, 1, 0, 1.5, 3, 6])); held("fidt", ["Ab5", "E6"], tu, ro + .05, .9, B21, att=.004, rel=.02, gl=([0, .5, ro - tu], [-5, 0, 6]))
held("vat", ["C#4", "D4", "Ab4"], tu, ro + .05, 1.0, B21, att=.004, rel=.02, loud=True, gl=([0, ro - tu], [0, 3])); held("vct", ["D2", "Eb2", "Ab2", "A2"], tu, ro + .05, 1.25, B21, att=.004, rel=.02, loud=True, gl=([0, 1.2, ro - tu], [0, 0, 3])); held("cbt", ["D1", "Eb1", "G#1"], tu, ro + .05, 1.15, B21, att=.004, rel=.02)
G3 = C["gaps"]
for j, t in enumerate(G3):       # the tug
    drum(BD % "fff_1", t, 1.25); drum(GD % "mallet/EthnicLargeMallet_hit_ff_1", t, 1.0); drum(BD % "fff_2", t + .17, .7, 1.2, .9); held("vns", CH[5 + j], t, t + .6, 1.0, (1, 1), att=.002, loud=True); held("vcs", ["D2", "Eb2", "Ab2"], t, t + .6, 1.1, (1, 1), att=.002, loud=True)
    pl("vn", ["D5", "E5", "F#5"][j], t, .8, 1.0, 0, .2, loud=True, att=.01, rel=.1, gl=([0, .15, .8], [5, 5, -4]), sw=(1.5, .7))
t = tu + .3; i = 0
while t < ro - .04:
    if all(not -.09 < g - t < .2 for g in G3):          # a gasp of nothing before every tug, so that it hits
        held("vcs", ["D2", "Eb2" if i % 2 else "D3"], t, t + .3, .8, (1, 1), att=.002, loud=True); drum(GD % ("sticks/EthnicLargeSticks_hit_f_%d" % (1 + i % 2)), t, .42 + .1 * (t - tu) / 4, .7)
    t += .142; i += 1
mc(tu, "PEAK: all heads turn, shrieking strings, cloth up her arm"); [mc(t, "tug drum, the gap gets smaller") for t in G3]; mc(ro, "the horror falls out, the rooster is alone")
# 22 dawn
a = C["mist"][0]; held("vc", ["D2", "A2", "F3"], a, S(23) + .3, .5, (.15, 1), att=.7, rel=.5); held("vc", ["G2", "D3"], C["emptyHand"], S(23) + .3, .36, (.3, 1), att=.4, rel=.5); held("va", ["B3", "D4"], C["emptyHand"], S(23) + .3, .34, (.3, 1), att=.4, rel=.5); mc(a, "a warm low chord opens (D minor to G major)")
# 23-24 THE TUNE, WHOLE: 8 bars end exactly where her lids fall
z = C["lids25"]; ei = .2; b0 = z - 48 * ei; bar = lambda i: b0 + (i - 1) * 6 * ei
play("flute", bars(T, 1, 8), b0, ei, 1.05, -.2, w=.25); play("fid", bars(T, 1, 3), b0, ei, .55, .25, up=-12, late=.01); play("fid", bars(H, 4, 8), bar(4), ei, .85, .25, late=.012)
mc(b0, "THE TUNE comes back: flute and fiddle"); mc(bar(4), "THE TUNE, whole and warm for the only time: + plucked, cello, viola, tambourine")
for i in range(4, 9):
    t = bar(i); pluck(i, t, ei, .62); tamb(t, ei, .34) if i > 4 else None; r = B[i - 1]
    held("vc", r[0], t, t + 1.25, .5, (1, .8), att=.05, rel=.12, loud=True); held("va", [r[1], r[2]], t, t + 1.25, .27, (.8, .8), att=.08, rel=.12); pl("cbp", midi(r[0]) - 12 if midi(r[0]) > 40 else r[0], t, 1.0, .6, 0, .15, att=.002, rel=.3)
for i in (1, 2, 3): held("vc", B[i - 1][0], bar(i), bar(i) + 1.25, .3, (.8, .8), att=.1, rel=.15)
# 25-26 it loses one instrument at a time
s0, s1 = C["sink25"]; t = z
for k in (0, 1): pluck(1, t, ei * (1.05 + .2 * k), .5 - .2 * k) if k == 0 else [pl("harp", n, t, 1.0, .25, .3) for n in ("D3",)]; t += 3 * ei
play("flute", bars(T, 1, 1), z, ei * 1.03, .9, -.2, until=s0, w=.25); held("vc", "D3", z, s0 + .15, .4, (.9, .3), att=.05, rel=.1)
stopnote(s0 - .1, s1, .8); mc(z, "it loses the tambourine, the plucked notes, the flute"); mc(s0, "THE STOPPED NOTE again (her face, soup)")
play("flute", [(2, "D5"), (1, "E5"), (3, "F5")], C["hisLaughStops"] + .1, .3, .5, -.1, bend={1: (-15, None), 2: (-35, ([0, .4, .95], [0, -.2, -.9]))}, w=.4); mc(C["hisLaughStops"], "one flute asks three notes, nobody answers")
a, b = C["drain"]; pl("vc", "D3", C["cuffTurns"] + .1, b - a + .5, .55, 0, .35, att=.1, rel=.5, gl=([0, .6, b - a + .5], [0, -.1, -1.3]), sw=(1, .15)); mc(a, "the drain takes the last string")
# 27
pl("cb", "D2", C["chalkLeft"] + .15, 1.7, .75, 0, .3, att=.12, rel=.7); pl("cb", "A1", C["sill"] + .1, 1.9, .8, 0, .3, att=.12, rel=.8); mc(C["chalkLeft"], "two low notes")
# 28 the picture of the start
opening(S(28)); pl("vc", "D2", S(28) + .4, 2.3, .4, -.2, .3, att=.5, rel=.5, gl=([0, 2.3], [0, -1]), sw=(.3, .8))
# 29 one bar on every swap, one more instrument with every swap
sw = C["swaps"]; pre = .175; e29 = S(30); play("fid", [(1, "A4"), (1, "C5")], sw[0] - 2 * pre, pre, .8, .1); ends = sw[1:] + [e29]
for i, t in enumerate(sw):
    ei = (ends[i] - t) / 6; n = i + 1; r = B[i]; sq = T[i] if i < 5 else [(2.6, "A5"), (1.4, "G5"), (2, "F5")]; hq = H[i] if i < 5 else [(2.6, "C5"), (1.4, "C5"), (2, "A4")]
    play("fid", sq, t, ei, .9 + .04 * i, .1, orn=i < 5)
    if n >= 2: play("flute", sq, t, ei, .8, -.3, up=0, late=.008)
    if n >= 3: pluck(n, t, ei, .6)
    if n >= 4: held("vc", r[0], t, ends[i] + .04, .6, (1.1, .9), att=.04, rel=.1, loud=True); play("fid", hq, t, ei, .6, .45, late=.012, orn=False)
    if n >= 5: held("va", [r[1], r[2]], t, ends[i] + .04, .42, (.9, 1), att=.05, rel=.1); play("vn", sq, t, ei, .5, -.1, late=.015, orn=False, loud=True); pl("cbp", midi(r[0]) - 12 if midi(r[0]) > 40 else r[0], t, 1, .7, 0, .15, att=.002)
    if n >= 6: tamb(t, ei, .34); drum(TB % "Roll_v2_rr1", t + 3 * ei, .16, .5); drum(BD % "mp_1", t, .6, 1.4); held("vn", ["C4", "F4"], t, ends[i] + .1, .5, (1, 1), att=.05, rel=.12)
    mc(t, "THE TUNE, bar %d: %s" % (n, ["one fiddle", "+ flute", "+ plucked", "+ cello and a second fiddle", "+ violas, violins, bass", "+ tambourine and drum, broad"][i]))
# 30 one violin; the last note falls on his thumb
ei = .35; t = C["thumb"] - 9 * ei; play("fid", [(1, "F5"), (1, "E5"), (1, "D5")] + bars(T, 7, 7), t, ei, .72, .0, w=.4); mc(t, "THE TUNE, the last phrase, one violin")
pl("fid", "D5", C["thumb"], C["black"] - C["thumb"] + .05, .72, 0, .4, att=.05, rel=.004, sw=([0, .5, 1.6, 2.2], [.95, 1, .7, .8])); mc(C["thumb"], "its last note on his thumb")
held("vct", ["D2", "Eb2"], C["allTurn"], C["black"] + .05, .8, (.15, 1.3), att=.15, rel=.004); held("vnt", ["Ab4"], C["allTurn"] + .1, C["black"] + .05, .4, (.05, 1.1), rel=.004); mc(C["allTurn"], "the low cluster of frame 0 comes up under it"); mc(C["black"], "DEAD: black")
# ================================================================ SOUND EFFECTS
RAW = {}
def raw(id, k=1):
    if (id, k) not in RAW:
        p = next(q for q in (f"{A}{d}/{id}/{id}-{k:02d}.{x}" for d in ("real", "ai") for x in ("ogg", "wav")) if os.path.exists(q)); RAW[id, k] = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
    return RAW[id, k]
def rms(x, w): n = max(1, int(w * SR)); c = np.concatenate([[0], np.cumsum(x ** 2)]); return np.sqrt(np.maximum(0, c[n:] - c[:-n]) / n) if len(x) > n else np.array([np.sqrt((x ** 2).mean())])
def clip(id, k, st, ln, rate, hp, lp, on):
    x = raw(id, k); a = int((st or 0) * SR); y = x[max(0, a - int(.05 * SR)):a + int((ln * rate + .15) * SR)] if st is not None else x
    if on:                                                                          # the hit, not the quiet lead-in
        e = rms(y[:int(.6 * SR)] if st is not None else y, .003); i = int(np.argmax(e > (.22 if st is not None else .12) * e[:int(.25 * SR) if st is not None else None].max())); y = y[max(0, i - int(.003 * SR)):]
    elif st is not None: y = y[min(a, int(.05 * SR)):]
    if ln < 100 and len(y) < .6 * ln * rate * SR: print("short:", id, k, st, "wants", round(ln, 2), "has", round(len(y) / rate / SR, 2))
    y = y[:int(ln * rate * SR)]
    if rate != 1: p = np.arange(int(len(y) / rate) - 1) * rate; i = p.astype(int); y = y[i] * (1 - (p - i)) + y[np.minimum(i + 1, len(y) - 1)] * (p - i)
    return sos(y, hp or 45, lp)
def fx(t, id, db, k=1, st=None, ln=1.0, rate=1.0, hp=None, lp=None, pan=0.0, room="night", w=.15, fi=.002, fo=.08, env=None, on=True, log=True, seg=None):
    y = clip(id, k, st, ln, rate, hp, lp, on); y = y / (rms(y, .04).max() + 1e-9) * 10 ** (db / 20); n = len(y)
    y[:max(1, int(fi * SR))] *= np.linspace(0, 1, max(1, int(fi * SR))); q = min(n, max(1, int(fo * SR))); y[-q:] *= np.linspace(1, 0, q)
    if env: y = y * np.interp(np.arange(n) / SR, *env)
    FX.put(y, t - .003, pan, room, w, seg)
    if log: SC.append(dict(t=round(t, 3), id=f"{id}#{k}", db=db, what=log if isinstance(log, str) else ""))
def bed(a, b, id, db, k=1, st=0.0, hp=None, lp=None, pan=0.0, fi=.3, fo=.3, rate=1.0, what=""):
    y = clip(id, k, None, 1e6, rate, hp, lp, False)[int(st * SR):]; n = int((b - a) * SR); x = int(.25 * SR)
    while len(y) < n: r = np.linspace(0, 1, x); y = np.concatenate([y[:-x], y[-x:] * (1 - r) + y[:x] * r, y[x:]])
    y = y[:n] / np.sqrt((y[:n] ** 2).mean()) * 10 ** (db / 20); y[:int(fi * SR)] *= np.linspace(0, 1, int(fi * SR)); y[-int(fo * SR):] *= np.linspace(1, 0, int(fo * SR)); FX.put(y, a, pan); SC.append(dict(t=round(a, 3), id=f"{id}#{k}", db=db, what="bed: " + what))
def bell(t, near, db, what, ln=5.0, seg=None):       # ONE bell; near 1 = beside us, 0 = in the next valley
    u = np.linspace(0, ln, 40); r = .75 + .35 * near              # its two low partials ring on for 10 s: let them die, or they lie under the film like a hum
    fx(t, "sc-bell", db, rate=1.2, ln=ln, env=(u, np.exp(-np.maximum(0, u - .12) / r)), hp=180, lp=1400 + 9000 * near ** 1.5, w=1.1 - .8 * near, fo=.9 if ln > 1 else .3, log="THE BELL, " + what, seg=seg)
MUD = [("steps-mud", 1, .0), ("steps-mud", 2, .54), ("steps-mud", 1, .96), ("steps-mud", 2, .99), ("steps-mud", 1, 2.0), ("steps-mud", 2, 1.48), ("steps-mud", 1, 3.16), ("steps-mud", 2, 1.95), ("steps-mud", 1, 3.87)]
BARE = [.64, 1.25, 1.94, 4.12, 4.93, 6.37, 5.64, 4.48]; _f = [0]
def feet(t, db, near=1.0, what="the feet of the dead, one step", w=.2, seg=None):      # many bare feet that land together: 6 different steps in 35 ms
    j = _f[0]; _f[0] += 1; lp = 1500 + 7000 * near
    for q in range(3): i, k, s = MUD[(j * 2 + q * 4) % 9]; fx(t + [0, .013, .026][q], i, db - 1.5 * q, k, s, .26, .84 + .09 * q, 70, lp, [-.1, .6, -.6][q], w=w, log=what if q == 0 else False, seg=seg)
    for q in range(3): fx(t + [.006, .02, .034][q], "sc-barefeet", db - 5, 1, BARE[(j * 3 + q) % 8], .16, .72 + .08 * q, 90, lp, [.3, -.4, .75][q], w=w, log=False, seg=seg)
    fx(t, "sc-thump-soil", db - 3, 1, (.65, 3.88)[j % 2], .2, .8, 45, 420, 0, w=.1, log=False, seg=seg)
def suck(t, d, db, what="the common breath in, cloth sucked into every mouth", lp=5200):   # one wet breath of all mouths, through cloth
    u = ([0, d * .75, d], [.12, 1, .5])
    for q, r in enumerate((.62, .78, .95)): fx(t, "sc-breath-in", db - 2 * q, 1, .12, d, r * min(1, 1.5 / (d * r + .01)) if d * r > 1.6 else r, 180, lp, [0, -.5, .5][q], fi=.05, fo=.12, env=u, on=False, w=.12, log=what if q == 0 else False)
    fx(t + .05, "cloth-wring", db - 9, 1, .66, d * .95, .8, 500, 6000, .15, fi=.1, fo=.2, env=u, on=False, log=False); fx(t + d * .3, "iz-cloth", db - 8, 2, .05, d * .7, .7, 200, 3500, -.2, fi=.1, fo=.1, env=([0, d * .7], [.2, 1]), on=False, log=False)
def blow(t, d, db, what="and out again, cloth flutters", lp=4200):
    u = ([0, .12, d * .5, d], [.2, 1, .55, 0])
    for q, (i, k, r) in enumerate((("sc-breath-out", 1, .62), ("breath-dark", 1, .8), ("sigh-man", 1, .7))): fx(t, i, db - 2.5 * q, k, .35 if i == "sigh-man" else .05, d, r, 120, lp, [0, .5, -.5][q], fi=.04, fo=.3, env=u, on=False, w=.12, log=what if q == 0 else False)
    fx(t + .05, "cloth-flap", db - 5, 1, 2.6, d * .8, 1.1, 140, 2600, .1, fi=.05, fo=.3, env=u, on=False, log=False)
def clothrun(t, d, db, what, u=None, rate=.9, pan=0): fx(t, "vl-sheet-slide", db, 1, 1.4, d, rate, 160, 7000, pan, fi=.05, fo=.15, env=u, on=False, log=what); fx(t, "cloth-wring", db - 7, 1, .7, d, .75, 400, 7000, -pan, fi=.05, fo=.15, env=u, on=False, log=False); fx(t, "cloth-flap", db - 3, 1, 0, d, .8, 80, 1800, 0, fi=.03, fo=.15, env=u, on=False, log=False)
def slap(t, db, what, k=0, pan=0): fx(t, "splat", db, 1, None, .3, .85 + .07 * (k % 4), 90, 6500, pan, room="room", w=.3, log=what); fx(t + .004, "vl-cloth-throw", db - 3, 1 + k % 8, None, .3, .8, 120, 5000, pan, room="room", w=.2, log=False)
def wax(t, db, what, pan=.1): fx(t, "water-plop", db, 1, .05, .13, .62, 90, 1500, pan, w=.06, log=what); fx(t + .003, "taps-wood", db - 7, 2, .01, .06, .7, 120, 2200, pan, w=.05, log=False); fx(t + .012, "flesh-squelch", db - 12, 2, .01, .08, .8, 300, 3000, pan, w=0, log=False)
def nightair(a, b, db=-50): bed(a, b, "wind-leaves", db, 1, 1.0, 180, 1400, what="night air in the trees")
def chalk(t, ln, db, st, what, rate=1.0, pan=0): fx(t, "chalk", db, 2, st, ln, rate, 350, None, pan, room="room", w=.12, fo=.05, log=what)
# 1-4 the lane
nightair(0, 10.1, -49)
bell(0.0, .9, -11, "frame 0"); fx(0, "cloth-flap", -26, 1, 0, .4, .8, 90, 2500, log="wet cloth swings, the last step"); feet(C["stopAll"], -11, 1, "ALL the feet stop in one step")
for i, d in enumerate((.75, 1.45, 2.3, 7.2, 7.75, 9.0)): fx(d, "drip-ceiling", -33 + i % 3, 2, (.52, .86, 1.24, 3.12, 4.73, 6.1)[i], .18, .9, 300, None, (-.6, .5, -.3, .7, -.7, .4)[i], log="water drips from the hem")
clothrun(C["tilt"][0], .6, -27, "the big face tilts under the cloth"); fx(C["tilt"][0] + .12, "leather-rub", -33, 1, 1.16, .5, .7, 120, 2500, .2, log="a neck creaks")
clothrun(C["push"][0], .5, -25, "two hands press on his shoulders"); fx(C["push"][0] + .15, "iz-barestep", -20, 2, None, .25, .85, 60, 3000, log="he is pushed one step closer"); fx(C["push"][0] + .16, "steps-mud", -23, 1, 2.0, .3, 1, log=False)
suck(C["suck1"], 1.0, -21); clothrun(C["bend"][0], .8, -25, "the big face bends down past his ear", ([0, .5, .8], [.3, 1, .3]))
suck(*[C["suck2"][0], C["suck2"][1] - C["suck2"][0]], -14, "the breath in, right in front of us", 7000); wax(C["dropLand"], -14, "A DROP OF WAX lands on his sleeve"); blow(C["dropLand"] + .12, 1.1, -19)
fx(C["dropSwell"], "iz-drool", -36, 3, 0, .5, .8, 300, 4000, .3, fi=.1, on=False, log="wax swells on the bone candle")
for t in (5.98, 6.38): fx(t, "iz-barestep", -22, 1, None, .3, .9, 60, 4000, -.4, log="his bare steps"); fx(t + .01, "steps-mud", -24, 2, 1.48, .25, 1, pan=-.4, log=False)
bell(C["crossStop"], .8, -15, "the cross stops before her chest", 3.2); fx(C["crossStop"], "taps-wood", -28, 2, 1.51, .12, .7, lp=2500, log="the wood of the cross, still")
for i in range(3): feet(6.12 + .62 * i, -23, .6, "the dead flow round her circle")
clothrun(6.3, 1.7, -28, "cloth drags past on both sides", ([0, .8, 1.7], [.4, 1, .5])); fx(7.55, "swallow", -30, 1, 2.83, .35, 1.25, 150, 4000, room="room", log="she swallows")
sa, sb = C["sniff"]
for i, (d, k, s, l, p) in enumerate(((0, 2, .03, .3, -.5), (.24, 1, .69, .16, .1), (.42, 1, .85, .16, .1), (.6, 1, 1.03, .16, .15), (.86, 2, .03, .3, .6), (1.08, 1, 1.2, .16, -.2), (1.22, 1, 1.4, .3, -.2), (1.55, 2, 2.12, .3, 0))):
    fx(sa + d, "sniff-real" if k == 2 else "dog-sniff", (-19 if i > 3 else -21) - (0 if k == 2 else 3), k, s, l, .85, 250, 6500, p, room="room", w=.08, log="a nose under wet cloth sniffs along the line"); fx(sa + d, "cloth-wring", -33, 1, (.84, 1.04, 2.15, 3.33)[i % 4], .25, .9, 700, pan=p, log=False)
fx(C["dropOnLine"], "drip-bowl", -18, 1, 2.52, .2, .8, 200, room="room", w=.1, log="a drop falls on the chalk line"); fx(C["dropOnLine"] + .04, "sc-fizz", -21, 1, 1.5, .55, 1.15, 1200, None, env=([0, .1, .55], [.2, 1, .1]), fi=.02, fo=.3, on=False, room="room", w=.05, log="the chalk fizzes and runs"); fx(C["dropOnLine"] + .03, "sizzle", -27, 1, 0, .4, 1.3, 1800, fo=.3, log=False)
# 5-6 the tired man
bed(10.1, 13.9, "iz-birds", -45, 1, 0, 1200, 6000, .5, .4, 1.2, what="the last birds of the evening"); bed(10.1, 16.8, "wind-leaves", -47, 1, 3, 200, 1800, what="evening wind")
bell(10.75, .0, -26, "in the next valley", 3); bell(13.0, .15, -23, "a little nearer", 3); bell(15.25, .75, -13, "close", 4)
fx(10.35, "s2-sack", -27, 3, .29, .4, .9, 90, 5000, .4, log="his sack on the shoulder"); [fx(t, "run-dirt", -28, 1, s, .24, .85, 70, 4000, .45, log="his clogs on the path") for t, s in ((10.5, .33), (11.0, 1.29), (11.55, 2.77))]
feet(C["feetStep"], -20, .35, "behind the gate all the grey feet take ONE step", .5); fx(C["feetStep"] + .25, "hinge-squeal", -30, 3, 4.18, .5, .9, 200, 4500, .5, w=.4, log="the gate gives a little")
clothrun(C["reach"], .4, -31, "he reaches out, friendly"); fx(C["takes"], "hand-pat", -23, 2, None, .2, .8, 90, 4000, log="his hand closes on the wood"); fx(C["takes"] + .02, "taps-wood", -25, 2, .72, .14, .75, lp=2600, log=False)
fx(C["manWakes"][0] + .1, "sc-breath-scared", -22, 1, 3.75, .55, .85, 150, pan=-.3, log="the man wakes with a gasp"); wax(C["manWakes"][0] + .72, -27, "a drop of old wax falls off", -.2)
for i, (d, s) in enumerate(((0, .95), (.24, 1.73), (.46, 2.06), (.7, 3.17), (.93, 2.41), (1.17, .95), (1.4, 1.73))): fx(C["manRuns"] + d, "run-dirt", -20 - 2.2 * i, 1, s, .22, 1, 70, 6000 - 600 * i, -.3 - .1 * i, w=.15 + .08 * i, log="the man runs away")
fx(C["heSleeps"][0] + .9, "sigh-man", -29, 2, 1.53, .8, 1.15, 200, 3500, .3, fi=.1, log="the brother breathes out, asleep")
a, b = C["clothRise"]; clothrun(a, b - a + .08, -17, "the cloth rises over gate and wall", ([0, 1, 1.6], [.15, .8, 1.3])); fx(a + .15, "hinge-squeal", -21, 2, .1, 1.3, .7, 200, 5000, .3, env=([0, 1.3], [.3, 1]), on=False, log="the gate creaks under their weight"); suck(a + .3, 1.3, -20); fx(a + .9, "wood-crack", -24, 1, 1.53, .3, .8, pan=.3, log="a plank gives")
# 7-8 the kitchen
bed(S(7), E(8), "fire-crackle", -45, 1, 2, 150, 7000, -.5, .02, .05, what="a small fire"); fx(16.95, "spoon-cup", -29, 1, None, .4, .8, 200, room="room", w=.3, log="his spoon in the bowl"); fx(17.7, "steps-mud", -33, 2, .99, .3, .8, 80, 3000, log="mud between his toes under the table"); fx(18.0, "sip", -35, 3, None, .3, 1, room="room", log="he sips")
a, b = C["waxOff"]
for i, s in enumerate((.4, 1.22, 1.59)): fx(a + i * .27, "bs-nails-wood", -21, 1, s, .2, 1.15, 500, room="room", w=.1, log="her nail scratches the wax off"); fx(a + i * .27 + .02, "writing", -27, 2, (3.89, 5.01, 6.52)[i], .2, 1, 900, room="room", log=False)
fx(b - .05, "iz-combsnap", -24, 1, None, .12, .8, 300, room="room", w=.1, log="the wax breaks off"); fx(b + .12, "coin-wood", -33, 3, None, .12, .8, 400, 5000, room="room", w=.2, log="it falls on the table")
a, b = C["line11"]; chalk(a, b - a, -19, .01, "one more chalk line on the door post"); fx(a, "thump-wood", -29, 1, None, .1, .8, 90, 2500, room="room", w=.3, log=False); fx(b, "taps-wood", -22, 1, .01, .1, 1, room="room", w=.3, log="she takes the chalk off")
def soup(a, b, w=""):
    fx(a - .35, "sigh-man" if not w else "s2-sleep", -29, 2 if not w else 1, 1.53 if not w else .2, .6, 1.1, 180, 4000, fi=.08, room="room", log="the head nods" + w); fx(a + .3, "mud-boil", -23, 1, 2.39, .3, .8, 90, 2500, room="room", w=.2, log="the face goes into the soup" + w); fx(a + .42, "bucket-splash", -27, 1, .18, .6, .55, 90, 2200, fi=.05, fo=.3, room="room", w=.2, on=False, log="the soup swells over the rim" + w)
    for d, s, g in ((.6, 3.1, -25), (.74, 3.69, -28)): fx(a + d, "mud-boil", g, 1, s, .2, 1.1, 120, 3000, room="room", w=.2, log="blub" + w)
    fx(b + .05, "drip-bowl", -27, 2, 2.94, .2, .75, 150, room="room", w=.3, log="soup drips from the table" + w); fx(b + .02, "spoon-cup", -30, 1, None, .35, .7, 200, 5000, room="room", w=.3, log="the spoon slides off" + w)
fx(C["lids"] + .05, "giggle-child", -24, 1, .01, .45, 1.0, 200, pan=.3, room="room", w=.25, fo=.05, log="her short laugh, it stops"); soup(*C["sink"])
# 9 the walk
nightair(S(9), E(9), -48); bell(S(9) + .02, .6, -17, "it walks with them", 3); bell(S(9) + 2.54, .6, -18, "it walks with them", 2)
for i, t in enumerate(WALK):
    if i == EMPTY: fx(t, "vl-cloth-throw", -23, 5, None, .4, .7, 120, 3500, .3, w=.4, log="the empty place: cloth, and no step")
    else: feet(t, -16 if i < 4 else -14.5); fx(t + .02, "iz-barestep", -22, 2, None, .25, .95, 70, 3500, -.3, log="his own bare foot, in step with them")
    fx(t + .3, "cloth-flap", -30, 1, (.28, .78, 1.34, 1.85, 2.03, 2.69, 3.0)[i], .28, .8, 100, 2200, .3 * (-1) ** i, fi=.05, fo=.12, log=False)
suck(24.6, 1.3, -23); blow(26.2, 1.2, -24); clothrun(C["look"], .5, -26, "the face beside the empty place turns to it")
# 10 the field
bed(S(10), E(10), "rain-leaves", -31, 1, 2, 200, None, 0, .01, .02, what="rain on the field"); bed(S(10), E(10), "gh-rain", -36, 3, 1, 500, None, .4, .01, .02, what="rain in the puddles")
a, b = C["slide"]; fx(a - .25, "sc-shovel", -19, 1, 0, .4, 1.05, 90, log="the cross on the shovel"); fx(a, "rock-scrape", -23, 1, None, .55, 1.1, 200, 5000, fi=.05, log="it slides off the blade"); fx(b, "sc-thump-soil", -15, 1, .65, .3, .8, 50, 2500, log="it falls into the hole"); fx(b + .01, "steps-mud", -20, 1, 3.16, .3, .8, log=False)
for i, t in enumerate((FR(10, "B") + .03, FR(10, "B") + .25)): fx(t, "sc-shovel", -14, 1, 0, .5, .85 + .1 * i, 80, pan=.3, log="a shovel of wet earth"); fx(t + .12, "bus-dig", -18, 1, (2.62, 3.56)[i], .3, .8, 90, 5000, log="clods fall on the wood")
for i, t in enumerate(C["stamp"]): fx(t, "sc-thump-soil", -10, 1, (.65, 3.88)[i], .3, .75, 45, 1800, w=.08, log="she stamps it down with both feet"); fx(t, "steps-mud", -12, 1, (0, 2.0)[i], .3, .8, log=False); fx(t + .03, "steps-mud", -15, 2, .54, .25, .8, log=False); fx(t - .12, "sc-breath-scared", -26, 1, 1.94, .15, 1, 250, room="room", log="her angry breath")
# 11 the bed
bed(S(11), C["blanket"], "rain-window", -47, 1, 3, 200, 3500, 0, .1, .02, what="rain far outside"); [bell(S(11) + .15 + i * .9, .05, -27 + i, "midnight, far away", 2.4) for i in range(3)]
for i in range(2): fx(31.05 + i * 1.5, "s2-sleep", -31, 1 + i, .1, 1.3, .8, 150, 4000, -.3, fi=.15, room="room", on=False, log="he sleeps, really sleeps")
a = C["earth"]; fx(a - 1.45, "bus-dust", -31, 2, 1.86, .3, 1, 400, pan=.4, room="room", log="first grains under the blanket"); fx(a, "sand-hiss", -24, 1, .3, C["blanket"] - a - .02, .75, 250, 7000, .35, fi=.2, fo=.02, env=([0, .5, 1.9], [.3, .7, 1.2]), on=False, room="room", w=.2, log="wet earth trickles to the floor"); fx(a + .7, "bus-dig", -25, 3, 1.9, .3, .9, 150, 5000, .35, room="room", log="a clod hits the boards"); fx(a + 1.25, "bus-dig", -24, 4, 1.07, .3, .9, 150, 5000, .3, room="room", log="and one more")
# 12 the blanket
t = C["blanket"]; fx(t - .03, "cloth-flap", -11, 1, 3.95, .5, 1, 80, 6000, room="room", w=.2, log="THE BLANKET is torn off"); fx(t, "vl-sheet-slide", -15, 1, 2.35, .35, 1.1, 150, room="room", log=False); bell(t + .06, .85, -13, "the cross is back", 3)
fx(t + .15, "bus-dig", -20, 1, 2.62, 1.0, .8, 90, 5000, .2, fi=.02, on=False, room="room", w=.2, log="earth falls out of the bed"); [fx(t + d, "iz-stickyfold", -28, k, None, .35, .8, 300, 5000, p, room="room", w=.1, log="worms") for d, k, p in ((.35, 1, -.3), (.75, 3, .3), (1.55, 2, .1))]
a, b = C["fingers"]
for i in range(4): fx(a + i * .14, "re-bamboo-creak", -21 + i, 2 * i + 1, None, .22, .62, 120, 4500, .1, room="room", w=.15, log="his fingers close round the wood, one after the other"); fx(a + i * .14, "leather-rub", -25, 1, 2.16 + .24 * i, .2, .7, 120, 3000, room="room", log=False)
# 13 the window
bed(S(13), br, "wind-window", -38, 1, .3, 150, 2500, 0, .1, .02, what="gusts at the window")
for i, t in enumerate(C["faces"]): p = (-.2, .4, -.6, .6, 0, -.4, .3)[i]; slap(t, -13 + .5 * i, "a wet face slaps on the pane", i, p); fx(t + .08, "sc-glass-squeak", -21 + .5 * i, 1 + i % 2, (.3, .5, 1.2, 1.4, 2, 2.0, .9)[i], .55, .75 + .06 * i, 250, 6000, p, fi=.04, on=False, room="room", w=.2, log="skin squeaks down the glass")
slap(C["full"], -10, "nothing but faces", 7); suck(C["faces"][2], 1.1, -20); blow(C["faces"][4] + .2, .8, -20)
a, b = C["bend13"]; fx(a, "ship-groan", -17, 1, 5.7, b - a, .7, 60, 3000, room="room", w=.2, fi=.05, fo=.03, env=([0, 1], [.4, 1.3]), on=False, log="the window frame groans"); fx(a + .1, "door-creak-real", -20, 3, 4.0, .8, .6, 90, 4000, room="room", on=False, fi=.05, log="the bars bend")
for i, (d, k, s) in enumerate(((.02, 3, .8), (.3, 2, .9), (.48, 3, 1.08), (.62, 1, 2.75), (.74, 3, 1.47), (.84, 2, 1.42), (.93, 3, 1.65))): fx(a + d, "ice-crack-real", -19 + i, k, s, .2, 1.2, 300, pan=.5 * (-1) ** i, room="room", w=.2, log="cracks run through the glass")
# 14 the burst
fx(br, "sc-window-break", -5, 1, 0, 2.2, .95, 60, None, -.2, room="room", w=.25, fo=.3, log="THE WINDOW BURSTS"); fx(br + .02, "sc-window-break", -8, 2, 0, 2.2, .8, 60, None, .3, room="room", w=.2, fo=.3, log=False); fx(br, "wood-crack", -9, 1, .06, .8, .7, 60, room="room", w=.2, log="bars and frame break"); fx(br + .12, "wood-clatter", -14, 3, None, 1, .8, pan=.4, room="room", log="splinters on the floor")
fx(br + .05, "bucket-splash", -14, 1, .18, 2.1, .6, 60, 5000, fi=.1, fo=.05, env=([0, .4, .8, 2.1], [.5, 1, .5, 1.3]), on=False, room="room", w=.2, log="cloth pours in like a flood"); clothrun(br + .1, 2.05, -15, "cloth up to the beams", ([0, .4, .8, 1.5, 2.05], [.8, 1, .5, .8, 1.8])); clothrun(br + 1.0, 1.15, -18, "more cloth", ([0, 1.15], [.4, 1.3]), .7, .5)
for i in range(9): t = br + .35 + i * .2; feet(t, -15 + .5 * i, 1, "feet run on the boards") if i % 2 == 0 else fx(t, "barefoot-run", -17, 1, .2 + i * .31, .2, .85, 80, room="room", w=.2, pan=.4 * (-1) ** i, log="feet run on the boards")
for i in range(8): chalk(br + .4 + i * .2, .19, -10.5, (.01, .37, 1.12, 3.14, 3.72, 3.99, 4.38, 5.16)[i], "her chalk, as fast as she can, right in front", 1.35, -.1)
for i in range(3): fx(br + .3 + i * .6, "sc-breath-scared", -17, 1, (1.14, 1.94, 2.93)[i], .3, 1.05, 200, pan=-.2, room="room", w=.05, log="she pants")
fx(C["standUp"][0] + .3, "chair-moan", -25, 1, None, .5, .8, pan=-.6, room="room", log="the bed gives him up"); chalk(C["close"] - .06, .16, -8, 5.16, "THE CIRCLE CLOSES", .9)
suck(br + .9, 1.2, -18, "the breath in of all of them")
# 15-16 the wall that is not there
fx(cl, "sc-thump-soil", -9, 1, .65, .3, .62, 45, 480, room="room", w=.25, log="ONE DULL KNOCK of the air: they stand"); fx(cl, "bs-knock", -16, 2, None, .25, .6, 60, 700, room="room", w=.3, log=False)
t = C["handFlat"]; fx(t, "bs-knock", -10, 6, None, .25, .72, 60, 1300, room="room", w=.25, log="A HAND flattens on the air"); slap(t, -13, "wet cloth on nothing", 2)
a, b = C["slideDown"]; fx(a, "sc-glass-squeak", -25, 1, .4, b - a, .55, 150, 2600, room="room", w=.25, fi=.1, fo=.2, on=False, log="it slides down the air"); fx(a + .1, "iz-cloth", -29, 1, .1, 1.1, .7, 150, 2500, fi=.1, room="room", on=False, log=False)
for i, (t, d) in enumerate(((cl + .62, 1.0), (cl + 2.0, 1.2), (44.55, 1.2))): (suck if i != 1 else blow)(t, d, -27, "their breath, dull, behind a wall that is not there", 650)
fx(C["slideDown"][0] + .1, "sc-breath-scared", -22, 1, 5.05, .7, .8, 200, pan=-.1, room="room", w=.05, fi=.05, on=False, log="she lets her breath out"); fx(C["eyesFoot"], "iz-woodtick", -30, 2, None, .1, 1, room="room", w=.2, log="a board under her foot"); [fx(t, "iz-barestep", -22 - 1.5 * i, 1, None, .2, .85, 60, 2200, .3 + .15 * i, room="room", w=.35, log="he carries the cross away") for i, t in enumerate((44.3, 44.92, 45.54, 46.0))]; fx(C["decide"], "sc-breath-in", -29, 1, .2, .55, 1.3, 300, fi=.05, room="room", w=.03, on=False, log="she breathes in: she knows what to do")
bed(41.15, S(17), "rain-window", -50, 1, 5, 200, 2500, what="the night in the broken window")
# 17
bed(S(17), S(18), "fire-crackle", -46, 1, 9, 150, 6000, -.5, .02, .05, what="the small fire"); a, b = C["spoon"]; fx(a, "spoon-cup", -26, 1, None, .4, .72, 200, room="room", w=.3, log="the spoon in the bowl"); fx(b - .1, "teeth-snap", -22, 1, None, .1, 1.1, 500, 5000, room="room", log="it touches his teeth"); fx(a + .25, "sigh-man", -31, 3, .95, .9, .85, 150, 3000, fi=.1, room="room", log="his thin breath"); fx(b + .22, "drip-bowl", -30, 3, 1.03, .2, .8, room="room", w=.3, log="it runs back into the soup")
fx(C["grip"], "leather-rub", -29, 1, 2.4, .25, 1, 150, 4000, room="room", log="her fist round the chalk"); fx(C["grip"] + .22, "iz-combsnap", -26, 2, None, .1, 1, 400, room="room", w=.1, log="a crumb of chalk breaks"); fx(C["grip"] + .42, "iz-grainfall", -34, 1, None, .2, 1, 600, room="room", w=.2, log="and falls")
# 18 the circle
nightair(S(18), C["hold"], -48); a, b = C["circle"]
for i in range(4): fx(a + i * .39, "chalk", -13.5, 2, (3.72, 4.38, 1.12, 5.16)[i], .4, .72, 250, pan=(-.4, .4, .4, -.4)[i], w=.08, fo=.06, log="the chalk goes round, slow and thick"); fx(a + i * .39, "dr-brush-scrape", -24, 2, .5 + .8 * i, .38, 1, 400, 6000, fi=.05, fo=.08, on=False, log=False)
t = C["stamp18"]; fx(t, "steps-mud", -9, 1, 0, .4, .82, 60, w=.06, log="HER BARE FOOT comes down in the mud"); fx(t, "sc-thump-soil", -11, 1, .65, .3, .75, 45, 900, log=False); fx(t + .03, "flesh-squelch", -17, 1, .02, .3, .75, 200, log="mud between her toes"); [fx(t + d, "bus-dig", -27, 4, s, .1, 1.1, 300, pan=p, log="drops of mud") for d, s, p in ((.2, .66, .4), (.29, 1.07, -.5))]
for i, t in enumerate(C["flames"]): fx(t, "iz-flame", -29 + i, 1 + i % 4, None, .3, .9, 200, 5000, .3 - .2 * i, w=.8, log="a blue flame comes round the bend")
bell(C["flames"][0] - .1, .3, -20, "round the bend", 1.2); [feet(C["hold"] - .02 - .31 * (3 - i), -23 + 3.2 * i, .3 + .2 * i, "the feet come nearer, fast") for i in range(3)]; clothrun(C["flames"][0], C["hold"] - C["flames"][0], -21, "the cloth comes", ([0, .9], [.1, 1.3]))
# 19-20 SILENCE: rain on cloth, her breath, her sleeve
h = C["hold"]; bed(h + .02, C["turnAll"] - .015, "rain-canvas", -43, 2, .5, 400, 5000, 0, .55, .004, what="fine rain on wet cloth"); [fx(h + d, "drip-ceiling", -34, 2, s, .15, .85, 300, pan=p, log="single drops on the cloth") for d, s, p in ((.75, .52, -.6), (2.0, 1.24, .5), (2.95, 3.12, -.3), (4.35, 4.73, .6))]
for i, (d, s, l) in enumerate(((.3, 2.93, .5), (1.62, .02, .22), (2.55, 5.9, .6), (3.35, 6.88, .3))): fx(h + d, "sc-breath-scared", -27 - (i == 3) * 2, 1, s, l, .92, 200, pan=-.1, room="room", w=.02, log="her breath, close")
a, b = C["handUp"]; fx(a, "iz-cloth", -30, 2, .3, .7, .9, 250, fi=.08, room="room", w=.02, log="her sleeve, the hand comes up"); a, b = C["overLine"]; fx(a, "iz-cloth", -27, 1, .05, b - a, .85, 250, fi=.15, fo=.2, room="room", w=.02, log="the sleeve goes over the line")
t = C["grab"]; fx(t, "taps-wood", -17, 1, .01, .16, .8, 90, 4500, room="room", w=.06, log="A WOODEN CLICK: her hand on the cross"); fx(t + .004, "hand-pat", -24, 3, None, .15, .8, room="room", w=.02, log=False); [fx(C["hisOpen"] + i * .16, "leather-rub", -29, 1, (.37, 1.16, 1.46, 1.88)[i], .14, .85, 150, 3500, .3, room="room", w=.03, log="his fingers open, one after the other") for i in range(4)]
# 21 the peak
t = tu; [fx(t + d, "vl-cloth-throw", g, k, None, .3, r, 100, pan=p, log="ALL the faces turn: a whip of dry cloth" if d == 0 else False) for d, g, k, r, p in ((0, -7, 2, 1.1, -.5), (.02, -8, 4, .9, .5), (.045, -9, 8, 1.2, 0), (.07, -10, 6, .8, .2))]; fx(t, "cloth-tear", -12, 1, None, .25, 1.2, 300, log=False)
a, b = C["clothArm"]; clothrun(a, b - a + .25, -8, "the cloth shoots up her arm", ([0, .35, .65], [.6, 1.3, .4]), 1.25); fx(b, "cloth-flap", -9, 1, 3.95, .35, .9, 70, 4000, log="and stops flat above the chalk"); bell(t + .01, .9, -13, "with the turn", 2)
sc0 = C["scream"][0]
for d, k, s, l, g in ((0, 1, .92, 1.1, -10), (1.22, 1, 2.4, .75, -11), (2.05, 1, 4.31, .7, -10.5), (2.9, 2, .11, 1.0, -9)): fx(sc0 + d, "sc-scream", g, k, s, l, 1, 250, pan=-.05, w=.2, fo=.08, log="SHE SCREAMS")
for j, t in enumerate(G3):
    fx(t, "lt-whisk-mud", -14, 1, .3 + .8 * j, .7, .7, 60, 4500, fi=.02, fo=.1, on=False, log="her heel grinds through the mud"); fx(t, "steps-mud", -7, 1, (3.16, 3.87, 4.97)[j], .35, .7, 60, log="the foot slides, mud is pushed up"); fx(t + .3, "flesh-squelch", -17, 1, .02, .25, .65, 150, pan=.3, log="mud between the toes"); fx(t + .1, "rope-cut", -21, 1, None, .4, .7, pan=.3, log="cloth pulls tight"); bell(t, .85, -15, "a hand, two fingers, one", 1.2)
for i, d in enumerate((1.5, 2.35, 3.25)): suck(tu + d - .25, .7, -20, "they breathe in all at once")
# 22 dawn
t = ro; fx(t, "rooster-real", -12, 1, None, 1.9, 1, 250, pan=.4, w=.35, fo=.15, log="A ROOSTER"); fx(3.05 + t, "rooster-real", -25, 2, None, 2.4, 1.05, 400, 3000, -.6, w=1.0, log="another one, far away")
a, b = C["sinkAway"]; blow(a, b - a, -27, "all of them breathe out, once", 1100); clothrun(a + .15, b - a, -29, "the cloth sinks down, empty", ([0, .3, 1.35], [.3, 1, 0]), .7); fx(a + .85, "cloth-wring", -24, 1, 1.04, .5, .7, 120, 4000, log="it lies there like wet washing"); fx(b - .25, "steps-mud", -31, 2, 3.55, .3, .6, 60, 1500, log=False)
bed(a + .5, S(24), "iz-birds", -40, 2, 0, 900, 9000, .3, 1.2, .2, what="the first birds"); fx(C["mist"][0] + .3, "sc-breath-scared", -28, 1, 5.05, .8, .9, 200, room="room", w=.03, fi=.05, on=False, log="she breathes out"); fx(C["emptyHand"], "iz-cloth", -30, 4, None, .3, .9, room="room", w=.03, log="she opens her hand: nothing")
# 23
a, b = C["sitUp"]; fx(a, "jg-tatami", -30, 1, .3, .5, 1, 400, 6000, .3, fi=.08, on=False, log="he sits up in the wet grass"); fx(a + .15, "sc-breath-in", -30, 1, .2, .5, 1.2, 300, pan=.3, fi=.05, on=False, room="room", log="he wakes with a breath"); t = C["fly"]; clothrun(t, .3, -24, "she flies round his neck"); fx(t + .1, "hand-pat", -23, 2, None, .2, .7, 80, 3500, log=False); fx(t - .15, "sc-breath-scared", -26, 1, 3.75, .3, 1.1, 250, log="a sob and a laugh")
t = C["fallOver"]; fx(t, "sack-thump", -19, 2, None, .5, .9, 60, 3500, log="they fall over in the grass"); fx(t, "jg-tatami", -25, 2, .5, .4, 1.1, 300, 7000, fi=.02, on=False, log=False); fx(t + .2, "sc-laugh", -20, 1, 1.21, 1.5, 1, 200, pan=.15, w=.1, fo=.1, log="they laugh, both"); fx(t + .32, "giggle-child", -22, 3, 1.83, .5, .95, 200, pan=-.25, w=.1, log=False)
# 24 gold
bed(S(24), S(27), "fire-crackle", -43, 1, 4, 150, 7000, -.5, .05, .4, what="the hearth"); eiw = .2
for i, (d, id, k, s, g) in enumerate(((67.95, "plates-clink", 2, 0, -20), (68.55, "cups-clank", 1, .28, -21), (69.15, "plates-clink", 1, .33, -22), (69.75, "spoon-cup", 1, None, -24), (72.75, "plates-clink", 3, .39, -24))): fx(d, id, g, k, s, .4, 1, 250, pan=.3, room="room", w=.3, log="bowls clink with the tune")
for d, s in ((68.2, .59), (68.85, 3.13), (69.35, 4.11)): fx(d, "eat-crunch", -27, 1, s, .25, 1, 250, pan=.25, room="room", w=.15, log="bread, crumbs")
a, b = C["flourStep"]; fx(FR(24, "B") + .05, "s2-sand", -31, 1, 1, .5, 1.3, 500, 6000, fi=.1, on=False, room="room", log="the ring in the flour"); [fx(t, "sc-snow-step", -25, 1, s, .22, 1.5, 250, pan=p, room="room", w=.06, log="a finger steps in the flour") for t, s, p in ((a, .04, -.15), (a + .5, 3.25, .15), (b, 2.15, .25))]
a, b = C["tableSink"]; clothrun(a, b - a, -31, "we sink below the table"); [fx(b + d, "drip-bowl", -23 - i, 3, s, .2, .75, 150, 4000, .2, room="room", w=.4, log="water drips from her sleeve") for i, (d, s) in enumerate(((.05, 1.03), (.55, 1.99)))]; fx(b + .28, "steps-mud", -22, 2, .99, .35, .7, 60, 3000, log="her feet in grey mud"); [fx(b + d, "taps-wood", -33, 2, .72, .1, .9, lp=1500, pan=-.4, room="room", w=.3, log="his clean feet swing against the bench") for d in (.15, .72)]
# 25-26
t = C["lids25"]; fx(S(25) + .1, "sc-laugh", -21, 1, 2.03, .65, 1.12, 250, pan=-.2, room="room", w=.15, fo=.1, log="she laughs with him"); fx(S(25) + .15, "sc-laugh", -21, 2, 2.32, C["hisLaughStops"] - S(25) - .15, .92, 180, pan=.35, room="room", w=.15, fo=.12, env=([0, 1.3, 1.95], [1, .8, .35]), log="he laughs, then he stops"); soup(*C["sink25"], " (hers)")
a, b = C["armUp"]; fx(a, "drip-bowl", -22, 1, 2.73, .25, .7, 120, room="room", w=.25, log="her arm comes out of the soup"); fx(a + .08, "cloth-wring", -22, 1, 2.15, .9, .8, 200, room="room", w=.15, fi=.03, on=False, log="soup runs from her sleeve"); [fx(a + d, "drip-bowl", -26 - i, 2, s, .2, .85, 200, room="room", w=.3, log="it drips into the bowl") for i, (d, s) in enumerate(((.55, .07), (.85, 2.94), (1.3, 5.8), (2.2, 7.2)))]
bell(C["cuffTurns"], .35, -19, "very small: THE WAX on her sleeve", 3.2); wax(C["cuffTurns"], -24, "the wax"); fx(C["drain"][0] + .6, "sigh-man", -29, 3, .95, .5, 1.2, 200, 4000, fi=.05, room="room", w=.05, log="he holds his breath")
# 27
bed(S(27), S(28), "fire-crackle", -38, 2, 2, 120, None, -.5, .1, .03, what="the fire, close"); t = C["chalkLeft"]; fx(t + .1, "taps-wood", -24, 1, .98, .12, 1.1, 200, room="room", w=.2, log="he puts the chalk down on the table"); fx(t + .2, "coin-wood", -32, 1, None, .25, .7, 300, 5000, room="room", w=.2, log="it rolls a little")
[fx(t + .55 + i * .42, "wl-steps", -23 - i, 1 + i * 2, None, .35, .95, 70, 5000, .1 + .1 * i, room="room", w=.25, log="his steps to the door") for i in range(4)]; t = C["sill"]; fx(t - .45, "door-creak-real", -22, 4, .4, 1.1, .9, 120, 6000, .4, room="room", w=.3, fo=.3, log="the door"); bed(t - .2, S(28), "wind-gust", -36, 1, .5, 150, 2500, .4, .5, .03, what="night wind in the open door"); clothrun(C["looksBack"][0] + .15, .35, -34, "he looks back at the chalk"); [fx(C["gone"] - .5 + i * .38, "steps-mud", -29 - 3 * i, 2, (.54, 1.48)[i], .3, .9, 70, 3500, .5, w=.4, log="outside, in the mud") for i in range(2)]
# 28
t = S(28); nightair(t, S(29), -49); bell(t, .9, -11, "the picture of the start"); fx(t, "cloth-flap", -26, 1, 0, .4, .8, 90, 2500, log="the last step"); feet(t + .35, -11, 1, "ALL the feet stop in one step"); [fx(t + d, "drip-ceiling", -33, 2, s, .18, .9, 300, pan=p, log="water drips from the hem") for d, s, p in ((.9, .52, -.6), (1.9, 1.24, .5))]
a, b = C["handIn"]; fx(a, "iz-cloth", -29, 2, .3, .8, .9, 250, pan=.4, fi=.1, fo=.2, w=.05, log="his sleeve, the hand comes in, calm")
# 29
bed(S(29), 87.4, "wind-leaves", -43, 1, 2, 300, None, 0, .2, .4, what="wind"); a, b = C["leaves29"]; fx(a, "steps-leaves", -25, 2, .1, b - a, .9, 500, None, .3, fi=.15, fo=.3, on=False, log="dry leaves fly past"); a, b = C["snow29"]; bed(a, b + 1.2, "sd-wind", -42, 1, .5, 900, 5000, 0, .3, .6, what="snow, a hush"); fx(88.95, "steps-leaves", -29, 1, .2, .8, .9, 600, None, -.4, fi=.2, fo=.3, on=False, log="leaves again")
for i, t in enumerate(sw):
    bell(t, .35 + .08 * i, -17 + .5 * i, "swap %d" % (i + 1), 2.6); age = C["ages"][i]
    if age < 2: fx(t, "hand-pat", -23, 2, None, .2, .85 - .08 * age, 90, 4500, w=.05, log="hand over hand"); fx(t + .05, "taps-wood", -27, 2, .72, .1, .8, lp=3000, w=.05, log=False)
    else: fx(t - .03, "hands-rub-real", -23, 1 if age == 2 else 2, 3.87 if age == 2 else 1.5, .4, .9, 600, w=.05, on=False, fi=.05, log="old hands, dry as paper"); fx(t, "taps-wood", -27, 2, 1.51, .1, .7, lp=2600, w=.05, log=False)
    fx(t + .15, "iz-cloth", -33, 3, None, .25, .8, pan=.3 * (-1) ** i, log="sleeves")
# 30
t = S(30); bed(t, C["black"], "sd-wind", -47, 1, 1, 700, 3500, 0, .4, .01, what="snow falls"); fx(t + .35, "steps-snow-real", -25, 2, 1.11, .4, .85, 120, 5000, .3, log="an old man in the snow"); fx(t + .62, "sc-snow-step", -23, 1, .04, .3, .8, 90, 5000, .4, log="his stick"); fx(t + .63, "taps-wood", -30, 2, 2.28, .12, .7, lp=1500, pan=.4, log=False); fx(93.3, "leather-rub", -33, 1, .84, .5, .8, 150, 3000, .3, log="old joints")
a, b = C["handOver"]; fx(a, "iz-cloth", -29, 2, .3, .6, .85, 250, pan=.25, fi=.1, room="room", w=.03, log="his sleeve"); fx(b - .08, "hands-rub-real", -23, 1, 3.87, .5, .85, 500, fi=.06, on=False, room="room", w=.03, log="his old hand closes over hers"); fx(C["thumb"], "hands-rub-real", -28, 2, 1.5, .4, .8, 500, fi=.08, on=False, room="room", w=.03, log="his thumb strokes her hand"); fx(C["eyesOpen"][0], "sc-breath-in", -31, 1, .2, .7, 1.05, 300, pan=-.2, fi=.08, on=False, room="room", w=.03, log="she wakes, a small breath")
t = C["allTurn"]; [fx(t + d, "vl-cloth-throw", g, k, None, .35, r, 100, pan=p, log="ALL the faces turn to him" if d == 0 else False) for d, g, k, r, p in ((0, -13, 2, .9, -.5), (.03, -14, 4, .8, .5), (.06, -15, 8, 1, 0))]; suck(t + .14, C["black"] - t - .14, -15, "ONE breath in", 6500)
bell(C["black"], .95, -8, "BLACK", .4, seg=len(FX.cuts))
# ================================================================ out
def under(x, a, b, c):          # below the table the tune goes dull
    y = sos(x, None, 420, 3); m = np.interp(np.arange(len(x)) / SR, [a, b, c - .01, c], [0, 1, 1, 0])[:, None]; return x * (1 - m) + y * m * 1.15
m = under(MU.out(), C["tableSink"][0], C["tableSink"][1], S(25)); m = sos(m, 38); s = sos(FX.out(), 40); k = int(END * SR); fo = int(.004 * SR)
for nm, x in (("music", m), ("sfx", s)):
    x = x[:k].copy(); x[-fo:] *= np.linspace(1, 0, fo)[:, None]; wavfile.write(f"{OUT}/{nm}.wav", SR, x.astype(np.float32)); print(nm, "peak", round(float(np.abs(x).max()), 2), "rms dB", round(20 * np.log10(np.sqrt((x ** 2).mean())), 1), round(len(x) / SR, 2), "s")
json.dump(sorted(MC), open(OUT + "/music_cues.json", "w"), indent=0); json.dump(sorted(SC, key=lambda q: q["t"]), open(OUT + "/sfx_cues.json", "w"), indent=0)
