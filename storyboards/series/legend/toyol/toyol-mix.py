#!/usr/bin/env python3
"""One drop, one coin: the sound mix (23 Dec 2026).  python3 CLIP/toyol-mix.py [out.wav]   (default out/ty/mix.wav; also writes score-only.wav, mix-cues.json and CLIP/sound/MEASURED.md)
MONEY HAS A SOUND: every coin is one of three real coins on real china; the drop of 0.0 is the drop of shot 34 (same samples). Score = score.py. Every sound hangs on a cue, a word or a shot start of timing.json: change the timing, run it again.
KIT = every recording, once: name: (source, start, length). A number = FSD50K / Freesound clip (CC0), cut to CLIP/sound/fx/<name>.ogg by --pack <folder with the wavs>; a word = the shelf, assets/sfx/real (CC0). Credits: CLIP/sound/SOURCES.md.
fx(name, t, db): the loudest first moment falls on t; db 0 = -20 dB (its loudest 40 ms, over 150 Hz), the voices stand at about +5. Nothing here is synthetic, no hum, no whoosh."""
import sys, json, os, subprocess
import numpy as np
from scipy.signal import butter, fftconvolve, sosfiltfilt
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D); sys.dont_write_bytecode = True
from score import render, cuts, joints6, joints15, joints24, bp, lp, hp, read, SR
ROOT = os.path.abspath(f"{D}/../../../.."); VO = f"{ROOT}/out/ty/vo"; REAL = f"{ROOT}/assets/sfx/real"
KIT = {
 # coins
 "bowl": (400115,.12,.6), "silver": ("coin-wood-01",0,1.2), "silver2": (423339,0,1.2), "spin": (257347,.16,.95), "coins-bowl": (367273,2.86,.9), "on1": (349277,.05,.6), "on2": (393777,.03,.5), "on3": (393909,.02,.4), "on4": (393908,.04,.4),
 "hand": (235268,.1,1.4), "jarcoins": (388547,0,.8), "slide": (419469,.1,1.3), "slide2": (419469,2.85,1.3), "slide3": (419469,4.1,1.2), "wallet": (407143,1.0,5.0), "pocket": (416286,.2,2.2),
 # water
 "drip": ("drip-bowl-02",1.36,.7), "drip2": ("drip-bowl-01",2.4,.6), "drip3": ("drip-bowl-02",5.66,.6), "dropl": (420220,0,.3), "plop": ("water-plop-01",0,.5), "splash": (164592,0,1.9), "splashb": ("splash-big-02",.68,2.2), "plip1": (391949,0,.5), "plip2": (406757,0,.8), "plip3": (406772,0,.9), "blub": (168861,7.2,.6), "bubbles": ("bubbles-02",0,7.9), "wash": (55041,.8,18), "waves": ("waves-calm-01",0,14.9),
 # joints and bones
 "j1": ("bone-crack-01",.08,.5), "j2": ("bone-crack-02",.1,.4), "j3": ("bone-crack-03",.25,.35), "j4": ("celery-snap-01",1.2,.4), "j5": ("celery-snap-01",2.38,.4), "j6": (326930,1.9,.28), "j7": (326930,3.7,.24), "j8": (269117,2.26,.5), "j9": (378288,1.03,.2), "j10": (378288,1.29,.3),
 "w1": ("branch-crack-01",.05,.45), "w2": ("wood-crack-01",0,.5), "w3": ("wood-crack-01",1.48,.5), "w4": (351422,.17,.5), "w5": (351422,1.66,.6), "w6": ("wood-crack-02",.15,.45), "neck": ("neck-snap-01",0,.7), "breakb": ("bone-break-01",.3,.9),
 # claws, skin, mouth
 "claw1": (406661,.4,.12), "claw2": (406661,1.29,.16), "claw3": (406661,2.31,.16), "claw4": (406661,3.13,.16), "nail1": (431535,.15,.1), "nail2": (431535,1.02,.09), "nail3": (431535,2.32,.09), "nails": (406658,.5,.4), "pat1": ("hand-pat-01",0,.4), "pat2": ("hand-pat-02",0,.3), "pat3": ("hand-pat-03",0,.4),
 "wet1": (418853,0,.4), "wet2": (418853,.98,.35), "wet3": (418853,3.8,.3), "wet4": (418853,6.62,.35), "lick": ("lick-01",3.24,.4), "slop": (382673,4.45,.3), "gulp": ("swallow-01",2.82,.5), "squelch": ("flesh-squelch-01",0,.5), "squelch2": ("flesh-squelch-02",0,.4), "needle1": (392070,1.84,.2), "needle2": (392070,2.78,.2), "needle3": (392070,3.4,.24), "needle4": (392070,5.7,.2), "hiss": ("sizzle-01",0,1.6),
 # marble = a glass click and the board under it
 "glass1": (203379,0,.18), "glass2": (203380,0,.16), "glass3": (203378,.07,.12), "board": (49968,0,.3), "board2": (427393,.15,.4), "broll": (235605,.68,3.4),
 # cloth, string, clay, stone, wood
 "cloth1": (14186,1.25,1.2), "cloth2": (396429,.35,.6), "cloth3": (396429,1.35,.4), "cloth4": ("hands-rub-real-02",1.4,.7), "cloth5": ("hands-rub-real-02",2.8,.55), "cloth6": (14186,0,2.4), "rub": ("hands-rub-real-02",0,1.1), "rip": (389805,.42,.4), "rope1": ("rope-cut-01",.42,.3), "rope2": ("rope-cut-01",1.8,.4), "rope3": ("rope-cut-01",2.86,.35), "rope4": ("rope-cut-01",.75,.3), "twang": (340293,0,.6), "leather": ("leather-rub-01",2.1,.35), "leather2": ("leather-rub-01",.3,.3), "leather3": ("leather-rub-01",3.4,.8),
 "clay": (353793,.03,.35), "clay2": (51161,.28,.15), "clay3": (51161,.42,.3), "knuckle": (235496,.4,.4), "rock": (417724,.1,1.4), "stone": ("rock-scrape-01",0,1.3), "stone2": ("stone-crush-01",0,.6), "thump": ("thump-wood-01",0,.33), "thump2": ("thump-wood-02",0,.33), "fall": ("body-fall-04",0,.55), "fall2": ("body-fall-02",0,.5), "step1": ("taps-wood-01",0,.3), "step2": ("taps-wood-01",.95,.35),
 "bed1": ("floorboards-01",.3,.6), "bed2": ("floorboards-01",.78,.7), "bed3": ("floorboards-02",1.15,.6), "bed4": (164494,1.3,.6), "beam": ("house-creak-01",.55,1.2), "beam2": ("house-creak-01",3.7,1.0), "tick1": ("house-creak-01",1.58,.12), "tick2": ("house-creak-01",.05,.12), "moan": ("chair-moan-01",0,1.3), "drawer": ("drawer-old-02",.85,.6), "bowls": ("cups-clank-01",.2,.6), "potscrape": (391752,.7,1.4), "pot": (33923,0,.8), "drag": ("glass-drag-01",0,1.2),
 # people
 "inhale": (394732,.25,1.6), "exhale": (398944,.05,1.6), "calm": (409864,0,1.2), "scared": (434549,.2,3.8), "panic": ("breath-scared-02",.02,7.9), "gasp": ("gasp-03",0,.55), "slow": ("breath-slow-02",0,1.0), "slow2": ("breath-slow-02",2.6,1.1), "sniff": ("sniff-real-01",3.0,.5), "cough": (240373,.1,1.1), "cough2": (426271,1.0,1.4), "boy": (434108,.25,1.1), "boy2": (434108,2.4,1.2), "woman": (433921,.5,.65), "woman2": (433921,1.35,.75), "chew": (390801,1.45,.5), "chew2": (390801,2.98,.4), "chew3": (390801,3.82,.5), "sigh": (427722,.9,1.2),
 # places
 "insects": (162438,1.1,13.4), "insects2": (222640,.5,13.5), "cricket": ("crickets-one-01",0,14.9), "rain": (333509,2,20), "rainout": ("rain-leaves-01",0,11.9), "wind": ("wind-window-01",0,4.3), "whistle": ("wind-whistle-02",0,5.2), "cock": (371881,.86,1.7), "cock2": (371881,9.05,1.6), "hens": ("hens-01",0,7.9), "gulls": ("gulls-01",0,9.9)}
