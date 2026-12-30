#!/usr/bin/env python3
# The Pocong: the effect cuts made for this film -> sound/fx/*.ogg + sound/fx.json (committed; run again only to change a cut).
#   nice -n 19 python3 storyboards/series/legend/pocong/sound/cuts.py [name ...]        (needs numpy, scipy, ffmpeg)
# Sources: the horror shelf (assets/sfx/horror-shelf.json: CC0 recordings of FSD50K and our own generated effects; the
# old PotatoBrawl sounds, thud, cushion-poof, put-down-glass, latch-click, kenney, hero-hit, warm-resolve, the two freesound files in which a voice hides are never used) and the
# rope creaks of The Fox Sister (rozafa/sound/fx/rope-*, CC0, freesound 831630 / 862995). Licence: all CC0 (the shelf says so; SOURCES in assets/sfx).
# fx.json: name -> hit = where in the file its loudest rise lies (s): the mix puts THAT on the cue; sec = length.
#   suck-1..N   HER BREATH: short pressed hoarse sucks of air THROUGH CLOTH (bursts cut out of wheeze, breath-panic, dr-breath; band 380-3600 Hz, a touch of saturation)
#   free-1..5   one long, free, open breath in (the longest inhale of breath-slow / dr-breath, full band): breath30, nothing on it
#   strain-1..4 WET CLOTH UNDER STRAIN: a wet rope pulled (rope-*, pitched down) over a wrung wet cloth
#   slip-1..5   cloth slips through cloth (0.35 s, close): a wet slide over a dry hair-on-cotton rasp
#   hop-1,2     one heavy wet hop on hollow boards: a deep muffled step above, a wet squelch, a board that creaks after it
#   knock-1..3  THE THREE KNOCKS: one recording (thump-three), cut at its three onsets; dull, dry, close. knock16 = knock28
#   tear        one long tear of cloth (rip29); bone = dry bone snap + a wet slap (shut11); earth-1,2 = earth falling on cloth
#   wetsheet    a big wet sheet collapsing on boards (fall31)
#   squeak-1..7 the rope creaks of rozafa/sound/fx (CC0, Fox Sister), unchanged
import json, os, subprocess, sys, warnings
import numpy as np
from scipy.signal import butter, sosfiltfilt
warnings.filterwarnings("ignore")
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); OUT = HERE + "/fx"; SR = 44100
ONLY = sys.argv[1:]; os.makedirs(OUT, exist_ok=True)
SH = {s["id"]: s for s in json.load(open(ROOT + "/assets/sfx/horror-shelf.json"))["sounds"]}
INFO = json.load(open(HERE + "/fx.json")) if os.path.exists(HERE + "/fx.json") else {}
def rdp(p): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
def sh(i, t=0): k = SH[i]["takes"][t % len(SH[i]["takes"])]; return rdp(ROOT + "/" + k["file"])
def rope(n): return rdp(f"{ROOT}/storyboards/series/legend/rozafa/sound/fx/rope-{n}.ogg")
hp = lambda x, f: sosfiltfilt(butter(2, f, "high", fs=SR, output="sos"), x)
lp = lambda x, f: sosfiltfilt(butter(2, f, "low", fs=SR, output="sos"), x)
bp = lambda x, a, b: sosfiltfilt(butter(2, [a, b], "band", fs=SR, output="sos"), x)
def speed(x, r): n = int(len(x) / r); return np.interp(np.arange(n) * r, np.arange(len(x)), x)
def fade(x, a=.004, b=.08): x = x.copy(); n, m = max(1, int(a * SR)), max(1, min(len(x), int(b * SR))); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m) ** 1.5; return x
def env(x, w=.01): n = int(w * SR); return np.sqrt(np.convolve(x * x, np.ones(n) / n, "same"))
def rise(x):
    h = 44; e = np.sqrt(np.convolve(x * x, np.ones(132) / 132, "full")[131:][::h]); d = e[4:] - e[:-4]; return (int(np.argmax(d)) + 4) * h / SR
def mixin(*ps):
    n = max(len(p[0]) + int(p[1] * SR) for p in ps); o = np.zeros(n)
    for x, t, g in ps: i = int(t * SR); o[i:i + len(x)] += g * x
    return o
