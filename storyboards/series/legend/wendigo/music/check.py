#!/usr/bin/env python3
"""Numbers for ears that can't hear: python3 check.py -> pitch of THE NOTE wherever it plays (+-10 cents), clicks at the joins, silences, growth."""
import json, os, subprocess, sys
import numpy as np
SR = 44100; HERE = os.path.dirname(os.path.abspath(__file__)); O = os.path.abspath(HERE + "/../../../../../out/legend-wendigo") + "/"; T = json.load(open(HERE + "/../timing.json")); C = T["cues"]
def rd(p): b = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout; return np.frombuffer(b, np.float32).astype(float)
def cents(x, f=73.4162):
    """best common pitch of the harmonics 1-10 (a comb over the spectrum), in cents against D2"""
    n = 1 << 19; w = x * np.hanning(len(x)); X = abs(np.fft.rfft(w, n)); fr = np.arange(len(X)) * SR / n; c = np.arange(-120, 121, .5)
    g = [sum(np.interp(f * k * 2 ** (d / 1200), fr, X) for k in range(1, 11)) for d in c]; return c[int(np.argmax(g))]
M = {m["id"]: m for m in json.load(open(O + "score/score.json"))}
def at(id, a, b): x = rd(O + f"score/{id}.wav"); t0 = M[id]["t0"]; return x[int((a - t0) * SR):int((b - t0) * SR)]
G0, G1 = C["growl"]; S10 = T["shots"][9]["t0"]; q = (C["hum"][1] - C["hum"][0]) / 3; bt = 60 / 66; F0 = C["crawl"][0] + .12; W0 = C["hug"] - .2; beat = (C["smileDies"][0] - W0) / 21
rows = [("note-1 (0 s)", at("note-1a", G0 + .3, G0 + .85)), ("note-1 (alone)", at("note-1b", G1 + .3, G1 + .75)), ("note-2, three cellos", at("note-2", S10 + .45, S10 + 1.)), ("note-3, everyone", at("note-3", C["mouthOpen"] + .45, C["mouthOpen"] + 1.6)),
        ("tune-hum, first note", at("tune-hum", C["hum"][0] + .06, C["hum"][0] + q - .02)), ("tune-false, first note", at("tune-false", F0 + .2, F0 + bt - .05)), ("tune-whole, first note", at("tune-whole", W0 + .08, W0 + beat - .01)), ("note-1c, the last one", at("note-1c", C["growlJosie"] + .3, C["growlJosie"] + .8))]
l = rd(O + "lullaby.wav"); b = 60 / 92; rows += [("lullaby.wav, first note", l[int(.4*SR):int((.3 + b)*SR)]), ("lullaby.wav, last note", l[int((.3 + 21.4*b)*SR):int((.3 + 23.4*b)*SR)])]
print("PITCH against D2 = 73.42 Hz"); bad = 0
for n, x in rows: c = cents(x); bad += abs(c) > 10; print(f"  {n:26s} {c:+6.1f} cents {'' if abs(c) <= 10 else '  <-- OUT'}")
print("CLICKS (a 1.5 ms burst over 5 kHz, 14 dB+ over the 40 ms around it, not on a bow attack)")
for id in M:
    x = rd(O + f"score/{id}.wav"); X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); y = np.fft.irfft(X * (f > 5000), len(x)); h = 66; n = len(y) // h; e = np.sqrt((y[:n*h].reshape(n, h) ** 2).mean(1)) + 1e-6; s = np.array([np.median(e[max(0, i-13):i+14]) for i in range(n)]); k = [i for i in np.where(20 * np.log10(e / s) > 14)[0] if e[i] > 10 ** (-52 / 20)]
    g = [];
    for i in k:
        if not g or i - g[-1] > 20: g.append(i)
    print(f"  {id:16s}", " ".join(f"{M[id]['t0'] + i*h/SR:.2f}({20*np.log10(e[i]):.0f})" for i in g) or "-")
r = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print("GROWTH, loudest 0.4 s:", " < ".join(f"{i} {max(r(x[k:k+17640]) for k in range(0, max(1, len(x)-17640), 2205)):.1f}" for i in ("note-1b", "note-2", "note-3") for x in [rd(O + f"score/{i}.wav")]))
for i in ("note-1b", "note-2", "note-3"): x = at(i, M[i]["t0"], M[i]["end"])[:3 * SR]; X = abs(np.fft.rfft(x)) ** 2; f = np.fft.rfftfreq(len(x), 1 / SR); print(f"  {i}: share of the sound over 1.5 kHz {10*np.log10(X[f > 1500].sum() / X.sum()):.1f} dB")
sys.exit(1 if bad else 0)
