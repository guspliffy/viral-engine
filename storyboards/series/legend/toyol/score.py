#!/usr/bin/env python3
"""One drop, one coin: the score, played on recorded instruments (23 Dec 2026). MONEY HAS A SOUND: the music leaves room for every coin.
  from score import render        render(timing dict) -> {"lute","reb","str","perc","gong"}: stems, 2 x N at 48 kHz, nothing ducked yet
  python3 CLIP/score.py --pack <folder>     only to rebuild CLIP/sound/inst from the sample libraries (<folder>/vsco, <folder>/vcsl: tools/sound/horror-cues.py says where)
Every note hangs on a cue, a word or a shot start of timing.json. The film cuts the score dead in its silences (CUTS below, used by toyol-mix.py too).
THE GAMBUS = strumstick (a small wooden lute) in pairs of strings 6 cents apart + a cello plucked under it, short and close. THE REBAB = one violin, nasal, scraped. KOMPANG = small frame drum. Gong and strings: VSCO 2 CE."""
import json, os, re, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__)); INST = f"{HERE}/sound/inst"; SR = 48000
PC = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
midi = lambda n: n if not isinstance(n, str) else PC[n[0]] + n.count("#") - n[1:].count("b") + 12 * (int(n[-1]) + 1)

# ---------------------------------------------------------------- THE NOTES (typed once)
MOTIF, GAP = ["D3", "Eb3", "A3", "Ab3"], .42                                             # the last one is left hanging
# the merry tune: 8 bars of 6/8, D major pentatonic; (bar, eighth 0-5, length in eighths, note)
TUNE = [(0,0,2,"D5"),(0,2,1,"B4"),(0,3,2,"A4"),(0,5,1,"F#4"),  (1,0,2,"A4"),(1,2,1,"B4"),(1,3,3,"D5"),  (2,0,2,"E5"),(2,2,1,"D5"),(2,3,2,"B4"),(2,5,1,"A4"),  (3,0,2,"F#4"),(3,2,1,"A4"),(3,3,3,"E4"),
        (4,0,2,"D5"),(4,2,1,"B4"),(4,3,2,"A4"),(4,5,1,"F#4"),  (5,0,2,"A4"),(5,2,1,"B4"),(5,3,2,"D5"),(5,5,1,"E5"),  (6,0,1,"F#5"),(6,1,1,"E5"),(6,2,1,"D5"),(6,3,2,"B4"),(6,5,1,"A4"),  (7,0,1,"B4"),(7,1,1,"D5"),(7,2,1,"E5"),(7,3,3,"D5")]
BASS = ["D3","D3","A3","A3","D3","D3","B3","A3"]                                         # what the open string says on the first beat of each bar
E8 = .1435                                                                              # one eighth: a bar = 0.86 s, a dance
LADDER = ["D3","Eb3","F3","F#3","Ab3","A3","Bb3","C4","C#4","D4","Eb4","F4","F#4","Ab4","A4","Bb4"]   # shot 21: one step a tap

# ---------------------------------------------------------------- the instruments
V2, P1 = "vcsl/", "vsco/VSCO 1 Percussion/"
LIB = {  # name: folder, regex (note, layer), layers to pack, semitones the file names are off, seconds kept
 "lute": (V2+"Chordophones/Composite Chordophones/Strumstick/Finger", r"Main_([A-G]#?\d)_(vl\d)", ("vl2","vl3"), 12, 4.5), "gut": ("vsco/Strings/Cello Section/pizzT", r"_([A-G]#?\d)_(v\d)_RR1", ("v1","v2"), 12, 1.6),
 "reb": ("vsco/Strings/Solo Violin/Arco Vib", r"_([A-G]#?[345])_([pf])", ("p","f"), 0, 6), "rebt": ("vsco/Strings/Solo Violin/Trem", r"_([A-G]#?[234])_(v\d)", ("v1","v2"), 12, 5),
 "vlat": ("vsco/Strings/Viola Section/trem", r"_([A-G]#?\d)_(v\d)", ("v1","v2"), 12, 5), "vlas": ("vsco/Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", ("v1",), 12, 5), "vlnt": ("vsco/Strings/Violin Section/Trem", r"_([A-G]#?\d)_(v\d)", ("v2",), 12, 5),
 "vct": ("vsco/Strings/Cello Section/trem", r"_([A-G]#?[123])_(v\d)", ("v1","v2"), 12, 5), "vcs": ("vsco/Strings/Cello Section/susvib", r"_([A-G]#?[123])_(v\d)", ("v1","v3"), 12, 6), "cbs": ("vsco/Strings/Solo Contrabass/SusNV", r"_([A-G]#?[01])_(v\d)", ("v1","v3"), 12, 6), "spc": ("vsco/Strings/Cello Section/spic", r"_([A-G]#?[123])_(v\d)_RR1", ("v2",), 12, 1.2)}
