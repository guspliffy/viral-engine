#!/usr/bin/env python3
# We don't have a clown: THE SCORE. Recorded instruments only (VSCO 2 CE + VCSL, both CC0, and one real music box tine from the shelf), no synth, no hum: every
# held note has a new bow, every passage ends where the picture tells it to. One tune, the LULLABY (own notes, F major, 3/4): one note (8), two bars broken off (9), a
# march of its first bar (19-21), one bar (29), and at the end the whole tune, warm, which comes home on F as her eyes close (33) and is cut dead by the black.
#   python3 storyboards/series/legend/clown/sound/score.py [out/instruments]       (folder with vsco/ and vcsl/, how to clone: tools/sound/horror-cues.py)
# -> sound/score.ogg (music), sound/phone.ogg (ringtone, hang-up, goodbye tune; the mix puts them through a phone), sound/score.json (scale, segments, MOMENTS).
# Every position comes from timing.json. MOMENTS = the few times that are not in timing.json (steps, slip, pull ...): typed here once, relative to shot, framing or word; the mix reads them.
import importlib.util, json, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END, BLACK = TJ["end"], TJ["black"]; Q = TJ["squeaks"]
S = lambda n, s=0.0: SH[n]["t0"] + s
E = lambda n, s=0.0: SH[n]["t1"] + s
D = lambda n: SH[n]["t1"] - SH[n]["t0"]
def FR(n, k, s=0.0): return next(f[1] for f in SH[n]["framings"] if f[0] == k) + s
def W(i, word, s=0.0): return next(w[1] for w in TJ["lines"][i]["words"] if w[0].lower().startswith(word.lower())) + s
def VE(i, s=0.0): return TJ["lines"][i]["voEnd"] + s

# ---- MOMENTS the mix shares. The times of the scene files (legend-cl-scene-a.mjs, -b.mjs), relative to shot, framing, word or squeak
q0, d17 = Q["7"][0], D(17)
M = dict(
    turn1=S(1, .15), glove=[S(2, .25), S(2, .95), S(2, 1.45)], turn3=[S(3, .1), S(3, .5)], click=FR(4, "OFF"), light=FR(4, "B"),
    step6=[S(6) + D(6) * (i + .8) / 3.92 for i in range(4)], step7=[S(7) + (q0 - .02 - S(7)) * (i + .8) / 2 for i in range(2)], door7=FR(7, "B", .6),   # upF: n = 4 s/d * .98, the weight arrives at .8
    shove10=[W("L10", "Move"), W("L10", "can't", .05), W("L10", "door")], arm10=E(10, -.62), lamp11=S(11, .8), tug12=FR(12, "B", .2),
    throw13=FR(13, "B"), land13=FR(13, "B", .55), suck15=[S(15, .2 + 1.1 * i) for i in range(3)], pull16=S(16, .2), step17=[S(17, v) for v in (.5, 1.5, 2.9) if v < d17],
    slip18=W("L18", "walk", .13), rail18=FR(18, "B"), shutter19=W("L19", "phone"), step20=[S(20, .44 + .55 * k) for k in range(4) if .44 + .55 * k < D(20)], call21=W("L20", "called"),
    press23=S(23, .15), dead23=S(23, .35), slide24=S(24, .45), jerk24=[S(24, v) for v in (.85, 1.03, 1.2)], bye24=FR(24, "B", .36), chain25=E(25, -.4), step26=[S(26, .143 + .2857 * k) for k in range(6)],
    needle27=W("L22", "what", .05), door28=FR(28, "B", 1.12), tear29=E(29, -.9), hand31=W("L26", "eyes"), shut33=W("L28", "second", .12))

