#!/usr/bin/env python3
"""El Coco: the score and the sounds the library does not have, synthesised (numpy only, deterministic: fixed seeds).
  python3 storyboards/series/legend/el-coco/co-synth.py out/legend-coco/synth
ORCHESTRAL ONLY (Jonny 30 Nov: no synth drones, no electric or room hum, no held drone notes). Every pitched thing here is a
plucked or struck or bowed GESTURE that starts, blooms and dies inside 0.3-3.5 s:
  co-gtr-lull        Spanish guitar lullaby, A minor, 6/8 (melody + arpeggio), 8 bars; the calm beats (4, 9, 18)
  co-gtr-frag        four notes (beat 9, the cat, a little relief) ; co-gtr-end: one low harmonic pair (beat 16)
  co-gtr-dawn        the lullaby again for dawn, slower, its last note 25 cents flat (beat 18: the same song, a little wrong)
  co-pizz-tap        cello + bass pizzicato on the first of his four drumming fingers (102 BPM, t = 0.147 + 0.588 m) ; co-pizz-creep: sparse low line
  co-timp-{p,m,f}    one timpani hit on E2 ; co-timp-b-m on B1 ; co-timp-roll-soft / -cresc / -long: rolls (the long one builds to a cut)
  co-str-swell-lo / -hi   a string swell that blooms and dies in 2.5 s (never held) ; co-str-trem   tremolo violins, crescendo 3.5 s to a hard end
  co-str-stab        short bright chord (sul ponticello) ; co-str-sigh   a falling glide, 1.6 s
Sounds (the generated takes co-* in recipes-coco.json replace them when they exist): co-crickets, co-wind-gust, co-tile-tap-{1,2,3},
  co-tile-scrape, co-dust-trickle, co-paw-step, co-cat-land, co-cat-lick, co-cat-scramble, co-candle-puff, co-breath-out, co-yawn-breath,
  co-torch-click, co-page-turn, co-finger-scratch, co-floor-creak-{1,2}, co-shutter-creak, co-door-creak, co-door-close, co-cloth."""
import sys, os, wave
import numpy as np
SR = 44100
rng = np.random.default_rng(1799)   # Goya's year
out = sys.argv[1] if len(sys.argv) > 1 else "out/legend-coco/synth"
os.makedirs(out, exist_ok=True)

def save(name, x, peak=0.8):
    x = np.asarray(x, dtype=np.float64); m = np.max(np.abs(x)) or 1; x = x / m * peak
    with wave.open(f"{out}/{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())
    print(name, round(len(x) / SR, 2), "s")

def tt(d): return np.arange(int(d * SR)) / SR
def fil(x, lo=None, hi=None, order=4):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); m = np.ones_like(f)
    if lo: m *= 1 / (1 + (lo / np.maximum(f, 1)) ** order)
    if hi: m *= 1 / (1 + (f / hi) ** order)
    return np.fft.irfft(X * m, len(x))
def nz(n, lo=None, hi=None): return fil(rng.normal(0, 1, n), lo, hi)
def at(buf, x, t):
    i = max(0, int(t * SR))
    if i >= len(buf): return
    x = x[: max(0, len(buf) - i)]; buf[i:i + len(x)] += x
def fade(x, a=0.0, b=0.0):
    x = x.copy()
    if a: n = int(a * SR); x[:n] *= np.linspace(0, 1, n)
    if b: n = int(b * SR); x[-n:] *= np.linspace(1, 0, n)
    return x
