#!/usr/bin/env python3
# The hums inside the tune, on its own eight notes, with WORLD (pyworld): real voices, our pitch and time. -> out/legend-ph/stems/hum.wav
#   8 the neighbour boy's mother (H102, the voice "mother") | 9 Papa, warm and far away (H101, the voice "father") | 20 one child in the dark hums the two notes he left out (H301, the voice "girl")
import json, os, subprocess
import numpy as np, pyworld as pw
from scipy.io import wavfile
from scipy.ndimage import gaussian_filter1d
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); SR = 44100; TJ = json.load(open(HERE + "/../timing.json")); Q = TJ["cues"]; T0 = {s["shot"]: s["t0"] for s in TJ["shots"]}; B = .5; END = TJ["end"]
TUNE = [(0, 1, 0), (1, .5, 4), (1.5, .5, 7), (2, 1, 9), (3, 1, 7), (4, 1, 4), (5, 1, 5), (6, 2, -1)]; grid = lambda t: np.ceil(t / B - .02) * B; FP = 5.0
def voice(n, a, b):
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{HERE}/{n}.flac", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32).astype(float); f, t = pw.harvest(x, SR, f0_floor=90, f0_ceil=700, frame_period=FP); f = pw.stonemask(x, f, t, SR); sp, ap = pw.cheaptrick(x, f, t, SR), pw.d4c(x, f, t, SR); i, j = int(a * 200), int(b * 200)
    s = sp[i:j]; s = s / np.exp(gaussian_filter1d(np.log(s.sum(1, keepdims=True)), 12, axis=0)) ; return s, ap[i:j]
V = {"L": voice("H301", .55, 2.3), "M": voice("H102", .15, 1.5), "P": voice("H101", .1, .6)}; out = np.zeros(int(END * SR)); rs = np.random.RandomState(4)
def sing(who, base, a, b, db, seed=0, air=0.):
    """from the tune's place at second a (grid of the part) to b"""
    p0, p1 = a if isinstance(a, tuple) else (a, a); g = grid(p0); sp, ap = V[who]; n = int((b - p1) * 200); t = p1 + np.arange(n) / 200; f, e = np.zeros(n), np.zeros(n)
    for i, u in enumerate(t):
        if u < g: continue
        q = ((u - g) / B) % 8; k = max(j for j, v in enumerate(TUNE) if v[0] <= q + 1e-6); s, d, m = TUNE[k]; w = (q - s) * B; D = d * B; f[i] = base + m + .22 * np.sin(k * 5.1 + seed); e[i] = min(1, w / .06) * min(1, max(0, (D - w)) / .07) * (1 - .3 * w / D) * (1 if d >= 1 else .85)
    f = np.where(f > 0, f, base); f = gaussian_filter1d(f, 5) + .16 * np.sin(2 * np.pi * 4.9 * t) + gaussian_filter1d(rs.randn(n), 14) * .5; hz = 440 * 2 ** ((f - 69) / 12); L = len(sp); pos = np.abs((np.arange(n) * .8 + seed * 37) % (2 * L - 2) - (L - 1)).astype(int); pos = np.clip(L - 1 - pos, 0, L - 1)
    y = pw.synthesize(hz.astype(float), np.ascontiguousarray(sp[pos]), np.ascontiguousarray(np.clip(ap[pos] + air, 0, 1)), SR, FP); en = np.interp(np.arange(len(y)) / SR, np.arange(n) / 200, gaussian_filter1d(e, 2)); y = y * en; y = y / (np.sqrt((y ** 2).mean() / max(.01, (en ** 2).mean())) + 1e-9) * 10 ** (db / 20); i = int(p1 * SR); m = min(len(y), len(out) - i); fo = int(.03 * SR); y[m - fo:m] *= np.linspace(1, 0, fo); out[i:i + m] += y[:m]
sing("M", 69, T0[8], T0[9], -23, 2); sing("P", 57, T0[9], T0[10], -21, 3)
def two(t, db):   # A ... C#: the first two notes, a child far down the tunnel, never the third
    global grid; g0, tn = grid, TUNE[:]; TUNE[:] = [(0, 1.6, 0), (1.6, 2.4, 4), (4, 4, -60)]; grid = lambda x: x; sing("L", 69, t, t + 2.0, db, 1, .05); TUNE[:] = tn; grid = g0
VE = TJ["lines"]["L24"]["voEnd"]; two(min(VE + .55, END - 2.02), -25)
n = int(1.6 * SR); ir = rs.randn(n) * np.exp(-np.arange(n) / SR * 4); ir /= np.sqrt((ir ** 2).sum()); w = np.fft.irfft(np.fft.rfft(out, 2 * len(out)) * np.fft.rfft(ir, 2 * len(out)))[:len(out)]; out = out + .4 * w; os.makedirs(ROOT + "/out/legend-ph/stems", exist_ok=True); wavfile.write(ROOT + "/out/legend-ph/stems/hum.wav", SR, np.stack([out, out], 1).astype(np.float32)); print("hum ok, peak", round(20 * np.log10(np.abs(out).max()), 1))
