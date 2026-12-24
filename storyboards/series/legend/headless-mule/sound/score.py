#!/usr/bin/env python3
# Hide your teeth (Headless Mule): THE SCORE, from own notes. Orchestra (VSCO 2 CE, CC0) and one real nylon guitar (CC0)
# that plays the valsa of the two of them. No synth, no hum, no held low bed.
#   python3 storyboards/series/legend/headless-mule/sound/score.py out/instruments    (the mix runs this itself)
# Reads sound/hits.json (written by ../headless-mule-mix.mjs from its HITS table: {"shot.name": absolute seconds}).
# Writes sound/score.ogg (orchestra), sound/guitar.ogg, sound/score.json; stereo, the board's 1x clock.
import importlib.util, json, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
TJ = json.load(open(HERE + "/../timing.json")); END = TJ["end"]
HJ = json.load(open(HERE + "/hits.json")); H = lambda k, s=0.0: HJ[k] + s

hc.INST.update({
    "vlns": ("Strings/Violin Section/susVib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "vlas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v3", 12),
    "horn": ("Brass/F Horn/sus", r"_sus_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "tbn": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "tuba": ("Brass/Tuba/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12)})
USE = ["vln", "vla", "vc", "cb", "vcs", "cbs", "spc", "vlns", "vlas", "horn", "tbn", "tuba"]
hc.INST = {k: hc.INST[k] for k in USE if os.path.isdir(sys.argv[1] + "/vsco/" + hc.INST[k][0])}
bank = hc.Bank(sys.argv[1] + "/vsco")
MUTE = hc.BD % "muted_ff_1"

seed = [41]
def rnd():
    seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
ORCH = np.zeros((int((END + 4) * SR), 2)); GTR = np.zeros_like(ORCH)
ROWS = []

def place(bus, x, t0, db):
    w = int(.4 * SR); m = (x * x).mean(1); c = np.concatenate([[0], np.cumsum(m)])
    top = ((c[w:] - c[:-w]) / w).max() if len(m) > w else m.mean()
    x = x * 10 ** (db / 20) / (np.sqrt(top) + 1e-12); i = int(round(t0 * SR)); n = min(len(x), len(bus) - i); bus[i:i + n] += x[:n]

class Seg:
    """one passage: t0 on the board; stop = damped there (dead); db = level of its loudest 400 ms"""
    def __init__(s, name, t0, length, db, stop=None, damp=.05):
        s.name, s.t0, s.db, s.stop, s.damp = name, t0, db, stop, damp
        s.c = hc.Cue(bank, (stop - t0) if stop else length)
    def note(s, inst, n, t, dur, g=.5, **k): s.c.note(inst, n, max(0, t - s.t0), dur, g=g * (1 + .06 * rnd()), **k)
    def drum(s, p, t, g=.8, **k): s.c.drum(p, max(0, t - s.t0), g, **k)
    def end(s, env=None, pan=None):
        x = s.c.done(bool(s.stop))
        if s.stop:
            x = x[:int(round((s.stop - s.t0) * SR))]; k = min(len(x), int(s.damp * SR)); x[-k:] *= np.linspace(1, 0, k)[:, None] ** 2
        tt = s.t0 + np.arange(len(x)) / SR
        if env: x = x * np.interp(tt, *zip(*env))[:, None]
        if pan:
            p = np.interp(tt, *zip(*pan)); x = x * np.stack([np.minimum(1, 1 - p), np.minimum(1, 1 + p)], 1)
        place(ORCH, x, s.t0, s.db); ROWS.append((s.name, s.t0, s.stop or s.t0 + len(x) / SR, s.db))

# ---- 1 and 25: ONE bowed stroke that grows into "Hide your teeth" and stops with it
def stroke(name, t0, stop, db):
    s = Seg(name, t0, 0, db, stop=stop, damp=.09); d = stop - t0 + .1
    s.note("vcs", "E2", t0, d, g=.8, swell=(.14, 1.25), att=.35, rel=.02, glide=.25)
    s.note("cbs", "E2", t0 + .05, d, g=.5, swell=(.1, 1.1), att=.5, rel=.02)
    s.end()
stroke("1 stroke", H("1.string"), H("1.stringStop"), -23)
stroke("25 stroke", H("25.string"), H("25.stringStop"), -28)      # the same string, softer
# ---- 3: THE HIT, then short low strokes that move
s = Seg("3 orchestra hit", H("3.hit"), 0, -10, stop=H("3.hit", 2.1), damp=.7)
t = H("3.hit")
for inst, n, g in [("tuba", "D2", .9), ("tbn", "A2", .75), ("tbn", "Eb3", .7), ("horn", "D3", .6), ("horn", "Ab3", .55), ("cbs", "D2", .8), ("vc", "D3", .5),
                   ("vln", "D5", .5), ("vln", "Eb5", .5), ("vln", "Ab5", .45), ("vla", "A4", .4)]:
    s.note(inst, n, t, 2.0, g=g, swell=(1.35, .1), att=.004, rel=.5, loud=True)
s.drum(hc.GIANT % "ff_1", t, 1.0, rate=.85); s.drum(hc.BD % "fff_1", t, .9); s.drum(hc.TIMP % (2, "v4"), t + .01, .7); s.end()
s = Seg("3 low strokes", H("3.strokes"), 0, -20, stop=H("3.strokesStop"), damp=.2)
t = H("3.strokes")
for k, n in enumerate(["D2", "Eb2", "D2", "F2", "D2", "Eb2", "G2", "F#2", "F2", "Eb2"]):
    if t > H("3.strokesStop") - .1: break
    s.note("spc", n, t, .42, g=.8 + .03 * k, att=.004, loud=True); s.note("cb", n, t + .01, .3, g=.3, att=.02, rel=.06)
    t += .34 if k % 3 else .24
s.end()
# ---- 5: three dull drum strokes, exactly on the words
for i, k in enumerate(["5.eyes", "5.nails", "5.teeth"]):
    s = Seg(f"5 drum {i + 1}", H(k), 1.0 if i < 2 else .7, -13 + i); s.drum(MUTE, H(k), 1.0, rate=.82 - .03 * i, dur=.9); s.end()
# ---- 7: one cello line under "Like a woman"
s = Seg("7 cello line", H("7.cello"), 0, -22, stop=H("7.celloStop"), damp=.4)
t = H("7.cello")
for n, d in [("E3", .42), ("A3", .38), ("G3", .3), ("F3", .34), ("E3", .7)]:
    s.note("vcs", n, t, d + .12, g=.8, att=.08, rel=.12, swell=(.7, 1.05)); t += d
s.end()
# ---- 11: one low string; a half step up on "allowed"
a, al = H("11.string"), H("11.allowed")
s = Seg("11 low string", a, 0, -24, stop=H("11.stringStop"), damp=.35)
s.note("vcs", "E2", a, al - a + .12, g=.8, swell=(.15, .9), att=.6, rel=.14)
s.note("vcs", "F2", al - .02, H("11.stringStop") - al + .1, g=.85, swell=(.85, 1.15), att=.12, rel=.1); s.end()
# ---- 14: rising strings, cut on the last sample of the shot
a, b = H("14.rise"), H("14.cut")
s = Seg("14 rising strings", a, 0, -15, stop=b, damp=.008)
for inst, n, dt, g in [("vc", "C3", 0, .7), ("vc", "Db3", .15, .6), ("vla", "D4", .25, .6), ("vla", "Eb4", .4, .55), ("vln", "A4", .5, .6), ("vln", "Bb4", .65, .55), ("vln", "E5", .9, .5)]:
    s.note(inst, n, a + dt, b - a - dt + .05, g=g, swell=(.08, 1.6), glide=6, att=.25, rel=.002, loud=True)
s.drum(hc.ROLL % (3, "v5"), a + .5, .6, dur=b - a - .5, swell=(.05, 1.2), fade=.003); s.end()
# ---- 16: low drums coming with the hooves
a, b = H("16.hooves"), H("16.end")
s = Seg("16 low drums", a, 0, -18, stop=b + .05, damp=.05)
t, i = a, 0
while t < b:
    s.drum(hc.GIANT % "mf_1", t, .25 + .12 * i, rate=.82, dur=1.2); t += max(.2, .44 - .05 * i); i += 1
s.end()
# ---- 17: THE WHOLE ORCHESTRA GOES PAST, left to right, peak at the pass
a, pk, out = H("17.start"), H("17.peak"), H("18.gone")
s = Seg("17 orchestra passes", a, 0, -10, stop=out, damp=.25)
q = .15; pat = ["C2", "C2", "Eb2", "C2", "Gb2", "C2", "F2", "Eb2"]
k = 0
while k * q < out - a - .1:
    n = midi(pat[k % 8]); t = a + k * q
    s.note("spc", n, t, .34, g=.95 if k % 4 == 0 else .65, loud=True, att=.002); s.note("spc", n + 12, t + .004, .28, g=.45, loud=True, att=.002, pan=.3)
    if k % 4 in (0, 3): s.drum(hc.GIANT % "f_1", t, .8 if k % 4 == 0 else .5, dur=.9, fade=.2)
    if k % 8 == 4: s.drum(hc.BD % "f_1", t, .7, dur=.9, fade=.2)
    k += 1
for inst, n, g in [("tbn", "C3", .6), ("tbn", "Gb3", .55), ("tuba", "C2", .7), ("horn", "Eb3", .6), ("horn", "A3", .5), ("vln", "C5", .5), ("vln", "Db5", .5), ("vln", "Gb5", .45), ("vla", "F#4", .45), ("cb", "C2", .6)]:
    s.note(inst, n, a, out - a, g=g, swell=(.5, 1.1), glide=1.0, att=.25, rel=.25, loud=True)
s.drum(hc.CYM % "hit_softmall_roll2_cresc", a, .35, dur=pk - a, fade=.05); s.drum(hc.BD % "fff_2", pk, 1.0)
s.end(env=[(a, .35), (pk - .35, .75), (pk, 1.25), (pk + .45, .7), (out - .3, .25), (out, 0)], pan=[(a, -.85), (pk, 0), (out, .85)])
# ---- 19: timpani roll under the last .8
s = Seg("19 timpani roll", H("19.roll"), 0, -15, stop=H("19.cut"), damp=.006)
s.drum(hc.ROLL % (2, "v5"), H("19.roll"), 1.0, dur=H("19.cut") - H("19.roll") + .05, swell=(.08, 1.4), fade=.003); s.end()
# ---- 20 + 21: orchestra at full height; drums stop on "held"; one last climb; cut dead
a, held, resume, dead = H("20.start"), H("20.held"), H("20.drumsBack"), H("21.dead")
s = Seg("20 full orchestra", a, 0, -11, stop=dead, damp=.006)
for inst, n, g in [("tuba", "D2", .8), ("cbs", "D2", .7), ("tbn", "A2", .6), ("horn", "D3", .6), ("horn", "F3", .55), ("vc", "D3", .5), ("vla", "F4", .45), ("vln", "A4", .5), ("vln", "D5", .5)]:
    s.note(inst, n, a, held - a + .2, g=g, swell=(.8, 1.1), glide=1.0, att=.02, rel=.2, loud=True)
t, i = a, 0
while t < held - .06:
    s.drum(hc.GIANT % "f_1" if i % 2 == 0 else hc.BD % "f_1", t, .85 if i % 2 == 0 else .6, dur=min(.9, held - t), fade=.1)
    s.note("spc", ["D2", "D2", "F2", "Eb2"][i % 4], t, .3, g=.8, loud=True, att=.002); t += .27; i += 1
# the climb: a half step higher each step, over the stop and on to the tear
steps = 6; dt = (dead - held) / steps
for j in range(steps):
    t = held + j * dt
    for inst, n, g in [("vln", "D5", .55), ("vln", "Ab5", .45), ("vla", "F4", .45), ("vc", "D3", .55), ("tbn", "A2", .5), ("horn", "D3", .5)]:
        s.note(inst, midi(n) + j, t, dt + .1, g=g * (.7 + .1 * j), swell=(.7, 1.25), att=.03, rel=.08, loud=True)
s.drum(hc.BD % "fff_1", resume, .9, dur=1.0); s.drum(hc.ROLL % (3, "v5"), resume, .7, dur=dead - resume, swell=(.2, 1.3), fade=.003); s.end()
# ---- 26: one orchestra hit, lower than shot 3
t = H("26.burst")
s = Seg("26 low hit", t, 0, -12, stop=t + 1.35, damp=.45)
for inst, n, g in [("tuba", "A1", .9), ("cb", "A1", .8), ("cb", "Bb1", .7), ("tbn", "E2", .7), ("tbn", "Bb2", .6), ("vc", "A2", .5), ("vc", "Bb2", .5)]:
    s.note(inst, n, t, 1.35, g=g, swell=(1.3, .1), att=.004, rel=.4, loud=True)
s.drum(hc.GIANT % "ff_1", t, 1.0, rate=.72); s.drum(hc.BD % "fff_2", t, .8, rate=.85); s.end()
# ---- 27: a low string rising as the light grows
a, b = H("27.light"), H("28.drum")
s = Seg("27 rising string", a, 0, -21, stop=b, damp=.06)
s.note("vcs", "D2", a, b - a + .1, g=.8, swell=(.1, 1.25), glide=5, att=.4, rel=.02); s.end()
# ---- 28: one giant drum stroke
s = Seg("28 giant drum", H("28.drum"), 2.4, -11); s.drum(hc.GIANT % "ff_1", H("28.drum"), 1.0, rate=.85); s.end()

# ============ THE GUITAR
GDIR = sys.argv[1] + "/nylon/SpanishClassicalGuitar-SFZ-20190618/samples"
SAMPLES = {midi(f[:-4]): f for f in os.listdir(GDIR) if f.endswith(".wav")}
cache, used = {}, {}
def pluck(m):
    """the sample at pitch m: the printed note or its nearest neighbour (<= 2 semitones), onset at sample 0, peak 1"""
    if m not in cache:
        k = min(SAMPLES, key=lambda z: (abs(z - m), z)); assert abs(k - m) <= 2, f"no sample near {m}"
        r, a = wavfile.read(f"{GDIR}/{SAMPLES[k]}"); a = a.astype(float) / (np.iinfo(a.dtype).max if a.dtype.kind == "i" else 1)
        a = a.mean(1) if a.ndim == 2 else a
        e = np.abs(a); a = a[max(0, int(np.argmax(e > .08 * e.max())) - int(.004 * r)):]
        step = 2 ** ((m - k) / 12) * r / SR; pos = np.arange(int((len(a) - 2) / step)) * step; y = np.interp(pos, np.arange(len(a)), a)
        cache[m] = y / np.abs(y).max(); used[m] = SAMPLES[k]
    return cache[m]

def gnote(bus, n, t, dur, g, pan=0.0, hum=True, choke=None, damp=.12):
    m = midi(n) if isinstance(n, str) else n
    if hum: t += .012 * rnd(); g *= 1 + .1 * rnd()
    y = pluck(m); end = dur + .35
    if choke and t + end > choke: end = choke - t; damp = .03
    if end <= .02: return
    N = min(len(y), int(end * SR)); y = y[:N].copy() * g; k = min(N, int(damp * SR)); y[-k:] *= np.linspace(1, 0, k) ** 1.5
    i = int(round(t * SR)); n2 = min(N, len(bus) - i); bus[i:i + n2] += y[:n2, None] * [min(1, 1 - pan), min(1, 1 + pan)]

BEAT, BAR = .60, 1.80
MEL = [[("A4", 1), ("C5", 1), ("E5", 1)], [("F5", 2), ("E5", 1)], [("D5", 1), ("B4", 1), ("G#4", 1)], [("C5", 2), ("B4", 1)],
       [("E5", 3)], [("E5", 2), ("D5", 1)], [("D5", 1), ("B4", 1), ("G#4", 1)], [("A4", 3)]]
ACC = [("A2", ["C4", "E4"]), ("D3", ["A3", "D4"]), ("E2", ["G#3", "D4"]), ("A2", ["C4", "E4"]),
       ("F2", ["A3", "C4"]), ("G2", ["C4", "E4"]), ("E2", ["G#3", "D4"]), ("A2", ["C#4", "E4"])]

# PLAY 1: bars 1-4, then bar 5's long E5 choked by a hand in the middle
P1 = np.zeros_like(ORCH); a, choke, slip = H("8.guitar"), H("10.choke"), H("9.slip")
for b in range(5):
    t0 = a + b * BAR; late = .14 if b == 3 else 0
    bass, ch = ACC[b]; gnote(P1, bass, t0 + late, 1.6, .7, -.1, choke=choke)
    for j, c in enumerate(ch): gnote(P1, c, t0 + (j + 1) * BEAT + late * (j == 0), .9, .34, -.2, choke=choke)
    u = 0
    for n, ln in MEL[b]:
        t = t0 + u * BEAT + (late if u == 0 else 0); gnote(P1, n, t, ln * BEAT, .85, .12, choke=min(choke, slip - .01) if t < slip < t + ln * BEAT else choke); u += ln
gnote(P1, "A#4", slip, .22, 1.0, .12, hum=False, damp=.08)
gnote(P1, "F4", slip + .09, .1, .5, .05, hum=False, damp=.06)
P1[int(round(choke * SR)):] = 0

# PLAY 2: all 8 bars, an octave richer; strings join, then leave one by one
P2 = np.zeros_like(ORCH); a = H("22.guitar")
noBass, noChord, single = H("24.noBass"), H("24.noChord"), H("24.B")
for b in range(8):
    t0 = a + b * BAR; bass, ch = ACC[b]; u = 0
    if t0 < noBass: gnote(P2, bass, t0, 1.6, .7, -.1)
    for j, c in enumerate(ch):
        if t0 + (j + 1) * BEAT < noChord: gnote(P2, c, t0 + (j + 1) * BEAT, .9, .34, -.2)
    for n, ln in MEL[b]:
        t = t0 + u * BEAT
        if t < single - .15:
            gnote(P2, n, t, ln * BEAT, .85, .12)
            if t < noBass: gnote(P2, midi(n) - 12, t + .008, ln * BEAT, .3, -.05)
        u += ln
# what is left at the chest: bar 7's three notes, alone and slower; bar 8's note never comes
for n, t in zip(["D5", "B4", "G#4"], [H("24.last1"), H("24.last2"), H("24.last3")]): gnote(P2, n, t, 1.0, .75, .05)

place(GTR, P1[int(H("8.guitar", -.05) * SR):], H("8.guitar", -.05), -20)
place(GTR, P2[int(H("22.guitar", -.05) * SR):], H("22.guitar", -.05), -19)
ROWS += [("guitar PLAY 1", H("8.guitar"), choke, -20), ("guitar PLAY 2", H("22.guitar"), H("24.last3", 1.3), -19)]

# the tear: one very soft high struck string
T = np.zeros_like(ORCH); gnote(T, "B5", H("29.tear"), 1.6, 1.0, .1, hum=False, damp=.5)
place(GTR, T[int(H("29.tear", -.05) * SR):], H("29.tear", -.05), -28); ROWS.append(("29 tear (guitar B5)", H("29.tear"), H("29.tear", 1.9), -28))

# strings of PLAY 2: violins a third under the tune, violas a sixth under, a moving cello line
SCALE_ = [0, 2, 3, 5, 7, 8, 10]                      # A minor (G# given by the chord)
def under(m, steps, bar):
    deg = [x for o in range(2, 8) for x in [12 * o + 9 + s for s in SCALE_]]
    if bar in (2, 6): deg = [d + 1 if d % 12 == 7 else d for d in deg]
    if bar == 7: deg = [d + 1 if d % 12 == 0 else d for d in deg]
    i = min(range(len(deg)), key=lambda j: abs(deg[j] - m)); return deg[i - steps]
def line(name, inst, t0, stop, db, notes, pan):
    s = Seg(name, t0, 0, db, stop=stop, damp=.5)
    for n, t, d, g in notes:
        if t < stop - .2: s.note(inst, n, t, d + .12, g=g, att=.14, rel=.16, swell=(.75, 1.0), pan=pan)
    s.end()
vn, va = [], []
for b in range(1, 8):
    u = 0
    for n, ln in MEL[b]:
        t = a + b * BAR + u * BEAT; vn.append((under(midi(n), 2, b), t, ln * BEAT, .7)); va.append((under(midi(n), 5, b), t, ln * BEAT, .6)); u += ln
line("22 violins (thirds)", "vlns", a + BAR, H("24.noViolins", .25), -27, vn, -.3)
line("22 violas", "vlas", a + BAR, H("24.noViolas", .3), -29, va, .25)
CEL = [["E3", "G#3", "B3"], ["C4", "B3", "A3"], ["A3", "C4", "F3"], ["G3", "C4", "B3"]]
line("22 cello counter", "vcs", a + 2 * BAR, H("24.noCello", .4), -27, [(n, a + (2 + i) * BAR + j * BEAT, BEAT, .8) for i, bar in enumerate(CEL) for j, n in enumerate(bar)], .35)

# ---- write
ORCH = ORCH[:int(END * SR)]; GTR = GTR[:int(END * SR)]
peak = max(np.abs(ORCH).max(), np.abs(GTR).max()); SCALE = min(1.0, .89 / peak)
def save(x, path):
    tmp = "/tmp/mule-score.wav"; wavfile.write(tmp, SR, (x * SCALE).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "4", path], check=True)
