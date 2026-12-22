#!/usr/bin/env python3
"""Pick the single notes of the Wendigo score out of the free recordings -> assets/music/wendigo/*.flac + notes.json.
Only needed to change the palette: python3 pick-notes.py [cache dir]. It downloads what is missing (sources: SOURCES.md).
Kept at 32 kHz, 16 bit (small). Every file = BODY (the real bow attack and the held note, `body` s) + REL (from `rel` s: the real end of the bow and the ring in the room).
notes.json: midi = the note played, cents = how far the recording is off (A = 440), lvl = RMS of the body in dB."""
import json, os, re, subprocess, sys, urllib.parse, urllib.request
import numpy as np
SR = 44100
ROOT = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + "/../../../../.."); OUT = ROOT + "/assets/music/wendigo"
CACHE = sys.argv[1] if len(sys.argv) > 1 else "/tmp/wendigo-notes"; os.makedirs(CACHE, exist_ok=True); os.makedirs(OUT, exist_ok=True)
IOWA = "https://theremin.music.uiowa.edu/sound files/MIS/"; VSCO = "https://raw.githubusercontent.com/sgossner/VSCO-2-CE/SFZ/Strings/"
NN = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"]
midi = lambda s: NN.index(s[:-1]) + 12 * (int(s[-1]) + 1)
IC = lambda dyn, st: f"{IOWA}Strings/cello2012/Cello.arco.{dyn}.{st}.mono.aif"
V = lambda p: VSCO + p + ".wav"
# name: (url, note, body s)      Iowa files are chromatic scales: the note is found by its place in the scale
P = {}
for n, b in (("D2", 3.0), ("Eb2", 2.2), ("E2", 2.2), ("F2", 1.8)): P["vc-mf-" + n] = (IC("mf", "sulC.C2B2"), n, b)
for n, b in (("G2", 1.8), ("A2", 2.0), ("B2", 1.8), ("C3", 1.8), ("D3", 1.8)): P["vc-mf-" + n] = (IC("mf", "sulG.G2Gb3"), n, b)
for n, b in (("D2", 2.2),): P["vc-pp-" + n] = (IC("pp", "sulC.C2B2"), n, b)
for n, b in (("A2", 1.8), ("B2", 2.9), ("C3", 1.6)): P["vc-pp-" + n] = (IC("pp", "sulG.G2Gb3"), n, b)
for n, b in (("D2", 2.0), ("Db2", 2.0), ("Eb2", 2.0)): P["vc-ff-" + n] = (IC("ff", "sulC.C2B2"), n, b)
CB = "Solo Contrabass/SusNV/BKCtbss_SusNV_"
for s, n, b in (("D1_v3", "D2", 2.2), ("E0_v3", "E1", 3.6), ("G0_v3", "G1", 1.6), ("A#0_v3", "Bb1", 1.6), ("C1_v3", "C2", 1.6)): P["cb-sus-" + n] = (V(CB + s + "_rr1"), n, b)
P["tuba-Eb2"] = (VSCO.replace("Strings/", "Brass/Tuba/sus/Tuba3_sus_D#1_v3_rr1_Mid.wav"), "Eb2", 1.9)
P["tuba2-D2"] = (IOWA + "Brass/tuba/Tuba.ff.C2B2.aiff", "D2", 1.3)
for s, n, b in (("E1_v3_1", "E2", 3.8), ("C1_v3_1", "C2", 3.4), ("G1_v3_1", "G2", 1.4), ("B1_v3_1", "B2", 1.4)): P["vcs-sus-" + n] = (V("Cello Section/susvib/susvib_" + s), n, b)
for s, n, b in (("D2_v2_1", "D3", 1.8), ("G2_v2_1", "G3", 1.8), ("B2_v2_1", "B3", 1.8)): P["vas-sus-" + n] = (V("Viola Section/susvib/ViolaEns_susvib_" + s), n, b)
for s, n, b in (("D3", "D4", 1.7), ("F#3", "Gb4", 1.5), ("A3", "A4", 1.7), ("C4", "C5", 1.7), ("E4", "E5", 1.5)): P["vns-sus-" + n] = (V(f"Violin Section/susVib/VlnEns_susVib_{s}_v2"), n, b)
for s, n, b in (("E1", "E2", 2.6), ("G1", "G2", 1.8), ("D2", "D3", 1.8)): P["vcs-trem-" + n] = (V(f"Cello Section/trem/trem_{s}_v2_1"), n, b)
for s, n, b in (("B2", "B3", 2.0), ("D3", "D4", 2.0)): P["vas-trem-" + n] = (V(f"Viola Section/trem/Violas_trem_{s}_v2_rr1"), n, b)
for s, n, b in (("A3", "A4", 2.0), ("C4", "C5", 2.0), ("E4", "E5", 2.2), ("G4", "G5", 2.2), ("B4", "B5", 2.2), ("D5", "D6", 2.2)): P["vns-trem-" + n] = (V(f"Violin Section/Trem/VlnEns_Trem_{s}_v2"), n, b)
S = {"cb-pizz-G1": ("Solo Contrabass/Pizz/BKCtbss_Pizz_G0_v3_rr1", "G1", 1.6), "cb-pizz-Bb1": ("Solo Contrabass/Pizz/BKCtbss_Pizz_A#0_v3_rr1", "Bb1", 1.4), "cb-pizz-E1": ("Solo Contrabass/Pizz/BKCtbss_Pizz_E0_v3_rr1", "E1", 1.8), "vcs-pizz-C2": ("Cello Section/pizzT/pizzT_C1_v2_RR1", "C2", 1.2), "cb-spic-E1": ("Solo Contrabass/Spic/BKCtbss_Spic_E0_v3_rr1", "E1", 1.2),
     "vcs-spic-C2": ("Cello Section/spic/spic_C1_v2_RR1", "C2", 1.0), "vcs-spic-E2": ("Cello Section/spic/spic_E1_v2_RR1", "E2", 0.8), "vcs-spic-G2": ("Cello Section/spic/spic_G1_v2_RR1", "G2", 0.9), "vns-spic-B5": ("Violin Section/Spic/VlnEns_Spic_B4_v2_rr1", "B5", 0.6)}
for k, (s, n, b) in S.items(): P[k] = (V(s), n, -b)      # minus = a struck / plucked note, kept whole

def fetch(url):
    f = CACHE + "/" + re.sub(r"[^A-Za-z0-9.#-]+", "_", url.split("//")[1])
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
idx, total = {}, 0
for name, (url, note, body) in P.items():
    x = fetch(url); m = midi(note); f = 440 * 2 ** ((m - 69) / 12)
    if "uiowa" in url: x = scale(x, url, note)
    x = hp(x, max(28, f * .55)); e = env(x); pk = np.percentile(e, 97)
    a = max(0, int(np.argmax(e > pk - 26)) - 3); x = x[a*441:]; e = e[a:]
    struck = body < 0; body = abs(body)
    if struck: y = x[:int(body * SR)].copy(); y[-int(.25*SR):] *= np.linspace(1, 0, int(.25*SR)) ** 2; rel = body
    else:
        # the real end of the bow: the last time the smoothed level is still within 9 dB of the note, then it falls away
        s = np.convolve(e, np.ones(9) / 9, "same"); ref = np.median(s[25:max(60, int(body * 80))]); off = np.where(s > ref - 7)[0]
        if "Cello.arco" in url: off = off[off < 420]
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
