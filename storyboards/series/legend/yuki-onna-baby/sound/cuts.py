#!/usr/bin/env python3
# Yuki-onna "Hold my baby": the recordings cut for this film -> sound/fx/*.ogg + fx.json (committed; run again only to change a cut).
#   nice -n 19 python3 storyboards/series/legend/yuki-onna-baby/sound/cuts.py [name ...]     (fetches from freesound.org into out/legend-yk/a1/fs, reads the licence there first: only CC0 passes; needs numpy, scipy)
# fx.json: name -> hit = where in the file its loudest rise lies (s): the mix puts THAT on the cue.
# LAKE CRACKS:  737896 "Ice - Lake fractures" Vrymaa (CC0) freesound.org/s/737896
# DRY SPLINTERS: 262635 "Ice Crack 1" j_p_higgins (CC0) | 665084 "cracking_ice" sunflora (CC0) | 838106 "Ice crackles under pressure" Wigglesworth (CC0)
# SHATTER:      608685 "Wham n Shatter" eben-frostey (CC0) | 422633 "Break something (ice/glass)" Aurelon (CC0) | 677230 "Break Ice" davilca (CC0) | 329744 "Ice break" humanoide9000 (CC0)
# STORM:        505999 "Howling winter storm ambient sounds" DBlover (CC0)
# THE BABY:     219655 "Baby Scream" annatabernero (CC0) | 690629 "Newborn baby cry" blaubeerbenno (CC0)
# STRAW:        542690 "Straw bush rustling" BonginkosiMakhubu190225 (CC0)
# SNOW STEPS:   the shelf's steps-snow-real (FSD50K, CC0 only, assets/sfx/real/manifest.json), cut into single steps here
import html, json, os, re, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfiltfilt
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); RAW = ROOT + "/out/legend-yk/a1/fs"; OUT = HERE + "/fx"
os.makedirs(RAW, exist_ok=True); os.makedirs(OUT, exist_ok=True); SR = 44100; ONLY = sys.argv[1:]; MEM = {}
INFO = json.load(open(HERE + "/fx.json")) if os.path.exists(HERE + "/fx.json") else {}
get = lambda u: subprocess.run(["curl", "-sL", "-m", "80", u], capture_output=True).stdout
def rd(p): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
def raw(i):
    if i in MEM: return MEM[i]
    p = f"{RAW}/{i}.ogg"
    if not os.path.exists(p):
        t = get(f"https://freesound.org/s/{i}/").decode("utf8", "ignore"); lic = re.search(r"creativecommons\.org/([^\"\s<]*)", t); og = re.search(r'data-ogg="([^"]*)"', t)
        if not lic or "publicdomain/zero" not in lic[1]: sys.exit(f"{i}: not CC0 ({lic and lic[1]})")
        open(p, "wb").write(get(html.unescape(og[1]).replace("-lq", "-hq")))
    MEM[i] = rd(p); return MEM[i]
hp = lambda x, f: sosfiltfilt(butter(2, f, "high", fs=SR, output="sos"), x)
def fade(x, a=.002, b=.05): x = x.copy(); n, m = max(1, int(a * SR)), max(1, min(len(x), int(b * SR))); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m) ** 1.5; return x
def rise(x): h = 44; e = np.sqrt(np.convolve(x * x, np.ones(132) / 132, "full")[131:][::h]); d = e[4:] - e[:-4]; return (int(np.argmax(d)) + 4) * h / SR
def cut(i, a, n, lo=60): return hp(raw(i)[max(0, int(a * SR)):int((a + n) * SR)], lo)
def blow(i, t, n, lo=60, pre=.012, end=.15):                 # one sound: `pre` before its steepest moment within .15 s of t
    x = cut(i, t - .12, n + .4, lo); h = rise(x[:int(.34 * SR)]); x = x[int(max(0, h - .004 - pre) * SR):][:int(n * SR)]; return fade(x, .004, end)
def save(name, x, hit=None, q="4"):
    if ONLY and name not in ONLY: return
    x = x / (np.abs(x).max() + 1e-9) * .89; INFO[name] = {"hit": round(float(rise(x) if hit is None else hit), 4), "sec": round(len(x) / SR, 3)}
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libvorbis", "-q:a", q, f"{OUT}/{name}.ogg"], input=x.astype(np.float32).tobytes(), check=True)

for k, (t, n) in enumerate(((10.89, 1.8), (15.68, 1.6), (40.07, 2.0), (52.41, 2.2), (13.59, 1.6), (8.1, 1.8), (17.7, 2.0))): save(f"lake-{k + 1}", blow(737896, t, n, end=.5))
for k, (i, t, n) in enumerate(((262635, .54, .5), (665084, .54, .55), (665084, 2.21, .18), (838106, .25, .6), (838106, 1.76, .55))): save(f"splinter-{k + 1}", blow(i, t, n, lo=300, end=.12))
for k, (i, t, n) in enumerate(((608685, .03, 1.2), (422633, .29, .85), (677230, 10.96, 1.1), (677230, .17, 1.2), (329744, 6.27, 1.1))): save(f"shatter-{k + 1}", blow(i, t, n, lo=150, end=.3))
for k, (a, n) in enumerate(((55.0, 16.0), (103.0, 14.0), (176.0, 14.0))): save(f"storm-{k + 1}", fade(cut(505999, a, n, 70), .05, .3), .05, q="3")
save("scream-1", blow(219655, 1.55, 1.95, lo=180, end=.35)); save("scream-2", blow(219655, 6.44, 2.1, lo=180, end=.3))
for k, (a, n) in enumerate(((11.95, .75), (13.05, .75), (14.35, 1.15), (16.95, .95))): save(f"whimper-{k + 1}", fade(cut(690629, a, n, 180), .03, .15), .1)
for k, (a, n) in enumerate(((2.3, .7), (6.6, .7), (12.4, .9))): save(f"straw-{k + 1}", fade(cut(542690, a, n, 250), .02, .2))
# single steps in deep snow, from the shelf's recordings
TAKES = json.load(open(ROOT + "/assets/sfx/real/manifest.json"))["sounds"]; files = next(s for s in TAKES if s["id"] == "steps-snow-real")["files"]; n = 0
for f in files:
    a = hp(rd(ROOT + "/assets/sfx/real/" + f), 50); h = int(.01 * SR); e = np.sqrt((a[:len(a) // h * h].reshape(-1, h) ** 2).mean(1)); th = .2 * e.max(); last = -99; on = []
    for k in range(1, len(e)):
        if e[k] > th >= e[k - 1] and k - last > 28: on.append(k / 100); last = k
    for i, t in enumerate(on):
        d = min(.5, (on[i + 1] if i + 1 < len(on) else len(a) / SR) - t)
        x = a[int(max(0, t - .03) * SR):int((t + d - .03) * SR)]
        if n < 12 and d >= .3 and np.abs(x).max() > .35 * np.abs(a).max(): n += 1; save(f"step-{n}", fade(x, .006, .08))
json.dump(dict(sorted(INFO.items())), open(HERE + "/fx.json", "w"), indent=0)
print(len(INFO), "cuts;", {k: (v["hit"], v["sec"]) for k, v in INFO.items() if k.startswith(("lake", "shatter", "step"))})
