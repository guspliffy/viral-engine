#!/usr/bin/env python3
"""The Pesta film's own recordings, cut out of CC0 clips of FSD50K (the shelf's source; tools/sound/real-sounds.py). Only needed again when a cut changes: the flacs are committed.
  python3 storyboards/series/legend/pesta/sound/cut.py        -> sound/<name>.flac (mono 44.1 kHz, high-pass 45 Hz, loudest 400 ms = -18 dB) + sound/sources.json"""
import importlib.util as iu, json, os, subprocess, concurrent.futures as cf
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); sp = iu.spec_from_file_location("rs", ROOT + "/tools/sound/real-sounds.py"); rs = iu.module_from_spec(sp); sp.loader.exec_module(rs)
# name: (freesound id, from, to)
CUTS = {"alarm-1": (316920, 0, 1.16), "alarm-2": (316921, .5, 1.5), "alarm-3": (316921, 6.6, 7.35), "alarm-4": (316921, 4.6, 5.1), "cluck-a": (316921, 3.06, 3.55), "cluck-b": (316921, 4.17, 4.54), "cluck-c": (316921, 11.65, 12.12), "cluck-d": (316921, 2.49, 2.9), "hens-soft": (200330, 0, 4.42),
        "guinea-1": (386985, 1.0, 2.1), "guinea-2": (386985, 3.7, 4.4), "guinea-3": (386985, 6.34, 7.0), "whoosh-carpet-1": (398608, 0, .62), "whoosh-carpet-2": (398608, 1.36, 1.98), "whoosh-carpet-3": (398608, 2.8, 3.5), "stick-air-1": (60007, 0, .45), "stick-air-2": (60013, 0, .45), "rainstick-long": (382743, 1., 9.5), "rainstick-short": (382745, 0, 5.1),
        "wood-1": (406273, 0, .8), "wood-2": (406272, 0, .7), "wood-3": (406271, 0, .8), "wood-4": (406270, 0, .7), "wood-5": (406277, 0, .45), "wood-6": (406276, 0, .7), "wood-7": (406275, 0, .6), "wood-8": (406274, 0, .5), "wood-9": (406278, 0, .4), "wood-table": (427393, .1, 1.1), "wood-spoon": (406285, 0, .9),
        "claps-kids": (430816, .6, 4.3), "claps-child": (351626, .35, 1.8), "kids-laugh-1": (371342, .15, 3.1), "kids-laugh-2": (244332, .55, 2.75), "mum-laugh-1": (238638, .15, 1.95), "mum-laugh-2": (238638, 8.4, 10.15), "room-laugh": (403058, 0, 4.7), "inhale-1": (394732, .2, 1.8), "inhale-2": (363631, 0, .7), "inhale-3": (65620, .25, 1.2),
        "stone-taps": (389692, .3, 3.), "pan-hiss": (405755, 1.3, 3.), "bird-out-1": (393655, 0, 1.1), "bird-out-2": (393655, 2.3, 3.4), "page-1": (332112, .5, 1.4), "page-2": (332112, 2.9, 3.4), "brush": (389247, .3, 3.6)}
def one(k):
    i, a, b = CUTS[k]; c = C[str(i)]; x = rs.read(rs.curl(rs.WAV % (c["split"], i), f"{rs.CACHE}/{i}.wav"))[int(a * 44100):int(b * 44100)].copy(); q = 132; x[:q] *= np.linspace(0, 1, q); q = min(1300, len(x) // 6); x[-q:] *= np.linspace(1, 0, q)
    n = min(17640, len(x)); s = np.r_[0, np.cumsum(x ** 2)]; g = 10 ** (-18 / 20) / np.sqrt((s[n:] - s[:-n]).max() / n + 1e-12); g = min(g, .9 / abs(x).max())
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", "44100", "-ac", "1", "-i", "-", "-sample_fmt", "s16", "-bitexact", f"{HERE}/{k}.flac"], input=(x * g).astype(np.float32).tobytes(), check=True); return k, dict(source=f"https://freesound.org/s/{i}/", by=c["uploader"], title=c["title"], licence="CC0 1.0", seconds=[a, b])
if __name__ == "__main__":
    os.makedirs(rs.CACHE, exist_ok=True); C = rs.clips(); R = dict(cf.ThreadPoolExecutor(4).map(one, CUTS)); json.dump(R, open(HERE + "/sources.json", "w"), indent=0, ensure_ascii=False); print(len(R), "cuts")
