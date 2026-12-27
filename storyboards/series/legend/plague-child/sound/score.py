#!/usr/bin/env python3
# Pesta, the plague child: THE SCORE (A1). Recorded instruments only (VSCO 2 CE + VCSL, both CC0): no synth, no hum, no pad, no choir, no whoosh.
# THE TUNE (my own, "Pestvisan", 8 bars of 3/4, slow polska, A minor with a raised fourth (D#) in bar 3; G# leads home in bar 7). Eighths, 6 to a bar:
#   1 E4(2) A4(3) B4(1) | 2 C5(3) B4(2) A4(1) | 3 D#5(3) E5(2) C5(1) | 4 B4(3) E4(3) | 5 = 1 | 6 C5(3) E5(2) D5(1) | 7 C5(3) B4(2) G#4(1) | 8 A4(6)
#   The third note (B4, always the last note of a bar) is the one that goes a little flat in 11. In the morning (19, 33) C becomes C#: the same tune, major.
# Instruments: fiddle = VSCO solo violin Arco Vib (bowed, short bows, one bow per note); drone = the open strings A3 / E4 in short soft bows (as a nyckelharpa drones, bowed, never a held synth note);
#   fiddle 2 = violin section susVib, a diatonic third below; kantele = VCSL bowed psaltery, PLUCKED (nearest set has to a kantele); harp = VCSL folk harp; cello = VSCO cello section susvib; cello pizz; frame drum = VCSL.
#   python3 storyboards/series/legend/plague-child/sound/score.py [out/instruments]
#   instruments: git clone --depth 1 --filter=blob:none --sparse https://github.com/sgossner/VSCO-2-CE out/instruments/vsco ; same for sgossner/VCSL -> out/instruments/vcsl ;
#   git sparse-checkout set --no-cone Strings "VSCO 1 Percussion/drums/bass" "VSCO 1 Percussion/drums/other/ethnic/giant" Percussion/Timpani   (VCSL: "Chordophones/Composite Chordophones/Folk Harp"
#   "Chordophones/Zithers/Psaltery, Bowed and Plucked" "Membranophones/Struck Membranophones/Frame Drum"); needs scipy + numpy.
# -> sound/score.ogg + sound/score.json (scale, segments). Every position comes from timing.json (marks, words, shots); nothing here is a typed board time.
# THE IDEA: her "Shall I" cuts the music dead: every passage here ends before the girl's first word (L01, L08, L12, L21, L26, L35); the mix gates beds and effects at the same six moments (CUTS in pesta-mix.mjs).
import importlib.util, json, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END, M, LN = TJ["end"], TJ["marks"], TJ["lines"]
S = lambda n, s=0.0: SH[n]["t0"] + s
E = lambda n, s=0.0: SH[n]["t1"] + s
VS = lambda i, s=0.0: LN[i]["words"][0][1] + s
VE = lambda i, s=0.0: LN[i]["voEnd"] + s
WD = lambda i, k, s=0.0: LN[i]["words"][min(k, len(LN[i]["words"]) - 1)][1] + s
def mk(k, i=0, s=0.0): v = M[k]; return (v[i] if isinstance(v, list) else v) + s
V2 = "../vcsl/"
hc.INST.update({
    "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12), "czp": ("Strings/Cello Section/pizzT", r"_([A-G]#?\d)_(v\d)_RR1", "v1", "v2", 12),
    "vas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vno": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)", "p", "f", 0),
    "vls": ("Strings/Violin Section/susVib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "psp": (V2 + "Chordophones/Zithers/Psaltery, Bowed and Plucked/Pluck", r"_([A-G]#?\d)_()", "", "", 12)})
hc.PLUCK |= {"cbp", "czp", "psp"}
USE = ["harp", "vln", "vla", "vc", "cb", "vcs", "cbs", "spc", "cbp", "czp", "vas", "vno", "vls", "psp"]
hc.INST = {k: hc.INST[k] for k in USE}
bank = hc.Bank((sys.argv[1] if len(sys.argv) > 1 else ROOT + "/out/instruments") + "/vsco")
FD = lambda s: V2 + "Membranophones/Struck Membranophones/Frame Drum/HDrumL_%s_Sum.wav" % s

def done(c, dead=False, wet=.17):
    """like Cue.done, but the room is a parameter: wet=.04 is dry and close"""
    n = int(1.3 * SR); ir = np.random.RandomState(5).randn(n, 2) * np.exp(-np.arange(n) / SR * 4.5)[:, None]; ir = sosfilt(butter(2, [220, 5000], "band", fs=SR, output="sos"), ir, axis=0); ir /= np.sqrt((ir ** 2).sum(0))
    x = c.x + wet * np.stack([fftconvolve(c.x[:, k], ir[:, k])[:len(c.x)] for k in (0, 1)], 1); x = sosfilt(butter(2, 34, "high", fs=SR, output="sos"), x, axis=0)[:int(c.sec * SR)]
    k = int((.006 if dead else min(1.2, c.sec / 4)) * SR); x[-k:] *= np.linspace(1, 0, k)[:, None]; return x

seed = [83]
def rnd():
    seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
OUT, ROWS = np.zeros(int((END + 4) * SR)), []
class Seg:
    """one passage: t0 on the board; stop = everything damped there; db = level of its loudest 400 ms; wet = room"""
    def __init__(s, name, t0, length, db, stop=None, damp=.05, wet=.17): s.name, s.t0, s.db, s.stop, s.damp, s.wet = name, t0, db, stop, damp, wet; s.c = hc.Cue(bank, (stop - t0) if stop else length)
    def note(s, inst, n, t, dur, g=.5, hum=True, **k):
        u = max(0, t - s.t0 + (.012 * rnd() if hum else 0))
        if u < s.c.sec - .02 and dur > .02: s.c.note(inst, n, u, dur, g=g * (1 + .1 * rnd() if hum else 1), **k)
    def drum(s, p, t, g=.8, **k):
        if t - s.t0 < s.c.sec - .02: s.c.drum(p, max(0, t - s.t0), g, **k)
    def end(s):
        x = done(s.c, bool(s.stop), s.wet).mean(1)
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
def HIT(name, t, stop, db, low=("A1", "E2", "A2"), damp=.05, fall=.3):
    """a low drum hit: bass drum, giant drum, timpani, and low cello / bass for the body (no brass, no stab)"""
    s = Seg(name, t, 0, db, stop=stop, damp=damp, wet=.1); d = stop - t
    s.drum(hc.BD % "fff_1", t, 1.0); s.drum(hc.GIANT % "ff_1", t, .8); s.drum(hc.TIMP % (2, "v4"), t, .6)
    for n in low: s.note("vcs", n, t, d, g=.7, swell=(1.3, fall), att=.004, rel=.02, loud=True, hum=False)
    return s

# ---------------- THE TUNE
BARS = [[("E4", 2), ("A4", 3), ("B4", 1)], [("C5", 3), ("B4", 2), ("A4", 1)], [("D#5", 3), ("E5", 2), ("C5", 1)], [("B4", 3), ("E4", 3)],
        [("E4", 2), ("A4", 3), ("B4", 1)], [("C5", 3), ("E5", 2), ("D5", 1)], [("C5", 3), ("B4", 2), ("G#4", 1)], [("A4", 6)]]
ROOT_ = ["A2", "A2", "A2", "E2", "A2", "F2", "E2", "A2"]                   # bass note of each bar
ARP = [[0, 7, 12, 16], [0, 7, 12, 15], [0, 7, 12, 16], [0, 7, 11, 16], [0, 7, 12, 16], [0, 7, 12, 16], [0, 7, 11, 16], [0, 7, 12, 16]]  # intervals over the bass, bar by bar
SCALE = [9, 11, 0, 2, 4, 5, 7]                                              # A minor, D# counts as D
def below(m, k=2):
    """a diatonic third (k=2 scale steps) below midi m"""
    pc = m % 12; z = min(range(7), key=lambda j: min((pc - SCALE[j]) % 12, (SCALE[j] - pc) % 12)); n = z - k
    return m - ((SCALE[z] - SCALE[n % 7]) % 12)
def nm(n, major=False, flat=0.):
    m = midi(n) + flat
    return m + (1 if major and n[0] == "C" and n[1] != "#" else 0)
def tune(prefix, a, bar, layers, db, bars=range(8), stops=None, major=False, flat=False, damp=.04, wet=.17):
    """the tune from time a, `bar` seconds a bar, the bars in `bars` one after the other; layers: fid fi2 dro kan harp cel pzz drm;
    stops = {layer: second where it is gone mid-note}; flat = the third note of every bar a little too low (11)"""
    stops = stops or {}; e = bar / 6; OFF = dict(fid=0, fi2=-4, dro=-8, kan=-3, harp=-5, cel=-6, pzz=-7, drm=-9)
    for Ly in layers:
        stop = stops.get(Ly); s = Seg(f"{prefix} {Ly}", a, len(bars) * bar + 3, db + OFF[Ly], stop=stop, damp=damp, wet=wet)
        for i, b in enumerate(bars):
            T = a + i * bar
            if stop and T > stop - .03: continue
            p = 0
            for j, (n, k) in enumerate(BARS[b]):
                long = (b == 7 and k == 6); fl = -.42 if flat and j == 2 else 0.
                m = nm(n, major, fl)
                if Ly == "fid": s.note("vno", m, T + p * e, k * e + (.05 if p + k < 6 else 0), g=.9, swell=(.8, 1.) if k > 2 else (.9, .9), att=.06, rel=.14 if not long else .5, hum=not flat)
                elif Ly == "fi2": s.note("vls", below(int(round(m))), T + p * e + .01, k * e + (.04 if p + k < 6 else 0), g=.8, swell=(.8, 1.), att=.09, rel=.14 if not long else .5, hum=True)
                elif Ly == "kan" and (j < 2 or b % 2 == 0): s.note("psp", m, T + p * e, k * e * 1.2, g=.9, att=.001, rel=.5, hum=True)
                p += k
            if Ly == "dro":       # the open strings, bowed in short bows: A3 on the first half bar, E4 on the second (nyckelharpa), one soft bow each
                s.note("vno", "A3", T, bar * .5, g=.7, swell=(.6, 1.), att=.1, rel=.12, hum=False); s.note("vno", "E4", T + bar * .5, bar * .5, g=.6, swell=(.6, 1.), att=.1, rel=.12, hum=False)
            elif Ly == "harp":
                r = midi(ROOT_[b])
                for q, iv in enumerate(ARP[b]):
                    if b == 7 and q > 1: continue
                    s.note("harp", r + iv, T + q * 1.5 * e, bar * .6, g=.55 - .04 * (q % 2), att=.001, rel=.5, hum=True)
            elif Ly == "cel": s.note("vcs", ROOT_[b], T, bar * 1.0, g=.8, swell=(.7, 1.), att=.12, rel=.2, hum=False)
            elif Ly == "pzz":
                s.note("cbp", ROOT_[b], T, bar * .5, g=1., att=.001, rel=.25, loud=True, hum=True)
                if b != 7: s.note("cbp", up(ROOT_[b], 7), T + 3 * e, bar * .35, g=.6, att=.001, rel=.25, hum=True)
            elif Ly == "drm":
                s.drum(FD("Hit_v2_rr1"), T, .9, dur=1.1, fade=.25)
                if b != 7: s.drum(FD("HitMuted_v2_rr1"), T + 3 * e, .5, dur=.8, fade=.2)
        s.end()

# ================= 1: nothing at all
# 2: one plucked string, kind (the neighbour bends down to her): a harp A4 and the cello pizz a twelfth under it
t = S(2, -.04); s = Seg("2 one plucked string", t, 3.0, -24, wet=.2); s.note("harp", "A4", t, 2.2, g=.7, att=.001, rel=.9, hum=False); s.note("czp", "A3", t, 1.2, g=.4, att=.001, rel=.4, hum=False); s.end()
# 3: one high bow harmonic that bends a quarter tone flat with the smile
a, b = mk("wide3", 0, 0), mk("turn3", 1); s = Seg("3 high harmonic", a, 0, -30, stop=b, damp=.1); bows(s, "vno", "A6", a, b, step=1.4, g=.5, lo=.55, bend=-.5, att=.12, rel=.1); s.end()
# 4: only the two SWISHes
# 5: one low bowed note grows from twist5, a low drum on drum5, which rings out to the end of the shot
a, d = mk("twist5", 0), mk("drum5"); s = Seg("5 low bow grows", a, 0, -24, stop=d, damp=.01, wet=.1); bows(s, "cbs", "A1", a, d, step=.5, g=.8, lo=.15, att=.2, rel=.01, loud=True); bows(s, "vcs", "A2", a, d, step=.5, g=.5, lo=.15, att=.2, rel=.01); s.end()
HIT("5 drum", d, E(5), -15, damp=.25, fall=.2).end()
# 6: silence (wind)
# 7: a low cello pulse between the knocks: one soft note in each gap, then on at the same step until the door
K = M["KNOCK"]; gap = K[1] - K[0]; pts = [K[0] + gap / 2, K[1] + gap / 2]; t = pts[1] + gap
while t < mk("door8") - .12: pts.append(t); t += gap
for k, t in enumerate(pts):
    s = Seg(f"7 pulse {k + 1}", t, .5, -24 - 1.2 * k, stop=t + .3, damp=.1, wet=.1); s.note("vcs", "A2", t, .3, g=.8, att=.04, rel=.1, hum=False); s.note("cbs", "A1", t, .3, g=.5, att=.04, rel=.1, hum=False); s.end()
# 8: warm soft fiddle, two bars of the tune, as if all were well (fiddle + the open-string drone + a harp)
a = mk("door8", 0, .22); tune("8", a, 1.12, ["fid", "dro", "harp"], -24, bars=range(2), stops=dict(fid=a + 2.7, dro=a + 2.7, harp=a + 2.7), damp=.3)
# 9: a creeping low tremolo under the end of Mom's line, dead at the girl's first word (Shall I)
a, z = VE("L07", -.35), VS("L08", -.05); s = Seg("9 creeping tremolo", a, 0, -26, stop=z, damp=.012, wet=.1)
s.note("vc", "A1", a, z - a, g=.9, swell=(.12, 1.4), att=.4, rel=.005, loud=True, hum=False); s.note("cb", "A1", a + .1, z - a - .1, g=.7, swell=(.12, 1.4), att=.4, rel=.005, hum=False); s.end()
# 10: plucked low strings, hesitant: a note, a longer wait, two close together, a wait; stops at gulp10
a, z = S(10, .12), mk("gulp10"); s = Seg("10 hesitant plucks", a, 0, -24, stop=z, damp=.02, wet=.1); t = a
for k, (n, w) in enumerate([("A1", .55), ("E2", .3), ("A1", .78), ("C2", .5), ("A1", .6)]):
    s.note("cbp", n, t, .8, g=1., att=.001, rel=.3, loud=True, hum=False); s.note("czp", up(n, 12), t + .01, .5, g=.35, att=.001, rel=.2, hum=False); t += w
s.end()
# 11: THE TUNE on one string alone, low, slow, dry, close; the third note of every bar a little too low; it runs into the first word of 12 and is cut there
a = mk("tune11"); bar = 1.2
s = Seg("11 the tune on one string", a, 0, -24, stop=VS("L12", -.05), damp=.012, wet=.04); e = bar / 6
for i in range(4):
    p = 0
    for j, (n, k) in enumerate(BARS[i]):
        s.note("vcs", midi(n) - 12 + (-.42 if j == 2 else 0), a + i * bar + p * e, k * e * .93, g=.9, swell=(.8, 1.), att=.05, rel=.1, hum=False); p += k
s.end()
# 12: the question stops everything; no music (the pot and the fire come back with the spoon)
# 13: a tremolo under Elsa that falls to one kind fiddle note at hands13
a, z = S(13, .05), mk("hands13", 0, -.05); s = Seg("13 tremolo falls", a, 0, -27, stop=z, damp=.2, wet=.1); s.note("vla", "A2", a, z - a, g=.9, swell=(1.2, .1), att=.1, rel=.02, hum=False); s.note("vc", "A1", a, z - a, g=.7, swell=(1.2, .1), att=.1, rel=.02, hum=False); s.end()
# 13-15: from hands13 the kind note IS the first note of the tune, hummed by one fiddle very softly for Mom; it is cut in mid-phrase at stop15
h = mk("hands13"); tune("13", h, 1.3, ["fid"], -31, bars=range(4), stops=dict(fid=mk("stop15")), damp=.02, wet=.12)
# 14: bass pizzicato walks: three steps and a rest, the rest as long as a step
a = S(14, .12); z = E(14, -.05); s = Seg("14 pizz walk", a, 0, -23, stop=z, damp=.05, wet=.1); q = .62; t, k = a, 0
while t < z - .1:
    if k % 4 != 3: n = ["A1", "B1", "C2"][k % 4]; s.note("cbp", n, t, q, g=1., att=.001, rel=.3, loud=True, hum=False); s.note("czp", up(n, 12), t + .01, q * .5, g=.3, att=.001, rel=.2, hum=False)
    t += q; k += 1
s.end()
# 16: a warm chord (A minor, in the room) from Mom's smile; one wrong note (Bb) enters at look16 and stays
a, z = mk("touch16", 0, -2.2), E(16, -.03); s = Seg("16 warm chord", a, 0, -26, stop=z, damp=.08)
for i, n in [("vcs", "A2"), ("vcs", "E3"), ("vas", "A3"), ("vas", "C4"), ("vls", "E4")]: bows(s, i, n, a, z, step=1.6, g=.5, lo=.4, att=.3, rel=.12)
s.end()
w = mk("look16"); s = Seg("16 the wrong note", w, 0, -26, stop=z, damp=.05); bows(s, "vno", "Bb4", w, z, step=.7, g=.6, lo=.5, att=.06, rel=.06); s.end()
# 17: high harmonics, glassy, like ice, one new bow each, thin; stop short of 18
a, z = S(17, .05), E(17, -.05); s = Seg("17 ice harmonics", a, 0, -29, stop=z, damp=.2)
for t, n, d in [(a, "E6", 1.3), (a + 1.0, "B6", 1.3), (a + 1.9, "A6", 0)]:
    if d: s.note("vno", n, t, d, g=.6, swell=(.5, 1.), att=.25, rel=.4, hum=False)
bows(s, "vno", "A6", a + 1.9, z, step=.8, g=.5, lo=.4, bend=-.2, att=.15, rel=.1); s.end()
# 18: heart-like low plucks (lub-dub, a pause) until the girl's Shall I
a, z = S(18, .02), VS("L21", -.05); s = Seg("18 heart plucks", a, 0, -24, stop=z, damp=.01, wet=.1); t = a; k = 0
while t < z - .05:
    s.note("cbp", "A1", t, .5, g=1., att=.001, rel=.25, loud=True, hum=False); s.note("cbp", "A1", t + .2, .5, g=.7, att=.001, rel=.25, hum=False); t += .95 + .08 * (k % 2); k += 1
s.end()
# 19: one kind bar of the tune, in major (A major chord under it), starting after Mom's "Yes, darling"
a = VE("L22", .05); tune("19", a, E(19) - a, ["fid", "harp", "cel"], -26, bars=[0], major=True, stops=dict(fid=E(19), harp=E(19), cel=E(19)), damp=.04)
# 20: slam and bolt each get a low drum hit; then a rush of low strings that begins to laugh into relief; cut to nothing at see21
HIT("20 slam", mk("slam20"), mk("slam20") + .45, -17, damp=.12, fall=.25).end(); HIT("20 bolt", mk("bolt20"), mk("bolt20") + .35, -22, low=("E2", "A2"), damp=.1, fall=.25).end()
a, z = mk("chair20"), mk("see21", 0, -.03); s = Seg("20 rush into relief", a, 0, -22, stop=z, damp=.02, wet=.14); n0 = midi("A2"); k = 0; t = a
while t < mk("laugh20"):
    s.note("spc", n0 + [0, 2, 3, 5, 7, 8, 10, 12][k % 8], t, .12, g=.8, att=.002, rel=.05, loud=True, hum=False); t += .1 - .004 * k; k += 1
for j, (i, n) in enumerate([("vcs", "A2"), ("vcs", "E3"), ("vas", "A3"), ("vas", "C#4")]): bows(s, i, n, mk("laugh20"), z, step=.8, g=.5, lo=.4, att=.12, rel=.06)
s.end()
# 21: nothing at see21; a bowed scrape rises over grab21 (a violin section, tremolo, glissando up) and is cut at behind22
a, z = mk("grab21", 0), S(22, -.03); s = Seg("21 rising scrape", a, 0, -23, stop=z, damp=.012, wet=.1)
s.note("vln", "G4", a, z - a, g=.9, swell=(.15, 1.4), glide=9, att=.1, rel=.005, loud=True, hum=False); s.note("vla", "D3", a + .05, z - a - .05, g=.7, swell=(.15, 1.3), glide=7, att=.1, rel=.005, hum=False); s.end()
# 22: silence at behind22; one low string enters under her line and goes on through 23, darker
a, z = WD("L23", 3, 0), E(23, -.07); s = Seg("22-23 one low string", a, 0, -26, stop=z, damp=.3, wet=.1); bows(s, "cbs", "A1", a, z, step=1.1, g=.7, lo=.35, att=.35, rel=.12, loud=True); s.end()
b = mk("low23"); s = Seg("23 darker", b, 0, -27, stop=z, damp=.3, wet=.1); bows(s, "vcs", "Eb2", b, z, step=1.2, g=.6, lo=.35, att=.3, rel=.12); s.end()
# 24: the tune, very soft, on harp only
a = S(24, .1); tune("24", a, 1.3, ["harp"], -27, bars=range(2), stops=dict(harp=E(24, -.05)), damp=.2, wet=.2)
# 25: the strings climb in half steps from take25, wider and wider (a low voice down, two up), a drum pulse; dead at the girl's Shall I; they come back after the question and climb on until jump26
def climb(a, z, k0):
    s = Seg(f"25 climb {k0}", a, 0, -21 + .25 * k0, stop=z, damp=.012, wet=.1); st = .42; t = a; k = k0
    while t < z - .08:
        d = min(st, z - t); lo, hi = midi("A3") - k, midi("A3") + k
        s.note("vcs", lo - 12, t, d + .05, g=.6, swell=(.5, 1.1), att=.06, rel=.04, hum=False); s.note("vls", hi, t, d + .05, g=.5, swell=(.5, 1.1), att=.06, rel=.04, hum=False)
        if k >= 2: s.note("vno", hi + 7, t, d + .05, g=.4, swell=(.5, 1.1), att=.06, rel=.04, hum=False)
        s.drum(FD("Hit_v2_rr1"), t, .8 if k % 2 == 0 else .4, dur=.6, fade=.1); t += st; k += 1
    s.end(); return k
k1 = climb(mk("take25"), WD("L26", 6, -.05), 0); climb(VE("L26", .04), mk("jump26"), k1)
# 26: all stops at jump26. 27: no music, only the sounds.
# 28: one cello note per name she looks at; stops at who28
z = mk("who28", 0, -.02)
for k, (t, n) in enumerate(zip(M["eyes28"], ["D2", "A2"])):
    s = Seg(f"28 cello {k + 1}", t, 0, -24 - k, stop=z, damp=.012, wet=.1); bows(s, "vcs", n, t, z, step=.9, g=.7, lo=.45, att=.12, rel=.08); s.end()
# 29: low, tender, two strings (cello and viola), under "One word, and Elsa could save herself"
a, z = S(29, .35), E(29, -.05); s = Seg("29 two strings", a, 0, -26, stop=z, damp=.25, wet=.12); bows(s, "vcs", "A2", a, z, step=1.5, g=.6, lo=.4, att=.3, rel=.12); bows(s, "vas", "E3", a + .15, z, step=1.5, g=.5, lo=.4, att=.3, rel=.12); s.end()
# 30: silence from the start; after "Mama." nothing until Mom's "Yes, darling?"; then the whole tune, all instruments, warm, across the cut into 31, thinned string by string until only the scrape is left
a = mk("tune30"); bar = 1.0; sc = mk("scrape31", 1, 0); LAY = ["fid", "fi2", "dro", "kan", "harp", "cel", "pzz", "drm"]
tune("30", a, bar, LAY, -20, stops=dict(drm=S(31, .6), pzz=S(31, 1.0), cel=S(31, 1.7), harp=S(31, 2.3), kan=S(31, 2.9), fi2=S(31, 3.4), dro=S(31, 3.8), fid=mk("scrape31", 1, -.9)), damp=.3)
# 32: one bird (an effect). 33: the tune, light, plucked, morning (major), stops with the spoon at stop34
a, z = S(33, .12), mk("stop34"); tune("33", a, 1.0, ["kan", "harp"], -27, bars=range(4), major=True, stops=dict(kan=z, harp=z), damp=.04, wet=.2)
# 34: nothing under her last line. 35: one very soft, very high harmonic from the eyes, stopped at black
a, z = mk("eyes35"), mk("black"); s = Seg("35 high harmonic", a, 0, -31, stop=z, damp=.01); bows(s, "vno", "E6", a, z, step=1.5, g=.5, lo=.7, att=.2, rel=.1); s.end()

OUT = OUT[:int(END * SR)]; g = min(1.0, .89 / np.abs(OUT).max()); tmp = f"{ROOT}/out/legend-pc/score.wav"; os.makedirs(os.path.dirname(tmp), exist_ok=True); wavfile.write(tmp, SR, (OUT * g).astype(np.float32))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "5", f"{HERE}/score.ogg"], check=True)
json.dump({"scale": round(float(g), 4), "segments": [[n, round(a, 3), round(b, 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in ROWS: print(f"{r[0]:28s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]} dB")
print("scale", g)
