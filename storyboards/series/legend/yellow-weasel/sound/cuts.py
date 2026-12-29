#!/usr/bin/env python3
# The Yellow Weasel: the recordings cut for this film -> sound/fx/*.ogg + fx.json (committed; run again only to change a cut, never for a new timing).
#   nice -n 19 python3 storyboards/series/legend/yellow-weasel/sound/cuts.py [name ...]     (needs numpy, scipy)
# Raw clips: FSD50K (Freesound clips), only its CC0 clips; tools/sound/real-sounds.py knows the address and checks the licence; they land in out/legend-yw/snd/raw. The rest: our own shelf and effects other films cut from CC0 recordings (their cuts.py name them).
# fx.json: name -> hit = where in the file its steepest rise lies (s): the mix puts THAT on the cue.
# THE COUGH:   218306 "Woman, female, coughing, sniffing" SpliceSound (CC0): the dry double cough at 4.48 and 4.85 s, 7 % slower = older. cough-a and cough-b are its two halves, the ONE cough of the film
# THE HUM:     179928 "Mockingbird" (a woman humming) AlucardsBride (CC0): three single held notes, no tune; score.py plays our own lullaby on them
# DRY STALKS:  411070 "Crumpling Leaves" Hjkloom11 (CC0) | 319206 "Dry Grass Crunch" worthahep88 (CC0)
# SKIN, PAPER: 382658 "Rubbing Hands Together" bbrocer (CC0) | 82383 "paper scrape 1" gynation (CC0) | 128326 "Yogamat.3" Plexant (CC0) | 418903 and 418907 "Tehoste_paperinrepiminen" ssalo (CC0)
# CLOTH:       396429 "ClothingEquip" SoundEffEcks (CC0) | FENCE: 95264 "tree_creak_06" Department64 (CC0) | THE SQUEAK: 143125 "ratSqueak" Zabuhailo (CC0)
# THE CHILD'S BREATH: 188209 "Individual child gasps" SpliceSound (CC0) | 363586 "Cute scared little girl gasp" SkyRaeVoicing (CC0)
import importlib.util, json, os, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfiltfilt, lfilter
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); RAW = ROOT + "/out/legend-yw/snd/raw"; OUT = HERE + "/fx"; LEG = ROOT + "/storyboards/series/legend"
os.makedirs(RAW, exist_ok=True); os.makedirs(OUT, exist_ok=True); SR = 44100; ONLY = sys.argv[1:]; MEM = {}; CL = {}
INFO = json.load(open(HERE + "/fx.json")) if os.path.exists(HERE + "/fx.json") else {}
sp = importlib.util.spec_from_file_location("rs", ROOT + "/tools/sound/real-sounds.py"); rs = importlib.util.module_from_spec(sp); sp.loader.exec_module(rs)
SHELF = {s["id"]: s["takes"] for s in json.load(open(ROOT + "/assets/sfx/horror-shelf.json"))["sounds"]}
def rd(p): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
def raw(i):
    """a number = an FSD50K clip; film/name = an effect of another film; id or id#take = the shelf"""
    if i in MEM: return MEM[i]
    if i.isdigit():
        p = f"{RAW}/{i}.wav"
        if not CL: CL.update(rs.clips())
        if i not in CL: sys.exit(f"{i} is not a CC0 clip")
        rs.curl(rs.WAV % (CL[i]["split"], i), p)
    elif "/" in i: a, b = i.split("/"); p = f"{ROOT}/assets/sfx/noppera/{b}.ogg" if a == "noppera" else f"{LEG}/{a}/sound/fx/{b}.ogg"
    else: a, _, k = i.partition("#"); p = ROOT + "/" + SHELF[a][int(k or 0)]["file"]
    MEM[i] = rd(p); return MEM[i]
def filt(x, f, kind, n=2): return sosfiltfilt(butter(n, f, kind, fs=SR, output="sos"), x)
def fade(x, a=.002, b=.05): x = x.copy(); n, m = max(1, int(a * SR)), max(1, min(len(x), int(b * SR))); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m) ** 1.5; return x
def vary(x, r): return np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)      # r < 1 = slower and lower
def rise(x): h = 44; e = np.sqrt(np.convolve(x * x, np.ones(132) / 132, "full")[131:][::h]); d = e[4:] - e[:-4]; return (int(np.argmax(d)) + 4) * h / SR
def cut(i, a, n, lo=80, hi=0, r=1., fi=.004, fo=.06):        # n = seconds of the raw clip
    x = filt(raw(i)[max(0, int(a * SR)):int((a + n) * SR)], lo, "high"); x = filt(x, hi, "low") if hi else x; return fade(vary(x, r) if r != 1 else x, fi, fo)
