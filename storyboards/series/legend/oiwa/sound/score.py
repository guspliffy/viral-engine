#!/usr/bin/env python3
# Oiwa: THE SCORE. Recorded instruments only, all CC0: no synth, no hum, no choir; every held note has a new bow.
#   OIWA'S STRING: 223958 "Koto C4" (CC0), 24551 "kayageum1_A2" (CC0), both freesound.org | the wedding's zither and Oiwa's bright edge: Dan Tranh (a long zither like the koto), strumstick for the shamisen, finger cymbals, frame drum, bongos, wood block, bowed cymbal and iron, bowed psaltery: VCSL (CC0) https://github.com/sgossner/VCSL
#   flute, piccolo, strings, brass, drums: VSCO 2 CE (CC0) https://github.com/sgossner/VSCO-2-CE
#   get them: git clone --depth 1 <address> out/instruments/{vsco,vcsl} (vcsl: a sparse checkout of the folders named below will do); the two plucks come by themselves; needs numpy, scipy
#   nice -n 19 python3 storyboards/series/legend/oiwa/sound/score.py [out/instruments]
# -> sound/wed.ogg (THE WEDDING NEXT DOOR), sound/koto.ogg (OIWA'S STRING), sound/orch.ogg (fear), sound/pulse.ogg (low drums), sound/score.json. Every position comes from timing.json; then run oi-mix.mjs.
# THE WEDDING TUNE, own tune, in-scale D Eb G A Bb, 2/4, 8 bars (TUNE below). Through paper walls = low-pass, small, a room round it; near only in 10 and 17.
#   3 4 through the wall | 7 the door is open | 8 behind them | 10 near; it stumbles as he turns round and goes on, wrong | 12 calm, until the hair comes off; the baby ends it | 15 faint outside, merry | 17 near; under the bride's question one flute note is left, and it bends
# OIWA'S PLUCK: second 0.0, bends down; 21: the very same sound, a fourth lower; black: the very same sound backwards, it runs into second 0.0. 9 and 23: the same tender plucks.
import html, importlib.util, json, os, re, subprocess, sys, warnings
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt, sosfiltfilt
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
V0 = lambda i, s=0.0: TJ["lines"][i]["voiced"][0][0] + s
INS = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else ROOT + "/out/instruments"
hc.INST.update({
    "flu": ("Woodwinds/Flute/susvib", r"_([A-G]#?\d)_(v1)_1", "v1", "v1", 12), "pic": ("Woodwinds/Piccolo/Sus", r"_([A-G]#?\d)_sus()", "", "", 12),
    "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12), "czp": ("Strings/Cello Section/pizzT", r"_([A-G]#?\d)_(v\d)_RR1", "v1", "v2", 12),
    "cbn": ("Strings/Solo Contrabass/SusNV", r"_([A-G]#?\d)_(v\d)", "v1", "v3", 12), "spa": ("Strings/Viola Section/spic", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12),
    "vas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vns": ("Strings/Violin Section/susVib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vno": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)", "p", "f", 0),
    "tbs": ("Brass/Tenor Trombone/stac", r"_stac_([A-G]#?\d)_(v\d)_rr1", "v2", "v4", 12), "tus": ("Brass/Tuba/stac", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12),
    "tbn": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "horn": ("Brass/F Horn/sus", r"_sus_([A-G]#?\d)_(v\d)", "v1", "v2", 12)})
hc.PLUCK |= {"cbp", "czp", "spa", "tbs", "tus"}
hc.INST = {k: hc.INST[k] for k in "lut ban flu pic psb vln vla vc cb vcs cbs cbn spc cbp czp spa vas vns vno tbs tus tbn horn".split()}
bank = hc.Bank(INS + "/vsco")
# the Dan Tranh's strings are up to .6 of a semitone off their names (measured): put right here
OFF = dict([("B1", .04), ("B2", .27), ("B3", -.05), ("B4", -.1), ("C#2", .3), ("C#3", .55), ("C#4", -.04), ("D#2", .3), ("D#3", .12), ("D#4", .02), ("F#2", .2), ("F#3", -.07), ("F#4", -.08), ("G#2", .24), ("G#3", -.04), ("G#4", -.02)])
bank.notes["lut"] = [(m + OFF[os.path.basename(p).split("_")[0]], v, p) for m, v, p in bank.notes["lut"]]
CLAVE, LOG = "Percussion/Claves1_Hit_v%d_rr1_Sum.wav", "Percussion/LogDrumLo_MedM_v%d_rr1_Sum.wav"
STICK, HAND = "VSCO 1 Percussion/drums/other/ethnic/giant/sticks/EthnicLargeSticks_hit_%s.wav", "VSCO 1 Percussion/drums/other/ethnic/giant/hand/EthnicLargeHand_hit_%s.wav"
VI = hc.V2 + "Idiophones/Struck Idiophones/"; BOWC, BOWI, SWELL, TRI = VI + "Suspended Cymbal 1/susCymb1_bow_%d.wav", VI + "Brake Drum/BrakeDrum%d_Bowed_rr%d_Mid.wav", VI + "Suspended Cymbal 1/susCymb1_cresc_%s.wav", VI + "Triangles/Triangle6_HitM_v2_rr1_Mid.wav"

seed = [31]
def rnd(): seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
N = int(round(END * SR)); STEMS = {k: np.zeros((N + 4 * SR, 2)) for k in ("wed", "koto", "orch", "pulse")}; ROWS = []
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

# ---- OIWA'S STRING: two real plucks (koto, kayageum) and the edge of a third, close and dry; pitch = a curve, so that the bend comes when the note already stands
FS = ROOT + "/out/oi/a1/fs"; os.makedirs(FS, exist_ok=True)
def fetch(i):
    p = f"{FS}/{i}.ogg"
    if not os.path.exists(p):
        g = lambda u: subprocess.run(["curl", "-sL", "-m", "60", u], capture_output=True).stdout; t = g(f"https://freesound.org/s/{i}/").decode("utf8", "ignore"); lic = re.search(r"creativecommons\.org/([^\"\s<]*)", t)
        if not lic or "publicdomain/zero" not in lic[1]: sys.exit(f"{i}: not CC0")
        open(p, "wb").write(g(html.unescape(re.search(r'data-ogg="([^"]*)"', t)[1]).replace("-lq", "-hq")))
    a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
    a = sosfiltfilt(butter(2, 60, "high", fs=SR, output="sos"), a); e = np.abs(a); a = a[max(0, int(np.argmax(e > .06 * e.max())) - int(.002 * SR)):]; w = int(.1 * SR); return a / np.sqrt(np.convolve(a * a, np.ones(w) / w, "same").max()) * .2
KOTO, KAYA = (fetch(223958), 60.), (fetch(24551), 45.)
def played(a, base, m, n): L = len(a) - 2; pos = np.minimum(np.cumsum(2 ** ((m - base) / 12)), L); i = pos.astype(int); f = pos - i; return (a[i] * (1 - f) + a[i + 1] * f) * (pos < L)
def pluck(n, dur, bend=0., b0=.5, b1=1.1, hard=.5, low=True, body=0.):
    """one note, dur s; from b0 to b1 the string is let down by `bend` semitones; hard 0..1 = the edge; low = the thick string an octave under it"""
    N = int(dur * SR); u = np.arange(N) / SR; c = bend * .5 * (1 - np.cos(np.pi * np.clip((u - b0) / max(.01, b1 - b0), 0, 1))); m = up(n, 0)
    x = played(*KOTO, m + c, N) + (.75 * played(*KAYA, m - 12 + c, N) if low else .25 * played(*KAYA, m + c, N))
    r, q = bank.load(min((z for z in bank.notes["lut"] if z[1] == "ff"), key=lambda z: abs(z[0] - m))[2], False); q0 = min((z for z in bank.notes["lut"] if z[1] == "ff"), key=lambda z: abs(z[0] - m))[0]; q = q.mean(1); q = q[int(.006 * r):]; x = x + hard * .8 * played(q / np.abs(q).max(), q0 - 12 * np.log2(r / SR), m + c, N)
    if body: r, q = bank.load(sorted(bank.notes["cbp"], key=lambda z: abs(z[0] - (m - 24)))[0][2], False); q = q.mean(1); x = x + body * played(q[int(.006 * r):], sorted(bank.notes["cbp"], key=lambda z: abs(z[0] - (m - 24)))[0][0] - 12 * np.log2(r / SR), m - 24 + c, N)
    a, z = int(.0012 * SR), min(N, int(min(.5, dur / 3) * SR)); x[:a] *= np.linspace(0, 1, a); x[-z:] *= np.linspace(1, 0, z) ** 2; return x
def close(x): d = int(.011 * SR); y = np.zeros_like(x); y[d:] = x[:-d]; y = sosfiltfilt(butter(1, 3500, "low", fs=SR, output="sos"), y); return np.stack([x + .10 * y, x + .16 * y], 1)
def lvl(x, db): w = int(.4 * SR); m = x.mean(1) if x.ndim == 2 else x; m = np.pad(m, w); return x * 10 ** (db / 20) / (np.sqrt(np.convolve(m * m, np.ones(w) / w, "same").max()) + 1e-12)
def KP(name, t, x, db): y = lvl(close(x), db); lay("koto", t, y); ROWS.append((name, t, t + len(x) / SR, db))
# ---- THE WEDDING: (note, eighths) per bar
TUNE = [[("D5", 2), ("A4", 1), ("Bb4", 1)], [("A4", 1), ("G4", 1), ("A4", 2)], [("D5", 1), ("D5", 1), ("Eb5", 1), ("D5", 1)], [("Bb4", 1), ("A4", 1), ("G4", 2)],
        [("A4", 1), ("Bb4", 1), ("D5", 1), ("Eb5", 1)], [("D5", 1), ("Bb4", 1), ("A4", 2)], [("G4", 1), ("Bb4", 1), ("A4", 1), ("G4", 1)], [("Eb4", 1), ("Eb4", 1), ("D4", 2)]]
BASS = ["D3", "D3", "G3", "G3", "D3", "D3", "Eb3", "D3"]; CYMB, WOOD = VI + "Finger Cymbals/Fing_Cymb.wav", VI + "Woodblock/wood_click_%s.wav"; SM, BON = hc.V2 + "Membranophones/Struck Membranophones/Frame Drum/HDrumS_%s_Sum.wav", hc.V2 + "Membranophones/Struck Membranophones/Bongos/Bongo%s_Mid.wav"
QW = 60 / 132
def tune(c, t0, a, b, q=QW, bar0=0, drums=1., flute=1., wrong={}, sharp=0., bells=1.):
    """the tune from board time a to b into the cue c (which begins at t0); its first bar is bar0; wrong = notes played otherwise; sharp = the flute beside the others"""
    k = 0; sw = .57; e = lambda i: (i // 2 + (sw if i % 2 else 0)) * q                         # eighths swing a little
    while a + 2 * k * q < b - .04:
        B = (bar0 + k) % 8; t = a + 2 * k * q - t0; i = 0; ok = lambda x: x + t0 < b - .04
        for j, (n, d) in enumerate(TUNE[B]):
            u = t + e(i); L = e(i + d) - e(i); m = up(wrong.get(n[:-1], n[:-1]) + n[-1], 0)
            if ok(u):
                h = max(-u, .006 * rnd()); c.note("lut", m, u + h, min(1.2, L + .5), g=.8 if i == 0 else .62, loud=i == 0, att=.0012, rel=.25, pan=-.15); c.note("lut", m - 12, u + h + .008, L + .25, g=.4, att=.0012, rel=.2, pan=-.25)
                if d == 2 and B % 2 and ok(u + 1.5 * q / 2): c.note("lut", m, u + .5 * q, .4, g=.35, att=.0012, rel=.2, pan=-.15); c.note("lut", m, u + .75 * q, .4, g=.45, att=.0012, rel=.2, pan=-.15)
                if flute:
                    if i == 0 or (d == 2 and j): c.note("flu", m + 13 if n[0] in "DA" else m + 14, u - .045 if u > .05 else u, .07, g=.16 * flute, att=.01, rel=.02, pan=.25)
                    c.note("flu", m + 12 + sharp, u, L * .96, g=.30 * flute, swell=(1.05, .8), att=.022, rel=.05, pan=.25); c.note("pic", m + 12 + sharp, u + .004, L * .9, g=.07 * flute, swell=(1.1, .7), att=.02, rel=.04, pan=.3)
            i += d
        for z in (0, 1):
            if ok(t + z * q): c.note("ban", BASS[B] if z == 0 else up(BASS[B], 7 if BASS[B] != "Eb3" else 4), t + z * q, .3, g=.6, loud=True, att=.0012, rel=.1, pan=.1)
            if ok(t + e(2 * z + 1)): c.note("ban", up(BASS[B], 12), t + e(2 * z + 1), .16, g=.42, loud=True, att=.0012, rel=.06, pan=.1)
        if drums:
            for z, (p, g) in enumerate((("Hit_v3_rr1", .75), ("HitMuted_v2_rr1", .35), ("Hit_v2_rr1", .5), ("HitMuted_v2_rr2", .4))):
                if ok(t + e(z)): c.drum(SM % p, t + e(z), g * drums, dur=.5, fade=.2, pan=-.3)
            if B % 2 and ok(t + 1.75 * q): c.drum(BON % "H_Hit1_v2_rr1", t + 1.75 * q, .3 * drums, dur=.25, fade=.1, pan=-.3)
            if ok(t): c.drum(WOOD % "f_rr1", t, .28 * drums, dur=.2, fade=.08, pan=.35)
        if bells:
            for z, g in ((0, .34), (1, .16), (2, .2), (3, .22)):
                if ok(t + e(z)): c.drum(CYMB, t + e(z), g * bells, dur=.55 if z == 0 else .16, fade=.12, pan=.4)
        k += 1
def room(x, sec=.7, lo=250, hi=2600): n = int(sec * SR); ir = np.random.RandomState(9).randn(n, 2) * np.exp(-np.arange(n) / SR * 5 / sec)[:, None]; ir = sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), ir, axis=0); ir /= np.sqrt((ir ** 2).sum(0)); return np.stack([fftconvolve(x[:, k], ir[:, k])[:len(x)] for k in (0, 1)], 1)
def heard(x, cut):
    """cut 0 = near; else through paper and boards: the top is gone, it is small and in a room of its own (what is left has its middle forward, so that a phone plays it)"""
    if not cut: return x
    y = sosfilt(butter(3, [230, cut], "band", fs=SR, output="sos"), .6 * x + .55 * room(x), axis=0); m = y.mean(1, keepdims=True); y = m + .35 * (y - m); return y + .9 * sosfilt(butter(1, [500, cut], "band", fs=SR, output="sos"), y, axis=0)
