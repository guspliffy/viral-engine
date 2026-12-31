#!/usr/bin/env python3
# The Soucouyant: the real recordings the shelf does not have, cut for this film -> sound/fx/*.ogg + fx.json (committed; run again only to change a cut, never needed for a new timing).
#   /tmp/vv/bin/python storyboards/series/legend/soucouyant/sound/cuts.py      (needs numpy, scipy; fetches from freesound.org into out/legend-sou/fs and reads every licence there first: only CC0 passes)
# fx.json: name -> hit = where in the file its loudest moment (or, for a rise, its dead stop) lies, in seconds; the mix puts THAT on the cue.
# All CC0 (freesound.org): FIRE 508110 "fire ambience, flames, crackles, pops" and 729395 "Campfire 01" | RICE 838989 "Pouring Rice on the Floor", 199930 "Rice Pour", 510289 "rice dropping"
# 564130 "Bacon Sizzle on pan" | 522299 "Crickets At Night" | 587907 "Forest at Night Ambience" | 443694 "Rooster Far" | 438371 "Angry Men Murmuring" | 480807 "Men Grunting and Growling"
# 351407 "HINGE-SQUEAK" | 459583 "Snap buttons" | 509854 "knuckle crack" | 629505 "drink;slurps;small" | 485402 "Slow Breathing Woman"
import html, json, os, re, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfiltfilt, iirpeak, lfilter
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); RAW = ROOT + "/out/legend-sou/fs"; OUT = HERE + "/fx"; os.makedirs(RAW, exist_ok=True); os.makedirs(OUT, exist_ok=True)
SR = 44100; INFO = {}; MEM = {}
get = lambda u: subprocess.run(["curl", "-sL", "-m", "120", u], capture_output=True).stdout
def rd(p): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
def raw(i):
    if i in MEM: return MEM[i]
    p = f"{RAW}/{i}.ogg"
    if not os.path.exists(p):
        t = get(f"https://freesound.org/s/{i}/").decode("utf8", "ignore"); lic = re.search(r"creativecommons\.org/([^\"\s<]*)", t); og = re.search(r'data-ogg="([^"]*)"', t)
        if not lic or "publicdomain/zero" not in lic[1]: sys.exit(f"{i}: not CC0 ({lic and lic[1]})")
        open(p, "wb").write(get(html.unescape(og[1]).replace("-lq", "-hq")))
    MEM[i] = rd(p); return MEM[i]
hp = lambda x, f, n=2: sosfiltfilt(butter(n, f, "high", fs=SR, output="sos"), x)
lp = lambda x, f, n=2: sosfiltfilt(butter(n, f, "low", fs=SR, output="sos"), x)
nrm = lambda x: x / (np.abs(x).max() + 1e-12)
def fade(x, a=.004, b=.05): x = x.copy(); n, m = max(1, int(a * SR)), max(1, min(len(x), int(b * SR))); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def cut(i, a, n): return raw(i)[int(a * SR):int((a + n) * SR)].copy()
def shelf(f): return rd(ROOT + "/assets/sfx/" + f)
def env(x, n): h = max(1, int(n * SR)); return np.sqrt(np.convolve(x * x, np.ones(h) / h, "same") + 1e-12)
def onsets(x, gap=.12, k=.22):
    """the sharp small events of a recording: (time, strength), strongest first"""
    e = env(x, .004)[::44]; d = np.maximum(0, e[5:] - e[:-5]); out = []
    for i in np.argsort(d)[::-1]:
        if d[i] < k * d.max() or len(out) > 300: break
        t = (i + 2) * 44 / SR
        if all(abs(t - u) > gap for u, _ in out): out.append((t, float(d[i])))
    return out
