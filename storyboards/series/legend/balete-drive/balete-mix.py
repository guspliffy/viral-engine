#!/usr/bin/env python3
"""Only in the mirror: the sound mix (23 Dec 2026). Every time comes from timing.json; the wipers run on BP.WIPE (one stroke = .75 s of board time).
  python3 -I CLIP/song/samples.py <samples dir>                       once: the instruments and the CC0 recordings
  python3 -I CLIP/song/score.py <samples dir> out/legend-balete-drive/music
  python3 -I CLIP/balete-mix.py <samples dir>                         -> out/legend-balete-drive/mix.wav + voice/music/fx.wav (they add up to the mix) + mix-report.json
Repo root; numpy + scipy + ffmpeg. INSIDE the taxi = roof rain, muffled engine; OUTSIDE = open rain: every cut between them is a hard cut in the sound.
Real silences: wipers stop (10), the empty seat (19, no music), the black after the bang, cues.still to cues.fall (the rain hangs). What each sound is: SOUND-PLAN.md."""
import sys, json, subprocess, os
import numpy as np
from scipy.signal import butter, sosfilt, lfilter, fftconvolve, resample_poly
from scipy.ndimage import minimum_filter1d
SMP = sys.argv[1]; D = "storyboards/series/legend/balete-drive"; O = "out/legend-balete-drive"; SR = 48000
T = json.load(open(f"{D}/timing.json")); C, L, DUR = T["cues"], T["lines"], T["end"]; N = int(round(DUR * SR)); S = {s["shot"]: s["t0"] for s in T["shots"]}; E1 = {s["shot"]: s["t1"] for s in T["shots"]}
word = lambda k, w, i=1: next(x[i] for x in L[k]["words"] if x[0].strip(".,?!'").lower().startswith(w)); at = lambda k: L[k]["at"]; end = lambda k: L[k]["voEnd"]
SHELF = {s["id"]: s for s in json.load(open("assets/sfx/horror-shelf.json"))["sounds"]}; BAN = set(json.load(open("assets/sfx/horror-shelf.json"))["banned"]); G = .75; LOG = []; MEM = {}
db = lambda x: 10 ** (x / 20); rng = np.random.default_rng(7); tt = np.arange(N) / SR
def raw(k, take=0):
    """a number = a Freesound recording (CC0) in the samples dir; a name = the horror shelf"""
    if (k, take) not in MEM:
        if k in REAL: MEM[k, take] = real(k, take); return MEM[k, take]
        if isinstance(k, int): p = f"{SMP}/fsd/{k}.wav"
        else: assert k not in BAN, k; p = SHELF[k]["takes"][take % len(SHELF[k]["takes"])]["file"]
        MEM[k, take] = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
    return MEM[k, take]
# Built from real recordings on the shelf (23 Dec: these fourteen first came from a sound generator; Jonny wants realistic sounds).
# name -> takes; a take = layers (shelf id, its take, [(from, to) in seconds, laid end to end], speed, dB)
_c = lambda *q: [("cloth-flap", 0, [q], 1., 0)]
REAL = {"root": [[("house-creak", 0, [(.42, 1.75), (3.7, 5.2), (5.45, 6.3)], .92, 0), ("cloth-wring", 0, [(.75, 4.6)], .9, -9)]], "tree-parts": [[("branch-crack", 1, [(0, 1.4)], .7, 0), ("bones-rattle", 0, [(.5, 2.4)], .7, -7)]],
    "vine": [[("cloth-wring", 0, [(q, q + .5)], .8, 0)] for q in (.75, 2.0, 2.75, 3.4)], "garland": [[("bones-rattle", 0, [(q, q + .3)], 1., 0)] for q in (.5, 1.25, 2.2, 3.7)],
    "towel": [_c(2.2, 3.1), _c(.3, 1.2), _c(1.2, 2.1), _c(3.4, 4.3), _c(2.6, 3.5)], "cotton": [_c(.6, 1.2), _c(1.6, 2.2), _c(3.6, 4.2)],
    "heart": [[("thump-wood", 0, [(0, .3)], .42, 0)]], "wood-hit": [[("thump-wood", q % 2, [(0, .3)], 1., 0)] for q in range(8)]}
def real(k, take):
    out = []
    for n, q, cuts, r, lv in REAL[k][take % len(REAL[k])]:
        x = raw(n, q); x = np.concatenate([fade(x[int(a * SR):int(b * SR)], .02, .06) for a, b in cuts]); out.append(speed(x, r) * db(lv))
    y = np.zeros(max(map(len, out))); [y.__iadd__(np.pad(x, (0, len(y) - len(x)))) for x in out]
    if k == "heart": j = int(.27 * SR); y = np.pad(y, (0, j)); y[j:] += y[:-j] * .6; y = flt(y, 35, 210)
    return y