def src(k):
    s, a, n = KIT[k]
    return (f"{D}/sound/fx/{k}.ogg", 0, n) if isinstance(s, int) else (f"{REAL}/{s[:-3]}/{s}.ogg", a, n)
def pack(raw):
    os.makedirs(f"{D}/sound/fx", exist_ok=True)
    for k, (s, a, n) in KIT.items():
        if isinstance(s, int): subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(a), "-t", str(n), "-i", f"{raw}/{s}.wav", "-ac", "1", "-ar", "44100", "-c:a", "libvorbis", "-q:a", "4", f"{D}/sound/fx/{k}.ogg"], check=True)
if sys.argv[1:2] == ["--pack"]: pack(sys.argv[2]); print(len(os.listdir(f"{D}/sound/fx")), "files"); sys.exit()
OUT = sys.argv[1] if len(sys.argv) > 1 else f"{ROOT}/out/ty/mix.wav"

TM = json.load(open(f"{D}/timing.json")); C, L, S = TM["cues"], TM["lines"], {s["shot"]: s["t0"] for s in TM["shots"]}; E1 = {s["shot"]: s["t1"] for s in TM["shots"]}; END, DUR = C["black"], TM["end"]; N = int(round(DUR * SR))
w = lambda k, i: L[k]["words"][i][1]; z = lambda k: L[k]["voEnd"]; tt = np.arange(N) / SR; dB = lambda x: 10 ** (x / 20)
seg = lambda p, q, i=.02, o=None: np.clip((tt - p) / i, 0, 1) * np.clip((q - tt) / (o or i), 0, 1)
B = {k: np.zeros((2, N)) for k in ("sfx", "coin", "bed", "vox")}; wet = np.zeros((2, N)); mem, LOG = {}, []
def raw(k):
    if k not in mem:
        f, a, n = src(k); x = read(f)[int(a * SR):int((a + n) * SR)]; q = hp(x, 150); m = int(.04 * SR); e = np.sqrt(np.convolve(q ** 2, np.ones(m) / m, "same")); y = x * .1 / (e.max() + 1e-9)
        v = np.sqrt(np.convolve(hp(y, 60) ** 2, np.ones(96) / 96, "same")); mem[k] = (y, int(np.argmax(v > .45 * v.max())))
    return mem[k]
def put(bus, y, t, p=0., room=.12):
    i = int(round(t * SR)); y = y[max(0, -i):]; i = max(0, i); n = min(len(y), N - i)
    if n <= 0: return
    g = (p + 1) * np.pi / 4; q = np.stack([y[:n] * np.cos(g), y[:n] * np.sin(g)]) * 1.414; B[bus][:, i:i + n] += q; wet[:, i:i + n] += q * room
def fx(k, t, db=0., p=0., r=1., n=None, fi=.003, fo=.04, low=None, hi=None, al=True, bus="sfx", room=.12, what=None):
    """r = speed (and pitch); n = seconds kept; al False: the recording STARTS at t"""
    x, on = raw(k)
    if r != 1: q = np.arange(int((len(x) - 2) / r)) * r; j = q.astype(int); x = x[j] * (1 - (q - j)) + x[j + 1] * (q - j); on = int(on / r)
    pre = min(on, int(.012 * SR)) if al else 0; x = x[on - pre:] if al else x
    if n: x = x[:int(n * SR)]
    x = x.copy(); a, b = min(len(x), int(fi * SR)), min(len(x), int(fo * SR)); x[:a] *= np.linspace(0, 1, a); x[len(x) - b:] *= np.linspace(1, 0, b)
    if low: x = lp(x, low, 2)
    if hi: x = hp(x, hi)
    put(bus, x * dB(db), t - pre / SR, p, room); LOG.append((round(t, 3), what or k, db))
def bed(k, p, q, db, fi=.3, fo=.3, low=None, hi=None, sk=0., pan=0., r=1.):
    x = raw(k)[0]; x = x / (np.sqrt(np.mean(hp(x, 150) ** 2)) + 1e-9) * .1; f = int(.35 * SR); x = x[int(sk * SR):] if len(x) - sk * SR > SR else x; n = int((q - p) * SR); y = x
    while len(y) < n: y = np.concatenate([y[:-f], y[-f:] * np.linspace(1, 0, f) ** .5 + x[:f] * np.linspace(0, 1, f) ** .5, x[f:]])
    if k == "insects": bed("insects2", p, q, db - 9, fi, fo, low, hi, sk, -pan, r)                                  # one far chorus under the single voices
    y = y[:n].copy(); a, b = int(fi * SR), int(fo * SR); y[:a] *= np.linspace(0, 1, a); y[-b:] *= np.linspace(1, 0, b)
    if low: y = lp(y, low, 2)
    if hi: y = hp(y, hi)
    put("bed", y * dB(db), p, pan, 0); LOG.append((round(p, 3), f"bed {k} to {q:.1f}", db))
# ================================================================ the film's own sounds
def drop(t, db=0., p=0.):                                         # THE SIGNATURE: a drop that is thick: a bright tick, a low plop under it, a tiny wet ring
    fx("drip", t, db, p, .84, what="THE DROP"); fx("plop", t + .004, db - 3, p, .72); fx("dropl", t - .006, db - 9, p, .8)
def coin(t, db=0., semi=0, p=0., on=False, spin=False, ring=1.):   # a silver coin into china: the hit on the bowl, the silver that sings, (on coins), (spins and lies down)
    r = 2 ** (semi / 12); fx("bowl", t, db - 2, p, .94 * r, bus="coin", room=.2, what="COIN"); fx("silver", t + .003, db, p, .90 * r, n=ring, fo=ring * .6, hi=500, bus="coin", room=.22)
    if on: fx("on1", t + .002, db - 7, p, r, bus="coin")
    fx("silver2", t + .13, db - 9, p, 1.03 * r, n=.4, fo=.2, hi=700, bus="coin", room=.2)
    if spin: fx("spin", t + .22, db - 6, p, 1.06 * r, n=.85, fo=.5, bus="coin", room=.2)
def throat(t, db=0., n=1, p=0.):                                  # coins far down in something wet: IT never says more than this
    for i in range(n): k = ("on2", "on4", "on3")[i % 3]; q = t + .085 * i; fx(k, q, db - 1 * i, p, .62 - .04 * i, low=3800, bus="coin", room=.05, what="throat"); fx(("wet2", "wet3")[i % 2], q - .01, db - 7, p, .8, low=2500, room=.03)
JK = ["j1", "w1", "j6", "w4", "j3", "j8", "w2", "j4", "w6", "j7", "w3", "j10", "j5", "w5", "j2", "j9"]; jn = [0]
def joint(t, db=0., p=0., r=.86, big=False):                      # one joint: a knuckle and dry wood, never the same pair twice in a row
    a, b = JK[jn[0] % 16], JK[(jn[0] + 5) % 16]; jn[0] += 1; fx(a, t, db, p, r, what="joint"); fx(b, t + .012, db - 6, p, r * .8, low=5000)
    if big: fx("breakb", t, db + 1, p, .74, what="BIG joint"); fx("neck", t + .02, db - 2, p, .7); fx("thump2", t, db - 4, p, .7)
