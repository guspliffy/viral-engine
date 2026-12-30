#!/usr/bin/env python3
# The Pied Piper of Hamelin: voices + score + hums + real effects + air -> one stereo mix on the board's 1x clock, -14 LUFS, peak under -1 dBTP.
# REBUILD after a new timing: make-timing.py, sound/hum.py + sound/score.py (side by side), sound/mix.py [out.wav]      TABLE=1 prints every sound
import json, os, re, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt, fftconvolve
from scipy.ndimage import minimum_filter1d, maximum_filter1d
def gaussian_filter1d(x, s):   # the same bell as scipy's, by fft: 20 times quicker on wide ones
    r = int(4 * s + .5); k = np.exp(-.5 * (np.arange(-r, r + 1) / s) ** 2); k /= k.sum(); return fftconvolve(np.pad(x, r, mode="edge"), k, "valid")
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); os.chdir(ROOT); SR = 44100
OUT = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/pied-piper-redo/real-legend/sound/mix-1x.wav"; os.makedirs(os.path.dirname(OUT), exist_ok=True)
TJ = json.load(open(HERE + "/../timing.json")); Q, LN, END = TJ["cues"], TJ["lines"], TJ["end"]; SH = {s["shot"]: s for s in TJ["shots"]}; FI = json.load(open(HERE + "/fx.json")); SF = {s["id"]: s for s in json.load(open("assets/sfx/horror-shelf.json"))["sounds"]}
S = lambda n, s=0.0: SH[n]["t0"] + s
FR = lambda n, k, s=0.0: next(f[1] for f in SH[n]["framings"] if f[0] == k) + s
V0 = lambda i: LN[i]["voiced"][0][0]
VE = lambda i: LN[i]["voEnd"]
N = int(round(END * SR)); BUS = {k: np.zeros((N, 2)) for k in ("vo", "fx", "steps", "bed")}; ROWS = []; MEM = {}; B = .5
def rd(p, ch=1):
    if (p, ch) not in MEM: MEM[p, ch] = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", str(ch), "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float).reshape(-1, ch)
    return MEM[p, ch]
flt = lambda x, f, k: sosfiltfilt(butter(2, f, k, fs=SR, output="sos"), x)
def speed(x, r): n = int(len(x) / r); return np.interp(np.arange(n) * r, np.arange(len(x)), x)
def put(bus, x, t, pan=0.):
    i = int(round(t * SR)); x = x[-i:] if i < 0 else x; i = max(0, i); n = min(len(x), N - i)
    if n > 0: a = (pan + 1) * np.pi / 4; BUS[bus][i:i + n] += x[:n, None] * [np.cos(a) * 1.414, np.sin(a) * 1.414]
def snd(name, t, db, rate=1., pan=0., take=0, lp=None, hp=None, a=0., n=None, fi=.003, fo=.06, bus="fx", at="hit"):
    """one sound so that its loudest front falls on t; db = its peak"""
    if name in FI: x = rd(f"{HERE}/fx/{name}.ogg")[:, 0]; h = FI[name]["hit"]
    else: k = SF[name]["takes"][take]; x = rd(k["file"])[:, 0]; h = k.get("hit", 0)
    x = x[int(a * SR):]; h = max(0, h - a); x = x[:int(n * SR)] if n else x; x = speed(x, rate) if rate != 1 else x; h /= rate
    if at == "start": h = 0
    if lp: x = flt(x, lp, "low")
    if hp: x = flt(x, hp, "high")
    x = x.copy(); i, j = max(1, int(fi * SR)), min(len(x), max(1, int(fo * SR))); x[:i] *= np.linspace(0, 1, i); x[-j:] *= np.linspace(1, 0, j) ** 1.5; x = x / (np.abs(x).max() + 1e-9) * 10 ** (db / 20); put(bus, x, t - h, pan); ROWS.append((round(t, 2), name, db))