PLUCK = {"lute", "gut", "spc"}
FD = V2 + "Membranophones/Struck Membranophones/Frame Drum/HDrum%s_Sum.wav"
DRUMS = {**{f"kom{i}": (FD % n, 1.4) for i, n in enumerate(["S_Hit_v2_rr1", "S_Hit_v2_rr2", "S_HitMuted_v2_rr1", "S_HitMuted_v2_rr2", "S_HitMuted_v3_rr1", "S_Hit_v3_rr1"])}, "komL": (FD % "L_Hit_v2_rr1", 1.8),
 "bd": (P1+"drums/bass/bdrum_fff_1.wav", 3), "bdm": (P1+"drums/bass/bdrum_mp_1.wav", 1.5), "bdf": (P1+"drums/bass/bdrum_f_1.wav", 1.5), "giant": (P1+"drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_ff_2.wav", 3), "roll": ("vsco/Percussion/Timpani/Rolls/Timpani2_Roll_v5_rr1_Sum.wav", 5),
 "gong": (V2+"Idiophones/Struck Idiophones/Gong 1/gong_p.wav", 7), "gong2": (V2+"Idiophones/Struck Idiophones/Gong 2/hit_light1.mp3", 4), "gongf": (V2+"Idiophones/Struck Idiophones/Gong 1/gong_f.wav", 5), "scrape": (P1+"varMetal/Cymbals/susp/susp_FX_scrape_1.wav", 3)}

def pack(raw):
    os.makedirs(INST, exist_ok=True); idx = {"notes": {}, "drums": {}}
    def conv(src, name, sec, mid=None):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{raw}/{src}", "-af", f"silenceremove=start_periods=1:start_threshold=-52dB,atrim=0:{sec},afade=t=out:st={sec-.3:.2f}:d=0.3", "-ac", "1", "-ar", "44100", "-c:a", "libvorbis", "-q:a", "3", f"{INST}/{name}.ogg"], check=True)
    for k, (d, pat, lay, off, sec) in LIB.items():
        for f in sorted(os.listdir(f"{raw}/{d}")):
            m = re.search(pat, f)
            if m and m[2] in lay and not (k == "lute" and m[1] == "A4"): n = f"{k}_{m[1].replace('#','s')}_{m[2]}"; conv(f"{d}/{f}", n, sec); idx["notes"].setdefault(k, []).append([midi(m[1]) + off, m[2], n])
    for k, (p, sec) in DRUMS.items(): conv(p, k, sec); idx["drums"][k] = k
    json.dump(idx, open(f"{INST}/index.json", "w"), indent=0)

def read(p):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
bp = lambda x, lo, hi, n=2: sosfilt(butter(n, [lo, hi], "band", fs=SR, output="sos"), x)
lp = lambda x, f, n=1: sosfilt(butter(n, f, "low", fs=SR, output="sos"), x)
hp = lambda x, f, n=2: sosfilt(butter(n, f, "high", fs=SR, output="sos"), x)

