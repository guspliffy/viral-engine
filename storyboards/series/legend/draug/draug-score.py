#!/usr/bin/env python3
"""Wake the dead: the score, note by note on recorded instruments (no synth, no generated sound), on the film's clock (1x).
USAGE  nice python3 CLIP/draug-score.py [name,name]  -> out/legend-draug/stems/<name>.wav (stereo, 44.1 kHz) + manifest.json {name: {t0, len, what}}; draug-mix.mjs places them.
Every time comes from timing.json and the scene code (draug-mix.mjs names the sources), so run it again after make-timing.py.
Notes: assets/music/draug/SOURCES.md (University of Iowa solo fiddle and cello, VSCO 2 CE sections and tuba, CC0). Engine (smp .. pads) taken over from ../selkie/score.py.
THE TUNE (D major with the raised fourth of the Hardanger fiddle, 3/4): A4 - B4 | A4 G#4 F#4 | E4 - F#4 | D4   answer: D5 - B4 | A4 F#4 A4 | B4 - A4 | E4 (left open)
  4 whole, with its low string | 5 the answer without the low string | 26-28 alive again; the last note home (D) never comes: "There's one left".
  The understrings of a Hardanger fiddle: the bowed note rings on in real plucked harp strings D F# A B (sym()).
THE SEA: 2.4 s a wave = 4 beats of 0.6 s, low D against E flat, a step higher with every wave."""
import json, os, subprocess, sys, zlib
import numpy as np
SR = 44100; HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../.."); LIB = ROOT + "/assets/music/selkie/"; LIB2 = ROOT + "/assets/music/wendigo/"; OUT = ROOT + "/out/legend-draug/stems/"
os.makedirs(OUT, exist_ok=True)
T = json.load(open(HERE + "/timing.json")); END = T["end"]; IDX = {**json.load(open(LIB2 + "notes.json")), **json.load(open(LIB + "notes.json"))}; LN = T["lines"]
SHO = {s["shot"]: s for s in T["shots"]}; S = lambda n, s=0.: SHO[n]["t0"] + s; E = lambda n, s=0.: SHO[n]["t1"] + s
FR = lambda n, k, s=0.: next(f[1] for f in SHO[n]["framings"] if f[0] == k) + s
def WD(i, w, s=0., end=False): return next(q for q in LN[i]["words"] if q[0].lower().startswith(w.lower()))[2 if end else 1] + s
B4, A4, GS, FS, E4, D4, D5 = 71, 69, 68, 66, 64, 62, 74
TUNE_A = [(A4, 2, "grace"), (B4, 1, ""), (A4, 1, ""), (GS, 1, ""), (FS, 1, "slide"), (E4, 2, "grace"), (FS, 1, ""), (D4, 3, "")]
TUNE_B = [(D5, 2, ""), (B4, 1, ""), (A4, 1, ""), (FS, 1, "slide"), (A4, 1, ""), (B4, 2, "grace"), (A4, 1, ""), (E4, 3, "")]
rng = lambda s: np.random.default_rng(zlib.crc32(s.encode()))
db = lambda x: 10 ** (x / 20)
_c = {}
def smp(n):
    if n not in _c:
        b = subprocess.run(["ffmpeg", "-v", "error", "-i", (LIB if os.path.exists(LIB + n + ".flac") else LIB2) + n + ".flac", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
        _c[n] = np.frombuffer(b, np.float32).astype(float)
    return _c[n], IDX[n]
_e = {}
def ear(n):
    """solo cello: some notes carry most of their energy where the ear (and a phone) hears little; lift those, hold back the bright ones (A-weighting, 70 %)"""
    if n not in _e:
        x, q = smp(n); y = x[int(.2 * SR):int(min(1.6, q["body"]) * SR)]; P = abs(np.fft.rfft(y)) ** 2; f2 = np.fft.rfftfreq(len(y), 1 / SR) ** 2 + 1e-9
        A = (12194 ** 2 * f2 * f2 / ((f2 + 20.6 ** 2) * np.sqrt((f2 + 107.7 ** 2) * (f2 + 737.9 ** 2)) * (f2 + 12194 ** 2)) * 1.26) ** 2; _e[n] = float(np.clip(.7 * (-9.5 - 10 * np.log10((P * A).sum() / P.sum())), -4, 5))
    return _e[n]
def join(a, b, n, period):
    """a then b with an n-sample crossfade; b is moved by up to a period so that the waves meet in phase (no dip, no click)"""
    ta = a[-n:]; best = 0
    if len(b) > n + 2 * period: best = int(np.argmax([np.dot(ta, b[d:d+n]) / np.sqrt(np.dot(b[d:d+n], b[d:d+n]) + 1e-12) for d in range(0, int(1.2 * period), 2)])) * 2
    b = b[best:]; n = min(n, len(b)); r = np.sqrt((ta ** 2).mean() / ((b[:n] ** 2).mean() + 1e-12)); g = np.ones(len(b)) * np.clip(r, .15, 1.8)
    w = np.linspace(0, 1, n); w = .5 - .5 * np.cos(np.pi * w); o = np.r_[a, b[n:] * g[n:]]; o[len(a)-n:len(a)] = ta * (1 - w) + b[:n] * g[:n] * w; return o
def note(name, m, dur, lev, start=0., fin=.004, rel="ring", slide=None, curve=None, vib=None, env=None, seed="", tail=1.):
    """one recorded note. m = midi (float), lev = dB RMS, start = s skipped of the attack (slurs), rel: ring = real bow end | slur (fades in 70 ms) | s (stops in s),
    slide = (semitones, s) comes from there into the note, curve = f(t) semitones, vib = (cents, Hz, delay s), env = [(t, dB), ...]"""
    x, q = smp(name); assert curve or abs(m - q["midi"]) <= 2.1, f"{name} bent too far: {m}"; f = 440 * 2 ** ((q["midi"] - 69) / 12); per = int(SR / f); r = rng(name + seed + f"{m:.2f}{dur:.3f}")
    ex = .07 if rel == "slur" else 0 if rel == "ring" else rel
    n = int((dur + ex + 1.6) * SR); t = np.arange(n) / SR; st = np.full(n, m - q["midi"] - q["cents"] / 100)
    if slide: st += slide[0] * (.5 + .5 * np.cos(np.pi * np.clip(t / slide[1], 0, 1)))
    if curve: st += curve(t)
    if vib:
        dep = vib[0] / 100 * np.clip((t - vib[2]) / .35, 0, 1); ph = 2 * np.pi * np.cumsum(vib[1] * (1 + .05 * np.interp(t, np.arange(0, t[-1] + 1, .4), r.standard_normal(int((t[-1] + 1) / .4) + 1)))) / SR; st += dep * np.sin(ph + r.uniform(0, 6))
    pos = start * SR + np.r_[0, np.cumsum(2 ** (st / 12))[:-1]]; need = int(pos[min(n - 1, int((dur + ex) * SR))]) + 64
    if q["struck"]: s = np.r_[x, np.zeros(max(0, need - len(x)) + SR * 2)]
    else:
        B = int(q["body"] * SR); s = x[:B]; a = int(max(.45, q["attack"] + .15) * SR)
        while len(s) < need: s = join(s, x[a:B], int(.12 * SR), per)       # a longer bow: the held middle again, in phase
        if rel == "ring": s = join(s[:need], x[B:], int(.045 * SR), per)
        s = np.r_[s, np.zeros(SR * 2)]
    pos = np.clip(pos, 1, len(s) - 3); i = pos.astype(int); u = pos - i; a, b, c, d = s[i-1], s[i], s[i+1], s[i+2]
    y = b + .5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a))); y *= db(lev - q["lvl"] + (ear(name) if name.startswith(("vc-mf", "vc-pp")) else 0))
    k = max(8, int(fin * SR)); y[:k] *= .5 - .5 * np.cos(np.pi * np.arange(k) / k)
    if env: y *= db(np.interp(t, [p for p, _ in env], [v for _, v in env]))
    if rel != "ring" and not q["struck"]: e = int(dur * SR); k = max(8, int(ex * SR)); y[e:e+k] *= .5 + .5 * np.cos(np.pi * np.arange(k) / k); y = y[:e+k]
    if tail != 1. and rel == "ring": e = int(dur * SR); y[e:] *= np.exp(-np.arange(len(y) - e) / SR / tail)
    return y
