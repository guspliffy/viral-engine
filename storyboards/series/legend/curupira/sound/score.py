#!/usr/bin/env python3
# The footprints (Curupira, Brazil): THE SCORE. One small father's tune (own notes, 8 bars, 3/4, A minor / C major) on a real
# nylon guitar; what the creature takes of it comes back BACKWARDS. Recorded instruments only, all CC0, no synth, no hum:
#   VSCO 2 CE (strings, brass, drums, piccolo) https://github.com/sgossner/VSCO-2-CE
#   VCSL (wooden recorders, small ocarina, frame drum, conga) https://github.com/sgossner/VCSL
#   FreePats Spanish classical guitar https://github.com/freepats/spanish-classical-guitar   (no CC0 viola caipira was found)
#   get them: storyboards/series/legend/curupira/sound/build.sh (sparse clones into out/instruments/)
#   python3 storyboards/series/legend/curupira/sound/score.py out/instruments      (after cues.mjs: reads sound/cues.json)
# -> sound/score.ogg (mono, the board's 1x clock) + score.json. Nothing here knows an absolute time.
import glob, importlib.util, json, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
C = json.load(open(HERE + "/cues.json")); TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END = TJ["end"]
S = lambda n, s=0.0: SH[n]["t0"] + s
E = lambda n, s=0.0: SH[n]["t1"] + s
def FR(n, k, s=0.0): return next(f[1] for f in SH[n]["framings"] if f[0] == k) + s
def WORDS(i, a):   # start times of the words from the one that begins with a (or the word in its place, if the take's words differ)
    clean = lambda v: "".join(c for c in v.lower() if c.isalpha() or c == "'"); L = TJ["lines"][i]; w = [(clean(v[0]), v[1]) for v in L["words"]]
    k = next((j for j, v in enumerate(w) if v[0].startswith(a)), None)
    if k is None: k = min(len(w) - 1, next(j for j, v in enumerate(L["text"].split()) if clean(v).startswith(a)))
    return [v[1] for v in w[k:]]
V = lambda i, s=0.0: TJ["lines"][i]["voEnd"] + s

INS = os.path.abspath(sys.argv[1]); os.makedirs(INS + "/gtr", exist_ok=True)
for f in glob.glob(INS + "/freepats-gtr/samples/*.flac"):
    o = f"{INS}/gtr/{os.path.basename(f)[:-5]}.wav"
    if not os.path.exists(o) and "/A1." not in f: subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f, "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", o], check=True)
A2 = hc.V2 + "Aerophones/Edge-blown Aerophones/"
hc.INST.update({
    "gtr": ("../gtr", r"^([A-G]#?\d)()", "", "", 0),
    "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-DF-G]#?\d)_(v\d)_rr1", "v1", "v3", 12), "csp": ("Strings/Solo Contrabass/Spic", r"_([A-DF-G]#?\d)_(v\d)", "v1", "v3", 12),
    "brec": (A2 + "Baroque Bass Recorder/Sustain", r"Sus_([A-G]#?\d)()", "", "", 12), "trec": (A2 + "Baroque Tenor Recorder/SusVib", r"Vib_([A-G]#?\d)()", "", "", 12),
    "oca": (A2 + "Ocarina, Small/Sustain", r"_([A-G]#?\d)_()", "", "", 12), "pic": ("Woodwinds/Piccolo/Sus", r"_([A-G]#?\d)_()", "", "", 12),
    "sol": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?[3-6])_([pf])", "p", "f", 0), "vns": ("Strings/Violin Section/susVib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "horn": ("Brass/F Horn/sus", r"_sus_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "tbn": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "tuba": ("Brass/Tuba/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "tpt": ("Brass/Trumpet/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v3", 12)})
hc.PLUCK |= {"gtr", "cbp", "csp"}
USE = "gtr cbp csp brec trec oca pic sol vns vas vln vla vc cb vcs cbs spc horn tbn tuba tpt".split()
hc.INST = {k: hc.INST[k] for k in USE}
bank = hc.Bank(INS + "/vsco")
FRAME, CONGA = hc.FRAME, hc.V2 + "Membranophones/Struck Membranophones/Conga/%s_rr%d_Sum.wav"
HAND = hc.P1 + "drums/other/ethnic/giant/hand/EthnicLargeHand_hit_%s.wav"

seed = [31]
def rnd():
    seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