def reverb(x, secs=1.2, wet=0.25, lo=200, hi=5000):
    n = int(secs * SR); t = np.arange(n) / SR
    ir = fil(rng.normal(0, 1, n), lo, hi) * np.exp(-t / (secs / 4.5)); ir[0] = 0; ir /= np.sqrt(np.sum(ir ** 2))
    L = len(x) + n; X = np.fft.rfft(x, L) * np.fft.rfft(ir, L)
    y = np.fft.irfft(X, L)[: len(x) + n // 2]; y[: len(x)] = x * (1 - wet * 0.5) + y[: len(x)] * wet
    return y
HZ = lambda m: 440.0 * 2 ** ((m - 69) / 12)          # midi -> Hz
N = {"E1": 28, "B1": 35, "A1": 33, "E2": 40, "A2": 45, "B2": 47, "C3": 48, "D3": 50, "E3": 52, "F3": 53, "G3": 55, "G#3": 56, "A3": 57, "B3": 59, "C4": 60, "D4": 62, "E4": 64, "F4": 65, "G4": 67, "G#4": 68, "A4": 69, "B4": 71, "C5": 72, "D5": 74, "E5": 76}

# ---------------------------------------------------------------- Spanish guitar (nylon): Karplus-Strong + body resonances
def pluck(freq, dur, vel=0.7, bright=0.5, cents=0.0, decay=2.4):
    f = freq * 2 ** (cents / 1200); n = int(dur * SR); fr = SR / f; Nn = int(fr); frac = fr - Nn
    buf = rng.uniform(-1, 1, Nn + 1); buf = fil(buf, None, 700 + 5200 * bright * vel) if Nn > 8 else buf
    y = np.zeros(n); k = 0; b = list(buf[:Nn]); a = 0.5 - 0.0 * frac; loss = 1.0 - 1.0 / (decay * f) * 1.1
    for i in range(n):
        y[i] = b[k]; nxt = b[(k + 1) % Nn]; b[k] = (b[k] * (1 - a) + nxt * a) * loss; k = (k + 1) % Nn
    y *= np.minimum(np.arange(n) / (0.003 * SR), 1.0)
    return y * vel
def body(x):   # a classical guitar top: resonances near 100, 200 and 3 kHz
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    g = 1 + 1.4 * np.exp(-((f - 105) / 28) ** 2) + 0.9 * np.exp(-((f - 205) / 40) ** 2) + 0.35 * np.exp(-((f - 2900) / 600) ** 2)
    return np.fft.irfft(X * g, len(x))
def gtr_note(m, dur, vel=0.7, cents=0.0, bright=0.45): return pluck(HZ(m), dur, vel, bright, cents)

# a bar = 6 eighths; arpeggio pattern bass, c1, c2, c1', c2, c1 ; melody over it
CH = {"Am": (N["A2"], N["E3"], N["A3"], N["C4"]), "E": (N["E2"], N["B2"], N["E3"], N["G#3"]), "Dm": (N["D3"], N["A3"], N["D4"], N["F4"]), "E7": (N["E2"], N["B2"], N["D3"], N["G#3"]),
      "F": (N["F3"], N["C4"], N["F3"], N["A3"])}
LULL = [("Am", [("E4", 0, 3), ("G4", 3, 1), ("A4", 4, 1), ("G4", 5, 1)]),
        ("E", [("E4", 0, 3), ("D4", 3, 1), ("E4", 4, 1), ("G#4", 5, 1)]),
        ("Am", [("A4", 0, 3), ("G4", 3, 1), ("E4", 4, 1), ("D4", 5, 1)]),
        ("E7", [("E4", 0, 6)]),
        ("Am", [("E4", 0, 3), ("G4", 3, 1), ("A4", 4, 1), ("B4", 5, 1)]),
        ("F", [("C5", 0, 3), ("A4", 3, 1), ("G4", 4, 1), ("A4", 5, 1)]),
        ("E", [("G#4", 0, 2), ("B4", 2, 1), ("A4", 3, 1), ("G#4", 4, 1), ("E4", 5, 1)]),
        ("Am", [("A3", 0, 6)])]
def lullaby(bars, bpm=52, flat_last=0.0, vel=0.6, drift=0.0):
    e = 60.0 / bpm / 3; barlen = 6 * e; buf = np.zeros(int((len(bars) * barlen + 5.0) * SR)); t0 = 0.0
    for bi, (ch, mel) in enumerate(bars):
        b, c1, c2, c3 = CH[ch]; last = bi == len(bars) - 1
        for i, m in enumerate([b, c1, c2, c3, c2, c1]):
            jt = (rng.uniform(-1, 1) * 0.006) + drift * i * 0.002
            at(buf, body(gtr_note(m, 3.2, vel * (0.62 if i else 0.85), 0, 0.3)), t0 + i * e + jt)
        for nm, pos, ln in mel:
            cents = -flat_last if (last and nm == mel[-1][0]) else 0.0
            at(buf, body(gtr_note(N[nm] + 12 * 0, 3.5 + ln * e, vel * 0.95, cents, 0.5)), t0 + pos * e + rng.uniform(-1, 1) * 0.008)
        t0 += barlen
    return reverb(buf, 1.5, 0.22)
LU = lullaby(LULL)
save("co-gtr-lull", LU, 0.7)
fr = np.zeros(int(7.0 * SR)); [at(fr, body(gtr_note(N[nm], 3.5, 0.55 - 0.07 * i, 0, 0.4)), 0.0 + 0.62 * i) for i, nm in enumerate(["E4", "G4", "A4", "E4"])]; save("co-gtr-frag", reverb(fr, 1.2, 0.2), 0.6)
en = np.zeros(int(6.0 * SR)); [at(en, body(gtr_note(N[nm], 4.0, 0.45, 0, 0.2)), 0.35 * i) for i, nm in enumerate(["A2", "E3"])]; save("co-gtr-end", reverb(en, 1.4, 0.25), 0.5)
dw = lullaby(LULL[:4] + [LULL[4], LULL[7]], bpm=46, flat_last=25.0, vel=0.52, drift=1.0); save("co-gtr-dawn", dw, 0.7)

# ---------------------------------------------------------------- pizzicato (cello / bass): a snap, a short body, gone in 0.5 s
def pizz(f, dur=0.7, vel=0.7):
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for h in range(1, 9): y += np.sin(2 * np.pi * f * h * t + h) / h ** 1.1 * np.exp(-t / (0.32 / (1 + 0.6 * h)))
    y += nz(n, 600, 3000) * np.exp(-t / 0.006) * 0.35
    y *= np.minimum(t / 0.002, 1) * vel
    return fil(y, 40, 4000, 2)
def line(notes, length):   # notes: [(t, midi, vel)]
    b = np.zeros(int(length * SR))
    for t0, m, v in notes: at(b, pizz(HZ(m), 0.8, v), t0)
    return reverb(b, 0.9, 0.18)
# his four fingers drum on a 0.588 s cycle (heroF0: sin(2*pi*1.7*t - 0.95*i)^3, peaks at 0.147 + 0.0889*i + 0.588*m): the cello answers on the first finger
cyc = 1 / 1.7; pk = lambda i, m: (np.pi / 2 + 0.95 * i) / (2 * np.pi * 1.7) + cyc * m
save("co-pizz-tap", line([(pk(0, m), [N["E2"], N["B1"], N["E2"], N["A1"]][m % 4], 0.72 + 0.12 * (m % 2 == 0)) for m in range(0, 22)] + [(pk(3, m) + 0.02, N["B2"], 0.28) for m in range(0, 22, 2)], 13.0), 0.7)
save("co-pizz-creep", line([(0.0, N["E2"], 0.6), (0.9, N["F3"], 0.35), (1.55, N["E2"], 0.55), (2.6, N["B2"], 0.4), (3.2, N["E2"], 0.5), (4.35, N["F3"], 0.35), (5.2, N["E3"], 0.3), (6.3, N["B1"], 0.5)], 8.0), 0.7)

# ---------------------------------------------------------------- timpani
def timp(f, vel=0.7, dur=2.4):
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for r, d, a in [(1.0, 1.1, 1.0), (1.504, 0.55, 0.55), (1.742, 0.42, 0.4), (2.0, 0.35, 0.35), (2.245, 0.26, 0.25), (2.652, 0.2, 0.18)]:
        fr = f * r * (1 + 0.09 * np.exp(-t / 0.04)); y += a * np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / (d * (0.7 + 0.5 * vel)))
    y += nz(n, 90, 1800) * np.exp(-t / 0.012) * (0.4 + 0.8 * vel) + np.sin(2 * np.pi * f * 0.5 * t) * np.exp(-t / 0.09) * 0.4
    y *= np.minimum(t / 0.003, 1) * vel
    return reverb(fil(y, 28, 5000, 2), 1.4, 0.25)
