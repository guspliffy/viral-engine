#!/usr/bin/env python3
"""Exact-pitch music pieces and fallback sounds for the Strigoi draft, synthesised (numpy only, deterministic).
  python3 storyboards/series/legend/strigoi/st-synth.py out/legend-strigoi/synth
Exact pitch (SOL-MUSIC.md; a generative model can not hold a pitch):
  st-lull-A4 / st-lull-F#4 / st-lull-D4   the lullaby notes (cobza-like pluck, soft), st-lullaby-motif = A4 F#4 D4 quarter quarter half at 64 BPM
  st-twisted-motif   violin A4 F4 Eb4 eighth eighth quarter at 108 BPM, slide down into Eb, long last note, bow catch (over st-cello D3 in the mix)
  st-tambal-sting (dry strike), st-tambal-damped (damped tick), st-cello (D3 drone), st-cello-note (one soft D3), st-viola-eb (Eb4), st-viola-rise
  (Eb4 crescendo, rising bow pressure), st-fifth (D3+A3 open fifth, bowed), st-strings-deb (D3 A3 Eb4 close, pp), st-drum (frame drum fingertip tap),
  st-nai (airy A4), st-cobza-bed (D major, 64 BPM, 4 bars) + st-strings-pad (D F# A warm sustained), st-violin-sting (high Eb5+D5 attack), st-scrape (viola scrape)
Fallback sfx: millet tick x3, wheat rush, cloth hit, scatter, nail drag, latch rattle, bolt slide, bolt clack, door slam, door creak, rooster,
  coffin tap, bowl knock, nail click, room tone, breath, inhale cut, soil."""
import sys, os, wave
import numpy as np
SR = 44100
rng = np.random.default_rng(29)
out = sys.argv[1] if len(sys.argv) > 1 else "out/legend-strigoi/synth"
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
def T(d): return np.arange(int(d * SR)) / SR
def at(buf, x, t):
    i = int(t * SR); x = x[: max(0, len(buf) - i)]; buf[i:i + len(x)] += x
def fade_end(x, d):
    n = int(d * SR); x = x.copy(); x[-n:] *= np.linspace(1, 0, n); return x

NOTE = {"D2": 73.42, "D3": 146.83, "A3": 220.0, "B3": 246.94, "D4": 293.66, "E4": 329.63, "Eb4": 311.13, "F4": 349.23, "F#4": 369.99, "A4": 440.0,
        "G3": 196.0, "B2": 123.47, "F#3": 185.0, "D5": 587.33, "Eb5": 622.25, "E3": 164.81, "C#4": 277.18}

def pluck(freq, dur, decay=1.2, bright=0.5, cents=0.0):
    f = freq * 2 ** (cents / 1200); n = int(dur * SR); fr = SR / f; N = int(fr)
    buf = rng.uniform(-1, 1, N); buf = fil(buf, None, 800 + 5000 * bright) if N > 8 else buf
    y = np.zeros(n); b = list(buf); k = 0
    for i in range(n):
        y[i] = b[k]; nxt = b[(k + 1) % N]; b[k] = (b[k] * 0.5 + nxt * 0.5) * (1 - 1.0 / (decay * f) * 0.9); k = (k + 1) % N
    t = np.arange(n) / SR
    return y * np.minimum(t / 0.004, 1)

def bow(freq_fn, dur, nh=9, att=1.5, rel=1.0, vib=0.0, noise=0.04, rise=None):
    n = int(dur * SR); t = np.arange(n) / SR; f = freq_fn(t) * (1 + vib * np.sin(2 * np.pi * 5.3 * t) * np.minimum(t / 1.0, 1))
    ph = 2 * np.pi * np.cumsum(f) / SR; y = np.zeros(n)
    for h in range(1, nh + 1): y += np.sin(h * ph + h) / h ** 1.15
    nse = fil(rng.normal(0, 1, n), 1500, 4000)
    nl = noise if rise is None else noise * (0.3 + 3 * np.clip(t / dur, 0, 1))
    y += nse * nl
    y *= np.minimum(t / att, 1) * np.minimum((dur - t) / rel, 1) * (1 + 0.05 * np.sin(2 * np.pi * 0.13 * t))
    if rise is not None: y *= 0.15 + 0.85 * np.clip(t / dur, 0, 1) ** 1.5
    return y
const = lambda nm: (lambda t: NOTE[nm] + 0 * t)