def eq(x, pts):
    """zero-phase tone curve: [(Hz, dB), ...]"""
    n = len(x) + 4096; f = np.fft.rfftfreq(n, 1 / SR); X = np.fft.rfft(x, n); return np.fft.irfft(X * db(np.interp(np.log(np.maximum(f, 10)), np.log([p for p, _ in pts]), [v for _, v in pts])), n)[:len(x)]
PONT = [(60, -7), (150, -7), (400, -3), (1200, 3), (2500, 9), (5000, 10), (9000, 4), (14000, -6)]      # bow close to the bridge: thin below, glassy above
def press(x, t0, t1, seed, rate=27., amt=.85, bright=9):
    """too much bow: from t0 to t1 the string catches and lets go in uneven jerks (the real note, broken into its own stick-slips) and gets harsher"""
    r = rng(seed); g = np.ones(len(x)); t = t0
    while t < t1:
        d = (1 / rate) * r.uniform(.6, 1.6); a, b = int(t * SR), int(min(t + d, t1 + .05) * SR); w = np.arange(b - a) / max(1, b - a); u = np.clip((t - t0) / max(.05, .5 * (t1 - t0)), 0, 1) * amt * r.uniform(.6, 1)
        if a < len(g): z = (1 - u) + u * np.minimum(1, w * 14) * np.exp(-w * 2.6) * 1.7; g[a:b] = z[:len(g[a:b])]
        t += d
    k = int(.0012 * SR); g = np.convolve(g, np.ones(k) / k, "same"); h = eq(x, [(60, -5), (300, -2), (1000, 3), (2500, bright), (6000, bright), (12000, 0)]) * g
    m = np.interp(np.arange(len(x)) / SR, [t0 - .03, t0 + .08, t1, t1 + .05], [0, 1, 1, 0]); return x * (1 - m) + h * m
