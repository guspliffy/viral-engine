#!/usr/bin/env python3
"""Sol's cues (SOL-MUSIC.md) and the sound effects of the La Llorona draft, synthesised (numpy only, deterministic, our own sound).
  python3 storyboards/series/legend/llorona/ll-synth.py out/legend-llorona/synth
Theme = the traditional tune's opening contour in A minor, 3/4, quarter = 80 BPM (750 ms): pickup E4 E4 (1/2 each), bar 1 C4 E4 E4 E4
(1/2 1/2 1 1), bar 2 G4 F4 (1 2), bar 3 E4 G4 F4 (1/2 1/2 2). Requinto + guitarron = damped Karplus-Strong plucks (+-3 velocity, +-8 ms timing).
Bowed tones = six mellow harmonics. Mobile = decaying sines at 1x and 2.76x (decay 180 / 65 ms). The monitor cry is NOT synthesised from
nothing: it is the cry take (vo/L33.wav) and the cry refs (engine/voice/targets/llorona-cry-{1,2}-clean.wav), band-passed 420-2700 Hz,
lightly saturated, with hiss at -34 dB."""
import sys, os, wave
import numpy as np
SR = 44100
rng = np.random.default_rng(29)
out = sys.argv[1] if len(sys.argv) > 1 else "out/legend-llorona/synth"
os.makedirs(out, exist_ok=True)

def save(name, x, peak=0.8):
    x = np.asarray(x, dtype=np.float64); m = np.max(np.abs(x)) or 1; x = x / m * peak
    with wave.open(f"{out}/{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())
    print(name, round(len(x) / SR, 2), "s")

def load(p):
    w = wave.open(p); a = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float64) / 32768; sr = w.getframerate()
    if w.getnchannels() > 1: a = a.reshape(-1, w.getnchannels()).mean(1)
    if sr != SR: a = np.interp(np.arange(int(len(a) * SR / sr)) / SR * sr, np.arange(len(a)), a)
    return a

def fil(x, lo=None, hi=None, order=4):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); m = np.ones_like(f)
    if lo: m *= 1 / (1 + (lo / np.maximum(f, 1)) ** order)
    if hi: m *= 1 / (1 + (f / hi) ** order)
    return np.fft.irfft(X * m, len(x))

def nz(n, lo=None, hi=None): return fil(rng.normal(0, 1, n), lo, hi)
def tt(d): return np.arange(int(d * SR)) / SR
def at(buf, x, t):
    i = max(0, int(t * SR))
    if i < len(buf): buf[i:i + len(x)] += x[: max(0, len(buf) - i)]
def fade_end(x, d):
    n = int(d * SR); x = x.copy(); x[-n:] *= np.linspace(1, 0, n); return x
HZ = {"A2": 110.0, "A3": 220.0, "D3": 146.83, "D4": 293.66, "C4": 261.63, "E4": 329.63, "F4": 349.23, "G4": 392.0, "E3": 164.81, "Bb3": 233.08, "A4": 440.0, "E5": 659.25, "C5": 523.25}

def pluck(freq, dur, decay=1.2, bright=0.4, vel=1.0):
    n = int(dur * SR); fr = SR / freq; N = int(fr); b = fil(rng.uniform(-1, 1, N), None, 900 + 5000 * bright); b = b / (np.abs(b).max() or 1)
    y = np.zeros(n); k = 0; g = 1 - 1.0 / (decay * freq) * 0.9
    for i in range(n):
        y[i] = b[k]; b[k] = (b[k] + b[(k + 1) % N]) * 0.5 * g; k = (k + 1) % N
    return y * vel * np.minimum(np.arange(n) / (0.004 * SR), 1)

def bow(freq, dur, att=1.2, rel=1.0, vib=0.0, nh=6):
    t = tt(dur); f = freq * (1 + vib * np.sin(2 * np.pi * 5.2 * t) * np.minimum(t / 1.0, 1)); ph = 2 * np.pi * np.cumsum(f) / SR; y = np.zeros(len(t))
    for h in range(1, nh + 1): y += np.sin(h * ph + h) / h ** 1.3
    y += fil(rng.normal(0, 1, len(t)), 1200, 3500) * 0.015
    return y * np.minimum(t / att, 1) * np.minimum((dur - t) / rel, 1) * (1 + 0.04 * np.sin(2 * np.pi * 0.13 * t))

def jit(): return rng.uniform(-0.008, 0.008)
BEAT = 0.75
THEME = [("E4", 0.5), ("E4", 0.5), ("C4", 0.5), ("E4", 0.5), ("E4", 1), ("E4", 1), ("G4", 1), ("F4", 2), ("E4", 0.5), ("G4", 0.5), ("F4", 2)]

