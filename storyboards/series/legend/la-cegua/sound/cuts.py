#!/usr/bin/env python3
# La Cegua: the recordings cut for this film -> sound/fx/*.ogg + fx.json (committed; run again only to change a cut).
#   nice -n 19 python3 storyboards/series/legend/la-cegua/sound/cuts.py [name ...]     (needs numpy, scipy; fetches into out/legend-ce/snd/fs, reads the licence first: only CC0 passes)
# fx.json: name -> hit = where in the file the sound begins (s): the mix puts THAT on the cue.
# MARE, SCREAM:   freesound.org/s/479674 "R13-02 Scared Neighs" craigsmith CC0
# MARE, SNORTS:   freesound.org/s/437111 "G38-16 Four Horse Snorts" craigsmith CC0
# MARE, BREATH:   freesound.org/s/275388 "Horse Breathing" metaepitome CC0 | freesound.org/s/619069 "Horse breathing" mrrap4food CC0
# HOOVES:         freesound.org/s/479722 "R13-50 Horse Heavy Gallop" craigsmith CC0 | freesound.org/s/159498 "sfx-horse-steps-1" davilca CC0 (real steps on a dirt road)
# SADDLE, BIT:    freesound.org/s/481925 "R26-20 Foley Saddle Leather and Chains" craigsmith CC0 | freesound.org/s/475481 "Horse harness 1" o_ciz CC0
# THE CHILD:      freesound.org/s/877224 "Little Girl Whimpering and Sniffling Inside a Car" tonu.muzic CC0 | freesound.org/s/198325 "sleepingchild" schafferdavid CC0
# WOOD:           freesound.org/s/438351 "G27-05 Wooden Creaks and Squeaks" craigsmith CC0 | freesound.org/s/368682 "Knocking On Screen 02" LilMati CC0
# THE TICK:       VCSL "Woodblock/wood_click_mp" CC0 https://github.com/sgossner/VCSL (out/instruments/vcsl)
# SEEDS:          freesound.org/s/833732 "Dropping handful of seeds" CC0 | freesound.org/s/556974 "Pouring grain or seeds" lucasfuchs CC0 (the rain of seeds is built from their single grains)
import html, json, os, re, subprocess, sys, time
import numpy as np
from scipy.signal import butter, sosfiltfilt
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); RAW = ROOT + "/out/legend-ce/snd/fs"; OUT = HERE + "/fx"
os.makedirs(RAW, exist_ok=True); os.makedirs(OUT, exist_ok=True); SR = 44100; ONLY = sys.argv[1:]; MEM = {}; INFO = {}

def get(u):
    for _ in range(5):
        r = subprocess.run(["curl", "-sfL", "-m", "60", u], capture_output=True)
        if r.returncode == 0 and r.stdout: return r.stdout
        time.sleep(6)
    sys.exit(f"could not fetch {u}")
def rd(p): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
def raw(i):
    if i not in MEM:
        p = f"{RAW}/{i}.ogg"
        if not os.path.exists(p):
            t = get(f"https://freesound.org/s/{i}/").decode("utf8", "ignore"); lic = re.search(r"creativecommons\.org/([^\"\s<]*)", t); og = re.search(r'data-ogg="([^"]*)"', t)
            if not lic or "publicdomain/zero" not in lic[1]: sys.exit(f"{i}: not CC0 ({lic and lic[1]})")
            data = get(html.unescape(og[1]).replace("-lq", "-hq")); open(p, "wb").write(data)
        MEM[i] = rd(p)
    return MEM[i]
hp = lambda x, f: sosfiltfilt(butter(2, f, "high", fs=SR, output="sos"), x)
def fade(x, a=.004, b=.06):
    x = x.copy(); n, m = max(1, int(a * SR)), max(1, min(len(x), int(b * SR))); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m) ** 1.5; return x
def cut(i, a, b, lo=60, fi=.008, fo=.08): return fade(hp(raw(i)[int(a * SR):int(b * SR)], lo), fi, fo)
def onset(x):                                                  # first moment within 18 dB of the loudest
    h = int(.002 * SR); n = len(x) // h; e = np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1)); return max(0, int(np.argmax(e > .125 * e.max())) - 1) * h / SR
def save(name, x):
    if ONLY and name not in ONLY: return
    x = x / (np.abs(x).max() + 1e-9) * .89; INFO[name] = {"hit": round(onset(x), 4), "sec": round(len(x) / SR, 3)}
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libvorbis", "-q:a", "3", f"{OUT}/{name}.ogg"], input=x.astype(np.float32).tobytes(), check=True)