OUT = np.zeros(int((END + 4) * SR)); ROWS = []
def lay(x, name, t0, db, stop=None):
    w = int(.4 * SR); q = np.cumsum(np.r_[0, x * x]); e = (q[w:] - q[:-w]) / w if len(x) > w else np.array([q[-1] / w])
    x = x * 10 ** (db / 20) / (np.sqrt(e.max()) + 1e-12); i = int(round(t0 * SR)); j = max(0, -i); n = min(len(x) - j, len(OUT) - i - j); OUT[i + j:i + j + n] += x[j:j + n]
    ROWS.append((name, t0, stop or t0 + len(x) / SR, db))

class Seg:
    """one passage: t0 on the board; stop = damped there (dead); db = level of its loudest 400 ms"""
    def __init__(s, name, t0, length, db, stop=None, damp=0.05):
        s.name, s.t0, s.db, s.stop, s.damp = name, t0, db, stop, damp
        s.c = hc.Cue(bank, max(.1, (stop - t0) if stop else length))
    def note(s, inst, n, t, dur, g=.5, hum=True, **k):
        u = t - s.t0 + (.009 * rnd() if hum else 0); s.c.note(inst, n, max(0, u), dur, g=g * (1 + .1 * rnd() if hum else 1), **k)
    def rnote(s, inst, n, t_end, dur, g=.5, **k):   # the recording played backwards: it swells and its attack lands on t_end
        c = hc.Cue(bank, dur); c.note(inst, n, 0, dur, g=g, **k); x = c.x[:int(dur * SR)][::-1].copy(); f = int(.03 * SR); x[:f] *= np.linspace(0, 1, f)[:, None]
        i = int((t_end - dur - s.t0) * SR); x = x[max(0, -i):]; i = max(0, i); s.c.x[i:i + len(x)] += x[:len(s.c.x) - i]
    def strum(s, ns, t, dur, g=.5, spread=.018, **k):
        for j, n in enumerate(ns): s.note("gtr", n, t + j * spread, dur, g=g * (1 - .05 * j), att=.002, hum=False, **{"rel": .5, **k})
    def drum(s, p, t, g=.8, **k): s.c.drum(p, max(0, t - s.t0), g, **k)
    def end(s):
        x = s.c.done(bool(s.stop)).mean(1)
        if s.stop:
            x = x[:int((s.stop - s.t0) * SR)]; k = min(len(x), int(s.damp * SR)); x[-k:] *= np.linspace(1, 0, k) ** 2
        lay(x, s.name, s.t0, s.db, s.stop)
up = lambda n, k: midi(n) + k

# ---- THE TUNE: 8 bars of 3, (note, beats). Its first three notes (A C E) are what the creature learns.
TUNE = [("A4", 1), ("C5", 1), ("E5", 1),   ("E5", 2), ("D5", 1),   ("C5", 1), ("D5", 1), ("B4", 1),   ("C5", 2), ("G4", 1),
        ("A4", 1), ("C5", 1), ("F5", 1),   ("E5", 2), ("C5", 1),   ("D5", 1), ("B4", 1), ("G#4", 1),  ("A4", 3)]
BARS = [("A2", ["E3", "A3", "C4"]), ("A2", ["E3", "A3", "C4"]), ("G2", ["D3", "G3", "B3"]), ("C3", ["E3", "G3", "C4"]),
        ("F2", ["C3", "F3", "A3"]), ("C3", ["E3", "G3", "C4"]), ("E2", ["D3", "G#3", "B3"]), ("A2", ["E3", "A3", "C4"])]
