#!/usr/bin/env python3
# The Pied Piper: voices + score + hums + real effects + air -> one stereo mix on the board's 1x clock, -14 LUFS, peak under -1 dBTP.
# REBUILD after a new timing: make-timing.py, sound/hum.py, sound/score.py, sound/mix.py [out.wav]      TABLE=1 prints every sound
import json, os, re, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt, fftconvolve
from scipy.ndimage import minimum_filter1d, gaussian_filter1d, maximum_filter1d
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); os.chdir(ROOT); SR = 44100
OUT = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/videos/folklore-legend/pied-piper-redo/sound/mix-1x.wav"; os.makedirs(os.path.dirname(OUT), exist_ok=True)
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
def bed(name, a, b, db, take=0, fi=.4, fo=.4, lp=None, hp=None, rate=1.):
    x = rd(SF[name]["takes"][take]["file"])[:, 0]; x = speed(x, rate) if rate != 1 else x; L = int((b - a) * SR); X = int(.8 * SR); y = np.zeros(L + X)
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
# ---- voices: every line equally loud; 4 comes from inside her head, 9 has the pipe's breath in it
LEV = {"L07": -.5, "L09": 0, "L10": -1, "L13": -1, "L14": -2, "L22": -1.5, "L01": .5, "L08": 1}
for i, l in LN.items():
    x = rd(f"out/legend-pp/vo/{i}.wav")[:, 0]; x = flt(x, 75, "high"); g = np.concatenate([x[int((a - l["at"]) * SR):int((b - l["at"]) * SR)] for a, b in l["voiced"]]); x = x * 10 ** ((-19.5 + LEV.get(i, 0)) / 20) / np.sqrt((g ** 2).mean()); x = np.tanh(x * 1.6) / 1.6
    if i == "L09": y = speed(x, .94); m = min(len(x), len(y)); br = flt(np.random.RandomState(2).randn(len(y)), [900, 3400], "band") * gaussian_filter1d(np.abs(y), 600) * .25; x = .75 * y + br; w = np.zeros(len(x) + SR); w[:len(x)] = x; ir = np.random.RandomState(3).randn(SR) * np.exp(-np.arange(SR) / SR * 6); x = w + .22 * fftconvolve(w, ir / np.sqrt((ir ** 2).sum()))[:len(w)]
    put("vo", x, l["at"])