# ---- the room: a small stone cottage (seeded, early boards + a short dark tail)
def cabin(rt=.62, dark=2600, seed="cabin"):
    r = rng(seed); n = int(1.1 * SR); t = np.arange(n) / SR; out = []
    for c in range(2):
        h = r.standard_normal(n) * 10 ** (-3 * t / rt) * np.clip((t - .012) / .03, 0, 1) * .055
        for d in (7.3, 11.1, 13.9, 19.2, 24.7, 31.3): k = int((d + r.uniform(-.8, .8)) * SR / 1000); h[k] += r.choice([-1, 1]) * .32 * np.exp(-d / 22)
        h = eq(h, [(40, -14), (110, -3), (250, 1), (700, 0), (dark, -5), (6000, -16), (12000, -30)]); out.append(h)
    return np.array(out) / np.sqrt((np.array(out) ** 2).sum(1).mean())
IR = cabin(); IRFAR = cabin(1.0, 1800, "far")
def conv(x, h): n = 1 << int(np.ceil(np.log2(len(x) + len(h)))); return np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(h, n), n)[:len(x)]
class Piece:
    all = []
    def __init__(s, name, wet=.22, ir=IR, stop=None, fade=.06): s.name, s.wet, s.ir, s.stop, s.fade = name, wet, ir, stop, fade; s.b = np.zeros((2, int((END + 3) * SR))); s.t0, s.t1 = 1e9, 0; Piece.all.append(s)
    def add(s, x, t, pan=0., far=0.):
        a = int(round(t * SR)); x = x[:s.b.shape[1] - a]; th = (pan + 1) * np.pi / 4; d = int(abs(pan) * .00035 * SR); L, R = np.cos(th) * 1.414 * x, np.sin(th) * 1.414 * x
        s.b[0, a + (d if pan > 0 else 0):][:len(x)] += L[:s.b.shape[1] - a - d]; s.b[1, a + (d if pan < 0 else 0):][:len(x)] += R[:s.b.shape[1] - a - d]; s.t0 = min(s.t0, t); s.t1 = max(s.t1, t + len(x) / SR)
    def done(s):
        a, e = max(0, int((s.t0 - .02) * SR)), min(s.b.shape[1], int((s.t1 + 1.2) * SR)); x = s.b[:, a:e]; m = x.mean(0)
        y = np.array([x[c] * (1 - s.wet * .5) + conv(.6 * x[c] + .4 * m, s.ir[c]) * s.wet * 1.6 for c in (0, 1)])
        t = np.arange(y.shape[1]) / SR + a / SR
        if s.stop: y *= .5 + .5 * np.cos(np.pi * np.clip((t - s.stop + s.fade) / s.fade, 0, 1))
        k = np.abs(y).max(0) > 3e-6; n = len(k) - np.argmax(k[::-1]); s.t0, s.y = a / SR, y[:, :n]; s.b = None; return s
NN = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"]
def near(m, pre):
    k = min((k for k in IDX if k.startswith(pre)), key=lambda k: (abs(IDX[k]["midi"] - m), k))
    return k if abs(IDX[k]["midi"] - m) <= 2.1 or not pre.startswith("vc-pp") else near(m, "vc-mf-")