class Band:
    def __init__(s, dur): s.N = int(round(dur * SR)); s.st = {k: np.zeros((2, s.N + 4 * SR)) for k in ("lute", "reb", "str", "perc", "gong")}; s.ix = json.load(open(f"{INST}/index.json")); s.mem = {}; s.log = []
    def load(s, n, even):
        if n not in s.mem:
            a = read(f"{INST}/{n}.ogg"); e = np.abs(a); a = a[max(0, int(np.argmax(e > .05 * e.max())) - int(.006 * SR)):]
            s.mem[n] = a / (np.sqrt((a[int(.3 * SR):int(1.5 * SR)] ** 2).mean()) + 1e-9) * .08 if even else a / np.abs(a).max() * .6
        return s.mem[n]
    def put(s, bus, y, t, g=1., pan=0.):
        i = int(max(0, t) * SR); B = s.st[bus]; n = min(len(y), B.shape[1] - i); th = (pan + 1) * np.pi / 4
        if n > 0: B[:, i:i + n] += np.stack([y[:n] * np.cos(th), y[:n] * np.sin(th)]) * 1.414 * g
    def tone(s, inst, n, dur, swell=(1, 1), glide=0., loud=False, att=.03, rel=.12):
        """one note: n = name or number (fractions = out of tune), glide = semitones over its length"""
        m = midi(n); lay = LIB[inst][2]; want = lay[-1] if loud else lay[0]; c = [z for z in s.ix["notes"][inst] if z[1] == want] or s.ix["notes"][inst]; k = min(c, key=lambda z: abs(z[0] - m))
        a = s.load(k[2], inst not in PLUCK); N = int(dur * SR); u = np.arange(N) / max(1, N); pos = np.cumsum(2 ** ((m - k[0] + glide * u) / 12)); L = len(a) - 2; lo, hi = int(.5 * SR), L - int(.4 * SR)
        if inst not in PLUCK and N and pos[-1] > hi: o = pos > hi; z = (pos[o] - hi) % (2 * (hi - lo)); pos[o] = np.where(z < hi - lo, hi - z, 2 * lo - hi + z)
        ok = pos < L; i = np.minimum(pos.astype(int), L); y = (a[i] * (1 - (pos - i)) + a[i + 1] * (pos - i)) * ok
        w = np.minimum(1, np.arange(N) / (att * SR)) * np.minimum(1, (N - np.arange(N)) / (rel * SR)); return y * np.sin(w * np.pi / 2) ** 1.5 * np.geomspace(max(swell[0], .02), max(swell[1], .02), max(1, N))
    def lute(s, n, t, g=.6, ring=.5, loud=False, glide=0., pan=-.05, sag=0.):
        """the gambus: ring = seconds until it has faded to a third (a short, woody box); two strings, 6 cents apart; a plucked cello under it is the belly"""
        m = midi(n); d = min(4., ring * 4); u = np.arange(int(d * SR)) / SR; box = np.exp(-np.maximum(0, u - .03) / ring)
        a = s.tone("lute", m + sag, d, loud=loud, att=.001, rel=.1, glide=glide); b = s.tone("lute", m + sag + .06, d, loud=loud, att=.001, rel=.1, glide=glide * .9); k = int(.008 * SR); y = a * box; y[k:] += .55 * (b * box)[:-k]
        q = s.tone("gut", m if m < 63 else m - 12, min(d, 1.4), loud=loud, att=.001, rel=.2) * (.9 if m < 63 else .3); y[:len(q)] += q
        y = y + .5 * bp(y, 260, 700) - .35 * hp(y, 5200, 1); s.put("lute", y, t, g, pan); s.log.append((round(t, 3), "lute", str(n)))
    def reb(s, n, t, dur, g=.4, scrape=.35, pan=.12, **k):
        """the rebab: a violin through a small skin box, with the bow's scratch on it"""
        y = s.tone("reb", n, dur, **k); kk = {**k, "loud": True}; y2 = s.tone("rebt", n, dur, **kk)
        r = np.random.RandomState(int(t * 1000) % 99991).randn(len(y)); e = np.sqrt(lp(y ** 2, 12) .clip(0) + 1e-12); y = y + scrape * y2 + scrape * .9 * bp(r, 1400, 4200) * e
        y = np.tanh(hp(y, 230) * 5) * .12; y = y + 1.1 * bp(y, 850, 1500) + .7 * bp(y, 2100, 3000); s.put("reb", y, t, g, pan); s.log.append((round(t, 3), "rebab", str(n)))
    def bow(s, inst, ns, t, dur, g=.5, wide=.5, **k):
        ns = ns if isinstance(ns, (list, tuple)) else [ns]
        for j, n in enumerate(ns): s.put("str", s.tone(inst, n, dur, **k), t, g, (j - (len(ns) - 1) / 2) * wide)
        s.log.append((round(t, 3), inst, " ".join(map(str, ns))))
    def drum(s, k, t, g=.6, dur=3., rate=1., pan=0., bus="perc", swell=None, fade=.2):
        a = s.load(k, False); N = int(min(dur, (len(a) - 2) / SR / rate) * SR); pos = np.arange(N) * rate; i = pos.astype(int); y = (a[i] * (1 - (pos - i)) + a[i + 1] * (pos - i)) * np.minimum(1, (N - np.arange(N)) / (fade * SR))
        s.put(bus, y if swell is None else y * np.geomspace(*swell, N), t, g, pan); s.log.append((round(t, 3), k, ""))
    def gong(s, n, t, g=.3, dur=3.): s.drum("gong", t, g, dur, 2 ** ((midi(n) - midi("D3")) / 12), .1, "gong", fade=dur * .6)

