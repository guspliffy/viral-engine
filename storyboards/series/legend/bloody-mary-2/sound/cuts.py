#!/usr/bin/env python3
# Bloody Mary 2: the recordings cut for this film -> sound/fx/*.ogg + fx.json (committed; run again only to change a cut). (Pattern: ../../hachishakusama-2/sound/cuts.py)
#   nice -n 19 python3 storyboards/series/legend/bloody-mary-2/sound/cuts.py [name ...]     (fetches from freesound.org into out/legend-bm/fs, reads the licence there first: only CC0 passes; needs numpy, scipy)
# fx.json: name -> hit = where in the file its loudest rise lies (s): the mix puts THAT on the cue.
# HER KNOCK:    483499 "Knocking on glass pane" (CC0) + one dry knock on wood (assets dr-knock) + its own echo an octave lower: gk-1..3 (from inside the glass), far-1..2 (the same, behind two doors)
# THE GLASS:    174754 "glass creaking.aif" (CC0): strain-1..3 | 176577 "creaking glass slowed down" (CC0): bend
# THE TAP:      389693 "Sink Dripping; Near" (CC0): drip-1..4
# THE HANDLE:   829092 "locked door" (CC0): rattle-1, rattle-2
# THE CAR:      171373 "windscreen wipers heavy rain" (CC0): wipers
# MAMA LAUGHS:  570614 "Woman as a good Laugh" (CC0), one short breath of it: laugh
# THE CALL:     the American ringing tone, 440 + 480 Hz (two sines, our own), through a small loudspeaker: tone
# MUSIC BOX and SOLO CELLO (mb-*, vc-*): the same single notes as in hachishakusama-2/sound/cuts.py: 732943, 832339, 218459 | 492981, 492975, 492980, 492974, 491156 (all CC0)
import html, json, os, re, subprocess, sys, warnings
import numpy as np
from scipy.signal import butter, sosfiltfilt, fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); RAW = ROOT + "/out/legend-bm/fs"; OUT = HERE + "/fx"; SFX = ROOT + "/assets/sfx/"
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

# ---- her knock
dk = [hp(raw(f"ai/dr-knock/dr-knock-0{n}.wav"), 70) for n in (1, 3, 5)]
for n, (a, g) in enumerate(((.24, 1.), (1.12, .8), (1.58, .8))):
    p = front(cut(483499, a, .4, 120), .003, .3)[:int(.32 * SR)]; w = front(dk[n], .003, .3)[:int(.25 * SR)]
    x = lay(.9, (0, .75, p), (0, .7, speed(w, .8)), (.001, .55, lp(speed(p, .45), 900)), (.002, .4, lp(speed(w, .5), 400)))
    save(f"gk-{n + 1}", fade(np.tanh(1.4 * norm(x)), .001, .35), .003)
    if n < 2: save(f"far-{n + 1}", fade(lp(hp(x, 140), 1100), .003, .4), .006)
# ---- glass that bends
for n, (a, L) in enumerate(((2.05, 1.5), (3.7, 1.5), (7.0, 1.6))): save(f"strain-{n + 1}", fade(cut(174754, a, L, 180), .03, .35))
save("bend", fade(cut(176577, 1.2, 3.0, 90), .05, .6))
# ---- the tap: single drops
D = hp(raw(389693), 300); h = 441; e = np.abs(D[:len(D) // h * h]).reshape(-1, h).max(1); T = []
for i in np.argsort(-e):
    if all(abs(i - j) > 50 for j in T) and 10 < i < len(e) - 45: T.append(int(i))
    if len(T) == 4: break
for n, i in enumerate(sorted(T)): save(f"drip-{n + 1}", fade(D[(i - 2) * h:(i + 34) * h], .004, .2), .02)
# ---- the handle, shaken from inside
save("rattle-1", fade(cut(829092, .38, .85, 120), .01, .15)); save("rattle-2", fade(cut(829092, 2.75, 1.15, 120), .01, .2))
# ---- the car: wipers in heavy rain, eight seconds
save("wipers", fade(cut(171373, 1.0, 8.5, 60), .05, .3), .05)
save("laugh", fade(cut(570614, 3.55, 1.25, 160), .02, .3))
u = np.arange(int(1.1 * SR)) / SR; s = np.sin(2 * np.pi * 440 * u) + np.sin(2 * np.pi * 480 * u); s = np.tanh(1.8 * s); save("tone", fade(sosfiltfilt(butter(2, [420, 2800], "band", fs=SR, output="sos"), s), .01, .03), .01)
for n in ("mb-e5", "mb-g5", "mb-f6", "vc-c2", "vc-fs2", "vc-c3", "vc-ds3", "vc-g4", "vc-c5"): INFO.pop(n, None)
json.dump(dict(sorted(INFO.items())), open(HERE + "/fx.json", "w"), indent=0); print({k: (v["hit"], v["sec"]) for k, v in INFO.items()})