tk = [0]
def tok(t, db=0., p=0., r=1., deep=.0):                           # the marble on boards
    g = ("glass1", "glass3", "glass2")[tk[0] % 3]; tk[0] += 1; fx(g, t, db - 5, p, .62 * r, hi=600, what="TOK"); fx("board", t, db, p, (1.5 - .35 * deep) * r); fx("board2", t + .002, db - 5, p, 1.15 * r)
def roll(p, q, db, v0=1.2, v1=.6, pan=(0, 0), low=4200, fade=.12):  # it rolls: a real bottle on a real floor, faster and higher at first; the grain slows down with it
    x = raw("broll")[0]; x = x / np.sqrt(np.mean(x[int(.5 * SR):] ** 2)) * .1; n = int((q - p) * SR); u = np.arange(n) / n; pos = np.cumsum(v0 + (v1 - v0) * u ** .7) * 1.25 + .45 * SR; m = len(x) - 2 - int(.45 * SR); k = (pos - .45 * SR) % (2 * m); pos = .45 * SR + np.where(k < m, k, 2 * m - k); i = pos.astype(int)
    y = x[i] * (1 - (pos - i)) + x[i + 1] * (pos - i); y = hp(lp(y, low, 2), 170) * np.minimum(1, u * n / SR / .05) * np.minimum(1, (1 - u) * n / SR / fade) * (1 - .55 * u) * dB(db); th = (pan[0] + (pan[1] - pan[0]) * u + 1) * np.pi / 4
    i0 = int(p * SR); m = min(n, N - i0); B["sfx"][:, i0:i0 + m] += (np.stack([y * np.cos(th), y * np.sin(th)]) * 1.414)[:, :m]; LOG.append((round(p, 3), f"marble rolls to {q:.2f}", db)); t, d = p + .09, .0
    ph = np.cumsum((v0 + (v1 - v0) * u ** .7)) / SR * 5.2                                                 # the seams between the boards
    for s in range(1, int(ph[-1]) + 1): t = p + float(np.argmax(ph >= s)) / SR; fx("glass3", t, db - 8 - 5 * (t - p) / (q - p), 0, .55, hi=500, what="seam"); fx("board", t, db - 9, 0, 1.9)
def cloth(t, n, db=0., p=0., k="cloth1", r=1.): fx(k, t, db, p, r, n=n, fi=min(.08, n / 4), fo=min(.2, n / 2.5), al=False, what="cloth")
def claws(ts, db=0., p=0., r=.8):
    for i, t in enumerate(ts): fx(f"claw{i % 4 + 1}", t, db, p, r); fx("board", t, db - 9, p, 2.)

# beds: insects outside, the sea far under the floor, wood that ticks. They stop when IT looks.
INS = dict(hi=2100); SEA = dict(low=1500)
bed("insects", 0, C["look3"], -19, .02, .03, **INS); bed("cricket", 0, C["look3"], -20, .02, .03, pan=.5); bed("wash", 0, C["hush"], -19, .02, .02, **SEA)
bed("insects", S["5"], S["6"], -22, .3, .1, sk=3, **INS); bed("wash", S["5"], S["6"], -19, .1, .1, sk=5, **SEA); bed("insects", S["6"], C["out0"], -23, .1, .5, sk=6, **INS)
for s, e, k in (("8", "9", 1), ("9", "10", 5)): bed("insects", S[s], S[e], -21, .06, .04, sk=k, **INS); bed("cricket", S[s], S[e], -22, .06, .04, sk=k, pan=-.4)
bed("insects", S["11"], C["it"], -20, .06, .05, sk=2, **INS); bed("wash", S["11"], S["12"], -20, .1, .1, sk=9, **SEA); bed("insects", S["13"], w("L12", 5), -21, .05, .1, sk=7, **INS)
bed("insects", S["17a"], C["quiet"], -23, .1, .006, sk=1, **INS); bed("insects", S["19"], C["headTurn"], -20, .1, .02, sk=4, **INS); bed("cricket", S["19"], C["headTurn"], -20, .1, .02, sk=6, pan=.4); bed("wash", S["19"], S["21"], -21, .2, .1, sk=2, **SEA)
bed("insects", S["28"], C["red29"], -24, .4, .03, sk=5, **INS); bed("wash", S["28"], S["31"], -20, .3, .1, sk=7, **SEA); bed("insects", S["31"], S["32a"], -22, .1, .1, sk=8, **INS); bed("cricket", S["31"], S["32a"], -22, .1, .1, sk=3, pan=.4)
bed("insects", S["34"], C["pull34"][0] + .1, -19, .02, .05, **INS); bed("cricket", S["34"], C["pull34"][0] + .1, -20, .02, .05, pan=.5); bed("wash", S["34"], END, -19, .02, .004, **SEA)
for s, e, k in (("7a", "8", 3), ("10", "11", 8), ("15", "17a", 1), ("32a", "34", 10)): bed("wash", S[s], S[e], -16, .06, .06, sk=k, low=2600)
bed("hens", S["7a"], S["8"], -25, .1, .06, sk=1, low=3000, pan=-.6); bed("hens", S["32a"], S["34"], -27, .2, .06, sk=3, low=2600, pan=-.6); bed("gulls", S["10"], S["11"], -26, .1, .05, low=3500, pan=.6)
bed("wind", S["12"], S["13"] + .15, -7, .1, .3); bed("whistle", S["12"] + .3, S["13"], -14, .4, .1, pan=.3)
bed("waves", S["25a"], S["25b"], -9, .05, .05); bed("gulls", S["25a"], S["25b"], -19, .05, .05, sk=1, pan=.5); bed("bubbles", S["25b"], C["lastBubble"], -10, .03, .01, low=1800, r=.8); bed("waves", S["25b"], C["lastBubble"], -10, .03, .01, low=380)
bed("rain", S["26"], S["28"], -5, .05, .05); bed("rainout", S["26"], S["27"], -16, .05, .05); bed("rainout", S["27"], S["28"], -9, .04, .05, sk=5)
for t, p in ((2.9, .6), (S["5"] + .1, -.6), (S["8"] + .7, .5), (S["11"] + 1.45, -.5), (S["19"] + .35, .6), (S["28"] + .1, -.5), (S["31"] + .5, .5), (S["34"] + 1.25, .6)): fx("tick1", t, -17, p, .8); fx("tick2", t + .19, -21, p, .7)

