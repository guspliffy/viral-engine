#!/usr/bin/env python3
# The Yellow Weasel: THE SCORE, from notes, in the colour of northern China. Recorded instruments only, all CC0: no synth, no hum drone, no choir pad.
#   solo violin (played as an erhu: low register, nasal, every note slides in), strings, trombone, drums, gong: VSCO 2 CE (CC0) https://github.com/sgossner/VSCO-2-CE
#   zither = Dan Tranh, lute = strumstick, low flute = bass recorder, wood block, bowed cymbal, bowed brake drum: VCSL (CC0) https://github.com/sgossner/VCSL
#   get them: git clone --depth 1 <address> out/instruments/{vsco,vcsl} (a sparse checkout of the folders in INST and below will do); needs numpy, scipy
#   nice -n 19 python3 storyboards/series/legend/yellow-weasel/sound/score.py [out/instruments]
# -> sound/{orch,erhu,pluck,pulse,solo}.ogg + score.json. EVERY position comes from timing.json; then run ../yw-mix.mjs.
# THE LULLABY (our own, 3/4, pentatonic on D): A . B | G - - | E G A | D - - | E . G | A . B | G E . | D - -
#   11: hummed by the wrong mouth (sound/fx/hum-*: three held notes of a woman humming, moved to our notes; the B too long), as far as lull11 lasts.
#   24: the erhu alone, as many whole bars as lull24 holds at a singable pace; from winter to winter a half step lower and thinner; it breaks off before the D.
import importlib.util, json, os, subprocess, sys, warnings
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt, iirpeak, filtfilt
warnings.filterwarnings("ignore")
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END, BLACK = TJ["end"], TJ["black"]; Q = TJ["cues"]; LN = TJ["lines"]
S = lambda n, s=0.0: SH[n]["t0"] + s
def W(i, word): l, w = LN[i]["words"], word.lower(); return next((v for v in l if v[0].lower().strip(".,!?") == w), l[-1])[1]
V0 = lambda i: LN[i]["voiced"][0][0]
VE = lambda i: LN[i]["voEnd"]
INS = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else ROOT + "/out/instruments"
hc.INST.update({
    "vas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vns": ("Strings/Violin Section/susVib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "vno": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)", "p", "f", 0), "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12),
    "tbn": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "rec": (hc.V2 + "Aerophones/Edge-blown Aerophones/Baroque Bass Recorder/SusVib", r"_([A-G]#?\d)_()", "", "", 12)})
hc.PLUCK |= {"cbp"}
hc.INST = {k: hc.INST[k] for k in "lut ban vln vla vc cb vcs cbs vas vns vno cbp tbn rec".split()}
bank = hc.Bank(INS + "/vsco")
OFF = dict([("B1", .04), ("B2", .27), ("B3", -.05), ("B4", -.1), ("C#2", .3), ("C#3", .55), ("C#4", -.04), ("D#2", .3), ("D#3", .12), ("D#4", .02), ("F#2", .2), ("F#3", -.07), ("F#4", -.08), ("G#2", .24), ("G#3", -.04), ("G#4", -.02)])
bank.notes["lut"] = [(m + OFF.get(os.path.basename(p).split("_")[0], 0), v, p) for m, v, p in bank.notes["lut"]]   # the Dan Tranh's strings are up to .6 of a semitone off their names (measured in oiwa/sound/score.py)
VI = hc.V2 + "Idiophones/Struck Idiophones/"; BOWC, BOWI = VI + "Suspended Cymbal 1/susCymb1_bow_%d.wav", VI + "Brake Drum/BrakeDrum%d_Bowed_rr%d_Mid.wav"; BLOCK = VI + "Woodblock/wood_click_%s.wav"

seed = [23]
def rnd(): seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
N = int(round(END * SR)); STEMS = {k: np.zeros((N, 2)) for k in ("orch", "erhu", "pluck", "pulse", "solo")}; ROWS = []
def lay(stem, t0, x):
    o = STEMS[stem]; i = int(round(t0 * SR))
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), N - i)
    if n > 0: o[i:i + n] += x[:n]
def lvl(x, db): w = int(.4 * SR); m = np.pad(x.mean(1), w); return x * 10 ** (db / 20) / (np.sqrt(np.convolve(m * m, np.ones(w) / w, "same").max()) + 1e-12)
class Seg:
    """one passage: t0 on the board; stop = everything damped there; db = level of its loudest 400 ms; pres = more of the bow and wood (400-3200 Hz) so that low strings are heard on a phone"""
    def __init__(s, name, t0, db, stop, damp=.05, stem="orch", pres=0., dense=0., out=None):
        s.name, s.t0, s.db, s.stop, s.damp, s.stem, s.pres, s.dense, s.out = name, t0, db, stop, damp, stem, pres, dense, out; s.c = hc.Cue(bank, max(.1, stop - t0))
    def note(s, inst, n, t, dur, g=.5, **k):
        u = max(0, t - s.t0)
        if u < s.c.sec - .02 and dur > .02: s.c.note(inst, n, u, dur, g=g, **k)
    def drum(s, p, t, g=.8, **k):
        if t - s.t0 < s.c.sec - .02: s.c.drum(p, max(0, t - s.t0), g, **k)
    def render(s):
        x = s.c.done(True)[:int(max(0, s.stop - s.t0) * SR)]
        if not len(x): return x
        k = min(len(x), int(s.damp * SR)); x[-k:] *= np.linspace(1, 0, k)[:, None] ** 2
        if s.pres: x = x + s.pres * sosfiltfilt(butter(1, [400, 3200], "band", fs=SR, output="sos"), x, axis=0)
        if s.dense: x = np.tanh(x * s.dense / np.abs(x).max()) / np.tanh(s.dense)
        if s.out is not None: x = x * np.interp(np.arange(len(x)) / SR + s.t0, *zip(*s.out))[:, None]          # a drawn volume line: (second on the board, gain)
        return lvl(x, s.db)
    def end(s):
        x = s.render()
        if len(x): lay(s.stem, s.t0, x); ROWS.append((s.name, s.t0, s.stop, s.db))