def motif(b, t, up=0, g=.8, hang=1.2):
    for k, n in enumerate(MOTIF): b.lute(midi(n) + up, t + k * GAP, g * (1, .88, .95, 1)[k], .42 if k < 3 else hang, loud=True)

def merry(b, t, bars, g=.62, e8=E8, warp=None, detune=None, drum=True, bass=True, skip=(), stop=1e9, ring=.3):
    """bars (first, last+1); warp(eighth from the start) -> seconds; detune(t) -> semitones; skip = notes left out, as (bar, eighth)"""
    W = warp or (lambda q: t + q * e8); D = detune or (lambda q: 0.)
    for br, p, d, n in TUNE:
        T = W((br - bars[0]) * 6 + p) if bars[0] <= br < bars[1] else 1e9
        if T < stop - .03 and (br, p) not in skip: b.lute(n, T, g * (1.05 if p in (0, 3) else .8), ring * (1 + .25 * d), sag=D(T))
    for br in range(*bars):
        for p in range(6):
            T = W((br - bars[0]) * 6 + p)
            if T >= stop - .03: break
            if bass and p in (0, 3): b.lute(BASS[br] if p == 0 else "A3", T + .004, g * (.62 if p == 0 else .4), .28, sag=D(T), pan=.15)
            if drum: b.drum(("komL", None, "kom3", "kom0", None, "kom2")[p] or "kom2", T, g * (.62, .1, .3, .5, .1, .34)[p], .5, pan=.25)

# where everything stops dead: [from, to, what is cut: "score" | "all" (all but the voice)], used by the mix as well
def cuts(TM):
    C, S, z = TM["cues"], {s["shot"]: s["t0"] for s in TM["shots"]}, lambda k: TM["lines"][k]["voEnd"]
    return [("hush 4", C["hush"], S["5"]), ("coin 14", C["coin5"] + .13, S["15"]), ("quiet 17", C["quiet"], S["19"]), ("tear 22", C["tear"], S["23"] + .1), ("lastBubble", C["lastBubble"], S["26"]), ("black", C["black"], TM["end"])]

