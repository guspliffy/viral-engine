#!/usr/bin/env python3
# Which one is your dog?: this film's own effects, built from recordings -> sound/fx/*.ogg (committed; run again only to change a cut).
#   python3 storyboards/series/legend/licked-hand/sound/cuts.py       (fetches the raw clips into out/legend-lh/raw)
# THE LICK = wet slide + wet grains under one arch, the pitch rises as the tongue leaves, a soft flat contact first, a small smack last. Sample 0 = the contact.
# Raw clips: FSD50K (Freesound), only its CC0 clips, tools/sound/real-sounds.py checks the licence. The rest comes from our own shelf (assets/sfx).
#   398731 dog walking on vinyl, Anthousai, CC0 | 395921 "Very angry dog", locontrario23, CC0 | 337167 "my dog growling", akiuee, CC0 | 397882 "Dog Breathing", dmitrydiez, CC0
#   382673 "Wet Sloppy Eating", bbrocer, CC0 | 405705 mattress hit, apinasaundi, CC0 | 330523 softball on a wooden bench, casemundy, CC0 | 420402 toy car rolling on wood, domestophonics, CC0
#   393568 chihuahua breathing and licking, kijjaz, CC0
import importlib.util, os, subprocess
import numpy as np
from scipy.signal import butter, sosfiltfilt
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); RAW = ROOT + "/out/legend-lh/raw"; OUT = HERE + "/fx"; SFX = ROOT + "/assets/sfx/"
os.makedirs(RAW, exist_ok=True); os.makedirs(OUT, exist_ok=True); SR = 44100; CLIPS = None
sp = importlib.util.spec_from_file_location("rs", ROOT + "/tools/sound/real-sounds.py"); rs = importlib.util.module_from_spec(sp); sp.loader.exec_module(rs)
def load(f):
    global CLIPS
    if f.isdigit():
        p = f"{RAW}/{f}.wav"
        if not os.path.exists(p):
            CLIPS = CLIPS or rs.clips()
            if f not in CLIPS: raise SystemExit(f"{f} is not a CC0 clip")
            rs.curl(rs.WAV % (CLIPS[f]["split"], f), p)
    else: p = SFX + f
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
MEM = {}
def raw(f): MEM[f] = MEM[f] if f in MEM else load(f); return MEM[f]
def band(x, lo=0, hi=0):
    if lo: x = sosfiltfilt(butter(2, lo, "high", fs=SR, output="sos"), x)
    if hi: x = sosfiltfilt(butter(3, hi, "low", fs=SR, output="sos"), x)
    return x
def take(f, a, ln, r0=1.0, r1=None, lo=60, hi=0):
    """ln seconds of OUTPUT from second a of the source, played at speed r0 gliding to r1; peak 1"""
    x = band(raw(f), lo, hi); n = int(ln * SR); pos = a * SR + np.cumsum(np.linspace(r0, r1 or r0, n)); pos = np.minimum(pos, len(x) - 2); i = pos.astype(int); y = x[i] * (1 - pos + i) + x[i + 1] * (pos - i); return y / (np.abs(y).max() + 1e-9)
def even(x, k=.6):
    """presses single spikes down, so that a wet surface stays one surface"""
    h = int(.012 * SR); e = np.sqrt(np.convolve(x * x, np.ones(h) / h, "same")) + 1e-3; y = x / e ** k; return y / np.abs(y).max()
def arch(n, up, hold, shape=1.4):
    t = np.arange(n) / n; return np.minimum(1, t / up) ** .7 * np.where(t < hold, 1, np.maximum(0, (1 - t) / (1 - hold)) ** shape)
def write(name, x, peak=-3.0):
    x = x - x.mean(); x = x * 10 ** (peak / 20) / np.abs(x).max(); subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libvorbis", "-q:a", "6", f"{OUT}/{name}.ogg"], input=x.astype(np.float32).tobytes(), check=True); print(f"{name:10s} {len(x) / SR:.3f} s")
def put(o, x, t, g):
    i = int(t * SR); n = min(len(x), len(o) - i)
    if n > 0: o[i:i + n] += g * x[:n]
SLIDE, SLIDE3, WET, STICK, SLIME, PAT = "ai/tk-wet-slide/tk-wet-slide-01.wav", "ai/tk-wet-slide/tk-wet-slide-03.wav", "real/eat-wet/eat-wet-03.ogg", "ai/iz-stickyfold/iz-stickyfold-01.wav", "real/eat-slime/eat-slime-01.ogg", "real/hand-pat/hand-pat-01.ogg"
def lick(name, ln, slide, wet, r=.75, body=.42, grain=1.0, contact=.6, smack=(1.755, .8), rise=1.45, lo=180, hi=3400, up=.1):
    n = int(ln * SR); o = np.zeros(int((ln + .12) * SR)); A = arch(n, up, .55)
    put(o, even(take(slide[0], slide[1], ln, r, r * rise, lo, hi)) * A, 0, body)
    put(o, even(take(wet[0], wet[1], ln, r * 1.05, r * rise * 1.05, lo, hi + 4500), .12) * A, .004, grain)
    if contact: c = take(PAT, 0, .07, .62, None, 90, 1700); c *= np.linspace(1, 0, len(c)) ** 1.5; put(o, c, 0, contact)
    if smack: s = take("382673", smack[0], .09, .85, 1.1, 250, 7000); s *= np.minimum(1, np.arange(len(s)) / 130) * np.linspace(1, 0, len(s)); put(o, s, ln * .84, smack[1])
    f = int(.0015 * SR); o[:f] *= np.linspace(0, 1, f); o[-200:] *= np.linspace(1, 0, 200); write(name, o)
