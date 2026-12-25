#!/usr/bin/env python3
# L36 "Let go, Mio.": MAMA'S VOICE THAT BREAKS. "Let" is hers, behind the paper; on "go" it begins to slide down; "Mio" is something large that still speaks with her words.
#   python3 storyboards/series/legend/kokkuri/sound/voice36.py <take.wav> <out.wav>     (called by kokkuri-mix.mjs; every position comes from the words of the line in timing.json)
# The words keep their times: the pitch goes down like a tape that is slowed, and the time it would lose is given back (short pieces of the voice are laid again, WSOLA). No synth: everything is her take, plus two recorded throats that breathe with it.
import json, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt, fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); SR = 44100
rd = lambda p: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
filt = lambda x, f, kind, n=2: sosfiltfilt(butter(n, f, kind, fs=SR, output="sos"), x)
L = json.load(open(HERE + "/../timing.json"))["lines"]["L36"]; let, go, mio = [[w[1] - L["at"], w[2] - L["at"]] for w in L["words"]]
x = rd(sys.argv[1]); x /= np.abs(x).max(); n = len(x); t = np.arange(n) / SR
def down(x, semi):
    """x with its pitch lowered by semi(t) (in semitones, <= 0), word times unchanged"""
    r = 2 ** (semi / 12); tau = np.r_[0, np.cumsum(r)[:-1]]; Z = int(tau[-1]) + 1                   # z = the shortened voice; read at the speed r it gets its old length and the low pitch
    H, F, K = 882, 1764, 700; win = np.hanning(F); z = np.zeros(Z + 2 * F); nrm = np.zeros(Z + 2 * F); src = np.interp(np.arange(0, Z, H), tau, np.arange(len(x))); px = np.pad(x, (K + F, K + 2 * F)); last = None
    for k, c in enumerate(src):
        c = int(c) + K + F
        if last is not None:                                   # the piece that goes on where the last one was heading
            want = px[last + H:last + H + F]; seg = px[c - K:c + K + F]; cc = fftconvolve(seg, want[::-1], "valid"); en = np.sqrt(np.convolve(seg * seg, np.ones(F), "valid")) + 1e-6; c = c - K + int(np.argmax(cc / en))
        z[k * H:k * H + F] += px[c:c + F] * win; nrm[k * H:k * H + F] += win; last = c
    z = z / np.maximum(nrm, .3); return np.interp(tau, np.arange(len(z)), z)
def mouth(y, x, k):
    """gives y back k (0..1) of the mouth of x: a lowered voice has a mouth as big as a barrel, and "Mio" becomes "No"; the vowels must stay hers"""
    F, H = 2048, 512; w = np.hanning(F + 1)[:-1]; a, b = [np.pad(v, (F, 2 * F)) for v in (y, x)]; o = np.zeros(len(a)); q = np.r_[np.ones(70), np.linspace(1, 0, 30)]
    def shape(v): c = np.fft.irfft(np.log(np.abs(np.fft.rfft(v)) + 1e-3)); l = np.zeros(F); l[:100] = q; l[-99:] = q[1:][::-1]; return np.fft.rfft(c * l).real
    for i in range(0, len(a) - F, H):
        A = np.fft.rfft(a[i:i + F] * w); g = np.clip(k * (shape(b[i:i + F] * w) - shape(a[i:i + F] * w)), -1.8, 2.3); o[i:i + F] += np.fft.irfft(A * np.exp(g)) * w
    return o[F:F + len(y)] / 1.5
env = lambda x, ms: np.sqrt(np.convolve(x * x, np.ones(int(ms * SR / 1000)) / int(ms * SR / 1000), "same"))
curve = np.interp(t, [0, let[1] - .02, go[1], mio[0], mio[0] + .1, mio[0] + .2, mio[1]], [0, -.3, -3.2, -4.2, -5.6, -8.4, -12.5])           # semitones; she calls the name upward (206 to 320 Hz), so it has to fall further than that to go down
grow = np.interp(t, [0, go[0], go[1], mio[0], mio[0] + .09], [0, 0, .28, .5, 1]); tail = int(.45 * SR); pad = lambda y: np.pad(y, (0, tail))
main = mouth(down(x, curve), x, .75); low = mouth(down(x, curve - 10.5), x, .45)                                                          # the second one, nearly an octave below her
paper = filt(main, 3200, "low", 1); near = np.clip((t - go[0]) / (mio[0] - go[0]), 0, 1); main = paper * (1 - near) + main * near       # it comes through the paper as it breaks
lo = filt(low, 1500, "low"); lo *= np.sqrt((main ** 2).sum() / (lo ** 2).sum())
own = filt(x, 1300, "high") * np.interp(t, [0, mio[0] + .08, mio[0] + .24], [1, 1, .25])                                                                                               # a thread of her own voice stays in it: the words stay clear
y = pad(main * (1 - .18 * grow) + .78 * lo * grow + .24 * own * grow)
e = env(np.pad(x, (0, tail)), 40); e = np.maximum(e, np.interp(np.arange(len(e)) / SR, [0, mio[1] - .02, mio[1], mio[1] + .3], [0, 0, .32 * e.max(), 0])); g2 = np.pad(grow, (0, tail), "edge")
for name, at, sp, a in (("growl-throat/growl-throat-02", .35, .8, .34), ("beast-throat/beast-throat-01", .14, .85, .26)):
    th = filt(rd(f"{ROOT}/assets/sfx/real/{name}.ogg"), 90, "high"); m = np.interp(np.clip(at * SR + (np.arange(len(y)) - (mio[0] - .12) * SR) * sp, 0, len(th) - 1), np.arange(len(th)), th); m[:int((mio[0] - .1) * SR)] *= .5; m[:int(go[0] * SR)] = 0
    y += a * m / np.abs(m).max() * (e / e.max()) * g2 * 2
_, room = wavfile.read(HERE + "/fx/room.wav"); w = fftconvolve(y, room.astype(float))[:len(y)]; w *= np.sqrt((y ** 2).sum() / (w ** 2).sum()); y += w * (.16 + .30 * g2)
y *= 10 ** (np.interp(np.arange(len(y)) / SR, [0, go[1], mio[0]], [0, 1.5, 5.5]) / 20); y = np.tanh(1.1 * y / np.abs(y).max()) ; f = int(.08 * SR); y[-f:] *= np.linspace(1, 0, f)
wavfile.write(sys.argv[2], SR, (.8 * y / np.abs(y).max()).astype(np.float32))
def f0(v, a, b):
    s = v[int(a * SR):int(b * SR)]; s = s - s.mean(); c = fftconvolve(s, s[::-1])[len(s) - 1:]; i0, i1 = SR // 420, SR // 55; return SR / (i0 + np.argmax(c[i0:i1]))
print("voice36:", " | ".join(f"{k} {f0(x, *w):.0f} -> {f0(main, *w):.0f} Hz" for k, w in (("let", let), ("go", go), ("mio", mio))), "| energy kept in its words:", " ".join(f"{20 * np.log10(np.sqrt((y[int(a * SR):int(b * SR)] ** 2).mean()) / np.sqrt((x[int(a * SR):int(b * SR)] ** 2).mean())):.1f}" for a, b in (let, go, mio)), "dB")