def render(TM):
    C, L, S = TM["cues"], TM["lines"], {s["shot"]: s["t0"] for s in TM["shots"]}; w = lambda k, i: L[k]["words"][i][1]; z = lambda k: L[k]["voEnd"]; b = Band(TM["end"])
    # 1-3: one string; the scraped rebab, tight; it holds its breath for the coin
    motif(b, .16)
    b.reb("D4", S["2"] + .02, C["coin1"] - S["2"] - .30, .34, glide=.7, swell=(.35, 1.1), att=.25, rel=.03); b.bow("vct", "D2", S["2"], C["coin1"] - S["2"] - .3, .34, swell=(.3, .9), att=.4, rel=.05)
    b.gong("A3", C["coin1"] + .03, .30, 2.2)
    n0, n1 = C["toks3"][1], C["hush"]
    b.reb("Eb4", n0 + .03, n1 - n0 + .1, .44, glide=1.3, swell=(.35, 1.5), att=.12, rel=.01); b.reb("D4", C["look3"], n1 - C["look3"] + .1, .40, glide=2.2, swell=(.4, 1.6), att=.05, rel=.01, pan=-.3); b.bow("vlat", ["D3", "Eb3"], z("L03") - .1, n1 - z("L03") + .2, .5, swell=(.2, 1.7), loud=True, att=.2, rel=.01); b.bow("vct", ["D2", "Ab2"], n0, n1 - n0 + .1, .36, swell=(.3, 1.4), att=.2, rel=.01)
    for t in (n0 + .02, C["look3"]): b.drum("kom4", t, .5, .5); b.bow("spc", ["D2", "Eb2"], t, .3, .6, loud=True, att=.002)
    # 5: two slow low notes
    m5 = (S["5"] + S["6"]) / 2; b.bow("vcs", ["D2", "A2"], S["5"] + .02, m5 - S["5"] + .1, .62, swell=(.8, 1), att=.12, rel=.2); b.bow("cbs", "D1", S["5"] + .02, m5 - S["5"] + .1, .6, att=.12, rel=.2)
    b.bow("vcs", ["C#2", "G2"], m5, S["6"] - m5 + .25, .66, swell=(1, .7), att=.1, rel=.25); b.bow("cbs", "C#1", m5, S["6"] - m5 + .25, .62, att=.1, rel=.25)
    # 6: the tension climbs with every joint
    from_, to = C["string"], S["7a"]; J = joints6(TM); t, k = from_, 0
    while t < to - .05: u = (t - from_) / (to - from_); b.lute(50 + 7 * u ** 2.2, t, .42 + .42 * u, .16, loud=u > .5); t += max(.085, .56 * (1 - u) ** 1.15); k += 1
    b.bow("vct", ["C2", "Db2"], C["out0"], to - C["out0"], .55, swell=(.1, 1.7), glide=1.5, loud=True, att=.2, rel=.008); b.bow("vlat", ["G#3", "A3"], z("L06"), to - z("L06"), .5, swell=(.08, 1.6), glide=3, loud=True, att=.1, rel=.008); b.reb("Eb4", z("L06") + .1, to - z("L06") - .1, .3, glide=5, swell=(.15, 1.4), att=.1, rel=.008)
    for n, (q, v) in enumerate(J): b.bow("spc", [36 + n % 5, 37 + n % 5], q, .3, .35 + .45 * v, loud=True, att=.002)
    b.drum("roll", z("L06") + .2, .6, to - z("L06") - .2, swell=(.05, 1.2), fade=.01)
    # 7: the first warm chord, and the merry tune begins
    c = S["7a"] + .02
    for j, n in enumerate(["D3", "A3", "D4", "F#4", "A4"]): b.lute(n, c + .028 * j, .6, .9, pan=-.2 + .1 * j)
    b.bow("vcs", ["D2", "A2", "F#3"], c, S["8"] - c + .1, .34, swell=(1, .8), att=.05, rel=.25); b.bow("vlas", ["D4", "A3"], c, S["8"] - c + .1, .24, att=.08, rel=.25)
    merry(b, S["8"] - 2.5 * 6 * E8, (0, 3), .6, stop=S["8"] - .02)
    # 8, 9: the motif, a half tone higher each time; every coin has a shade of bronze under it
    motif(b, S["8"] + .06, 1, .74); b.bow("vct", ["Eb2", "Bb2"], S["8"] + .1, S["9"] - S["8"], .30, swell=(.25, 1.), att=.6, rel=.1); b.reb("Eb4", C["f2"], S["9"] - C["f2"], .26, glide=-.6, swell=(1, .4), att=.03, rel=.1)
    motif(b, S["9"] + .05, 2, .8); b.bow("vct", ["E2", "B2"], S["9"] + .1, C["coins9"][0] - S["9"] - .2, .32, swell=(.3, 1.1), att=.5, rel=.05)
    for n, q in zip(["B3", "Bb3", "Ab3"], C["coins9"]): b.gong(n, q + .02, .30, 1.6)
    # 10, 11: the tune, whole and happy; she wants to stop: one string of it goes on, goes out of tune, slows on the pull, dies on four
    T0, off = S["10"] + .02, S["11"]
    def slow():  # seconds of every eighth: even until IT moves, then slower and slower
        q, out = T0, []
        while len(out) < 60: out.append(q); u = np.clip((q - C["it"]) / (C["four"] - C["it"]), 0, 1); q += E8 * (1 + .25 * (q > off) + .35 * min(1, u * 2) + 1.3 * np.clip((q - C["pull"]) / .8, 0, 1))
        return out
    W = slow(); bad = lambda t: 0. if t < off else -(.12 + .10 * np.sin(t * 9)) * np.clip((t - off) / 1.2, 0, 1) - 1.7 * np.clip((t - C["it"]) / (C["four"] - C["it"]), 0, 1) ** 1.6
    nb = sum(1 for q in W if q < off) // 6 + 1
    merry(b, T0, (0, 8), .62, warp=lambda q: W[int(q)], detune=bad, stop=C["four"] + .02, drum=False, bass=False)
    for q in range(0, 48):
        T, p, br = W[q], q % 6, q // 6
        if T < off - .03:
            if p in (0, 3): b.lute(BASS[br] if p == 0 else "A3", T + .004, .62 * (.62 if p == 0 else .4), .28, pan=.15)
            b.drum(("komL", "kom2", "kom3", "kom0", "kom2", "kom2")[p], T, .62 * (.62, .1, .3, .5, .1, .34)[p], .5, pan=.25)
    b.bow("vcs", ["D3", "A2"], T0, off - T0, .2, att=.1, rel=.2); b.bow("vct", ["D2", "Eb2"], C["it"], C["four"] - C["it"] + .1, .46, swell=(.08, 1.2), att=.3, rel=.04); b.bow("cbs", "Ab1", C["pull"], S["12"] - C["pull"], .5, swell=(.6, .5), att=.1, rel=.3, glide=-.8)
    # 12: only the wind (sfx); from crackEyes one high bowed note
    b.reb("A5", C["crackEyes"], S["13"] - C["crackEyes"] + .3, .20, scrape=.2, swell=(.15, 1.), glide=.25, att=.15, rel=.25)
    # 13: low strings grow with the shadow: a swell cut dead
    a, e, v = S["13"], S["14"], z("L12") - .05
    b.bow("cbs", ["D1", "Ab1"], a, e - a, .9, swell=(.12, 1.7), loud=True, att=.2, rel=.006); b.bow("vct", ["D2", "Eb2", "A2"], a, e - a, .7, swell=(.08, 1.9), glide=1, loud=True, att=.2, rel=.006); b.bow("vlat", ["Ab3", "A3"], a + 1, e - a - 1, .6, swell=(.05, 1.8), glide=2.5, loud=True, att=.2, rel=.006); b.bow("vlnt", ["D5", "Eb5", "A5"], v - .3, e - v + .3, .5, swell=(.05, 1.8), glide=4, loud=True, att=.1, rel=.006)
    b.drum("roll", a + .3, .9, e - a - .3, swell=(.03, 1.5), fade=.006); b.drum("bd", v + .05, .5, .6)
    # 14: nothing. 15: THE HIT on the sun, then it is folded, fast
    h = C["sunHit"]; hit(b, h, 1.)
    f0, f1 = C["foldIn"]
    for n, q in enumerate(joints15(TM)): b.bow("spc", [57 - 2 * n, 56 - 2 * n], q, .3, .8, loud=True, att=.002); b.drum("kom4", q, .5, .3, pan=.2)
    b.bow("vct", ["C2", "Db2", "G2"], f0, f1 - f0 + .1, .6, swell=(1.2, .8), glide=-7, loud=True, att=.03, rel=.05); b.drum("giant", C["lidOn"], .8, 1.4); b.bow("cbs", ["D1", "Eb1"], C["lidOn"], S["16"] - C["lidOn"] + .1, .7, swell=(1.2, .15), loud=True, att=.01)
    # 16: the string is wound tighter with every turn; the stone is a full stop
    w0, w1 = C["wind"]; t = w0
    while t < C["stoneOn"] - .06: u = (t - w0) / (C["stoneOn"] - w0); b.lute(50 + 12 * u ** 1.3, t, .34 + .4 * u, .14, loud=u > .5, glide=.5); t += max(.09, .3 * (1 - u) ** .8)
    b.reb("D4", w0 + .1, C["stoneOn"] - w0 - .1, .28, glide=9, swell=(.1, 1.4), att=.3, rel=.006); b.drum("giant", C["stoneOn"], .75, .5, fade=.3); b.drum("bdf", C["stoneOn"], .6, .5)
    # 17: it shakes, and then there is nothing
    a, e = C["shake"]; q = C["quiet"]; b.bow("vct", ["D2", "Eb2"], a, q - a + .05, .75, swell=(.12, 1.8), glide=1, loud=True, att=.05, rel=.005); b.bow("vlnt", ["A4", "Bb4"], a + .45, q - a - .4, .4, swell=(.06, 1.5), glide=3, loud=True, att=.05, rel=.005); b.drum("roll", a + .3, .9, q - a - .3, swell=(.05, 1.5), fade=.005)
    # 19: a lullaby made of the four notes, tender and wrong
    t, u, g = S["19"] + .08, .29, .30
    for n, d in [("D4", 2), ("Eb4", 1), ("D4", 2), ("A4", 1.5)]: b.reb(n, t, d * u + .07, g, scrape=.18, swell=(.8, 1), att=.06, rel=.09); t += d * u
    t2 = max(t, C["headTurn"] - .22); b.reb("Ab4", t2, C["step19"] - t2, g, scrape=.22, swell=(1, .35), glide=-.35, att=.08, rel=.2)
    for n, d in [("Ab4", 1), ("Eb4", 1), ("D4", 9)]: b.reb(n, t2 := (C["step19"] if n == "Ab4" else t2 + .27), min(d * .27 + .05, S["20"] - t2), g * .9, scrape=.2, att=.05, rel=.12)
    b.bow("cbs", "D1", C["headTurn"], S["20"] - C["headTurn"], .75, swell=(1.2, .3), loud=True, att=.01, rel=.4); b.bow("vcs", ["D2", "Eb2"], C["headTurn"], S["20"] - C["headTurn"], .4, swell=(.9, .4), att=.02, rel=.4); b.drum("bdm", C["headTurn"], .6, 1.2)
    # 21-22: the taps are the drum; under them the strings climb note by note, until the tear
    T, end = C["taps"], C["tear"]; b.bow("vct", "D2", C["lift21"][0], T[0] - C["lift21"][0] + .1, .34, swell=(.05, .9), att=.5, rel=.1)
    for k, t in enumerate(T):
        last = k >= len(T) - 4; d = (end - t) if last else min(end - t, .5 + .06 * k); u = k / (len(T) - 1)
        b.bow("vct" if k < 6 else "vlat", LADDER[k], t, d, .42 + .3 * u, swell=(1.2, 1.9 if last else .5), loud=k > 6, glide=1.5 if last else 0, att=.012, rel=.005 if last else .12, wide=0); b.bow("vlnt" if k > 6 else "vlat", midi(LADDER[k]) + 12, t, d, .2 + .28 * u, swell=(1, 1.9 if last else .4), loud=k > 6, glide=1.5 if last else 0, att=.02, rel=.005 if last else .12)
    b.bow("cbs", ["D1", "Eb1"], C["jaw22"], end - C["jaw22"] + .05, .9, swell=(.3, 1.8), loud=True, att=.1, rel=.005); b.drum("roll", C["jaw22"], 1., end - C["jaw22"], swell=(.05, 1.6), fade=.005)
    # 23: it wants to play: one careful note a push
    p0, p1 = C["push23"]
    for n, t in [("D4", p0 + .02), ("Eb4", (p0 + p1) / 2 + .1), ("A4", p1 + .06)]: b.lute(n, t, .5, .6)
    b.bow("vcs", "D2", C["snap23"], p0 - C["snap23"], .3, swell=(1, .15), att=.02, rel=.4); b.drum("bdm", C["snap23"], .5, 1.)
    # 24: heart drum and racing kompang; all of it drops out for the last marble
    a, e, k = S["24a"], C["lastRoll"][0], 0
    for t in np.arange(a + .03, e - .1, .48): b.drum("bdf", t, .85, .6); b.drum("bdm", t + .17, .7, .5)
    for t in np.arange(a + .03, e - .05, .12): b.drum(("kom5", "kom2", "kom3", "kom1", "kom2", "kom4", "kom3", "kom2")[k % 8], t, (.62, .3, .36, .5, .3, .52, .32, .34)[k % 8] * (.85 + .25 * (t - a) / (e - a)), .35, 1 + .03 * (k % 3), .3); k += 1
    for k, t in enumerate(np.arange(a + .03, e - .1, .24)): b.bow("spc", midi(["D2", "D2", "Eb2", "D2", "Ab2", "D2", "Eb2", "E2", "F2"][k % 9]), t, .25, .6, loud=True, att=.002)
    h = C["sun24"]; hit(b, h, .85)
    for n, q in enumerate(joints24(TM)): b.bow("spc", [55 - 2 * n, 54 - 2 * n], q, .3, .6, loud=True, att=.002)
    b.bow("vcs", ["D2", "A2"], C["fold24"][1], S["25a"] - C["fold24"][1] + .2, .4, swell=(.3, 1), att=.3, rel=.2)
    # 25: warm strings and four bars of the tune; one blub
    a, e = S["25a"], C["lastBubble"]; b.bow("vcs", ["D2", "A2", "F#3"], a + .02, e - a, .42, swell=(.7, 1.1), att=.12, rel=.02); b.bow("vlas", ["D4", "A3", "F#4"], a + .02, e - a, .36, swell=(.6, 1.2), att=.2, rel=.02); b.bow("cbs", "D1", C["splash"], e - C["splash"], .4, att=.05, rel=.02); merry(b, e - 24 * E8 + .02, (4, 8), .66, stop=e + .2)
    # 26-27: one note at a time in the rain
    for n, t, g in [("D4", S["26"] + .15, .5), ("A3", z("L21") + .12, .46), ("Bb3", S["27"] - .12, .46), ("A3", C["scrape"][1] + .02, .42), ("D3", z("L22") + .02, .5)]: b.lute(n, t, g, .85)
    # 28: no music. 29: the highest note there is, barely there
    b.reb("D6", C["red29"], S["30"] - C["red29"] - .05, .13, scrape=.12, swell=(.1, 1.), glide=.3, att=.5, rel=.03)
    # 30: the motif from the start: a note each time the foot comes out
    for n, t in [("D3", C["out30"][0] + .02), ("Eb3", C["out30b"][0] - .03)]: b.lute(n, t, .8, 1.1, loud=True)
    # 31, 32: only the clinks. 33: the tune, slow, alone; the last note, home, is not played: it would have come as they look away
    e8 = (C["away33"] - S["33"] - .05) / 9; merry(b, S["33"] + .05, (6, 8), .56, e8=e8, drum=False, bass=False, skip={(7, 3)}, ring=.5)
    # 34: the same four notes; the picture opens; both feet
    motif(b, S["34"] + .16); a, e = C["pull34"]
    b.bow("vct", ["D2", "Eb2", "Ab2"], a, e - a + .05, .7, swell=(.05, 1.8), glide=1, loud=True, att=.2, rel=.03); b.bow("cbs", ["D1", "A1"], a, e - a + .1, .8, swell=(.1, 1.6), loud=True, att=.2, rel=.05); b.bow("vlat", ["Ab3", "A3"], a + .4, e - a - .35, .55, swell=(.04, 1.7), glide=2, loud=True, att=.2, rel=.03); b.bow("vlnt", ["Eb5", "A5"], a + .8, e - a - .75, .42, swell=(.05, 1.6), glide=3, loud=True, att=.1, rel=.03); b.drum("roll", a + .3, .8, e - a - .3, swell=(.04, 1.4), fade=.03)
    b.drum("bd", e, .75, 2.); b.drum("gongf", e, .35, C["black"] - e, .9); b.reb("Ab4", C["jaw34"] - .05, C["black"] - C["jaw34"] + .05, .2, glide=.6, swell=(.1, 1.3), att=.2, rel=.004); b.bow("vct", ["D2", "Eb2"], C["jaw34"], C["black"] - C["jaw34"], .45, swell=(.1, 1.3), att=.2, rel=.004)
    # a small wooden room: close, dry
    r = np.random.RandomState(7); n = int(.55 * SR); ir = r.randn(2, n) * np.exp(-np.arange(n) / SR * 11); ir = np.stack([bp(q, 240, 5200) for q in ir]); ir /= np.sqrt((ir ** 2).sum(1))[:, None]; WET = dict(lute=.10, reb=.13, str=.22, perc=.12, gong=.25)
    out = {k: hp(x + WET[k] * np.stack([fftconvolve(x[c], ir[c])[:x.shape[1]] for c in (0, 1)]), 32)[:, :b.N] for k, x in b.st.items()}; render.log = sorted(b.log); return out

