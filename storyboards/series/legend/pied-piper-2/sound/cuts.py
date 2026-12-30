#!/usr/bin/env python3
# The Pied Piper: the recordings cut for this film -> sound/fx/*.ogg + fx.json (committed; run again only to change a cut).
#   python3 storyboards/series/legend/pied-piper-2/sound/cuts.py [name ...]     (fetches from freesound.org into out/legend-pp/fs and reads the licence there: only CC0 passes)
# HIS PIPE:   179061 "sheepbone flute" Hedmarking (CC0): a real flute made of a sheep's bone, five steady notes -> pipe-1..5 (Hz in fx.json); sound/score.py plays the tune on them
# FEET:       heel-* (wood) shelf barefoot-run (FSD50K, CC0), stone-* shelf barefoot-tile (CC0), both cut into single steps
# SCRUBBING:  559696 "scrubbing the floor" (CC0) scrub-* | CUP 524999 "ceramic cup shatters on tile floor" (CC0) cup | JUG 186363 "pottery-dish-smash" (CC0) jug
# ROPE:       862995 (CC0) rope-*: copied from ../../fox-sister | HILL: 738784, 457529 (CC0) grind-*, sarc-*, stone-one: copied from ../../rozafa | palm, lace: 457067, 664929 (CC0) cut for Snow White
import html, json, os, re, shutil, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfiltfilt
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); RAW = ROOT + "/out/legend-pp/fs"; OUT = HERE + "/fx"; REAL = ROOT + "/assets/sfx/real/"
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
P = raw(179061)
for k, (a, b, f) in enumerate(((.08, .50, 1283), (.64, 1.12, 1474), (1.19, 1.65, 1603), (1.73, 2.15, 1748), (2.26, 2.72, 1908))): save(f"pipe-{k + 1}", fade(hp(P[int(a * SR):int(b * SR)], 500), .012, .03), hz=f)
W, T = raw("barefoot-run/barefoot-run-01.ogg"), raw("barefoot-tile/barefoot-tile-01.ogg")
def one(X, t, n=.24, lo=45): x = X[int(max(0, t - .06) * SR):int((t + n) * SR)]; h = rise(x[:int(.14 * SR)]); return fade(hp(x[int(max(0, h - .008) * SR):], lo), .002, .09)
for k, t in enumerate((.63, .95, 1.86, 2.18, 2.79, 3.72, 4.04, 4.35)): x = one(W, t); save(f"heel-{k + 1}", x + .9 * lp(np.tanh(3 * x / np.abs(x).max()), 170) * np.abs(x).max())
for k, t in enumerate((.58, 1.38, 1.67, 3.31, 3.59, 4.35)): x = one(T, t, .22); save(f"stone-{k + 1}", x + .5 * lp(np.tanh(3 * x / np.abs(x).max()), 220) * np.abs(x).max())
S = raw(559696)
for k, (a, b) in enumerate(((1.2, 1.62), (2.62, 3.02), (3.24, 3.6), (3.58, 3.98))): save(f"scrub-{k + 1}", fade(hp(S[int(a * SR):int(b * SR)], 180), .03, .1))
C = raw(524999); save("cup", fade(hp(C[int(.19 * SR):int(1.5 * SR)], 120), .001, .5)); J = raw(186363); save("jug", fade(hp(speed(J[int(2.71 * SR):int(4.3 * SR)], .82), 90), .001, .6))
save("loaf", fade(lp(raw("body-fall/body-fall-02.ogg"), 900), .002, .1))
for src, names in ((HERE + "/../../fox-sister/sound/fx/", ["rope-1", "rope-2", "rope-3", "rope-5"]), (HERE + "/../../rozafa/sound/fx/", ["grind-1", "grind-3", "sarc-2", "stone-one", "grit-1"]), (ROOT + "/out/legend-pp/sw/", ["palm", "palm-2", "lace-1", "lace-2", "lace-long", "inhale"])):
    for n in names:
        if os.path.exists(f"{src}{n}.ogg") and (not ONLY or n in ONLY): shutil.copy(f"{src}{n}.ogg", f"{OUT}/{n}.ogg"); x = rd(f"{OUT}/{n}.ogg"); INFO[n] = {"hit": round(rise(x), 4), "sec": round(len(x) / SR, 3)}
json.dump(dict(sorted(INFO.items())), open(HERE + "/fx.json", "w"), indent=0); print(len(INFO), "cuts", {k: tuple(v.values()) for k, v in INFO.items()})
