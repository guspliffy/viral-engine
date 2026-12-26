#!/usr/bin/env python3
# What are you eating, Grandma?: the real recordings the shelf does not have, cut for this film -> sound/fx/*.ogg (committed; run again only to change a cut).
#   python3 storyboards/series/legend/tiger-grandma/sound/cuts.py [name ...]      (fetches the clips from freesound.org into out/tg/a1/fs, reads every licence there first: only CC0 passes; needs scipy)
# Every hit file: its blow (steepest, loudest moment) lies HIT = 12 ms after the start; crunches, teeth and tail are levelled to the same loudness (their loudest 100 ms).
# THE CRUNCH = real peanut shells: 854633 "peanut, shell, open, crack, snap" (CC0) + 854632 "peanut, shell, crush, handle, crunch" (CC0), both Oldome; 378293 "destruction of peanut husks" 13GPanska_Langerova_Lucie (CC0);
#   489583 "20180103_Peanuts" cabled_mess (CC0); 533321 "Crunchy Nuts" art.werk (CC0); 136644 "Short Crunches" srkrgt (CC0); inside a closed mouth: 803400 "PeanutsBite ClosedMouth" guidofm (CC0)
# WET, between two bites: 803400 (CC0); 180150 "eating peanut-butter" justinstroud (CC0); 449248 "Gross Chewing with mouth open" boosmyller (CC0)
# THE FALSE TEETH: 394794 "Glass-Plate Crunching" LanooskiProductions (CC0); 565728 "Plate Plastic Ceramic Dropped" ralph.whitehead (CC0) + wood that splinters from our shelf (branch-crack, wood-crack, stick-snap; CC0)
# FUR AND TAIL: 861818 "Dog Eating Raw Chicken Wing w Bone" qubodup (CC0); 854169 "Large Dog Chewing on Bone" FOSSarts (CC0), dull, far inside the cheek; 449248 (CC0)
# THE MUSIC BOX, single notes: 832339 E5, 832392 E6, 732943 G5, "Hand Crank Music Box" moodyfingers (CC0)
# THE FLUTE: shakuhachi 500768 PhonosUPF (CC0) | HER RUMBLE: 583720 "LION SNORE" Martykrz (CC0) | BAMBOO at the yard: 627019 "taiwan bamboo" ilmari_freesound (CC0), 667575 "Bamboo Creaking in the Wind" Yoyodaman234 (CC0)
import html, os, re, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfiltfilt, resample
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); RAW = ROOT + "/out/tg/a1/fs"; OUT = HERE + "/fx"
os.makedirs(RAW, exist_ok=True); os.makedirs(OUT, exist_ok=True); SR = 44100; ONLY = sys.argv[1:]; HIT = .012; MEM = {}
get = lambda u: subprocess.run(["curl", "-sL", "-m", "60", u], capture_output=True).stdout
def rd(p): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
def raw(i):
    if i in MEM: return MEM[i]
    p = f"{RAW}/{i}.ogg" if isinstance(i, int) else f"{ROOT}/assets/sfx/real/{i}.ogg"
    if not os.path.exists(p):
        t = get(f"https://freesound.org/s/{i}/").decode("utf8", "ignore"); lic = re.search(r"creativecommons\.org/([^\"\s<]*)", t); og = re.search(r'data-ogg="([^"]*)"', t)
        if not lic or "publicdomain/zero" not in lic[1]: sys.exit(f"{i}: not CC0 ({lic and lic[1]})")
        open(p, "wb").write(get(html.unescape(og[1]).replace("-lq", "-hq")))
    MEM[i] = rd(p); return MEM[i]
