#!/usr/bin/env python3
"""The Black Volga's own recordings, cut out of CC0 clips of FSD50K (the shelf's source; tools/sound/real-sounds.py). Only needed again when a cut changes: the flacs are committed.
  python3 storyboards/series/legend/black-volga/sound/cut.py    -> sound/<name>.flac (mono 44.1 kHz, loudest 400 ms = -18 dB), sound/ticks.flac (one real tick per 0.25 s slot, each at one level, its onset 5 ms into the slot) + sound/sources.json"""
import importlib.util as iu, json, os, subprocess, concurrent.futures as cf
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); sp = iu.spec_from_file_location("rs", ROOT + "/tools/sound/real-sounds.py"); rs = iu.module_from_spec(sp); sp.loader.exec_module(rs)
SR = 44100
# name: (freesound id, from, to)
CUTS = {"lift-motor": (263829, 7.5, 19.5), "lift-gate-open": (272438, .4, 3.85), "gate-clank": (399449, .3, 1.5), "latch": (202604, 2.12, 2.5),
        "car-window": (162537, 10.0, 13.6), "watch-wind": (353108, .1, 3.7), "watch-wind-slow": (353108, 10.6, 15.8), 
        "kettle": (171248, 1.0, 8.4), "tea-things": (378328, 4.5, 11.2), "snow-pass": (422630, .5, 6.4), "snow-run": (94345, 0, 6.2), "snow-deep": (379212, 0, 6.5), "leather": (127555, .5, 4.4), "jacket": (97167, 4.4, 5.9), "jacket-2": (97167, 7.5, 8.5),
        "glass-one": (427389, .05, .5), "kids": (416703, .3, 6.4), "class": (341509, 2, 13), "dresser": (108516, 1.2, 9.4), "tin": (109122, 0, 3.2), "ratchet-short": (386207, 0, .74), "small-metal": (259553, .1, 1.2),
        "metal-links": (421154, 2, 12), "light-switch": (249931, .62, 1.3), "clasp": (431533, 4.0, 4.6), "clasp-2": (431533, 1.6, 2.2), "shed-door": (334683, .75, 2.4)}
# mechanism: (freesound id, how many ticks to keep, kind): w = watch, q = clock with one jump a second, c = old clock
TICKS = {"w1": (329047, 6, "w"), "w2": (268185, 6, "w"), "w4": (238679, 4, "w"), "w5": (237210, 6, "w"), "w6": (198965, 4, "w"), "w7": (170383, 4, "w"), "w8": (81973, 4, "w"), "w9": (321582, 4, "w"),
         "q1": (256213, 4, "q"), "q2": (398999, 4, "q"), "q3": (418216, 4, "q"), "q4": (339069, 3, "q"), "q5": (403001, 2, "q"), "q6": (418896, 2, "q"), "q7": (372883, 2, "q"), "c1": (408741, 4, "c"), "c2": (96718, 4, "c"), "c3": (414469, 4, "c"), "c4": (417593, 4, "c"), "c5": (204003, 3, "c")}
def raw(i, af="highpass=f=45"): c = C[str(i)]; return rs.read(rs.curl(rs.WAV % (c["split"], i), f"{rs.CACHE}/{i}.wav"), af)
def flac(p, x): subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-sample_fmt", "s16", "-bitexact", p], input=x.astype(np.float32).tobytes(), check=True)
def src(i, a, b): c = C[str(i)]; return dict(source=f"https://freesound.org/s/{i}/", by=c["uploader"], title=c["title"], licence="CC0 1.0", seconds=[a, b])
def one(k):
    i, a, b = CUTS[k]; x = raw(i)[int(a * SR):int(b * SR)].copy(); q = 132; x[:q] *= np.linspace(0, 1, q); q = min(1300, len(x) // 6); x[-q:] *= np.linspace(1, 0, q)
    n = min(17640, len(x)); s = np.r_[0, np.cumsum(x ** 2)]; g = 10 ** (-18 / 20) / np.sqrt((s[n:] - s[:-n]).max() / n + 1e-12); flac(f"{HERE}/{k}.flac", x * min(g, .9 / abs(x).max())); return k, src(i, a, b)
def ticks(k):
    """the clearest single ticks of one clock: loud against what is before them, alone after them; the room's noise is gated out at the end of the slot"""
    i, n, kind = TICKS[k]; x = raw(i, "highpass=f=" + ("120" if kind == "c" else "350")); h = 44; m = len(x) // h; e = np.sqrt((x[:m * h].reshape(-1, h) ** 2).mean(1)) + 1e-7; e = np.convolve(e, np.ones(3) / 3, "same"); fl = np.percentile(e, 30); pk = np.percentile(e, 99.7)
    on = []; j = 20
    while j < m - 200:
        if e[j] > max(4 * fl, .3 * pk) and e[j] > 2.2 * e[j - 12:j - 5].mean(): on.append(j); j += 60
        else: j += 1
    if len(on) < 2: on = on or [int(np.argmax(e))]
    d = np.diff(on + [min(m, on[-1] + 400)]); score = sorted(((20 * np.log10(e[o:o + 15].max() / (e[max(0, o - 40):max(1, o - 4)].mean() + 1e-7)) + min(g, 200) * .05, o, g) for o, g in zip(on, d)), reverse=True)[:n]; out = []
    for s, o, g in score:
        p = o * h; p -= 3 * h; y = x[max(0, p - 88):p + int(min(.23, g * h / SR * .85) * SR)].copy(); y = np.r_[y, np.zeros(max(0, SR // 4 - len(y)))][:SR // 4]; ee = np.convolve(abs(y), np.ones(220) / 220, "same"); top = int(np.argmax(ee)); lo = np.nonzero(ee[top:] < max(2.0 * fl, .03 * ee.max()))[0]; end = top + (int(lo[0]) if len(lo) else len(y) - top); end = min(end + 200, len(y) - 1); q = min(900, end // 2)
        y[end - q:end] *= .5 + .5 * np.cos(np.pi * np.arange(q) / q); y[end:] = 0; y[:88] *= np.linspace(0, 1, 88); w = 1323; c = np.r_[0, np.cumsum(y ** 2)]; y *= .1 / np.sqrt((c[w:] - c[:-w]).max() / w); y *= min(1, .85 / abs(y).max()); out.append((y, end / SR, float(s)))
    return k, out, kind, src(i, 0, 0)
if __name__ == "__main__":
    os.makedirs(rs.CACHE, exist_ok=True); C = rs.clips(); ex = cf.ThreadPoolExecutor(4); R = dict(ex.map(one, CUTS)); idx = {}; big = []
    for k, out, kind, s in ex.map(ticks, TICKS):
        idx[k] = dict(kind=kind, slots=[len(big) + j for j in range(len(out))], sec=[round(o[1], 3) for o in out], **{q: s[q] for q in ("source", "by", "title", "licence")}); big += [o[0] for o in out]; print(k, kind, [f"{o[1] * 1000:.0f}ms/{o[2]:.0f}" for o in out], s["title"])
    flac(HERE + "/ticks.flac", np.concatenate(big)); json.dump(dict(cuts=R, ticks=idx), open(HERE + "/sources.json", "w"), indent=0, ensure_ascii=False); print(len(R), "cuts,", len(big), "ticks")
