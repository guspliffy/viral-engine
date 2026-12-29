#!/usr/bin/env python3
# The Sin-Eater: the recordings cut for this film -> sound/fx/*.ogg (committed; run again only to change a cut).
#   nice -n 19 python3 storyboards/series/legend/sin-eater/sound/cuts.py     (fetches from freesound.org into out/legend-sin/a1/fs, reads the licence there first: only CC0 passes; needs numpy, scipy)
# CRUST:   320675 "eating a croissant 01" inbeeld (CC0) freesound.org/s/320675 | 404924 "breaking ankle with dry bread" squidge316 (CC0) freesound.org/s/404924
# CRACKS:  543462 "Breaking Crackerbread" RossJuterbock (CC0) freesound.org/s/543462 | 623368 "Bread Crackling Cooling Fresh from Oven" Erbsland-Music (CC0) freesound.org/s/623368
# SWALLOW: 531755 "Gulp - Hard Swallow" magnuswaker (CC0) freesound.org/s/531755
# ROBIN:   564646 "Robin_chirping" nictfw (CC0) freesound.org/s/564646 | GLASS: 320912 "Squeak Finger on Glass" mickdow (CC0) freesound.org/s/320912
# IRON:    742600 "Squeaky metal screwed 01" xkeril (CC0) freesound.org/s/742600 | CLOG: 504020 "Wood Floor Classic Shoe Footstep" Joao_Janz (CC0) freesound.org/s/504020
# HUM:     439504 "Humming C D A" drotzruhn (CC0) freesound.org/s/439504 (cut as for the Fox Sister)
# CHILD BREATHS jerk-* (877224 "Little Girl Whimpering and Sniffling" tonu.muzic, CC0) and ROPE CREAKS rope-* (862995 "Creaky Playground Swing" Valerie-Vivegnis, CC0): copied from ../../fox-sister/sound/fx
# CHEWING, SCRAPE, FIRE, DOOR, WIND and the rest: the shelf (assets/sfx/real, CC0 only, its manifest.json)
import html, json, os, re, shutil, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfiltfilt
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); RAW = ROOT + "/out/legend-sin/a1/fs"; OUT = HERE + "/fx"; REAL = ROOT + "/assets/sfx/real/"; SR = 44100
os.makedirs(RAW, exist_ok=True); os.makedirs(OUT, exist_ok=True); INFO = {}
get = lambda u: subprocess.run(["curl", "-sL", "-m", "80", u], capture_output=True).stdout
def raw(i):
    p = f"{RAW}/{i}.ogg" if isinstance(i, int) else REAL + i
    if isinstance(i, int) and not os.path.exists(p):
        t = get(f"https://freesound.org/s/{i}/").decode("utf8", "ignore"); lic = re.search(r"creativecommons\.org/([^\"\s<]*)", t); og = re.search(r'data-ogg="([^"]*)"', t)
        if not lic or "publicdomain/zero" not in lic[1]: sys.exit(f"{i}: not CC0 ({lic and lic[1]})")
        open(p, "wb").write(get(html.unescape(og[1]).replace("-lq", "-hq")))
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
hp = lambda x, f: sosfiltfilt(butter(2, f, "high", fs=SR, output="sos"), x)
lp = lambda x, f: sosfiltfilt(butter(2, f, "low", fs=SR, output="sos"), x)
def fade(x, a=.002, b=.04): x = x.copy(); n, m = max(1, int(a * SR)), max(1, min(len(x), int(b * SR))); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m) ** 1.5; return x
def speed(x, r): n = int(len(x) / r); return np.interp(np.arange(n) * r, np.arange(len(x)), x)
def cut(i, a, n, lo=60, r=1.0): return speed(hp(raw(i)[int(a * SR):int((a + n) * SR)], lo), r)
norm = lambda x: x / (np.abs(x).max() + 1e-9)
def over(*parts):                                              # (signal, start s, gain)
    n = max(int(t * SR) + len(x) for x, t, g in parts); y = np.zeros(n)
    for x, t, g in parts: i = int(t * SR); y[i:i + len(x)] += g * norm(x)
    return y