def flt(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo, "high", fs=SR, output="sos"), x)
    return sosfilt(butter(o, hi, "low", fs=SR, output="sos"), x) if hi else x
def speed(x, r):
    if np.isscalar(r): p = np.arange(0, len(x) - 1, r)
    else: p = np.cumsum(np.geomspace(r[0], r[1], int(len(x) / np.sqrt(r[0] * r[1])))); p = p[p < len(x) - 1]
    i = p.astype(int); f = p - i; return x[i] * (1 - f) + x[np.minimum(i + 1, len(x) - 1)] * f
def fade(x, i=.004, o=.04):
    x = x.copy(); a, b = min(int(i * SR), len(x)), min(int(o * SR), len(x)); x[:a] *= np.linspace(0, 1, a); x[len(x) - b:] *= np.linspace(1, 0, b); return x
env = lambda x, s=.01: np.sqrt(np.convolve(x ** 2, np.ones(int(s * SR)) / int(s * SR), "same") + 1e-14)
B = {k: np.zeros((2, N)) for k in ("fx", "beds", "music", "voice")}
def put(b, x, t, p=0.):
    i = int(round(t * SR)); x = x[max(0, -i):]; i = max(0, i); n = min(len(x), N - i); x = SOFT * np.tanh(x / SOFT) if b == "fx" else x; a = (p + 1) * np.pi / 4
    if n > 0: B[b][:, i:i + n] += np.stack([x[:n] * np.cos(a), x[:n] * np.sin(a)]) * 1.414
SOFT = db(-7.5); ROOM = {}
def room(x, wet, tail=6., n=.7):
    if tail not in ROOM: k = int(n * SR); r = np.random.default_rng(3).normal(0, 1, k) * np.exp(-np.arange(k) / SR * tail); ROOM[tail] = flt(r, 250, 5000); ROOM[tail] /= np.sqrt((ROOM[tail] ** 2).sum())
    return np.concatenate([x, np.zeros(len(ROOM[tail]) - 1)]) + wet * fftconvolve(x, ROOM[tail])
def fx(k, t, lv, a=0., d=None, r=1., lo=60, hi=None, p=0., take=0, i=.004, o=.06, wet=0., hit=True, tail=6.):
    """one sound: a = start inside the recording, d = length, r = speed (a pair glides), lv = loudness of its loudest 200 ms in dBFS; hit = its first strong moment lands on t (within 5 ms)"""
    x = raw(k, take)[int(a * SR):]; x = x[:int(d * SR * (r if np.isscalar(r) else np.sqrt(r[0] * r[1]))) + int(.4 * SR)] if d else x
    x = flt(speed(x, r) if r != 1. else x, lo, hi)
    if hit: e = env(x, .006); j = int(np.argmax(e > .5 * e[:int((d or 9) * SR)].max())); pre = min(j, int(.03 * SR)); x = x[j - pre:]; t = t - pre / SR; x = fade(x, min(i, pre / SR), 0)
    x = x[:int(d * SR)] if d else x; w = min(len(x), int(.2 * SR)); c = np.cumsum(np.concatenate([[0], x ** 2])); q = np.sqrt((c[w:] - c[:-w]).max() / w); x = fade(x, 0 if hit else i, o) * db(lv) / q
    put("fx", room(x, wet, tail) if wet else x, t, p); LOG.append([round(t + (pre / SR if hit else 0), 3), k, lv])
