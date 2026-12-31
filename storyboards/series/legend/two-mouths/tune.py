# The dinner tune: one melody, three ways. Koto = single notes cut from the library piece ai/cl-koto-02 (koto-source.wav), woodblock as the kitchen knife (ai/jg-hyoshigi), ai/jg-taiko.
# python3 -I tune.py REPO OUT.wav      merry = yo scale (D E G A B); wrong = two notes a half tone lower (E->Eb, B->Bb), the old Japanese "in" scale
import sys, wave, numpy as np
R, OUT = sys.argv[1], sys.argv[2]; SR = 44100
def load(p):
    w = wave.open(p); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
    if w.getnchannels() == 2: a = a.reshape(-1, 2).mean(1)
    on = np.argmax(np.abs(a) > 0.08 * np.abs(a).max()); a = a[max(0, on - 60):]; return a / np.abs(a).max()
def pitch(a):  # autocorrelation 80-900 Hz on the ring
    s = a[int(.08*SR):int(.5*SR)]; s = s - s.mean(); f = np.fft.rfft(s, 1 << 17); c = np.fft.irfft(np.abs(f) ** 2); lo, hi = SR // 900, SR // 80; return SR / (lo + np.argmax(c[lo:hi]))
A = R + "/assets/sfx/ai/"
import os
_w = wave.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "koto-source.wav")); _a = np.frombuffer(_w.readframes(_w.getnframes()), np.int16).astype(np.float64) / 32768
def cut(t, d):
    a = _a[int((t - .02) * SR):int((t + d) * SR)].copy(); e = np.abs(a); on = np.argmax(e > .5 * e[:int(.2 * SR)].max()); a = a[max(0, on - 130):]; a[:44] *= np.linspace(0, 1, 44); return a / np.abs(a).max()
tw = [cut(11.09, 3.0), cut(3.73, 2.2), cut(9.22, .9), cut(10.17, .88)]; f0 = [351.0, 352.0, 468.0, 524.0]
kn = [load(f"{A}jg-hyoshigi/jg-hyoshigi-0{i}.wav") for i in (1, 2)]; tk = [load(f"{A}jg-taiko/jg-taiko-0{i}.wav") for i in (1, 2)]
def res(a, r): n = int(len(a) / r); return np.interp(np.arange(n) * r, np.arange(len(a)), a)
buf = np.zeros(int(36 * SR))
def put(a, t, g):
    i = int(t * SR); a = a[:max(0, len(buf) - i)]; buf[i:i + len(a)] += a * g
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(m, t, g=.5, ring=.9):
    k = min(range(1 if m < 58 else 4), key=lambda i: abs(np.log2(hz(m) / f0[i]))); a = res(tw[k], hz(m) / f0[k]); n = min(len(a), int(ring * SR)); a = a[:n] * np.linspace(1, 0, n) ** .6; put(a, t, g)
def knife(t, g=.16): put(res(kn[int(t * 7) % 2], .62)[:int(.12 * SR)] * np.linspace(1, 0, int(.12 * SR)), t, g)
def drum(t, g=.7): put(tk[int(t) % 2], t, g)
# melody in eighths (midi, None = rest), two answering lines
TUNE = [69,71,74,71, 69,67,64,None, 67,69,71,69, 67,64,62,None,  69,71,74,76, 74,71,69,None, 67,64,67,69, 64,64,62,None]
dark = lambda m: m - 1 if m is not None and m % 12 in (4, 11) else m
def play(t, e, f=lambda m: m, oct=0, g=.5, bass=True, kn_=True, n=32, ring=.9):
    for i, m in enumerate(TUNE[:n]):
        if m is not None: pluck(f(m) + oct, t + i * e, g * (1 if i % 4 == 0 else .8), ring)
        if bass and i % 8 == 0: pluck(50 + oct, t + i * e, g * .8, 1.6)
        if bass and i % 8 == 4: pluck(57 + oct, t + i * e, g * .6, 1.2)
        if kn_ and i % 2 == 0: knife(t + i * e)
    return t + n * e
t = play(.05, .235)                                              # 1 merry
print("wrong from", round(t, 1)); t = play(t, .30, dark, 0, .5, True, True, 15)   # 2 two notes fall
print("stop at", round(t, 1)); t += 1.1; [knife(t + i * .42, .22) for i in range(3)]; t += 1.9
print("march from", round(t, 1)); t0 = t; t = play(t, .42, dark, -12, .62, True, False, 24, 1.6)
for i in range(12): drum(t0 + i * .84, .75 if i % 2 == 0 else .5)
end = int((t + 1.6) * SR); x = buf[:end]
d = np.zeros_like(x)                                              # a small wooden room
for ms, g in ((23, .22), (37, .17), (59, .12), (83, .08)): k = int(ms * SR / 1000); d[k:] += x[:-k] * g
x = x + d; x = np.tanh(x / np.abs(x).max() * 1.6); x *= .85 / np.abs(x).max(); x[-int(.8*SR):] *= np.linspace(1, 0, int(.8*SR))
w = wave.open(OUT, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes()); print("sec", round(len(x) / SR, 1))
