#!/usr/bin/env python3
"""Exact-pitch music pieces, her "po" syllables and fallback sounds for the Hachishakusama draft (numpy only, deterministic).
  python3 storyboards/series/legend/hachishakusama/hs-synth.py out/legend-hachi/synth
A generative model can not hold a pitch, so every note Sol specified (SOL-MUSIC.md) is made here:
  hs-viola-open     near-bridge viola D4 from sample 0 (already moving), leans to Eb4 after 0.9 s, thins to bow noise from ~5.5 s (8 s)
  hs-cello-d        muted cello D3, slow bow, loopable (30 s)
  hs-viola-eb       soft viola Eb4 sting (3.5 s)
  hs-motif-viola / hs-motif-cello   HER motif D4-Eb4-D4-C4 (cello an octave down): two close notes, a gap, two spaced notes (5 s)
  hs-koto-house-slow / hs-koto-house   Grandpa's house motif D4-F#4-E4-D4, plucked koto, the last D rings (notes 0.95 s / 0.6 s apart, 9 s)
  hs-koto-pickup    the first two notes (D4, F#4), 0.55 s apart (4 s)
  hs-viola-creep    high viola creeping up D5 -> F5 over 2.7 s, crescendo (3 s, the mix cuts it)
  hs-pair-d-eb      close D4 + Eb4 muted strings, swell and decay (4.5 s)
  hs-viola-glide-de viola slide D4 -> Eb4 over 3 s (6 s)
  hs-bows           staggered cello D3 / bass D2 / cello Eb3 bows (10 s)
  hs-shaku-d        one airy shakuhachi breath tone D4 (3.5 s)
  hs-po-0 .. hs-po-8  single "po" syllables cut from out/legend-hachi/po/po-00, po-01, po-11, only inside measured silence
Fallbacks (hs-mix.mjs uses them only when the generated take of the same id is missing): hs-cicadas-day, hs-crickets, hs-paper-tap, hs-shoji-slide,
  hs-knee-creak, hs-cup-break, hs-salt-grains, hs-van-start, hs-tyres, hs-rin, hs-birds-morning, hs-shamisen-scrape, hs-biwa-scrape, hs-room-tone,
  hs-low-strings, hs-shakuhachi."""
import sys, os, wave
import numpy as np
SR = 44100
rng = np.random.default_rng(29)
out = sys.argv[1] if len(sys.argv) > 1 else "out/legend-hachi/synth"
PO = "out/legend-hachi/po"
os.makedirs(out, exist_ok=True)

def save(name, x, peak=0.8):
    x = np.asarray(x, dtype=np.float64); m = np.max(np.abs(x)) or 1; x = x / m * peak
    with wave.open(f"{out}/{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())
    print(name, round(len(x) / SR, 2), "s")

def fil(x, lo=None, hi=None):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); m = np.ones_like(f)
    if lo: m *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4)
    if hi: m *= 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * m, len(x))

def nz(n, lo=None, hi=None): return fil(rng.normal(0, 1, n), lo, hi)
def at(buf, x, t):
    i = int(t * SR)
    if i >= len(buf): return
    y = x[: len(buf) - i]; buf[i:i + len(y)] += y
def tt(d): return np.arange(int(d * SR)) / SR

HZ = {"C4": 261.63, "D2": 73.42, "D3": 146.83, "Eb3": 155.56, "D4": 293.66, "Eb4": 311.13, "E4": 329.63, "F#4": 369.99, "D5": 587.33, "Eb5": 622.25, "F5": 698.46}

# ---- bowed strings (additive; ponticello = more upper harmonics + bow noise)
def bow(freq_fn, dur, nh=10, att=1.5, rel=1.0, bright=1.15, noise=0.04, wob=0.05, wob_hz=0.13, lp=None):
    t = tt(dur); n = len(t); f = freq_fn(t); ph = 2 * np.pi * np.cumsum(f) / SR; y = np.zeros(n)
    for h in range(1, nh + 1): y += np.sin(h * ph + h * 1.3) / h ** bright
    y += nz(n, 1500, 5000) * noise
    y *= np.minimum(t / max(att, 1e-3), 1) * np.minimum((dur - t) / max(rel, 1e-3), 1) * (1 + wob * np.sin(2 * np.pi * wob_hz * t))
    return fil(y, None, lp) if lp else y