def solo(m, vc): return near(m, vc)
def gliss(p, chain, t0, dur, curve, lev, env, pan=0., tone=None, seed="", stop=.02):
    """the section slides up: each recorded pitch is only bent by ~2 semitones, then hands over to the next recording"""
    n = int(dur * SR); t = np.arange(n) / SR; m = curve(t); ms = [IDX[c]["midi"] for c in chain]; out = np.zeros(n + int(stop * SR) + 8)
    for i, c in enumerate(chain):
        w = np.ones(n)
        if i: w *= np.clip((m - (ms[i-1] + ms[i]) / 2) / 1.2 + .5, 0, 1)
        if i + 1 < len(chain): w *= np.clip(((ms[i] + ms[i+1]) / 2 - m) / 1.2 + .5, 0, 1)
        if w.max() <= 0: continue
        y = note(c, ms[i], dur, lev, fin=.05, rel=stop, curve=lambda tt, i=i: np.clip(np.interp(tt, t, m) - ms[i], -2.6, 2.6), env=env, seed=seed); w = np.r_[np.sin(w * np.pi / 2), np.full(len(out) - n, np.sin(w[-1] * np.pi / 2))]; k = min(len(y), len(out)); out[:k] += y[:k] * w[:k]
    p.add(eq(out, tone) if tone else out, t0, pan)
def line(p, notes, lev, vc="vc-mf-", vib=(9, 5.1, .28), pan=0., last="ring", port=.4, seed="", acc=None, dark=None, tail=.35):
    """a slurred line for one low string: notes = [(t, midi, dur)]"""
    r = rng(p.name + seed)
    for k, (t, m, d) in enumerate(notes):
        first, end = k == 0 or t - (notes[k-1][0] + notes[k-1][2]) > .06, k == len(notes) - 1 or notes[k+1][0] - (t + d) > .06; nm = near(m, vc); a = IDX[nm]["attack"]
        y = note(nm, m, d, lev + r.uniform(-.6, .6) + (acc[k] if acc else 0), start=0 if first else min(.16, a * .55), fin=.03 if first else .075, rel=last if end else "slur", slide=None if first or not port else (np.sign(notes[k-1][1] - m) * port, .09), vib=(vib[0] * r.uniform(.8, 1.15), vib[1], vib[2]) if vib and d > .35 else None, seed=seed + str(k), tail=tail if end else 1.)
        p.add(eq(y, dark) if dark else y, t + (r.uniform(-.01, .01) if k else 0), pan)
def fiddle(p, notes, lev, dyn="mf", pan=.08, last="ring", acc=None, dark=None, seed="", vib=(11, 5.4, .3), tail=.4, up=0, first_cut=0.):
    """the fiddle: notes = [(t, midi, dur, ornament)]. grace = the note a third above touched for 70 ms; slide = the finger comes from a tone below into the third (150 ms).
    Every new note leans a little (bow change), nearly no vibrato on short notes: a Shetland player, not an orchestra."""
    r = rng(p.name + seed); pre = f"fd-{dyn}-" if up == 0 else "fd-mfa-"
    for k, (t, m, d, orn) in enumerate(notes):
        m = m + up; first, end = k == 0 or t - (notes[k-1][0] + notes[k-1][2]) > .06, k == len(notes) - 1 or notes[k+1][0] - (t + d) > .06; nm = near(m, pre if m <= 72 else "fd-mfa-"); a = IDX[nm]["attack"]; lv = lev + r.uniform(-.5, .5) + (acc[k] if acc else 0); tj = t + (r.uniform(-.012, .012) if k else 0)
        sl = (-2., .16) if orn == "slide" else None if first else (np.sign(notes[k-1][1] + up - m) * .35, .06)
        if orn == "grace":
            g_ = 2 if up else 3; g = note(near(m + g_, "fd-mfa-"), m + g_, .07, lv - 3, start=.05, fin=.006, rel=.03, seed="g"); p.add(eq(g, dark) if dark else g, tj - .07 if tj > .07 else tj, pan)
        e = [(0, -1.5), (.12, 1), (.45 * d, 0), (d, -2.5), (d + 1, -5)]
        y = note(nm, m, d, lv, start=first_cut if first else min(.14, a * .6), fin=.012 if first else .05, rel=last if end else "slur", slide=sl, vib=(vib[0] * r.uniform(.8, 1.2), vib[1] * r.uniform(.96, 1.04), min(vib[2], .5 * d)) if vib and d > .4 else None, env=e, seed=seed + str(k), tail=tail if end else 1.)
        y = eq(y, WOOD if not dark else dark); p.add(y, tj, pan)
WOOD = [(150, -3), (300, 0), (900, 1), (2600, 1.5), (5000, -1), (9000, -8), (14000, -20)]      # a small wooden fiddle in a small room
WARM = [(100, 0), (900, 0), (2500, -6), (6000, -14)]
def harp(p, ns, lev, pan=-.25):
    for t, m, *a in ns: p.add(note(near(m, "harp-"), m, 2.6, lev + (a[0] if a else 0), fin=.001), t, pan + .012 * (m - 55))