def voc(name, a, b, t, db, rate=1., pan=0., lp=None, hp=90, fi=.02, fo=.08, wet=0.):
    """a breath, a shout, a laugh of the film's own voices (sound/<name>.flac), second a to b, from t on; db = its peak"""
    x = rd(f"{HERE}/{name}.flac")[int(a * SR):int(b * SR), 0]; x = speed(x, rate) if rate != 1 else x; x = flt(x, hp, "high"); x = flt(x, lp, "low") if lp else x; i, j = int(fi * SR), int(fo * SR); x = x.copy(); x[:i] *= np.linspace(0, 1, i); x[-j:] *= np.linspace(1, 0, j)
    if wet: w = np.zeros(len(x) + SR); w[:len(x)] = x; ir = np.random.RandomState(5).randn(SR) * np.exp(-np.arange(SR) / SR * 5); x = w + wet * fftconvolve(w, ir / np.sqrt((ir ** 2).sum()))[:len(w)]
    put("fx", x / (np.abs(x).max() + 1e-9) * 10 ** (db / 20), t, pan); ROWS.append((round(t, 2), name, db))
def bed(name, a, b, db, take=0, fi=.4, fo=.4, lp=None, hp=None, rate=1.):
    x = rd(f"{HERE}/fx/{name}.ogg" if name in FI else SF[name]["takes"][take]["file"])[:, 0]; x = speed(x, rate) if rate != 1 else x; L = int((b - a) * SR); X = int(.8 * SR); y = np.zeros(L + X)
    i = 0
    while i < L: m = min(len(x), len(y) - i); z = x[:m].copy(); r = min(X, m); z[:r] *= np.sqrt(np.linspace(0, 1, r)) if i else 1; z[-r:] *= np.sqrt(np.linspace(1, 0, r)); y[i:i + m] += z; i += max(1, len(x) - X)
    y = y[:L]; y = flt(y, lp, "low") if lp else y; y = flt(y, hp, "high") if hp else y; y = y / (np.sqrt((y ** 2).mean()) + 1e-9) * 10 ** (db / 20); p, q = max(1, int(fi * SR)), max(1, int(fo * SR)); y[:p] *= np.linspace(0, 1, p); y[-q:] *= np.linspace(1, 0, q); put("bed", y, a); ROWS.append((round(a, 2), "bed " + name, db))
rs = np.random.RandomState(8); hsh = lambda i, n: int(rs.randint(1, n + 1))
def heels(a, b, step, db, kind="heel", pan=0., jit=.012, both=True, acc=None):
    """dancing feet: on every step of his beat, not one like the other"""
    t = np.ceil(a / step - .02) * step; k = 0
    while t < b: snd(f"{kind}-{hsh(0, 8 if kind == 'heel' else 6)}", t + rs.rand() * jit, db + (0 if k % 2 == 0 else -3) + rs.rand() * 2 - 1 + (acc(t) if acc else 0), rate=.92 + .16 * rs.rand(), pan=pan + (.12 if k % 2 else -.12), bus="steps"); t += step; k += 1
def crowd(a, b, db, kind="stone", n=5, step=.5, spread=.05, lp=None, acc=None):
    t = np.ceil(a / step - .02) * step
    while t < b:
        for i in range(n): snd(f"{kind}-{hsh(0, 6)}", t + abs(rs.randn()) * spread, db - 5 * rs.rand() + (acc(t) if acc else 0), rate=.8 + .35 * rs.rand(), pan=rs.rand() * 1.4 - .7, lp=lp, bus="steps")
        t += step