# ---- lullaby (cobza: dark soft pluck, doubled)
def cobza(nm, dur): return (pluck(NOTE[nm], dur, 1.5, 0.22, -3) + pluck(NOTE[nm], dur, 1.5, 0.22, 3)) * 0.5
for nm, d in [("A4", 2.2), ("F#4", 2.2), ("D4", 4.0)]: save(f"st-lull-{nm}", cobza(nm, d), 0.7)
q = 60 / 64; m = np.zeros(int((4 * q + 2.5) * SR))
for nm, t0 in [("A4", 0), ("F#4", q), ("D4", 2 * q)]: at(m, cobza(nm, 3.5) * 0.9, t0)
save("st-lullaby-motif", m, 0.7)
# ---- twisted lullaby: violin, A4 F4 Eb4 at 108 BPM (e = eighth), the last note a quarter, slid down into Eb, long bow-catch tail
def vln(fn, dur, att=0.03, rel=0.05, nh=8, vib=0.004):
    n = int(dur * SR); t = np.arange(n) / SR; f = fn(t) * (1 + vib * np.sin(2 * np.pi * 5.6 * t) * np.minimum(t / 0.25, 1))
    ph = 2 * np.pi * np.cumsum(f) / SR; y = sum(np.sin(h * ph) / h ** 0.9 for h in range(1, nh + 1))
    y = y + 0.05 * fil(rng.normal(0, 1, n), 2000, 6500)
    return y * np.minimum(t / att, 1) * np.minimum(np.maximum(dur - t, 0) / rel, 1)
e = 60 / 108 / 2; q2 = 2 * e
a = vln(const("A4"), e + 0.03); f4 = vln(const("F4"), e + 0.03)
# long last note: Eb4, entered by a slide from F4 over 0.16 s, held 2.6 s with the bow catching (tremolo roughness)
ebd = q2 + 2.4
eb = vln(lambda t: np.where(t < 0.16, NOTE["F4"] * (NOTE["Eb4"] / NOTE["F4"]) ** (t / 0.16), NOTE["Eb4"]), ebd, att=0.04, rel=1.2, vib=0.006)
tt = np.arange(len(eb)) / SR; eb = eb * (1 - 0.35 * (np.sin(2 * np.pi * 23 * tt) > 0.7) * (tt > 0.5)) * np.concatenate([np.ones(int(0.5 * SR)), np.linspace(1, 0.55, len(eb) - int(0.5 * SR))])
m = np.zeros(int((2 * e + ebd + 0.3) * SR)); at(m, a * 0.8, 0); at(m, f4 * 0.85, e); at(m, eb, 2 * e)
save("st-twisted-motif", m, 0.7)
# ---- tambal (hammered dulcimer: doubled courses, bright, ringing); sting = dry D4+A3 strike, damped tick = D3 cut short
def tmb(nm, dur, br=0.85): return (pluck(NOTE[nm], dur, 1.0, br, -3) + pluck(NOTE[nm], dur, 1.0, br, 3)) * 0.5
s = tmb("D4", 3.0) + 0.7 * tmb("A3", 3.0) + 0.0; s[: int(0.006 * SR)] *= 1.6; save("st-tambal-sting", s, 0.85)
d = tmb("D3", 0.5, 0.7); save("st-tambal-damped", fade_end(d, 0.12), 0.7)
# ---- strings
save("st-cello", bow(const("D3"), 30), 0.6)
save("st-cello-note", bow(const("D3"), 6, att=0.25, rel=3.0), 0.6)
save("st-viola-eb", bow(const("Eb4"), 20), 0.5)
save("st-viola-rise", bow(const("Eb4"), 6, att=0.2, rel=0.3, noise=0.06, rise=1), 0.6)
save("st-fifth", (bow(const("D3"), 24) + bow(const("A3"), 24) * 0.8), 0.55)
save("st-strings-deb", (bow(const("D3"), 24) + bow(const("A3"), 24) * 0.7 + bow(const("Eb4"), 24) * 0.45), 0.5)
save("st-strings-pad", (bow(const("D3"), 24, att=2.5) + bow(const("A3"), 24, att=2.5) * 0.8 + bow(const("F#4"), 24, att=2.5) * 0.6 + bow(const("D4"), 24, att=2.5) * 0.5), 0.5)
# cobza bed in D major, 64 BPM: one arpeggio per bar (D, Bm, G, A), 4 bars = 15 s, soft plucks
bar = 4 * 60 / 64; g = np.zeros(int((4 * bar + 3) * SR))
for b, ch in enumerate([["D3", "A3", "F#4", "A3"], ["B2", "F#3", "D4", "F#3"], ["G3", "D4", "B3", "D4"], ["A3", "E4", "C#4", "E4"]]):
    for j, nm in enumerate(ch): at(g, cobza(nm, 3.0) * (0.9 - 0.08 * j), b * bar + j * (bar / 4))
