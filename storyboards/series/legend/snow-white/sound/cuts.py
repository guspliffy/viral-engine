#!/usr/bin/env python3
# Snow White: the recordings cut for this film -> sound/fx/*.ogg + fx.json (committed; run again only to change a cut).
#   nice -n 19 python3 storyboards/series/legend/snow-white/sound/cuts.py [name ...]     (fetches from freesound.org into out/legend-sw/fs3, reads the licence there first: only CC0 passes; needs numpy, scipy)
# THE LACE:      664929 "rope leathery creaking" + 559079 "Foley_Leather_Stress_Mono" (both CC0) lace-*, lace-snap; lace-1 is the creak of the first AND the last second
# WAX:           565269 "Duct Tape_Long_1" (CC0), far slower: tear-* | ice-crack and celery of the shelf (CC0), slower: crack-*, bits
# PALM ON GLASS: 457067 "Squeegee on glass" (CC0), a fourth lower so that it is a hand and no animal: palm
# COMB:          764582 "Brushing hair" (CC0) comb-* | APPLE: 755233 "cutting apple with knife" (CC0) knife-*, 584290 "Apple Bite" (CC0) bite
# CUP:           404922 "putting down a mug on a table" + 584995 "Cup_Sit_2" (both CC0) cup-1, cup-2; roll: the same two, tapped faster and faster slower | IRON: 395864 "Hot metal in water" (CC0) quench
# BREATH:        547906 "Quick deep breath" (CC0) inhale, gasp-in
import html, json, os, re, shutil, subprocess, sys, warnings
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt, stft, istft
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); RAW = ROOT + "/out/legend-sw/fs3"; OUT = HERE + "/fx"; REAL = ROOT + "/assets/sfx/real/"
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

E1 = lambda x: x / (np.abs(x).max() + 1e-9)
# ---- the lace: leather and rope under a strain, close to the ear
LA = lambda a, n, lo=140: clean(cut(664929, a, n, lo), .1, 1.6)
LB = lambda a, n, lo=140: clean(cut(559079, a, n, lo), .1, 1.4)
save("lace-1", fade(close(LA(.35, 1.35), 2.2, 1.1), .004, .12), .02); save("lace-2", fade(close(LA(2.85, 1.1), 2.2, 1.1), .02, .12)); save("lace-3", fade(close(LB(2.75, 1.2), 2., 1.), .02, .12)); save("lace-4", fade(close(LB(6.4, 1.1), 2., 1.), .02, .12)); save("lace-5", fade(close(LB(9.6, 1.3), 2., 1.), .02, .15))
save("lace-long", fade(close(lay(2.4, (0, 1., LA(.35, 1.35)), (1.0, .8, LB(2.9, 1.4))), 2., 1.), .01, .9), .02)
x = LA(2.2, .55); save("lace-snap", fade(close(lay(.7, (0, 1., x), (.0, .8, speed(LB(.0, .4), 1.7))), 3., 1.4), .002, .2))
# ---- wax
for k, (a, n) in enumerate(((.0, .5), (.95, .55), (1.75, .5), (2.75, .6))): x = lp(speed(cut(565269, a, n, 90), .42), 3200); save(f"tear-{k + 1}", fade(close(x, 1.6, .6), .03, .2))
C1, C2 = hp(raw("ice-crack-real/ice-crack-real-02.ogg"), 80), hp(raw("celery-snap/celery-snap-01.ogg"), 90); h1 = rise(C1); h2 = rise(C2[:int(.4 * SR)])
P1, P2 = C1[int(max(0, h1 - .006) * SR):][:int(.7 * SR)], C2[int(max(0, h2 - .006) * SR):][:int(.35 * SR)]
save("crack-1", fade(room(lay(.9, (0, 1., speed(P2, .55)), (.004, .8, speed(P1, .7)), (.11, .4, speed(P2, .8)), (.2, .3, P2)), .8, .15), .001, .5), .006); save("crack-2", fade(room(lay(1.2, (0, 1., speed(P1, .5)), (.0, 1., speed(P2, .42)), (.16, .6, speed(P2, .7)), (.3, .5, speed(P2, .9)), (.42, .35, P2)), .8, .15), .001, .6), .006)
for k, r in enumerate((.9, 1.15, 1.4)): save(f"bit-{k + 1}", fade(speed(P2, r)[:int(.12 * SR)], .001, .06), .006)
# ---- a palm on wet glass
x = clean(cut(457067, 2.35, 1.1, 200), .1, 1.4); save("palm", fade(lp(speed(x, .72), 4200), .01, .25)); x = clean(cut(457067, 9.3, 1.0, 200), .1, 1.4); save("palm-2", fade(lp(speed(x, .7), 3800), .03, .3))
# ---- comb, apple, cup, iron, breath
X = clean(cut(764582, 0, 22, 250), .1, 1.2)
for k, a in enumerate((.3, 5.2, 11.0, 17.3)): y = X[int(a * SR):int((a + 1.0) * SR)]; u = np.linspace(0, 1, len(y)); save(f"comb-{k + 1}", y * np.sin(np.pi * u ** .7) ** .8, .3)
save("knife-1", fade(cut(755233, 0, .42, 120), .004, .1)); save("knife-2", fade(cut(755233, .95, .35, 90), .004, .1)); save("bite", fade(close(cut(584290, 0, .8, 120), 1.4, .5), .002, .15))
K1, K2 = blow(404922, .33, .4, 90, pre=.004, end=.15), blow(584995, .1, .5, 90, pre=.004, end=.2); save("cup-1", K1); save("cup-2", K2)
t, g, L = 0., .9, []
while t < 1.35: L.append((t, g, speed(K1[:int(.09 * SR)], .8 + .1 * (len(L) % 3)))); t += .075 + .05 * t; g *= .93
save("roll", fade(lay(1.6, *L, (0, .25, fade(bp(cut(404922, .5, .39, 90), 200, 1500), .02, .1)))), 0.)
save("quench", fade(cut(395864, .2, 3.4, 250), .01, .8), .02)
save("inhale", fade(clean(speed(cut(547906, 1.25, 1.0, 300), 1.0), .1, 2.6, .03)[int(.16 * SR):int(.8 * SR)], .05, .06), .2); save("inhale-long", fade(clean(speed(cut(547906, 1.2, 1.2, 260), .72), .1, 2.4, .03), .1, .15), .5)
# ---- one knock of the shelf's three (13), a heart cut for The Fox Sister (831630, CC0) and a whoosh cut for Rozafa (855844, CC0), copied unchanged
save("knock", fade(raw("knock-three/knock-three-01.ogg")[int(.27 * SR):int(.62 * SR)], .001, .1))
for n, y in [(f"{b}-{i}", "fox-sister") for b in ("lub", "dub") for i in (1, 2, 3)] + [("whip", "rozafa")]:
    if not ONLY or n in ONLY: Y = f"{HERE}/../../{y}/sound/"; shutil.copy(f"{Y}fx/{n}.ogg", f"{OUT}/{n}.ogg"); INFO[n] = json.load(open(Y + "fx.json"))[n]
json.dump(dict(sorted(INFO.items())), open(HERE + "/fx.json", "w"), indent=0)
print(len(INFO), "cuts;", {k: tuple(v.values()) for k, v in INFO.items()})