# ---- voices: every line equally loud; the father in 6 is absent, in 19 he shouts; the last line is as soft as his was
LEV = {"L01": 1, "L07": -1, "L14": -1.5, "L17": 0, "L19": .5, "L23": 2, "L24": -1}
for i, l in LN.items():
    if not os.path.exists(f"out/legend-ph/vo/{i}.wav") or i in TJ["draft"]: continue
    x = rd(f"out/legend-ph/vo/{i}.wav")[:, 0]; x = flt(x, 75, "high"); g = np.concatenate([x[int((a - l["at"]) * SR):int((b - l["at"]) * SR)] for a, b in l["voiced"]]); x = x * 10 ** ((-19.5 + LEV.get(i, 0)) / 20) / np.sqrt((g ** 2).mean()); x = np.tanh(x * 1.6) / 1.6
    if i == "L11":   # the take swallows "It" (two listeners heard "Sounds like you"): the word from another take of the same voice stands before it
        q = rd(f"{HERE}/L11-it.flac")[:, 0].copy(); q = flt(q, 75, "high"); q[-200:] *= np.linspace(1, 0, 200); q *= .42 * np.abs(x).max() / np.abs(q).max(); put("vo", q, l["at"] - len(q) / SR + .008)
    if i in ("L17", "L20", "L24"): w = np.zeros(len(x) + SR); w[:len(x)] = x; ir = np.random.RandomState(3).randn(SR) * np.exp(-np.arange(SR) / SR * 5); x = w + (.3 if i == "L24" else .16) * fftconvolve(w, ir / np.sqrt((ir ** 2).sum()))[:len(w)]   # the piper has a room of his own in him; the last line lies inside the hill
    put("vo", x, l["at"])
def wood(t, db, k=0, pan=0.): snd(("wood-crack", "branch-crack", "lt-joints")[k % 3], t, db, rate=.85 + .1 * (k % 2), pan=pan)
def kids(a, b, db, n=6, acc=None, lp=None): crowd(a, b, db, n=n, step=.25, spread=.07, acc=acc, lp=lp); crowd(a, b, db - 3, kind="heel", n=2, step=.5, spread=.06, acc=acc, lp=lp)
def laugh(t, db, k=0, pan=0., wet=.3, lp=None):   # never H205 before 1.0 s: it says "come on, come on" (Gemini heard it as a voice after the boy's line)
    if k % 3 == 1: return snd("giggle-child", t, db - 1, take=1, pan=pan, lp=lp, n=1.1, fo=.3, at="start")
    voc(*(("H105", .02, 1.2) if k % 3 == 0 else ("H205", 1.2, 1.8)), t, db, rate=1.0 if k % 3 == 0 else 1.12, pan=pan, wet=wet, lp=lp)
