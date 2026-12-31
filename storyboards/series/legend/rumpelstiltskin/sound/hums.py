#!/usr/bin/env python3
# The little tune, three times by a mouth: he hums it (10), she sings it to the child (17), the king whistles it (27, 39). One real recording of a woman humming (shelf: hum-woman) gets OUR melody by praat;
# his = the same, an octave deeper with a bigger throat. The whistle = a breathy pure tone, like lips. Needs praat-parselmouth: /tmp/vv/bin/python3 hums.py  -> fx/hum-*.ogg, fx/whistle*.ogg
import os, subprocess, sys
import numpy as np, parselmouth
from parselmouth.praat import call
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.abspath(H + "/../../../../.."); SR = 44100
SRC = sorted(f for f in os.listdir(R + "/assets/sfx/real/hum-woman") if f.endswith(".ogg"))[0]; os.makedirs(H + "/fx", exist_ok=True)
raw = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{R}/assets/sfx/real/hum-woman/{SRC}", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
TUNE = [(69, 2), (72, 1), (76, 3), (74, 2), (72, 1), (71, 3), (72, 2), (71, 1), (69, 2), (68, 1), (69, 6)]       # A C E | D C B | C B A G# | A: goes round like the wheel
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def curve(notes, e, sec):      # pitch over time: small slide into every note, a little vibrato late in long ones
    n = int(sec * 200); t = np.arange(n) / 200; p = np.zeros(n); at = 0
    for k, (m, l) in enumerate(notes):
        i = (t >= at) & (t < at + l * e); x = (t[i] - at); p[i] = m - (0 if not k else (m - notes[k-1][0]) * np.exp(-x / .035)) + (.18 * np.sin(2 * np.pi * 5.2 * x) * np.clip((x - .25) / .3, 0, 1)); at += l * e
    p[t >= at] = notes[-1][0]; return t, p
def env(notes, e, sec, dip):
    n = int(sec * SR); g = np.ones(n); at = 0
    for m, l in notes:
        i = int(at * SR); k = int(.05 * SR)
        if i > k and i + k < n: g[i-k:i+k] *= 1 - dip * np.hanning(2 * k)
        at += l * e
    f = int(.08 * SR); g[:f] *= np.linspace(0, 1, f); z = int(.35 * SR); g[-z:] *= np.linspace(1, 0, z) ** 1.5; return g
def hum(name, notes, e, shift, throat, start):
    sec = sum(l for _, l in notes) * e + .25; x = raw[int(start * SR):int((start + sec) * SR)]; s = parselmouth.Sound(x, SR)
    if throat != 1: m = call(s.to_pitch(None, 120, 600), "Get quantile", 0, 0, .5, "Hertz"); s = call(s, "Change gender", 120, 600, throat, m, 1, 1)
    man = call(s, "To Manipulation", .01, 60, 600); t, p = curve(notes, e, sec); tier = call("Create PitchTier", "p", 0, sec)
    for a, b in zip(t, p): call(tier, "Add point", float(a), float(hz(b + shift)))
    call([tier, man], "Replace pitch tier"); y = call(man, "Get resynthesis (overlap-add)").values[0]
    w = int(.06 * SR); lv = np.sqrt(np.convolve(y * y, np.ones(w) / w, "same") + 1e-9); y = y / (lv + .25 * lv.max()); q = env(notes, e, sec, .35); y = y[:len(q)] * q[:len(y)]; save(name, y); print(name, round(sec, 2))
def whistle(name, notes, e):
    sec = sum(l for _, l in notes) * e + .2; n = int(sec * SR); t, p = curve(notes, e, sec); pp = np.interp(np.arange(n) / SR, t, p); f = hz(pp + 12); ph = 2 * np.pi * np.cumsum(f) / SR; r = np.random.RandomState(5).randn(n)
    b = parselmouth.Sound(r, SR); b = call(b, "Filter (pass Hann band)", 900, 3500, 300).values[0]; am = 1 + .06 * np.interp(np.arange(n), np.arange(0, n, 1500), np.random.RandomState(6).randn(len(range(0, n, 1500))))
    save(name, (np.sin(ph) + .05 * np.sin(2 * ph) + .055 * b) * am * env(notes, e, sec, .6))
def save(name, y):
    y = y / np.abs(y).max() * .7; subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libvorbis", "-q:a", "5", f"{H}/fx/{name}.ogg"], input=y.astype(np.float32).tobytes(), check=True)
hum("hum-his", TUNE[:7], .185, -24, .78, 10.73)                                           # 10: deep, under the wheel
hum("hum-her", TUNE[:4], .17, -12, 1.0, 2.97)                                          # 17: before she speaks
whistle("whistle", TUNE[:4], .13); whistle("whistle-door", TUNE[:7], .125)            # 27: he comes in; 39: he opens the door
