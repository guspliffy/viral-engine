#!/usr/bin/env python3
# The coin game: the few real recordings the shelf does not have, cut for this film -> sound/fx/*.ogg (committed; run again only to change a cut).
#   python3 storyboards/series/legend/kokkuri/sound/cuts.py       (fetches the clips into out/a1/raw)
# All from FSD50K (Freesound clips), only its CC0 clips; tools/sound/real-sounds.py checks the licence and knows the address.
#   391752 "Metal scrapes on sand paper", Alexbuk (CC0) + 340606, 340605 "Steel_Disk_Scrape_3, _2", mickyman5000 (CC0) + 392055 "Long light screeching metal scrapes", Alexbuk (CC0)
#     = THE COIN's three layers: paper grit, heavy disc, its ugly squeal (score.py plays them at the coin's own speed)
#   359154 "Muffled Female Cry", DissingCreeps (CC0) = Mio's scream with her mouth shut | 144823 "laughter, 13 years old", Zabuhailo (CC0), 218308 "Girl laughing", SpliceSound (CC0) = Yui laughs
#   184616 "Young female child laughing", kim.headlee (CC0) = Mio laughs | 128326 "Yogamat.3", Plexant (CC0) = skin that slips on wax
#   whisper.ogg = our shelf's whisper-ghost (CC0), backwards and cut into short puffs: a whisper without a word | room.wav = the small wooden room as an impulse (seeded noise that dies in .3 s, no sound of its own)
import importlib.util, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt, resample
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); RAW = ROOT + "/out/a1/raw"; OUT = HERE + "/fx"
os.makedirs(RAW, exist_ok=True); os.makedirs(OUT, exist_ok=True); SR = 44100
sp = importlib.util.spec_from_file_location("rs", ROOT + "/tools/sound/real-sounds.py"); rs = importlib.util.module_from_spec(sp); sp.loader.exec_module(rs)
CLIPS = None
def rd(p): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
def raw(i):
    global CLIPS; p = f"{RAW}/{i}.wav"
    if not os.path.exists(p):
        CLIPS = CLIPS or rs.clips()
        if str(i) not in CLIPS: sys.exit(f"{i} is not a CC0 clip")
        rs.curl(rs.WAV % (CLIPS[str(i)]["split"], i), p)
    return rd(p)
hp = lambda x, f, n=2: sosfiltfilt(butter(n, f, "high", fs=SR, output="sos"), x)
lp = lambda x, f, n=2: sosfiltfilt(butter(n, f, "low", fs=SR, output="sos"), x)
def fade(x, a=.004, b=.05): x = x.copy(); n, m = int(a * SR), int(b * SR); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m) ** 1.5; return x
def write(name, x, peak=-3.0, q="6"):
    x = x * 10 ** (peak / 20) / (np.abs(x).max() + 1e-12)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libvorbis", "-q:a", q, f"{OUT}/{name}.ogg"], input=x.astype(np.float32).tobytes(), check=True); print(f"{name:12s} {len(x) / SR:.2f} s")
sec = lambda x, a, b: x[int(a * SR):int(b * SR)].copy()
def level(x, w=.05):                                       # even out the strokes: the coin's speed makes the loudness, not the hand of the recordist
    k = int(w * SR); e = np.sqrt(np.convolve(x * x, np.ones(k) / k, "same")) + 1e-6; return x / np.maximum(e, .15 * np.median(e)) ** .7
def chain(parts, xf=.03):
    k = int(xf * SR); o = parts[0]; r = np.sin(np.linspace(0, np.pi / 2, k))
    for p in parts[1:]: o = np.r_[o[:-k], o[-k:] * r[::-1] + p[:k] * r, p[k:]]
    return o
# ---- the coin
g = raw(391752); write("coin-grit", level(hp(chain([sec(g, .18, 1.80), sec(g, 3.00, 4.25), sec(g, 5.20, 6.20)]), 300)))
a, b = raw(340606), raw(340605); write("coin-disc", level(hp(chain([sec(a, .36, 1.62), sec(b, .16, .98)]), 90)))
s = raw(392055); write("coin-squeal", level(hp(chain([sec(s, 1.6, 2.9), sec(s, 16.6, 17.6), sec(s, 20.9, 21.7)]), 700), .1))
# ---- the girls
c = hp(raw(359154), 180); 
def mouth(x):                                              # lips shut: nearly nothing above 1.3 kHz but the hiss of the nose
    return lp(x, 1300, 4) + .25 * hp(x, 1300, 2)
def up(x, r): return resample(x, int(len(x) / r))
write("scream-1", fade(mouth(np.tanh(3 * up(chain([sec(c, 1.50, 1.96), sec(c, 4.99, 5.27)], .05), 1.22) / np.abs(c).max())), .006, .06))
write("scream-2", fade(mouth(np.tanh(3 * up(sec(c, 13.18, 13.60), 1.18) / np.abs(c).max())), .006, .08))
y1, y2, m = raw(144823), raw(218308), raw(184616)
write("laugh-yui", fade(np.r_[sec(hp(y1, 150), 3.46, 4.50) / np.abs(y1).max(), np.zeros(int(.05 * SR)), sec(hp(y2, 150), 5.18, 5.68) / np.abs(y2).max() * .8], .004, .06))
write("laugh-mio", fade(sec(hp(m, 220), .06, 1.55), .004, .1))
write("yui-ha", fade(sec(hp(y1, 150), .06, .32), .004, .06))
# ---- skin on wax
w = hp(raw(128326), 500); write("wax-slip", fade(sec(w, .80, 1.545), .02, .012)); write("wax-tip", fade(sec(w, 1.36, 1.545), .004, .012))
# ---- a whisper without a word
x = hp(rd(ROOT + "/assets/sfx/real/whisper-ghost/whisper-ghost-01.ogg"), 500)[::-1]; e = np.sqrt(np.convolve(x * x, np.ones(1323) / 1323, "same")); pos = np.argsort(-e[SR // 4:-SR // 4:441]) * 441 + SR // 4
cut, used = [], []
for p in pos:
    if all(abs(p - u) > .16 * SR for u in used): used.append(p); cut.append(p)
    if len(cut) == 14: break
rng = np.random.RandomState(9); o = np.zeros(int(2.9 * SR)); t = .02
for k, p in enumerate(cut):
    n = int((.10 + .09 * rng.rand()) * SR); q = x[p - n // 2:p + n // 2]; q = q / np.sqrt((q ** 2).mean()) * np.hanning(len(q)) ** .6 * (.7 + .3 * rng.rand()); i = int(t * SR)
    if i + len(q) < len(o): o[i:i + len(q)] += q
    t += .13 + (.16 if k % 5 == 4 else .05 * rng.rand())
write("whisper", o)
# ---- the room
rng = np.random.RandomState(4); n = int(.42 * SR); t = np.arange(n) / SR; r = rng.randn(n) * np.exp(-t / .062); r = sosfiltfilt(butter(1, [260, 3800], "band", fs=SR, output="sos"), r); r[:int(.004 * SR)] = 0
for d, k in ((.0051, .5), (.0083, -.4), (.0127, .35), (.0191, -.25), (.027, .2)): r[int(d * SR)] += k * np.abs(r).max() * 2
wavfile.write(OUT + "/room.wav", SR, (r / np.sqrt((r ** 2).sum()) * .5).astype(np.float32))
