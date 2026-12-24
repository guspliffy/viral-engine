#!/usr/bin/env python3
"""What time is it? (the black car): the sound mix, 1x clock, 48 kHz stereo, exactly timing.json `end`. Player and checks from pesta-mix.py.
  python3 storyboards/series/legend/black-volga/black-volga-mix.py [--no-check] [out.wav]      -> out/bv/black-volga-mix.wav; prints the proof, draws <SHEETS>/sound.jpg (or out/bv/mix/sound.jpg). Runs score.py first when the score is older than its inputs.
TIMES: timing.json, and hits.json ({ name: seconds or [seconds] }, the scene writers' real picture hits) when it exists: a name there wins (H(name, my guess)). All names: SOUND-PLAN.md. Voices: out/bv/vo, read fresh at every run.
THE TICKING: hers() = one dry tick on her second hand (shot t0 + whole seconds, BP.TIME); wall() = the deeper clock, between hers; his() = 84 real watches and clocks out of step, one envelope near(t) (NEAR), muffled by floor, wood, glass, snow (MUFF), placed by CENTRE. Never without him.
Every effect is laid by its ONSET. No hum, no kenney/, no banned id. Seeded, no clock: same input = same samples."""
import sys, os, json, subprocess, zlib
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.dont_write_bytecode = True
from score import SR, N, ROOT, T, C, LN, S, E, END, HITS_, db, eq, conv, room, kw, rd as vsco, rng, wd, ve, at, wn, one, last, wav, drones
OUT = next((a for a in sys.argv[1:] if not a.startswith("--")), ROOT + "/out/bv/black-volga-mix.wav"); CHECK = "--no-check" not in sys.argv; DIR = ROOT + "/out/bv/mix/"; VO = ROOT + "/out/bv/vo/"; BLACK = one("black"); SHEETS = "/mnt/project-files/videos/folklore-legend/black-volga/sheets"
SHELF = json.load(open(ROOT + "/assets/sfx/horror-shelf.json")); SH = {s["id"]: s for s in SHELF["sounds"]}; tt = np.arange(N) / SR; dB = lambda x: 20 * np.log10(max(float(x), 1e-9)); rms = lambda x: float(np.sqrt((x ** 2).mean()))
_f = {}
def load(p, res=None):
    k = (p, res)
    if k not in _f: _f[k] = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
    return _f[k]
def src(i, k=0):
    """shelf id + take | bv/<file> = sound/ beside this file | pe/<file> = the Pesta film's own cuts | v/<file> = VSCO 2 CE"""
    if i.startswith("bv/"): return load(f"{HERE}/sound/{i[3:]}.flac")
    if i.startswith("pe/"): return load(f"{HERE}/../pesta/sound/{i[3:]}.flac")
    if i.startswith("v/"): return vsco("VSCO 1 Percussion/" + i[2:] + ".wav")
    assert i not in SHELF["banned"] and not i.startswith("kenney"), i + " is banned in folklore"; return load(ROOT + "/" + SH[i]["takes"][k]["file"])