const = lambda hz: (lambda t: hz + 0 * t)

# viola near the bridge: D4 from sample 0, a little pressure shake already moving, leans to Eb4 after the first "po", thins to bow noise
def viola_open():
    d = 8.0; t = tt(d); f = np.interp(t, [0, 0.9, 1.5, 100], [HZ["D4"], HZ["D4"], HZ["Eb4"], HZ["Eb4"]])
    y = bow(lambda tt_: np.interp(tt_, [0, 0.9, 1.5, 100], [HZ["D4"], HZ["D4"], HZ["Eb4"], HZ["Eb4"]]), d, nh=16, att=0.02, rel=1.6, bright=0.62, noise=0.1, wob=0.12, wob_hz=5.2)
    tonal = np.interp(t, [0, 5.0, 6.5, 100], [1.0, 1.0, 0.07, 0.07])
    n_only = nz(len(t), 1800, 6000) * 0.5
    swell = 0.6 + 0.4 * np.sin(np.pi * np.clip(t / 5.0, 0, 1))
    return y * tonal * swell + n_only * np.interp(t, [0, 4.5, 6.5, 100], [0.04, 0.05, 0.22, 0.22]) * np.minimum((d - t) / 1.6, 1)
save("hs-viola-open", viola_open(), 0.5)
save("hs-cello-d", bow(const(HZ["D3"]), 30, nh=9, att=1.5, rel=1.0, lp=1800), 0.6)
save("hs-viola-eb", bow(const(HZ["Eb4"]), 3.5, att=0.3, rel=1.2, noise=0.05, wob=0.08, wob_hz=4.8), 0.45)

# her motif: D4 Eb4 | gap | D4 ... C4 (two close notes, a gap, two spaced notes); the viola bows each note softly, the cello an octave lower
def motif(octave, name):
    notes = [("D4", 0.0, 0.8), ("Eb4", 0.7, 0.9), ("D4", 2.2, 1.0), ("C4", 3.6, 1.6)]
    buf = np.zeros(int(5.8 * SR))
    for nm, t0, d in notes:
        x = bow(const(HZ[nm] * octave), d + 0.5, nh=9 if octave == 1 else 8, att=0.18, rel=0.5, noise=0.05, wob=0.07, wob_hz=4.6, lp=None if octave == 1 else 1900)
        at(buf, x, t0)
    save(name, buf, 0.5)
motif(1.0, "hs-motif-viola"); motif(0.5, "hs-motif-cello")

# ---- koto (additive plucked, the string is pressed so it starts ~1.5 % flat and settles in 60 ms)
def koto_note(hz, dur, tau=2.4, bright=1.0):
    t = tt(dur); y = np.zeros(len(t)); bend = 1 - 0.015 * np.exp(-t / 0.03)
    ph = 2 * np.pi * np.cumsum(hz * bend) / SR
    for h in range(1, 13):
        y += np.sin(h * ph + h) / h ** (1.0 + 0.1 * (1 - bright)) * np.exp(-t / (tau / (1 + 0.55 * (h - 1))))
    pick = nz(len(t), 2500, 9000) * np.exp(-t / 0.012) * 0.35
    return (y + pick) * np.minimum(t / 0.002, 1)
def koto_motif(names, gap, name, ring=6.0):
    buf = np.zeros(int(((len(names) - 1) * gap + ring) * SR))
    for i, nm in enumerate(names):
        last = i == len(names) - 1
        at(buf, koto_note(HZ[nm], ring + 1, tau=4.2 if last else 2.4) * (0.9 if not last else 1.0), i * gap)
    return buf
