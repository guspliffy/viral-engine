#!/usr/bin/env python3
# The Pied Piper of Hamelin: the recordings cut for this film -> sound/fx/*.ogg + fx.json (committed; run again only to change a cut).
#   python3 storyboards/series/legend/pied-piper-hamelin/sound/cuts.py [name ...]     (fetches from freesound.org into out/legend-ph/fs and reads the licence there: only CC0 passes)
# COPIED from the first film (../pied-piper-2/sound/cuts.py on its branch holds the recipe): pipe-* 179061 sheepbone flute, heel-*, stone-* bare feet (shelf), rope-* 862995, grind-*, sarc-2, stone-one, grit-1 738784 + 457529, palm 457067, loaf (shelf): all CC0
# NEW: rat-squeak 143125, rats-real 143125 + 134791 | wood-groan 218163 "slow wooden creaks" | stone-door 578491 "heavy stone door opens": all CC0
import html, json, os, re, shutil, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfiltfilt
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); RAW = ROOT + "/out/legend-ph/fs"; OUT = HERE + "/fx"; REAL = ROOT + "/assets/sfx/real/"
os.makedirs(RAW, exist_ok=True); SR = 44100; ONLY = sys.argv[1:]; INFO = json.load(open(HERE + "/fx.json")) if os.path.exists(HERE + "/fx.json") else {}
get = lambda u: subprocess.run(["curl", "-sL", "-m", "80", u], capture_output=True).stdout
def rd(p): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
def raw(i):
    p = f"{RAW}/{i}.ogg" if isinstance(i, int) else REAL + i
    if isinstance(i, int) and not os.path.exists(p):
        t = get(f"https://freesound.org/s/{i}/").decode("utf8", "ignore"); lic = re.search(r"creativecommons\.org/([^\"\s<]*)", t); og = re.search(r'data-ogg="([^"]*)"', t)
        if not lic or "publicdomain/zero" not in lic[1]: sys.exit(f"{i}: not CC0")
        open(p, "wb").write(get(html.unescape(og[1]).replace("-lq", "-hq")))
    return rd(p)
f_ = lambda x, a, k: sosfiltfilt(butter(2, a, k, fs=SR, output="sos"), x)
hp, lp, bp = lambda x, f: f_(x, f, "high"), lambda x, f: f_(x, f, "low"), lambda x, a, b: f_(x, [a, b], "band")
def fade(x, a=.002, b=.05): x = x.copy(); n, m = max(1, int(a * SR)), max(1, min(len(x), int(b * SR))); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m) ** 1.5; return x
def speed(x, r): n = int(len(x) / r); return np.interp(np.arange(n) * r, np.arange(len(x)), x)
def rise(x): h = 44; e = np.sqrt(np.convolve(x * x, np.ones(132) / 132, "full")[131:][::h]); d = e[4:] - e[:-4]; return (int(np.argmax(d)) + 4) * h / SR
def save(name, x, **more):
    if ONLY and name not in ONLY: return
    x = x / (np.abs(x).max() + 1e-9) * .89; INFO[name] = {"hit": round(rise(x), 4), "sec": round(len(x) / SR, 3), **more}
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libvorbis", "-q:a", "5", f"{OUT}/{name}.ogg"], input=x.astype(np.float32).tobytes(), check=True)
R, C2 = raw(143125), raw(134791)
save("rat-squeak", fade(hp(R[int(5.8 * SR):int(10.4 * SR)], 700), .01, .1))
r1, r2 = hp(R, 600), hp(C2, 600); n = min(len(r1), int(8 * SR)); y = r1[:n] / np.abs(r1).max(); y = y + .5 * np.roll(speed(r1, 1.18)[:n] if len(speed(r1, 1.18)) >= n else np.pad(speed(r1, 1.18), (0, n - len(speed(r1, 1.18)))), int(1.7 * SR)) / np.abs(r1).max(); q = r2[int(4 * SR):int(5.2 * SR)] / np.abs(r2).max() * .4; [y.__setitem__(slice(int(t * SR), int(t * SR) + len(q)), y[int(t * SR):int(t * SR) + len(q)] + q) for t in (.6, 2.9, 5.1)]
save("rats-real", fade(np.tanh(2.5 * y / np.abs(y).max()), .05, .2))
W = raw(218163); save("wood-groan", fade(hp(speed(W[int(8.0 * SR):int(11.4 * SR)], .8), 45), .08, .1)); D = raw(578491); save("stone-door", fade(hp(D[int(.4 * SR):int(13 * SR)], 40), .05, .3))
json.dump(dict(sorted(INFO.items())), open(HERE + "/fx.json", "w"), indent=0); print(len(INFO), "cuts", {k: tuple(v.values()) for k, v in INFO.items()})
