#!/usr/bin/env python3
"""Tailypo: the sound mix, 1x clock, 48 kHz stereo, exactly timing.json `end`. After score.py (same folder); method from lechuza-redo/lechuza-mix.py.
  python3 storyboards/series/legend/tailypo/tailypo-mix.py [--check] [out.wav]      -> out/tp/mix/tailypo-1x.wav; --check prints the proof and draws out/tp/mix/check.jpg
ITS SOUND = THE STUMP ON WOOD: thump() = one pair, a slit drum (real hollow wood, VSCO 2 CE) + a dull block of wood + a pat of soft fur; the same pair at every KNOCK of board.mjs, softer on the quilt (26), softest under the bed (29).
Every effect is laid by its ONSET (found in the sample to 1 ms), not by the start of the file. A name with "=" is a main cue: --check finds its onset again in the finished effects.
Three real silences (before L14, L23, L27), nothing at stumpStop, at the hold (47.3-48) and after "me". No hum, no kenney/, no banned id (shelf() refuses them). Seeded, no clock: same input = same samples."""
import sys, os, json, subprocess, zlib
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.dont_write_bytecode = True
from score import SR, N, ROOT, T, C, LN, S, E, END, db, eq, conv, room, kw, rd as vsco, rng, wd, ve, at, wav
OUT = next((a for a in sys.argv[1:] if not a.startswith("--")), ROOT + "/out/tp/mix/tailypo-1x.wav"); CHECK = "--check" in sys.argv; DIR = ROOT + "/out/tp/mix/"; VO = ROOT + "/out/tp/vo/"; BLACK = C["end"]          # version 2: no black, BLACK = the last picture ends
SHELF = json.load(open(ROOT + "/assets/sfx/horror-shelf.json")); SH = {s["id"]: s for s in SHELF["sounds"]}; tt = np.arange(N) / SR; dB = lambda x: 20 * np.log10(max(float(x), 1e-9)); rms = lambda x: float(np.sqrt((x ** 2).mean()))
KNOCKS = [.1, .55, 1., 1.45] + [k for k in (S["3b"] + .02 + i * .27 for i in range(3)) if k < C["stumpStop"] - .1] + [C["stump"] + .95, C["stump"] + 1.3]          # = KNOCKS in board.mjs
_f = {}
def load(p, res=None):
    k = (p, res)
    if k not in _f: _f[k] = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
    return _f[k]
def src(i, k=0):
    """shelf id + take | sel/<file> = assets/sfx/selkie | v/<file> = VSCO 2 CE"""
    if i.startswith("sel/"): return load(f"{ROOT}/assets/sfx/selkie/{i[4:]}.flac")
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
FX = {b: np.zeros((2, N + 3 * SR)) for b in ("dry", "room", "far")}; ROWS, CUES = [], []
def shape(x, sp=1., lp=None, hp=40, tone=None):
    if sp != 1: x = np.interp(np.arange(int(len(x) / sp) - 1) * sp, np.arange(len(x)), x if sp <= 1 else eq(x, [(18000 / sp, 0), (22000 / sp, -60)]))
    return eq(x, [(20, -50), (hp * .6, -14), (hp, -2), (hp * 1.6, 0)] + ([(lp * .7, 0), (lp, -4), (lp * 2, -22), (lp * 4, -50)] if lp else [(20000, 0)]) if not tone else tone)
def put(x, t, bus, pan=0.):
    i = int(round(t * SR)); x = x[max(0, -i):]; i = max(0, i); n = min(len(x), FX[bus].shape[1] - i); th = (pan + 1) * np.pi / 4; FX[bus][0, i:i + n] += 1.414 * np.cos(th) * x[:n]; FX[bus][1, i:i + n] += 1.414 * np.sin(th) * x[:n]
