#!/usr/bin/env python3
"""Picks the solo fiddle and harp notes of the Selkie score out of free recordings -> assets/music/selkie/*.flac, and adds them to notes.json.
Only needed to change the palette: python3 pick-notes.py [cache dir] (downloads what is missing; sources: SOURCES.md). Cello, bass, viola and violin-section
notes were copied from the Wendigo's palette (its pick-notes.py). Kept at 32 kHz, 16 bit. Every file = BODY (real bow attack + held note, `body` s) + the real end of the bow.
notes.json: midi = the note played, cents = how far the recording is off (A = 440), lvl = RMS of the body in dB."""
import json, os, re, subprocess, sys, urllib.parse, urllib.request
import numpy as np
SR = 44100
OUT = os.path.dirname(os.path.abspath(__file__))
CACHE = sys.argv[1] if len(sys.argv) > 1 else "/tmp/selkie-notes"; os.makedirs(CACHE, exist_ok=True)
IOWA = "https://theremin.music.uiowa.edu/sound files/MIS/Strings/violin2012/Violin.arco."; HARP = "https://raw.githubusercontent.com/sgossner/VSCO-2-CE/SFZ/Strings/Harp/KSHarp_"
NN = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"]
midi = lambda s: NN.index(s[:-1]) + 12 * (int(s[-1]) + 1)
P = {}
for st, dyn, ns in (("sulG.G3B3", "mf", "G3 A3 B3"), ("sulG.G3B3", "ff", "G3 Ab3 A3"), ("sulD.D4B4", "mf", "D4 E4 Gb4 G4 A4 B4"), ("sulD.D4B4", "pp", "D4 E4 Gb4 A4 B4"), ("sulA.A4B4", "mf", "A4 B4"), ("sulA.A4B5", "pp", "A4 B4 D5"),
                    ("sulA.C5B5", "mf", "D5 E5 Gb5 A5 B5"), ("sulA.C5B5", "ff", "D5 Eb5"), ("sulE.E5B5", "mf", "Gb5 A5 B5")):
    for n in ns.split(): P[f"fd-{dyn}{'e' if 'sulE' in st else 'a' if 'sulA' in st else ''}-{n}"] = (f"{IOWA}{dyn}.{st}.mono.aif", n, 2.4)
for n, s in (("D2", "D2"), ("F2", "F2"), ("A2", "A2"), ("C3", "C3"), ("E3", "E3"), ("G3", "G3"), ("B3", "B3"), ("D4", "D4"), ("F4", "F4"), ("A4", "A4"), ("C5", "C5"), ("E5", "E5")): P["harp-" + n] = (f"{HARP}{s}_mf.wav", n, -3.2)

def fetch(url):
    f = CACHE + "/" + (url.split("/")[-1].replace("KSHarp_", "h.").replace("_mf", "") if "KSHarp" in url else url.split("/")[-1].replace("Violin.arco.", "v.").replace(".mono", ""))
    if not os.path.exists(f):
        with urllib.request.urlopen(urllib.parse.quote(url, safe=":/"), timeout=120) as r: open(f, "wb").write(r.read())
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).astype(float)
def env(x, h=441):
    n = len(x) // h; return 20 * np.log10(np.sqrt((x[:n*h].reshape(n, h) ** 2).mean(1)) + 1e-8)
def hp(x, fc):      # the room rumble under the note goes (zero phase)
    X = np.fft.rfft(x, len(x) + SR); f = np.fft.rfftfreq(len(x) + SR, 1/SR); X *= 1 / np.sqrt(1 + (fc / np.maximum(f, 1e-3)) ** 8); return np.fft.irfft(X)[:len(x)]
def pitch(x, f):
    W = max(2048, int(6 * SR / f)); r = []
    for q in range(0, len(x) - W, 1102):
        y = x[q:q+W]; y = y - y.mean(); n = 1 << int(np.ceil(np.log2(2 * W))); ac = np.fft.irfft(abs(np.fft.rfft(y, n)) ** 2)[:W]
        c = np.r_[0, np.cumsum(y * y)]; k = np.arange(W); nac = ac / np.sqrt(c[W - k] * (c[W] - c[k]) + 1e-18)
        a, b = int(SR / f / 1.1), int(SR / f * 1.1) + 2; i = a + int(np.argmax(nac[a:b]))
        if a < i < b - 1 and nac[i] > .5: y0, y1, y2 = nac[i-1:i+2]; r.append(1200 * np.log2(SR / (i + .5 * (y0 - y2) / (y0 - 2 * y1 + y2)) / f))
    return (float(np.median(r)), float(np.percentile(r, 90) - np.percentile(r, 10)) / 2) if r else (0., 99.)