save("st-cobza-bed", g[: int(4 * bar * SR)], 0.6)
# frame drum, fingertip tap
t = T(0.5); dr = np.sin(2 * np.pi * (70 + 40 * np.exp(-t / 0.03)) * t) * np.exp(-t / 0.09) + 0.25 * nz(len(t), 200, 900) * np.exp(-t / 0.02); save("st-drum", dr, 0.8)
# nai (pan flute): airy A4 with breath
t = T(7); nai = (np.sin(2 * np.pi * 440 * t * (1 + 0.003 * np.sin(2 * np.pi * 4.8 * t))) + 0.25 * np.sin(2 * np.pi * 880 * t)) * 0.5 + 0.45 * nz(len(t), 1500, 4500) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.4 * t))
save("st-nai", nai * np.minimum(t / 1.2, 1) * np.minimum((7 - t) / 1.8, 1), 0.5)
# violin sting: short high attack, Eb5 + D5 (a close minor second), mf
t = T(1.6); vs = sum(np.sin(2 * np.pi * NOTE[nm] * t * (1 + 0.004 * np.sin(2 * np.pi * 6 * t))) * (1 + 0.5 * np.sin(2 * np.pi * 2 * NOTE[nm] * t)) for nm in ["Eb5", "D5"]) + 0.12 * nz(len(t), 2500, 8000)
save("st-violin-sting", vs * np.minimum(t / 0.012, 1) * np.exp(-t / 0.5), 0.8)
# viola scrape: abrasive bowed noise with a falling pitch
t = T(0.7); sc = (np.sign(np.sin(2 * np.pi * np.cumsum(260 - 80 * t / 0.7) / SR)) * 0.4 + nz(len(t), 1200, 5000)) * np.sin(np.pi * np.clip(t / 0.7, 0, 1)) ** 0.5; save("st-scrape", sc, 0.7)

# ---- fallback sfx
for i, (fr, tau) in enumerate([(2400, 0.006), (3300, 0.005), (1900, 0.007)]):
    t = T(0.14); k = np.sin(2 * np.pi * fr * t) * np.exp(-t / tau) + 0.5 * nz(len(t), 2500, 9000) * np.exp(-t / 0.003); save(f"st-millet-tick-{i + 1}", k, 0.5)
