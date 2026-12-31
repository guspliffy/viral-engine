#!/usr/bin/env python3
# Okiku: the recordings cut for this film -> sound/fx/*.ogg + fx.json (committed; run again only to change a cut).
#   nice -n 19 python3 storyboards/series/legend/okiku/sound/cuts.py [name ...]     (fetches from freesound.org into out/legend-ok/fs, reads the licence there first: only CC0 passes; needs numpy, scipy)
# fx.json: name -> hit = where in the file its loudest rise lies (s): the mix puts THAT on the cue.
# THE SNIP:      734350 "OldShears" (CC0), one single cut of it: snip. The SAME file every time.  127153 "scissors.wav" (CC0), its first movement: slide (the blades open)
# HER HAIR:      one family, "hair-*": straw (assets broom-sweep, dry-rustle: ai), long cloth dragged (bag-drag: ai; cloth-flap: real CC0), wet (cloth-wring: CC0), leather creak (leather-rub: CC0), rope (rope-cut: CC0), all pitched down a little
# PORCELAIN:     453791 "ceramic friction small clay pot lid turn slow" (CC0): grind*
# THE TUNE:      764711 "Toy Piano F#5" (CC0): toy (one note; score.py pitches it)
# A CHILD:       507451 "Ghost Kid sigh, less verb" (CC0) sigh | 442656 "baby girl breathing" (CC0) breath-*
# THE ROPES:     855844 "Whoosh, long bamboo stick" (CC0) whip; shot 1: chair-drag + metal-scrape (CC0) scrape; the jaw: wood-clatter, wood-crack (CC0), hs-cup-break (ai) jaw; branch-crack (CC0) snap
# SNOW, BELL:    558555 "footsteps in deep snow" (CC0) snow-* | 397352 "Bonsho" (CC0) bell
import html, json, os, re, subprocess, sys, warnings
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); RAW = ROOT + "/out/legend-ok/fs"; OUT = HERE + "/fx"; SFX = ROOT + "/assets/sfx/"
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
def rms1(x): return x / (np.sqrt((x ** 2).mean()) + 1e-9)
def save(name, x, hit=None):
    if ONLY and name not in ONLY: return
    x = norm(x) * .89; INFO[name] = {"hit": round(float(rise(x) if hit is None else hit), 4), "sec": round(len(x) / SR, 3)}
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libvorbis", "-q:a", "5", f"{OUT}/{name}.ogg"], input=x.astype(np.float32).tobytes(), check=True)

# ---- the scissors: one cut, sharp front 8 ms into the file
x = cut(734350, 33.25, .5, 150); h = rise(x); save("snip", fade(x[int(max(0, h - .008) * SR):][:int(.26 * SR)], .002, .09))
x = cut(127153, .03, .17, 1200); save("slide", fade(x, .02, .03))
# ---- HER HAIR: a long bed of hair sliding (straw + long cloth + wet + leather + rope), then excerpts of it: one recognisable family
def loopto(x, n, seed):
    r = np.random.RandomState(seed); out = np.zeros(n); t = 0; X = int(.25 * SR); L = min(len(x), int(1.4 * SR))
    while t < n:
        a = r.randint(0, max(1, len(x) - L)); g = fade(x[a:a + L], .25, .25); m = min(len(g), n - t); out[t:t + m] += g[:m]; t += L - X
    return out
def steady(x, w=.25, k=.8):                                   # takes the bumps out of a source so that it slides and doesn't knock
    n = int(w * SR); e = np.sqrt(np.convolve(x * x, np.ones(n) / n, "same")) + 1e-6; return x / (e ** k + .02)
N = int(12 * SR)
straw = rms1(steady(loopto(speed(hp(raw("ai/broom-sweep/broom-sweep-01.wav"), 300), .72), N, 3)))
cloth = rms1(steady(loopto(speed(hp(raw("ai/bag-drag/bag-drag-01.wav"), 90), .7), N, 5)))
rope = rms1(steady(loopto(speed(hp(raw("real/rope-cut/rope-cut-01.ogg"), 150), .75), N, 7)))
wet = rms1(steady(loopto(speed(hp(raw("real/cloth-wring/cloth-wring-01.ogg"), 120), .8), N, 11), .25, .6))
leather = rms1(speed(hp(raw("real/leather-rub/leather-rub-01.ogg"), 100), .82))[:N]; leather = np.pad(leather, (0, max(0, N - len(leather))))
t = np.arange(N) / SR
breathe = lambda f, ph: .62 + .38 * np.sin(2 * np.pi * f * t + ph)
HAIR = .8 * lp(straw, 7000) * breathe(.9, 0) + 1.0 * lp(cloth, 3500) * breathe(.57, 2) + .55 * rope * breathe(1.3, 4) + .7 * lp(wet, 4500) * breathe(.73, 1) + .35 * leather
dry = hp(straw, 2500)                                          # dry at the ends
for k, (a, n) in enumerate(((.3, .55), (1.7, .8), (3.1, 1.2), (4.9, 1.8), (7.1, 2.6))):
    y = HAIR[int(a * SR):int((a + n) * SR)].copy(); m = int(.3 * n * SR); y[-m:] += .7 * dry[:m] * np.linspace(0, 1, m); save(f"hair-{k + 1}", fade(np.tanh(.45 * y / y.std()), .05, min(.3, .35 * n)), .08)
