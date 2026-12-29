#!/usr/bin/env python3
# The Fox Sister: the recordings cut for this film -> sound/fx/*.ogg + fx.json (committed; run again only to change a cut).
#   nice -n 19 python3 storyboards/series/legend/fox-sister/sound/cuts.py [name ...]     (fetches from freesound.org into out/legend-fs/a1/fs, reads the licence there first: only CC0 passes; needs numpy, scipy; the drums under the heart: out/instruments/, see score.py)
# fx.json: name -> hit = where in the file its loudest rise lies (s): the mix puts THAT on the cue. hum-*: midi = the pitch she sings.
# HER HUM:      439504 "Humming C D A" drotzruhn (CC0) freesound.org/s/439504 : a woman hums C, D and A, dry; the tune is cut and bent from these three by score.py
# HEART:        831630 "Real Heartbeat (DIY Stethoscope recording)" modusmogulus (CC0) + a frame drum by hand, VCSL (CC0)
# HER CRYING:   684941 "Female Child Crying" Mpuddler (CC0), a girl of six | small breaths, whimpers: 877224 "Little Girl Whimpering and Sniffling" tonu.muzic (CC0), recorded on a film set
# ROPES:        862995 "Creaky Playground Swing - Rope Friction 1" Valerie-Vivegnis (CC0) | SKIPPING ROPE: 616862 "Skipping rope, various speeds" TRP (CC0)
# STOMACH:      52293 "stomach growl" XxBirdoxX (CC0) | TEETH: 871646 "Sleep bruxism recording" JamesCarter_ (CC0) | COMB: 540243 "Combing" Sheyvan (CC0) | SWALLOW: 368711 "heavy_swallow" Mikes-MultiMedia (CC0)
# COW:          233138 "Cow - Breath 1" JarredGibb (CC0) | BELL: 350711 "Cowbell - Single 01" RP1312 (CC0)
# THUNDER, CREAKS, FINGERS, LICKS, GATE: the shelf's thunder-close, house-creak, chair-moan, bone-crack, lick, hinge-squeal, door-slam-real (FSD50K, CC0 only, assets/sfx/real/manifest.json)
# SNOW STEPS, STRAW, SNOW STORM, DRY SPLINTERS: cut for Yuki-onna, all CC0, sources in ../../yuki-onna-baby/sound/cuts.py; copied here unchanged
import html, json, os, re, shutil, subprocess, sys, warnings
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt, stft, istft
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); RAW = ROOT + "/out/legend-fs/a1/fs"; OUT = HERE + "/fx"; REAL = ROOT + "/assets/sfx/real/"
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

# ---- the hum: three sung notes, evened out (the slow swell and decay taken off), their pitch measured
def f0(x):
    x = lp(x, 1200)[::4]; sr = SR / 4; n = int(.08 * sr); v = []
    for i in range(0, len(x) - 2 * n, n):
        a = x[i:i + 2 * n]; f = np.fft.rfft(a * np.hanning(2 * n), 8 * n); c = np.fft.irfft(np.abs(f) ** 2); l, h = int(sr / 340), int(sr / 190); k = l + int(np.argmax(c[l:h])); y0, y1, y2 = c[k - 1:k + 2]; v.append(sr / (k + .5 * (y0 - y2) / (y0 - 2 * y1 + y2)))
    return float(69 + 12 * np.log2(np.median(v) / 440))
for n, a, d in (("hum-c", 7.75, 3.7), ("hum-d", 25.1, 3.5), ("hum-a", 50.95, 2.6)):
    x = cut(439504, a, d, 90); w = int(.25 * SR); e = np.sqrt(np.convolve(np.pad(x * x, w, "edge"), np.ones(w) / w, "same"))[w:-w]; x = x / np.maximum(e, .15 * e.max()); save(n, fade(x, .01, .02), 0, q="6", midi=round(f0(x), 3))
