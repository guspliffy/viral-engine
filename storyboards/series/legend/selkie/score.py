#!/usr/bin/env python3
"""The Selkie's skin: the score, the seals' calls and the sounds, on the film's clock (1x). `selkie-mix.mjs` runs it; alone: python3 score.py
  -> out/legend-selkie/stems/{music,calls,sfx}.wav (stereo, 44.1 kHz), stems/tracks/{drip,hammer,hit}.wav (for the onset check), stems/cues.json
All times come from timing.json (cues, words, shots, drips): run it again after make-timing.py. Same input = same samples (seeded, no clock).
Played note by note on recorded instruments (assets/music/selkie), real seals and foley (assets/sfx/selkie), a few takes of assets/sfx/ai. No synth, no drone, no hum.
THE TUNE (D major, slow 3/4, four falling notes and an answer of four that comes home):   B4 - A4 | F#4 - D4 ||  E4 - A4 | F#4 D4
  It is the seals' call, Mom's lullaby and the last thing we hear. THREE and FOUR at the tub are its notes 3 and 4 (F#, D). At the end she counts it again:
  one = B, two = A, three = F#, and the film is cut where the fourth note, home, would come. The nail shot leaves out the same note.
THE WRONG NOTE: C natural / E flat, low, whenever the empty face is in the picture.
Every music state is its own function (skin1 ... under30); LOUD sets each state's level (voices sit at -18 dB RMS)."""
import json, os, subprocess, sys, zlib
import numpy as np
SR = 44100; HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../.."); LIB = ROOT + "/assets/music/selkie/"; SFX = ROOT + "/assets/sfx/selkie/"; OUT = ROOT + "/out/legend-selkie/stems/"
os.makedirs(OUT + "tracks", exist_ok=True)
T = json.load(open(HERE + "/timing.json")); C = T["cues"]; END = T["end"]; IDX = json.load(open(LIB + "notes.json")); LN = T["lines"]
SH = {str(s["shot"]): s for s in T["shots"]}; t0 = lambda s: SH[str(s)]["t0"]; t1 = lambda s: SH[str(s)]["t1"]; at = lambda k: LN[k]["at"]; ve = lambda k: LN[k]["voEnd"]; wd = lambda k, i: LN[k]["words"][i][1]
B4, A4, FS, D4, E4 = 71, 69, 66, 62, 64
TUNE = [(B4, 2, "grace"), (A4, 1, ""), (FS, 2, "slide"), (D4, 1, ""), (E4, 2, ""), (A4, 1, ""), (FS, 1, "slide"), (D4, 3, "")]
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
        m = m + up; first, end = k == 0 or t - (notes[k-1][0] + notes[k-1][2]) > .06, k == len(notes) - 1 or notes[k+1][0] - (t + d) > .06; nm = near(m, pre); a = IDX[nm]["attack"]; lv = lev + r.uniform(-.5, .5) + (acc[k] if acc else 0); tj = t + (r.uniform(-.012, .012) if k else 0)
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

# ================= THE MUSIC, one function per state
def skin1():
    """0 - end of 3: two cellos and a bass scratch low from sample 0; the fiddle's lowest string slides down with the hide; a breath of silence for the drop"""
    dr = C["drips"][2]; p = Piece("skin-a", wet=.14, stop=dr - .22, fade=.1); d = dr - .2
    for nm, m, lv, pn, rt in (("vc-ff-D2", 38, -17, -.3, 26), ("vc-ff-Eb2", 39, -18, .35, 21)): p.add(press(eq(note(nm, m, d, lv, start=.12, fin=.002, rel=.05, slide=(.7, .9), env=[(0, 2), (.8, 0), (1.5, -4), (2.2, 0), (d, -7)], seed="a"), PONT), .25, d, "sk" + nm, rate=rt, amt=.8, bright=8), 0, pn)
    p.add(eq(note("cb-sus-D2", 38, d, -20, start=.1, fin=.002, rel=.05, slide=(1., 1.), env=[(0, 0), (1., 0), (d, -5)]), [(40, 0), (200, 0), (700, 6), (2500, 8), (6000, 0)]), 0, 0)
    p.add(press(eq(note("fd-ff-Ab3", 58, .95, -21, start=.06, fin=.002, rel="ring", curve=lambda t: -2.6 * np.clip(t / .8, 0, 1) ** 1.3 + .6, tail=.2), PONT), .02, .9, "slip", rate=31), 0, .2)
    e = Piece("skin-eye", wet=.18, stop=C["drop1"] + .02, fade=.08); x = t0(2) + .55                                       # one scratched fiddle note: an eye in the hole
    y = note("fd-ffa-Eb5", 75, .82, -17, fin=.004, slide=(-.9, .1), env=[(0, 3), (.1, 0), (.5, -2), (.82, 0)], tail=.15); e.add(press(eq(y, PONT), .12, .85, "eye", rate=34, amt=.9), x, .15); e.add(press(eq(note("fd-ff-A3", 57, .8, -21, slide=(1., .2), tail=.15), PONT), 0, .8, "eye2", rate=23), x, -.2)
    q = Piece("skin-b", wet=.16, stop=t1(3) - .02, fade=.06); a = dr + .42; d = t1(3) - a
    for nm, m, pn in (("vcs-trem-E2", 38, -.4), ("vcs-trem-E2", 39, .4)): q.add(eq(note(nm, m, d, -22, fin=.35, rel=.05, env=[(0, -10), (d, 0)], seed=str(m)), [(60, 0), (500, 0), (1500, 4), (5000, 4), (9000, -4)]), a, pn)
def home4():
    """the first half of the tune, warm; when the face slips out, a low string joins that does not fit"""
    s = t0(4) + .06; p = Piece("home", wet=.26, stop=t1(4) - .02, fade=.12); b = .44; ns = tune(s, b, 0, 4); ns[3] = (ns[3][0], D4, 1.35, ""); fiddle(p, ns, -20, acc=[0, .3, .8, -1]); harp(p, [(s, 43), (s + b, 50, -2), (s + 2 * b, 59, -4), (s + 3 * b, 38), (s + 4 * b, 57, -3), (s + 5 * b, 54, -3)], -21); pads(p, s, 3 * b, (55, 59), -30); pads(p, s + 3 * b, 1.6, (54, 57), -30)
    w = Piece("home-wrong", wet=.12, stop=t1(4) + .01, fade=.02); a = LN["L04"]["words"][2][2] + .12; d = t1(4) - a
    w.add(press(note("vc-ff-Eb2", 39, d, -20, fin=.3, rel=.02, slide=(-1., .6), env=[(0, -10), (.7, 0), (d, 2)]), d * .5, d, "wrong", rate=19, amt=.7), a, -.15); w.add(eq(note("vcs-trem-D3", 51, d, -27, fin=.5, rel=.02), PONT), a, .3)
