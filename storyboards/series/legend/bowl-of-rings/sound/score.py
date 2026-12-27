#!/usr/bin/env python3
# The bowl of rings: THE SCORE (A1). Recorded instruments only (VSCO 2 CE + VCSL, both CC0): no synth, no hum, no whoosh. Every held note has a new bow; every passage ends where the picture tells it to.
# THE WEDDING TUNE (my own, 8 bars of 6/8, D dorian, a small Italian dance about 1460): the heart of the film. It comes back at 9 (first four notes on a harp, a semitone wrong),
#   13-17 (very soft, an instrument gone at each `inst` mark, hesitating on one vielle), 28 (one tired lute, broken off in bar 3), 30-32 (whole, warm, a hair too slow, then one vielle note).
#   bars (eighths, 6 to a bar):  1 A4(3) D5(2) E5(1) | 2 F5(3) E5(2) D5(1) | 3 C5(3) D5(2) E5(1) | 4 D5(3) A4(3) | 5 = 1 | 6 G5(3) F5(2) E5(1) | 7 D5(3) B4(2) C5(1) | 8 D5(6)
# Instruments: vielle = solo violin (Arco Vib) played from D4 up, little vibrato; recorder = VCSL Baroque Alto Recorder; lute = VCSL English harpsichord, LUTE stop (nearest set has to a lute: dry, nasal pluck);
#   harp = VCSL folk harp; frame drum = VCSL frame drum; pizzicato basses = VSCO solo contrabass pizz. NO lute / vielle in the sets: these are the nearest.
#   python3 storyboards/series/legend/bowl-of-rings/sound/score.py [out/instruments]      (git clone --depth 1 sgossner/VSCO-2-CE -> vsco; sgossner/VCSL -> vcsl, sparse: see tools/sound/horror-cues.py; needs scipy)
# -> sound/score.ogg + sound/score.json (scale, segments). Every position comes from timing.json (marks, words, shots); nothing here is a typed board time.
import importlib.util, json, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END, M, LN = TJ["end"], TJ["marks"], TJ["lines"]
S = lambda n, s=0.0: SH[n]["t0"] + s
E = lambda n, s=0.0: SH[n]["t1"] + s
VE = lambda i, s=0.0: LN[i]["voEnd"] + s
WD = lambda i, k, s=0.0: LN[i]["words"][min(k, len(LN[i]["words"]) - 1)][1] + s
def mk(k, i=0, s=0.0): v = M[k]; return (v[i] if isinstance(v, list) else v) + s
V2 = "../vcsl/"
hc.INST.update({
    "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12), "czp": ("Strings/Cello Section/pizzT", r"_([A-G]#?\d)_(v\d)_RR1", "v1", "v2", 12),
    "vap": ("Strings/Viola Section/pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12), "spa": ("Strings/Viola Section/spic", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12),
    "vas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vno": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)", "p", "f", 0),
    "horn": ("Brass/F Horn/sus", r"_sus_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "tbn": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "tuba": ("Brass/Tuba/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "hns": ("Brass/F Horn/stac", r"_stac_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12), "tbs": ("Brass/Tenor Trombone/stac", r"_stac_([A-G]#?\d)_(v\d)_rr1", "v2", "v4", 12), "tus": ("Brass/Tuba/stac", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12),
    "hlu": (V2 + "Chordophones/Zithers/Harpsichord, English/Sustains/Lute", r"Lute_Sus_([A-G]#?\d)_()", "", "", 12),
    "rec": (V2 + "Aerophones/Edge-blown Aerophones/Baroque Alto Recorder/Sustain", r"Sus_([A-G]#?\d)_(rr1)_Main", "rr1", "rr1", 12)})
hc.PLUCK |= {"cbp", "czp", "vap", "spa", "hns", "tbs", "tus", "hlu"}
USE = ["harp", "vln", "vla", "vc", "cb", "vcs", "cbs", "spc", "cbp", "czp", "vap", "spa", "vas", "vno", "horn", "tbn", "tuba", "hns", "tbs", "tus", "hlu", "rec", "tub"]
hc.INST = {k: hc.INST[k] for k in USE}
bank = hc.Bank((sys.argv[1] if len(sys.argv) > 1 else ROOT + "/out/instruments") + "/vsco")
hc.INST["vcl"] = ("", "", "p", "f", 0); bank.notes["vcl"] = [z for z in bank.notes["vno"] if z[0] >= midi("D4")]      # the vielle: the solo violin from D4 up
FD = lambda s: V2 + "Membranophones/Struck Membranophones/Frame Drum/HDrumL_%s_Sum.wav" % s
FDS = lambda s: V2 + "Membranophones/Struck Membranophones/Frame Drum/HDrumS_%s_Sum.wav" % s

seed = [83]
def rnd():
    seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
OUT, ROWS = np.zeros(int((END + 4) * SR)), []
class Seg:
    """one passage: t0 on the board; stop = everything damped there; db = level of its loudest 400 ms"""
    def __init__(s, name, t0, length, db, stop=None, damp=.05): s.name, s.t0, s.db, s.stop, s.damp = name, t0, db, stop, damp; s.c = hc.Cue(bank, (stop - t0) if stop else length)
    def note(s, inst, n, t, dur, g=.5, hum=True, **k):
        u = max(0, t - s.t0 + (.012 * rnd() if hum else 0))
        if u < s.c.sec - .02 and dur > .02: s.c.note(inst, n, u, dur, g=g * (1 + .1 * rnd() if hum else 1), **k)
    def drum(s, p, t, g=.8, **k):
        if t - s.t0 < s.c.sec - .02: s.c.drum(p, max(0, t - s.t0), g, **k)
    def end(s):
        x = s.c.done(bool(s.stop)).mean(1)
        if s.stop: x = x[:int((s.stop - s.t0) * SR)]; k = min(len(x), int(s.damp * SR)); x[-k:] *= np.linspace(1, 0, k) ** 2
        w = int(.4 * SR); e = np.convolve(x * x, np.ones(w) / w, "same"); x = x * 10 ** (s.db / 20) / (np.sqrt(e.max()) + 1e-12)
        i = int(s.t0 * SR); n = min(len(x), len(OUT) - i); OUT[i:i + n] += x[:n]; ROWS.append((s.name, s.t0, s.stop or s.t0 + len(x) / SR, s.db))
up = lambda n, k: (midi(n) if isinstance(n, str) else n) + k
def bows(s, inst, n, a, b, step=.8, g=.4, lo=.45, bend=0., **k):
    """one note held from a to b, but never a hold: a new bow every `step` seconds, each swells"""
    m = up(n, 0); t = a
    while t < b - .08:
        d = min(step * (1 + .12 * rnd()), b - t); u, v = (t - a) / (b - a), (t + d - a) / (b - a)
        s.note(inst, m + bend * u, t, d + (.06 if t + d < b - .08 else 0), g=g, swell=(lo, 1.1), glide=bend * (v - u), hum=False, **{"att": .09, "rel": .09, **k}); t += d
def HIT(name, t, stop, db, low=("C2", "Db2", "F#2"), top=("Db4", "D4", "G4", "Ab4"), brass=1., damp=.03, fall=.45):
    s = Seg(name, t, 0, db, stop=stop, damp=damp); d = stop - t
    s.drum(hc.BD % "fff_1", t, 1.0); s.drum(hc.GIANT % "ff_1", t, .8); s.drum(hc.TIMP % (2, "v4"), t, .6)
    for n in low: s.note("vc", n, t, d, g=.9, swell=(1.4, fall), att=.004, rel=.02, loud=True, hum=False)
    for n in top: s.note("vla", n, t, d, g=.5, swell=(1.4, fall * .8), att=.004, rel=.02, loud=True, hum=False)
    for i, n in [("tus", "C2"), ("tbs", "C3"), ("tbs", "Db3"), ("tbs", "F#3"), ("hns", "C4")]: s.note(i, n, t, .6, g=.85 * brass, att=.001, rel=.05, loud=True, hum=False)
    return s
def pulse(name, a, stop, bpm, db, notes, damp=.06, drum=None, up2=True, accent=0):
    """pizzicato basses (+ cello pizz an octave up on the accents), a frame drum if `drum`; walks through `notes`"""
    s = Seg(name, a, 0, db, stop=stop, damp=damp); q = 60 / bpm; t, k = a, 0
    while t < stop - .1:
        n = notes[k % len(notes)]; s.note("cbp", n, t, q * .95, g=1., att=.001, rel=.2, loud=True, hum=False)
        if up2: s.note("czp", up(n, 12), t + .01, q * .7, g=.4, att=.001, rel=.2, hum=False)
        if drum: s.drum(FD(drum), t, .9 if k % 3 == 0 else .55, dur=1.2, fade=.2)
        t += q; k += 1
    return s

# ---------------- THE WEDDING TUNE
BARS = [[("A4", 3), ("D5", 2), ("E5", 1)], [("F5", 3), ("E5", 2), ("D5", 1)], [("C5", 3), ("D5", 2), ("E5", 1)], [("D5", 3), ("A4", 3)],
        [("A4", 3), ("D5", 2), ("E5", 1)], [("G5", 3), ("F5", 2), ("E5", 1)], [("D5", 3), ("B4", 2), ("C5", 1)], [("D5", 6)]]
CH = [("D2", ["D3", "A3", "D4", "F4", "D4", "A3"]), ("D2", ["D3", "A3", "D4", "F4", "D4", "A3"]), ("C2", ["C3", "G3", "C4", "E4", "C4", "G3"]), ("A1", ["A2", "E3", "A3", "C4", "A3", "E3"]),
      ("D2", ["D3", "A3", "D4", "F4", "D4", "A3"]), ("G1", ["G2", "D3", "G3", "B3", "G3", "D3"]), ("C2", ["C3", "G3", "C4", "E4", "C4", "G3"]), ("D2", ["D3", "A3", "D4", "F4", "D4", "A3"])]
OFF = dict(vielle=0, rec=-3, lute=-2, harp=-5, drum=-7, bass=-6)
def tune(prefix, starts, layers, db, stops=None, first=0, skip=(), damp=.04, bars=8):
    """starts = the start of each bar (+ the end of the last); layers play every bar from `first`; stops = {layer: second where it is gone mid-note}; skip = {(layer, bar index)} not played"""
    stops = stops or {}
    for L in layers:
        stop = stops.get(L); s = Seg(f"{prefix} {L}", starts[0], starts[-1] - starts[0] + 2.5, db + OFF[L], stop=stop, damp=damp)
        for i in range(len(starts) - 1):
            T, d = starts[i], starts[i + 1] - starts[i]; e = d / 6; b = (first + i) % bars
            if (L, i) in skip or (stop and T > stop - .03): continue
            if L in ("vielle", "rec"):
                p = 0
                for n, k in BARS[b]:
                    long = (b == 7 and k == 6)
                    if L == "vielle": s.note("vcl", n, T + p * e, k * e + (.05 if p + k < 6 else 0), g=.9, swell=(.8, 1.) if k > 2 else (.9, .9), att=.06, rel=.14 if not long else .5, hum=True)
                    else: s.note("rec", n, T + p * e, k * e + (.04 if p + k < 6 else 0), g=.8, swell=(.9, 1.), att=.05, rel=.12 if not long else .4, hum=True)
                    p += k
            elif L == "lute":
                bass, arp = CH[b]; s.note("hlu", up(bass, 12), T, d * .55, g=1., att=.001, rel=.5, hum=True)
                for j in (2, 3, 5): s.note("hlu", arp[j], T + j * e, d * .5, g=.55, att=.001, rel=.4, hum=True) if b < 7 or j == 3 else None
            elif L == "harp":
                bass, arp = CH[b]
                for j in range(6):
                    if b == 7 and j > 2: continue
                    s.note("harp", up(arp[j], 12 if j > 1 else 0), T + j * e, d * .6, g=.5 - .04 * (j % 2), att=.001, rel=.5, hum=True)
            elif L == "bass":
                bass, arp = CH[b]; s.note("cbp", bass, T, d * .5, g=1., att=.001, rel=.25, loud=True, hum=True)
                if b != 7: s.note("cbp", up(bass, 7) if b != 3 else up(bass, 5), T + 3 * e, d * .4, g=.6, att=.001, rel=.25, hum=True)
            elif L == "drum":
                s.drum(FD("Hit_v2_rr1"), T, .9, dur=1.1, fade=.25)
                if b != 7:
                    s.drum(FD("HitMuted_v2_rr1"), T + 3 * e, .5, dur=.8, fade=.2); s.drum(FDS("HitMuted_v2_rr1"), T + 2 * e, .22, dur=.5, fade=.15); s.drum(FDS("HitMuted_v2_rr2"), T + 5 * e, .22, dur=.5, fade=.15)
        s.end()

# ================= 1: nothing but the CLINK
# 2: one low string, bowed, close; a new bow each second, uneven
stop = S(3); s = Seg("2 low string", S(2), 0, -20, stop=stop, damp=.1); t, k = S(2), 0
while t < stop - .1:
    d = min([.95, 1.05, .9, 1.1, .85][k % 5], stop - t); n = ["D2", "D2", "Eb2", "D2", "C#2", "D2"][k % 6]
    s.note("cbs", n, t, d - .04, g=.75, swell=(1.1, .55) if k % 2 == 0 else (.5, 1.1), att=.015 if k == 0 else .06, rel=.08, loud=True, hum=False); s.note("vcs", n, t + .01, d - .04, g=.4, swell=(1.1, .5) if k % 2 == 0 else (.5, 1.1), att=.02 if k == 0 else .07, rel=.08, hum=False)
    t += d; k += 1
s.end()
# 3: a pulse of low plucked strings with her running, stops at digIn; 3B-4: a thin high viola note that breaks off at jerk4
pulse("3 running pulse", mk("run3"), mk("digIn"), 112, -19, ["D2", "D2", "Eb2", "D2"], damp=.03).end()
b = mk("jerk4"); a = mk("digIn", 0, .03); s = Seg("3B thin high viola", a, 0, -26, stop=b, damp=.012); bows(s, "vas", "Bb5", a, b, step=.9, g=.5, bend=1.4, rel=.04); s.end()
# 5: nothing under the voice; one cold string harmonic after it
a = VE("L04", .06); s = Seg("5 cold harmonic", a, 0, -29, stop=a + 1.9, damp=.5); bows(s, "vno", "A6", a, a + 1.9, step=1.2, g=.4, lo=.6, att=.12, rel=.1); s.end()
# 6: one low cello note, held in new bows
a, b = S(6, .0), E(6); s = Seg("6 low cello", a, 0, -23, stop=b, damp=.4); bows(s, "vcs", "D2", a, b, step=1.05, g=.6, lo=.5, att=.14, rel=.12); s.end()
# 7: harmonics + soft plucks, one for each heads7
a, b = S(7, .05), E(7); s = Seg("7 harmonics", a, 0, -31, stop=b, damp=.4); bows(s, "vno", "E6", a, b, step=1.4, g=.4, lo=.6, att=.2, rel=.15); s.end()
for k, (t, n) in enumerate(zip(M["heads7"], ["D4", "Eb4", "D4", "E4", "Eb4"])):
    s = Seg(f"7 pluck {k + 1}", t, 1.8, -27); s.note("harp", n, t, 1.4, g=.6, att=.001, rel=.5, hum=False); s.note("czp", up(n, -12), t, 1., g=.5, att=.001, rel=.3, hum=False); s.end()
# 8: from step8 the music starts to walk: pizzicato basses 92 a minute + frame drum.  9: it thins out
WALK = ["D2", "A2", "C3", "A2", "D2", "G2", "A2", "C3"]
pulse("8 walk", mk("step8"), S(9), 92, -20, WALK, drum="Hit_v2_rr1", damp=.1).end()
a = S(9); s = Seg("9 walk thins", a, 0, -27, stop=a + 2.7, damp=.9); q = 60 / 92
for k in range(4): s.note("cbp", WALK[(k * 2) % 8], a + k * 2 * q, q * 1.8, g=1. - .2 * k, att=.001, rel=.4, loud=True, hum=False)
s.end()
# 9: a slow music-box-like phrase on harp: the first four notes of the wedding tune, a semitone wrong
t0 = VE("L08", -.45)
for k, n in enumerate(["Bb4", "Eb5", "F5", "Gb5"]):
    s = Seg(f"9 music box {k + 1}", t0 + .5 * k, 1.8, -25 - .4 * k); s.note("harp", n, t0 + .5 * k, 1.5, g=.7, att=.001, rel=.7, hum=False); s.end()
# 10-11: low strings lean in under each call; a small HIT at burn11
for nm, a, b in [("10 lean 1", mk("call10", 0, -.25), mk("call10", 0, .95)), ("10 lean 2", mk("hand11", 0, -.15), mk("burn11"))]:
    s = Seg(nm, a, 0, -23, stop=b + (.0 if "2" in nm else .2), damp=.02 if "2" in nm else .3); bows(s, "cbs", "D2", a, b, step=1.0, g=.6, lo=.15, att=.25, rel=.04); bows(s, "vcs", "Eb2", a, b, step=1.0, g=.4, lo=.15, att=.25, rel=.04); s.end()
HIT("11 small HIT", mk("burn11"), S(12, -.3), -20, brass=.55, damp=.15, fall=.25).end()
# 12: full walking + drum, faster; ALL STOPS at stop12; one single lute note under "That one already had him."
a, z = S(12), mk("stop12"); s = pulse("12 walk faster", a, z, 124, -17, ["D2", "A2", "C3", "A2", "D2", "G2", "A2", "C3"], damp=.012, drum="Hit_v2_rr1")
q = 60 / 124; t, k = a, 0
while t < z - .1:
    if k % 4 == 0: s.drum(hc.GIANT % "ff_1", t, .6, dur=.9)
    t += q; k += 1
s.end()
t = WD("L11", 13, .03); s = Seg("12 one lute note", t, 0, -24, stop=S(13, .1), damp=.5); s.note("hlu", "D3", t, 2.8, g=1., att=.001, rel=.8, hum=False); s.note("hlu", "A3", t + .004, 2.4, g=.35, att=.001, rel=.6, hum=False); s.end()
# 13-17: the tune, very soft, all four instruments (+ the harp and the bass); at each `inst` mark one is gone in the middle of its phrase, the vielle stays
I = M["inst"]; st = [S(13, .35) + 1.2 * i for i in range(14)]
tune("13", st, ["vielle", "rec", "lute", "harp", "drum", "bass"], -27, stops=dict(drum=I[0], rec=I[1], harp=I[2], lute=I[3], bass=I[4], vielle=S(17, .05)), damp=.05)
# 17-18: only the vielle, thin, hesitating; it holds its last note into open18 and stops at the CLICK
a = S(17, .15); s = Seg("17 vielle alone", a, 0, -27, stop=mk("CLICK"), damp=.012)
for t, n, d in [(a, "A4", .85), (a + .98, "D5", .8), (a + 2.0, "E5", 0)]:
    if d: s.note("vcl", n, t, d, g=.8, swell=(.7, 1.), glide=-.12, att=.12, rel=.2, hum=False)
bows(s, "vcl", "E5", a + 2.0, mk("CLICK"), step=.95, g=.75, lo=.5, bend=-.25, att=.1, rel=.12); s.end()
# 19: low strings creep up from tear19 to the scream; the HIT (brass cluster, low drums, tearing strings), cut dead
a, z = mk("tear19"), mk("scream"); s = Seg("19 creep", a, 0, -22, stop=z, damp=.008)
for i, n in [("cb", "D2"), ("vc", "D2"), ("vc", "Eb2"), ("vla", "D3"), ("vla", "Eb3")]: s.note(i, n, a, z - a, g=.55, swell=(.15, 1.4), glide=5, att=.05, rel=.008, loud=True, hum=False)
s.end()
HIT("19 SCREAM HIT", z, z + .85, -13.5, low=("C2", "Db2", "F#2", "G2"), top=("Db4", "D4", "G4", "Ab4", "B4"), damp=.012, fall=.15).end()
s = Seg("19 tearing strings", z, 0, -19, stop=z + .85, damp=.012)
for j, (i, n, gl) in enumerate([("vla", "D4", 6), ("vla", "Eb4", -5), ("vln", "Ab4", 7), ("vln", "A4", -6), ("vc", "D3", -5)]): s.note(i, n, z, .85, g=.5, swell=(1.2, .7), glide=gl, att=.01, rel=.008, loud=True, hum=False)
s.end()
# 20: NO MUSIC under L15; only after her last word one deep string breath
a = VE("L15", .06); s = Seg("20 deep breath", a, 0, -23.5, stop=S(21, -.02), damp=.1); s.note("cbs", "D2", a, .6, g=.8, swell=(.4, 1.), att=.25, rel=.3, hum=False); s.note("vcs", "A1", a + .02, .6, g=.5, swell=(.4, 1.), att=.25, rel=.3, hum=False); s.end()
# 21: drums, fast, low brass on every drag21, stops at the cut
a, z = S(21), S(22); s = Seg("21 drums", a, 0, -16.5, stop=z, damp=.012); q = .3; t, k = a, 0
while t < z - .05:
    big = k % 2 == 0; s.drum(FD("Hit_v3_rr1") if big else FD("HitMuted_v3_rr1"), t, 1. if big else .55, dur=.9, fade=.15)
    s.drum((hc.BD % "fff_1") if k % 4 == 0 else (hc.GIANT % "f_1"), t, .9 if k % 4 == 0 else .4, dur=.8); s.note("spc", up("D2", [0, 0, 1, 0][k % 4]), t + .15, .25, g=.8, att=.001, loud=True, hum=False)
    t += q; k += 1
for t in M["drag21"]:
    for i, n in [("tus", "D2"), ("tbs", "D3"), ("tbs", "Ab3")]: s.note(i, n, t, .5, g=.8, att=.001, loud=True, hum=False)
s.end()
# 22: walking basses, slow and warm, almost hope; at out22 one wrong note comes in and stays; everything stops at no23
a, z = S(22, .12), mk("no23"); s = pulse("22 warm walk", a, z, 60, -20.5, ["D2", "A2", "D3", "A2", "G2", "D3", "A2", "F#2"], damp=.02); s.end()
s = Seg("22 warm strings", a, 0, -27, stop=z, damp=.02); bows(s, "vcs", "D3", a, z, step=1.5, g=.35, lo=.35, att=.3, rel=.15); bows(s, "vas", "F#3", a + 1.2, z, step=1.5, g=.3, lo=.35, att=.3, rel=.15); s.end()
w = mk("out22"); s = Seg("22 the wrong note", w, 0, -25, stop=z, damp=.02); bows(s, "vno", "Eb5", w, z, step=.8, g=.6, lo=.5, att=.06, rel=.06); s.end()
# 24: one deep drum at step24
t = mk("step24"); s = Seg("24 one drum", t, 2.2, -16); s.drum(hc.BD % "fff_1", t, 1., dur=2.2, fade=.8); s.drum(hc.GIANT % "ff_1", t, .6, dur=2., fade=.7); s.end()
# 25: low strings in steps, one more voice at each hands25
z = S(26, .3)
for k, (t, (i, n)) in enumerate(zip(M["hands25"], [("cbs", "D2"), ("vcs", "A2"), ("vcs", "D3"), ("vas", "F3"), ("vas", "Ab3")])):
    s = Seg(f"25 voice {k + 1}", t, 0, -25 + k, stop=z, damp=.35); bows(s, i, n, t, z, step=.9, g=.5, lo=.4, att=.15, rel=.1, bend=-.2 if k == 4 else 0); s.end()
# 26: wide, cold: solo viola over a low pedal of basses, a distant bell; a brass chord grows from turn26
a, z = S(26, .2), S(27); s = Seg("26 pedal", a, 0, -26.5, stop=z, damp=.012); bows(s, "cbs", "D2", a, z, step=1.15, g=.6, lo=.4, att=.2, rel=.1); s.end()
s = Seg("26 solo viola", a, 0, -25.5, stop=mk("turn26", 0, .6), damp=.4)
for t, n, d in [(a, "A4", 3.0), (a + 3.05, "E5", 2.5), (a + 5.6, "D5", 1.0)]: s.note("vas", n, t, d, g=.7, swell=(.5, 1.), att=.35, rel=.3, hum=False)
s.end()
for k, (t, n) in enumerate([(S(26, 2.3), "A5"), (S(26, 5.4), "D6")]): s = Seg(f"26 bell {k + 1}", t, 4., -33); s.note("tub", n, t, 3.8, g=.6, att=.001, rel=1.), s.end()
b = mk("turn26"); s = Seg("26 brass chord grows", b, 0, -20, stop=z, damp=.012)
for i, n in [("tuba", "D1"), ("tbn", "D2"), ("tbn", "Ab2"), ("horn", "Eb3")]: s.note(i, n, b, z - b, g=.8, swell=(.15, 1.3), att=.5, rel=.01, loud=True, hum=False)
s.end()
# 27: single plucks; after each CLINK one note less
for c, t in enumerate(M["clink"][1:4]):
    for j, n in enumerate(["A4", "F4", "D4"][:3 - c]):
        u = t + .45 + .34 * j; s = Seg(f"27 pluck {c + 1}.{j + 1}", u, 1.8, -27 - 1.0 * c); s.note("harp", n, u, 1.5, g=.7, att=.001, rel=.6, hum=False); s.note("czp", up(n, -24), u, 1., g=.5, att=.001, rel=.3, hum=False); s.end()
# 28: the tune on ONE lute, tired, broken off in the third bar
a = S(28, .45); bl = 1.55; s = Seg("28 one tired lute", a, 0, -24, stop=a + 2 * bl + 3 * bl / 6, damp=.1)
for b in range(3):
    T = a + b * bl; e = bl / 6; p = 0
    for n, k in BARS[b]: s.note("hlu", up(n, -12), T + p * e, k * e * .95, g=.9 - .1 * b, att=.001, rel=.7, hum=True); p += k
s.end()
# 29: nothing; a low drum with each KNOCK
for k, t in enumerate(M["KNOCK"]): s = Seg(f"29 drum {k + 1}", t, 2.0, -20); s.drum(hc.BD % "ff_1", t, 1., dur=2., fade=.7); s.drum(FD("Hit_v3_rr1"), t, .5, dur=1., fade=.4); s.end()
# 30-32: the wedding tune whole again, warm, all four instruments, from lift30; 31 it goes on, beautiful, a hair too slow; 32 it thins to one vielle note that holds through turn32
t = mk("lift30"); L = [1.10, 1.10, 1.12, 1.14, 1.2, 1.25, 1.3]; st = [t]
for d in L: st.append(st[-1] + d)
tune("30", st[:7], ["vielle", "rec", "lute", "harp", "drum", "bass"], -21, stops=dict(drum=S(32), bass=S(32, .5), rec=S(32, 1.0), lute=S(32, 1.35), harp=S(32, 1.65)), damp=.35)
b7 = st[6]; fin = S(33); s = Seg("32 vielle holds", b7, 0, -23.5, stop=fin, damp=.4); bows(s, "vcl", "D5", b7, fin, step=1.0, g=.9, lo=.6, bend=-.15, att=.12, rel=.1); s.end()

OUT = OUT[:int(END * SR)]; g = min(1.0, .89 / np.abs(OUT).max()); tmp = f"{ROOT}/out/legend-br/score.wav"; wavfile.write(tmp, SR, (OUT * g).astype(np.float32))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "5", f"{HERE}/score.ogg"], check=True)
json.dump({"scale": round(float(g), 4), "segments": [[n, round(a, 3), round(b, 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in ROWS: print(f"{r[0]:28s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]} dB")
print("scale", g)