E2 = HZ(N["E2"]); B1 = HZ(N["B1"])
save("co-timp-p", timp(E2, 0.42), 0.6); save("co-timp-m", timp(E2, 0.7), 0.75); save("co-timp-f", timp(E2, 1.0), 0.9); save("co-timp-b-m", timp(B1, 0.7), 0.75)
def roll(dur, v0, v1, f=E2, rate=13.0, tail=1.6):
    b = np.zeros(int((dur + tail) * SR)); t = 0.0
    while t < dur:
        u = t / dur; at(b, timp(f, v0 + (v1 - v0) * u ** 1.4, 1.0) * 0.5, t); t += 1 / rate * (0.85 + 0.3 * rng.random())
    return b
save("co-timp-roll-soft", roll(1.8, 0.18, 0.4), 0.6)
save("co-timp-roll-cresc", roll(3.0, 0.15, 0.85), 0.8)
save("co-timp-roll-long", roll(5.0, 0.12, 1.0, rate=14.0, tail=0.3), 0.85)

# ---------------------------------------------------------------- strings: a gesture blooms and dies; no carpets
def voices(notes, dur, att=0.4, bright=1.0, noise=0.05, trem=0.0, ens=3, vib=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for m in notes:
        for v in range(ens):
            cents = rng.uniform(-9, 9); f = HZ(m) * 2 ** (cents / 1200); ph0 = rng.uniform(0, 6.28)
            fr = f * (1 + 0.0042 * vib * np.sin(2 * np.pi * (5.2 + 0.4 * v) * t + ph0) * np.minimum(t / 0.6, 1))
            ph = 2 * np.pi * np.cumsum(fr) / SR
            for h in range(1, 11): y += np.sin(h * ph + h * 0.7) / h ** (1.15 / bright) / (len(notes) * ens)
    y += nz(n, 1500, 7000) * 0.03 * noise / 0.05
    if trem:
        b = np.zeros(n); k = 0
        while k < n:   # tremolo: short bow strokes, uneven
            L = int(SR / (trem * (0.85 + 0.3 * rng.random()))); b[k:k + L] = 0.55 + 0.45 * np.sin(np.linspace(0, np.pi, min(L, n - k))) ** 0.6; k += L
        y *= b
    return y
def swell(notes, dur, peak=0.4, **kw):
    n = int(dur * SR); u = np.arange(n) / n; env = np.where(u < peak, np.sin(u / peak * np.pi / 2) ** 2, np.cos((u - peak) / (1 - peak) * np.pi / 2) ** 2)
    return reverb(voices(notes, dur, **kw) * env, 1.8, 0.3)
save("co-str-swell-lo", swell([N["E3"], N["F3"], N["B3"], N["C4"]], 2.6, 0.45, bright=0.8), 0.6)
save("co-str-swell-hi", swell([N["E5"] + 0, N["F4"] + 12, N["B4"] + 12], 2.2, 0.5, bright=1.5, trem=9.0, noise=0.1), 0.45)
def trem_cresc(dur):
    n = int(dur * SR); u = np.arange(n) / n; y = voices([N["E4"], N["F4"], N["B4"], N["C5"], N["E5"]], dur, bright=1.5, trem=11.0, noise=0.12, ens=3) * (u ** 2.2); return reverb(y, 1.2, 0.2)
save("co-str-trem", fade(trem_cresc(3.5), 0.05, 0.0), 0.7)
save("co-str-trem-long", fade(trem_cresc(6.5), 0.05, 0.0), 0.75)
def stab(dur=0.9):
    n = int(dur * SR); t = np.arange(n) / SR; y = voices([N["E4"], N["F4"], N["B4"], N["C5"]], dur, bright=1.7, noise=0.12, vib=0.4) * np.exp(-t / 0.25) * np.minimum(t / 0.006, 1); return reverb(y, 1.4, 0.25)
save("co-str-stab", stab(), 0.75)
def sigh(dur=1.6):
    n = int(dur * SR); t = np.arange(n) / SR; fr = HZ(N["E4"]) * 2 ** (-np.minimum(t / dur, 1) * 2.0 / 12 * 1.0 - 0.0); ph = 2 * np.pi * np.cumsum(fr) / SR; y = np.zeros(n)
    for v, c in enumerate([-8, 0, 8]):
        phv = ph * 2 ** (c / 1200)
        for h in range(1, 9): y += np.sin(h * phv + v) / h ** 1.2
    u = t / dur; return reverb(y / 3 * np.sin(np.pi * u) ** 1.5, 1.4, 0.3)
save("co-str-sigh", sigh(), 0.5)

# ---------------------------------------------------------------- ambient + small sounds
def crickets(dur=14.0):
    b = np.zeros(int(dur * SR))
    for v in range(6):
        f0 = 4300 + 140 * v; per = 0.85 + 0.17 * v; t = rng.uniform(0, per)
        while t < dur - 0.4:
            for p in range(3 + (v % 2)):   # a chirp: three or four pulses
                d = 0.012; tp = tt(d); at(b, np.sin(2 * np.pi * f0 * tp) * np.hanning(len(tp)) * (0.5 - 0.03 * p), t + p * 0.052)
            t += per * (0.9 + 0.25 * rng.random()) * (1.0 + (rng.random() < 0.3) * 1.8)
    return fil(b, 2500, 7500)
save("co-crickets", crickets(), 0.18)
def gust(dur=10.0):
    t = tt(dur); y = np.zeros(len(t))
    for c, w in [(2.6, 1.8), (7.2, 1.2)]: y += np.exp(-((t - c) / w) ** 2)
    return nz(len(t), 120, 900) * y * (0.7 + 0.3 * np.sin(2 * np.pi * 0.6 * t))
save("co-wind-gust", gust(), 0.3)
def tile(f0, damp=1.0, lo=False):
    t = tt(0.3); y = sum(a * np.sin(2 * np.pi * f * t + p) * np.exp(-t / (d * damp)) for f, a, d, p in [(430 * f0, 0.6, 0.05, 0), (1100 * f0, 1.0, 0.028, 1), (1900 * f0, 0.7, 0.02, 2), (2750 * f0, 0.45, 0.012, 3), (3900 * f0, 0.3, 0.006, 4)])
    y += nz(len(t), 800, 6000) * np.exp(-t / 0.004) * 0.7; return fil(y, 150, 2200 if lo else 7000, 2)
for i, (f0, dm) in enumerate([(1.0, 1.0), (1.12, 0.8), (0.9, 1.2)], 1): save(f"co-tile-tap-{i}", tile(f0, dm, True), 0.8)
def scrape():
    t = tt(1.4); env = np.clip(np.sin(np.pi * np.clip((t - 0.05) / 1.2, 0, 1)), 0, 1) ** 1.4 * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t) ** 2); return nz(len(t), 1200, 4500) * env