# ---- warm requinto + guitarron (11.40-27.10): phrase at 12.00 (the pickup starts the file)
buf = np.zeros(int(11 * SR)); t = 0.0
for nm, d in THEME:
    at(buf, pluck(HZ[nm], d * BEAT + 1.4, 1.3, 0.35, 1 + rng.uniform(-0.03, 0.03)) * 0.9, max(0, t + jit())); t += d * BEAT
for nm, tb in [(("A2", "A3"), 0.75), (("D3", "D4"), 3.0), (("D3", "D4"), 5.25)]:
    for q in nm: at(buf, fade_end(pluck(HZ[q], 0.25, 0.9, 0.15, 0.9), 0.05) * 1.1, tb + jit())
save("ll-theme-warm", buf)
# draft 2 (SHOTS v4): ONE phrase (pickup, bar 1, bar 2: E4 E4 C4 E4 E4 E4 G4 F4) at 10.86, no repeat; the guitarron downbeats are their own hits
buf = np.zeros(int(8 * SR)); t = 0.0
for nm, d in THEME[:8]:
    at(buf, pluck(HZ[nm], d * BEAT + 1.4, 1.3, 0.35, 1 + rng.uniform(-0.03, 0.03)) * 0.9, max(0, t + jit())); t += d * BEAT
save("ll-requinto-phrase", buf)
for nm, q2 in [("a", ("A2", "A3")), ("d", ("D3", "D4"))]:
    buf = np.zeros(int(0.6 * SR))
    for q in q2: at(buf, fade_end(pluck(HZ[q], 0.25, 0.9, 0.15, 0.9), 0.05) * 1.1, 0.0 + jit() + 0.01)
    save("ll-guitarron-" + nm, buf)
# reprise at 21.00: the pickup and C4 only
buf = np.zeros(int(3 * SR))
for nm, tb in [("E4", 0.0), ("E4", 0.375), ("C4", 0.75)]: at(buf, pluck(HZ[nm], 1.8, 1.3, 0.35, 0.95) * 0.9, tb + jit())
save("ll-pickup-c4", buf)
# ---- bowed (pp, 250-800 Hz audible in mono)
save("ll-bow-e3", bow(HZ["E3"], 40, 1.5, 1.0), 0.6)
save("ll-bow-bb3", bow(HZ["Bb3"], 40, 2.0, 1.0), 0.5)
save("ll-bow-f4", bow(HZ["F4"], 8, 1.8, 1.5, 0.004), 0.5)
save("ll-bow-e3-short", bow(HZ["E3"], 6, 1.0, 1.0), 0.6)
# solo violin, the theme at 60 BPM (quarter = 1 s), 120 ms bow attack, one 700 ms reverb tail
vb = np.zeros(int(13 * SR)); t = 0.0
for nm, d in THEME:
    x = bow(HZ[nm] * 2 if HZ[nm] < 250 else HZ[nm], d * 1.0 + 0.35, 0.12, 0.25, 0.006, 8); at(vb, x * 0.9, t); t += d * 1.0
tail = np.zeros(len(vb))
for dl, g in [(0.11, 0.5), (0.23, 0.4), (0.37, 0.3), (0.52, 0.2), (0.7, 0.12)]:
    i = int(dl * SR); tail[i:] += vb[: len(vb) - i] * g
save("ll-violin-theme", vb + fil(tail, 300, 3000), 0.6)
# crib mobile: decaying sines at 1x and 2.76x (180 / 65 ms), the theme's pickup + first note an octave up at 80 BPM
def mob(freq, cents=0.0, d=0.18):
    f = freq * 2 ** (cents / 1200); t = tt(0.9); return (np.sin(2 * np.pi * f * t) * np.exp(-t / d) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.065)) * np.minimum(t / 0.003, 1)
buf = np.zeros(int(3 * SR))
for nm, tb in [("E5", 0.0), ("E5", 0.375), ("C5", 0.75)]: at(buf, mob(HZ[nm]), tb)
save("ll-mobile-up", buf)
buf = np.zeros(int(2.2 * SR))   # broken mobile, 40 BPM: E5 92.20, E5 92.95, C5 93.70, 180 ms each, detuned -9 / +7 / -18 cents
for nm, tb, c in [("E5", 0.0, -9), ("E5", 0.75, 7), ("C5", 1.5, -18)]: at(buf, fade_end(mob(HZ[nm], c, 0.18)[: int(0.5 * SR)], 0.3), tb)
save("ll-mobile-broken", buf)
# run pulse: 90 ms bowed attacks E3 / Bb3
def hit(f): t = tt(0.4); return bow(f, 0.4, 0.015, 0.25, 0, 6) * np.exp(-np.maximum(t - 0.09, 0) / 0.08)
save("ll-pulse-e3", hit(HZ["E3"])); save("ll-pulse-bb3", hit(HZ["Bb3"]))
buf = np.zeros(int(2.6 * SR)); at(buf, pluck(HZ["A3"], 2.2, 1.6, 0.3, 0.8), 0); at(buf, pluck(HZ["E4"], 2.2, 1.6, 0.3, 0.7), 0.03); save("ll-requinto-a3e4", buf)   # rings 1.8 s
save("ll-requinto-c4", pluck(HZ["C4"], 2.5, 1.4, 0.3, 0.9))