def wedding(name, a, b, plan, extra=None, **k):
    """plan: (from, to, cut, db, fade in, fade out); one tune, heard from another place in each part"""
    c = hc.Cue(bank, b - a + .4); tune(c, a, a, b, **k); extra and extra(c); x = c.done()
    for t0, t1, cut, db, fi, fo in plan:
        y = lvl(heard(x, cut), db); u = np.arange(len(y)) / SR + a; y = y * np.minimum(np.clip((u - t0) / max(fi, .002), 0, 1), np.clip((t1 - u) / max(fo, .002), 0, 1))[:, None]; lay("wed", a, y); ROWS.append((name, t0, t1, db))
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
# ==== 1: THE PLUCK, bends down; over it one high bow, wrong, from the first frame.  2: a second one, she knows nothing
OPEN = pluck("D4", 2.3, bend=-2.4, b0=.50, b1=1.25, hard=1., body=.8); KP("1 THE PLUCK", 0, OPEN, -8.5)
z = S(2, .30); s = Seg("1 a high bow", 0, 0, -16.5, stop=z, damp=.22); s.note("vln", "Eb6", 0, z, g=.5, swell=(1.1, .45), glide=-.5, loud=True, att=.003, rel=.2, hum=False, pan=.3); s.note("vno", "D6", 0, z, g=.5, swell=(1.1, .5), glide=.25, loud=True, att=.003, rel=.2, hum=False, pan=-.3); s.note("vc", "D2", 0, z, g=.5, swell=(1.2, .3), glide=-.8, loud=True, att=.004, rel=.3, hum=False); s.end()
KP("2 the second pluck", S(2, .03), pluck("A3", 1.9, bend=-1, b0=.6, b1=1.3, hard=.7), -14.5); KP("2 the mirror goes", Q["hide2"][1], pluck("Eb4", 1.1, bend=-.6, b0=.3, b1=.8, hard=.4), -19)
# ==== 3-4: the wedding, small and warm, through the wall; it plays on under her cream until she says "Sode?"
wedding("3 WEDDING through the wall", S(3, .02), S(5), [(S(3, .02), Q["slip4"] - .1, 1500, -18.5, .03, .3), (Q["slip4"] - .4, S(5), 1000, -23, .3, .012)], drums=.8)
for nm, t, n, gl, db, d in (("4 it slips", Q["slip4"], "Eb2", -1.8, -16.5, 1.35), ("4 it slips again", Q["slip4b"], "D2", -3.2, -14.5, min(1.5, S(5) - Q["slip4b"]))):
    s = Seg(nm, t - .01, 0, db, stop=t + d, damp=.2, pres=2.); [s.note(i, up(n, o), t, d, g=g, swell=(.75, .7), glide=gl, loud=True, att=.05, rel=.2, hum=False, pan=p) for i, o, g, p in (("vcs", 0, .8, -.2), ("cbs", 0, .7, .1), ("vc", 6, .35, .3))]; s.end()