# 1-3 the drop, the jaw, one coin; the marble; IT has seen him
def jaw(t, n, db, p=0.): fx("bed4", t, db, p, .5, n=n, fo=.3, what="jaw sinks"); fx("leather3", t + .05, db - 3, p, .55, n=n, fi=.05, fo=.3, al=False); fx("wet4", t + n * .45, db - 2, p, .7); fx("wet2", t + n * .8, db - 3, p, .75); fx("slop", t + .06, db - 7, p, .6)
drop(.03, 4); jaw(.42, 1.0, -9); joint(.34, -12, -.4); joint(.80, -12, .4); fx("gasp", 1.42, -17, -.6, 1.25, low=5000)
t = S["2"]; throat(t + .08, -8, 2); throat(t + .42, -14, 1); fx("j7", w("L02", 1) + .02, -8, 0, .7, what="jaw drops"); fx("wet1", w("L02", 1) + .06, -9, 0, .7)
for i, (q, d) in enumerate(((w("L02", 2) + .02, -9), (w("L02", 3) + .02, -8), (z("L02") - .10, -7))): fx(f"needle{i + 1}", q, d, .05, .92, room=.2, what="coin on a needle")
coin(C["coin1"], 5, 0, spin=True)
k = C["toks3"]; stop3 = S["3"] + 1.5; cloth(S["3"], .12, -14, -.6, "cloth4")
for q, d in zip(k, (6, 5, 2, -1)): tok(q, d, -.4)
roll(k[3], stop3, -3, 1.35, .55, (-.3, .1)); tok(stop3, -7, .1); joint(k[1] + .03, -3, .1, big=False); fx("neck", k[1] + .02, -6, .1, .8); throat(k[1] + .16, -9, 2, .1)
throat(C["look3"] + .04, -2, 3); fx("j9", C["look3"], -8, 0, .8); fx("wet3", C["look3"] + .4, -10); fx("gasp", C["look3"] + .32, -13, -.6, 1.3)
# 4 nothing but her breath   5 she lets it
fx("sigh", z("L04") + .05, -15, 0, 1.1, n=.5, fo=.25, al=False, what="Mama's breath")
t = S["5"]; fx("bed1", t + .06, -10, -.3, .9); joint(t + .28, -8, .5); joint(t + .92, -8, .5); fx("slow", t + .15, -16, -.5, al=False); fx("lick", z("L05") + .12, -9, .5, .8); fx("wet1", z("L05") + .32, -12, .5, .7); throat(z("L05") + .43, -13, 1, .5)
# 6 the string, the lid, joint by joint
a, b, o = C["string"], C["stringOff"], C["out0"]
for i in range(3): q = a + (b - .1 - a) * (i + .5) / 3; fx(f"rope{i + 1}", q, -7 + i, .2, 1.1); cloth(q - .08, .25, -13, -.1, "cloth4")
fx("rope4", b - .08, -3, .2, 1.3, what="string whips off"); fx("cloth3", b + .02, -7, .3, 1.2); fx("clay3", b + .12, -7, 0, .8); fx("drag", b + .02, -13, 0, 1.2, n=.35, al=False); cloth(b + .3, .3, -10, .3, "cloth2"); fx("knuckle", o - .14, -10, 0, .8)
for i, (q, v) in enumerate(joints6(TM)): joint(q, -9 + 9 * v + 3 * i / 13, (-.3, .25, .1, -.15)[i % 4], .92 - .012 * i, big=v >= .85)
fx("squelch", o + .10, -5, 0, .7, what="wet ears"); fx("squelch2", o + .32, -6, 0, .75); fx("leather", o + .16, -8, 0, .8); cloth(o + .1, .4, -12, -.4, "cloth1")
for q in (o + .7, o + 1.18, o + 1.7, o + 2.4): fx("clay2", q, -12, 0, .7)
fx("slide", o + 1.9, -10, .1, .75, n=1., fo=.3, al=False, bus="coin", what="coins in its coat"); claws((o + 2.14, o + 2.22, o + 2.46, o + 2.53, o + 2.6), -2, .3); jaw(o + 2.35, .6, -5); throat(E1["6"] - .22, -3, 2)
# 7 morning
t = S["7a"]; cloth(t + .05, .4, -10, 0, "cloth1", 1.1); fx("boy", t + .22, -3, .2, 1.03); fx("woman", t + .5, -5, -.2, 1.1); fx("boy2", E1["7a"] - .52, -5, .2, n=.6, fo=.2); fx("step1", t + .12, -12, 0, 1.2); fx("bed3", t + .45, -13)
fx("spin", C["dot7"] + .03, -4, .4, 1.06, n=.55, fo=.3, bus="coin", what="the coin comes to rest"); fx("dropl", C["dot7"] + .12, -15, -.2, .8); cloth(C["dot7"], .3, -15, 0, "cloth5")
# 8, 9 it counts
for q, d in ((C["f1"], 1), (C["f2"], 2)): joint(q, d, -.1, .95); fx("claw1", q + .03, d - 6, -.1, .7); fx("leather2", q - .05, d - 11, -.1, .7, al=False); throat(q + .24, -9, 1, -.3)
fx("slow2", S["8"] + .1, -22, .5, al=False); fx("exhale", C["f1"] + .02, -25, .3, 1.2, n=.5, al=False, what="the flame ducks")
for i, q in enumerate(C["three"]): joint(q, -2, -.4, 1 - .05 * i)
fx("wet2", C["coins9"][0] - .5, -9, 0, .7); fx("slow", w("L08", 3) - .5, -20, .6, al=False)
for i, q in enumerate(C["coins9"]): fx(f"needle{i + 2}", q - .22, -13, 0, .9); coin(q, 1 + i, (2, 1, 0)[i], .1 * (i - 1), on=i > 0, ring=.8)
# 10 rice
t = S["10"]; fx("clay3", t + .06, -7, -.3, 1.1, what="rice bowl"); fx("chew", t + .35, -10, -.3); fx("chew2", t + .85, -12, -.3); fx("chew3", t + 1.25, -10, -.3, 1.1); fx("clay2", t + .75, -12, -.3, 1.2); fx("clay2", t + 1.62, -10, -.3, 1.15); fx("woman2", t + 1.45, -5, .3, 1.12); fx("chew", t + 1.9, -11, -.3, 1.1); fx("boy", t + 1.75, -13, -.3, 1.05, n=.5, fo=.2, low=1500, what="he laughs, mouth full")
# 11 the foot goes home; the hand goes in after it
t = S["11"]; cloth(t, .5, -4, .3, "cloth1", 1.2); fx("bed1", t + .3, -11, .4); fx("calm", z("L10") - 1.45, -15, .6, 1.15, what="she breathes out")
q = C["it"]
for i, u in enumerate((.083, .25, .417)): fx("pat2", q + u, -4, .2 + .1 * i, 1.1, what="fingertips walk"); joint(q + u - .02, -9, .2 + .1 * i, 1.05)
fx("j6", q - .08, -5, .1, .75); cloth(q + .46, C["pull"] - q - .44, -6, .4, "cloth6", .9); fx("leather2", C["pull"] - .12, -7, .4, .7)
fx("cloth1", C["pull"], 0, .3, .72, n=1.05, fi=.1, fo=.3, al=False, what="slowly out again"); fx("cloth4", C["pull"] + .25, -8, .3, .7, n=.7, fo=.3, al=False); fx("bed2", C["pull"] + .3, -7, .4, .75); fx("inhale", C["pull"] + .2, -14, .6, 1.15, n=.8, fo=.2, al=False, what="Mama's breath stops")
for i in range(4): joint(C["four"] + .1 * i, -1 + .6 * i, -.4, 1 - .04 * i)
throat(C["four"] + .5, -7, 2); fx("dropl", E1["11"] - .34, -10, -.1, .8); fx("plop", E1["11"] - .33, -13, -.1, .8)
# 12 her hands are cold
t = S["12"]; cloth(t + .1, .35, -9, 0, "rub", .9); cloth(t + .42, .3, -10, 0, "cloth5", .9); fx("exhale", t + .3, -16, -.2, 1.3, n=.4, al=False, what="he blows on them"); fx("beam2", t + .1, -17, .5, .8); fx("tick2", w("L11", 5) - .2, -14, .4, .8)
q = C["crackEyes"]; fx("needle1", q + .06, -12, .1, .85, low=5000, room=.3, what="two lights in the crack"); throat(z("L11") + .16, -9, 2, .1)
# 13 the shadow
t = S["13"]
for i, u in enumerate((.08, .2, .34, .5, .66, .82, .95)): joint(t + .05 + 2.15 * u, -10 + 1.1 * i, (-.4, .4)[i % 2] * .8, .85 - .02 * i, big=i == 6)
for i, (k, u) in enumerate((("slide", .25), ("slide3", 1.0), ("slide2", 1.65))): fx(k, t + u, -11 + 3.5 * i, (.3, 0, -.2)[i], .8 - .06 * i, fi=.15, fo=.3, al=False, bus="coin", what="coins slide like scales")
fx("clay2", t + .3, -9, .6, .8); claws((t + .42, t + .5), -10, .6); fx("beam", t + 2.0, -4, 0, .7, n=.9, fo=.1, what="the ears bend at the roof"); fx("panic", t + .5, -20, -.4, 1.2, n=2., al=False)
# 14 nothing but five coins, each lower
t = S["14"]; g = (C["fifth"] - .28 - t - .12) / 3
for i in range(4): coin(t + .12 + g * i, -7 + 1.0 * i, 4 - 2 * i, -.1 + .05 * i, on=True, ring=.42)
fx("dropl", C["fifth"], -9, 0, .8, what="the fifth dot"); fx("plop", C["fifth"] + .004, -12, 0, .8); coin(C["coin5"], 6, -4, .2, on=True, ring=1.)
# 15 the sun
h = C["sunHit"]; fx("cock", S["15"] + .12, -1, .4, what="rooster"); fx("hiss", h, 1, 0, .85); joint(h, 2, 0, .8, big=True); fx("slide2", h + .02, -3, 0, .9, n=.7, bus="coin")
for i, q in enumerate(joints15(TM)): joint(q, 0 + .2 * i, (-.3, .3)[i % 2], .9 + .02 * i, big=i in (4, 8))
fx("slide", C["foldIn"][0] + .3, -3, 0, .85, bus="coin", what="the coat folds"); fx("leather3", C["foldIn"][0] + .5, -4, 0, .8, n=.6); fx("squelch", C["foldIn"][1] - .12, -2, 0, .8); fx("clay", C["foldIn"][1] - .02, -4, 0, .8)
for i in range(3): fx(f"step{i % 2 + 1}", C["lidOn"] - .46 + .14 * i, -8, -.5 + .2 * i, 1.4)
fx("clay", C["lidOn"], 4, 0, .7, what="LID"); fx("fall", C["lidOn"] + .01, 1, 0, 1.1); fx("cloth2", C["lidOn"] + .02, -3); fx("knuckle", C["lidOn"] + .02, -2, 0, .8)
for i, u in enumerate((.09, .26, .44)): fx("clay2", C["lidOn"] + u, -5 - 4 * i, 0, .75)
fx("scared", C["lidOn"] + .12, -9, -.1, 1.25, n=.55, fo=.1, what="Adi pants")
# 16 string, stone
a, b = C["wind"]
for i in range(3): q = a + (b - .38 - a) * (i + .4) / 3; fx(f"rope{i + 1}", q, -5, (-.2, .2)[i % 2], 1.05 + .05 * i, what="string round the lid"); fx("cloth5", q + .05, -13, 0, 1.2, n=.2)
fx("leather", b - .36, -4, 0, 1.3, what="pulled tight with his teeth"); fx("rope4", b - .22, -4, 0, .9); fx("clay3", b - .12, -9, 0, .8); fx("stone", b + .22, -10, -.2, 1., n=.35, fo=.1); fx("exhale", b + .3, -13, -.2, 1.3, n=.4, al=False)
q = C["stoneOn"]; fx("stone2", q, 0, 0, .75, n=.22, fo=.1); fx("clay", q, 4, 0, .6, what="STONE DOWN"); fx("thump", q, 4, 0, .7); fx("fall2", q, 0); fx("calm", q + .3, -14, -.2, 1.2)
# 17 it shakes: harder ... nothing
a, b = C["shake"]; q = C["quiet"]
for i, (u, d) in enumerate(((a + .02, -3), (a + .5, 1), (a + .72, 3), (b - .15, 5))): fx("clay", u, d, 0, .75 - .03 * i, what="the jar jumps"); fx("thump", u, d - 1, 0, .8); fx("stone2", u + .03, d - 7, 0, .8, n=.15); fx("jarcoins", u + .02, d - 6, 0, .7, bus="coin")
fx("rock", a + .04, -9, 0, 1.05, n=.3, fo=.05); fx("rock", a + .5, -3, 0, 1.3, n=q - a - .5, fo=.004, what="rattles harder"); fx("wallet", a + .5, -3, 0, .8, n=q - a - .5, fo=.004, al=False, bus="coin"); joint(a + .3, -9); joint(a + .86, -5)
fx("exhale", C["breatheOut"], -7, 0, 1.15, n=.75, fo=.35, al=False, room=.03, what="he breathes out")
# 18 one click
q = C["click18"]; fx("j6", q, 0, .55, .85, n=.09, fo=.03, room=.02, what="ONE CLICK"); fx("on4", q + .004, -5, .55, .62, n=.06, fo=.03, low=4000, bus="coin", room=.02)
# 19 like a mother
a, b = C["footDown"]; fx("bed2", S["19"] + .05, -9, .2, .8); joint(S["19"] + .16, -8, .3); fx("pat3", a + .95, -9, .2, .8); cloth(a + 1.0, b - a - .95, -6, .1, "cloth6"); fx("cloth4", b - .3, -10, .1, .8, n=.35); fx("pat2", C["pat"], 0, .1, .9, what="pat"); fx("cloth3", C["pat"] + .02, -8, .1); throat(C["pat"] + .17, -10, 1, .1)
q = C["headTurn"]; joint(q, 4, .1, .82); fx("neck", q + .01, 3, .1, .75, what="THE HEAD TURNS"); fx("slide", q + .05, -9, .1, .7, n=.35, fo=.2, al=False, bus="coin"); throat(w("L16", 7) + .35, -3, 3, .1)
for i, u in enumerate((.12, .3, .52, .76, .98)): joint(C["step19"] + .84 * u, -4 + i, .4, .85)
fx("bed2", C["step19"] + .5, -3, .3, .65); claws((C["step19"] + .62, C["step19"] + .69), -5, .5)
# 20 his breath
t = S["20"]; fx("scared", t + .05, -7, -.3, 1.12, n=L["L17"]["at"] - t - .12, fo=.1, al=False, room=.02, what="Adi's breath"); cloth(C["reach"], .4, -9, -.4, "cloth1"); fx("bed1", C["reach"] + .2, -11, -.4); fx("scared", z("L17") + .08, -7, -.3, 1.2, n=S["21"] - z("L17") - .06, fo=.1, room=.02); throat(z("L17") + .42, -9, 2, .4)
# 21 under the blanket
a, b = C["lift21"]; fx("scared", S["21"] + .02, -9, 0, 1.25, n=1.1, fo=.3, al=False, room=0, low=5000); claws((a - .02, a + .06), -7, .2); fx("cloth6", a, -1, .1, .75, n=b - a + .1, fi=.1, fo=.3, al=False, what="the blanket lifts"); fx("cloth1", a + .35, -5, .2, .8, n=.7, fo=.3, al=False)
for i, u in enumerate((-.3, -.05, .14, .36)): joint(C["face21"] + u, -5 + i, (-.3, .3)[i % 2], .8)
throat(C["face21"] + .5, -5, 2); fx("inhale", C["face21"] + .02, -11, 0, 1.3, n=.5, fo=.1, al=False, room=0, what="he holds his breath")
for i, q in enumerate(C["taps"]):
    u = i / 13; p = .35 - .7 * u; gap = (C["taps"] + [C["jaw22"]])[i + 1] - q; fx(("pat1", "pat3")[i % 2], q, -1 + 3 * u, p, .85, n=.1, room=.02, what="tap"); fx(f"nail{i % 3 + 1}", q, -5 + 3 * u, p, .7, room=.02); fx("board", q, -9 + 3 * u, p, 1.8, room=0); joint(q + min(.12, gap * .5), -5 + 4 * u, p, .95 + .1 * u)
