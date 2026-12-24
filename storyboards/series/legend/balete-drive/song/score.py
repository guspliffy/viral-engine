#!/usr/bin/env python3
"""Only in the mirror: the score (23 Dec 2026), own composition, played on recorded instruments. Every time comes from timing.json.
  python3 -I CLIP/song/score.py <samples dir> <out dir>     (repo root; samples: CLIP/song/samples.py; needs numpy + scipy)
Writes strings.wav, piano.wav, box.wav, drums.wav (48 kHz stereo float, board clock) for CLIP/balete-mix.py.
GRID: one wiper stroke = .75 s = a quarter at 80 bpm; the waltz has a beat of .5 s, so one bar = two strokes.
THE STRING = D, bare, cello + bass (frame 0 and shot 31, the same bow). THE LIGHT = one high piano E flat, 32 cents flat: a half step
over the D, so it never belongs. THE DAUGHTER = a waltz in D on one real music-box tooth; 28 = its first three notes on a violin."""
import sys, json, importlib.util
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve, stft, istft, resample_poly
SMP, OUT = sys.argv[1], sys.argv[2]; D = "storyboards/series/legend/balete-drive"
sp = importlib.util.spec_from_file_location("hc", "tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(sp); sp.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
V, T = {"pno": hc.INST["pno"], "vln": hc.INST["vln"], "vla": hc.INST["vla"], "vc": hc.INST["vc"], "cb": hc.INST["cb"], "vcs": hc.INST["vcs"], "cbs": hc.INST["cbs"], "spc": hc.INST["spc"]}, json.load(open(f"{D}/timing.json"))
V.update(svn=("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)", "p", "f", 0), bpz=("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12), vlas=("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v3", 12),
    vlns=("Strings/Violin Section/susVib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), bsp=("Strings/Solo Contrabass/Spic", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12), vsp=("Strings/Violin Section/Spic", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12),
    asp=("Strings/Viola Section/spic", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12), mar=("Percussion/Marimba", r"_([A-G]#?\d)_()", "", "", 12))
hc.INST.clear(); hc.INST.update(V); hc.PLUCK |= {"bpz", "bsp", "vsp", "asp", "mar"}
B = hc.Bank(f"{SMP}/vsco"); L, C, DUR = T["lines"], T["cues"], T["end"]; S = {s["shot"]: s["t0"] for s in T["shots"]}; E1 = {s["shot"]: s["t1"] for s in T["shots"]}
word = lambda k, w: next(a for x, a, b in L[k]["words"] if x.strip(".,?!'").lower().startswith(w)); at = lambda k: L[k]["at"]; end = lambda k: L[k]["voEnd"]
st, pn, bx, dr = (hc.Cue(B, DUR) for _ in range(4))
def n(inst, note, t, dur, g=.5, sw=(1, 1), gl=0., loud=False, att=.03, rel=.15, pan=0., skip=0., c=st):
    """skip = seconds into the recorded bow, so a held note can speak at once"""
    m = midi(note) if isinstance(note, str) else note; q, l = hc.INST[inst][2:4]; z = [x for x in B.notes[inst] if x[1] == (l if loud else q)] or B.notes[inst]
    k = min(z, key=lambda x: abs(x[0] - m)); r, a = B.load(k[2], inst not in hc.PLUCK); N = int(dur * SR); u = np.arange(N) / max(1, N)
    p = skip * r + np.cumsum(2 ** ((m - k[0] + gl * u) / 12) * r / SR); M = len(a) - 2; lo, hi = min(int(.6 * r), M // 3), M - int(.3 * r)
    if inst not in hc.PLUCK and p[-1] > hi: o = p > hi; y = (p[o] - hi) % (2 * (hi - lo)); p[o] = np.where(y < hi - lo, hi - y, 2 * lo - hi + y)
    ok = p < M; i = np.minimum(p.astype(int), M); f = (p - i)[:, None]; y = (a[i] * (1 - f) + a[i + 1] * f) * ok[:, None]
    w = np.minimum(1, np.arange(N) / (att * SR)) * np.minimum(1, (N - np.arange(N)) / (rel * SR)); c.put(y * (np.sin(w * np.pi / 2) ** 1.5 * np.geomspace(max(sw[0], .02), max(sw[1], .02), N))[:, None], t, g, pan)
def ch(inst, ns, *a, **k):
    for j, x in enumerate(ns): n(inst, x, *a, pan=(j - (len(ns) - 1) / 2) * .4, **k)
drum = lambda *a, **k: dr.drum(*a, **k)
BD, TIMP, GIANT, GONG, ROLL = hc.BD, hc.TIMP, hc.GIANT, hc.GONG, hc.ROLL
G = .75; up = lambda t, s=G: np.ceil(t / s - 1e-6) * s                      # the next stroke
def light(t, g=.8, c=pn): n("pno", midi("Eb6") - .32, t - .006, 3.4, g=g, loud=True, att=.001, rel=1.2, c=c, pan=-.12); n("pno", midi("Eb7") - .30, t - .006, 1.6, g=g * .22, att=.001, rel=.8, c=c, pan=-.12)
def bare(t0, dur, g=1.):                                                    # THE STRING: speaks inside .05 s
    n("vcs", "D2", t0, dur, g=.95 * g, sw=(1.25, .6), loud=True, att=.012, rel=.3, skip=.55); n("cbs", "D2", t0, dur, g=.45 * g, sw=(1.2, .5), loud=True, att=.012, rel=.3, skip=.5, pan=.12); n("cbs", "D1", t0, dur, g=.35 * g, sw=(1.1, .5), att=.012, rel=.3, skip=.5); n("spc", "D2", t0, 1., g=.5 * g, loud=True, att=.001)
def pulse(t0, t1, notes, g=.5, step=G / 2, acc=2, insts=(("spc", 0, 1.), ("bsp", -12, .8)), grow=1.):
    ts = np.arange(np.ceil(t0 / step - 1e-6), np.ceil(t1 / step - 1e-6)) * step
    for k, t in enumerate(ts):
        q = int(round(t / step)); v = g * (1. if q % acc == 0 else .62) * grow ** (k / max(1, len(ts)))
        for i, o, h in insts: n(i, midi(notes[q % len(notes)]) + o, t, .9, g=v * h, loud=v > .55, att=.002, pan=-.15 if o == 0 else .15)

# ---- the music box: one real tooth (Freesound 157263, CC0), cleaned, re-tuned
r0, x0 = wavfile.read(f"{SMP}/fsd/157263.wav"); x0 = x0.astype(float) / np.iinfo(x0.dtype).max; x0 = x0 if x0.ndim == 1 else x0.mean(1); x0 = x0[max(0, int(np.argmax(np.abs(x0) > .15 * np.abs(x0).max())) - 60):]
f_, _, Z = stft(x0, r0, nperseg=1024); nz = np.median(np.abs(Z[:, -40:-6]), 1, keepdims=True); Z *= np.clip((np.abs(Z) - 2.5 * nz) / (np.abs(Z) + 1e-12), 0, 1); x0 = istft(Z, r0, nperseg=1024)[1]; x0 /= np.abs(x0).max()
q = x0[int(.1 * r0):int(1.1 * r0)]; X = np.abs(np.fft.rfft(q * np.hanning(len(q)), 1 << 20)); ff = np.fft.rfftfreq(1 << 20, 1 / r0); w = (ff > 600) & (ff < 740); F0 = ff[w][np.argmax(X[w])]
def tooth(note, t, g=.5, cents=0., gl=0., dur=2.6, c=bx):
    f = 440 * 2 ** (((midi(note) if isinstance(note, str) else note) - 69 + cents / 100) / 12); N = int(dur * SR); u = np.arange(N) / N; p = np.cumsum(f / F0 * 2 ** (gl * u / 1200) * r0 / SR); ok = p < len(x0) - 2; i = np.minimum(p.astype(int), len(x0) - 2); z = p - i
    y = (x0[i] * (1 - z) + x0[i + 1] * z) * ok * np.minimum(1, (N - np.arange(N)) / (.25 * SR)); v = g * (1 + .10 * np.sin(t * 37.)); c.put(np.stack([y, y], 1) * v, t, 1., np.clip(((midi(note) if isinstance(note, str) else note) - 78) / 40, -.35, .35))
TUNE = [  # bar: [(beat, note)], bass, two inner notes. Own melody.
    ([(0, "F#5"), (1, "A5"), (2, "D6")], "D4", ("F#4", "A4")), ([(0, "C#6"), (2, "B5")], "E4", ("G4", "A4")), ([(0, "A5"), (1, "F#5"), (2, "G5")], "D4", ("F#4", "A4")), ([(0, "E5"), (1.5, "F#5"), (2, "G5")], "A4", ("C#5", "E5")),
    ([(0, "G5"), (1, "B5"), (2, "E6")], "E4", ("G4", "B4")), ([(0, "D6"), (1.5, "C#6"), (2, "B5")], "G4", ("B4", "D5")), ([(0, "A5"), (1, "G5"), (2, "C#6")], "A4", ("E4", "G4")), ([(0, "D6")], "D4", ("F#4", "A4"))]
def tune(t0, bars, g=.5, beat=.5, stop=1e9, drop=lambda b, k: False, cents=lambda t: 0., gl=0., comp=1.):
    for j, b in enumerate(bars):
        mel, ba, inn = TUNE[b]; t = t0 + j * 3 * beat
        for k, (bt, x) in enumerate(mel):
            if t + bt * beat < stop and not drop(j, k): tooth(x, t + bt * beat, g, cents(t + bt * beat), gl)
        for k, (bt, x, h) in enumerate([(0, ba, .42), (1, inn[0], .26), (2, inn[1], .26)]):
            if t + bt * beat < stop and not drop(j, 5 + k): tooth(x, t + bt * beat, g * h * comp, cents(t + bt * beat), gl)

# ==== 1-2 the string; the light; she turns
bare(0, 2.45); light(C["flicker1"]); n("vcs", "D2", 2.2, 3.35, g=.8, sw=(.6, 1.1), loud=True, att=.2, rel=.12, skip=.5); n("cbs", "D1", 2.2, 3.35, g=.4, sw=(.6, 1.1), att=.2, rel=.12, skip=.5)
ch("vla", ["Eb4", "D4"], 2.9, S["3"] - 2.9 + .1, g=.42, sw=(.1, 1.), att=.5, rel=.1); n("vln", "A5", 3.7, S["3"] - 3.6, g=.3, sw=(.08, 1.), att=.6, rel=.1, gl=.6)
# ==== 3-4 on the wiper beat; the turn into the dark goes down step by step
pulse(S["3"], S["4a"], ["D2", "D2", "Eb2", "D2", "D2", "F2", "Eb2", "D2"], .60); pulse(S["3"], S["4a"], ["A3", "Bb3"], .30, step=G, insts=(("asp", 0, 1.),))
w = word("L03", "white"); ch("vln", ["F4", "A4", "D5"], w - .1, S["4a"] - w + .2, g=.36, sw=(.15, 1.1), att=.4, rel=.12); light(w, .5); n("bpz", "D1", up(S["3"]), 2, g=.6, loud=True, att=.001)
pulse(S["4a"], S["4b"], ["F2", "F2", "E2", "F2"], .55); ch("vc", ["F3", "Ab3"], S["4a"], S["4b"] - S["4a"] + .15, g=.34, sw=(.5, 1), att=.15)
for k, x in enumerate(["E2", "Eb2", "D2", "Db2", "C2", "B1"]): t = S["4b"] + .06 + .34 * k; n("vcs", x, t, .42, g=.75, loud=True, att=.03, rel=.12, skip=.3); n("cbs", midi(x) - 12, t, .42, g=.5, loud=True, att=.03, rel=.12, skip=.3)
ch("vla", ["Eb4", "Ab4"], S["4b"] + .2, 2.0, g=.36, sw=(.3, 1.), gl=-3, att=.3, rel=.12); drum(BD % "f_1", S["4b"] + .06, .5, 1.5)
# ==== 5 the cake: three notes, warm; the light on "seven" is the wrong one
h = up(S["5"], .5); sv = word("L05", "seven"); [tooth(x, h + .5 * k, .5) for k, x in enumerate(["F#5", "A5", "D6"])]; [tooth(x, h + .5 * k, .16) for k, x in enumerate(["D4", "F#4", "A4"])]
n("vcs", "D3", S["5"] + .1, 2.4, g=.34, sw=(.5, 1), att=.35, rel=.25); ch("vlas", ["F#3", "A3"], S["5"] + .1, sv - S["5"], g=.32, sw=(.5, 1), att=.35, rel=.2); ch("vlas", ["F3", "Ab3"], sv, S["6"] - sv + .2, g=.36, att=.05, rel=.2); light(sv, .62)
# ==== 6-7 the radio: almost nothing, then the tree
ch("vla", ["D4", "Eb4"], S["6"], 1.35, g=.26, sw=(.5, .9), att=.2, rel=.1); n("cb", "D2", S["6"], 1.4, g=.35, att=.2)
f1 = C["flash1"]
for t in np.arange(up(S["7"]), f1 - .2, 2 * G): n("bpz", "D1", t, 2., g=.75, loud=True, att=.001); n("spc", "D2", t, .9, g=.4, att=.002)
n("vln", "Bb4", S["7"] + .6, f1 - S["7"] - .6, g=.34, sw=(.08, 1.3), att=.5, rel=.02, gl=1.); n("vln", "A4", S["7"] + 1.2, f1 - S["7"] - 1.2, g=.34, sw=(.08, 1.3), att=.5, rel=.02, gl=2.)
drum(BD % "fff_1", f1, .95); drum(TIMP % (2, "v4"), f1, .8); drum(GONG % "f", f1, .30, 3.5, .7); ch("vc", ["D2", "Eb2", "Ab2"], f1, 1.9, g=.75, sw=(1.3, .12), loud=True, att=.006); ch("vln", ["Ab4", "D5", "Eb5"], f1, 1.5, g=.48, sw=(1.3, .1), loud=True, att=.006)
# ==== 8 the empty taxi: the cellos slide like its metal
for t, a, gl, d in ((S["8"] + .1, "E3", -3, 1.7), (S["8"] + 1.6, "F3", -4, 1.7), (S["8"] + 3.1, "Eb3", -5, 1.7)): n("vc", a, t, d, g=.55, sw=(.3, 1.), gl=gl, att=.35, rel=.25, pan=-.25); n("vla", midi(a) + 6, t + .15, d - .1, g=.34, sw=(.2, .9), gl=gl * .6, att=.4, rel=.25, pan=.3)
drum("Percussion/bassdrum_rub2_v1.wav", S["8"] + .4, .5, 3.); drum("Percussion/bassdrum_rub3_v1.wav", S["8"] + 2.6, .5, 3.)
# ==== 9-10 three looks, one note higher each; at the eye everything screams, then the wipers stop and all of it with them
lk = word("L09", "looks"); pulse(S["9"], S["10"], ["D2", "Eb2", "D2", "F2"], .52, grow=1.55); LOOK = [(S["9"], "D5"), (lk, "F5"), (word("L09", "closer"), "Ab5")]
for k, (t, x) in enumerate(LOOK): ch("vln", [x, midi(x) - 1], t, (LOOK[k + 1][0] if k < 2 else S["10"]) - t + .1, g=.34 + .07 * k, sw=(1., .7) if k < 2 else (.8, 1.7), att=.03, rel=.08, loud=k == 2); n("vsp", x, t, 1., g=.5, loud=True, att=.001); drum(BD % "f_1", t, .4 + .12 * k, 1.4)
e = S["10"]; light(e, 1.); ch("vln", ["D6", "Eb6", "Ab5", "A5"], e, 1.1, g=.55, sw=(1.3, .8), loud=True, att=.004, rel=.01); ch("vc", ["D2", "Eb2", "A2"], e, 1.1, g=.85, sw=(1.3, .7), loud=True, att=.004, rel=.01); drum(BD % "fff_2", e, .9); drum(TIMP % (2, "v4"), e, .7)
# ==== 11-12 the towel: a rush up, one drum, breath; then three plucks: her fingers
a0, a1 = S["11"], C["towelOn"]
for k, t in enumerate(np.arange(a0 + .06, a1 - .02, (a1 - a0 - .06) / 11)): x = midi("D4") + [0, 1, 3, 5, 6, 8, 9, 12, 13, 15, 18, 20][min(k, 11)]; n("vsp", x, t, .5, g=.4 + .035 * k, loud=True, att=.001); n("asp", x - 12, t, .5, g=.4 + .035 * k, loud=True, att=.001)
ch("vla", ["D4", "G#4"], a0 + .1, a1 - a0 - .1, g=.5, sw=(.15, 1.4), gl=5, att=.2, rel=.006); drum(BD % "fff_1", a1, 1.); drum(GIANT % "ff_1", a1, .7, 1.6)
n("vcs", "D2", S["12"], C["press"] - S["12"], g=.5, sw=(.4, .9), att=.5, rel=.1, skip=.4); ch("vlas", ["F#3", "A3"], S["12"] + .3, C["press"] - S["12"] - .3, g=.36, sw=(.4, 1.), att=.5, rel=.08)
for k in range(3): n("bpz", ["D1", "Eb1", "D1"][k], C["press"] + .15 * k, 1.6, g=1. - .12 * k, loud=True, att=.001); n("spc", ["D2", "Eb2", "D2"][k], C["press"] + .15 * k, .8, g=.5, att=.002)
ch("vla", ["F4", "A4"], C["press"], S["13"] - C["press"], g=.36, sw=(1., .3), gl=-1, att=.05, rel=.2)
# ==== 13-17 the call: the waltz, whole; then it loses its teeth
rg = [("D5", 0), ("F#5", .11), ("A5", .22), ("D6", .33), ("A5", .47), ("D6", .58)]; [n("mar", x, C["ring"] + d, .8, g=.55, att=.001, c=pn, pan=0) for x, d in rg]        # the ringtone, a marimba like every phone
t0 = up(C["call"], 1.5); bad = S["14b"]; tb = lambda j: t0 + 1.5 * j
tune(t0, [0, 1, 2, 3], .52, stop=bad - .02); tune(tb(4), [4, 5], .50, stop=S["16"], drop=lambda j, k: (j, k) in {(0, 2), (1, 1), (1, 6)}, cents=lambda t: -9 if t > bad else 0); tune(tb(6), [6, 7], .48, stop=S["16"] - .1, drop=lambda j, k: k in (1, 6) or (j, k) in {(0, 7)}, cents=lambda t: -14)
W = [("D3", "F#3", "A3"), ("E3", "G3", "A3"), ("D3", "F#3", "A3"), ("C#3", "E3", "A3")]
for j, c in enumerate(W): n("vcs", midi(c[0]) - (12 if j != 3 else 0), tb(j), 1.6, g=.36, sw=(.7, 1), att=.2, rel=.25, skip=.3); ch("vlas", c[1:], tb(j), 1.6, g=.30, sw=(.6, 1), att=.25, rel=.25)
ch("vla", ["Eb4", "D4"], word("L14", "lady"), bad - word("L14", "lady"), g=.34, sw=(.1, 1.), att=.4, rel=.06); ch("vln", ["D5", "Eb5"], bad, S["15b"] - bad, g=.22, sw=(1., 1.), att=.05, rel=.1); n("vcs", "Bb1", bad, S["15b"] - bad, g=.5, sw=(1., .8), loud=True, att=.05, rel=.2, skip=.4)
m0, m1 = C["maskBlink"]; ch("vln", ["A4", "Bb4", "E5", "F5"], S["15b"] - .25, m1 - S["15b"] + .30, g=.6, sw=(.12, 1.7), gl=2, loud=True, att=.1, rel=.02); ch("vc", ["C2", "Db2", "G2"], S["15b"] - .1, m1 - S["15b"] + .15, g=.8, sw=(.15, 1.7), loud=True, att=.1, rel=.02); drum(BD % "fff_1", m0, .8, 1.2)
ch("vsp", ["Db5", "D5", "G5", "Ab5"], m0, .8, g=.6, loud=True, att=.001); n("vcs", "Bb1", m1, S["16"] - m1 + .1, g=.4, att=.05, rel=.2, skip=.4)
a, b = S["16"], S["17a"]                                                   # 16: the tune runs down a quarter tone, the strings climb as his head turns
for k, (x, u) in enumerate([("F#5", 0.), ("A5", .24), ("D6", .52), ("C#6", .84)]): tooth(x, a + .05 + u * (b - a - .1) / .92 * .92, .50, -50 * u, -30)
for i, x, gl, d in (("vcs", "D2", 5, 0), ("vc", "Eb3", 7, .1), ("vla", "A3", 9, .25), ("vla", "Bb3", 10, .4), ("vln", "E4", 12, .55), ("vln", "F4", 13, .7)): n(i, x, a + d, b - a - d, g=.52, sw=(.10, 1.5), gl=gl, loud=i != "vcs", att=.3, rel=.02, pan=(d - .35))
for x, t, d in (("F5", b + .08, .95), ("E5", b + 1.0, .62), ("D5", b + 1.6, 1.15), ("C#5", b + 2.72, C["froze"] - b - 2.72)): n("svn", x, t, d + .06, g=.62, sw=(.75, .9), att=.09, rel=.10, skip=.12, pan=.1)      # one violin: the same waltz, in minor
for x, t, c in (("A5", b + .5, -50), ("D6", b + 1.35, -58), ("F#5", b + 2.3, -50), ("A5", b + 3.0, -62)): tooth(x, t, .32, c, -20)
[tooth("C#6", C["froze"] + d, .6 - .05 * k, -50, 0, .7) for k, d in enumerate((0., .19, .38))]                                                   # the last tooth sticks
# ==== 18 the tree; 19: no music at all
f2, br = C["flash2"], C["brake"]; drum(BD % "fff_2", f2, 1.); drum(GONG % "ff", f2, .35, 2.6, .6); drum(TIMP % (2, "v4"), f2, .8); drum(ROLL % (2, "v5"), f2 + .5, .5, br - f2 - .5, swell=(.1, 1.1), fade=.02)
ch("vc", ["D2", "Eb2", "Ab2"], f2, br - f2, g=.8, sw=(1.3, .7), loud=True, att=.005, rel=.03); ch("vla", ["D4", "Ab4", "Eb4"], f2, br - f2, g=.45, sw=(1.2, .8), loud=True, att=.005, rel=.03); ch("vln", ["D5", "Eb5", "A5"], f2 + .5, br - f2 - .5, g=.4, sw=(.1, 1.4), gl=2, loud=True, att=.3, rel=.03)
drum(BD % "fff_1", br, 1.); drum(TIMP % (2, "v4"), br, .8); ch("vc", ["C2", "Db2", "G2"], br, .85, g=.9, sw=(1.4, .1), loud=True, att=.004)
# ==== 20 whole again, with warm strings; breaks off with the lamp
o0 = up(C["towelOff"] + .3); tune(o0, [0, 1, 2, 3], .55, stop=C["lampOut"])
for j, c in enumerate([("D2", "D3", "F#3", "A3", "D4"), ("E2", "E3", "G3", "A3", "C#4"), ("D2", "D3", "F#3", "A3", "D4"), ("A2", "A2", "E3", "G3", "C#4")]):
    t = o0 + 1.5 * j; q = min(1.62, C["lampOut"] - t); n("vcs", c[0], t, q, g=.60, sw=(.8, 1), att=.10, rel=.12, skip=.3, loud=True); n("vcs", c[1], t, q, g=.36, sw=(.8, 1), att=.12, rel=.12, skip=.3, pan=-.2); ch("vlas", c[2:4], t, q, g=.42, sw=(.8, 1), att=.12, rel=.12, skip=.3); n("vlns", midi(c[4]) + 12, t, q, g=.34, sw=(.7, 1), att=.18, rel=.12, skip=.3, pan=-.25)
for x, t, d in (("F#4", 0, 1.), ("A4", 1., .5), ("C#5", 1.5, 1.), ("B4", 2.5, .5), ("A4", 3., .5), ("F#4", 3.5, .5), ("G4", 4., .5), ("E4", 4.5, .7)): n("svn", x, o0 + t, d + .08, g=.40, att=.08, rel=.1, skip=.12, pan=.15)
# ==== 21 the four blows; 22 one bowed note per look
for k, d in enumerate(C["dents"]): drum(BD % ("f_1" if k < 2 else "fff_1"), d, .55 + .12 * k, 1.4); drum(TIMP % (1, "v3"), d, .3 + .1 * k, 1.)
ch("vc", ["D2", "Eb2"], C["dents"][3], S["22"] - C["dents"][3] + .1, g=.7, sw=(1.2, .25), gl=-2, loud=True, att=.01, rel=.1)
for x, t, d in (("A3", S["22"] + .22, 1.35), ("Bb3", word("L21", "shoe") + .05, 1.5), ("G#3", word("L21", "knows") + .1, S["23a"] - word("L21", "knows") - .12)): n("svn", x, t, d, g=.62, sw=(.8, 1.), att=.08, rel=.25, skip=.1); n("vcs", midi(x) - 12, t, d, g=.40, sw=(.8, 1.), att=.12, rel=.25, skip=.3, pan=-.2)
# ==== 23 that night: the only fast music, up to the bang
a, bn = S["23a"], C["bang"]; Q = G / 4; riff = ["D2", "D2", "Eb2", "D2", "F2", "D2", "Eb2", "D2"]; I3 = (("spc", 0, 1.), ("bsp", -12, .8), ("asp", 12, .55))
def drive(p, q_, tr, g, more=()):
    for t in np.arange(np.ceil(p / Q - 1e-6), np.ceil(q_ / Q - 1e-6)) * Q:
        z = int(round(t / Q)); v = g * (1. if z % 4 == 0 else .72 if z % 2 == 0 else .55)
        for i, o, h in I3 + tuple(more): n(i, midi(riff[z % 8]) + o + tr, t, .6, g=v * h, loud=z % 4 == 0 or g > .8, att=.001, pan=(o / 40 - .1))
        if z % 4 == 0: drum(BD % "f_1", t, .42 * g + .15, .9, fade=.2)
        if z % 8 == 6: drum(TIMP % (1, "v3"), t, .4 * g, .7, fade=.2)
drive(a, S["23b"], 0, .70); drive(S["23b"], S["23c"], 3, .85, (("vsp", 24, .5),)); drive(S["23c"], bn, 6, 1., (("vsp", 24, .6),))
ch("vln", ["D5", "Ab5"], a, S["23c"] - a, g=.32, sw=(.3, 1.), att=.05, rel=.05, gl=3); ch("vln", ["F5", "Gb5", "B5", "C6"], S["23c"], bn - S["23c"], g=.5, sw=(.25, 1.5), gl=6, loud=True, att=.1, rel=.004); drum(ROLL % (3, "v5"), S["23c"] + .2, .75, bn - S["23c"] - .2, swell=(.08, 1.2), fade=.004)
drum(BD % "fff_1", bn, 1.3); drum(GIANT % "ff_1", bn, 1.1); drum(TIMP % (2, "v4"), bn, .9); ch("vc", ["C2", "Db2", "F#2"], bn, .3, g=1.1, sw=(1.3, .5), loud=True, att=.002, rel=.05)
# ==== 24 no music while she is still moving; one bow when he doesn't turn; 25-26 closer and closer
n("vcs", "D2", at("L24") - .1, S["25"] - at("L24") + .15, g=.55, sw=(.25, 1.), att=.6, rel=.05, skip=.4); n("cbs", "D1", at("L24") - .1, S["25"] - at("L24") + .15, g=.35, sw=(.25, 1.), att=.6, rel=.05, skip=.4)
p, l2, s_ = C["part"], C["light2"], C["still"]; ch("vla", ["D4", "Eb4"], p, S["26"] - p + .05, g=.42, sw=(.3, .8), att=.2, rel=.08); ch("vc", ["D2", "Eb2"], p, S["26"] - p + .05, g=.5, sw=(.5, .8), att=.1, rel=.08); light(l2, 1.)
ch("vln", ["A5", "Bb5"], l2, S["26"] - l2 + .05, g=.34, sw=(1.1, .5), att=.01, rel=.08); drum(BD % "f_1", l2, .7, 2.); n("vsp", "Bb5", l2, 1., g=.5, loud=True, att=.001)
pulse(S["26"], 90., ["D2", "Eb2"], .62, step=G, acc=1); pulse(90., 91.5, ["D2", "Eb2", "D2", "F2"], .58); pulse(91.5, s_, ["D2", "Eb2", "F2", "Gb2"], .85, step=Q)
for k, (i, x, d) in enumerate((("vc", "D3", 0), ("vla", "Eb4", .7), ("vla", "E4", 1.3), ("vln", "F4", 1.8), ("vln", "Ab4", 2.2), ("vln", "A4", 2.5))): n(i, x, S["26"] + d, s_ - S["26"] - d, g=.46, sw=(.32 if k == 0 else .15, 1.5), gl=2 + .6 * k, loud=k > 2, att=.25, rel=.004, pan=(-.5 + .2 * k))
# ==== 27 silence. 28 the warm chord: her three notes on a violin
h0, h1 = S["28"], C["fall"]; n("vcs", "D2", h0, h1 - h0 + .12, g=.62, sw=(.75, 1.), att=.10, rel=.2, skip=.35, loud=True); n("vcs", "A2", h0 + .03, h1 - h0 + .1, g=.36, sw=(.75, 1.), att=.14, rel=.2, skip=.35, pan=-.25); n("vlas", "F#3", h0 + .05, h1 - h0 + .08, g=.40, sw=(.7, 1.), att=.16, rel=.2, skip=.3, pan=.25); n("vlas", "D4", h0 + .8, h1 - h0 - .7, g=.30, sw=(.6, 1.), att=.3, rel=.2, skip=.3)
for x, t, d in (("F#4", h0 + .04, .74), ("A4", C["hold"] - .02, .86), ("D5", C["hold"] + .82, h1 - C["hold"] - .70)): n("svn", x, t, d + .06, g=.68, sw=(.85, 1.), att=.07, rel=.16, skip=.12, pan=.05)
# ==== 30 the box alone, whole; it ends at home. 31 the string again, the light goes out
k0 = C["awake"] + .06; [tooth(x, k0 + d, .5) for x, d in (("F#5", 0), ("A5", .5), ("D6", 1.), ("C#6", 1.5), ("D6", 2.25))]; [tooth(x, k0 + d, .15) for x, d in (("D4", 0), ("F#4", .5), ("A4", 1.), ("A4", 1.5), ("D4", 2.25), ("F#4", 2.25))]
z = S["31"]; bare(z, 2.45); n("vcs", "D2", z + 2.2, C["black"] - z - 2.2, g=.62, sw=(.8, .35), loud=True, att=.2, rel=.3, skip=.5); n("cbs", "D1", z + 2.2, C["black"] - z - 2.2, g=.3, sw=(.8, .35), att=.2, rel=.3, skip=.5); light(C["lastOff"], .9)

# ---- rooms, then the moments where the score stops dead (reverb too)
def room(x, wet, tail=4.5, seed=5, lo=220):
    k = int(1.4 * SR); ir = np.random.RandomState(seed).randn(k, 2) * np.exp(-np.arange(k) / SR * tail)[:, None]; ir = sosfilt(butter(2, [lo, 5500], "band", fs=SR, output="sos"), ir, axis=0); ir /= np.sqrt((ir ** 2).sum(0))
    return x + wet * np.stack([fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in (0, 1)], 1)
N = int(DUR * SR) + 1; tt = np.arange(N) / SR
def stops(x, wet, tl, cuts):
    """between two cuts the score lives in its own room, so no old echo comes back when it starts again"""
    y = np.zeros((N, 2)); a = 0.
    for c, b in sorted(cuts) + [(1e9, 1e9)]:
        m = (np.clip((tt - a) / .004 + 1, 0, 1) * np.clip((c - tt) / .012 + 1, 0, 1))[:, None]; i, j = int(max(0, a - .1) * SR), int(min(DUR, c + .1) * SR)
        y[i:j] += (room((x[:N] * m)[i:j], wet, tl) * m[i:j]) if j > i else 0; a = b
    return y
CUT = [(C["wipeStop"], S["11"]), (S["19"], o0 - .02), (C["lampOut"], C["dents"][0] - .02), (bn + .24, at("L24") - .11), (s_, h0 - .01)]
for name, c, wet, tl, cuts in (("strings", st, .19, 4.5, CUT), ("piano", pn, .22, 3.2, CUT[1:]), ("box", bx, .10, 6., [(C["froze"] + .60, C["towelOff"]), CUT[2]]), ("drums", dr, .13, 5., CUT[1:])):
    x = stops(sosfilt(butter(2, 34, "high", fs=SR, output="sos"), c.x, axis=0), wet, tl, cuts); y = resample_poly(x, 160, 147, axis=0).astype(np.float32); wavfile.write(f"{OUT}/{name}.wav", 48000, y); print(name, round(float(np.abs(y).max()), 2), len(y) / 48000)
print("box tooth", round(F0, 2), "Hz | box starts", t0, o0, round(k0, 3))