# ---- room beds and sound design
t = tt(10); save("ll-tree-buzz", 0.5 * np.sin(2 * np.pi * 120 * t) + 0.25 * np.sin(2 * np.pi * 360 * t) + 0.05 * nz(len(t), 2000, 6000), 0.2)
save("ll-wind", nz(len(tt(9)), 80, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.17 * tt(9) + 1) * np.sin(2 * np.pi * 0.07 * tt(9))), 0.3)
g = np.zeros(int(0.9 * SR)); sc = fil(nz(len(g), 1200, 6000) * np.sin(np.pi * np.clip(tt(0.9) / 0.35, 0, 1)) ** 2, None, None); at(g, sc[: int(0.35 * SR)], 0)
g2 = g.copy(); at(g2, g[: int(0.35 * SR)] * 0.5, 0.075); at(g2, g[: int(0.35 * SR)] * 0.3, 0.13); save("ll-grit", g2, 0.4)
t = tt(10); save("ll-river", fil(rng.normal(0, 1, len(t)), 200, 3500) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.31 * t)), 0.3)
t = tt(10); save("ll-bedroom-tone", nz(len(t), 40, 600) * 0.3 + 0.02 * np.sin(2 * np.pi * 55 * t), 0.2)
t = tt(10); save("ll-heater", (0.6 * np.sin(2 * np.pi * 96 * t) + 0.3 * np.sin(2 * np.pi * 192 * t) + 0.5 * nz(len(t), 300, 2500)) * (1 + 0.1 * np.sin(2 * np.pi * 1.6 * t)), 0.3)
t = tt(12); r = rng.normal(0, 1, len(t)); save("ll-rain-open", fil(r, 400, 9000) * (0.8 + 0.2 * nz(len(t), None, 8)), 0.3)
save("ll-rain-glass", fil(r, 120, 900) * 1.2, 0.3)
t = tt(10); save("ll-hiss", nz(len(t), 3000, 9000) * 0.5 + 0.1 * nz(len(t), 600, 2500), 0.15)
# one pair of breath grains: 36 ms + 24 ms, onsets 110 ms apart (first = handling noise, 73.85 = midnight, last = the speaker shutting off)
buf = np.zeros(int(0.3 * SR))
for tb, d in [(0.0, 0.036), (0.11, 0.024)]: x = nz(int(d * SR), 500, 3500) * np.hanning(int(d * SR)); at(buf, x, tb)
save("ll-grains", buf, 0.5)
t = tt(0.18); save("ll-tick", (np.sin(2 * np.pi * 2800 * t) * np.exp(-t / 0.012) + 0.4 * nz(len(t), 3000, 8000) * np.exp(-t / 0.006)), 0.5)   # water tick on the drop
t = tt(0.045); save("ll-static", nz(len(t), 300, 8000) * np.hanning(len(t)), 0.9)   # 45 ms static burst
t = tt(0.5); save("ll-latch", np.sin(2 * np.pi * 1900 * t) * np.exp(-t / 0.01) + 0.7 * np.sin(2 * np.pi * 140 * t) * np.exp(-t / 0.08) + 0.5 * nz(len(t), 500, 5000) * np.exp(-t / 0.02), 0.7)
t = tt(0.25); save("ll-tap", np.sin(2 * np.pi * 420 * t) * np.exp(-t / 0.03) + 0.4 * nz(len(t), 800, 4000) * np.exp(-t / 0.01), 0.35)   # soft plastic tap
t = tt(0.9); save("ll-foot", nz(len(t), 80, 1800) * np.exp(-t / 0.07) + 0.5 * nz(len(t), 1800, 5000) * np.exp(-t / 0.02) + 0.3 * np.sin(2 * np.pi * 70 * t) * np.exp(-t / 0.1), 0.6)   # damp bare-foot contact
t = tt(0.5); save("ll-footfall", np.sin(2 * np.pi * 85 * t) * np.exp(-t / 0.05) + 0.5 * nz(len(t), 150, 1500) * np.exp(-t / 0.03), 0.7)
t = tt(1.5); save("ll-door-thud", (np.sin(2 * np.pi * 62 * t) * np.exp(-t / 0.18) + 0.7 * nz(len(t), 60, 600) * np.exp(-t / 0.06) + 0.3 * nz(len(t), 800, 3000) * np.exp(-t / 0.01)), 0.9)
t = tt(0.4); save("ll-drip", np.sin(2 * np.pi * np.interp(t, [0, 0.06], [900, 1900]) * t) * np.exp(-t / 0.05) * 0.8 + 0.2 * nz(len(t), 1500, 6000) * np.exp(-t / 0.02), 0.4)
t = tt(2.5); save("ll-wet-curtain", nz(len(t), 200, 2500) * (np.sin(np.pi * t / 2.5) ** 2) * (0.6 + 0.4 * np.sin(2 * np.pi * 1.3 * t)), 0.3)
t = tt(1.6); ex = np.sin(np.pi * np.clip(t / 1.6, 0, 1)) ** 1.5; save("ll-baby-exhale", fil(rng.normal(0, 1, len(t)), 600, 3000) * ex * 0.5 + 0.2 * np.sin(2 * np.pi * 330 * t) * ex * (0.5 + 0.5 * np.sin(2 * np.pi * 5 * t)), 0.25)
t = tt(0.6); save("ll-fingertip", fil(rng.normal(0, 1, len(t)), 500, 4000) * np.exp(-t / 0.15) * (1 + 0.5 * np.sin(2 * np.pi * 30 * t)) + 0.6 * np.sin(2 * np.pi * 1500 * t) * np.exp(-t / 0.01), 0.4)   # wet fingertip release
t = tt(0.2); save("ll-bead", np.sin(2 * np.pi * 2300 * t) * np.exp(-t / 0.012) + 0.5 * np.sin(2 * np.pi * 3700 * t) * np.exp(-t / 0.006), 0.4)   # a tiny wooden bead click
# the monitor cry: the take + the refs, band-passed 420-2700 Hz, light saturation, hiss at -34 dB
def monitor(x):
    y = fil(x, 420, 2700); y = np.tanh(2.0 * y / (np.abs(y).max() or 1)) ; y = y + 10 ** (-34 / 20) * nz(len(y), 2500, 9000) * 3; return y