t = T(1.6); save("st-wheat-rush", nz(len(t), 1200, 7500) * (np.sin(np.pi * np.clip(t / 1.6, 0, 1)) ** 0.6) * (0.7 + 0.3 * nz(len(t), None, 40) / 3), 0.5)
t = T(0.5); save("st-cloth-hit", (np.sin(2 * np.pi * 95 * t) * np.exp(-t / 0.07) + 0.8 * nz(len(t), 150, 1200) * np.exp(-t / 0.05)), 0.7)
t = T(1.7); sc = np.zeros(len(t))
for c in range(70): tt0 = rng.uniform(0, 1.55) ** 1.25; at(sc, np.sin(2 * np.pi * rng.uniform(1800, 4200) * T(0.05)) * np.exp(-T(0.05) / 0.006) * rng.uniform(0.2, 1), tt0)
save("st-scatter", sc + 0.08 * nz(len(t), 2000, 9000) * np.exp(-t / 0.4), 0.5)
t = T(1.0); save("st-nail-drag", nz(len(t), 2000, 7500) * np.sin(np.pi * np.clip(t, 0, 1)) ** 0.7 * (0.7 + 0.3 * np.sin(2 * np.pi * 90 * t)), 0.4)
t = T(2.0); lr = np.zeros(len(t))
for c in range(22): tc = c * 0.09 + rng.uniform(0, 0.03); n = T(0.04); at(lr, (np.sin(2 * np.pi * rng.uniform(1500, 3000) * n) + nz(len(n), 2000, 7000)) * np.exp(-n / 0.008) * rng.uniform(0.5, 1), tc)
save("st-latch-rattle", lr, 0.5)
t = T(0.45); save("st-bolt-slide", nz(len(t), 500, 4000) * np.sin(np.pi * np.clip(t / 0.45, 0, 1)) ** 0.6 * (1 + 0.5 * np.sin(2 * np.pi * 70 * t)) + 0.6 * np.sin(2 * np.pi * 180 * t) * np.exp(-t / 0.15), 0.6)
t = T(0.4); save("st-bolt-clack", sum(np.sin(2 * np.pi * fr * t) * np.exp(-t / tau) for fr, tau in [(1800, 0.012), (3500, 0.006), (700, 0.03)]) + nz(len(t), 1500, 8000) * np.exp(-t / 0.004), 0.8)
t = T(1.0); save("st-door-slam", (np.sin(2 * np.pi * 60 * t) * np.exp(-t / 0.18) + 0.9 * nz(len(t), 80, 1800) * np.exp(-t / 0.07) + 0.5 * np.sin(2 * np.pi * 140 * t) * np.exp(-t / 0.1)), 0.95)
t = T(1.6); f = 420 + 160 * np.sin(2 * np.pi * 0.7 * t); cr = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.clip(np.sin(2 * np.pi * 2.3 * t) * np.sin(2 * np.pi * 0.37 * t + 1), 0, 1) * 0.5 + nz(len(t), 300, 900) * 0.4 * np.sin(np.pi * t / 1.6); save("st-door-creak", fil(cr, 100, 2000), 0.5)
t = T(1.5); f = np.interp(t, [0, 0.12, 0.45, 0.8, 1.5], [500, 900, 1000, 700, 450]) * (1 + 0.02 * np.sin(t * 50)); ro = sum(np.sin(h * 2 * np.pi * np.cumsum(f) / SR) / h for h in range(1, 6)) * np.clip(np.sin(np.pi * t / 1.5), 0, 1) ** 0.5 * (0.4 + 0.6 * (np.sin(t * 30) > -0.2)); save("st-rooster", fil(ro, 250, 5000), 0.6)
t = T(0.5); save("st-coffin-tap", np.sin(2 * np.pi * 150 * t) * np.exp(-t / 0.05) + 0.6 * np.sin(2 * np.pi * 330 * t) * np.exp(-t / 0.03) + nz(len(t), 500, 3000) * np.exp(-t / 0.01) * 0.6, 0.8)
t = T(0.4); save("st-bowl-knock", np.sin(2 * np.pi * 260 * t) * np.exp(-t / 0.04) + 0.5 * np.sin(2 * np.pi * 610 * t) * np.exp(-t / 0.025) + nz(len(t), 800, 4000) * np.exp(-t / 0.006) * 0.4, 0.5)
t = T(0.1); save("st-nail-click", np.sin(2 * np.pi * 3200 * t) * np.exp(-t / 0.004) + 0.7 * np.sin(2 * np.pi * 5200 * t) * np.exp(-t / 0.003) + nz(len(t), 3000, 10000) * np.exp(-t / 0.002), 0.9)
t = T(10); save("st-room-tone", nz(len(t), 120, 900) * 0.2 + 0.02 * nz(len(t), 1500, 6000), 0.2)   # filtered noise only (no 50 Hz hum, draft 2)
t = T(2.6); inh = np.clip(np.sin(np.pi * np.clip(t / 1.1, 0, 1)), 0, 1) ** 1.5; exh = np.clip(np.sin(np.pi * np.clip((t - 1.3) / 1.2, 0, 1)), 0, 1) ** 1.3
save("st-breath", nz(len(t), 600, 2600) * (inh * 0.7 + exh) + 0.01 * nz(len(t), None, 400), 0.5)
# the aborted inhale: a sharp breath in that stops dead (hard cut, no tail)
t = T(0.42); inh = nz(len(t), 800, 3500) * np.clip(t / 0.3, 0, 1) ** 1.2; inh[-int(0.004 * SR):] *= 0; save("st-inhale-cut", inh, 0.7)
# grandpa's inhale (full, soft)
t = T(1.1); save("st-inhale", nz(len(t), 500, 2500) * np.sin(np.pi * np.clip(t / 1.1, 0, 1)) ** 1.4, 0.5)
t = T(2.2); so = np.zeros(len(t))
for c in range(55): at(so, nz(int(0.06 * SR), 200, 2500) * np.exp(-T(0.06) / 0.02) * rng.uniform(0.2, 1), rng.uniform(0, 2.0) ** 1.0)
save("st-soil", so * np.sin(np.pi * np.clip(t / 2.2, 0, 1)) ** 0.5 + 0.1 * nz(len(t), 100, 1200) * np.sin(np.pi * np.clip(t / 2.2, 0, 1)), 0.5)
# STAND-IN for L08 (the take out/legend-strigoi/vo/L08.wav is silent after 0.1 s): a breathy whispered cadence of 4 syllable-groups, ~2.4 s
t = T(2.4); ph = np.zeros(len(t))
for a0, a1, f1 in [(0.1, 0.65, 500), (0.75, 1.3, 700), (1.4, 1.65, 450), (1.75, 2.3, 600)]:
    seg = (t >= a0) & (t < a1); e = np.zeros(len(t)); e[seg] = np.sin(np.pi * (t[seg] - a0) / (a1 - a0)) ** 0.8
    ph += (fil(rng.normal(0, 1, len(t)), f1 * 0.8, f1 * 2.5) + 0.6 * fil(rng.normal(0, 1, len(t)), 2500, 6500)) * e
save("st-l08-placeholder", ph, 0.5)