def climb7():
    """a high string climbs from the taste on and stops dead when the face hangs behind her neck"""
    a = t0(7) + .7; b = t0(7) + 3.3; L = b - a; p = Piece("climb7", wet=.2, stop=b + .012, fade=.012, ir=IRFAR); up = [(0, -24), (.35 * L, -13), (.75 * L, -4), (L, 3)]
    gliss(p, ["vns-trem-A4", "vns-trem-C5", "vns-trem-E5", "vns-trem-G5", "vns-trem-B5", "vns-trem-D6"], a, L, lambda t: 69 + 17 * (t / L) ** 1.3, -24, up, -.3, seed="a"); gliss(p, ["vns-trem-A4", "vns-trem-C5", "vns-trem-E5", "vns-trem-G5", "vns-trem-B5"], a + .1, L - .1, lambda t: 68 + 14.4 * (t / L) ** 1.4, -26, up, .35, seed="b")
    gliss(p, ["fd-mfa-D5", "fd-mfa-E5", "fd-mfa-Gb5", "fd-mfa-A5", "fd-mfa-B5"], a + .02, L - .02, lambda t: 73.5 + 11 * (t / L) ** 1.5, -21, up, 0, tone=PONT, seed="f"); y = note("cb-sus-E1", 27, 1.15, -19, fin=.5, rel=.012, env=[(0, -14), (1.15, 0)]); p.add(y, b - 1.15)
def lull8():
    """the tune whole, slow, on one fiddle = her closed lips; a few harp notes; under it one low bow, C natural, that swells when the holes pass over Inga"""
    s = t0(8) + .04; b = (t1(8) - .06 - s) / 10; p = Piece("lull", wet=.3, stop=t0("9a") + 1.5, fade=.9); fiddle(p, tune(s, b), -20, dyn="pp", acc=[0, .3, 1, -.5, 0, .8, .6, -1.5], vib=(13, 5.1, .25), tail=.5); B = lambda n: s + n * b
    harp(p, [(B(0), 43), (B(1), 50, -3), (B(2), 59, -5), (B(3), 38, 1), (B(4), 57, -3), (B(5), 54, -5), (B(6), 45), (B(7), 52, -3), (B(8), 61, -5), (B(9), 38, 1), (B(10), 50, -2), (B(11), 57, -4)], -22)
    w = Piece("lull-turn", wet=.14); m = (t0(8) + t1(8)) / 2; w.add(note("cb-sus-C2", 36, 2.5, -22, fin=.6, env=[(0, -16), (1.25, 0), (2.5, -16), (3.4, -24)], slide=(1., 1.2)), m - 1.25); w.add(note("vc-pp-D2", 36.05, 2.3, -25, fin=.6, env=[(0, -14), (1.15, 0), (2.3, -14), (3.2, -24)]), m - 1.15, .2)
def cello10():
    """one low cello; it holds its breath while Mom's shadow goes past; the last step down is the wrong note"""
    s = t0(10) + .12; h = C["pass"]; p = Piece("cello-a", wet=.16, stop=h + .12, fade=.1); line(p, [(s, 45, .62), (s + .62, 41, h - s - .5)], -21); q = Piece("cello-b", wet=.18, stop=t1(10) + .25, fade=.25); a = at("L09") - .05; w = LN["L09"]["words"]
    line(q, [(a, 38, 1.1), (a + 1.1, 41, w[5][1] - a - 1.1), (w[5][1], 40, w[6][1] - w[5][1]), (w[6][1], 39, .75)], -21, seed="b", acc=[0, .5, 1, 1.5])
def crack11():
    """the tune only in pieces; between them nothing but salt. At the crack the bow slips off the string"""
    p = Piece("pieces", wet=.3, stop=t1(11), fade=.05); s = t0(11) + .08; w = LN["L10"]["words"]; fiddle(p, [(s, B4, .55, "grace"), (s + .55, A4, .7, "")], -22, dyn="pp", seed="1", tail=.25); harp(p, [(s, 43), (w[4][1] - .3, 54, -2), (w[7][2] + .05, 50, -2)], -23); fiddle(p, [(w[4][1] - .25, FS, 1.0, "slide")], -23, dyn="pp", seed="2", tail=.2)
    line(p, [(w[8][1] - .25, 38, w[11][1] - w[8][1] + .2)], -25, vc="vc-pp-", last=.05); x = w[11][1] + .02; y = note("fd-ff-Ab3", 57, .5, -20, slide=(1.5, .3), tail=.12); p.add(press(eq(y, PONT), 0, .5, "slipbow", rate=38), x, .15)
def under12():
    """12-13a, under water: the call's tune slowed. three = F#, four = D; three hundred = B, A; the hand on her head = F# that stays too long. Low, soft, no edge"""
    p = Piece("under-a", wet=.3, stop=C["burst"] - .1, fade=.02, ir=IRFAR); w, v = LN["L11"]["words"], LN["L12"]["words"]; e = t1("13a") - .02
    ns = [(w[0][1], FS, w[1][1] - w[0][1]), (w[1][1], D4, v[0][1] - w[1][1]), (v[0][1], B4, v[1][1] - v[0][1]), (v[1][1], A4, C["handOnHead1"] - .25 - v[1][1]), (C["handOnHead1"] - .25, FS, e - C["handOnHead1"] + .25)]
    line(p, [(t, m - 12, d) for t, m, d in ns], -20, vc="vas-sus-", vib=None, last=.03, port=.8); line(p, [(t, m - 24, d) for t, m, d in ns], -21, vc="vc-pp-", last=.03, port=.8, pan=-.2); y = note("cb-sus-C2", 36, e - C["handOnHead1"], -18, fin=.3, rel=.02, env=[(0, -12), (e - C["handOnHead1"], 2)]); p.add(y, C["handOnHead1"], .1)
    p.post = lambda y, a: lpm(y, 0, 999, a, 560)
def answer13():
    """everything bright again; under "You'll learn, my love." the answer half of the tune, warm: harp, two violas. It comes back in 29 without its last note"""
    s = at("L14") - .1; b = .4; p = Piece("answer13", wet=.24, stop=t0("14a") + .25, fade=.35); ns = [(s, E4), (s + b, A4), (s + 2 * b, FS), (s + 3 * b, D4)]; harp(p, [(t, m) for t, m in ns] + [(s, 45, -1), (s + 3 * b, 38, 0), (s + 3 * b + .02, 57, -4)], -20, pan=0); pads(p, s, 3 * b, (52, 57), -29); pads(p, s + 3 * b, .7, (54, 57), -29)
def glass14():
    """low strings creep up behind her and are gone when the seal cries"""
    a = t0("14a") + .02; b = C["cry"] - .02; L = b - a; p = Piece("glass", wet=.22, stop=b + .02, fade=.03)
    gliss(p, ["vcs-trem-E2", "vcs-trem-G2", "vcs-trem-D3"], a, L, lambda t: 38 + 7 * (t / L) ** 1.5, -20, [(0, -14), (L, 2)], -.2, seed="g"); p.add(eq(note("vas-trem-B3", 57.5, L, -27, fin=.5, rel=.03, env=[(0, -14), (L, 1)]), PONT), a, .4); line(p, [(a, 38, .5), (a + .56, 39, .5), (a + 1.12, 41, .42), (a + 1.6, 42, b - a - 1.6)], -21, last=.03, acc=[0, .5, 1, 2])
def last15():
    """the fiddle alone; it breaks off on the third note. Then the last drip, then nothing"""
    s = t0(15) + .06; p = Piece("last15", wet=.24, stop=t0(16) + .16, fade=.03); e = t0(16) + .13; fiddle(p, [(s, B4, .95, "grace"), (s + .95, A4, .62, ""), (s + 1.57, FS, e - s - 1.57, "slide")], -20, dyn="pp", acc=[0, 0, .5], last=.02)