def bed(k, t0, t1, lv, a=0., b=None, lo=60, hi=None, take=0, i=.008, o=.008, bus="beds", gl=(0, 0), r=1.):
    """a place: two different stretches of the recording left and right, looped with long crossfades; hard cuts"""
    x = flt(speed(raw(k, take), r) if r != 1. else raw(k, take), lo, hi)[int((a + .1) * SR):int(b * SR) if b else None]; n = int((t1 - t0) * SR); f = int(min(.5, len(x) / SR / 5) * SR); w = np.sin(np.linspace(0, np.pi / 2, f)) ** 2
    y = np.concatenate([x[f:-f], x[-f:] * (1 - w) ** .5 + x[:f] * w ** .5]); y *= db(lv) / np.sqrt((y ** 2).mean()); j = int(round(t0 * SR))
    for c, s in enumerate((0, len(y) * 5 // 11)): B[bus][c, j:j + n] += (fade(np.take(y, np.arange(s, s + n), mode="wrap"), i, o) * np.geomspace(db(gl[0]), db(gl[1]), n))[:N - j]
# ================================================================ PLACES
def inside(t0, t1, lv=0., leak=None, drive=True, **k):
    bed(420469, t0, t1, -38 + lv, 9, 25, lo=110, hi=5200, **k); bed(369492, t0, t1, -38 + lv, lo=250, **k)
    if leak is not None: bed(202898, t0, t1, leak, lo=200, **k)
    bed(152661, t0, t1, -42 + lv, 10, 20, lo=95, hi=900, **k) if drive else bed(369053, t0, t1, -44 + lv, lo=95, hi=900, **k)
def outside(t0, t1, lv=0., trees=-38, eng=None, **k):
    bed(202898, t0, t1, -31 + lv, lo=150, hi=9500, **k); bed("rain-leaves", t0, t1, trees + lv, lo=120, **k)
    if eng is not None: bed(401552, t0, t1, eng, lo=70, hi=2600, r=.86, **k)
inside(0, S["3"]); outside(S["3"], S["4a"], 0, eng=-37); inside(S["4a"], S["8"], .5); inside(S["8"], S["10"]); inside(S["10"], S["11"], -2, drive=False); inside(S["11"], S["13"])
inside(S["13"], S["18"], -4); inside(S["18"], C["brake"], 1); inside(C["brake"], C["backDoor"] + .03, -1, drive=False); inside(C["backDoor"] + .03, S["21"], -1, leak=-35, drive=False)
outside(S["21"], S["22"], 0, eng=-37); outside(S["22"], S["23a"], 0); bed(369494, S["22"], S["23a"], -33, lo=300)
outside(S["23a"], S["23b"], 1); inside(S["24"], S["25"], 3, drive=False)
outside(S["25"], S["26"], 0, -34, -40); outside(S["26"], C["still"], 1, -33, -36, o=.012)
outside(C["fall"], S["30"], 1.5, -31, -38, i=.003); bed(241195, C["fall"], S["30"], -31, i=.003, gl=(5, -3)); inside(S["30"], S["31"], -3, drive=False)
z = C["black"] + .3; inside(S["31"], z, 0, o=.28)
# ================================================================ WIPERS: rubber out, thunk on the turn, on every .75 s
W0 = raw(349188); e = env(W0, .02); pk = []; j = int(2.2 * SR)
while j < len(W0) - SR: q = j + int(np.argmax(e[j:j + int(1.02 * SR)])); pk.append(q); j = q + int(.55 * SR)
pk = [q for q in pk if e[q] > .25 * np.median(e[pk])][:18]; RUB = flt(raw(50904), 500, 5200)[int(.28 * SR):int(.98 * SR)]; RUB /= np.sqrt((RUB ** 2).mean())
def wipe(k, lv=0., hi=6500, t1=None, thunk=True, last=False):
    t = k * G; x = flt(W0[pk[k % len(pk)] - int(.05 * SR):pk[k % len(pk)] + int(.40 * SR)], 70, hi)
    if thunk: x = x * db(-23.5 + lv + (1.5 if k % 2 == 0 else -1)) / np.sqrt((x[:int(.2 * SR)] ** 2).mean()); q = env(x, .004); s = int(np.argmax(q > .5 * q.max())); put("beds", fade(x, .004, .15), t - s / SR, .1 if k % 2 else -.1); LOG.append([round(t, 3), "wiper", lv])
    n = int(.62 * SR); y = speed(RUB, len(RUB) / n * .97)[:n]; y = y * np.sin(np.linspace(0, np.pi, len(y))) ** 1.3 * db(-40 + lv); y = flt(y, None, hi)
    if t1: m = int((t1 - t - .06) * SR); y = fade(y[:m], 0, .006) * db(9)
    put("beds", y, t + .06)
for k in range(int(C["wipeStop"] / G) + 1):
    t = k * G; out = S["3"] <= t < S["4a"]; loud = 3 * np.clip((t - S["9"]) / 4, 0, 1)
    wipe(k, (-2 if out else 0) + loud, 9000 if out else 5200, t1=C["wipeStop"] if (k + 1) * G > C["wipeStop"] else None)
fx(202909, C["wipeStop"], -31, a=.38, r=.7, d=.12, hi=2500)                                          # the rubber sticks, half a stroke late
for k in range(int(np.ceil((S["12"] + .1) / G)), int(S["21"] / G) + 1): t = k * G; mu = S["13"] <= t < S["18"]; wipe(k, -7 if mu else -3 if t >= S["19"] else -1, 1600 if mu else 5200)
k = int((C["lastOff"] - G) / G); wipe(k); fx(349188, (k + 1) * G, -29, a=(pk[3] / SR) - .1, d=.4, hi=5200)          # 31: one last stroke
# ================================================================ HER LIGHT: the bulb under the piano note
def tink(t, lv=-27): fx(379408, t, lv, a=.27, d=.35, lo=700, r=1.12); fx(406614, t, lv - 5, d=.5, lo=900, p=-.15)
for t, v in ((C["flicker1"], -25), (word("L03", "white"), -31), (word("L05", "seven"), -29), (S["10"], -22), (C["light2"], -22), (C["lastOff"], -23)): tink(t, v)
for d in (.17, .34, .5): fx(406614, C["flicker1"] + d, -36, d=.08, lo=1200)
def plastic(t, d, lv, a=0., r=.8, src=323635, p=-.15, i=.1): fx(src, t, lv, a=a, d=d, r=r, lo=250, hi=5200, p=p, i=i, o=.12, hit=False)
def roots(t, lv, d=.8, r=.9, a=.44, p=0., k="root"): fx(k, t, lv, a=a, d=d, r=r, lo=70, p=p, o=.2, wet=.15)
def his(t, lv, k=0, d=.55, **q): fx("breath-slow", t, lv, take=1, a=(0., 1.12, 2.58, 3.82, 5.22, 6.52)[k], d=d, hit=False, i=.05, o=.18, lo=150, **q)     # one man, six breaths (even = in, odd = out)
def bead(t, lv=-37): fx("garland", t, lv, d=.16, r=1.35, lo=900, take=int(t * 7) % 4, p=.3)       # the garland ticks on the mirror
# 1-2
plastic(.86, .5, -33, 5.); bead(1.2); bead(2.05)
for k, v in ((3.0, -31), (3.75, -29), (4.5, -31)): roots(k + .03, v, .45, 1.25, .44 + .3 * (k - 3), .1)
plastic(4.55, .7, -33, 8.); his(5.26, -31, 0, .4)
# 3-5 the taxi comes; the flood; the dark
fx(241722, S["3"], -32, a=.6, d=S["4a"] - S["3"], lo=90, hi=5000, hit=False, i=.01, o=.01); roots(6.55, -33, .8, .7, 1.2, -.5); roots(8.2, -33, .9, .65, .6, .5)
fx(241722, 9.62, -27, a=2.6, d=2.1, lo=120, hi=2600, hit=False, i=.2, o=.5, p=-.5); fx("bucket-splash", 10.05, -31, d=1., lo=150, hi=2500, p=-.5); fx(433578, 10.76, -30, d=.42, hi=1500, r=.9, wet=.4, p=-.6); fx("thunder-far", 10.9, -27, a=.6, d=3.2, hi=1800, i=.3, o=1., hit=False)
fx(152661, S["4b"], -29, a=6.2, d=2.15, lo=75, hi=1400, hit=False, i=.05, o=.05); fx("leather-rub", 11.36, -28, a=2.2, d=.7, hit=False, i=.08); bead(11.6, -33); bead(11.9, -34); bead(12.3, -35)
for d in (.12, .75, 1.6): fx(13842, S["5"] + d, -36, a=.9, d=.3, lo=800)
# 6-8 the radio
def hiss(t0, t1, lv): x = flt(rng.normal(0, 1, int((t1 - t0) * SR) + 1), 600, 3000); w = flt(rng.normal(0, 1, len(x)), None, 9); x *= 1 + .5 * w / (np.abs(w).max() + 1e-9); put("fx", fade(x, .005, .005) * db(lv) / np.sqrt((x ** 2).mean()), t0)      # static is noise: made, not recorded
def key(t, lv=-24): fx(202909, t, lv, a=.38, d=.12, lo=300)
def static(t0, t1, lv=-36): hiss(t0, t1, lv); bed("record-crackle", t0, t1, lv - 1, lo=700, hi=3800, bus="fx", i=.005, o=.005); LOG.append([round(t0, 3), "static", lv])
key(S["6"] + .10); static(S["6"] + .1, at("L06") - .06, -31); key(end("L06") + .04); static(end("L06") + .04, end("L06") + .13, -28)
key(at("L07") - .16); static(at("L07") - .16, end("L07") + .1); static(at("L07") - .16, at("L07") - .03, -29); key(end("L07") + .1)
key(at("L08") - .16); static(at("L08") - .16, end("L08") + .06); static(at("L08") - .16, at("L08") - .03, -29); static(end("L08"), end("L08") + .06, -27); key(end("L08") + .06, -20)
fx("thunder-close", C["flash1"], -17, d=3.6, hi=2600, take=1, o=1.6); fx("leather-rub", C["flash1"] + .3, -30, a=2.4, d=.4)
for d, k, a, r, v, p in ((.15, "hinge-squeal", 2.6, .55, -30, -.3), (1.3, "ship-groan", 6.2, .9, -26, 0), (2.5, "root", .4, .75, -28, .3), (3.5, "hinge-squeal", .6, .5, -30, .5)): fx(k, S["8"] + d, v, a=a, d=1.5, r=r, hi=3800, hit=False, i=.25, o=.4, p=p, wet=.3)
# 9-10 three looks; the eye
roots(27.77, -30, .5, 1.05, .5, .2); lk = word("L09", "looks"); his(S["9"] - .02, -28, 2, .45); plastic(lk - .02, .4, -28, 9.)
for d in (.18, .27, .36, .47): fx("wood-hit", lk + d, -31, d=.07, r=1.5, lo=200, take=2, p=.2)
roots(word("L09", "closer"), -27, .7, .8, 1.2)
bed(51734, S["10"] + .05, S["11"], -45, 1.1, 1.6, lo=1500, bus="fx"); [fx(406614, t, -35, d=.09, lo=1400) for t in (31.62, 32.21, 32.9)]; roots(word("L10", "look") + .02, -33, .5, 1.1, .6, -.6); roots(word("L10", "me") + .02, -33, .5, 1.0, 1.4, .6)
# 11-12 the towel; three fingers
fx("cloth-flap", S["11"] + .10, -22, a=2.2, d=.45, hit=False, i=.05); fx(280205, S["11"] + .52, -19, d=.5, hit=False, i=.06, o=.1); fx("towel", C["towelOn"], -14, take=1, r=.8); fx("hand-pat", C["towelOn"], -17, d=.2, r=.6); fx("cloth-flap", C["towelOn"] + .1, -27, a=3.4, d=.7, hit=False, i=.05, o=.4); [bead(C["towelOn"] + d, -30 - 9 * d) for d in (.06, .22, .41, .66)]
fx("sigh-man", S["12"] + .03, -24, a=.3, d=.75, hit=False, i=.05, o=.3, lo=150)
for d in (0, .15, .30): fx("leather-rub", C["press"] + d, -22, a=1.9 + d, d=.20, r=.75, o=.08, p=.3); fx("cotton", C["press"] + d, -27, d=.18, take=1, p=.3)
# 13-17 the call
for d, n in ((0, .34), (.46, .28)): fx(426615, C["ring"] + d, -28, a=3.55, d=n, lo=90, hi=5000, i=.01, o=.02)
fx("cotton", C["press"] + 1.12, -30, d=.25); key(C["call"], -31); fx("cotton", 40.5, -36, d=.4, take=2)
his(end("L14") + .03, -28, 0, .5); m0 = C["maskBlink"][0]; tink(m0, -29); roots(m0, -26, .25, 1.4)
a, b = S["16"], S["17a"]; plastic(a + .12, b - a - .15, -29, 13.5, (.62, .8), i=.9); fx("leather-rub", a + .25, -25, a=1.8, d=b - a - .3, r=(.5, .72), hi=3500, hit=False, i=.6, o=.05, p=-.2); his(a + .15, -27, 2, .55, p=.2); his(a + 1.30, -26, 3, .6, p=.2)
bed(278122, b + .1, b + .8, -45, 3, 9, lo=600, bus="fx"); fx("whimper-woman", end("L16") + .02, -26, d=C["froze"] - end("L16") - .03, lo=450, hi=3400, hit=False, i=.02, o=.004); fx(50700, C["froze"], -31, a=2.75, d=.13, lo=500, hi=4000, i=.002, o=.003)
# 18 the tree
f2, br = C["flash2"], C["brake"]; fx("thunder-close", f2, -13, d=2.6, hi=5000, take=0, o=1.2); fx("thunder-close", f2, -19, d=2.2, hi=500, r=.7, take=2, o=1.)
fx(131385, br, -17, a=10.25, d=.80, lo=350, hi=3600, r=.94, o=.25); fx(86233, br + .62, -20, a=.72, d=.5, r=.8, hi=2500)
for k, d in enumerate((.30, .41, .58, .74)): fx("branch-crack", br + d, -19 + k % 2, d=.22, r=.7, take=k, p=-.5 + .33 * k, hi=3200); fx("wood-hit", br + d, -20, d=.2, take=k + 2, hi=1500, p=-.5 + .33 * k); fx("hand-pat", br + d, -22, d=.12, r=.7, p=-.5 + .33 * k)
for d in (.16, .34, .6): bead(br + d, -30)
# 19 nobody gets out
u, o_ = C["seatUp"], C["backDoor"]; plastic(u, .82, -25, 14.2, (.6, 1.15), i=.12); fx("leather-rub", u, -20, a=1.8, d=.82, r=(.55, 1.2), hit=False, i=.12, o=.05, p=-.3); fx("chair-moan", u + .05, -27, d=.7, r=(.55, .85), hi=3000, hit=False, i=.1, p=-.3)
fx(118248, o_, -15, d=.6, p=-.5); fx("hinge-squeal", o_ + .1, -26, a=.7, d=1.0, r=.62, take=1, hi=4200, hit=False, i=.12, o=.3, p=-.6, wet=.2); fx(249911, 60.68, -18, a=1.3, d=.55, p=-.6, wet=.25); fx("splash-small", 60.68, -25, d=.5, p=-.6); plastic(60.98, .22, -31, 6.)
# 20 the mirror is empty
fx("cloth-flap", C["towelOff"], -20, a=2.3, d=.5); fx("towel", C["towelOff"] + .28, -23, take=4, r=.8); [bead(C["towelOff"] + d, -31) for d in (.35, .52, .74)]; fx("sigh-man", 64.02, -25, take=2, a=.93, d=.62, hit=False, i=.04, o=.25, lo=150); fx(173007, 65.55, -24, d=.45)
# 21 the lamp; four blows from nowhere
lo_ = C["lampOut"]; [fx(406614, lo_ - d, -28, d=.12, lo=900, p=.4) for d in (.62, .44, .19)]; fx(171994, lo_, -20, a=.2, d=.28, lo=250, p=.4, o=.12); fx(400866, lo_, -26, d=.2, r=1.3, p=.4)
for k, d in enumerate(C["dents"]):
    v = -13.5 + 1.1 * k; fx([398984, 398988, 405647, 398984][k], d, v, d=.42, r=[.42, .3, .45, .34][k], lo=90, hi=7000, p=.35, wet=.2); fx(400866, d, v - 1, a=[0, 1.7, 3.45, 5.2][k], d=.45, r=.8, p=.3); fx(346300, d, v - 1, a=3.6, d=.40, r=[1.15, 1., .92, .8][k], p=.35, o=.2); fx("metal-screech", d + .06, v - 11, a=.3 + 1.2 * k, d=.36, r=.55, hi=3500, hit=False, i=.05, o=.15, p=.4)
fx(171998, C["dents"][1] + .14, -23, a=.75, d=1.1, lo=1200, hit=False, p=.4); fx(378289, C["dents"][2] + .16, -21, a=1.42, d=.8, lo=900, p=.45); fx("coin-wood", C["dents"][3] + .30, -30, d=.6, take=1, r=.8, p=.45); fx("hinge-squeal", C["dents"][3] + .12, -25, a=3., d=.75, r=.45, hi=2500, hit=False, i=.08, o=.3, p=.4)
fx(387983, C["dentTo"] + .06, -22, a=.4, d=.24, p=.5)
# 22 the shoe: rain, steps, one root
fx(404472, S["22"] + .05, -29, a=1.0, d=.5, p=.4); roots(word("L21", "shoe", 2) + .12, -27, .6, .8, 1.3, -.2); his(end("L21") + .02, -26, 5, .5)
# 23 that night
a, b, c, bn = S["23a"], S["23b"], S["23c"], C["bang"]
fx(241722, a, -21, a=2.55, d=b - a, lo=80, hit=False, i=.005, o=.005, p=0); fx(205507, a, -23, a=17.5, d=b - a, lo=80, hit=False, i=.005, o=.005)
for p, q, x in ((b, c, 13.), (c, bn, 17.)): fx(152661, p, -23, a=x, d=q - p, r=(1.15, 1.35), lo=75, hi=3500, hit=False, i=.005, o=.004)
bed(420469, b, bn, -32, 9, 25, lo=110, o=.004); bed(202898, b, bn, -36, o=.004); fx(333320, c, -20, a=2.75, d=bn - c, r=(.95, 1.35), lo=80, hit=False, i=.05, o=.004); fx("leather-rub", b + .25, -24, a=1.6, d=.6, hit=False, i=.1)
fx(164627, end("L22") + .01, -15, a=.32, d=bn - end("L22") - .01, lo=250, hi=5000, i=.004, o=.004); fx(346299, bn, -8.5, a=3.55, d=.30, lo=45, o=.12); fx(346300, bn, -9, a=3.6, d=.30, r=.8, lo=45, o=.12); fx(400866, bn, -12, d=.32, r=.6, o=.15)
t = bn + .27; k = 0      # only a wheel, running down
while t < S["24"] + 1.6: g = -24 - (7 if t > S["24"] else 0) - 4 * max(0, t - S["24"]); fx(218298, t, g, a=15. + .6 * k, d=.09, lo=250, p=.2); t += .10 * 1.14 ** k; k += 1
# 24 she is still moving
fx("whimper-woman", 79.90, -30, d=.5, lo=350, hi=2600, hit=False, i=.05, o=.2, wet=.7, tail=4.); fx("splash-small", 81.95, -36, take=1, hi=2500, wet=.5)
aw = C["away"]; fx("leather-rub", aw + .1, -28, a=2.3, d=.4); fx(333320, aw, -23, a=2.7, d=S["25"] - aw, r=(.72, 1.05), lo=75, hi=1800, hit=False, i=.015, o=.006)
# 25-26 right behind him
roots(C["part"], -18, 1.0, .8, .44, .2); fx("tree-parts", C["part"] + .05, -24, a=0., d=.9, r=.9, p=.3, hit=False, i=.05, o=.3); roots(at("L25") + .02, -29, .5, 1.1, 1.0, .5); roots(word("L25", "me") + .02, -29, .5, 1., 1.6, -.4); his(end("L25") + .02, -24, 0, .42)
s_ = C["still"]; t = S["26"] + .15; k = 0
while t < s_ - .2: roots(t, -28 + 8 * (t - S["26"]) / (s_ - S["26"]), .5, .8 + .07 * (k % 4), .44 + .55 * (k % 5), -.7 + .15 * k); fx("vine", t + .2, -31 + 7 * (t - S["26"]) / (s_ - S["26"]), d=.3, take=k, p=-.6 + .1 * k); t += .62 - .035 * k; k += 1
# 27 the rain hangs: his breath, his heart, one drop
for t, v in ((s_ + .30, -21), (s_ + 1.28, -23), (s_ + 2.16, -22), (s_ + 2.90, -20)): fx("heart", t, v, d=.6, hi=900, lo=40)
his(s_ + .06, -23, 2, .6); his(word("L27", "time", 2) + .10, -25, 3, .5); fx("cave-drip", C["openEyes"], -18, a=.42, d=.6, wet=.4)
bed(369053, s_, C["fall"], -52, lo=120, hi=1500); bed(369053, bn, S["24"], -54, lo=120, hi=1500)                                                    # a breath of air so the file is never digitally empty
# 28 her hand
roots(C["hold"], -25, .7, 1.05, .44); roots(C["hold"] + .55, -28, .6, 1.2, 1.5); his(end("L28") + .05, -25, 1, .55)
# 29 the rain is back; a door
sh = C["backDoorShut"]; fx("bucket-splash", C["fall"], -21, d=.7, lo=200); fx(173009, sh, -10, d=.45, p=.25, wet=.3); fx(50698, sh, -13, a=.2, d=.5, p=.25); fx(86233, sh + .16, -23, a=1.25, d=.6, r=.75, p=.1); fx("chair-moan", sh + .3, -31, d=.4, r=.6, hi=2500)
# 30-31 she wakes the phone; the first picture again
fx(426615, C["awake"], -29, a=3.55, d=.16, hi=5000); plastic(S["31"] + .55, .5, -33, 5.); bead(S["31"] + 1.2); roots(103.6 - .6, -33, .45, 1.25)
# ================================================================ MUSIC + VOICES
def stem(n): x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{O}/music/{n}.wav", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).T.astype(float); return np.pad(x, ((0, 0), (0, max(0, N - x.shape[1]))))[:, :N]
seg = lambda p, q, r=.01: np.clip((tt - p) / r, 0, 1) * np.clip((q - tt) / r, 0, 1)
strs, box = stem("strings"), stem("box"); far = seg(S["30"], DUR); ph = seg(C["ring"] - .02, C["call"] + .05); pno = stem("piano"); pno = pno * (1 - ph) + np.stack([flt(c, 600, 6000) for c in pno]) * ph * .55
b30 = np.stack([flt(c, 450, 4200) for c in box]); b30 += .5 * np.stack([fftconvolve(c, flt(np.random.default_rng(9 + i).normal(0, 1, SR) * np.exp(-np.arange(SR) / SR * 5), 400, 4000) * .02)[:N] for i, c in enumerate(b30)])
B["music"] += strs * .50 + pno * .62 + box * (1 - far) * .52 + b30 * far * .40 + stem("drums") * .62
def lufs(x): y = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585], x); y = lfilter([1, -2, 1], [1, -1.99004745483398, .99007225036621], y); return y
def loud(x2):                                                               # gated loudness of (channels, samples)
    y = sum(lufs(c) ** 2 for c in x2); w, h = int(.4 * SR), int(.1 * SR); c = np.cumsum(np.concatenate([[0], y])); q = (c[w::h] - c[:-w:h][:len(c[w::h])]) / w; q = q[q > 10 ** ((-70 + .691) / 10)]; q = q[q > q.mean() / 10] if len(q) else np.array([1e-9]); return -.691 + 10 * np.log10(q.mean())
