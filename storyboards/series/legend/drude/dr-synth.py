#!/usr/bin/env python3
"""Exact-pitch music pieces and fallback sounds for the Drude draft, synthesised (numpy only, deterministic).
  python3 storyboards/series/legend/drude/dr-synth.py out/legend-drude/synth
A generative model can not hold a pitch, so the motif notes Sol specified (SOL-MUSIC.md) are made here:
  dr-zither-motif   F#4 A4 E4 D4 at 80 BPM (eighth, eighth, dotted quarter, eighth = 2.25 s), legato, soft attack
  dr-hackbrett-motif the same rhythm at 60 BPM (3.0 s), felt hammer, doubled courses, last D4 25 cents flat, damped at its written end
  dr-zither-note / dr-dulcimer-note / dr-dyad (D3+A3) / dr-add6 (D3 A3 B3 F#4) / dr-guitar-bed / dr-cello (D3) / dr-viola-glide (E4 -> Eb4)
Fallback (used by dr-mix.mjs only when the generated take of the same id dr-* is missing): breath, hair hiss, mattress creak, keyhole click,
  knock, brush scrape, gate creak, birds, room tone, wind, cloth rasp."""
import sys, os, wave
import numpy as np
SR = 44100
rng = np.random.default_rng(29)
out = sys.argv[1] if len(sys.argv) > 1 else "out/legend-drude/synth"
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

def env(n, a, d=None):
    t = np.arange(n) / SR; e = np.minimum(t / max(a, 1e-3), 1.0)
    if d: e = e * np.exp(-t / d)
    return e

def pluck(freq, dur, decay=1.2, bright=0.5, cents=0.0):
    f = freq * 2 ** (cents / 1200); n = int(dur * SR); N = max(2, int(SR / f)); buf = rng.uniform(-1, 1, N)
    buf = fil(buf, None, 800 + 5000 * bright) if N > 8 else buf
    y = np.zeros(n); k = 0; damp = 0.5 - 0.0035 * (1 - bright)
    fr = SR / f; N = int(fr); frac = fr - N
    b = list(buf[:N]) if len(buf) >= N else list(np.resize(buf, N))
    for i in range(n):
        y[i] = b[k]; nxt = b[(k + 1) % N]; b[k] = (b[k] * (1 - 0.5) + nxt * 0.5) * (1 - 1.0 / (decay * f) * 0.9); k = (k + 1) % N
    return y * env(n, 0.004)

def at(buf, x, t):
    i = int(t * SR); buf[i:i + len(x)] += x[: max(0, len(buf) - i)]

def fade_end(x, d):
    n = int(d * SR); x = x.copy(); x[-n:] *= np.linspace(1, 0, n); return x

NOTE = lambda name: {"D3": 146.83, "A3": 220.0, "B3": 246.94, "D4": 293.66, "E4": 329.63, "Eb4": 311.13, "F#4": 369.99, "A4": 440.0, "G3": 196.0, "E3": 164.81, "F#3": 185.0, "B2": 123.47}[name]

# ---- motifs
def motif(bpm, kind):
    e = 60 / bpm / 2; durs = [e, e, 3 * e, e]; names = ["F#4", "A4", "E4", "D4"]; buf = np.zeros(int((sum(durs) + 2.5) * SR)); t = 0
    for i, (nm, d) in enumerate(zip(names, durs)):
        last = i == 3; cents = -25 if (kind == "hack" and last) else 0
        if kind == "zither":
            x = pluck(NOTE(nm), d + 1.6, 1.6, 0.35) * 0.9
        else:
            x = (pluck(NOTE(nm), d + 1.6, 1.1, 0.8, cents - 2) + pluck(NOTE(nm), d + 1.6, 1.1, 0.8, cents + 2)) * 0.5
            x[: int(0.01 * SR)] *= 1.5
            if last: x = x[: int((d + 0.05) * SR)]; x = fade_end(x, 0.06)   # damped at its written end
        at(buf, x * 0.9, t); t += d
    return buf
save("dr-zither-motif", motif(80, "zither"))
save("dr-hackbrett-motif", motif(60, "hack"))
save("dr-zither-note", pluck(NOTE("A4"), 2.8, 1.8, 0.3))
save("dr-dulcimer-note", (pluck(NOTE("A4"), 2.2, 1.0, 0.8, -2) + pluck(NOTE("A4"), 2.2, 1.0, 0.8, 2)) * 0.5)
# ---- guitar (nylon: darker)
def gtr(nm, dur=3.5): return pluck(NOTE(nm), dur, 1.4, 0.2)
d = np.zeros(int(4.5 * SR)); at(d, gtr("D3"), 0); at(d, gtr("A3"), 0.05); save("dr-dyad", d)
a = np.zeros(int(5.5 * SR)); [at(a, gtr(nm, 4), 0.045 * i) for i, nm in enumerate(["D3", "A3", "B3", "F#4"])]; save("dr-add6", a)
# fingerpicked D major, 80 BPM, one open voicing per bar: D, Bm7, G, A (4 bars = 12 s)
bar = 3.0; g = np.zeros(int((4 * bar + 3) * SR))
for b, ch in enumerate([["D3", "A3", "F#4"], ["B2", "F#3", "D4"], ["G3", "D4", "B3"], ["A3", "E4", "A4"]]):
    for j, nm in enumerate(ch): at(g, gtr(nm, 3.2) * (0.9 - 0.1 * j), b * bar + j * 0.75 + 0.0)
