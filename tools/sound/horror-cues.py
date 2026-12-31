#!/usr/bin/env python3
"""Ready scary cues played on recorded orchestra instruments (22 Dec 2026, Jonny: "more horrific music that supports the
vibe"; 30 Nov: orchestra, never a hum). Every cue moves: no held drone, no synth. Instruments: VSCO 2 Community Edition,
CC0, https://github.com/sgossner/VSCO-2-CE. The folk cues (zither, lute-like strings, banjo-like strumstick, church organ, old
piano, wine glasses; 23 Dec) play the Versilian Community Sample Library, CC0, https://github.com/sgossner/VCSL.

  git clone --depth 1 https://github.com/sgossner/VSCO-2-CE <folder>/vsco
  git clone --depth 1 https://github.com/sgossner/VCSL <folder>/vcsl      (big: a sparse checkout of the folders in INST will do)
  python3 tools/sound/horror-cues.py <folder> [cue ...]      -> assets/music/cues/<cue>.ogg + manifest.json (needs scipy)

`hit` in the manifest = the second of the cue's strongest point: start the cue at (moment on screen - hit). A score of its
own for a film: storyboards/series/legend/unquiet-grave/unquiet-grave-score.py plays the same instruments.
"""
import json, os, re, subprocess, sys, warnings
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve
warnings.filterwarnings("ignore")
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."); OUT = os.path.join(ROOT, "assets/music/cues")
SR = 44100; PC = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11); P1, V2 = "VSCO 1 Percussion/", "../vcsl/"
midi = lambda n: PC[n[0]] + (n[1] == "#") - (n[1] == "b") + 12 * (int(n[-1]) + 1)
INST = {  # folder, note + loudness in the file name, quiet tag, loud tag, semitones the names are off
    "vln": ("Strings/Violin Section/Trem", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vla": ("Strings/Viola Section/trem", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "vc": ("Strings/Cello Section/trem", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "cb": ("Strings/Solo Contrabass/Trem", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "vcs": ("Strings/Cello Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v3", 12), "cbs": ("Strings/Solo Contrabass/SusVib", r"_([A-G]#?\d)_(v\d)", "v1", "v3", 12),
    "spc": ("Strings/Cello Section/spic", r"_([A-G]#?\d)_(v\d)_RR1", "v1", "v2", 12),
    "psb": (V2 + "Chordophones/Zithers/Psaltery, Bowed and Plucked/LongBow", r"_([A-G]#?\d)_()", "", "", 12), "psp": (V2 + "Chordophones/Zithers/Psaltery, Bowed and Plucked/Pluck", r"_([A-G]#?\d)_()", "", "", 12),
    "lut": (V2 + "Chordophones/Zithers/Dan Tranh/Normal", r"^([A-G]#?\d)_(ff|mf)_", "mf", "ff", 12), "lutt": (V2 + "Chordophones/Zithers/Dan Tranh/Tremolo", r"^([A-G]#?\d)_()", "", "", 12),
    "ban": (V2 + "Chordophones/Composite Chordophones/Strumstick/Finger", r"_([A-G]#?\d)_(vl\d)", "vl2", "vl3", 12), "harp": (V2 + "Chordophones/Composite Chordophones/Folk Harp", r"Normal_([A-G]#?\d)_(v\d)", "v2", "v3", 12),
    "pno": (V2 + "Chordophones/Zithers/Upright Piano, Knight/Sustains", r"(vl\d)_rr1_([A-G]#?\d)", "vl1", "vl2", 12), "org": (V2 + "Aerophones/Edge-blown Aerophones/Pipe Organ/Loud", r"Open_([A-G]#?\d)()", "", "", 12),
    "orq": (V2 + "Aerophones/Edge-blown Aerophones/Pipe Organ/Quiet", r"Quiet_([A-G]#?\d)()", "", "", 12), "orp": (V2 + "Aerophones/Edge-blown Aerophones/Pipe Organ/Loud Pedal", r"_([A-G]#?\d)()", "", "", 12),
    "gls": (V2 + "Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow", r"_([A-G]#?\d)_()", "", "", 12), "chm": (V2 + "Idiophones/Struck Idiophones/Hand Chimes", r"_([A-G]#?\d)_()", "", "", 12),
    "tub": (V2 + "Idiophones/Struck Idiophones/Tubular Bells 1", r"_([A-G]#?\d)_(ff|pp?)_", "p", "ff", 12)}
PLUCK = {"spc", "psp", "lut", "ban", "harp", "pno", "chm", "tub"}   # ring out: never looped
FRAME, SLIT = V2 + "Membranophones/Struck Membranophones/Frame Drum/HDrumL_%s_Sum.wav", V2 + "Idiophones/Struck Idiophones/Slit Drum/LogDrum%s_rr1_Sum.wav"
BD, GONG, CYM, GIANT = P1 + "drums/bass/bdrum_%s.wav", P1 + "varMetal/Gong/gong_hit_%s.wav", P1 + "varMetal/Cymbals/susp/susp_%s.wav", P1 + "drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_%s.wav"
TIMP, ROLL = "Percussion/Timpani/Timpani%d_Hit_%s_rr1_Sum.wav", "Percussion/Timpani/Rolls/Timpani%d_Roll_%s_rr1_Sum.wav"

class Bank:
    def __init__(s, v):
        s.v, s.notes, s.mem = v, {}, {}
        for k, (d, pat, *_ , off) in INST.items():
            for f in sorted(os.listdir(f"{v}/{d}")):
                m = re.search(pat, f)
                if m: n, v2 = (m[2], m[1]) if k == "pno" else (m[1], m[2]); s.notes.setdefault(k, []).append((midi(n) + off, v2, f"{d}/{f}"))
    def load(s, p, even):
        if p not in s.mem:
            r, a = wavfile.read(f"{s.v}/{p}"); a = a.astype(float) / np.iinfo(a.dtype).max; a = np.stack([a, a], 1) if a.ndim == 1 else a[:, :2]
            e = np.abs(a).max(1); a = a[max(0, int(np.argmax(e > .05 * e.max())) - int(.008 * r)):]
            s.mem[p] = (r, a / (np.sqrt((a[int(.3 * r):int(1.5 * r)] ** 2).mean()) + 1e-9) * .08 if even else a / np.abs(a).max() * .6)
        return s.mem[p]

class Cue:
    def __init__(s, bank, sec): s.b, s.sec, s.x = bank, sec, np.zeros((int((sec + 4) * SR), 2))
    def put(s, y, t, g, pan=0.):
        i = int(t * SR); n = min(len(y), len(s.x) - i); s.x[i:i + n] += y[:n] * g * [min(1, 1 - pan), min(1, 1 + pan)]
    def note(s, inst, n, t, dur, g=.5, swell=(1, 1), glide=0., loud=False, att=.03, rel=.15, pan=0.):
        """glide = semitones the note slides over its length; swell = loudness from start to end."""
        m = midi(n) if isinstance(n, str) else n; q, l = INST[inst][2:4]; c = [z for z in s.b.notes[inst] if z[1] == (l if loud else q)] or s.b.notes[inst]
        k = min(c, key=lambda z: abs(z[0] - m)); r, a = s.b.load(k[2], inst not in PLUCK); N = int(dur * SR); u = np.arange(N) / max(1, N)
        pos = np.cumsum(2 ** ((m - k[0] + glide * u) / 12) * r / SR); L = len(a) - 2; lo, hi = min(int(.6 * r), L // 3), L - int(.3 * r)
        if inst not in PLUCK and pos[-1] > hi: o = pos > hi; z = (pos[o] - hi) % (2 * (hi - lo)); pos[o] = np.where(z < hi - lo, hi - z, 2 * lo - hi + z)
        ok = pos < L; i = np.minimum(pos.astype(int), L); f = (pos - i)[:, None]; y = (a[i] * (1 - f) + a[i + 1] * f) * ok[:, None]
        w = np.minimum(1, np.arange(N) / (att * SR)) * np.minimum(1, (N - np.arange(N)) / (rel * SR)); s.put(y * (np.sin(w * np.pi / 2) ** 1.5 * np.geomspace(max(swell[0], .02), max(swell[1], .02), N))[:, None], t, g, pan)
    def chord(s, inst, ns, *a, **k):
        for j, n in enumerate(ns): s.note(inst, n, *a, pan=(j - (len(ns) - 1) / 2) * .4, **k)
    def drum(s, p, t, g=.8, dur=4., rate=1., swell=None, fade=.4, pan=0.):
        r, a = s.b.load(p, False); N = int(min(dur, len(a) / r / rate - .02) * SR); pos = np.arange(N) * r * rate / SR; i = pos.astype(int); f = (pos - i)[:, None]
        y = (a[i] * (1 - f) + a[i + 1] * f) * np.minimum(1, (N - np.arange(N)) / (fade * SR))[:, None]
        s.put(y if swell is None else y * np.geomspace(*swell, N)[:, None], t, g, pan)
    def done(s, dead=False):
        """a room round it; dead = everything stops at the last sample (the silence is the scare)"""
        n = int(1.3 * SR); ir = np.random.RandomState(5).randn(n, 2) * np.exp(-np.arange(n) / SR * 4.5)[:, None]; ir = sosfilt(butter(2, [220, 5000], "band", fs=SR, output="sos"), ir, axis=0); ir /= np.sqrt((ir ** 2).sum(0))
        x = s.x + .17 * np.stack([fftconvolve(s.x[:, c], ir[:, c])[:len(s.x)] for c in (0, 1)], 1); x = sosfilt(butter(2, 34, "high", fs=SR, output="sos"), x, axis=0)[:int(s.sec * SR)]
        k = int((.006 if dead else min(1.2, s.sec / 4)) * SR); x[-k:] *= np.linspace(1, 0, k)[:, None]; return x

CUES = {}
def cue(sec, hit, moods, says, dead=False):
    def reg(f): CUES[f.__name__.replace("_", "-")] = (f, sec, hit, moods, says, dead); return f
    return reg

@cue(3.2, 0, "shock", "the whole string section stabs a dissonant chord with bass drum and timpani: the face is there")
def hit_strings(c):
    c.chord("vln", ["D5", "Eb5", "Ab5", "A5"], 0, 2.6, g=.55, swell=(1.3, .1), loud=True, att=.004); c.chord("vc", ["C2", "Db2", "G2"], 0, 2.4, g=.8, swell=(1.4, .15), loud=True, att=.004)
    c.drum(BD % "fff_1", 0, 1.); c.drum(TIMP % (2, "v4"), .01, .8)
@cue(4.5, 0, "shock uneasy", "one deep blow: gong, giant drum, basses; for a reveal that is big, not sudden")
def hit_deep(c):
    c.drum(GIANT % "ff_1", 0, 1.); c.drum(GONG % "f", 0, .5, 4.4, .8); c.drum(BD % "fff_2", .02, .8); c.chord("cb", ["E1", "F1"], 0, 3.6, g=.9, swell=(1.2, .08), loud=True, att=.01)
@cue(.7, 0, "shock", "one dry blow that stops dead, for a cut to black", True)
def hit_dry(c):
    c.drum(BD % "fff_1", 0, 1., .68, fade=.05); c.chord("vc", ["C2", "Db2", "F#2"], 0, .69, g=1., swell=(1.3, .9), loud=True, att=.003, rel=.01); c.chord("vla", ["C#4", "D4"], 0, .69, g=.6, loud=True, att=.003, rel=.01)
@cue(4., 4., "closer shock", "strings swell and slide up for 4 s, then nothing: the cut goes on the last sample", True)
def rise_short(c):
    c.chord("vln", ["A4", "Bb4", "E5"], 0, 4, g=.6, swell=(.05, 1.5), glide=5, loud=True, att=.2, rel=.004); c.chord("vla", ["D4", "Eb4"], .6, 3.4, g=.55, swell=(.05, 1.4), glide=4, loud=True, att=.3, rel=.004)
    c.chord("vc", ["C2", "Db2"], 1.2, 2.8, g=.8, swell=(.06, 1.5), loud=True, att=.3, rel=.004); c.drum(ROLL % (3, "v5"), 1.8, .8, 2.2, swell=(.05, 1.1), fade=.004)
@cue(9., 9., "closer", "a slow climb, one string group after another, always a half step higher, cut dead", True)
def rise_long(c):
    for k, (i, a, b) in enumerate([("vc", "C3", "Db3"), ("vc", "D3", "Eb3"), ("vla", "E3", "F3"), ("vla", "F#3", "G3"), ("vln", "Ab4", "A4"), ("vln", "Bb4", "B4")]):
        c.chord(i, [a, b], k * 1.4, 9 - k * 1.4, g=.42, swell=(.04, 1.2), glide=2 + k * .4, loud=k > 2, att=.4, rel=.004)
    for k, t in enumerate([0, 1.6, 3.1, 4.4, 5.5, 6.4, 7.1, 7.7, 8.2, 8.6]): c.drum(BD % ("mp_1" if k < 5 else "f_1"), t, .35 + .06 * k, 1., fade=.1)
@cue(3.4, 2.4, "shock closer", "a timpani roll that grows into one blow at 2.4 s")
def roll_hit(c):
    c.drum(ROLL % (2, "v5"), 0, .8, 2.42, swell=(.04, 1.2), fade=.02); c.drum(CYM % "hit_softmall_roll2_cresc", 0, .35, 2.42, fade=.03); c.drum(TIMP % (1, "v3"), 2.4, 1.); c.drum(BD % "fff_1", 2.4, 1.); c.chord("cb", ["C2", "Db2"], 2.4, .9, g=.9, swell=(1.3, .1), loud=True, att=.004)
@cue(14., 0, "closer uneasy", "low cellos and bass take three short steps down, wait, and come again a little nearer each time")
def creep_low(c):
    t = .05
    for k, ns in enumerate([("E2", "Eb2", "D2"), ("F2", "E2", "Eb2"), ("F2", "E2", "C#2"), ("F#2", "F2", "E2", "Eb2")]):
        for j, n in enumerate(ns):
            d = .95 if j == len(ns) - 1 else .42; c.note("vc", n, t, d, g=.5 + .13 * k, swell=(1, .5 if d > .5 else .9), att=.04, rel=.12, loud=k > 1); c.note("cb", midi(n) - 12, t, d, g=.45 + .1 * k, swell=(1, .5), att=.05); t += d * .92
        c.drum(BD % "mp_1", t - .85, .3 + .1 * k, 1.5); t += 1.35 - .25 * k
@cue(12., 0, "uneasy closer", "high violins whisper two notes that slide apart and never settle, over single soft drum beats")
def creep_high(c):
    for k, (a, b, g1, g2) in enumerate([("E5", "F5", 0, -1), ("F5", "F#5", 1, 0), ("Eb5", "E5", 0, 2), ("F#5", "G5", 1, -1)]):
        c.note("vln", a, k * 2.7, 3.2, g=.4, swell=(.15, .9), glide=g1, att=.6, rel=.5, pan=-.4); c.note("vln", b, k * 2.7 + .35, 2.8, g=.36, swell=(.12, .8), glide=g2, att=.6, rel=.5, pan=.4)
        c.drum(BD % "mp_1", k * 2.7 + 2.2, .35, 1.6); c.drum(BD % "mp_1", k * 2.7 + 2.5, .22, 1.2)
@cue(12., 0, "closer uneasy", "a heartbeat on a real bass drum that gets faster and louder")
def heart_faster(c):
    t, k = .02, 0
    while t < 11.6: g = .4 + .05 * k; c.drum(BD % "f_1", t, min(1., g), 1., fade=.3); c.drum(BD % "mp_1", t + .2, min(.7, g * .7), .8, fade=.3); t += max(.5, 1.15 - .055 * k); k += 1
@cue(12.8, 0, "chase", "cellos hammer short notes at 150 beats a minute with drums; loops", True)
def chase(c):
    q = .2; pat = ["C2", "C2", "Eb2", "C2", "C2", "Gb2", "F2", "Eb2"]
    for k in range(64):
        n = midi(pat[k % 8]) + (1 if 32 <= k < 48 else 0); c.note("spc", n, k * q, .36, g=.95 if k % 4 == 0 else .62, loud=True, att=.002); c.note("spc", n + 12, k * q + .004, .3, g=.4, loud=True, att=.002, pan=.3)
        if k % 8 in (0, 3, 6): c.drum(GIANT % "f_1", k * q, .75 if k % 8 == 0 else .5, .9, fade=.2)
        if k % 16 == 12: c.chord("vla", ["F#4", "G4"], k * q, .75, g=.7, swell=(.4, 1.3), loud=True, att=.01, rel=.03)
@cue(9., 0, "closer body", "something crawls: low bows scrub in uneven bursts, with bony knocks of a big drum")
def crawl(c):
    t = .02
    for k, (d, w) in enumerate([(.3, .28), (.22, .5), (.5, .2), (.18, .15), (.2, .62), (.42, .18), (.2, .12), (.24, .42), (.6, .2), (.18, .1), (.18, .1), (.2, .36), (.75, .1)]):
        c.chord("vc", ["C2", "Db2"] if k % 3 else ["B1", "C2", "F#2"], t, d, g=.95, swell=(1.1, .7), loud=True, att=.006, rel=.04); c.drum(GIANT % ("mf_1" if k % 2 else "f_1"), t, .5, .7, 1.25 if k % 3 == 1 else 1., fade=.2); t += d + w
@cue(12., 0, "closer", "slow heavy steps: one low blow and a bass note each, the last ones without a pause")
def steps_heavy(c):
    for k, t in enumerate([.02, 1.75, 3.4, 5., 6.5, 7.9, 9.1, 10.1, 10.9]):
        c.drum(GIANT % ("mf_1" if k < 4 else "ff_2"), t, .55 + .05 * k, 1.6); c.chord("cb", ["E1", "B1"] if k % 2 else ["F1", "C2"], t, .8, g=.55 + .05 * k, swell=(1.1, .15), loud=k > 3, att=.01)
        if k > 4: c.chord("vla", ["Ab4", "A4"], t + .3, .6, g=.3 + .05 * k, swell=(.1, 1), rel=.05)
@cue(12., 0, "uneasy body", "strings breathe in and out like a big sleeping animal, each breath a little deeper")
def strings_breathe(c):
    t = 0
    for k in range(4): c.chord("vc", ["D2", "Ab2"], t, 1.35, g=.5 + .1 * k, swell=(.06, 1), glide=.7, att=.3, rel=.12); c.chord("vla", ["Eb4", "E4"], t + .2, 1.1, g=.3 + .06 * k, swell=(.05, .9), glide=.6, att=.3, rel=.1); c.chord("vc", ["C#2", "G2"], t + 1.5, 1.35, g=.5 + .1 * k, swell=(.9, .05), glide=-1.2, att=.12, rel=.4); t += 3
@cue(3.6, 0, "shock body", "all strings slide down and away: the floor is gone, or he understands")
def fall(c):
    c.chord("vln", ["E5", "F5", "Bb5"], 0, 3.2, g=.6, swell=(1.2, .08), glide=-11, loud=True, att=.01, rel=.3); c.chord("vla", ["B3", "C4", "F4"], .05, 3.1, g=.6, swell=(1.1, .08), glide=-9, loud=True, att=.01, rel=.3); c.chord("cb", ["G1", "Ab1"], .1, 3.2, g=.8, swell=(1, .2), glide=-3, loud=True); c.drum(BD % "ff_1", 0, .9)
@cue(2.6, 0, "uneasy shock", "a real cymbal scraped with metal, close: a nail, a blade, a light that goes on")
def cymbal_scrape(c): c.drum(CYM % "FX_scrape_1", 0, .9, 2.6); c.drum(CYM % "FX_scrape_2", .5, .5, 2., pan=.3)
@cue(5.5, 0, "closer uneasy", "many quick scrapes on a cymbal, like nails that hurry")
def cymbal_nails(c): c.drum(CYM % "FX_scrape_rapid", 0, .9, 5.4); c.drum(CYM % "FX_scrape_rapid", .4, .4, 5., .8, pan=-.4)
@cue(15., 0, "grief", "a cello sings a short sad line alone, a second one answers lower")
def mourn(c):
    t = .05
    for n, d in [("A3", 1.6), ("G3", .7), ("F3", .7), ("E3", 2.1), ("D3", .8), ("F3", .8), ("E3", 1.), ("C#3", 1.), ("D3", 3.4)]: c.note("vcs", n, t, d + .12, g=.8, swell=(.75, 1) if d > 1 else (1, .9), att=.09, rel=.2, pan=-.15); t += d
    for n, a, d in [("D2", 0, 3.), ("A2", 3., 2.1), ("Bb2", 5.1, 1.6), ("A2", 6.7, 2.), ("D2", 8.7, 3.3)]: c.note("vcs", n, .05 + a, d + .1, g=.45, swell=(.8, .9), att=.2, rel=.3, pan=.25)
@cue(9., 0, "grief uneasy", "after it happened: two low chords sink, one far drum, and it is over")
def aftermath(c):
    c.chord("vcs", ["D2", "A2", "F3"], 0, 4.2, g=.5, swell=(1, .35), att=.2, rel=.6); c.chord("vcs", ["C#2", "G2", "E3"], 3.9, 4.6, g=.45, swell=(.9, .06), glide=-.5, att=.3, rel=1.); c.note("cbs", "D1", 0, 4.2, g=.5, swell=(1, .3), att=.2, rel=.6); c.drum(BD % "mp_1", 4., .5); c.drum(GONG % "p", 4., .25, 4.5)

# ---- folk instruments, 23 Dec 2026
WALTZ = [("D5", 0, 1), ("F#5", 1, 1), ("A5", 2, 1), ("A5", 3, 1), ("G5", 4, 1), ("E5", 5, 1), ("C#5", 6, 1), ("E5", 7, 1), ("G5", 8, 1), ("F#5", 9, 2), ("D5", 11, 1),
         ("B4", 12, 1), ("D5", 13, 1), ("G5", 14, 1), ("F#5", 15, 1), ("E5", 16, 1), ("D5", 17, 1), ("E5", 18, 1), ("C#5", 19, 1), ("A4", 20, 1), ("D5", 21, 3)]
@cue(9.5, 0, "warm uneasy", "a merry mountain waltz on a plucked zither, a little too merry")
def zither_merry(c):
    q = .36
    for n, b, d in WALTZ: c.note("psp", n, .02 + b * q, 2., g=.8 if b % 3 == 0 else .6, att=.002, rel=.6, pan=.15)
    for b, r in enumerate(["D4", "A4", "G4", "D4", "G4", "E4", "A4", "D4"]):
        c.note("psp", r, .02 + b * 3 * q, 1.6, g=.6, att=.002, rel=.5, pan=-.2)
        if b < 7: c.chord("harp", [midi(r) + 7, midi(r) + 12], .02 + (b * 3 + 1) * q, .5, g=.3, att=.002, rel=.3); c.chord("harp", [midi(r) + 7, midi(r) + 12], .02 + (b * 3 + 2) * q, .5, g=.25, att=.002, rel=.3)
@cue(11., 0, "uneasy closer", "the same waltz on one string, slow and out of tune; it stops before the last note")
def zither_broken(c):
    t = .02
    for k, (n, b, d) in enumerate(WALTZ[:11]): c.note("psp", midi(n) - 12 + [0, -.2, .15, -.35][k % 4], t, 2.6, g=.75, glide=-.25 if k % 3 == 2 else 0, att=.002, rel=.8); t += .62 * d + (.35 if k in (3, 6) else 0) + .02 * k
    c.chord("vc", ["D2", "Eb2"], 5., 4.6, g=.3, swell=(.05, .9), att=.8, rel=.1)
@cue(12., 0, "warm grief", "a slow mountain tune on a banjo-like strumstick, somebody on a porch at night")
def porch(c):
    q = .3; pat = [("D3", "A3", "F#4", "A3"), ("D3", "A3", "E4", "A3"), ("B2", "F#3", "D4", "F#3"), ("G2", "D3", "B3", "D4"), ("D3", "A3", "F#4", "A4"), ("G2", "D3", "B3", "D4"), ("A2", "E3", "C#4", "E4"), ("D3", "A3", "D4", "D4")]
    for b, p in enumerate(pat):
        for k, n in enumerate(p): c.note("ban", n, .02 + (b * 4 + k) * q + (.03 if k == 2 else 0), 1.8, g=.75 if k in (0, 2) else .45, att=.002, rel=.5, pan=-.1 + .1 * k)
    for n, t, d in [("A4", 0, 2.4), ("F#4", 2.4, 2.4), ("A4", 4.8, 1.2), ("B4", 6, 1.2), ("A4", 7.2, 1.2), ("D4", 8.4, 2.8)]: c.note("vln", n, t + .05, d, g=.16, swell=(.6, 1), att=.25, rel=.4, pan=.35)
@cue(10., 0, "uneasy closer", "one low banjo-like string, plucked at uneven times, basses move under it")
def porch_wrong(c):
    for k, (n, t) in enumerate([("D3", .02), ("D3", 1.5), ("Eb3", 2.1), ("D3", 3.9), ("Ab2", 4.6), ("D3", 6.2), ("D3", 6.5), ("Eb3", 6.9), ("Ab2", 7.8), ("D3", 8.9)]): c.note("ban", n, t, 2., g=.95, loud=True, glide=-.5 if k in (2, 7) else 0, att=.002, rel=.5)
    for k, t in enumerate([1.2, 3.6, 5.8, 8.]): c.chord("cb", ["D1", "Eb1"] if k % 2 else ["Ab1", "D2"], t, 1.7, g=.45 + .1 * k, swell=(.08, 1), att=.2, rel=.08); c.drum(FRAME % "HitMuted_v2_rr1", t + 1.7, .35, 1.)
@cue(9.6, 0, "chase", "fast banjo-like picking with drums and hammering cellos: run through the woods; loops", True)
def woods_run(c):
    q = .15; pat = ["D3", "A3", "D4", "A3", "F4", "D4", "A3", "D4"]
    for k in range(64):
        s = 1 if 32 <= k < 48 else 0; c.note("ban", midi(pat[k % 8]) + s, k * q, .5, g=.9 if k % 4 == 0 else .6, loud=k % 4 == 0, att=.002, rel=.1, pan=.2)
        if k % 2 == 0: c.note("spc", midi("D2") + s + (3 if k % 16 == 14 else 0), k * q, .3, g=.75, loud=True, att=.002, pan=-.2)
        if k % 8 in (0, 3, 6): c.drum(FRAME % "Hit_v3_rr1", k * q, .7 if k % 8 == 0 else .45, 1., fade=.2)
        if k % 16 == 8: c.chord("vla", ["G#4", "A4"], k * q, .7, g=.6, swell=(.3, 1.2), loud=True, att=.01, rel=.03)
@cue(8., 7.95, "closer shock", "one lute string tuned tighter and tighter, faster, until the cut: put the snap and the silence there", True)
def string_tight(c):
    t, k = .02, 0
    while t < 7.9: u = t / 7.9; c.note("lut", 50 + 15 * u ** 1.6, t, .9, g=.55 + .4 * u, loud=u > .5, glide=.5 * (1 - u), att=.002, rel=.05); t += max(.09, .75 * (1 - u) ** 1.3); k += 1
    c.chord("vln", ["D5", "Eb5"], 3.5, 4.46, g=.3, swell=(.03, 1.3), glide=5, loud=True, att=.5, rel=.02)
@cue(10., 0, "chase shock", "a battle on lute-like strings: fast tremolo, falling runs and giant drums")
def lute_battle(c):
    run = ["D5", "C5", "A4", "G4", "F4", "D4", "C4", "A3"]
    for b in range(4):
        T = .02 + b * 2.4; c.note("lutt", ["D4", "F4", "Eb4", "D4"][b], T, 1.3, g=.8, swell=(.5, 1.1), att=.01, rel=.05); c.note("lutt", ["A4", "C5", "Bb4", "G#4"][b], T + .1, 1.2, g=.6, swell=(.4, 1.1), att=.01, rel=.05, pan=.3)
        for k, n in enumerate(run): c.note("lut", midi(n) + (1 if b == 2 else 0), T + 1.3 + k * .11, .7, g=.8, loud=True, att=.002, rel=.2, pan=.4 - .1 * k)
        for k, z in enumerate([0, .6, .9, 1.3, 2.2]): c.drum(GIANT % ("ff_2" if k in (0, 3) else "f_1"), T + z, .75 if k in (0, 3) else .5, 1.2, fade=.3)
        c.chord("cb", ["D1", "A1"], T, 1.2, g=.6, swell=(1.2, .3), loud=True, att=.01)
@cue(13., 0, "grief uneasy", "a lone lute-like instrument far from any house, long pauses, one string bends")
def lute_alone(c):
    for n, t, g, gl in [("D3", .02, .8, 0), ("A3", .6, .6, 0), ("Bb3", 1.1, .7, -.9), ("A3", 2.3, .6, 0), ("F3", 3.4, .6, 0), ("Eb3", 4., .75, 0), ("D3", 4.7, .8, 0), ("D4", 6.4, .7, -.8), ("C4", 7.2, .55, 0), ("A3", 7.8, .6, 0), ("Bb3", 9.2, .7, -.9), ("Eb3", 10.2, .7, 0), ("D3", 11., .85, 0)]: c.note("lut", n, t, 2.8, g=g, glide=gl, att=.002, rel=.9)
@cue(11., 0, "uneasy warm", "a small lullaby on hand chimes that gets slower and leaves out its last note")
def cradle_chimes(c):
    t = .02
    for k, n in enumerate(["E5", "C5", "D5", "E5", "G5", "E5", "D5", "B4", "C5", "D5", "E5", "C5", "D5", "B4"]): c.note("chm", n, t, 3., g=.7 if k % 3 == 0 else .5, att=.002, rel=1., pan=.2 if k % 2 else -.2); t += .5 + .035 * k
    c.note("gls", "Eb4", 6.5, 3.6, g=.25, swell=(.05, .8), att=1., rel=1.)
@cue(11., 0, "uneasy closer", "a church organ steps down through wrong chords, the bass pipes come in last")
def organ_creep(c):
    for k, ns in enumerate([["D4", "F4", "A4"], ["Db4", "F4", "A4"], ["C4", "F#4", "A4"], ["B3", "F4", "G#4"], ["Bb3", "E4", "A4"]]): c.chord("orq" if k < 3 else "org", ns, k * 1.9, 2.05 if k < 4 else 3.2, g=.35 + .06 * k, att=.05, rel=.15); c.note("orp", ["D2", "Db2", "C2", "B1", "E1"][k], k * 1.9 + .1, 1.8 if k < 4 else 3.1, g=0. if k < 2 else .5, att=.06, rel=.15)
@cue(4.5, 0, "shock", "the whole church organ and a giant drum fall on one wrong chord")
def organ_hit(c): c.chord("org", ["D3", "Ab3", "C4", "Eb4", "A4", "D5"], 0, 2.6, g=.45, swell=(1, .8), att=.004, rel=.05); c.note("orp", "D1", 0, 2.6, g=.7, att=.004, rel=.05); c.drum(GIANT % "ff_2", 0, .9, 3.); c.drum(BD % "ff_1", 0, .7, 3.)
@cue(11., 0, "uneasy grief", "an old upright piano plays a children's tune, each time one more note is wrong")
def piano_wrong(c):
    t = .02
    for r in range(3):
        for k, n in enumerate(["G4", "G4", "A4", "G4", "E4", "C4"]): c.note("pno", midi(n) + {0: 0, 1: -1 if k == 4 else 0, 2: (-1 if k in (2, 4, 5) else 0)}[r], t, 2.2, g=.7 if k % 2 == 0 else .5, att=.002, rel=.5, pan=.1); t += .5 + .06 * r
        c.chord("pno", [["C3", "G3"], ["C3", "F#3"], ["B2", "C3"]][r], t - .1, 2.4, g=.4 + .1 * r, att=.002, rel=.6); t += .35
@cue(5., 0, "shock", "the lowest strings of an old piano hit with the flat hand, with a gong")
def piano_low(c): c.chord("pno", ["C1", "Db1", "D1", "F#1", "G1"], 0, 4.8, g=.75, loud=True, att=.001, rel=1.); c.drum(GONG % "f", 0, .4, 4.8); c.drum(BD % "ff_1", 0, .7, 2.)
@cue(11., 0, "uneasy", "wine glasses sing against each other, one slides out of tune, then another")
def glass_choir(c):
    for k, (n, t, d, g) in enumerate([("D5", 0, 4., -.6), ("Eb5", 1.6, 4., .5), ("A4", 3.4, 4.2, 0), ("G#4", 5.2, 4., -.7), ("D5", 6.6, 4.2, .8), ("Eb5", 7.6, 3.3, 0)]): c.note("gls", n, t, d, g=.5, swell=(.35, 1), glide=g, att=.6, rel=.9, pan=.4 if k % 2 else -.4)
@cue(11., 0, "uneasy grief", "two bowed zithers, high and icy, that rub against each other and part again")
def bow_ice(c):
    for n, m, t, d in [("A4", "Bb4", 0, 2.4), ("D5", "C#5", 2.3, 2.4), ("C5", "C#5", 4.6, 2.2), ("F5", "E5", 6.7, 2.2), ("D5", "Eb5", 8.7, 2.2)]: c.note("psb", n, t, d, g=.5, swell=(.4, 1), att=.25, rel=.3, pan=-.4); c.note("psb", m, t + .5, d - .4, g=.42, swell=(.2, 1), att=.4, rel=.3, pan=.4)
@cue(6.6, 5.4, "closer shock", "wooden knocks in threes that come nearer; the last three are cut before the third", True)
def knocks_three(c):
    for r, (t, g) in enumerate([(.02, .3), (2., .5), (4.2, .95)]):
        for k in range(3 if r < 2 else 2): c.drum(SLIT % ("Lo_MedM_v3" if r else "Lo_MedM_v2"), t + k * (.5 if r < 2 else .6), g, 1.6, fade=.5); c.drum(FRAME % "HitMuted_v3_rr1", t + k * (.5 if r < 2 else .6), g * .8, 1., .8, fade=.3)
    c.chord("vc", ["D2", "Eb2", "A2"], 2.6, 3.98, g=.35, swell=(.03, 1.2), att=.5, rel=.02)
@cue(10., 0, "grief shock", "a deep bell tolls four times, each time a wrong bell answers closer behind it")
def bells_wrong(c):
    for k, t in enumerate([.02, 2.6, 5., 7.2]): c.note("tub", "D4", t, 3.6, g=.8, loud=True, att=.001, rel=1.2); c.note("tub", ["Ab4", "Eb4", "G4", "C#4"][k], t + 1.3 - .35 * k, 3., g=.35 + .1 * k, loud=k > 1, att=.001, rel=1., pan=.4)
    c.chord("cb", ["D1", "A1"], 4.8, 4.6, g=.4, swell=(.05, 1), att=.8, rel=.5)
@cue(3.2, 0, "shock body", "all strings of a harp fall down at once, broken and out of tune")
def harp_fall(c):
    for k in range(26): c.note("harp", 88 - 1.9 * k + (.4 if k % 3 == 1 else 0), .02 + .035 * k + .0006 * k * k, 1.4, g=.6 + .012 * k, glide=-1.5, loud=True, att=.001, rel=.5, pan=.5 - k * .04)
    c.drum(BD % "f_1", 1.25, .5, 1.8)

def main():
    v, only = sys.argv[1], sys.argv[2:]; os.makedirs(OUT, exist_ok=True); b = Bank(f"{v}/vsco"); rows = []
    for n, (f, sec, hit, moods, says, dead) in CUES.items():
        p = f"{OUT}/{n}.ogg"
        if not only or n in only:
            c = Cue(b, sec); f(c); x = c.done(dead); m = np.abs(x).max(1); x = x[:len(x) if dead else int(np.nonzero(m > 1e-3 * m.max())[0][-1]) + 1] / m.max(); g = .84
            while True:   # the encoder overshoots: turn it down until the finished file stays under -1.4 dBFS
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "libvorbis", "-q:a", "5", p], input=(x * g).astype(np.float32).tobytes(), check=True)
                peak = np.abs(np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)).max()
                if peak <= .851: break
                g *= .84 / peak
        sec = round(float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True, check=True).stdout), 2)
        rows.append(dict(id=n, kind="music", mood=moods.split()[0], moods=moods.split(), says=says, durationSec=sec, hit=hit, endsDead=dead, loopable=n == "chase", files=[f"{n}.ogg"], tags=["cue", "orchestra", "horror"]))
    json.dump(dict(source=dict(name="Own cues (code) on VSCO 2 Community Edition and Versilian Community Sample Library instruments", url="https://github.com/sgossner/VSCO-2-CE https://github.com/sgossner/VCSL", license="instruments CC0 1.0; notes are our own", generated="tools/sound/horror-cues.py"), sounds=rows), open(f"{OUT}/manifest.json", "w"), indent=1)
    print(len(rows), "cues")
if __name__ == "__main__": main()