def pads(p, t, d, ms, lev, sec="vas-sus-", fin=.18, rel=.25, tone=WARM, env=None, seed=""):
    for v, m in enumerate(ms):
        s = sec if m < 61 or sec != "vas-sus-" else "vns-sus-"; p.add(eq(note(near(m, s), m, d, lev, fin=fin, rel=rel, env=env, seed=f"{seed}{v}"), tone), t + .012 * v, -.5 + v / max(1, len(ms) - 1))
def tune(t, beat, a=0, b=8, src=None):
    o = []
    for m, n, orn in (src or TUNE): o.append((t, m, n * beat, orn)); t += n * beat
    return o[a:b]
def lpm(y, ta, tb, t_0, fc=520, ramp=.04):
    """from ta to tb the world goes under water: a steep low-pass, at once"""
    z = np.array([eq(c, [(40, 1), (fc * .6, 1), (fc, -3), (fc * 2, -20), (fc * 4, -44), (12000, -70)]) for c in y]); t = np.arange(y.shape[1]) / SR + t_0; w = np.clip(np.minimum((t - ta) / ramp, (tb - t) / ramp + 1), 0, 1); return y * (1 - w) + z * w


_sym = None
def sym(p, lev=-13.):
    """the understrings: what the bow plays sets real plucked strings (D4 F#4 A4 B4) ringing"""
    global _sym
    if _sym is None:
        n = int(1.8 * SR); h = np.zeros(n)
        for m in (62, 66, 69, 71): y = note(near(m, "harp-"), m, 2.2, -20, fin=.001)[int(.03 * SR):]; y = y[:n] if len(y) >= n else np.r_[y, np.zeros(n - len(y))]; h += y / np.sqrt((y ** 2).sum())
        h *= np.clip(np.arange(n) / SR / .03, 0, 1) * np.exp(-np.arange(n) / SR / .7); _sym = eq(h, [(80, -20), (250, 0), (3000, 0), (8000, -10)])
    for c in (0, 1): x = p.b[c]; y = conv(x, _sym); p.b[c] = x + y * np.sqrt((x ** 2).sum() / ((y ** 2).sum() + 1e-12)) * db(lev)
def low_string(p, t, b, bars, lev):
    """the second string under the tune, bowed again with every bar"""
    for k, m in enumerate(bars): p.add(eq(note(near(m, "fd-mf-"), m, 3 * b - .05, lev, start=.05, fin=.05, rel=.09, env=[(0, 0), (.3, -1.5), (3 * b, -4)], seed=f"ls{k}"), WOOD), t + 3 * b * k, -.05)

# ================= THE MUSIC, one function per state
B0 = .38          # one beat of the tune
def home4():
    "4 the tune with its low string, warm"
    p = Piece("home4", wet=.24, stop=E(4) - .01, fade=.1); t = S(4, .06); fiddle(p, tune(t, B0, 0, 8, TUNE_A), -20, acc=[0, -1, .5, 0, .5, 0, -.5, -1]); low_string(p, t, B0, (62, 62, 57, 57), -27); sym(p)
def wrong4():
    "4 one wrong note when the light answers her"
    a = FR(4, "B", .78); p = Piece("wrong4", wet=.2, stop=E(4) - .01, fade=.12)
    p.add(eq(note("fd-ffa-Eb5", 75, 1.5, -22, fin=.12, slide=(-.5, .3), env=[(0, -3), (.3, 0), (.58, 1), (1.5, -10)], tail=.3), PONT), a, .3); p.add(eq(note("vcs-trem-E2", 39, 1.6, -26, fin=.3, rel=.1), PONT), a, -.2)
def tune5():
    "5 the answer, thin, its low string gone"
    p = Piece("tune5", wet=.3, stop=E(5) - .01, fade=.35); fiddle(p, tune(S(5, .04), B0, 0, 8, TUNE_B), -22, dyn="pp", dark=[(200, -30), (450, -8), (900, 0), (2600, 1), (6000, -6), (12000, -20)], acc=[-3, 0, 0, 0, 0, 0, -1, -3])
def bow6():
    "6 one long bow, alone"
    p = Piece("bow6", wet=.34, ir=IRFAR, stop=E(6) + .35, fade=.5); d = E(6) - S(6) + .3
    p.add(eq(note("fd-pp-A4", 69, d, -22, fin=.5, rel=.2, curve=lambda t: -1.0 * np.clip((t - d + 1.1) / 1.1, 0, 1) ** 2, env=[(0, -6), (1.4, 0), (d, -5)], vib=(5, 4.6, 1.0)), WOOD), S(6, .05), .1)