def norm(x, peak=.89): return x / (np.abs(x).max() + 1e-9) * peak
def save(name, x, hit=None, **more):
    if ONLY and name not in ONLY: return
    x = norm(x); INFO[name] = {"hit": round(float(rise(x) if hit is None else hit), 4), "sec": round(len(x) / SR, 3), **more}
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libvorbis", "-q:a", "5", f"{OUT}/{name}.ogg"], input=x.astype(np.float32).tobytes(), check=True)
def bursts(x, rel=-17, lo=.15, hi=.9, gap=.07, pad=.02):
    """contiguous stretches louder than (the loudest 100 ms - rel dB): (start, end) in samples"""
    e = env(x, .02); top = np.percentile(e, 99); on = e > top * 10 ** (rel / 20); out = []; i = 0; n = len(x)
    while i < n:
        if on[i]:
            j = i
            while j < n and (on[j] or (j + int(gap * SR) < n and on[j:j + int(gap * SR)].any())): j += 1
            if lo <= (j - i) / SR <= hi: out.append((max(0, i - int(pad * SR)), j))
            i = j
        else: i += 1
    return out

# ---- HER BREATH THROUGH CLOTH
def suck():
    out = []
    for i, t in (("wheeze", 0), ("breath-panic", 0), ("breath-panic", 1), ("dr-breath", 0), ("dr-breath", 1), ("dr-breath", 2), ("dr-breath", 3), ("wheeze", 0)):
        x = sh(i, t)
        for a, b in bursts(x, -15, .2, .75):
            y = bp(x[a:b], 380, 3600); y = np.tanh(2.2 * y / (np.abs(y).max() + 1e-9)) * np.hanning(len(y)) ** .4
            k = int(.015 * SR); y[:k] *= np.linspace(0, 1, k); out.append(y)
    # keep the ones that start fast (a sucked-in breath is steep in front, slow behind): rank by the front-to-body ratio
    def steep(y): e = env(y, .01); return e[:int(.08 * SR)].max() / (e.max() + 1e-9)
    out = sorted(out, key=lambda y: -steep(y))[:26]
    for n, y in enumerate(out): save(f"suck-{n + 1}", fade(y, .006, .12))
    return len(out)
def free():
    cand = []
    for i, t in (("breath-slow", 0), ("breath-slow", 1), ("dr-breath", 0), ("dr-breath", 1), ("dr-breath", 2), ("dr-breath", 3), ("yo-breath", 0), ("yo-breath", 1), ("cl-breath", 0), ("cl-breath", 1), ("wl-breath", 0), ("wl-breath", 1), ("low-breath", 0), ("low-breath", 1), ("bb-breath", 0), ("bb-breath", 2), ("sigh-man", 0), ("sigh-man", 1)):
        x = sh(i, t)
        for a, b in bursts(x, -14, .7, 2.6, .12, .06):
            q = (b - a) * env(x[a:b]).mean()
            cand.append((q, x[a:b], i, t))
    for n, (q, y, i, t) in enumerate(sorted(cand, key=lambda c: -c[0])[:14]): save(f"free-{n + 1}", fade(lp(hp(y, 70), 9000), .12, .5), src=f"{i}:{t}")
# ---- CLOTH UNDER STRAIN, CLOTH THROUGH CLOTH
def strain():
    w = sh("cloth-wring"); e = env(w, .05); k = int(np.argmax(e > e.max() * .3)); w = hp(w[k:], 120)
    for n in range(4):
        r = [speed(rope(1 + (n * 2 + j) % 7), .7 + .05 * n) for j in range(3)]
        seg = w[int((.3 + n * 1.3) * SR):][:int(1.7 * SR)]
        y = mixin((lp(seg, 2600), 0, .5), (lp(r[0], 2400), .0, 1.), (lp(r[1], 2200), .55 + .08 * n, .9), (lp(r[2], 2000), 1.0, .8))
        save(f"strain-{n + 1}", fade(y, .05, .5))
def strapdry():   # the same rope as in strain, WITHOUT the wrung wet cloth (Gemini heard that one alone in 35 as water poured from a jug, twice)
    r = [speed(rope(1 + (4 + j) % 7), .8) for j in range(2)]; s = rdp(OUT + "/slip-2.ogg")
    save("strapdry-1", fade(hp(mixin((lp(r[0], 2600), 0, 1.), (lp(r[1], 2400), .5, .7), (s, .28, .35)), 140), .03, .4))