# 22 the jaw; the bag; TOK
q = C["jaw22"]; jaw(q + .02, .8, 1); joint(q + .3, 0, 0, .7, big=True); throat(q + .55, 0, 3); fx("wet4", q + .7, 0, 0, .6); fx("leather3", q + .1, -3, 0, .6, n=.7, fo=.1); fx("inhale", S["22b"], -9, 0, 1.4, n=.3, fo=.05, al=False, room=0)
q = C["fist"]
for i, u in enumerate((0, .05, .11)): fx(f"glass{i + 1}", q + u, -6, 0, .8, what="marbles in the bag")
fx("cloth4", q - .02, -8, 0, 1.1, n=.2, room=0); fx("rip", C["tear"] - .17, 1, 0, 1.15, n=.165, fo=.004, room=0, what="the string tears"); fx("rope3", C["tear"] - .05, 0, 0, 1.2, n=.05, fo=.004, room=0)
q = C["tok22"]; sn = C["snap23"]; ts = (q, q + .27, q + .43, q + .51)
for t, d in zip(ts, (7, 4, 1, -2)): tok(t, d, 0, 1., .5)
roll(ts[3], S["23"] + .70, -2, 1.4, .5, (-.5, 0)); joint(sn + .02, 2, 0, .85); fx("neck", sn + .03, 0, 0, .8); throat(sn + .2, -5, 2)
# 23 it wants to play
for i, u in enumerate((.42, .62, .9, 1.15)): joint(sn + u, -9, (-.4, .4)[i % 2], .8); claws((sn + u + .06,), -5, (-.4, .4)[i % 2])
fx("slide", sn + .55, -11, 0, .7, n=.8, fi=.1, fo=.3, al=False, bus="coin", what="its belly on the boards"); fx("glass2", sn + 1.64, -8, 0, .6, what="claw touches glass"); fx("glass1", sn + 1.98, -10, 0, .6); throat(w("L18", 4) + .32, -8, 2)
p0, p1 = C["push23"]; fx("claw2", p0 + .08, -5, 0, .8); fx("glass1", p0 + .11, -4, 0, .62, what="push"); roll(p0 + .12, p1 + .30, -1, .8, .28, (-.05, .15), 3600, .3); fx("claw3", p1 - .42, -9, 0, .8); fx("glass2", p1 + .02, -8, .1, .62); throat(z("L18") + .18, -6, 3)
# 24 for his life
fx("scared", S["24a"], -8, -.5, 1.3, n=1.9, fo=.1, al=False, what="Adi's breath"); sp = ("plip1", "plip2", "plip3")
for i, q in enumerate(C["flicks"]):
    fx("nail1", q - .01, 0, -.4, .9, what="flick"); fx("glass1", q, 0, -.4, .75); tok(q + .12, 0, -.2); tok(q + .24, 2, .1); fx("claw1", q + .2, -3, .2, .8); tok(q + .33, -3, .1, .85); fx(sp[i], q + .72, -3, .1, .7, room=.5, what="far below: water"); fx("plop", q + .725, -5, .1, .6, room=.5); fx("glass3", q - .2, -9, -.5, .9)
