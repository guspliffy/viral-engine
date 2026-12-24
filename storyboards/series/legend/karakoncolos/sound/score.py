#!/usr/bin/env python3
# Say "black" (Karakoncolos): THE SCORE. Own notes, mode D (Eb only as pain; the lullaby is plain D major). Recorded
# instruments only (VSCO 2 CE + VCSL, both CC0): no synth, no hum. Colour: lute (Strumstick = the saz-like), kaval-like
# flute (Baroque tenor recorder, the lowest wood we have), low strings, frame drum, brass only in 8 and 28.
#   python3 storyboards/series/legend/karakoncolos/sound/score.py out/instruments      (folder with vsco/ and vcsl/)
# -> sound/score.ogg (mono, the board's 1x clock from timing.json) + score.json. Every time hangs on timing.json
# (shots, framings, word times); run again when it moves. No bell sounds here at all (the bells are effects in the mix):
# no tubular bell, chime or glass in this score, so 15-24 has nothing bell-like in the music either.
import importlib.util, json, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi, V2 = hc.SR, hc.midi, hc.V2
TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END = TJ["end"]
S = lambda n, s=0.0: SH[n]["t0"] + s
E = lambda n, s=0.0: SH[n]["t1"] + s
def FR(n, k, s=0.0): return next(f[1] for f in SH[n]["framings"] if f[0] == k) + s
def W(i, word, s=0.0): return next(w[1] for w in TJ["lines"][i]["words"] if w[0].lower().startswith(word.lower())) + s
AT = lambda i, s=0.0: TJ["lines"][i]["at"] + s