save("hair-long", fade(np.tanh(.45 * HAIR[:int(10 * SR)] / HAIR[:int(10 * SR)].std()), .3, .5), .3)
# little slithers: short, with a crawling flutter
for k, (a, n, f) in enumerate(((2.2, .34, 13), (5.5, .46, 11), (8.3, .62, 9))):
    y = (HAIR + .8 * dry)[int(a * SR):int((a + n) * SR)]; u = np.arange(len(y)) / SR; y = y * (.55 + .45 * np.sin(2 * np.pi * f * u) ** 2) * np.sin(np.pi * np.linspace(.02, 1, len(y)) ** .6) ; save(f"slither-{k + 1}", fade(np.tanh(.5 * y / y.std()), .012, .07), .03)
# a rope pulled tight: the creak rises
x = speed(hp(raw("real/leather-rub/leather-rub-01.ogg"), 200), 1.25)[int(.2 * SR):int(2.0 * SR)]; y = norm(x) + .6 * norm(speed(cut("real/rope-cut/rope-cut-01.ogg", 1.0, 2.5, 200), 1.3)[:len(x)]); save("strangle", fade(np.tanh(2.2 * norm(y * np.linspace(.35, 1, len(y)))), .05, .08), .2)
# ---- shot 1: steel scraped over wood (the file runs on from its first .12 s: the film's end uses those as the way in)
def lay(sec, *parts):
    y = np.zeros(int(sec * SR))
    for t, g, x in parts: i = int(t * SR); m = min(len(x), len(y) - i); y[i:i + m] += g * norm(x[:m])
    return y
W, M_ = speed(cut("real/chair-drag/chair-drag-01.ogg", .3, 2.6, 250), 1.3), cut("real/metal-scrape/metal-scrape-01.ogg", .02, .86, 600)
S_ = lay(1.7, (0, .8, W), (0, 1., M_), (.55, .7, speed(M_, .9))); h = rise(S_[:int(.6 * SR)]); S_ = np.pad(S_[int(max(0, h - .004) * SR):], (int(.12 * SR), 0))
S_[:int(.12 * SR)] = S_[int(.12 * SR):int(.24 * SR)][::-1]; save("scrape", fade(np.tanh(1.7 * norm(S_)), .001, .25), .12)
# ---- the jaw: a wooden puppet jaw drops: clack, wood crack, ceramic crack; the tiny teeth rattle after it
def front(i, a, n, lo=60, pre=.006):
    x = cut(i, a, n, lo); h = rise(x[:int(min(len(x) / SR, .6) * SR)]); return fade(x[int(max(0, h - pre) * SR):], .003, .15)
C1 = front("real/wood-clatter/wood-clatter-01.ogg", 0, .79); C2 = front("real/wood-crack/wood-crack-01.ogg", 0, 1.2); C3 = front("ai/hs-cup-break/hs-cup-break-01.wav", 0, 1.0, 900)
save("jaw", fade(np.tanh(2. * norm(lay(1.3, (0, 1., speed(C1, .72)), (0, .9, C2), (.004, .55, C3), (0, .6, speed(C1, .5))))), .001, .3), .006)
# ---- one tiny snap of a hair, a wire creak that rises to it
x = front("real/branch-crack/branch-crack-01.ogg", 0, .5, 1800, .002)[:int(.07 * SR)]; save("snap", fade(speed(x, 1.6), .001, .02), .002)
src_ = steady(np.tile(hp(raw("real/leather-rub/leather-rub-01.ogg"), 200), 3)); n = int(1.9 * SR); pos = np.cumsum(np.linspace(1.3, 3.4, n)); y = np.interp(pos + SR, np.arange(len(src_)), src_)
y = sosfiltfilt(butter(2, [1400, 6500], "band", fs=SR, output="sos"), y); save("wire", fade(np.tanh(.6 * y / y.std()) * np.linspace(.2, 1, n) ** 1.3, .08, .015), 1.88)
save("whip", fade(speed(cut(855844, 0, .7, 80), .72), .01, .25))
# ---- porcelain grinding on porcelain
for k, (a, n) in enumerate(((36.3, .9), (39.2, 1.3), (42.5, 1.3))):
    x = cut(453791, a, n, 500); save(f"grind{k + 1}", fade(np.tanh(1.6 * norm(x)), .06, .15), .08)
# ---- toy piano, child, snow, bell
x = cut(764711, 0, 2.6, 120); h = rise(x[:int(.2 * SR)]); save("toy", fade(x[int(max(0, h - .006) * SR):], .002, .5), .006)
save("sigh", fade(cut(507451, .3, 1.15, 150), .03, .2))
for k, (a, n) in enumerate(((.46, 1.5), (2.3, .75), (12.6, .65), (14.18, .65))): save(f"breath-{k + 1}", fade(cut(442656, a - .03, n + .06, 150), .05, .12))
for k, (a, n) in enumerate(((1.5, .5), (6.96, .62), (12.1, .42), (17.02, .3), (20.12, .42), (10.44, .3))):
    x = cut(558555, a - .04, n + .08, 60); save(f"snow-{k + 1}", fade(x, .01, .1))
save("bell", fade(cut(397352, .3, 4.8, 50), .002, 1.2), .033)
json.dump(dict(sorted(INFO.items())), open(HERE + "/fx.json", "w"), indent=0)
print(len(INFO), "cuts;", {k: tuple(v.values()) for k, v in INFO.items()})