def save(name, x, q="5", **more):
    x = norm(x) * .89; INFO[name] = {"sec": round(len(x) / SR, 3), **more}
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libvorbis", "-q:a", q, f"{OUT}/{name}.ogg"], input=x.astype(np.float32).tobytes(), check=True)
# ---- bread crust = skin: taken down in speed, so that it is thick crust and not a biscuit
ankle = lambda r: cut(404924, .12, .33, 90, r)
save("tear-1", fade(over((cut(320675, .16, 1.05, 90, .78), 0, 1.0), (ankle(.8), 0, .9), (cut("eat-wet/eat-wet-01.ogg", 4.0, .8, 200), .06, .45)), .001, .15))
save("tear-2", fade(over((cut(320675, 1.82, .58, 90, .8), 0, 1.0), (cut(543462, 2.26, .2, 200, .7), .0, .8), (cut("eat-wet/eat-wet-01.ogg", 6.46, .5, 200), .08, .3)), .001, .12))
for k, (a, n, r) in enumerate(((.72, .12, .62), (1.93, .16, .6), (2.27, .2, .66), (3.33, .14, .58), (9.81, .36, .66), (18.33, .5, .68), (19.34, .6, .7), (22.46, .34, .64))): save(f"crack-{k + 1}", fade(cut(543462, a, n, 150, r), .001, .05))
for k, (a, n) in enumerate(((.74, .08), (2.05, .09), (3.38, .14), (8.84, .1), (13.63, .08), (16.8, .12))): save(f"tick-{k + 1}", fade(cut(623368, a, n, 400, .8), .001, .02))
save("crack-deep", fade(over((ankle(.5), 0, 1.0), (lp(cut("bone-break/bone-break-01.ogg", .34, .45, 60, .7), 3500), 0, .8)), .001, .12))
# ---- the swallow: ONE file, played twice. The hard swallow, then the small click of the throat
g = cut(531755, .12, .34, 60, .92); click = cut(531755, .495, .035, 500)
save("gulp", fade(over((g, 0, 1.0), (click, .43, .4)), .002, .004))
save("robin", fade(cut(564646, 15.25, 1.15, 1800), .02, .1)); save("robin-2", fade(cut(564646, 14.42, .45, 1800), .02, .08))
save("squeak-glass", fade(cut(320912, .19, .34, 250), .005, .05)); save("squeak-glass-2", fade(cut(320912, 1.42, .28, 250), .005, .05))
save("clog", fade(cut(504020, 0, .4, 60, .85), .001, .1))
for k, (a, n) in enumerate(((.52, .2), (.97, .18), (2.58, .36), (4.98, .22))): save(f"squeak-iron-{k + 1}", fade(cut(742600, a, n, 300, .8), .004, .05))
# ---- the hum: three sung notes, evened out, their pitch measured
def f0(x):
    x = lp(x, 1200)[::4]; sr = SR / 4; n = int(.08 * sr); v = []
    for i in range(0, len(x) - 2 * n, n):
        a = x[i:i + 2 * n]; f = np.fft.rfft(a * np.hanning(2 * n), 8 * n); c = np.fft.irfft(np.abs(f) ** 2); l, h = int(sr / 340), int(sr / 190); k = l + int(np.argmax(c[l:h])); y0, y1, y2 = c[k - 1:k + 2]; v.append(sr / (k + .5 * (y0 - y2) / (y0 - 2 * y1 + y2)))
    return float(69 + 12 * np.log2(np.median(v) / 440))
for n, a, d in (("hum-c", 7.75, 3.7), ("hum-d", 25.1, 3.5), ("hum-a", 50.95, 2.6)):
    x = cut(439504, a, d, 90); w = int(.25 * SR); e = np.sqrt(np.convolve(np.pad(x * x, w, "edge"), np.ones(w) / w, "same"))[w:-w]; x = x / np.maximum(e, .15 * e.max()); save(n, fade(x, .01, .02), q="6", midi=round(f0(x), 3))
for n in [f"jerk-{i}" for i in range(1, 7)] + [f"rope-{i}" for i in range(1, 8)]: shutil.copy(f"{HERE}/../../fox-sister/sound/fx/{n}.ogg", f"{OUT}/{n}.ogg"); INFO[n] = {}
json.dump(dict(sorted(INFO.items())), open(HERE + "/fx.json", "w"), indent=0); print(len(INFO), "cuts; hum midi", {k: v["midi"] for k, v in INFO.items() if "midi" in v})