hp = lambda x, f, n=2: sosfiltfilt(butter(n, f, "high", fs=SR, output="sos"), x)
lp = lambda x, f, n=2: sosfiltfilt(butter(n, f, "low", fs=SR, output="sos"), x)
bell = lambda x, a, b, g: x + g * sosfiltfilt(butter(1, [a, b], "band", fs=SR, output="sos"), x)
def fade(x, a=.002, b=.05): x = x.copy(); n, m = max(1, int(a * SR)), min(len(x), int(b * SR)); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m) ** 1.5; return x
sec = lambda i, a, b: (raw(i) if not isinstance(i, np.ndarray) else i)[int(a * SR):int(b * SR)].copy()
up = lambda x, r: resample(x, int(len(x) / r))
def win(x, w=.02): k = int(w * SR); return np.sqrt(np.convolve(x * x, np.ones(k) / k, "same"))
def write(name, x, peak=-3.0, q="6"):
    if ONLY and name not in ONLY: return
    x = x * 10 ** (peak / 20) / (np.abs(x).max() + 1e-12)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libvorbis", "-q:a", q, f"{OUT}/{name}.ogg"], input=x.astype(np.float32).tobytes(), check=True); print(f"{name:12s} {len(x) / SR:.2f} s")
def part(o, x, t, db, peak=False):
    """x laid into o: its loudest 20 ms at db; it begins at HIT + t, or (peak) its loudest moment lies there"""
    x = x * 10 ** (db / 20) / (win(x).max() + 1e-12); i = int((HIT + t) * SR); i -= int(np.argmax(np.abs(x))) if peak else 0
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), len(o) - i); o[i:i + n] += x[:n]
def rise(o):                                                 # where it rises most steeply (3 ms windows), ms from the start
    e = np.sqrt(np.convolve(o * o, np.ones(132) / 132, "same"))[::22]; d = e[8:] - e[:-8]; return (np.argmax(d) + 8) * .5
def beat(make, name=""):                                              # the crack is pushed forward until the blow IS the beat, not the grinding after it
    for g in (0, 1.5, 3, 4.5, 6, 8, 10):
        o = make(g)
        if abs(rise(o) - HIT * 1000) < 5: break
    else: print("  soft beat", name, rise(o))
    return o
def level(o, drive=1.6):                                      # a mouth has no spikes: a soft limit, then all to the same loudness
    o = o / np.abs(o).max(); o = np.tanh(o * drive) / np.tanh(drive); return o * .11 / win(o, .1).max()
# ==== THE CRUNCH, 16 of them, no two from the same shells: a crack (peak on the beat), the shell that is ground, the closed mouth round it, a second smaller crack
CRACK = [(854633, 12.26), (533321, 7.12), (854633, 9.65), (136644, .33), (854633, 10.90), (489583, 1.78), (378293, 2.23), (854633, 12.54), (533321, 6.74), (854633, 13.05), (136644, .13), (378293, 3.30), (854633, 8.00), (854633, 4.47), (378293, 4.00), (854633, .07)]
GRIND = [(489583, 3.20, .24), (854632, 4.10, .19), (489583, 11.68, .25), (854632, 8.16, .24), (378293, 1.68, .17), (489583, 5.79, .20), (854632, 4.78, .20), (489583, 12.25, .27), (378293, 4.24, .21), (489583, 13.42, .24), (854632, 9.27, .19), (489583, 4.29, .25), (378293, 5.39, .15), (854632, 2.55, .15), (489583, .99, .18), (854632, 5.53, .16)]
MOUTH = [.94, 1.96, 1.47, .35, 2.56, 3.79, 4.35, 2.45, 4.84]
SECOND = [(854632, 4.59), (854633, 13.51), (378293, 5.52), (854633, 10.17), (854632, 2.79), (378293, .82), (378293, 5.09), (854632, 6.43)]
for k in range(16):
  (i, a), (j, b, l), m, (n, c) = CRACK[k], GRIND[k], MOUTH[k % 9], SECOND[k % 8]
  def make(g):
    o = np.zeros(int(.40 * SR)); part(o, fade(hp(sec(i, a - .004, a + .07), 350), .002, .03), 0, g, True); part(o, fade(hp(sec(j, b, b + l), 300), .003, .09), .006, -3.5)
    part(o, fade(bell(hp(sec(803400, m - .004, m + .17), 110), 250, 1400, 1.2), .003, .06), .004, -1.5 - .5 * (k % 3), True); part(o, fade(hp(sec(n, c - .002, c + .06), 500), .002, .03), [.105, .13, .09, .145, .118][k % 5], -7 - (k % 3))
    return level(bell(lp(o, 11500, 1), 900, 3200, .7))
  o = beat(make, k + 1); write(f"crunch-{k + 1:02d}", fade(o, .001, .08), 20 * np.log10(np.abs(o).max()) - 5)