def bows(s, inst, n, a, b, step=.9, g=.4, lo=.5, bend=0., g1=None, **k):
    """one pitch held from a to b, never a drone: a new bow every `step` s, each swells; bend = semitones over the whole length"""
    m = midi(n) if isinstance(n, str) else n; t = a
    while t < b - .08:
        d = min(step * (1 + .12 * rnd()), b - t); u, v = (t - a) / (b - a), (t + d - a) / (b - a)
        s.note(inst, m + bend * u, t, d + (.08 if t + d < b - .08 else 0), g=g + ((g1 or g) - g) * u, swell=(lo, 1.1), glide=bend * (v - u), **{"att": .1, "rel": .1, **k}); t += d

# ---- plucked strings, the pitch a curve (the bend comes when the note already stands): zither + lute + a double bass string under it
def sample(inst, m, q):
    z = [z for z in bank.notes[inst] if z[1] == q] or bank.notes[inst]; k = min(z, key=lambda z: abs(z[0] - m)); r, a = bank.load(k[2], False); return r, a.mean(1)[int(.006 * r):], k[0]
def pluck(n, dur, bend=0., b0=.4, b1=1.0, body=0., q="ff", lute=.5):
    N_ = int(dur * SR); u = np.arange(N_) / SR; c = bend * .5 * (1 - np.cos(np.pi * np.clip((u - b0) / max(.01, b1 - b0), 0, 1))); m = midi(n); x = np.zeros(N_)
    for inst, mm, g, qq in (("lut", m, 1., q), ("ban", m, lute, "vl3" if q == "ff" else "vl2"), ("cbp", m - 12 if m < 55 else m - 24, body, "v3")):
        if not g: continue
        r, a, k0 = sample(inst, mm, qq); pos = np.cumsum(2 ** ((mm + c - k0) / 12) * r / SR); L = len(a) - 2; ok = pos < L; i = np.minimum(pos.astype(int), L); f = pos - i; x += g * (a[i] * (1 - f) + a[i + 1] * f) * ok
    a, z = int(.0012 * SR), min(N_, int(min(.6, dur / 3) * SR)); x[:a] *= np.linspace(0, 1, a); x[-z:] *= np.linspace(1, 0, z) ** 2
    d = int(.012 * SR); y = np.zeros_like(x); y[d:] = x[:-d]; return np.stack([x + .12 * y, x + .2 * y], 1)
def KP(name, t, x, db, stem="pluck"): lay(stem, t, lvl(x, db)); ROWS.append((name, t, t + len(x) / SR, db))

# ---- THE ERHU: one bow line on a solo violin's recorded notes; the pitch is one curve (it slides into every note, the shake comes late), the tone nasal: a small skin-covered box
def nasal(x, thin=0.):
    x = sosfiltfilt(butter(2, 230 + 330 * thin, "high", fs=SR, output="sos"), x)
    for f, q, g in ((1050, 1.6, 1.5), (2600, 2.2, .7)): b, a = iirpeak(f, q, fs=SR); x = x + g * filtfilt(b, a, x)
    return sosfiltfilt(butter(2, 7200 - 3000 * thin, "low", fs=SR, output="sos"), x)