def face9():
    "9B low string on: no face"
    a = WD("L07", "no", -.05); d = S(10, .1) - a; p = Piece("face9", wet=.1, stop=S(10, .1), fade=.02)
    p.add(press(eq(note("vc-ff-Eb2", 39, d, -18, fin=.25, rel=.03, slide=(-1., .7), env=[(0, -9), (d, 2)], seed="a"), PONT), d * .3, d, "f9", rate=17, amt=.6), a, -.2); p.add(note("cb-sus-D2", 38, d, -19, fin=.3, rel=.03, env=[(0, -8), (d, 1)]), a, .1)
def scream10():
    "10 screeching strings and low brass"
    a = S(10, .32); d = E(10) - a; p = Piece("scream10", wet=.18, stop=E(10) + .25, fade=.3); up = [(0, 3), (.2, 0), (.9, -2), (d, -9)]
    for c, m, pn in (("vns-trem-B5", 82.6, -.6), ("vns-trem-D6", 84.5, .6), ("vns-trem-G5", 78.4, -.3), ("vns-trem-C5", 73.5, .3), ("fd-mfa-B5", 81.3, 0)): p.add(eq(note(c, m, d, -21, start=.05, fin=.006, rel=.25, slide=(-1.6, .13), env=up, seed="s" + c), PONT), a, pn)
    for c, m, pn in (("tuba-Eb2", 39, -.2), ("tuba2-D2", 38, .2), ("vc-ff-D2", 38, -.4), ("vc-ff-Db2", 37, .4)): p.add(note(c, m, d, -16, start=.03, fin=.006, rel=.25, env=[(0, 3), (.25, 0), (d, -7)], seed="b" + c), a, pn)
def pull11():
    "11 low strings pull in surf steps"
    a = S(11, .1); p = Piece("pull11", wet=.14, stop=E(11) - .02, fade=.12); per = 2.4 / 1.15; b0 = FR(11, "B")
    for k, (t, d, m) in enumerate([(a, b0 - a, 38), (b0, per * .98, 39), (b0 + per * .98, max(.2, E(11) - b0 - per * .98), 41)]):
        e = [(0, -9), (d * .35, -4), (d * .66, 2), (d, -5)]
        for c, o, pn in ((near(m, "vcs-sus-"), 0, -.4), (near(m + 1, "vcs-trem-"), 1, .4), ("cb-sus-D2", 0, 0)): p.add(eq(note(c, m + o if c != "cb-sus-D2" else 38 + k * .7, d, -19, fin=.12, rel=.1, slide=(-.8, .3), env=e, seed=f"p{k}{o}{c}"), [(50, 0), (400, 2), (2000, 4), (6000, 0)]), t, pn)
def throw12():
    "12A strings race up to the hit, cut dead"
    h = FR(12, "B", .1); a = S(12, .15); L = h - a; p = Piece("throw12", wet=.1, stop=h + .005, fade=.015); up = [(0, -14), (.6 * L, -5), (L, 3)]
    gliss(p, ["vns-trem-A4", "vns-trem-C5", "vns-trem-E5", "vns-trem-G5", "vns-trem-B5", "vns-trem-D6"], a, L, lambda t: 69 + 17 * (t / L) ** 1.4, -20, up, -.35, seed="a"); gliss(p, ["vns-trem-A4", "vns-trem-C5", "vns-trem-E5", "vns-trem-G5"], a, L, lambda t: 68 + 12 * (t / L) ** 1.4, -21, up, .35, seed="b")
BRK = lambda: [S(14, 1.488 - 4.8), S(14, 1.488 - 2.4), S(14, 1.488), S(14, 3.888)]     # the scene breaks at .62 of a 2.4 s wave
def spic(p, t, m, lev, k, sec=True):
    y = note(near(m, "vcs-spic-"), m, .26, lev, fin=.002, rel=.06, seed=f"sp{k}"); p.add(eq(y, [(60, 0), (300, 2), (1500, 5), (5000, 3), (10000, -6)]), t, -.35 + .1 * (k % 3))
    if sec: p.add(note("cb-spic-E1", max(26.2, min(30, m - 12)), .28, lev - 1, fin=.002, rel=.08, seed=f"cb{k}"), t, .25)
