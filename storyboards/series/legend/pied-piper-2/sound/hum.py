#!/usr/bin/env python3
# The hums: the film's own two voices (VoxCPM2 takes H301 of Lena, H102 of Mama) laid on the eight notes with WORLD (pyworld): their own timbre, our pitch and time. -> out/legend-pp/stems/hum.wav
#   10 Lena alone, then Mama joins an octave lower | 11 Mama, over the brush, until Lena speaks | 14 Mama again, after "my darling"
import json, os, subprocess
import numpy as np, pyworld as pw
from scipy.io import wavfile
from scipy.ndimage import gaussian_filter1d
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); SR = 44100; TJ = json.load(open(HERE + "/../timing.json")); Q = TJ["cues"]; T0 = {s["shot"]: s["t0"] for s in TJ["shots"]}; B = .5; END = TJ["end"]
TUNE = [(0, 1, 0), (1, .5, 4), (1.5, .5, 7), (2, 1, 9), (3, 1, 7), (4, 1, 4), (5, 1, 5), (6, 2, -1)]; grid = lambda t: np.ceil(t / B - .02) * B; FP = 5.0
def voice(n, a, b):
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{HERE}/{n}.flac", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32).astype(float); f, t = pw.harvest(x, SR, f0_floor=90, f0_ceil=700, frame_period=FP); f = pw.stonemask(x, f, t, SR); sp, ap = pw.cheaptrick(x, f, t, SR), pw.d4c(x, f, t, SR); i, j = int(a * 200), int(b * 200)
    s = sp[i:j]; s = s / np.exp(gaussian_filter1d(np.log(s.sum(1, keepdims=True)), 12, axis=0)) ; return s, ap[i:j]
V = {"L": voice("H301", .55, 2.3), "M": voice("H102", .15, 1.5)}; out = np.zeros(int(END * SR)); rs = np.random.RandomState(4)
def sing(who, base, a, b, db, seed=0, air=0.):
    """from the tune's place at second a (grid of the part) to b"""
    p0, p1 = a if isinstance(a, tuple) else (a, a); g = grid(p0); sp, ap = V[who]; n = int((b - p1) * 200); t = p1 + np.arange(n) / 200; f, e = np.zeros(n), np.zeros(n)
    for i, u in enumerate(t):
        if u < g: continue
        q = ((u - g) / B) % 8; k = max(j for j, v in enumerate(TUNE) if v[0] <= q + 1e-6); s, d, m = TUNE[k]; w = (q - s) * B; D = d * B; f[i] = base + m + .22 * np.sin(k * 5.1 + seed); e[i] = min(1, w / .06) * min(1, max(0, (D - w)) / .07) * (1 - .3 * w / D) * (1 if d >= 1 else .85)
    f = np.where(f > 0, f, base); f = gaussian_filter1d(f, 5) + .16 * np.sin(2 * np.pi * 4.9 * t) + gaussian_filter1d(rs.randn(n), 14) * .5; hz = 440 * 2 ** ((f - 69) / 12); L = len(sp); pos = np.abs((np.arange(n) * .8 + seed * 37) % (2 * L - 2) - (L - 1)).astype(int); pos = np.clip(L - 1 - pos, 0, L - 1)
    y = pw.synthesize(hz.astype(float), np.ascontiguousarray(sp[pos]), np.ascontiguousarray(np.clip(ap[pos] + air, 0, 1)), SR, FP); en = np.interp(np.arange(len(y)) / SR, np.arange(n) / 200, gaussian_filter1d(e, 2)); y = y * en; y = y / (np.sqrt((y ** 2).mean() / max(.01, (en ** 2).mean())) + 1e-9) * 10 ** (db / 20); i = int(p1 * SR); m = min(len(y), len(out) - i); fo = int(.03 * SR); y[m - fo:m] *= np.linspace(1, 0, fo); out[i:i + m] += y[:m]
sing("L", 69, T0[10], T0[11], -27, 1, .05); sing("M", 57, (T0[10], Q["lips10"]), T0[11], -27, 2); sing("M", 57, T0[11], Q["stop11"], -22.5, 3); sing("M", 57, (Q["out14"], Q["kneel14"] + .6), T0[15], -23, 4)
n = int(.9 * SR); ir = rs.randn(n) * np.exp(-np.arange(n) / SR * 6); ir /= np.sqrt((ir ** 2).sum()); w = np.fft.irfft(np.fft.rfft(out, 2 * len(out)) * np.fft.rfft(ir, 2 * len(out)))[:len(out)]; out = out + .2 * w; os.makedirs(ROOT + "/out/legend-pp/stems", exist_ok=True); wavfile.write(ROOT + "/out/legend-pp/stems/hum.wav", SR, np.stack([out, out], 1).astype(np.float32)); print("hum ok, peak", round(20 * np.log10(np.abs(out).max()), 1))