save("hs-koto-house-slow", koto_motif(["D4", "F#4", "E4", "D4"], 0.95, "x", 6.5), 0.8)
save("hs-koto-house", koto_motif(["D4", "F#4", "E4", "D4"], 0.6, "x", 9.0), 0.8)
save("hs-koto-pickup", koto_motif(["D4", "F#4"], 0.55, "x", 3.4), 0.8)

# ---- the rest of the score
save("hs-viola-creep", bow(lambda t: np.interp(t, [0, 0.8, 2.7, 100], [HZ["D5"], HZ["D5"], HZ["F5"], HZ["F5"]]), 3.0, nh=9, att=1.2, rel=0.05, bright=1.0, noise=0.06, wob=0.08, wob_hz=5.0) * np.linspace(0.35, 1.0, int(3.0 * SR)), 0.4)
pair = bow(const(HZ["D4"]), 4.5, att=1.4, rel=1.6, lp=2200) + bow(const(HZ["Eb4"]), 4.5, att=1.8, rel=1.6, lp=2200) * 0.9
save("hs-pair-d-eb", pair, 0.5)
save("hs-viola-glide-de", bow(lambda t: np.interp(t, [0, 1.0, 4.0, 100], [HZ["D4"], HZ["D4"], HZ["Eb4"], HZ["Eb4"]]), 6.0, att=1.5, rel=1.2, noise=0.05, wob=0.07, wob_hz=4.4), 0.45)
bw = np.zeros(int(10 * SR))
at(bw, bow(const(HZ["D3"]), 8.5, nh=9, att=1.3, rel=1.2, lp=1800) * 0.9, 0.0)
at(bw, bow(const(HZ["D2"]), 7.0, nh=7, att=1.6, rel=1.2, lp=900) * 1.0, 1.5)
at(bw, bow(const(HZ["Eb3"]), 5.0, nh=9, att=1.2, rel=1.0, lp=1800) * 0.8, 4.2)
save("hs-bows", bw, 0.6)
# shakuhachi: a breath, the pitch scoops up into D4, lots of air, a little overtone
def shaku():
    d = 3.5; t = tt(d); f = HZ["D4"] * (1 - 0.04 * np.exp(-t / 0.25)) * (1 + 0.004 * np.sin(2 * np.pi * 5.1 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.06 * np.sin(3 * ph)
    air = nz(len(t), 500, 4500)
    e = np.minimum(t / 0.35, 1) ** 1.5 * np.exp(-np.maximum(t - 0.6, 0) / 1.5) * np.minimum((d - t) / 0.8, 1)
    return (tone * 0.7 + air * 0.9 * (0.5 + 0.5 * np.exp(-t / 0.5))) * e
save("hs-shaku-d", shaku(), 0.5)

# ---- her "po": single syllables, cut only inside measured silence (the quietest 10 ms between two syllables)
def readw(p):
    with wave.open(p) as w:
        sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float64) / 32768
        if w.getnchannels() > 1: x = x.reshape(-1, w.getnchannels()).mean(1)
    return sr, x
idx = 0
for fn in ["po-00", "po-01", "po-11"]:
    if not os.path.exists(f"{PO}/{fn}.wav"): print("missing", fn); idx += 3; continue
    sr, x = readw(f"{PO}/{fn}.wav"); h = sr // 100
    db = np.array([10 * np.log10(np.mean(x[i:i + h] ** 2) + 1e-12) for i in range(0, len(x) - h, h)])
    segs = []; st = None
    for i, v in enumerate(db):
        if v > -42 and st is None: st = i
        if v <= -42 and st is not None: segs.append([st, i]); st = None
    if st is not None: segs.append([st, len(db)])
    m = [segs[0]]
    for s in segs[1:]:
        if s[0] - m[-1][1] < 10: m[-1][1] = s[1]
        else: m.append(s)
    assert len(m) == 3, (fn, m)
    cuts = [0] + [int(m[i][1] + np.argmin(db[m[i][1]:m[i + 1][0]])) for i in range(2)] + [len(db)]   # centisecond of the quietest frame in each gap
    for k, (a, b) in enumerate(m):
        s0 = max(cuts[k], a - 3) / 100; s1 = min(cuts[k + 1], b + 6) / 100
        y = x[int(s0 * sr): int(s1 * sr)].copy(); n1 = int(0.012 * sr); n2 = int(0.05 * sr)
        y[:n1] *= np.linspace(0, 1, n1); y[-n2:] *= np.linspace(1, 0, n2)
        if sr != SR: y = np.interp(np.arange(int(len(y) * SR / sr)) / SR, np.arange(len(y)) / sr, y)
        save(f"hs-po-{idx}", y, 0.9); idx += 1

# ---- fallback sfx
t = tt(10); cic = np.zeros(len(t))
for f0, a in [(4300, 1.0), (5100, 0.8), (6200, 0.5)]:
    am = (0.6 + 0.4 * np.sin(2 * np.pi * (28 + f0 / 900) * t + f0)) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.19 * t + f0))
    cic += np.sin(2 * np.pi * f0 * t + 3 * np.sin(2 * np.pi * 61 * t)) * am * a
