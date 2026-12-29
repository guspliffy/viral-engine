#!/usr/bin/env python3
# Rozafa: the recordings cut for this film -> sound/fx/*.ogg + fx.json (committed; run again only to change a cut).
#   nice -n 19 python3 storyboards/series/legend/rozafa/sound/cuts.py [name ...]     (fetches from freesound.org into out/legend-roz/fs, reads the licence there first: only CC0 passes; needs numpy, scipy)
# fx.json: name -> hit = where in the file its loudest rise lies (s): the mix puts THAT on the cue.
# HER, STONE ON STONE:  738784 "Heavy Stone Scraping, Being Dragged" (CC0) grind-* | 593489 "Stone slab" (CC0) scr-* | 457529 "Opening the sarcophagus" (CC0) sarc-* | 321488 "Scraping Stone" (CC0) gritty | 667283, 667284 "Stone Scrape" (CC0) grit-* | 316688 "Stone rolling on stone, pestle & mortar" (CC0) roll
# HER FINGERTIPS:       565914 "stone on stone" (CC0) tick-*: single hard taps of one stone on another
# STONE CRACKS:         884959 "STONE BREAKING" (CC0) crack-*
# THE WALL FALLS:       540913 "Big bricks falling sound", 542330 "BricksFalling_OWI", 655368 "rock slide" (all CC0). wall = all three; stone-one (the last sound of the film) = ONE stone out of 542330, which is also in wall
# MORTAR, DUST:         661217 "Rendering walls with cement in bathroom" (CC0) mort-* | 569746 "Gravel Stone Dirt Debris Falling Small" (CC0) trickle | 326304 "sandfall" (CC0) dust | 661219 "Scraping down white set plaster from bathroom wall" (CC0) plaster: a blade scraping white plaster off a real wall
# FROM BEHIND:          180682 "fingernails on plaster wall" (CC0) scratch-*
# DOOR, BOLT, KEY:      787806 "Door Closing In A Creepy Castle" + 407305 "door wood heavy antique castle dungeon lock unlock turn key" (both CC0) doorkey: ONE file, the same in 9 and 28
# BREATH:               476898 "Boy Pack 1" (CC0) boy | 427365 "Man Breathing" (CC0) man | 547906 "Quick deep breath" (CC0) inhale | 617380 "Man Breathing Deep Breathe" + 331527 "Wind howling through window crack" (both CC0) hole: her breath
# COUGH, BABY:          399627 "Boy Coughing #1" (CC0) cough-* | 219655 "Baby Scream" (CC0) | 479840 "Fussy Baby" (CC0) fuss-* | 569122 "BabyCrying2018" (CC0) babycry
# THINGS:               115919 "Chairs Break, Crash, pieces move" (CC0) chair | 524999 "ceramic cup shatters on tile floor" (CC0) cup | 855844 "Whoosh, long bamboo stick" (CC0) whip | 387426 "Single Skylark" (CC0) lark | chalk-*: the shelf's chalk (FSD50K, CC0)
# HEART, ROPE:          lub-*, dub-*, rope-*: cut for The Fox Sister from 831630 and 862995 (both CC0), copied unchanged from ../../fox-sister/sound/fx
import html, json, os, re, shutil, subprocess, sys, warnings
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt, stft, istft
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); RAW = ROOT + "/out/legend-roz/fs"; OUT = HERE + "/fx"; REAL = ROOT + "/assets/sfx/real/"
warnings.filterwarnings("ignore"); os.makedirs(RAW, exist_ok=True); os.makedirs(OUT, exist_ok=True); SR = 44100; ONLY = sys.argv[1:]; MEM = {}
INFO = json.load(open(HERE + "/fx.json")) if os.path.exists(HERE + "/fx.json") else {}
get = lambda u: subprocess.run(["curl", "-sL", "-m", "80", u], capture_output=True).stdout
def rd(p): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
def raw(i):
    if i in MEM: return MEM[i]
    p = f"{RAW}/{i}.ogg" if isinstance(i, int) else REAL + i
    if isinstance(i, int) and not os.path.exists(p):
        t = get(f"https://freesound.org/s/{i}/").decode("utf8", "ignore"); lic = re.search(r"creativecommons\.org/([^\"\s<]*)", t); og = re.search(r'data-ogg="([^"]*)"', t)
        if not lic or "publicdomain/zero" not in lic[1]: sys.exit(f"{i}: not CC0 ({lic and lic[1]})")
        open(p, "wb").write(get(html.unescape(og[1]).replace("-lq", "-hq")))
    MEM[i] = rd(p); return MEM[i]
