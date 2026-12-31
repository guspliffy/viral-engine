#!/usr/bin/env python3
# The doll in the hut: THE SCORE, one waltz (own notes, D major) that comes back with a voice fewer each time. Recorded
# instruments only (VSCO 2 CE + VCSL, both CC0), no synth, no hum. Her three knocks ARE its three beats (0.42 s).
#   python3 storyboards/series/legend/doll-hut/sound/score.py out/instruments      (folder with vsco/ and vcsl/)
# -> sound/score.ogg (mono, the board's 1x clock from timing.json). Run again when timing.json moves.
import importlib.util, json, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END = TJ["end"]; K = TJ["knocks"]
S = lambda n, s=0.0: SH[n]["t0"] + s
E = lambda n, s=0.0: SH[n]["t1"] + s
def FR(n, k, s=0.0): return next(f[1] for f in SH[n]["framings"] if f[0] == k) + s
def W(i, word, s=0.0): return next(w[1] for w in TJ["lines"][i]["words"] if w[0].lower().startswith(word.lower())) + s
B = round(K["4"][1] - K["4"][0], 3)   # the waltz beat = the knock spacing

hc.INST.update({
    "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12),
    "horn": ("Brass/F Horn/sus", r"_sus_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "tbn": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "tuba": ("Brass/Tuba/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12)})
hc.PLUCK.add("cbp")
USE = ["psp", "psb", "lut", "harp", "cbp", "vcs", "cbs", "vc", "vln", "spc", "horn", "tbn", "tuba"]
hc.INST = {k: hc.INST[k] for k in USE}
bank = hc.Bank(sys.argv[1] + "/vsco")

seed = [23]
def rnd():
    seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
OUT = np.zeros(int((END + 4) * SR))
ROWS = []

class Seg:
    """one passage: t0 on the board; stop = strings damped there (dead); db = level of its loudest 400 ms"""
    def __init__(s, name, t0, length, db, stop=None, damp=0.05):
        s.name, s.t0, s.db, s.stop, s.damp = name, t0, db, stop, damp
        s.c = hc.Cue(bank, (stop - t0) if stop else length)
    def note(s, inst, n, t, dur, g=.5, hum=True, **k):
        u = t - s.t0 + (.012 * rnd() if hum else 0); s.c.note(inst, n, max(0, u), dur, g=g * (1 + .1 * rnd() if hum else 1), **k)
    def drum(s, p, t, g=.8, **k): s.c.drum(p, max(0, t - s.t0), g, **k)
    def end(s):
        x = s.c.done(False).mean(1) if not s.stop else s.c.done(True).mean(1)
        if s.stop:
            x = x[:int((s.stop - s.t0) * SR)]; k = int(s.damp * SR); x[-k:] *= np.linspace(1, 0, k) ** 2
        w = int(.4 * SR); e = np.convolve(x * x, np.ones(w) / w, "same"); x = x * 10 ** (s.db / 20) / (np.sqrt(e.max()) + 1e-12)
        i = int(s.t0 * SR); n = min(len(x), len(OUT) - i); OUT[i:i + n] += x[:n]
        ROWS.append((s.name, s.t0, s.stop or s.t0 + len(x) / SR, s.db))

# ---- THE TUNE: 8 bars of 3, (note, beats). Bar 1 is the three knocks.
TUNE = [("D5", 1), ("D5", 1), ("D5", 1),   ("F#5", 1), ("A5", 1), ("F#5", 1),   ("E5", 1), ("E5", 1), ("E5", 1),   ("G5", 1), ("B5", 1), ("A5", 1),
        ("F#5", 1), ("F#5", 1), ("D5", 1),  ("B5", 1), ("D6", 1), ("B5", 1),     ("A5", 1), ("F#5", 1), ("E5", 1),  ("D5", 3)]