save("scream", cut(479674, .70, 1.98, 120)); save("neigh-2", cut(479674, 6.38, 7.18, 120)); save("neigh-3", cut(479674, 9.14, 9.90, 120))
save("snort-1", cut(437111, 4.30, 4.80, 90)); save("snort-2", cut(437111, 5.95, 7.02, 90)); save("snort-3", cut(437111, 8.48, 8.98, 90))
save("blow-soft", cut(437111, .44, 1.56, 70, .09, .4))
save("tremble", cut(275388, .08, 3.9, 80, .02, .2)); save("groan", cut(619069, 13.12, 14.5, 55, .03, .4)); save("low-blow", cut(619069, 11.18, 11.9, 55, .02, .2))
for k, (a, b) in enumerate(((16.26, 18.44), (4.98, 7.30), (7.48, 9.76))): save(f"gallop-{k + 1}", cut(479722, a, b, 55, .02, .02))
save("walk", cut(159498, 1.76, 7.46, 70, .02, .05))
for k, a in enumerate((7.66, 7.96, 8.64, 9.28)): save(f"hoof-{k + 1}", cut(159498, a, a + .27, 70, .004, .08))
save("saddle-1", cut(481925, 8.58, 9.56, 120)); save("saddle-2", cut(481925, 6.70, 7.84, 120))
save("bit-1", cut(475481, 17.10, 19.40, 500, .03, .2)); save("bit-2", cut(475481, 11.96, 13.70, 500, .03, .2))
save("cry-1", cut(877224, 3.06, 5.28, 160, .03, .2)); save("cry-2", cut(877224, 1.26, 2.50, 160, .03, .2)); save("cry-3", cut(877224, 21.46, 23.05, 160, .03, .2))
save("sniff", cut(877224, 16.08, 17.40, 300, .02, .1))
save("girl-breath-1", cut(198325, 2.80, 5.00, 150, .05, .2)); save("girl-breath-2", cut(198325, 8.44, 10.30, 150, .05, .2))
save("creak-low", cut(438351, 22.36, 25.40, 70, .03, .2)); save("creak-high", cut(438351, 15.16, 15.46, 200, .004, .05)); save("creak-mid", cut(438351, 33.28, 34.48, 80, .02, .1))
save("pane", cut(368682, 0, .2, 120, .001, .05))

# THE TICK (the seed between her teeth): one wood block click of VCSL (CC0, https://github.com/sgossner/VCSL), always this one file
MEM["wb"] = rd(ROOT + "/out/instruments/vcsl/Idiophones/Struck Idiophones/Woodblock/wood_click_mp.wav")
t_ = hp(MEM["wb"], 500); o_ = onset(t_); save("tick", fade(t_[max(0, int((o_ - .002) * SR)):][:int(.09 * SR)], .0005, .045))

# single grains (seeds on a table, cherry stones): the loudest short rises of the two recordings
def grains():
    out = []
    for i, spans in ((833732, ((9.8, 10.9), (12.3, 13.0), (18.0, 19.4), (20.2, 21.3), (46.7, 47.6))), (556974, ((2.3, 6.6),))):
        for a, b in spans:
            x = hp(raw(i)[int(a * SR):int(b * SR)], 700); h = int(.004 * SR); n = len(x) // h; e = np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1)); last = -20
            for k in range(1, n - 12):
                if e[k] > 2.2 * e[k - 1] and e[k] > .18 * e.max() and k - last > 10:
                    g = fade(x[max(0, k * h - 40):k * h + int(.035 * SR)], .0008, .025); out.append(g / (np.abs(g).max() + 1e-9)); last = k
    return out
G = grains(); rng = np.random.RandomState(11)
def scatter(sec, n, shape, lp=None, rate=1.0, seed=1):
    r = np.random.RandomState(seed); y = np.zeros(int((sec + .2) * SR))
    for k in range(n):
        t = shape(r.rand()) * sec; g = G[r.randint(len(G))]; q = rate * r.uniform(.8, 1.25); g = np.interp(np.arange(0, len(g) - 1, q), np.arange(len(g)), g); i = int(t * SR); m = min(len(g), len(y) - i); y[i:i + m] += g[:m] * r.uniform(.25, 1.) ** 1.6
    return y if lp is None else sosfiltfilt(butter(2, lp, "low", fs=SR, output="sos"), y)
save("seed-rain", scatter(1.7, 260, lambda u: u ** 1.7, seed=3))                                       # many at once, then thinning
save("seed-earth", scatter(1.6, 120, lambda u: u ** 1.4, lp=2600, rate=.65, seed=4))                    # duller, on dry earth
save("seed-few", scatter(.55, 7, lambda u: u, rate=.8, seed=9))                                          # a few roll out onto wood
print(len(G), "grains")
if not ONLY: json.dump(dict(sorted(INFO.items())), open(HERE + "/fx.json", "w"), indent=0)
print(len(INFO), "cuts", {k: (v["hit"], v["sec"]) for k, v in INFO.items()})