def pull17():
    """all strings from the door on, cut dead on "pulled" """
    a = t0("17a") + .02; b = C["pull"]; l = C["lampOut"]; L = b - a; p = Piece("pull", wet=.2, stop=b + .01, fade=.012); dip = [(0, -5), (.12, 0), (l - a - .06, 0), (l - a + .04, -11), (L - .55, -4), (L, 4)]
    for nm, m, pn, lv in (("vcs-trem-E2", 38, 0, -17), ("vcs-trem-E2", 39, -.4, -18), ("vcs-trem-G2", 44, .4, -19), ("vas-trem-B3", 57, .5, -21), ("vas-trem-B3", 58, -.5, -22)): p.add(eq(note(nm, m, L, lv, fin=.02, rel=.012, env=dip, seed=str(m)), [(60, 0), (500, 0), (1500, 4), (4000, 5), (9000, -3)]), a, pn)
    for ch, x, y, pn in ((["vns-trem-A4", "vns-trem-C5", "vns-trem-E5", "vns-trem-G5", "vns-trem-B5"], 69, 82, -.35), (["vns-trem-A4", "vns-trem-C5", "vns-trem-E5", "vns-trem-G5", "vns-trem-B5", "vns-trem-D6"], 68, 85, .35)): gliss(p, ch, a, L, lambda t, x=x, y=y: x + (y - x) * (t / L) ** 1.4, -21, dip, pn, seed=str(x))
    k = 0; t = a
    while t < l - .1: p.add(note(("vcs-spic-C2", "vcs-spic-E2")[k % 2], (38, 39)[k % 2], .4, -15), t, -.2 + .4 * (k % 2)); p.add(note("cb-spic-E1", 26 + k % 2, .5, -16), t); t += .19; k += 1        # they run
def eyes19():
    """silence until the eyes open: then one low string, very soft"""
    p = Piece("eyes19", wet=.16, stop=t1(19) + .7, fade=.5); a = C["eyesOpen"]; d = t1(19) - a + .5; p.add(note("vc-pp-D2", 38, d, -22, fin=.12, slide=(-1., .3), env=[(0, -6), (.4, 0), (d, -8)]), a)
def break21():
    """wood breaks: every bow at once, 1.7 s; the surf ends it"""
    a = C["door"]; L = t1("21a") - a; p = Piece("break21", wet=.22, stop=a + L + .05, fade=.05); e = [(0, 3), (.15, 0), (.5, -3), (L, 3)]
    for nm, m, pn, lv in (("vcs-trem-E2", 38, 0, -15), ("vcs-trem-E2", 39, -.4, -16), ("vcs-trem-G2", 44, .4, -17), ("vas-trem-B3", 57, -.5, -19), ("vas-trem-D4", 63, .5, -20)): p.add(eq(note(nm, m, L, lv, fin=.004, rel=.04, env=e, seed="b"), PONT if m > 50 else [(60, 0), (1000, 3), (4000, 4)]), a, pn)
    gliss(p, ["vns-trem-A4", "vns-trem-C5", "vns-trem-E5", "vns-trem-G5"], a, L, lambda t: 79 - 9.5 * (t / L) ** 1.2, -20, e, .3, seed="d"); p.add(note("vcs-spic-C2", 38, .5, -12), a); p.add(note("cb-spic-E1", 26, .8, -12), a); p.add(note("cb-sus-E1", 26, L, -16, fin=.01, rel=.04, env=e), a)
def nail22():
    """the fiddle knows only three notes of the tune: home is missing"""
    w = LN["L21"]["words"]; s = w[4][2] + .05; e = t1(22) - .06; b = (e - s) / 5; p = Piece("nail", wet=.22, stop=t1(22) + .02, fade=.05); fiddle(p, [(s, B4, 2 * b, "grace"), (s + 2 * b, A4, b, ""), (s + 3 * b, FS, 2 * b, "slide")], -20, dyn="pp", last=.05, acc=[0, .3, 1]); line(p, [(s, 43, 3 * b), (s + 3 * b, 42, 2 * b)], -26, vc="vc-pp-", last=.05, pan=-.2)
def hit24():
    """her eyes are open, the face is there: every low bow once, short"""
    a = C["wake"] + .15; p = Piece("hit24", wet=.16, stop=a + .85, fade=.3); e = [(0, 3), (.1, 0), (.42, -8), (.8, -24)]
    for nm, m, lv, pn in (("vcs-spic-C2", 38, -9, -.2), ("cb-spic-E1", 26, -9, .1), ("cb-spic-E1", 27, -11, 0), ("vcs-spic-E2", 39, -11, .3)): p.add(note(nm, m, .7, lv, fin=.001), a, pn)
    for nm, m, pn in (("vc-ff-D2", 38, -.35), ("vc-ff-Eb2", 39, .35), ("vcs-sus-E2", 38, 0), ("cb-sus-E1", 26, .1)): p.add(press(eq(note(nm, m, .46, -12, start=.04, fin=.002, env=e, tail=.12), [(50, 0), (300, 0), (1200, 4), (3500, 5), (8000, 0)]), .02, .5, "h" + nm + str(m), rate=29, amt=.6), a, pn)
WB = {}
def whole25():
    """the whole tune, warmer than ever: fiddle in two octaves, strings, harp. It comes home, then it holds its breath for the drop beside Dad's ear"""
    s = C["jawOpen"] + .14; hush = C["drips"][-1] - .1; b = (hush - .75 - s) / 10; WB.update(s=s, b=b); p = Piece("whole", wet=.3, stop=hush, fade=.28); acc = [0, .6, 1.6, .4, .4, 1.6, 1.4, 0]; B = lambda n: s + n * b
    ns = tune(s, b); ns[7] = (ns[7][0], D4, hush - ns[7][0], ""); fiddle(p, ns, -18, acc=acc, vib=(15, 5.3, .2)); fiddle(p, ns, -23, up=12, acc=acc, seed="up", pan=-.15, vib=(14, 5.5, .2))
    for k, (t, m, d, o) in enumerate(ns): p.add(eq(note(near(m, "vns-sus-"), m, d, -26 + acc[k], start=0 if k == 0 else .06, fin=.1, rel="slur" if k < 7 else .3, seed=f"v{k}"), [(150, -3), (700, 0), (3000, -3), (9000, -14)]), t + .015, .4)
    for n, d, ch, bs in ((0, 3, (55, 59, 62), 43), (3, 3, (57, 62, 66), 38), (6, 3, (55, 57, 61), 45), (9, 3, (54, 57, 62), 38)):
        t = B(n); dd = d * b if n < 9 else hush - t; pads(p, t, dd, ch, -27, fin=.12, seed=str(n)); p.add(note(near(bs, "vcs-sus-"), bs, dd, -24, fin=.06, rel=.2, seed=str(n)), t, -.2); p.add(note(near(bs - 12, "cb-sus-"), max(26, bs - 12), dd, -27, fin=.05, rel=.2, seed=str(n)), t, .1)
        for k, m in enumerate((bs, ch[0], ch[1], ch[2], ch[1] + 12, ch[2] + 12 if n == 9 else ch[2])):
            if t + k * b / 2 < hush - .2: harp(p, [(t + k * b / 2, m, -.6 * k)], -21)
def ring27():
    """the calls sing in harmony; the strings only hold the chord under them; the fiddle joins with the answer"""
    a = t0(27) - .12; e = t1(27) + .2; p = Piece("ring", wet=.32, stop=e + .1, fade=.2); pads(p, a, e - a, (50, 54, 57, 62), -28, fin=.5, rel=.2); p.add(note("vcs-sus-E2", 38, e - a, -27, fin=.4, rel=.2), a, 0); harp(p, [(t0(27), 38), (t0(27) + .1, 45, -1), (t0(27) + .2, 54, -2), (t0(27) + 1.5, 57, -2)], -22)