# ---- the heart: a real one through a stethoscope, faster tape so that a phone can play it, pressed for its overtones; a hand on a frame drum gives the body at 120-300 Hz
DR = ROOT + "/out/instruments/vcsl/Membranophones/Struck Membranophones/Frame Drum/HDrumL_%s_Sum.wav"
def drum(n, r):
    s, a = wavfile.read(DR % n); a = a.astype(float) / np.iinfo(a.dtype).max; a = a.mean(1) if a.ndim > 1 else a; a = speed(a, s / SR * r); return a[int(max(0, rise(a[:SR]) - .012) * SR):] / np.abs(a).max()
def beat(t, r, db, dr, hard=3., press=0.):
    x = speed(cut(831630, t - .1, .5, 25), r); h = int(max(0, rise(x) - .012) * SR); x = x[h:]; x = x / np.abs(x).max(); x = np.tanh(hard * x) / np.tanh(hard); x = x + 1.6 * bp(x, 110, 320); x = x / np.abs(x).max()
    d = lp(drum(*db), 900); n = int(.3 * SR); y = np.zeros(n); y[:min(n, len(x))] += x[:n]; m = min(n, len(d)); y[:m] += dr * d[:m]; y = np.tanh(press * y / np.abs(y).max()) if press else y; return fade(hp(lp(y, 1400), 45), .003, .14)
for k, (a, b) in enumerate(((.16, .45), (1.02, 1.29), (1.92, 2.2))): save(f"lub-{k + 1}", beat(a, 1.55, (("Hand_rr1", "HitMuted_v2_rr1", "Hand_rr1")[k], .95), .8)); save(f"dub-{k + 1}", beat(b, 1.75, (("Hand_rr1", "HitMuted_v2_rr1", "Hand_rr1")[k], 1.15), .7))
def big(f, r, n): s, a = wavfile.read(ROOT + "/out/instruments/vsco/VSCO 1 Percussion/drums/" + f); a = a.astype(float) / np.iinfo(a.dtype).max; a = a.mean(1) if a.ndim > 1 else a; a = speed(a, s / SR * r); a = a[int(max(0, rise(a[:SR]) - .012) * SR):][:int(n * SR)]; return a / np.abs(a).max()
def BEAT(x, f, r, n, g):                                    # the ONE beat: the heart itself + the biggest drum far down (VSCO 2 CE, CC0), pressed together
    d = lp(big(f, r, n), 420); y = np.zeros(int(n * SR)); y[:min(len(y), len(x))] += x[:len(y)] / np.abs(x).max(); y[:len(d)] += g * d; y /= np.abs(y).max(); y = np.tanh(5 * y) + .5 * bp(y, 110, 320); return fade(hp(lp(y, 1500), 38), .002, .6 * n)