hp = lambda x, f: sosfiltfilt(butter(2, f, "high", fs=SR, output="sos"), x)
lp = lambda x, f: sosfiltfilt(butter(2, f, "low", fs=SR, output="sos"), x)
bp = lambda x, a, b: sosfiltfilt(butter(2, [a, b], "band", fs=SR, output="sos"), x)
def fade(x, a=.002, b=.05): x = x.copy(); n, m = max(1, int(a * SR)), max(1, min(len(x), int(b * SR))); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m) ** 1.5; return x
def rise(x): h = 44; e = np.sqrt(np.convolve(x * x, np.ones(132) / 132, "full")[131:][::h]); d = e[4:] - e[:-4]; return (int(np.argmax(d)) + 4) * h / SR
def speed(x, r): n = int(len(x) / r); return np.interp(np.arange(n) * r, np.arange(len(x)), x)
def cut(i, a, n, lo=60): return hp(raw(i)[max(0, int(a * SR)):int((a + n) * SR)], lo)
def blow(i, t, n, lo=60, pre=.012, end=.15):                 # one sound: `pre` before its steepest moment within .15 s of t
    x = cut(i, t - .12, n + .4, lo); h = rise(x[:int(.34 * SR)]); x = x[int(max(0, h - .004 - pre) * SR):][:int(n * SR)]; return fade(x, .004, end)
def clean(x, floor_q=.12, over=2.2, keep=.08):               # the room's own noise taken off (measured in the quietest frames of the same recording)
    f, t, Z = stft(x, SR, nperseg=1024, noverlap=768); m = np.abs(Z); n = np.quantile(m, floor_q, axis=1)[:, None]; g = np.clip(1 - over * n / (m + 1e-12), keep, 1); return istft(Z * g, SR, nperseg=1024, noverlap=768)[1][:len(x)]
def save(name, x, hit=None, q="4", **more):
    if ONLY and name not in ONLY: return
    x = x / (np.abs(x).max() + 1e-9) * .89; INFO[name] = {"hit": round(float(rise(x) if hit is None else hit), 4), "sec": round(len(x) / SR, 3), **more}
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libvorbis", "-q:a", q, f"{OUT}/{name}.ogg"], input=x.astype(np.float32).tobytes(), check=True)


