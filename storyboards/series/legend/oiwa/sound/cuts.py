#!/usr/bin/env python3
# Oiwa: the real recordings the shelf does not have, cut for this film -> sound/fx/*.ogg + fx.json (committed; run again only to change a cut).
#   python3 storyboards/series/legend/oiwa/sound/cuts.py [name ...]     (fetches from freesound.org into out/oi/a1/fs, reads every licence there first: only CC0 passes; needs scipy)
# fx.json: name -> hit = where in the file its loudest rise lies, in seconds: the mix puts THAT on the cue.
# THE BABY: 219655 "Baby Scream" annatabernero (CC0) | 171765 "My_son_scream" looser99 (CC0) | 569122 "BabyCrying2018" Alejandrodiaz17 (CC0)
# THE BABY, quiet: 690629 "Newborn baby cry" blaubeerbenno (CC0) | 442656 "baby girl breathing" josephvm (CC0)
# WET SKIN, CREAM, WET HAIR: 677288 "wet_leather_rub" j1987 (CC0) | 486506 "slime monster noises" konstati (CC0) | 583831 "Squelching Noises" septalium1 (CC0) | 547446 "squelching" tiddles451 (CC0) | 560953 "Water Squelch" Bricklover (CC0)
# THE COMB AND THE HAIR THAT COMES OFF: 455272 "Combing wet hair, hair brush" BigHoly (CC0) | 575551 "CollectingHairFromAHairbrush" yake01 (CC0) | 814734 "Gore Tear 1" MalikArsYasakani (CC0) | 444182 "Velcro" dylanperitz (CC0)
# THE LANTERN: 487206 "Tearing paper" freemaster2 (CC0) | 594632 "tearing paper" TshepangNcwane_200253 (CC0)
# SWORD: 581594 "Sword draw unsheathe" SamsterBirdies (CC0) | THROAT: 194720 "Guy choking" pfranzen (CC0) | 501148 "Being Strangled" Mutcholoko (CC0)
import html, json, os, re, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfiltfilt
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); RAW = ROOT + "/out/oi/a1/fs"; OUT = HERE + "/fx"
os.makedirs(RAW, exist_ok=True); os.makedirs(OUT, exist_ok=True); SR = 44100; ONLY = sys.argv[1:]; MEM = {}
INFO = json.load(open(HERE + "/fx.json")) if os.path.exists(HERE + "/fx.json") else {}
get = lambda u: subprocess.run(["curl", "-sL", "-m", "60", u], capture_output=True).stdout
def rd(p): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
def raw(i):
    if i in MEM: return MEM[i]
    p = f"{RAW}/{i}.ogg"
    if not os.path.exists(p):
        t = get(f"https://freesound.org/s/{i}/").decode("utf8", "ignore"); lic = re.search(r"creativecommons\.org/([^\"\s<]*)", t); og = re.search(r'data-ogg="([^"]*)"', t)
        if not lic or "publicdomain/zero" not in lic[1]: sys.exit(f"{i}: not CC0 ({lic and lic[1]})")
        open(p, "wb").write(get(html.unescape(og[1]).replace("-lq", "-hq")))
    MEM[i] = rd(p); return MEM[i]
hp = lambda x, f, n=2: sosfiltfilt(butter(n, f, "high", fs=SR, output="sos"), x)
lp = lambda x, f, n=2: sosfiltfilt(butter(n, f, "low", fs=SR, output="sos"), x)
def fade(x, a=.002, b=.05): x = x.copy(); n, m = max(1, int(a * SR)), max(1, min(len(x), int(b * SR))); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m) ** 1.5; return x
def rate(x, r): return np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
def cut(i, a, n, r=1., lo=90, hi=0): x = hp(raw(i)[int(a * SR):int((a + n) * SR)], lo); x = rate(x, r) if r != 1 else x; return lp(x, hi) if hi else x
def lev(x, w=.06): k = max(1, min(len(x), int(w * SR))); return x / (np.sqrt(np.convolve(x * x, np.ones(k) / k, "same").max()) + 1e-12) * .1
def even(x, w=.05, p=.6):                                       # single wet clicks and long slides nearer together: one slow slip, not a row of steps
    k = int(w * SR); e = np.sqrt(np.convolve(x * x, np.hanning(k) / np.hanning(k).sum(), "same")); return x / (e + .08 * e.max()) ** p