# ---- 1 attic: bed boards, cloth and rope under two feet that dance; rain on the roof
bed("window-rain", 0, S(3), -39); snd("body-fall", .02, -9, take=3, lp=1800)
for k, t in enumerate(np.arange(.25, 3.5, .25)): snd("vl-cloth-throw", t, -17 - 3 * (k % 2), take=k % 8, rate=.9 + .06 * (k % 4), pan=.2 * (-1) ** k); snd(f"heel-{k % 8 + 1}", t + .01, -19 - 2 * (k % 2), lp=900, bus="steps")
snd("house-creak", .55, -16, n=1.3, a=.2, fo=.4); snd("dr-mattress-creak", 1.5, -14, take=1, n=1.6, fo=.4); snd("lace-2", 2.6, -20)
snd("bb-breath", S(2, .1), -24, take=0, n=1.2, fo=.3); snd("vl-sheet-slide", S(2, 1.9), -24, take=0, n=1.2, a=.89, fo=.4)
# ---- 3 street and hill
bed("fog-air", S(3), S(4), -36, fo=.3); crowd(S(3), Q["shut3"] + .6, -17, n=6, spread=.06); snd("grind-1", Q["shut3"] + .1, -10, rate=.6, at="start"); snd("grind-3", Q["shut3"] + .35, -9, rate=.55, at="start"); snd("sarc-2", Q["shut3"] + .72, -6, rate=.7, fo=.4); snd("stone-one", Q["shut3"] + .73, -8, rate=.75, fo=.8); snd("grit-1", Q["shut3"] + 1.3, -24); snd("wind-gust", Q["shut3"] + 1.2, -26, fi=.3, fo=.8, n=3)
# ---- 4 to 6 morning kitchen
bed("fire-crackle", S(4), S(7), -38, fo=.2); snd("chair-moan" if False else "ax-creak", S(4, .2), -26)
for k, t in enumerate(Q["tap5"]): snd(f"heel-{k + 2}", t, -13 + k, rate=1.18 - .05 * k, bus="steps")
heels(S(6), Q["catch6"], .125, -16, acc=lambda t: 3 * (t > Q["pull6"])); snd("chair-drag", S(6, .35), -14, a=1.3, n=1.0, fo=.3); snd("vl-sheet-slide", Q["pull6"] + .3, -15, take=0, a=.89, n=1.6, fo=.4); snd("cup", Q["crash6"][0], -8); snd("jug", Q["crash6"][1], -7); snd("loaf", Q["crash6"][2], -14); snd("cups-clank", Q["pull6"] + .2, -18, n=.8, fo=.3); snd("vl-cloth-throw", Q["catch6"], -13, take=2); snd("gasp", S(6, .5), -20, take=1, rate=1.18)
# ---- 7 rope, fire low; morning wind, the bed's wood
bed("bs-fire", S(7), FR(7, "B"), -40, fo=.02); [snd(r, t, -11, take=0) for r, t in zip(("rope-1", "rope-3"), Q["knot7"])]; [snd(r, t + .28, -16) for r, t in zip(("lace-1", "rope-5"), Q["knot7"])]
for k in range(4): snd("vl-cloth-throw", S(7, .25 + .5 * k), -27, take=k)
z = FR(7, "B"); snd("hut-groan", z + .1, -11, take=0, a=1.2, n=2.2, fo=.8, at="start", fi=.05); snd("thump-wood", z + .03, -8, rate=.6); snd("body-fall", z + .02, -10, take=1, rate=.7); bed("winter-wind", z, S(8), -36, fi=.05, fo=.05); snd("gasp", Q["wake7"] + .15, -17, take=2, rate=1.2); snd("rope-2", Q["wake7"] + .7, -18)
# ---- 8 + 9 rain on the glass, his palms, his long breath; coins
bed("rain-window", S(8), S(10), -33, fi=.02, fo=.3, hp=200); bed("window-rain", S(8), S(10), -37, take=1, fi=.02, fo=.3)
for t, r in ((Q["bend8"][0] + .3, .7), (Q["bend8"][0] + 1.6, .62), (Q["bend8"][0] + 2.5, .55)): snd("cloth-flap", t, -21, a=.7, n=1.2, rate=r, lp=2600, fi=.15, fo=.4)
snd("low-breath", Q["bend8"][1] - 1.5, -15, fi=.3, n=1.7, fo=.2, at="start"); snd("palm", Q["bend8"][1] + .02, -10); snd("palm-2", Q["bend8"][1] + .5, -17)
for k in range(4): snd("coin-wood", Q["pay9"] + .87 + .22 * k, -14 - k, take=(0, 1, 2, 0)[k], rate=1 + .07 * k, n=.8, fo=.3, pan=.3)
snd("vl-cloth-throw", S(9, .1), -18, take=4); snd("dr-breath", VE("L09") + .35, -20, rate=.7, n=1.6, fi=.2, fo=.5, take=1); heels(FR(9, "B") + .4, S(10), .5, -26)
# ---- 10 two sleepers
bed("rain-attic", S(10), S(11), -42, fo=.1); snd("breath-slow", S(10, .1), -32, n=3.2, at="start", fi=.4, fo=.4)
# ---- 11 to 14 kitchen in the evening: the brush in his beat
bed("fire-crackle", S(11), S(15), -37, take=1, fi=.05, fo=.05); k = 0; t = np.ceil(S(11) / B - .02) * B
while t < Q["stop11"] - .1: snd(f"scrub-{k % 4 + 1}", t + .12, -15, pan=-.25); snd(f"scrub-{(k + 1) % 4 + 1}", t + .37, -18, rate=1.1, pan=-.2); snd(f"heel-{k % 8 + 1}", t, -27, bus="steps", pan=.3); t += B; k += 1
for k, u in enumerate((.02, .2, .38)): snd(f"heel-{k + 3}", S(12, u), -14 + k, bus="steps", pan=.4 - .15 * k)
snd("vl-cloth-throw", Q["grab12"], -11, take=3); snd("vl-cloth-throw", Q["grab12"] + .12, -15, take=5); snd("wood-clatter", Q["up14"] + .35, -11, take=0, rate=1.2); snd("vl-cloth-throw", Q["up14"] + .1, -14, take=1)
for k, u in enumerate((.42, .72, 1.05, 1.42)): t = Q["up14"] + u; (t < Q["out14"] + .35) and snd(f"heel-{k + 1}", t, -13 - k, bus="steps")
snd("vl-sheet-slide", Q["kneel14"], -22, take=2, n=1.0, fo=.3); t = Q["kneel14"] + .9
while t < S(15) - .1: snd("scrub-2", np.ceil(t / B) * B + .1, -18, pan=.1); t += B
# ---- 15 heels like a drum roll; then only cloth
bed("wind-chimney", S(15), S(18), -40, fo=.6); heels(S(15), Q["lift15"], .125, -11, jit=.02, acc=lambda t: 2 * (t - S(15)) / 2); heels(S(15), Q["lift15"], .5, -8); snd("gasp", S(15, .15), -16, take=1, rate=1.15); snd("floorboards", S(15, .6), -17, take=0); snd("vl-cloth-throw", Q["lift15"], -8, take=2); snd("vl-cloth-throw", Q["lift15"] + .13, -10, take=6, rate=.85)
t = Q["lift15"] + .35; k = 0
while t < Q["still16"][1]: w = 0 if t < Q["still16"][0] else (t - Q["still16"][0]); snd("vl-cloth-throw", t, -19 - 7 * w, take=k % 8, rate=1.05 + .05 * (k % 3), pan=.25); t += .25 + .16 * w; k += 1
snd("bb-breath", Q["still16"][0] + .55, -22, take=1, n=1.0, fo=.3); snd("vl-cloth-throw", Q["joy16"] + .4, -18, take=7)
# ---- the soft even step: bare feet, one a second, from 16 on. First on wood, from 17 on stone, and nobody asks
t = np.ceil(S(16) / 1.0) * 1.0; k = 0
while t < S(19): w = t >= S(17, 1.2); snd(f"{'stone' if w else 'heel'}-{k % 6 + 1}", t, (-23 if t < S(17) else -20 if t < S(18) else -13), rate=.8, lp=None if w else 1400, bus="steps", pan=.1 * (-1) ** k); t += 1.0; k += 1
bed("wind-howl", S(18), END, -36, take=1, fi=.4, fo=.05); snd("wood-door-creak", FR(18, "B") + .4, -23, take=1, n=1.8, fo=.6, lp=2500)
# ---- 19 + 20: many steps, all in time; then her feet, huge
crowd(S(19), S(20), -20, n=5, step=1.0, spread=.03, acc=lambda t: 4 * (t - S(19)) / 6); heels(S(19), S(20), 1.0, -14, kind="stone"); snd("vl-cloth-throw", Q["face19"], -17, take=0); crowd(S(20), V0("L22") - .1, -14, n=6, step=.25, spread=.03)
z = V0("L22") - .1; heels(S(20), z, .25, -9, kind="stone"); heels(VE("L22") + .25, END - .04, .25, -9, kind="stone", acc=lambda t: 3 * min(1, max(0, (t - Q["sink20"]) / 1.4))); crowd(VE("L22") + .8, END - .04, -17, n=5, step=.25, spread=.025, acc=lambda t: 4 * min(1, max(0, (t - Q["sink20"]) / 1.4)))
for k, t in enumerate(np.arange(np.ceil(Q["sink20"] * 2) / 2 + .5, END - .2, .5)): snd("vl-cloth-throw", t, -20, take=k % 8, rate=.8)
snd("low-breath", S(20, .02), -17, n=.6, fo=.1, at="start")
# ==== the buses together
def env(x, a=.02): return np.sqrt(np.maximum(1e-12, gaussian_filter1d((x ** 2).mean(1), a * SR)))
st = {k: np.zeros((N, 2)) for k in ("pipe", "orch", "pulse", "hum")}
for k in st: r, x = wavfile.read(f"out/legend-pp/stems/{k}.wav"); m = min(N, len(x)); st[k][:m] = x[:m]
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
def lufs(x): wavfile.write("/tmp/pp-m.wav", SR, x.astype(np.float32)); t = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", "/tmp/pp-m.wav", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr.split("Summary:")[1]; return float(re.search(r"I:\s+(-?[\d.]+)", t)[1]), float(re.search(r"Peak:\s+(-?[\d.]+)", t)[1])
def limit(x, c): p = maximum_filter1d(np.abs(x).max(1), int(.004 * SR)); g = np.minimum(1, c / np.maximum(p, 1e-9)); g = minimum_filter1d(g, int(.006 * SR)); return x * gaussian_filter1d(g, .0018 * SR)[:, None]
g = G(-14 - lufs(pre)[0]); y = pre * g
c = -2.4
for _ in range(5): z = limit(y, G(c)); L, P = lufs(z); y = y * G(-14 - L) if abs(L + 14) > .15 else y; c -= max(0, P + 1.3)
z = limit(y, G(c)); f = int(.004 * SR); z[-f:] *= np.linspace(1, 0, f)[:, None]; L, P = lufs(z); wavfile.write(OUT, SR, (np.clip(z, -1, 1) * 32767).astype(np.int16)); print(f"mix {OUT}: {L} LUFS, peak {P} dBTP, {len(z) / SR:.2f} s")
rms = lambda x, a, b: 20 * np.log10(np.sqrt((x[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9)
rest = pre - BUS["vo"]; print("voice over the rest, dB:", " ".join(f"{i} {min(rms(BUS['vo'], a, b) - rms(rest, a, b) for a, b in l['voiced']):.0f}" for i, l in LN.items()))
print("per shot, whole | without voices:", "  ".join(f"{n}: {rms(z, s['t0'], s['t1']):.0f} | {rms(rest * g, s['t0'], s['t1']):.0f}" for n, s in SH.items())); print(f"first 3 s {rms(z, 0, 3):.1f}, whole {rms(z, 0, END):.1f}")
if os.environ.get("TABLE"): print("\n".join(map(str, sorted(ROWS))))