save("dr-guitar-bed", g[: int(4 * bar * SR)])
# ---- bowed strings (additive, no vibrato, slow attack)
def bow(freq_fn, dur, nh=9):
    n = int(dur * SR); t = np.arange(n) / SR; f = freq_fn(t); ph = 2 * np.pi * np.cumsum(f) / SR; y = np.zeros(n)
    for h in range(1, nh + 1): y += np.sin(h * ph + h) / h ** 1.15
    y += fil(rng.normal(0, 1, n), 1500, 4000) * 0.04
    y *= np.minimum(t / 1.5, 1) * np.minimum((dur - t) / 1.0, 1) * (1 + 0.05 * np.sin(2 * np.pi * 0.13 * t))
    return y
save("dr-cello", bow(lambda t: NOTE("D3") + 0 * t, 30), 0.6)
save("dr-viola-eb", bow(lambda t: NOTE("Eb4") + 0 * t, 20), 0.5)
save("dr-viola-glide", bow(lambda t: np.interp(t, [0, 2.5, 6.5, 100], [NOTE("E4"), NOTE("E4"), NOTE("Eb4"), NOTE("Eb4")]), 18), 0.5)

# ---- fallback sfx
def nz(n, lo=None, hi=None): return fil(rng.normal(0, 1, n), lo, hi)
t = np.arange(int(4.4 * SR)) / SR
inh = np.clip(np.sin(np.pi * np.clip(t / 1.2, 0, 1)), 0, 1) ** 1.5; exh = np.clip(np.sin(np.pi * np.clip((t - 1.7) / 1.9, 0, 1)), 0, 1) ** 1.3
save("dr-breath", fil(rng.normal(0, 1, len(t)), 700, 2600) * (inh * 0.7 + exh) + 0.01 * nz(len(t), None, 400), 0.5)
t = np.arange(int(1.9 * SR)) / SR; save("dr-hair-hiss", nz(len(t), 3000, 9000) * np.sin(np.pi * t / 1.9) ** 2 * (1 + 0.3 * np.sin(t * 40)), 0.35)
t = np.arange(int(3.6 * SR)) / SR; f = 420 + 160 * np.sin(2 * np.pi * 0.7 * t) + 100 * t; am = np.clip(np.sin(2 * np.pi * 2.3 * t) * np.sin(2 * np.pi * 0.37 * t + 1), 0, 1)
cr = np.sin(2 * np.pi * np.cumsum(f) / SR) * am * 0.5 + nz(len(t), 300, 700) * 0.6 * np.sin(np.pi * t / 3.6) ** 0.7
save("dr-mattress-creak", fil(cr, 100, 2000), 0.5)
t = np.arange(int(0.4 * SR)) / SR; ck = sum(np.sin(2 * np.pi * fr * t) * np.exp(-t / tau) for fr, tau in [(2100, 0.012), (3700, 0.008), (5600, 0.005), (900, 0.02)])
ck[: 40] *= 0.3; ck2 = np.zeros_like(ck); ck2[int(0.09 * SR):] = ck[: len(ck) - int(0.09 * SR)] * 0.6; save("dr-keyhole-click", ck + ck2, 0.7)
for i, base in enumerate([172, 188]):
    t = np.arange(int(0.7 * SR)) / SR; k = (np.sin(2 * np.pi * base * t) * np.exp(-t / 0.05) + 0.6 * np.sin(2 * np.pi * base * 2.4 * t) * np.exp(-t / 0.03)) + nz(len(t), 800, 3500) * np.exp(-t / 0.012) * 0.8
    save(f"dr-knock-{i + 1}", k, 0.9)
t = np.arange(int(2.6 * SR)) / SR; st = sum(np.clip(np.sin(np.pi * np.clip((t - a0) / 0.6, 0, 1)), 0, 1) for a0 in [0.1, 0.75, 1.4, 2.0])
save("dr-brush-scrape", nz(len(t), 900, 5500) * st * (0.6 + 0.4 * nz(len(t), None, 60) / 3), 0.4)
t = np.arange(int(1.6 * SR)) / SR; f = np.interp(t, [0, 0.5, 1.1, 1.6], [420, 880, 640, 500]) * (1 + 0.02 * np.sin(t * 90)); g = sum(np.sin(h * 2 * np.pi * np.cumsum(f) / SR) / h for h in range(1, 6))
save("dr-gate-creak", fil(g * np.sin(np.pi * t / 1.6) ** 0.8 * (0.6 + 0.4 * np.sin(t * 37) ** 2), 200, 4000), 0.45)
t = np.arange(int(9 * SR)) / SR; b = np.zeros(len(t))
for c in range(26):
    t0 = rng.uniform(0, 8.4); d = rng.uniform(0.08, 0.22); f0 = rng.uniform(2600, 5200); n = int(d * SR); tt = np.arange(n) / SR
    at(b, np.sin(2 * np.pi * (f0 * tt + 900 * np.sin(2 * np.pi * rng.uniform(8, 18) * tt) * tt)) * np.sin(np.pi * tt / d) * rng.uniform(0.2, 0.6), t0)
save("dr-birds", b, 0.35)
t = np.arange(int(10 * SR)) / SR; save("dr-room-tone", nz(len(t), 40, 700) * 0.2 + 0.03 * np.sin(2 * np.pi * 50 * t) + 0.02 * nz(len(t), 1500, 6000), 0.25)
t = np.arange(int(9 * SR)) / SR; save("dr-wind", nz(len(t), 80, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.17 * t + 1) * np.sin(2 * np.pi * 0.07 * t)), 0.3)
t = np.arange(int(0.6 * SR)) / SR; save("dr-cloth-rasp", nz(len(t), 2500, 7000) * np.sin(np.pi * t / 0.6) ** 2, 0.3)
