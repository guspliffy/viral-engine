#!/usr/bin/env python3
"""Count the brothers: its own effects, cut out of CC0 recordings from freesound.org -> sound/*.ogg (44.1 kHz mono) + SOURCES.md. Only needed to change the palette.
python3 storyboards/series/legend/lobizon/sound/cut-sfx.py <cache dir>   (missing previews are downloaded; a page that isn't CC0 stops the run)
S = name: (freesound id, start s, length s, high-pass Hz, fade in s, fade out s, what it is). numpy + ffmpeg."""
import json, os, re, subprocess, sys, time, html
import numpy as np
SR = 44100; OUT = os.path.dirname(os.path.abspath(__file__)); CA = sys.argv[1]; os.makedirs(CA, exist_ok=True)
S = {
 "klack-1": (450359, 19.47, .45, 45, .002, .12, "an antique lock with its key, first turn"), "klack-2": (450359, 20.53, .45, 45, .002, .12, "the same lock, second turn"),
 "clay-1": (38542, .235, .40, 200, .001, .2, "a spoon touches a bowl"),
 "boy-cry": (697453, 2.50, 1.25, 150, .03, .08, "a boy cries out in pain (acted)"), "boy-laugh": (506937, 10.17, 1.62, 180, .01, .10, "a boy of five laughs"),
 "howl-one": (53256, .16, 3.72, 120, .02, .15, "a single coyote howl"), "donkey-snort": (856327, .20, .75, 70, .03, .25, "a donkey snorts"), "donkey-chew": (641483, 60.05, 5.6, 260, .2, .4, "a donkey chews, near"),
 "sheep-calm": (725351, 100.0, 7.5, 260, .1, .3, "a flock with bells, grazing"), "sheep-walk": (430590, 60.0, 9.0, 220, .3, .5, "a flock with bells comes past (Pyrenees)"),
 "rope-1": (862995, 1.52, .52, 150, .01, .06, "a thick rope under load creaks"), "rope-2": (862995, 4.42, .45, 150, .01, .06, "rope"), "rope-3": (862995, 7.28, .45, 150, .01, .06, "rope"),
 "bed-groan": (444389, 0.0, 1.78, 60, .01, .12, "an old bed gives under weight"), "lock-tug": (164649, .10, .5, 90, .002, .12, "an old lock on wood, pulled at"),
 "joint-1": (389709, .930, .09, 120, .0005, .05, "a knuckle"), "joint-2": (325316, 13.008, .10, 120, .0005, .05, "a knuckle"), "joint-3": (475965, .570, .09, 120, .0005, .05, "a knuckle"),
 "joint-4": (389709, 1.592, .085, 90, .0005, .04, "a knuckle"), "joint-5": (389709, 1.702, .09, 90, .0005, .04, "a knuckle, the loudest"), "joint-6": (489071, .372, .09, 90, .0005, .05, "a knuckle"),
 "spoon-1": (481837, .80, .20, 90, .002, .05, "wooden spoon in a wooden bowl"), "spoon-2": (481837, 6.00, .22, 90, .002, .05, "spoon"), "spoon-3": (481837, 9.02, .20, 90, .002, .05, "spoon"), "spoon-4": (481837, 17.22, .20, 90, .002, .05, "spoon"), "spoon-5": (481837, 7.92, .30, 90, .002, .06, "spoon scrapes"),
 "lantern": (516739, 2.45, .95, 200, .01, .2, "an oil lantern swings"), "lantern-2": (516739, 7.25, .75, 200, .01, .2, "an oil lantern swings"),
 "birds-plata": (832682, 22.0, 9.0, 1500, .4, .6, "morning birds, among them the hornero, Parque Pereyra Iraola, Buenos Aires Province, Argentina"),
}
def page(i):
    for n in range(6):                                              # the site answers with an empty page now and then
        t = subprocess.run(["curl", "-sL", "-A", "Mozilla/5.0", f"https://freesound.org/s/{i}/"], capture_output=True, text=True).stdout; b = re.search(r'data-sound-id="%d".*?>' % i, t, re.S)
        if b: b = b[0]; break
        time.sleep(1 + n)
    g = lambda k: html.unescape(re.search(k + '="([^"]*)"', b)[1]); lic = re.search(r"creativecommons.org/[a-z/\-0-9.]+", t)[0]
    if "publicdomain/zero" not in lic: sys.exit(f"{i} is {lic}, not CC0")
    if not os.path.exists(f"{CA}/{i}.mp3"): subprocess.run(["curl", "-sL", "-o", f"{CA}/{i}.mp3", g("data-mp3").replace("-lq", "-hq")], check=True)
    return dict(title=g("data-title"), by=re.search(r"/people/([^/\"]+)/sounds/%d" % i, t)[1])
P = {i: page(i) for i in sorted({v[0] for v in S.values()})}
for k, (i, a, d, hp, fi, fo, _) in S.items():
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{CA}/{i}.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)[int(a*SR):int((a+d)*SR)]
    f = np.fft.rfftfreq(len(x), 1/SR); x = np.fft.irfft(np.fft.rfft(x)/np.sqrt(1+(hp/np.maximum(f, 1e-3))**4), len(x)); n, m = max(1, int(fi*SR)), min(int(fo*SR), len(x) - 20); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m)**1.5
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libvorbis", "-q:a", "6", "-fflags", "+bitexact", "-flags:a", "+bitexact", f"{OUT}/{k}.ogg"], input=(x/np.abs(x).max()*.8).astype(np.float32).tobytes(), check=True)
open(OUT + "/SOURCES.md", "w").write("# Count the brothers: its own recordings (24 Dec 2026)\nReal recordings from freesound.org, cut by `cut-sfx.py` (here); every page was read on 24 Dec 2026 and says CC0 1.0 (public domain, no credit needed; thanks anyway).\nMusic: `score.py` (here); instruments in its header, all CC0.\n| file | what | recording | source |\n|---|---|---|---|\n" + "".join(f"| `{k}` | {v[6]} | {P[v[0]]['title']} by {P[v[0]]['by']} | https://freesound.org/s/{v[0]}/ |\n" for k, v in S.items()))
print(len(S), "files")
