#!/usr/bin/env python3
"""The Wendigo score, played note by note on recorded instruments (assets/music/wendigo, see SOURCES.md there).
  python3 score.py            -> out/legend-wendigo/score/<piece>.wav (stereo, 44.1 kHz, on the film's clock), score.json, lullaby.wav + a check table
All times come from ../timing.json (cues, words), so run it again after make-timing.py. Same input = same samples (seeded, no clock).
THE IDEA: the monster's note D2 is the first and the last note of the lullaby. Five candles play the lullaby's last run without its last note;
the double bass under "Little ones, I'm home" plays its first four notes; note-1 at the end is the note the thin tune leaves out."""
import json, os, subprocess, sys, zlib
import numpy as np
SR = 44100; HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); LIB = ROOT + "/assets/music/wendigo/"; OUT = ROOT + "/out/legend-wendigo/score/"
os.makedirs(OUT, exist_ok=True)
T = json.load(open(HERE + "/../timing.json")); C = T["cues"]; END = T["end"]; IDX = json.load(open(LIB + "notes.json"))
D2 = 38
# ---- THE LULLABY: 8 bars, 3/4, D dorian. (midi, beats)
TUNE = [(38, 1), (45, 1), (48, 1),  (47, 2), (45, 1),  (43, 1), (47, 1), (45, 1),  (40, 3),
        (41, 1), (45, 1), (50, 1),  (48, 2), (45, 1),  (43, 1), (41, 1), (40, 1),  (38, 3)]