save("co-tile-scrape", scrape(), 0.35)
def grains(dur=3.0, rate=160):
    b = np.zeros(int(dur * SR)); t = 0.0
    while t < dur: at(b, nz(int(0.004 * SR), 3500, 9000) * rng.uniform(0.3, 1.0), t); t += rng.exponential(1 / rate)
    return b * np.sin(np.pi * np.arange(len(b)) / len(b)) ** 0.7
save("co-dust-trickle", grains(), 0.3)
def thud(f, d, noise=0.5, dur=0.4):
    t = tt(dur); return np.sin(2 * np.pi * f * (1 + 0.5 * np.exp(-t / 0.02)) * t) * np.exp(-t / d) + nz(len(t), 300, 3000) * np.exp(-t / 0.01) * noise
save("co-paw-step", thud(150, 0.035, 0.35, 0.2), 0.3); save("co-cat-land", thud(110, 0.06, 0.45, 0.35), 0.45)
def lick(dur=1.1):
    b = np.zeros(int(dur * SR)); t = 0.05
    while t < dur - 0.1: at(b, nz(int(0.02 * SR), 1800, 5500) * np.hanning(int(0.02 * SR)) * rng.uniform(0.4, 1.0), t); t += 0.11 + rng.uniform(-0.02, 0.03)
    return b