def slip():
    s = sh("tk-wet-slide"); h = sh("dr-hair-hiss", 0); v = sh("vl-sheet-slide", 1)
    for n in range(9):
        a = int((.2 + .3 * n) * SR); y = s[a:a + int(.35 * SR)] * 1.0; z = h[:len(y)] if len(h) >= len(y) else np.pad(h, (0, len(y) - len(h))); u = v[int((.5 + .25 * n) * SR):][:len(y)]
        m = hp(y, 180) + .5 * hp(z, 300) + .35 * hp(u[:len(y)] if len(u) >= len(y) else np.pad(u, (0, len(y) - len(u))), 250)
        x = m * np.sin(np.linspace(.15, np.pi * .9, len(m))) ** 1.2; x[:int(.012 * SR)] *= np.linspace(0, 1, int(.012 * SR)); x = np.concatenate([x[:int(.1 * SR)] * 1.0, x[int(.1 * SR):]]); save(f"slip-{n + 1}", fade(x, .004, .1))
# ---- HOP, THE KNOCKS, TEAR, BONE, EARTH, SHEET
def hops():
    for n in range(2):
        th = lp(sh("golem-attic-thud"), 380 + 60 * n); sq = lp(sh("gh-wetstep", 3 * n), 2400); cr = sh("ax-creak", n); mt = lp(sh("mortar-thud", n), 300)
        y = mixin((th, 0, 1.), (mt, .01, .55), (sq, .03, .45), (hp(speed(cr, .8), 150), .16, .5)); save(f"hop-{n + 1}", fade(y, .003, .35), hit=.02)
def knocks():
    x = sh("thump-three"); e = env(x, .006); on = []; hold = 0
    for i in range(len(e)):
        if i > hold and e[i] > e.max() * .25: on.append(i); hold = i + int(.25 * SR)
    print("thump-three onsets:", [round(i / SR, 3) for i in on])
    on = on[:3] if len(on) >= 3 else on
    for n, a in enumerate(on):
        b = on[n + 1] - int(.02 * SR) if n + 1 < len(on) else min(len(x), a + int(.6 * SR)); y = hp(x[max(0, a - int(.012 * SR)):b], 50)
        save(f"knock-{n + 1}", fade(y, .002, .15), hit=.012)
def tear():
    c = sh("cloth-tear", 0); e = env(c, .03); a = int(np.argmax(e > e.max() * .4)); y = hp(c[a:a + int(1.9 * SR)], 120); r = hp(sh("ks-cloth-rip", 0), 200)
    save("tear", fade(mixin((y, 0, .8), (r, .0, .9), (speed(r, .7), .5, .6)), .004, .4))
def bone():
    b = sh("bony-clap", 0)[:int(.25 * SR)]; w = sh("splat"); c = sh("gh-wetstep", 5)
    save("bone", fade(mixin((hp(b, 300), 0, 1.), (lp(w, 3000), .015, .6), (lp(speed(c, .8), 1500), .03, .5)), .001, .2))
def earth():
    for n in range(2):
        s = lp(sh("sack-thump", n), 900); d = hp(sh("bus-dust", n)[:int(1.2 * SR)], 400); m = lp(sh("mortar-thud", 2 + n), 500)
        save(f"earth-{n + 1}", fade(mixin((s, 0, 1.), (m, .01, .6), (d * .6, .05, .5)), .002, .5))
def wetsheet():
    f = sh("cloth-flap"); s = sh("sack-thump", 2); q = sh("splat")
    save("wetsheet", fade(mixin((lp(f[:int(1.2 * SR)], 3000), 0, .5), (lp(s, 600), .25, 1.), (lp(q, 2500), .27, .7), (hp(sh("dry-rustle", 0)[:int(1.3 * SR)], 250), .3, .35)), .01, .8))
def squeak():                                                      # the rope creaks of The Fox Sister (CC0), unchanged: wood / cloth squeals (heels12)
    for n in range(1, 8): save(f"squeak-{n}", rope(n))
for fn in (squeak, suck, free, strain, strapdry, slip, hops, knocks, tear, bone, earth, wetsheet): print(fn.__name__, fn())
json.dump(INFO, open(HERE + "/fx.json", "w"), indent=0)
print(len(INFO), "cuts")