RADIO, PHONE = {"L07", "L08"}, {"L12", "L14", "L15", "L16", "L29"}; sp = np.zeros(N)
for k, l in L.items():
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{O}/vo/{k}.wav", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float); x = flt(x, 75)
    if k in RADIO: x = flt(x, 380, 3300, 3); x = np.tanh(x / np.abs(x).max() * 3.2); x = flt(x, 330, 3600)
    if k in PHONE: x = flt(x, 240, 8200)
    put("voice", x * db(-16.5 - loud(np.stack([x, x]))), l["at"]); sp += seg(l["at"] - (.14 if l["at"] > .5 else .02), l["voEnd"] + .16, .12)
sp = np.clip(sp, 0, 1)
# ================================================================ BALANCE: a fixed step down under a voice, then a ceiling 8.5 LU under each line; no pumping
B["music"] *= 1 - .40 * sp; B["fx"] *= 1 - .30 * sp; B["beds"] *= 1 - .12 * sp
def short(x2, w=.2): y = sum(lufs(c) ** 2 for c in x2); n = int(w * SR); c = np.cumsum(np.concatenate([np.zeros(n // 2 + 1), y, np.zeros(n - n // 2)])); return (c[n:n + N] - c[:N]) / n
rest = B["music"] + B["fx"] + B["beds"]; R = -.691 + 10 * np.log10(short(rest) + 1e-12); g = np.zeros(N)
for k, l in L.items(): V_ = loud(B["voice"][:, int(l["at"] * SR):int(l["voEnd"] * SR)]); g = np.minimum(g, np.where((tt > l["at"] - .06) & (tt < l["voEnd"] + .05), np.minimum(0, V_ - 8.5 - R), 0))
h = np.hanning(int(.22 * SR)); g = np.convolve(minimum_filter1d(g, int(.40 * SR)), h / h.sum(), "same")
for k in ("music", "fx", "beds"): B[k] *= db(g)
B["fx"] = db(-5) * np.tanh(B["fx"] / db(-5)) + B.pop("beds")                                       # soft, so the limiter has little to do
for k in B: B[k] *= np.clip((DUR - tt) / .35, 0, 1) * np.clip(tt / .003, 0, 1)
# ================================================================ LOUDNESS: -14 LUFS, true peak <= -1.5 dBTP (posting speeds the sound up 1.08x: the rest is headroom)
CEIL = db(-1.6); gain = db(-14. - loud(sum(B.values())))
for _ in range(4):
    mix = sum(B.values()) * gain; pk4 = np.abs(resample_poly(mix, 4, 1, axis=1)).max(0).reshape(-1, 4).max(1)[:N]; q = np.minimum(1, CEIL / (pk4 + 1e-9)); w = int(.006 * SR); h = np.hanning(w); lim = 1 - np.convolve(1 - minimum_filter1d(q, w), h / h.sum(), "same"); lim = np.minimum(lim, q)
    gain *= db(-14. - loud(mix * lim))
lim = np.minimum(1, lim); wav = lambda n, x: subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", f"{O}/{n}.wav"], input=x.T.astype(np.float32).tobytes(), check=True)
for k in B: B[k] = B[k] * gain * lim; wav(k, B[k])
mix = sum(B.values()); wav("mix", mix)
if len(sys.argv) > 2: np.savez(sys.argv[2], duck=g[::480], lim=minimum_filter1d(lim, 480)[::480], raw=np.abs(sum(B.values())).max(0)[::480])
# ================================================================ NUMBERS
rest = B["music"] + B["fx"]; Rs = -.691 + 10 * np.log10(short(rest, .4) + 1e-12); bp = lambda x: flt(x, 1000, 4000); r14, v14 = bp(rest.mean(0)), bp(B["voice"].mean(0)); rm = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); M = {}
for k, l in L.items(): i, j = int(l["at"] * SR), int(l["voEnd"] * SR); v = loud(B["voice"][:, i:j]); M[k] = [round(v, 1), round(v - loud(rest[:, i:j]), 1), round(v - Rs[i:j].max(), 1), round(rm(v14[i:j]) - rm(r14[i:j]), 1)]
rep = dict(lufs=round(loud(mix), 2), true_peak_db=round(20 * np.log10(np.abs(resample_poly(mix, 4, 1, axis=1)).max()), 2), max_limiting_db=round(20 * np.log10(lim.min()), 1), limited_share=round(float((lim < .89).mean()), 4), worst_margin=min(m[1] for m in M.values()), worst_400ms=min(m[2] for m in M.values()), margins=M,
    shots={s["shot"]: round(loud(mix[:, int(s["t0"] * SR):int(s["t1"] * SR)]), 1) for s in T["shots"]}, cues=sorted(LOG, key=lambda x: x[0]))
json.dump(rep, open(f"{O}/mix-report.json", "w"), indent=0); print({k: v for k, v in rep.items() if k not in ("cues", "margins")}); print("line: voice LUFS, over the rest, worst 400 ms, 1-4 kHz"); print(M)