def env(x, w=.003): n = max(2, int(w * SR)); c = np.r_[0, np.cumsum(np.r_[np.zeros(n // 2), x, np.zeros(n)] ** 2)]; return np.sqrt(np.maximum(c[n:n + len(x)] - c[:len(x)], 0) / n)
def onset(x, near=None, th=.3):
    """the sample where the sound begins: back from the first strong peak (near = the event wanted, s) to where it is under 30 % of it"""
    e = env(x)
    if near is None: p = int(np.argmax(e > .5 * e.max())); a = 0
    else: a = max(0, int((near - .05) * SR)); p = a
    b = min(len(e), p + int((.09 if near is not None else .06) * SR)); p = p + int(np.argmax(e[p:b])); q = np.nonzero(e[a:p] < th * e[p])[0]; return a + (int(q[-1]) + 1 if len(q) else 0)
def lvl(x): k = int(.05 * SR); z = kw(np.atleast_2d(x)) ** 2; z = z.sum(0); c = np.r_[0, np.cumsum(z)]; return 10 * np.log10(((c[k:] - c[:-k]).max() / k if len(z) > k else z.mean()) + 1e-12)      # loudest 50 ms
FX = {b: np.zeros((2, N + 3 * SR)) for b in ("dry", "room", "far", "black")}; ROWS, CUES = [], []
def shape(x, sp=1., lp=None, hp=40, tone=None):
    if sp != 1: x = np.interp(np.arange(int(len(x) / sp) - 1) * sp, np.arange(len(x)), x if sp <= 1 else eq(x, [(18000 / sp, 0), (22000 / sp, -60)]))
    return eq(x, [(20, -50), (hp * .6, -14), (hp, -2), (hp * 1.6, 0)] + ([(lp * .7, 0), (lp, -4), (lp * 2, -22), (lp * 4, -50)] if lp else [(20000, 0)]) if not tone else tone)
def put(x, t, bus, pan=0.):
    i = int(round(t * SR)); x = x[max(0, -i):]; i = max(0, i); n = min(len(x), FX[bus].shape[1] - i); th = (pan + 1) * np.pi / 4; FX[bus][0, i:i + n] += 1.414 * np.cos(th) * x[:n]; FX[bus][1, i:i + n] += 1.414 * np.sin(th) * x[:n]
def fx(what, i, t, lev, k=0, ev=None, skip=None, L=None, sp=1., lp=None, hp=40, pan=0., fi=.003, fo=None, bus="room"):
    """ev = the event in the file (s) whose onset falls on t; skip = no onset: from there, faded in over fi, starting at t. L = seconds kept. lev = loudest 50 ms, dB"""
    x = src(i, k); lp = lp or None      # dry cracks: no needle in the ear
    if skip is None: o = onset(x, ev); pre = min(o, int(.004 * SR * sp)); x = x[o - pre:]; t0 = t - pre / SR / sp
    else: x = x[int(skip * SR):]; t0 = t
    x = shape(x[:int((L or 99) * sp * SR) + SR // 10], sp, lp, hp); x = x[:int((L or 99) * SR)].copy(); a = min(len(x) // 2, max(24, int(fi * SR))); b = min(len(x) // 2, int((fo if fo else min(.12, len(x) / SR * .4)) * SR))
    x[:a] *= .5 - .5 * np.cos(np.pi * np.arange(a) / a); x[-b:] *= .5 + .5 * np.cos(np.pi * np.arange(b) / b); x *= db(lev - lvl(x)); x *= min(1, db(lev + 11) / abs(x).max()); put(x, t0, bus, pan); ROWS.append((round(t, 3), what, i + (f"#{k + 1}" if k or i in SH else ""), lev))
    if what.endswith("="): CUES.append((what[:-1], t))
_m = {}
def H(name, t): v = HITS_.get(name, t); return v[0] if isinstance(v, (list, tuple)) else v
BED = np.zeros((2, N))
def bed(i, k, a, b, lev, lp=None, hp=90, skip=0., pts=None, fi=.4, fo=.4):
    """a real ambience under a stretch of the film, looped with 0.6 s crossfades; lev = its RMS in dB; a pop of the fire stays under lev + 17"""
    x = shape(src(i, k)[int(skip * SR):], 1, lp, hp)[:int(24 * SR)]; X = int(.6 * SR); w = np.sqrt(np.linspace(0, 1, X)); y = x[:-X].copy(); y[:X] = y[:X] * w + x[-X:] * w[::-1]; n = int((b - a) * SR); e = env(y, .5); y = y / np.maximum(e / np.median(e), .5) ** .5
    o = int(a * SR); n = min(n, N - o); z = np.resize(y, n + 1500); z = z * db(lev) / rms(z); p = db(lev + 17); z = p * np.tanh(z / p); z *= db(lev) / rms(z); t = np.arange(n) / SR; g = np.sin(np.pi / 2 * np.clip(t / max(fi, 1e-4), 0, 1)) * np.sin(np.pi / 2 * np.clip((n / SR - t) / fo, 0, 1))
    if pts: g = g * db(np.interp(t + a, [p for p, _ in pts], [v for _, v in pts]))
    BED[0, o:o + n] += z[:n] * g; BED[1, o:o + n] += z[1401:1401 + n] * g; ROWS.append((round(a, 2), f"room bed to {b:.1f}", i + f"#{k + 1}", lev))

many = lambda n, d: list(v) if isinstance(v := HITS_.get(n, d), (list, tuple)) else [v]
def roll(what, i, t, d, lev, skip=0., k=0, sp=1., lp=None, hp=60, pan=0., pan1=None, pts=None, fi=.05, fo=.1, bus="room"):
    """a real recording that runs for d seconds (looped to and fro when it is too short) and moves from pan to pan1; lev = its RMS, pts = [(seconds after t, dB)]"""
    x = shape(src(i, k)[int(skip * SR):], sp, lp, hp); n = int(d * SR); x = x if len(x) >= n else np.resize(np.r_[x, x[::-1]], n); x = x[:n] * db(lev) / rms(x[:n]); q = np.arange(n) / SR; x *= np.clip(q / fi, 0, 1) * np.clip((d - q) / fo, 0, 1); x *= db(np.interp(q, *zip(*pts))) if pts else 1.
    p1 = pan if pan1 is None else pan1; m = int(.04 * SR); w = max(4 * m, n // 12 + 1)
    for a in range(0, n, w): z = x[max(0, a - m):a + w].copy(); a > 0 and z[:m].__imul__(np.linspace(0, 1, m)); a + w < n and z[-m:].__imul__(np.linspace(1, 0, m)); put(z, t + max(0, a - m) / SR, bus, pan + (p1 - pan) * a / n)
    ROWS.append((round(t, 3), f"{what} for {d:.1f} s", i, lev))

# ================= THE TICKING
IDX = json.load(open(HERE + "/sound/sources.json"))["ticks"]; TK = {b: np.zeros((2, N + SR)) for b in ("his", "hers", "wall")}; NT = dict(his=0, hers=0, wall=0)
def slot(m, k=0): x = load(f"{HERE}/sound/ticks.flac"); s = IDX[m]["slots"]; j = s[k % len(s)]; return x[j * SR // 4:(j + 1) * SR // 4]
def tk(x, t, bus, g, pan):
    i = int(round((t - .003) * SR)); n = min(len(x), N - i)
    if i < 0 or n <= 0: return
    th = (np.clip(pan, -1, 1) + 1) * np.pi / 4; TK[bus][0, i:i + n] += 1.414 * np.cos(th) * g * x[:n]; TK[bus][1, i:i + n] += 1.414 * np.sin(th) * g * x[:n]; NT[bus] += 1
def merge(layers, L=.16):
    y = np.zeros(int(L * SR))
    for m, k, sp, lp, l in layers: x = shape(slot(m, k), sp, lp, 120)[:len(y)]; y[:len(x)] += x * db(l - lvl(x))
    y[-480:] *= np.linspace(1, 0, 480); return y / db(lvl(y))
D0, D1 = C["down"][0], C["down"][-1]; DOWN = list(C["down"]) if len(C["down"]) > 2 else [D0 + i * (D1 - D0) / 6 for i in range(6)]
c_ = one; SI, LE, WH, TI, KO = c_("silence"), c_("letgo"), c_("wheel"), c_("tick"), c_("kitchenOut"); LO = c_("lightsOut")
# how near he is, 0 .. 1 (seconds, near): 0 = GONE
NEAR = [(0, .42), (S["2"], .38), (S["3a"], .45), (at("L03"), .4), (ve("L03"), .5), (S["4"], .62), (S["4"] + .5, .85), (S["4"] + 1.3, .35), (S["5a"] - .05, .06), (S["5a"], .5), (S["5b"], .45), (S["5b"] + .02, .22), (S["6"], .3), (S["6"] + .02, .5), (c_("slip"), .7), (ve("L07") - .1, .85), (ve("L07"), 1.), (S["8a"], 1.),
        (S["8a"] + .01, .16), (c_("stop"), .38), (S["8b"], .62), (c_("grip"), .75), (c_("sleeveUp"), .7), (c_("sleeveUp") + .3, .1), (ve("L09"), .09), (c_("release"), .16), (S["10"], .55), (S["10"] + .01, .22), (S["11"], .24), (c_("shadowOpens"), .28), (c_("tear") - .05, .75), (c_("tear"), .12), (SI - .02, .16), (SI, 0), (S["14"], 0),
        (S["14"] + .02, .2), (LO - .01, .2), (LO, 0), (S["15"] + .15, 0), (S["15"] + .2, .12), (S["16"], .62), (c_("shoe1"), .8), (S["17"], .85), (S["17"] + .02, .5), (c_("jump") - .02, .6), (c_("jump") - .01, .1), (S["18"], .07), (C["pullBack"][0], .09), (C["pullBack"][-1], .5), (S["19"], .5), (S["19"] + .02, .2), (c_("smileGoes"), .14), (S["20"] - .01, .05), (S["20"], 0), (S["21"], 0),
        (S["21"] + .02, .3), (c_("bell2") - .1, .16), (S["22"] - .02, .3), (S["22"], .5), (c_("fingers"), .85), (S["23"] - .03, 1.), (S["23"] - .005, 0), (S["26"] + .05, 0), (S["26"] + .1, .16), (S["27a"], .2), (S["27a"] + .02, .22), (S["27b"], .24), (S["27b"] + .02, .4), (S["28"] - .3, .55), (S["28"] - .01, .5), (S["28"], 0),
        (c_("fingersDoor") - .5, 0), (c_("fingersDoor") - .4, .05), (S["30"] - .02, .6), (S["30"], .3), (KO, .32), (S["31"] - .02, .5), (S["31"], .45), (D0, .5), (D1, .85), (at("L26"), .8), (ve("L26"), .85), (BLACK, 1.), (BLACK + .001, 0), (END, 0)]
MUFF = [(0, 0), (S["10"] - .01, 0), (S["10"], .85), (c_("shadowOpens"), .7), (c_("tear") - .02, .45), (c_("tear"), .8), (S["14"], .85), (S["15"], .85), (S["16"], .5), (S["17"], .55), (S["18"], .5), (C["pullBack"][0] + .3, .4), (C["pullBack"][-1], 0), (S["19"], 0), (S["19"] + .02, .6), (S["21"], .6), (S["21"] + .02, 0), (S["22"], .5), (c_("fingers"), .1), (S["23"], 0), (S["26"], .85), (S["27a"], .8), (S["27b"], .65), (S["28"], .5), (c_("fingersDoor"), .5), (S["30"], 0), (END, 0)]      # 1 = through floor, wood, glass, snow
CENTRE = [(0, -.3), (S["4"], .6), (S["4"] + .55, 0), (S["4"] + 1.4, -.8), (S["5a"] - .02, -.95), (S["5a"], 0), (S["6"], -.1), (S["8a"], 0), (S["8b"], -.3), (S["9"], -.25), (S["10"], 0), (S["15"], -.2), (S["16"], 0), (S["20"], 0), (S["21"], -.3), (S["22"], .1), (S["26"], .45), (S["27a"], 0), (S["28"], 0), (S["29"], .45), (S["30"], .3), (S["30"] + .02, -.55), (S["31"], -.35), (BLACK, 0)]
def curve(p): p = sorted(p, key=lambda q: q[0]); return [q[0] for q in p], [q[1] for q in p]
near = lambda t: np.interp(t, *curve(NEAR))
HIS = -12.5      # his bed at near = 1, loudest 0.4 s, dB K-weighted
def his(n=84):
    """a hundred watches out of step: ten you could count, twenty-six behind them, forty-eight far: each has its own real clock, rate, limp, pitch and place"""
    kinds = {k: [m for m in IDX if IDX[m]["kind"] == k and m != "w3"] for k in "wqc"}; nx, cx, mx = curve(NEAR), curve(CENTRE), curve(MUFF)
    for i in range(n):
        r = rng(f"watch{i}"); kd = "w" if i % 20 < 10 else "q" if i % 20 < 17 else "c"; m = kinds[kd][int(r.integers(len(kinds[kd])))]; per = {"w": r.uniform(.2, .42), "q": r.uniform(.86, 1.14), "c": r.uniform(.5, .85)}[kd]; limp = r.uniform(.44, .56) if kd != "q" else .5; sp = r.uniform(.8, 1.3)
        base, pw = ((0, 1.5) if i < 10 else (-8, 1.15) if i < 36 else (-15, .85)); base += r.uniform(-2.5, 2.5); pan = r.uniform(-.95, .95); dull = [(600, 0), (1200, -8), (2600, -22), (6000, -45)]; V = []
        for k in range(min(3, len(IDX[m]["slots"]))): x = shape(slot(m, k), sp, 11000 if i < 10 else 7500 if i < 36 else 5200, 260); x = x / db(lvl(x)); y = eq(x, dull); V.append((x, y / db(lvl(y)) * .75))
        t = r.uniform(0, per); k = 0
        while t < END:
            v = float(np.interp(t, *nx))
            if v > .004:
                mu = float(np.interp(t, *mx)); g = db(base + 20 * pw * np.log10(v)) * db(r.uniform(-1.2, 1.2)); p = np.interp(t, *cx) + pan * (1 - .55 * mu) * (.55 + .45 * v); x, y = V[k % len(V)]
                if mu < .98: tk(x, t, "his", g * (1 - mu) ** 1.3, p)
                if mu > .02: tk(y, t, "his", g * mu ** .7, p)
            t += per * 2 * (limp if k % 2 else 1 - limp) + r.uniform(-.002, .002); k += 1
    q = np.arange(N) / SR; z = np.array([1. if near(b) > .002 or near(b - .004) > .002 else 0. for b in np.arange(0, END, .001)]); gate = np.convolve(np.interp(q, np.arange(len(z)) * .001, z), np.ones(192) / 192, "same"); TK["his"][:, :N] *= gate; TK["gate"] = gate
    a = kw(TK["his"][:, :N]); e = np.convolve((a ** 2).sum(0), np.ones(4800) / 4800, "same"); a, b = int(ve("L07") * SR), int(S["8a"] * SR); TK["his"] *= db(HIS) / np.sqrt(e[a:b].mean()); TK["his"][:, :N] = limiter(TK["his"][:, :N], db(-4.5))[0]
HERS = merge([("q1", 0, .92, 9000, 0), ("c4", 0, .95, 4200, -1), ("q4", 0, .9, 3000, -6)]); WALL = merge([("c1", 0, .82, 2600, 0), ("c4", 2, .62, 2400, -2), ("q4", 1, .55, 3000, -5)], .24)
def hers():
    """on her second hand: the hand jumps on the whole second of the drawn dial, and that is shot t0 + 0, 1, 2 ..."""
    def run(a, b, lev, pan=0., t0=None, dull=False):
        t = a if t0 is None else t0; x = eq(HERS, [(500, 0), (1500, -6), (5000, -24)]) if dull else HERS
        while t < b - .02: t >= a - .001 and tk(x, t, "hers", db(lev(t) if callable(lev) else lev), pan); t += 1.
    run(0., S["2"], -18, .15); run(S["2"], S["3a"], -17); run(S["3a"], S["3b"], -23, .1); run(S["3b"], S["4"], -20); run(S["9"], S["10"], lambda t: -23 if t < c_("sleeveUp") else -17); run(S["10"], S["11"], -27, .2)
    run(S["14"], LO + .4, -23, .3); run(S["19"], S["20"], lambda t: -25 if t < c_("smileGoes") else -18, -.05); run(S["20"], S["21"], -11.5, -.45)
    x = many("ticks23", [S["23"] + k for k in range(9) if S["23"] + k < S["24"] - .4] + [S["24"]]); [tk(HERS, t, "hers", db(-11 + .8 * i), 0) for i, t in enumerate(x) if t < WH - .3]
    run(TI, S["29"], -9.5); run(TI, S["30"], -18, 0, TI + np.ceil(S["29"] - TI)); run(TI, S["31"], -24, .1, TI + np.ceil(S["30"] - TI)); run(S["31"], BLACK, lambda t: -21 + 3 * (t - S["31"]) / (BLACK - S["31"]), -.25)
def wall():
    """the wall clock, deeper: 0.45 s after hers, so the two never fall together"""
    o = H("wallOffset", .45)
    def run(a, b, lev, pan):
        t = a + o
        while t < b - .05: tk(WALL, t, "wall", db(lev), pan); t += 1.
    run(S["14"], S["15"], -20, -.2); run(S["19"], S["20"], -27, .3); run(S["20"], S["21"], -10.5, .5); t = S["17"]
    while t < one("jump") - .4: tk(WALL, t, "wall", db(-18), 0); t += 1.
    j = one("jump"); fx("THE MINUTE JUMPS=", "bv/latch", j, -13, sp=.62, L=.3, lp=3200, hp=70, bus="room"); tk(WALL, j, "wall", db(-7.5), 0); fx("the clock's wood", "pe/wood-table", j, -16, sp=.5, L=.35, lp=900)
def black(): x = HERS * db(-15); put(x * db(3), one("lastTick") - .003, "black"); ROWS.append((one("lastTick"), "ONE LAST TICK", "hers", -15))

# ================= THE SOUNDS, shot by shot
LEATHER = (0.02, .55, .95, 1.4, 1.95, 2.35, 2.75, 3.2)
def skin(t, lev, j=0, pan=0., sp=.8, L=.3, bus="dry"): fx("his leather skin", "bv/leather", t, lev, skip=LEATHER[j % 8], L=L, sp=sp, lp=3800, hp=180, fi=.02, fo=.12, pan=pan, bus=bus)
def links(t, lev, j=0, pan=0., L=.2, sp=1.): fx("watch bands", "bv/metal-links", t, lev, skip=.3 + .9 * (j % 9), L=L, sp=sp, lp=9000, hp=900, fi=.012, fo=.1, pan=pan)
def bell(t, lev, L=2.6, lp=5000): fx("CHURCH BELL=", "church-toll", t, lev, ev=2.55, L=L, sp=.92, lp=lp, hp=110, fo=1.2, pan=-.25, bus="far"); fx("the same bell, near", "church-toll", t, lev - 6, ev=2.55, L=L * .8, sp=.92, lp=min(lp, 2500), hp=110, fo=1., pan=-.25)
def sounds():
    # 1 - 4: the gap in the window
    for i in range(4): skin(one("unroll") + .12 * i, -30 + i, i, -.3)
    fx("her coat", "bv/jacket", .02, -34, skip=.2, L=.7, fi=.05, pan=.3); l = one("lay"); fx("a finger lies down on glass=", "hand-pat", l, -23, k=1, sp=.8, lp=2600); fx("glass answers", "bv/glass-one", l, -30, sp=.72, lp=4500, hp=300)
    ic = H("ice", l + .12); fx("ICE grows", "ice-crack-real", ic, -23, k=2, ev=.72, sp=1.25, L=.8, hp=500, fo=.3); fx("ice needles", "ice-crack-real", ic + .15, -27, k=0, skip=1.2, sp=1.5, L=.95, hp=900, fi=.1, fo=.4, pan=-.2)
    fx("her breath stops", "breath-scared", S["3a"] - .02, -31, k=0, skip=.3, L=.3, fi=.04, fo=.03, pan=.3, bus="dry")
    for i, t in enumerate(C["ring"]): skin(t, -27, i + 2, -.1 + .06 * i, L=.26)
    skin(LE, -25, 7, 0, L=.4); a = S["4"]; ps = H("carPass", a + .55)
    roll("ONLY SNOW pressed under the wheels", "bv/snow-deep", a, 2.35, -27, .3, sp=.42, lp=2600, hp=120, pan=.7, pan1=-.95, pts=[(0, -5), (ps - a, 3), (1.5, -6), (2.35, -22)], fi=.05, fo=.5); roll("snow creaks", "bv/snow-pass", a, 1.8, -33, 1.2, sp=.5, lp=4000, hp=400, pan=.5, pan1=-.9, pts=[(0, -4), (ps - a, 2), (1.8, -14)], fo=.4)
    roll("fingers along her coat", "bv/jacket", a + .15, .9, -31, .1, sp=.75, lp=5000, hp=300, pan=.4, pan1=-.3)
    bell(H("bell", min(one("bell"), S["5a"] - .72)), -19)
    # 5 - 7
    for i, t in enumerate(C["taps"]): fx("finger on the glass" + "=" * (i in (0, 4)), "bv/glass-one", t, -23 - 2 * (i % 4 != 3), sp=(.8, .86, .83, .74)[i % 4], lp=4200, hp=250, L=.2, pan=(-.3, -.1, .1, .3)[i % 4])
    p = H("pencilStops", S["5b"] + .5); roll("her pencil", "writing", S["5a"] + .9, p - S["5a"] - .9, -38, .5, lp=7000, hp=500, pan=.2, pts=[(0, -5), (S["5b"] - S["5a"] - .9, -4), (S["5b"] - S["5a"] - .88, 3)], fo=.02); fx("pencil put down", "v/varWood/wood_click3", p + .25, -33, sp=1.2, lp=4000, L=.12)
    a = one("armOut"); sl = one("slip"); e = S["7"]; st = many("arm", [a + .24 * i for i in range(int((e - a) / .24))])
    for i, t in enumerate(st): skin(t, -26 + 3 * i / len(st), i, -.3 + .5 * i / len(st), sp=.7, L=.34, bus="room"); i % 2 == 0 and fx("sleeve", "bv/jacket", t, -31, skip=.1 + .12 * (i % 8), L=.35, fi=.03, sp=.9)
    fx("THE SLEEVE slips back", "bv/jacket-2", sl, -23, skip=.1, L=.85, sp=.85, fi=.05, fo=.3)
    for i in range(9): links(sl + .08 + .13 * i, -28 + (i % 3), i, -.4 + .1 * i)
    pu = one("push"); skin(pu, -25, 3, .2, L=.4)
    for i in range(6): links(pu + .06 + .09 * i, -25 - i, i + 3, .3 - .12 * i, .22)
    fx("a clasp", "bv/clasp-2", pu + .5, -27, sp=1.3, L=.2, hp=600)
    # 8, 9: her front door
    s = one("stop"); a = S["8a"]; roll("she runs in the snow", "bv/snow-run", a, s - a + .02, -23, .05, pan=.6, pan1=.1, fi=.01, fo=.05); fx("she stops dead=", "steps-snow-real", s, -17, k=1, ev=1.2, L=.35, pan=.1); fx("her breath", "breath-panic", a + .08, -28, k=1, skip=.3, L=s - a, fi=.05, pan=.3, bus="dry"); fx("breath, held", "pe/inhale-2", s + .1, -29, skip=.02, L=.35, fi=.05, fo=.03, pan=.2, bus="dry")
    b = S["8b"]; roll("coat along the wall", "bv/jacket", b + .1, one("grip") - b - .15, -33, 0, sp=.8, hp=300, pan=.3, pan1=0.)
    for i, t in enumerate((b + .25, b + .75, b + 1.25, b + 1.7)): fx("small step", "steps-snow-real", t, -32, k=1, ev=(.5, 1.2, 1.9, 2.6)[i], L=.25, sp=.9, pan=.2); skin(t + .2, -34, i, -.4)
    g, u, r = one("grip"), one("sleeveUp"), one("release"); skin(g, -26, 1, -.1); fx("CUFF pushed up", "bv/jacket-2", u, -25, skip=.15, L=.45, fi=.03, fo=.15); links(u + .3, -30, 4); skin(r, -28, 6, -.1); fx("she breathes again", "breath-scared", r + .12, -30, k=1, skip=.02, L=.3, fi=.05, pan=.3, bus="dry")
    # 10 - 13: grandpa's word
    a = S["10"]; fx("spoon in a cup", "bv/tea-things", a + .03, -25, ev=.2, L=.5, pan=-.3); fx("the spoon stops", "spoon-cup", H("spoonStops", a + .5), -29, L=.45, pan=.1, lp=6000); fx("grandpa's hands on her shoulders", "bv/jacket", S["11"] + .06, -29, skip=.3, L=.4, fi=.02)
    t = one("tear"); fx("THE WINDOW torn open=", "chest-lid", t, -15, ev=1.08, L=.7, sp=.95, lp=6000); fx("its latch", "bv/latch", t - .07, -20, L=.25); fx("the panes rattle", "bv/shed-door", t + .04, -24, sp=1.25, L=.6, hp=500, lp=6500, fo=.3, pan=.3); fx("curtain", "cloth-flap", t + .1, -25, skip=.3, L=SI - t - .12, fi=.1, fo=.05, pan=-.3); fx("she leans out", "bv/jacket", t + .05, -27, skip=.4, L=.5, fi=.05)
    # 14 - 16: they lock the door
    a = S["14"]; p = one("pushDone"); d = p - a; roll("CUPBOARD over the floor", "chair-drag", a, d, -23, .9, sp=.62, lp=3200, hp=70, pan=-.35, pan1=.05, pts=[(0, 0), (d * .3, 2), (d * .4, -8), (d * .5, 1), (d * .8, 2), (d, -2)], fi=.02, fo=.04); roll("things in it", "bv/dresser", a + .1, d - .1, -30, 1.8, lp=4500, hp=150, pan=-.2, pan1=.1); fx("it stands=", "chest-lid", p, -19, ev=2.6, L=.5, sp=.7, lp=2200)
    fx("key in the door", "lock-turn", H("lock14", p + .28), -26, k=1, L=.35, sp=1., pan=.1); fx("the lights go out below", "bv/light-switch", LO, -29, sp=.7, L=.4, lp=2600)
    a, z = C["lift"]; fx("lift: the door of the cage=", "bv/gate-clank", a + .02, -13, ev=.14, L=.7, sp=.9, lp=5000, bus="far"); roll("OLD LIFT", "bv/lift-motor", a + .1, z - a, -22, .5, sp=1., lp=3800, hp=130, pan=-.1, pan1=.1, pts=[(0, -10), (.6, -3), (z - a - .35, 3), (z - a - .06, -20)], fi=.25, fo=.06); roll("rope and chain", "chain-mechanism", a + .3, z - a - .42, -31, 0, sp=.8, lp=4500, hp=500, pan=.2, pts=[(0, -6), (z - a - .4, 2)], fi=.2)
    for i, t in enumerate(many("floors", [a + 1.05, a + 2.1])): fx("passes a floor", "bv/latch", t, -23 + 2 * i, sp=.8, L=.35, lp=3500, bus="far")
    fx("THE LIFT STOPS=", "bv/gate-clank", z, -13, ev=.14, sp=.75, L=.8, lp=4000, bus="far"); fx("cage door open", "bv/lift-gate-open", z + .16, -23, skip=.3, L=.5, sp=1.1, fi=.05, lp=6000, bus="far")
    for i, k in enumerate(("shoe1", "shoe2")): t = one(k); fx("SHOE on stone=", "steps-stairs", t, -12 + i, ev=(.65, 2.1)[i], sp=.68, L=.5, lp=3800, hp=60, pan=(-.25, .25)[i]); fx("snow on it", "steps-snow-real", t + .02, -25, k=1, ev=1.2, sp=.8, L=.35, lp=5000, pan=(-.25, .25)[i]); fx("crumbs of snow", "steps-ice", t + .3, -32, skip=.95, L=.3, hp=900)
    fx("he leans on the door", "house-creak", H("doorPush", one("shoe2") + .42), -23, ev=4.25, sp=.75, L=.45, lp=3000, hp=90)
    # 17 - 20: ten past nine
    fx("they hold each other", "bv/jacket", S["17"] + .1, -33, skip=.1, L=.8, fi=.1, sp=.8); fx("shiver", "breath-scared", ve("L16") + .06, -33, k=1, skip=1.5, L=.35, fi=.05, bus="dry", pan=-.2)
    a = S["18"]; e = S["19"]; fx("they breathe out", "breath-slow", a + .02, -26, k=1, skip=4., L=.4, fi=.05, bus="dry"); q = ve("L17")
    fx("the family laughs", "pe/room-laugh", q - .1, -24, skip=.35, L=e - q + .1, fi=.25, fo=.35, lp=6000); fx("Tomek laughs", "pe/kids-laugh-1", q + .15, -26, skip=.25, L=1.5, fi=.05, fo=.3, pan=-.3); fx("a laugh that cries", "sob-woman", q + .5, -30, k=1, ev=1.05, L=1.4, fo=.3, pan=.25); fx("hugging", "bv/jacket", a + .35, -29, skip=0, L=1.2, fi=.1); fx("he jumps", "floorboards", q + .35, -28, k=1, ev=.75, L=.7, pan=-.3)
    fx("one crumb of snow", "steps-ice", H("crumb", C["pullBack"][-1] + .3), -25, ev=.52, sp=.9, L=.16, hp=500, pan=.3); fx("Tomek takes her wrist", "bv/jacket-2", S["19"] + .1, -32, skip=.3, L=.4, fi=.03)
    # 21, 22: it was there
    bell(one("bell2"), -12, 1.7, 1100); a, z = C["slide"]; f = one("fingers"); d = z - a
    roll("THE CUPBOARD by itself", "chair-drag", a, d + .04, -17, .9, sp=.55, lp=3600, hp=70, pan=.1, pan1=-.4, pts=[(0, 0), (d * .4, 2), (d * .5, -4), (d * .6, 2), (d, 4)], fi=.01, fo=.05); fx("the wood gives", "wood-crack", a + .02, -19, k=0, ev=.06, L=.35, sp=.7, lp=4000); fx("wood again", "wood-crack", a + d * .55, -21, k=1, ev=1.48, L=.35, sp=.7, lp=4000); roll("his soles slip", "bv/leather", a + .1, d - .1, -30, 0, sp=1.3, lp=5000, hp=500, pan=-.3)
    fx("THE DOOR", "door-creak-real", H("door22", z - .25), -18, k=0, skip=.08, L=1., sp=.8, lp=5000, fi=.02, fo=.2, pan=.2)
    for i in range(4): t = f + .12 * i; fx("a finger on the door", "taps-wood", t, -20 + i, skip=None, sp=.8, L=.14, lp=4500, hp=150, pan=.3 - .1 * i); links(t + .05, -24 + i, i, .2, .2)
    # 24, 25: she stops it
    fx("THE WHEEL RIPS OUT=", "bv/clasp", WH, -11, sp=1., L=.2, hp=3600, fo=.06, bus="dry"); fx("its little teeth", "bv/ratchet-short", WH, -14, sp=1., L=.17, hp=3800, fo=.05, bus="dry"); fx("the spring", "piano-string-hit", WH + .005, -14, sp=.8, L=.2, hp=60, lp=700, fo=.08, bus="dry"); fx("and the body of it", "chest-lid", WH, -10, ev=2.6, sp=.7, L=.24, lp=650, fo=.08, bus="dry")
    f = one("feel"); skin(f, -34, 2, -.1, sp=.7); skin(f + .3, -35, 5, .1, sp=.7)
    for i, t in enumerate(C["taps2"]): fx("he TAPS on the glass=", "bv/glass-one", t, -17 - i, sp=.9, lp=7000, hp=300, bus="dry")
    b = one("back"); fx("the arm goes back", "bv/jacket", b, -35, skip=0, L=.6, sp=.7, fi=.1, pan=-.3); fx("she breathes out", "breath-slow", b + .1, -29, k=1, skip=3.75, L=.5, fi=.1, fo=.2, pan=.2, bus="dry")
    # 26 - 28: the years
    fx("watch into the tin=", "bv/small-metal", one("layIn"), -23, sp=.9, L=.4, lp=6500); fx("LID=", "bv/tin", one("lidShut"), -20, L=.35, lp=6500); fx("KEY=", "bv/ratchet-short", one("keyTurn"), -23, sp=.75, L=.4, lp=6000); fx("the lock", "bv/latch", one("keyTurn") + .2, -23, sp=1.3, L=.2)
    a = S["27a"]; h = H("snowball", a + .9); fx("throws", "pe/stick-air-2", h - .28, -29, sp=.9, L=.25, pan=.4); fx("SNOWBALL on the car=", "steps-snow-real", h, -20, k=1, ev=3.2, sp=.75, L=.35, lp=5000, pan=-.1); fx("children", "bv/kids", a + .02, -27, skip=1.0, L=S["28"] - a, fi=.1, fo=.12, lp=5000, bus="far", pan=.3); fx("a boy laughs", "pe/kids-laugh-1", h + .25, -28, skip=1.2, L=.9, fi=.03, bus="far", pan=.5)
    fx("a mitten, wool", "bv/jacket-2", S["27b"] + .3, -32, skip=.2, L=.7, sp=1.1, fi=.1, hp=400); skin(H("fingerBends", S["27b"] + 1.35), -29, 4, -.1, sp=.65, L=.4)
    a = S["28"]; fx("he winds it", "bv/watch-wind-slow", a + .02, -31, skip=.1, L=.7, lp=8000, fo=.1); w = H("wheelIn", ve("L23") - .02); fx("THE WHEEL goes back in=", "bv/clasp-2", w, -20, sp=1.25, L=.2, hp=400); fx("click", "music-box-wind", w + .015, -23, k=1, ev=.66, L=.15, hp=500)
    # 29, 30
    f = one("fingersDoor")
    for i in range(4): t = f + .3 * i; fx("a finger on the door frame", "taps-wood", t, -31 + 1.5 * i, sp=.7, L=.14, lp=3000, hp=150, pan=.5); skin(t + .05, -33 + i, i, .5, sp=.7)
    fx("she swallows it", "breath-scared", S["29"] + .15, -31, k=1, skip=1.5, L=.4, fi=.05, bus="dry"); a = S["30"]; fx("front door", "chest-lid", a + .02, -24, ev=2.6, sp=.85, L=.5, lp=3500, pan=.15)
    for i, t in enumerate(many("boySteps", [a + .2 + .42 * i for i in range(6) if a + .2 + .42 * i < S["31"] - .15])): fx("he stamps through the snow", "steps-snow-real", t, -23, k=1, ev=(.5, 1.2, 1.9, 2.6, 3.2, 3.9)[i % 6], sp=1.12, L=.33, pan=.2 - .08 * i)
    fx("LIGHT SWITCH=", "bv/light-switch", KO, -19, L=.4, lp=6000, pan=.4)
    # 31: the window goes down, all the way
    fx("the glass starts", "bv/gate-clank", D0, -24, sp=1.4, L=.25, lp=3500, hp=200, pan=-.35)
    for i, t in enumerate(DOWN):
        n = (DOWN + [D1])[i + 1] - t; n = n if n > .1 else .3; j = i * 5 / max(5, len(DOWN) - 1); fx("GLASS slides down a step" + "=" * (j == 0), "bv/car-window", t, -19 + j * .5, skip=.75 + .3 * j, L=n * .72, sp=.8, lp=5500, hp=110, fi=.012, fo=.06, pan=-.35); fx("small cog wheels", "bv/watch-wind", t, -23 + j * .5, skip=.02 + .1 * j, L=n * .6, sp=.55, lp=7000, hp=300, fi=.008, fo=.05, pan=-.25); fx("the cog holds", "bv/clasp-2", t + n * .72, -25 + j * .5, sp=.9, L=.16, lp=6000, pan=-.3)
    fx("the glass is gone=", "bv/gate-clank", D1, -10.5, ev=.14, sp=.9, L=.4, lp=3000, pan=-.35); [skin(t, -28, j, -.4, sp=.65, L=.4) for j, t in enumerate((D0 + .4, D0 + 1.1, D1 - .2))]
    fx("one cog turns with his mouth", "bv/watch-wind-slow", at("L26") - .22, -27, skip=2.4, L=.2, sp=.6, pan=-.2); fx("the boy's sleeve", "bv/jacket-2", one("looks"), -25, skip=.15, L=.45, fi=.02, fo=.15, pan=.35)

def beds():
    W = lambda a, b, l, **q: bed("wind-grass", 0, a, b, l, **q); G = lambda a, b, l, **q: bed("wind-howl", 0, a, b, l, hp=170, **q)
    W(0, S["5a"], -42, lp=3000, fi=.003, fo=.1); G(0, S["5a"], -41, lp=2500, fi=.003, fo=.1); bed("bv/class", 0, S["5a"], S["6"], -39, lp=1500, hp=250, fi=.04, fo=.05, pts=[(S["5a"], -3), (S["5b"], -1), (S["5b"] + .02, 4)]); W(S["5a"], S["8a"], -44, lp=2500, fi=.05, fo=.03); W(S["8a"], S["10"], -40, lp=3200, fi=.03, fo=.05); G(S["8a"], S["10"], -40, skip=3, lp=2500, fi=.03, fo=.05)
    t = one("tear"); bed("bv/kettle", 0, S["10"], t, -37, hp=250, lp=6000, fi=.05, fo=.05); bed("wind-gust", 0, t, SI, -25, hp=160, lp=6000, fi=.04, fo=.02); bed("wind-window", 0, t, SI, -29, hp=250, fi=.08, fo=.02)
    G(S["14"], S["15"], -45, skip=2, lp=1200, fi=.05); bed("wind-whistle", 0, S["15"], S["17"], -40, hp=250, lp=2500, fi=.1, fo=.05); G(S["17"], S["19"], -47, lp=1200, fi=.05, fo=.3); W(S["21"], S["22"], -40, lp=3000, fi=.03, fo=.05); G(S["21"], S["22"], -39, skip=5, lp=2500, fi=.03, fo=.05); bed("wind-whistle", 1, S["22"], S["23"], -33, hp=200, lp=3000, fi=.2, fo=.02)
    W(S["26"], S["27a"], -46, lp=1500, fi=.2, fo=.1); W(S["27a"], S["28"], -39, lp=3500, fi=.05, fo=.05); bed("bv/kettle", 0, S["28"], S["30"], -43, skip=1, hp=250, lp=5000, fi=.05, fo=.05, pts=[(S["28"], 0), (S["28b"], 0), (S["28b"] + .02, -9), (S["29"], -9), (S["29"] + .02, 0), (one("fingersDoor"), 0), (S["30"], -8)])
    W(S["30"], BLACK, -40, lp=3000, fi=.05, fo=.01); G(S["30"], BLACK, -39, skip=4, lp=2500, fi=.05, fo=.01)

VOICE = {"N": -14.5, "D": -14.2, "L": -15., "G": -14.8, "T": -15.2, "B": -14.8, "O": -15.2}; UP = {"L12": 1., "L13": -.5}                       # K-weighted active level per speaker
def voices():
    """he stands close and dry, a little low room under him; L13 = nothing but the voice, no room, at her ear; L12 is shouted into the yard"""
    dry = np.zeros((2, N + SR)); wet = {k: np.zeros(N + SR) for k in ("small", "low", "yard")}; ir = {"small": room(.35, 3000, "vo", .008, .8), "low": np.array([eq(c, [(60, -20), (110, 0), (420, 0), (900, -14), (3000, -40)]) for c in room(.5, 900, "low", .012, .7)]), "yard": room(1.3, 2200, "vyard", .05, .6)}
    for k, l in LN.items():
        x = load(VO + k + ".wav"); q = l["who"]; ok = abs(len(x) / SR - l["dur"]) < .02; ok or print(f"WARN {k}: the take is {len(x) / SR:.2f} s, timing.json says {l['dur']:.2f}: run make-timing.py")
        x = eq(x, {"N": [(30, -40), (70, -6), (110, 0), (20000, 0)], "D": [(30, -40), (55, -5), (85, 0), (20000, 0)], "G": [(30, -40), (70, -6), (110, 0), (20000, 0)]}.get(q, [(60, -40), (120, -7), (175, 0), (20000, 0)]))
        n = int(.006 * SR); x = x.copy(); x[:n] *= .5 - .5 * np.cos(np.pi * np.arange(n) / n); x[-n:] *= np.linspace(1, 0, n); m = env(x, .02) > .08 * env(x, .02).max(); x *= db(VOICE[q] + UP.get(k, 0) - dB(rms(kw(x)[m]))); i = int(round(l["at"] * SR)); x = x[:N + SR - i]; pan = {"L13": -.42}.get(k, 0); th = (pan + 1) * np.pi / 4; dry[0, i:i + len(x)] += 1.414 * np.cos(th) * x; dry[1, i:i + len(x)] += 1.414 * np.sin(th) * x
        b, g = ("small", -99) if k == "L13" else ("yard", -13) if k == "L12" else ("low", 0) if q == "D" else ("small", -24 if q == "N" else -17); q_ = rms(x) / rms(conv(x, ir["low"][0])) * db(-12) if b == "low" else db(g) * 1.4; wet[b][i:i + len(x)] += x * q_
    return (dry + sum(np.array([conv(wet[b], ir[b][c])[:N + SR] for c in (0, 1)]) for b in wet))[:, :N]
QUIET = [("13 all music stops", SI + .12, at("L13") - .03), ("13 her ear", at("L13"), ve("L13") + .02), ("24 after the hit", WH + .4, S["25"]), ("25 before he feels for it", S["25"], one("feel") - .03), ("black", BLACK + .3, one("lastTick") - .02), ("the end", one("lastTick") + .4, END)]
def glide(g, a, r):
    """a gain curve that goes down over a s before it is needed and comes back over r s"""
    h = 96; q = g[::h].copy(); n = len(q); ka, kr = np.exp(-h / SR / (a / 2.5)), np.exp(-h / SR / (r / 2.5)); f = q.copy()
    for i in range(1, n): f[i] = min(q[i], 1 - (1 - f[i - 1]) * kr) if q[i] >= f[i - 1] else q[i]
    b = f.copy()
    for i in range(n - 2, -1, -1): b[i] = min(f[i], 1 - (1 - b[i + 1]) * ka)
    k = 5; b = np.convolve(np.r_[[b[0]] * k, b, [b[-1]] * k], np.hanning(2 * k + 1) / np.hanning(2 * k + 1).sum(), "valid"); return np.interp(np.arange(N), np.arange(n) * h, b)
def limiter(y, ceil):
    """look-ahead true-peak limiter: 4x oversampled peaks, 3 ms ahead, 90 ms back"""
    n = y.shape[1]; pk = np.zeros(n)
    for c in y:
        for a in range(0, n, 1 << 18):
            q0, q1 = max(0, a - 256), min(n, a + (1 << 18) + 256); z = c[q0:q1]; m = 1 << int(np.ceil(np.log2(len(z) + 8))); Z = np.fft.rfft(z, m); up = np.abs(np.fft.irfft(np.r_[Z, np.zeros(2 * m - len(Z) + 1)], 4 * m)[:4 * len(z)] * 4).reshape(-1, 4).max(1); s, e = a - q0, min(n, a + (1 << 18)) - q0; pk[q0 + s:q0 + e] = np.maximum(pk[q0 + s:q0 + e], up[s:e])
    g = np.minimum(1, ceil / np.maximum(pk, 1e-9)); L = int(.003 * SR); f = np.minimum.reduce([np.r_[g[d:], np.ones(d)] for d in range(0, L, 12)] + [np.r_[np.ones(6), g[:-6]]]); h = 24; q = f[:len(f) // h * h].reshape(-1, h).min(1); k = np.exp(-h / SR / .035)
    for i in range(1, len(q)): q[i] = min(q[i], 1 - (1 - q[i - 1]) * k)
    q = np.minimum(q, np.r_[q[1:], 1]); s = np.interp(np.arange(n), np.arange(len(q)) * h + h / 2, q); w = np.hanning(2 * (L // 2) + 1); w /= w.sum(); s = np.minimum(1, np.convolve(np.pad(s, L // 2, mode="edge"), w, "valid")); return y * s, s
def ebu(p): t = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr.rsplit("Summary:", 1)[1]; g = lambda k: float(t.split(k, 1)[1].split()[0]); return g("I:"), g("Peak:"), g("LRA:")
BAND = lambda y: eq(y, [(700, -60), (950, -3), (1050, 0), (3800, 0), (4200, -3), (5500, -60)])                      # 1-4 kHz
def main():
    SCORE = DIR + "score.wav"; os.makedirs(DIR, exist_ok=True); dep = [HERE + "/" + f for f in ("score.py", "timing.json", "hits.json") if os.path.exists(HERE + "/" + f)]
    if not os.path.exists(SCORE) or os.path.getmtime(SCORE) < max(map(os.path.getmtime, dep)): subprocess.run([sys.executable, HERE + "/score.py", SCORE], check=True, stdout=None if CHECK else subprocess.DEVNULL)
    mus = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", SCORE, "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float).reshape(-1, 2).T.copy(); assert mus.shape[1] == N
    his(); hers(); wall(); sounds(); beds(); black(); V = voices(); R, F = room(.45, 2800, "sfx", .01, .9), room(1.2, 1500, "yard", .03, .3); X = FX["dry"].copy()
    for b, h, g in (("room", R, .14), ("far", F, .45)): m = FX[b].mean(0); X += FX[b] * (1 - g * .3) + np.array([conv(.6 * FX[b][c] + .4 * m, h[c])[:X.shape[1]] for c in (0, 1)]) * g
    X = X[:, :N]; K = TK["his"][:, :N]; m = K.mean(0); K = K + np.array([conv(.6 * K[c] + .4 * m, R[c])[:N] for c in (0, 1)]) * .10; K = K * TK["gate"]; H1 = (TK["hers"] + TK["wall"])[:, :N]; H1 = H1 + np.array([conv(H1[c], R[c])[:N] for c in (0, 1)]) * .05
    # ---- the words push the music down (a little ahead, back in the pauses), the middle band more than the edges
    v = env(V.mean(0), .03); act = 1 - glide(1 - np.where(v > db(-34), 1., 0.), .10, .28); band = lambda y: np.array([eq(c, [(20, -60), (160, -40), (300, -2), (420, 0), (3600, 0), (5000, -5), (9000, -40), (20000, -60)]) for c in y]); mm = band(mus); mus = mm * db(-7 * act) + (mus - mm) * db(-3.5 * act); X *= db(-4 * act); bd = BED * db(-2 * act); K = K * db(-5 * act); H1 = H1 * db(-2 * act)
    # ---- where the film holds its breath NOTHING rings on: 13, and after the hit in 24
    for a, b, f in ((SI, at("L13") - .0, .03), (at("L13"), ve("L13") + .03, .01), (WH + .22, S["25"], .10)):
        z = np.clip(np.minimum((tt - a) / f, (b - tt) / .01 + 1), 0, 1); q = db(-90 * z); mus *= q; X *= q; bd *= q; K *= q; H1 *= q
    # ---- cut to black: everything off, a little of the room's own echo; then ONE tick
    edge = .5 + .5 * np.cos(np.pi * np.clip((tt - BLACK) / .008, 0, 1)); ir = room(.3, 2400, "sfx", .004, 1.); st = {"voice": V, "music": mus, "his": K, "hers+wall": H1, "sfx": X, "bed": bd}; m = sum(st.values()) * edge; i0 = int((BLACK - .5) * SR); tail = np.zeros((2, N))
    for c in (0, 1): z = conv(m[c, i0:], ir[c]); tail[c, i0:] = z[:N - i0]
    tail *= (tt >= BLACK) * np.clip((one("lastTick") - .08 - tt) / .2, 0, 1) ** 2 * np.clip((tt - BLACK) / .006, 0, 1) * .08; st = {k: v * edge for k, v in st.items()}; L_ = FX["black"][:, :N]; st["hers+wall"] = st["hers+wall"] + L_ + np.array([conv(L_[c], ir[c])[:N] for c in (0, 1)]) * .06
    # ---- one pass per line: in the plain level, the K-weighted level and 1-4 kHz everything stays 7.3 dB under the words; whatever is loudest there goes down first
    rest = [k for k in st if k != "voice"]; meas = (lambda y: y, kw, lambda y: np.array([BAND(c) for c in y])); EN = {k: [f(st[k]) for f in meas] for k in st}; G = {k: np.ones(N) for k in rest}; PULL = {}
    for k, l in LN.items():
        i, j = int(l["at"] * SR), int(l["voEnd"] * SR); w = {s: [float((EN[s][q][:, i:j] ** 2).mean()) for q in range(3)] for s in st}; g = {s: 0. for s in rest}
        for it in range(200):
            tot = [sum(w[s][q] * db(2 * g[s]) for s in rest) for q in range(3)]; mar = [10 * np.log10(w["voice"][q] / (tot[q] + 1e-15)) for q in range(3)]; q = int(np.argmin(mar))
            if mar[q] >= 7.8: break
            s = max(rest, key=lambda s: w[s][q] * db(2 * g[s])); g[s] -= .5
        PULL[k] = {s: round(x, 1) for s, x in g.items() if x < 0}
        for s in rest: G[s] *= db(g[s] * np.clip(np.minimum((tt - l["at"] + .07) / .06, (l["voEnd"] + .10 - tt) / .10), 0, 1))
    stems = {k: st[k] * G.get(k, 1.) for k in st}; mix = sum(stems.values()) + tail; f = int(.002 * SR); mix[:, :f] *= np.linspace(0, 1, f); mix[:, -480:] *= np.linspace(1, 0, 480); gain = 0.
    for it in range(4):
        y, red = limiter(mix * db(gain), db(-1.35)); wav(OUT, y); I, P_, LRA = ebu(OUT)
        if abs(I + 14) < .06: break
        gain += -14 - I
    k24 = np.clip(np.round(y * 8388607), -8388608, 8388607).astype("<i4"); subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", "-bitexact", OUT], input=(k24 * 256).T.astype("<i4").tobytes(), check=True); I, P_, LRA = ebu(OUT)
    json.dump(dict(cues=CUES, sounds=sorted(ROWS)), open(DIR + "cues.json", "w"), indent=0, default=float); print(f"{OUT}  {y.shape[1] / SR:.3f} s   I {I:.1f} LUFS  true peak {P_:.1f} dBTP  LRA {LRA:.1f}  gain {gain:+.1f} dB, limiter at most {dB(red.min()):.1f} dB at {red.argmin() / SR:.2f} s, over 3 dB for {float((red < .708).mean() * END):.2f} s   {len(ROWS)} sounds, ticks: {NT}")
    if CHECK: check(y, {k: v * db(gain) for k, v in stems.items()}, red, I, P_, PULL)
def check(y, st, red, I, P_, PULL):
    bad = []; say = lambda n, ok, t: (print(("ok   " if ok else "FAIL ") + n + ": " + t), ok or bad.append(n)); rest = sum(st[k] for k in st if k != "voice") * red; V = st["voice"] * red; bR, bV = (np.array([BAND(c) for c in z]) for z in (rest, V)); kR, kV = kw(rest), kw(V)
    say("length", y.shape[1] == int(round(END * SR)), f"{y.shape[1]} samples"); say("loudness", abs(I + 14) <= .3, f"{I:.1f} LUFS"); say("true peak", P_ <= -1, f"{P_:.1f} dBTP"); print("line  who  voice dBFS   over the rest: plain / K-weighted / 1-4 kHz    pulled down there"); lo = 99
    for k, l in LN.items(): i, j = int(l["at"] * SR), int(l["voEnd"] * SR); r = [min(99, dB(rms(a[:, i:j])) - dB(rms(b[:, i:j]))) for a, b in ((V, rest), (kV, kR), (bV, bR))]; lo = min(lo, *r); print(f"{k}   {l['who']}   {dB(rms(V[:, i:j])):6.1f}       {r[0]:5.1f} / {r[1]:5.1f} / {r[2]:5.1f}      {PULL[k] or ''}")
    say("every line over the rest", lo >= 6, f"least {lo:.1f} dB (limit 6)"); x = st["sfx"].mean(0) * red; e = env(x, .002); err = []
    for n, t in CUES:
        i = int(round(t * SR)); h = 48; w = np.arange(max(192, i - 60 * h), min(i + 61 * h, N - 600), h); up = 20 * np.log10((e[w + 96] + 3e-4) / (np.array([e[max(0, j - 192):j - 48].mean() for j in w]) + 3e-4)); up *= np.clip(e[np.minimum(w + 480, N - 1)] / max(e[i:i + 1920].max(), 1e-9), .05, 1); err.append((n, t, (w[int(np.argmax(up))] - i) / SR * 1000))
    far = [q for q in err if abs(q[2]) > 33]; say(f"onset of {len(err)} main cues within 33 ms", len(far) == 0, " ".join(f"{n}@{t:.2f}:{q:+.0f}" for n, t, q in far) or f"largest {max(abs(q[2]) for q in err):.0f} ms")
    Q = [(n, a, b, dB(rms(rest[:, int(a * SR):int(b * SR)]))) for n, a, b in QUIET]; print("silences, dBFS: " + "; ".join(f"{n} ({a:.2f}-{b:.2f}) {l:.0f}" for n, a, b, l in Q)); say("silences are quiet", max(q[3] for q in Q) <= -50, "limit -50 dBFS")
    z = st["his"]; off = [(a, b) for a, b in ((SI + .03, S["14"]), (LO + .03, S["15"] + .1), (S["20"] + .03, S["21"]), (S["23"] + .03, S["26"]), (S["28"] + .03, one("fingersDoor") - .5), (BLACK + .03, END))]; say("his ticking is GONE where he is not", max(dB(rms(z[:, int(a * SR):int(b * SR)])) for a, b in off) < -70, "13, lights out in 14, 20, 23-25, 28, black")
    hs, ht = drones(rest); say("no hum in music + effects + bed", hs <= 1.5, f"longest standing 50-120 Hz tone {hs:.1f} s at {ht:.1f} s"); J = abs(np.diff((st["music"] + st["sfx"] + st["bed"]) * red, axis=1, prepend=0)).max(0); say("no click besides the watches", J.max() < .5 and abs(y[:, 0]).max() < .002 and abs(y[:, -1]).max() < 1e-4, f"largest sample jump in music + effects + bed {J.max():.2f} at {J.argmax() / SR:.2f} s (a tick is a click by itself: left out)")
    names = [k for k in st]; L = lambda n, p, q: 10 * np.log10((kw(st[n][:, int(p * SR):int(q * SR)]) ** 2).sum(0).mean() + 1e-12); print("LUFS per shot  " + " / ".join(names)); print(" | ".join(f"{s['shot']} " + "/".join("-" if L(n, s["t0"], min(s["t1"], BLACK)) < -60 else f"{L(n, s['t0'], min(s['t1'], BLACK)):.0f}" for n in names) for s in T["shots"]))
    pk = lambda n, t: dB(abs(st[n][:, int(max(0, t - .01) * SR):int((t + .09) * SR)]).max()); weak = [(n, t, pk("sfx", t) - pk("music", t)) for n, t in CUES]; print("main cues less than 3 dB over the music: " + (" ".join(f"{n}@{t:.1f}:{q:+.0f}" for n, t, q in weak if q < 3) or "none")); print("CHECK " + ("FAIL: " + ", ".join(bad) if bad else "PASS")); sheet(y, st, err)
def sheet(y, st, err):
    import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
    f, ax = plt.subplots(8, 1, figsize=(20, 19), gridspec_kw=dict(height_ratios=[2, 1.2] * 4)); m = y.mean(0)[::2]; W = 25
    for r in range(4):
        a, b = r * W, min((r + 1) * W, END); p, q = ax[2 * r], ax[2 * r + 1]; p.specgram(m[int(a * SR / 2):int(b * SR / 2)] + 1e-9, NFFT=2048, Fs=SR / 2, noverlap=1640, cmap="magma", vmin=-125, vmax=-35, xextent=(a, b)); p.set_yscale("log"); p.set_ylim(40, 11000); p.set_xlim(a, a + W); q.set_xlim(a, a + W); q.set_ylim(-60, 0); z = abs(y[:, int(a * SR):int(b * SR)]).max(0); z = z[:len(z) // 480 * 480].reshape(-1, 480).max(1); q.fill_between(a + np.arange(len(z)) * .01, -60, -60 + 25 * z, color="#c9b8a0", lw=0)
        for s in T["shots"]:
            if a <= s["t0"] < b: p.axvline(s["t0"], color="w", lw=.6, alpha=.6); q.axvline(s["t0"], color="k", lw=.5, alpha=.4); p.text(s["t0"] + .04, 7600, s["shot"], color="w", fontsize=11, weight="bold")
        for k, l in LN.items():
            if a <= l["at"] < b: q.axvspan(l["at"], l["voEnd"], color="#e8e8e8", zorder=0); q.text(l["at"], -6, k, fontsize=8)
        for n, c in (("bed", "#999999"), ("music", "#7a3fbf"), ("sfx", "#d9480f"), ("his", "#111111"), ("hers+wall", "#2b8a3e"), ("voice", "#1c7ed6")): h = 2400; z = (kw(st[n]) ** 2).sum(0)[:N // h * h].reshape(-1, h).mean(1); q.plot((np.arange(len(z)) + .5) * h / SR, 10 * np.log10(z + 1e-9), color=c, lw=1.2, label=n)
        for n, t, _ in err:
            if a <= t < b: q.plot([t], [-2], "v", color="k", ms=4)
        q.grid(alpha=.3); q.legend(loc="upper right", fontsize=8, ncol=6)
    plt.tight_layout(); out = (SHEETS if os.path.isdir(SHEETS) else DIR) + "/sound.jpg"; plt.savefig(out, dpi=60); print(out)
if __name__ == "__main__": main()
