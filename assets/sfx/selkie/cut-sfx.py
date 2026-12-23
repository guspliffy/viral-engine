#!/usr/bin/env python3
"""Cuts the Selkie's own effects out of CC0 recordings from freesound.org -> assets/sfx/selkie/*.flac (32 kHz, 16 bit, mono) + sounds.json.
Only needed to change the palette: python3 cut-sfx.py [cache dir with <id>.mp3; missing ones are downloaded]. Sources and licences: SOURCES.md.
S = name: (freesound id, uploader id, start s, length s, high-pass Hz, fade in s, fade out s)"""
import json, os, subprocess, sys, urllib.request
import numpy as np
SR = 44100; OUT = os.path.dirname(os.path.abspath(__file__)); CACHE = sys.argv[1] if len(sys.argv) > 1 else "/tmp/selkie-sfx"; os.makedirs(CACHE, exist_ok=True)
S = {
 # one real drop each
 "drop-a": (22438, 120830, .02, .32, 120, .001, .12), "drop-b": (842164, 13307919, .37, .27, 120, .002, .06), "drop-c": (667386, 14357477, .015, .18, 120, .001, .08), "drop-d": (498999, 10821817, 9.0, .22, 150, .002, .08), "drop-e": (533146, 7566729, .21, .28, 120, .003, .08),
 # grey seals: "Grey seals off Burray" (Orkney), a hungry pup (Heligoland), far ones off Eyebroughy (Scotland)
 "seal-burray-1": (638047, 2183641, 46.62, 1.66, 190, .03, .1), "seal-burray-2": (638047, 2183641, 27.78, .98, 190, .03, .08), "seal-burray-3": (638047, 2183641, 31.36, .98, 190, .03, .08), "seal-burray-4": (638047, 2183641, 24.78, 1.7, 190, .03, .1), "seal-burray-5": (638047, 2183641, 18.02, 1.6, 190, .03, .1),
 "seal-pup-1": (662556, 753410, 97.26, .9, 230, .02, .06), "seal-pup-2": (662556, 753410, 22.18, .66, 230, .02, .05), "seal-pup-3": (662556, 753410, 30.3, .82, 230, .02, .06), "seal-far-1": (862151, 10711943, 122.44, 1.38, 260, .05, .1), "seal-far-2": (862151, 10711943, 77.98, 1.34, 260, .05, .1),
 # wet hide
 "hide-peel-1": (651106, 14229614, 11.6, 3.2, 90, .02, .4), "hide-peel-2": (651106, 14229614, 18.95, 1.3, 90, .01, .3), "hide-peel-3": (651106, 14229614, 22.15, 1.75, 90, .01, .3), "hide-slap-1": (387069, 2940947, 57.31, .3, 60, .002, .1), "hide-slap-2": (387069, 2940947, 60.69, .3, 60, .002, .1), "hide-slap-3": (387069, 2940947, 33.57, .3, 60, .002, .1), "splat": (134710, 2394357, .18, .36, 50, .002, .12),
 "leather-1": (611460, 11586128, 5.42, .85, 80, .02, .15), "leather-2": (611460, 11586128, 25.2, .6, 80, .01, .12), "leather-3": (559079, 9250976, 17.45, 1.1, 80, .02, .2),
 # water
 "tub-splash-1": (382649, 4297074, 4.55, 1.5, 80, .004, .4), "tub-splash-2": (382649, 4297074, 2.0, 1.6, 80, .004, .4), "tub-move-1": (504752, 3932322, 55.85, 1.6, 80, .01, .4), "tub-move-2": (504752, 3932322, 39.55, 1.4, 80, .01, .4), "tub-dump": (508178, 9159316, .36, 1.7, 45, .005, .5), "surf": (553135, 6613710, 2.0, 3.6, 50, .3, 1.2), "sea-night": (505814, 4024739, 2.0, 34, 60, .2, .3), "under-water": (733812, 7796757, 20, 24, 40, .2, .3),
 # wood, iron, room
 "hammer-1": (707864, 14714586, .245, .34, 60, .001, .12), "hammer-2": (707864, 14714586, .605, .34, 60, .001, .12), "hammer-3": (707864, 14714586, 1.005, .34, 60, .001, .12), "hammer-4": (707864, 14714586, 1.365, .4, 60, .001, .15), "nail-1": (118341, 1535323, .88, .3, 200, .001, .12), "nail-2": (118341, 1535323, 2.21, .3, 200, .001, .12),
 "planks-1": (589866, 5672786, 2.87, .9, 50, .002, .3), "planks-2": (589866, 5672786, 8.44, .9, 50, .002, .3), "planks-3": (794523, 15956618, .09, .8, 45, .002, .15), "planks-4": (438322, 2524442, .06, 2.2, 45, .002, .6), "bench-falls": (686712, 9123734, .93, 1.3, 45, .002, .4), "body-falls": (438311, 2524442, 2.6, .8, 45, .003, .25),
 "tub-scrape": (146805, 583328, .01, 1.0, 60, .01, .2), "tap-1": (452621, 612689, 14.76, .2, 70, .002, .07), "tap-2": (452621, 612689, 17.07, .2, 70, .002, .07), "bed-creak": (443796, 7262854, .78, 1.35, 80, .01, .25), "bed-creak-2": (251449, 4211564, 3.5, 1.1, 80, .01, .25), "latch": (455751, 612689, 10.18, .34, 150, .002, .12), "latch-2": (455751, 612689, 31.47, .36, 150, .002, .12),
 "foot-1": (635054, 5756735, 18.78, .3, 70, .003, .1), "foot-2": (635054, 5756735, 20.62, .3, 70, .003, .1), "foot-3": (635054, 5756735, 47.19, .3, 70, .003, .1), "foot-4": (635054, 5756735, 41.86, .3, 70, .003, .1),
 "salt-1": (516921, 2094018, 6.3, 3.4, 500, .1, .6), "salt-2": (516921, 2094018, 20.65, .7, 500, .01, .2), "straw-1": (542690, 10965995, .1, 2.6, 200, .05, .4), "straw-2": (542690, 10965995, 12.5, 1.3, 200, .02, .3), "clay-crack-1": (855116, 12380230, 5.9, .22, 100, .001, .08), "clay-crack-2": (855116, 12380230, 12.18, .22, 100, .001, .08), "clay-crack-3": (855116, 12380230, 15.17, .24, 100, .001, .08),
 # breath
 "beast-breath-1": (275388, 1053041, 3.2, .85, 90, .05, .2), "beast-breath-2": (275388, 1053041, 1.15, .7, 90, .05, .15), "beast-snort": (437111, 2524442, .45, 1.0, 90, .02, .25), "beast-snort-2": (437111, 2524442, 6.12, 1.0, 90, .02, .25), "sniff-1": (353107, 6379101, 1.5, .42, 420, .01, .06), "sniff-2": (353107, 6379101, 1.84, .22, 420, .01, .05), "sniff-3": (765984, 15681096, 4.72, .44, 420, .02, .1), "sniff-4": (765984, 15681096, 6.22, .46, 420, .02, .1),
 "gasp": (169931, 1316584, .01, .95, 150, .01, .15), "breath-in": (717167, 2631525, .06, 1.2, 150, .04, .12),
}
if __name__ == "__main__":
    idx = {}; mem = {}; tot = 0
    for n, (i, u, a, d, hp, fi, fo) in S.items():
        f = f"{CACHE}/{i}.mp3"
        if not os.path.exists(f): open(f, "wb").write(urllib.request.urlopen(urllib.request.Request(f"https://cdn.freesound.org/previews/{i//1000}/{i}_{u}-hq.mp3", headers={"User-Agent": "Mozilla/5.0"}), timeout=120).read())
        x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-ss", str(max(0, a - .3)), "-t", str(d + .8), "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32).astype(float)
        X = np.fft.rfft(x, len(x) + SR); q = np.fft.rfftfreq(len(x) + SR, 1 / SR); x = np.fft.irfft(X / np.sqrt(1 + (hp / np.maximum(q, 1e-3)) ** 8))[:len(x)]
        k = int(min(a, .3) * SR); x = x[k:k + int(d * SR)].copy(); p, r = max(2, int(fi * SR)), max(2, int(fo * SR)); x[:p] *= np.linspace(0, 1, p); x[-r:] *= np.linspace(1, 0, r); x *= .89 / abs(x).max()
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-ar", "32000", "-sample_fmt", "s16", "-compression_level", "12", f"{OUT}/{n}.flac"], input=x.astype(np.float32).tobytes(), check=True); tot += os.path.getsize(f"{OUT}/{n}.flac")
        w = int(.06 * SR); e = np.convolve(x * x, np.ones(w) / w, "same"); idx[n] = dict(len=round(len(x) / SR, 3), max60=round(10 * np.log10(e.max()), 1), src=i)
    json.dump(idx, open(OUT + "/sounds.json", "w"), indent=0); print(len(idx), "sounds %.1f MB" % (tot / 1e6))
