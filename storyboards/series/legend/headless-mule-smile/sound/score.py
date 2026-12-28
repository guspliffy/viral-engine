#!/usr/bin/env python3
# The Headless Mule ("If I ask you to smile, it isn't me"): THE SCORE. Recorded instruments only, all CC0: no synth, no hum, no choir; every held note has a new bow.
#   nylon guitar: FreePats Spanish classical guitar (CC0) https://github.com/freepats/spanish-classical-guitar | strings, brass, drums: VSCO 2 CE (CC0) https://github.com/sgossner/VSCO-2-CE | bowed psaltery, bowed cymbal and iron, gong, triangle, frame and slit drum: VCSL (CC0) https://github.com/sgossner/VCSL
#   get them: git clone --depth 1 <address> out/instruments/{freepats-gtr,vsco,vcsl} (vcsl: a sparse checkout of the folders named below will do); needs numpy, scipy
#   nice -n 19 python3 storyboards/series/legend/headless-mule-smile/sound/score.py [out/instruments]
# -> sound/gtr.ogg (THE GUITAR = GRANDMA), sound/orch.ogg (strings, brass, blows), sound/pulse.ogg (low drums), sound/score.json. Every position comes from timing.json; then run hs-mix.mjs.
# THE LULLABY, own tune, G major, 3/4, 8 bars:  B D B | E - C | A C A | D - B | G B G | C - A | D E F# | G
#   0.0: once through, its last note is the string that SNAPS ("Lock me in!") | 13-14: only its first two bars, the top note E a whole tone too high (F#) every time | 15: one string melts
#   20-21: complete and right, warm strings with it; the last note would fall exactly on white22: it is missing | black: that G, alone; it rings on into second 0.0
# VSCO has no solo cello: the lonely line is the cello section, soft, with one bass playing high in it.
import glob, importlib.util, json, os, subprocess, sys, warnings
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt
warnings.filterwarnings("ignore")
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END, BLACK = TJ["end"], TJ["black"]; Q = TJ["cues"]
S = lambda n, s=0.0: SH[n]["t0"] + s
E = lambda n, s=0.0: SH[n]["t1"] + s
def FR(n, k, s=0.0): return next(f[1] for f in SH[n]["framings"] if f[0] == k) + s
def wrd(i, word): l, w = TJ["lines"][i]["words"], word.lower(); return next((v for v in l if v[0].lower().strip(".,!?") == w), None) or next(v for v in l if v[0].lower().startswith(w))
def W(i, word, s=0.0): return wrd(i, word)[1] + s
def VE(i, s=0.0): return TJ["lines"][i]["voEnd"] + s
VO0 = lambda i, s=0.0: TJ["lines"][i]["voiced"][0][0] + s

INS = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else ROOT + "/out/instruments"; os.makedirs(INS + "/gtr", exist_ok=True)
for f in glob.glob(INS + "/freepats-gtr/samples/*.flac"):
    o = f"{INS}/gtr/{os.path.basename(f)[:-5]}.wav"
    if not os.path.exists(o) and "/A1." not in f: subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f, "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", o], check=True)
