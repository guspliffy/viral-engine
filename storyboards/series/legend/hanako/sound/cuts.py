#!/usr/bin/env python3
# Hanako-san: the recordings cut for this film -> sound/fx/*.ogg + fx.json (committed; run again only to change a cut). (Pattern: ../../hachishakusama-2/sound/cuts.py)
#   nice -n 19 python3 storyboards/series/legend/hanako/sound/cuts.py [name ...]     (fetches from freesound.org into out/legend-hn/a1/fs, reads the licence there first: only CC0 passes; needs numpy, scipy)
# fx.json: name -> hit = where in the file its loudest rise lies (s): the mix puts THAT on the cue.
# HER SIGN:  461075 "1.10_burning-paper" (CC0), very near, dry: burn-1..5 (short curls), burnlong
# KNOCK:     553297 "Knocking 3 Times on Wood" (CC0): knock (the last of the three)
# TILES:     369889 "Hand elbow impact on tile, porcelain, bathroom sink" (CC0): palm-1..5 | 138072 "tennis shoes tile floor" (CC0): shoe-1..8 | 759613 "smooth hard floor barefoot" (CC0): bare-1..5
# WASHROOM:  223049 "Drips" (CC0): drip-1..8 | 513342 "Toilet door1" (CC0): stall, latch
# CLOTHES:   494800 "Jacket Zipper 2" (CC0): zip | 454624 "boots leather bend creaking squeeze" + 501015 "Leather Stress 1" (CC0): strap, strap2 | 691909 "Teeth clack 2" (CC0): bite | 860150 "Single Clap" (CC0): clap
# TOWN:      610413 "clean swing squeaking" (CC0): swing | 547408 "bike bell" (CC0): bell | 826604 "bicycle rideby" (CC0): bike | 625405 "Evening Crows & Crickets" (CC0): evening | 870617 "School Yard Recess Close" (CC0): yard
# WAR:       607382 "Long Air Raid Siren" (CC0): siren | 213099 "War Planes Overhead!" (CC0): planes
import html, json, os, re, subprocess, sys, warnings
import numpy as np
from scipy.signal import butter, sosfiltfilt
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); RAW = ROOT + "/out/legend-hn/a1/fs"; OUT = HERE + "/fx"; SFX = ROOT + "/assets/sfx/"
warnings.filterwarnings("ignore"); os.makedirs(RAW, exist_ok=True); os.makedirs(OUT, exist_ok=True); SR = 44100; ONLY = sys.argv[1:]; MEM = {}
INFO = json.load(open(HERE + "/fx.json")) if os.path.exists(HERE + "/fx.json") else {}
get = lambda u: subprocess.run(["curl", "-sL", "-m", "80", u], capture_output=True).stdout
def rd(p): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
def raw(i):
    if i in MEM: return MEM[i]
    p = f"{RAW}/{i}.ogg" if isinstance(i, int) else SFX + i
    if isinstance(i, int) and not os.path.exists(p):
        t = get(f"https://freesound.org/s/{i}/").decode("utf8", "ignore"); lic = re.search(r"creativecommons\.org/([^\"\s<]*)", t); og = re.search(r'data-ogg="([^"]*)"', t)
        if not lic or "publicdomain/zero" not in lic[1]: sys.exit(f"{i}: not CC0 ({lic and lic[1]})")
        open(p, "wb").write(get(html.unescape(og[1]).replace("-lq", "-hq")))
    MEM[i] = rd(p); return MEM[i]
hp = lambda x, f: sosfiltfilt(butter(2, f, "high", fs=SR, output="sos"), x)
lp = lambda x, f: sosfiltfilt(butter(2, f, "low", fs=SR, output="sos"), x)
def fade(x, a=.002, b=.05): x = x.copy(); n, m = max(1, int(a * SR)), max(1, min(len(x), int(b * SR))); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m) ** 1.5; return x
def rise(x): h = 44; e = np.sqrt(np.convolve(x * x, np.ones(132) / 132, "full")[131:][::h]); d = e[4:] - e[:-4]; return (int(np.argmax(d)) + 4) * h / SR
def speed(x, r): n = int(len(x) / r); return np.interp(np.arange(n) * r, np.arange(len(x)), x)
def cut(i, a, n, lo=60): return hp(raw(i)[max(0, int(a * SR)):int((a + n) * SR)], lo)
def norm(x): return x / (np.abs(x).max() + 1e-9)
def front(x, pre=.005, within=9.): h = rise(x[:int(within * SR)]); return x[int(max(0, h - pre) * SR):]
def lay(sec, *parts):
    y = np.zeros(int(sec * SR))
    for t, g, x in parts: i = int(t * SR); m = min(len(x), len(y) - i); y[i:i + m] += g * norm(x[:m])
    return y