def chase13():
    "13-14 the chase on the surf beat, a step higher and louder with every wave"
    p = Piece("chase13", wet=.12, stop=S(15, .05), fade=.25); pat = [0, 0, 1, 0, 0, 3, 1, 0]; k = 0
    for w, br in enumerate(BRK()):
        root = [38, 39, 41, 42][w]; lv = [-24, -22.5, -20.5, -18.5][w]
        for i in range(8):                                                                  # eighths of 0.3 s; the break is the first of them
            t = br + (i - 5) * .3
            if t < S(13, .05): continue
            spic(p, t, root + pat[(i - 5) % 8], lv + (3 if i == 5 else 1 if i % 2 == 1 else 0), k); k += 1
        a = max(S(13, .05), br - 1.35); d = br - a                                           # the wave itself: strings lift with it
        gliss(p, ["vns-trem-A4", "vns-trem-C5", "vns-trem-E5", "vns-trem-G5"], a, d, lambda t, w=w, d=d: 67.5 + 1.5 * w + 6 * (t / d) ** 1.5, lv - 3, [(0, -14), (d, 2)], .3, tone=PONT, seed=f"w{w}")
        for c, m, pn in (("tuba-Eb2", root + 0, -.2), ("tuba2-D2", root - 1, .25)):
            if abs(IDX[c]["midi"] - m) <= 2.1: p.add(note(c, m, .8, lv + 3, start=.02, fin=.006, rel=.4, env=[(0, 3), (.2, 0), (.8, -8)], seed=f"t{w}"), br, pn)
            else: p.add(note(near(m, "vc-ff-") if abs(IDX[near(m, "vc-ff-")]["midi"] - m) <= 2.1 else near(m, "vc-mf-"), m, .8, lv + 2, start=.05, fin=.006, rel=.4, env=[(0, 3), (.2, 0), (.8, -8)], seed=f"t{w}"), br, pn)
def held15():
    "15 the music holds its breath: one high thread"
    p = Piece("held15", wet=.25, stop=S(15, 2.4), fade=.02); d = 2.3; p.add(eq(note("fd-mfa-A5", 82, d, -26, fin=.4, rel=.03, env=[(0, -8), (d, 1)], vib=None), PONT), S(15, .1), .15); p.add(eq(note("vns-trem-B5", 83, d, -30, fin=.5, rel=.03, env=[(0, -10), (d, 2)]), PONT), S(15, .1), -.3)
def wall16():
    "15-16 running again, up to the wave on the wall"
    p = Piece("wall16", wet=.12, stop=E(16) - .02, fade=.9); br = S(16, 1.9); t0 = S(15, 2.5); n = int((br - t0) / .3); k = 0
    for i in range(n, 0, -1): spic(p, br - i * .3, 41 + [0, 1, 0, 3][i % 4] + (1 if br - i * .3 > S(16, .9) else 0), -21 + 3 * (1 - i / n), 50 + k); k += 1
    d = 1.6; gliss(p, ["vns-trem-A4", "vns-trem-C5", "vns-trem-E5", "vns-trem-G5", "vns-trem-B5"], br - d, d, lambda t: 71 + 10 * (t / d) ** 1.5, -22, [(0, -14), (d, 3)], .3, tone=PONT, seed="w16")
    for c, m, pn in (("tuba-Eb2", 39, -.2), ("tuba2-D2", 38, .25), ("vc-ff-Eb2", 39, -.4), ("cb-sus-D2", 38, .1)): p.add(note(c, m, 1.1, -16, start=.03, fin=.006, rel=.5, env=[(0, 3), (.25, -1), (1.1, -11)], seed="z" + c), br, pn)
def shout17():
    "17C low strings lift under his shout, gone with 'us!'"
    a = FR(17, "C", -.2); e = LN["L15"]["voEnd"]; d = e - a; p = Piece("shout17", wet=.08, stop=e + .01, fade=.03)
    for c, m, pn in (("vcs-trem-E2", 38, -.4), ("vcs-trem-G2", 44, .4), ("vas-trem-B3", 58.5, 0)): p.add(eq(note(c, m, d, -21, fin=.5, rel=.03, env=[(0, -14), (d, 0)], seed="s" + c), PONT), a, pn)
