#!/usr/bin/env python3
# Nyi Roro Kidul: the recordings cut for this film -> sound/fx/*.ogg + fx.json (committed; run again only to change a cut).
#   nice -n 19 python3 storyboards/series/legend/nyi-roro-kidul/sound/cuts.py [name ...]
# Fetches from freesound.org into out/legend-rk/fs and reads the licence there first: only CC0 passes. Needs numpy, scipy.
# Then ALWAYS: out/legend-rk/venv/bin/python sound/words.py (no cut may hold a talking person).
# fx.json: name -> hit = where in the cut its loudest rise lies (s): the mix puts THAT on the cue.
# THE SEA:   553135 "Waves breaking close by" (CC0) open-crash, surf-*, break5, break14 | 438821 "Big Surf on Rocks" (CC0) break14, swell, roar
#            391974 (CC0), 164764 (CC0) pull-* (waves taking stones back; FSD50K, assets/sfx/real/waves-stones) | 376796 (CC0) calm (assets/sfx/real/waves-calm)
# IN IT:     484187 "Underwater Movement" (CC0) under, bodies | 411761, 139769 (CC0) bubbles | 316744, 390005, 364700 (CC0) splash-* (assets/sfx/real)
# WATER:     508178 "Water Pouring Out of Bucket" (CC0) pour | 280243 (CC0) wring | 34267 "drip in the saucer" (CC0) drip-*
# THINGS:    145721 "Mooring Rope" (CC0) rope-* | 540266 "cut rope" (CC0) snap | FSD50K CC0 (assets/sfx/real): cloth-tear tear-* pop-*, cloth-flap, leather-rub, hand-pat, hands-rub-real, fire-crackle
# SAND:      539175 "footsteps in wet coarse sand" (CC0) step-* knees
# WIND:      331226 "windy night at the beach" (CC0) wind
# BREATH:    338197 "Inhale / Gasp" (CC0, assets/sfx/real/gasp) gasp | 476898 "Boy Pack 1" (CC0) pant, breath-*, sobbreath, sob | 395199 "Child Cough" (CC0) cough-* | 742276 "Whooping cough ... 5-year-old" (CC0) choke-*
# HEART:     lub-*, dub-*: cut for The Fox Sister from 831630 and 862995 (both CC0), copied unchanged from ../../fox-sister/sound/fx
import html, json, os, re, shutil, subprocess, sys, warnings
import numpy as np
from scipy.signal import butter, sosfiltfilt, stft, istft
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); RAW = ROOT + "/out/legend-rk/fs"; OUT = HERE + "/fx"; REAL = ROOT + "/assets/sfx/real/"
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
def fade(x, a=.002, b=.05): x = x.copy(); n, m = max(1, int(a * SR)), max(1, min(len(x), int(b * SR))); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m) ** 1.5; return x
def rise(x):                                                   # where it is heard to begin: the first steep rise in the 30 ms before the steepest one (as the mix's check measures)
    y = sosfiltfilt(butter(2, 200, "high", fs=SR, output="sos"), x); e = np.sqrt(np.convolve(y * y, np.ones(132) / 132, "full")[131:len(y) + 131]); g = e - np.concatenate([np.zeros(176), e])[:len(e)]
    k = int(np.argmax(g)); a = max(0, k - 1323); k = a + int(np.argmax(g[a:k + 1] > .5 * g[k])); return (k + int(np.argmax(g[k:k + 220]))) / SR
def speed(x, r): n = int(len(x) / r); return np.interp(np.arange(n) * r, np.arange(len(x)), x)
def cut(i, a, n, lo=50): return hp(raw(i)[max(0, int(a * SR)):int((a + n) * SR)], lo)
def onset(i, t, n, lo=60, pre=.006, end=.05, w=.3):          # one short sound: begins `pre` before its steepest rise near t
    x = cut(i, max(0, t - .1), n + w, lo); h = rise(x[:int((w + .1) * SR)]); return fade(x[int(max(0, h - pre) * SR):][:int(n * SR)], .003, end)
def clean(x, floor_q=.12, over=2.0, keep=.1):                # the recording's own noise taken off
    f, t, Z = stft(x, SR, nperseg=1024, noverlap=768); m = np.abs(Z); n = np.quantile(m, floor_q, axis=1)[:, None]; g = np.clip(1 - over * n / (m + 1e-12), keep, 1); return istft(Z * g, SR, nperseg=1024, noverlap=768)[1][:len(x)]