hc.INST.update({
    "gtr": ("../gtr", r"^([A-G]#?\d)()", "", "", 0),
    "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12), "czp": ("Strings/Cello Section/pizzT", r"_([A-G]#?\d)_(v\d)_RR1", "v1", "v2", 12),
    "cbn": ("Strings/Solo Contrabass/SusNV", r"_([A-G]#?\d)_(v\d)", "v1", "v3", 12), "spa": ("Strings/Viola Section/spic", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12),
    "vas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vns": ("Strings/Violin Section/susVib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vno": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)", "p", "f", 0),
    "tbs": ("Brass/Tenor Trombone/stac", r"_stac_([A-G]#?\d)_(v\d)_rr1", "v2", "v4", 12), "tus": ("Brass/Tuba/stac", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12),
    "tbn": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "horn": ("Brass/F Horn/sus", r"_sus_([A-G]#?\d)_(v\d)", "v1", "v2", 12)})
hc.PLUCK |= {"gtr", "cbp", "czp", "spa", "tbs", "tus"}
hc.INST = {k: hc.INST[k] for k in "gtr psb vln vla vc cb vcs cbs cbn spc cbp czp spa vas vns vno tbs tus tbn horn".split()}
bank = hc.Bank(INS + "/vsco")
CLAVE, LOG = "Percussion/Claves1_Hit_v%d_rr1_Sum.wav", "Percussion/LogDrumLo_MedM_v%d_rr1_Sum.wav"
STICK, HAND = "VSCO 1 Percussion/drums/other/ethnic/giant/sticks/EthnicLargeSticks_hit_%s.wav", "VSCO 1 Percussion/drums/other/ethnic/giant/hand/EthnicLargeHand_hit_%s.wav"
VI = hc.V2 + "Idiophones/Struck Idiophones/"; BOWC, BOWI, SWELL, TRI = VI + "Suspended Cymbal 1/susCymb1_bow_%d.wav", VI + "Brake Drum/BrakeDrum%d_Bowed_rr%d_Mid.wav", VI + "Suspended Cymbal 1/susCymb1_cresc_%s.wav", VI + "Triangles/Triangle6_HitM_v2_rr1_Mid.wav"

seed = [57]
def rnd(): seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
N = int(round(END * SR)); STEMS = {k: np.zeros((N + 4 * SR, 2)) for k in ("gtr", "orch", "pulse")}; ROWS = []
def lay(stem, t0, x, wrap=False):                                      # what begins before 0.0 is written to the end of the film
    o = STEMS[stem]; i = int(round(t0 * SR))
    if i < 0: o[N + i:N] += x[:-i]; x = x[-i:]; i = 0
    n = min(len(x), N - i); o[i:i + n] += x[:n]; r = x[n:]                      # what rings beyond the end rings on over second 0.0
    if len(r) and wrap: m = min(len(r), N); o[:m] += r[:m]
class Seg:
    """one passage: t0 on the board; stop = everything damped there (dead); db = level of its loudest 400 ms; pres = more of the bow and the wood (450-3200 Hz): low strings must be heard on a phone; dense = a soft limit"""
    def __init__(s, name, t0, length, db, stop=None, damp=.05, stem="orch", pres=0., dense=0.):
        s.pres, s.dense, s.name, s.t0, s.db, s.stop, s.damp, s.stem = pres, dense, name, t0, db, stop, damp, stem; s.wrap = False; s.c = hc.Cue(bank, (stop - t0) if stop else length)
    def note(s, inst, n, t, dur, g=.5, hum=True, **k):
        u = max(0, t - s.t0 + (.012 * rnd() if hum else 0))
        if u < s.c.sec - .02 and dur > .02: s.c.note(inst, n, u, dur, g=g * (1 + .1 * rnd() if hum else 1), **k)
    def drum(s, p, t, g=.8, **k):
        if t - s.t0 < s.c.sec - .02: s.c.drum(p, max(0, t - s.t0), g, **k)
    def end(s):
        x = s.c.done(bool(s.stop))
        if s.pres: x = x + s.pres * sosfiltfilt(butter(1, [450, 3200], "band", fs=SR, output="sos"), x, axis=0)
        if s.stop: x = x[:int((s.stop - s.t0) * SR)]; k = min(len(x), int(s.damp * SR)); x[-k:] *= np.linspace(1, 0, k)[:, None] ** 2
        if s.dense: x = np.tanh(x * s.dense / np.abs(x).max()) / np.tanh(s.dense)
        w = int(.4 * SR); m = x.mean(1); e = np.convolve(m * m, np.ones(w) / w, "same"); x = x * 10 ** (s.db / 20) / (np.sqrt(e.max()) + 1e-12)
        lay(s.stem, s.t0, x, s.wrap); ROWS.append((s.name, s.t0, s.stop or s.t0 + len(x) / SR, s.db))
up = lambda n, k: (midi(n) if isinstance(n, str) else n) + k
def bows(s, inst, n, a, b, step=.8, g=.4, lo=.45, bend=0., g1=None, **k):
    """one note held from a to b, but never a hold: a new bow every `step` seconds, each swells; bend = semitones over the whole length; g1 = strength at the end"""
    m = up(n, 0); t = a
    while t < b - .08:
        d = min(step * (1 + .12 * rnd()), b - t); u, v = (t - a) / (b - a), (t + d - a) / (b - a)
        s.note(inst, m + bend * u, t, d + (.06 if t + d < b - .08 else 0), g=g + ((g1 or g) - g) * u, swell=(lo, 1.1), glide=bend * (v - u), hum=False, **{"att": .09, "rel": .09, **k}); t += d
def low(name, a, b, db, n="D2", bend=0., g1=.75, damp=.03, step=.75, pres=1.8, third=None):      # the thing: solo bass and cellos on one low note, a new bow all the time
    s = Seg(name, a, 0, db, stop=b, damp=damp, pres=pres); bows(s, "cbs", n, a, b, step=step, g=.6, lo=.4, g1=g1, loud=True, bend=bend, att=.1); bows(s, "vcs", n, a, b, step=step * 1.3, g=.35, lo=.35, bend=bend)
    if third: bows(s, "vas", third, a, b, step=step * 1.6, g=.2, lo=.2, bend=bend)
    s.end()
def HIT(name, t, stop, db, top=("Db4", "D4", "G4", "Ab4"), low=("C2", "Db2", "F#2"), drum=1., damp=.03, wood=.6, dense=0.):
    t -= .010; s = Seg(name, t, 0, db, stop=stop, damp=damp, dense=dense)                       # the drum head answers late: the blow itself falls on the cue
    s.drum(hc.GIANT % "ff_1", t, drum); s.drum(hc.BD % "fff_1", t, .9 * drum); s.drum(hc.TIMP % (2, "v4"), t, .5); s.drum(CLAVE % 3, t, wood, dur=.25, rate=.7, fade=.15); s.drum(STICK % "fff_1", t + .003, .7)
    for n in low: s.note("vc", n, t, stop - t, g=.9, swell=(1.4, .5), att=.003, rel=.02, loud=True, hum=False); s.note("spc", n, t, .4, g=.8, att=.001, loud=True, hum=False)
    for j, n in enumerate(top): s.note("vla", n, t, stop - t, g=.55, swell=(1.4, .35), att=.003, rel=.02, loud=True, hum=False, pan=(j - 1.5) * .3)
    for i, n in [("tus", "C2"), ("tbs", "C3"), ("tbs", "Db3"), ("tbs", "F#3")]: s.note(i, n, t, .45, g=.7, att=.001, rel=.03, loud=True, hum=False)
    s.end()
BEATS = []
def pulse(a, b, bpm, db, bpm1=None, dub=.5, hard=0., pluck=1., notes=("D2", "D2", "Eb2", "D2"), name=None):
    """low drum and low plucked string: a heart; pluck 0 = the drum alone; stops dead at b"""
    s = Seg(name or f"pulse {bpm}", a - .008, 0, db, stop=b, damp=.03, stem="pulse", pres=1.2); t, k = a, 0
    while t < b - .1:
        q = 60 / (bpm + ((bpm1 or bpm) - bpm) * (t - a) / max(.1, b - a)); n = notes[k % len(notes)]; BEATS.append(round(t, 3)); v = "f_1" if hard > .5 else "mp_1"
        s.drum(hc.BD % v, t - .008, .5, dur=.9, fade=.3); s.drum(HAND % v, t - .008, .6 + .3 * hard, dur=.6, fade=.2); s.drum(LOG % (3 if hard > .5 else 2), t - .008, .45 * pluck + .15, dur=.3, rate=.8, fade=.2)
        if pluck: s.note("cbp", n, t, min(q, .9), g=.45 * pluck, att=.001, rel=.2, loud=hard > .3, hum=False); s.note("czp", up(n, 12), t, .45, g=.8 * pluck, att=.001, rel=.15, loud=hard > .3, hum=False)
        if dub and t + .34 * q < b - .05: s.drum(hc.BD % "mp_1", t + .34 * q, dub * .7, dur=.6, fade=.2); s.drum(HAND % "p_1", t + .34 * q, .8 * dub, dur=.4, fade=.15)
        t += q; k += 1
    s.end(); return t

# ---- THE LULLABY: bars of (note, beats), and under each bar a bass note and two chord notes on 2 and 3; now and then the bass comes half a beat early (Brazil)
TUNE = [[("B4", 1), ("D5", 1), ("B4", 1)], [("E5", 2), ("C5", 1)], [("A4", 1), ("C5", 1), ("A4", 1)], [("D5", 2), ("B4", 1)], [("G4", 1), ("B4", 1), ("G4", 1)], [("C5", 2), ("A4", 1)], [("D4", 1), ("E4", 1), ("F#4", 1)], [("G4", 3)]]
ACC = [("G2", "D3", "G3"), ("C3", "G3", "E4"), ("D3", "F#3", "C4"), ("B2", "G3", "D4"), ("E2", "G3", "B3"), ("A2", "E3", "C4"), ("D3", "A3", "C4"), ("G2", "D3", "G3")]
def lullaby(s, t0, q, bars=range(8), g=.62, bass=1., chords=1., until=9e9, wrong=0, ring=1.4, shake=0.):
    """the guitar; wrong = semitones its top note E is off; until = nothing begins after it"""
    for k, b in enumerate(bars):
        t = t0 + 3 * k * q; B, c1, c2 = ACC[b]; u = t
        for n, d in TUNE[b]:
            if u < until - .04: s.note("gtr", up(n, wrong if n == "E5" else 0), u + shake * rnd(), d * q + ring, g=g, att=.0015, rel=.45, hum=False, pan=.06)
            u += d * q
        if bass and t < until - .04: s.note("gtr", B, t, 3 * q + .3, g=g * .8 * bass, att=.0015, rel=.35, hum=False, pan=-.12)
        if bass and k % 2 and t + 2.5 * q < until - .04: s.note("gtr", ACC[bars[k + 1]][0] if k + 1 < len(bars) else B, t + 2.5 * q, .5 * q + .06, g=g * .4 * bass, att=.0015, rel=.05, hum=False, pan=-.12)
        for j in (1, 2):
            if chords and t + j * q < until - .04:
                for i, n in enumerate((c1, c2)): s.note("gtr", n, t + j * q + .011 * i, q * 1.25, g=g * (.36 - .06 * (j - 1)) * chords, att=.0015, rel=.12, hum=False, pan=-.05)
def cello(s, notes, t, g=.7, pan=-.1, high=.22):               # the lonely line: soft cellos, one bass playing high in it; every note a bow of its own
    for n, d in notes: s.note("vcs", n, t, d + .1, g=g, swell=(.7, 1.05) if d > .7 else (1, .9), att=.08, rel=.16, hum=False, pan=pan); s.note("cbs", n, t + .01, d + .08, g=g * high, swell=(.6, 1), att=.1, rel=.15, hum=False, pan=pan + .1); t += d
    return t

# ==== 1-3: THE LULLABY, from frame 0, loud; in 2 thinner, only the tune; on "Lock me in!" its string snaps where its last note should have been
SNAP = W("L03", "Lock", -.10); q1 = SNAP / 21; a2 = S(2); s = Seg("1 LULLABY", 0, 0, -12, stop=a2 + .5, damp=.45, stem="gtr"); lullaby(s, 0, q1, range(3), g=.8, until=a2 - .02, ring=1.2)
for i, n in enumerate(("D3", "G3", "D4")): s.note("gtr", n, .004 + .012 * i, 1.3, g=.42, att=.0015, rel=.5, hum=False)          # the first beat: a full chord
s.end()
s = Seg("2-3 lullaby, thinner", a2 - .02, 0, -18, stop=SNAP, damp=.006, stem="gtr"); n0 = 0
for b, bar in enumerate(TUNE[:7]):
    u = 3 * b * q1
    for n, d in bar:
        if u >= a2 - .02: s.note("gtr", n, u + (.012 * rnd() if u > S(3) else 0), d * q1 + .7, g=.5 + .25 * (u > S(3)), att=.0015, rel=.3, hum=False)
        u += d * q1
    if 3 * b * q1 >= a2 and b % 2 == 0: s.note("gtr", ACC[b][0], 3 * b * q1, 2.5 * q1, g=.35, att=.0015, rel=.3, hum=False)
s.end()
# under it, from the slide to her shadow on: one low cello that bends, wrong
a, f, z = Q["slide1"][0], Q["flare1"], S(2, .25); s = Seg("1 a low cello bends", a, 0, -17.5, stop=z, damp=.2, pres=1.8)
for i, n, g, p in (("vcs", "D3", .5, -.2), ("cbs", "D2", .8, .1)): s.note(i, n, a, f - a + .05, g=g, swell=(.25, 1.1), att=.12, rel=.05, loud=True, hum=False, pan=p); s.note(i, n, f, z - f, g=g, swell=(1.2, .6), glide=-2.6, att=.03, rel=.2, loud=True, hum=False, pan=p)
s.note("vcs", "Ab3", f, z - f, g=.4, swell=(1., .4), glide=-1.2, att=.04, rel=.2, loud=True, hum=False, pan=.3); s.end()
# ==== 2: the print: one low blow, and a low note that sinks
t = Q["print2"]; s = Seg("2 the print", t - .01, 0, -15, stop=S(3, .1), damp=.25, pres=1.2); s.drum(hc.GIANT % "ff_1", t - .01, 1., dur=1.4); s.drum(hc.BD % "ff_1", t - .01, .9, dur=1.4); s.note("cbs", "C2", t, S(3) - t, g=.8, swell=(1.3, .3), glide=-1, att=.01, rel=.2, loud=True, hum=False); s.note("vc", "Db3", t, S(3) - t, g=.4, swell=(1.2, .15), glide=-1, att=.01, rel=.2, loud=True, hum=False); s.end()
# ==== 3: high strings run up, always faster, from the cloth to the slam: cut dead
a, z = Q["pull3"][0], Q["slam3"]; s = Seg("3 the strings run up", a, 0, -14.5, stop=z - .006, damp=.006, pres=.5); d = z - a; t = a; k = 0
while t < z - .05: u = (t - a) / d; m = 62 + 26 * u ** 1.4 + (k % 2); st = .21 - .125 * u; s.note("vln", m, t, st + .03, g=.25 + .4 * u, swell=(1.1, .9), loud=u > .4, att=.008, rel=.03, hum=False, pan=.3 if k % 2 else -.3); s.note("spa", m - 12, t, .2, g=.25 + .4 * u, loud=True, att=.001, rel=.05, hum=False); t += st; k += 1
for i, n, u0, gl, g, p in (("vc", "D3", .1, 6, .5, -.2), ("vla", "Ab3", .35, 9, .45, .3), ("cbs", "D2", .0, 3, .6, 0)): s.note(i, n, a + u0 * d, (1 - u0) * d, g=g, swell=(.12, 1.4), glide=gl, att=.1, rel=.005, loud=True, hum=False, pan=p)
s.end()
# ==== 4: the heart begins, 76; the key glints: one thin bow; THE BLOW; everything rings, and it dies as the lock goes dark
pulse(Q["turn4"][0] - .05, Q["glint4"], 76, -18, name="4 the heart begins")
a, z = Q["glint4"], Q["blow4"]; s = Seg("4 the key glints", a - .01, 0, -20, stop=z - .012, damp=.006); s.note("vno", "E6", a, z - a, g=.5, swell=(.7, 1.3), glide=.6, att=.02, rel=.006, loud=True, hum=False); s.note("psb", "F5", a, z - a, g=.35, swell=(.3, 1.3), glide=.4, att=.05, rel=.006, hum=False); s.drum(TRI, a, .25, dur=.6, fade=.3); s.end()
HIT("4 THE BLOW", Q["blow4"], Q["blow4"] + 1.0, -8.5, top=("Db4", "D4", "Ab4", "A4"), damp=.5, dense=1.7)
a, z = Q["red4"], Q["dark4"][1]; s = Seg("4 it rings", a + .05, 0, -19.5, stop=z, damp=.32); s.drum(BOWC % 17, a, .5, dur=z - a, rate=1.2, fade=.3); s.drum(BOWI % (1, 2), a, .05, dur=z - a, rate=1.5, fade=.3); s.note("vln", "A5", a + .05, z - a, g=.4, swell=(1.2, .3), glide=-.8, loud=True, att=.02, rel=.3, hum=False, pan=-.4); s.note("vln", "Bb5", a + .05, z - a, g=.4, swell=(1.2, .3), glide=.3, loud=True, att=.02, rel=.3, hum=False, pan=.4); s.note("cbs", "D2", a + .05, z - a, g=.6, swell=(1.1, .3), glide=-1, loud=True, att=.05, rel=.3, hum=False); s.end()
# ==== 5: low bows that crawl, a scrub with every step of it; it turns: STAB; low strings are left
a, z = S(5), Q["look5"]; s = Seg("5 it crawls", a, 0, -17.5, stop=z - .012, damp=.012, pres=1.6)
for k, t in enumerate([*Q["steps5"], Q["steps5"][-1] + .55]):
    if t < z - .1: d = [.42, .3, .5, .34, .46, .5][k]; s.note("vc", ["C2", "Db2", "C2", "D2", "Db2", "Eb2"][k], t - .03, d, g=.9, swell=(1.2, .5), glide=.5, loud=True, att=.006, rel=.06, hum=False); s.note("vc", ["F#2", "G2", "F#2", "Ab2", "G2", "A2"][k], t + .13, d * .8, g=.5, swell=(.4, 1.1), glide=.8, loud=True, att=.03, rel=.05, hum=False, pan=.25); s.drum(hc.GIANT % "mf_1", t - .008, .45, dur=.6, fade=.2)
bows(s, "cbs", "C2", a, z, step=.55, g=.45, lo=.5, g1=.8, bend=2, loud=True); s.note("vla", "Eb4", a + .5 * (z - a), .5 * (z - a), g=.35, swell=(.06, 1.3), glide=2, loud=True, att=.3, rel=.01, hum=False, pan=.35); s.end()
HIT("5 IT LOOKS AT US", Q["look5"], Q["look5"] + .75, -12, top=("D4", "Eb4", "A4", "Bb4"), damp=.35, dense=1.4)
low("5 low strings", Q["look5"] + .5, S(6, .1), -21, n="Db2", bend=-1, damp=.12, third="G3")
# ==== 6: one bow follows the glow along the gap; it stops: nothing
a, z = Q["slide6"][0], Q["stop6"]; s = Seg("6 along the gap", a, 0, -23, stop=z, damp=.03, pres=1.4); bows(s, "cbs", "C2", a, z, step=.6, g=.6, lo=.4, g1=.35, bend=1, loud=True); s.note("vla", "Gb4", a + 1., z - a - 1., g=.25, swell=(.08, 1), glide=1, att=.3, rel=.03, hum=False, pan=.4); s.end()
# ==== 7: her heart, and three proud notes that climb with her; dead stop on the word she should not have said
pulse(S(7), Q["still8"], 88, -19, bpm1=96, name="7 her heart", notes=("G2", "G2", "D2", "G2"))
a, z = VO0("L07"), Q["still8"]; s = Seg("7 proud", a, 0, -19, stop=z, damp=.010); d = (z - a) / 5
for k, n in enumerate(("G3", "B3", "D4", "E4")): s.note("vcs", n, a + k * d, (d if k < 3 else z - a - 3 * d) + .06, g=.55, swell=(.7, 1.1), att=.04, rel=.05 if k < 3 else .008, hum=False, pan=-.2); s.note("vas", up(n, 0), a + k * d, (d if k < 3 else z - a - 3 * d) + .06, g=.35, swell=(.7, 1.2), att=.05, rel=.05 if k < 3 else .008, hum=False, pan=.25)
s.end()
# ==== 8: SILENCE; after the line one low note
t = VE("L08", .08); s = Seg("8 one low note", t, 0, -19, stop=S(9, .5), damp=.4, pres=1.6); d = S(9, .5) - t; s.note("cbs", "D2", t, d, g=.9, swell=(1.1, .5), glide=-.6, loud=True, att=.02, rel=.3, hum=False); s.note("vcs", "D2", t, d, g=.5, swell=(1., .4), glide=-.4, att=.03, rel=.3, hum=False); s.drum(hc.BD % "mp_1", t - .008, .7, dur=1.6); s.end()
# ==== 9: the lullaby's first bars, in minor, on one sad cello.  10: it holds back: one note, two soft bows; "No!" stops it.  11: nothing
a, z = Q["cry9"][0] + .25, S(10, .1); d = (z - a) / 12; s = Seg("9 a sad cello", a, 0, -19.5, stop=z + .3, damp=.3, pres=.5); cello(s, [("Bb3", d), ("D4", d), ("Bb3", d), ("Eb4", 2 * d), ("C4", d), ("A3", d), ("C4", d), ("A3", d), ("Bb3", 1.5 * d), ("G3", 1.5 * d)], a)
for k, (n, u) in enumerate((("G2", 3), ("C3", 3), ("D3", 3), ("G2", 3))): s.note("vcs", n, a + 3 * k * d, u * d + .1, g=.3, swell=(.6, .9), att=.2, rel=.2, hum=False, pan=.3)
s.end()
a, z = S(10, .25), Q["stop11"]; s = Seg("10 it holds back", a, 0, -24, stop=z, damp=.010); bows(s, "vcs", "D3", a, z, step=1.3, g=.5, lo=.35, att=.25, rel=.2); bows(s, "vas", "G3", a + .7, z, step=1.5, g=.25, lo=.3, att=.3, rel=.2); s.end()
# ==== 12: relief: two warm guitar notes
for nm, t, ns, z in (("12 warm, one", S(12, .08), ("G2", "D3", "B4"), 2.0), ("12 warm, two", max(VE("L12", .06), S(12, 1.7)), ("C3", "G3", "E5"), 1.6)):
    s = Seg(nm, t, z, -17.5, stem="gtr")
    for i, n in enumerate(ns): s.note("gtr", n, t + .016 * i, z, g=.75 if i == 2 else .5, att=.0015, rel=.6, hum=False)
    s.end()
a = S(12, .1); s = Seg("12 warm strings", a, 0, -23, stop=S(13, .1), damp=.3); [s.note(i, n, a, S(13) - a, g=g, swell=(.5, .9), att=.25, rel=.25, hum=False, pan=p) for i, n, g, p in (("vcs", "G2", .5, -.2), ("vas", "D4", .3, .3), ("vns", "B4", .25, -.3))]; s.end()
# ==== 13-14: THE LULLABY COMES BACK, warm, but its top note is one tone too high, every time; at the window one note is left, again and again; "It had learned": it bends down
a, z = Q["open13"][1] - .1, FR(14, "W"); q2 = (z - a) / 12; s = Seg("13 LULLABY, one tone wrong", a, 0, -17, stop=z + .25, damp=.24, stem="gtr"); lullaby(s, a, q2, (0, 1, 0, 1), g=.7, bass=.9, chords=.8, wrong=2, until=z); s.end()
s = Seg("13 a thin string on the wrong note", a, 0, -27, stop=z, damp=.1); [s.note("psb", "F#5", a + (3 + 6 * k) * q2, 2 * q2, g=.35, swell=(.2, 1), att=.2, rel=.2, hum=False, pan=.3) for k in (0, 1)]; s.end()
b, m = 0, Q["smile14"]; b = next(v[1] for v in TJ["lines"]["L14"]["words"] if v[0] == "It")
s = Seg("14 one note", z - .004, 0, -20, stop=m, damp=.02, stem="gtr"); t = z
while t < b - .5 * q2: s.note("gtr", "B3", t, 1.2, g=.7, att=.0015, rel=.3, hum=False); s.note("gtr", "B4", t, .9, g=.22, att=.0015, rel=.3, hum=False); t += q2
s.note("gtr", "B3", b - .012, m - b + .01, g=.95, glide=-3.2, att=.0015, rel=.02, hum=False); s.end()
a, z = Q["smile14"] + .05, S(15, .02); s = Seg("14 her smile: one high string", a, 0, -26, stop=z, damp=.05); s.note("vno", "B5", a, z - a, g=.4, swell=(.12, 1.2), glide=1, att=.4, rel=.05, hum=False); s.note("psb", "C5", a + .6, z - a - .6, g=.3, swell=(.05, 1.1), glide=1, att=.4, rel=.05, hum=False, pan=.3); s.end()
# ==== 15: bare; the face burns: one guitar string melts down in pitch and stops, strings creep up under it; THE HOOF, and the orchestra
a, z = Q["burn15"]; d = z - a; s = Seg("15 the string melts", a, 0, -16.5, stop=z, damp=.05, stem="gtr"); s.note("gtr", "B3", a, d, g=.9, glide=-13, att=.0015, rel=.05, hum=False); s.note("gtr", "B4", a, d * .9, g=.35, glide=-15, att=.0015, rel=.05, hum=False); s.note("gtr", "E3", a + .5 * d, .5 * d, g=.6, glide=-10, att=.0015, rel=.05, hum=False); s.end()
h = Q["hoof15"]; s = Seg("15 it comes up", a, 0, -14.5, stop=h - .012, damp=.008, pres=.7); d = h - a
for i, n, u0, gl, g, p in (("vc", "C2", 0, 5, .7, 0), ("vc", "F#2", .2, 5, .5, -.3), ("vla", "D4", .35, 7, .45, .4), ("vla", "Eb4", .45, 8, .45, -.4), ("vln", "A4", .6, 9, .5, .2)): s.note(i, n, a + u0 * d, (1 - u0) * d, g=g, swell=(.05, 1.5), glide=gl, att=.15, rel=.006, loud=True, hum=False, pan=p)
s.drum(hc.ROLL % (2, "v5"), h - 1.0, .8, dur=1., swell=(.05, 1.1), fade=.006); s.end()
def STORM(name, a, b, db, k0=0, climb=(0, 1, 3), stabs=1., top=1., dense=1.8):
    """120 to the minute: low strings hammer sixteenths, drums on every beat, brass and strings stab a wrong chord every other beat; everything climbs; dead at b"""
    s = Seg(name, a - .008, 0, db, stop=b, damp=.010, dense=dense, pres=.8); q = .125; k = 0; PAT = ["D2", "D2", "D2", "Eb2", "D2", "D2", "Ab2", "G2"]; d = b - a
    while a + k * q < b - .03:
        t = a + k * q; u = (t - a) / d; m = up(PAT[(k + k0) % 8], climb[min(2, int(u * 3))]); ac = k % 4 == 0
        s.note("spc", m, t, .26, g=.95 if ac else .6, loud=True, att=.0015, hum=False); s.note("spc", m + 12, t + .003, .22, g=.5, loud=True, att=.0015, hum=False, pan=.3); s.note("spa", m + 24, t, .2, g=.3 + .25 * u, loud=True, att=.0015, hum=False, pan=-.3)
        if ac: s.drum(hc.GIANT % ("ff_1" if k % 8 == 0 else "f_1"), t - .008, .9 if k % 8 == 0 else .6, dur=.9, fade=.2)
        if k % 4 == 3: s.drum(STICK % "f_1", t, .4 + .3 * u, dur=.4, fade=.15, pan=.3)
        if k % 8 == 4: s.drum(hc.BD % "fff_1", t - .008, .8, dur=.8, fade=.2)
        if stabs and k % 8 == 0:
            c = climb[min(2, int(u * 3))]
            for i, n in (("tus", "D2"), ("tbs", "D3"), ("tbs", "Eb3"), ("tbs", "Ab3")): s.note(i, up(n, c), t, .4, g=.8 * stabs, loud=True, att=.0015, rel=.06, hum=False)
            for j, n in enumerate(("Ab4", "A4", "D5", "Eb5")): s.note("vln", up(n, c), t, .42, g=.45 * stabs, swell=(1.4, .4), loud=True, att=.004, rel=.05, hum=False, pan=(j - 1.5) * .3)
        k += 1
    if top:
        for i, n, u0, gl, g, p in (("vla", "Ab3", .0, 8, .45, .4), ("vla", "D4", .25, 9, .45, -.4), ("vln", "Ab4", .45, 8, .5, .3), ("vln", "Eb5", .62, 7, .5, 0)): s.note(i, n, a + u0 * d, (1 - u0) * d, g=g * top, swell=(.3, 1.35), glide=gl, att=.05, rel=.008, loud=True, hum=False, pan=p)
    s.end()
HIT("15 THE HOOF", h, h + .6, -10.5, top=("D4", "Eb4", "Ab4", "A4"), damp=.3, dense=1.8); STORM("15 ORCHESTRA", h, S(16), -10.5)
# ==== 16: THE HOLD: the orchestra is gone; only her heart. The spoon: a thin metal ring, bowed metal climbs to the whip; the stamp; low bows wait
a, z = S(16, .35), Q["glint16"]; pulse(a, z, 92, -23, bpm1=112, pluck=0, dub=.75, name="16 her heart")
a, z = Q["glint16"], Q["whip16"]; s = Seg("16 the spoon glints", a - .004, 0, -18.5, stop=z - .01, damp=.008); s.drum(TRI, a, .4, dur=z - a, fade=.2); s.drum(BOWC % 7, a, .6, dur=z - a, rate=1.3, swell=(.6, 1.4), fade=.01); s.note("vno", "E6", a + .1, z - a - .1, g=.35, swell=(.1, 1.4), glide=2, att=.1, rel=.008, loud=True, hum=False); s.note("vln", "D5", a + .3, z - a - .3, g=.5, swell=(.05, 1.5), glide=6, att=.1, rel=.008, loud=True, hum=False, pan=-.3); s.end()
HIT("16 THE WHIP", Q["whip16"], Q["stamp16"] - .02, -14, drum=.5, top=("A4", "Bb4", "E5", "F5"), damp=.03, dense=1.3)
HIT("16 THE STAMP", Q["stamp16"], Q["stamp16"] + .9, -10, damp=.6, wood=.9, dense=1.8)
low("16 it waits", Q["stamp16"] + .7, S(17), -21, n="C2", bend=1, third="F#3", damp=.02)
# ==== 17-18: the ostinato again, lower than before; her eyes on the cloth: one string rises; the cloth; THE FLASH: a high shimmer of bowed metal
STORM("17 ostinato", S(17), Q["rip18"], -15.5, climb=(0, 0, 1), stabs=.35, top=0, dense=1.2)
a, z = Q["look17"], Q["flash18"]; s = Seg("17 one string rises", a, 0, -18, stop=z - .012, damp=.008); s.note("vno", "D5", a, z - a, g=.6, swell=(.15, 1.5), glide=13, att=.1, rel=.008, loud=True, hum=False); s.note("vln", "Eb5", a + .5 * (z - a), .5 * (z - a), g=.45, swell=(.08, 1.5), glide=8, att=.1, rel=.008, loud=True, hum=False, pan=.35); s.drum(SWELL % "2s", z - 1.55, .5, dur=1.55, fade=.01); s.end()
f, z = Q["flash18"], Q["slam19"]; HIT("18 THE FLASH", f, f + .55, -10, top=("A4", "Bb4", "Eb5", "E5"), damp=.3, dense=1.7)
s = Seg("18 bowed metal", f, 0, -16.5, stop=z, damp=.008); [s.drum(BOWC % n, f, g, dur=z - f, rate=r, swell=(1.2, .9), fade=.01, pan=p) for n, g, r, p in ((13, .6, 1., -.4), (20, .6, 1.25, .4))]; s.drum(BOWI % (2, 1), f, .08, dur=min(z - f, 3), rate=1.9, fade=.3); s.note("vln", "E6", f, z - f, g=.4, swell=(1.3, .9), loud=True, att=.01, rel=.008, hum=False); s.note("vno", "F6", f, z - f, g=.3, swell=(1.3, .9), loud=True, att=.01, rel=.008, hum=False); s.end()
# ==== 19: THE STORM, the loudest music of the film; the door: dead
STORM("18-19 STORM", f + .02, z, -9, k0=4, climb=(1, 3, 6), stabs=1.1, dense=2.)
# ==== 20-21: THE LULLABY, complete and right for the first time, slow and warm; from the tear on one held cello; white22 = where its last note should be
a, z = S(20, .06), Q["white22"]; q3 = (z - a) / 21; s = Seg("20 LULLABY, complete", a, 0, -15.5, stop=z, damp=.03, stem="gtr"); lullaby(s, a, q3, range(7), g=.75, ring=1.7, until=z); s.end()
s = Seg("20 warm strings", a, 0, -19.5, stop=z, damp=.03); CH = [("G2", "D3", "B3", "G4"), ("C3", "E3", "C4", "G4"), ("D3", "F#3", "C4", "A4"), ("B2", "D3", "B3", "G4"), ("E2", "E3", "B3", "G4"), ("A2", "E3", "C4", "A4"), ("D3", "F#3", "C4", "A4")]
for k, ch in enumerate(CH):
    t = a + 3 * k * q3; d = min(3 * q3 + .18, z - t); v = .5 + .06 * k
    for i, n, g, p in zip(("cbs", "vcs", "vas", "vns"), ch, (.3, .5, .42, .34), (0, -.25, .3, -.3)): s.note(i, n, t, d, g=g * (.8 + .07 * k), swell=(.7, 1.05), att=.18 if k else .4, rel=.16, hum=False, pan=p)
    if t >= Q["tear21"] - 1:
        u = t
        for n, b in TUNE[k]: s.note("vns", n, u, b * q3 + .1, g=.34, swell=(.75, 1.05), att=.07, rel=.12, hum=False, pan=.15); u += b * q3
s.end()
a = Q["tear21"]; s = Seg("21 one held cello", a, 0, -19.5, stop=z, damp=.03, pres=.4); bows(s, "vcs", "D4", a, z, step=1.6, g=.6, lo=.55, att=.2, rel=.18); s.end()
# ==== 22: the white draws in (fx, in the mix) with one cluster of strings, and is gone at once: silence.  Black: THE LAST NOTE, alone; it rings over into second 0.0
z = Q["white22"] + .05; a = z - 1.0; s = Seg("22 white", a, 0, -17, stop=z, damp=.004); [s.note(i, n, a, 1.0, g=g, swell=(.02, 1.6), glide=gl, att=.2, rel=.004, loud=True, hum=False, pan=p) for i, n, g, gl, p in (("vln", "G5", .5, 5, -.3), ("vln", "Ab5", .5, 5, .3), ("psb", "D5", .4, 3, 0))]; s.drum(SWELL % "1.5s", a - .35, .5, dur=1.35, fade=.004); s.end()
t = BLACK + .10; s = Seg("black: THE LAST NOTE", t - .002, 2.6, -17, stem="gtr"); s.wrap = True; s.note("gtr", "G4", t, 2.5, g=.85, att=.0015, rel=1.2, hum=False); s.end()

SC = {}; TMP = f"{ROOT}/out/hs/a1"; os.makedirs(TMP, exist_ok=True)
for k, o in STEMS.items():
    o = o[:N]; g = min(1.0, .89 / np.abs(o).max()); SC[k] = round(float(g), 4); tmp = f"{TMP}/{k}.wav"; wavfile.write(tmp, SR, (o * g).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "5", f"{HERE}/{k}.ogg"], check=True)
json.dump({"end": END, "scale": SC, "snap": round(SNAP, 4), "last": round(t, 4), "segments": [[n, round(float(a), 3), round(float(b), 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in ROWS: print(f"{r[0]:34s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]} dB")
print("scale", SC, "| beats", len(BEATS), "| q", round(q1, 3), round(q2, 3), round(q3, 3))
