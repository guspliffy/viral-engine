#!/usr/bin/env python3
# The Demon Lover: the real recordings the shelf does not have, cut for this film -> sound/fx/*.ogg + fx.json (committed; run again only to change a cut, never needed for a new timing).
#   python3 storyboards/series/legend/demon-lover/sound/cuts.py [name ...]     (fetches from freesound.org into out/dl/a1/fs and reads every licence there first: only CC0 passes; needs numpy, scipy; THE KNOCK also needs out/instruments, see score.py)
# fx.json: name -> hit = where in the file its blow (or, for a rise, its dead stop) lies, in seconds: the mix puts THAT on the cue.
# THE KNOCK: 757520 "Window Smack" greenlinker (CC0); 872506 "drumming with fists, glass door with metal frame" IGS_EMBSEN (CC0); 570486 "Window knock" avreference (CC0); giant drum by hand: VSCO 2 CE (CC0)
#            its water: 637956 "water movements submerge head small splashes" kyles (CC0); 484187 "Underwater Movement" Tim_Verberne (CC0)
# THE SEA: 484187 (CC0); 705058 "Sea waves underwater, back and forth, close to the rocks" felix.blume (CC0); 438821 "Big Surf on Rocks" craigsmith (CC0); 379905 "NIAGARA WATERS ROARING" KevinT1001 (CC0); 193783 "Waves crashing in tunnel" jhumbucker (CC0)
# BUBBLES: 349885 "Hydrophone water bubbles 4" thaighaudio (CC0); 387952 "Water + straw, bubbling 2" giddster (CC0)
# GLASS: 342546 "Ice cracking" timbreknight (CC0); 249549 "glass_break2" FngerSounds (CC0); 212698 "Breaking a glass bottle" dasebr (CC0); 183452 "Wood Crack 2" (CC0)
# CURTAIN: 547838 "Curtain Rail Draw Fast" Frozentape (CC0); 168006 "Shower Curtain" gmarchisio (CC0) | LATCH: 710871 "Metal Gate Latch 02" (CC0); 407305 "door wood heavy antique castle dungeon lock" kyles (CC0)
# THE SHIP: 869103 "Tall dead tree splintering" ozymandias37 (CC0); 515312 "timber tree falling 2" matt_beer (CC0); 438331 "Wood Splinters" craigsmith (CC0); 675970 "Battering ram hits castle door" craigsmith (CC0); 145721 "Mooring Rope" Rmutt (CC0); 448975 "flag" GeorgeHopkins (CC0); 465605 "SailDeploy" codefhd (CC0)
#            450255 "Lovis ship sailboat below deck wood creaks" (CC0)
# THE HOOF: 479789 "Horse Walk on Wood Interior" craigsmith (CC0) with 675970 (CC0) | BONES: 621977 "Multiple Bones Cracking" rydra_wong (CC0); 836891 "Slime Moving" amoel46747 (CC0) | WATER ON BOARDS: 154457 "Water on Wood" lucaslara (CC0); 268340 "Kitchen Sink Draining" (CC0); 508178 "Water Pouring Out of Bucket" (CC0)
import html, json, os, re, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfiltfilt, lfilter
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); RAW = ROOT + "/out/dl/a1/fs"; OUT = HERE + "/fx"; INS = ROOT + "/out/instruments/vsco/"
os.makedirs(RAW, exist_ok=True); os.makedirs(OUT, exist_ok=True); SR = 44100; ONLY = sys.argv[1:]; MEM = {}
INFO = json.load(open(HERE + "/fx.json")) if os.path.exists(HERE + "/fx.json") else {}
get = lambda u: subprocess.run(["curl", "-sL", "-m", "120", u], capture_output=True).stdout
def rd(p): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
def raw(i):
    if i in MEM: return MEM[i]
    p = f"{RAW}/{i}.ogg" if isinstance(i, int) else i
    if not os.path.exists(p):
        t = get(f"https://freesound.org/s/{i}/").decode("utf8", "ignore"); lic = re.search(r"creativecommons\.org/([^\"\s<]*)", t); og = re.search(r'data-ogg="([^"]*)"', t)
        if not lic or "publicdomain/zero" not in lic[1]: sys.exit(f"{i}: not CC0 ({lic and lic[1]})")
        open(p, "wb").write(get(html.unescape(og[1]).replace("-lq", "-hq")))
    MEM[i] = rd(p); return MEM[i]