def save(name, x, hit=None, peak=.89):
    x = nrm(x) * peak; e = env(x, .02); INFO[name] = {"hit": round(float(np.argmax(e) / SR if hit is None else hit), 4), "sec": round(len(x) / SR, 3)}
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:a", "+bitexact", "-c:a", "libvorbis", "-q:a", "4", f"{OUT}/{name}.ogg"], input=x.astype(np.float32).tobytes(), check=True)
def mixn(n, *parts):
    y = np.zeros(int(n * SR))
    for x, t, g in parts:
        i = int(t * SR); x = nrm(x) * g; m = min(len(x), len(y) - i)
        if m > 0: y[i:i + m] += x[:m]
    return y
def loop(x, sec, xf=.5):
    k = int(xf * SR); y = x.copy()
    while len(y) < sec * SR: u = np.linspace(0, np.pi / 2, k); y = np.concatenate([y[:-k], y[-k:] * np.cos(u) + x[:k] * np.sin(u), x[k:]])
    return y[:int(sec * SR)]
def even(x, w=1.2, p=.6): e = env(x, w); m = np.median(e); return x * (m / (e + .2 * m)) ** p
def rate(x, r): return np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)

# ---- EMBERS: a real fire, two recordings laid over each other; the mix makes it breathe
a = hp(cut(508110, 1, 25), 90); b = hp(cut(729395, 30, 45), 120)
crk = np.tanh(nrm(b[:len(a)]) * 3.0)            # the pops held back so the glow is heard
save("embers", even(nrm(a) * .8 + crk[:len(a)] * .9))
# crust: cracks like burning wood, the sharpest pops of the campfire, one after the other
src = hp(raw(729395), 300); pops = [t for t, _ in onsets(src, .3, .12)][:14]
for k in range(4):
    save(f"crack{k}", mixn(.75, *[(fade(src[int((pops[(3 * k + j) % len(pops)] - .006) * SR):][:int(.22 * SR)], .002, .08), t, g) for j, (t, g) in enumerate(((.0, 1.), (.09, .55), (.21, .75), (.36, .4)))]), .01)
save("spray", fade(mixn(1.3, (hp(cut(729395, 59.8, 1.2), 700), 0, 1.), (hp(cut(199930, 2.0, 1.1), 2500), .02, .5), (hp(cut(508110, 8, 1.2), 1200), 0, .5)), .005, .7))
# a big fire SUCKED through a small hole, whistling up to nothing, cut dead
def suck():
    f = cut(508110, 3, 8); r = nrm(shelf("ai/oven-roar/oven-roar-01.wav"))
    src = nrm(np.tile(r, 3)[:int(6 * SR)]) + .7 * nrm(f[:int(6 * SR)]); n = int(1.15 * SR); u = np.arange(n) / n
    pos = np.cumsum(.7 + 2.6 * u ** 2.2); y = np.interp(pos, np.arange(len(src)), src); z = np.zeros(n); blk = 256; zi = np.zeros(2)
    for i in range(0, n, blk):
        v = u[i]; fc = 350 * (5200 / 350) ** (v ** 1.6); bb, aa = iirpeak(fc, 3 + 22 * v ** 2, fs=SR); o, zi = lfilter(bb, aa, y[i:i + blk], zi=zi); z[i:i + blk] = o
    z = nrm(z); y = nrm(y); out = y * (1 - u) ** .7 * .8 + z * u ** .6
    out *= .12 + .88 * u ** 1.3; return fade(out, .02, .006)
s = suck(); save("suck", s, len(s) / SR)
# ---- RICE
save("rice-pour", fade(hp(cut(838989, 0, 9.4), 150), .01, .4), .5)
save("rice-trickle", fade(even(hp(cut(199930, 14, 14), 600)), .2, .4), .5)
save("rice-splash", fade(mixn(1.4, (hp(cut(199930, 1.0, 1.3), 250), 0, 1.), (hp(cut(838989, 0, .9), 400), .01, .7)), .004, .8), .05)
# single grains and clicks: the sharpest tiny events of the dropped rice
g = hp(raw(510289), 1500); ev = [t for t, _ in onsets(g, .25, .1)]
good = []
for t in ev:
    s = g[int((t - .003) * SR):][:int(.07 * SR)]
    if len(s) < int(.07 * SR): continue
    tail = np.abs(s[int(.035 * SR):]).max() / np.abs(s).max()
    if tail < .45: good.append(fade(s, .001, .03))
    if len(good) == 8: break