def room(x, sec=1.4, wet=.35, lo=160, hi=3800, decay=4.2):   # a stone room behind a dry recording
    n = int(sec * SR); ir = bp(np.random.RandomState(3).randn(n), lo, hi) * np.exp(-np.arange(n) / SR * decay); ir[:int(.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum()); y = np.pad(x, (0, n)); return y + wet * np.fft.irfft(np.fft.rfft(y, 2 * len(y)) * np.fft.rfft(ir, 2 * len(y)))[:len(y)]
def close(x, drive=2.2, body=.9): x = x / np.abs(x).max(); x = x + body * bp(x, 350, 3600); return np.tanh(drive * x / np.abs(x).max())     # nearer to the ear: the grain of the stone comes up, so that a phone plays it
def lay(n, *parts):                                              # parts: (second, gain, sound)
    y = np.zeros(int(n * SR))
    for t, g, x in parts: i = int(t * SR); m = min(len(x), len(y) - i); y[i:i + m] += g * x[:m] / np.abs(x).max()
    return y

# ---- HER: stone on stone.  grind = one heavy drag, scr = a shorter jerk, sarc = a slab that gives way, gritty = small and dry, roll = goes on and on (bed)
for k, (a, n) in enumerate(((2.0, 1.15), (4.08, 1.5), (8.0, 1.05), (11.05, 1.4), (16.15, 1.3), (22.05, 1.3), (26.55, 1.1))): save(f"grind-{k + 1}", fade(close(cut(738784, a, n, 55)), .01, .12))
for k, (a, n) in enumerate(((.68, .8), (2.2, .9), (3.1, .85), (5.6, 2.9), (7.7, .9))): save(f"scr-{k + 1}", fade(close(cut(593489, a, n, 80), 1.8, 1.3), .01, .12))
for k, (a, n) in enumerate(((.85, .7), (2.82, 1.05), (4.1, 1.5), (5.75, 1.2))): save(f"sarc-{k + 1}", fade(close(cut(457529, a, n, 70), 1.8, .8), .015, .12))
save("gritty", fade(close(cut(321488, .02, 1.62, 120), 1.8, .8), .02, .15)); save("grit-1", fade(close(cut(667283, .08, 1.3, 200), 1.5, .5), .01, .1)); save("grit-2", fade(close(cut(667284, .02, 1.15, 200), 1.5, .5), .01, .1)); save("roll", fade(cut(316688, 3.5, 11.5, 120), .05, .1), .05)
for k, t in enumerate((2.33, 2.87, 6.45, 7.05, 20.9, 21.56, 22.2, 22.85, 24.75, 25.4, 26.05, 27.35)): save(f"tick-{k + 1}", blow(565914, t, .13, 420, pre=.003, end=.07))
for k, t in enumerate((.42, .6, 9.87, 10.27, 11.22, 9.02)): save(f"crack-{k + 1}", blow(884959, t, .36 if k != 2 else .22, 90, pre=.004, end=.2))
# ---- the wall, and the one stone
ONE = blow(542330, .47, .24, 60, pre=.004, end=.12); BO = blow(542330, 1.08, .1, 90, pre=.004, end=.06)
W1, W2, W3 = fade(cut(540913, .0, 2.4, 45), .001, .5), fade(cut(542330, .45, 1.4, 60), .002, .2), fade(cut(655368, 2.07, 4.2, 70), .004, 1.2)
x = lay(4.4, (0, 1., W1), (.004, .9, W2), (.12, .7, W3), (.0, .8, speed(W1, .62)), (.62, .6, speed(W2, .8)), (1.0, .45, W1)); save("wall", fade(room(np.tanh(2. * x / np.abs(x).max()), 1.2, .3), .001, .8)[:int(4.6 * SR)], .004, q="5")
x = lay(.9, (0, 1., speed(ONE, .72)), (0, .5, speed(ONE, .5)), (.42, .28, speed(BO, .8)), (.56, .12, speed(BO, .95))); save("stone-one", fade(room(x, 2.0, .42, decay=2.6), .001, 1.2), .004, q="5")
# ---- mortar, dust, plaster, chalk, behind the plug
for k, (a, n) in enumerate(((68.1, .75), (69.2, .8), (72.2, .7), (74.85, .75), (75.85, .8))): save(f"mort-{k + 1}", fade(clean(cut(661217, a - .6, n + 1.2, 180), .15, 2.)[int(.6 * SR):int((.6 + n) * SR)], .03, .12))
save("trickle", fade(cut(569746, 0, 3.1, 250), .005, .4), .02); save("dust", fade(clean(cut(326304, .4, 3.6, 900), .05, 1.2), .2, .6), .3)
save("plaster", fade(clean(cut(661219, 9.4, 11.5, 420), .1, 1.4), .05, .2), .1)
for k, (a, n) in enumerate(((1.4, .5), (3.0, .42), (4.15, .5), (8.0, .6))): x = clean(cut(180682, a, n, 200), .05, 1.); u = np.linspace(0, 1, len(x)); save(f"scratch-{k + 1}", x * np.sin(np.pi * u ** .6) ** .8)
for k, (a, n) in enumerate(((1.095, .62), (1.93, .72))): save(f"chalk-{k + 1}", fade(hp(raw("chalk/chalk-02.ogg")[int(a * SR):int((a + n) * SR)], 260), .002, .1), .012)
# ---- door, bolt, key: ONE recording for 9 and 28 (hit = the blow of the door)
D, K = cut(787806, 6.55, 4.0, 45), lambda a, n, lo=140: cut(407305, a, n, lo)
save("doorkey", fade(lay(3.4, (0, 1., D / np.abs(D).max()), (1.0, .55, fade(K(2.75, .7), .01, .2)), (1.5, .5, fade(K(5.75, .7), .01, .2)), (1.95, .62, fade(K(8.0, .75), .01, .3))), .15, .6), float(np.argmax(np.abs(D) > .3 * np.abs(D).max())) / SR, q="5")
# ---- breath
save("boy", fade(clean(speed(cut(476898, 61.3, 10.3, 250), 1.22), .15, 2.4, .04), .05, .1), .1); x = speed(cut(427365, .05, 7.7, 70), .86); save("man", fade(x, .05, .1), .3)
save("inhale", fade(clean(speed(cut(547906, 1.25, 1.0, 300), 1.12), .1, 2.6, .03)[int(.16 * SR):int(.72 * SR)], .05, .04), .2)
x = speed(cut(617380, 2.5, 1.75, 120), .72); n = len(x); u = np.arange(n) / SR; w = clean(cut(331527, 9, n / SR + .1, 500), .1, 1.2)[:n]; e = np.sin(np.pi * np.linspace(0, 1, n) ** .55) ** .8
x = x / np.abs(x).max() + 1.1 * bp(x, 760, 1050) / np.abs(x).max() * 2 + .8 * bp(x, 1900, 2600) / np.abs(x).max() * 2 + .32 * bp(w, 600, 1600) / np.abs(w).max(); save("hole", fade(x * e * (1 - .32 * (.5 + .5 * np.sin(2 * np.pi * np.cumsum(5.5 + 1.5 * np.sin(2 * np.pi * .6 * u)) / SR))), .04, .3), .5, q="5")
for k, t in enumerate((1.78, 1.36, .93)): save(f"cough-{k + 1}", blow(399627, t, .4 if k else .3, 130, pre=.004, end=.08))
save("babyscream", fade(cut(219655, 1.5, 2.0, 200), .01, .15)); save("babycry", fade(cut(569122, 4.0, 7.2, 250), .05, .6), .2)
for k, (a, n) in enumerate(((5.95, .95), (7.35, .9), (.45, .9))): save(f"fuss-{k + 1}", fade(clean(cut(479840, a - .4, n + .8, 260), .12, 1.8)[int(.4 * SR):int((.4 + n) * SR)], .03, .15))
# ---- things
T = hp(raw("wood-crack/wood-crack-01.ogg"), 120); T2 = hp(raw("stick-snap/stick-snap-02.ogg"), 200); h1, h2 = rise(T[:int(.3 * SR)]), rise(T2[:int(.6 * SR)])
C = blow(115919, 3.37, 2.1, 60, pre=.004, end=.7); save("chair", fade(np.tanh(1.8 * lay(2.1, (0, 1., C), (0, .9, T[int(max(0, h1 - .008) * SR):]), (0, .8, T2[int(max(0, h2 - .008) * SR):]))), .001, .7), .006)
x = cut(524999, 0, 1.9, 150); h = rise(x[:int(.4 * SR)]); save("cup", fade(x[int(max(0, h - .008) * SR):], .001, .4)); save("whip", fade(speed(cut(855844, 0, .6, 80), .72), .01, .2)); x = fade(speed(cut(617380, 2.6, 1.5, 100), .9), .3, .02)[::-1]; save("suck", x * np.linspace(.02, 1, len(x)) ** 1.6, len(x) / SR - .03)
save("lark", fade(cut(387426, 12, 12, 1700), .4, .6), .4)
for n in [f"rope-{i}" for i in range(1, 8)] + [f"{b}-{i}" for b in ("lub", "dub") for i in (1, 2, 3)]:
    if not ONLY or n in ONLY: Y = HERE + "/../../fox-sister/sound/"; shutil.copy(f"{Y}fx/{n}.ogg", f"{OUT}/{n}.ogg"); INFO[n] = json.load(open(Y + "fx.json"))[n]
json.dump(dict(sorted(INFO.items())), open(HERE + "/fx.json", "w"), indent=0)
print(len(INFO), "cuts;", {k: tuple(v.values()) for k, v in INFO.items()})