fx("bed3", S["24a"] + .1, -10, -.4); joint(C["flicks"][0] + .3, -5, .5); joint(C["flicks"][1] + .3, -4, .5)
a, b = C["lastRoll"]; e = a + (b - a) * .74; roll(a, e, 0, 1.0, .16, (-.6, .15), 3400, .2)
for i, q in enumerate((e + .1, e + .34, b - .04)): fx("glass3", q, -4 - i, .2, .6, what="it rocks on the edge"); fx("board", q, -4 - i, .2, 1.8)
h = C["sun24"]; fx("hiss", h, 1, .3, .85); joint(h, 2, .4, .8, big=True); fx("slide2", h, -3, .3, .9, n=.5, bus="coin"); fx("cock2", C["rooster2"], 1, .3, what="rooster")
for i, q in enumerate(joints24(TM)): joint(q, -2 + .2 * i, (-.3, .3)[i % 2], .9 + .02 * i, big=i == 8)
q = C["fold24"][1]; fx("slide", q - .75, -4, 0, .85, bus="coin"); fx("squelch", q - .1, -3, 0, .8); fx("clay", q, 0, .3, .75); fx("clay2", q + .16, -7, .3, .75); fx("exhale", z("L19") + .16, -8, -.4, 1.15, n=.8, fo=.3, al=False, what="let go"); fx("glass3", q + .42, -13, .5, .6)
# 25 the sea
t = S["25a"]; fx("clay2", t + .02, -5, .4, .8); fx("drag", t + .04, -8, .4, 1., n=.22, al=False); fx("splash", C["splash"], 5, .5, .85, room=0, what="SPLASH"); fx("splashb", C["splash"] + .03, 0, .5, .9, n=1.4, fo=.6, room=0); fx("bed2", t + .15, -9, -.2, room=0)
cloth(C["hug"] - .25, .35, -7, 0, "cloth1"); fx("boy", C["hug"] + .08, -1, -.2, room=0); fx("woman", C["hug"] + .32, -3, .2, 1.1, room=0); fx("woman2", C["hug"] + .75, -6, .2, 1.1, n=.4, fo=.15, room=0)
fx("splashb", S["25b"], -4, 0, .5, n=.9, fo=.5, low=700, room=0, what="under water"); fx("blub", C["lastBubble"] + .02, 5, .1, .8, room=.25, what="ONE BLUB"); fx("plop", C["lastBubble"] + .024, -4, .1, .5, low=900, room=.2)
# 26, 27 rain, one bowl
q = C["push26"]; fx("drag", q, -3, .1, 1.1, n=.75, fo=.2, al=False, what="the bowl slides over"); fx("stone", q + .02, -14, .1, 1.3, n=.7, fo=.2, al=False, low=3000); fx("clay3", q + .74, -6, -.2, 1.1); fx("bed3", S["26"] + .1, -13, .4); fx("gulp", z("L21") + .3, -8, -.3, 1.1, what="he swallows"); fx("drip2", S["26"] + .6, -11, .6); fx("drip3", S["27"] - .3, -11, .6)
a, b = C["scrape"]; fx("potscrape", a, 0, .3, .62, n=(b - a) * .55, fi=.03, fo=.1, al=False, room=.05, what="scrapes the pot"); fx("potscrape", a + (b - a) * .55, 1, .3, .7, n=(b - a) * .5, fi=.03, fo=.1, al=False, room=.05); fx("pot", a + .02, -9, .3, 1.5, n=.3, fo=.2); fx("lick", b + .42, -6, .3, 1.1); fx("cough", C["cough27"], 3, .3, 1.02, low=6500, room=.05, what="Mama coughs"); fx("sniff", E1["27"] - .32, -9, -.5, 1.15, n=.3); fx("drip3", S["27"] + .35, -10, -.6)
# 28 it is back
for i, u in enumerate((.35, 1.3, 2.1, 3.3)): fx(("drip2", "drip3")[i % 2], S["28"] + u, -13, (-.6, .6)[i % 2], 1.1 + .1 * i, what="the roof drips")
a, b = C["roll28"]; q = S["28"] + .10
for u, d in ((0, -2), (.30, -4), (.43, -6)): tok(q + u, d, .7)
roll(a - .33, C["stop28"], -1, .85, .32, (.8, 0), 3600, .05); fx("squelch2", a + .6, -13, .4, .8, what="seaweed"); fx("lick", a + 1.5, -14, .2, .7); tok(C["stop28"], 0, 0, .9); drop(C["drip28"], 2)
# 29 beside his pillow
fx("inhale", C["red29"] + .05, -12, -.4, 1.3, n=.5, fo=.15, al=False, room=0, what="Adi stops breathing"); fx("needle3", C["glint29"], -13, .3, .8, room=.1, what="a glint"); fx("wet3", C["moon29"] + .1, -8, .3, .7, room=0); fx("needle1", C["moon29"] + .2, -8, .3, .85, room=.05)
q = C["one29"]; joint(q, 5, .35, .95); fx("claw1", q + .02, 0, .35, .7, room=0); fx("on4", q + .015, -4, .35, .6, low=3500, bus="coin", room=0)
# 30 one drop. for Mama
a, b = C["out30"]; cloth(a, b - a, -5, -.4, "cloth1", 1.1); fx("bed1", a + .3, -13, -.4); cloth(C["back30"], .25, -1, -.4, "cloth2", 1.2); fx("bed4", C["back30"] + .1, -9, -.4, .9); fx("cough2", C["cough30"], -2, .5, 1., n=.75, fo=.2, low=3500, what="she coughs in her sleep"); a, b = C["out30b"]; cloth(a, b - a, -9, -.4, "cloth1", .75); fx("inhale", a - .2, -15, -.5, 1.3, n=.25, fo=.1, al=False)
q = C["take30"]; fx("leather", q, -6, .1, .65, what="the hand closes"); fx("pat3", q + .05, -5, .1, .7); joint(q + .1, -9, .2, .9); joint(q + .24, -10, .2, .8); throat(q + .5, -6, 2, .3); drop(S["31"] - .16, -5, -.1)
# 31 to 33 the bowls
q = C["slip"]; cloth(S["31"] + .28, .3, -9, -.2, "cloth4"); coin(q + .02, -4, 1, .1, ring=.5); cloth(q + .4, .25, -11, 0, "cloth5"); cloth(C["smooth"], .3, -7, 0, "cloth5", .9); cloth(C["smooth"] + .42, .28, -9, 0, "cloth4", .9)
t = S["32a"]; fx("bed3", t + .08, -9, -.3); fx("clay3", t + .2, -9, .3, 1.1); fx("woman", t + .1, -10, .3, 1.1); fx("boy", t + .15, -11, -.3, 1.1, n=.4, fo=.15); fx("bowls", t + .5, -15, .1, .9)
for q, s, p in ((C["hers32"] + .1, 0, .3), (C["his32"], 1, -.3)): cloth(q - .2, .35, -7, p, "cloth2"); coin(q, 5, s, p, ring=1.1); cloth(q + .3, .4, -12, p, "cloth1", 1.2)
t = C["his32"] + 1.; fx("calm", t, -19, -.3, 1.3, al=False); fx("clay2", S["33"] + .3, -12, .3, 1.1); fx("clay2", C["away33"] + .1, -13, -.3, 1.2); cloth(C["away33"], .3, -13, .3, "cloth5"); fx("gulp", z("L27") + .1, -14, .3, 1.2)
# 34 frame 0 again: the same drop
drop(S["34"] + .03, 4); a, b = C["pull34"]; fx("wet2", S["34"] + 1.1, -11, 0, .7); joint(S["34"] + .34, -12, -.4)
for i, u in enumerate((.02, .2, .36, .52, .66, .8, .93)): joint(a + (b - a) * u, -8 + 1.4 * i, (-.5, .5)[i % 2], .85 - .02 * i, big=i in (4, 6))
fx("beam", a + .2, -4, -.4, .7); fx("beam2", a + .9, -3, .4, .65, what="the roof bends"); fx("slide3", a + .3, -7, 0, .75, bus="coin"); fx("slide2", a + 1.0, -5, 0, .7, bus="coin", what="coins in its coat"); fx("bed2", a + .5, -7, .6, .8); throat(b + .02, -1, 2); drop(b + .12, -3, .3)
q = C["each"]; fx("inhale", q + .04, -13, -.6, 1.35, n=.32, fo=.08, al=False, room=0, what="both hold their breath"); fx("inhale", q + .1, -14, .6, 1.12, n=.34, fo=.08, al=False, room=0); jaw(C["jaw34"] + .02, .5, 0); joint(C["jaw34"] + .03, 1, 0, .75); throat(C["jaw34"] + .34, 1, 3)
coin(END - .47, 3, 0, -.1, ring=1.2); coin(END - .22, 5, -1, .1, ring=1.2)