hc.INST.update({
    "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12),
    "horn": ("Brass/F Horn/sus", r"_sus_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "tbn": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "tuba": ("Brass/Tuba/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "sv": ("Strings/Solo Violin/Arco Vib", r"ArcoVib_([A-G]#?\d)_(p|f)\.wav", "p", "f", 0),          # a real bow, names are true pitch
    "rec": (V2 + "Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib", r"SusVib_([A-G]#?\d)_(rr1)", "rr1", "rr1", 12)})   # kaval-like: the lowest wind we own
hc.PLUCK.add("cbp")
USE = ["ban", "lut", "harp", "cbp", "vcs", "cbs", "vc", "vln", "spc", "horn", "tbn", "tuba", "sv", "rec"]
hc.INST = {k: hc.INST[k] for k in USE}
bank = hc.Bank(sys.argv[1] + "/vsco")
FD = V2 + "Membranophones/Struck Membranophones/Frame Drum/HDrumL_%s_Sum.wav"
FDH = ["Hit_v3_rr1", "Hit_v2_rr1", "Hit_v3_rr2", "Hit_v2_rr2"]; FDM = ["HitMuted_v3_rr1", "HitMuted_v2_rr1", "HitMuted_v3_rr2", "HitMuted_v2_rr2"]

seed = [41]
def rnd():
    seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
OUT = np.zeros(int((END + 4) * SR))
ROWS = []

class Seg:
    """one passage: t0 on the board; stop = everything damped there (dead); db = level of its loudest 400 ms; lp = lowpass Hz (far)"""
    def __init__(s, name, t0, length, db, stop=None, damp=0.05, lp=0):
        s.name, s.t0, s.db, s.stop, s.damp, s.lp = name, t0, db, stop, damp, lp
        s.c = hc.Cue(bank, (stop - t0) if stop else length)
    def note(s, inst, n, t, dur, g=.5, hum=True, **k):
        u = t - s.t0 + (.012 * rnd() if hum else 0); s.c.note(inst, n, max(0, u), dur, g=g * (1 + .1 * rnd() if hum else 1), **k)
    def drum(s, p, t, g=.8, **k): s.c.drum(p, max(0, t - s.t0), g, **k)
    def end(s):
        x = s.c.done(bool(s.stop)).mean(1)
        if s.stop:
            x = x[:int((s.stop - s.t0) * SR)]; k = int(s.damp * SR); x[-k:] *= np.linspace(1, 0, k) ** 2
        if s.lp: x = sosfilt(butter(2, s.lp, "low", fs=SR, output="sos"), x)
        w = int(.4 * SR); e = np.convolve(x * x, np.ones(w) / w, "same"); x = x * 10 ** (s.db / 20) / (np.sqrt(e.max()) + 1e-12)
        i = int(s.t0 * SR); n = min(len(x), len(OUT) - i); OUT[i:i + n] += x[:n]
        ROWS.append((s.name, s.t0, s.stop or s.t0 + len(x) / SR, s.db))

# ================= THE TEETH (1, 4, 26): ten iron teeth, the third from the end is missing = the 8th place is silent
def teeth(s, inst, notes, t0, step, gapat=7, **k):
    for i in range(10):
        if i == gapat: continue
        n = notes[i % len(notes)]; s.note(inst, n, t0 + i * step + (.012 if i % 3 == 1 else 0), k.pop("dur", .3), **k)

# 1A: low strings, one short bowed stroke per tooth, over at 1B
s = Seg("1 teeth strokes", S(1, .38), 0, -21, stop=FR(1, "B"), damp=.06)
for i in range(10):
    if i == 7: continue
    t = S(1, .42) + i * .125
    n = "Eb2" if i % 3 == 2 else "D2"
    s.note("cbs", n, t, .17, g=.8 + .04 * i, att=.012, rel=.07, loud=True); s.note("vcs", midi(n) + 12, t + .004, .15, g=.4, att=.012, rel=.06, loud=True)
s.end()
# 2-3: almost nothing: one plucked string that bends (up a half tone and a bit, slowly, and stays out of tune)
s = Seg("2-3 bent string", S(2, .55), 3.6, -27)
s.note("ban", "D3", S(2, .6), 3.2, g=.8, att=.002, rel=.8, glide=1.3, swell=(1, .5), loud=True); s.end()
# 4A: one plucked note per tooth (A), the gap is a missing note; 4B nothing
s = Seg("4A teeth plucks", S(4, .05), 2.0, -22, stop=FR(4, "B"), damp=.05)
for i in range(10):
    if i == 7: continue
    s.note("ban", "A3" if i % 2 == 0 else "A4", S(4, .06) + i * .165, .5, g=.7, att=.002, rel=.25, loud=True)
s.end()
# 4C: strings creep up in half tones to the snap on "bone"
snap = W("L04", "bone", .1); a = FR(4, "C")
s = Seg("4C creep", a, 0, -20, stop=snap, damp=.03)
steps = 7
for i in range(steps):
    t = a + .05 + i * (snap - a - .3) / steps
    s.note("vcs", midi("D3") + i, t, snap - t, g=.35 + .06 * i, att=.35, rel=.02, swell=(.25 + .05 * i, 1.3), loud=i > 3)
    if i > 1: s.note("cbs", midi("D2") + i, t + .05, snap - t, g=.3 + .05 * i, att=.3, rel=.02, swell=(.3, 1.3), loud=i > 3)
s.end()

# ================= 5-7: the polite dance on the lute; each phrase echoed .5 s later, an octave lower and a shade out of tune
DANCE = [["A4", "D5", "C#5", "D5"], ["E5", "D5", "C#5", "A4"]]
def dance(s, t0, lead, tempo=.25, echo=True, pad=False):
    for b, ph in enumerate(DANCE):
        for j, n in enumerate(ph):
            t = t0 + (b * 4 + j) * tempo; m = midi(n)
            s.note(lead, m, t, tempo + .6, g=.65 if lead == "ban" else .8, att=.004 if lead == "ban" else .06, rel=.4, loud=lead == "ban")
            if lead == "rec": s.note("ban", m, t + .004, tempo + .5, g=.2, att=.003, rel=.4)
            if echo: s.note("ban", m - 12 - .38, t + .5, tempo + .6, g=.5, att=.003, rel=.4, loud=True)
        if pad: s.note("vcs", "D3" if b == 0 else "A2", t0 + b * 4 * tempo, 4 * tempo + .6, g=.3, att=.3, rel=.4, swell=(.5, 1))
s = Seg("5 dance on lute", S(5, .12), 0, -22, stop=E(5), damp=.15); dance(s, S(5, .12), "ban"); s.end()
t, k = S(6, .15), 0
while t < FR(6, "C", -.3):
    s = Seg(f"6 dance {k}", t, 2.9, -22 if k < 2 else -20, stop=FR(6, "C") if t + 2.8 > FR(6, "C") else None, damp=.1)
    dance(s, t, "rec", tempo=.25 if k < 2 else .27, pad=t >= FR(6, "B") - .3); s.end(); t += 2.55; k += 1
s = Seg("7A dance, stops dead", S(7), 0, -23, stop=AT("L09", -.04), damp=.03); dance(s, S(7, .05), "rec"); s.end()
SHUT = [FR(6, "C", .06), FR(6, "C", .31), FR(6, "C", .55)]   # the shutters bang, bang, bang (6C); same numbers in the mix
s = Seg("6C bass drum on the shutters", SHUT[0] - .02, 1.5, -15)
for i, t in enumerate(SHUT):
    s.drum(hc.BD % ("f_1" if i < 2 else "ff_1"), t, .6 + .2 * i); s.note("cbp", ["D2", "Eb2", "D2"][i], t, .8, g=.6, att=.002, rel=.3, loud=True)
s.end()

# ================= 8: the comb falls: low brass + strings rise, full orchestra, the hit cut by her first word
cut8 = W("L11", "Black", -.0); hit8 = E(8, -.32)
s = Seg("8 orchestra rise", S(8, .05), 0, -12, stop=cut8, damp=.008)
for j, (inst, n) in enumerate([("tuba", "D2"), ("cbs", "D2"), ("tbn", "A2"), ("vcs", "F3"), ("tbn", "D3"), ("vcs", "Ab3"), ("horn", "D3")]):
    t = S(8, .05 + .3 * j); s.note(inst, n, t, hit8 - t + .6, g=.55, swell=(.08, 1.3), glide=1.0, att=.4, rel=.004, loud=True)
for n in ["D5", "Eb5", "A5"]: s.note("vln", n, S(8, .8), hit8 - S(8, .8) + .6, g=.35, swell=(.05, 1.4), att=.6, rel=.004, loud=True)
t, i = S(8, .1), 0
while t < hit8 - .12:
    s.drum(hc.BD % ("mp_1" if i < 3 else "f_1") if i % 2 == 0 else hc.GIANT % "mf_1", t, .25 + .08 * i); t += max(.17, .5 - .045 * i); i += 1
s.drum(hc.BD % "fff_1", hit8, 1.0); s.drum(hc.GIANT % "ff_1", hit8, .8)
for n in ["D2", "Ab2", "Eb3", "D4", "Ab4"]: s.note("vc", n, hit8, 1.0, g=.7, swell=(1.3, .5), att=.004, rel=.2, loud=True, hum=False)
s.end()

# ================= 10: one breath of flute, open fifth; two low plucks on "This time."
s = Seg("10 flute fifth", S(10, .45), 2.4, -25, stop=FR(10, "B", .55), damp=.4)
for n in ["D4", "A4"]: s.note("rec", n, S(10, .5), 2.2, g=.6, att=.7, rel=.5, swell=(.2, 1.1))
s.end()
s = Seg("10 two plucks", W("L12", "This") - .05, 1.8, -21)
s.note("cbp", "D2", W("L12", "This"), 1.2, g=.8, att=.002, loud=True); s.note("cbp", "A1", W("L12", "time"), 1.4, g=.8, att=.002, loud=True); s.end()

# ================= 11: nothing under L13; under L14 a very soft high tremolo, growing
a = W("L14", "But", -.15)
s = Seg("11 tremolo", a, 0, -30, stop=S(12), damp=.02)
for n in ["A5", "D6"]: s.note("vln", n, a, S(12) - a, g=.5, swell=(.06, 1.4), att=.9, rel=.004, loud=True)
s.end()

# ================= 12: frame drum run (about 150 a minute) + short hard strings; breaks off on "don't answer", goes on lower
dont = W("L15", "don't", -.05); BEAT = .4
s = Seg("12 run", S(12), 0, -15, stop=dont, damp=.012)
t, i = S(12, .05), 0
while t < dont - .03:
    s.drum(FD % (FDH[i % 4] if i % 2 == 0 else FDM[i % 4]), t, .75 if i % 2 == 0 else .4);
    if i % 2 == 0: s.note("spc", midi("D2") + [0, 0, 1, 0, 3, 0][(i // 2) % 6], t, .22, g=.8, att=.002, rel=.08, loud=True)
    t += BEAT / 2; i += 1
s.end()
t, i = dont + .02, 0
s = Seg("12 run lower", dont, 0, -21, stop=E(12), damp=.12)
while t < E(12) - .2:
    s.drum(FD % (FDH[i % 4] if i % 2 == 0 else FDM[i % 4]), t, .6 if i % 2 == 0 else .3, rate=.78)
    if i % 2 == 0: s.note("cbp", ["D2", "Eb2"][(i // 2) % 2], t, .7, g=.8, att=.002, rel=.3, loud=True)
    t += BEAT * .62; i += 1
s.end()

# ================= 13: warm flute, 3 notes of the lullaby
a = S(13, .3)
s = Seg("13 flute 3 notes", a, 3.0, -24)
for n, dt, d in [("A4", 0, 1.35), ("F#4", 1.4, .7), ("G4", 2.15, 1.1)]: s.note("rec", n, a + dt, d, g=.7, att=.12, rel=.5, swell=(.7, 1))
s.end()

# ================= 14: one deep hit when it unfolds, strings fall
hit14 = FR(14, "B", .05)
s = Seg("14 deep hit + strings fall", hit14, 3.3, -15, stop=S(15, .3), damp=.5)
s.drum(hc.BD % "fff_2", hit14, .9); s.drum(hc.GIANT % "f_1", hit14, .6)
for n, d0, g, gl in [("D3", .0, .8, -9), ("Ab3", .2, .5, -9), ("D4", .35, .4, -12)]:
    s.note("vcs", n, hit14 + d0, S(15, .3) - hit14 - d0, g=g, swell=(1.2, .2), glide=gl, att=.03, rel=.5, loud=True)
s.note("cbs", "D2", hit14 + .03, S(15, .3) - hit14, g=.7, swell=(1.2, .2), glide=-7, att=.03, rel=.5, loud=True)
s.end()

# ================= 15: one long high string, a real bow, moving; 16-17: one warm violin line (breaks off on her hands)
s = Seg("15 long high string", S(15, .1), 0, -26, stop=S(16, .2), damp=.4)
s.note("sv", "E6", S(15, .15), S(16, .2) - S(15, .15), g=.7, att=.7, rel=.3, swell=(.3, 1), glide=.5, hum=False, loud=False); s.end()
clap = W("L20", "voice", .03); a = S(16, .2)
VIOLIN = [("D5", 0, .65), ("F#5", .6, .65), ("A5", 1.2, .75), ("B5", 1.9, 3.0)]
s = Seg("16 warm violin", a, 0, -22, stop=clap, damp=.02)
for n, dt, d in VIOLIN: s.note("sv", n, a + dt, min(d, clap - a - dt) + .1, g=.8, att=.15, rel=.12, swell=(.6, 1.1 if dt < 1.9 else 1.35), hum=False, loud=True)
s.end()

# ================= 19: one long thin string; a second one a half tone off joins and leaves
s = Seg("19 two strings", S(19, .15), 0, -26, stop=E(19), damp=.3)
s.note("sv", "A5", S(19, .2), E(19) - S(19, .2), g=.7, att=.8, rel=.2, swell=(.3, 1), glide=.3, hum=False)
s.note("sv", "Bb5", S(19, .95), 1.05, g=.6, att=.5, rel=.5, swell=(.2, 1), glide=-.3, hum=False); s.end()

# ================= 20: a small warm chord walks up; 21: the full warm chord on the door
CH = [["D3", "F#3", "A3", "D4"], ["E3", "G3", "B3", "E4"], ["F#3", "A3", "C#4", "F#4"], ["G3", "B3", "D4", "G4"]]
s = Seg("20 chord walks up", S(20, .1), 0, -23, stop=E(20) - .05, damp=.1)
for i, ch in enumerate(CH):
    t = S(20, .15) + i * .72
    for q, n in enumerate(ch): s.note("ban", n, t + q * .018, 1.2, g=.55, att=.002, rel=.4, loud=i > 1)
    s.note("vcs", ch[0], t, 1.0, g=.3, att=.15, rel=.3, swell=(.5, 1), loud=False)
s.end()
d21 = FR(21, "B", .0)
s = Seg("21 full warm chord", d21, 4.6, -14, stop=S(22, .2), damp=.8)
for n in ["D2", "A2", "D3", "F#3", "A3", "D4"]: s.note("vcs", n, d21, S(22, .2) - d21, g=.5, att=.12, rel=.5, swell=(.7, 1.15), loud=True)
for n in ["D4", "A4", "F#5", "A5", "D5"]: s.note("sv", n, d21 + .02, 2.6, g=.35, att=.18, rel=.6, swell=(.6, 1.0), hum=False)
for q, n in enumerate(["D3", "A3", "D4", "F#4", "A4", "D5"]):
    s.note("ban", n, d21 + q * .035, 2.8, g=.7, att=.002, rel=.9, loud=True); s.note("harp", n, d21 + .02 + q * .035, 2.6, g=.35, att=.002, rel=.8)
s.note("cbs", "D2", d21, S(22, .2) - d21, g=.8, att=.1, rel=.5, swell=(.8, 1.1), loud=True)
s.end()

# ================= 22-24: THE LULLABY on the lute: 8 bars of 3 in D major, own tune; one wrong note (Eb) in 23; stops on "Grandma's"
LULL = [("A4", 2), ("F#4", 1), ("G4", 2), ("E4", 1), ("F#4", 1), ("A4", 1), ("D5", 1), ("C#5", 3),
        ("B4", 2), ("G4", 1), ("A4", 2), ("F#4", 1), ("E4", 1), ("F#4", 1), ("G4", 1), ("D4", 3)]
BARS = [("D2", "A2"), ("G2", "D3"), ("D2", "A2"), ("A1", "E2"), ("G2", "D3"), ("D2", "A2"), ("A1", "E2"), ("D2", "A2")]
stopL = W("L25", "Grandma", .0); a = S(22, .2); beat = (stopL - a) / 13.5          # 4.5 bars: it stops in the middle of bar 5
s = Seg("22-24 lullaby", a, 0, -21, stop=stopL, damp=.05)
t, bt, wrong_t = a, 0, S(23, 2.0)
ons = []
for k, (n, ln) in enumerate(LULL):
    ons.append((a + sum(l for _, l in LULL[:k]) * beat, n))
cand = [(abs(t - wrong_t), k) for k, (t, n) in enumerate(ons) if n[0] in "DE" and t > S(23) and t < E(23)]
wk = min(cand)[1] if cand else -1
for k, (n, ln) in enumerate(LULL):
    t = ons[k][0]
    if t >= stopL - .02: break
    m = midi(n) + ((1 if n[0] == "D" else -1) if k == wk else 0)
    s.note("ban", m, t, ln * beat + 1.0, g=.7, att=.003, rel=.6, loud=ln > 1)
    s.note("lut", m - 12, t + .006, ln * beat + .9, g=.2, att=.003, rel=.5)
for b in range(8):
    t = a + b * 3 * beat
    if t >= stopL - .1: break
    r, f = BARS[b]
    s.note("vcs", r, t, 3 * beat + .5, g=.35, att=.35, rel=.5, swell=(.5, 1.0)); s.note("cbs", midi(r) - 0, t + .05, 3 * beat + .3, g=.25, att=.4, rel=.5, swell=(.5, 1.0))
    s.note("vcs", f, t + .1, 3 * beat + .4, g=.22, att=.4, rel=.5, swell=(.5, 1.0))
s.end()
LULL_WRONG = wk; LULL_BEAT = beat

# ================= 26: low strings, one short stroke per tooth, slower; 27: the violin line from 16, far, broken
a = S(26, .3)
s = Seg("26 teeth strokes slower", a, 0, -19, stop=E(26) - .1, damp=.1)
for i in range(10):
    if i == 7: continue
    t = a + i * .22; n = "Eb2" if i % 3 == 2 else "D2"
    s.note("cbs", n, t, .3, g=.85, att=.02, rel=.12, loud=True); s.note("vcs", midi(n) + 12, t + .005, .26, g=.45, att=.02, rel=.1, loud=True)
s.end()
a = S(27, .15)
s = Seg("27 violin far, broken", a, 0, -27, stop=a + 2.1, damp=.15, lp=2600)
for n, dt, d in [("D5", 0, .65), ("F#5", .6, .65), ("A5", 1.2, .45)]: s.note("sv", n, a + dt, d + .1, g=.8, att=.2, rel=.12, swell=(.5, .9), hum=False, glide=-.25 if dt > 1 else 0)
s.end()

# ================= 28: strings climb in half tones, all of the orchestra from "real mother", stop dead at 29
real = W("L29", "real", -.05); end28 = S(29); a = S(28, .1)
s = Seg("28 climb + orchestra", a, 0, -11, stop=end28, damp=.015)
N = 14
for i in range(N):
    t = a + i * (end28 - a - .3) / N
    s.note("vcs", midi("D3") + i, t, 1.0, g=.4 + .02 * i, att=.1, rel=.2, swell=(.5, 1.1), loud=i > 5)
    s.note("cbs", midi("D2") + i, t + .03, 1.0, g=.35, att=.12, rel=.2, swell=(.5, 1.1), loud=i > 5)
    s.note("vln", midi("A4") + i, t + .02, 1.0, g=.25 + .02 * i, att=.1, rel=.2, swell=(.4, 1.1), loud=i > 5)
for j, (inst, n) in enumerate([("tuba", "D2"), ("tbn", "A2"), ("tbn", "D3"), ("horn", "A3"), ("tbn", "Eb3"), ("horn", "Eb4")]):
    t = real + .18 * j; s.note(inst, n, t, end28 - t, g=.6, swell=(.15, 1.4), glide=1.0, att=.35, rel=.004, loud=True)
t, i = real, 0
while t < end28 - .05:
    s.drum(hc.BD % ("f_1" if i < 4 else "ff_1") if i % 2 == 0 else hc.GIANT % "mf_1", t, .45 + .06 * i); t += max(.2, .45 - .035 * i); i += 1
s.end()

OUT = OUT[:int(END * SR)]
peak = np.abs(OUT).max(); SCALE = min(1.0, .89 / peak); OUT *= SCALE
tmp = "/tmp/karakoncolos-score.wav"; wavfile.write(tmp, SR, OUT.astype(np.float32))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "5", HERE + "/score.ogg"], check=True)
json.dump({"scale": round(float(SCALE), 4), "lullaby": {"beat": round(LULL_BEAT, 4), "wrongNote": LULL_WRONG, "stop": round(stopL, 3)},
           "segments": [[n, round(a, 3), round(b, 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"))
for r in ROWS: print(f"{r[0]:30s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]} dB")
print("score.ogg", round(len(OUT) / SR, 2), "s, scale", round(float(SCALE), 3), "| lullaby beat", round(LULL_BEAT, 3), "wrong note index", LULL_WRONG)