CHORD = [(53, 57), (55, 59), (55, 59), (55, 60), (57, 60), (57, 60), (55, 60), (53, 57)]      # two violas under it, one pair a bar
rng = lambda s: np.random.default_rng(zlib.crc32(s.encode()))
db = lambda x: 10 ** (x / 20)
_c = {}
def smp(n):
    if n not in _c:
        b = subprocess.run(["ffmpeg", "-v", "error", "-i", LIB + n + ".flac", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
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
# ---- the room: a small dark wooden cabin (seeded, early boards + a short dark tail)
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
def line(p, notes, lev, vc="vc-mf-", vib=(9, 5.1, .28), pan=0., last="ring", port=.0, seed="", accents=None, dark=None, pick=None):
    """a slurred line for one cello: notes = [(t, midi, dur)]; every new note grows out of the one before (70 ms), its bow change stays audible but soft"""
    r = rng(p.name + seed); out = []
    for k, (t, m, d) in enumerate(notes):
        first, end = k == 0 or t - (notes[k-1][0] + notes[k-1][2]) > .06, k == len(notes) - 1 or notes[k+1][0] - (t + d) > .06
        nm = (pick or solo)(m, vc); a = IDX[nm]["attack"]; tj = t + (r.uniform(-.012, .012) if k else 0)
        y = note(nm, m, d, lev + r.uniform(-.7, .7) + (accents[k] if accents else 0), start=0 if first else min(.16, a * .55), fin=.03 if first else .075, rel=last if end else "slur",
                 slide=None if first or not port else (np.sign(notes[k-1][1] - m) * port, .09), vib=(vib[0] * r.uniform(.8, 1.15), vib[1] * r.uniform(.96, 1.05), vib[2]) if vib and d > .35 else None, seed=seed + str(k), tail=.35 if end else 1.)
        if dark: y = eq(y, dark)
        p.add(y, tj, pan)
NN = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"]
def near(m, pre): return min((k for k in IDX if k.startswith(pre)), key=lambda k: (abs(IDX[k]["midi"] - m), k))
def solo(m, vc): return near(m, vc)
def beats(tune, t0, beat):
    o, t = [], t0
    for m, b in tune: o.append((t, m, b * beat)); t += b * beat
    return o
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

# ================= THE PIECES
SIL = [(C["lightOut1"], T["shots"][9]["t0"]), (64.5, C["blink"]), (T["lines"]["L32"]["at"] - .1, C["growlJosie"] - .1)]
def the_note(p, t, d, lev, scratch=0., slide=(-1., .2), pan=0., vc="vc-mf-D2", vib=None, tail=.4, seed=""):
    """THE NOTE: one cello, D2: it slides a semitone up into the pitch, a breath out, and the bow grinds at the end"""
    e = [(0, -9), (.28 * d, 0), (.62 * d, 0), (d, -5), (d + 1, -8)]; y = note(vc, D2, d, lev, fin=.05, slide=slide, env=e, vib=vib, tail=tail, seed=seed)
    if scratch: y = press(y, d * .66, d + .1, p.name + seed, amt=scratch)
    p.add(y, t, pan)
def note1(name, t, lev, d=1.12, scratch=.55, **k): p = Piece(name, wet=.2); the_note(p, t, d, lev, scratch, **k); return p
g0, g1 = C["growl"]; note1("note-1a", g0, -23.5, d=1.25, scratch=.45); note1("note-1b", g1, -21, d=1.1)

# the hum: closed lips = a soft, dark cello; he hums on under the brother's line and breaks off in the middle of a note. Then one knock.
p = Piece("tune-hum", wet=.1, stop=C["humStop"] + .03, fade=.035); h0, h1 = C["hum"]; q = (h1 - h0) / 3
line(p, [(h0, 38, q), (h0 + q, 45, q), (h0 + 2 * q, 48, q), (h1, 47, C["humStop"] - h1 + .06)], -23, vc="vc-pp-", vib=(11, 4.7, .4), last=.03, port=.7, dark=[(60, 0), (300, 1), (700, -3), (1400, -12), (3000, -24), (9000, -40)])
p = Piece("knock-hum", wet=.3); p.add(note("cb-pizz-E1", 26, 1.2, -17), C["humStop"] + .02); p.add(eq(note("cb-spic-E1", 27, .5, -25), PONT), C["humStop"] + .025, .15); p.add(note("vcs-pizz-C2", 38, .8, -26), C["humStop"] + .02, -.15)

# the light dies: violins, very high, slide up out of nothing and are cut off dead
t0 = C["steps"][-1] + .35; t1 = C["lightOut1"]; p = Piece("light-dies", wet=.3, stop=t1 + .012, fade=.012, ir=IRFAR)
for ch, a, b, pn, lv in ((["vns-trem-E5", "vns-trem-G5", "vns-trem-B5", "vns-trem-D6"], 76, 87, -.35, -27), (["vns-trem-C5", "vns-trem-E5", "vns-trem-G5", "vns-trem-B5"], 75, 84.5, .35, -28)):
    gliss(p, ch, t0, t1 - t0, lambda t, a=a, b=b: a + (b - a) * (t / (t1 - t0)) ** 1.6, lv, [(0, -22), (.6 * (t1 - t0), -9), (t1 - t0, 3)], pn, [(200, -10), (1000, 0), (3000, 1), (7000, 0), (12000, -8)])

# THE NOTE again, night 2: three cellos, slightly apart, bows closer to the bridge
def three(p, t, d, lev):
    the_note(p, t, d, lev, .8, slide=(-1., .3)); y = note("vc-ff-Eb2", D2 - .06, d * .95, lev - 4, slide=(-1., .42), env=[(0, -12), (.3 * d, 0), (d, -4)], tail=.3); p.add(press(eq(y, PONT), d * .5, d, "three-b", rate=31), t + .055, -.35)
    y = note("vc-ff-Db2", D2 + .06, d * 1.02, lev - 4, slide=(-1.1, .36), env=[(0, -14), (.35 * d, 0), (d, -4)], tail=.3); p.add(press(eq(y, PONT), d * .6, d * 1.02, "three-c", rate=23), t + .1, .35)
S10 = T["shots"][9]["t0"]; p = Piece("note-2", wet=.24); three(p, S10 + .03, 1.62, -18.5)

# he crawls in: the double bass creeps, a semitone at a time, under a sweet tune
c0, c1 = C["crawl"]; p = Piece("crawl", wet=.18)
for k, (dt, m, d) in enumerate(((0, 26, .34), (.42, 27, .3), (.78, 26, .5), (1.36, 29, .3), (1.7, 28, .55))):
    p.add(eq(note("cb-sus-E1" if m < 30 else "cb-sus-G1", m, d, -24 + k * .5, fin=.02, slide=(.8, .12), tail=.12), [(40, 0), (200, 0), (700, 5), (2000, 8), (6000, 2)]), c0 + dt + .03 * (k % 2), .1)
# four warm notes: false comfort (cello, violas), cut in the middle when she asks
F0 = c0 + .12; F1 = T["lines"]["L11"]["at"]; bt = 60 / 66; p = Piece("tune-false", wet=.24, stop=F1 + .05, fade=.07)
ns = [(F0, 38, bt), (F0 + bt, 45, bt), (F0 + 2 * bt, 48, bt), (F0 + 3 * bt, 47, F1 - F0 - 3 * bt + .1)]; line(p, ns, -21, vib=(13, 5., .25), last=.05, port=.35)
for (t, m, d), (a, b) in zip(ns, ((53, 57), (53, 57), (55, 60), (55, 59))):
    for k, x in enumerate((a, b)): p.add(eq(note(near(x, "vas-sus-"), x, d, -29, fin=.16, rel=.12, seed=str(k)), [(100, 0), (900, 0), (2500, -6), (6000, -14)]), t, -.3 + .6 * k)
# she eats: the tune goes on where it stopped, and one note is wrong (E flat for E). It slides down into HIS note.
e0 = C["eat"] + .15; p = Piece("tune-wrong", wet=.24); b2 = .42; W = [(e0, 45, b2), (e0 + b2, 43, b2), (e0 + 2 * b2, 47, b2), (e0 + 3 * b2, 45, b2)]; w0 = e0 + 4 * b2; w1 = T["lines"]["L13"]["voEnd"] + .05
line(p, W + [(w0, 39, w1 - w0)], -21, vib=(13, 5., .25), last="slur", port=.35, accents=[0, 0, 0, 0, 1.5])
p.add(note("vas-trem-D4", 62, w1 - w0, -31, fin=.5, rel=.1, env=[(0, -6), (w1 - w0, 3)]), w0, .3); p.add(note("vns-trem-A4", 70, w1 - w0, -35, fin=.6, rel=.1), w0, -.3)
the_note(p, w1, 1.15, -22, .35, slide=(1., .3), vc="vc-mf-D2", vib=None)

# his breath stops: a cluster swells out of the dark and is gone
t1 = C["breathStop"]; t0 = t1 - 2.1; p = Piece("breath-cluster", wet=.3, stop=t1 + .015, fade=.015)
for nm, m, pn, lv in (("vcs-trem-E2", 38, 0, -25), ("vcs-trem-E2", 39, -.4, -27), ("vcs-trem-G2", 44, .4, -28), ("vcs-trem-D3", 49, -.2, -29), ("vas-trem-B3", 57, .5, -31), ("vas-trem-B3", 58, -.5, -31), ("vas-trem-D4", 63, .2, -32)):
    p.add(eq(note(nm, m, t1 - t0, lv, fin=.7, rel=.02, env=[(0, -26), (1.1, -11), (2.1, 4)], seed=str(m)), [(60, 0), (500, 0), (1500, 4), (4000, 5), (9000, -3)]), t0, pn)

# night 3: low strings walk, always a little higher; the bow scratches between the steps
S16 = T["shots"][15]["t0"]; HOLD = T["shots"][17]["t0"] - .1; p = Piece("walk", wet=.24, stop=HOLD + .05, fade=.06); st = [38, 39, 38, 41, 40, 43, 41, 44, 45, 49]; bt = (HOLD - S16) / len(st); r = rng("walk")
for k, m in enumerate(st):
    t = S16 + k * bt + r.uniform(-.015, .015) * (k > 0); lv = -27 + k * .85; d = bt * (.62 if k < 9 else .98)
    p.add(note(near(m, "vcs-sus-"), m, d, lv, fin=.03, tail=.16, seed=str(k)), t, -.15); p.add(note(near(m - 12, "cb-sus-"), m - 12, d, lv - 1, fin=.02, tail=.14), t + .012, .2)
    if k in (1, 2, 4, 5, 7, 8): y = note(("vcs-spic-C2", "vcs-spic-E2", "vcs-spic-G2")[k % 3], (38, 39, 44)[k % 3], .4, -25 + k * .7); p.add(press(eq(y, PONT), .0, .22, f"walk{k}", rate=38, bright=6), t + bt * (.5 if k % 3 else .68), .35 if k % 2 else -.35)
# the footprint as big as their bed: the lullaby's first bar high and thin, its B flat now (the wrong tune)
def ghost(p, t, bt, lev, pan=.2):
    for k, (m, b) in enumerate(((62, 1), (69, 1), (72, 1), (70, 1.6))): y = note(near(m, "vns-sus-"), m, b * bt, lev, start=.0 if k == 0 else .06, fin=.12 if k == 0 else .08, rel="slur" if k < 3 else "ring", vib=None, tail=.3); p.add(eq(y, [(150, -12), (500, -4), (1500, 2), (4000, 3), (9000, -4)]), t + k * bt, pan)
p = Piece("ghost-tune", wet=.35, ir=IRFAR); ghost(p, T["shots"][15]["framings"][1][1] + .05, .36, -29)

# five candles: the lullaby's own last run, one note a candle, without its last note
cs = C["candles"]; p = Piece("five", wet=.3, stop=64.48, fade=.3)
for k, m in enumerate((48, 45, 43, 41, 40)):
    d = (cs[k+1] - cs[k] if k < 4 else .62); y = note(near(m, "vc-mf-"), m, d * .94, -20.5 + k * .3, fin=.012, vib=None, start=.06, tail=.3, slide=(.5, .08)); p.add(y, cs[k] + .02); p.add(note("vcs-pizz-C2" if m == 48 else near(m - 12, "cb-pizz-"), m - 12, .8, -26), cs[k] + .02, .15)
    p.add(note(near((49, 45, 44, 42, 41)[k], "vcs-trem-"), (49, 45, 44, 42, 41)[k], d, -36 + k * 1.2, fin=.2, rel=.1), cs[k], -.4)

# the black window blinks: out of nothing one very low stroke
p = Piece("blink", wet=.2); y = note("cb-sus-E1", 26, 1.5, -15.5, fin=.05, slide=(.9, .5), env=[(0, -14), (.45, 0), (1.5, -7)], tail=.35); p.add(press(eq(y, [(40, 0), (200, 1), (800, 5), (2500, 8), (6000, 0)]), .75, 1.6, "blink", rate=17, amt=.7), C["blink"] + .02)
# a double bass under every word he says as a giant. "Little ones, I'm home" = the lullaby's first four notes
p = Piece("bass-words", wet=.12)
for id, ms in (("L22", (26, 33, 36, 35)), ("L23", (31, 29, 28)), ("L24", (36, 33, 31, 29, 28))):
    ws = T["lines"][id]["words"]
    for k, (w, m) in enumerate(zip(ws, ms)):
        nx = ws[k+1][1] if k + 1 < len(ws) else w[2] + .35; d = max(.16, min(nx - w[1] - .02, w[2] - w[1] + .12)); y = note(near(m, "cb-sus-"), m, d, -20, fin=.012, start=.02, tail=.12); p.add(eq(y, [(40, 0), (250, 1), (700, 3), (1000, -2), (4000, -6)]), w[1] - .01)
# the door breaks: every bow at once, close to the bridge
t = C["doorBreak"]; p = Piece("stab", wet=.3)
for nm, m, d, lv, pn in (("vcs-trem-E2", 38, 1.0, -15, 0), ("vcs-trem-E2", 39, .9, -17, -.4), ("vcs-trem-G2", 44, .8, -18, .4), ("vas-trem-B3", 57, .7, -20, -.5), ("vas-trem-D4", 63, .7, -21, .5), ("vns-trem-A4", 68, .6, -21, .3), ("vns-trem-E5", 74, .55, -22, -.3), ("vns-trem-G5", 81, .5, -23, .2)):
    p.add(eq(note(nm, m, d, lv, env=[(0, 3), (.12, 0), (d, -12), (d + 1, -30)], tail=.2, seed="stab"), PONT if m > 50 else [(60, 0), (1000, 3), (4000, 4)]), t + .01, pn)
p.add(note("vcs-spic-C2", 38, .5, -13), t); p.add(note("cb-spic-E1", 26, .8, -13), t)
y = note("vc-ff-Db2", 37, 1.2, -25, slide=(2., 1.1), env=[(0, -8), (.6, 0), (1.2, -10)], fin=.1, tail=.15); p.add(press(eq(y, PONT), 0, 1.2, "armscrape", rate=21), C["armIn"][0] + .1, .3)      # the arm goes on and on: a scrape
# she is lifted: the violins scream upwards, the low strings climb under them, and it ends hard
t0 = C["grab"][0] - .05; t1 = C["lift"][0]; L = t1 - t0; p = Piece("climb", wet=.28, stop=t1 + .03, fade=.02); rise = [(0, -20), (.45 * L, -10), (.8 * L, -3), (L, 4)]
gliss(p, ["vns-trem-A4", "vns-trem-C5", "vns-trem-E5", "vns-trem-G5", "vns-trem-B5", "vns-trem-D6"], t0, L, lambda t: 69 + 18.5 * (t / L) ** 1.35, -20, rise, -.35, seed="a")
gliss(p, ["vns-trem-A4", "vns-trem-C5", "vns-trem-E5", "vns-trem-G5", "vns-trem-B5"], t0 + .12, L - .12, lambda t: 68 + 16 * (t / L) ** 1.5, -21, rise, .4, seed="b")
gliss(p, ["vcs-trem-E2", "vcs-trem-G2", "vcs-trem-D3"], t0, L, lambda t: 38 + 13 * (t / L) ** 1.1, -21, rise, 0., seed="c")
# he kneels taller than the pines: the wrong lullaby again, thin, far up in the wind
p = Piece("ghost-tune-2", wet=.45, ir=IRFAR, stop=C["mouthOpen"], fade=.05); ghost(p, C["lift"][0] + .28, .42, -26, -.2)
# THE NOTE, night 3, once: every low string and two tubas, sliding from a semitone above and below into the same D
t = C["mouthOpen"]; p = Piece("note-3", wet=.3); d = 2.9; E = [(0, -10), (.3, 0), (1.15, 0), (1.7, -6), (d, -13), (d + 1, -20)]
for nm, m, lv, pn, sl, dt in (("vcs-sus-E2", 38, -13.5, -.2, .3, 0), ("vcs-sus-C2", 38, -15, .25, .4, .02), ("cb-sus-D2", 38, -15, .1, .3, .01), ("cb-sus-E1", 26, -14, 0, .4, .02), ("cb-sus-E1", 26.05, -17, .4, .5, .06)):
    p.add(note(nm, m, d, lv, fin=.03, slide=(1. if nm in ("vcs-sus-E2", "cb-sus-E1") else -1., sl), env=E, tail=.4, seed="n3" + nm), t + dt, pn)
the_note(p, t, d, -14, .9, slide=(-1., .3), vc="vc-mf-D2")
for nm, m, pn, rt, lv in (("vc-ff-Eb2", 38, -.45, 29, -12), ("vc-ff-Db2", 38, .45, 22, -12)): p.add(press(eq(note(nm, m, 1.9, lv, slide=(-1., .35), env=E, tail=.25), PONT), .5, 1.9, "n3" + nm, rate=rt), t + .03, pn)
p.add(eq(note("vcs-trem-E2", 38, 2.4, -11, env=E, tail=.3), PONT), t + .02, -.3); p.add(note("vcs-spic-C2", 38, .6, -15), t); p.add(note("cb-spic-E1", 26, .8, -14), t)
p.add(note("tuba-Eb2", 38, 1.75, -13.5, slide=(-1., .25), env=[(0, -4), (.2, 0), (1.2, 0), (1.75, -8)], tail=.5), t + .02, .15); p.add(note("tuba2-D2", 38, 1.2, -16, env=[(0, 0), (1.2, -6)], tail=.4), t + .06, -.2)
# then only one cello
p = Piece("one-cello", wet=.26); line(p, [(C["lidOff"] + .12, 45, 1.25)], -25, vib=(12, 5., .3))
# the tune tries to begin
y0 = C["mouthSelf"]; w = T["lines"]["L26"]["words"]; p = Piece("tune-try", wet=.24, stop=C["crack"], fade=.08)
line(p, [(w[0][1] + .1, 38, .55)], -23.5, vib=None, seed="1"); line(p, [(w[1][1] + .02, 38, .42), (w[1][1] + .44, 45, .75)], -23, vib=(10, 5, .3), seed="2", port=.3)
line(p, [(y0 - .98, 38, .47), (y0 - .51, 45, .47), (y0 - .04, 48, .5), (y0 + .46, 47, .72), (y0 + 1.18, 45, .62)], -22, vib=(13, 5, .25), seed="3", port=.35, accents=[0, 0, .5, 1.5, 1])
# he is Dad again: the lullaby, shortened to its first bars and its last run (2 Jan 2027). The violins leave when her hand turns grey; at the end the last note does not come.
def whole(p1, p2, t0, beat, vio=99, lev=-20, last=True, thin=0., harmony=99, tune=TUNE, chord=CHORD, phr=None):
    ns = beats(tune, t0, beat); phr = phr or [0, .5, 1.2, 1.4, .3, -.3, .4, .2, -1.2, 0, .8, 1.8, 1.4, .4, .1, -.3, -.8, -.5]; body = ns if last else ns[:-1]; k0 = next((k for k, n in enumerate(ns) if n[0] >= vio - .01), 99)
    line(p1, [n for n in body if n[0] < vio - .01], lev, vib=(13, 5.1, .22), port=.35, accents=phr, last="ring" if k0 == 99 and last else "slur")
    if k0 < 99: line(p2, [n for n in body if n[0] >= vio - .01], lev + thin, vib=(10, 4.9, .3), port=.3, accents=phr[k0:], last="slur", seed="thin", dark=[(60, 0), (180, 0), (400, 2.5), (1500, 3), (4000, 1), (9000, -4)])
    for k, (t, m, d) in enumerate(body):
        if t >= vio - .01: break
        lastv = k + 1 == len(body) or ns[k+1][0] >= vio - .01
        for v, (o, dt, pn, lv) in enumerate(((24, .0, -.35, -5.5), (24, .021, .35, -7.5))): p1.add(eq(note(near(m + o, "vns-sus-"), m + o + (.03 if v else -.02), d, lev + lv + phr[k], start=0 if k == 0 else .07, fin=.09, rel="ring" if lastv else "slur", seed=f"v{v}{k}", tail=.35), [(150, -4), (600, 0), (2000, -2), (5000, -8), (10000, -16)]), t + dt, pn)
    for b, ch in enumerate(chord):
        t = t0 + 3 * b * beat
        if t >= min(vio, harmony) - .2 or (b == 7 and not last): break
        for v, m in enumerate(ch): p1.add(eq(note(near(m, "vas-sus-"), m, 3 * beat, lev - 9.5, fin=.22, rel=.2, seed=f"h{b}{v}"), [(100, 0), (900, 0), (2500, -7), (6000, -16)]), t, .5 * (v * 2 - 1))
    return ns
W0 = C["hug"] - .2; SD = C["smileDies"][0]; beat = (SD - W0) / 9; bar2 = W0 + 3 * beat; SHORT = TUNE[:5] + TUNE[14:17] + [(38, 3)]
a = Piece("tune-whole", wet=.28); b = Piece("tune-thin", wet=.22, stop=SD + .06, fade=.08); whole(a, b, W0, beat, vio=bar2, thin=1.5, last=False, tune=SHORT, chord=CHORD[:2], phr=[0, .5, 1.2, 1.4, .3, 0, -.5, -1, 0])
# her hand on his shoulder: under the tune the monster's octave swells up, with a semitone that doesn't belong there, and goes before the knife
t0, t1 = C["turns"]; d = t1 - t0 + .55; p = Piece("hand", wet=.3, ir=IRFAR)
for nm, m, lv, pn in (("cb-sus-E1", 26, -18, 0), ("vcs-trem-E2", 39, -27, -.4), ("vas-trem-D4", 63, -30, .4), ("vns-trem-G5", 80, -35, -.2)): p.add(eq(note(nm, m, d, lv, fin=.5, rel=.35, slide=(-.8, 1.2), env=[(0, -14), (.75 * d, 0), (d, 0)], seed="hand"), [(40, 0), (500, 0), (1500, 3), (6000, 0)]), t0, pn)
# her bowl: THE NOTE, small. It is the note the tune left out
note1("note-1c", C["growlJosie"], -23, d=1.95, scratch=.3)

# ================= write + check
def cut(y, t0):      # the asked silences are silent, whatever still rings
    t = np.arange(y.shape[1]) / SR + t0
    for a, b in SIL: y = y * np.clip(np.maximum((a - t) / .03, (t - b) / .004), 0, 1)
    return y
# how loud each piece is: its loudest 0.4 s in dB RMS (voices sit near -18). tune-thin follows tune-whole, so the tune has no step where the violins leave
LOUD = {"note-1a": -20.5, "note-1b": -18.5, "tune-hum": -21.5, "knock-hum": -18, "light-dies": -20, "note-2": -13.5, "crawl": -22, "tune-false": -18.5, "tune-wrong": -19, "breath-cluster": -16.5, "walk": -16.5, "ghost-tune": -23, "five": -18, "blink": -14.5,
        "bass-words": -19, "stab": -11.5, "climb": -12, "ghost-tune-2": -20.5, "note-3": -8, "one-cello": -22, "tune-try": -19, "tune-whole": -16, "tune-thin": "tune-whole", "hand": -20, "note-1c": -21}
def loud(y): k = int(.4 * SR); return 10 * np.log10(np.convolve((y ** 2).mean(0), np.ones(k) / k, "valid").max())
def wav(path, y): subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_f32le", path], input=y.T.astype(np.float32).tobytes(), check=True)
if __name__ == "__main__":
    meta = []; G = {}; full = np.zeros((2, int(END * SR)))
    for f in os.listdir(OUT): os.remove(OUT + f)
    for p in Piece.all:
        p.done(); p.y = cut(p.y, p.t0); L = LOUD[p.name]; G[p.name] = G[L] if isinstance(L, str) else L - loud(p.y); p.y *= db(G[p.name]); wav(OUT + p.name + ".wav", p.y); a = int(p.t0 * SR); n = min(p.y.shape[1], full.shape[1] - a); full[:, a:a+n] += p.y[:, :n]; meta.append(dict(id=p.name, t0=round(p.t0, 4), end=round(p.t0 + p.y.shape[1] / SR, 3)))
        print(f"{p.name:16s} {p.t0:7.2f} - {p.t0 + p.y.shape[1]/SR:7.2f}  loudest 0.4 s {loud(p.y):6.1f} dB (gain {G[p.name]:+.1f})  peak {20*np.log10(abs(p.y).max()):5.1f} dB")
    wav(OUT + "../score-dry.wav", full); json.dump(meta, open(OUT + "score.json", "w"), indent=0)
    # the lullaby alone, slower, with its last note
    l = Piece("lullaby", wet=.28); whole(l, None, .3, 60 / 92, lev=-19); l.done(); g = .84 / abs(l.y).max(); wav(OUT + "../lullaby.wav", np.concatenate([np.zeros((2, int(l.t0 * SR))), l.y * g], 1)); print("lullaby %.1f s" % (l.y.shape[1] / SR))