# ================================================================ score, voices, room
st = render(TM); G = dict(lute=1.15, reb=1.35, str=.95, perc=.9, gong=1.1); music = sum(G[k] * v for k, v in st.items())
rr = np.random.RandomState(3); n = int(.4 * SR); ir = rr.randn(2, n) * np.exp(-np.arange(n) / SR * 15); ir = np.stack([bp(q, 250, 5000) for q in ir]); ir /= np.sqrt((ir ** 2).sum(1))[:, None]
B["sfx"] += np.stack([fftconvolve(wet[c], ir[c])[:N] for c in (0, 1)])
B["sfx"] *= dB(2); B["coin"] *= dB(1)                                          # a little too near
rms = lambda x: float(np.sqrt(np.mean(x[np.abs(x) > .01] ** 2))) if np.any(np.abs(x) > .01) else 1.
sp = np.zeros(N); CH = {}                                          # CH = the pieces of a line between its pauses: only those are ducked
for k, q in L.items():
    W = q["words"]; br = [j for j in range(1, len(W)) if W[j][1] - W[j - 1][2] > .25]; CH[k] = [(W[a][1], (W[b - 1][2] + .04) if b < len(W) else q["voEnd"]) for a, b in zip([0] + br, br + [len(W)])]
for k, q in L.items():
    x = hp(read(f"{VO}/{k}.wav"), 75); a = int(.01 * SR); x[:a] *= np.linspace(0, 1, a); x *= .185 / rms(x)
    if k in ("L10", "L20"): s = bp(x, 5000, 10000); e = np.sqrt(np.convolve(s ** 2, np.ones(480) / 480, "same")); th = .35 * np.sqrt(np.convolve(x ** 2, np.ones(4800) / 4800, "same")) + .012; x = x - s * (1 - np.minimum(1, th / (e + 1e-9)) ** .6)      # de-esser: only what sticks out over 5 kHz
    i = int(q["at"] * SR); m = min(len(x), N - i); B["vox"][:, i:i + m] += x[:m]
    if k == "L28": n2 = int(.7 * SR); r2 = rr.randn(2, n2) * np.exp(-np.arange(n2) / SR * 8); r2 = np.stack([bp(y, 300, 4500) for y in r2]); r2 /= np.sqrt((r2 ** 2).sum(1))[:, None]; m2 = min(m + n2 - 1, N - i); B["vox"][:, i:i + m2] += .16 * np.stack([fftconvolve(x[:m], y) for y in r2])[:, :m2]
    for a0, b0 in CH[k]: sp = np.maximum(sp, seg(a0 - .06, b0 + .06, .06, .12))
# the score stops dead (score.cuts), the beds and the room with it
gate = np.ones(N)
for name, p, q in cuts(TM): gate *= 1 - seg(p, q, .012, .012)
RIDE = {"1": 1, "5": 2, "6": -1, "7a": -7, "7b": -3, "10": -3, "13": 1.5, "15": 1.5, "19": 3, "21": 1, "25a": -4, "25b": -3, "26": -3, "27": -4, "29": 3, "30": 1, "33": -4, "34": 2}      # dB: the happy tune never louder than the fear
ride = np.zeros(N)
for k, d in RIDE.items(): ride += d * seg(S[k], E1[k], .02)
music *= gate * dB(ride); fg = np.ones(N)
for p, q in ((C["hush"], z("L04") + .02), (C["coin5"] + .13, S["15"]), (C["quiet"], C["breatheOut"] - .02), (C["tear"], C["tok22"] - .03), (C["lastBubble"] - .02, C["lastBubble"])): fg *= 1 - seg(p, q, .035, .01)
for k in ("sfx", "coin", "bed"): B[k] *= fg
# under a voice: the score gives up the middle, then every line is measured and what still covers it goes down
lev = lambda x, p, q: 20 * np.log10(np.sqrt(np.mean(x[..., int(p * SR):int(q * SR)] ** 2)) + 1e-9); M = lambda x: np.stack([bp(c, 300, 4000) for c in x])
MID = butter(2, [260, 4600], 'band', fs=SR, output='sos'); mid = sosfiltfilt(MID, music); low = music - mid; mid *= 1 - .72 * sp; low *= 1 - .35 * sp      # its middle gives way, its floor stays; B["bed"] *= 1 - .5 * sp; B["sfx"] *= 1 - .3 * sp; B["coin"] *= 1 - .15 * sp
mv = M(B["vox"]); WANT = 9.5; duck = {}
for k, p, e in [(k, a, b) for k, c in CH.items() for a, b in c]:
    g = [0., 0.]
    for _ in range(40):
        r = dB(g[0]) * mid[:, int(p * SR):int(e * SR)] + dB(g[1]) * (B["sfx"] + B["coin"] + B["bed"])[:, int(p * SR):int(e * SR)]; r = M(r)
        if 20 * np.log10(np.sqrt(np.mean(mv[:, int(p * SR):int(e * SR)] ** 2)) / (np.sqrt(np.mean(r ** 2)) + 1e-9)) >= WANT: break
        if g[0] > -12: g[0] -= 1
        if g[0] <= -4 or lev(M(mid[:, int(p * SR):int(e * SR)]), 0, 99) < lev(M((B["sfx"] + B["coin"] + B["bed"])[:, int(p * SR):int(e * SR)]), 0, 99): g[1] -= .75
    duck[k] = [min(x, y) for x, y in zip(duck.get(k, g), g)]; s = seg(p - .08, e + .08, .08, .1); mid *= 1 + (dB(g[0]) - 1) * s; low *= 1 + (dB(g[0] * .4) - 1) * s
    for b in ("sfx", "coin", "bed"): B[b] *= 1 + (dB(g[1]) - 1) * s
