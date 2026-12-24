#!/usr/bin/env python3
# He is already home: THE THREE SOUNDS, built once from real shelf recordings (A2). Same file at every event, only the room changes in the mix.
#   python3 storyboards/series/legend/vardoger/sound/make-three.py        -> sound/three-boots.ogg, three-cough.ogg, three-key.ogg, three.json (hit = onset second)
# BOOTS: four heavy steps on wooden stairs, .38 s apart (heavy-stair takes + a low thud under each, a stair creak). COUGH: a man's short dry cough.
# KEY: a big iron key goes into an iron lock (scrape), turns (clack), iron body + ring.
import json, os, subprocess, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
SR = 44100
SH = {s["id"]: s for s in json.load(open(ROOT + "/assets/sfx/horror-shelf.json"))["sounds"]}
def load(i, take=0, t0=0.0, t1=None, rate=1.0, lp=None, hp=None):
    f = ROOT + "/" + SH[i]["takes"][take]["file"]
    af = [f"atrim=start={t0}" + (f":end={t1}" if t1 else ""), "asetpts=PTS-STARTPTS"]
    if rate != 1: af.append(f"asetrate={int(SR * rate)},aresample={SR}")
    if lp: af.append(f"lowpass=f={lp}")
    if hp: af.append(f"highpass=f={hp}")
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-af", ",".join(af), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(b, np.float32).astype(float)
def put(x, y, t, g=1.0, fade=0.0):
    y = y.copy() * g
    if fade: k = int(fade * SR); y[-k:] *= np.linspace(1, 0, k)
    i = int(t * SR); n = min(len(y), len(x) - i); x[i:i + n] += y[:n]
def onset(y, frac=.3):
    pk = np.abs(y).max(); return int(np.argmax(np.abs(y) > frac * pk)) / SR
OUT = {}
def save(name, x, hit_anchor):
    x = x[:int((np.nonzero(np.abs(x) > 1e-4)[0].max() + 0.05 * SR))] if np.abs(x).max() > 0 else x
    x = x / np.abs(x).max() * .9
    k = int(.05 * SR); x[-k:] *= np.linspace(1, 0, k)
    seg = x[int(max(0, hit_anchor - .06) * SR):int((hit_anchor + .12) * SR)]
    h = max(0, hit_anchor - .06) + onset(seg, .25)
    wavfile.write("/tmp/" + name + ".wav", SR, x.astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "/tmp/" + name + ".wav", "-c:a", "libvorbis", "-q:a", "6", f"{HERE}/{name}.ogg"], check=True)
    OUT[name] = {"hit": round(h, 4), "sec": round(len(x) / SR, 3)}; print(name, OUT[name])

# BOOTS
x = np.zeros(int(2.2 * SR))
for i, (tk, on) in enumerate(zip([1, 2, 6, 3], [0.62, 2.17, 2.78, 3.86])):    # real steps on wooden stairs (steps-stairs onsets) + the heavy-stair takes and a thud for weight
    t = 0.38 * i + 0.02
    r = load("steps-stairs", 0, on - .012, on + .42, lp=7000); r = r / np.abs(r).max(); put(x, r, t, 1.0 + .05 * i, fade=.15)
    s = load("heavy-stair", tk); s = s / np.abs(s).max()
    put(x, s, t, .55 + .04 * i)
    th = load("golem-attic-thud", 0, 0.0, .13, lp=260); put(x, th / np.abs(th).max(), t, .9 + .05 * i, fade=.05)
    th2 = load("thump-wood", i % 2, lp=900); put(x, th2 / np.abs(th2).max(), t + .004, .5)
    cr = load("hs-knee-creak", i % 4, 0.0, .5, rate=.9, lp=3500); put(x, cr / np.abs(cr).max(), t + .05, .18, fade=.2)
save("three-boots", x, 0.02)
STEPS = []
_y, _ = None, None

# COUGH: a short dry man's cough
x = np.zeros(int(.6 * SR))
c = load("cough-sick", 0, 0.0, .24, rate=.92, hp=90); c = c / np.abs(c).max(); put(x, c, 0.0, 1.0, fade=.07)
g = load("choke-gag", 0, 0.0, .2, rate=.85, hp=120); put(x, g / np.abs(g).max(), .005, .25, fade=.06)
save("three-cough", x, 0.0)
# KEY
x = np.zeros(int(2.0 * SR))
a = load("lock-turn", 1, 0.0, .36, hp=150); put(x, a / np.abs(a).max(), 0.0, .45, fade=.1)
m = load("lock-turn", 1, 2.55, 3.27); m = m / np.abs(m).max(); T = .55 - .1
put(x, m, T, 1.0)
ir = load("iron-slam", 1, 0.0, .7, rate=.8, lp=2600); put(x, ir / np.abs(ir).max(), .55, .7, fade=.3)
rg = load("ax-hook", 0, .8, 1.41, lp=4500); put(x, rg / np.abs(rg).max(), .55, .35, fade=.3)
save("three-key", x, .55)
_b = subprocess.run(["ffmpeg", "-v", "error", "-i", HERE + "/three-boots.ogg", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
_x = np.frombuffer(_b, np.float32).astype(float); _pk = np.abs(_x[:int(.2 * SR)]).max()
OUT["three-boots"]["steps"] = []
for i in range(4):
    a = int((0.38 * i - .02) * SR) if i else 0; seg = np.abs(_x[a:a + int(.14 * SR)]); OUT["three-boots"]["steps"].append(round(a / SR + int(np.argmax(seg > .3 * seg.max())) / SR, 4))
print("steps", OUT["three-boots"]["steps"])
json.dump(OUT, open(HERE + "/three.json", "w"), indent=1)