def hit(b, h, g=1.):
    b.bow("vlnt", ["D5", "Eb5", "Ab5", "A5"], h, 1.1, .55 * g, swell=(1.5, .06), loud=True, att=.003, rel=.2); b.bow("vlat", ["Ab3", "A3", "D4"], h, 1., .5 * g, swell=(1.4, .06), loud=True, att=.003, rel=.2); b.bow("vct", ["C2", "Db2", "G2"], h, 1.2, .9 * g, swell=(1.6, .1), loud=True, att=.003, rel=.2)
    b.drum("bd", h, 1.1 * g, 2.2); b.drum("giant", h, 1. * g, 2.); b.drum("scrape", h, .4 * g, .9); b.drum("gongf", h, .4 * g, 2., .8)
# the joints as the picture has them: clicks("foldOut") / clicks("foldIn") of toyol-moves.mjs
OUT6 = [(.03,.3),(.11,.35),(.17,.4),(.24,1.),(.33,.45),(.41,.85),(.45,.4),(.53,.6),(.6,1.),(.7,.6),(.77,.85),(.86,.6),(.94,.7)]; IN = [.04,.14,.2,.28,.36,.44,.52,.6,.7,.82,.93]
joints6 = lambda TM: [(TM["cues"]["out0"] + 2.8 * u, v) for u, v in OUT6 if TM["cues"]["out0"] + 2.8 * u < next(s["t0"] for s in TM["shots"] if s["shot"] == "7a")]
joints15 = lambda TM: [TM["cues"]["foldIn"][0] + (TM["cues"]["foldIn"][1] - TM["cues"]["foldIn"][0]) * u for u in IN]
joints24 = lambda TM: [TM["cues"]["fold24"][0] + (TM["cues"]["fold24"][1] - TM["cues"]["fold24"][0]) * u for u in IN]
if __name__ == "__main__" and sys.argv[1:2] == ["--pack"]: pack(sys.argv[2]); print(len(os.listdir(INST)), "files")