ref = np.concatenate([load("engine/voice/targets/llorona-cry-1-clean.wav"), np.zeros(int(0.6 * SR)), load("engine/voice/targets/llorona-cry-2-clean.wav")])
save("ll-cry-bed", monitor(ref), 0.8)       # intermittent sobs under the monitor
save("ll-cry-take", monitor(load("out/legend-llorona/vo/L33.wav")), 0.8)   # L33 "Ay... mis hijos..." through the speaker
# ---- draft 3 (SHOTS v6): the scream in the room (the same voice as the monitor: sharp attack, thin distant tail, midrange only), the door swish, the crib creak, the water through the sash, a far splash
seg = ref[: int(2.2 * SR)]; h = int(0.45 * SR); e2 = np.convolve(seg ** 2, np.ones(h), "valid"); i0 = int(np.argmax(e2)); sc = monitor(seg[i0:i0 + h]) * np.hanning(2 * h)[h:].clip(0.02, 1) ** 0.5
sc = sc * np.minimum(1, np.arange(len(sc)) / (0.003 * SR)); buf = np.zeros(int(0.9 * SR)); at(buf, sc, 0.0)
for dly, g in [(0.13, 0.25), (0.24, 0.14), (0.38, 0.08)]: at(buf, fil(sc, 500, 1500) * g, dly)
save("ll-scream", buf, 0.8)
t = tt(0.5); save("ll-swish", nz(len(t), 400, 4000) * np.sin(np.pi * t / 0.5) ** 2, 0.5)
t = tt(0.5); save("ll-creak", (np.sin(2 * np.pi * np.interp(t, [0, 0.5], [170, 240]) * t) + 0.5 * np.sin(2 * np.pi * np.interp(t, [0, 0.5], [340, 480]) * t)) * np.sin(np.pi * t / 0.5) ** 2 * (0.6 + 0.4 * np.sin(2 * np.pi * 22 * t)), 0.25)
t = tt(0.9); save("ll-rush", nz(len(t), 150, 1800) * np.sin(np.pi * np.clip(t / 0.9, 0, 1)) ** 2 * (1 - 0.4 * t / 0.9), 0.5)
t = tt(0.7); save("ll-splash", nz(len(t), 300, 3500) * np.exp(-t / 0.12) + 0.3 * np.sin(2 * np.pi * np.interp(t, [0, 0.3], [500, 1300]) * t) * np.exp(-t / 0.08), 0.5)