OPEN = [("A4", 1), ("C5", 1), ("E5", 1), ("E5", 2), ("D5", 1), ("D5", 1), ("B4", 1), ("G#4", 1)]            # bars 1, 2, 7: it asks and gets no answer
OPENB = [BARS[0], BARS[1], BARS[6]]
def tune(s, t0, until, beat, notes=TUNE, bars=BARS, bass=True, chords=True, flute=False, g=.6, wrong={}):
    t = t0; b = 0
    for k, (n, ln) in enumerate(notes * 4):
        if t > until - .03: break
        m = midi(n) + wrong.get(k, 0)
        s.note("gtr", m, t, ln * beat + 1.1, g=g, att=.002, rel=.5)
        if flute: s.note("trec", m, t + .02, ln * beat * .96, g=.3, swell=(.7, 1), att=.05, rel=.07)
        for j in range(ln):
            tb = t + j * beat; r, ch = bars[(b // 3) % len(bars)]
            if tb > until - .03: break
            if b % 3 == 0 and bass: s.note("gtr", r, tb, 1.6, g=g * .75, att=.002, rel=.5)
            if b % 3 and chords:
                for q, c in enumerate(ch): s.note("gtr", c, tb + q * .009, beat * 1.3, g=g * .33, att=.002, rel=.15, hum=False)
            b += 1
        t += ln * beat
    return t

# 1-2: one low plucked note for every move of the creature; a cello stroke climbs into the heel
s = Seg("1 plucks", 0, S(3) - .1, -19, stop=S(3, -.02), damp=.1)
s.note("cbp", "A1", .03, 1.7, g=.9, att=.002, rel=.5, hum=False); s.note("cbp", "Bb1", C["hand1"], 1.5, g=.7, att=.002, rel=.5, hum=False)
s.note("cbp", "E1", C["heel2"], 1.9, g=1.0, loud=True, att=.002, rel=.4, hum=False); s.note("cbp", "F1", C["lift2"], .8, g=.8, att=.002, rel=.3, hum=False); s.end()
a = min(C["run1"] + .1, C["heel2"] - .8)
s = Seg("2 cello into the heel", a, 0, -15, stop=C["heel2"] + .3, damp=.28)
d = C["heel2"] - a
s.note("vcs", "D2", a, d + .06, g=.8, swell=(.07, 1.3), glide=2, att=.12, rel=.05, loud=True, hum=False); s.note("cbs", "D2", a, d + .06, g=.6, swell=(.07, 1.3), glide=2, att=.12, rel=.05, loud=True, hum=False)
s.note("vcs", "Eb3", a + d * .45, d * .55 + .06, g=.6, swell=(.1, 1.3), glide=2, att=.1, rel=.05, loud=True, hum=False); s.end()
# 3: one low wooden flute phrase
s = Seg("3 low flute", S(3, .05), 0, -21, stop=E(3, .15), damp=.35)
for n, u, d, sw in [("E4", .1, .55, (.4, 1)), ("G4", .62, .3, (.8, .9)), ("A4", .92, 1.0, (.7, 1)), ("G4", 1.9, .28, (.9, .8)), ("E4", 2.15, 1.05, (1, .25))]:
    s.note("brec", n, S(3, u), d, g=.6, swell=sw, att=.09, rel=.12, glide=-.15 if n == "E4" else .1)
s.end()
# 4A: two warm chords; 4B: nothing but his voice
s = Seg("4 two chords", S(4, .1), 0, -21, stop=FR(4, "B"), damp=.12)
s.strum(["A2", "E3", "A3", "C4", "E4"], S(4, .12), 1.9); s.strum(["F2", "C3", "F3", "A3", "C4"], S(4, .12) + (FR(4, "B") - S(4)) * .52, 1.9); s.end()
# 5: a light figure that starts on the bang
s = Seg("5 figure", C["bang5"], 0, -20, stop=S(6, .02), damp=.12)
q = .15
for k, n in enumerate(["A3", "E4", "A4", "C5", "E5"]): s.note("gtr", n, C["bang5"] + .16 + k * q, 1.2, g=.5 + .05 * k, att=.002, rel=.4)
for k, n in enumerate(["D5", "C5", "B4", "G4"]):
    t = C["laugh5"] + .1 + k * q
    if t < S(6) - .1: s.note("gtr", n, t, 1.0, g=.55, att=.002, rel=.3)
s.end()
# 6A: THE TUNE, warm, with the flute; it stops in the middle of a bar. 6B: its first three notes, backwards, one string
b6 = FR(6, "B")
s = Seg("6A THE TUNE", S(6, .02), 0, -19, stop=b6, damp=.03); tune(s, S(6, .04), b6, .31, flute=True); s.end()
s = Seg("6B backwards", b6 + .02, 0, -20, stop=E(6), damp=.1)
for k, n in enumerate(["E4", "C4", "A3"]): s.rnote("gtr", n, b6 + .46 + .4 * k, .5, g=.8, att=.002, rel=.05)
s.end()
# 7: the tune gets faster and thinner, the hand drum joins the shots, a wrong note at C
last = C["bangs7"][-1]; seg7 = [(S(7, .02), FR(7, "B"), .215), (FR(7, "B"), FR(7, "C"), .165), (FR(7, "C"), last + .3, .125)]
s = Seg("7 faster, thinner", S(7), 0, -19, stop=last + .3, damp=.02)
for k, (a, b, q) in enumerate(seg7): tune(s, a, b, q, notes=TUNE if k == 0 else TUNE[3 * k:] + TUNE, chords=False, bass=k == 0, g=[.6, .6, .7][k], wrong={0: 1, 3: 1, 4: -1} if k == 2 else {})
s.end()
s = Seg("7 hand drum", S(7), 0, -19, stop=last + .5, damp=.15)
for k, t in enumerate(C["bangs7"]):
    s.drum(FRAME % "Hit_v3_rr1", t, .8 + .05 * k, dur=1.0)
    for j, (dt, p) in enumerate([(.13, "HitMuted_v2_rr1"), (.215, "HitMuted_v2_rr2")]):
        if t + dt < last + .4 and not any(abs(t + dt - z) < .06 for z in C["bangs7"]): s.drum(FRAME % p, t + dt, .35 + .06 * k, dur=.4)
s.end()
# 8: one low stroke when her smile goes out
s = Seg("8 her smile", C["smile8"] - .12, 0, -23, stop=E(8, .02), damp=.18)
s.note("vcs", "F2", C["smile8"] - .1, E(8) - C["smile8"] + .1, g=.7, swell=(.35, 1), glide=-1, att=.14, rel=.2, loud=True); s.note("cbs", "F1", C["smile8"] - .1, E(8) - C["smile8"] + .1, g=.6, swell=(.3, 1), glide=-1, att=.16, rel=.2); s.end()
# 9: THE WHISTLE: one long sharp tone that bends up (piccolo + small ocarina, recorded), from far and from everywhere
def bent(inst, n, dur, bend, g):   # bend = semitones over time (0..1) -> semitones
    c = hc.Cue(bank, dur); m = midi(n); k = min(bank.notes[inst], key=lambda z: abs(z[0] - m)); r, a = bank.load(k[2], True); N = int(dur * SR); u = np.arange(N) / N
    pos = np.cumsum(2 ** ((m - k[0] + bend(u) + .10 * np.sin(2 * np.pi * 5.3 * np.arange(N) / SR) * u) / 12) * r / SR) + .05 * r; L = len(a) - 2; lo, hi = min(int(.6 * r), L // 3), L - int(.3 * r)
    o = pos > hi; z = (pos[o] - hi) % (2 * (hi - lo)); pos[o] = np.where(z < hi - lo, hi - z, 2 * lo - hi + z)
    i = pos.astype(int); f = (pos - i)[:, None]; y = (a[i] * (1 - f) + a[i + 1] * f).mean(1); w = np.minimum(1, np.arange(N) / (.012 * SR)) * np.minimum(1, (N - np.arange(N)) / (.09 * SR)); return y * w * g
D9 = max(1.0, E(9) - C["whistle9"] - .08); smooth = lambda u: np.clip((u - .42) / .5, 0, 1) ** 2 * (3 - 2 * np.clip((u - .42) / .5, 0, 1))
rise = lambda u: 1.6 * np.minimum(1, u / .05) - 1.6 + 5.0 * smooth(u)
w0 = bent("pic", "A6", D9, rise, 1.0) + bent("oca", "A6", D9, rise, .8); w0 = w0 * np.interp(np.arange(len(w0)) / len(w0), [0, .06, .5, .9, 1], [.75, 1, .85, 1.1, .8])
x = np.zeros(int((D9 + 2.4) * SR)); x[:len(w0)] += w0
for d, g, lp in [(.19, .30, 5200), (.34, .34, 3800), (.61, .26, 3000), (.98, .17, 2500), (1.45, .09, 2200)]:
    y = sosfilt(butter(2, lp, fs=SR, output="sos"), w0) * g; i = int(d * SR); x[i:i + len(y)] += y[:len(x) - i]
lay(x, "9 THE WHISTLE", C["whistle9"], -17)
# 10: hand drum running + low strings in short strokes, stop on "it"
stop, go = C["it10word"], C["turn10"]
s = Seg("10 run", S(10), 0, -13, stop=stop, damp=.02)
t, i = S(10, .1), 0
while t < go - .1: s.drum(FRAME % ("Hit_v2_rr1" if i % 2 == 0 else "HitMuted_v2_rr1"), t, .4, dur=.7); t += .27 if i % 2 == 0 else .4; i += 1
run = [t for t in C["run10"] if t < stop - .06]; n0 = midi("A1")
for k, t in enumerate(run):
    u = (t - go) / max(.1, stop - go); d = (run[k + 1] - t) if k + 1 < len(run) else .27
    s.drum(FRAME % ("Hit_v3_rr1" if k % 2 == 0 else "Hit_v3_rr2"), t, .6 + .35 * u, dur=.8)
    sub = [d / 2] if d < .24 else [d / 3, d * 2 / 3]                    # his running feet are the beat
    for j, q in enumerate(sub): s.drum(CONGA % ("Conga_HitN_v%d" % (2 + (j + k) % 2), 1 + k % 2), t + q, .32 + .28 * u, dur=.35)
    n = n0 + [0, 0, 3, 2][k % 4] + int(u * 5)
    for dt, o, g in [(0, 0, .9)] + [(q, 12, .5) for q in sub]: s.note("spc", n + o + 12, t + dt, .3, g=g * (.6 + .5 * u), att=.002, loud=True, hum=False)
    s.note("csp", n, t, .3, g=.8 * (.6 + .5 * u), att=.002, loud=True, hum=False)
s.end()
# 11: high thin violins from "Leading", they climb towards him
s = Seg("11 high violins", C["fire11"], 0, -25, stop=S(12, .02), damp=.03)
d = S(12) - C["fire11"]
s.note("sol", "A6", C["fire11"], d, g=.5, swell=(.12, 1.2), glide=.6, att=.4, rel=.02, hum=False); s.note("vln", "Bb6", C["fire11"] + d * .35, d * .65, g=.35, swell=(.08, 1.3), glide=1, att=.4, rel=.02, hum=False)
s.note("sol", "E6", C["fire11"] + d * .62, d * .38, g=.4, swell=(.1, 1.4), glide=1.5, att=.25, rel=.02, hum=False); s.end()
# 12: the full orchestra: one blow at B, a bigger one at C
b, c = C["b12"], C["c12"]
s = Seg("12B blow", b, 0, -11, stop=c, damp=.02)
s.drum(hc.BD % "fff_1", b, 1.0); s.drum(hc.GIANT % "ff_1", b, .9); s.drum(hc.TIMP % (2, "v4"), b, .8)
for i, n in [("vc", "A1"), ("vc", "Bb2"), ("cb", "A1"), ("vla", "E4"), ("vla", "F4"), ("vln", "Bb5"), ("vln", "B5")]: s.note(i, n, b, c - b, g=.7, swell=(1.3, .35), att=.004, rel=.02, loud=True, hum=False)
for i, n in [("tuba", "A1"), ("tbn", "Bb2"), ("tbn", "E3"), ("horn", "A3"), ("horn", "Eb4")]: s.note(i, n, b, c - b, g=.6, swell=(1.2, .3), att=.006, rel=.03, loud=True, hum=False)
for i, n in [("vc", "D3"), ("vln", "E5"), ("tbn", "F#3")]: s.note(i, n, b + .15, c - b - .15, g=.6, swell=(.12, 1.4), glide=4, att=.1, rel=.01, loud=True, hum=False)
s.drum(hc.ROLL % (3, "v5"), b + .1, .8, dur=c - b - .1, swell=(.06, 1.2), fade=.01); s.drum(hc.CYM % "hit_softmall_roll2_cresc", b, .3, dur=c - b, fade=.02); s.end()
s = Seg("12C THE FACE", c, 0, -6.5, stop=E(12, .25), damp=.45)
s.drum(hc.BD % "fff_1", c, 1.2); s.drum(hc.BD % "fff_2", c + .01, .9); s.drum(hc.GIANT % "ff_1", c, 1.1); s.drum(hc.TIMP % (1, "v3"), c, 1.0); s.drum(hc.GONG % "ff", c, .5, dur=1.5); s.drum(hc.BD % "fff_1", c + .43, .8); s.drum(hc.GIANT % "ff_1", c + .43, .7)
for i, n in [("vc", "A1"), ("vc", "Bb1"), ("vc", "E3"), ("cb", "A1"), ("vla", "D#4"), ("vla", "E4"), ("vln", "A5"), ("vln", "Bb5"), ("vln", "E6"), ("vln", "F6")]: s.note(i, n, c, E(12) - c + .2, g=.75, swell=(1.3, .4), att=.003, rel=.2, loud=True, hum=False)
for i, n in [("tuba", "A1"), ("tbn", "A2"), ("tbn", "Bb2"), ("tbn", "Eb3"), ("horn", "A3"), ("horn", "E4"), ("tpt", "Bb4"), ("tpt", "Eb5")]: s.note(i, n, c, E(12) - c + .15, g=.75, swell=(1.35, .4), att=.004, rel=.2, loud=True, hum=False)
s.end()
# 13: low strings and drum grow to the shot, cut dead on it
bang = C["bang13"]; a = S(13, .15); d = bang - a
s = Seg("13 to the shot", a, 0, -10, stop=bang, damp=.004)
for j, (i, n) in enumerate([("cbs", "A1"), ("vcs", "A2"), ("vc", "Bb2"), ("vc", "E3"), ("vla", "F3")]): t = a + d * .17 * j; s.note(i, n, t, bang - t, g=.5, swell=(.05, 1.4), glide=1 + j, att=.25, rel=.004, loud=j > 1, hum=False)
t, i = a + .1, 0
while t < bang - .1: u = (t - a) / d; s.drum(HAND % ("f_1" if i % 2 else "ff_1"), t, .3 + .7 * u, dur=.8); s.drum(hc.BD % "f_1", t, .2 + .6 * u, dur=.8); t += .5 - .3 * u; i += 1
s.end()
# 14: under her voice one high violin, very soft
s = Seg("14 one violin", C["papa14"], 0, -31, stop=E(14, .1), damp=.35)
s.note("sol", "E6", C["papa14"], C["wait14"] - C["papa14"] + .1, g=.5, swell=(.15, .8), att=.3, rel=.1, hum=False); s.note("sol", "F6", C["wait14"], E(14) - C["wait14"] + .1, g=.5, swell=(.8, .35), glide=-1, att=.08, rel=.4, hum=False); s.end()
# 15: strings start, low, always moving
L18 = WORDS("L18", "toes"); a, z = S(15, .15), L18[0]
s = Seg("15 low strings move", a, 0, -20, stop=z + .06, damp=.08)
t, k = a, 0; pat = ["A1", "C2", "B1", "D2", "C2", "Eb2", "D2", "F2", "E2", "G2", "F2", "G#2"]
while t < z - .1:
    u = (t - a) / (z - a); d = min(.78 - .3 * u, z - t); n = pat[k % len(pat)]
    s.note("cbs", n, t, d + .08, g=.35 + .35 * u, swell=(.35, 1), att=.1, rel=.09, loud=u > .5); s.note("vcs", up(n, 12), t, d + .08, g=.3 + .35 * u, swell=(.3, 1), att=.1, rel=.09, loud=u > .5)
    if k % 2: s.note("spc", up(n, 12), t + d / 2, .3, g=.2 + .3 * u, att=.002)
    t += d; k += 1
s.end()
# 16-17: a step up on every word from "toes" on; then faster; dead on "house"
hs = C["house17"]; L19 = [w for w in WORDS("L19", "it") if w < hs - .05]
times = L18 + []
t = L18[-1] + .42
while t < hs - .14: times.append(t); t += max(.15, .4 - .2 * (t - L18[-1]) / max(.5, hs - L18[-1]))
times.append(hs); SC = [0, 1, 3, 5, 6, 8, 9, 11, 12, 13, 15, 17, 18, 20, 21, 23, 24, 25, 27, 29, 30, 32, 33]
s = Seg("16-17 the climb", L18[0], 0, -12, stop=hs, damp=.012)
for k, t in enumerate(times[:-1]):
    u = k / (len(times) - 1); d = times[k + 1] - t; m = midi("A2") + SC[min(k, len(SC) - 1)]; g = .28 + .75 * u; q = dict(swell=(.45, 1.15), att=.03, rel=.05, loud=u > .35, hum=False)
    s.note("vcs", min(m, midi("C5")), t, d + .05, g=g, **q); s.note("vas", m + 7 if m < 60 else m, t, d + .05, g=g * .8, **q)
    if k > 2: s.note("vns", m + 12, t, d + .05, g=g * .75, **q)
    if k > 4: s.note("vln", m + 13, t, d + .05, g=g * .45, **q); s.note("cb", "A1", t, d + .05, g=g * .8, **q)
    if k > 3: s.drum(hc.BD % "f_1", t, .15 + .75 * u, dur=.7); s.drum(HAND % "f_1", t, .1 + .6 * u, dur=.6)
    if k > 5: s.note("tbn", midi("A2") + (k % 3), t, d + .03, g=g * .5, **q)
s.end()
# 18: warm: the tune on guitar, slow, strings under it. 19: it ends open; the gun flies into nothing
a, z = C["blanket18"] + .22, C["throw19"]; beat = min(.5, max(.34, (z - a) / 9)); z2 = C["leaves19"] + .15
s = Seg("18 the tune, warm", a, 0, -18, stop=z2, damp=.5); e = tune(s, a, a + 9 * beat, beat, notes=OPEN, bars=OPENB); s.end()
s = Seg("18 strings", a, 0, -25, stop=z2, damp=.6)
for k, ch in enumerate([["A2", "E3", "C4", "A4"], ["A2", "E3", "D4", "G4"], ["E2", "B2", "D4", "G#4"]]):
    t = a + k * 3 * beat; d = 3 * beat + (.15 if k < 2 else max(0, z2 - a - 9 * beat))
    for i, n, g in zip(["vcs", "vcs", "vas", "vns"], ch, [.5, .4, .4, .35]): s.note(i, n, t, d, g=g, swell=(.6, 1) if k < 2 else (1, .4), att=.2, rel=.25)
s.end()
# 21: the first bar, very slow, on the low flute, a backwards swell before each note; over before the hand
z = C["hand21"] - .28; a = S(21, .62); st = (z - a) / 3
s = Seg("21 the first bar", S(21, .02), 0, -24, stop=z + .02, damp=.22)
for k, n in enumerate(["A4", "C5", "E5"]):
    t = a + k * st; s.rnote("brec", n, t, min(.5, st * .55), g=.55, att=.05, rel=.02); s.note("brec", n, t, st * (.8 if k < 2 else 1), g=.65, swell=(1, .45), att=.03, rel=.2, hum=False)
s.end()
# 23: one low note that never lies still (slow bows), then the first three notes backwards and forwards at once
g0 = V("L24", .06); a = S(23, .35); n = 4; d = (g0 - a) / n
s = Seg("23 low bows", a, 0, -23, stop=g0 + .25, damp=.3)
for k in range(n):
    t = a + k * d; s.note("cbs", "A1", t, d + .1, g=.6, swell=(.25, 1.1) if k % 2 == 0 else (1.1, .3), glide=[.0, 1, -1, 1][k], att=.18, rel=.15, loud=k > 1); s.note("vcs", "A2" if k % 2 == 0 else "Bb2", t + .05, d + .05, g=.5, swell=(.2, 1.1) if k % 2 == 0 else (1.1, .3), glide=[0, -1, 1, -1][k], att=.2, rel=.15)
s.end()
s = Seg("23 both ways at once", g0, 0, -21, stop=S(24, .05), damp=.25); q = min(.4, (S(24) - g0 - .1) / 3.2)
for k, (f, r) in enumerate(zip(["A4", "C5", "E5"], ["E4", "C4", "A3"])):
    s.note("gtr", f, g0 + .02 + k * q, 1.3, g=.6, att=.002, rel=.4, hum=False); s.rnote("gtr", r, g0 + .02 + (k + 1) * q, q * 1.25, g=.8, att=.002, rel=.04)
s.end()
# 24: one last low bow under the line, dead with it
s = Seg("24 last bow", S(24, .1), 0, -25, stop=C["need24"], damp=.03); d = C["need24"] - S(24, .1)
s.note("cbs", "A1", S(24, .1), d, g=.6, swell=(.2, 1.2), glide=.7, att=.3, rel=.02, hum=False); s.note("vcs", "A2", S(24, .1), d, g=.5, swell=(.2, 1.2), glide=1.2, att=.3, rel=.02, hum=False); s.end()

OUT = OUT[:int(END * SR)]
peak = np.abs(OUT).max(); SCALE = min(1.0, .89 / peak); OUT *= SCALE
tmp = ROOT + "/out/legend-curupira/sound"; os.makedirs(tmp, exist_ok=True); tmp += "/score.wav"; wavfile.write(tmp, SR, OUT.astype(np.float32))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "5", HERE + "/score.ogg"], check=True)
json.dump({"scale": round(float(SCALE), 4), "segments": [[n, round(a, 3), round(b, 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"))
for r in ROWS: print(f"{r[0]:26s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]} dB")
print("score.ogg", round(len(OUT) / SR, 2), "s, scale", round(float(SCALE), 3))