def nrm(x): return x / (np.abs(x).max() + 1e-9)
def mix(n, *parts):                                          # parts: (second, gain, sound)
    y = np.zeros(int(n * SR))
    for t, g, x in parts: i = int(t * SR); m = min(len(x), len(y) - i); y[i:i + m] += g * nrm(x)[:m]
    return y
SHARP = ("break5", "break14", "splash-1", "tear-3", "step-1", "pop-1", "pop-2", "pop-3", "pop-4", "pop-5", "pop-6")   # impacts: what lies before the front is held 10 dB back, so that the ear (and the check) takes the front for the moment
def save(name, x, hit=None, q="3", **more):
    if ONLY and name not in ONLY: return
    if name in SHARP:
        if name.startswith(("splash", "step")): x = fade(x[int(max(0, rise(x) - .003) * SR):], .002, .08)
        h = rise(x); k, r = int(max(0, h - .004) * SR), int(.005 * SR); g = np.full(len(x), .3); g[k:] = 1.; g[k:k + r] = np.linspace(.3, 1, len(g[k:k + r])); x = x * g; hit = h
    x = nrm(x) * .89; INFO[name] = {"hit": round(float(rise(x) if hit is None else hit), 4), "sec": round(len(x) / SR, 3), **more}
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libvorbis", "-q:a", q, f"{OUT}/{name}.ogg"], input=x.astype(np.float32).tobytes(), check=True)