save("hs-cicadas-day", cic * 0.5 + nz(len(t), 3000, 9000) * 0.2, 0.4)
t = tt(10); cr = np.zeros(len(t))
for c in range(7):
    f0 = 4200 + 220 * c; t0 = rng.uniform(0, 1.5)
    for k in range(int((10 - t0) / (0.62 + 0.04 * c))):
        s = t0 + k * (0.62 + 0.04 * c); n = int(0.18 * SR); tw = np.arange(n) / SR
        at(cr, np.sin(2 * np.pi * f0 * tw) * (np.sin(2 * np.pi * 38 * tw) > -0.2) * np.sin(np.pi * tw / 0.18) * 0.5, s)
save("hs-crickets", cr * 0.6 + nz(len(t), 100, 1200) * 0.02, 0.3)
t = tt(0.5); tap = (np.sin(2 * np.pi * 180 * t) * np.exp(-t / 0.03) + nz(len(t), 600, 4000) * np.exp(-t / 0.012) * 0.6); save("hs-paper-tap", tap, 0.8)
t = tt(2.2); sl = nz(len(t), 70, 700) * np.sin(np.pi * np.clip(t / 2.2, 0, 1)) ** 0.8 * (0.6 + 0.4 * np.sin(t * 29) ** 2) + nz(len(t), 2500, 7000) * 0.12 * np.sin(np.pi * t / 2.2); save("hs-shoji-slide", sl, 0.4)
def kneecreak():
    d = 1.5; t = tt(d); a = np.sin(2 * np.pi * np.cumsum(np.interp(t, [0, 0.5, 0.65], [120, 210, 170])) / SR) * np.clip(np.sin(np.pi * np.clip(t / 0.55, 0, 1)), 0, 1)
    b = np.sin(2 * np.pi * np.cumsum(np.interp(t, [0.7, 1.0, 1.3], [520, 880, 640])) / SR) * np.clip(np.sin(np.pi * np.clip((t - 0.7) / 0.5, 0, 1)), 0, 1) * (0.6 + 0.4 * np.sin(t * 95))
    return fil(a * 0.9 + b * 0.5 + nz(len(t), 200, 1500) * 0.15 * np.clip(np.sin(np.pi * np.clip(t / 1.3, 0, 1)), 0, 1), 80, 3000)