def mix(n, *parts):                                             # parts: (x, at, level)
    o = np.zeros(int(n * SR))
    for x, t, g in parts: i = int(t * SR); m = min(len(x), len(o) - i); o[i:i + m] += x[:m] * g
    return o
def shape(x, *pts): u = np.arange(len(x)) / SR; return x * np.interp(u, [p[0] for p in pts], [p[1] for p in pts])
def rise(x): h = 44; e = np.sqrt(np.convolve(x * x, np.ones(132) / 132, "full")[131:][::h]); d = e[4:] - e[:-4]; return (int(np.argmax(d)) + 4) * h / SR
def save(name, x, hit=None):
    if ONLY and name not in ONLY: return
    x = x / np.abs(x).max() * .89; INFO[name] = {"hit": round(float(rise(x) if hit is None else hit), 4), "sec": round(len(x) / SR, 3)}
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libvorbis", "-q:a", "5", f"{OUT}/{name}.ogg"], input=x.astype(np.float32).tobytes(), check=True)
def blow(i, t, n, r=1., lo=90, hi=0, pre=.012, end=.1):         # one sound: `pre` before its steepest moment near t, n s long
    x = cut(i, max(0, t - .1), n + .35, 1., lo); h = rise(x[:int(.3 * SR)]); x = x[int(max(0, h - .004 - pre) * SR):][:int(n * SR)]; x = rate(x, r) if r != 1 else x; return fade(lp(x, hi) if hi else x, min(.006, pre / r), end)

# ---- the baby
for k, (i, t, n, e) in enumerate(((219655, 1.55, 1.95, .35), (219655, 6.44, 2.1, .3))): save(f"scream-{k + 1}", blow(i, t, n, lo=180, end=e))
x = cut(171765, .54, 1.5, lo=180); save("scream-3", fade(x, .004, .3), .02)
for k, (i, a, n) in enumerate(((569122, .12, 1.5), (569122, 4.30, 1.5), (569122, 8.36, 1.15), (569122, 12.1, 2.2), (690629, 6.35, 1.95), (690629, 4.35, 1.4))): save(f"cry-{k + 1}", fade(cut(i, a, n, lo=180), .012, .2), .12)
for k, (a, n) in enumerate(((11.95, .75), (13.05, .75), (14.35, 1.15), (16.95, .95))): save(f"whimper-{k + 1}", fade(cut(690629, a, n, lo=180), .03, .15), .1)
for k, (a, n) in enumerate(((3.72, .75), (7.5, 1.0), (9.5, .75), (11.3, 1.3))): save(f"babybreath-{k + 1}", fade(cut(442656, a, n, lo=170, hi=7000), .05, .2), .2)
save("babystir", fade(cut(442656, 2.35, .85, lo=150), .04, .15), .3)
# ---- skin that slips: slow wet leather and slime, half their speed, in one long pull that gives way at its end
def slip(n, a, b, r=.62):
    A = lev(even(cut(677288, a, n * r + .1, r, 110, 6500))); B = lev(even(cut(486506, b, n * r * .9 + .1, r * .9, 90))); return mix(n, (A, 0, 1.), (B, .02, .85))
