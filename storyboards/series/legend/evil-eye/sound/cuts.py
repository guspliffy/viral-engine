#!/usr/bin/env python3
# The Evil Eye: the recordings cut for this film -> sound/fx/*.ogg + fx.json (committed; run again only to change a cut).
#   nice -n 19 python3 storyboards/series/legend/evil-eye/sound/cuts.py [name ...]     (fetches from freesound.org into out/legend-ee/fs, reads the licence there first: only CC0 passes; needs numpy, scipy)
# fx.json: name -> hit = where in the file its loudest rise lies (s): the mix puts THAT on the cue.
# THE EYE, THIN ICE:    735401 "Ice - Fracture, roots or growing plants" (CC0) + 158623 "sounds like leather" (CC0; a thin skin that crackles) + 209818 "Icy Water - Cracking and Break through" (CC0): ice-1 to ice-5, icebed, squeeze
# THE EYE, WET:         677288 "wet_leather_rub" (CC0) + 836891 "Slime Moving" (CC0) + 814734 "Gore Tear 1" (CC0): lump (second 0 AND 21, one file), split, mouth-1 to mouth-4, wetroll
# ITS TEETH:            691909 "Teeth clack 2" (CC0) + 836891 (CC0): teeth-lock, teeth-part | IT SWALLOWS: 368711 "heavy_swallow" (CC0) + 531755 "Gulp - Hard Swallow" (CC0): gulp-1, gulp-2
# THE EGG:              854005 "Wood, movement, ball, single" (CC0; a small light ball) + the shelf's hands-rub-real (CC0): egg-1 to egg-5 | 250133 "Egg cracking" (CC0) + 627927 "Smashed Egg" (CC0) + 336614 "egg - crack - with hit" (CC0): eggburst
# THE BABY:             219655 "Baby Scream" (CC0): scream-1 (1), scream-2 (19) | 690629 "Newborn baby cry" (CC0): whimper, whimper-b | 260825 "Baby Giggle" (CC0): almost-laugh | 442656 "baby girl breathing" (CC0): babybreath-1, babybreath-2
# THE CHAIR:            115923 "Single Chair hits floor, bounce" (CC0) | THE DOOR: 537825 "open heavy door step out close door" (CC0) + 850566 "Puerta de madera abriendo y cerrando" (CC0) + the shelf's door-slam-real (CC0): doorbang
# STEPS:                138088 "walking_footsteps_flat shoes_tile_floor_6" (CC0): mama-1 to mama-4 | 444619 "Barefoot steps on tile" (CC0): bare-1 to bare-5 | the shelf's run-dirt (CC0): earth-1 to earth-3
# NIGHT, VILLAGE:       705299 "Dogs barking far with echo in a small village" (CC0): dog | 260122 "Indoor adult murmur, medium group" (CC0): murmur, made wordless (pitch and grain, see below)
# IRON:                 the shelf's metal-clank (CC0): hook
# COPIED UNCHANGED from other films of ours, all cut from CC0 recordings (their cuts.py name them): COPY below
# HUMMING, hum-src:     our own voice base (Elena), take L901
import html, json, os, re, shutil, subprocess, sys, warnings
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt, stft, istft
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); RAW = ROOT + "/out/legend-ee/fs"; OUT = HERE + "/fx"; REAL = ROOT + "/assets/sfx/real/"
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

EYE = 677288; SL = 836891; ROW = lambda n, *p: lay(n, *p)
body = lambda x, r=1.: speed(x, r)
# ==== THE EYE
wet = speed(cut(EYE, 1.27, 3.3, 90), .86); sl = speed(cut(SL, 2.6, 2.1, 200), .56)
save("lump", fade(close(ROW(3.6, (0, .9, fade(wet, .002, .4)), (.02, .55, fade(bp(sl, 170, 3400), .004, .3)), (.0, .45, fade(bp(speed(cut(EYE, 3.28, .6, 60), .6), 90, 900), .003, .3)), (1.55, .6, fade(speed(cut(SL, 6.4, .4, 200), .5), .01, .3)), (2.35, .5, fade(speed(cut(SL, 4.98, .25, 200), .5), .01, .2))), 2.0, 1.1), .003, .35), .01)
save("split", fade(close(ROW(1.05, (.012, 1., blow(814734, 3.9, .62, 120, end=.2)), (.0, .8, blow(SL, 6.45, .32, 150, end=.12)), (.05, .7, speed(blow(EYE, 5.62, .35, 80, end=.1), .8)), (.30, .6, blow(SL, 1.8, .2, 200, end=.08)), (.46, .55, blow(814734, 1.25, .3, 120, end=.12)), (.62, .3, speed(blow(SL, 3.1, .2, 200, end=.1), .7))), 2.2, .7), .001, .25))
def ice(a, n, r=.85, sheen=(1.25, .5), lo=170, grow=None, hush=.0):       # 735401 = the ice itself, 158623 = the thin skin of it that crackles
    x = speed(cut(735401, a, n * r, lo), r); s = speed(cut(158623, sheen[0], n * 1.05, 900), 1.05); m = min(len(x), len(s)); e = np.sqrt(np.convolve(x[:m] ** 2, np.ones(1323) / 1323, "same")); e /= e.max(); y = x[:m] / np.abs(x).max() + sheen[1] * s[:m] / np.abs(s).max() * (.25 + .75 * e)
    y = y + 1.5 * bp(y, 500, 3200); y = np.tanh(1.7 * y / np.abs(y).max())
    if grow: y = y * np.linspace(grow[0], grow[1], m) ** 1.3
    return y