def bowline(notes, slide=.13, shake=.22, loud=False, thin=0., first=0., rel=.12, att=.05):
    """notes: (pitch, start s, length s, loudness); first = semitones it slides in from; returns mono from second 0"""
    T = max(t + d for _, t, d, _ in notes) + .05; n = int(T * SR); u = np.arange(n) / SR; cur = np.zeros(n); y = np.zeros(n); ms = [midi(p) if isinstance(p, str) else p for p, *_ in notes]
    for k, (_, t, d, _) in enumerate(notes):
        w = np.clip((u - t + .03) / slide, 0, 1); prev = ms[k - 1] if k else ms[0] - first; tgt = prev + (ms[k] - prev) * .5 * (1 - np.cos(np.pi * w)); cur = np.where(u >= t - .03, tgt, cur) if k else tgt
        late = np.clip((u - t - .28) / .35, 0, 1) * (u < t + d); cur = cur + shake * late * np.sin(2 * np.pi * 5.6 * (u - t))
        if k + 1 < len(notes): pass
    for k, (_, t, d, g) in enumerate(notes):
        a, b = int(max(0, t - .04) * SR), min(n, int((t + d + .05) * SR)); z = [z for z in bank.notes["vno"] if z[1] == ("f" if loud else "p")]; s = min(z, key=lambda z: abs(z[0] - ms[k])); r, w = bank.load(s[2], True); w = w.mean(1); L = len(w) - 2
        pos = int(.05 * r) + np.cumsum(2 ** ((cur[a:b] - s[0]) / 12) * r / SR); lo, hi = min(int(.6 * r), L // 3), L - int(.3 * r); o = pos > hi; q = (pos[o] - hi) % (2 * (hi - lo)); pos[o] = np.where(q < hi - lo, hi - q, 2 * lo - hi + q)
        i = np.minimum(pos.astype(int), L); f = pos - i; m = b - a; j = np.arange(m) / SR; e = np.minimum(1, j / (att if k == 0 else .07)) * np.minimum(1, (m / SR - j) / (rel if k == len(notes) - 1 else .07)); y[a:b] += (w[i] * (1 - f) + w[i + 1] * f) * np.sin(np.clip(e, 0, 1) * np.pi / 2) * g * (.8 + .3 * np.sin(np.pi * j / (m / SR)))
    return nasal(y, thin)
def room(x, wet=.12, pan=0.):
    d1, d2 = int(.023 * SR), int(.037 * SR); l, r = x.copy(), x.copy(); l[d1:] += wet * x[:-d1]; r[d2:] += wet * x[:-d2]; return np.stack([l * min(1, 1 - pan), r * min(1, 1 + pan)], 1)
def EH(name, t0, notes, db, stem="erhu", stop=None, damp=.01, **k):
    x = room(bowline(notes, **k), pan=.12)
    if stop is not None: x = x[:max(1, int((stop - t0) * SR))]; m = min(len(x), int(damp * SR)); x[-m:] *= np.linspace(1, 0, m)[:, None]
    lay(stem, t0, lvl(x, db)); ROWS.append((name, t0, t0 + len(x) / SR, db)); return x

# ---- THE LULLABY
TUNE = [[("A4", 2), ("B4", 1)], [("G4", 3)], [("E4", 1), ("G4", 1), ("A4", 1)], [("D4", 3)], [("E4", 2), ("G4", 1)], [("A4", 2), ("B4", 1)], [("G4", 1), ("E4", 2)], [("D4", 3)]]
LULL = []
# the wrong mouth: held hummed notes, each pitch period taken out and set again at our pitch (the mouth's own colour stays)
def fx(n): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{HERE}/fx/{n}.ogg", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
def marks(x, lo=230, hi=480):
    """the start of every pitch period of a held note"""
    w = 2048; P = []
    for i in range(0, len(x) - 2 * w, 512): s = x[i:i + w]; c = [np.dot(s, x[i + l:i + l + w]) / (np.linalg.norm(x[i + l:i + l + w]) + 1e-9) for l in range(int(SR / hi), int(SR / lo))]; P.append(int(SR / hi) + int(np.argmax(c)))
    p = np.median(P); y = sosfiltfilt(butter(2, SR / p * 1.4, "low", fs=SR, output="sos"), x); m = [int(np.argmax(y[:int(p)]))]
    while m[-1] + 1.3 * p < len(x): a = int(m[-1] + .8 * p); m.append(a + int(np.argmax(y[a:int(m[-1] + 1.2 * p)])))
    return np.array(m), p
def even(x): w = int(.05 * SR); return x / (np.sqrt(np.convolve(x * x, np.ones(w) / w, "same")) + .02)
SRC = [(f, *marks(f)) for f in map(even, (fx("hum-1"), fx("hum-2"), fx("hum-3")))]
def hum(notes, breathy=.0):
    """notes: (pitch, start, length, loudness)"""
    T = max(t + d for _, t, d, _ in notes) + .3; n = int(T * SR); y = np.zeros(n + 4000)
    for k, (p, t, d, g) in enumerate(notes):
        m = midi(p); x, mk, per = min(SRC, key=lambda s: abs(69 + 12 * np.log2(SR / s[2] / 440) - m)); pos = max(0, t - .05) * SR; z = (t + d + .05) * SR; prev = midi(notes[k - 1][0]) if k else m - 1.2; j0 = 6
        span = len(mk) - 12; j = 0.
        while pos < z:
            u = pos / SR - t; c = prev + (m - prev) * float(np.clip((u + .05) / .16, 0, 1)) + .16 * float(np.clip((u - .4) / .4, 0, 1)) * np.sin(2 * np.pi * 5.1 * u); q = SR / (440 * 2 ** ((c - 69) / 12))
            i = int(j) % (2 * span); i = j0 + (i if i < span else 2 * span - i - 1); h = int(per); a = mk[i] - h; w = np.hanning(2 * h)
            if a >= 0 and a + 2 * h < len(x):
                e = min(1, (pos / SR - t + .05) / .09, (z - pos) / SR / .09); b = int(pos); s = x[a:a + 2 * h] * w * g * max(0, e) * (q / per) ** .5
                if b + 2 * h < len(y): y[b:b + 2 * h] += s
            pos += q; j += q / per
    return y[:n]

# ==== the opening: ONE bow stroke that begins in the film's last tenth of a second and slides up hard in the first; two low blows of the strings
LEAD, z = .1, S(2, .15); s = Seg("1 the bow slides up", 0, -6, z + LEAD, damp=.5); d = z + LEAD
for n, g, gl, p in (("D5", .75, 8, .1), ("G4", .6, 9, -.3), ("Eb5", .55, 8.5, .3)): s.note("vln", n, 0, .75, g=g, glide=gl, swell=(.35, 1.4), att=.05, rel=.06, loud=True, pan=p)
for n, g, p in (("A#5", .5, .1), ("E5", .4, -.3), ("B5", .45, .3)): s.note("vln", n, .68, d - .68, g=g, glide=-.4, swell=(1.4, .22), att=.05, rel=.3, loud=True, pan=p)
OPEN = s.render(); k = int(LEAD * SR); OPEN *= np.interp(np.arange(len(OPEN)) / SR - LEAD, (Q["palms1"], Q["palms1"] + .1, Q["palms1"] + .22), (.22, .22, 1.))[:, None]      # the palms are heard first
lay("orch", END - LEAD, OPEN[:k]); lay("orch", 0, OPEN[k:]); ROWS.append((s.name, 0, z, s.db))
x = room(bowline([("D4", .0, .3, 1.), ("A#4", .22, 1.0, 1.1)], slide=.4, loud=True, first=5, att=.004, rel=.5, shake=.5)); x *= np.interp(np.arange(len(x)) / SR, (Q["palms1"] + .1, Q["palms1"] + .22), (.35, 1.))[:, None]; lay("erhu", 0, lvl(x, -10)); ROWS.append(("1 the erhu under it", 0, len(x) / SR, -10))
a = Q["palms1"]; s = Seg("1 low strings hit", 0, -8, z, damp=.6, pres=.4); [s.note(i, n, a - .012, 1.9, g=g, swell=(1.4, .15), att=.004, rel=.4, loud=True) for i, n, g in (("vc", "D2", .9), ("vc", "D#2", .7), ("cb", "D2", .8))]; s.drum(hc.BD % "fff_1", a - .012, .8, dur=1.6); s.drum(hc.GIANT % "ff_1", a - .012, .6, dur=1.2, rate=.8); s.end()
# ==== 2: high and thin while the thread pulls; the tailor: one low plucked note
a, z = S(2, .1), Q["tailor2"]; s = Seg("2 the thread, high strings", a, -25, z + .15, damp=.15); s.note("vns", "E6", a, z - a, g=.4, swell=(.2, 1.2), glide=.7, att=.4, rel=.1, pan=.3); s.note("vns", "F6", a + .3, z - a - .3, g=.35, swell=(.2, 1.2), glide=-.6, att=.4, rel=.1, pan=-.3); s.end()
KP("2 one low pluck", Q["tailor2"], pluck("D3", 1.7, bend=-1.2, b0=.4, b1=1.1, body=.9), -17)
# ==== 3: one curious pluck.  4: low bows come nearer, a tone too close; they stop when the fingers begin
KP("3 the curious pluck", Q["smile3"], pluck("E4", 1.1, bend=1.0, b0=.22, b1=.6, q="mf"), -20)
a, z = S(4), Q["taps4"][0]; s = Seg("4 he comes nearer", a, -19, z, damp=.02, pres=1.8); bows(s, "vcs", "D2", a, z, step=.7, g=.5, lo=.3, g1=.7, loud=True); bows(s, "vcs", "D#2", a + .3, z, step=.6, g=.3, lo=.2, g1=.6); s.end()
a, z = Q["taps4"][0], S(5); s = Seg("4 high, while he taps", a, -27, z + .2, damp=.2); s.note("vno", "D6", a, z + .2 - a, g=.4, swell=(.4, 1), glide=-.5, att=.2, rel=.2); s.end()
# ==== 5: the erhu alone, a shy question that nobody answers
a, z = S(5, .25), S(6) - .15; d = (z - a) / 7.6
EH("5 a shy question", a, [("E4", 0, 1.5 * d, .8), ("G4", 1.5 * d, 1.0 * d, .9), ("A4", 2.5 * d, 1.9 * d, 1.), ("G4", 4.4 * d, .7 * d, .8), ("A4", 5.1 * d, .7 * d, .85), ("B4", 5.8 * d, 1.8 * d, .8)], -18, first=2, rel=.3)
# ==== 6: a held high string that does not resolve
a, z = Q["bow6"][0], S(7); s = Seg("6 held, unresolved", a, -20, z, damp=.12); s.note("vns", "A#5", a, z - a, g=.45, swell=(.3, 1.2), att=.3, rel=.06, pan=.2); s.note("vns", "E6", a + .25, z - a - .25, g=.4, swell=(.3, 1.2), att=.3, rel=.06, pan=-.2); s.note("vno", "B5", Q["gone6"], z - Q["gone6"], g=.4, swell=(.6, 1.2), att=.08, rel=.06); s.end()
# ==== 7: it notices the hat: one low pluck, the skin of a gong; a low flute over the field
a = Q["prints7"]; KP("7 low pluck", a, pluck("D3", 1.6, bend=-.8, b0=.5, b1=1.2, body=1.), -16); s = Seg("7 gong skin", a - .026, -18, S(8), damp=.3, stem="pulse"); s.drum(hc.GONG % "p", a - .026, .7, dur=S(8) - a, rate=.8, fade=.5); s.drum(hc.BD % "mp_1", a - .026, .5, dur=1.); s.end()
s = Seg("7 low flute", a + .35, -21, S(8, .3), damp=.3); d = S(8, .3) - a - .35; s.note("rec", "A3", a + .35, d * .62, g=.6, swell=(.4, 1), att=.14, rel=.12, glide=.15); s.note("rec", "G3", a + .35 + .55 * d, d * .45, g=.5, swell=(1, .4), att=.1, rel=.25, glide=-.3); s.end()
# ==== 8: a pulse, 74, low plucks.  9: twice as fast; the strings swell to the end of her line and on, until EVERYTHING is cut
def pulse(name, a, b, bpm, db, ns=("D3",), drum=.5, g0=.6, g1=1.):
    t, k, q = a, 0, 60 / bpm; o = Seg(name + ", skin", a - .01, db - 4, b, damp=.004, stem="pulse"); P = np.zeros((int((b - a) * SR) + 1, 2))
    while t < b - .05:
        g = g0 + (g1 - g0) * (t - a) / max(.1, b - a); x = lvl(pluck(ns[k % len(ns)], min(1.1, 1.6 * q), body=1., lute=.7), 0) * g; i = int((t - a) * SR); m = min(len(x), len(P) - i); P[i:i + m] += x[:m]
        o.drum(hc.BD % ("f_1" if g > .75 else "mp_1"), t - .008, drum * g, dur=.5, fade=.2); t += q; k += 1
    m = min(len(P), int(.004 * SR)); P[-m:] *= np.linspace(1, 0, m)[:, None]; lay("pluck", a, P * 10 ** (db / 20)); ROWS.append((name, a, b, db)); o.end()
pulse("8 pulse 74", Q["fence8"], Q["grab9"], 74, -20, ("D3", "D3", "D#3"))
a = Q["fence8"] + .5; s = Seg("8 low under the pulse", a, -23, Q["grab9"], damp=.1, pres=1.6); bows(s, "vcs", "A2", a, Q["grab9"], g=.4, bend=1); s.end()
CUT = Q["cut10"]; pulse("9 pulse 148", Q["grab9"], CUT, 148, -18, ("D3", "D3", "D#3", "D3"), drum=.7, g0=.6, g1=1.1)
a, h = Q["grab9"], Q["hands9"]; e = max(h + .6, VE("L09")); s = Seg("9 the strings swell", a, -11, CUT, damp=.003, pres=.8, out=[(a, .14), (Q["tap9"] - .02, .34), (Q["tap9"], .12), (Q["tap9"] + .25, .2), (h, .55), (e, .85), (min(e + .4, CUT - .3), .55), (CUT, 1.)]); d = CUT - a
for i, n, gl, g, p in (("vla", "D4", 3, .5, -.3), ("vln", "D#5", 3, .45, .3), ("vln", "A4", 4, .45, -.1), ("vc", "D3", 1, .6, .1), ("vc", "D2", 0, .6, 0)): s.note(i, n, a, d, g=g, glide=gl, att=.2, rel=.004, loud=True, pan=p)
s.end()
a = Q["hands9"]; s = Seg("9 his hands were on her", a - .4, -15, a + .9, damp=.6); s.drum(BOWC % 7, a - .4, .5, dur=1.3, swell=(.1, 1.2), pan=-.3); s.drum(hc.BD % "f_1", a, .6, dur=.9); s.end()
# ==== 10: nothing. At the empty window a tiny high string.  11: it stays until her throat
a, z = Q["empty10"], Q["throat11"] + .05; s = Seg("10 a tiny high string", a, -33, z + .5, damp=.4); s.note("vno", "D7", a, z - a + .45, g=.4, swell=(.12, 1), glide=-.3, att=.3, rel=.2); s.end()
# the lullaby, hummed outside
h0, h1 = Q["lull11"][0], Q["pat12"][0] - .02; q = float(np.clip((h1 - h0) / 4.7, .84, 1.0)); t, ns = 0., []
for b in TUNE:
    for n, d in b:
        d = d * q * (1.22 if len(ns) == 1 else 1.)                                  # the second note, B: a little too long
        if h0 + t < h1 - .15: ns.append((n, t, min(d, h1 - h0 - t), .8 + .05 * len(ns))); LULL.append((round(h0 + t, 3), n)); t += d
x = hum(ns); x = x[:int((h1 - h0) * SR)]; m = int(.012 * SR); x[-m:] *= np.linspace(1, 0, m); lay("solo", h0, lvl(room(x, .25), -17)); ROWS.append(("11 the lullaby, hummed", h0, h1, -17))
# ==== 12: low strings, very low, uneasy.  13: the bar: bowed metal; the pulse again, slower
a, z = Q["pat12"][1] + .25, Q["lift13"][0]; s = Seg("12 low and uneasy", a, -20, z + .1, damp=.2, pres=2.0); bows(s, "cbs", "D2", a, z, step=1.1, g=.5, lo=.4, bend=-.6); bows(s, "vcs", "A#2", a + .8, z, step=1.0, g=.3, lo=.3, bend=.4); s.end()
a, z = Q["lift13"][0], Q["fingers13"]; s = Seg("13 the bar creeps up", a - .1, -20, z + .1, damp=.12, pres=.6); s.drum(BOWI % (1, 2), a - .1, .5, dur=z - a + .2, rate=.7, swell=(.12, 1.2)); s.note("cbs", "D#2", a, z - a, g=.5, swell=(.4, 1.2), glide=1, att=.15); s.end()
pulse("13 pulse 60", Q["fingers13"], Q["pull14"], 60, -21, ("D3", "D3", "D#3"), g0=.7)
a, z = Q["fingers13"], Q["pull14"]; s = Seg("13 under it", a, -23, z, damp=.1, pres=1.6); bows(s, "vcs", "D2", a, z, step=1.2, g=.45); bows(s, "vas", "D#4", a + 1.0, z, step=1.3, g=.22, lo=.2); s.end()
# ==== 14: the music rises with her idea; the bar falls: big, relief for one moment
a, m_, z = Q["pull14"], Q["palm14"], Q["drop14"]; s = Seg("14 her idea", a, -15, z, damp=.02, pres=1.0, out=[(a, .3), (m_, .8), (m_ + .02, .4), (Q["letgo14"], .9), (z, 1.)]); d = (m_ - a) / 4
for k, n in enumerate(("D3", "E3", "G3", "A3")): s.note("vcs", n, a + k * d, d + .12, g=.55, swell=(.6, 1.1), att=.07, rel=.08, loud=True)
s.note("vas", "B3", m_, z - m_, g=.5, swell=(.5, 1.2), att=.1, rel=.02); s.note("vns", "E4", m_ + .3, z - m_ - .3, g=.4, swell=(.3, 1.3), att=.3, rel=.02, pan=.3); s.note("vns", "A4", m_ + .3 + (z - m_) * .4, (z - m_) * .5, g=.4, swell=(.3, 1.3), att=.3, rel=.02, pan=-.3); s.end()
s = Seg("14 the bar falls", z - .012, -10, max(z + .9, S(15, .3)), damp=.5, stem="pulse"); s.drum(hc.BD % "fff_1", z - .012, 1., dur=1.5); s.drum(hc.GIANT % "ff_1", z - .012, .8, dur=1.4, rate=.75); s.drum(hc.GONG % "mf", z - .012, .22, dur=1.4, rate=.8); s.end()
s = Seg("14 one moment of relief", z, -16, S(15, .35), damp=.3); [s.note(i, n, z, S(15, .35) - z, g=g, swell=(1.1, .4), att=.03, rel=.2, pan=p) for i, n, g, p in (("vcs", "D3", .6, 0), ("vas", "A3", .5, -.3), ("vns", "D4", .45, .3), ("vns", "A4", .35, .1))]; s.end()
# ==== 15: bold low strings, a wood block walks; two small tears; the bar slides, the strings sink with it
a, z = S(15, .25), Q["tear15"] - .06; q = 60 / 92; s = Seg("15 bold low strings", a, -14, z, damp=.04, pres=1.8); b = Seg("15 the wood block walks", a, -21, z, damp=.02, stem="pulse"); t, k = a, 0
while t < z - .1:
    n = ("D2", "D2", "F2", "E2", "D2", "A#1", "C2", "D2")[k % 8]; s.note("vcs", n, t, q * .95, g=.6, swell=(1.1, .6), att=.03, rel=.08, loud=True); s.note("cbs", n, t, q * .95, g=.5, swell=(1.1, .6), att=.04, rel=.08); b.drum(BLOCK % ("f_rr1" if k % 2 == 0 else "mp"), t, .7 if k % 2 == 0 else .45, dur=.25, rate=.75, fade=.05, pan=-.25 if k % 2 else .25); t += q; k += 1
s.end(); b.end()
a = Q["tear15"]; z = Q["slide15"][0]; s = Seg("15 his eyes", a + .1, -19, z + .2, damp=.2)
for n, gl, p in (("D6", .6, .3), ("D#6", -.6, -.3), ("A5", .4, 0)): s.note("vns", n, a + .1, z + .1 - a, g=.42, swell=(1., .6), glide=gl, att=.03, rel=.2, pan=p)
s.end()
a, z = Q["slide15"]; s = Seg("15 the strings sink", a, -16, z + .15, damp=.12, pres=1.4); s.note("vc", "A2", a, z - a + .1, g=.6, swell=(.4, 1.2), glide=-7, att=.15, loud=True); s.note("cb", "D2", a, z - a + .1, g=.5, swell=(.4, 1.2), glide=-1, att=.2, loud=True); s.end()
# ==== 16: it unfolds: low bowed metal and basses; near silence for "And now?"
a, z = Q["bend16"][0], min(Q["bend16"][1] + .1, V0("L17") - .1); s = Seg("16 it unfolds", a, -14, z, damp=.25, pres=1.3); s.drum(BOWI % (2, 1), a, .7, dur=z - a, rate=.55, swell=(.15, 1.2)); s.drum(BOWC % 13, a + .3, .3, dur=z - a - .3, rate=.6, swell=(.1, 1.2), pan=.3)
s.note("cb", "D2", a, z - a, g=.7, swell=(.3, 1.3), glide=-1, att=.15, loud=True); s.note("vc", "D#2", a + .2, z - a - .2, g=.6, swell=(.2, 1.3), glide=2, att=.2, loud=True); s.note("vla", "A3", a + .5, z - a - .5, g=.4, swell=(.1, 1.3), glide=3, att=.2, loud=True); s.end()
a, z = VE("L17") + .08, S(17); s = Seg("16 it waits for the answer", a, -28, z + .25, damp=.25); s.note("vno", "D6", a, z + .2 - a, g=.4, swell=(.3, 1.1), glide=.5, att=.25, rel=.1); s.end()
# ==== 17: she steps back over a low bow that trembles; it stops dead
a, z = Q["step17"][0], Q["stop17"][0]; s = Seg("17 a low bow trembles", a, -19, z, damp=.003, pres=1.7); bows(s, "vc", "D2", a, z, step=1.1, g=.55, lo=.4, g1=.8); bows(s, "vc", "A2", a + 1.0, z, step=1.0, g=.3, lo=.3, bend=-1, g1=.5); s.end()
# ==== 18: the string climbs; it ends very close, an inch before the note
a, z = Q["palm18"] + .1, Q["lean18"][1]; n = 7; d = (z - a) / n; ps = ("D4", "E4", "F4", "G4", "A4", "B4", "C#5")
EH("18 the erhu climbs", a, [(p, k * d, d, .5 + .1 * k) for k, p in enumerate(ps)], -16, slide=.3, shake=.15, first=2, stop=z, damp=.004)
s = Seg("18 under it", a, -17, z, damp=.004, pres=1.0, out=[(a, .25), (Q["lean18"][0], .45), (z, 1.)]); s.note("vc", "D2", a, z - a, g=.6, swell=(.5, 1.2), att=.3, rel=.01); s.note("vla", "D4", a, z - a, g=.4, glide=7, swell=(.4, 1.2), att=.3, rel=.01, loud=True); s.note("vln", "D#5", Q["lean18"][0], z - Q["lean18"][0], g=.4, glide=5, swell=(.2, 1.3), att=.4, rel=.01, loud=True); s.end()
# ==== 19: silence.  20: low, then a cluster closes round the hand; the palm slips: one low string falls away
a, z = Q["reach20"][0], Q["close20"]; s = Seg("20 a hand reaches", a, -23, z, damp=.02, pres=1.5); s.note("vcs", "D2", a, z - a, g=.5, swell=(.2, 1.2), att=.3, rel=.02); s.note("vcs", "D#2", a + .4, z - a - .4, g=.35, swell=(.2, 1.2), att=.3, rel=.02); s.end()
a, z = Q["close20"] + .12, Q["slip20"]; s = Seg("20 it closes", a, -20, z, damp=.004); [s.note("vns", n, a, z - a, g=.42, swell=(.2, 1.3), glide=gl, att=.15, rel=.004, pan=p) for n, gl, p in (("A5", 1, -.4), ("A#5", 1, .4), ("E6", -.5, 0))]; s.end()
a, z = Q["slip20"] + .14, S(21, .45); s = Seg("20 a low string falls away", a, -19, z, damp=.5, pres=2.0); s.note("vc", "D3", a, z - a, g=.7, swell=(1.2, .25), glide=-13, att=.03, rel=.3, loud=True); s.note("cb", "D2", a, z - a, g=.6, swell=(1.2, .2), glide=-9, att=.04, rel=.3, loud=True); s.end()
# ==== 21: a friendly small pluck under its question; a thin string
t = V0("L22"); [KP("21 friendly", t + d_, pluck(n, l, q="mf", lute=.2), -23) for n, d_, l in (("D4", .02, .7), ("E4", .30, .7), ("G4", .62, 1.0))]
a, z = Q["turn21"][1], Q["open22"]; s = Seg("21 a thin string", a, -30, z + .1, damp=.15); s.note("vns", "D6", a, z - a + .1, g=.4, swell=(.3, 1.1), glide=.4, att=.4, rel=.1); s.note("vns", "D#6", a + .8, z - a - .7, g=.3, swell=(.3, 1.2), glide=-.3, att=.4, rel=.1); s.end()
# ==== 22: the jaw: a breath of the whole orchestra; THE COUGH: low brass, bowed metal, drums; then sucked away; it does not end
a, h = Q["open22"], Q["cough22"][0]; s = Seg("22 the jaw opens", a, -17, h - .03, damp=.004, pres=1.); s.note("vln", "G4", a, h - a, g=.5, swell=(.1, 1.4), glide=6, att=.1, rel=.004, loud=True); s.note("vc", "D2", a, h - a, g=.7, swell=(.1, 1.4), glide=2, att=.1, rel=.004, loud=True); s.end()
h2 = Q["cough22"][1]; z = Q["fall22"]; s = Seg("22 HER COUGH", h - .012, -7, z + .06, damp=.05, dense=2.4, out=[(h - .02, .22), (h2 + .12, .2), (h2 + .26, 1.), (h2 + .5, .3), (z - .15, .16), (z, .02)])
s.drum(hc.GIANT % "ff_1", h - .012, 1.); s.drum(hc.BD % "fff_1", h - .012, 1.); s.drum(hc.GONG % "ff", h - .012, .4, dur=z - h, rate=.75); s.drum(BOWI % (2, 1), h - .012, .6, dur=z - h, rate=.8, swell=(1.3, .6)); s.drum(BOWC % 20, h - .012, .5, dur=z - h, rate=.9, swell=(1.3, .5), pan=.4)
for i, n, g, p in (("tbn", "D2", 1., -.2), ("tbn", "D#3", .8, .2), ("tbn", "A2", .6, 0)): s.note(i, n, h, z - h, g=g, swell=(1.3, .5), att=.004, rel=.1, loud=True, pan=p)
for n, g, gl, p in (("D6", .55, -1, -.3), ("D#6", .55, 1, .3), ("G#5", .45, -1, 0)): s.note("vln", n, h, z - h, g=g, swell=(1.3, .5), glide=gl, att=.003, rel=.1, loud=True, pan=p)
for n in ("D2", "D#2"): s.note("vc", n, h, z - h, g=.7, swell=(1.4, .5), att=.003, rel=.1, loud=True)
s.end()
s = Seg("22 the drum under it", h - .012, -10, h + 1.0, damp=.5, stem="pulse"); s.drum(hc.BD % "fff_2", h - .012, 1., dur=1.); s.drum(hc.TIMP % (2, "v4"), h - .012, .5, dur=1., rate=.75); s.end()
# ==== 22-23: a low string that does not settle, all the way to the first winter
a, z = Q["fall22"] + .1, S(24); s = Seg("23 a low string that does not settle", a, -19, z, damp=.25, pres=1.8); t, k = a, 0
while t < z - .15:
    n = ("D2", "D#2", "F2", "E2", "C#2", "D#2", "G2", "F#2")[k % 8]; d = min(.95 + .25 * rnd(), z - t); s.note("vcs", n, t, d + .12, g=.5, swell=(.6, 1.), glide=(.5, -.5, -.7, .4)[k % 4], att=.14, rel=.14); (k % 3 == 1) and s.note("vas", ("A3", "G#3", "A#3")[(k // 3) % 3], t, d + .4, g=.22, swell=(.3, 1), glide=.5, att=.3, rel=.2); t += d; k += 1
s.end()
# ==== 24: the lullaby on one instrument, winter after winter thinner and lower; it breaks off before the last note
h0, h1 = Q["lull24"]; win = h1 - h0; nb = next((b for b in (6, 3, 2) if 60 * 3 * b / win <= 112), 2); q = win / (3 * nb); t, ns = 0., []
for b in TUNE[:nb]:
    for n, d in b: ns.append([n, t, d * q]); t += d * q
B = [b for b in Q["bench24"]] + [h1 + 9]
for w in range(len(B) - 1):
    part = [(midi(n) - w, h0 + u, d, 1.) for n, u, d in ns if B[w] - .02 <= h0 + u < B[w + 1] - .02]; LULL += [(round(t, 3), n) for n, t, *_ in [(p[0], p[1]) for p in part]]
    if part: t0 = part[0][1] - .04; EH(f"24 the lullaby, winter {w + 1}", t0, [(p, t - t0, d, g) for p, t, d, g in part], (-17, -19.5, -22)[min(w, 2)], stem="solo", thin=(0., .45, .9)[min(w, 2)], slide=.15, rel=.06, stop=h1 + .02 if w == len(B) - 2 else None, damp=.015)
a, z = h0 + .2, S(25); s = Seg("24 far under it", a, -29, z + .3, damp=.3, pres=1.); bows(s, "vas", "D#3", a, z + .3, step=1.6, g=.4, lo=.4, bend=-1); s.end()
# ==== 25: one very low bowed note under "missing", it asks
a = W("L25", "missing") - .12; z = Q["palms26"]; s = Seg("25 it asks", a, -15, z, damp=.25, pres=2.4); s.note("cbs", "D2", a, z - a, g=.7, swell=(.8, 1.1), glide=0, att=.12, rel=.2, loud=True); s.note("vcs", "D2", a, .95, g=.5, swell=(.8, 1), att=.12, rel=.15, loud=True); s.note("vcs", "D2", a + .85, z - a - .85, g=.5, swell=(1, .9), glide=1.6, att=.12, rel=.2, loud=True); s.end()
a, z = S(25, .1), W("L25", "missing"); s = Seg("25 the snow, high", a, -29, z, damp=.3); s.note("vns", "A5", a, z - a, g=.4, swell=(.3, 1), glide=.4, att=.5, rel=.2, pan=.3); s.note("vns", "A#5", a + .7, z - a - .7, g=.3, swell=(.3, 1), glide=.5, att=.5, rel=.2, pan=-.3); s.end()
# ==== 26: a warm room; only one thin string that knows; it swells into the black
a, z = Q["palms26"] + .15, BLACK; s = Seg("26 one thin string", a, -20, z, damp=.002, out=[(a, .12), (V0("L26"), .2), (VE("L26"), .3), (z, 1.)]); s.note("vns", "E6", a, z - a, g=.4, glide=.6, att=.4, rel=.002, pan=.2); s.note("vns", "D#6", a + .3, z - a - .3, g=.4, glide=-.6, att=.4, rel=.002, pan=-.2); s.note("vc", "D2", VE("L26") - .1, z - VE("L26") + .1, g=.7, swell=(.1, 1.4), att=.1, rel=.002, loud=True); s.end()

SC = {}; TMP = f"{ROOT}/out/legend-yw/snd"; os.makedirs(TMP, exist_ok=True)
for k, o in STEMS.items():
    g = min(1.0, .89 / (np.abs(o).max() + 1e-9)); SC[k] = round(float(g), 4); tmp = f"{TMP}/{k}.wav"; wavfile.write(tmp, SR, (o * g).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "4", f"{HERE}/{k}.ogg"], check=True)
json.dump({"end": END, "cues": Q, "scale": SC, "lullaby": LULL, "segments": [[n, round(float(a), 3), round(float(b), 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in ROWS: print(f"{r[0]:40s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]:.1f} dB")
print("scale", SC, "| lullaby notes", LULL, f"| 24: {nb} bars at {60 / q:.0f} bpm")