hp = lambda x, f, n=2: sosfiltfilt(butter(n, f, "high", fs=SR, output="sos"), x)
lp = lambda x, f, n=2: sosfiltfilt(butter(n, f, "low", fs=SR, output="sos"), x)
bp = lambda x, a, b, n=2: sosfiltfilt(butter(n, [a, b], "band", fs=SR, output="sos"), x)
def fade(x, a=.002, b=.05): x = x.copy(); n, m = max(1, int(a * SR)), max(1, min(len(x), int(b * SR))); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m) ** 1.5; return x
def cut(i, a, n): x = raw(i); return x[max(0, int(a * SR)):int((a + n) * SR)].copy()
def rate(x, r): return np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
nrm = lambda x: x / np.abs(x).max()
def rise(x):                                                   # its steepest moment (3 ms windows)
    h = 44; e = np.sqrt(np.convolve(x * x, np.ones(132) / 132, "full")[131:][::h]); d = e[4:] - e[:-4]; return (int(np.argmax(d)) + 4) * h / SR
def save(name, x, hit=None):
    if ONLY and name not in ONLY: return
    x = x / np.abs(x).max() * .89; INFO[name] = {"hit": round(float(rise(x) if hit is None else hit), 4), "sec": round(len(x) / SR, 3)}
    p = f"{OUT}/{name}.ogg"; subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:a", "+bitexact", "-c:a", "libvorbis", "-q:a", "5", p], input=x.astype(np.float32).tobytes(), check=True)
def hitat(i, t, n, r=1., lo=60, pre=.0, w=.08):                 # a blow that begins exactly at sample 0 (or `pre` before it); t = about where it lies
    x = hp(cut(i, t - w, n + 2 * w), lo); h = rise(x[:int(2.5 * w * SR)]) - .003; return rate(x[max(0, int((h - pre) * SR)):][:int(n * SR)], r)
def mix(n, *parts):                                              # (sound, start, level): every part brought to peak 1 first
    y = np.zeros(int(n * SR))
    for x, t, g in parts: i = int(t * SR); x = nrm(x) * g; m = min(len(x), len(y) - i); y[i:i + m] += x[:m]
    return y
sat = lambda x, k: np.tanh(nrm(x) * k) / np.tanh(k)
def env(x, pts): u = np.arange(len(x)) / SR; return x * np.interp(u, [p[0] for p in pts], [p[1] for p in pts])
def rises(x, n, k, lo=500, stop=.006): x = x[:int(n * SR)]; u = np.arange(len(x)) / len(x); return fade((lp(x, lo) * (1 - u) + x * (.15 + .85 * u)) * (.03 + .97 * u ** k), .05, stop)