# six takes of the big dog's tongue, slow and wet
lick("lick-1", .46, (SLIDE3, 1.2), (WET, 1.62), .74)
lick("lick-2", .42, (SLIDE, 1.0), (WET, 1.95), .78, smack=(2.86, .85))
lick("lick-3", .50, (SLIDE3, 1.75), (SLIME, 3.46), .72, grain=1.1)
lick("lick-4", .40, (SLIDE, 1.4), (WET, .45), .80, smack=(2.86, .8))
lick("lick-5", .48, (SLIDE3, .55), (WET, 2.1), .70, smack=(4.50, .8))
lick("lick-6", .44, (SLIDE, .6), (SLIME, 5.1), .76, smack=(1.755, .85))
# 22: lighter and smaller; the last is a child's finger on skin: dry skin, hardly wet, no smack
lick("soft-1", .38, (SLIDE, 1.1), (WET, 1.7), .95, smack=(2.86, .55), contact=.35, lo=300)
lick("soft-2", .30, (SLIDE3, 1.3), (WET, 2.0), 1.15, grain=.8, smack=(1.755, .4), contact=.15, lo=450, hi=5500)
lick("soft-3", .22, (SLIDE, 1.5), (SLIME, 3.5), 1.35, grain=.6, smack=None, contact=.1, lo=700, hi=7500)
lick("soft-4", .17, ("ai/iz-nailskin/iz-nailskin-02.wav", .6), (SLIDE, 1.2), 1.25, grain=.18, smack=None, contact=.12, rise=1.1, lo=900, hi=8000)
# 27: heavy and slow, up a whole arm; 39: one long one
for k, (a, b) in enumerate([(1.1, 1.55), (.5, .45), (1.7, 1.85)]): lick(f"heavy-{k + 1}", .95, (SLIDE3, a), (WET, b), .6, rise=1.35, contact=.6, smack=([1.755, 2.86, 4.50][k], .9), hi=3000, up=.08)
lick("long", 1.0, (SLIDE3, .9), (WET, 1.5), .66, rise=1.45, contact=.4, smack=(4.50, .5), hi=3200, up=.1)
# THE THUMP: one heavy body on floorboards + the bed's slats + dust. One file, used twice
o = np.zeros(int(1.5 * SR))
for f, a, ln, r, lo, hi, t, g in [("real/body-fall/body-fall-04.ogg", .022, .28, .62, 35, 3500, 0, .8), ("real/body-fall/body-fall-01.ogg", .012, .5, .72, 30, 1800, 0, 1.0), ("405705", .02, .35, .8, 30, 2500, .003, .8), ("ai/sack-thump/sack-thump-04.wav", .222, .4, .8, 30, 1500, .002, .7),
        ("real/thump-wood/thump-wood-02.ogg", 0, .25, .7, 60, 4500, .006, .5), ("real/wood-clatter/wood-clatter-02.ogg", .05, .4, .8, 200, 4500, .055, .16), ("ai/dr-mattress-creak/dr-mattress-creak-02.wav", 1.08, .45, .75, 120, 5000, .1, .22), ("ai/ax-creak/ax-creak-02.wav", .1, .5, .7, 120, 4000, .16, .16), ("ai/bus-dust/bus-dust-01.wav", .5, 1.0, 1., 900, 9000, .3, .045)]:
    x = take(f, a, ln, r, None, lo, hi); m = int(.6 * len(x)); x[-m:] *= np.linspace(1, 0, m) ** 1.3; x[:44] *= np.linspace(0, 1, 44); put(o, x, t, g)
write("thump", np.tanh(o * 1.1), -1.5)
# claws: single footfalls of one dog (two to four claw ticks each), sample 0 = the first tick
x = band(raw("398731"), 250); h = 44; e = np.array([np.abs(x[i * h:(i + 1) * h]).max() for i in range(len(x) // h)]); k = 0
for a in [.39, .57, 1.08, 1.43, 1.76, 2.06, 2.48, 2.89, 3.26, 3.65, 4.10, 4.46]:
    i = int(a * 1000); w = e[i:i + 100]; i += max(0, int(np.argmax(w > .3 * w.max())) - 1); y = x[i * h:i * h + int(.17 * SR)].copy(); y[:30] *= np.linspace(0, 1, 30); y[-3000:] *= np.linspace(1, 0, 3000); k += 1; write(f"claw-{k}", y)
# two big dogs: growls and snarls (a third lower than recorded: bigger), and one that can be broken off anywhere
def piece(name, f, a, ln, r, lo=50, hi=0, fi=.01, fo=.08): y = take(f, a, ln, r, None, lo, hi); n, m = int(fi * SR), int(fo * SR); y[:n] *= np.linspace(0, 1, n); y[-m:] *= np.linspace(1, 0, m); write(name, y)
piece("snarl-1", "395921", .98, 1.9, .8); piece("snarl-2", "395921", 3.12, 1.4, .82); piece("snarl-3", "395921", 5.36, 1.7, .78); piece("snarl-4", "395921", 4.38, 1.1, .8); piece("snarl-5", "395921", 2.58, .7, .8)
piece("growl-1", "337167", 3.02, 2.6, .8); piece("growl-2", "337167", 8.9, 3.4, .8, fi=.05)
piece("pant-2", "397882", .3, 6.5, .8, 200); piece("nose-1", "393568", 9.08, .28, .62, 200, 6000, .02, .1); piece("nose-2", "393568", 12.6, .26, .62, 200, 6000, .02, .1)
piece("ball-hit", "330523", 0, .45, 1.25, 80); piece("ball-roll", "420402", 1.2, 1.6, .9, 120, 6000, .02, .5); piece("lamp-roll", "420402", 1.6, 2.6, .62, 120, 5000, .04, .6); piece("mattress", "405705", .012, .5, .85, 35, 5000, .002, .25)
