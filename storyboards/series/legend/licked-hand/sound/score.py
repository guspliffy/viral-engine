#!/usr/bin/env python3
# Which one is your dog?: THE SCORE. Recorded instruments only (VSCO 2 CE + VCSL, both CC0), no synth, no hum, no music box: every held note has a new bow, every passage ends
# where the picture tells it to, and between the passages it is really silent (9, 13, 23, 24, 33, 34, 37).
# THE IDEA: four falling notes on a solo cello = "Good boy" (A F# E D, D major, warm). It comes whenever the copy earns trust, each time a little more wrong: 15-16 warm, its last note
# falls on the lick, broken off by the attack; 21 warm, the chord under it sinks a quarter tone with every smaller lick (22); 38 in minor, for the dog that is sent away, the last note missing.
#   python3 storyboards/series/legend/licked-hand/sound/score.py [out/instruments]      (git clone --depth 1 sgossner/VSCO-2-CE -> vsco, sgossner/VCSL -> vcsl; see tools/sound/horror-cues.py; needs scipy)
# -> sound/score.ogg + sound/score.json (scale, segments). Every position comes from timing.json (marks, words, shots); nothing here is a typed board time.
# The set has no solo cello: the voice of the phrase is its solo violin played low (from the D string down) with the cello section under it.
import importlib.util, json, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); HERE = ROOT + "/storyboards/series/legend/" + os.environ.get("CUT", "licked-hand") + "/sound"      # CUT=licked-hand-told: the second cut
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END, M, LN = TJ["end"], TJ["marks"], TJ["lines"]
S = lambda n, s=0.0: SH[n]["t0"] + s
E = lambda n, s=0.0: SH[n]["t1"] + s
at = lambda i, s=0.0: LN[i]["words"][0][1] + s
VE = lambda i, s=0.0: LN[i]["voEnd"] + s
def mk(k, i=0, s=0.0): v = M[k]; return (v[i] if isinstance(v, list) else v) + s
def licks(n): return [t for t in M["lick"] if S(n) - .001 <= t < E(n) - .001]

