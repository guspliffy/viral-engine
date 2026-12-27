#!/usr/bin/env python3
# The Headless Mule ("If I ask you to smile"): the real recordings the shelf does not have, cut for this film -> sound/fx/*.ogg + fx.json (committed; run again only to change a cut).
#   python3 storyboards/series/legend/headless-mule-smile/sound/cuts.py [name ...]     (fetches from freesound.org into out/hs/a1/fs, reads every licence there first: only CC0 passes; needs scipy)
# fx.json: name -> hit = where in the file its blow (or, for a breath drawn in, its dead stop) lies, in seconds: the mix puts THAT on the cue.
# HOOFS on boards: 479789 "R21-62 Horse Walk on Wood Interior" craigsmith (CC0) | BLOWS on wood: 675970 "S10-24 Battering ram hits castle door" craigsmith (CC0)
# DOORS: 191814 "big wooden door open close" Denis Chapon (CC0); 367221 "Heavy_wooden_door_close_mansion" elliott.klein (CC0) | LOCK: 776567 "key in lock old" SPAudiobooks (CC0); 407305 "door wood heavy antique castle dungeon lock" kyles (CC0)
# FIRE: 522705 "Fireball, Woosh, Pass" julianmateo_ (CC0); 770004 "Dragon Breathing Fire" marlarhouse (CC0); 395038 "Flamethrower" AslakHostaker (CC0); 387924 "Fire -massive no cracking" Aegersum (CC0)
# THE STRING THAT SNAPS: 677237 "Guitar String Breaking 6" mealticketalex (CC0); 537084 "Guitar string snap or breaks" khenshom (CC0)
# SPOON: 626743 "SPOON DROP on WOODEN TABLE" KerryPeter (CC0) | METAL CRUSHED: 157300 "Crushed Can" husky70 (CC0); 322429 "Beer Can Crush 02" Glitchedtones (CC0)
# MILK: 792302 "Pouring milk into can" hz37 (CC0); 174637 "Spilling Water On The Floor" altfuture (CC0) | IRON: 235597 "Water_Sizzle_TwoDrops" tcrocker68 (CC0); 170235 "Stove Water Sizzle" roachpowder (CC0)
# THE CRYING: Grandma's own takes L190 L290 L390 (our voice, only the "oh" sighs and her breaths, no word) over 849642 "sobbing" iamthecomet (CC0) and 449439 "Woman Crying" purplereptar (CC0)
import html, json, os, re, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfiltfilt
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); RAW = ROOT + "/out/hs/a1/fs"; OUT = HERE + "/fx"
TAKES = "/mnt/project-files/videos/folklore-legend/headless-mule/new-story-2026-12-27/vo/takes"
os.makedirs(RAW, exist_ok=True); os.makedirs(OUT, exist_ok=True); SR = 44100; ONLY = sys.argv[1:]; MEM = {}
INFO = json.load(open(HERE + "/fx.json")) if os.path.exists(HERE + "/fx.json") else {}
get = lambda u: subprocess.run(["curl", "-sL", "-m", "60", u], capture_output=True).stdout
def rd(p): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
def raw(i):
    if i in MEM: return MEM[i]
    p = f"{RAW}/{i}.ogg" if isinstance(i, int) else f"{TAKES}/{i}.wav"
    if not os.path.exists(p):
        t = get(f"https://freesound.org/s/{i}/").decode("utf8", "ignore"); lic = re.search(r"creativecommons\.org/([^\"\s<]*)", t); og = re.search(r'data-ogg="([^"]*)"', t)
        if not lic or "publicdomain/zero" not in lic[1]: sys.exit(f"{i}: not CC0 ({lic and lic[1]})")
        open(p, "wb").write(get(html.unescape(og[1]).replace("-lq", "-hq")))
    MEM[i] = rd(p); return MEM[i]
hp = lambda x, f, n=2: sosfiltfilt(butter(n, f, "high", fs=SR, output="sos"), x)
lp = lambda x, f, n=2: sosfiltfilt(butter(n, f, "low", fs=SR, output="sos"), x)
def fade(x, a=.002, b=.05): x = x.copy(); n, m = max(1, int(a * SR)), max(1, min(len(x), int(b * SR))); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m) ** 1.5; return x
cut = lambda i, a, n: raw(i)[int(a * SR):int((a + n) * SR)].copy()
def rate(x, r): return np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
def rise(x):                                                   # its steepest moment (3 ms windows)
    h = 44; e = np.sqrt(np.convolve(x * x, np.ones(132) / 132, "full")[131:][::h]); d = e[4:] - e[:-4]; return (int(np.argmax(d)) + 4) * h / SR
def save(name, x, hit=None):
    if ONLY and name not in ONLY: return
    x = x / np.abs(x).max() * .89; INFO[name] = {"hit": round(float(rise(x) if hit is None else hit), 4), "sec": round(len(x) / SR, 3)}
    p = f"{OUT}/{name}.ogg"; subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libvorbis", "-q:a", "5", p], input=x.astype(np.float32).tobytes(), check=True)
def blow(name, i, t, n, cutlow=50, end=.12, r=1.):             # one blow: 30 ms before its steepest moment, n s long
    x = hp(cut(i, t - .08, n + .25), cutlow); h = rise(x[:int(.2 * SR)]); x = x[int(max(0, h - .03) * SR):][:int(n * SR)]; save(name, fade(rate(x, r), .008, end), None if name == "slam-2" else .03 / r)