# ==== 5: nothing; then one low string trembles until the cut
a, z = Q["shake5"]; s = Seg("5 one low string trembles", a, 0, -22.5, stop=z, damp=.012, pres=2.4); s.note("cb", "D2", a, z - a, g=.7, swell=(.15, 1.2), glide=.35, att=.3, rel=.01, hum=False); s.note("vc", "D2", a + .5, z - a - .5, g=.45, swell=(.1, 1.2), glide=.6, att=.4, rel=.01, hum=False, pan=.2); s.end()
# ==== 6: the shadow's half sinks, and the low strings with it; a small drum at both ends; one pluck after the promise
a, z = Q["low6"]; d = z - a; s = Seg("6 low strings slide down", a - .05, 0, -16, stop=min(z + .35, S(7)), damp=.25, pres=1.8)
for i, n, g, p, gl in (("vcs", "A2", .7, -.2, -7), ("cbs", "A2", .6, .1, -7), ("vc", "Eb3", .4, .35, -8)): s.note(i, n, a, d + .3, g=g, swell=(.45, 1.), glide=gl, loud=True, att=.12, rel=.25, hum=False, pan=p)
s.drum(HAND % "mf_1" if os.path.exists(INS + "/vsco/" + HAND % "mf_1") else HAND % "mp_1", S(6, .02), .8, dur=1.2); s.drum(hc.BD % "mp_1", S(6, .012), .7, dur=1.4); s.drum(hc.BD % "f_1", z - .008, .8, dur=1.); s.drum(HAND % "f_1", z - .008, .8, dur=1.); s.end()
KP("6 a pluck: again", VE("L07", .10), pluck("D4", 1.2, bend=-1.6, b0=.25, b1=.8, hard=.6), -15)
# ==== 7-8: the door is open; then it plays behind them; the low strings creep in under his threat, the heart begins; all of it stops for her
B8 = S(8, .15); wedding("7 WEDDING, the door is open", S(7, .02), S(9), [(S(7, .02), B8, 2700, -16.5, .02, .3), (B8 - .3, S(9), 1000, -22, .3, .01)])
a, z = V0("L10", -.05), S(9); s = Seg("8 low strings creep", a, 0, -17.5, stop=z, damp=.012, pres=1.8)
for k, n in enumerate(("C2", "Db2", "C2", "D2", "Eb2")): u, v = a + k * (z - a) / 5, a + (k + 1) * (z - a) / 5; s.note("vcs", n, u, v - u + .06, g=.45 + .1 * k, swell=(.5, 1.1), glide=.5, loud=k > 1, att=.08, rel=.06 if k < 4 else .01, hum=False, pan=-.2); s.note("cbs", n, u, v - u + .06, g=.55 + .1 * k, swell=(.5, 1.1), glide=.5, loud=k > 1, att=.08, rel=.06 if k < 4 else .01, hum=False, pan=.1); k > 1 and s.note("vla", up(n, 18), u, v - u + .05, g=.1 + .08 * (k - 2), swell=(.4, 1.1), att=.1, rel=.05 if k < 4 else .01, hum=False, pan=.35)
s.end(); pulse(S(8, .35), S(9), 72, -17, name="8 the heart, 72")
# ==== 9 and 23: the tender plucks, the same both times; they are gone before the stroke, it stands alone; then one high string for a second
def tender(n, line, stroke, db, high):
    KP(f"{n} tender, one", S(n, .05), pluck("A3", stroke - .02 - S(n, .05), hard=.25, low=False), db); s2 = min(.29, (stroke - S(n)) * .55); KP(f"{n} tender, two", S(n, s2), pluck("D4", stroke - .02 - S(n, s2), hard=.25, low=False), db - 1); t = VE(line, .10)
    KP(f"{n} tender, three", t, pluck("G4", 1.1, hard=.2, low=False), db - 1); KP(f"{n} tender, four", t + .36, pluck("Eb4", min(1.6, S(n + 1) - t), bend=-1, b0=.45, b1=.95, hard=.25, low=False), db)
    a = stroke + .66; s = Seg(f"{n} one high string", a, 1.05, high); s.note("vno", "D6", a, 1., g=.4, swell=(.35, .8), glide=-.2, att=.2, rel=.4, hum=False); n == 23 and s.note("vln", "Eb6", a + .2, .8, g=.25, swell=(.3, 1.), att=.2, rel=.3, hum=False, pan=.3); s.end()