def save(name, x, hit=None):
    if ONLY and name not in ONLY: return
    x = norm(x) * .89; INFO[name] = {"hit": round(float(rise(x) if hit is None else hit), 4), "sec": round(len(x) / SR, 3)}
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libvorbis", "-q:a", "5", f"{OUT}/{name}.ogg"], input=x.astype(np.float32).tobytes(), check=True)

# ---- cuts
def after(i, t, n, pre=.008, lo=70, win=.5):
    """the first hard rise after second t of recording i, n seconds of it"""
    x = hp(raw(i)[int(t * SR):int((t + win) * SR)], lo); return cut(i, t + max(0, rise(x) - pre), n, lo)
for k, (t, n) in enumerate([(1.9, .75), (2.9, .9), (4.3, .8), (5.3, 1.1), (6.7, .85)], 1): save(f"burn-{k}", fade(cut(461075, t, n, 300), .02, .25), .03)
save("burnlong", fade(cut(461075, 3.9, 6.0, 250), .15, .5), .15)
save("knock", fade(after(553297, .55, .5, lo=60), .001, .2))
for k, t in enumerate([.22, 1.45, 3.85, 5.55, 6.45], 1): save(f"palm-{k}", fade(after(369889, t, .4), .001, .2))
drops = [.35, 1.3, 2.4, 3.4, 4.35, 5.35, 6.3, 7.3]
for k, t in enumerate(drops, 1): save(f"drip-{k}", fade(after(223049, t, .5, lo=120, win=.6), .001, .25))
sx = raw(138072); h = int(.01 * SR); e = np.sqrt((sx[:len(sx) // h * h].reshape(-1, h) ** 2).mean(1)); top = []
for i in np.argsort(-(e[2:] - e[:-2])):
    if all(abs(i - j) > 28 for j in top) and .3 * SR < i * h < len(sx) - SR: top.append(int(i))
    if len(top) == 8: break
for k, i in enumerate(sorted(top), 1): save(f"shoe-{k}", fade(cut(138072, i * h / SR - .03, .3, 90), .003, .12))
bx = raw(759613); e = np.sqrt((bx[:len(bx) // h * h].reshape(-1, h) ** 2).mean(1)); top = []
for i in np.argsort(-(e[2:] - e[:-2])):
    if all(abs(i - j) > 28 for j in top) and i * h < len(bx) - .3 * SR: top.append(int(i))
    if len(top) == 5: break
for k, i in enumerate(sorted(top), 1): save(f"bare-{k}", fade(cut(759613, max(0, i * h / SR - .03), .28, 70), .003, .12))
save("stall", fade(after(513342, 8.6, .9, lo=50), .001, .4)); save("latch", fade(after(513342, 3.1, .35, lo=200), .001, .15))
save("zip", fade(cut(494800, .02, 1.3, 200), .02, .08), .05)
save("strap", fade(cut(454624, 1.3, 1.1, 120), .05, .3)); save("strap2", fade(cut(501015, .35, .7, 120), .02, .2)); save("bite", fade(raw(691909), .001, .05)); save("clap", fade(raw(860150), .001, .1))
save("swing", fade(cut(610413, 1.0, 5.5, 200), .05, .4)); save("bell", fade(raw(547408), .001, .15)); save("bike", fade(cut(826604, .6, 3.3, 150), .3, .8))
save("evening", fade(cut(625405, 2, 14, 250), .3, .5), .3); save("yard", fade(cut(870617, 9, 12, 250), .3, .5), .3)
save("siren", fade(cut(607382, 5.2, 9, 150), .2, .8), .2); save("planes", fade(cut(213099, .4, 9.5, 40), .3, .8), .3)
json.dump(dict(sorted(INFO.items())), open(HERE + "/fx.json", "w"), indent=0); print(len(INFO), "cuts;", " ".join(f"{k} {v['sec']}/{v['hit']}" for k, v in sorted(INFO.items())))
