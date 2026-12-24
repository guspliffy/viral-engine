#!/usr/bin/env python3
# The flying canoe: THE SCORE. One Québec reel (own notes, D major, 16 bars of 2/4 at 116) on a recorded solo violin, with
# podorythmie (feet on a wooden box), plucked bass and low strings; it is danced, limps, slips, mourns, comes back whole
# and stops dead. Round it recorded orchestra. VSCO 2 CE + VCSL, both CC0: no synth, no hum, no held drone.
#   git clone the two collections as tools/sound/horror-cues.py says into out/instruments/{vsco,vcsl} (sparse: the folders in INST + Cajon)
#   python3 storyboards/series/legend/flying-canoe/sound/score.py out/instruments
# -> sound/score-tune.ogg (the reel) + sound/score-dark.ogg (the orchestra), mono, the board's 1x clock (timing.json), score.json.
import importlib.util, json, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END = TJ["end"]; K = TJ["knocks"]
S = lambda n, s=0.0: SH[n]["t0"] + s
E = lambda n, s=0.0: SH[n]["t1"] + s
def F(n, k, s=0.0): return next(f[1] for f in SH[n]["framings"] if f[0] == k) + s
def W(i, word, s=0.0): return next(w[1] for w in TJ["lines"][i]["words"] if w[0].lower().startswith(word.lower())) + s
VE = lambda i, s=0.0: TJ["lines"][i]["voEnd"] + s
GOD = 78.15                      # where the vowel of "God" really starts in the take (measured; the word list says 78.22)
ST16, ST29 = 1 / .6, 1 / .62     # one paddle stroke in 16 and 29 (scene libs: s * .6, s * .62), the catch at the shot's start