save("hs-knee-creak", kneecreak(), 0.6)
t = tt(2.8); cup = np.zeros(len(t)); cup += nz(len(t), 1500, 9000) * np.exp(-t / 0.04) * 1.0
for fr, tau in [(2300, 0.09), (3700, 0.06), (5200, 0.04), (1500, 0.12)]: cup += np.sin(2 * np.pi * fr * t) * np.exp(-t / tau) * 0.4
for s in [0.12, 0.2, 0.31, 0.5, 0.66, 0.9]: at(cup, np.sin(2 * np.pi * rng.uniform(3000, 6000) * tt(0.08)) * np.exp(-tt(0.08) / 0.02) * 0.25, s)
save("hs-cup-break", cup, 0.8)
t = tt(3.0); sg = np.zeros(len(t))
for k in range(220):
    s = rng.uniform(0, 2.4) ** 1.0; n = int(0.004 * SR); at(sg, nz(n, 3000, 12000) * np.exp(-np.arange(n) / (0.0012 * SR)) * rng.uniform(0.2, 1.0), s)
save("hs-salt-grains", sg + nz(len(t), 4000, 9000) * 0.05 * np.sin(np.pi * np.clip(t / 2.5, 0, 1)), 0.5)
t = tt(7.0); f = np.where(t < 1.4, np.interp(t, [0, 1.4], [9, 7]), 30 + 2 * np.sin(2 * np.pi * 0.4 * t)); ph = np.cumsum(f) / SR
eng = sum(np.sin(2 * np.pi * h * ph) / h for h in range(1, 9))
save("hs-van-start", fil(eng * (0.5 + 0.5 * np.minimum(t / 1.6, 1)), 50, 1800) * 0.7 + nz(len(t), 100, 600) * 0.1, 0.5)
t = tt(10); save("hs-tyres", nz(len(t), 60, 900) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.31 * t)) + nz(len(t), 900, 3500) * 0.18, 0.3)
def rin():
    d = 3.0; t = tt(d); y = np.zeros(len(t))
    for r, a, tau in [(1.0, 1.0, 1.6), (2.71, 0.5, 1.1), (5.15, 0.28, 0.6), (8.4, 0.12, 0.3)]:
        y += (np.sin(2 * np.pi * 540 * r * t) + 0.6 * np.sin(2 * np.pi * (540 * r + 2.4) * t)) * a * np.exp(-t / tau)
    return (y + nz(len(t), 2000, 8000) * np.exp(-t / 0.01) * 0.3) * np.minimum(t / 0.002, 1)
save("hs-rin", rin(), 0.7)
t = tt(10); b = np.zeros(len(t))
for c in range(34):
    t0 = rng.uniform(0, 9.4); d = rng.uniform(0.1, 0.3); f0 = rng.uniform(2200, 4800); n = int(d * SR); tw = np.arange(n) / SR
    at(b, np.sin(2 * np.pi * (f0 * tw + 700 * np.sin(2 * np.pi * rng.uniform(6, 14) * tw) * tw)) * np.sin(np.pi * tw / d) * rng.uniform(0.2, 0.6), t0)
save("hs-birds-morning", b, 0.35)
t = tt(2.0); sc = fil(nz(len(t), 900, 6000) * np.clip(np.sin(np.pi * np.clip(t / 1.6, 0, 1)), 0, 1) ** 0.6, None, None)
save("hs-shamisen-scrape", sc * (0.6 + 0.4 * np.sin(2 * np.pi * 70 * t)) + np.sin(2 * np.pi * 196 * t) * np.exp(-t / 0.5) * 0.3, 0.5)
t = tt(2.2); save("hs-biwa-scrape", nz(len(t), 500, 3500) * np.exp(-t / 0.5) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 52 * t))) + np.sin(2 * np.pi * 110 * t) * np.exp(-t / 0.7) * 0.3, 0.5)
t = tt(10); save("hs-room-tone", nz(len(t), 40, 700) * 0.2 + 0.03 * np.sin(2 * np.pi * 50 * t) + 0.02 * nz(len(t), 1500, 6000), 0.25)
save("hs-low-strings", bow(const(HZ["D2"]), 20, nh=7, att=2, rel=2, lp=800) * 0.7 + bow(const(HZ["D3"]), 20, nh=9, att=3, rel=2, lp=1500) * 0.5, 0.5)
save("hs-shakuhachi", shaku(), 0.4)