music = low + mid
# and word by word: where a crack or a coin still sits on a spoken syllable it gives way, at most 8 dB
sc = np.zeros(N); mr = M(music + B["sfx"] + B["coin"] + B["bed"])
for q in L.values():
    W = [(a, lev(mv, a, a + .1), lev(mr, a, a + .1)) for a in np.arange(q["at"], q["voEnd"] - .1, .05)]; top = max(x[1] for x in W)
    for a, v, r in W:
        if v > top - 14 and v - r < 7: sc = np.maximum(sc, min(8., 7 - v + r) * seg(a - .03, a + .13, .03, .05))
for x in (music, B["sfx"], B["coin"], B["bed"]): x *= dB(-sc)
rest = music + B["sfx"] + B["coin"] + B["bed"]; mix = rest + B["vox"]; f = int(.003 * SR); i = int(END * SR)
for x in (mix, music, rest): x[:, i:] = 0; x[:, i - f:i] *= np.linspace(1, 0, f)
# ================================================================ master: -14 LUFS, true peak under -1 dB
os.makedirs(os.path.dirname(OUT), exist_ok=True)
def loud(p): t = subprocess.run(["ffmpeg", "-hide_banner", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr.rsplit("Summary:", 1)[1]; return float(t.split("I:")[1].split("LUFS")[0]), float(t.split("Peak:")[1].split("dBFS")[0])
def master(x, out, want=-14.0):
    r = out + ".f32"; (x / np.abs(x).max() * .9).T.astype(np.float32).tofile(r); g = 0.
    for _ in range(5):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", r, "-af", f"volume={g:.2f}dB,aresample=192000,alimiter=limit=0.80:attack=2:release=60:level=false,aresample={SR}", "-c:a", "pcm_s16le", "-t", f"{DUR}", out], check=True); I, P = loud(out)
        if abs(I - want) < .15: break
        g += (want - I) * 1.05
    os.remove(r); return I, P
I, P = master(mix, OUT); master(music, os.path.join(os.path.dirname(OUT), "score-only.wav"), -16.)
# ================================================================ the tables
fin = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", OUT, "-f", "f32le", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).T.astype(float); mr = M(rest)
def worst(k):                                                     # the weakest 150 ms in which he speaks
    p = [(lev(mv, a, a + .15), lev(mr, a, a + .15), a) for a0, b0 in CH[k] for a in np.arange(a0, b0 - .1, .05)]; top = max(x[0] for x in p); return min((a - b, t) for a, b, t in p if a > top - 12)
marg = {k: (min(lev(mv, a, b) - lev(mr, a, b) for a, b in CH[k]), *worst(k)) for k in L}
sil = [("4 hush", C["hush"], L["L04"]["at"]), ("14 after the fifth coin", C["coin5"] + .13, S["15"]), ("17 quiet", C["quiet"], C["breatheOut"]), ("18 after the click", C["click18"] + .03, S["19"]), ("22 tear", C["tear"], C["tok22"] - .02)]
def fell(p, q): a = max(lev(fin, p - .12 + d, p - .08 + d) for d in np.arange(0, .1, .02)); return a, lev(fin, p + .08, min(q, p + .16)), lev(fin, p + .08, q)
S5 = [(n, p, q, *fell(p, q)) for n, p, q in sil]; LOG += [(t, f"score: {k} {n}".strip(), "") for t, k, n in render.log]; LOG.sort(key=lambda x: x[0]); sfxn = [x for x in LOG if not str(x[1]).startswith("score")]
json.dump(LOG, open(OUT.rsplit(".", 1)[0] + "-cues.json", "w"))
o = [f"# Measured (written by toyol-mix.py, do not edit)\n\nLoudness {I:.1f} LUFS, true peak {P:.1f} dBTP, {fin.shape[1] / SR:.2f} s. {len(sfxn)} effect layers at {len({round(x[0], 1) for x in sfxn})} moments, {len(render.log)} notes.\n", "## Silences (dB RMS)\n| where | from | to | before | after 80 ms | fall | whole gap |\n|---|---|---|---|---|---|---|"] + [f"| {n} | {p:.2f} | {q:.2f} | {a:.0f} | {b:.0f} | {a - b:.0f} | {c:.0f} |" for n, p, q, a, b, c in S5]
o += ["\n## Voice over everything else, 300 to 4000 Hz (dB)\n| line | its weakest phrase | weakest 150 ms | at | score / effects taken down |\n|---|---|---|---|---|"] + [f"| {k} | {a:.1f} | {b:.1f} | {t:.2f} | {duck[k][0]:.0f} / {duck[k][1]:.1f} |" for k, (a, b, t) in marg.items()]
names = dict(voice=B["vox"], score=music, coins=B["coin"], effects=B["sfx"], beds=B["bed"], mix=fin); o += ["\n## RMS per shot (dB)\n| shot | from | " + " | ".join(names) + " |\n|" + "---|" * 8] + [f"| {s['shot']} | {s['t0']:.2f} | " + " | ".join(f"{max(-99, lev(x, s['t0'], min(s['t1'], END))):.0f}" for x in names.values()) + " |" for s in TM["shots"]]
o += ["\n## Cues (time, sound, dB)\n"] + ["; ".join(f"{t:.2f} {n} {d}" for t, n, d in sfxn if s["t0"] <= t < s["t1"]) .join((f"**{s['shot']}** ", "\n")) for s in TM["shots"]]
key = sorted({(t, n) for t, n, d in sfxn if any(c.isupper() for c in str(n)[:4]) and str(n)[:3].isupper()}); fxs = B["sfx"] + B["coin"]; oth = music + B["bed"]
o += ["## The sounds that tell the story: dB over score and beds in their first 80 ms, over 200 Hz\n", "; ".join(f"{t:.2f} {n} {lev(np.stack([hp(c, 200) for c in fxs[:, int(max(0, t - .3) * SR):int((t + .08) * SR)]])[:, -int(.08 * SR):], 0, 9) - lev(np.stack([hp(c, 200) for c in oth[:, int(max(0, t - .3) * SR):int((t + .08) * SR)]])[:, -int(.08 * SR):], 0, 9):+.0f}" for t, n in key)]
open(f"{D}/sound/MEASURED.md", "w").write("\n".join(o) + "\n"); print("\n".join(o[:1] + [x for x in o if x.startswith("|")] + o[-1:]))
if os.environ.get("STEMS"): np.savez(os.environ["STEMS"], music=music.astype(np.float32), sfx=B["sfx"].astype(np.float32), coin=B["coin"].astype(np.float32), bed=B["bed"].astype(np.float32), vox=B["vox"].astype(np.float32), fin=fin.astype(np.float32), mix=mix.astype(np.float32))