for k, s in enumerate(good): save(f"grain{k}", s, .004)
kn = hp(raw(509854), 500); t = onsets(kn, .05, .3)[0][0]; save("knuckle", fade(kn[int((t - .004) * SR):][:int(.11 * SR)], .001, .06), .005)
# ---- salt hissing like water on a hot pan
z = hp(raw(564130), 900); h = np.argmax(env(z, 1.0)) / SR
save("salt-hiss", fade(even(mixn(2.6, (cut(564130, max(0, h - 1.0), 2.6), 0, .8), (hp(shelf("ai/cg-iron-hiss/cg-iron-hiss-01.wav"), 1200), 0, .9)), .4, .5), .003, .9), .05)
# ---- night, morning, the street
x = hp(cut(522299, 20, 22), 1800); save("crickets", fade(x, .05, .05))
save("night", fade(even(lp(hp(cut(587907, 62, 22), 120), 6000)), .05, .05))
save("rooster", fade(hp(cut(443694, .7, 2.6), 300), .02, .5))
m = lp(hp(cut(438371, 0, 26), 130), 850, 4); save("street-far", even(mixn(14, (m[:int(14 * SR)], 0, .8), (m[int(12 * SR):], 0, .7)), .8, .7))
gr = hp(raw(480807), 90)
def crowd(n, off, r):
    y = np.zeros(int(n * SR))
    for k, o in enumerate(off): s = rate(gr[int(o * SR):][:int((n * (r + .1 * k) + .3) * SR)], r + .09 * k); m = min(len(s), len(y)); y[:m] += nrm(s[:m]) * (1 - .1 * k)
    return y
save("growl", fade(lp(crowd(4.5, (2.0, 7.5, 13.0, 18.5), .82), 2400), .5, .3))
save("breath-crowd", fade(mixn(1.8, *[(rate(shelf("real/breath-slow/breath-slow-01.ogg")[int(a * SR):][:int(1.6 * SR)], r), t, v) for a, r, t, v in ((0.2, 1.0, 0, .8), (2.4, 1.15, .07, .6), (4.6, .9, .12, .5))]), .15, .5))
# ---- metal, button, mouth
hi = hp(raw(351407), 350)
save("lantern-creak", fade(rate(hi, 1.25)[:int(.9 * SR)], .02, .3))
sb = hp(raw(459583), 200); t = sorted(onsets(sb, .4, .3))[0][0]; save("button-snap", fade(sb[int((t - .004) * SR):][:int(.35 * SR)], .001, .2), .006)
sl = hp(raw(629505), 250); t = onsets(sl, .3, .3)[0][0]; save("sip", fade(sl[int(max(0, t - .12) * SR):][:int(.55 * SR)], .02, .15), min(t, .12))
# her breath: one breath in and one out of a sleeping woman (loudest two swells of the recording's first half minute)
br = hp(raw(485402), 120)[:int(40 * SR)]; e = env(br, .35); seg = []
on = e > .35 * np.percentile(e, 98); i = 0
while i < len(on):
    if on[i]:
        j = i
        while j < len(on) and on[j]: j += 1
        if (j - i) / SR > .7: seg.append((i / SR, j / SR))
        i = j
    else: i += 1
print("breaths", [(round(a, 2), round(b, 2)) for a, b in seg[:8]])
for k, (a, b) in enumerate(seg[1:5]): save(f"breath{k}", fade(br[int(max(0, a - .08) * SR):int((b + .12) * SR)], .08, .18))
json.dump(INFO, open(HERE + "/fx.json", "w"), indent=1)
print(len(INFO), "cuts,", len(good), "grains,", len(pops), "pops")