I = hc.INST; FIDDLE = "Strings/Solo Violin/"
I.update({
    "fdl": (FIDDLE + "Arco Vib", r"_([A-G]\d)_([fp])", "p", "f", 0), "fsp": (FIDDLE + "spic", r"_([A-G]\d)_(v\d)_rr1", "v1", "v2", 12),
    "fpz": (FIDDLE + "Pizz", r"_((?!C5)[A-G]\d)_([fp])_RR1", "p", "f", 0),
    "vns": ("Strings/Violin Section/susVib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "vsp": ("Strings/Viola Section/spic", r"_([A-G]#?\d)_(v\d)_[rR][rR]1", "v1", "v2", 12),
    "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12), "horn": ("Brass/F Horn/sus", r"_sus_((?!A2)[A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "tbn": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "tuba": ("Brass/Tuba/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12)})
hc.PLUCK |= {"fsp", "fpz", "cbp", "vsp"}
hc.INST = {k: I[k] for k in ["fdl", "fsp", "fpz", "vns", "vas", "vsp", "cbp", "horn", "tbn", "tuba", "vln", "vla", "vc", "cb", "vcs", "cbs", "spc", "psb", "harp"]}
B = hc.Bank(sys.argv[1] + "/vsco")
for k in hc.INST: assert B.notes.get(k), k
CAJ = "../vcsl/Idiophones/Struck Idiophones/Cajon/Cajon_hit%s.wav"; FALL = "Brass/OldTrombone/Fall/Trombone_Fall_%s.wav"

seed = [41]
def rnd():
    seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
BUS = {"tune": np.zeros(int((END + 6) * SR)), "dark": np.zeros(int((END + 6) * SR))}; ROWS = []
bpf = lambda x, lo, hi, n=2: sosfilt(butter(n, [lo, hi], "band", fs=SR, output="sos"), x)

class Seg:
    """one passage: t0 on the board; stop = everything damped there (dead); db = level of its loudest 400 ms"""
    def __init__(s, bus, name, t0, length, db, stop=None, damp=0.05, fx=None):
        s.bus, s.name, s.t0, s.db, s.stop, s.damp, s.fx = bus, name, t0, db, stop, damp, fx; s.c = hc.Cue(B, (stop - t0) if stop else length)
    def note(s, inst, n, t, dur, g=.5, hum=True, **k):
        u = t - s.t0 + (.012 * rnd() if hum else 0); s.c.note(inst, n, max(0, u), dur, g=g * (1 + .1 * rnd() if hum else 1), **k)
    def drum(s, p, t, g=.8, hum=False, **k): s.c.drum(p, max(0, t - s.t0 + (.01 * rnd() if hum else 0)), g * (1 + .1 * rnd() if hum else 1), **k)
    def bow(s, n, t, dur, g=.5, loud=True, att=.014, rel=.05, swell=(1, 1), bend=0., vol=None, skip=None, hum=True, cents=0.):
        """one bow stroke of the solo violin: the bow is already on the string (start inside the sample), then a real short envelope"""
        m = (midi(n) if isinstance(n, str) else n) + cents / 100; tag = "f" if loud else "p"
        k = min([z for z in B.notes["fdl"] if z[1] == tag], key=lambda z: abs(z[0] - m)); r, a = B.load(k[2], True)
        N = int(dur * SR); u = np.arange(N) / max(1, N); off = (skip if skip is not None else (.09 if dur < .3 else .03) + .05 * abs(rnd())) * r
        pos = np.minimum(off + np.cumsum(2 ** ((m - k[0] + bend * u ** 2) / 12) * r / SR), len(a) - 2); i = pos.astype(int); f = (pos - i)[:, None]
        y = a[i] * (1 - f) + a[i + 1] * f; w = np.minimum(1, np.arange(N) / (att * SR)) * np.minimum(1, (N - np.arange(N)) / (rel * SR))
        y = y * (np.sin(w * np.pi / 2) ** 1.5 * np.geomspace(max(swell[0], .02), max(swell[1], .02), N))[:, None]
        s.c.put(y, max(0, t - s.t0 + (.012 * rnd() if hum else 0)), g * (1 + .1 * rnd() if hum else 1))
    def end(s):
        x = s.c.done(bool(s.stop)).mean(1)
        if s.stop: x = x[:int((s.stop - s.t0) * SR)]
        if s.fx is not None: x = s.fx(x)
        if s.stop: k = int(s.damp * SR); x[-k:] *= np.linspace(1, 0, k) ** 2
        w = int(.4 * SR); cs = np.cumsum(np.concatenate([np.zeros(w), x * x, np.zeros(w)])); e = (cs[w:] - cs[:-w]) / w; x = x * 10 ** (s.db / 20) / (np.sqrt(e.max()) + 1e-12)
        i = int(s.t0 * SR); O = BUS[s.bus]; n = min(len(x), len(O) - i); O[i:i + n] += x[:n]; ROWS.append((s.bus, s.name, s.t0, s.stop or s.t0 + len(x) / SR, s.db))

# ---- THE REEL: 16 bars of 2/4, (note, sixteenths). Its first four notes, A D F# E, are what stays with him and with her.
BEAT = 60 / 116; Q = BEAT / 4
TUNE = [[("A4", 2), ("D5", 2), ("F#5", 3), ("E5", 1)], [("D5", 2), ("B4", 2), ("A4", 4)],
        [("A4", 2), ("D5", 2), ("F#5", 2), ("A5", 2)], [("B5", 2), ("A5", 1), ("F#5", 1), ("E5", 4)],
        [("A4", 2), ("D5", 2), ("F#5", 3), ("E5", 1)], [("D5", 2), ("B4", 2), ("G5", 2), ("F#5", 2)],
        [("E5", 1), ("F#5", 1), ("E5", 1), ("C#5", 1), ("A4", 2), ("C#5", 2)], [("D5", 4), ("D5", 2), ("F#5", 1), ("G5", 1)],
        [("A5", 2), ("F#5", 1), ("A5", 1), ("B5", 2), ("A5", 2)], [("F#5", 1), ("E5", 1), ("D5", 2), ("F#5", 4)],
        [("G5", 2), ("E5", 1), ("G5", 1), ("A5", 2), ("G5", 2)], [("F#5", 1), ("D5", 1), ("E5", 2), ("A4", 4)],
        [("A5", 2), ("F#5", 1), ("A5", 1), ("B5", 2), ("D6", 2)], [("A5", 2), ("F#5", 2), ("D5", 2), ("F#5", 2)],
        [("E5", 1), ("F#5", 1), ("G5", 1), ("E5", 1), ("C#5", 2), ("A4", 2)], [("D5", 6), ("A4", 2)]]
D_, G_, A_, BM = ("D2", "A1", ["A3", "D4", "F#4"]), ("G2", "D2", ["B3", "D4", "G4"]), ("A1", "E2", ["A3", "C#4", "E4"]), ("B1", "F#2", ["B3", "D4", "F#4"])
HARM = [D_, G_, D_, A_, D_, G_, A_, D_, D_, BM, G_, A_, D_, D_, A_, D_]
MINOR = {6: -1, 11: -1, 1: -1}        # F# -> F, B -> Bb, C# -> C
minor = lambda n: midi(n) + MINOR.get(midi(n) % 12, 0)
ALL = "fiddle twin feet bass low chop".split()

def feet(s, t, q=Q, g=1.0):
    """podorythmie, one beat: heel, (rest), toe, toe: dry wood, the off-beat speaks"""
    s.drum(CAJ % "2_mp_rr1", t, .30 * g, hum=True, dur=.22, fade=.1); s.drum(CAJ % "3_f_rr1", t + 2 * q, .50 * g, hum=True, dur=.2, fade=.1); s.drum(CAJ % "3_mp_rr2", t + 3 * q, .34 * g, hum=True, dur=.2, fade=.1)

def reel(s, t0, until, bar=0, q=Q, parts=ALL, g=1.0, shift=None, swell=None):
    """the band from `bar` on; shift(t) -> semitones; swell = (g at t0, g at until)"""
    t = t0; b = bar; sh = shift or (lambda t: 0.); vol = lambda t: g * (1 if not swell else swell[0] + (swell[1] - swell[0]) * (t - t0) / max(.1, until - t0))
    while t < until - .03:
        bass, fifth, ch = HARM[b % 16]; p = 0
        for n, ln in TUNE[b % 16]:
            tn = t + p * q
            if tn >= until - .03: break
            d = ln * q; acc = 1.18 if p == 0 else 1.05 if p == 4 else .9; v = .5 * acc * vol(tn); m = midi(n) + sh(tn); run = ln == 1
            if "fiddle" in parts:
                if ln >= 3 and p in (0, 4): s.bow(m + 2, tn - .03, .05, g=v * .7, att=.006, rel=.02)        # the little cut before a long note
                s.bow(m, tn, d * (1.02 if run else .93), g=v, att=.02 if run else .010, rel=.03 if run else .05, swell=(1.1, .8) if ln < 3 else (1.1, .95))
                if not run: s.note("fsp", m, tn, .22, g=.20 * acc * vol(tn), att=.002, rel=.05, loud=True)    # the bite of the bow
                if p in (0, 4) and m > 74: s.bow(midi("A4") + sh(tn), tn + .004, min(d, .2), g=v * .30)      # the open string rings along
            if "twin" in parts: s.bow(m, tn + .016, d * .95, g=v * .42, cents=7, att=.016)
            if "oct" in parts: s.note("vas", m - 12, tn, d * 1.0, g=v * .75, att=.03, rel=.08, loud=True)
            if "sect" in parts: s.note("vns", m, tn, d * 1.05, g=v * .55, att=.035, rel=.1, loud=True)
            p += ln
        for k in (0, 1):
            tb = t + k * 4 * q
            if tb >= until - .03: break
            v = vol(tb); lo = midi(bass if k == 0 else fifth) + sh(tb)
            if "bass" in parts: s.note("cbp", lo, tb, .5, g=.62 * v, att=.002, rel=.12, loud=True)
            if "low" in parts: s.note("spc", lo + 12, tb, .3, g=.34 * v, att=.002, rel=.08, loud=True); s.note("vcs", lo + 12, tb, 1.7 * q, g=.34 * v, att=.03, rel=.09, swell=(1.1, .7))
            if "chop" in parts and tb + 2 * q < until - .03:
                for c in ch: s.note("vsp", midi(c) + sh(tb), tb + 2 * q, .2, g=.13 * v, att=.002, rel=.06, loud=True)
            if "warm" in parts and k == 0:
                for c in ch: s.note("vns" if midi(c) > 61 else "vas", midi(c) + 12, tb, min(8 * q + .06, until - tb), g=.16 * v, att=.12, rel=.15)
                s.note("horn", midi(ch[1]), tb, min(8 * q, until - tb), g=.22 * v, att=.08, rel=.12); s.note("cbs", lo, tb, 7 * q, g=.4 * v, att=.05, rel=.12)
            if "harp" in parts:
                for j in range(4): s.note("harp", midi([ch[0], ch[1], ch[2], ch[1]][j]) + 12, tb + j * q, .8, g=.13 * v, att=.002, rel=.3)
            if "feet" in parts: feet(s, tb, q, v)
        t += 8 * q; b += 1

def slow(s, notes, t, g=.5, loud=False, swell=(.7, 1), rel=.12, att=.07, cents=0):
    for n, d in notes:
        s.bow(n, t, d + .05, g=g, loud=loud, att=att, rel=rel, swell=swell, skip=.02, cents=cents); t += d
    return t

def hit(s, t, ns=("D2", "Ab2", "Eb3", "A3"), hi=("D4", "Ab4", "Eb5"), dur=1.3, g=1.0, drums=True, brass=True):
    for n in ns: s.note("vc", n, t, dur, g=.7 * g, swell=(1.4, .08), att=.004, rel=.3, loud=True, hum=False)
    for n in hi: s.note("vln", n, t, dur, g=.5 * g, swell=(1.4, .08), att=.004, rel=.3, loud=True, hum=False)
    if brass:
        for n in ns[:2]: s.note("tbn", midi(n) + 12, t, dur * .8, g=.6 * g, swell=(1.3, .1), att=.012, rel=.3, loud=True, hum=False)
        s.note("tuba", ns[0], t, dur * .8, g=.7 * g, swell=(1.3, .1), att=.012, rel=.3, loud=True, hum=False)
    if drums: s.drum(hc.BD % "fff_1", t, 1.0 * g); s.drum(hc.TIMP % (2, "v4"), t, .8 * g, dur=1.6)

# ================================================================ 1-3
fall = W("L01", "fall", .16)
s = Seg("dark", "1 low swell to 'fall'", .12, 0, -17, stop=fall, damp=.05)
for inst, n, g in [("vcs", "D3", .6), ("cbs", "D2", .7), ("vc", "Eb3", .35)]: s.note(inst, n, .14, fall - .14, g=g, swell=(.05, 1.4), glide=1.0, att=.2, rel=.01, loud=True, hum=False)
s.end()
b3 = F(3, "B")
s = Seg("tune", "3A four notes alone", S(3), 0, -20, stop=b3 + .1, damp=.1); slow(s, [("A4", .36), ("D5", .36), ("F#5", .55), ("E5", .42)], S(3, .03), g=.5, loud=True, att=.05); s.end()
s = Seg("tune", "3B first phrase + bass", b3, 0, -17.5, stop=E(3, .12), damp=.2); reel(s, b3 + .02, E(3), parts=["fiddle", "twin", "bass", "low", "harp", "warm"], swell=(.7, 1.15)); s.end()
# ================================================================ 4-8
far = lambda x: bpf(x, 350, 3200)
s = Seg("tune", "4-5 two cold notes", S(4, .9), 4.4, -25, fx=far)
s.note("psb", "A5", S(4, .95), 1.7, g=.5, swell=(.4, 1), att=.35, rel=.6); s.note("psb", "D6", S(4, 2.75), 1.9, g=.45, swell=(.8, .4), att=.3, rel=.9); s.end()
s = Seg("dark", "5-7 low strokes in the gaps", 12.3, 8.6, -21)
for k, (t, n, d) in enumerate([(12.41, "D2", .36), (13.33, "D2", .32), (14.45, "Eb2", .5), (16.24, "D2", .34), (17.69, "F2", .34), (18.80, "E2", .42), (20.24, "Eb2", .36)]):
    s.note("cbs", n, t, d, g=.55 + .05 * k, swell=(1.1, .6), att=.02, rel=.1, loud=k > 2, hum=False); s.note("vcs", midi(n) + 12, t, d, g=.5, swell=(1.1, .6), att=.02, rel=.1, loud=k > 2, hum=False); s.note("vcs", midi(n) + 13, t, d, g=.22, swell=(1, .5), att=.03, rel=.1, hum=False)
s.end()
s = Seg("tune", "8 two plucks", S(8, .2), 1.8, -20); s.note("cbp", "D2", S(8, .3), .6, g=.8, att=.002, loud=True, hum=False); s.note("cbp", "G#1", S(8, .85), .9, g=.8, att=.002, loud=True, hum=False); s.end()
a = W("L08", "church", .2); st = .105                                       # the cheeky turn while the scarf is tied; its button after the last word
s = Seg("tune", "8 cheeky turn", a, 0, -17, stop=E(8), damp=.08)
for k, n in enumerate(["F#5", "G5", "F#5", "E5"]): s.bow(n, a + .01 + k * st, st, g=.5, att=.012, rel=.03, hum=False)
s.bow("D5", a + 4 * st, .13, g=.6, bend=-1.5); t = VE("L08", .06)
s.note("fpz", "A4", t, .3, g=.7, att=.002, loud=True); s.note("cbp", "D2", t + .17, .4, g=.9, att=.002, loud=True); s.note("fpz", "D5", t + .17, .4, g=.8, att=.002, loud=True); s.end()
# ================================================================ 9-12
b9 = F(9, "B")
s = Seg("dark", "9A plucks rise with the ribs", S(9), 0, -18, stop=b9, damp=.02)
t, i = S(9, .04), 0; ns = ["D3", "F#3", "A3", "B3", "D4", "F#4", "A4", "B4", "D5", "F#5", "A5"]
while t < b9 - .05 and i < len(ns):
    s.note("fpz" if midi(ns[i]) >= 55 else "harp", ns[i], t, .4, g=.4 + .05 * i, att=.002, rel=.1, loud=True); s.note("cbp", midi(ns[i]) - 24 if midi(ns[i]) < 62 else midi("A1"), t, .4, g=.4 + .03 * i, att=.002, loud=True); t += .16 - .008 * i; i += 1
for n in ["A3", "E4", "A4"]: s.note("vla" if midi(n) < 66 else "vln", n, S(9, .25), b9 - S(9, .25), g=.4, swell=(.05, 1.4), att=.2, rel=.004, loud=True)
s.drum(hc.ROLL % (2, "v5"), S(9, .3), .5, dur=b9 - S(9, .3), swell=(.05, 1), fade=.01); s.end()
CUT10 = S(10); G9 = np.ceil(b9 / BEAT) * BEAT       # the dancers and the fiddler of 10 move on t = n * beat (PP.dancers): so does the reel
s = Seg("tune", "9B TAKES OFF", b9, 0, -13.5, stop=CUT10 + .02, damp=.02); s.bow("A4", b9, G9 - b9 + .01, g=.5, att=.01, rel=.02); reel(s, G9, CUT10, parts=ALL + ["warm", "oct"], swell=(.85, 1.3))
s.drum(hc.BD % "ff_1", b9, .7); s.drum(hc.CYM % "hit_softmall_roll2_cresc" if os.path.exists(f"{sys.argv[1]}/vsco/" + hc.CYM % "hit_softmall_roll2_cresc") else hc.BD % "f_1", b9, .22, dur=1.7); s.end()
def room(x):         # the same band, one room further: wood walls, less air; ducks at the knocks without stopping
    y = bpf(x, 110, 2600, 1); n = int(.5 * SR); ir = np.random.RandomState(3).randn(n) * np.exp(-np.arange(n) / SR * 11); ir /= np.sqrt((ir ** 2).sum())
    from scipy.signal import fftconvolve
    y = y + .35 * bpf(fftconvolve(x, ir)[:len(x)], 200, 2400); t = b9 + np.arange(len(y)) / SR
    g = np.interp(t, [CUT10 - .02, K["10"][0] - .02, K["10"][0], K["10"][2] + .25, K["10"][2] + .65], [1, .4, .3, .3, 1]); return y * g * (t >= CUT10 - .01)
s = Seg("tune", "10 the room dances", b9, 0, -18, stop=S(11, .05), damp=.05, fx=room); reel(s, G9, S(11)); s.end()
s = Seg("tune", "11 fiddle sings over the kiss", S(11), 0, -18, stop=E(11, .02), damp=.03)
end = slow(s, [("A4", .42), ("D5", .42), ("F#5", .95), ("E5", .32), ("D5", .5), ("B4", .4), ("A4", .6)], S(11, .02), g=.55, loud=True, att=.06, swell=(.8, 1.05))
for t, n in [(S(11, .02), "D3"), (S(11, 1.8), "G3")]: s.note("harp", n, t, 1.6, g=.35, att=.002); s.note("harp", midi(n) + 7, t + .12, 1.5, g=.28, att=.002); s.note("harp", midi(n) + 16, t + .24, 1.4, g=.25, att=.002)
s.end()
a = S(11, 1.4)
s = Seg("dark", "11 one low note grows", a, 0, -17, stop=E(11), damp=.012)
for inst, n, g in [("cbs", "Eb2", .8), ("vcs", "Eb3", .45), ("cb", "Eb2", .35)]: s.note(inst, n, a + .02, E(11) - a, g=g, swell=(.05, 1.3), glide=-1.0, att=.3, rel=.01, loud=True, hum=False)
s.end()
s = Seg("tune", "12A dance, stops on 'Don't ask.'", S(12), 0, -17, stop=W("L12", "Don't", .02), damp=.03); reel(s, S(12, .0), W("L12", "Don't"), bar=8); s.end()
# ================================================================ 13-17
s = Seg("tune", "13 fiddle, tender", S(13, .1), 0, -22, stop=E(13, .1), damp=.35)
slow(s, [("A4", .5), ("D5", .5), ("F#5", .8), ("E5", .3), ("D5", .5), ("B4", .5), ("A4", 1.0)], S(13, .12), g=.5, att=.09); s.end()
brush = F(14, "B", .64)
s = Seg("tune", "14 limping, one wrong note", S(14, .05), 0, -19, stop=brush + .62, damp=.12)
t = S(14, .08); long_, short = .36, .17; seq = [n for b in TUNE[:4] for n, _ in b] * 2; i = 0
while t < brush - .22:
    s.note("fpz", seq[i], t, .5, g=.6 if i % 2 == 0 else .4, att=.002, loud=i % 2 == 0)
    if i % 4 == 0: s.note("cbp", ["D2", "A1"][(i // 4) % 2], t, .5, g=.6, att=.002, loud=True)
    if i % 4 == 2: s.drum(CAJ % "3_mp_rr1", t + .02, .22, dur=.2, fade=.1)
    t += (long_ if i % 2 == 0 else short) + (.09 if i % 6 == 5 else 0); i += 1
s.bow("G#4", brush, .5, g=.75, att=.02, swell=(1.1, .5), bend=-.6, hum=False); s.note("cbs", "D2", brush, .4, g=.6, swell=(1, .4), att=.02, loud=True, hum=False); s.end()
stop15 = W("L15", "stop", .02)
s = Seg("tune", "15 single plucks stop with the tracks", S(15), 0, -22, stop=stop15 + .02, damp=.05)
for k, n in enumerate(["A4", "D5", "F5", "E5", "D5"]): s.note("fpz", n, S(15, .12 + .5 * k), .8, g=.6, att=.002, loud=True); s.note("harp", midi(n) - 12, S(15, .12 + .5 * k), .8, g=.25, att=.002)
s.end()
s = Seg("dark", "16 low strings + a drum a stroke", S(16), 0, -17, stop=S(17), damp=.06)
for k, (n, m, h) in enumerate([("D2", "D3", 0), ("Bb1", "F3", .5), ("Eb2", "Gb3", 1), ("C#2", "G3", 1.5)]):
    t = S(16, .02 + ST16 * h); L = min(ST16 / 2 - .1, S(17) - t)
    if k % 2 == 0: s.drum(hc.GIANT % "f_1", t, .9 + .1 * k); s.drum(hc.BD % "mp_1", t, .7)
    for inst, q, g in [("cbs", n, .7), ("vcs", midi(n) + 12, .55), ("vc", m, .4)]: s.note(inst, q, t, L, g=g * (1 + .2 * k), swell=(.35, 1.1), att=.12, rel=.14, loud=k > 0, hum=False)
s.end()
touch, hiss = F(17, "B", .35), S(18)
def slip(t): return 0. if t < touch else -1. - .55 * max(0, t - touch - .4)
s = Seg("tune", "17 happy, slips a half tone, breaks", S(17), 0, -16, stop=hiss + .05, damp=.02)
reel(s, S(17, .01), touch, bar=4, parts=ALL + ["oct"]); reel(s, touch + .03, hiss + .04, bar=6, q=Q * 1.12, parts=["fiddle", "twin", "bass", "low", "feet"], shift=slip)
s.bow("C5", hiss - .33, .36, g=.9, bend=-7, swell=(.8, 1.6), rel=.01, hum=False); s.end()
# ================================================================ 18-22
rear, clench = F(18, "B"), F(18, "B", .34)
s = Seg("dark", "18 stabs: rear, clench; tremolo at the edge", hiss, 0, -13, stop=W("L18", "Then", .0), damp=.03)
for j, n in enumerate(["E5", "F5", "Bb5"]): s.note("vln", n, hiss + .02 + .1 * j, rear - hiss - .02, g=.4, swell=(.06, 1.3), glide=1.5, att=.1, rel=.02, loud=True)
hit(s, rear); hit(s, clench, ns=("Eb2", "A2", "E3", "Bb3"), hi=("Eb4", "A4", "E5"), g=.95)
for k in range(4): s.note("spc", ["D2", "Eb2", "D2", "Gb2"][k], rear + .1 + .08 * k if k < 3 else clench + .16, .3, g=.7, loud=True, att=.002)
c = F(18, "C")
for k, (t, n) in enumerate([(c + .02, "D3"), (c + .14, "Eb3"), (c + .26, "Gb3")]): s.note("spc", n, t, .4, g=.8, loud=True, att=.002, hum=False); s.note("spc", midi(n) + 12, t, .4, g=.5, loud=True, att=.002, hum=False)
for n, g1 in [("Eb5", .3), ("E5", -.3), ("A5", .4)]: s.note("vln", n, c + .3, S(19, .1) - c - .3, g=.42, swell=(.25, 1.1), glide=g1, att=.15, rel=.03, loud=True)
s.note("vc", "D2", c + .3, S(19, .1) - c - .3, g=.6, swell=(.3, 1.1), att=.15, rel=.03, loud=True); s.drum(hc.BD % "ff_1", c + .3, .6); s.end()
s = Seg("tune", "20 one violin, very slow, minor", S(20, .1), 3.55, -19)
slow(s, [("A4", .48), ("D5", .48), ("F5", .86), ("E5", .3), ("D5", .5), (midi("Bb4"), .32), ("A4", .6)], S(20, .14), g=.55, att=.1, swell=(.75, 1)); s.end()
s = Seg("dark", "21A crack, low brass falls", S(21), 0, -13, stop=F(21, "B", .25), damp=.3)
s.drum(hc.BD % "fff_1", S(21, .02), 1.0); s.drum(hc.GIANT % "ff_1", S(21, .02), .8)
for inst, n, g in [("tbn", "D3", .8), ("tbn", "Ab3", .6), ("tuba", "D2", .9), ("vc", "Eb3", .5), ("vcs", "Ab2", .5), ("vln", "Eb5", .35)]: s.note(inst, n, S(21, .03), 1.15, g=g, swell=(1.2, .35), glide=-9, att=.02, rel=.25, loud=True, hum=False)
s.end()
hand = F(21, "B", 1.7)
s = Seg("tune", "21B held-back violin", F(21, "B", .2), 0, -20, stop=hand + .03, damp=.06)
t = F(21, "B", .28)
for n, d, g in [("A4", .20, .5), ("D5", .20, .5), ("F5", .34, .55), ("E5", .16, .42), ("D5", .24, .38)]: s.bow(n, t, d, g=g, loud=False, att=.03, rel=.07, swell=(1, .8)); t += d + .055
s.end()
s = Seg("dark", "22A high strings fall", S(22), 0, -18, stop=F(22, "B"), damp=.25)
for n, g in [("A5", .5), ("Bb5", .4), ("E6", .3)]: s.note("vln", n, S(22, .05), 1.65, g=g, swell=(.5, .8), glide=-19, att=.15, rel=.3, loud=True, hum=False)
s.note("vla", "Eb4", S(22, .3), 1.4, g=.35, swell=(.4, .7), glide=-14, att=.2, rel=.3, loud=True); s.end()
# ================================================================ 23-24: the whole phrase, warm, with its end; then on, and dead on "God"
s = Seg("tune", "23-24 THE TUNE WHOLE, dead on 'God'", S(23), 0, -12.5, stop=GOD, damp=.04)
reel(s, S(23, .0), GOD, bar=4, parts=ALL + ["oct", "sect", "warm", "harp"]); s.end()
# ================================================================ 26-27
a, roll = W("L23", "What"), F(27, "A", .04)
s = Seg("dark", "26 deep strings + brass grow", a, 0, -14.5, stop=roll, damp=.008)
for j, (inst, n) in enumerate([("cbs", "D2"), ("tuba", "D2"), ("vcs", "D3"), ("tbn", "Ab2"), ("vc", "Eb3"), ("tbn", "Eb3"), ("vla", "A3"), ("vln", "Bb4")]):
    t = a + .02 + .17 * j; s.note(inst, n, t, roll - t, g=.55, swell=(.03, 1.9), glide=1.2, att=.25, rel=.006, loud=j > 1, hum=False)
s.drum(hc.ROLL % (2, "v5"), VE("L23", .1), .9, dur=roll - VE("L23", .1), swell=(.05, 1.3), fade=.008); s.end()
bb = F(27, "B"); BITE = F(27, "B", 1.55)
s = Seg("dark", "27A they fall", roll, 0, -12.5, stop=bb + .1, damp=.1)
hit(s, roll, ns=("D2", "Ab2", "Eb3", "A3", "Bb3"), hi=("D4", "Ab4", "Eb5", "E5"), dur=1.4); s.drum(hc.GIANT % "ff_1", roll, 1.0); s.drum(hc.GONG % "f", roll, .35, dur=1.4)
for n in ("A5", "Bb5", "Eb6"): s.note("vln", n, roll + .1, 1.3, g=.42, swell=(1.1, .6), glide=-17, att=.03, rel=.1, loud=True)
s.drum(FALL % "D2_1", roll + .3, .55, dur=1.1); s.drum(FALL % "G#2_1", roll + .62, .5, dur=.9)
t, i = roll + .26, 0
while t < bb: s.drum(hc.BD % "f_1" if i % 2 == 0 else hc.GIANT % "f_1", t, .7); s.note("spc", ["C2", "Db2", "C2", "Gb2"][i % 4], t, .3, g=.8, loud=True, att=.002); t += .2; i += 1
s.end()
s = Seg("dark", "27B rises to the bite", bb, 0, -12, stop=BITE - .07, damp=.01)
for j, (inst, n) in enumerate([("vc", "D3"), ("vc", "Eb3"), ("tbn", "D3"), ("vla", "A3"), ("vla", "Bb3"), ("vln", "E4"), ("vln", "F4"), ("vln", "B4")]):
    t = bb + .02 + .1 * j; s.note(inst, n, t, BITE - t, g=.42, swell=(.05, 1.9), glide=8, att=.15, rel=.005, loud=True, hum=False)
t, i = bb + .05, 0
while t < BITE - .12: u = (t - bb) / 1.6; s.drum(hc.BD % "f_1" if i % 2 else hc.GIANT % "f_1", t, .25 + .75 * u); s.note("spc", midi("D2") + int(u * 8), t, .3, g=.6 + .4 * u, loud=True, att=.002); t += .24 - .13 * u; i += 1
s.end()
# ================================================================ 28-31: a year later
s = Seg("tune", "28 three notes, far away", S(28, .5), 0, -23, stop=E(28, .12), damp=.3, fx=lambda x: bpf(x, 300, 2300))
for n, t, d in [("A4", .55, 1.0), ("D5", 1.65, 1.0), ("F5", 2.75, 1.0)]: s.bow(n, S(28, t), d, g=.5, loud=False, att=.16, rel=.45, swell=(.8, .7), skip=.02); s.note("psb", midi(n), S(28, t), d + .3, g=.16, att=.25, rel=.6)
s.end()
s = Seg("dark", "29 the tune as a march", S(29), 0, -13.5, stop=W("L25", "Give", -.02), damp=.04)
q = ST29 / 8; MARCH = [[("A2", 2), ("D3", 2), ("F3", 3), ("E3", 1)], [("D3", 2), ("Bb2", 2), ("A2", 4)], [("A2", 2), ("D3", 2), ("Eb3", 4)]]
for b in range(2):
    t = S(29, .02 + b * ST29); g = .8 + .15 * b; s.drum(hc.GIANT % "ff_1", t, .9 * g); s.drum(hc.BD % "ff_1", t, .8 * g); [s.drum((hc.GIANT if j == 4 else hc.BD) % ("f_1" if j == 4 else "mp_1"), t + j * q, .5 * g) for j in (4, 6, 7) if t + j * q < E(29, -.05)]
    p = 0
    for n, ln in MARCH[b]:
        tn = t + p * q
        if tn < E(29, -.02): s.note("spc", n, tn, .4, g=.9 * g, loud=True, att=.002); s.note("vcs", n, tn, ln * q * .85, g=.6 * g, att=.015, rel=.05, loud=True, swell=(1.2, .8)); s.note("cbs", midi(n) - 12, tn, ln * q * .85, g=.6 * g, att=.015, rel=.05, loud=True); s.note("tbn", n, tn, ln * q * .8, g=.32 * g, att=.02, rel=.05, loud=b > 0)
        p += ln
s.end()
HIT30 = F(30, "B", .75)
s = Seg("dark", "30B the cross flies: up", F(30, "B"), 0, -17, stop=HIT30 - .005, damp=.01)
for j, n in enumerate(["D4", "F4", "A4", "D5"]): s.note("vla" if j < 1 else "vln", n, F(30, "B", .02 + .09 * j), HIT30 - F(30, "B", .02 + .09 * j), g=.45, swell=(.1, 1.4), glide=7, att=.05, rel=.005, loud=True, hum=False)
s.drum(hc.ROLL % (3, "v5"), F(30, "B", .1), .7, dur=.64, swell=(.1, 1.2), fade=.005); s.end()
CRASH = F(31, "B", .02)
s = Seg("dark", "30B-31 hit, up with the scream, it tears", HIT30, 0, -12, stop=CRASH + .55, damp=.35)
hit(s, HIT30, ns=("C2", "Gb2", "Db3", "G3"), hi=("C4", "Gb4", "Db5", "D5"), dur=.9)
for j, (inst, n) in enumerate([("vln", "G4"), ("vln", "Ab4"), ("vln", "Db5"), ("vla", "D4"), ("vc", "Eb3")]): t = HIT30 + .12 + .05 * j; s.note(inst, n, t, S(31) - t, g=.42, swell=(.4, 1.4), glide=9, att=.05, rel=.02, loud=True)
for k in range(5): s.drum(hc.BD % "f_1", HIT30 + .3 + .15 * k, .5 + .08 * k)
for inst, n, g, gl in [("tbn", "A3", .8, -8), ("tbn", "Eb3", .8, -8), ("tuba", "D2", .9, -5), ("horn", "D4", .6, -9), ("vln", "E5", .4, -14), ("vln", "F5", .4, 5), ("vc", "D2", .6, -4)]: s.note(inst, n, S(31, .0), CRASH - S(31), g=g, swell=(1.2, .9), glide=gl, att=.02, rel=.02, loud=True, hum=False)
s.drum(hc.BD % "fff_2", S(31), .9)
for k in range(6): s.drum(hc.GIANT % "f_1", S(31, .16 + .17 * k), .6)
s.drum(hc.BD % "fff_1", CRASH, 1.0); s.drum(hc.GIANT % "ff_1", CRASH, 1.0, rate=.8); s.note("cbs", "D2", CRASH, .5, g=.8, swell=(1.2, .05), att=.004, loud=True, hum=False); s.end()
# ================================================================ 32-34
s = Seg("tune", "32 one last slow note", VE("L26", .1), 1.75, -26); s.bow("A4", VE("L26", .15), 1.25, g=.5, loud=False, att=.25, rel=.6, swell=(1, .5), skip=.02); s.end()
a = K["33"][2] + .2
s = Seg("dark", "33 a warm chord blooms, cut", a, 0, -15, stop=E(33), damp=.012)
for j, (inst, n, g) in enumerate([("cbs", "D2", .6), ("vcs", "A3", .5), ("vcs", "D3", .5), ("vas", "F#4", .5), ("vas", "D4", .4), ("vns", "A4", .5), ("horn", "D4", .45), ("horn", "F#4", .3), ("vns", "D5", .5), ("vns", "F#5", .45)]):
    t = a + .02 + .04 * j; s.note(inst, n, t, E(33) - t, g=g, swell=(.08, 1.4), att=.12, rel=.01, loud=True, hum=False)
s.bow("A5", a + .35, E(33) - a - .35, g=.4, att=.15, rel=.01, swell=(.4, 1.2), hum=False); s.end()

n = int(END * SR); peak = max(np.abs(b[:n]).max() for b in BUS.values()); SCALE = min(1.0, .89 / peak)
for k, x in BUS.items():
    tmp = f"/tmp/flying-canoe-{k}.wav"; wavfile.write(tmp, SR, (x[:n] * SCALE).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "4", f"{HERE}/score-{k}.ogg"], check=True)
json.dump({"scale": round(float(SCALE), 4), "segments": [[b, n, round(a, 3), round(z, 3), db] for b, n, a, z, db in ROWS]}, open(HERE + "/score.json", "w"), ensure_ascii=False, indent=0)
for r in ROWS: print(f"{r[0]:5s}{r[1]:44s} {r[2]:7.2f}-{r[3]:7.2f}  {r[4]} dB")
print("scale", round(float(SCALE), 3), "s", END)