def deep28():
    """the tune loses its low notes one by one; in 29 only the fiddle is left, on F#, waiting for the D that would be home; at waterOver it goes under"""
    a = t0(28) + .05; w = LN["L26"]["words"]; o = C["waterOver"]; x = [w[0][2] - .05, w[1][1], w[2][2] + .02, t0(29) + .1]; p = Piece("deep", wet=.26)
    p.add(note("cb-sus-D2", 38, x[0] - a, -23, fin=.2, tail=.15), a, .1); p.add(note("vc-mf-A2", 45, x[1] - a, -24, fin=.2, tail=.15), a, -.2); pads(p, a, x[2] - a, (52, 55), -27, rel=.15); pads(p, a, x[3] - a, (61,), -26, sec="vns-sus-", rel=.2, seed="t")
    f = Piece("deep-fiddle", wet=.24, stop=o + .75, fade=.6); fiddle(f, [(a, E4, 2 * .5, ""), (a + 1., A4, x[2] - a - 1.02, ""), (x[2], FS, o + .8 - x[2], "slide")], -20, dyn="pp", acc=[0, 1, .5], last=.05, vib=(8, 4.9, .5)); f.post = lambda y, q: lpm(y, o, 999, q, 480)
    h = Piece("answer29", wet=.22, stop=C["breath"] + .3, fade=.25); s = at("L27") - .1; harp(h, [(s, E4), (s + .42, A4), (s + .84, FS), (s, 45, -2)], -23, pan=0)            # "You'll learn, my love." again: the last note is not there
def under30():
    """a pulse far under the count: one plucked low string"""
    a = C["waterOver"] + .5; w = LN["L28"]["words"]; p = Piece("pulse", wet=.2, stop=END, fade=.004); ts = [a, w[0][1] - .12, w[1][1] - .12, w[2][1] - .12]; ts += [(ts[2] + ts[3]) / 2, (ts[1] + ts[2]) / 2]
    for t in sorted(ts): p.add(note("cb-pizz-E1", 26, 1.2, -15), t); p.add(note("vcs-pizz-C2", 38, .9, -20), t)
    p.post = lambda y, q: lpm(y, 0, 999, q, 420)

# ================= THE SEALS: real grey seals, their pitch laid on the tune
_s = {}
def smpS(n):
    if n not in _s: _s[n] = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", SFX + n + ".flac", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
    return _s[n]
