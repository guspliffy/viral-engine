#!/usr/bin/env python3
# Hachishakusama 2: the recordings cut for this film -> sound/fx/*.ogg + fx.json (committed; run again only to change a cut). (Pattern: ../../okiku/sound/cuts.py)
#   nice -n 19 python3 storyboards/series/legend/hachishakusama-2/sound/cuts.py [name ...]     (fetches from freesound.org into out/legend-ha/a1/fs, reads the licence there first: only CC0 passes; needs numpy, scipy)
# fx.json: name -> hit = where in the file its loudest rise lies (s): the mix puts THAT on the cue.
# THE PENCIL:   444676 "Drawing with Pencil (Slow & Continuous)" (CC0), one stroke of 3.2 s, sounding through a tap on a wooden board (assets taps-wood, CC0): pencil. ALWAYS this one. touch = 766015 "pencil hitting wood" (CC0)
#               451649 "pencil drop.wav" (CC0): it falls and rolls: pdrop, proll
# PO:           479250 "Udu 2.wav" (CC0), a clay pot, its pitch rises a little like a drip; under it 768890 "Mouth pop" (CC0), slowed, and one drop of a cave (assets cave-drip, CC0): po
# HER JOINTS:   108263 "BambooCracking.aif" (CC0) + 861098 "Bamboo crack 2" (CC0) + 858624 "knuckle cracking" (CC0): joint-1..8 (hers), back-1..8 (the same row, smaller and warmer: Grandma's back)
# HER PALM:     787456 "hand_on_table" (CC0): palm.  98155 "washcloth.wav" + 651106 "wet clothing peel" (CC0): wet-1..3, wetdrag
# KITCHEN:      240125 "Tea Pouring" (CC0) pour | 547521 "Splash" (CC0) over | 609822 "Kettle calm to boil" (CC0) kettle | 848385 "Adult Cat Sniffing" (CC0) cat
# THE HOUSE:    883788 "Wooden Pieces Dropping" (CC0) sandal-1, sandal-2 | 785128 "Japanese Fan or Sliding door" (CC0) shoji-1, shoji-2 | 320912 "Squeak Finger on Glass" (CC0) glass | 145721 "Mooring Rope" (CC0) rope
# SCHOOL:       174906 "Children Playing in Snow" (CC0), far away: school
# THE HOLE:     532864 "LongInhale" (CC0) + wind in a narrow neck (assets gourd-howl: ai): hole
# MUSIC BOX:    732943 G5 + 832339 E5 "Hand Crank Music Box" (CC0), 218459 "Music box note" F#6 (CC0): mb-g5, mb-f6 (score.py pitches them)
# SOLO CELLO:   "violoncello vibrato" 492981 C2, 492975 F#2, 492980 C3, 492974 D#3 (all CC0) and "violoncello sequence 5" 491156 G4, C5 (CC0): vc-*
import html, json, os, re, subprocess, sys, warnings
import numpy as np
from scipy.signal import butter, sosfiltfilt, fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); RAW = ROOT + "/out/legend-ha/a1/fs"; OUT = HERE + "/fx"; SFX = ROOT + "/assets/sfx/"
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
def even(x, w=.3, k=.6): n = int(w * SR); e = np.sqrt(np.convolve(x * x, np.ones(n) / n, "same")) + 1e-6; return x / (e ** k)

# ---- THE PENCIL: one slow stroke; the board sounds with it (the stroke is convolved with one dry tap on a wooden board)
P = hp(raw(444676), 250); P = P[int(13.96 * SR):int(17.24 * SR)]
tap = front(hp(raw("real/taps-wood/taps-wood-01.ogg"), 90), .001, .3)[:int(.07 * SR)]; tap = tap * np.exp(-np.arange(len(tap)) / SR / .016)
body = fftconvolve(P, tap)[:len(P)]; r1 = lambda x: x / (np.sqrt((x ** 2).mean()) + 1e-12); band = lambda x, f, g: sosfiltfilt(butter(2, [f, g], "band", fs=SR, output="sos"), x)
W = .55 * r1(band(body, 380, 900)) + .8 * r1(band(body, 900, 2200)) + .75 * r1(band(body, 2200, 4500)) + .5 * r1(lp(hp(P, 4500), 8500))      # dry and close: grain on top, the board below it
save("pencil", fade(even(W, .35, .5), .03, .1), .06)
x = front(cut(766015, 3.72, .3, 180), .003); save("touch", fade(x[:int(.07 * SR)], .001, .04), .003)
x = front(cut(451649, 3.8, .5, 150), .004, .3); save("pdrop", fade(x[:int(.36 * SR)], .001, .06), .004)
x = cut(451649, 4.35, 1.62, 220); save("proll", fade(even(lp(x, 5000), .12, .35), .05, .25), .05)
# ---- PO
u = raw(479250)[:int(.6 * SR)]; u = u[int(max(0, rise(u[:int(.1 * SR)]) - .006) * SR):]; n = int(.34 * SR); r = 1.22 + .42 * (np.linspace(0, 1, n) ** 1.6); pos = np.cumsum(r); u = np.interp(pos, np.arange(len(u)), u)
u = lp(np.tanh(2.2 * norm(u)), 900) * np.exp(-np.arange(n) / SR / .19); pop = speed(front(cut(768890, 3.86, .4, 90), .003, .3), .52)[:n]; pop = lp(pop, 800); dr = speed(front(cut("real/cave-drip/cave-drip-01.ogg", .45, .5, 200), .003), .5)[:n]; dr = lp(dr, 900)
po = lay(.34, (0, 1., u), (0, .85, pop), (.004, .2, dr)); save("po", fade(po, .004, .09), .006)
# ---- HER JOINTS, and the same row for Grandma's back
CR = [(108263, .4), (108263, 3.9), (861098, 2.8), (108263, 5.3), (108263, 10.8), (108263, 8.5), (108263, 12.55), (108263, 19.38)]
KN = cut(858624, 0, 9.9, 120); e = np.sqrt(np.convolve(KN * KN, np.ones(220) / 220, "same")); kp = []; ee = e.copy()
for _ in range(8): k = int(np.argmax(ee)); kp.append(k); ee[max(0, k - int(.25 * SR)):k + int(.25 * SR)] = 0
kp.sort()
for k, (i, a) in enumerate(CR):
    c = front(cut(i, a - .12, .4, 250), .003, .3)[:int(.13 * SR)]; c = fade(c * np.exp(-np.arange(len(c)) / SR / .05), .001, .04); kn = fade(KN[max(0, kp[k] - 200):][:int(.1 * SR)], .001, .04)
    w = fftconvolve(c, tap)[:int(.16 * SR)]                                                                  # thick, dry wood behind the crack
    save(f"joint-{k + 1}", fade(np.tanh(1.5 * norm(lay(.17, (0, .8, speed(c, .82)), (0, .75, speed(w, .7)), (.002, .35, kn)))), .001, .05), .003)
    save(f"back-{k + 1}", fade(lp(lay(.17, (0, .45, speed(c, .72)), (0, .8, speed(w, .62)), (.001, .7, speed(kn, .9))), 3200), .001, .06), .003)