# ---- 1 her feet are off the ground, a hand of wood creaks; 2 the grown-ups; everything alive goes on
snd("vl-cloth-throw", .03, -9, take=1); snd("ho-peg", .02, -9, n=1.1, fo=.3); kids(0, S(2), -17, n=5); snd("cloth-flap", .4, -17, a=.7, n=1.6, fo=.4, rate=1.2); snd("gasp", .02, -13, take=1, rate=1.2); snd("lt-root-creak", FR(1, "B"), -12, n=1.2, fo=.3); laugh(1.1, -24, 1, .6)
bed("wind-gust", S(2), S(3), -34, fi=.1); snd("wood-door-creak", S(2, .1), -13, n=1.8, fo=.5, rate=.8); kids(S(2), S(3), -26, n=4, lp=2400); snd("ho-peg", FR(2, "B"), -12, take=1, n=1.4, fo=.3); snd("house-creak", FR(2, "B", .9), -15, n=1.1, a=.3, fo=.3)
# ---- 3 doors fly open, children pour out
kids(S(3), S(4), -16, n=7, acc=lambda t: 3 * (t - S(3)) / 5); snd("wood-crack", S(3, .35), -13, take=0); snd("lt-root-creak", S(3, .5), -14, n=1.1, fo=.3)
for k, t in enumerate(Q["doors3"]): snd("door-slam-real", t + .04, -7 - k, take=0, rate=.9 + .12 * k, pan=(-.5, .5)[k]); snd("door-creak-real", t - .05, -17, n=.7, fo=.2, at="start", pan=(-.5, .5)[k])
snd("door-slam-real", FR(3, "C") + .5, -13, rate=1.1, pan=-.6); laugh(FR(3, "B") + .5, -18, 0, .5); laugh(FR(3, "C") + .3, -16, 1, -.4); laugh(S(3, .5), -21, 2, .2); snd("coin-jar" if False else "cloth-flap", FR(3, "C") + .8, -20, a=.7, n=.9, fo=.3)
# ---- 4 she bends his fingers shut; they spring open
kids(S(4), S(5), -23, n=4, lp=3200); [snd("ho-peg", t, -12 - k, take=0, n=.5, fo=.12, rate=1.05 + .1 * k) for k, t in enumerate(Q["bend4"])]; [snd("branch-snap", t, -9 - k, rate=1.1 + .12 * k) for k, t in enumerate(Q["spring4"])]; snd("vl-cloth-throw", S(4, .3), -16, take=3); snd("breath-panic", Q["spring4"][2] + .35, -21, n=1.0, fo=.3, rate=1.25, at="start")
# ---- 5 through his eye: the river, the rats, the coin
a, b_, c_, d_, e_ = S(5), FR(5, "B"), FR(5, "C"), FR(5, "D"), FR(5, "E"); bed("stream", a + .3, d_, -26, rate=.7, lp=3500, fi=.4, fo=.12); bed("waves-stones", b_, d_, -31, fi=.3, fo=.12, rate=.9); bed("rats-real", b_ - .2, d_, -29, fi=.3, fo=.12)
for k, t in enumerate(np.arange(b_ + .15, d_ - .15, .28)): snd("swim-splash", t + .06 * (k % 3), -17 - 2 * (k % 3), take=k % 8, rate=1.15 + .1 * (k % 3), pan=.7 * (-1) ** k * (k % 4) / 3)
[snd("rat-squeak", t, -17 - k % 3, a=(0, 1.1, 2.4, 3.3)[k % 4], n=.5, fo=.1, at="start", rate=1.0 + .06 * k, pan=(-.6, .5, 0, .7)[k % 4]) for k, t in enumerate((b_ + .1, b_ + .7, c_ + .2, c_ + .9, c_ + 1.5))]; snd("splash-big", c_ + .1, -13, take=0, lp=5000)
bed("fire-crackle", d_, S(7), -36, fi=.03, fo=.1); [snd("coin-jar", d_ + .15 + .33 * k, -17, take=0, n=.4, fo=.15, rate=1 + .05 * k) for k in range(4)]; snd("coin-wood", Q["pay5"] + .05, -8, take=0)
# ---- 6 he counts; he does not look up; back out of the eye
z = Q["eyeOut6"]; t = S(6, .2); k = 0
while t < Q["close6"] - .1: snd("coin-wood", t, -20 - 2 * (k % 3), take=k % 3, n=.22, fo=.08, rate=1.15 + .07 * (k % 4), pan=.2); t += (.42, .36, .5, .4)[k % 4]; k += 1
snd("coin-jar", Q["close6"] + .05, -12, take=0, n=.7, fo=.2, rate=.9); snd("palm", Q["close6"] + .1, -13)
# ---- 7 wood again; the mouth that cannot open
snd("wood-crack", S(7, .03), -10); kids(S(7), S(8), -22, n=5, lp=4000); snd("lt-root-creak", FR(7, "B") + .1, -13, n=1.6, fo=.4, rate=.75); snd("breath-panic", FR(7, "B") + .3, -22, n=1.6, fo=.3, lp=900, at="start"); snd("wood-door-creak", FR(7, "C") + .5, -13, n=1.6, fo=.4, rate=.62); snd("ho-peg", FR(7, "C") + 1.5, -14, take=1, n=.7, fo=.2)
# ---- 8 the boy; 9 the smile
kids(S(8), S(9), -18, n=6); laugh(S(8, .02), -16, 0, -.2, wet=.15); laugh(VE("L10") + .15, -15, 1, .1, wet=.15); snd("ho-peg", FR(8, "B") + .3, -17, take=0, n=.9, fo=.3, pan=.5); kids(S(9), S(10), -29, n=4, lp=1400); snd("sniff-real", FR(9, "B") + .5, -23, n=.7, fo=.2, rate=1.25)
# ---- 10 the ribbon: torn out of her hair, over the fingers, tight
kids(S(10), S(11), -22, n=5, lp=5000); snd("cloth-tear", Q["tear10"], -12, take=0, n=.55, fo=.15, rate=1.25); snd("vl-sheet-slide", Q["hook10"] - .5, -17, take=0, a=.89, n=1.1, fo=.3, rate=1.2); [snd("vl-cloth-throw", Q["hook10"] + .22 * k, -15, take=4 + k, rate=1.2) for k in range(3)]; snd("rope-1", Q["taut10"], -8); snd("lt-root-creak", Q["taut10"] + .1, -13, n=1.1, fo=.4)
# ---- 11 all of them; then fewer; then none. Only a ribbon that creaks
f_ = lambda t: 0 if t < Q["last11"] - 1 else -5 * (t - Q["last11"] + 1); kids(S(11), Q["last11"] + .2, -14, n=8, acc=f_); [laugh(S(11, .3 + 1.05 * k), -17 - k, k, (-.6, .5, -.2)[k % 3]) for k in range(3)]; heels(Q["last11"] + .2, Q["stop11"] - .05, .25, -20, kind="stone", pan=.5, acc=lambda t: -7 * (t - Q["last11"])); snd("rope-3", S(11, .5), -15); snd("rope-1", FR(11, "C"), -14, rate=.9)
bed("wind-gust", Q["stop11"], S(13), -44, fi=.6, fo=.5); snd("rope-5", Q["stop11"] + .75, -23, rate=.8)
# ---- 12 her feet are her own; silence; the shadow
[snd(f"stone-{k + 2}", Q["stand12"] + .28 * k, -17 - 3 * k, bus="steps") for k in range(2)]; snd("bb-breath", S(12, .25), -25, take=0, n=.7, fo=.25); snd("house-creak", VE("L14") + .35, -20, n=1.2, a=.3, fo=.4, rate=.7); snd("wooden-gate", Q["shadow12"] + .3, -25, n=.8, fo=.3, rate=.7)
# ---- 13 he counts; one bone; he turns
[snd("vl-cloth-throw", t, -23, take=k % 8, rate=1.3) for k, t in enumerate(Q["count13"])]; snd("bone-crack", Q["stop13"], -19, take=0, n=.3); snd("s2-neck", Q["crack13"], -5, take=1); snd("bone-crack", Q["crack13"] + .04, -4, take=2); snd("lt-joints", Q["crack13"] + .32, -11, rate=.8)
# ---- 14 he folds down in three breaks; his coat; his breath
for k, t in enumerate(Q["folds14"]): snd("bone-crack", t, -6 - k, take=k % 3, rate=.9 - .06 * k); snd("s2-neck", t + .08, -10, take=(3, 4, 5)[k], rate=.85); snd("vl-cloth-throw", t + .05, -12, take=k + 2, rate=.75)
snd("breath-dark", Q["look14"] - .5, -16, rate=.8); snd("leather-rub", V0("L17") - .5, -24, n=1.0, fo=.3, a=2, at="start"); snd("lt-joints", VE("L17") + .35, -15, rate=.7)
# ---- 15 the finger: a fine crack, another; the sun; she laughs
[snd("ho-peg", Q["move15"] - u, -17 + 2 * k, take=k % 2, n=.4, fo=.12, rate=1.3 - .1 * k) for k, u in enumerate((1.1, .7, .35))]; snd("wood-crack", Q["move15"], -9, rate=1.25); snd("branch-snap", Q["move15"] + .5, -14, rate=1.35); snd("wood-crack", Q["light15"], -14, rate=1.4); snd("gasp", Q["move15"] + .3, -18, take=1, rate=1.25)
# ---- 16 the white hand, the coin
snd("s2-neck", Q["white16"] + .15, -12, take=2, rate=.8); snd("vl-sheet-slide", Q["white16"], -22, take=1, n=.9, fo=.3); snd("palm", Q["coin16"], -15); snd("ho-peg", VE("L20") + .35, -15, take=1, n=1.2, fo=.4, rate=.8); snd("breath-panic", VE("L20") + .9, -24, n=.9, fo=.3, lp=1200, at="start"); snd("coin-wood", Q["coin16"] + .02, -7, take=1, n=.6, fo=.3)
# ---- 17 one long groan; it shuts; the ribbon slides
a, z, sl, c_ = S(17), Q["shut17"], Q["slide17"], FR(17, "C"); snd("wood-groan", a + .1, -13, at="start", n=z - a - .1, fo=.05, fi=.3); snd("hut-groan", a + .4, -14, take=0, a=1.2, n=z - a - .4, fo=.04, at="start", rate=.8); [snd("coin-wood", a + .35 + u, -25, take=1, n=.07, fo=.03, rate=1.4) for u in np.arange(0, max(.1, z - a - .5), .11)]
snd("door-slam-real", z, -8, rate=.62, lp=1500); snd("wood-crack", z, -4, rate=.8); snd("branch-crack", z + .05, -8); snd("coin-wood", z - .02, -14, take=0, n=.1, fo=.05, rate=.9); snd("vl-sheet-slide", sl, -12, take=0, a=.89, n=1.3, fo=.4, rate=1.15); snd("gasp", sl + .3, -15, take=0, rate=1.2); snd("vl-cloth-throw", c_ + .35, -22, take=7, rate=1.3); kids(c_ + .2, S(18), -26, n=2, lp=2500)
# ---- 18 stone on stone; many children; then dark wood, bursting; he runs
a, b_, w_, d_ = S(18), FR(18, "B"), Q["wake18"], FR(18, "D"); snd("stone-door", a + .02, -7, at="start", n=w_ - a, fo=.5, rate=.85); snd("iz-rockgrind", a + .05, -11, at="start", n=b_ - a + .6, fo=.6, rate=.8); snd("stone-one", a + .5, -9, rate=.7); kids(a, w_, -18, n=8, acc=lambda t: -5 * (t - a) / (w_ - a)); laugh(a + .7, -19, 0, -.5, wet=.7); laugh(b_ + .2, -20, 1, .3, wet=1.0); snd("wind-howl", b_, -23, n=2.4, fi=.5, fo=.6, at="start")
snd("wood-crack", w_, -4, rate=.75); snd("branch-crack", w_ + .06, -5, rate=.8); snd("lt-joints", w_ + .2, -8); [snd("wood-clatter", w_ + .3 + .22 * k, -10 - k, take=0, rate=.9 + .15 * k, pan=.4 * (-1) ** k) for k in range(3)]; snd("gasp", w_ + .12, -10, take=0, rate=.72)
run_ = lambda a, b, db: [snd(f"stone-{k % 6 + 1}", t, db - k % 2, rate=.68, bus="steps", pan=.1 * (-1) ** k) for k, t in enumerate(np.arange(a, b, .27))]; run_(Q["run18"], Q["arm19"] - .1, -8); [snd("loaf", t, -15, rate=1.2) for t in np.arange(Q["run18"], Q["arm19"] - .1, .27)]
voc("H303", .05, 1.3, d_ + .1, -11, fo=.1); snd("breath-heavy", S(19, .25), -14, take=0, rate=1.05); snd("vl-cloth-throw", d_ + .2, -16, take=2, rate=.8)
# ---- 19 the gap shuts on his arm
z = Q["arm19"]; snd("stone-door", S(19), -10, at="start", n=S(20) - S(19), fo=.3, a=2.0, rate=.8); snd("iz-rockgrind", S(19), -11, at="start", n=S(20) - S(19), fo=.3, a=3, rate=.75); snd("stone-one", z, -5, rate=.62); snd("body-fall", z + .02, -8, take=1, rate=.8); snd("grit-1", z + .3, -19); snd("sarc-2", VE("L23") + .2, -8, rate=.7, fo=.4)
# ---- 20 inside: far steps, stone that still moves a little, a drip; she turns back to the others; then the two notes
bed("cave-drip" if "cave-drip" in SF else "wind-chimney", S(20), END, -40, fi=.05, fo=.1); kids(S(20), END - .05, -27, n=3, lp=1800, acc=lambda t: -4 * (t - S(20)) / (END - S(20))); snd("grind-1", S(20, .2), -21, rate=.6, at="start", lp=1500); snd("vl-cloth-throw", Q["turn20"], -24, take=5); snd("stone-door", Q["bow20"] + .2, -20, at="start", a=5, n=END - Q["bow20"] - .25, fi=.4, fo=.1, rate=.65, lp=1800)
# ==== the buses together
def env(x, a=.02): return np.sqrt(np.maximum(1e-12, gaussian_filter1d((x ** 2).mean(1), a * SR)))
st = {k: np.zeros((N, 2)) for k in ("pipe", "orch", "pulse", "hum")}
for k in st: r, x = wavfile.read(f"out/legend-ph/stems/{k}.wav"); m = min(N, len(x)); st[k][:m] = x[:m]
talk = np.zeros(N)
for l in LN.values():
    for a, b in l["voiced"]: talk[int((a - .06) * SR):int((b + .12) * SR)] = 1