def track(x, lo=250, hi=720):
    """pitch of a call every 10 ms (normalised autocorrelation), gaps filled from their neighbours"""
    W, h = 1200, 441; n = max(1, (len(x) - 2 * W) // h); f = np.full(n, np.nan); a, b = int(SR / hi), int(SR / lo); k = np.arange(W); top = np.sqrt((x ** 2).mean())
    for i in range(n):
        y = x[i*h:i*h+2*W]; y = y - y.mean(); s = np.fft.irfft(np.conj(np.fft.rfft(y[:W], 4096)) * np.fft.rfft(y, 4096))[:W]; c = np.r_[0, np.cumsum(y * y)]; r = (s / np.sqrt(c[W] * (c[W + k] - c[k]) + 1e-12))[a:b]; q = np.where((r[1:-1] > r[:-2]) & (r[1:-1] >= r[2:]) & (r[1:-1] > .9 * r.max()))[0]
        if len(q) and r[q[0]+1] > .7 and np.sqrt((y ** 2).mean()) > .12 * top: f[i] = SR / (a + q[0] + 1)
    g = np.where(~np.isnan(f))[0]; f = np.interp(np.arange(n), g, f[g]); f = np.array([np.median(f[max(0, i-3):i+4]) for i in range(n)]); return lambda t: np.interp(t - W / SR, np.arange(n) * h / SR, f)
def sing(src, notes, own=.3, scoop=-1.6, glide=.13, shift=0.):
    """one real call sung on notes = [(midi, dur)]: pitch-synchronous overlap-add. own = how much of the animal's own wavering stays; the call is stretched to the length of the notes"""
    x = smpS(src); f = track(x); D = sum(d for _, d in notes); q = np.arange(0, len(x) / SR, .01); med = np.median(f(q)); e = np.convolve(x ** 2, np.ones(882) / 882, "same"); on = np.where(e > .03 * e.max())[0]; a, b = on[0] / SR, on[-1] / SR
    ep = [int(a * SR)]
    while ep[-1] < b * SR:                                      # pitch marks on the wave's own peaks
        per = SR / f(ep[-1] / SR); c = int(ep[-1] + per); w = int(per * .18); lo, hi = max(0, c - w), min(len(x), c + w + 1)
        if hi - lo < 3: break
        ep.append(lo + int(np.argmax(x[lo:hi])))
    ep = np.array(ep); et = np.cumsum([0] + [d for _, d in notes]); ms = [m for m, _ in notes]
    def tgt(t):
        k = min(len(ms) - 1, int(np.searchsorted(et, t, "right") - 1)); m = ms[k]
        if k and t - et[k] < glide: m = ms[k-1] + (m - ms[k-1]) * (.5 - .5 * np.cos(np.pi * (t - et[k]) / glide))
        return m + (scoop * np.exp(-t / .07) if k == 0 else 0)
    o = np.zeros(int((D + .1) * SR)); wn = np.zeros(len(o)); t = 0.
    while t < D:
        st = a + (b - a) * t / D; i = int(np.argmin(abs(ep - st * SR))); fs = float(f(ep[i] / SR)); m = tgt(t) + own * 12 * np.log2(fs / med) * (.4 if len(ms) == 1 else .6) + shift; ft = 440 * 2 ** ((m - 69) / 12); h = int(min(SR / fs, SR / ft * 1.25) * 1.); lo = ep[i] - h; hi = ep[i] + h; c = int(t * SR)
        if lo >= 0 and hi < len(x) and c - h >= 0 and c + h < len(o): w = .5 + .5 * np.cos(np.pi * np.arange(-h, h) / h); o[c-h:c+h] += x[lo:hi] * w; wn[c-h:c+h] += w
        t += 1 / ft
    o /= np.maximum(wn, .35); w = int(.09 * SR); v = np.sqrt(np.convolve(o ** 2, np.hanning(w) / np.hanning(w).sum(), "same")); o *= (np.maximum(v, .12 * v.max()) / v.max()) ** -.6      # the gusts of the open beach in it are evened out by 60 %
    g = np.interp(np.arange(len(o)) / SR, [0, .05, D - .12, D], [0, 1, 1, 0]); return o * g
CALL = lambda b: [(B4, 2 * b), (A4, b), (FS, 2 * b), (D4, 1.6 * b)]
OUTSIDE = [(80, -20), (250, 0), (900, 0), (1800, -5), (4000, -16), (9000, -30)]      # over the water, through a stone wall and one pane
def norm(y): k = int(.06 * SR); return y / np.sqrt(np.convolve(y ** 2, np.ones(k) / k, "same").max())
def put(p, y, t, d, pan=0., tone=OUTSIDE): p.add((eq(norm(y), tone) if tone else norm(y)) * db(d), t, pan)
def callsAll():
    U = lambda b, u: [(m + u, d) for m, d in CALL(b)]
    # 9 the call outside, from both sides; it stops dead when the heads turn
    s = t0("9a"); h = C["headsTurn"]; p = Piece("call9", wet=.34, ir=IRFAR, stop=h + .008, fade=.008); put(p, sing("seal-burray-1", CALL(.36)), s + .3, -19, -.7); put(p, sing("seal-burray-4", U(.36, -5)), s + 1.02, -24, .75); put(p, sing("seal-burray-5", CALL(.34)), h - 1.42, -17, .6); put(p, sing("seal-far-1", U(.34, -5)), h - 1.2, -23, -.8); put(p, sing("seal-pup-1", U(.36, 0)), s + .35, -29, -.5)
    # 12-13a under water, very slow, one note a call
    p = Piece("call12", wet=.4, ir=IRFAR, stop=C["burst"] - .1, fade=.02); w, v = LN["L11"]["words"], LN["L12"]["words"]
    for i, (t, m, src) in enumerate(((w[0][1], FS, 2), (w[1][1], D4, 1), (v[0][1], B4, 4), (C["handOnHead1"] - .3, FS, 5))): put(p, sing(f"seal-burray-{src}", [(m, 1.15)]), t + .05, -22, -.5 + .33 * i, None)
    p.post = lambda y, a: lpm(y, 0, 999, a, 560)
    # 14 behind the glass, far; then the near one cries like a woman; then the same voice out of Mom's mouth: dry, no room, far too loud
    p = Piece("call14", wet=.3, ir=IRFAR, stop=C["cry"] + .02, fade=.03); put(p, sing("seal-burray-2", CALL(.3)), t0("14a") + .12, -23, .5); put(p, sing("seal-burray-3", U(.28, -5)), t0("14a") + .6, -26, -.5)
    y = Piece("cry14", wet=.22, stop=C["answer"] + .02, fade=.03); put(y, sing("seal-pup-1", [(B4, .34)], own=.6), C["cry"], -13, .45, [(100, -10), (300, 0), (3000, 0), (6000, -8)]); put(y, sing("seal-burray-1", [(B4, .34)]), C["cry"], -17, .45, None)
    m = Piece("mouth14", wet=0.); b = (t1("14b") - C["answer"] - .06) / 6.6; NEAR = [(80, -8), (250, 1), (700, 2), (1400, 4), (3000, 5), (6000, 2)]; put(m, sing("seal-pup-1", CALL(b), own=.35), C["answer"], -7, 0, NEAR); put(m, sing("seal-burray-1", CALL(b), own=.35), C["answer"], -11, 0, NEAR)
    # 25-26 under the happy tune, very low
    s, b = WB["s"], WB["b"]; p = Piece("call25", wet=.4, ir=IRFAR, stop=C["drips"][-1] - .1, fade=.2)
    for k, (t, m, d, o) in enumerate(tune(s, b)):
        if k in (0, 2, 4, 5, 7): put(p, sing(f"seal-burray-{(1, 4, 5, 2, 4)[(0, 2, 4, 5, 7).index(k)]}", [(m - 5 if k != 2 else m - 4, min(1.3, d))], shift=0), t + .1, -27, (-.7, .7, -.4, .5, 0)[(0, 2, 4, 5, 7).index(k)])
    # 27 from all sides, gentle, in harmony with the tune
    s = t0(27) - .05; b = (t1(27) - s) / 6.4; p = Piece("call27", wet=.36, ir=IRFAR)
    for k, (src, ms, pn, d, dt) in enumerate((("seal-burray-1", (71, 69, 66, 62), -.1, -19, 0), ("seal-burray-4", (67, 66, 62, 57), -.85, -22, .06), ("seal-burray-5", (74, 73, 69, 66), .85, -23, .1), ("seal-far-2", (67, 66, 62, 57), .5, -25, .2), ("seal-pup-1", (74, 73, 69, 66), -.5, -30, .14))): put(p, sing(src, list(zip(ms, (2 * b, b, 2 * b, 1.7 * b)))), s + dt, d, pn)
    p = Piece("call28", wet=.4, ir=IRFAR, stop=C["waterOver"], fade=.05); put(p, sing("seal-burray-3", [(FS, 1.)]), ve("L26") + .1, -27, -.8); put(p, sing("seal-burray-2", [(D4, 1.)]), C["breath"] - .3, -27, .8)
    # 30 everywhere, slow: one note for every number. The fourth never comes
    p = Piece("call30", wet=.45, ir=IRFAR, stop=END, fade=.004); w = LN["L28"]["words"]; q = C["waterOver"]; put(p, sing("seal-burray-4", [(D4 - 5, 1.3)]), q + .05, -22, .4, None)
    for i, (t, m) in enumerate(((w[0][1], B4), (w[1][1], A4), (w[2][1], FS))):
        for k, (src, u, pn, d) in enumerate((("1", 0, 0, -16), ("4", (-4, -3, -4)[i], -.8, -20), ("5", (-7, -7, -9)[i], .8, -20), ("2", -12 if i == 1 else 0, .4, -23))): put(p, sing("seal-burray-" + src, [(m + u, 1.25)]), t + .03 + .05 * k, d, pn, None)
    p.post = lambda y, a: lpm(y, 0, 999, a, 640)

# ================= THE SOUNDS: dry and close. db = the loudest 60 ms (voices sit at -18 RMS)
MAN = {s["id"]: s for s in json.loads(open(ROOT + "/assets/sfx/ai/manifest.json").read().replace("NaN", "null"))["sounds"]}
FXB = {k: np.zeros((2, int((END + 3) * SR))) for k in ("dry", "room", "drip", "hammer", "under")}; ROWS = []; _l = {}
def libs(n, k):
    if (n, k) not in _l: _l[n, k] = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", ROOT + "/assets/sfx/ai/" + MAN[n]["files"][k], "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
    return _l[n, k]
def fx(what, n, t, d, bus="room", k=None, skip=0., len_=9., sp=1., pan=0., lp=None, hp=None, fi=.002, fo=.05, hit=False, env=None):
    """n = a file of assets/sfx/selkie, or (k = take) of assets/sfx/ai; sp < 1 = bigger and lower; hit = its first sharp edge lands on t"""
    x = smpS(n) if k is None else libs(n, k); x = x[int(skip * SR):]; x = x[:int(len_ * sp * SR)]
    if sp != 1.: x = np.interp(np.arange(0, len(x) - 1, sp), np.arange(len(x)), x)
    x = x.copy(); pts = [(20, -40 if hp else 0), ((hp or 40), -3 if hp else 0), ((hp or 40) * 1.6, 0)] + ([(max(lp * .7, (hp or 40) * 1.7), 0), (lp, -4), (lp * 2, -24), (20000, -60)] if lp else [(20000, 0)]); x = eq(x, pts) if lp or hp else x
    a, b = max(2, int(fi * SR)), max(2, int(fo * SR)); x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.linspace(1, 0, b); x = norm(np.r_[np.zeros(1500), x, np.zeros(1500)])[1500:-1500] * db(d)
    if env: x *= db(np.interp(np.arange(len(x)) / SR, [p for p, _ in env], [v for _, v in env]))
    if hit: h = 44; e = np.sqrt((x[:len(x)//h*h].reshape(-1, h) ** 2).mean(1)); t = t - int(np.argmax(e > .3 * e.max())) * h / SR
    i = int(round(t * SR)); j = max(0, -i); x = x[j:]; i = max(0, i); x = x[:max(0, FXB[bus].shape[1] - i)]; th = (pan + 1) * np.pi / 4; FXB[bus][0, i:i+len(x)] += 1.414 * np.cos(th) * x; FXB[bus][1, i:i+len(x)] += 1.414 * np.sin(th) * x; ROWS.append((round(t, 3), what, n, d))
def bed(what, n, a, b, d, k=None, bus="dry", lp=None, hp=60, fi=.3, fo=.3, env=None, skip=0.):
    """a small real ambience, looped with 0.5 s crossfades; d = its RMS"""
    x = (smpS(n) if k is None else libs(n, k))[int(skip * SR):]; X = int(.5 * SR); w = np.sqrt(np.linspace(0, 1, X)); lp_ = x[:-X].copy(); lp_[:X] = lp_[:X] * w + x[-X:] * w[::-1]; n_ = int((b - a) * SR); y = np.resize(lp_, n_); y = eq(y, [(20, -40), (hp, -3), (hp * 1.6, 0)] + ([(lp * .7, 0), (lp, -4), (lp * 2, -24), (20000, -60)] if lp else [(20000, 0)])); y *= db(d) / np.sqrt((y ** 2).mean())
    t = np.arange(n_) / SR; y *= np.clip(t / fi, 0, 1) * np.clip(((b - a) - t) / fo, 0, 1)
    if env: y *= db(np.interp(t + a, [p for p, _ in env], [v for _, v in env]))
    i = int(a * SR); z = np.roll(y, 911); FXB[bus][0, i:i+n_] += y[:FXB[bus].shape[1]-i]; FXB[bus][1, i:i+n_] += .7 * z[:FXB[bus].shape[1]-i] + .3 * y[:FXB[bus].shape[1]-i]; ROWS.append((round(a, 3), what + f" (bed to {b:.1f})", n, d))
def sounds():
    D = C["drips"]; S = t0
    # ---- THE DRIP = the clock. Three real drops, dry and close; the last one (16), the first one of the nine nights (23) and the one beside Dad's ear (26) are the loudest
    big = {D[2]: -16, D[5]: -15, D[6]: -15, D[-1]: -12.5}; last = max(d for d in D if d < C["stand"]); big[last] = -14; back = min(d for d in D if d > last); big[back] = -15; soft = {D[0]: -14, D[1]: -17, D[8]: -16, D[9]: -18, D[10]: -16, D[-2]: -15}      # the ones that have music under them
    kind = ["drop-a", "drop-c", "drop-b"]
    for i, d in enumerate(D): v = big.get(d, soft.get(d, -20)); fx("drip", kind[i % 3] if d not in big else "drop-a", d, v, "drip", hit=True, sp=(.92, 1, 1.05, .97)[i % 4] if d not in big else .88, pan=(.1, -.1, 0)[i % 3]); fx("drip, its body", "drop-d", d, v - 6, "drip", hit=True, sp=.8, lp=1400)
    # ---- 1-3 the hide comes out of the roof
    fx("wet hide slides out of the gap", "hide-peel-2", 0., -17, len_=.95, sp=.8, skip=.12, fi=.004, pan=.1); fx("the hide, thick", "tk-wet-slide", 0., -20, k=2, skip=1.2, len_=.85, sp=.7, lp=3500, fi=.004); fx("the hide stops, heavy", "hide-slap-1", .74, -18, hit=True, sp=.7); fx("wet leather creaks", "leather-1", .82, -23, sp=.75, pan=.15); fx("the thatch gives", "straw-2", .02, -30, len_=.8, pan=.2)
    fx("the face sways: leather", "leather-2", S(2) + .12, -27, sp=.7); fx("a wet slide behind the hole", "hide-peel-3", S(2) + .5, -29, len_=.7, sp=.85, lp=4000)
    fx("the latch", "latch", S(3) + .9, -20, hit=True, lp=6000, pan=.55); fx("the door", "ax-bolt", S(3) + 1.0, -30, k=0, skip=.5, len_=.6, pan=.55, lp=3500); fx("the hide goes back up", "tk-wet-slide", S(3) + 1.5, -22, k=2, skip=.7, len_=.8, sp=.8, lp=5000); fx("straw", "straw-1", S(3) + 1.55, -31, len_=.75)
    # ---- 4-8
    bed("hearth, embers", "bs-fire", S(4), S("9a"), -49, k=0, skip=1, fo=.1)
    fx("she kneels: the bed", "bed-creak", S(4) + .02, -27, len_=.9); fx("her hand in the hair", "hide-peel-1", S(4) + 1.55, -38, skip=.4, len_=.9, hp=1500, fi=.2, fo=.3); f = LN["L04"]["words"][2][2] + .1; fx("the face slips out again", "hide-peel-3", f, -20, len_=.95, sp=.72, skip=.02); fx("it stops with a swing", "hide-slap-2", f + .9, -23, hit=True, sp=.65); fx("wet leather", "leather-3", f + 1.0, -29, len_=.7, sp=.8)
    fx("she tastes it", "drop-e", S(7) + .55, -31, sp=1.5); fx("the quilt as she bends", "straw-1", S(7) + 2.0, -37, skip=.8, len_=.9, lp=2500, fi=.2, fo=.3); fx("the face sinks behind her hair", "tk-wet-slide", S(7) + 2.2, -23, k=2, skip=1.0, len_=1.05, sp=.62, lp=3500, fi=.15, fo=.06); fx("it hangs: one creak", "leather-2", S(7) + 3.36, -25, sp=.62, len_=.36, fo=.12)
    fx("the bed takes her", "bed-creak-2", S(8) + .1, -31); [fx("the hide turns on its fold", "leather-3", S(8) + d, -31, skip=.2 * i, len_=.8, sp=.7, fi=.1, fo=.2, pan=-.3 + .3 * i) for i, d in enumerate((.9, 2.2, 3.4))]
    # ---- 9-11
    bed("the bay behind the pane", "sea-night", S(8) + 3.9, t1("9b") + .1, -37, lp=1500, fi=.8, fo=.1, env=[(C["headsTurn"], 0), (C["headsTurn"] + .03, -14)]); bed("hearth", "bs-fire", S("9a"), t0("12a"), -42, k=0, fo=.05); fx("water runs off the heads", "tub-move-2", C["headsTurn"] + .02, -27, len_=.5, lp=2500, hit=True)
    fx("his thumb on her cheek", "hide-peel-1", S(10) + .1, -37, skip=1., len_=.5, hp=1200, fi=.08, fo=.15); q = C["pass"]; [fx("Mom's bare foot on the flags", f"foot-{i + 1}", q + .06 + i * .36, -20 - (i == 3) * 3, hit=True, pan=.5 - .33 * i, lp=3000, sp=.85) for i in range(4)]
    w = LN["L10"]["words"]; fx("a dry hand on a cheek", "salt-2", S(11) + .35, -33, len_=.5, sp=.7, lp=5000, fi=.1, fo=.15); fx("again", "salt-2", S(11) + 1.3, -33, len_=.5, sp=.65, lp=5000, fi=.1, fo=.15); fx("salt runs out of her wrist", "salt-1", w[7][2] - .1, -25, len_=2.2, fi=.25, fo=.6); fx("one crack like dry clay", "clay-crack-1", w[11][1], -15, hit=True, sp=.6); fx("the crack, deep", "clay-crack-3", w[11][1] + .012, -19, hit=True, sp=.38, lp=3500); fx("grains after it", "salt-2", w[11][1] + .1, -27, len_=.45)
    # ---- 12-13 water over the ears; then everything bright again
    a, b = S("12a"), t0("13b"); bed("under water", "under-water", a, b, -30, bus="under", lp=700, fi=.02, fo=.01); bed("tub water, slow", "tub-move-1", a, b, -34, bus="under", fi=.05, fo=.01, env=[(a, 0), (t0("13a"), 0), (t0("13a") + .1, 5)])
    v = LN["L11"]["words"]; fx("finger on the rim: three", "tap-1", v[0][1] + .02, -17, hit=True); fx("finger on the rim: four", "tap-2", v[1][1] + .02, -17, hit=True); fx("she goes under beside her", "tub-dump", t0("13a"), -22, "under", len_=.9, hit=True)
    g = C["gasp"]; fx("she bursts up", "tub-splash-1", b, -14, hit=True); fx("water pours off her", "tub-splash-2", b + .12, -19, len_=1.4, fo=.6); fx("the gasp, very close", "gasp", g, -13, "dry", sp=1.18, len_=.36, fo=.08, hit=True); fx("Mom's head comes up", "tub-move-1", C["tilt"] - .35, -24, len_=1.2, fo=.4); fx("drops from her hand", "tub-move-2", ve("L14") - .25, -28, len_=.5); bed("tub water", "tub-move-1", b, S("14a"), -38, fi=.05); bed("hearth", "bs-fire", b, t0(16), -42, k=0, skip=3, fi=.05, fo=.3)
    # ---- 14-16
    fx("wet noses on the glass", "hide-slap-3", S("14a") + .5, -27, hit=True, lp=2500, pan=.4, sp=.8); fx("another", "hide-slap-2", S("14a") + 1.35, -28, hit=True, lp=2500, pan=-.4, sp=.8); fx("fog of breath", "beast-breath-2", S("14a") + .85, -31, lp=1800, sp=.8, pan=.3); fx("the water, once", "tub-move-1", S(15) + 1.2, -33, len_=.8, sp=.8, fi=.1, fo=.3)
    # ---- 17-18
    fx("the door flies open", "kr-door-burst", S("17a") + .06, -12, k=1, len_=.8, hit=True, pan=.35, fo=.3); fx("straw round her arms", "straw-2", S("17a") + .02, -23, len_=1.0); fx("he falls over the bench", "bench-falls", S("17a") + 1.0, -11, hit=True, pan=.2, fo=.5); fx("he goes down", "body-falls", S("17a") + 1.2, -15, hit=True, pan=.1); fx("the lamp glass", "sd-glass", C["lampOut"], -15, k=0, len_=1.0, hit=True, pan=.3, fo=.5); fx("the bed under her feet", "bed-creak", S("17b") + .2, -26, len_=.8)
    p = C["pull"] + .05; fx("the roof lets go", "tk-thatch-tear", p, -16, k=1, skip=.12, len_=.7, fo=.3); fx("the hide pours over her", "tub-dump", p + .1, -13, sp=.72, len_=1.2, hit=True, fo=.4); fx("wet weight", "splat", p + .2, -13, hit=True, sp=.6); fx("wet weight, again", "hide-slap-1", p + .42, -14, hit=True, sp=.55); fx("it slides and slides", "tk-wet-slide", p + .15, -17, k=2, skip=1., len_=1.0, sp=.6, lp=5000); fx("ONE BREATH of something big", "beast-breath-1", p + .52, -12, "dry", sp=.62, fi=.12, fo=.2); fx("the breath, its chest", "kr-breath-wet", p + .5, -15, "dry", k=2, skip=.1, len_=.95, sp=.85, lp=900, fi=.15, fo=.25)
    s = S("18b"); [(fx("she drags it", "hide-peel-1", s + .08 + i * .47, -18, skip=.2 + .8 * i, len_=.36, sp=.7, fo=.1), fx("on the flags", "jg-tatami", s + .08 + i * .47, -22, k=0, skip=.5 + i, len_=.34, sp=.7, lp=3000, fo=.1), fx("the rim", "tub-scrape", s + .1 + i * .47, -21, len_=.3, sp=.75, fo=.1)) for i in range(3)]; fx("it goes in by itself", "tub-dump", s + 1.36, -15, sp=.85, len_=.42, hit=True, fo=.1); fx("water over the rim", "tub-splash-1", s + 1.3, -20, len_=.5, fo=.12)
    # ---- 19-21
    s = S(19); fx("the wet face lies down on hers", "hide-peel-2", s + .02, -24, sp=.6, len_=.72, lp=3500, fi=.08, fo=.2); e = C["eyesOpen"]; fx("two lids", "drop-e", e, -24, hit=True, sp=.75); fx("the skin goes tight", "leather-3", e + .12, -25, sp=.62, len_=.5)
    s = S(20); fx("she lifts out of the tub", "tub-move-1", s + .02, -23, len_=1.2, fo=.5); fx("breath", "beast-breath-2", s + .12, -23, "dry", sp=.62, lp=3000, fi=.1, fo=.2); n = C["sniff"]; [fx("it sniffs at her", x, n + d, l, "dry", sp=z, hit=False) for x, d, l, z in (("sniff-1", .05, -17, .78), ("sniff-3", .5, -18, .72), ("sniff-2", .92, -18, .78))]; fx("it breathes out over her", "beast-snort", n + 1.18, -16, "dry", sp=.66, len_=.78, fi=.05, fo=.25)
    a = C["door"]; fx("the door breaks", "planks-3", a, -7, hit=True, sp=.8); fx("the planks", "golem-door-split", a, -9, k=0, skip=.18, len_=1.2, hit=True, pan=.2); fx("splinters", "planks-4", a + .06, -13, len_=1.4, pan=-.2, fo=.4); fx("a plank on stone", "planks-1", a + .42, -14, hit=True, pan=.4); fx("a plank on stone", "planks-2", a + .95, -16, hit=True, pan=-.4); fx("two wet bodies", "hide-slap-1", a + .3, -14, hit=True, sp=.6, pan=.3); fx("the tub tips", "tub-dump", a + .5, -9, hit=True, sp=.8, fo=.4); fx("the back shoots past", "tk-wet-slide", a + .7, -14, k=2, skip=1.4, len_=.6, sp=.8); fx("water runs over the flags", "water-gush", a + .55, -17, k=3, skip=.3, len_=1.1, fi=.05, fo=.1)
    s = S("21b"); fx("the surf closes over it", "surf", s - .1, -11, "dry", skip=1.15, len_=.95, fi=.05, fo=.42)
    # ---- 22 four blows, and again after he turned round
    s = S(22) + .25; H = [s + .38 * i for i in range(4)]; H += [t for t in (S(22) + 2.95 + .38 * i for i in range(3)) if t < t1(22) - .1]; C["_hammer"] = H
    for i, t in enumerate(H): fx("hammer", f"hammer-{i % 4 + 1}", t, -13 - (i > 3) * 3, "hammer", hit=True, sp=.9); fx("the nail", f"nail-{i % 2 + 1}", t, -20 - (i > 3) * 3, "hammer", hit=True, hp=600); fx("the board", "body-falls", t + .004, -21 - (i > 3) * 3, "hammer", hit=True, lp=600, len_=.2)
    fx("his breath", "bb-breath", s + 1.55, -29, k=1, len_=.8, lp=3500, pan=.2, fi=.05, fo=.2)
    # ---- 23-24 night, no wind: a small sea through the hole in the roof
    bed("small sea by night", "sea-night", S(22) + 1.2, t1("26a") + .4, -37, lp=3000, skip=4, fi=1.2, fo=.5, env=[(S(23), -4), (S(23) + .3, 0), (C["wake"] + .1, 0), (C["wake"] + .14, -10), (S(25), -5), (S(27), 0)]); fx("Dad sleeps on the chair", "low-breath", S(23) + .1, -33, k=1, len_=1.7, sp=1.25, hp=200, lp=1500, pan=.6, fi=.3, fo=.5); fx("a weight on the thatch", "straw-1", S(23) + 2.75, -26, len_=.62, sp=.7, fi=.1, fo=.1)
    w = C["wake"] + .15; fx("the head drops into the picture, wet", "hide-slap-1", w, -15, hit=True, sp=.55); fx("the skin breathes, slow", "beast-breath-1", w + .72, -20, "dry", sp=.5, lp=2600, fi=.25, fo=.35); fx("one blink", "drop-e", C["wake"] + 1.15, -30, hit=True, sp=1.)
    # ---- 25-26
    j = C["jawOpen"]; fx("the jaw folds back", "hide-peel-1", j, -19, skip=1.2, len_=.55, sp=.62, lp=5000, fo=.15); fx("its joint", "hs-knee-creak", j + .04, -24, k=1, len_=.45, sp=.7, lp=3000); fx("wet strings", "hide-peel-2", j + .2, -28, len_=.4, hp=900); fx("her arms round the wet neck", "hide-peel-3", LN["L23"]["words"][4][2] + .1, -26, len_=.7, sp=.8, fi=.08, fo=.2)
    s = S("25b"); fx("the wet hand closes round the wrist", "leather-1", s + .12, -19, sp=.62, len_=.8, fo=.25); fx("wet skin on skin", "hide-peel-3", s + .2, -23, skip=.6, len_=.6, sp=.7, fo=.2); s = S("26a"); fx("the long body goes up", "tk-wet-slide", s + .1, -27, k=0, len_=1.7, sp=.6, lp=2600, fi=.3, fo=.6); fx("straw", "straw-2", s + 1.0, -30, len_=1.1, fi=.1, fo=.4); fx("Dad breathes, asleep", "low-breath", s + .3, -29, k=1, len_=1.6, sp=1.25, hp=200, lp=1500, pan=-.2, fi=.3, fo=.4)
    # ---- 27-30 the bay
    o = C["waterOver"]; bed("the bay, small waves", "sea-night", S(27) - .1, o + .02, -30, lp=6000, fi=.3, fo=.02, skip=12); fx("water at her waist", "tub-move-1", S(28) + .1, -23, "dry", len_=1.5, sp=.85, fo=.4); fx("water at her chest", "tub-move-2", LN["L26"]["words"][1][1] + .25, -22, "dry", len_=1.3, sp=.85, fo=.4); fx("it carries her on", "tub-move-1", S(29) + .05, -25, "dry", len_=1.4, sp=.75, fo=.5); fx("the hand on her wet hair", "hide-peel-2", C["handOnHead2"], -26, "dry", len_=.5, sp=.75, lp=3500, fi=.03, fo=.2)
    r = C["breath"]; fx("the jaw closes, soft", "hide-peel-1", r, -23, "dry", skip=1.7, len_=.42, sp=.65, lp=4000, fo=.1); fx("her DEEP BREATH in", "breath-in", r + .3, -13, "dry", sp=1.35, len_=o - r - .3, fi=.05, fo=.03); fx("the sea closes", "tub-dump", o, -13, "under", sp=.7, len_=1.1, hit=True, fo=.6); bed("under the sea", "under-water", o, END, -27, bus="under", lp=600, fi=.02, fo=.004, skip=6)

# ================= write
LOUD = {"skin-a": -15.5, "skin-eye": -13.5, "skin-b": -23, "home": -17.5, "home-wrong": -20, "climb7": -15.5, "lull": -17.5, "lull-turn": -23, "cello-a": -19.5, "cello-b": -19.5, "pieces": -20, "under-a": -21, "answer13": -20, "glass": -17.5, "last15": -18, "pull": -12, "eyes19": -29, "break21": -10.5,
        "nail": -18.5, "hit24": -8.5, "whole": -13.5, "ring": -21, "deep": -20, "deep-fiddle": -19, "answer29": -22, "pulse": -20}
LCALL = {"call9": -17, "call12": -23, "call14": -23, "cry14": -13, "mouth14": -9.5, "call25": -26, "call27": -16.5, "call28": -25, "call30": -16}
def loud(y): k = int(.4 * SR); z = (y ** 2).mean(0); return 10 * np.log10((np.convolve(z, np.ones(k) / k, "valid").max() if len(z) > k else z.mean()) + 1e-12)
def wav(path, y): subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_f32le", path], input=y.T.astype(np.float32).tobytes(), check=True)
if __name__ == "__main__":
    for f in (skin1, home4, climb7, lull8, cello10, crack11, under12, answer13, glass14, last15, pull17, eyes19, break21, nail22, hit24, whole25, ring27, deep28, under30, callsAll, sounds): f()
    n = int(round(END * SR)); M, K = np.zeros((2, n)), np.zeros((2, n)); H = None
    for p in Piece.all:
        if p.name == "ring": p.stop = t1(27) + .3
        p.done(); y = p.y
        if hasattr(p, "post"): y = p.post(y, p.t0)
        L = LOUD.get(p.name, LCALL.get(p.name)); y = y * db(L - loud(y)); a = int(round(p.t0 * SR)); m = min(y.shape[1], n - a); (M if p.name in LOUD else K)[:, a:a+m] += y[:, :m]
        if p.name == "hit24": H = np.zeros((2, n)); H[:, a:a+m] = y[:, :m]
        print(f"{p.name:12s} {p.t0:6.2f} - {p.t0 + y.shape[1] / SR:6.2f}  loudest 0.4 s {L:6.1f}  peak {20 * np.log10(abs(y).max()):5.1f}")
    r = FXB["room"][:, :n]; mm = r.mean(0); r = np.array([r[c] * .94 + conv(.6 * r[c] + .4 * mm, IR[c]) * .1 for c in (0, 1)]); u = lpm(FXB["under"][:, :n], 0, 9999, 0, 620)
    X = FXB["dry"][:, :n] + r + u + FXB["drip"][:, :n] + FXB["hammer"][:, :n]
    for a, b in ((C["drips"][-1] - .5, C["drips"][-1] - .02),): pass
    q = 1 - np.clip((np.arange(n) / SR - (t0("21b") + .86)) / .01, 0, 1) * (np.arange(n) / SR < t0(22) + .15); X *= q                                        # after the foam: nothing
    e = max(d for d in C["drips"] if d < C["stand"]) + .4; t = np.arange(n) / SR; z = 1 - np.clip((t - e) / .15, 0, 1) * (t < C["stand"] + .05); X *= z; K *= z            # after the last drip: nothing
    
    for nm, z in (("music", M), ("sfx", X)): mid = np.array([eq(c, [(20, -70), (150, -40), (260, -3), (330, 0), (4000, 0), (5200, -4), (8000, -40), (20000, -70)]) for c in z]); wav(OUT + nm + "-mid.wav", mid); wav(OUT + nm + "-rest.wav", z - mid); wav(OUT + nm + ".wav", z)      # mid = where the words are: the mix lowers it under a line, and the rest much less
    wav(OUT + "calls.wav", K); wav(OUT + "tracks/drip.wav", FXB["drip"][:, :n]); wav(OUT + "tracks/hammer.wav", FXB["hammer"][:, :n]); wav(OUT + "tracks/hit.wav", H)
    json.dump(dict(hammer=C["_hammer"], hit=[C["wake"] + .15], whole=WB, sounds=sorted(ROWS)), open(OUT + "cues.json", "w"), indent=0); print(len(ROWS), "sounds")