W = 553135; BIG = 438821
# ---- the sea
save("open-crash", fade(np.tanh(4.5 * nrm(mix(1.2, (0, 1., onset(W, 3.0, 1.2, 40, .004, .3, .6)), (0, .7, onset(BIG, 96.2, 1.2, 40, .004, .3, .8))))), .001, .2))
for k, (a, n) in enumerate(((8.4, 6.2), (20.8, 6.2), (33.9, 6.2), (41.6, 6.2), (58.6, 5.0))): save(f"surf-{k + 1}", fade(cut(W, a, n, 60), .6, .9))
for k, (s, a, n) in enumerate((("waves-stones/waves-stones-01.ogg", 8.0, 3.4), ("waves-stones/waves-stones-01.ogg", 16.2, 3.4), ("waves-stones/waves-stones-02.ogg", .6, 3.4))): save(f"pull-{k + 1}", fade(cut(s, a, n, 200), .25, .8))
save("calm", fade(cut("waves-calm/waves-calm-02.ogg", .2, 14.5, 90), .5, .8))
b5 = onset(W, 51.6, 3.6, 40, .3, 1.4, 1.0); save("break5", fade(np.tanh(1.8 * nrm(mix(3.6, (0, 1., b5), (0, .55, lp(b5, 300))))), .01, 1.0))
b14 = onset(W, 60.1, 4.4, 35, .3, 1.6, 1.0); deep = speed(cut(BIG, 95.6, 3.6, 30), .68); save("break14", fade(np.tanh(2.2 * nrm(mix(4.6, (0, 1., b14), (.0, .8, lp(speed(b14, .7), 500)), (.05, .9, lp(deep, 900))))), .01, 1.4))
u = speed(cut(BIG, 20, 8.6, 28), .66); n = len(u); e = np.sqrt(np.convolve(u * u, np.ones(22050) / 22050, "same")); u = u / (e + .3 * np.median(e)) * np.median(e)
save("roar", fade(lp(np.tanh(2. * nrm(u)), 1500), .5, .05) * np.linspace(.12, 1, n) ** 1.6, n / SR - .1)
save("swell", fade(lp(np.tanh(1.6 * nrm(u)), 420), .8, .4) * np.linspace(.08, 1, n) ** 2.0, n / SR - .5)
save("under", fade(lp(cut(484187, 4, 12, 60), 700), .1, .4), 0)
save("bodies", fade(lp(mix(3.4, (0, 1., cut(484187, 6.3, 3.2, 90)), (.02, .9, speed(cut(484187, 19.0, 3.0, 90), .9)), (.05, .8, cut(484187, 31.0, 3.0, 120)), (0, .7, cut("bubbles/bubbles-01.ogg", .5, 3.0, 150))), 1800), .03, .8))
for k in (1, 2): save(f"bubbles-{k}", fade(cut(f"bubbles/bubbles-0{k}.ogg", .3, 4.0, 100), .05, .4))
save("splash-big", fade(cut("splash-big/splash-big-01.ogg", 0, 1.7, 60), .002, .5))
for k in (1, 2): x = cut(f"splash-small/splash-small-0{k}.ogg", 0, 1.2, 150); save(f"splash-{k}", fade(x[int(max(0, rise(x) - .02) * SR):], .004, .25))
# ---- water
save("pour", fade(cut(508178, 1.0, 6.0, 150), .1, .8), .15)
save("wring", fade(cut("cloth-wring/cloth-wring-01.ogg", .1, 5.6, 200), .03, .6))
for k, t in enumerate((.40, 1.82, 3.26, 6.12, 23.28, 24.68)): x = lp(clean(onset(34267, t, .42, 250, .004, .05, .1)), 3200); n = len(x); save(f"drip-{k + 1}", fade(mix(.5, (0, 1., x * np.exp(-np.arange(n) / SR / .11)), (.055, .22, lp(x, 1400)), (.12, .1, lp(x, 1000))), .002, .2))   # rounded and left to ring in the room: cut short it was a dry click
# ---- things
for k, (a, n) in enumerate(((31.7, 2.2), (24.9, 3.0))): save(f"rope-{k + 1}", fade(cut(145721, a, n, 120), .05, .3))
save("snap", fade(cut(540266, 0, .88, 120), .001, .3))
for k in (1, 2, 3): x = cut(f"cloth-tear/cloth-tear-0{k}.ogg", 0, 3.6, 150); h = rise(x); save(f"tear-{k}", fade(x[int(max(0, h - .25) * SR):][:int(1.8 * SR)], .01, .3))
T = cut("cloth-tear/cloth-tear-01.ogg", 0, 4.0, 900); hh = 441; e = np.sqrt((T[:len(T) // hh * hh].reshape(-1, hh) ** 2).mean(1)); got = []
for i in np.argsort(e[2:] - e[:-2])[::-1] + 2:
    if all(abs(i - j) > 9 for j in got): got.append(int(i))
    if len(got) == 6: break
for k, i in enumerate(sorted(got)): save(f"pop-{k + 1}", onset("cloth-tear/cloth-tear-01.ogg", i * hh / SR, .07, 700, .001, .05, .4))
save("flap", fade(cut("cloth-flap/cloth-flap-01.ogg", 0, 3.0, 120), .02, .4))
save("leather", fade(cut("leather-rub/leather-rub-01.ogg", 0, 3.5, 150), .02, .4))
for k in (1, 2, 3): x = cut(f"hand-pat/hand-pat-0{k}.ogg", 0, .45, 100); save(f"pat-{k}", fade(x[int(max(0, rise(x) - .005) * SR):], .002, .08))
save("rubs", fade(cut("hands-rub-real/hands-rub-real-01.ogg", .1, 3.0, 200), .05, .4))
save("fire", fade(cut("fire-crackle/fire-crackle-01.ogg", .5, 12, 250), .1, .4), 0)
for k, t in enumerate((2.0, 8.0, 14.0, 20.0, 26.0, 32.0)): save(f"step-{k + 1}", onset(539175, t, .42, 90, .012, .12, .9))
save("wind", fade(cut(331226, 46, 18, 90), .3, .5), 0)
# ---- breath (one boy's recordings; the girl's are the same ones a little faster and higher, mixed by the mix)
B = 476898
save("pant", fade(clean(cut(B, 73.0, 5.0, 250)), .02, .3), .2)
for k, (a, n) in enumerate(((43.3, 2.0), (46.6, 2.2), (61.3, 1.4), (63.9, 1.4), (66.5, 1.4))):
    if k != 2: save(f"breath-{k + 1}", fade(clean(cut(B, a, n, 200)), .05, .2))
save("gasp", fade(cut("gasp/gasp-03.ogg", 0, .57, 150), .01, .08))
save("sob", fade(clean(cut(B, 143.95, 2.8, 250), .1, 1.8), .03, .3))
for k, a, n in ((0, .02, .42), (1, .96, .5), (3, 4.5, .85)): save(f"cough-{k + 1}", onset(395199, a, n, 150, .006, .1, .2))
for k, (a, n) in enumerate(((46.9, .95), (30.05, .85), (40.55, .55))): save(f"choke-{k + 1}", fade(cut(742276, a - .03, n, 200), .008, .12))
for n in [f"{b}-{i}" for b in ("lub", "dub") for i in (1, 2, 3)]:
    if not ONLY or n in ONLY: Y = HERE + "/../../fox-sister/sound/"; shutil.copy(f"{Y}fx/{n}.ogg", f"{OUT}/{n}.ogg"); INFO[n] = json.load(open(Y + "fx.json"))[n]
json.dump(dict(sorted(INFO.items())), open(HERE + "/fx.json", "w"), indent=0)
print(len(INFO), "cuts;", sum(os.path.getsize(f"{OUT}/{f}") for f in os.listdir(OUT)) // 1024, "KB")