for k, t in enumerate((4.68, 5.88, 7.24, 3.86, 6.54)): blow(f"hoof-{k + 1}", 479789, t, .26, 70)
for k, (t, n) in enumerate(((.36, .8), (4.24, 1.2), (7.07, .42), (19.32, .55), (22.94, .4))): blow(f"ram-{k + 1}", 675970, t, n, 40, .25)
blow("slam-1", 191814, 2.26, .40, 40, .2); blow("slam-2", 367221, .84, .9, 40, .3)
for k, (a, c) in enumerate(((18.38, 19.21), (8.72, 9.60), (2.6, 3.33))):
    x = hp(cut(776567, a, c - a + .32), 90); q = int((c - a - .08) * SR); save(f"turn-{k + 1}", fade(x, .03, .15), (c - a - .08) + rise(x[q:q + int(.2 * SR)]))
for k, t in enumerate((2.88, 5.94, 8.06)): blow(f"clack-{k + 1}", 407305, t, .4, 60, .2)
blow("snap-1", 677237, 1.77, 1.1, 90, .5); blow("snap-2", 537084, 15.67, 1.2, 90, .5)
blow("spoon-1", 626743, 1.06, .34, 200, .15)
for k, (i, t, n) in enumerate(((157300, .70, .32), (157300, 1.42, .45), (322429, 1.2, .3))): blow(f"crush-{k + 1}", i, t, n, 120, .1)
# the fire roars: the flame bursts out at once and comes at us; and it draws in: the same real flames backwards, they swell and stop dead
def flame(i, a, n, lo=60): return hp(cut(i, a, n), lo)
R1, R2, R3, R4 = flame(522705, .75, 3.6), flame(770004, 3.3, 5.6), flame(770004, .1, 2.6), flame(395038, 11.2, 5.0)
def burst(x, a=.05, tail=.9, d=1.2): n = np.arange(len(x)) / SR; return fade(x * np.minimum(1, n / a) * np.where(n < d, 1, np.exp(-(n - d) / tail)), .002, .3)
save("roar-1", fade(R1, .05, .8), float(np.argmax(np.convolve(np.abs(R1), np.ones(2205) / 2205, "same"))) / SR)
save("roar-2", burst(R2, .04, 1.1, 1.4), .05); save("roar-3", burst(R3, .04, .6, 1.2), .05); save("roar-4", burst(R4, .03, .9, 1.0), .05)
def inward(x, n, k): x = x[:int(n * SR)][::-1]; u = np.arange(len(x)) / len(x); lo = lp(x, 700); return fade((lo * (1 - u) + x * (.25 + u)) * (.04 + .96 * u ** k), .05, .006)
for k, (x, n, p) in enumerate(((R1[int(.95 * SR):], 1.9, 1.6), (R2, 1.5, 1.8), (R3, 1.2, 1.5))): y = inward(x, n, p); save(f"in-{k + 1}", y, len(y) / SR - .004)
save("fire-body", fade(lp(hp(cut(387924, 3, 14), 55), 6500), .1, .3), 0)
# iron: drops that fall on it
blow("drop-1", 235597, .66, 2.2, 250, .8); blow("drop-2", 235597, 4.91, 1.0, 250, .4); save("sizzle-1", fade(hp(cut(170235, 0, .72), 300), .004, .3), .01)
# milk: poured, then beside the cup on the wood
save("milk", fade(lp(hp(cut(792302, 2.70, 2.35), 180), 6000), .05, .25), .25)
for k, (t, n) in enumerate(((1.74, .55), (3.72, .6), (5.2, .55), (.18, .5))): save(f"spill-{k + 1}", fade(lp(hp(cut(174637, t, n), 150), 4200), .03, .25), .05)
# THE CRYING. (what, from, length, at, level, speed, shudder): an old woman: Grandma's falling sighs, broken by sobs (5 to 6 in a second), her own breath caught in between, a real sobbing under it
def shudder(x, f, d): n = np.arange(len(x)) / SR; u = n / n[-1]; return x * (1 - d * (.25 + .75 * u) * (.5 + .5 * np.sin(2 * np.pi * f * n * (1 - .12 * u) - 1.2)))
def level(x): w = min(len(x), int(.12 * SR)); return x / np.sqrt(np.convolve(x * x, np.ones(w) / w, "same").max() + 1e-12) * .12
CRY = [("L390", 1.14, .52, .00, 1., .93, .6), (849642, 4.82, .82, .30, .5, .90, 0), ("L390", 1.76, .34, .62, .30, 1., 0),
       ("L390", 2.38, .66, .98, .95, .92, .65), ("L390", 3.04, .38, 1.68, .32, 1., 0), (849642, .02, .55, 1.62, .42, .88, 0),
       ("L190", .02, .42, 2.18, .85, .90, .6), ("L390", 5.62, .52, 2.72, .6, .94, .5), ("L390", .64, .3, 3.20, .3, 1., 0),
       (849642, 7.72, .80, 3.30, .5, .90, 0), ("L290", .02, .42, 3.52, .85, .88, .65), ("L390", .02, .58, 4.02, 1., .95, .6),
       ("L390", 1.76, .34, 4.62, .32, .95, 0), ("L390", 3.60, .42, 4.90, .8, .90, .65), (849642, 9.86, .5, 4.95, .4, .88, 0), ("L390", 5.62, .5, 5.38, .5, .9, .5)]
x = np.zeros(int(6.2 * SR))
for w, a, n, t, g, r, d in CRY:
    y = rate(hp(cut(w, a, n), 120), r); y = level(shudder(y, 5.6, d) if d else y) * g; y = fade(y, .02, .1); i = int(t * SR); m = min(len(y), len(x) - i); x[i:i + m] += y[:m]
save("cry", fade(x, .01, .35), .05)
json.dump(dict(sorted(INFO.items())), open(HERE + "/fx.json", "w"), indent=0)
print({k: v["hit"] for k, v in INFO.items()})