# ---- palm, wet cloth
x = front(cut(787456, 0, .6, 60), .003); save("palm", fade(np.tanh(1.2 * norm(lay(.45, (0, .9, lp(x, 3500)), (0, .4, fftconvolve(x, tap)[:len(x)])))), .001, .2), .003)
for k, a in enumerate((1.05, 2.65, 8.5)): save(f"wet-{k + 1}", fade(front(cut(98155, a, .7, 120), .02)[:int(.45 * SR)], .01, .2))
x = cut(651106, 11.0, 1.2, 250); save("wetdrag", fade(np.tanh(3 * norm(lay(1.6, (0, .7, speed(lp(x, 6000), .75)), (.1, .8, cut("real/cloth-wring/cloth-wring-01.ogg", .9, 1.4, 150))))), .12, .4), .3)
# ---- kitchen
save("pour", fade(cut(240125, .55, 6.4, 150), .15, .5), .15); save("over", fade(front(cut(547521, 0, 2.8, 120), .006)[:int(1.4 * SR)], .002, .5))
save("kettle", fade(cut(609822, 17.5, 6.0, 120), .3, .5), .3); save("cat", fade(cut(848385, 1.35, 1.7, 300), .05, .3), .2)
# ---- the house
save("sandal-1", fade(front(cut(883788, 2.4, 1.3, 90), .004, .4), .001, .3), .004); save("sandal-2", fade(front(cut(883788, 4.55, 1.5, 90), .004, .4), .001, .4), .004)
save("shoji-1", fade(cut(785128, 14.05, 1.1, 90), .05, .15), .2); save("shoji-2", fade(cut(785128, 7.45, 1.75, 90), .05, .15), .3)
save("glass", fade(cut(320912, 42.2, .75, 250), .03, .15), .1); save("rope", fade(cut(145721, 33.0, 2.6, 150), .1, .4), .5)
s = cut(174906, 20.0, 9.0, 350); save("school", fade(lp(lp(s, 1900), 2600), .4, .5), .4)
# ---- the hole opens: a long wet breath INWARD: air through a hollow, it grows
b = even(cut(532864, .5, 5.0, 200), .5, .5); b = b[:int(4.2 * SR)]; g = np.concatenate([cut("ai/gourd-howl/gourd-howl-02.wav", .3, 2.6, 70), np.zeros(int(1.6 * SR))]); g = speed(g, .62)[:int(4.2 * SR)]; wt = cut("real/cloth-wring/cloth-wring-01.ogg", 1., 4.2, 400)
m = min(len(b), len(g), len(wt)); env = np.linspace(.08, 1, m) ** 1.5; y = (.8 * norm(lp(b, 4500))[:m] + .8 * norm(lp(g, 900))[:m] + .22 * norm(wt)[:m]) * env; save("hole", fade(y, .1, .02), .3)
# ---- music box, solo cello (notes only; score.py plays them)
for n, i, a, L in (("mb-g5", 732943, 0, 2.5), ("mb-f6", 218459, 0, 2.45)): x = cut(i, a, L, 200); h = rise(x[:int(.3 * SR)]); save(n, fade(x[int(max(0, h - .004) * SR):], .001, .25), .004)
x = cut("real/music-box-notes/music-box-notes-01.ogg", 0, 1.8, 200); h = rise(x[:int(.3 * SR)]); save("mb-e5", fade(x[int(max(0, h - .004) * SR):], .001, .3), .004)      # 157263 (CC0)
for n, i, a, L in (("vc-c2", 492981, .02, 4.9), ("vc-fs2", 492975, .35, 5.6), ("vc-c3", 492980, .35, 3.35), ("vc-ds3", 492974, 1.05, 3.3), ("vc-g4", 491156, 9.9, 4.2), ("vc-c5", 491156, .8, 4.2)): save(n, fade(cut(i, a, L, 45), .02, .05), .1)
json.dump(dict(sorted(INFO.items())), open(HERE + "/fx.json", "w"), indent=0)
print(len(INFO), "cuts;", {k: tuple(v.values()) for k, v in INFO.items()})
