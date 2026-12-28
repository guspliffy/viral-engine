#!/usr/bin/env python3
# The bride without a ring finger: this film's own effects, cut from real recordings -> sound/fx/*.ogg (committed; run again only to change a cut). Sample 0 of each cut = its first sound.
#   python3 storyboards/series/legend/bride-no-ring/sound/cuts.py       (fetches the raw clips into out/legend-bn/raw)
# THE BITE = one crisp bite into a raw carrot + one tooth click. THE FALL = a soft wet pat. THE SCREAM = woman + animal (bear, wolf) + an old woman's shriek, 0.62 s, broken off (not the bowl film's take).
# THE CLINK is not built here: it is the bowl film's own file (bowl-of-rings/sound/fx/clink.ogg).
# Raw clips: FSD50K (Freesound), only CC0 clips (tools/sound/real-sounds.py checks the licence):
#   260123 "Indoor adult murmur, large group" SpliceSound, CC0 | 260122 "Indoor adult murmur, medium group" SpliceSound, CC0 | 403058 "laughs" wrc4all, CC0
#   379343 "Carrot Crunching" Leafs67, CC0 | 395199 "Child Cough" bvaudio, CC0 | 218306 "Woman, female, coughing, sniffing" SpliceSound, CC0
#   329031 "Coin Rolling 3" humanoide7000, CC0 | 361172 "Crowd on Stairs" quattrostagii, CC0 | 273405 "womanshoes run on wood" sturmankin, CC0
#   the rest from our own shelf (assets/sfx)
import importlib.util, json, os, subprocess
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); RAW = ROOT + "/out/legend-bn/raw"; OUT = HERE + "/fx"; SR = 44100
os.makedirs(RAW, exist_ok=True); os.makedirs(OUT, exist_ok=True)
sp = importlib.util.spec_from_file_location("rs", ROOT + "/tools/sound/real-sounds.py"); rs = importlib.util.module_from_spec(sp); sp.loader.exec_module(rs)
CL = None
def load(f):
    global CL
    if f.isdigit():
        p = f"{RAW}/{f}.wav"
        if not os.path.exists(p):
            CL = CL or rs.clips()
            if f not in CL: raise SystemExit(f"{f} is not a CC0 clip")
            rs.curl(rs.WAV % (CL[f]["split"], f), p)
    else: p = f
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
SH = json.load(open(ROOT + "/assets/sfx/horror-shelf.json"))["sounds"]
def shelf(i, take=0): return ROOT + "/" + next(s for s in SH if s["id"] == i)["takes"][take]["file"]
def first(x, db=-26):
    e = np.abs(x); return x[max(0, int(np.argmax(e > e.max() * 10 ** (db / 20))) - 44):]
def cut(x, a, sec, fi=.002, fo=.01):
    y = x[int(max(0, a) * SR):int((a + sec) * SR)].copy(); f, o = int(fi * SR), int(fo * SR); y[:f] *= np.linspace(0, 1, f); y[-o:] *= np.linspace(1, 0, o); return y
def vary(x, r): return np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)      # varispeed: r < 1 = slower and lower
def filt(x, f, kind):
    from scipy.signal import butter, sosfilt
    return sosfilt(butter(2, f, kind, fs=SR, output="sos"), x)
def mix(parts, sec):      # parts: (samples, start s, gain) each scaled to its own peak
    y = np.zeros(int(sec * SR))
    for x, at, g in parts:
        i = int(at * SR); x = x[:len(y) - i]; y[i:i + len(x)] += x / (np.abs(x).max() + 1e-9) * g
    return y
def save(n, x, peak=.9):
    x = x / (np.abs(x).max() + 1e-9) * peak
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libvorbis", "-q:a", "5", f"{OUT}/{n}.ogg"], input=x.astype(np.float32).tobytes(), check=True); print(n, round(len(x) / SR, 2), "s")

save("murmur-a", cut(load("260123"), 1.0, 12.0, .05, .05), .7); save("murmur-b", cut(load("260122"), 2.0, 12.0, .05, .05), .7)
save("laugh", cut(load("403058"), .29, 3.4, .03, .5))
save("bite", mix([(first(cut(load("379343"), 0.0, .27, .001, .04), -14), 0, 1.), (first(load(shelf("iz-claw-tap"))), .13, .55)], .34), .95)
save("cough-child", first(cut(load("395199"), .99, .34, .002, .06)))
save("cough-old", first(cut(load("218306"), 4.46, .34, .002, .07)))
save("ring-roll", cut(load("329031"), .81, 1.8, .03, .2))
save("feet-crowd", cut(load("361172"), 7.0, 4.5, .1, .4))
s = load("273405")
for k, a in enumerate([4.69, 6.52, 12.41]): save(f"shoe-wood-{k + 1}", cut(s, a, .17, .002, .04), .8)
save("fall", mix([(filt(first(load(shelf("splat"))), 2600, "low")[:int(.4 * SR)], 0, 1.), (first(load(shelf("hand-pat"))), 0, .6)], .42), .9)
y = mix([(first(load(shelf("scream-woman", 2)), -20)[:int(.64 * SR)], 0, .9), (vary(first(load(shelf("bear-growl")), -20), .8), 0, .85), (first(load(shelf("wolf-snarl", 1)), -20), .02, .6),
         (vary(first(load(shelf("witch-shriek")), -20), .84), 0, .6), (first(load(shelf("bs-shriek", 2)), -20), .01, .45)], .63)
y = np.tanh(1.7 * y / np.abs(y).max()); f = int(.008 * SR); y[-f:] *= np.linspace(1, 0, f); save("scream", y, .95)