tender(9, "L11", Q["wipe9"], -17, -27)
# ==== 10: near, bright, through the fence; as he turns round it stumbles, THE BLOW; it goes on merry, but wrong
t = Q["turn10"]
def stumble(c): [c.note(i, n, t - S(10) - d, .3, g=g, glide=gl, att=.002, rel=.1, loud=True, pan=p) for i, n, d, g, gl, p in (("lut", "Ab4", .24, .8, -1.5, -.1), ("lut", "Db5", .15, .7, -2, -.2), ("flu", "Eb6", .26, .35, -3, .25), ("lut", "E4", .07, .8, -2, 0))]
wedding("10 WEDDING, near", S(10, .005), t, [(S(10, .005), FR(10, "A"), 1700, -18, .004, .012), (FR(10, "A") - .008, t, 0, -12.5, .008, .012)], extra=stumble)
HIT("10 HE TURNS ROUND", t, t + .62, -8.5, top=("Eb4", "A4", "Bb4", "E5"), damp=.3, dense=1.6)
a = t + .42; wedding("10 it goes on, wrong", a, S(11), [(a, S(11), 0, -14, .01, .012)], bar0=4, wrong={"A": "Ab", "Bb": "B"}, sharp=.35)
# ==== 11: she runs to tell her; a happy little run; then nothing: "...Yes. Soon."
z = V0("L14", -.10); pulse(S(11), z, 112, -15.5, bpm1=126, hard=.6, name="11 she runs"); s = Seg("11 under her run", S(11), 0, -19, stop=z, damp=.02, pres=1.2); bows(s, "vcs", "D2", S(11), z, step=.42, g=.5, lo=.6, g1=.8, bend=1, loud=True, att=.03, rel=.03); s.note("vla", "A3", S(11), z - S(11), g=.35, swell=(.3, 1.2), glide=3, loud=True, att=.1, rel=.02, hum=False, pan=.3); s.end()
c = hc.Cue(bank, 1.6); t = Q["jump11"]
for k, n in enumerate(("D4", "G4", "A4", "Bb4", "D5", "G5", "A5", "D6")): c.note("lut", n, .002 + .085 * k, .8, g=.55 + .04 * k, loud=k > 4, att=.0012, rel=.3, pan=-.3 + .08 * k)
c.note("flu", "D6", .60, .42, g=.22, swell=(.8, 1), att=.02, rel=.1, pan=.2); c.note("flu", "Eb6", .56, .06, g=.15, att=.01, rel=.02, pan=.2); lay("koto", t, lvl(c.done(), -15)); ROWS.append(("11 she jumps for joy", t, t + 1.6, -15))
# ==== 12: calm, through the wall, while she combs; THE HAIR: a stab, high strings; back12: a low cello goes down; the wedding is still there, far away: the scream ends it for good
o, bk = Q["off12"], Q["back12"]; wedding("12 WEDDING, calm", S(12, .06), o, [(S(12, .06), o, 1400, -19, .03, .006)], q=.56, drums=.3, bells=.4)
HIT("12 THE HAIR COMES OFF", o, o + .30, -11.5, top=("A5", "Bb5", "E5", "F5"), low=("C2", "Db2"), drum=.6, damp=.12, dense=1.6)
s = Seg("12 high strings, wrong", o, 0, -16, stop=bk + .05, damp=.05); d = bk + .05 - o; [s.note(i, n, o, d, g=g, swell=(1.1, .8), glide=gl, loud=True, att=.004, rel=.03, hum=False, pan=p) for i, n, g, gl, p in (("vln", "Bb5", .5, 1.2, -.4), ("vln", "B5", .5, -.9, .4), ("vno", "F6", .3, .5, 0), ("psb", "E5", .3, -.6, .2))]; s.end()
a, z = bk, Q["scream13"]; s = Seg("12 a low cello", a, 0, -16.5, stop=min(z, Q["scream13"] - .1), damp=.2, pres=1.4); d = (min(z, Q["scream13"] - .1) - a) / 3
for k, (n, gl) in enumerate((("D2", -.4), ("C2", -.4), ("Db2", -1.6))): s.note("vcs", n, a + k * d, d + .08, g=.75, swell=(.6, .95), glide=gl, loud=True, att=.09, rel=.12, hum=False, pan=-.1); s.note("cbs", n, a + k * d, d + .08, g=.45, swell=(.6, .95), glide=gl, att=.1, rel=.12, hum=False, pan=.1)
s.end(); wedding("12 WEDDING, far", bk + .3, z, [(bk + .3, z, 850, -27, .6, .006)], bar0=4, drums=.7)
# ==== 13: the baby screams: one low blow, then nothing.  14: the wedding is over; one single pluck as she says it
HIT("13 A LOW BLOW", Q["scream13"], Q["scream13"] + .9, -11, top=("D3", "Eb3", "Ab3"), low=("C2", "Db2", "F#2"), damp=.5, wood=.3, dense=1.4)
KP("14 one pluck", Q["say14"], pluck("D4", 1.9, bend=-1.2, b0=1.0, b1=1.6, hard=.12), -19.5)
# ==== 15: outside, faint, merry; one low drum as the hand drops; the tune goes on
wedding("15 WEDDING, outside", S(15, .02), S(16, .25), [(S(15, .02), S(16, .25), 1900, -20, .25, .25)])
t = Q["hand15"]; s = Seg("15 her hand drops", t - .008, 0, -14, stop=min(t + 1.8, S(16, .2)), damp=.6, pres=.8); s.drum(hc.GIANT % "ff_1", t - .008, .9, dur=1.8); s.drum(hc.BD % "f_1", t - .008, .9, dur=1.8); s.note("cbs", "D2", t, 1.6, g=.4, swell=(1.1, .2), glide=-1.5, loud=True, att=.01, rel=.4, hum=False); s.end()
# ==== 16: the hair: low bows crawl up with it, a heart of 96
a, z = Q["crawl16"]; s = Seg("16 low strings crawl", a, 0, -14.5, stop=z, damp=.012, pres=1.8, dense=1.2); t, k = a, 0
while t < z - .12:
    u = (t - a) / (z - a); d = [.42, .3, .55, .24, .46, .34][k % 6]; m = 36 + 9 * u + [0, 1, 0, 2, -1, 1][k % 6]; s.note("vc", m, t, d, g=.55 + .4 * u, swell=(1.1, .6), glide=.6, loud=True, att=.01, rel=.05, hum=False, pan=-.2); s.note("vc", m + 6, t + .1, d * .9, g=.3 + .3 * u, swell=(.4, 1.1), glide=1., loud=True, att=.03, rel=.05, hum=False, pan=.3); t += d + [.12, .05, .18, .04, .1, .07][k % 6]; k += 1