def scale(x, url, note):
    lo, hi = [midi(t) for t in re.search(r"\.([A-G]b?\d)([A-G]b?\d)\.", url).groups()]; N = hi - lo + 1
    e = np.convolve(env(x), np.ones(5) / 5, "same"); best = None
    for th in range(12, 60):
        d = np.diff(np.r_[0, (e > np.percentile(e, 97) - th).astype(int), 0]); g = []
        for i, j in zip(np.where(d == 1)[0], np.where(d == -1)[0]):
            if g and i - g[-1][1] < 12: g[-1][1] = j
            else: g.append([i, j])
        g = [q for q in g if q[1] - q[0] > 70]
        if len(g) == N: best = g
    k = midi(note) - lo; a, b = best[k]; a = max(a - 25, best[k-1][1] if k else 0); b = min(b + 120, best[k+1][0] - 4 if k + 1 < N else len(e)); return x[a*441:b*441]
idx, total = json.load(open(OUT + "/notes.json")), 0
for name, (url, note, body) in P.items():
    x = fetch(url); m = midi(note); f = 440 * 2 ** ((m - 69) / 12)
    if "uiowa" in url: x = scale(x, url, note)
    x = hp(x, max(28, f * .55)); e = env(x); pk = np.percentile(e, 97)
    a = max(0, int(np.argmax(e > pk - 26)) - 3); x = x[a*441:]; e = e[a:]
    struck = body < 0; body = abs(body)
    if struck: y = x[:int(body * SR)].copy(); y[-int(1.2*SR):] *= np.linspace(1, 0, int(1.2*SR)) ** 2; rel = body
    else:
        # the real end of the bow: the last time the smoothed level is still within 9 dB of the note, then it falls away
        s = np.convolve(e, np.ones(9) / 9, "same"); ref = np.median(s[25:max(60, int(body * 80))]); off = np.where(s > ref - 7)[0]
        if "arco" in url: off = off[off < 420]
        end = int(off[-1]); body = min(body, max(.6, end / 100 - .12)); r0 = max(int(body * SR), int((end / 100 - .14) * SR)); r = x[r0:r0 + int(.95 * SR)].copy(); k = min(len(r), int(.35 * SR)); r[-k:] *= np.linspace(1, 0, k) ** 2
        y = np.r_[x[:int(body * SR)], r]; rel = body
    n4 = int(.004 * SR); y[:n4] *= np.linspace(0, 1, n4)
    c, sp = pitch(y[int(.15*SR):int(min(body, 2.4)*SR)], f) if not struck else pitch(y[int(.02*SR):int(.5*SR)], f)
    b0 = y[int(.2*SR):int(min(body, 1.6)*SR)] if not struck else y[:int(.15*SR)]; lv = 20 * np.log10(np.sqrt((b0 ** 2).mean())); g = .89 / abs(y).max(); y = y * g
    e = env(y); att = int(np.argmax(e > np.percentile(e[:int(body*100)], 80) - 6)) / 100
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-ar", "32000", "-sample_fmt", "s16", "-compression_level", "12", f"{OUT}/{name}.flac"], input=y.astype(np.float32).tobytes(), check=True)
    sz = os.path.getsize(f"{OUT}/{name}.flac"); total += sz
    idx[name] = dict(midi=m, cents=round(c, 1), body=round(rel, 3), len=round(len(y) / SR, 3), attack=att, lvl=round(lv + 20 * np.log10(g), 2), struck=struck, src=url.split("/")[-1])
    print(f"{name:14s} {note:4s} cents {c:6.1f} +-{sp:4.1f}  body {rel:.2f} of {len(y)/SR:.2f} s  attack {att:.2f}  lvl {idx[name]['lvl']:6.1f}  {sz//1024} KB")
json.dump(idx, open(OUT + "/notes.json", "w"), indent=0); print("notes", len(idx), "total %.2f MB" % (total / 1e6))