x = slip(.95, .45, 3.3); save("slip-1", fade(shape(x + mix(.95, (lev(blow(583831, .22, .2, .7)), .62, .8)), (0, .25), (.12, .8), (.62, 1.), (.95, .15)), .01, .2), .0)
x = slip(1.15, 3.35, 14.4, .55); save("slip-2", fade(shape(x + mix(1.15, (lev(blow(560953, 3.02, .3, .7)), .74, .9)), (0, .25), (.15, .8), (.75, 1.), (1.15, .1)), .01, .25), .0)
x = slip(1.5, 4.2, 8.45, .5); save("slip-3", fade(shape(x + mix(1.5, (lev(blow(583831, 3.1, .3, .6)), .55, .8), (lev(blow(560953, 2.75, .3, .6)), 1.0, 1.)), (0, .3), (.1, .9), (1.05, 1.1), (1.5, .15)), .006, .3), .0)
save("sticky", fade(mix(.7, (lev(blow(583831, 5.58, .3, .8)), 0, 1.), (lev(even(cut(677288, 1.45, .5, .75, 150))), .04, .7), (lev(blow(547446, .74, .3, .8)), .21, .6)), .002, .25), .014)
# the stroke of the thumb: 9 and 23 play the same file, only the pitch of the picture is different
x = mix(.72, (lev(even(cut(677288, .55, .55, .72, 220, 5200))), 0, 1.), (lev(even(cut(486506, 5.25, .5, .68, 200, 4200))), .03, .9)); save("wipe", fade(shape(x, (0, 1.), (.05, .9), (.28, 1.), (.5, .6), (.72, 0)), .002, .2), .004)
save("scoop", fade(mix(.8, (lev(blow(547446, .74, .35, .72)), 0, 1.), (lev(even(cut(486506, 12.55, .5, .8, 110))), .05, .7), (lev(blow(583831, .95, .3, .7)), .40, .9)), .003, .15), .014)
for k, (i, t, n, r) in enumerate(((547446, 3.55, .35, .7), (547446, 4.8, .25, .75), (547446, 7.3, .35, .75), (583831, 2.32, .3, .8), (583831, 4.05, .2, .7))): save(f"squelch-{k + 1}", blow(i, t, n, r))
# ---- wet hair that crawls: the same slime and leather, slower and darker, in long strokes
for k, (a, b, r) in enumerate(((2.0, 6.75, .5), (5.6, 10.45, .45), (.2, 8.45, .55), (3.4, 14.3, .42))):
    n = 1.9; A = lev(even(cut(677288, a, n * r + .1, r, 90, 5200), .08, .7)); B = lev(even(cut(486506, b, min(1.1, n * r * .8) + .1, r * .8, 80), .08, .7)); x = mix(n, (A, 0, 1.), (B, .1, .9)); save(f"hair-{k + 1}", fade(shape(x, (0, .1), (.5, .9), (1.2, 1.), (n, .1)), .05, .5), .5)
# ---- the comb; and then all of it at once: roots that tear, a dry rip, and a wet end
for k, (a, n) in enumerate(((1.95, .5), (3.72, .5), (7.35, .5), (8.75, .5), (11.1, .55), (15.5, .55))): save(f"comb-{k + 1}", fade(even(cut(455272, a, n, 1, 450), .03, .4), .05, .18), .2)
for k, (a, n) in enumerate(((.38, .5), (1.8, .65), (4.45, .62), (5.9, .5))): save(f"strand-{k + 1}", fade(cut(575551, a, n, .85, 300), .04, .15), .2)
g = lambda a, n, r=.9: lev(even(cut(814734, a, n, r, 110), .06, .5))
x = mix(1.35, (g(1.32, .3), 0, .9), (g(2.78, .75), .16, .9), (g(4.2, .75), .56, 1.25), (lev(cut(444182, 5.66, .85, .78, 160, 7500)), .02, .75), (lev(blow(583831, 3.1, .3, .65)), .92, 1.3), (lev(blow(560953, 3.02, .35, .65)), 1.0, 1.1)); save("hairoff", fade(shape(x, (0, 1.2), (.4, 1.), (.95, 1.2), (1.35, .2)), .002, .2), .008)
# ---- the lantern: thick paper from one side to the other; the sword; a throat
x = mix(1.5, (lev(cut(487206, 1.285, .72, .72, 70)), 0, 1.2), (lev(cut(594632, .72, 1.3, .9, 80)), .0, .9), (lev(cut(487206, 1.35, .6, .5, 60, 5000)), .25, .8)); save("lantern", fade(shape(x, (0, 1.2), (.4, 1.), (1., .8), (1.5, .1)), .001, .35), .004)
x = cut(581594, .26, 1.35, 1., 120); save("sword", fade(x, .004, .5))
for k, (i, a, n) in enumerate(((194720, .16, .4), (194720, 1.38, .66), (194720, 2.16, .5), (194720, 2.68, 1.05), (501148, 1.0, .75))): save(f"choke-{k + 1}", fade(cut(i, a, n, .95, 130), .012, .12), .06)
json.dump(dict(sorted(INFO.items())), open(HERE + "/fx.json", "w"), indent=0)
print({k: (v["hit"], v["sec"]) for k, v in INFO.items()})