# ==== THE KNOCK: a flat palm on thick glass with a whole sea behind it. The palm and the fist on a real pane, a giant drum struck with the flat hand (the room behind it), the edge of the glass, wet skin; the pane rings low; the water behind it shivers
def knock():
    palm = hitat(757520, .17, .55, 1.0, 55); fist = hitat(872506, .39, .20, 1.0, 90); pane = hitat(570486, 2.04, .20, .82, 90); hand = hp(rd(INS + "VSCO 1 Percussion/drums/other/ethnic/giant/hand/EthnicLargeHand_hit_ff_1.wav"), 60); hand = hand[int((rise(hand[:SR // 2]) - .003) * SR):][:int(.7 * SR)]
    wet = hp(rd(ROOT + "/assets/sfx/real/splat/splat-01.ogg"), 700); wet = wet[int((rise(wet) - .003) * SR):][:int(.12 * SR)]; tap = hp(rd(ROOT + "/assets/sfx/real/glass-tap-nail/glass-tap-nail-01.ogg"), 1500)[:int(.10 * SR)]
    body = bp(palm, 130, 420, 1); low = lp(palm, 130)
    y = mix(2.4, (fade(body, .0005, .2), 0, .85), (fade(low, .0005, .3), 0, .35), (fade(bp(fist, 140, 3500, 1), .0005, .08), 0, .75), (fade(rate(bp(fist, 1800, 5000), .9), .0003, .06), 0, .8), (fade(bp(pane, 150, 1200, 1), .0005, .08), 0, .45), (fade(bp(hand, 140, 420, 1), .0005, .35), 0, .8), (fade(hand, .0005, .4), 0, .35), (fade(wet, .0003, .06), .002, .5), (fade(tap, .0003, .07), 0, .55))
    # the pane answers: the recorded blow itself, sent through the pane's own low tones (they die within a second)
    kick = np.concatenate([nrm(fist + 0 * fist)[:int(.03 * SR)], np.zeros(int(1.6 * SR))]); ring = np.zeros(len(kick))
    for f, d, g in ((147, .32, .8), (211, .42, 1.), (287, .36, .9), (391, .28, .6), (548, .2, .3), (1130, .12, .10), (2380, .16, .10), (3240, .10, .07)): r = np.exp(-1 / (1.35 * d * SR)); w = 2 * np.pi * f / SR; z = lfilter([1], [1, -2 * r * np.cos(w), r * r], kick); ring += g * z / np.abs(z).max()
    slosh = rate(hp(cut(637956, 5.75, 1.6), 250), .75); swell = hp(cut(484187, 6.35, 1.8), 110); n = np.arange(len(swell)) / SR; swell = swell * (.55 + .45 * np.sin(2 * np.pi * (9 * n - 1.6 * n * n)))      # the water behind it shivers, slower and slower
    y = sat(y, 3.2); L = len(y); tail = mix(2.4, (fade(ring, .002, .6), 0, .50), (fade(swell, .05, .8), .05, .26), (fade(slosh, .03, .8), .07, .14))
    edge = mix(2.4, (fade(rate(bp(fist, 1700, 5200), .9), .0003, .05), 0, .8), (fade(bp(tap, 1700, 5200), .0003, .06), 0, .7), (fade(bp(wet, 900, 4200), .0003, .05), .002, .5))      # its glass edge, over everything
    return fade(y + .55 * nrm(edge) + tail, .0005, .7)
save("knock", knock(), .003)

# ==== THE SEA: waves that go by under water (they come and go, never a tone); the surf from far off, heard through a wall; the tower that climbs; the roar
u1, u2 = hp(cut(484187, 0, 46), 70), hp(cut(705058, 0, 23), 60); u1 = rate(u1, .82); b = lp(np.concatenate([u2, u2[::-1]]), 420); n = int(40 * SR); g = int(1.6 * .82 ** -1 * SR)
sea = nrm(u1[:n]) + .55 * nrm(np.roll(u1, g)[:n][::-1]) + 1.1 * nrm(b[:n]); w = int(1.2 * SR); e = np.sqrt(np.convolve(sea * sea, np.ones(w) / w, "same")); sea = sea * (np.median(e) / (e + .25 * np.median(e))) ** .55
save("sea-under", fade(lp(sat(sea, 1.6), 1400), .05, .3), 0)
save("sea-wall", fade(lp(cut(438821, 3, 30), 620, 1), .05, .3), 0)
N1, S1 = hp(cut(379905, 2, 12), 45), hp(cut(438821, 60, 12), 60); roar = nrm(N1) * .8 + nrm(S1[:len(N1)]); save("tower", rises(sat(roar, 1.8), 3.6, 1.7, 400, .02), 3.55); save("roar", fade(sat(roar[int(3 * SR):int(11 * SR)], 2.), .01, 1.), .02)
t = cut(193783, 3.7, 4.2); save("wave-hit", fade(hp(t, 45), .02, 1.2), None)
# ==== BUBBLES: every one of them real. pop-n = one bubble alone (countable); merry = blown, many: Ned's in the washtub, and the very same for Jane
R = raw(349885); h = 441; e = np.sqrt((R[:len(R) // h * h].reshape(-1, h) ** 2).mean(1)); on = [k for k in range(12, len(e) - 60) if e[k:k + 3].max() > 6 * e[max(0, k - 10):k - 1].mean() and e[k:k + 5].max() > .12 * e.max()]; one = []
for k in on:
    if (not one or k - one[-1] > 45) and e[k + 32:k + 45].max() < .25 * e[k:k + 12].max(): one.append(k)
for q, k in enumerate(sorted(one, key=lambda k: -e[k:k + 12].max())[:6]): x = hp(R[int((k - 2) * h):int((k + 34) * h)], 90); save(f"pop-{q + 1}", fade(rate(x, 2.1 + .11 * q), .004, .08), None)
save("merry", fade(sat(hp(rate(cut(387952, 8.7, 8.2), 1.12), 180), 1.8), .02, .15), 0)
# ==== GLASS: it cracks slowly, long; it goes through to the frame like a gun shot; the pane creaks under the weight (the same cracking glass and ice, three times as slow)
c = hp(cut(342546, .36, 5.7), 300); save("crack-long", fade(c / np.sqrt(np.convolve(c * c, np.ones(8820) / 8820, "same") + 2e-5) ** .45, .002, .3), None)
for k, (a, n, r) in enumerate(((.38, .75, .34), (1.22, .8, .30), (3.86, .5, .28))): save(f"pane-{k + 1}", fade(lp(rate(hp(cut(342546, a, n), 500), r), 3200), .01, .3), None)
ice, br, bo, wd = hitat(342546, 4.52, .5, .8, 200), hitat(249549, 1.04, 1.2, .8, 300), hitat(212698, .49, .5, .7, 150), hitat(183452, .18, .4, .8, 120); ram = hitat(675970, 7.07, .5, .7, 45)
save("gun-glass", fade(sat(mix(1.6, (ice, 0, .8), (wd, 0, .9), (bo, 0, .7), (ram, 0, .8), (br, .012, .5)), 2.4), .0005, .6), .003)
save("glass-rattle", fade(hp(cut(872506, 2.35, 1.9), 420), .02, .3), None)      # the pane trembles in its frame
# ==== the curtain's rings tear along an iron rod
save("rings", fade(mix(.9, (hp(cut(547838, .34, .62), 200), 0, .8), (hp(cut(168006, 1.06, .7), 200), .03, .7)), .005, .15), .04)
# ==== the latch: iron on iron, slow; it rattles
for k, (i, t, n) in enumerate(((710871, 7.73, .5), (710871, 11.11, .5), (407305, .62, .4))): save(f"latch-{k + 1}", fade(hitat(i, t, n, .85, 120, .02), .008, .15), .02 / .85)
save("latch-slow", fade(hp(cut(710871, 6.0, 1.6), 200), .05, .2), None)
# ==== THE MAST BREAKS: the wood screams, bursts, falls; and the hull tears open
A, B = hitat(869103, 2.63, 2.6, .8, 45, 0), hitat(515312, 3.15, 1.2, .7, 60); save("mast", fade(sat(mix(3., (A, 0, .8), (B, 0, .9), (ram, 0, 1.), (wd, .001, .9), (hitat(675970, 4.24, 1.2, .6, 40), .0, .8), (hitat(869103, 6.89, 1.6, .75, 40), .35, .7)), 2.6), .0005, .8), .003)
save("splinter", fade(sat(hp(cut(438331, 2.3, 3.8), 80), 1.6), .01, .5), None)
save("timber-groan", fade(hp(cut(450255, 2.9, 6.5), 60), .1, .5), None); save("rope", fade(hp(cut(145721, 31.7, 2.2), 120), .05, .3), None); save("rope-2", fade(hp(cut(145721, 24.9, 3.), 150), .05, .3), None)
save("sail", fade(hp(cut(448975, 6.6, 6.), 90), .02, .5), None); save("sail-open", fade(hp(cut(465605, 1.1, 3.6), 60), .02, .4), None)
# ==== ONE HOOF ON WOOD, near and hard
save("hoof", fade(sat(mix(.9, (hitat(479789, 5.86, .26, .72, 70), 0, .9), (hitat(675970, 19.35, .5, .75, 45), 0, .9), (wd[:int(.12 * SR)], 0, .4), (ram, 0, .5)), 2.), .0005, .3), .003)
# ==== his other face: bones and wet rope; the eye opens under water, deep and wet
save("bones", fade(rate(hp(cut(621977, .02, 1.2), 200), .7), .004, .2), None)
for k, (a, n) in enumerate(((.40, .5), (1.50, .32), (3.78, .5))): save(f"wet-{k + 1}", fade(lp(rate(hp(cut(836891, a, n), 120), .55), 5000), .01, .12), None)
save("eye-open", fade(sat(mix(1.3, (bp(rate(hp(cut(836891, 2.4, .75), 200), .55), 170, 3000), .0, .9), (bp(rate(hitat(349885, 26.0, .5, 1., 60), .8), 160, 1200), .05, .7)), 1.8), .01, .3), None)
# ==== water over boards; it runs out again; the sea is drawn aside
save("boards", fade(hp(cut(154457, 3.6, 4.2), 100), .03, .5), None); save("drain", fade(hp(cut(268340, 2.2, 3.6), 120), .04, .5), None); save("pour", fade(hp(cut(508178, .3, 3.5), 100), .01, .6), None)
save("aside", fade(nrm(hp(cut(193783, 22.0, 4.6), 55)) + .5 * nrm(hp(cut(637956, 4.9, 4.6), 200)), .15, 1.2), None)
save("submerge", fade(hp(cut(637956, 1.9, 2.4), 120), .01, .8), None)
json.dump(dict(sorted(INFO.items())), open(HERE + "/fx.json", "w"), indent=0)
print({k: (v["hit"], v["sec"]) for k, v in INFO.items()})
