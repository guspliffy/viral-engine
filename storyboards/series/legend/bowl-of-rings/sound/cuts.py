#!/usr/bin/env python3
# The bowl of rings: this film's own effects, built from real recordings -> sound/fx/*.ogg (committed; run again only to change a cut). Sample 0 of each cut = its first sound.
#   python3 storyboards/series/legend/bowl-of-rings/sound/cuts.py       (fetches the raw clips into out/legend-br/raw)
# THE CLINK = one coin falling in a ceramic jar + one coin dropped on a pile of coins, onsets aligned, bright, a little ring after it: clink.ogg (the same file at every clink mark).
# THE SPIN = a coin spinning on a ceramic plate, the last 1.5 s (2 s mark: the last 1.2 s) of the clip: it rattles faster and faster, then stops dead.
# THE SCREAM = a terror scream + the shelf's inhuman scream + a shriek, slowed, a roar under it, 0.9 s, broken off.
# Raw clips: FSD50K (Freesound), only CC0 clips (tools/sound/real-sounds.py checks the licence):
#   400115 "Natural Metal Coin Sound 1" coin falling in ceramical jar, shnur_, CC0 | 393911 "Money Collect 2" coin dropped into a pile of coins, Pogmog, CC0 | 362761 coin spinning on ceramic plate, tec studios, CC0
#   395736 "Terror scream: grito de terror caro 2", Splushionsindasky, CC0 | the rest from our own shelf (assets/sfx, whitelisted real recordings, CC0)
import importlib.util, json, os, subprocess
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); RAW = ROOT + "/out/legend-br/raw"; OUT = HERE + "/fx"; SR = 44100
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
def onset(x, db=-26):
    e = np.abs(x); return int(np.argmax(e > e.max() * 10 ** (db / 20)))
def cut(x, a, sec, fi=.002, fo=.01):
    y = x[int(max(0, a) * SR):int((a + sec) * SR)].copy(); f, o = int(fi * SR), int(fo * SR); y[:f] *= np.linspace(0, 1, f); y[-o:] *= np.linspace(1, 0, o); return y
def vary(x, r): return np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)      # varispeed: r < 1 = slower and lower
def hp(x, f):
    from scipy.signal import butter, sosfilt
    return sosfilt(butter(2, f, "high", fs=SR, output="sos"), x)
def save(n, x, peak=.9):
    x = x / (np.abs(x).max() + 1e-9) * peak
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libvorbis", "-q:a", "6", f"{OUT}/{n}.ogg"], input=x.astype(np.float32).tobytes(), check=True); print(n, round(len(x) / SR, 2), "s")

# THE CLINK
a = load("393911"); a = a[max(0, onset(a, -22) - 40):][:int(.33 * SR)]; b = load("400115"); b = b[max(0, onset(b, -22) - 40):]
y = np.zeros(int(.8 * SR)); y[:len(a)] += a / np.abs(a).max(); m = min(len(b), len(y)); y[:m] += .55 * b[:m] / np.abs(b).max()
y = hp(y, 300); f = int(.12 * SR); y[-f:] *= np.linspace(1, 0, f) ** 2; save("clink", y)
# THE SPIN
s = load("362761"); n = len(s) / SR; end = n - .09
save("spin-long", cut(s, end - 1.5, 1.5, fi=.02, fo=.004)); save("spin-short", cut(s, end - 1.2, 1.2, fi=.03, fo=.004), .7)
# THE SCREAM
L = [(shelf("iz-scream"), 0, 1., .9), (None, 0, .85, .8), (shelf("tk-shriek"), .85, .45, .6), (shelf("kr-roar"), .8, .55, .9)]
y = np.zeros(int(1.0 * SR))
for p, r, g, sec in L:
    x = load(p or "395736"); x = x[max(0, onset(x, -20) - 60):]; x = vary(x, .87 if p is None else (r or 1.)) if (p is None or r) else x
    x = x[:int(sec * SR)]; x = x / (np.abs(x).max() + 1e-9) * g; y[:len(x)] += x
y = np.tanh(1.6 * y / np.abs(y).max()); y = y[:int(.92 * SR)]; f = int(.006 * SR); y[-f:] *= np.linspace(1, 0, f); save("scream", y, .95)