save("co-cat-lick", lick(), 0.25)
def scramble():
    b = np.zeros(int(0.9 * SR)); t = 0.0; g = 0.045
    while t < 0.55: at(b, nz(int(0.012 * SR), 1500, 7000) * np.hanning(int(0.012 * SR)) * rng.uniform(0.5, 1.0), t); t += g; g *= 1.04
    at(b, thud(130, 0.05, 0.4, 0.3), 0.0); return b
save("co-cat-scramble", scramble(), 0.55)
def puff(dur=0.9):
    t = tt(dur); return nz(len(t), 250, 3200) * np.exp(-t / 0.11) * np.minimum(t / 0.015, 1) + nz(len(t), 4000, 9000) * np.exp(-t / 0.05) * 0.25
save("co-candle-puff", puff(), 0.45)
def breath(dur, peak, lo, hi, att=0.35):
    t = tt(dur); e = np.where(t < peak, np.sin(t / peak * np.pi / 2) ** 2, np.exp(-(t - peak) / (dur - peak) * 3.0)); return nz(len(t), lo, hi) * e
save("co-breath-out", breath(2.6, 0.5, 500, 2600), 0.35); save("co-yawn-breath", breath(2.0, 0.9, 400, 2200), 0.3)
def click():
    t = tt(0.12); y = np.zeros(len(t)); y[:60] = rng.normal(0, 1, 60) * np.exp(-np.arange(60) / 9); y += np.sin(2 * np.pi * 3100 * t) * np.exp(-t / 0.012) * 0.6; return fil(y, 400, 9000, 2)