save("ice-1", fade(ice(1.05, 1.9, .8, (2.6, .5), grow=(.35, 1.)), .02, .25)); save("ice-2", fade(ice(6.3, 2.4, .8, (3.65, .55), grow=(.4, 1.)), .02, .3)); save("ice-3", fade(ice(11.9, 2.8, .75, (5.9, .45), grow=(.45, 1.)), .02, .35))
save("ice-4", fade(ice(21.1, 2.6, .7, (33.6, .5), grow=(.5, 1.)), .03, .4)); save("ice-5", fade(ice(24.7, .9, .72, (15.6, .5)), .02, .3)); save("ice-6", fade(ice(30.1, 3.0, .7, (3.65, .45), grow=(.5, 1.)), .02, .4))
save("icebed", fade(np.concatenate([ice(6.3, 3.6, .74, (2.6, .35)), ice(12.0, 3.6, .74, (5.9, .35)), ice(30.2, 3.4, .74, (39.9, .3))]), .05, .3), .05)
save("squeeze", fade(close(ROW(.75, (0, 1., fade(ice(8.4, .72, 1.0, (11.3, .5), grow=(.4, 1.)), .01, .05)), (.05, .6, fade(speed(cut(SL, 4.23, .43, 200), .7), .03, .1)), (.42, .7, blow(SL, 6.45, .3, 150, end=.12))), 1.8, .5), .008, .06), .02)
save("teeth-lock", fade(ROW(.34, (.0, 1., speed(cut(691909, 0, .15, 200), .92)), (.004, .55, speed(cut(691909, 0, .15, 200), 1.35)), (.022, .5, speed(cut(691909, 0, .15, 200), 1.2)), (.0, .65, blow(SL, 1.8, .24, 300, end=.12))), .001, .1))
save("teeth-part", fade(ROW(.4, (.0, .9, speed(blow(SL, .4, .22, 300, end=.1), .8)), (.03, .55, speed(cut(691909, 0, .15, 200), 1.5)), (.09, .4, speed(cut(SL, 7.8, .28, 400), .9))), .002, .12))
save("gulp-1", fade(close(ROW(.75, (.0, 1., speed(cut(368711, .02, .5, 80), .8)), (.2, .35, speed(blow(SL, 5.0, .2, 200, end=.1), .6))), 1.5, 1.2), .01, .15)); save("gulp-2", fade(close(ROW(.75, (.0, 1., speed(cut(531755, 0, .5, 80), .8)), (.16, .3, speed(blow(SL, 3.1, .2, 200, end=.1), .6))), 1.5, 1.2), .01, .15))
for k, (t, r) in enumerate(((.38, .9), (1.5, .8), (3.12, .85), (7.65, .75))): save(f"mouth-{k + 1}", fade(bp(speed(blow(SL, t, .1, 300, end=.05), r), 500, 6500), .001, .05))
save("wetroll", fade(close(ROW(1.5, (0, .8, fade(speed(cut(854005, 1.0, 1.5, 120), .72)[:int(1.5 * SR)], .02, .1)), (0, 1., fade(speed(cut(EYE, .3, 1.6, 90), 1.05), .02, .1)), (.1, .5, fade(speed(cut(SL, 3.47, .53, 200), .55), .03, .1)), (.85, .5, fade(speed(cut(SL, 4.23, .43, 200), .6), .03, .1))), 1.8, .8), .015, .02), .03)
# ==== THE EGG on his forehead: a light ball rolls, skin rubs under it; five rolls, each one way
rub = raw("hands-rub-real/hands-rub-real-01.ogg")
for k, (a, n, r) in enumerate(((1.1, .62, 1.0), (1.75, .55, 1.05), (5.2, .5, 1.1), (5.9, .42, 1.15), (6.8, .36, 1.2))):
    x = speed(cut(854005, a, n * r, 250), r); w = np.sin(np.linspace(0, np.pi, len(x))) ** .7; b = hp(rub[int((.4 + .5 * k) * SR):][:len(x)], 400); save(f"egg-{k + 1}", fade((x / np.abs(x).max() + .45 * b / np.abs(b).max()) * w, .008, .06), .06)