# ==== WET: jaw and tongue between two bites, closed mouth
for k, (i, a, l) in enumerate([(803400, 2.77, .20), (180150, 2.06, .18), (449248, .80, .19), (803400, 3.17, .19), (180150, 13.43, .17), (449248, 2.03, .22), (803400, 5.36, .2), (180150, 8.07, .18), (449248, 1.45, .22), (180150, 12.5, .18)]):
    x = lp(hp(sec(i, a, a + l), 160), 4200, 2); write(f"wet-{k + 1:02d}", fade(x / win(x).max(), .012, .08), -6)
# ==== THE FALSE TEETH: china that cracks, china that is ground, wood that splinters slowly
china = [(394794, .57), (565728, 31.83), (394794, 8.43), (565728, 11.31), (394794, 5.32), (565728, 26.04)]; grind = [(394794, 2.74), (394794, 8.08), (394794, .80), (394794, 10.72), (394794, 3.76), (394794, 2.40)]
wood = [("branch-crack/branch-crack-02", .19, .33), ("wood-crack/wood-crack-01", None, .3), ("stick-snap/stick-snap-01", .55, .33), ("branch-crack/branch-crack-02", .85, .33), ("stick-snap/stick-snap-02", .33, .3), ("branch-crack/branch-crack-01", .07, .33)]
for k in range(6):
  (i, a), (j, b), (w, c, l) = china[k], grind[k], wood[k]; W = raw(w); c = max(0, np.argmax(np.abs(W)) / SR - .02) if c is None else c
  def make(g):
    o = np.zeros(int(.52 * SR)); part(o, fade(hp(sec(i, a - .004, a + .10), 500), .002, .05), 0, 1.5 + g, True); part(o, fade(hp(sec(j, b, b + .42), 350), .03, .2), .012, -4); part(o, fade(hp(sec(W, c, c + l), 250), .02, .12), .02, -3.5)
    part(o, fade(hp(sec(803400, MOUTH[k] - .004, MOUTH[k] + .17), 110), .003, .06), .004, -3, True); part(o, fade(hp(sec(565728, [.69, 4.61, 32.22, 35.95, .47, 22.35][k], [.69, 4.61, 32.22, 35.95, .47, 22.35][k] + .09), 900), .002, .05), [.15, .19, .13, .17, .21, .16][k], -8, True)
    return level(lp(o, 10500, 1), 1.9)
  o = beat(make, k + 1); write(f"teeth-{k + 1:02d}", fade(o, .001, .14), 20 * np.log10(np.abs(o).max()) - 5)