def brass18():
    "18-20 low brass and strings under the orchestra, on every blow of wood"
    p = Piece("brass18", wet=.2, stop=FR(20, "B", 1.9), fade=.4); L = E(20) - FR(20, "B"); nine = S(18, 1.68); hit = S(19, .2); br = WD("L17", "broke"); sh = S(20, .84); bl = [FR(20, "B", h * L / 2.25) for h in (.36, .98, 1.6)]
    for t, m, d, lv in [(nine, 38, 1.9, -17), (hit, 41, 1.6, -17), (br - .9, 39, .85, -18), (br, 38, 1.1, -14), (sh, 43, .7, -17), (bl[0], 45, .55, -17), (bl[1], 43, .55, -17), (bl[2], 38, .7, -15)]:
        for o, cs, pn in ((0, "vc-ff-" if m <= 41 else "vc-mf-", -.4), (-12, "cb-sus-", .1), (0, "tuba", .3), (12, "vcs-sus-", -.2), (19, "vas-sus-", .4)):
            q = m + o; c = min((k for k in IDX if k.startswith(cs)), key=lambda k: abs(IDX[k]["midi"] - q))
            if abs(IDX[c]["midi"] - q) > 2.1: continue
            p.add(note(c, q, d, lv, start=.03, fin=.006, rel=.25, env=[(0, 3), (.2, 0), (d, -4)], seed=f"{t:.2f}{c}"), t, pn)
def breath21():
    "21-22 only a breath of low strings after the eyes"
    a = FR(21, "B", .55); d = S(22, .9) - a; p = Piece("breath21", wet=.3, ir=IRFAR, stop=S(22, 1.3), fade=.5); e = [(0, -8), (d * .5, 0), (d, -9)]
    for c, m, pn in (("vc-pp-D2", 38, -.3), ("vc-pp-A2", 44, .3), ("cb-sus-D2", 38, 0)): p.add(note(c, m, d, -21 if c[0] == "v" else -26, fin=.7, rel=.4, env=e, seed="b21" + c), a, pn)
def nod23():
    "23B one deep fiddle note on the nod"
    a = FR(23, "B", .92); d = E(23) - a; p = Piece("nod23", wet=.3, stop=E(23) + .02, fade=.12); p.add(eq(note("fd-mf-G3", 55, d + .2, -19, fin=.08, rel=.2, slide=(-.6, .15), vib=(8, 4.8, .3)), WOOD), a, .1); p.add(note("vc-pp-A2", 43, d + .2, -25, fin=.2, rel=.2), a, -.2)
def home26():
    "26-28 the tune alive again, over her counting, breaks off before it is home"
    p = Piece("home26", wet=.3, stop=FR(28, "B") + .02, fade=.12); t = S(26, 1.12); b = (FR(28, "B") - t) / 24; fiddle(p, tune(t, b, 0, 8, TUNE_A) + tune(t + 12 * b, b, 0, 8, TUNE_B), -20, acc=[0, -.5, .5, 0, 1, 0, 0, -1, 1.5, 0, 0, .5, 0, 0, -1, -3]); low_string(p, t, b, (62, 62, 57, 57, 62, 62, 55, 57), -27); sym(p, -11.)
def warm27():
    "27 soft low strings and harp under it"
    p = Piece("warm27", wet=.3, stop=FR(28, "B") + .02, fade=.2); t = S(26, 1.12); b = (FR(28, "B") - t) / 24
    for k, ch in enumerate([(50, 57), (50, 54), (45, 52), (50, 57), (47, 54), (50, 57), (43, 50), (45, 52)]):
        pads(p, t + 3 * b * k, 3 * b, [m + 12 if m < 48 else m for m in ch], -24, seed=f"w{k}"); harp(p, [(t + 3 * b * k, ch[0] if ch[0] >= 45 else 43, 0), (t + 3 * b * k + b, ch[1], -4), (t + 3 * b * k + 2 * b, ch[1] + 5 if ch[1] + 5 <= 62 else 62, -6)], -23)

ALL = [home4, wrong4, tune5, bow6, face9, scream10, pull11, throw12, chase13, held15, wall16, shout17, brass18, breath21, nod23, home26, warm27]
if __name__ == "__main__":
    only = set(sys.argv[1].split(",")) if len(sys.argv) > 1 else None; mp = OUT + "manifest.json"; MAN = json.load(open(mp)) if only and os.path.exists(mp) else {}
    for f in ALL:
        if only and f.__name__ not in only: continue
        f(); p = Piece.all[-1].done(); a, y = p.t0, p.y; k = max(0, -int(a * SR)); y = y[:, k:]; pk = np.abs(y).max()
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s16le", OUT + f.__name__ + ".wav"], input=(y / pk * .89).T.astype(np.float32).tobytes(), check=True)
        MAN[f.__name__] = dict(t0=round(max(0, a), 4), len=round(y.shape[1] / SR, 3), what=f.__doc__); print(f"{f.__name__:9s} {max(0, a):7.2f} + {y.shape[1] / SR:5.2f}  {f.__doc__}")
    json.dump(MAN, open(mp, "w"), indent=1)