save("BEAT-lub", BEAT(beat(3.13, 1.35, ("Hit_v3_rr1", .8), 1., 6.), "other/ethnic/giant/mallet/EthnicLargeMallet_hit_ff_1.wav", .72, .5, .9), .014); save("BEAT-dub", BEAT(beat(4.94, 1.5, ("Hit_v3_rr2", .95), 1., 6.), "bass/bdrum_fff_1.wav", .8, .75, .9), .014)
# ---- the girl cries. cry: 15.7 s up to raw 29.75; a gap without a sound at raw 27.0-28.75, then a new sob that is at its loudest at raw 29.6 = `mid`: the mix lays THAT on stop25
x = cut(684941, 13.95, 15.8, 180); save("cry", fade(x, .05, .02), .05, q="5", mid=round(29.6 - 13.95, 3)); save("cry-a", fade(cut(684941, 4.85, 2.4, 180), .02, .2)); save("cry-b", fade(cut(684941, 7.45, 5.4, 180), .03, .5))
W = clean(hp(raw(877224), 200))
for k, (a, n) in enumerate(((8.5, .95), (12.15, .95), (21.3, .45), (22.3, .5), (30.55, .45), (13.45, .6))): save(f"jerk-{k + 1}", fade(W[int(a * SR):int((a + n) * SR)], .02, .1))
# ---- things
for k, (a, n) in enumerate(((1.42, .7), (2.8, .6), (4.32, .6), (5.78, .6), (7.15, .7), (8.65, .6), (10.12, .65))): save(f"rope-{k + 1}", fade(cut(862995, a, n, 90), .02, .12))
for k, t in enumerate((1.98, 3.0, 4.5, 6.48, 10.98, 12.92, 13.38)): x = blow(616862, t, .3, 120, pre=.012, end=.12); save(f"skip-{k + 1}", x)
x = speed(cut(52293, 1.2, 2.3, 40), .62); save("stomach", fade(x, .06, .4))
G = clean(hp(raw(871646), 150), .05); save("teeth-1", fade(G[int(2.75 * SR):int(4.6 * SR)], .05, .2)); save("teeth-2", fade(G[int(5.55 * SR):int(7.0 * SR)], .05, .15))
for k, (a, n) in enumerate(((.42, .42), (1.15, .32), (2.0, .4), (10.15, .55))): save(f"comb-{k + 1}", fade(cut(540243, a, n, 250), .03, .1))
save("swallow", fade(cut(368711, .18, .42, 90), .02, .12)); save("cow-breath", fade(cut(233138, 0, .94, 60), .05, .15)); save("bell-one", blow(350711, .12, 1.4, 200, end=.5))
x = blow("thunder-close/thunder-close-02.ogg", .27, 8.0, 32, pre=.001, end=2.5); n = int(.7 * SR); x = x / np.abs(x).max(); x[:n] += 3.2 * bp(x, 900, 7000)[:n] * np.linspace(1, 0, n)      # the crack itself, pressed hard; the roll stays as it was recorded
n = int(.35 * SR); u = np.linspace(1, 0, n); x[:n] = u * np.tanh(2.4 * x[:n]) + (1 - u) * x[:n]; save("thunder", fade(x, .0008, 2.5), .002, q="5")
for k, (f, a, n) in enumerate((("house-creak", .55, .4), ("house-creak", 1.2, .55), ("house-creak", 3.62, .35), ("house-creak", 4.05, .4), ("house-creak", 4.6, .45), ("house-creak", 5.38, .7), ("floorboards", .28, .3), ("floorboards", .72, .3), ("chair-moan", .05, .7))): save(f"creak-{k + 1}", fade(cut(f"{f}/{f}-01.ogg", a, n, 120), .03, .12))
for k, (f, t) in enumerate((("01", .22), ("02", .16), ("03", .32))): save(f"finger-{k + 1}", blow(f"bone-crack/bone-crack-{f}.ogg", t, .16, 250, pre=.006, end=.06))
for k, t in enumerate((3.33, 4.02, 5.63)): save(f"lick-{k + 1}", blow("lick/lick-01.ogg", t, .42, 150, pre=.012, end=.15))
save("gate-creak", fade(cut("hinge-squeal/hinge-squeal-01.ogg", 1.55, 1.3, 120), .05, .2)); save("gate-slam", blow("door-slam-real/door-slam-real-01.ogg", .12, .9, 45, end=.35))
for n in [f"step-{i}" for i in range(1, 13)] + ["straw-1", "straw-2", "straw-3", "storm-1", "storm-2", "storm-3"] + [f"splinter-{i}" for i in range(1, 6)]:
    if not ONLY or n in ONLY: Y = HERE + "/../../yuki-onna-baby/sound/"; shutil.copy(f"{Y}fx/{n}.ogg", f"{OUT}/{n}.ogg"); INFO[n] = json.load(open(Y + "fx.json"))[n]
json.dump(dict(sorted(INFO.items())), open(HERE + "/fx.json", "w"), indent=0)
print(len(INFO), "cuts;", {k: tuple(v.values()) for k, v in INFO.items() if not k.startswith(("step", "straw", "storm", "splinter"))})