hc.INST.update({
    "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12), "czp": ("Strings/Cello Section/pizzT", r"_([A-G]#?\d)_(v\d)_RR1", "v1", "v2", 12),
    "vap": ("Strings/Viola Section/pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12), "vnp": ("Strings/Violin Section/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12),
    "spa": ("Strings/Viola Section/spic", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12), "vas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "vns": ("Strings/Violin Section/susVib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vno": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)", "p", "f", 0),
    "horn": ("Brass/F Horn/sus", r"_sus_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "tbn": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "tuba": ("Brass/Tuba/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "hns": ("Brass/F Horn/stac", r"_stac_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12),
    "tbs": ("Brass/Tenor Trombone/stac", r"_stac_([A-G]#?\d)_(v\d)_rr1", "v2", "v4", 12), "tus": ("Brass/Tuba/stac", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12),
    "trp": ("Brass/Trumpet/sus", r"_sus_([A-G]#?\d)_(v\d)", "v1", "v3", 12), "mar": ("Percussion/Marimba", r"Outrigger_([A-G]#?\d)_()", "", "", 12),
    "glk": (hc.V2 + "Idiophones/Struck Idiophones/Glockenspiel", r"glock_(?:medium|loud)_([A-G]#?\d)_()", "", "", 12)})
hc.PLUCK |= {"cbp", "czp", "vap", "vnp", "spa", "hns", "tbs", "tus", "mar", "glk", "box"}
USE = ["psb", "harp", "vln", "vla", "vc", "cb", "vcs", "cbs", "spc", "cbp", "czp", "vap", "vnp", "spa", "vas", "vns", "vno", "horn", "tbn", "tuba", "hns", "tbs", "tus", "trp", "mar", "glk"]
hc.INST = {k: hc.INST[k] for k in USE}
bank = hc.Bank((sys.argv[1] if len(sys.argv) > 1 else ROOT + "/out/instruments") + "/vsco")
# the music box: one real tine (670 Hz) from the shelf, played at every pitch
hc.INST["box"] = ("", "", "", "", 0); bank.notes["box"] = [(76.28, "", "box")]
b = subprocess.run(["ffmpeg", "-v", "error", "-i", ROOT + "/assets/sfx/real/music-box-notes/music-box-notes-01.ogg", "-af", "highpass=f=400", "-ac", "1", "-ar", "44100", "-f", "f32le", "-"], capture_output=True, check=True).stdout
x = np.frombuffer(b, np.float32).astype(float); x = x[int(np.argmax(np.abs(x) > .1 * np.abs(x).max())):]; bank.mem["box"] = (SR, np.stack([x, x], 1) / np.abs(x).max() * .6)
SN = "VSCO 1 Percussion/drums/snare/drum1/snare1_%s.wav"; CLAVE, LOG = "Percussion/Claves1_Hit_v%d_rr1_Sum.wav", "Percussion/LogDrumLo_MedM_v%d_rr1_Sum.wav"

seed = [41]
def rnd():
    seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
STEMS = {"score": np.zeros(int((END + 4) * SR)), "phone": np.zeros(int((END + 4) * SR))}
ROWS = []
class Seg:
    """one passage: t0 on the board; stop = everything damped there (dead); db = level of its loudest 400 ms"""
    def __init__(s, name, t0, length, db, stop=None, damp=.05, stem="score"):
        s.name, s.t0, s.db, s.stop, s.damp, s.stem = name, t0, db, stop, damp, stem; s.c = hc.Cue(bank, (stop - t0) if stop else length)
    def note(s, inst, n, t, dur, g=.5, hum=True, **k):
        u = max(0, t - s.t0 + (.012 * rnd() if hum else 0))
        if u < s.c.sec - .02 and dur > .02: s.c.note(inst, n, u, dur, g=g * (1 + .1 * rnd() if hum else 1), **k)
    def drum(s, p, t, g=.8, **k):
        if t - s.t0 < s.c.sec - .02: s.c.drum(p, max(0, t - s.t0), g, **k)
    def end(s):
        x = s.c.done(bool(s.stop)).mean(1)
        if s.stop:
            x = x[:int((s.stop - s.t0) * SR)]; k = min(len(x), int(s.damp * SR)); x[-k:] *= np.linspace(1, 0, k) ** 2
        w = int(.4 * SR); e = np.convolve(x * x, np.ones(w) / w, "same"); x = x * 10 ** (s.db / 20) / (np.sqrt(e.max()) + 1e-12)
        o = STEMS[s.stem]; i = int(s.t0 * SR); n = min(len(x), len(o) - i); o[i:i + n] += x[:n]; ROWS.append((s.name, s.t0, s.stop or s.t0 + len(x) / SR, s.db))
up = lambda n, k: (midi(n) if isinstance(n, str) else n) + k
def bows(s, inst, n, a, b, step=.8, g=.4, lo=.45, bend=0., **k):
    """one note held from a to b, but never a hold: a new bow every `step` seconds, each swells; bend = semitones over the whole length"""
    m = up(n, 0); t = a
    while t < b - .08:
        d = min(step * (1 + .12 * rnd()), b - t); u, v = (t - a) / (b - a), (t + d - a) / (b - a)
        s.note(inst, m + bend * u, t, d + (.06 if t + d < b - .08 else 0), g=g, swell=(lo, 1.1), glide=bend * (v - u), hum=False, **{"att": .09, "rel": .09, **k}); t += d

# ---- THE LULLABY: 4 bars of 3 (note, beats) and what lies under each bar
TUNE = [("A5", 1.5), ("F5", .5), ("C5", 1),   ("D5", 1.5), ("F5", .5), ("G5", 1),   ("Bb5", 1.5), ("A5", .5), ("E5", 1),   ("F5", 3)]
BARS = [("F2", ["C4", "F4", "A4"]), ("Bb1", ["D4", "F4", "Bb4"]), ("C2", ["E4", "G4", "Bb4"]), ("F2", ["C4", "F4", "A4"])]
def tune(s, inst, t, q, beats=12, g=.6, shift=0, ring=1.2, **k):
    b = 0
    for n, ln in TUNE:
        if b >= beats: break
        s.note(inst, up(n, shift), t + b * q, ln * q + ring, g=g, **{"att": .002, "rel": .4, **k}); b += ln

# 1: low short bows from the first frame, uneasy, uneven; a cluster grows into his step and is gone with it
q1 = Q["1"][0]; stop = S(2)
s = Seg("1 low bows", 0.0, 0, -17.5, stop=stop, damp=.12)
for t, n, g in [(0.0, "F1", .9), (.27, "F1", .5), (.62, "Gb1", .85), (.88, "F1", .5), (1.17, "E1", .9), (q1 + .22, "F1", 1.0), (q1 + .55, "Gb1", .6), (q1 + .93, "F1", .8)]:
    s.note("spc", up(n, 12), t, .42, g=g, att=.002, hum=False, loud=True); s.note("cbs", n, t, .2, g=g * .8, swell=(1.2, .3), att=.012, rel=.08, loud=True, hum=False)
s.end()
s = Seg("1 cluster to his step", S(1, .7), 0, -21, stop=q1 + .02, damp=.03)
for j, n in enumerate(["C4", "Db4", "D4"]): s.note("vla", n, S(1, .7) + .1 * j, q1 + .02 - S(1, .7) - .1 * j, g=.5, swell=(.05, 1.3), glide=1, att=.15, rel=.02, loud=True)
s.end()
# 2: one viola, a semitone up while the glove comes down; it stays on the wrong note until the cut
a, b1 = S(2), M["glove"][1] + .25
s = Seg("2 one viola", a, 0, -22.5, stop=S(3), damp=.06)
s.note("vas", "E4", a, M["glove"][0] + .1 - a, g=.5, swell=(.7, .9), att=.06, rel=.05); s.note("vas", "E4", M["glove"][0] + .1, b1 - M["glove"][0] - .1, g=.55, swell=(.7, 1.1), glide=1, att=.05, rel=.05)
bows(s, "vas", "F4", b1, S(3), step=.75, g=.55); s.end()
# 3: nothing.  4: nothing, two squeaks, light: one HIT, dead
hit = M["light"]
def HIT(name, t, stop, db, top=("Db4", "D4", "G4", "Ab4")):
    s = Seg(name, t, 0, db, stop=stop, damp=.03)
    s.drum(hc.BD % "fff_1", t, 1.0); s.drum(hc.GIANT % "ff_1", t, .8); s.drum(hc.TIMP % (2, "v4"), t, .6)
    for n in ["C2", "Db2", "F#2"]: s.note("vc", n, t, stop - t, g=.9, swell=(1.4, .5), att=.004, rel=.02, loud=True, hum=False)
    for n in top: s.note("vla", n, t, stop - t, g=.55, swell=(1.4, .4), att=.004, rel=.02, loud=True, hum=False)
    for i, n in [("tus", "C2"), ("tbs", "C3"), ("tbs", "Db3"), ("tbs", "F#3"), ("hns", "C4"), ("hns", "Db4")]: s.note(i, n, t, .5, g=.85, att=.001, rel=.03, loud=True, hum=False)
    s.end()
HIT("4 HIT", hit, hit + .5, -13.5)
# 5: low brass, slow steps, under the phone voice; gone when the phone goes dead
a, b1 = S(5, .15), VE("L05", .02); L = ["F2", "E2", "Gb2", "F2", "Eb2", "E2"]; st = (b1 - a) / 5
s = Seg("5 low brass steps", a, 0, -20.5, stop=b1, damp=.05)
for i in range(5):
    g = .5 + .1 * i; t = a + i * st
    s.note("tuba", up(L[i], -12), t, st * .8, g=g, swell=(.5, 1), att=.07, rel=.12, loud=i > 2); s.note("tbn", L[i], t + .01, st * .8, g=g * .8, swell=(.5, 1), att=.08, rel=.12, loud=i > 2)
    if i > 2: s.note("horn", up(L[i], 13), t + .02, st * .8, g=g * .5, swell=(.4, 1), att=.08, rel=.12)
s.end()
# 6-7A: a cello plucks each step she takes; between them only breath
last = Q["7"][0]
s = Seg("6 a pluck per step", S(6), 0, -19, stop=last, damp=.03)
for i, (t, n) in enumerate(zip(M["step6"] + M["step7"], ["F2", "Gb2", "F2", "Ab2", "G2", "A2"])):
    s.note("czp", n, t, 1.1, g=.8, att=.002, rel=.3, loud=i > 3, hum=False); s.note("cbp", up(n, -12), t, 1.0, g=.7, att=.002, rel=.3, hum=False)
s.end()
s = Seg("6 one thin high line", W("L06", "never"), 0, -28.5, stop=last, damp=.02); bows(s, "vns", "C6", W("L06", "never"), last, step=.85, g=.4, bend=1.); s.end()
# 7B: drums and strings on every squeak, always closer, up to the door; cut dead
run = [t for t in Q["7"] if t >= FR(7, "B")]; a = FR(7, "B"); stop = S(8)
s = Seg("7 run", a, 0, -15.5, stop=stop, damp=.012)
P = ["F2", "Gb2", "Ab2", "A2", "B2", "C3", "D3", "Eb3", "E3", "F3"]
beats = [a, (a + run[0]) / 2] + run + [run[-1] + .13]; beats = [t for t in beats if t < stop - .05]
for i, t in enumerate(beats):
    n = P[min(i, 9)]; u = i / len(beats)
    s.drum((hc.BD % "fff_1") if i % 2 == 0 else (hc.GIANT % "f_1"), t, .55 + .45 * u, dur=1.0); s.note("spc", n, t, .3, g=.9 + .3 * u, att=.002, loud=True, hum=False); s.note("spa", up(n, 13), t, .25, g=.5 + .4 * u, att=.002, loud=True, hum=False)
    s.note("tbs", n, t, .3, g=.35 + .4 * u, att=.001, loud=True, hum=False)
for j, (i, n) in enumerate([("vla", "C4"), ("vla", "Db4"), ("vln", "G4"), ("vln", "Ab4")]): s.note(i, n, a + .15 * j, stop - a - .15 * j, g=.5, swell=(.08, 1.3), glide=10, att=.15, rel=.01, loud=True, hum=False)
s.end()
# 8: the last squeak, then one note of a music box
s = Seg("8 one note", Q["8"][0] + .42, 1.7, -22); s.note("box", "A5", s.t0, 1.7, g=.8, att=.001, rel=.4, hum=False); s.end()
# 9: two bars, broken off in the middle of the word
stop = W("L09", "asleep", .02); a = S(9, .12); q9 = (stop - a) / 5.6
s = Seg("9 two bars, broken off", a, 0, -21.5, stop=stop, damp=.02); tune(s, "box", a, q9, beats=6, g=.8); s.note("cbs", "F1", FR(9, "B"), FR(9, "C") - FR(9, "B"), g=.35, swell=(.3, 1), att=.25, rel=.15); s.note("vcs", "Gb2", FR(9, "B", .1), FR(9, "C") - FR(9, "B") - .1, g=.3, swell=(.2, 1), att=.25, rel=.15); s.end()
# 10: two glides, one a squeak, each stops hard with his foot; then the arm comes and the cut takes it
z = Q["10"]; stop = S(11)
s = Seg("10 two glides", S(10), 0, -17.5, stop=stop, damp=.012)
for k, (t0, t1, base) in enumerate([(S(10), z[0], 0), (z[1] - .8, z[1], 4)]):
    for j, (i, n) in enumerate([("vc", "C3"), ("vc", "Db3"), ("vla", "F#3"), ("vla", "G3")]): s.note(i, up(n, base), t0, t1 - t0, g=.5 + .2 * k, swell=(.1, 1.2), glide=4, att=.08, rel=.02, loud=True, hum=False)
    s.drum(hc.GIANT % ("f_1" if k == 0 else "ff_1"), t1, .5 + .3 * k, dur=1.2)
bows(s, "vas", "F#4", z[0] + .05, z[1] - .8, step=.55, g=.2)
for j, (i, n) in enumerate([("vc", "C2"), ("vla", "C4"), ("vla", "Db4"), ("vln", "A4"), ("vln", "Bb4")]): s.note(i, n, z[1] + .04, stop - z[1] - .04, g=.6, swell=(.25, 1.5), glide=5, att=.03, rel=.005, loud=True, hum=False)
s.end()
# 11: the suit, from the shoes up: a wide low chord that opens, a new bow every .7 s
stop = S(12, .05); a = S(11, .1); n11 = max(3, round((stop - a) / .72)); st = (stop - a) / n11
CH = [["F1", "C2", "Ab2"], ["F1", "Db2", "Ab2", "F3"], ["E1", "C2", "G2", "E3", "B3"], ["Eb1", "Bb1", "Gb2", "Eb3", "Bb3", "D4"], ["D1", "A1", "F2", "D3", "Ab3", "Db4"]]
s = Seg("11 the chord opens", a, 0, -16.5, stop=stop, damp=.25)
for k in range(n11):
    for n in CH[min(k, 4)]:
        i = "cbs" if midi(n) < 33 else "vcs" if midi(n) < 53 else "vas"; s.note(i, n, a + k * st, st + .1, g=.5 + .06 * k, swell=(.45, 1.1), att=.12, rel=.12, loud=k > 1)
s.end()
# 12: "more": one low note, plucked and bowed
s = Seg("12 one low note", W("L12", "more"), 1.9, -16.5, stop=S(13), damp=.3); t = s.t0
s.note("cbp", "F1", t, 1.6, g=1., att=.001, rel=.4, loud=True, hum=False); s.note("czp", "F2", t, 1.4, g=.7, att=.001, rel=.4, loud=True, hum=False); s.note("cbs", "F1", t, 1.25, g=.7, swell=(1.1, .3), att=.02, rel=.35, loud=True, hum=False); s.end()
# 13, 14: nothing.  15: two heavy steps; the cluster grows with the sucked breath until she tears the blanket off
z = Q["15"]; hit = M["pull16"]
s = Seg("15 two steps", z[0], 0, -17, stop=hit, damp=.01)
for k, t in enumerate(z):
    s.drum(hc.GIANT % "ff_1", t, .7 + .25 * k, dur=1.6); s.drum(hc.BD % "ff_1", t, .6 + .3 * k, dur=1.4)
    for i, n in [("tuba", "F1"), ("tbn", "C2"), ("tbn", "Gb2")]: s.note(i, up(n, k), t, .62, g=.7 + .2 * k, swell=(1.2, .25), att=.012, rel=.2, loud=True, hum=False)
for j, (i, n) in enumerate([("vc", "E2"), ("vc", "F2"), ("vla", "C4"), ("vla", "Db4"), ("vln", "F#4"), ("vln", "G4")]):
    t = z[1] + .1 + .1 * j; s.note(i, n, t, hit - t, g=.5, swell=(.05, 1.5), glide=3, att=.2, rel=.008, loud=True, hum=False)
s.end()
HIT("16 HIT", hit, hit + .62, -13, top=("Eb4", "E4", "A4", "Bb4"))
# 17: one thin string, the bow turns, a quarter tone up
s = Seg("17 one string", S(17, .1), 0, -25, stop=S(18), damp=.08); bows(s, "vno", "A4", S(17, .1), S(18), step=.95, g=.5, lo=.35, bend=.5, att=.16, rel=.14); s.end()
# 18: the foot slips: low wood
t = M["slip18"]; s = Seg("18 wooden pluck", t, 2.0, -15.5, stop=S(19), damp=.3)
s.drum(LOG % 3, t, 1.0, dur=1.5); s.note("cbp", "Gb1", t, 1.3, g=.9, att=.001, rel=.3, loud=True, hum=False); s.note("cbp", "C2", t + .13, 1.2, g=.7, att=.001, rel=.3, loud=True, hum=False); s.end()
# 19-21: a small brave march (the lullaby's first bars in march time) on pizzicato and the rim of a drum; the beat falls on her steps in 20; it stumbles over "called"
st = M["step20"]; q = (st[-1] - st[0]) / (len(st) - 1); g0 = st[0]
while g0 - q > M["shutter19"] - .2: g0 -= q
call = M["call21"]; stop = call + q * 1.55
s = Seg("19 march", g0, 0, -18.5, stop=stop, damp=.06)
MEL = ["A4", "F4", "C4", None, "D4", "F4", "G4", None, "Bb4", "A4", "E4", None]   # one tune note a beat, and a short one after it
t, k = g0, 0
while t < call - .06:
    s.drum(SN % ("click" if k % 2 == 0 else "click3"), t, .55, dur=.3, fade=.05); s.drum(SN % "click2", t + q / 2, .28, dur=.3, fade=.05)
    if k % 4 == 3: s.drum(SN % "click4", t + q * .75, .3, dur=.3, fade=.05)
    s.note("czp", ["F2", "C2", "F2", "A2"][k % 4] if (k // 4) % 2 == 0 else ["Bb1", "D2", "C2", "E2"][k % 4], t, .6, g=.8, att=.001, rel=.15, hum=False)
    for n in (["A3", "C4"] if (k // 4) % 2 == 0 else ["Bb3", "E4"]): s.note("vap", n, t + q / 2, .3, g=.34, att=.001, rel=.1, hum=False)
    n = MEL[k % 12]
    if n: s.note("vnp", up(n, 12), t, .5, g=.6, att=.001, rel=.12, hum=False); s.note("vnp", up(n, 12), t + q * .75, .3, g=.3, att=.001, rel=.1, hum=False)
    if t >= st[0] - .02:
        for j, h in enumerate(["F5", "A5", "C6", "A5"]): s.note("harp", up(h, 0 if (k // 4) % 2 == 0 else [0, 1, -2, 1][j]), t + j * q / 4, .8, g=.4, att=.002, rel=.3)
    t += q; k += 1
for u, n, g in [(.12, "Gb2", .8), (.52, "C2", .7), (1.12, "Gb2", .5)]: s.note("czp", n, call + q * u, .6, g=g, att=.001, rel=.2, hum=False); s.note("vap", up(n, 25), call + q * u + .05, .3, g=.4, att=.001, rel=.1, hum=False)
for u, g in [(.0, .5), (.2, .4), (.31, .5), (.95, .3)]: s.drum(SN % "click3", call + q * u, g, dur=.3, fade=.05)
s.end()
# 22: EVERYTHING: a blow on every squeak, strings up two octaves, to the cut; one high shred hangs on until the thumb has pressed the call away
z = Q["22"]; a, cut, stop = S(22), S(23), M["dead23"]
s = Seg("22 full orchestra", a, 0, -13.5, stop=cut + .02, damp=.02)
RUN = [0, 1, 3, 4, 6, 7, 9, 10, 12, 13, 15, 16, 18]
for i, t in enumerate(z):
    u = i / (len(z) - 1); nx = z[i + 1] if i + 1 < len(z) else cut
    s.drum((hc.BD % "fff_1") if i % 2 == 0 else (hc.GIANT % "ff_1"), t, .7 + .3 * u, dur=.9); s.drum(hc.TIMP % (2 + i % 2, "v4"), t, .35 + .3 * u, dur=.6)
    b = midi("F2") + RUN[i % 13] % 12
    s.note("spc", b, t, .3, g=1.1, att=.001, loud=True, hum=False); s.note("spa", b + 13, t, .25, g=.8, att=.001, loud=True, hum=False)
    for n in (b, b + 6): s.note("tbs", n, t, .3, g=.5 + .3 * u, att=.001, loud=True, hum=False)
    s.note("hns", b + 13, t, .3, g=.4 + .4 * u, att=.001, loud=True, hum=False); s.note("tus", b - 12, t, .3, g=.6, att=.001, loud=True, hum=False)
    for i2, m in [("vla", "C4"), ("vln", "F#4"), ("vln", "G4")]: s.note(i2, up(m, 24 * u), t, nx - t + .04, g=.6, swell=(.9, 1.2), glide=1.8, att=.01, rel=.03, loud=True, hum=False)
for n in ("F4", "B4"): s.note("trp", n, S(22, .9), cut - S(22, .9), g=.45, swell=(.1, 1.3), glide=1, att=.1, rel=.01, loud=True, hum=False)
s.drum(hc.CYM % "hit_softmall_roll2_cresc", a, .35, dur=cut - a, fade=.02); s.end()
s = Seg("23 shred", cut, 0, -20, stop=stop, damp=.008)
for n in ("F#6", "G6"): s.note("vln", n, cut, stop - cut, g=.6, swell=(1.1, .9), glide=.5, att=.004, rel=.005, loud=True, hum=False)
s.end()
# 26: one open, cold chord
s = Seg("26 cold chord", S(26), 0, -18, stop=S(27, .15), damp=.5)
for i, n in [("cbs", "D1"), ("vcs", "D2"), ("vcs", "A2"), ("vas", "E4"), ("vas", "A4"), ("vns", "B5"), ("vns", "E6")]:
    s.note(i, n, S(26), .95, g=.6, swell=(1.1, .7), att=.02, rel=.15, loud=True); s.note(i, n, S(26, .9), S(27, .15) - S(26, .9), g=.55, swell=(.6, .9), att=.12, rel=.2)
s.note("horn", "A3", S(26, .02), 1.6, g=.5, swell=(1, .4), att=.03, rel=.4, loud=True); s.end()
# 27-28: one cello, low, looking for the tune; the needle sings; then a second voice a semitone beside it
a, stop = S(27, .35), S(29); b1 = FR(28, "B")
s = Seg("27 one cello", a, 0, -21.5, stop=stop, damp=.1)
L = [("F2", 1.), ("Ab2", .8), ("G2", 1.2), ("E2", 1.), ("F2", 1.), ("Db3", .8), ("C3", 1.)]; T = sum(d for _, d in L); t = a
for i, (n, d) in enumerate(L): d *= (b1 - a) / T; s.note("vcs", n, t, d + .08, g=.6, swell=(.6, 1) if i % 2 == 0 else (1, .7), att=.1, rel=.12, hum=False); t += d
s.end()
s = Seg("28 two voices", b1, 0, -19.5, stop=stop, damp=.1); st = (stop - b1) / 3
for k, (n, m) in enumerate([("C3", "Db3"), ("Bb2", "B2"), ("B2", "C3")]): s.note("vcs", n, b1 + k * st, st + .08, g=.6, swell=(.6, 1.1), att=.1, rel=.1, loud=k == 2); s.note("vas", m, b1 + k * st + .12, st - .05, g=.5, swell=(.4, 1.2), att=.14, rel=.1, loud=k == 2)
s.end()
s = Seg("27 needle", M["needle27"], 0, -26, stop=S(28, .05), damp=.2); bows(s, "psb", "E6", M["needle27"], S(28, .05), step=.62, g=.5, lo=.4, bend=5, att=.07, rel=.08); s.end()
# 29A: one bar of the lullaby
a = S(29, .05); q9 = (FR(29, "B") - a) / 3.0
s = Seg("29 one bar", a, 0, -22, stop=FR(29, "B"), damp=.01); tune(s, "box", a, q9, beats=3, g=.8); s.end()
# 29B: nothing, then a breath of strings that swells into 30 and lets go
a = S(30, -.75); s = Seg("29 swell", a, 0, -25, stop=S(30, .75), damp=.3)
for i, n in [("vcs", "F2"), ("vcs", "C3"), ("vas", "A3"), ("vas", "E4")]: s.note(i, n, a, .8, g=.5, swell=(.1, 1), att=.3, rel=.06); s.note(i, n, S(30), .75, g=.5, swell=(1, .15), att=.05, rel=.35)
s.end()
# 31-33: THE LULLABY, whole and warm. Its last bar, home on F, begins as her eyes shut ("second"); the curtain opens and the chord stays kind; the black cuts it
a = S(31, .25); home = M["shut33"]; q = (home - a) / 9; stop = BLACK
s = Seg("31 lullaby", a, 0, -17.5, stop=stop, damp=.022)
for k in range(5):
    t = a + 3 * q * k
    if t > stop - .05: break
    bass, ch = BARS[min(k, 3)]; d = min(3 * q, stop - t)
    s.note("vcs", up(bass, 12) if midi(bass) < 36 else bass, t, d + .1, g=.5, swell=(.8, .8), att=.14, rel=.2 if t + d < stop - .05 else .005); s.note("cbs", bass if midi(bass) < 36 else up(bass, -12), t, d + .1, g=.35, swell=(.8, .7), att=.16, rel=.2 if t + d < stop - .05 else .005)
    for n in ch:                                                                      # soft strings, a new bow half way through each bar
        for h in (0, 1): s.note("vas" if midi(n) < 69 else "vns", n, t + h * 1.5 * q, 1.5 * q + .1, g=.2 + .02 * min(k, 3), swell=(.7, 1), att=.2, rel=.18)
    for j, n in enumerate([ch[0], ch[1], ch[2], up(ch[0], 12), ch[2], ch[1]]):        # the harp rocks in eighths
        if t + j * q / 2 < stop: s.note("harp", up(n, -12 if j == 0 else 0), t + j * q / 2, 1.6, g=.3 if j else .42, att=.002, rel=.5)
b = 0
for n, ln in TUNE:                                                                    # the cello sings it, the music box goes with it, very soft
    t = a + b * q; d = ln * q if t + ln * q < stop else stop - t
    s.note("vcs", up(n, -12), t, d + .07, g=.85, swell=(.75, 1) if ln > 1 else (1, .9), att=.07, rel=.12); s.note("box", n, t, min(1.7, stop - t), g=.3, att=.001, rel=.3); b += ln
s.end()

# ---- THE PHONE (own tunes, played on a marimba and a glockenspiel; the mix makes it a phone)
a, stop = call, M["dead23"]; e = .115
s = Seg("ringtone", a, 0, -14, stop=stop, damp=.006, stem="phone")
RT = ["C6", "E6", "G6", "E6", "A6", "G6", None, "E6", "F6", "A6", "C7", "A6", "G6", None, None, None]      # far too happy
t, k = a, 0
while t < stop:
    n = RT[k % 16]
    if n: s.note("mar", up(n, -12), t, .5, g=1., att=.001, rel=.1, loud=True, hum=False); s.note("glk", n, t, .4, g=.45, att=.001, rel=.1, hum=False)
    if k % 4 == 0: s.note("mar", ["C4", "C4", "F4", "G4"][(k // 4) % 4], t, .4, g=.6, att=.001, rel=.1, hum=False)
    t += e; k += 1
s.end()
t = VE("L05", .16); s = Seg("hang-up", t, .75, -21, stop=t + .75, stem="phone")
for k in range(3): s.note("mar", "A5", t + k * .24, .11, g=.8, att=.003, rel=.03, hum=False)
s.end()
t = M["bye24"]; s = Seg("goodbye tune", t, 1.5, -22, stop=S(25, -.55), damp=.3, stem="phone")
for k, n in enumerate(["G6", "E6", "C6"]): s.note("glk", n, t + k * .17, .9, g=.7 - .1 * k, att=.001, rel=.4, hum=False); s.note("mar", up(n, -12), t + k * .17, .7, g=.4, att=.001, rel=.3, hum=False)
s.end()

SC = {}
for k, o in STEMS.items():
    o = o[:int(END * SR)]; g = min(1.0, .89 / np.abs(o).max()); SC[k] = round(float(g), 4); tmp = f"{ROOT}/out/a1/{k}.wav"; os.makedirs(os.path.dirname(tmp), exist_ok=True); wavfile.write(tmp, SR, (o * g).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "5", f"{HERE}/{k}.ogg"], check=True)
json.dump({"scale": SC, "moments": {k: [round(z, 3) for z in v] if isinstance(v, list) else round(v, 3) for k, v in M.items()}, "segments": [[n, round(a, 3), round(b, 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in ROWS: print(f"{r[0]:26s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]} dB")
print("scale", SC)