# ==== FUR AND TAIL: a small bone, dull, deep in a full wet cheek; nothing bright, nothing that splashes
BONE = [(861818, .60, .25), (861818, 12.99, .16), (861818, 15.27, .12), (861818, 5.59, .16), (861818, 18.19, .16), (861818, 8.69, .16), (861818, 10.17, .19), (861818, 2.98, .12), (861818, 9.06, .22), (861818, 13.51, .2), (861818, 4.41, .18), (861818, 8.21, .18)]
DOG = [3.78, 8.44, 9.08, 4.87, 10.33, 15.34]; WETT = [(449248, .80), (180150, 2.70), (449248, 1.02), (803400, 2.77), (449248, 2.03), (180150, 12.5)]
for k in range(12):
  i, a, l = BONE[k]; j, b = WETT[k % 6]
  def make(g):
    o = np.zeros(int(.42 * SR)); part(o, fade(lp(hp(sec(i, a - .004, a + l), 250), 3600, 1), .002, .08), 0, g, True); part(o, fade(hp(sec(854169, DOG[k % 6] - .003, DOG[k % 6] + .06), 300), .002, .03), .012, -5, True)
    part(o, fade(lp(hp(sec(j, b, b + .24), 150), 3000), .006, .1), .02, -3); part(o, fade(bell(hp(sec(803400, MOUTH[(k + 4) % 9] - .004, MOUTH[(k + 4) % 9] + .18), 110), 200, 900, 1.5), .003, .07), .004, -1, True)
    return level(bell(lp(o, 6500, 1), 500, 1800, .8), 1.8)
  o = beat(make, k + 1); write(f"tail-{k + 1:02d}", fade(o, .001, .1), 20 * np.log10(np.abs(o).max()) - 5)
# ==== the music box: three single notes; its flute; her rumble; the bamboo
for n, i, a, l in (("mb-e5", 832339, .145, 1.5), ("mb-g5", 732943, .145, 1.8), ("mb-e6", 832392, .165, 1.3)): write(n, fade(hp(sec(i, a, a + l), 200), .001, .12), -3)
x = hp(raw(583720), 38); write("rumble", fade(np.tanh(2.2 * bell(sec(x, 114.2, 119.6), 110, 420, 2.2) / np.abs(sec(x, 114.2, 119.6)).max()), .3, .8), -3)
x = hp(raw(667575), 260); write("bamboo", fade(sec(x, 40, 58), .3, .5), -3, "4")
x = raw(627019); write("bamboo-tw", fade(hp(sec(x, 60, 78), 140), .3, .5), -3, "4")
write("flute-b", fade(hp(sec(500768, 0, 5.4), 200), .01, .1), -3, "4")
# ==== peanuts in a bowl, in a hand, on a floor: 854632 (CC0); peanuts that pour: 428070 "stirring peanuts" senshi.sun (CC0) in three layers; one that rolls: the shell alone, tap by tap, it stops
for n, a, l in (("nuts-1", 1.10, .42), ("nuts-2", 4.55, .40), ("nuts-3", 6.15, .42), ("nuts-4", 9.05, .45)): write(n, fade(hp(sec(854632, a, a + l), 350), .01, .12), -3)
x = hp(raw(428070), 500); L = int(2.2 * SR); y = sum(np.roll(up(sec(x, a, a + 2.6), r), k * 900)[:L] for k, (a, r) in enumerate(((2., 1.), (7., 1.12), (11.5, .9)))); write("pour", fade(y / np.maximum(win(y, .15), .3 * win(y, .15).max()), .04, .15), -3)
y = np.zeros(int(1.0 * SR)); t, k = 0., 0
while t < .72:
    i, a = [(854633, 4.47), (854633, 8.00), (854633, 10.17), (854633, 13.05), (378293, 2.40)][k % 5]; c = fade(lp(hp(sec(i, a - .001, a + .028), 500), 5200, 1), .001, .02); part(y, c, t, -3 * k ** .7 - (k % 2) * 3, True); t += .035 + .016 * k ** 1.15 / 1.2; k += 1
write("nut-roll", y, -3)
# ==== a peanut taken or laid down: one light tap of the shell, a little of it rubs
for k, (i, a) in enumerate([(854633, 4.47), (854633, 10.17), (378293, 2.40), (854633, 13.51)]):
    o = np.zeros(int(.2 * SR)); part(o, fade(lp(hp(sec(i, a - .002, a + .05), 450), 6500, 1), .001, .03), 0, 0, True); part(o, fade(hp(sec(854632, [1.12, 4.57, 6.2, 9.1][k], [1.12, 4.57, 6.2, 9.1][k] + .12), 400), .02, .08), .012, -11); write(f"tap-{k + 1}", fade(o, .0005, .06), -3)
