#!/usr/bin/env python3
# We don't have a clown: the few real recordings the shelf does not have, cut for this film -> sound/fx/*.ogg (committed; run again only to change a cut).
#   python3 storyboards/series/legend/clown/sound/cuts.py       (fetches the clips into out/a1/raw)
# All from FSD50K (Freesound clips), only its CC0 clips; tools/sound/real-sounds.py checks the licence and knows the address.
#   218537 "Wet Shoe Squeek", Caboosey1186: a wet tennis shoe on a hardwood floor = HIS SQUEAK | 159755, 159750 police sirens, conleec | 260121, 260124 adults murmuring, SpliceSound
#   391869 "Happy Birthday Crowd", theuned | 341509 children in a school, PaSoul | 403069 camera shutter, ZhorbE | 369839 phone buzzing on a table, 369834 socks on wood, SpliceSound | 97437 controller buttons, spudwaffle
#   341612 "Electricity 4", PureAudioNinja
import importlib.util, os, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfiltfilt
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); RAW = ROOT + "/out/a1/raw"; OUT = HERE + "/fx"
os.makedirs(RAW, exist_ok=True); os.makedirs(OUT, exist_ok=True); SR = 44100
sp = importlib.util.spec_from_file_location("rs", ROOT + "/tools/sound/real-sounds.py"); rs = importlib.util.module_from_spec(sp); sp.loader.exec_module(rs)
CLIPS = None
def raw(i):
    global CLIPS; p = f"{RAW}/{i}.wav"
    if not os.path.exists(p):
        CLIPS = CLIPS or rs.clips()
        if str(i) not in CLIPS: sys.exit(f"{i} is not a CC0 clip")
        rs.curl(rs.WAV % (CLIPS[str(i)]["split"], i), p)
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).astype(float)
def write(name, x, peak=-3.0):
    x = x * 10 ** (peak / 20) / (np.abs(x).max() + 1e-12); p = f"{OUT}/{name}.ogg"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libvorbis", "-q:a", "5", p], input=x.astype(np.float32).tobytes(), check=True)
def cut(name, i, a, ln, hp=60, lp=0, fi=.01, fo=.1, onset=False):
    x = raw(i); y = sosfiltfilt(butter(2, hp, "high", fs=SR, output="sos"), x)[int(a * SR):int((a + ln) * SR)].copy()
    if lp: y = sosfiltfilt(butter(4, lp, "low", fs=SR, output="sos"), y)
    if onset:                                                            # sample 0 = 1 ms before the sound is there (first 1.5 ms over a quarter of its peak)
        h = 66; e = np.sqrt((y[:len(y) // h * h].reshape(-1, h) ** 2).mean(1)); k = int(np.argmax(e > onset * e.max())) * h; y = y[max(0, k - 44):]
    n, m = int(fi * SR), int(fo * SR); y[:n] *= np.linspace(0, 1, n); y[-m:] *= np.linspace(1, 0, m) ** 1.5; write(name, y)
    print(f"{name:12s} {i} {len(y) / SR:.3f} s")
# his squeak: one shoe, six takes; tone 1.2 to 2.4 kHz, no body of the step in it
for k, (a, ln) in enumerate([(4.040, .235), (18.145, .165), (17.128, .125), (19.030, .135), (12.655, .11), (14.335, .11)]):
    cut(f"squeak-{k + 1}", 218537, a, ln, hp=950, fi=.0012, fo=.05, onset=.28)
for k, a in enumerate([.80, 1.37, 1.98, 2.61, 3.86, 4.515, 5.81, 7.12]): cut(f"sock-{k + 1}", 369834, a, .27, hp=45, fi=.002, fo=.12, onset=.15)
for k, a in enumerate([2.574, 3.118, 4.056]): cut(f"button-{k + 1}", 97437, a, .11, hp=250, fi=.001, fo=.03, onset=.2)
cut("siren-near", 159755, 7.2, 5.3, hp=250, fi=.3, fo=.3); cut("siren-far", 159750, 1.6, 6.0, hp=250, fi=.3, fo=1.0)
cut("murmur", 260121, 15.5, 9.0, hp=180, fi=.02, fo=.1); cut("radio", 260124, 8.2, 5.0, hp=300, fi=.01, fo=.02)
cut("birthday", 391869, 1.6, 4.2, hp=250, fi=.05, fo=.4); cut("children", 341509, 4.2, 5.0, hp=250, fi=.05, fo=.4)
cut("camera", 403069, 0, .32, hp=200, fi=.001, fo=.05); cut("buzz", 369839, .24, 1.35, hp=90, fi=.004, fo=.02); cut("spark", 341612, .1, 3.4, hp=1100, lp=8000, fi=.004, fo=.02)
