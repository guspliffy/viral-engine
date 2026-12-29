#!/usr/bin/env python3
# La Planchada: the recordings cut for this film -> sound/fx/*.ogg + fx.json (committed; run again only to change a cut).
#   nice -n 19 python3 storyboards/series/legend/la-planchada/sound/cuts.py [name ...]   (fetches from freesound.org into out/legend-lp/a1/fs,
#   reads the licence on the sound's page first: only CC0 passes; needs numpy, scipy, ffmpeg)
# fx.json: name -> hit = where in the cut its loudest rise lies (s): the mix puts THAT on the cue. sec = length. hz = measured note.
# BELL (ward):  675867 "Electric bell; long & short rings" freesound.org/s/675867 CC0
# IRON/STEAM:   439231 "Wet towel on electric hot plate" freesound.org/s/439231 CC0 | 425046 "Ironer Steam" freesound.org/s/425046 CC0
# STARCH:       851276 "Folding paper quickly" freesound.org/s/851276 CC0 | 68224 "paper_double" freesound.org/s/68224 CC0 | 398896 "paper folding 01" freesound.org/s/398896 CC0
#               698199 "Opening and closing a letter" freesound.org/s/698199 CC0 | 719005 "Cloth tearing, long and slow" freesound.org/s/719005 CC0
#               428337 "Canvas dropcloth snap" freesound.org/s/428337 CC0
# ROOM:         395125 "Desk lamp switch" freesound.org/s/395125 CC0 | 330025 "pouring with two drips" freesound.org/s/330025 CC0
# MUSIC BOX:    732943 "Hand crank music box G5" freesound.org/s/732943 CC0 | 218459 "Music box note" freesound.org/s/218459 CC0
import html, json, os, re, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfiltfilt
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); RAW = ROOT + "/out/legend-lp/a1/fs"; OUT = HERE + "/fx"
os.makedirs(RAW, exist_ok=True); os.makedirs(OUT, exist_ok=True); SR = 44100; ONLY = sys.argv[1:]; MEM = {}
INFO = json.load(open(HERE + "/fx.json")) if os.path.exists(HERE + "/fx.json") else {}
get = lambda u: subprocess.run(["curl", "-sL", "-m", "80", u], capture_output=True).stdout
def raw(i):
    if i not in MEM:
        p = f"{RAW}/{i}.ogg"
        if not os.path.exists(p):
            t = get(f"https://freesound.org/s/{i}/").decode("utf8", "ignore"); lic = re.search(r"creativecommons\.org/([^\"\s<]*)", t); og = re.search(r'data-ogg="([^"]*)"', t)
            if not lic or "publicdomain/zero" not in lic[1]: sys.exit(f"{i}: not CC0 ({lic and lic[1]})")
            open(p, "wb").write(get(html.unescape(og[1]).replace("-lq", "-hq")))
        MEM[i] = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
    return MEM[i]
def fade(x, a, b): x = x.copy(); n, m = max(1, int(a * SR)), max(1, min(len(x), int(b * SR))); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m) ** 1.5; return x
def rise(x): h = 44; e = np.sqrt(np.convolve(x * x, np.ones(132) / 132, "full")[131:][::h]); d = e[4:] - e[:-4]; return (int(np.argmax(d)) + 4) * h / SR
def pitch(x):                                    # the strongest partial, Hz
    s = x[int(.03 * SR):int(.4 * SR)]; S = np.abs(np.fft.rfft(s * np.hanning(len(s)), 1 << 17)); S[:int(200 * (1 << 17) / SR)] = 0; k = int(np.argmax(S)); return k * SR / (1 << 17)
def save(name, i, a, n, lo=60, fi=.003, fo=.08, note=False):
    if ONLY and name not in ONLY: return
    x = fade(sosfiltfilt(butter(2, lo, "high", fs=SR, output="sos"), raw(i)[int(a * SR):int((a + n) * SR)]), fi, fo)
    x = x / (np.abs(x).max() + 1e-9) * .89; INFO[name] = {"hit": round(float(rise(x)), 4), "sec": round(len(x) / SR, 3), **({"hz": round(float(pitch(x)), 1)} if note else {})}
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libvorbis", "-q:a", "4", f"{OUT}/{name}.ogg"], input=x.astype(np.float32).tobytes(), check=True)

save("bell-ring", 675867, 2.75, 2.5, 300, .004, .05); save("bell-once", 675867, .30, 1.75, 300, .002, .45)
for k, (a, n) in enumerate(((.07, .2), (.41, .24), (.87, .2), (1.31, .22), (1.67, .3), (2.13, .2), (2.55, .55))): save(f"crk-{k + 1}", 851276, a, n, 500, .002, .06)
save("crk-8", 68224, 0, 1.08, 400, .002, .15)
for k, (a, n) in enumerate(((.1, .24), (4.5, .5), (5.28, .5))): save(f"fold-{k + 1}", 398896, a, n, 150, .004, .1)
save("letter-1", 698199, 1.96, .62, 200); save("letter-2", 698199, 3.44, 1.6, 200, .005, .2); save("letter-3", 698199, 10.7, .35, 200)
save("tear-1", 719005, 4.38, 1.45, 90, .02, .2); save("tear-2", 719005, 8.58, .95, 90, .01, .15); save("tear-3", 719005, 2.02, 1.0, 90, .01, .2)
save("snap", 428337, .2, .4, 120)
save("hiss-a", 439231, 45.34, .62, 250, .004, .2); save("hiss-b", 439231, 53.1, .68, 250, .004, .2)
save("pass-1", 439231, 57.1, 1.18, 200, .08, .25); save("pass-2", 439231, 59.54, 1.36, 200, .08, .25); save("pass-3", 439231, 70.46, 1.38, 200, .08, .3)
save("iron-long", 439231, 23.05, 8.2, 150, .05, .5); save("iron-big", 425046, 6.36, 4.1, 100, .02, .4)
save("simmer", 439231, 15.42, 4.5, 700, .3, .3); save("spit-1", 439231, 20.56, .2, 900, .002, .05); save("spit-2", 439231, 43.88, .28, 900, .002, .08)
save("lamp", 395125, .02, .35, 100); save("pour", 330025, .34, 2.15, 100, .02, .2)
save("mbox-1", 732943, .13, 2.4, 200, .001, .5, True); save("mbox-2", 218459, 0, 2.4, 200, .001, .5, True)
json.dump(dict(sorted(INFO.items())), open(HERE + "/fx.json", "w"), indent=0)
print(len(INFO), "cuts;", {k: (v["hit"], v["sec"], v.get("hz")) for k, v in INFO.items()})