hc.INST.update({
    "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12), "czp": ("Strings/Cello Section/pizzT", r"_([A-G]#?\d)_(v\d)_RR1", "v1", "v2", 12),
    "vap": ("Strings/Viola Section/pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12), "spa": ("Strings/Viola Section/spic", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12),
    "vas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vns": ("Strings/Violin Section/susVib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "vno": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)", "p", "f", 0), "horn": ("Brass/F Horn/sus", r"_sus_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "tbn": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "tuba": ("Brass/Tuba/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "hns": ("Brass/F Horn/stac", r"_stac_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12), "tbs": ("Brass/Tenor Trombone/stac", r"_stac_([A-G]#?\d)_(v\d)_rr1", "v2", "v4", 12),
    "tus": ("Brass/Tuba/stac", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12)})
hc.PLUCK |= {"cbp", "czp", "vap", "spa", "hns", "tbs", "tus"}
USE = ["psb", "harp", "vln", "vla", "vc", "cb", "vcs", "cbs", "spc", "cbp", "czp", "vap", "spa", "vas", "vns", "vno", "horn", "tbn", "tuba", "hns", "tbs", "tus"]
hc.INST = {k: hc.INST[k] for k in USE}
bank = hc.Bank((sys.argv[1] if len(sys.argv) > 1 else ROOT + "/out/instruments") + "/vsco")
hc.INST["vcl"] = ("", "", "p", "f", 0); bank.notes["vcl"] = [z for z in bank.notes["vno"] if z[0] >= midi("D4")]      # the solo string of the phrase, always played from above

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
    """one note held from a to b, but never a hold: a new bow every `step` seconds, each swells; bend = semitones over the whole length"""
    m = up(n, 0); t = a
    while t < b - .08:
        d = min(step * (1 + .12 * rnd()), b - t); u, v = (t - a) / (b - a), (t + d - a) / (b - a)
        s.note(inst, m + bend * u, t, d + (.06 if t + d < b - .08 else 0), g=g, swell=(lo, 1.1), glide=bend * (v - u), hum=False, **{"att": .09, "rel": .09, **k}); t += d
def phrase(s, notes, times, last, g=.9):
    """the four falling notes, one bow each, legato; `last` = where the last one ends"""
    for k, (n, t) in enumerate(zip(notes, times)):
        d = (times[k + 1] if k + 1 < len(times) else last) - t; long = k == len(times) - 1
        s.note("vcl", n, t, d + (.07 if not long else 0), g=g, swell=(.75, 1.) if k % 2 == 0 else (1., .8), att=.07, rel=.12 if not long else min(.5, d * .5), hum=False); s.note("vcs", n, t + .01, d + (.07 if not long else 0), g=g * .45, swell=(.7, 1.), att=.09, rel=.14 if not long else min(.5, d * .5), hum=False)
def HIT(name, t, stop, db, low=("C2", "Db2", "F#2"), top=("Db4", "D4", "G4", "Ab4"), brass=1., damp=.03, fall=.45):
    s = Seg(name, t, 0, db, stop=stop, damp=damp); d = stop - t
    s.drum(hc.BD % "fff_1", t, 1.0); s.drum(hc.GIANT % "ff_1", t, .8); s.drum(hc.TIMP % (2, "v4"), t, .6)
    for n in low: s.note("vc", n, t, d, g=.9, swell=(1.4, fall), att=.004, rel=.02, loud=True, hum=False)
    for n in top: s.note("vla", n, t, d, g=.5, swell=(1.4, fall * .8), att=.004, rel=.02, loud=True, hum=False)
    for i, n in [("tus", "C2"), ("tbs", "C3"), ("tbs", "Db3"), ("tbs", "F#3"), ("hns", "C4")]: s.note(i, n, t, .6, g=.85 * brass, att=.001, rel=.05, loud=True, hum=False)
    return s
def breath(name, i):
    """10 and 35: the same low brass breath, to the note, under "They both sat." """
    a = at(i, -.12); d = 1.55; s = Seg(name, a, d, -21.5)
    for k, (inst, n) in enumerate([("tuba", "D1"), ("tbn", "D2"), ("tbn", "Ab2"), ("horn", "Eb3")]): s.note(inst, n, a + .02 * k, d - .1, g=[.6, .5, .4, .3][k], swell=(.35, 1.), att=.3, rel=.6, hum=False)
    s.end()

# 1-3: one low bowed string, close; a new bow each second, uneven; when her eyes reach the doorway a second one lies a semitone beside it
stop = E(3); s = Seg("1 low string", 0.0, 0, -19.5, stop=stop, damp=.09); t, k = 0.0, 0
while t < stop - .1:
    d = min([.95, 1.05, .9, 1.1, .85][k % 5], stop - t); n = ["D2", "D2", "Eb2", "D2", "C#2", "D2"][k % 6]
    s.note("cbs", n, t, d - .04, g=.75, swell=(1.1, .55) if k % 2 == 0 else (.5, 1.1), att=.015 if k == 0 else .06, rel=.08, loud=True, hum=False); s.note("vcs", n, t + .01, d - .04, g=.4, swell=(1.1, .5) if k % 2 == 0 else (.5, 1.1), att=.02 if k == 0 else .07, rel=.08, hum=False)
    if t >= S(2, .3): s.note("vas", up(n, 13), t, d - .04, g=.3, swell=(.4, 1.), att=.12, rel=.08, hum=False)
    t += d; k += 1
s.end()
# 4, 5: one pluck on the mattress' bump, one low pluck on the claw
t = mk("bump"); s = Seg("4 pluck", t, 1.1, -19, stop=min(t + 1.1, mk("step") - .03), damp=.2); s.note("vap", "Eb4", t, 1., g=.6, att=.001, rel=.3, hum=False); s.note("czp", "D3", t, 1., g=.8, att=.001, rel=.3, hum=False); s.end()
t = mk("step"); s = Seg("5 low pluck", t, 0, -17.5, stop=S(6), damp=.15); s.note("cbp", "D2", t, 1., g=1., att=.001, rel=.3, loud=True, hum=False); s.note("czp", "Ab2", t, .9, g=.5, att=.001, rel=.3, hum=False); s.end()
# 6: a thin high viola line that stops at the lick
b = licks(6)[0]; s = Seg("6 thin high line", S(6, .05), 0, -26.5, stop=b, damp=.012); bows(s, "vas", "Bb5", S(6, .05), b, step=.8, g=.5, bend=1.2, rel=.04); s.end()
# 7-8: the pulse, 72 a minute; 31 the same; 32 slower, a pluck on each sniff
def pulse(name, a, stop, bpm, db, notes, damp=.06):
    s = Seg(name, a, 0, db, stop=stop, damp=damp); q = 60 / bpm; t, k = a, 0
    while t < stop - .12:
        s.note("cbp", notes[k % len(notes)], t, q * .95, g=1., att=.001, rel=.2, loud=True, hum=False); s.note("cbp", notes[k % len(notes)], t + .19, q * .6, g=.35, att=.002, rel=.2, hum=False); t += q; k += 1
    return s
pulse("7 pulse", S(7, .05), S(9, -.02), 72, -20, ["D2", "D2", "Eb2", "D2"]).end()
# 9: nothing.  10: THUMP alone, then the brass breath
breath("10 brass breath", "L06")
# 11: low strings rise in steps, to the hit as the face comes into the light
a, hit = S(11, .05), mk("faceHit"); N = 6; st = (hit - a) / N; L = ["D2", "Eb2", "F2", "F#2", "Ab2", "A2"]
s = Seg("11 steps up", a, 0, -19.5, stop=hit, damp=.01)
for k in range(N):
    t = a + k * st; g = .45 + .09 * k; s.note("cbs", up(L[k], -12) if k < 3 else L[k], t, st * .9, g=g, swell=(1., .6), att=.02, rel=.05, loud=k > 1, hum=False); s.note("vcs", L[k], t, st * .9, g=g, swell=(1., .6), att=.02, rel=.05, loud=k > 1, hum=False)
    if k > 2: s.note("vas", up(L[k], 13), t, st * .9, g=g * .6, swell=(.8, .8), att=.03, rel=.05, hum=False)
s.end(); HIT("11 HIT", hit, S(12), -15, damp=.12, fall=.3).end()
# 12: everything, cut dead when the lamp stops rolling
def fight(name, a, stop, db, q=.165, base="D2", brass=True, damp=.01, acc=()):
    s = Seg(name, a, 0, db, stop=stop, damp=damp); t, k = a, 0; RUN = [0, 1, 0, 3, 1, 4, 3, 6]
    while t < stop - .05:
        u = (t - a) / (stop - a); n = up(base, RUN[k % 8] + int(3 * u)); big = k % 3 == 0
        s.drum((hc.BD % "fff_1") if big else (hc.GIANT % ("ff_1" if k % 3 == 1 else "f_1")), t, 1. if big else .55, dur=.9); s.note("spc", n, t, .3, g=1., att=.001, loud=True, hum=False); s.note("spa", up(n, 13), t, .25, g=.6, att=.001, loud=True, hum=False)
        if big and brass:
            for i, m in [("tbs", n), ("tbs", up(n, 6)), ("tus", up(n, -12)), ("hns", up(n, 13))]: s.note(i, m, t, .3, g=.65, att=.001, loud=True, hum=False)
        t += q; k += 1
    for t in acc:
        if a <= t < stop - .05: s.drum(hc.TIMP % (3, "v4"), t, .9, dur=1.); [s.note("tbs", m, t, .4, g=.8, att=.001, loud=True, hum=False) for m in ("D3", "Ab3", "Eb4")]
    for j, n in enumerate(["C4", "Db4", "G4"]): s.note("vla", n, a, stop - a, g=.4, swell=(.35, 1.3), glide=5, att=.02, rel=.008, loud=True, hum=False)
    s.end()
fight("12 fight", S(12), mk("lampStop"), -17, acc=M["fight"] if isinstance(M["fight"], list) else [M["fight"]])
# 13: nothing but one string harmonic, after her line's first words are over the panting
a = VE("L08", .05); a = min(a, E(13, -.7)); s = Seg("13 one harmonic", a, 0, -30, stop=E(13, .02), damp=.1); bows(s, "vno", "A6", a, E(13, .02), step=1.2, g=.4, lo=.6, att=.15, rel=.1); s.end()
# 14: two soft plucks, one for each head
t = mk("tilt"); s = Seg("14 two plucks", t, 1.6, -23)
for j, n in enumerate(["D4", "Eb4"]): s.note("harp", n, t + .24 * j, 1.2, g=.6, att=.001, rel=.5, hum=False); s.note("vap", n, t + .24 * j, .8, g=.35, att=.001, rel=.3, hum=False)
s.end()
# 15B-16: GOOD BOY, warm; the fourth note falls on the lick; the attack breaks it off
a, z, stop = SH[15]["framings"][1][1] + .05, licks(16)[0], mk("jump"); q = (z - a) / 3
s = Seg("15 the phrase, warm", a, 0, -19.5, stop=stop, damp=.012); T4 = [a + q * k for k in range(4)]; phrase(s, ["A3", "F#3", "E3", "D3"], T4, stop)
for k, ch in enumerate([["D2", "A2", "D3", "F#3"], ["B1", "F#2", "D3"], ["A1", "E2", "C#3"], ["D2", "A2", "D3", "F#3", "A3"]]):
    d = (T4[k + 1] if k < 3 else stop) - T4[k]
    for n in ch: s.note("vcs" if midi(n) < 52 else "vas", n, T4[k], d + .1, g=.24, swell=(.6, 1.), att=.18, rel=.16 if k < 3 else .01)
    for j, n in enumerate(ch[1:4]): s.note("harp", up(n, 12), T4[k] + j * q / 3, 1., g=.26, att=.002, rel=.4)
s.end()
fight("16 it jumps", mk("jump"), LN["L11"]["words"][0][1] - .01, -16.5, q=.15, base="E2", acc=[mk("jump")])
# 17: nothing.  18: one falling viola note
def falling(name, a, b, n, by, db): s = Seg(name, a, b - a, db); s.note("vas", n, a, b - a, g=.6, swell=(1., .25), glide=by, att=.12, rel=.5, hum=False); s.note("vno", n, a, b - a, g=.35, swell=(1., .25), glide=by, att=.14, rel=.5, hum=False); s.end()
falling("18 falling viola", mk("teethGo", 0, .1), E(18), "F4", -3, -24)
# 19: a single string climbs with it, stops as she turns round
a, stop = mk("hindUp"), mk("turnRound"); s = Seg("19 one string climbs", a, 0, -21, stop=stop, damp=.012); s.note("vno", "D4", a, stop - a, g=.6, swell=(.3, 1.2), glide=14, att=.05, rel=.008, loud=True, hum=False); s.note("vla", "D4", a, stop - a, g=.25, swell=(.1, 1.1), glide=14, att=.1, rel=.008, loud=True, hum=False); s.end()
# 20: low cello, lonely
a, b = S(20, .05), E(20, -.05); s = Seg("20 lonely cello", a, 0, -23, stop=E(20), damp=.15); L = [("D3", 1.1), ("C3", .8), ("A2", 1.3)]; T = sum(d for _, d in L); t = a
for k, (n, d) in enumerate(L): d *= (b - a) / T; s.note("vcl", n, t, d + .06, g=.7, swell=(.6, 1.) if k != 2 else (1., .5), att=.09, rel=.15, hum=False); s.note("vcs", up(n, 0), t, d + .06, g=.35, swell=(.6, 1.), att=.1, rel=.15, hum=False); t += d
s.end()
# 21: the phrase again, over one warm chord that thins out while the colour leaves the picture (40)
z, soft, stop = licks(21)[-1], M["lickSoft"], mk("smileStops"); a = S(21, .08); q = (z - a) / 3; T4 = [a + q * k for k in range(4)]; CH = ["D2", "A2", "F#3", "A3"]
s = Seg("21 the phrase, one chord", a, 0, -20.5, stop=S(40, 1.0), damp=.5); phrase(s, ["A3", "F#3", "E3", "D3"], T4, z + 1.1, g=.85)
for n in ["D2", "A2"]: s.note("vcs", n, a, z - a + .1, g=.22, swell=(.3, 1.), att=.3, rel=.15)
for n in CH: s.note("vcs" if midi(n) < 52 else "vas", n, z, S(40, 1.0) - z, g=.3, swell=(.8, .3), att=.12, rel=.4, hum=False)
s.end()
# 40-42 THE OLD LEGEND: the same four notes, slowly, on a harp, like a tune somebody has told for a long time; a bow under it. When the eyes open under the bed (41) a low string lies a semitone beside it; in 42 the tune ends warm, on the lick
a, b = S(40, .5), E(42); s = Seg("40 the old tune, harp", a, 0, -22.5, stop=b, damp=.25); q = (b - a) / 12
for k in range(12):
    t = a + q * k; bar = k // 4; n = ["A4", "F#4", "E4", "D4"][k % 4] if bar != 1 else ["A4", "F4", "E4", "C#4"][k % 4]; s.note("harp", n, t, 1.6, g=.6, att=.001, rel=.6, hum=False)
    if k % 2 == 0: s.note("harp", ["D3", "A2", "D3", "Bb2", "D3", "A2"][k // 2], t, 1.8, g=.4, att=.001, rel=.7, hum=False)
bows(s, "vcs", "D3", a, mk("eyes41"), step=1.3, g=.2); bows(s, "cbs", "Eb2", mk("eyes41"), E(41, .1), step=.7, g=.55, lo=.3); bows(s, "vcs", "D3", S(42), b, step=1.2, g=.22); bows(s, "vas", "F#3", S(42), b, step=1.2, g=.2); s.end()
# 43: nothing in the morning but one harmonic; one low pluck when we see that he does not move
a = S(43, .1); s = Seg("43 one harmonic", a, 0, -30, stop=E(43), damp=.3); bows(s, "vno", "A5", a, E(43), step=1.3, g=.4, lo=.5, att=.2, rel=.2); s.end()
t = mk("dead43"); s = Seg("43 low pluck", t, 0, -19, stop=t + 1.8, damp=.6); s.note("cbp", "D2", t, 1.6, g=1., att=.001, rel=.4, loud=True, hum=False); s.note("czp", "Eb2", t, 1.4, g=.6, att=.001, rel=.4, hum=False); s.end()
# 44: a low string creeps along with the lamp; one step up with every word on the wall
W4 = M["write44"]; a = S(44, .05); s = Seg("44 along the wall", a, 0, -19.5, stop=E(44, .05), damp=.15); bows(s, "cbs", "D2", a, W4[0], step=.7, g=.5, lo=.3); bows(s, "vcs", "Eb2", a, W4[0], step=.7, g=.3, lo=.2); ts = W4 + [E(44, .05)]
for k, n in enumerate(["Eb2", "F2", "F#2", "Ab2"]):
    s.note("cbs", n, ts[k], ts[k + 1] - ts[k] + .03, g=.55 + .1 * k, swell=(1.1, .6), att=.02, rel=.06, loud=True, hum=False); s.note("vcs", n, ts[k], ts[k + 1] - ts[k] + .03, g=.4 + .1 * k, swell=(1.1, .6), att=.02, rel=.06, hum=False); s.note("vas", up(n, 13), ts[k], ts[k + 1] - ts[k] + .03, g=.2 + .1 * k, swell=(.7, 1.), att=.05, rel=.06, hum=False)
s.end()
# 45: the pulse of 7, slower.  46: it rises behind the men: strings climb, the hit on "man", cut dead when we are back with her
pulse("45 pulse", S(45, .05), mk("stay46"), 60, -20, ["D2", "Eb2"]).end()
a, hit, stop = mk("stay46"), mk("stay46", 1), S(22); s = Seg("46 it rises", a, 0, -18, stop=hit, damp=.01)
for j, (i, n) in enumerate([("cbs", "D2"), ("vc", "D2"), ("vc", "Eb2"), ("vla", "D3"), ("vla", "Eb3")]): s.note(i, n, a, hit - a, g=.55, swell=(.15, 1.4), glide=6, att=.06, rel=.008, loud=True, hum=False)
s.end(); HIT("46 HIT", hit, stop, -15.5, low=("D2", "Eb2", "Ab2"), top=("A3", "Bb3", "Eb4"), damp=.012, fall=.35).end()
# 22: back in her room: the warm chord again, short under each smaller lick, a quarter tone lower every time, and stops when her smile does
a, stop = soft[0], mk("smileStops"); s = Seg("22 the chord sinks", a, 0, -21, stop=stop, damp=.012); ts = soft + [stop]
for k in range(len(ts) - 1):
    d = ts[k + 1] - ts[k]
    for n in CH: i = "vcs" if midi(n) < 52 else "vas"; m = up(n, -.5 * k); s.note(i, m, ts[k], min(d, .22) + .03, g=.5, swell=(.9, 1.), glide=-.5, att=.03, rel=.03, hum=False); s.note(i, m - .5, ts[k] + min(d, .22), max(0, d - .22) + .05, g=.5, swell=(1., .7), att=.03, rel=.05 if k < len(ts) - 2 else .01, hum=False)
s.end()
# 23, 24: nothing at all.  25: the hit; deep strings and brass that die slowly
hit = mk("riseHit"); stop = E(47, .1); s = HIT("25 HIT", hit, stop, -15.5, low=("D2", "Eb2", "Ab2"), top=("A3", "Bb3", "Eb4"), damp=.8, fall=.07)
for i, n in [("tuba", "D1"), ("tbn", "D2"), ("tbn", "Ab2"), ("horn", "Eb3")]: s.note(i, n, hit, 2.6, g=.8, swell=(1.3, .08), att=.01, rel=.6, loud=True, hum=False)
bows(s, "cbs", "D2", mk("shadow47"), E(47), step=.8, g=.35, lo=.3); bows(s, "vcs", "Eb2", mk("shadow47"), E(47), step=.8, g=.3, lo=.3)      # 47: what its shadow is
s.end()
# 26: nothing under her voice; behind it a cold cluster that grows into 27, and climbs a step with every lick
a = VE("L17", .12); B = M["become"]; stop = S(28); CL = [("vcs", "D3"), ("vas", "Eb4"), ("vas", "E4"), ("vns", "Bb4")]
s = Seg("26 cold cluster", a, 0, -19.5, stop=stop, damp=.012); ts = [a] + B + [stop]
for k in range(len(ts) - 1):
    t, d = ts[k], ts[k + 1] - ts[k]; h = max(1, round(d / .7))
    for j in range(h):
        for i, n in CL: s.note(i, up(n, [0, 1, 3, 6][min(k, 3)]), t + j * d / h, d / h + (.06 if j < h - 1 else 0), g=.22 + .1 * k, swell=(.15 if k == 0 and j == 0 else .7, 1.1), glide=.0 if j < h - 1 else .4, att=.3 if k == 0 and j == 0 else .06, rel=.06, loud=k > 1, hum=False)
    if k: s.note("cbp", up("D2", [0, 1, 3, 6][min(k, 3)]), t, 1., g=.8, att=.001, rel=.3, loud=True, hum=False)
s.end()
# 28: a drum and brass on every bang, tremolo between them.  29: everything runs up and stops dead at the click
a, stop = S(28), S(29); s = Seg("28 bangs", a, 0, -17, stop=stop + .02, damp=.02)
for k, t in enumerate(M["bang"]):
    s.drum(hc.BD % "fff_1", t, 1., dur=1.2); s.drum(hc.GIANT % "ff_1", t, .9, dur=1.2); s.drum(hc.TIMP % (2, "v4"), t, .6, dur=.8)
    for i, n in [("tus", "D2"), ("tbs", "D3"), ("tbs", "Ab3"), ("hns", "Eb4"), ("spc", "D2")]: s.note(i, up(n, k), t, .4, g=.8, att=.001, loud=True, hum=False)
for j, (i, n) in enumerate([("vc", "D3"), ("vc", "Eb3"), ("vla", "A3"), ("vla", "Bb3")]): s.note(i, n, a, stop - a + .02, g=.45, swell=(.3, 1.2), glide=3, att=.05, rel=.02, loud=True, hum=False)
s.end()
a, stop = S(29), mk("keyTurn"); s = Seg("29 all runs up", a, 0, -16.5, stop=stop, damp=.008); t, k = a, 0
while t < stop - .03:
    u = (t - a) / (stop - a); n = up("D2", int(20 * u)); s.note("spc", n, t, .25, g=.9, att=.001, loud=True, hum=False); s.note("spa", up(n, 13), t, .2, g=.8, att=.001, loud=True, hum=False); s.drum(hc.GIANT % "f_1", t, .3 + .5 * u, dur=.6)
    if k % 2 == 0: s.note("tbs", up(n, 6), t, .25, g=.4 + .3 * u, att=.001, loud=True, hum=False)
    t += .15 - .06 * u; k += 1
for i, n in [("vc", "D3"), ("vla", "Ab3"), ("vla", "D4"), ("vln", "Eb4"), ("vln", "A4")]: s.note(i, n, a, stop - a, g=.5, swell=(.2, 1.5), glide=13, att=.05, rel=.006, loud=True, hum=False)
s.end()
# 30: the hit as the door flies open, then strings that tear under the two screams
t, stop = mk("doorOpen"), S(31); HIT("30 HIT", t, t + .75, -15, damp=.2).end()
a = t + .3; s = Seg("30 tearing strings", a, 0, -18, stop=stop, damp=.03)
for j, (i, n, gl) in enumerate([("vla", "D4", 4), ("vla", "Eb4", -3), ("vln", "Ab4", 5), ("vln", "A4", -4), ("vc", "D3", -5), ("vc", "Eb3", 3)]): s.note(i, n, a, stop - a, g=.5, swell=(.6, 1.), glide=gl, att=.06, rel=.02, loud=True, hum=False)
for k in range(5): s.drum(hc.GIANT % "f_1", a + .25 + k * (stop - a - .25) / 5, .5, dur=.8)
s.end()
pulse("31 pulse", S(31, .05), S(32), 72, -19.5, ["D2", "D2", "Eb2", "D2"]).end()
s = pulse("32 slower pulse", S(32, .1), S(33, -.05), 52, -20.5, ["D2", "C#2"], damp=.12)
for k, n in (("sniffL", "D4"), ("sniffR", "Eb4")): s.note("vap", n, mk(k), .8, g=.8, att=.001, rel=.3, hum=False); s.note("harp", n, mk(k), 1.1, g=.7, att=.001, rel=.4, hum=False)
s.end()
# 33, 34: nothing.  35: THUMP, then the same breath as in 10
breath("35 brass breath", "L22")
# 36: low strings climb with the growl, stop dead
a, stop = S(36, .05), S(37); s = Seg("36 low climb", a, 0, -17, stop=stop, damp=.01)
for j, (i, n) in enumerate([("cb", "D2"), ("vc", "D2"), ("vc", "Eb2"), ("vc", "A2"), ("vla", "Eb3")]): s.note(i, n, a, stop - a, g=.6, swell=(.15, 1.4), glide=7, att=.12, rel=.008, loud=True, hum=False)
N = 6
for k in range(N): t = a + (stop - a) * (1 - (1 - k / N) ** 1.2); s.drum(hc.GIANT % "f_1", t, .3 + .1 * k, dur=.9); s.note("tbn", up("D2", k), t, .3, g=.2 + .08 * k, swell=(1., .4), att=.02, rel=.08, hum=False)
s.end()
# 37: nothing.  38: the falling viola note of 18, longer; then the phrase in minor, and its last note never comes
falling("38 falling viola", mk("growlStop", 0, .12), S(38, 1.75), "F4", -3, -23.5)
a = mk("walk38"); q = (E(38) - a) / 2.7; T3 = [a + q * k for k in range(3)]; s = Seg("38 the phrase, no last note", a, 0, -20, stop=E(38, .25), damp=.3); phrase(s, ["A3", "F3", "E3"], T3, E(38, .2)); s.end()
# 39: one single harmonic until the door falls shut
a, stop = S(39, .35), mk("doorFall"); s = Seg("39 one harmonic", a, 0, -29, stop=stop, damp=.02); bows(s, "vno", "A6", a, stop, step=1.1, g=.4, lo=.6, att=.25, rel=.06); s.end()

OUT = OUT[:int(END * SR)]; g = min(1.0, .89 / np.abs(OUT).max()); tmp = f"{ROOT}/out/legend-lh/score.wav"; wavfile.write(tmp, SR, (OUT * g).astype(np.float32))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "5", f"{HERE}/score.ogg"], check=True)
json.dump({"scale": round(float(g), 4), "segments": [[n, round(a, 3), round(b, 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in ROWS: print(f"{r[0]:28s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]} dB")
print("scale", g)