save("eggburst", fade(np.tanh(1.6 * ROW(1.3, (.0, 1., blow(627927, .02, .45, 70, end=.2)), (.004, .9, blow(336614, .03, .11, 150, end=.04)), (.03, .8, blow(250133, 1.1, .5, 90, end=.2)), (.06, .5, blow(757511, 1.6, .28, 120, end=.1)), (.10, .6, speed(blow(SL, 6.45, .3, 150, end=.15), .7)), (.5, .3, speed(cut(SL, 5.9, .4, 200), .6)))), .0005, .35), .004)
# ==== THE BABY
save("scream-1", fade(cut(219655, 1.42, 2.0, 200), .006, .2), .152); save("scream-2", fade(cut(219655, 6.27, 2.15, 200), .006, .3)); save("whimper", fade(cut(690629, 14.35, 1.05, 180), .03, .15)); save("whimper-b", fade(cut(690629, 13.88, .3, 180), .02, .08))
save("almost-laugh", fade(clean(cut(260825, 1.38, .55, 220)), .02, .15)); save("babybreath-1", fade(cut(442656, 7.5, 1.0, 170), .05, .2), .2); save("babybreath-2", fade(cut(442656, 11.3, 1.1, 170), .05, .2), .2)
# ==== THINGS
save("chair", fade(np.tanh(1.5 * ROW(.72, (.0, 1., blow(115923, 3.26, .42, 60, end=.2)), (.29, .6, blow(115923, 4.13, .2, 80, end=.1)), (.5, .42, blow(115923, 4.31, .16, 80, end=.08)))), .001, .02))         # it falls, two bounces, a hard end
save("doorbang", fade(np.tanh(1.8 * ROW(1.3, (.012, .9, blow(537825, 4.75, .7, 45, end=.3)), (.01, 1., blow(850566, .6, .6, 90, end=.25)), (.012, .8, blow("door-slam-real/door-slam-real-02.ogg", .03, .5, 60, end=.2)), (.24, .22, blow(850566, .6, .4, 200, end=.2)), (.41, .1, blow(850566, .6, .4, 300, end=.2)))), .001, .4))
for k, t in enumerate((4.05, 5.28, 6.55, 8.72)): save(f"mama-{k + 1}", clean(blow(138088, t, .32, 90, end=.12)))
for k, t in enumerate((.80, 1.55, 3.05, 8.35, 15.75)): save(f"bare-{k + 1}", clean(blow(444619, t, .26, 110, end=.1)))
for k, t in enumerate((.85, 1.35, 1.95)): save(f"earth-{k + 1}", blow("run-dirt/run-dirt-01.ogg", t, .26, 70, end=.1))
save("hook", fade(ROW(1.0, (.0, 1., blow("metal-clank/metal-clank-01.ogg", .58, .3, 250, end=.12)), (.13, .5, blow("metal-clank/metal-clank-01.ogg", 1.78, .2, 250, end=.1)), (.28, .3, blow("metal-clank/metal-clank-01.ogg", 5.08, .2, 250, end=.1))), .001, .1))
save("dog", fade(bp(cut(705299, 16.35, 1.75, 200), 250, 2600), .04, .35)); save("dog-b", fade(bp(cut(705299, 35.55, 1.95, 200), 250, 2600), .04, .35))
# the guests: people murmur, but nobody may say a word: 12 grains of .28 s, every second one backwards, laid over each other, two layers a third apart
m_ = cut(260122, 1., 11., 150); G_ = int(.28 * SR); rs = np.random.RandomState(8); y = np.zeros(int(7.5 * SR)); w_ = np.hanning(G_)
for layer, r in ((0, .94), (1, 1.12), (2, .8)):
    v = speed(m_, r); t = 0
    while t < len(y) - G_: p = rs.randint(0, len(v) - G_); g = v[p:p + G_]; g = g[::-1] if rs.rand() < .6 else g; y[t:t + G_] += g * w_; t += int(G_ * .42)
save("murmur", fade(bp(y, 180, 3000), .2, .4), .2)
# ==== copied unchanged
COPY = {"rozafa": "lub-1 lub-2 lub-3 dub-1 dub-2 dub-3 suck", "soucouyant": "lantern-creak", "la-cegua": "girl-breath-1 girl-breath-2", "yellow-weasel": "child-1 child-3 palm-slip skin-1", "fox-sister": "creak-2 creak-4 creak-5"}
for film, names in COPY.items():
    J = json.load(open(f"{HERE}/../../{film}/sound/fx.json"))
    for n in names.split():
        if not ONLY or n in ONLY: shutil.copyfile(f"{HERE}/../../{film}/sound/fx/{n}.ogg", f"{OUT}/{n}.ogg"); INFO[n] = {**J[n], "from": film}
p = f"{ROOT}/out/legend-ee/takes/L901.wav"
if os.path.exists(p) and not ONLY: subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", p, "-ac", "1", "-c:a", "libvorbis", "-q:a", "5", f"{OUT}/hum-src.ogg"], check=True)
json.dump(INFO, open(HERE + "/fx.json", "w"), indent=0); print(len(INFO), "cuts;", " ".join(f"{k}:{v['hit']}/{v['sec']}" for k, v in INFO.items()))