def fx(what, i, t, lev, k=0, ev=None, skip=None, L=None, sp=1., lp=None, hp=40, pan=0., fi=.003, fo=None, bus="room"):
    """ev = the event in the file (s) whose onset falls on t; skip = no onset: from there, faded in over fi, starting at t. L = seconds kept. lev = loudest 50 ms, dB"""
    x = src(i, k); lp = lp or (6500 if i in ("bone-crack", "celery-snap", "neck-snap", "s2-neck", "wood-crack", "lt-comb", "dog-drink", "tm-lick") else None)      # dry cracks: no needle in the ear
    if skip is None: o = onset(x, ev); pre = min(o, int(.004 * SR * sp)); x = x[o - pre:]; t0 = t - pre / SR / sp
    else: x = x[int(skip * SR):]; t0 = t
    x = shape(x[:int((L or 99) * sp * SR) + SR // 10], sp, lp, hp); x = x[:int((L or 99) * SR)].copy(); a = min(len(x) // 2, max(24, int(fi * SR))); b = min(len(x) // 2, int((fo if fo else min(.12, len(x) / SR * .4)) * SR))
    x[:a] *= .5 - .5 * np.cos(np.pi * np.arange(a) / a); x[-b:] *= .5 + .5 * np.cos(np.pi * np.arange(b) / b); x *= db(lev - lvl(x)); x *= min(1, db(lev + 11) / abs(x).max()); put(x, t0, bus, pan); ROWS.append((round(t, 3), what, i + (f"#{k + 1}" if k or i in SH else ""), lev))
    if what.endswith("="): CUES.append((what[:-1], t))
_t = {}
def thump(t, n, lev, how="wood"):
    """the tail on the bed: a pair (n = 0 / 1), always the same two"""
    if (n, how) not in _t:
        y = np.zeros(int(.5 * SR))
        for i, k, sp, lp, l in (("v/varWood/log_drum/slitdrum1_mp_%d" % (1 + 2 * n), 0, .74, 1300, 0), ("thump-wood", 1 - n, .52, 1500, -5), ("hand-pat", 2, .8, 3200, -15), ("sel/hide-slap-2", 0, .7, 900, -9)):
            x = src(i, k); e = env(x); o = max(0, int(np.argmax(e > .12 * e.max())) - 100); x = shape(x[o:o + SR], sp, lp, 55)[:len(y)]; q = int(.05 * SR); x = x.copy(); x[-q:] *= np.linspace(1, 0, q); y[:len(x)] += x * db(l - lvl(x))
        if how == "quilt": y = eq(y, [(20, -40), (60, 0), (420, 0), (900, -7), (2500, -22), (8000, -50)])
        y[:24] *= np.linspace(0, 1, 24); y *= np.clip((np.arange(len(y), 0, -1)) / (.12 * SR), 0, 1); _t[n, how] = (y / db(lvl(y)), int(np.argmax(env(y) > .3 * env(y).max())))
    y, o = _t[n, how]; put(y * db(lev), t - o / SR, "room", -.12); ROWS.append((round(t, 3), "THUMP", "slit drum + wood block + fur", lev)); CUES.append(("thump", t))
BED = np.zeros((2, N))
def bed(i, k, a, b, lev, lp=None, hp=90, skip=0., pts=None, fi=.4, fo=.4):
    """a real ambience under a stretch of the film, looped with 0.6 s crossfades; lev = its RMS in dB; a pop of the fire stays under lev + 17"""
    x = shape(src(i, k)[int(skip * SR):], 1, lp, hp)[:int(24 * SR)]; X = int(.6 * SR); w = np.sqrt(np.linspace(0, 1, X)); y = x[:-X].copy(); y[:X] = y[:X] * w + x[-X:] * w[::-1]; n = int((b - a) * SR); e = env(y, .5); y = y / np.maximum(e / np.median(e), .5) ** .5
    o = int(a * SR); n = min(n, N - o); z = np.resize(y, n + 1500); z = z * db(lev) / rms(z); p = db(lev + 17); z = p * np.tanh(z / p); z *= db(lev) / rms(z); t = np.arange(n) / SR; g = np.sin(np.pi / 2 * np.clip(t / max(fi, 1e-4), 0, 1)) * np.sin(np.pi / 2 * np.clip((n / SR - t) / fo, 0, 1))
    if pts: g = g * db(np.interp(t + a, [p for p, _ in pts], [v for _, v in pts]))
    BED[0, o:o + n] += z[:n] * g; BED[1, o:o + n] += z[1401:1401 + n] * g; ROWS.append((round(a, 2), f"room bed to {b:.1f}", i + f"#{k + 1}", lev))

def beds():
    F = lambda a, b, l, sk=0., **q: bed("fire-crackle", 0, a, b, l, skip=sk, **q)
    F(0, S["6a"], -37, fi=.003, fo=.1); bed("wind-grass", 0, 0, S["4a"], -39, lp=2500, fi=.003, fo=1.); bed("fog-air", 0, S["4a"] - .5, S["6a"], -45, lp=1500)
    F(S["6a"], S["7"], -39, 6, fi=.05, fo=.05); bed("boil-thick", 0, S["6d"], S["7"], -33, lp=5000, fi=.01, fo=.03); bed("boil-thick", 1, S["6a"], S["6b"], -40, lp=3000, fi=.02, fo=.2)
    F(S["7"], S["11a"] + .4, -37, 12, fi=.05, fo=.8); bed("wind-grass", 0, S["7"], S["11b"], -45, lp=1500, fo=.1); bed("wind-howl", 1, S["11b"] - .1, S["12a"], -34, hp=150, lp=4500, fi=.12, fo=.12); bed("wind-grass", 0, S["11b"], S["12a"], -31, fi=.05, fo=.1)
    F(S["12a"], S["13a"], -44, 3, fi=.1, fo=.1); bed("fog-air", 0, S["12a"], S["13a"], -40, lp=2500, fi=.1, fo=.2)
    bed("bs-fire", 3, S["13a"], S["15b"], -40, fi=.1, fo=.1); bed("coals", 0, S["13a"], S["15b"], -45, hp=250, fi=.1, fo=.1); bed("wind-grass", 0, S["13a"], S["15b"], -44, lp=1800, fi=.1, fo=.1)
    F(S["15b"], S["16a"], -44, 8, fi=.05, fo=.1); bed("fog-air", 0, S["15b"], S["16a"], -40, lp=2500, fi=.05, fo=.1)
    bed("bs-fire", 0, S["16a"], S["19a"], -42, fi=.05, fo=.4); bed("wind-howl", 0, S["16a"], S["18b"] + 1.85, -36, hp=150, lp=4000, fi=.1, fo=.1, pts=[(S["16a"], -5), (S["18a"], -4), (S["18b"], 0), (S["18b"] + 1.8, 0)]); bed("wind-grass", 0, S["18b"] + 1.7, S["19a"] + .4, -42, lp=1200, fi=.1)
    bed("bs-fire", 3, S["19a"], S["25a"], -39, fi=.3, fo=.05); bed("coals", 0, S["19a"], S["25a"], -45, hp=250, fi=.3, fo=.05); bed("fog-air", 0, S["19a"], S["25a"], -43, lp=1500, fi=.3, fo=.05)
    bed("iz-birds", 0, S["25a"], S["29"], -41, hp=900, fi=.03, fo=.6, pts=[(S["25a"], 2), (S["26"], -2), (S["27"], -5), (S["29"], -8)]); bed("wind-grass", 0, S["25a"], BLACK, -42, lp=3000, fi=.03, fo=.02); F(S["26"], BLACK, -43, 2, fi=.1, fo=.02)

def sounds():
    s = S; w = lambda k, i: wd(k, i); we = lambda k, i: LN[k]["words"][i][2]; r = rng("tp")
    # ---- 1-3 the hook: a happy tail on wood, and the dog is over there
    for i, t in enumerate(KNOCKS): lv = -13 if t < 2 else -11.5 if t < 10 else -9.5; thump(t, i % 2 if t < 80 else i - 6, lv - (1.5 if i % 2 else 0))
    fx("the real dog growls in the door", "growl-dog", 0., -25, k=0, skip=.03, L=1.62, pan=.55, fi=.003, fo=.25, lp=5000); fx("bark 1=", "dog-bark-close", 1.72, -14, k=1, ev=1.01, L=.34, pan=.5); fx("bark 2=", "dog-bark-close", 2.56, -15, k=1, ev=2.88, L=.24, pan=.5); fx("growl", "growl-dog", 2.86, -28, k=2, ev=.12, L=.75, pan=.5, fo=.3)
    fx("she strokes the fur", "tm-hairwood", s["2"] + .1, -27, k=1, skip=3.0, L=.8, fi=.15, fo=.25, lp=6000); fx("again", "tm-hairwood", s["2"] + .85, -28, k=2, skip=3.2, L=.65, fi=.12, fo=.2, lp=6000)
    fx("hand on the arm", "tm-hairwood", C["slide"], -21, k=0, skip=.95, L=C["stops"] - C["slide"], fi=.08, fo=.05, lp=7000); fx("bone=", "bone-crack", C["stops"] + .02, -17, k=1, ev=.17, sp=.8, L=.22); fx("one press on the elbow", "iz-knuckle", C["stops"] + .17, -21, k=3, sp=.6)
    # ---- 4 it speaks
    fx("the bed gives", "dr-mattress-creak", s["4a"] + .04, -24, k=1, ev=.23, L=.7, fo=.3); fx("its breath", "kr-breath-wet", s["4a"] + .0, -27, k=2, skip=.2, L=.9, hp=120, fi=.15, fo=.4); fx("wet mouth opens", "iz-drool", we("L03", 1) + .1, -23, k=0, ev=.41, L=.55, sp=.7); fx("the jaw, a wet click", "iz-jawclick", s["4b"] - .06, -19, ev=.11, sp=.62); fx("skin pulls tight", "leather-rub", s["4b"] - .02, -26, skip=1.9, L=.6, sp=.8, fi=.08, fo=.2)
    # ---- 5 the axe stops dead
    fx("axe whoosh", "tk-bolo-swing", s["5a"] + .2, -14, sp=.62, L=.4, pan=.2); fx("the cloth of his arm", "vl-cloth-throw", s["5a"] + .06, -24, k=2, sp=.8, pan=.2); c = C["caught"]
    fx("dead stop in a fist=", "hand-pat", c, -7, k=1, sp=.55); fx("the handle", "v/varWood/log_drum/slitdrum3_ff_1", c, -11, sp=.8, lp=2600); fx("wood strains in the fist", "sel/leather-3", c + .1, -18, skip=.2, L=.6, sp=.6, fi=.04, fo=.2); fx("the handle creaks", "ax-creak", c + .3, -19, k=1, L=.45, sp=.8)
    j = [s["5b"] - .22, s["5b"] - .08, s["5b"] + .06, s["5b"] + .34, s["5b"] + .56, w("L04", 2) - .3, w("L04", 2) - .19, w("L04", 2) - .07, 11.33, 11.62, 11.9]          # it unfolds, joint after joint
    for i, t in enumerate(j): a, k, ev, sp = (("bone-crack", 1, .17, .7), ("celery-snap", 0, 1.27, .62), ("bone-crack", 2, .3, .62), ("celery-snap", 0, .28, .7), ("bone-crack", 2, 1.76, .75))[i % 5]; fx("joint", a, t, -17 + (i in (5, 6, 7)) * 2, k=k, ev=ev, sp=sp + .02 * i, L=.26, pan=-.3 + .06 * i)
    fx("ears brush the beams", "dry-rustle", C["sway"] - 1.25, -27, k=1, skip=.6, L=.9, pan=.2, fi=.2, fo=.3); [fx("the stump beats the air", "wings", t, -26, k=0, ev=.45, sp=.6, L=.3, lp=1500, pan=-.3) for t in (C["sway"] - .9, C["sway"] - .55)]; fx("a hand catches the beam", "taps-wood", C["sway"] - .78, -17, k=1, sp=.5, L=.4, lp=2500, pan=-.4); fx("the beam creaks", "floorboards", C["sway"] - .73, -20, k=1, ev=1.24, L=.4, pan=-.3)
    fx("the axe drops on the boards", "wood-clatter", s["6a"] - .08, -13, k=1, L=.26, pan=.3, fo=.05); fx("its iron", "sel/hammer-2", s["6a"] - .075, -20, L=.25, sp=.8, fo=.06, pan=.3)
    # ---- 6 that evening
    for i, t in enumerate((s["6a"] + .1, s["6a"] + .5, s["6a"] + .95)): fx("flour sack", "s2-sack", t, -23 - i, k=3 if i % 2 == 0 else 2, L=.32, hp=150, pan=.2)
    fx("fur over boards", "tm-hairwood", s["6a"] + .9, -29, k=0, skip=.7, L=.9, fi=.3, fo=.2, pan=-.2); fx("it feels its way", "tm-hairwood", s["6b"], -24, k=1, skip=2.6, L=1.0, fi=.05, fo=.25, pan=-.1); [fx("a soft pat", "hand-pat", t, -22, k=2, sp=.7, lp=2200) for t in (s["6b"] + .28, s["6b"] + .62, s["6b"] + 1.0)]; fx("Pa's boot", "vl-platform-step", C["blow"] - .2, -17, k=1, lp=3000, pan=.3)
    b = C["blow"]; fx("CHOP=", "axe-chop", b, -4.5, k=1, L=.8, sp=.92); fx("into the board", "sel/planks-3", b, -9, sp=.72, L=.45); fx("weight", "body-fall", b, -10, k=3, sp=.9, L=.3); fx("splinters", "wood-crack", b + .05, -17, k=1, ev=.15, L=.8, fo=.4, pan=.2); fx("the iron rings in the wood", "sel/hammer-1", b + .012, -18, sp=.55, L=.4, fo=.25)
    fx("the tail springs loose", "vl-cloth-throw", b + .3, -23, k=4, L=.3, pan=-.2); fx("it curls", "tm-hairwood", C["curl"] + .06, -20, k=0, skip=1.0, L=.34, fi=.06, fo=.12); fx("and once more", "tm-hairwood", C["curl"] + .52, -21, k=2, skip=3.25, L=.36, fi=.06, fo=.1)
    d = s["6d"]; fx("the spoon goes in=", "spoon-cup", d + .06, -13.5, L=.45, lp=9000); fx("she blows", "blow-out", d + .42, -30, k=1, L=.35, lp=5000); fx("she sips", "sip", d + .88, -20, k=1, L=.6); fx("she eats", "tm-chew", d + 1.28, -24, k=5); fx("she eats", "tm-chew", d + 1.56, -25, k=7); fx("Pa swallows", "gulp", d + 1.78, -24, k=1, ev=2.51, L=.3, pan=.4)
    # ---- 7-8 it smells her hair; the spoon
    fx("sniff 1=", "sniff-real", s["7"] + .06, -15, k=0, ev=2.4, sp=.78, L=.34, bus="dry"); fx("sniff 2=", "sniff-real", we("L06", 0) + .12, -14, k=1, ev=2.12, sp=.74, L=.46, bus="dry"); fx("two hairs lift", "dr-cloth-rasp", we("L06", 0) + .3, -30, k=2, L=.3); fx("it breathes out over her", "low-breath", s["8"] - .1, -30, k=0, L=.6, fi=.1, fo=.3)
    fx("soup drips", "sel/drop-c", s["8"] + .22, -20, sp=.85); fx("soup drips", "sel/drop-b", C["hair"] + .52, -23, sp=.8)
    # ---- 9-10 the deal
    fx("its breath beside his ear", "breath-dark", s["9a"] + .0, -22, sp=.8, L=.4, fo=.2, bus="dry"); fx("its breath", "kr-breath-wet", we("L08", 5) + .02, -23, k=2, skip=.5, L=.5, hp=150, fi=.08, fo=.2); P = C["points"]
    for i, t in enumerate(P): fx("claw=", "iz-claw-tap", t, -13, k=1 + i % 2, sp=.7); fx("claw on wood", "tk-tik", t, -16, k=i, sp=.6, lp=5000)
    fx("the hounds whimper", "dog-whine", P[0] + .16, -24, k=2, ev=.2, L=.5, lp=2500, sp=.92, pan=.6, bus="far"); fx("Calico", "dog-whine", P[1] + .2, -21, k=3, ev=.41, L=.42, pan=.3); fx("her spoon in the bowl", "spoon-cup", P[2] + .22, -27, L=.4, lp=6000, pan=-.3)
    fx("Pa breathes in", "gasp", s["10a"] + .04, -24, k=0, ev=2.27, sp=.72, L=.27, lp=4000, pan=.2); fx("the lips", "tm-smack", s["10a"] + .22, -31, k=0, sp=.8); fx("he shuts his mouth", "tm-smack", s["10c"] + .06, -29, k=1, sp=.7)
    # ---- 11 it runs away like tar; the barking stops
    p = C["pour"]; fx("it falls like a wet coat=", "sel/hide-slap-1", p + .06, -13, sp=.55, L=.5); fx("tar", "tk-wet-slide", p + .1, -16, k=2, skip=.8, L=1.25, sp=.62, lp=5000, fi=.05, fo=.4); fx("its ribs over the edge", "bones-rattle", p + .5, -25, ev=2.33, L=.5, sp=.7, lp=3000); fx("arm after arm", "nails-table", p + .82, -21, k=0, ev=.27, L=.35, sp=.8); fx("the last claws", "nails-table", p + 1.12, -22, k=2, ev=.58, L=.3, sp=.75)
    a = s["11b"]; q = C["ropeTight"]                                                     # one dog barks close and breaks off in the middle; the others fall silent with him
    fx("dogs, all of them", "tk-dogs", a - .02, -19, k=0, skip=.45, L=q - a + .08, fi=.03, fo=.06, pan=.35, bus="far"); [fx("the hound", "dog-bark-close", t, l, k=1, ev=ev, L=.2, sp=.84, pan=-.15, bus="far") for t, l, ev in ((a + .02, -15, 3.25), (w("L10", 1) - .46, -14, 3.46), (w("L10", 1) - .2, -14, 3.69), (q - .24, -15, 3.25))]; fx("Calico barks inside", "dog-bark-close", a + 1.02, -20, k=0, ev=1.83, L=.2, sp=1.05, pan=.5)
    fx("it breaks off=", "dog-whine", q, -11, k=2, ev=.2, sp=1.3, L=.1, fo=.02, bus="far"); fx("the rope creaks", "leather-rub", a + .5, -26, skip=1.9, L=1.2, sp=.7, fi=.2, fo=.05); fx("the rope snaps tight", "s2-string", q, -12, k=1, ev=.4, sp=.6, L=.25); fx("and hums no more", "v/varWood/wood_click3", q + .004, -17, sp=.5, L=.12); fx("snow falls off it", "sel/salt-2", q + .06, -30, L=.4, lp=6000); fx("the rope falls slack on the snow", "hand-pat", s["12a"] - .36, -25, k=2, sp=.5, lp=1800); fx("snow", "steps-snow-real", s["12a"] - .34, -27, k=4, ev=1.72, L=.3)
    # ---- 12 the trunk; the itch
    for i, t in enumerate((s["12a"] + .24, s["12a"] + .82)): fx("he shoves the trunk=" if not i else "again", "chair-drag", t, -14 - i, ev=(1.38, 2.1)[i], L=.55, sp=.7, lp=3500, fo=.18); fx("its weight", "sel/planks-1", t + .5, -21, sp=.5, L=.3, lp=1200); fx("floorboards", "s2-floor", t + .1, -23, k=0 + i)
    st = [s["12b"] + .06 + .25 * i + .06 for i in range(4)]                          # nails on wool: short dry strokes, up and down, plain to hear
    for i, t in enumerate(st): fx("she scratches=" if i == 0 else "she scratches", "lt-comb", t, (-13.5, -15, -16, -16)[i], k=0, ev=(.69, .91, 1.59, .69)[i], L=.17, sp=1.12, hp=500, bus="dry"); fx("wool", "s2-sheet", t + .01, -24, k=i, L=.18, hp=400, bus="dry")
    fx("he pulls the blanket up", "s2-skirt", we("L11", 3) + .06, -28, k=1, L=.4)
    # ---- 13-14 the second night
    fx("the trunk moves by itself=", "chair-drag", s["13a"] + .02, -13, ev=2.1, L=.85, sp=.5, lp=2600, fo=.3); fx("the trunk groans", "hs-shoji-slide", s["13a"] + .05, -20, k=3, skip=.2, L=.8, sp=.7, lp=2500, fi=.05, fo=.3)
    for i in range(4): t = s["13a"] + (1.1, 1.42, 1.8, 2.14)[i]; fx("elbow=" if not i else "elbow", "bone-crack" if i % 2 == 0 else "celery-snap", t, -10.5 + i * .5, k=1 if i == 0 else 2 if i == 2 else 0, ev=(.17, 1.27, .3, 2.43)[i], sp=.6 + .03 * i, L=.28, pan=-.3 + .2 * i); fx("tendon", "leather-rub", t + .03, -23, skip=.8 + .5 * i, L=.25, sp=.7)
    f = C["fingers"]; [fx("claw beside her fingers=" if not i else "claw", "iz-claw-tap", t, -15 - i * .7, k=1 + i % 2, sp=.8 + .05 * i, pan=-.2 + .12 * i, bus="dry") for i, t in enumerate((s["13b"] + .1, s["13b"] + .28, s["13b"] + .46, s["13b"] + .62))]; fx("one claw lifts her little finger", "iz-nailskin", f + .7, -28, k=1, ev=.56, L=.22)
    [fx("the hand walks away", "iz-claw-tap", t, -20, k=1 + i % 2, sp=.7, pan=.1 * i) for i, t in enumerate((48.12, 48.26, 48.39, 48.54))]; [fx("over the table", "iz-claw-tap", s["13c"] + q_, -20, k=1, sp=.8, pan=.3 - q_) for q_ in (.12, .26, .42)]; fx("the bowl turns", "bowl-scrape", s["13c"] + .5, -20, k=1, ev=.36, L=.45, pan=.2)
    k = C["lick"]; fx("one long wet lick=", "lick", k + .05, -9, ev=3.31, sp=.62, L=.75, fo=.25, bus="dry"); fx("the tongue goes round", "tm-lick", k + .5, -14, k=1, ev=.38, sp=.62, L=.6, fo=.2, bus="dry"); fx("the tongue goes round", "dog-drink", k + .98, -14, ev=.9, sp=.55, L=.4, fo=.12, bus="dry"); fx("the bowl under it", "bowl-scrape", k + .3, -23, k=0, skip=.7, L=.9, sp=.8, fi=.1, fo=.2)
    # ---- 15 the second dog
    fx("one dog outside", "dog-bark-far", C["who"] + .16, -19, ev=2.98, L=.45, pan=.4, bus="far"); fx("and no more", "dog-bark-far", C["who"] + .62, -20, ev=4.88, L=.11, fo=.02, pan=.4, bus="far"); q = C["collar"]
    fx("the collar rolls=", "sel/hammer-3", q + .05, -19, sp=1.5, L=.12); fx("the buckle rolls over the boards", "re-ring-floor", q + .08, -22, k=0, ev=.38, L=.9, sp=.55, lp=6000, fi=.05, fo=.3, pan=-.2); [fx("the dog bell", "sheep-bells", t, l, k=0, ev=ev, L=.35, sp=1.15, fo=.25, pan=pn) for t, l, ev, pn in ((q + .1, -21, .94, -.3), (q + .3, -23, 1.38, -.1), (q + 1.12, -20, 1.52, .1))]; fx("it falls over", "leather-rub", q + 1.1, -22, skip=2.2, L=.2); fx("leather on wood", "taps-wood", q + 1.13, -20, k=0, sp=.7, lp=3000)
    h = s["15b"]; fx("a hair out from between her teeth=", "s2-string", h + .3, -14.5, k=4, ev=.12, sp=.7, L=.45, hp=900, bus="dry"); fx("longer and longer", "dr-cloth-rasp", h + .55, -18, k=1, skip=.1, L=.75, sp=.9, hp=1200, fi=.1, fo=.1, bus="dry"); fx("it lets go", "sel/drop-e", h + 1.24, -26, sp=1.6, bus="dry")
    fx("she pats the quilt", "hand-pat", s["15c"] + .22, -23, k=1, sp=.6, lp=1500); fx("come", "hand-pat", s["15c"] + .52, -24, k=1, sp=.62, lp=1500); g = s["15c"]; fx("Calico growls at her", "growl-dog", g + .05, -20, k=0, skip=.1, L=1.95, fi=.1, fo=.3, pan=.25); [fx("his claws step back", "nails-table", t, -23, k=1, ev=ev, L=.15, pan=.3) for t, ev in ((s["15c"] + 1.1, 1.36), (s["15c"] + 1.26, 1.45))]
    # ---- 16-18 him or you
    c = C["crack"]; fx("knock, on the door=", "sel/bench-falls", c + .1, -15, sp=1.1, L=.16, lp=900, fo=.1); [fx("knuckles of bone", "v/varWood/log_drum/slitdrum0_ff_1", t, l, sp=.62, lp=1500) for t, l in ((c + .1, -9), (c + .5, -8))]; CUES.append(("second knock", c + .5)); fx("the door jolts", "cage-rattle", c + .505, -16, k=3, ev=.24, L=.5, sp=.85, fo=.25, lp=5000)
    [fx("the head turns upright", "s2-neck", t, -17, k=0 if i % 2 else 5, sp=.75) for i, t in enumerate((c + 1.17, c + 1.3, c + 1.42))]; fx("it breathes in the crack", "low-breath", c + .72, -26, k=0, L=.7, hp=150, fi=.1, fo=.3)
    fx("Calico's bell", "sheep-bells", C["down"] + .35, -23, k=0, ev=1.52, L=.4, sp=1.3, fo=.3, pan=.2); fx("his tail, once", "tm-hairwood", C["down"] + .55, -28, k=3, ev=.94, L=.3); fx("she throws her arms round him", "bb-cloth", s["17"] + .02, -22, k=1, ev=.14, L=.45); fx("bell", "sheep-bells", s["17"] + .14, -23, k=0, ev=1.38, L=.35, sp=1.3, fo=.25)
    q = s["18a"]; [fx("he pulls", "leather-rub", q + a_, -20, skip=2.1, L=.4, sp=.9, fo=.15) for a_ in (.2, .8)]; fx("bell", "sheep-bells", q + .1, -20, k=0, ev=.94, L=.4, sp=1.3, fo=.3); [fx("paws brace on the boards", "bs-nails-wood", t, -20, k=0, ev=ev, L=.3, sp=1.1, pan=.2) for t, ev in ((q + .22, 1.59), (q + 1.68, 1.91))]; fx("her fingers slide off his fur", "tm-hairwood", q + 1.36, -23, k=0, skip=1.0, L=.45, fi=.05, fo=.15); fx("he whines", "dog-whine", q + 1.5, -18, k=0, ev=1.59, L=.4, fo=.15, pan=.2)
    q = s["18b"]; fx("he whines once more", "dog-whine", q + .35, -20, k=0, ev=.28, L=.8, fo=.4, pan=.1); fx("the door closes over him", "wood-door-creak", q + .55, -19, k=1, skip=.1, L=1.25, sp=.75, fi=.1, fo=.08); fx("shut=", "door-slam-real", q + 1.9, -13, k=1, sp=.85, L=.4, lp=2500); fx("the latch falls", "sel/latch", q + 2.02, -18, lp=5000); fx("outside", "dog-whine", q + 2.1, -29, k=2, ev=.2, L=.35, lp=900, bus="far")
    # ---- 19-20 the fourth night
    q = s["19a"]; fx("the empty collar swings", "leather-rub", q + .05, -24, skip=2.3, L=.5, sp=1.2, fo=.2); fx("its bell", "sheep-bells", q + .1, -23, k=0, ev=1.52, L=.4, sp=1.3, fo=.3); fx("and back", "leather-rub", q + .8, -27, skip=3.2, L=.4, sp=1.2)
    fx("it rises: the boards", "floorboards", C["rise"] + .1, -21, k=0, ev=.81, L=.6, sp=.7); [fx("rib after rib", "iz-knuckle", t, -21, k=i, sp=.55) for i, t in enumerate((71.5, 71.75, 72.35, 72.55, 72.76))]; fx("tock: a claw on the bed=", "v/varWood/wood_click3", 73.15, -13, sp=.55, L=.2); fx("claw", "tk-tik", 73.15, -15, k=2, sp=.6)
    q = C["take"]; fx("he steps in front of her", "vl-platform-step", q + .1, -18, k=0, lp=2500); fx("two claws take the axe=", "tk-tik", q + .42, -14, k=3, sp=.7); fx("out of his hands", "leather-rub", q + 1.15, -20, skip=1.4, L=.35, sp=.9); fx("the axe falls=", "wood-clatter", q + 1.96, -12, k=2, ev=.24, L=.45, pan=.4, fo=.2); fx("iron on wood", "sel/hammer-2", q + 1.96, -18, sp=.7, L=.3, pan=.4)
    q = s["20b"]; fx("it smells his mouth=", "dog-sniff", q + .1, -11, k=1, ev=.79, hp=150, sp=.72, L=.25, bus="dry"); fx("twice", "sniff-real", q + .42, -11.5, k=0, ev=3.1, sp=.7, L=.35, bus="dry")
    for i, t in enumerate((q + .86, q + 1.08, q + 1.3)): fx("the claws close, " + ("one=", "two=", "three=")[i], "leather-rub", t + .012, -17 + i, skip=2.1 + .3 * i, sp=.8 + .05 * i, L=.24, fi=.02); fx("cloth", "s2-string", t, -17, k=0 if i < 2 else 5, sp=.7); fx("claw", "tk-tik", t, -15, k=1 + i % 2, sp=.6)
    # ---- 21 it drags him
    q = s["21a"]
    for i, (t, d) in enumerate(((q + .04, .66), (q + .88, .62), (q + 2.0, .66))):
        fx("DRAG=" if not i else "drag", "bs-nails-wood", t, -11.5, k=3, ev=(.01, .24, 1.71, 2.19)[i], L=d, sp=.8, fo=.12, pan=(-.2, .2)[i % 2]); fx("heels", "jg-tatami", t, -14, k=1, ev=(.2, .48, 1.84, .2)[i], L=d, sp=.75, lp=3500, fo=.15); fx("the quilt comes along", "mp-rustle", t + .05, -21, k=0, ev=.45, L=d, hp=120, fo=.2); fx("nails on boards", "bs-nails-wood", t + .16, -16, k=1, ev=(.92, 1.88, 2.48, .92)[i], L=.3, pan=.3)
        fx("a board knocks", "body-fall", t + d - .06, -16, k=2, ev=.17, L=.25, lp=1500)
    c = C["head"]; [fx(f"neck {i + 1}=", a, t, -9 + i, k=k, ev=ev, sp=sp, L=.3) for i, (t, a, k, ev, sp) in enumerate(((c + .37, "bone-crack", 1, .17, .7), (c + .6, "neck-snap", 0, None, .8), (c + .84, "celery-snap", 0, 2.43, .55)))]
    # ---- 22 JUMP: its scream = pig squeal + fighting cats + lion, all real, over the strings
    q = C["jump"]; fx("JUMP=", "pig-squeal", q, -7, ev=1.68, sp=.8, L=.62, fo=.3, hp=250, bus="dry"); fx("the cats in it", "cat-fight", q, -10, k=1, ev=.36, sp=.68, L=.7, fo=.35, bus="dry"); fx("the lion in it", "lion-growl", q, -10, k=1, ev=2.12, sp=1.2, L=.8, fo=.4, bus="dry"); fx("strings scraped with a tin", "guitar-scream", q, -12, k=1, ev=.01, sp=1.25, L=.6, fo=.3)
    q = s["22b"]; fx("claws into the pillow, left=", "sel/hide-slap-1", q + .01, -9, sp=.5, L=.4, pan=-.5, lp=3000); fx("the bed takes it", "sack-thump", q + .012, -9, k=0, ev=.12, L=.5, sp=.8, pan=-.3); fx("right", "sack-thump", q + .2, -11, k=1, ev=.26, L=.4, sp=.85, pan=.5); fx("feathers", "wings", q + .1, -20, k=1, ev=.13, L=1.1, sp=.8, hp=300, fi=.02, fo=.5); fx("the bed cracks", "wood-crack", q + .03, -17, k=1, ev=.03, L=.4); fx("cloth tears", "cloth-tear", q + .04, -18, k=1, ev=.05, L=.35); fx("Pa hangs on its fur", "mp-rustle", q + .85, -23, k=0, ev=.29, L=.5, hp=150)
    # ---- 23-24 (the thumps); the claws let go
    q = s["24a"]; fx("it goes backwards", "tk-wet-slide", q + .02, -24, k=1, skip=.8, L=.9, sp=.55, lp=3500, fi=.1, fo=.3); [fx("claw", "iz-claw-tap", t, l, k=1 + i % 2, sp=.75, pan=-.2 + .1 * i) for i, (t, l) in enumerate(((q + .12, -19), (q + .26, -20), (q + .4, -20), (q + .58, -21)))]; fx("the last one lets go=", "tk-tik", q + .92, -14, k=0, sp=.7)
    fx("the flame stands up", "iz-flame", s["24b"] + .12, -24, k=0, ev=.28, L=.8, fo=.4, pan=-.4); thump(s["24b"] + .62, 0, -17, "quilt"); thump(s["24b"] + .97, 1, -18.5, "quilt")          # from under the boards: it has not gone away
    # ---- 25 morning
    q = s["25a"]; [fx("bark=" if not i else "bark", "dog-bark-close", t, l, k=k, ev=ev, L=.24, sp=sp, pan=pn) for i, (t, l, k, ev, sp, pn) in enumerate(((q + .06, -14, 1, 1.01, .9, -.5), (q + .22, -17, 0, 1.83, 1.05, .4), (q + .98, -19, 1, 2.88, .84, -.3), (q + 1.18, -20, 1, 3.25, .9, .3), (q + 2.05, -20, 0, 1.83, 1.05, .5)))]; fx("they pant", "dog-pant", q + .3, -25, ev=.7, L=2.6, fi=.05, fo=.5, pan=-.2); [fx("paws in the snow", "steps-snow-real", q + t, -25, k=4, ev=ev, L=.35, sp=1.2, pan=-.4 + .3 * i) for i, (t, ev) in enumerate(((.1, .01), (.55, .64), (1.25, 1.14), (1.9, 1.72)))]; fx("bells", "sheep-bells", q + .4, -28, k=0, ev=1.38, L=1.2, sp=1.25, fo=.5)
    q = s["25a"]; fx("it comes up behind them", "tm-hairwood", q + .74, -21, k=0, skip=1.0, L=.7, fi=.08, fo=.2); fx("a claw on the boards", "iz-claw-tap", q + .98, -15, k=1, sp=.7, pan=-.3); fx("and the other", "iz-claw-tap", q + 1.2, -16, k=2, sp=.66, pan=.3); fx("its breath", "low-breath", q + 1.3, -20, k=0, L=.9, fi=.12, fo=.3); [fx("neck", a, q + t, -14, k=k, ev=ev, sp=sp, L=.24) for t, a, k, ev, sp in ((1.74, "bone-crack", 1, .17, .7), (1.86, "bone-crack", 2, .3, .62))]
    q = C["sill"]; [fx("he runs in", "nails-table", q - .4 + .13 * i, -22, k=1, ev=ev, L=.12, sp=1.1, pan=.4 - .1 * i) for i, ev in enumerate((.2, .3, 1.36))]; fx("he stops=", "nails-table", q + .02, -16, k=1, ev=1.45, L=.3); fx("he sniffs", "dog-sniff", q + .45, -20, k=0, ev=.85, hp=200, L=.55, fo=.2, bus="dry"); fx("and growls", "growl-dog", q + .86, -16, k=0, ev=.28, L=.8, fo=.25)
    # ---- 26 the same two bars, the same pair: it is hers
    q = C["thump0"]; thump(q, 0, -15, "quilt"); thump(q + .3, 1, -16.5, "quilt"); q = C["thump"]; thump(q, 0, -14.5, "quilt"); thump(q + .35, 1, -16, "quilt"); fx("she strokes the fur", "tm-hairwood", s["26"] + .35, -29, k=1, skip=3.0, L=.8, fi=.15, fo=.25, lp=6000); fx("sleepy breath", "s2-sleep", s["26"] + 1.5, -33, k=0, L=.5, fi=.1, fo=.2)
    # ---- 27-28
    fx("Calico growls=", "growl-dog", we("L26", 0) + .15, -15, k=0, ev=.28, L=1.2, fo=.35, pan=.2); fx("fur between two fingers", "dr-hair-hiss", s["28a"] + .12, -25, k=1, ev=.26, L=.4, fo=.2, bus="dry"); fx("the cloth goes tight=", "s2-string", s["28a"] + .72, -17, k=1, ev=.4, sp=.7, L=.2, bus="dry"); fx("the quilt moves", "s2-skirt", s["28a"] + .74, -25, k=0, L=.35, fo=.15); fx("a second tug", "s2-string", s["28a"] + 1.2, -20, k=1, ev=.4, sp=.75, L=.18, bus="dry")
    # ---- 29 under the bed
    q = C["under"]; fx("she lifts the quilt", "s2-skirt", q + .1, -24, k=1, L=.33); fx("quilt", "vl-sheet-slide", q + .12, -26, k=0, skip=1.5, L=.7, fi=.1, fo=.3); fx("two eyes catch the light", "low-breath", q + .55, -27, k=0, L=.55, fi=.12, fo=.3)
    [fx("claw closes, softly" + "=" * (not i), "iz-claw-tap", t, -20 - i, k=1 + i % 2, sp=.62, pan=.1 * i, bus="dry") for i, t in enumerate((q + .78, q + .9, q + 1.02))]; fx("round the fur", "tm-hairwood", q + .8, -26, k=2, skip=3.25, L=.36, fi=.05, fo=.15); thump(C["close"] + .44, 0, -13)

# ================= voices
VOICE = {"N": -14.5, "A": -14.5, "P": -14.3, "T": -13.6}; UP = {"L17": .8, "L21": 1.2, "L22": 1.2, "L10": .4, "L27": .5, "L14": -1.5}                       # K-weighted active level per speaker, a little more where the orchestra is
def voices():
    dry = np.zeros((2, N + SR)); wet = np.zeros((2, N + SR)); rm = room(.38, 3000, "vo", .008, .8)
    for k, l in LN.items():
        x = load(VO + k + ".wav"); assert abs(len(x) / SR - l["dur"]) < .004, k; q = l["who"]
        x = eq(x, {"N": [(30, -40), (70, -6), (110, 0), (20000, 0)], "A": [(60, -40), (130, -8), (180, 0), (20000, 0)], "P": [(30, -40), (70, -6), (100, 0), (20000, 0)], "T": [(25, -40), (50, -4), (75, 1.5), (150, 2), (260, 0), (20000, 0)]}[q])
        if k == "L16": x = eq(x, [(60, -12), (110, 0), (500, 2), (1300, 0), (2200, -7), (4000, -16), (9000, -36)])          # through the door (still every word: the band to 1.5 kHz stays)
        if k == "L10": x = eq(x, [(60, -12), (160, -3), (300, 0), (20000, 0)])                                               # outside: thin, no walls
        n = int(.008 * SR); x = x.copy(); x[:n] *= .5 - .5 * np.cos(np.pi * np.arange(n) / n); x[-n:] *= np.linspace(1, 0, n); z = kw(x); m = env(x, .02) > .08 * env(x, .02).max(); x *= db(VOICE[q] + UP.get(k, 0)) / rms(z[m]); i = int(round(l["at"] * SR)); dry[:, i:i + len(x)] += x
        g = db({"T": -17, "N": -24}.get(q, -20)) if k not in ("L10", "L16") else db(-30 if k == "L10" else -12); wet[0, i:i + len(x)] += x * g; wet[1, i:i + len(x)] += x * g
    wet = np.array([conv(wet[c], rm[c])[:N + SR] for c in (0, 1)]) * 1.4; return (dry + wet)[:, :N]
def glide(g, a, r):
    """a gain curve that goes down over a s before it is needed and comes back over r s"""
    h = 96; q = g[::h].copy(); n = len(q); ka, kr = np.exp(-h / SR / (a / 2.5)), np.exp(-h / SR / (r / 2.5)); f = q.copy()
    for i in range(1, n): f[i] = min(q[i], 1 - (1 - f[i - 1]) * kr) if q[i] >= f[i - 1] else q[i]
    b = f.copy()
    for i in range(n - 2, -1, -1): b[i] = min(f[i], 1 - (1 - b[i + 1]) * ka)
    k = 5; b = np.convolve(np.r_[[b[0]] * k, b, [b[-1]] * k], np.hanning(2 * k + 1) / np.hanning(2 * k + 1).sum(), "valid"); return np.interp(np.arange(N), np.arange(n) * h, b)
SIL = [(S["14b"] - .02, at("L14") - .02, ve("L14") + .04), (KNOCKS[-1] + .17, at("L23") - .02, ve("L23") - .02), (at("L27") - .62, at("L27") - .02, ve("L27") + .5)]     # the three silences: (from, line, to)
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
    SCORE = DIR + "score.wav"; assert os.path.exists(SCORE), "run score.py first"; mus = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", SCORE, "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float).reshape(-1, 2).T.copy(); assert mus.shape[1] == N
    sounds(); beds(); V = voices(); R, F = room(.5, 2800, "sfx", .01, .9), room(1.1, 1300, "yard", .03, .3); X = FX["dry"].copy()
    for b, h, g in (("room", R, .16), ("far", F, .45)): m = FX[b].mean(0); X += FX[b] * (1 - g * .3) + np.array([conv(.6 * FX[b][c] + .4 * m, h[c])[:X.shape[1]] for c in (0, 1)]) * g
    X = X[:, :N]
    # ---- the words push the music down (a little ahead, back in the pauses), the middle band more than the edges
    v = env(V.mean(0), .03); need = np.where(v > db(-34), 1., 0.); act = 1 - glide(1 - need, .10, .28); deep = np.interp(tt, *zip(*[(0, 1), (S["21a"] - .1, 1), (S["21a"], 1.15), (S["23a"], 1.15), (S["23a"] + .1, 1)]))
    band = lambda y: np.array([eq(c, [(20, -60), (160, -40), (300, -2), (420, 0), (3600, 0), (5000, -5), (9000, -40), (20000, -60)]) for c in y]); mm = band(mus); mus = mm * db(-7 * act * deep) + (mus - mm) * db(-3.5 * act * deep); X *= db(-4 * act); bd = BED * db(-2 * act)
    q = np.ones(N)                                                                                    # the room holds its breath
    for a, b, d, f in ((C["stumpStop"] + .02, S["4a"], -16, .05), (C["fingers"] + .86, 48.05, -14, .05), (C["me"], C["jump"], -12, .03), (S["23a"], S["24a"], -26, .04), (S["28a"], S["28b"] - .6, -12, .3)): q = np.minimum(q, db(d * np.clip(np.minimum((tt - a) / f, (b - tt) / f), 0, 1)))
    for a, l, b in SIL: g = db(-60 * np.clip(np.minimum((tt - a) / .06, (b - tt) / .08), 0, 1)); q = np.minimum(q, g); X *= g; mus *= g; q = np.maximum(q, db(-24) * (g < .9))
    bd *= q; rest = mus + X + bd; edge = .5 + .5 * np.cos(np.pi * np.clip((tt - BLACK + .42) / .41, 0, 1)); ir = room(.42, 2400, "sfx", .004, 1.); m = (rest + V) * edge; i0 = int((BLACK - .6) * SR); tail = np.zeros((2, N))        # the last thump rings out under the last picture, then the file ends (no black, no extra tail)
    for c in (0, 1): z = conv(m[c, i0:], ir[c]); tail[c, i0:] = z[:N - i0]
    tail *= (tt >= BLACK) * np.clip((BLACK + .28 - tt) / .28, 0, 1) ** 2 * np.clip((tt - BLACK) / .006, 0, 1) * .16; V *= edge; X *= edge; mus *= edge; bd *= edge
    # ---- one pass per line: whatever is still less than 7.5 dB under the words goes down there
    g = np.ones(N); rat = {}
    for it in range(3):
        rest = (mus + X + bd) * g
        for k, l in LN.items():
            i, j = int(l["at"] * SR), int(l["voEnd"] * SR); a, b = V[:, i:j], rest[:, i:j]; r_ = min(dB(rms(a)) - dB(rms(b)), dB(rms(kw(a))) - dB(rms(kw(b)))); rat[k] = r_
            if r_ < 7.3: g *= 1 - (1 - db(r_ - 7.6)) * np.clip(np.minimum((tt - l["at"] + .07) / .06, (l["voEnd"] + .10 - tt) / .10), 0, 1)
    g_fit = g; stems = {"voice": V, "music": mus * g, "sfx": X * g, "bed": bd * g}; mix = sum(stems.values()) + tail; f = int(.002 * SR); mix[:, :f] *= np.linspace(0, 1, f); gain = 0.; mix[:, int((BLACK + .28) * SR):] = 0
    for it in range(4):
        y, red = limiter(mix * db(gain), db(-1.35)); wav(OUT, y); I, P, LRA = ebu(OUT)
        if abs(I + 14) < .06: break
        gain += -14 - I
    k24 = np.clip(np.round(y * 8388607), -8388608, 8388607).astype("<i4"); subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", "-bitexact", OUT], input=(k24 * 256).T.astype("<i4").tobytes(), check=True); I, P, LRA = ebu(OUT)
    json.dump(dict(cues=CUES, sounds=sorted(ROWS)), open(DIR + "cues.json", "w"), indent=0); print(f"{OUT}  {y.shape[1]} samples = {y.shape[1] / SR:.4f} s   I {I:.1f} LUFS  true peak {P:.1f} dBTP  LRA {LRA:.1f}  gain {gain:+.1f} dB, limiter at most {dB(red.min()):.1f} dB at {red.argmin() / SR:.2f} s, over 3 dB for {float((red < .708).mean() * END):.2f} s   {len(ROWS)} sounds")
    if CHECK: check(y, {k: v * db(gain) for k, v in stems.items()}, red, I, P, g_fit)
def check(y, st, red, I, P, g):
    bad = []; say = lambda n, ok, t: (print(("ok   " if ok else "FAIL ") + n + ": " + t), ok or bad.append(n)); rest = (st["music"] + st["sfx"] + st["bed"]) * red; V = st["voice"] * red
    say("length", y.shape[1] == int(round(END * SR)), f"{y.shape[1]} samples"); say("loudness", abs(I + 14) <= .3, f"{I:.1f} LUFS"); say("true peak", P <= -1, f"{P:.1f} dBTP"); say("no clipping", abs(y).max() < .95, f"sample peak {dB(abs(y).max()):.1f} dB")
    r = {k: (dB(rms(V[:, int(l['at'] * SR):int(l['voEnd'] * SR)])) - dB(rms(rest[:, int(l['at'] * SR):int(l['voEnd'] * SR)])), dB(rms(kw(V[:, int(l['at'] * SR):int(l['voEnd'] * SR)]))) - dB(rms(kw(rest[:, int(l['at'] * SR):int(l['voEnd'] * SR)])))) for k, l in LN.items()}
    say(f"voice over the rest ({len(r)} rows, plain / K-weighted dB)", len(r) == 29 and min(min(v) for v in r.values()) >= 6, " ".join(f"{k} {a:.1f}/{b:.1f}" for k, (a, b) in r.items()))
    x = st["sfx"].mean(0) * red; e = env(x, .002); err = []
    for n, t in CUES:                                       # found again in the finished effects track: the steepest rise of a 4 ms level within 60 ms of the picture
        i = int(round(t * SR)); h = 48; w = np.arange(max(192, i - 60 * h), i + 61 * h, h); up = 20 * np.log10((e[w + 96] + 3e-4) / (np.array([e[max(0, j - 192):j - 48].mean() if j > 200 else 0 for j in w]) + 3e-4)); up *= np.clip(e[np.minimum(w + 480, N - 1)] / max(e[i:i + 1920].max(), 1e-9), .05, 1); err.append((n, t, (w[int(np.argmax(up))] - i) / SR * 1000))
    say(f"onset error of {len(err)} main cues (limit 33 ms)", max(abs(q) for *_, q in err) <= 33, " ".join(f"{n}@{t:.2f}:{q:+.0f}" for n, t, q in err))
    Q = []
    for (a, b, _), k in zip(SIL, ("L14", "L23", "L27")): z = rest[:, int((a + .08) * SR):int(b * SR)]; l = LN[k]; Q.append((k, round(a + .08, 2), round(b, 2), dB(rms(V[:, int(l['at'] * SR):int(l['voEnd'] * SR)])) - dB(rms(z)), dB(rms(z))))
    say("the three silences", min(q[3] for q in Q) >= 25, " ".join(f"before {k} ({a}-{b} s): {d:.0f} dB under the voice ({l:.0f} dBFS);" for k, a, b, d, l in Q))
    J = lambda q: abs(np.diff(q, axis=1, prepend=0)).max(0); loc = lambda j, t: float(j[max(0, int((t - .004) * SR)):int((t + .004) * SR)].max()); j, jv, jr = J(y), J(V), J(rest); ed = max(max(loc(jv, l["at"]), loc(jv, l["at"] + l["dur"])) for l in LN.values())        # a plosive inside a take is speech, not a click: the takes are tested at their two ends, everything else everywhere
    say("no click", max(loc(j, 0), loc(j, BLACK), loc(j, END - .005), ed) < .05 and abs(y[:, 0]).max() < .002 and abs(y[:, -1]).max() == 0 and jr.max() < .5, f"largest sample jump at the start {loc(j, 0):.3f}, at black {loc(j, BLACK):.3f}, at the end {loc(j, END - .005):.3f}, at the ends of the 30 takes {ed:.3f}; anywhere in effects + music + bed {jr.max():.2f} at {jr.argmax() / SR:.2f} s")
    a = y[:, int((BLACK - .3) * SR):int(BLACK * SR)]; off = y[:, int((BLACK + .3) * SR):]; say("last picture rings out", dB(rms(a)) < -24 and off.size == 0, f"last 0.3 s {dB(rms(a)):.0f} dB, file ends with the picture")
    L = lambda n, p, q: round(10 * np.log10((kw(st[n][:, int(p * SR):int(q * SR)]) ** 2).sum(0).mean() + 1e-12), 1); print("LUFS per shot  voice / music / effects / bed"); print(" | ".join(f"{s['shot']} " + "/".join("-" if L(n, s["t0"], min(s["t1"], BLACK)) < -70 else f"{L(n, s['t0'], min(s['t1'], BLACK)):.0f}" for n in ("voice", "music", "sfx", "bed")) for s in T["shots"]))
    pk = lambda n, t: dB(abs(st[n][:, int(max(0, t - .01) * SR):int((t + .09) * SR)]).max()); print("effect peak over music peak at the cue, dB: " + " ".join(f"{n}@{t:.1f}:{min(60, pk('sfx', t) - pk('music', t)):+.0f}" for n, t in CUES)); low = {k_: round(float(dB(g[int(l["at"] * SR):int(l["voEnd"] * SR)].min())), 1) for k_, l in LN.items()}; print("extra pull-down under a line:", {k_: q for k_, q in low.items() if q < -.2})
    print("CHECK " + ("FAIL: " + ", ".join(bad) if bad else "PASS")); sheet(y, st, err)
def sheet(y, st, err):
    import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
    f, ax = plt.subplots(8, 1, figsize=(20, 21), gridspec_kw=dict(height_ratios=[2, 1] * 4)); m = y.mean(0)[::2]
    for r in range(4):
        a, b = r * 28, min((r + 1) * 28, END); p, q = ax[2 * r], ax[2 * r + 1]; p.specgram(m[int(a * SR / 2):int(b * SR / 2)] + 1e-9, NFFT=2048, Fs=SR / 2, noverlap=1640, cmap="magma", vmin=-125, vmax=-35, xextent=(a, b)); p.set_yscale("log"); p.set_ylim(40, 11000); p.set_xlim(a, a + 28); q.set_xlim(a, a + 28); q.set_ylim(-60, 0)
        for s in T["shots"]:
            if a <= s["t0"] < b: p.axvline(s["t0"], color="w", lw=.5, alpha=.5); p.text(s["t0"] + .04, 8200, s["shot"], color="w", fontsize=8)
        for k, l in LN.items():
            if a <= l["at"] < b: q.axvspan(l["at"], l["voEnd"], color="#dddddd"); q.text(l["at"], -57, k, fontsize=8)
        for n, c in (("bed", "#999999"), ("music", "#7a3fbf"), ("sfx", "#d9480f"), ("voice", "#1c7ed6")): h = 2400; z = (kw(st[n]) ** 2).sum(0)[:N // h * h].reshape(-1, h).mean(1); q.plot((np.arange(len(z)) + .5) * h / SR, 10 * np.log10(z + 1e-9), color=c, lw=1.2, label=n)
        for n, t, _ in err:
            if a <= t < b: q.plot([t], [-2], "v", color="k", ms=4)
        q.grid(alpha=.3); q.legend(loc="upper right", fontsize=8, ncol=4)
    plt.tight_layout(); plt.savefig(DIR + "check.jpg", dpi=75)
if __name__ == "__main__": main()