BARS = [("D2", ["F#4", "A4", "D5"]), ("D2", ["F#4", "A4", "D5"]), ("A1", ["E4", "A4", "C#5"]), ("A1", ["E4", "G4", "C#5"]),
        ("D2", ["F#4", "A4", "D5"]), ("G2", ["G4", "B4", "D5"]), ("A1", ["E4", "G4", "C#5"]), ("D2", ["F#4", "A4", "D5"])]
up = lambda n, k: midi(n) + k

def waltz(s, t0, until, beat=B, melody=True, bass=True, pah=True, double=True, wrong={}, dead=None, rit=0.0, inst="psp"):
    """wrong = {note index: semitones}; dead = the note whose string is broken (only the pluck's click); rit = each beat slower by this share"""
    t, b, step, k = t0, 0, beat, 0
    while t < until - 0.02:
        n, ln = TUNE[k % len(TUNE)]
        if melody:
            m = midi(n) + wrong.get(k, 0)
            if dead and midi(n) == midi(dead): s.note(inst, m, t, .028, g=.55, att=.001, rel=.02)
            else:
                s.note(inst, m, t, ln * step + 1.0, g=.62, att=.002, rel=.5)
                if double: s.note("lut", m - 12, t + .006, ln * step + .9, g=.22, att=.002, rel=.5)
        for j in range(ln):
            tb = t + j * step; bar = BARS[(b // 3) % 8]
            if tb >= until - 0.02: break
            if b % 3 == 0 and bass: s.note("cbp", bar[0], tb, 1.1, g=.75, att=.002, rel=.3, loud=True)
            if b % 3 and pah:
                for q, c in enumerate(bar[1]): s.note("harp", c, tb + q * .004, .34, g=.2, att=.002, rel=.12)
            b += 1
        t += ln * step; step *= 1 + rit * ln; k += 1

# 1-3: the full band, from the first frame, stops dead at the crack
crack = S(3, .75)
s = Seg("W1 full band", 0.0, 0, -15, stop=crack); waltz(s, 0.0, crack); s.end()
# 4-6: melody + bass, one note a semitone low; low strings grow under "Never feed her" to a hit on the ripped smile
a = K["4"][2] + B
s = Seg("W2 melody+bass", a, 0, -20, stop=E(6), damp=.25); waltz(s, a, E(6) - .25, pah=False, wrong={4: -1}); s.end()
hit = W("L03", "Never", .5)
s = Seg("low strings -> smile", S(5, .35), hit - S(5, .35) + 3.0, -16)
t, i = S(5, .35), 0
for d, n in [(.62, "D2"), (.58, "Eb2"), (.5, "D2"), (.44, "F2"), (.4, "E2"), (.34, "F#2"), (.3, "F2"), (.26, "G2")]:
    if t > hit - .2: break
    d = min(d, hit - t); g = .25 + .09 * i
    s.note("vcs", up(n, 12), t, d, g=g, swell=(.25, 1.1), att=.09, rel=.07, glide=.4, loud=i > 3)
    s.note("cbs", n, t + .02, d, g=g * .9, swell=(.3, 1.1), att=.1, rel=.07, loud=i > 3); t += d; i += 1
while t < hit - .12:
    d = min(.26, hit - t); s.note("vcs", "G#3", t, d, g=1.0, swell=(.4, 1.2), att=.04, rel=.04, loud=True); s.note("cbs", "G#2", t, d, g=.9, swell=(.4, 1.2), att=.04, rel=.04, loud=True); t += d
for n in ["D2", "Ab2", "Eb3", "D4", "Ab4", "Eb5"]:
    s.note("vc", n, hit, 1.5, g=.7, swell=(1.3, .08), att=.004, rel=.4, loud=True, hum=False)
s.drum(hc.BD % "fff_1", hit, 1.0); s.end()
# 7: single notes, one a beat, stop on the snap
snap = W("L05", "hungry", .15)
s = Seg("7 single notes", S(7), 0, -22, stop=snap)
for i, n in enumerate(["D5", "F#5", "A5"]):
    if S(7) + i * B < snap - .05: s.note("psp", n, S(7) + i * B, 1.2, g=.6, att=.002)
s.end()
s = Seg("8A two low plucks", S(8, .2), 2.6, -24)
s.note("cbp", "D2", S(8, .25), 1.2, g=.8, loud=True, att=.002); s.note("cbp", "Ab1", S(8, 1.3), 1.2, g=.8, loud=True, att=.002); s.end()
s = Seg("8B bowed psaltery", FR(8, "B"), 3.3, -26, stop=E(8), damp=.3)
s.note("psb", "A5", FR(8, "B", .15), 1.5, g=.5, swell=(.2, 1), att=.5, rel=.6); s.note("psb", "Eb5", FR(8, "B", 1.6), 1.6, g=.5, swell=(1, .4), att=.35, rel=.7); s.end()
# 9: drum on the beats + string hits, the last on the arm
arm = S(9, .75)
s = Seg("9 drum + strings", S(9), 3.2, -14, stop=E(9, .5), damp=.4)
for i, t in enumerate([arm - 2 * B + .14, arm - B, arm]):
    last = i == 2; t = max(t, S(9, .0))
    s.drum(hc.BD % ("fff_1" if last else "f_1"), t, .5 + .25 * i)
    for n in (["C2", "Db2", "G2", "D4", "Eb4", "Ab4"] if last else ["C2", "G2", "Db3"]):
        s.note("vc", n, t, 1.0 if last else .28, g=.4 + .2 * i, swell=(1.3, .1), att=.004, rel=.15, loud=True, hum=False)
s.end()
# 10: one bowed psaltery note bending up
s = Seg("10 bend up", FR(10, "B", 1.55), 1.0, -24, stop=E(10), damp=.1)
s.note("psb", "E5", FR(10, "B", 1.6), .65, g=.6, swell=(.15, 1.2), glide=2.5, att=.15, rel=.1); s.end()
# 11: the melody alone, slower to stop, two wrong notes
a = K["11"][2] + B
s = Seg("W3 melody alone", a, 0, -20, stop=E(11, .1), damp=.15); waltz(s, a, E(11), bass=False, pah=False, double=False, wrong={2: -1, 4: 1}, rit=.09); s.end()
# 12: the tune on one string, warm
s = Seg("12 one string", S(12, .15), 0, -22, stop=E(12), damp=.15)
t = S(12, .15)
for n, ln in TUNE:
    if t > E(12) - .3: break
    s.note("lut", midi(n) - 12, t, ln * .52 + 1.0, g=.6, att=.003, rel=.5); t += ln * .52
s.end()
# 13: hit + falling low strings
s = Seg("13 hit + falling", S(13), 3.6, -15, stop=S(13, 2.95), damp=.6)
s.drum(hc.BD % "fff_2", S(13, .02), .9); s.drum(hc.GIANT % "f_1", S(13, .02), .6)
for n, t0, g in [("D3", .02, .8), ("Ab3", .25, .5), ("Eb3", .6, .5)]:
    s.note("vcs", n, S(13, t0), 2.9 - t0, g=g, swell=(1.2, .2), glide=-9, att=.02, rel=.5, loud=True)
s.note("cbs", "D2", S(13, .04), 2.8, g=.7, swell=(1.2, .2), glide=-7, att=.02, rel=.5, loud=True); s.end()
# 14: after the knocks three melody notes only
a = K["14"][2] + B
s = Seg("14 three notes", a, 2.2, -22)
for i, n in enumerate(["D5", "D5", "C#5"]): s.note("psp", n, a + i * B, 1.0, g=.6, att=.002)
s.end()
# 15: drum + low brass and strings with the fire, up to a peak at the end
s = Seg("15 fire", S(15), 3.3, -14, stop=E(15, .12), damp=.12)
t, i = S(15, .05), 0
while t < E(15) - .25:
    s.drum(hc.BD % ("mp_1" if i < 3 else "f_1") if i % 2 == 0 else hc.GIANT % "mf_1", t, .25 + .11 * i); t += max(.24, .55 - .06 * i); i += 1
for j, (inst, n) in enumerate([("tuba", "D2"), ("tbn", "A2"), ("tbn", "D3"), ("cbs", "D2"), ("vcs", "F3"), ("vcs", "Ab3")]):
    s.note(inst, n, S(15, .05 + .25 * j), E(15, .1) - S(15, .05 + .25 * j), g=.55, swell=(.08, 1.3), glide=1.0, att=.3, rel=.05, loud=True)
s.drum(hc.BD % "fff_1", E(15, -.12), 1.0); s.end()
# 16-18: after the laugh the band again, soft and thin; a cello stroke when the embers open; cut dead on the first knock
a = K["16"][0] + 1.15
s = Seg("W1 soft (relief)", a, 0, -23, stop=K["18"][0], damp=.05); waltz(s, a, K["18"][0], double=False); s.end()
s = Seg("17 cello stroke", S(17, .7), 1.4, -22, stop=K["18"][0])
s.note("vcs", "Eb2", S(17, .7), 1.3, g=.8, swell=(.2, 1.1), att=.25, rel=.1); s.end()
# 19: low brass and deep strings rise with her body, drum when she is up
a, top = max(S(19, .25), K["18"][2] + 1.1), S(19, 3.0)
s = Seg("19 she rises", a, 4.6, -15, stop=E(19, .25), damp=.5)
for j, (inst, n) in enumerate([("cbs", "D2"), ("tuba", "D2"), ("tbn", "Ab2"), ("vcs", "D3"), ("tbn", "Eb3")]):
    t = a + .45 * j; s.note(inst, n, t, top - t + .35, g=.6, swell=(.1, 1.2), glide=2, att=.35, rel=.3, loud=j > 1)
s.drum(hc.BD % "fff_2", top, 1.0); s.drum(hc.GIANT % "ff_1", top, .8); s.end()
# 20: low plucks, slow
s = Seg("20 low plucks", S(20), 3.2, -23, stop=E(20))
for i, n in enumerate(["D2", "A1", "Bb1"]): s.note("cbp", n, S(20, .1 + 2 * B * i), 1.6, g=.8, att=.002, loud=True)
s.end()
# 21: the three taps are the beats (the spoon, in the mix), then one deep bowed glide down with the lump
s = Seg("21 glide down", FR(21, "B", .15), 2.4, -18, stop=E(21))
s.note("cbs", "A2", FR(21, "B", .15), 1.95, g=.8, swell=(.5, 1), glide=-7, att=.2, rel=.4, loud=True)
s.note("vcs", "A3", FR(21, "B", .15), 1.95, g=.5, swell=(.5, .8), glide=-7, att=.2, rel=.4); s.end()
# 22: warm one-string tune, broken off when the hands snatch
took = W("L17", "took", .05)
s = Seg("22 one string", S(22, .15), 0, -22, stop=took)
t = S(22, .15)
for n, ln in TUNE:
    if t > took - .1: break
    s.note("lut", midi(n) - 12, t, ln * .5 + 1.0, g=.6, att=.003, rel=.5); t += ln * .5
s.end()
s = Seg("23 low pluck", S(23, .7), 1.8, -24)
s.note("cbp", "D2", S(23, .72), 1.3, g=.8, att=.002); s.end()
# 24: held breath, then at "So" a high thin tremolo
so = W("L18", "so")
s = Seg("24 high tremolo", so, 2.4, -27, stop=K["25"][0])
s.note("vln", "A6", so, K["25"][0] - so, g=.4, swell=(.15, 1.1), att=.5, rel=.02, pan=0); s.note("vln", "Bb6", so + .35, K["25"][0] - so - .35, g=.3, swell=(.1, 1.1), att=.5, rel=.02); s.end()
# 25 on: the waltz's bass alone, huge and slow (bar 2.5 s)
a = K["25"][2] + B; stop = FR(27, "B", .9)
s = Seg("25 bass alone", a, 0, -16, stop=S(26, 1.6), damp=.5)
for i, n in enumerate(["D2", "A1", "A1"]):
    t = a + i * 2.5 / 3 * 1.5
    s.note("cbs", n, t, 1.5, g=.9, swell=(1.2, .4), att=.03, rel=.4, loud=True, hum=False); s.note("vcs", up(n, 12), t, 1.4, g=.45, swell=(1.1, .4), att=.05, rel=.4, loud=True)
    s.note("cbp", n, t, 1.5, g=.9, att=.002, loud=True, hum=False)
s.end()
# 26-27B: drum + strings, hard, rising to the tines closing, STOP
s = Seg("26-27 chase rise", S(26), 0, -13, stop=stop, damp=.02)
t, i = S(26, .05), 0
while t < stop - .15:
    u = (t - S(26)) / (stop - S(26))
    s.drum((hc.GIANT % "f_1") if i % 3 == 0 else (hc.BD % "f_1"), t, .3 + .6 * u)
    s.note("spc", midi("C2") + int(u * 7) + (1 if i % 4 == 3 else 0), t, .34, g=.4 + .5 * u, att=.002, loud=True)
    t += .42 - .2 * u; i += 1
for j, (inst, n) in enumerate([("vc", "D3"), ("vc", "Eb3"), ("vln", "A4"), ("vln", "Bb4"), ("tbn", "D3")]):
    t0 = S(26, .5 + .7 * j); s.note(inst, n, t0, stop - t0, g=.3 + .08 * j, swell=(.06, 1.4), glide=4, att=.4, rel=.004, loud=True)
s.end()
# 28: warm harp, the tune in major, opens with the light; cut by the slam
slam, a = S(29, .55), S(28, .35)
s = Seg("28 harp", a, 0, -19, stop=slam, damp=.03)
waltz(s, a, slam, inst="harp", double=False)
s.end()
s = Seg("29 deep hit", slam, 3.0, -12)
s.drum(hc.GIANT % "ff_1", slam, 1.0, rate=.8); s.drum(hc.BD % "fff_1", slam, .9); s.note("cbs", "D2", slam, 1.6, g=.6, swell=(1.2, .05), att=.004, rel=.5, loud=True, hum=False); s.end()
# 30: a far horn call, alphorn-like, airy; stops with the fists, in mid-air
stopf = K["31"][0] - .37
s = Seg("30 alphorn", S(30, .35), 0, -24, stop=stopf, damp=.12)
t = S(30, .35)
for n, d in [("D4", .55), ("F#4", .45), ("A4", 1.1), ("G#4", .4), ("F#4", .35), ("D4", .9), ("A3", .35), ("D4", .5), ("A4", 1.2)]:
    s.note("horn", n, t, d + .15, g=.55, swell=(.8, 1), att=.08, rel=.2); t += d
s.end()
# 32-33: the waltz with one string broken, 4 % slower, no pah-pah; its last bar is the two knocks
slow = B * 1.04
last = K["33"][0]
a = last - 9 * slow
if a < S(32): a += 3 * slow
s = Seg("W1 broken string", a, 0, -19, stop=END - .012, damp=.012); waltz(s, a, last - .05, beat=slow, pah=False, dead="A5"); s.end()

OUT = OUT[:int(END * SR)]
peak = np.abs(OUT).max(); SCALE = min(1.0, .89 / peak); OUT *= SCALE
tmp = "/tmp/doll-hut-score.wav"; wavfile.write(tmp, SR, OUT.astype(np.float32))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "5", HERE + "/score.ogg"], check=True)
json.dump({"scale": round(float(SCALE), 4), "segments": [[n, round(a, 3), round(b, 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"))
for r in ROWS: print(f"{r[0]:24s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]} dB")
print("score.ogg", round(len(OUT) / SR, 2), "s, scale", round(float(SCALE), 3))