duck = gaussian_filter1d(talk, .05 * SR)[:, None]; G = lambda db: 10 ** (db / 20)
mus = (st["pipe"] * G(1) + st["orch"] * G(2) + st["pulse"]) ; mus = mus * G(-7 * duck); hum = st["hum"] * G(-9 * duck); fx = (BUS["fx"] + BUS["steps"]) * G(-4.5 * duck); air = BUS["bed"] * G(-2 * duck)
rest0 = mus + hum + fx + air; more = np.zeros(N); r0 = lambda x, a, b: 20 * np.log10(np.sqrt((x[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9)   # a loud place gives way until every phrase stands 7.5 dB over it
for l in LN.values():
    for a, b in l["voiced"]: more[int((a - .08) * SR):int((b + .1) * SR)] = max(0, 7.5 - (r0(BUS["vo"], a, b) - r0(rest0, a, b)))
soft = G(-gaussian_filter1d(more, .05 * SR))[:, None]; mus, hum, fx, air = mus * soft, hum * soft, fx * soft, air * soft
pre = BUS["vo"] + mus + hum + fx + air; pre = sosfiltfilt(butter(2, 32, "high", fs=SR, output="sos"), pre, axis=0)
def lufs(x): wavfile.write(f"/tmp/ph-m-{os.getpid()}.wav", SR, x.astype(np.float32)); t = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", f"/tmp/ph-m-{os.getpid()}.wav", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr.split("Summary:")[1]; return float(re.search(r"I:\s+(-?[\d.]+)", t)[1]), float(re.search(r"Peak:\s+(-?[\d.]+)", t)[1])
def limit(x, c): p = maximum_filter1d(np.abs(x).max(1), int(.004 * SR)); g = np.minimum(1, c / np.maximum(p, 1e-9)); g = minimum_filter1d(g, int(.006 * SR)); return x * gaussian_filter1d(g, .0018 * SR)[:, None]
g = G(-14 - lufs(pre)[0]); y = pre * g
c = -2.4
for _ in range(5): z = limit(y, G(c)); L, P = lufs(z); y = y * G(-14 - L) if abs(L + 14) > .15 else y; c -= max(0, P + 1.3)
z = limit(y, G(c)); f = int(.004 * SR); z[-f:] *= np.linspace(1, 0, f)[:, None]; L, P = lufs(z); wavfile.write(OUT, SR, (np.clip(z, -1, 1) * 32767).astype(np.int16)); print(f"mix {OUT}: {L} LUFS, peak {P} dBTP, {len(z) / SR:.2f} s")
rms = lambda x, a, b: 20 * np.log10(np.sqrt((x[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9)
rest = pre - BUS["vo"]; print("voice over the rest, dB:", " ".join(f"{i} {min(rms(BUS['vo'], a, b) - rms(rest, a, b) for a, b in l['voiced']):.0f}" for i, l in LN.items()))
print("per shot, whole | without voices:", "  ".join(f"{n}: {rms(z, s['t0'], s['t1']):.0f} | {rms(rest * g, s['t0'], s['t1']):.0f}" for n, s in SH.items())); print(f"first 3 s {rms(z, 0, 3):.1f}, whole {rms(z, 0, END):.1f}")
if os.environ.get("TABLE"): print("\n".join(map(str, sorted(ROWS))))