bows(s, "cbs", "C2", a, z, step=.6, g=.35, lo=.4, g1=.8, bend=7, loud=True); s.note("vla", "Eb4", a + .5 * (z - a), .5 * (z - a), g=.45, swell=(.05, 1.4), glide=5, loud=True, att=.3, rel=.01, hum=False, pan=.35); s.note("vln", "A4", a + .68 * (z - a), .32 * (z - a), g=.4, swell=(.05, 1.4), glide=6, loud=True, att=.2, rel=.01, hum=False, pan=-.35); s.end()
pulse(a + .5, z, 96, -14, hard=.6, name="16 the heart, 96")
# ==== 17: near, bright, merry; under the bride's question one flute note is left; he stares: it bends, and something draws in
b = V0("L22", -.12); f = Q["face18"]; wedding("17 WEDDING, near", S(17, .005), b, [(S(17, .005), b, 0, -11.5, .004, .03)]); st = Q["stare17"]; g0 = f - .07
s = Seg("17 one flute note", b, 0, -19, stop=g0, damp=.006, stem="wed"); s.note("flu", "D6", b, st - b + .03, g=.5, swell=(.9, .75), att=.03, rel=.03, hum=False, pan=.15); s.note("flu", "D6", st, g0 - st, g=.55, swell=(.8, 1.3), glide=-3.5, att=.03, rel=.004, hum=False, pan=.15); s.end()
s = Seg("17 he stares", st - .1, 0, -19, stop=g0, damp=.004, pres=.6); d = g0 - st + .1; [s.note(i, n, st - .1, d, g=g, swell=(.03, 1.5), glide=gl, loud=True, att=.2, rel=.004, hum=False, pan=p) for i, n, g, gl, p in (("vla", "Eb4", .5, 5, .4), ("vln", "A4", .5, 7, -.4), ("vc", "C2", .6, 4, 0))]; s.end()
# ==== 18: HER FACE: everything at once, cut short.  Then no music until he runs: two seconds and more of nothing
z = Q["sword18"] - .17; HIT("18 HER FACE", f, z, -2.5, top=("D5", "Eb5", "A5", "Bb5"), low=("C2", "Db2", "F#2", "G2"), drum=1.1, damp=.010, wood=1., dense=2.2)
s = Seg("18 bowed metal screams", f - .004, 0, -4.5, stop=z, damp=.010, dense=1.6); [s.drum(BOWC % n, f - .004, g, dur=z - f, rate=r, swell=(1.2, .9), fade=.01, pan=p) for n, g, r, p in ((13, .8, 1., -.4), (20, .8, 1.3, .4), (7, .6, 1.6, 0))]; s.drum(BOWI % (2, 1), f - .004, .35, dur=z - f, rate=1.7, fade=.01); s.drum(hc.CYM % "FX_scrape_1", f - .004, .7, dur=z - f, fade=.01)
[s.note(i, n, f - .004, z - f, g=g, swell=(1.3, 1.), glide=gl, loud=True, att=.003, rel=.008, hum=False, pan=p) for i, n, g, gl, p in (("vln", "E6", .7, -.6, -.3), ("vln", "F6", .7, .6, .3), ("vno", "B6", .5, .4, 0), ("psb", "Bb5", .5, -.5, .2), ("tbn", "C3", .6, -.5, .1), ("horn", "F#3", .6, .5, -.1))]; s.end()
# ==== 19-20: he runs home: THE STORM, 120; a stab as he sees her, one at his scream, strings run up with the blade; the lantern: higher; the ropes; and it narrows to one string
STORM("19 STORM", S(19), Q["raise19"], -13, climb=(0, 1, 1), stabs=.8, top=.5)
HIT("19 he sees her", Q["see19"], Q["see19"] + .4, -12.5, top=("Ab4", "A4", "Eb5", "E5"), damp=.2, dense=1.5); HIT("19 he screams", Q["scream19"], Q["scream19"] + .4, -14.5, top=("A4", "Bb4", "E5", "F5"), damp=.2, dense=1.5)
a, z = Q["raise19"], Q["tear20"]; STORM("19 the blade goes up", a, z - .03, -12.5, k0=4, climb=(2, 3, 4), stabs=.9, top=1.1); s = Seg("19 strings run up", a, 0, -12.5, stop=z - .03, damp=.006, pres=.5); d = z - .03 - a; t = a; k = 0
while t < z - .08: u = (t - a) / d; m = 66 + 24 * u ** 1.3 + (k % 2); st = .15 - .08 * u; s.note("vln", m, t, st + .03, g=.35 + .4 * u, swell=(1.1, .9), loud=True, att=.006, rel=.03, hum=False, pan=.3 if k % 2 else -.3); s.note("spa", m - 12, t, .2, g=.3 + .4 * u, loud=True, att=.001, rel=.05, hum=False); t += st; k += 1
s.end(); HIT("19 the blade", a, a + .35, -11.5, top=("Bb4", "B4", "F5", "F#5"), damp=.15, dense=1.4); g, e = Q["grab20"], Q["eye20"]; HIT("20 THE LANTERN", z, z + .5, -8.5, top=("Bb4", "B4", "E5", "F5"), damp=.25, dense=1.9); STORM("20 STORM", z + .02, e, -11, climb=(3, 5, 6), stabs=1.1, dense=2.)
HIT("20 the hair snaps tight", g, g + .45, -7.5, top=("B4", "C5", "F5", "F#5"), damp=.25, dense=1.7)
z = FR(21, "B"); a = e - .7; s = Seg("20-21 one high string, unresolved", a, 0, -15.5, stop=z, damp=.006); bows(s, "vno", "Eb6", a, z, step=1.05, g=.5, lo=.7, g1=.75, bend=.7, loud=True, att=.05, rel=.02); bows(s, "vln", "Eb6", a, z, step=1.35, g=.2, lo=.6, g1=.55, bend=.2, loud=True, att=.08, rel=.02, pan=.3); s.end()
# ==== 21: the light: THE PLUCK of second 0.0, the very same sound, a fourth lower
r = 2 ** (-5 / 12); x = np.interp(np.arange(0, len(OPEN) - 1, r), np.arange(len(OPEN)), OPEN); KP("21 THE PLUCK, lower", z, x, -11.5)
# ==== 22: one low string, held and trembling, new bow after new bow
a, z = S(22, .1), S(23); s = Seg("22 one low string trembles", a, 0, -22, stop=z, damp=.10, pres=2.4); s.note("cb", "Db2", a, z - a, g=.6, swell=(.35, 1.1), glide=.5, att=.4, rel=.1, hum=False); bows(s, "vcs", "Db2", a, z, step=.95, g=.35, lo=.5, bend=.5, att=.2, rel=.15); s.end()
tender(23, "L28", Q["reach23"], -17, -24)
# ==== 24: it slips, close; the high string climbs; dead at the black.  Black: THE PLUCK backwards, into second 0.0
t = Q["slip24"]; s = Seg("24 it slips", t - .01, 0, -14.5, stop=min(t + 1.7, BLACK), damp=.3, pres=2.); d = min(1.7, BLACK - t); [s.note(i, n, t, d, g=g, swell=(.7, .8), glide=-3.6, loud=True, att=.05, rel=.25, hum=False, pan=p) for i, n, g, p in (("vcs", "Db2", .8, -.2), ("cbs", "Db2", .7, .1), ("vc", "G2", .4, .3))]; s.end()
a, z = S(24, .1), BLACK; d = z - a; s = Seg("24 the high string climbs", a, 0, -13, stop=z, damp=.005, pres=.3)
for i, n, u0, gl, g, p in (("vno", "D5", 0, 14, .55, 0), ("vln", "Eb5", .35, 11, .5, .35), ("vla", "Ab4", .55, 9, .45, -.35), ("vc", "C2", .6, 5, .6, 0)): s.note(i, n, a + u0 * d, (1 - u0) * d, g=g, swell=(.10, 1.5), glide=gl, loud=True, att=.15, rel=.005, hum=False, pan=p)
s.drum(SWELL % "2s", z - 1.9, .5, dur=1.9, fade=.004); s.end(); t = Q["scream24"]; HIT("24 a low blow", VE("L29"), z, -10, top=("D4", "Eb4", "Ab4", "A4"), damp=.006, dense=1.5)
n = int((END - BLACK - .05) * SR); x = OPEN[:n][::-1].copy(); u = np.arange(n) / n; x *= u ** .6; w = int(.05 * SR); x[:w] *= np.linspace(0, 1, w); KP("black: THE PLUCK, backwards", END - n / SR, x, -11); BACK = END - n / SR

SC = {}; TMP = f"{ROOT}/out/oi/a1"; os.makedirs(TMP, exist_ok=True)
for k, o in STEMS.items():
    o = o[:N]; g = min(1.0, .89 / np.abs(o).max()); SC[k] = round(float(g), 4); tmp = f"{TMP}/{k}.wav"; wavfile.write(tmp, SR, (o * g).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "5", f"{HERE}/{k}.ogg"], check=True)
json.dump({"end": END, "cues": Q, "scale": SC, "back": round(BACK, 4), "segments": [[n, round(float(a), 3), round(float(b), 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in ROWS: print(f"{r[0]:38s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]} dB")
print("scale", SC, "| beats", len(BEATS))
