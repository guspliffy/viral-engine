#!/usr/bin/env python3
"""The rake or the broom (Pesta): the sound mix, 1x clock, 48 kHz stereo, exactly timing.json `end`. Player and checks from tailypo-mix.py.
  python3 storyboards/series/legend/pesta/pesta-mix.py [--no-check] [out.wav]      -> out/pe/pesta-mix.wav; prints the proof, draws <SHEETS>/sound.jpg (or out/pe/mix/sound.jpg). Runs score.py first when the score is older than its inputs.
TIMES: timing.json, and hits.json ({ name: seconds }, the scene writers' real picture hits) when it exists: a name there wins (H(name, my guess)). All names: SOUND-PLAN.md.
MOTIFS, each ONE rendered buffer so that the ear learns it: tock() rake on wood / on snow; scrape() the rake pulled over boards; twigs() the turned broom: hiss, dead stop, twigs swing on; swish() THE STROKE (22 and on the black); hem() the wooden shoes on her hem; air() pulled into her face; eye() rolls; cluck() bird, and the girl = the same hens, higher; alarm() = her scream, a real hen's alarm call.
Every effect is laid by its ONSET. No hum, no kenney/, no banned id. Seeded, no clock: same input = same samples."""
import sys, os, json, subprocess, zlib
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.dont_write_bytecode = True
from score import SR, N, ROOT, T, C, LN, S, E, END, HITS_, db, eq, conv, room, kw, rd as vsco, rng, wd, ve, at, wav, drones
OUT = next((a for a in sys.argv[1:] if not a.startswith("--")), ROOT + "/out/pe/pesta-mix.wav"); CHECK = "--no-check" not in sys.argv; DIR = ROOT + "/out/pe/mix/"; VO = ROOT + "/out/pe/vo/"; BLACK = C["black"]; SHEETS = "/mnt/project-files/videos/folklore-legend/pesta/sheets"
SHELF = json.load(open(ROOT + "/assets/sfx/horror-shelf.json")); SH = {s["id"]: s for s in SHELF["sounds"]}; tt = np.arange(N) / SR; dB = lambda x: 20 * np.log10(max(float(x), 1e-9)); rms = lambda x: float(np.sqrt((x ** 2).mean()))
_f = {}
def load(p, res=None):
    k = (p, res)
    if k not in _f: _f[k] = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
    return _f[k]