def norm(x): return x / (np.abs(x).max() + 1e-9)
def tight(x, pre=.008, end=.06): h = rise(x); return fade(x[int(max(0, h - .006 - pre) * SR):], .003, end)     # begins just before its own blow
def mix(parts, sec):                                                                      # (samples, start s, dB), each scaled to its own peak
    y = np.zeros(int(sec * SR))
    for x, at, db in parts: i = int(at * SR); x = norm(x[:max(0, len(y) - i)]) * 10 ** (db / 20); y[i:i + len(x)] += x
    return y
def save(name, x, hit=None, q="5"):
    if ONLY and name not in ONLY: return
    x = norm(x) * .89; INFO[name] = {"hit": round(float(rise(x) if hit is None else hit), 4), "sec": round(len(x) / SR, 3)}
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libvorbis", "-q:a", q, f"{OUT}/{name}.ogg"], input=x.astype(np.float32).tobytes(), check=True)

# ---- THE COUGH (one recording for 7, 21 and 22)
save("cough-a", tight(cut("218306", 4.43, .40, 90, r=.93, fo=.05))); save("cough-b", tight(cut("218306", 4.82, .42, 90, r=.93, fo=.14)))
# ---- THE HUM's three held notes: D4+, E4+, F#4+ (the pitch is measured again in score.py)
for k, (a, n) in enumerate(((17.95, 2.2), (15.55, .95), (11.05, 1.2))): save(f"hum-{k + 1}", cut("179928", a, n, 140, fi=.02, fo=.02), .02)
# ---- hands on glass: the flat of two hands one after the other, the skin, the pane, the frame that rattles behind them
GL = tight(cut("glass-tap-nail", .0, .5, 200, 3200, r=.62, fo=.3)); RT = cut("demon-lover/glass-rattle", .62, 1.1, 160, r=1.0, fo=.6)
FLAT = tight(cut("hand-pat#1", 0, .33, 45, r=.62)); SKIN = tight(cut("hand-pat#2", 0, .3, 300, 6000, r=.8))
save("palms", mix([(FLAT, 0, 0), (SKIN, 0, -5), (GL, .001, -9), (FLAT, .062, -3), (SKIN, .062, -8), (RT, .012, -10)], 1.15))
PAD = mix([(tight(cut("hand-pat#1", 0, .3, 90, 2600, r=1.1)), 0, 0), (GL, .001, -5), (SKIN, 0, -10)], .34); save("pad", fade(PAD, .001, .15))
save("creak-glass", cut("demon-lover/pane-3", .70, .62, 250, r=.9, fi=.03, fo=.2))
# ---- thread in leather; his throat, a nail in a dry pipe
save("thread-1", tight(cut("noppera/leather-03", .76, .34, 260, r=.72, fo=.12))); save("thread-2", tight(cut("noppera/leather-02", 1.90, .36, 260, r=.66, fo=.12)))
x = cut("nails-table", .2, 3.4, 350, 5200, r=.7, fi=.05, fo=.2); d = int(.0031 * SR); a = np.zeros(d + 1); a[0] = 1; a[d] = -.5; save("rasp", fade(lfilter([1], a, x), .05, .2), .05)
# ---- the dry stalks (six movements)
for k, (a, n) in enumerate(((.24, 1.6), (1.88, .7), (3.0, 1.0), (4.40, .28), (4.70, .48), (6.30, 1.4))): save(f"stalk-{k + 1}", cut("411070", a, n, 450, fi=.03, fo=.18))
save("stalk-far", cut("319206", .5, 1.7, 350, fi=.05, fo=.3))
# ---- the squeak of a small animal, without breath; cloth, felt, wool
save("squeak", cut("143125", 8.50, .22, 1500, 7000, r=.92, fi=.01, fo=.05))
save("coat", cut("396429", .63, .64, 200, fi=.02, fo=.15)); save("felt", cut("382658", 1.68, .64, 500, 3000, r=.8, fi=.05, fo=.2)); save("skin-1", cut("382658", .56, .6, 700, fi=.03, fo=.12)); save("skin-2", cut("382658", 3.03, .56, 700, fi=.03, fo=.12))
save("heap", mix([(tight(cut("396429", .36, .24, 70, 1500, r=.8)), 0, 0), (cut("cloth-flap", 2.40, .5, 120, 4000, r=.8, fo=.2), 0, -4), (cut("396429", .64, .62, 250, r=.85, fo=.25), .07, -8)], .95))
# ---- the fence; the door: a palm on wood, the bar and its iron hooks
save("fence", cut("95264", 1.58, .55, 180, fi=.03, fo=.15))
save("door-pat", mix([(tight(cut("hand-pat#1", 0, .33, 60, 1800, r=.72)), 0, 0), (tight(cut("thump-wood", 0, .3, 70, 700, r=.9)), 0, -5)], .36))
save("bar-lift", mix([(cut("noppera/slidewood-01", .08, .62, 120, 3500, r=.66, fi=.1, fo=.2), 0, 0), (cut("metal-scrape", .1, .5, 500, 3500, r=.6, fi=.1, fo=.2), .08, -13), (cut("demon-lover/latch-slow", .5, .32, 200, 3800, r=.7, fi=.03, fo=.15), .3, -8)], .95), .05)
save("bar-drop", mix([(tight(cut("plank-fall-hall", 0, 1.0, 50, r=.8, fo=.4)), 0, 0), (tight(cut("demon-lover/latch-slow", 0, .3, 200, 4500, r=.7)), 0, -7), (tight(cut("hand-pat#1", 0, .33, 40, 400, r=.4)), 0, -3), (tight(cut("demon-lover/latch-slow", 1.15, .3, 200, 4000, r=.7)), .13, -13)], 1.2))
save("bar-slide", mix([(tight(cut("taps-wood", 0, .2, 90, 2500, r=.7)), 0, -4), (cut("noppera/slidewood-01", .06, 1.05, 90, 4500, r=.72, fi=.06, fo=.1), .01, 0), (cut("metal-scrape", .05, .9, 500, 4200, r=.62, fi=.1, fo=.2), .05, -14), (tight(cut("demon-lover/latch-slow", 0, .3, 200, 4000, r=.62)), 1.34, -8)], 1.75), .014)
# ---- the small palm on old paper (always the same), the palm that slips off it, the two holes
CR = cut("418907", .16, .3, 700, 9000, fo=.12); save("paper-palm", mix([(tight(cut("hand-pat#2", 0, .3, 250, 5000, r=.95)), 0, 0), (CR, .004, -7), (tight(cut("hand-pat#1", 0, .3, 120, 900, r=1.1)), 0, -8)], .36))
save("palm-slip", mix([(tight(cut("hand-pat#2", 0, .2, 400, 6000, r=.8)), 0, -7), (cut("82383", .15, .32, 300, 7000, r=.29, fi=.006, fo=.4), .008, 0), (cut("128326", .97, .6, 250, 5000, r=.55, fi=.05, fo=.4), .05, -6), (cut("382658", 1.71, .6, 800, 8000, r=.6, fi=.05, fo=.4), .1, -9)], 1.2), .012)
save("tear-1", tight(cut("noppera/papertear-03", .16, .30, 500, r=.95, fo=.07))); save("tear-2", tight(cut("noppera/papertear-02", 1.02, .34, 500, r=.88, fo=.1)))
# ---- its body: joints, neck, jaw, the long beam
save("joint-1", tight(cut("bone-crack#1", .1, .3, 200, r=.8))); save("joint-2", tight(cut("bone-crack#2", 1.7, .3, 200, r=.72))); save("joint-3", tight(cut("bone-crack#2", .24, .3, 200, r=.8)))
save("neck", mix([(cut("noppera/rope-03", .72, .42, 180, 5000, r=.5, fi=.05, fo=.2), 0, 0), (cut("noppera/leather-01", .1, .6, 250, r=.7, fi=.05, fo=.2), .05, -4)], .85), .06)
save("groan", mix([(cut("demon-lover/timber-groan", 2.72, 1.1, 70, 3000, r=.62, fi=.1, fo=.4), 0, 0), (cut("ship-groan", 1.68, .9, 90, 3500, r=.7, fi=.15, fo=.4), .35, -6)], 1.8), .1)
save("jaw", mix([(tight(cut("neck-snap", 0, .5, 180, r=.62)), 0, 0), (tight(cut("celery-snap", 1.2, .4, 150, 6000, r=.7)), .06, -5), (cut("noppera/leather-01", 1.5, .55, 200, r=.6, fi=.02, fo=.2), .02, -6)], .8))
# ---- the child's breath, in
for k, (i, a, n) in enumerate((("188209", 6.80, .3), ("188209", 12.18, .32), ("188209", 15.46, .36), ("363586", .33, .28))): save(f"child-{k + 1}", cut(i, a, n, 400, fi=.05, fo=.1))
# ---- the flag of a ribbon in the wind
save("ribbon", cut("demon-lover/sail", 2.3, 1.9, 250, r=1.5, fi=.02, fo=.2), .02)
json.dump(dict(sorted(INFO.items())), open(HERE + "/fx.json", "w"), indent=0)
print(len(INFO), "cuts;", {k: (v["hit"], v["sec"]) for k, v in INFO.items()})