save("co-torch-click", click(), 0.5)
def page(dur=0.5):
    t = tt(dur); return nz(len(t), 1800, 8000) * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2 * (0.7 + 0.3 * np.sin(2 * np.pi * 31 * t))
save("co-page-turn", page(), 0.3)
def scratch(dur=2.0):   # fingertips sliding over old wood: three long slow strokes
    t = tt(dur); y = np.zeros(len(t))
    for c, w in [(0.45, 0.28), (1.0, 0.3), (1.55, 0.3)]: y += np.exp(-((t - c) / w) ** 2)
    return nz(len(t), 900, 5200) * y * (0.55 + 0.45 * np.abs(nz(len(t), None, 40)) / 0.15).clip(0.3, 1.2)
save("co-finger-scratch", scratch(), 0.3)
def creak(dur, f0, f1, rate0, rate1, hi=1400):   # stick-slip: a train of tiny ringing clicks whose rate glides
    b = np.zeros(int(dur * SR)); t = 0.0
    while t < dur:
        u = t / dur; fr = f0 + (f1 - f0) * u; r = rate0 + (rate1 - rate0) * u; k = tt(0.02)
        at(b, np.sin(2 * np.pi * fr * k) * np.exp(-k / 0.006) * (0.6 + 0.4 * rng.random()), t); t += 1 / r * (0.8 + 0.4 * rng.random())
    env = np.sin(np.pi * np.arange(len(b)) / len(b)) ** 0.8; return fil(b * env, 150, hi, 2)
save("co-floor-creak-1", creak(1.6, 380, 520, 24, 38), 0.4); save("co-floor-creak-2", creak(1.2, 330, 450, 30, 22), 0.35)
save("co-shutter-creak", creak(2.4, 900, 1500, 40, 70, 3500), 0.4); save("co-door-creak", creak(2.2, 600, 1100, 28, 50, 3000), 0.4)
save("co-door-close", thud(70, 0.1, 0.6, 0.6), 0.6)
def cloth(dur=0.7):
    t = tt(dur); return nz(len(t), 2000, 7000) * np.sin(np.pi * t / dur) ** 2 * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 17 * t)))
save("co-cloth", cloth(), 0.25)