def src(i, k=0):
    """shelf id + take | sel/<file> = assets/sfx/selkie | pe/<file> = sound/ beside this file | v/<file> = VSCO 2 CE"""
    if i.startswith("sel/"): return load(f"{ROOT}/assets/sfx/selkie/{i[4:]}.flac")
    if i.startswith("pe/"): return load(f"{HERE}/sound/{i[3:]}.flac")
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
    x = src(i, k); lp = lp or (6500 if i in ("lt-comb", "tm-lick") else None)      # dry cracks: no needle in the ear
    if skip is None: o = onset(x, ev); pre = min(o, int(.004 * SR * sp)); x = x[o - pre:]; t0 = t - pre / SR / sp
    else: x = x[int(skip * SR):]; t0 = t
    x = shape(x[:int((L or 99) * sp * SR) + SR // 10], sp, lp, hp); x = x[:int((L or 99) * SR)].copy(); a = min(len(x) // 2, max(24, int(fi * SR))); b = min(len(x) // 2, int((fo if fo else min(.12, len(x) / SR * .4)) * SR))
    x[:a] *= .5 - .5 * np.cos(np.pi * np.arange(a) / a); x[-b:] *= .5 + .5 * np.cos(np.pi * np.arange(b) / b); x *= db(lev - lvl(x)); x *= min(1, db(lev + 11) / abs(x).max()); put(x, t0, bus, pan); ROWS.append((round(t, 3), what, i + (f"#{k + 1}" if k or i in SH else ""), lev))
    if what.endswith("="): CUES.append((what[:-1], t))
_m = {}
def buf(key, L, layers, tail=.06):
    """a motif: layers = (id, take, second in the file whose onset is the hit | None, speed, low-pass, dB, seconds after the hit it starts); normalised to a loudest 50 ms of 0 dB; returns (samples, sample of the hit)"""
    if key not in _m:
        o0 = int(.1 * SR); y = np.zeros(o0 + int(L * SR))
        for i, k, ev, sp, lp, l, dt in layers: x = src(i, k); o = onset(x, ev); x = shape(x[max(0, o - int(.004 * SR)):o + int(L * sp * SR)], sp, lp, 45).copy(); q = min(len(x) // 3, int(tail * SR)); x[-q:] *= np.linspace(1, 0, q) ** 2; x *= db(l - lvl(x)); a = o0 + int(dt * SR); x = x[:len(y) - a]; y[a:a + len(x)] += x
        y[-400:] *= np.linspace(1, 0, 400); _m[key] = (y / db(lvl(y)), o0)
    return _m[key]
def lay(name, b, t, lev, pan, bus, cue=False): y, o = b; y = y * db(lev); y *= min(1, db(lev + 11) / abs(y).max()); put(y, t - o / SR, bus, pan); ROWS.append((round(t, 3), name, "motif", lev)); cue and CUES.append((name, t))
def tock(t, lev, how="wood", pan=.1, bus="room", cue=True):
    """RAKE TOOTH ON WOOD: a real hard wood hit, slowed, with a dull block under it; on snow the same tooth, dull, with the crust breaking"""
    b = buf("tock", .42, [("pe/wood-2", 0, None, .62, 5200, 0, 0), ("pe/wood-table", 0, None, .55, 1100, -3, 0), ("v/varWood/wood_click3", 0, None, .5, 4000, -8, .003)]) if how == "wood" else buf("tock snow", .4, [("pe/wood-2", 0, None, .56, 900, 0, 0), ("pe/wood-table", 0, None, .5, 600, -3, 0), ("steps-snow-real", 1, 5.26, 1.1, 5000, -7, .004)])
    lay("TOCK", b, t, lev, pan, bus, cue)
def scrape(t, d, lev, pan=0., pan1=None, bus="room", lp=5200, cue=True):
    """THE SCRAPE: teeth over boards, slow: a real chair leg on a wooden floor at half speed, dry wood on top; it catches three times on its way"""
    sp = min(.62, 1.5 / d); a = shape(src("chair-drag")[int(.88 * SR):int((.88 + d * sp) * SR)], sp, lp, 60); b = shape(src("bs-nails-wood", 3)[:int(d * .6 * SR)], .6, 4200, 250); c = src("rock-scrape"); c = np.resize(np.r_[c, c[::-1]], int(d * .7 * SR)); c = shape(c, .7, 2600, 120); n = int(d * SR); y = np.zeros(n)
    for x, l in ((a, 0), (b, -7), (c, -9)): x = x[:n]; y[:len(x)] += x * db(l - lvl(x))
    q = np.arange(n) / SR; g = np.clip(q / .05, 0, 1) * np.clip((d - q) / .16, 0, 1) * (.72 + .28 * np.interp(q, *zip(*[(0, 1), (.22 * d, .3), (.3 * d, 1), (.52 * d, .35), (.6 * d, 1), (.82 * d, .5), (d, 1)]))); y *= g; y *= db(lev - lvl(y)); m = int(.05 * SR); pan1 = -pan if pan1 is None else pan1
    for i in range(0, n, n // 6 + 1): z = y[max(0, i - m):i + n // 6 + 1].copy(); i > 0 and z[:m].__imul__(np.linspace(0, 1, m)); i + n // 6 + 1 < n and z[-m:].__imul__(np.linspace(1, 0, m)); put(z, t + max(0, i - m) / SR, bus, pan + (pan1 - pan) * i / n)
    ROWS.append((round(t, 3), "SCRAPE", "chair leg on boards x0.5, nails on wood, stone", lev)); cue and CUES.append(("SCRAPE", t))
def twigs(stop, lev, pan=.2, bus="room"):
    """THE GESTURE: 0.75 s from the lift to the stop. The air it turns through, the hiss of the twigs that grows, DEAD at the stop; then only the twigs swing on, twice, small"""
    if "tw" not in _m:
        L = .8; n = int(L * SR); q = np.arange(n) / SR; st = shape(src("sel/straw-1")[int(.2 * SR):], .9, 8000, 500)[:n]; dr = shape(src("dry-rustle")[int(2.55 * SR):], 1., 7000, 400)[:n]; y = np.zeros(n + SR); g = np.interp(q, [0, .12, .45, .72, L], [0, .12, .45, 1, 1.1])
        y[:n] += st * db(-lvl(st)) * g + dr * db(-3 - lvl(dr)) * g; w = shape(src("pe/stick-air-1"), .42, 1800, 60)[:n]; y[:len(w)] += w * db(-4 - lvl(w)); y[n - 500:n] *= np.linspace(1, 0, 500); y[n:] = 0
        k = src("v/varWood/wood_click3"); k = shape(k[onset(k):onset(k) + SR // 6], .8, 3500, 120); y[n:n + len(k)] += k[:SR] * db(-9 - lvl(k)) * np.linspace(1, 0, len(k))
        for a, d, l in ((.07, .16, -15), (.27, .13, -20)): z = shape(src("sel/straw-2")[int(a * SR):], 1.05, 7000, 700)[:int(d * SR)]; z = z * np.sin(np.pi * np.arange(len(z)) / len(z)); i = n + int(a * SR); y[i:i + len(z)] += z * db(l - lvl(z))
        _m["tw"] = (y / db(lvl(y)), n)
    lay("TWIGS dead stop", _m["tw"], stop, lev, pan, bus); CUES.append(("twigs stop", stop))
def swish(t, lev, bus):
    """THE STROKE: twigs over the ground, 0.4 s: a real broom stroke, a hand over carpet for its body, straw on top, and the dust that runs after it"""
    if "sw" not in _m:
        y = np.zeros(int(1.25 * SR))
        for i, k, a, d, sp, lp, l, dt in (("broom-sweep", 0, 2.29, .44, .92, 7000, -1, 0), ("pe/whoosh-carpet-2", 0, .02, .5, .95, 5000, 0, 0), ("sel/straw-2", 0, .1, .42, 1., 7000, -4, .01), ("pe/rainstick-short", 0, 1.6, .85, 1.1, 7000, -17, .33)):
            x = shape(src(i, k)[int(a * SR):int((a + d * sp) * SR)], sp, lp, 90).copy(); n = len(x); q = np.arange(n) / n; x *= np.clip(q / .08, 0, 1) * np.clip((1 - q) / (.35 if dt < .1 else .9), 0, 1) ** 1.2; o = int(dt * SR); y[o:o + n] += x[:len(y) - o] * db(l - lvl(x))
        _m["sw"] = (y / db(lvl(y)), int(.02 * SR))
    lay("SWISH", _m["sw"], t, lev, 0., bus, bus != "black")
def hem(t, n, lev, d=.12, seed=0, pan=.2, bus="room"):
    """the wooden shoes on her hem knock against each other as she moves"""
    r = rng(f"hem{t:.2f}{seed}")
    for i in range(n): fx("HEM wooden shoes", f"pe/wood-{(4, 6, 7, 1, 8, 5)[int(r.integers(6))]}", t + i * d * r.uniform(.8, 1.25), lev + r.uniform(-5, 0), sp=r.uniform(.72, 1.05), L=.2, lp=3400, hp=120, pan=pan + r.uniform(-.2, .2), bus=bus)
def air(t, d, lev, stop=False, pan=.1, k=1):
    """air pulled into the hole of her face: a real breath in, twice as slow; it swells and, where she listens, is cut"""
    x = src(f"pe/inhale-{k}"); sp = len(x) / SR / d if len(x) / SR / d > .38 else .38; y = shape(x, sp, 5200, 160)[:int(d * SR)].copy(); w = shape(src("wind-whistle", 1)[int(1.2 * SR):], .6, 1800, 200)[:len(y)]; w = w * db(-9 + lvl(y) - lvl(w)); y[:len(w)] += w; q = np.arange(len(y)) / len(y); y *= np.clip(q / .3, 0, 1) ** 1.2 * (np.clip((1 - q) / (.02 if stop else .15), 0, 1)); y *= db(lev - lvl(y)); put(y, t, "room", pan); ROWS.append((round(t, 3), "AIR into her face", f"pe/inhale-{k} x{sp:.2f}", lev))
def eye(t, lev, k=1, sp=.75, pan=0.): fx("EYE rolls, wet", f"sel/hide-peel-{k}", t, lev, sp=sp, L=.42, lp=4200, hp=150, fi=.03, fo=.15, pan=pan, bus="dry")
def cluck(t, lev, who="bird", v="a", pan=0., bus="room", cue=False):
    """one hen, two short clucks; the girl answers with the same bird, five half tones higher and closer"""
    fx(("girl clucks" if who == "girl" else "grouse clucks") + "=" * cue, f"pe/cluck-{v}", t, lev, sp={"girl": 1.34, "bird": .98}[who] * {"a": 1, "b": .97, "c": 1.04, "d": 1.}[v], lp=7000, hp=350, pan=pan, bus=bus)
def alarm(t, lev, i):
    """32: she screams, and out comes a bird: the alarm call of the same hen, high, with a guinea fowl's rattle in it"""
    t0 = t; t -= (.025, 0, 0)[i]; fx(f"bird scream {i + 1}", f"pe/alarm-{(2, 3, 2)[i]}", t, lev, ev=(.56, .24, .56)[i], sp=(1.26, 1.32, 1.36)[i], L=.55, lp=8500, hp=400, fo=.12); fx("its long note", "pe/alarm-1", t, lev - 2, ev=.32, sp=(1.2, 1.26, 1.32)[i], L=.42, lp=8500, hp=400, fo=.12); fx("rattle in it", f"pe/guinea-{(2, 3, 2)[i]}", t + .1, lev - 9, sp=1.1, L=.45, lp=8000, hp=600, fo=.15, pan=.1); CUES.append((f"bird scream {i + 1}", t0))
def H(name, t): return HITS_.get(name, t)
BED = np.zeros((2, N))
def bed(i, k, a, b, lev, lp=None, hp=90, skip=0., pts=None, fi=.4, fo=.4):
    """a real ambience under a stretch of the film, looped with 0.6 s crossfades; lev = its RMS in dB; a pop of the fire stays under lev + 17"""
    x = shape(src(i, k)[int(skip * SR):], 1, lp, hp)[:int(24 * SR)]; X = int(.6 * SR); w = np.sqrt(np.linspace(0, 1, X)); y = x[:-X].copy(); y[:X] = y[:X] * w + x[-X:] * w[::-1]; n = int((b - a) * SR); e = env(y, .5); y = y / np.maximum(e / np.median(e), .5) ** .5
    o = int(a * SR); n = min(n, N - o); z = np.resize(y, n + 1500); z = z * db(lev) / rms(z); p = db(lev + 17); z = p * np.tanh(z / p); z *= db(lev) / rms(z); t = np.arange(n) / SR; g = np.sin(np.pi / 2 * np.clip(t / max(fi, 1e-4), 0, 1)) * np.sin(np.pi / 2 * np.clip((n / SR - t) / fo, 0, 1))
    if pts: g = g * db(np.interp(t + a, [p for p, _ in pts], [v for _, v in pts]))
    BED[0, o:o + n] += z[:n] * g; BED[1, o:o + n] += z[1401:1401 + n] * g; ROWS.append((round(a, 2), f"room bed to {b:.1f}", i + f"#{k + 1}", lev))

def beds():
    F = lambda a, b, l, sk=0., k=0, **q: bed("fire-crackle", k, a, b, l, skip=sk, **q); W = lambda a, b, l, **q: bed("wind-grass", 0, a, b, l, **q); O = C["out18"]
    F(0, S["4"], -38, fi=.003, fo=.08); W(0, S["4"], -42, lp=1800, fi=.003, fo=.1); bed("wind-howl", 0, S["4"] - .05, S["5"] + 1.3, -33, hp=150, lp=4000, fi=.08, fo=.5); W(S["4"], S["5"] + 1., -37, fi=.05, fo=.4)
    F(S["5"] + 1.15, S["11"] + .5, -38, 6, fi=.12, fo=.2); W(S["6"], S["11"], -46, lp=1200); bed("wind-howl", 2, C["string"], S["13"] + .3, -29, hp=150, lp=5000, fi=.05, fo=1.2); F(C["string"] + .6, S["16"], -43, 12, fi=.4, fo=.08); W(S["12"], S["16"], -45, lp=1400, fo=.08)
    bed("wind-howl", 1, S["16"] - .03, S["17"] + .1, -34, hp=150, lp=4200, fi=.06, fo=.15); W(S["16"], S["17"], -35, fi=.05, fo=.1); W(S["17"], S["18"] + .2, -41, lp=1600, fi=.1); F(S["18"], O + .15, -34, 9, k=1, fi=.04, fo=.35); bed("wind-howl", 0, S["18b"] - .05, S["19"], -34, hp=150, lp=3500, fi=.08, fo=.2)
    W(S["18"], S["18b"], -44, lp=1500); W(S["19"], S["20"], -38, lp=4500, fi=.1, fo=.15); W(S["20"], S["22"], -43, lp=3000, fi=.1, fo=.2); W(S["22"], S["23"], -43, lp=2500, fi=.1); bed("wind-howl", 2, S["23"] - .1, S["25"], -36, hp=150, lp=3600, fi=.4, fo=.12, pts=[(S["23"], -6), (S["23"] + 2.6, -4), (S["24"], 0), (S["24"] + 2, 2)]); W(S["23"] - .1, S["25"], -41, fi=.3, fo=.1)
    W(S["25"], S["26"], -38, lp=4500, fi=.1, fo=.1); W(S["26"], S["27"], -43, lp=3000); W(S["27"], S["28"], -42, lp=2500, fo=.06); F(S["28"], S["29"], -34, 3, k=1, fi=.05, fo=.1); bed("coals", 0, S["28"], S["30"], -41, hp=200, fi=.05, fo=.1); F(S["29"], S["30"] - .02, -44, 8, fi=.2, fo=.06); W(S["29"], S["30"], -47, lp=900, fo=.05)
    W(S["30"], S["33"], -48, lp=1500, fi=.05, fo=.05); F(S["31"], S["33"], -45, 14, fi=.4, fo=.1); W(S["33"], BLACK, -38, lp=3000, fi=.05, fo=.01); bed("wind-howl", 1, S["33"], BLACK, -40, hp=150, lp=3000, fi=.4, fo=.01, pts=[(S["33"], -6), (C["stop33"], 0), (BLACK, 5)])

def sounds():
    s = S; r = rng("pe"); w = wd; we = lambda k, i: LN[k]["words"][i][2]
    # ---- 1 the door
    tock(H("step1", .32), -12); fx("the beam creaks", "house-creak", .04, -20, ev=.66, sp=.7, L=.6, fo=.2, pan=.2); hem(.42, 4, -23, .13); twigs(H("stop1", C["stop1"]), -10.5, .35); fx("the child's breath, held", "breath-scared", 1.72, -31, k=0, skip=.3, L=.8, fi=.1, fo=.3, hp=200, bus="dry"); fx("snow sifts in", "pe/rainstick-long", 1.3, -34, skip=2, L=1.4, lp=6000, fi=.3, fo=.5, pan=.4)
    # ---- 2 six teeth
    fx("the broom swings up", "pe/stick-air-2", s["2"] + .04, -19, sp=.55, L=.5, lp=3000, pan=.4); fx("the rake comes down", "pe/stick-air-1", C["tock"] - .3, -17, sp=.6, L=.3, lp=3000); tock(H("tock", C["tock"]), -5)
    for i in range(1, 6): fx("tooth", f"pe/wood-{(1, 3, 6, 4, 7)[i - 1]}", C["tock"] + .012 * i + .006 * (i % 2), -11 - i, sp=.66 + .03 * i, L=.22, lp=4200, pan=-.5 + .2 * i)
    fx("the board under it", "body-fall", C["tock"], -12, k=2, ev=.17, sp=.7, L=.4, lp=900); fx("dust jumps", "pe/rainstick-long", C["tock"] + .05, -30, skip=4, L=.8, lp=7000, fi=.02, fo=.6); fx("wood under load", "sel/bench-falls", w("L02", 3) - .02, -31, sp=.6, L=.3, lp=1500)
    # ---- 3 the face
    air(s["3"] + .05, 1.65, -17); fx("her scarf along the beam", "dry-rustle", s["3"] + .3, -27, skip=1., L=.85, lp=5000, fi=.15, fo=.3, pan=-.1); fx("the beam", "floorboards", s["3"] + .25, -20, k=1, ev=1.24, sp=.6, L=.6, pan=-.3); fx("dust falls and is sucked in", "sand-hiss", s["3"] + .6, -28, k=0, skip=3., L=1.3, fi=.2, fo=.4); eye(w("L03", 5) - .1, -21, 1, pan=.2); air(we("L03", 5) + .02, 1.1, -22, k=2)
    # ---- 4 dead valley, 5 down the smoke
    fx("her ash runs from roof to roof", "sel/salt-1", s["4"] + .2, -29, ev=.1, L=.9, sp=.7, lp=5000, pan=-.4, bus="far"); fx("ash", "sel/salt-1", s["4"] + 1.1, -29, ev=1.98, L=.9, sp=.7, lp=5000, pan=.3, bus="far")
    for i, t in enumerate((.35, .8, 1.25, 1.7)): fx("a fire goes out", "blow-out", s["4"] + t, -27 - i, k=i % 3, sp=.8, L=.35, lp=3500, pan=-.6 + .4 * i, bus="far")
    a = s["5"]; h = H("hole5", a + 1.2); fx("the fall", "wind-gust", a + .1, -19, ev=.19, sp=1.1, L=h - a, fi=.4, fo=.12, lp=5000); fx("the hole in the roof", "pe/stick-air-1", h - .1, -14, sp=.42, L=.5, lp=2600); fx("soot", "pe/rainstick-short", h, -27, skip=1., L=.7, lp=5000, fo=.4)
    hem(h + .28, 8, -14, .105, 1, .15); fx("the skirt turns", "cloth-flap", h + .3, -27, skip=1.2, L=.8, sp=.7, lp=2500, fi=.1, fo=.3); fx("two bare feet pull in", "iz-barestep", a + 2.05, -23, k=0, L=.3, lp=3500, pan=-.2)
    # ---- 6 the book, the broom leans there
    a = s["6"]; fx("the book opens", "pe/page-1", a + .1, -19, sp=.72, L=.8, lp=7000, pan=.2); fx("its boards creak", "leather-rub", a + .06, -25, skip=2.15, L=.4, sp=.7); l = H("lean", C["lean"]); fx("the handle against the table=", "pe/wood-9", l, -9.5, sp=.72, L=.3, lp=3500); fx("handle", "pe/wood-table", l, -13, sp=.7, L=.35, lp=1200); fx("it settles", "pe/wood-5", l + .13, -18, sp=.8, L=.2, lp=3000); fx("twigs nod", "sel/straw-2", l + .05, -26, skip=.2, L=.35, hp=700, fo=.2)
    fx("her hand lets go", "leather-rub", w("L06", 8) - .05, -23, skip=3.0, L=.35, sp=.8); fx("and one page", "re-paper-slide", w("L06", 2), -25, k=1, ev=1.24, L=.3, sp=.8, pan=.3)
    # ---- 7 the names; they sleep
    a = s["7"]; fx("she licks her finger=", "tm-lick", H("lick7", a + .12), -15, k=0, sp=.72, L=.62, fo=.15, bus="dry"); fx("the lips", "tm-smack", a + .74, -21, k=1, sp=.7, bus="dry"); nm = [H("name1", at("L07")), H("name2", w("L07", 1)), H("name3", w("L07", 3))]
    for i, t in enumerate(nm): fx("finger down the page", "dr-cloth-rasp", t - .5 if i else a + .84, -24, k=i, L=.4, hp=300, fi=.04, fo=.1, pan=.15, bus="dry"); fx("it stops on a name", "hs-paper-tap", t, -18, k=i, sp=.7, L=.2, lp=4500, pan=.15)
    fx("twice", "hs-paper-tap", nm[2] + .28, -19, k=4, sp=.7, L=.2, lp=4500, pan=.15); fx("sleepers", "breath-slow", a + .15, -29, k=0, skip=2.72, L=.95, lp=3000, fi=.15, fo=.3, pan=-.5); fx("sleepers", "breath-slow", a + 1.3, -28, k=0, skip=3.7, L=.8, lp=3000, fi=.1, fo=.3, pan=-.5); fx("the little one", "s2-sleep", a + 2.35, -27, k=0, ev=.46, L=.8, lp=4500, fi=.05, fo=.3, pan=-.3)
    # ---- 8 the eye rolls off the page, and everything stands
    a = s["8"]; h = H("hold", C["hold"]); air(a + .1, h - a - .1, -21, stop=True); fx("finger on the page", "dr-cloth-rasp", a + .12, -25, k=3, L=.4, hp=300, bus="dry"); eye(w("L08", 1) - .05, -17, 2, .6, -.1); eye(h - .3, -18, 3, .7, -.3); p = H("page", C["page"]); fx("THE PAGE turns=", "re-paper-slide", p, -12, k=0, ev=.8, L=.55, sp=.85, pan=.25); fx("page", "pe/page-1", p + .02, -17, sp=.9, L=.5, pan=.25); eye(p + .2, -19, 1, .85, .1); fx("she breathes again", "gasp", p + .5, -32, k=1, sp=.9, L=.4, lp=4000, fo=.2, bus="dry", pan=-.2)
    # ---- 9 the theft
    a = s["9"]; fx("two hands on the handle=", "hand-pat", H("grab9", a + .4), -17, k=1, sp=.75, L=.25, lp=2500); fx("wood through the fingers", "hands-rub-real", a + .5, -26, k=0, skip=.4, L=.5, sp=.7, fi=.08, fo=.15); fx("the broom sinks", "dr-hair-hiss", a + .75, -25, k=1, skip=.2, L=.7, fi=.1, fo=.2); q = H("snap", C["snap"]); fx("the twigs fall into her arm", "sel/straw-2", q - .22, -17, skip=.3, L=.24, hp=500, fi=.05, fo=.03); fx("ONE TWIG SNAPS=", "stick-snap", q, -11, k=1, ev=.34, L=.25, sp=1.1, lp=5500, bus="dry"); [fx("one shoe of the hem swings", f"pe/wood-{k}", q + d, l, sp=.95, L=.18, lp=3000, pan=.4) for k, d, l in ((7, .38, -25), (6, .62, -29), (7, .82, -33))]
    # ---- 10 silence: the book, two hands full of air
    a = s["10"]; fx("the book shuts=", "thump-wood", a + .2, -15, k=1, sp=.6, L=.25, lp=1500, pan=.2); fx("its pages", "re-paper-fold", a + .19, -22, k=0, ev=.28, sp=.7, L=.2, lp=4500, pan=.2); [(fx("her hand closes on air=" if not i else "and again", "leather-rub", H(f"air{i + 1}", C[f"air{i + 1}"]), -25 - i, skip=2.4, L=.2, sp=.85, fi=.02, fo=.08, bus="dry"), fx("knuckles", "iz-knuckle", C[f"air{i + 1}"] + .05, -27 - i, k=i, sp=.65, L=.12, bus="dry")) for i in (0, 1)]
    # ---- 11 the face opens
    a = s["11"]; q = H("string", C["string"]); air(a + .01, q - a - .02, -15, stop=True, k=2); fx("the string goes=", "s2-string", q, -9, k=1, ev=.4, sp=.62, L=.4); fx("the bag flies open", "cloth-tear", q + .02, -12, k=1, ev=None, sp=.7, L=.5, lp=6000); fx("folds", "cloth-flap", q + .06, -12, ev=2.45, L=1.2, sp=.75, fo=.4); fx("jaw", "sel/hide-peel-2", q + .1, -14, sp=.5, L=.6, lp=3000)
    fx("the blast", "fire-whoosh", q + .08, -13, L=1.4, sp=.6, lp=1600, fo=.5); fx("grey dust pours", "pe/rainstick-long", q + .25, -15, skip=1.4, L=2.2, sp=.8, fi=.12, fo=.9, pan=-.2); fx("over the table", "sel/salt-1", q + .5, -18, ev=1.98, L=.9, sp=.8, pan=.3); fx("over the floor", "sand-hiss", q + .7, -20, k=1, skip=3., L=2., fi=.2, fo=.9); fx("the fire ducks", "blow-out", q + .15, -19, k=2, sp=.6, L=.5, lp=3000, pan=-.4)
    # ---- 12 the table goes
    q = H("hook", C["hook"]); tock(q, -7, pan=-.2); fx("the table is dragged away=", "chair-drag", q + .2, -7, ev=.88, L=1.55, sp=.92, lp=4500, fo=.25, pan=.1); fx("its weight", "sel/planks-1", q + .22, -17, sp=.5, L=.5, lp=900); [fx("bowls roll", f"pe/{n}", q + d, l, sp=sp, L=.3, lp=4500, pan=pn) for n, d, l, sp, pn in (("wood-spoon", .3, -14, .8, .2), ("wood-3", .46, -17, 1.1, .3), ("wood-spoon", .66, -17, .9, .4), ("wood-4", .84, -19, 1.2, .5), ("wood-8", 1.0, -21, 1.25, .5), ("wood-8", 1.13, -23, 1.3, .6), ("wood-8", 1.23, -25, 1.32, .6))]; fx("a bowl falls", "wood-clatter", q + .38, -16, k=2, ev=.24, L=.45, pan=.4)
    hem(q + 1.35, 4, -20, .14, 2); fx("she presses it under her", "sel/straw-2", q + 1.2, -25, skip=.1, L=.4, hp=500, fi=.05, fo=.2, pan=-.2)
    # ---- 13 THE SCRAPE: one tooth left, one tooth right
    a = s["13"]; t1 = H("tooth1", w("L11", 0)); t2 = H("tooth2", w("L11", 5)); scrape(a + .12, t1 + 1.15 - a - .12, -12, 0., -.55); scrape(t1 + 1.55, s["14"] - .06 - t1 - 1.55, -12, 0., .55); fx("dust rolls before the teeth", "pe/rainstick-long", a + .3, -28, skip=3., L=3.2, sp=.8, lp=6000, fi=.4, fo=.4); fx("one strand of hair is taken along", "dr-hair-hiss", t2 + .5, -27, k=0, skip=.4, L=.6, hp=800, fi=.1, fo=.1, pan=.4, bus="dry")
    # ---- 14 the eye: nothing. then the bed
    a = s["14"]; eye(a + .25, -23, 2, .55); air(a + .02, .75, -25, stop=True, k=3); c = H("creak", C["creak"]); fx("THE BED CREAKS=", "sel/bed-creak", c, -11, ev=None, L=.75, sp=.88, fo=.3, pan=-.5); eye(c + .2, -18, 3, .7, -.2)
    # ---- 15 she has to listen
    a = s["15"]; scrape(a + .1, 1.0, -14, -.6, -.3, lp=3200); scrape(we("L12", 2) + .75, s["16"] - we("L12", 2) - .8, -14, -.6, -.2, lp=3200, cue=False); fx("over the straw of the bed", "sel/straw-1", a + .3, -24, skip=.2, L=.8, lp=3000, fi=.1, fo=.2, pan=-.5); fx("again", "sel/straw-1", we("L12", 2) + .9, -23, skip=1.2, L=.9, lp=3000, fi=.1, fo=.3, pan=-.5)
    # ---- 16 three legs in the snow
    a = s["16"]
    for i, (t, l) in enumerate(((a + .22, -11), (a + 1.32, -16))): tock(H(f"tock16{'ab'[i]}", t), l, "snow", .1 + .15 * i, "far" if i else "room"); fx("drag", "steps-snow-real", t + .36, l - 7, k=1, ev=3.18, L=.32, lp=4500 - 1500 * i, pan=.1 + .15 * i, bus="far" if i else "room"); fx("drag", "steps-snow-real", t + .7, l - 8, k=1, ev=5.26, L=.32, lp=4500 - 1500 * i, pan=.15 + .15 * i, bus="far" if i else "room")
    hem(a + .5, 3, -27, .16, 3, .2, "far"); fx("the empty hand", "leather-rub", a + .85, -29, skip=2.4, L=.25, sp=.85, bus="dry"); tock(a + 2.36, -21, "snow", .45, "far", cue=False)
    # ---- 17 nobody moves
    a = s["17"]; fx("her hand on the sheepskin", "tm-hairwood", H("stroke17", a + .12), -25, k=1, skip=3., L=.5, lp=3500, fi=.12, fo=.2, bus="dry")
    # ---- 18 it does not burn; the fire dies
    a = s["18"]; q = H("throw18", a + .2); fx("the broom lands in the fire=", "pe/wood-table", q, -11, sp=.7, L=.4, lp=1800); fx("logs", "wood-clatter", q + .01, -14, k=0, sp=.85, L=.5, lp=4500); fx("sparks", "iz-flame", q + .04, -17, k=0, ev=.28, L=.6, fo=.3); fx("flames bend away", "fire-whoosh", q + .1, -18, L=.8, sp=.8, lp=2500, fi=.1, fo=.3)
    o = H("out18", C["out18"]); fx("THE FIRE GOES OUT=", "pe/pan-hiss", o - .1, -13, sp=.72, L=1.3, fo=.9, lp=6500); fx("and hisses away", "cg-iron-hiss", o, -20, k=0, skip=.1, L=2.0, sp=.8, lp=5000, fi=.1, fo=1.4); fx("breath", "blow-out", o + .02, -17, k=0, sp=.5, L=.7, lp=2200); [fx("coal ticks", "iz-woodtick", o + d, l, k=k, sp=1.1, L=.12) for d, l, k in ((.42, -24, 0), (.7, -27, 1))]; fx("the last thread breaks off", "pe/stick-air-2", H("thread", C["thread"]) + .34, -27, sp=.6, L=.35, lp=2500, bus="far")
    # ---- 19 deep snow; far away: tock
    a = s["19"]; t19 = H("tock19", C["tock19"])
    for i, t in enumerate(np.arange(a + .12, t19 - .3, .56)): fx("she trudges" + "=" * (not i), "steps-snow-real", t, -17 - i % 2, k=2, ev=(2.96, 4.72, 5.96, 5.32)[i % 4], L=.44, fo=.15, pan=(-.1, .12)[i % 2])
    fx("branches", "stick-snap", a + 1.5, -31, k=0, ev=.76, sp=.8, L=.2, pan=-.6, bus="far"); tock(t19, -11.5, "snow", .55, "far"); fx("its echo between the trunks", "pe/wood-2", t19 + .2, -27, sp=.56, L=.2, lp=900, pan=-.5, bus="far")
    # ---- 20 seven birds
    a = s["20"]
    for i in range(7): t = a + .08 + .135 * i; fx("a bird shakes off the snow", "wings", t, -20 - i % 3, k=1, ev=.08, L=.22, sp=1.35 + .05 * (i % 3), hp=300, pan=-.6 + .2 * i); i % 2 == 0 and fx("snow", "sel/salt-2", t + .04, -29, L=.25, lp=6000, pan=-.6 + .2 * i); i in (1, 3, 4, 6) and cluck(t + .08, -19 - i % 2, v="abcd"[i % 4], pan=-.6 + .2 * i)
    fx("they chatter", "pe/hens-soft", a + .7, -23, skip=.1, L=s["21"] - a - .8, sp=1.08, hp=300, lp=5000, fi=.3, fo=.4, pan=-.2); f = H("flutter20", a + 1.25); fx("one flutters up on her head=", "wings", f, -13, k=0, ev=.28, L=.45, sp=1.15, hp=200); cluck(f + .62, -16, v="b", pan=.1); fx("she laughs", "giggle-child", s["21"] - .36, -19, k=0, ev=.16, L=.3, fo=.1, lp=7000)
    # ---- 21 her call = their call
    a = s["21"]; cluck(H("call21", a + .06), -12.5, "girl", "a", -.1, "dry", True); cluck(H("answer21", w("L18", 1) + .1), -17, "bird", "b", .4); cluck(w("L18", 4) - .1, -16, "girl", "c", -.1, "dry"); cluck(w("L18", 6) - .05, -17, "bird", "c", .45); cluck(ve("L18") - .02, -14, "bird", "a", .4); fx("they settle", "pe/hens-soft", a + .5, -30, skip=1.8, L=2.2, hp=300, lp=4000, fi=.4, fo=.4, pan=.4)
    # ---- 22 the only tool she has. ONE STROKE
    a = s["22"]; sw = H("sweep22", C["sweep22"]); fx("they wait outside", "pe/hens-soft", a + .1, -24, skip=.3, L=sw - a - .11, hp=350, lp=3200, fi=.2, fo=.012, pan=.2); [cluck(t, l, v=v, pan=pn, bus="far") for t, l, v, pn in ((a + .3, -18, "a", .3), (w("L19", 5) - .1, -19, "d", -.3), (w("L19", 8) - .1, -19, "c", .4))]; fx("she takes the handle", "hand-pat", a + .62, -23, k=2, sp=.8, L=.2); twigs(H("stop22", C["stop22"]), -10.5, .15)
    fx("one breath", "gasp", H("breath", C["breath"]) + .06, -20, k=1, sp=.8, L=.45, lp=5000, fo=.15, bus="dry"); cluck(sw - .24, -15, v="b", pan=.3); swish(sw, -5.5, "dry"); fx("the wall of snow flies", "sand-throw", sw + .03, -12, k=0, L=.7, sp=.62, lp=5000, fo=.4); fx("its weight", "sack-thump", sw + .05, -14, k=0, ev=.12, sp=.8, L=.4, lp=700); fx("snow and grey dust come down", "pe/rainstick-long", sw + .35, -19, skip=1., L=1.7, sp=.75, lp=6500, fi=.15, fo=1.3); fx("on the snow", "sel/salt-2", sw + .55, -24, L=.7, sp=.7, fo=.4, pan=.3)
    # ---- 23 no answer
    a = s["23"]; fx("she steps out", "steps-snow-real", a + .22, -21, k=2, ev=4.72, L=.35, fo=.15); fx("and stands", "steps-snow-real", a + .55, -23, k=2, ev=5.96, L=.3, fo=.15); cluck(H("cluck1", C["cluck1"]), -10.5, "girl", "a", 0., "dry", True); cluck(H("cluck2", C["cluck2"]), -14, "girl", "d", 0., "dry", True); fx("one feather goes", "wind-gust", C["cluck2"] + .5, -29, skip=.5, L=.8, hp=400, lp=3000, fi=.3, fo=.3, pan=.4)
    # ---- 24 the twigs
    a = s["24"]; fx("grey dust runs out of the twigs", "pe/rainstick-long", a + .1, -26, skip=5., L=2.3, sp=.9, fi=.3, fo=.8, lp=7000); fx("twigs", "sel/straw-2", a + .15, -27, skip=.5, L=.4, hp=700, fi=.1, fo=.2); fx("she understands", "breath-scared", we("L20", 4) + .04, -23, k=1, skip=.1, L=.5, lp=5000, fi=.05, fo=.12, bus="dry")
    # ---- 25 the hole
    dg = HITS_.get("dig", C["dig"]); lf = H("lift", C["lift"])
    for i, t in enumerate(dg): fx("STONE ON ICE=" if not i else "stone on ice", "ice-crack-real", t, -13 - i % 2, k=(0, 2, 0)[i], ev=(2.84, 1.18, 2.74)[i], sp=.9, L=.25); fx("stone", "pe/stone-taps", t, -14, ev=(.11, .44, .79)[i], sp=.5, L=.16, lp=4500); fx("frozen ground", "thump-wood", t, -15, k=0, sp=.6, L=.2, lp=1000); fx("chips", "sel/salt-2", t + .04, -26, skip=.1 * i, L=.25, lp=7000)
    fx("a dog", "dog-bark-far", H("dog25", lf + .06), -15, ev=2.98, L=.4, pan=.5, bus="far"); fx("the dog, nearer", "dog-bark-close", lf + .62, -19, k=1, ev=1.0, L=.25, lp=3500, pan=.4, bus="far"); fx("dog", "dog-bark-close", lf + .98, -20, k=1, ev=3.24, L=.2, lp=3500, pan=.45, bus="far"); fx("big hands", "s2-sack", lf + .02, -19, k=1, L=.35, lp=3500); fx("she is lifted, legs kick", "mp-rustle", lf + .2, -21, k=0, ev=.45, L=.7, hp=120, fo=.3); fx("his boots", "steps-snow-real", lf + .5, -19, k=1, ev=5.26, L=.4, sp=.8)
    # ---- 26 he brushes the snow off
    a = s["26"]
    for i in range(3): t = H(f"brush26{'abc'[i]}", a + .16 + .42 * i); fx("he brushes the cloth=" if not i else "brush", "pe/brush", t, -17 - i, ev=(.05, .37, .74)[i], sp=.62, L=.26, lp=4500, fi=.02, fo=.1, bus="dry"); fx("snow falls off", "sel/salt-2", t + .08, -28, L=.3, lp=5000)
    fx("into her arms", "s2-sack", H("give26", w("L22", 7)), -21, k=0, L=.35, lp=3000); fx("one black twig", "sel/straw-2", w("L22", 9), -23, skip=.2, L=.25, hp=900, fi=.02, fo=.1, bus="dry"); fx("the dog is happy", "dog-pant", a + .3, -33, ev=.7, L=1.6, fi=.2, fo=.4, lp=4000, pan=.5)
    # ---- 27 all of them
    a = s["27"]; fx("a cow bell in a warm stable", "cowbell", a + .5, -27, k=0, L=.8, lp=3000, pan=-.5, bus="far"); fx("dogs down there", "dog-bark-far", a + 1.1, -25, ev=4.86, L=.5, pan=.4, bus="far"); fx("children down there", "pe/kids-laugh-2", a + .75, -29, ev=.9, L=.9, lp=2500, pan=-.2, bus="far"); fx("a door", "door-heavy", a + 1.45, -29, k=0, L=.4, lp=1500, pan=.2, bus="far")
    # ---- 28 the full room
    a = s["28"]; fx("they talk and laugh", "pe/room-laugh", a + .02, -25, skip=.2, L=2.9, sp=.95, lp=3500, fi=.15, fo=.5, pan=-.4); [fx("the comb=" if not i else "comb", "lt-comb", t, -13.5 - i, k=0, ev=ev, L=.36, sp=.95, hp=350, lp=6000, bus="dry") for i, (t, ev) in enumerate(((H("comb28", a + .16), .0), (a + .62, 1.59), (a + 1.7, .0)))]; fx("a spoon in a wooden bowl", "pe/wood-spoon", a + .4, -23, sp=1.2, L=.25, lp=4500, pan=.4); fx("spoon", "pe/wood-8", a + .95, -26, sp=1.2, L=.15, pan=.4)
    fx("she pulls out a feather", "s2-string", a + .5, -23, k=4, ev=.12, sp=1.3, L=.12, hp=900, bus="dry"); c = H("cluck28", C["cluck28"]) + .1; cluck(c, -10.5, "girl", "a", 0., "dry", True); fx("the children laugh=", "pe/kids-laugh-1", c + .42, -12.5, L=1.0, fo=.25, pan=-.35); fx("the mother laughs", "pe/mum-laugh-1", c + .5, -18, L=.85, fo=.3, lp=7000, pan=.15); fx("he reaches for the twig", "sel/straw-2", H("reach28", c + .55), -20, skip=.1, L=.2, hp=800, fi=.02, fo=.05, bus="dry"); fx("she pulls the bundle away", "s2-sack", c + .72, -18, k=2, L=.3, lp=4000)
    # ---- 29 the knot
    a = s["29"]; [fx("the girl sleeps", "s2-sleep", t, -27, k=0, ev=.46, L=.95, sp=.95, lp=5000, fi=.05, fo=.3, bus="dry") for t in (a + .35, a + 2.0)]; fx("her hair is stroked", "iz-hairfinger", a + .7, -32, skip=.3, L=.9, fi=.2, fo=.3, lp=6000); k = H("knot", C["knot"]); fx("fingers on the knot", "dr-cloth-rasp", k - .75, -21, k=1, L=.45, sp=.8, bus="dry"); fx("it rubs", "s2-string", k - .3, -19, k=2, sp=.7, L=.28, lp=6000, bus="dry"); fx("THE KNOT GIVES=", "s2-string", k + .12, -14, k=1, ev=.4, sp=.8, L=.3, lp=7000, bus="dry"); fx("the cloth falls open", "iz-cloth", k + .3, -23, k=0, L=.22, bus="dry")
    # ---- 30 one bird outside, nothing else
    a = s["30"]; fx("one bird outside=", "pe/bird-out-1", H("bird30", a + .3), -19, L=.95, lp=9000, hp=900, fo=.2, pan=.6, bus="far"); fx("once more", "pe/bird-out-2", a + 1.35, -22, L=.42, lp=9000, hp=900, fo=.15, pan=.6, bus="far"); fx("her arms feel: nothing", "s2-sheet", a + .75, -28, k=1, L=.35, hp=200, lp=4000, bus="dry")
    # ---- 31 two rosy hands
    a = s["31"]; fx("she strokes the handle", "hands-rub-real", a + .1, -22, k=1, skip=.3, L=.5, sp=.75, fi=.08, fo=.15, bus="dry"); twigs(H("stop31", C["stop31"]), -9.5, .1)
    # ---- 32 the bird screams, they laugh
    a = s["32"]; fx("she tears it away", "sel/straw-2", a + .03, -15, skip=.1, L=.3, hp=400, fi=.01, fo=.1); fx("both arms round it", "s2-sack", a + .08, -17, k=3, L=.3); sc = [H(f"scream{i + 1}", C[f"scream{i + 1}"]) for i in range(3)]; [alarm(t, l, i) for i, (t, l) in enumerate(zip(sc, (-8, -8.5, -7)))]
    cl = [t for t in np.arange(sc[0] + .62, s["33"] - .25, .315)]
    for i, t in enumerate(cl): lo = 4 * (at("L26") - .1 < t < ve("L26")); fx("the children clap", "pe/claps-child", t + .012 * (i % 3), -18.5 - lo - i % 2, ev=(.05, .29, .79, 1.05)[i % 4], L=.16, sp=.95 + .04 * (i % 3), lp=6000, pan=-.5); i % 2 == 0 and fx("clap", "pe/claps-child", t + .03, -19 - lo, ev=(.79, .29)[i // 2 % 2], L=.15, sp=1.1, lp=6000, pan=.45)
    fx("they laugh", "pe/kids-laugh-1", sc[1] - .3, -17, L=1.4, fo=.4, pan=-.45); fx("they laugh", "pe/kids-laugh-2", we("L26", 2) + .02, -20, ev=.9, L=1.0, fo=.3, pan=.4); fx("they laugh", "pe/kids-laugh-1", ve("L26") + .25, -16, ev=1.12, L=.75, fo=.2, pan=-.4); fx("the mother laughs, touched", "pe/mum-laugh-1", sc[1] - .42, -18, L=.95, fo=.2, lp=7500, pan=.2); fx("she laughs", "pe/mum-laugh-1", ve("L26") + .42, -18.5, ev=.98, L=.6, fo=.2, lp=7500, pan=.2)
    tk = H("take", C["take"]); [fx("one small finger after the other", "hand-pat", tk - .55 + .16 * i, -24, k=i % 3, sp=1.2, L=.1, lp=3500, bus="dry") for i in range(4)]; fx("it leaves the small arms", "sel/straw-1", tk + .5, -20, skip=.6, L=.4, hp=400, fi=.05, fo=.05)
    # ---- 33 from under the table, as in 1
    a = s["33"]; [fx("feet dangle, the bench creaks", "ax-creak", a + t, -28, k=k, L=.35, sp=.9, lp=3000, pan=p_) for t, k, p_ in ((.12, 1, -.5), (1.4, 3, .5))]; fx("her empty hand", "leather-rub", H("hand33", a + .95), -27, skip=2.4, L=.25, sp=.85, pan=.1); fx("closes", "iz-knuckle", a + 1.3, -27, k=2, sp=.65, L=.12); twigs(H("stop33", C["stop33"]), -10.5, .35)
    n = H("nod33", C["nod33"]); hem(n + .06, 4, -21, .15, 5, .1, "far"); g = H("leave33", C["leave33"]); tock(g + .22, -12, "snow", .15, "far"); fx("drag", "steps-snow-real", g + .55, -21, k=1, ev=3.18, L=.3, lp=3000, pan=.2, bus="far"); tock(g + 1.0, -14, "snow", .3, "far"); fx("she lifts it for the stroke", "sel/straw-1", BLACK - .42, -17, skip=.9, L=.42, hp=400, fi=.25, fo=.01, pan=.2); fx("lift", "pe/stick-air-2", BLACK - .36, -20, sp=.7, L=.36, lp=3000, fo=.01, pan=.2)
    swish(H("swish", C["swish"]), -5.5, "black")
# ================= voices
VOICE = {"N": -14.5, "P": -14., "G": -17.5, "M": -14.5}; UP = {"L03": .6, "L10": .8, "L11": .3, "L23": .6, "L25": .3, "L26": 1.2}                       # K-weighted active level per speaker; L14 (G) is not lifted: a small voice in an empty room, 3 dB under the narrator
def voices():
    dry = np.zeros((2, N + SR)); wet = np.zeros((2, N + SR)); rm = room(.38, 3000, "vo", .008, .8)
    for k, l in LN.items():
        x = load(VO + k + ".wav"); assert abs(len(x) / SR - l["dur"]) < .004, k; q = l["who"]
        x = eq(x, {"N": [(30, -40), (70, -6), (110, 0), (20000, 0)], "M": [(60, -40), (120, -6), (170, 0), (20000, 0)], "G": [(60, -40), (130, -8), (180, 0), (20000, 0)], "P": [(30, -40), (60, -5), (90, 0), (20000, 0)]}[q])
        n = int(.008 * SR); x = x.copy(); x[:n] *= .5 - .5 * np.cos(np.pi * np.arange(n) / n); x[-n:] *= np.linspace(1, 0, n); z = kw(x); m = env(x, .02) > .08 * env(x, .02).max(); g = VOICE[q] + UP.get(k, 0) - dB(rms(z[m])); x *= db(g); i = int(round(l["at"] * SR)); dry[:, i:i + len(x)] += x; g = db({"P": -15, "N": -24, "G": -13}.get(q, -19)); wet[0, i:i + len(x)] += x * g; wet[1, i:i + len(x)] += x * g
    wet = np.array([conv(wet[c], rm[c])[:N + SR] for c in (0, 1)]) * 1.4; return (dry + wet)[:, :N]
QUIET = [("8 the eye stands", C["hold"] + .06, C["page"] - .05), ("10 after the book", S["10"] + .5, C["air1"] - .04), ("14 the eye looks", S["14"] + .85, C["creak"] - .04), ("23 no answer", C["cluck1"] + .45, C["cluck2"] - .05), ("33 after the stroke", C["swish"] + .85, END)]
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

def main():
    SCORE = DIR + "score.wav"; os.makedirs(DIR, exist_ok=True); dep = [HERE + "/" + f for f in ("score.py", "timing.json", "hits.json") if os.path.exists(HERE + "/" + f)]
    if not os.path.exists(SCORE) or os.path.getmtime(SCORE) < max(map(os.path.getmtime, dep)): subprocess.run([sys.executable, HERE + "/score.py", SCORE], check=True, stdout=None if CHECK else subprocess.DEVNULL)
    mus = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", SCORE, "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float).reshape(-1, 2).T.copy(); assert mus.shape[1] == N
    sounds(); beds(); V = voices(); R, F = room(.5, 2800, "sfx", .01, .9), room(1.1, 1300, "yard", .03, .3); X = FX["dry"].copy()
    for b, h, g in (("room", R, .16), ("far", F, .45)): m = FX[b].mean(0); X += FX[b] * (1 - g * .3) + np.array([conv(.6 * FX[b][c] + .4 * m, h[c])[:X.shape[1]] for c in (0, 1)]) * g
    X = X[:, :N]
    # ---- the words push the music down (a little ahead, back in the pauses), the middle band more than the edges
    v = env(V.mean(0), .03); act = 1 - glide(1 - np.where(v > db(-34), 1., 0.), .10, .28); band = lambda y: np.array([eq(c, [(20, -60), (160, -40), (300, -2), (420, 0), (3600, 0), (5000, -5), (9000, -40), (20000, -60)]) for c in y]); mm = band(mus); mus = mm * db(-7 * act) + (mus - mm) * db(-3.5 * act); X *= db(-4 * act); bd = BED * db(-2 * act)
    q = np.ones(N)                                                                                    # the room holds its breath
    for a, b, d, f in ((C["hold"], C["page"], -22, .04), (S["10"] + .45, S["11"], -12, .3), (S["14"] + .7, C["creak"], -20, .12), (at("L14") - .1, ve("L14") + .3, -6, .08)): q = np.minimum(q, db(d * np.clip(np.minimum((tt - a) / f, (b - tt) / f), 0, 1)))
    a, b = C["hold"] + .01, C["page"] - .02; X *= db(-50 * np.clip(np.minimum((tt - a) / .04, (b - tt) / .02), 0, 1)); mus *= db(-50 * np.clip(np.minimum((tt - a) / .04, (b - tt) / .02), 0, 1)); bd *= q
    # ---- cut to black: everything off, 0.3 s of the room's own echo; then only THE STROKE
    edge = .5 + .5 * np.cos(np.pi * np.clip((tt - BLACK) / .012, 0, 1)); ir = room(.42, 2400, "sfx", .004, 1.); m = (mus + X + bd + V) * edge; i0 = int((BLACK - .6) * SR); tail = np.zeros((2, N))
    for c in (0, 1): z = conv(m[c, i0:], ir[c]); tail[c, i0:] = z[:N - i0]
    tail *= (tt >= BLACK) * np.clip((C["swish"] - .01 - tt) / .14, 0, 1) ** 2 * np.clip((tt - BLACK) / .006, 0, 1) * .12; V *= edge; X *= edge; mus *= edge; bd *= edge; X += FX["black"][:, :N]
    # ---- one pass per line: whatever is still less than 7.5 dB under the words goes down there
    g = np.ones(N)
    for it in range(4):
        rest = (mus + X + bd) * g
        for k, l in LN.items():
            i, j = int(l["at"] * SR), int(l["voEnd"] * SR); a, b = V[:, i:j], rest[:, i:j]; r_ = min(dB(rms(a)) - dB(rms(b)), dB(rms(kw(a))) - dB(rms(kw(b))))
            if r_ < 7.3: g *= 1 - (1 - db(r_ - 7.6)) * np.clip(np.minimum((tt - l["at"] + .07) / .06, (l["voEnd"] + .10 - tt) / .10), 0, 1)
    stems = {"voice": V, "music": mus * g, "sfx": X * g, "bed": bd * g}; mix = sum(stems.values()) + tail; f = int(.002 * SR); mix[:, :f] *= np.linspace(0, 1, f); mix[:, -480:] *= np.linspace(1, 0, 480); gain = 0.
    for it in range(4):
        y, red = limiter(mix * db(gain), db(-1.35)); wav(OUT, y); I, P, LRA = ebu(OUT)
        if abs(I + 14) < .06: break
        gain += -14 - I
    k24 = np.clip(np.round(y * 8388607), -8388608, 8388607).astype("<i4"); subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", "-bitexact", OUT], input=(k24 * 256).T.astype("<i4").tobytes(), check=True); I, P, LRA = ebu(OUT)
    json.dump(dict(cues=CUES, sounds=sorted(ROWS)), open(DIR + "cues.json", "w"), indent=0, default=float); print(f"{OUT}  {y.shape[1] / SR:.3f} s   I {I:.1f} LUFS  true peak {P:.1f} dBTP  LRA {LRA:.1f}  gain {gain:+.1f} dB, limiter at most {dB(red.min()):.1f} dB at {red.argmin() / SR:.2f} s, over 3 dB for {float((red < .708).mean() * END):.2f} s   {len(ROWS)} sounds")
    if CHECK: check(y, {k: v * db(gain) for k, v in stems.items()}, red, I, P, g)
def check(y, st, red, I, P, g):
    bad = []; say = lambda n, ok, t: (print(("ok   " if ok else "FAIL ") + n + ": " + t), ok or bad.append(n)); rest = (st["music"] + st["sfx"] + st["bed"]) * red; V = st["voice"] * red; cutl = lambda x, l: x[:, int(l["at"] * SR):int(l["voEnd"] * SR)]
    say("length", y.shape[1] == int(round(END * SR)), f"{y.shape[1]} samples"); say("loudness", abs(I + 14) <= .3, f"{I:.1f} LUFS"); say("true peak", P <= -1, f"{P:.1f} dBTP")
    print("line  who   voice dBFS   over the rest (plain / K-weighted)   pulled down there"); lo = 99
    for k, l in LN.items(): a, b = dB(rms(cutl(V, l))) - dB(rms(cutl(rest, l))), dB(rms(kw(cutl(V, l)))) - dB(rms(kw(cutl(rest, l)))); lo = min(lo, a, b); print(f"{k}   {l['who']}    {dB(rms(cutl(V, l))):6.1f}       {a:5.1f} / {b:5.1f}        {dB(g[int(l['at'] * SR):int(l['voEnd'] * SR)].min()):5.1f}")
    say("every line over the rest", lo >= 6, f"least {lo:.1f} dB (limit 6)")
    x = st["sfx"].mean(0) * red; e = env(x, .002); err = []
    for n, t in CUES:
        i = int(round(t * SR)); h = 48; ww = np.arange(max(192, i - 60 * h), min(i + 61 * h, N - 600), h)
        if n in ("twigs stop",): dn = 20 * np.log10((np.array([e[j - 480:j - 48].mean() for j in ww]) + 3e-4) / (np.array([e[j + 600:min(N, j + 1500)].mean() for j in ww]) + 3e-4)); err.append((n, t, (ww[int(np.argmax(dn))] - i) / SR * 1000)); continue
        if n in ("TWIGS dead stop", "SCRAPE"): continue
        up = 20 * np.log10((e[ww + 96] + 3e-4) / (np.array([e[max(0, j - 192):j - 48].mean() if j > 200 else 0 for j in ww]) + 3e-4)); up *= np.clip(e[np.minimum(ww + 480, N - 1)] / max(e[i:i + 1920].max(), 1e-9), .05, 1); err.append((n, t, (ww[int(np.argmax(up))] - i) / SR * 1000))
    far = [q for q in err if abs(q[2]) > 33]; say(f"onset of {len(err)} main cues within 33 ms", len(far) == 0, " ".join(f"{n}@{t:.2f}:{q:+.0f}" for n, t, q in far) or f"largest {max(abs(q[2]) for q in err):.0f} ms")
    Q = [(n, a, b, dB(rms(rest[:, int(a * SR):int(b * SR)]))) for n, a, b in QUIET]; print("silences, dBFS: " + "; ".join(f"{n} ({a:.2f}-{b:.2f}) {l:.0f}" for n, a, b, l in Q)); say("silences are quiet", max(q[3] for q in Q) <= -33, "limit -33 dBFS")
    hs, ht = drones(rest); say("no hum in music + effects + bed", hs <= 1.5, f"longest standing 50-120 Hz tone {hs:.1f} s at {ht:.1f} s")
    J = abs(np.diff(rest, axis=1, prepend=0)).max(0); say("no click", J.max() < .5 and abs(y[:, 0]).max() < .002 and abs(y[:, -1]).max() < 1e-4, f"largest sample jump in effects + music + bed {J.max():.2f} at {J.argmax() / SR:.2f} s")
    L = lambda n, p, q: round(10 * np.log10((kw(st[n][:, int(p * SR):int(q * SR)]) ** 2).sum(0).mean() + 1e-12), 1); print("LUFS per shot  voice / music / effects / bed"); print(" | ".join(f"{s['shot']} " + "/".join("-" if L(n, s["t0"], min(s["t1"], BLACK)) < -70 else f"{L(n, s['t0'], min(s['t1'], BLACK)):.0f}" for n in ("voice", "music", "sfx", "bed")) for s in T["shots"]))
    pk = lambda n, t: dB(abs(st[n][:, int(max(0, t - .01) * SR):int((t + .09) * SR)]).max()); weak = [(n, t, pk("sfx", t) - pk("music", t)) for n, t in CUES if n not in ("SCRAPE", "TWIGS dead stop", "twigs stop")]; print("main cues less than 3 dB over the music: " + (" ".join(f"{n}@{t:.1f}:{q:+.0f}" for n, t, q in weak if q < 3) or "none"))
    print("CHECK " + ("FAIL: " + ", ".join(bad) if bad else "PASS")); sheet(y, st, err)
def sheet(y, st, err):
    import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
    f, ax = plt.subplots(8, 1, figsize=(20, 19), gridspec_kw=dict(height_ratios=[2, 1.2] * 4)); m = y.mean(0)[::2]; W = 25
    for r in range(4):
        a, b = r * W, min((r + 1) * W, END); p, q = ax[2 * r], ax[2 * r + 1]; p.specgram(m[int(a * SR / 2):int(b * SR / 2)] + 1e-9, NFFT=2048, Fs=SR / 2, noverlap=1640, cmap="magma", vmin=-125, vmax=-35, xextent=(a, b)); p.set_yscale("log"); p.set_ylim(40, 11000); p.set_xlim(a, a + W); q.set_xlim(a, a + W); q.set_ylim(-60, 0); z = abs(y[:, int(a * SR):int(b * SR)]).max(0); z = z[:len(z) // 480 * 480].reshape(-1, 480).max(1); q.fill_between(a + np.arange(len(z)) * .01, -60, -60 + 25 * z, color="#c9b8a0", lw=0)
        for s in T["shots"]:
            if a <= s["t0"] < b: p.axvline(s["t0"], color="w", lw=.6, alpha=.6); q.axvline(s["t0"], color="k", lw=.5, alpha=.4); p.text(s["t0"] + .04, 7600, s["shot"], color="w", fontsize=11, weight="bold")
        for k, l in LN.items():
            if a <= l["at"] < b: q.axvspan(l["at"], l["voEnd"], color="#e8e8e8", zorder=0); q.text(l["at"], -6, k, fontsize=8)
        for n, c in (("bed", "#999999"), ("music", "#7a3fbf"), ("sfx", "#d9480f"), ("voice", "#1c7ed6")): h = 2400; z = (kw(st[n]) ** 2).sum(0)[:N // h * h].reshape(-1, h).mean(1); q.plot((np.arange(len(z)) + .5) * h / SR, 10 * np.log10(z + 1e-9), color=c, lw=1.2, label=n)
        for n, t, _ in err:
            if a <= t < b: q.plot([t], [-2], "v", color="k", ms=4)
        q.grid(alpha=.3); q.legend(loc="upper right", fontsize=8, ncol=4)
    plt.tight_layout(); out = (SHEETS if os.path.isdir(SHEETS) else DIR) + "/sound.jpg"; plt.savefig(out, dpi=60); print(out)
if __name__ == "__main__": main()