save(ORCH, HERE + "/score.ogg"); save(GTR, HERE + "/guitar.ogg")
if len(sys.argv) > 2: wavfile.write("/tmp/mule-both.wav", SR, ((ORCH + GTR) * min(1, .89 / np.abs(ORCH + GTR).max())).astype(np.float32)); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "/tmp/mule-both.wav", "-c:a", "libvorbis", "-q:a", "5", sys.argv[2]], check=True)

# ---- pitch of every guitar note used (each once), measured
def f0(y):
    x = y[int(.04 * SR):int(.5 * SR)]; N = 1 << 18; A = np.fft.irfft(np.abs(np.fft.rfft(x * np.hanning(len(x)), N)) ** 2)
    return A
cents = []
for m in sorted(cache):
    A = f0(cache[m]); P = SR / (440 * 2 ** ((m - 69) / 12)); lo, hi = int(P * .89), int(P * 1.12) + 2
    i = lo + int(np.argmax(A[lo:hi])); d = .5 * (A[i - 1] - A[i + 1]) / (A[i - 1] - 2 * A[i] + A[i + 1])
    cents.append((m, used[m], round(float(1200 * np.log2(P / (i + d))))))
json.dump({"scale": round(float(SCALE), 4), "segments": [[n, round(x, 3), round(y, 3), db] for n, x, y, db in ROWS], "guitarPitchCents": cents}, open(HERE + "/score.json", "w"))
for r in ROWS: print(f"{r[0]:24s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]} dB")
print("guitar pitch (midi sample cents):", "  ".join(f"{m}<{f}:{c:+d}" for m, f, c in cents))
print("score.ogg + guitar.ogg", round(len(ORCH) / SR, 2), "s, scale", round(float(SCALE), 3))
