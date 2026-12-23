#!/usr/bin/env python3
# Hoichi without ears: the score + the sound effects, placed by cue name / line word / shot (timing.json) -> OUTDIR/music.wav, OUTDIR/sfx.wav (stereo),
# OUTDIR/vowet.wav (the water and the room on the samurai's words), sfx_cues.json, music_cues.json.      python3 score.py REPO TIMING.json OUTDIR VODIR
#   python3 score.py --pack VSCO_DIR VCSL_DIR FILE.npz     builds the instrument pack once from github.com/sgossner/VSCO-2-CE and /VCSL (both CC0)
# THE RULE: until the string snaps we hear what everybody hears; after it only what Hoichi hears: nothing, and then only the dead.
# HIS LUTE (biwa) = a recorded shamisen an octave down (ai/tm-shamisen) + a recorded three-string strumstick (VCSL, exact notes) + the wide wooden plectrum (ai/hs-biwa-scrape,
# real/thump-wood) + the buzz of the string on the wood (the note's own upper partials, late and slow, as on the biwa's bridge). Low strings, high string = VSCO 2 recordings,
# taiko = ai/jg-taiko, re-temple-drum + VSCO giant drum; silk shimmer = VCSL dan tranh; sho = reeds of TimGM6mb.sf2 (pip pretty_midi). No oscillator anywhere. Seeded, no clock.
# THE TUNE, beat 0.62 s, typed once (sounds an octave down on the lute). DARK as typed; WARM = E and B natural.
import sys, os, json, glob, struct, subprocess
import numpy as np
SR = 44100
def nn(s): return {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}[s[0]] + {"#": 1, "b": -1}.get(s[1], 0) + 12 * (int(s[-1]) + 1)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
dbl = lambda d: 10 ** (d / 20)
_dec = {}
def dec(p):
    if p not in _dec: _dec[p] = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).copy()
    return _dec[p]
def f0(x, lo=30, hi=1500, a=.08, b=.7):   # autocorrelation, first strong peak
    e = np.abs(x); on = int(np.argmax(e > .2 * e.max())); s = x[on + int(a * SR):on + int(b * SR)]; s = s - s.mean(); w = len(s); ac = np.fft.irfft(np.abs(np.fft.rfft(s, 1 << 17)) ** 2)[:SR // lo]
    ac = ac / (ac[0] + 1e-12) * w / np.maximum(w - np.arange(len(ac)), w * .3); r = ac[SR // hi:]; m = r.max()
    i = next(i for i in range(1, len(r) - 1) if r[i] > r[i - 1] and r[i] >= r[i + 1] and r[i] > .9 * m) + SR // hi; y0, y1, y2 = ac[i - 1:i + 2]
    return SR / (i + .5 * (y0 - y2) / (y0 - 2 * y1 + y2 + 1e-12))
if sys.argv[1] == "--pack":
    V, W, out = sys.argv[2:5]; P = {}
    def take(k, pat, sec, skip=0.0, name=None):
        for p in sorted(glob.glob(pat)):
            x = dec(p); e = np.abs(x); on = max(0, int(np.argmax(e > .06 * e.max())) - 88); x = x[on:on + int(sec * SR)].copy(); x[-2000:] *= np.linspace(1, 0, min(2000, len(x)))[-len(x):]; x = x / np.abs(x).max()
            P[f"{k}|{os.path.basename(p)[:-4]}"] = (x * 32000).astype(np.int16)
    S = f"{V}/Strings"
    take("strum", f"{W}/Chordophones/Composite Chordophones/Strumstick/Finger/*_vl[13]_*.wav", 4.5); take("tranh", f"{W}/Chordophones/Zithers/Dan Tranh/Normal/*_[mf]f_1.wav", 3.0)
    for k, d in (("vc", "Cello Section/susvib/*_v[13]_1"), ("vct", "Cello Section/trem/*_v2_*"), ("vcp", "Cello Section/pizzT/*"), ("cb", "Solo Contrabass/SusVib/*_v[13]_*"), ("cbp", "Solo Contrabass/Pizz/*_v3_rr1"), ("va", "Viola Section/susvib/*_v1_1"), ("vn", "Solo Violin/Arco Vib/*_[pf]"), ("vlt", "Violin Section/Trem/*_v[12]*")): take(k, f"{S}/{d}.wav", 5.0 if k not in ("vcp", "cbp") else 2.0)
    take("gd", f"{V}/VSCO 1 Percussion/drums/other/ethnic/giant/mallet/*.wav", 3.0); take("gs", f"{V}/VSCO 1 Percussion/drums/other/ethnic/giant/sticks/*_f*.wav", 2.0); take("fd", f"{W}/Membranophones/Struck Membranophones/Frame Drum/HDrumL_Hit*_v2*.wav", 1.5)
    np.savez_compressed(out, **P); print(len(P), "samples", os.path.getsize(out) // 1024, "KB"); sys.exit()

REPO, TJF, OUT, VO = (sys.argv[1:] + ["out/legend-hoichi/vo"])[:4]; os.makedirs(OUT, exist_ok=True)
TJ = json.load(open(TJF)); CUE = TJ["cues"]; LN = TJ["lines"]; SH = {s["shot"]: s for s in TJ["shots"]}; END = TJ["end"]; NS = int(round(END * SR)); NB = NS + 6 * SR
def c(k, e=0, s=0.0): v = CUE[k]; return (v[e] if isinstance(v, list) else v) + s          # a cue (e = 1: its end)
S = lambda n, s=0.0: SH[n]["t0"] + s
E = lambda n, s=0.0: SH[n]["t1"] + s
F = lambda n, k, s=0.0: next(f[1] for f in SH[n]["framings"] if f[0] == k) + s
W = lambda i, k, s=0.0: LN[i]["words"][k][1] + s
VE = lambda i, s=0.0: LN[i]["voEnd"] + s
SNAP, BACK = c("snap"), c("musicBack"); QUIET = SNAP + .20                                   # from QUIET to BACK only the storyteller
_s = [20261223]
def rnd(): _s[0] = (_s[0] * 1103515245 + 12345) & 0x7FFFFFFF; return _s[0] / 2147483648.0    # seeded, in call order
jit = lambda a: (rnd() - .5) * 2 * a
PK = next(p for p in (os.environ.get("HOICHI_INST", ""), os.path.dirname(OUT.rstrip("/")) + "/hoichi-inst.npz", "/mnt/project-files/videos/folklore-legend/hoichi/sound/hoichi-inst.npz") if p and os.path.exists(p)); PACK = np.load(PK)
import re
OFF = {"vn": 0}; BANK = {}                                                                    # the file names are an octave low, but for the solo violin
for k in PACK.files:
    g, b = k.split("|"); m = re.search(r"(?:^|_)([A-Ga-g]#?)(\d)(?:_|$)", b)
    BANK.setdefault(g, []).append((nn(m[1].upper() + m[2]) + OFF.get(g, 12) if m and g not in ("gd", "gs", "fd") else 0, b, k))
_smp = {}
def smp(k, note):   # -> samples, exact midi pitch (measured), level even
    if k not in _smp:
        x = PACK[k].astype(np.float32) / 32768; d = 0.0
        if note:
            try: d = 69 + 12 * np.log2(f0(x) / 440) - note; d -= 12 * round(d / 12)
            except StopIteration: d = 0.0
        a, b = (.4, 2.0) if k[:2] in ("vc", "cb", "va", "vn", "vl") and k[:3] not in ("vcp", "cbp") else (0, .3); s = x[int(a * SR):int(b * SR)]
        _smp[k] = (x / (np.sqrt((s ** 2).mean()) + 1e-9) * .1, note + (d if abs(d) < .9 else 0))
    return _smp[k]
def filt(x, lo=None, hi=None, o=4):
    n = len(x); X = np.fft.rfft(x, n + 2048); f = np.maximum(np.fft.rfftfreq(n + 2048, 1 / SR), 1e-3); m = np.ones(len(f))
    if lo: m = m / np.sqrt(1 + (lo / f) ** (2 * o))
    if hi: m = m / np.sqrt(1 + (f / hi) ** (2 * o))
    return np.fft.irfft(X * m, n + 2048)[:n].astype(np.float32)
def read(x, st):    # read x at speed st (array)
    p = np.cumsum(st) - st[0]; p = p[p < len(x) - 2]; i = p.astype(np.int64); fr = (p - i).astype(np.float32); y = np.zeros(len(st), np.float32); y[:len(p)] = x[i] * (1 - fr) + x[i + 1] * fr; return y
# ---------------------------------------------------------------- buses
BUS = {b: np.zeros((2, NB), np.float32) for b in ("near", "orch", "far", "hall", "sfx", "sroom")}
MC, SC = [], []
def put(bus, x, t, g=1.0, pan=0.0):
    i = int(round(t * SR)); j = 0
    if i < 0: j = -i; i = 0
    n = min(len(x) - j, NB - i)
    if n <= 0: return
    a = (pan + 1) * np.pi / 4; BUS[bus][0, i:i + n] += x[j:j + n] * g * np.cos(a) * 1.414 * .85; BUS[bus][1, i:i + n] += x[j:j + n] * g * np.sin(a) * 1.414 * .85
def room(x2, sec, lo=150, hi=5000, pre=.008, seed=1):   # stereo room of decaying noise (a space, not a sound)
    n = int(sec * SR); out = np.zeros_like(x2); L = 1 << int(np.ceil(np.log2(x2.shape[1] + n)))
    for ch in (0, 1):
        ir = np.random.default_rng(seed * 10 + ch).standard_normal(n) * np.exp(-np.arange(n) / (n / 5.5)); ir = np.concatenate([np.zeros(int(pre * SR)), filt(ir.astype(np.float32), lo, hi, 2)])[:n]; ir /= np.sqrt((ir ** 2).sum())
        out[ch] = np.fft.irfft(np.fft.rfft(x2[ch], L) * np.fft.rfft(ir, L), L)[:x2.shape[1]]
    return out
# ---------------------------------------------------------------- his lute
AI, REAL = f"{REPO}/assets/sfx/ai", f"{REPO}/assets/sfx/real"
SHAM = [(dec(f"{AI}/tm-shamisen/tm-shamisen-{i:02d}.wav"), f) for i, f in ((1, 280.0), (2, 279.7), (3, 659.0), (4, 658.4))]
SHAM = [(x[max(0, int(np.argmax(np.abs(x) > .1)) - 60):], 69 + 12 * np.log2(f / 440)) for x, f in SHAM]
_ck = filt(dec(f"{AI}/hs-biwa-scrape/hs-biwa-scrape-01.wav")[int(.004 * SR):int(.09 * SR)], 900, 7000) * np.linspace(1, 0, int(.09 * SR) - int(.004 * SR)) ** 2; _ck = _ck / np.sqrt((_ck[:1500] ** 2).mean()) * .1
_wd = [dec(f"{REAL}/thump-wood/thump-wood-0{i}.ogg")[:int(.12 * SR)] for i in (1, 2)]; _wd = [filt(w * np.linspace(1, 0, len(w)) ** 1.5, 120, 1800) for w in _wd]; _wd = [w / np.sqrt((w[:2500] ** 2).mean()) * .1 for w in _wd]
_lc = {}; _alt = [0]
def lute(m, t, v=.8, ring=2.0, bus="near", pan=-.08, bend=None, g=1.0, click=1.0, buzz=1.0, mute=0.0):
    """one stroke. m = midi or name, v = how hard 0..1, bend = ([s], [cents]), mute = seconds after which a hand stops it"""
    m = nn(m) if isinstance(m, str) else m; _alt[0] ^= 1; k = (m, round(v, 1), round(ring, 1), _alt[0], str(bend))
    if k not in _lc:
        n = int(ring * SR); tt = np.arange(n) / SR; b = np.interp(tt, *bend) / 100 if bend else 14 / 100 * np.exp(-tt / .06) * v
        x, r = SHAM[_alt[0] + (2 if m > 66 else 0)]; a = read(x, 2 ** ((m - r + b) / 12)); z = min((q for q in BANK["strum"] if ("vl3" if v > .55 else "vl1") in q[1]), key=lambda q: abs(q[0] - m)); s, r = smp(z[2], z[0]); d = read(s, 2 ** ((m - r + b) / 12))
        a = a / (np.sqrt((a[:int(.3 * SR)] ** 2).mean()) + 1e-9) * .1; d = d / (np.sqrt((d[:int(.3 * SR)] ** 2).mean()) + 1e-9) * .1
        y = .62 * a + .55 * d; y = filt(y, 70, 2600 + 6500 * v, 2); env = np.sqrt(np.convolve(y ** 2, np.ones(882) / 882, "same")) + 1e-5
        bz = filt(np.tanh(3.5 * y / env) * env, 1500, 6000, 3) * (1 - np.exp(-tt / .045)) * np.exp(-tt / .55); y = y + bz * (.35 + .75 * v) * buzz
        y[:len(_ck)] += _ck[:n] * (.15 + .5 * v ** 2) * click; w = _wd[_alt[0]]; y[:len(w)] += w[:n] * (.12 + .4 * v) * click
        y *= np.minimum(1, (n - np.arange(n)) / (.3 * n)); _lc[k] = y.astype(np.float32)
    y = _lc[k]
    if mute: y = y[:int((mute + .05) * SR)].copy(); y[int(mute * SR):] *= np.linspace(1, 0, len(y) - int(mute * SR)) ** 2
    put(bus, y, t, g * (.35 + .65 * v), pan); MC.append((round(t, 3), "lute", m, round(v, 2)))
def rake(t, notes, v=.7, step=.024, **k):   # the wide plectrum over the open strings, into the beat
    for i, n in enumerate(notes): lute(n, t - (len(notes) - i) * step, v * (.7 + .3 * i / len(notes)), **k)
def faster(m, t, d, v=.7, n=7, q=.80, **k): # one struck note repeated faster and faster over d seconds (the biwa way)
    w = [q ** i for i in range(n)]; s = 0.0
    for i in range(n): lute(m, t + s, v * (1 - .5 * i / n) if i else v, **k); s += w[i] / sum(w) * d
# ---------------------------------------------------------------- the tune
TUNE = [("D5", 1.5), ("Eb5", .5), ("D5", 1), ("A4", 1), ("Bb4", 1), ("A4", .5), ("G4", .5), ("A4", 2), ("D4", 1), ("Eb4", .5), ("G4", .5), ("A4", 1), ("Bb4", .5), ("A4", .5), ("G4", .5), ("Eb4", .5), ("D4", 3)]
BEAT = .62
def tune(t0, beat=BEAT, warm=False, a=0.0, b=16.0, octv=-1, until=1e9):   # -> [(t, midi, seconds, tune beat)] of tune beats a..b, beat a at t0
    p, o = 0.0, []
    for s, l in TUNE:
        if p >= a - 1e-6 and p < b - 1e-6:
            m = nn(s) + 12 * octv + (1 if warm and s[1] == "b" else 0); t = t0 + (p - a) * beat
            if t < until: o.append((t, m, l * beat, p))
        p += l
    return o
# ---------------------------------------------------------------- bowed strings, plucks, drums, sho
def bow(inst, note, a, b, g=.5, sw=(.4, 1.0), att=.3, rel=.35, pan=0.0, loud=False, gl=None, bus="orch", lp=None):
    m = nn(note) if isinstance(note, str) else note; q = [z for z in BANK[inst] if (("_v3" in z[1] or z[1].endswith("_f")) if loud else ("_v1" in z[1] or z[1].endswith("_p")))] or BANK[inst]; z = min(q, key=lambda q: abs(q[0] - m)); x, r = smp(z[2], z[0])
    n = int((b - a + rel) * SR); tt = np.arange(n) / SR; st = 2 ** ((m - r + (np.interp(tt, *gl) if gl else 0)) / 12) * np.ones(n); p = np.cumsum(st); lo, hi = int(.7 * SR), min(len(x), int(4.4 * SR)) - 4000; hi = max(hi, lo + 4000); ov = p > hi; w = (p[ov] - hi) % (2 * (hi - lo)); p[ov] = np.where(w < hi - lo, hi - w, 2 * lo - hi + w)
    p = np.clip(p, 0, len(x) - 2); i = p.astype(np.int64); f = (p - i).astype(np.float32); y = x[i] * (1 - f) + x[i + 1] * f
    y = y * np.minimum(1, tt / att) ** 1.3 * np.interp(tt, np.linspace(0, b - a, len(sw)), sw) * np.clip((b - a + rel - tt) / rel, 0, 1) ** 1.5
    if lp: y = filt(y, None, lp, 2)
    put(bus, y.astype(np.float32), a, g, pan); MC.append((round(a, 2), inst, m, round(b, 2)))
def pluck(inst, note, t, g=.5, ring=.8, pan=0.0, bus="orch"):
    m = nn(note) if isinstance(note, str) else note; q = [z for z in BANK[inst] if ("_v1_" not in z[1] and "mf" not in z[1]) and (inst != "vcp" or "E3" not in z[1])]; z = min(q, key=lambda q: abs(q[0] - m)); x, r = smp(z[2], z[0])
    n = int(ring * SR); y = read(x, 2 ** ((m - r) / 12) * np.ones(n)) * np.linspace(1, 0, n) ** .7; put(bus, y, t, g, pan); MC.append((round(t, 3), inst, m, round(g, 2)))
_dr = {}
def _drum(p): 
    if p not in _dr: x = dec(p) if "/" in p else PACK[p].astype(np.float32) / 32768; on = int(np.argmax(np.abs(x) > .08 * np.abs(x).max())); x = x[max(0, on - 60):]; _dr[p] = x / np.sqrt((x[:int(.25 * SR)] ** 2).mean()) * .1
    return _dr[p]
def taiko(t, g=1.0, size=1.0, ring=1.4, hard=.5, pan=0.0, bus="orch", lp=None):   # a big skin (low), a second skin for the body, sticks for the attack
    k = int(rnd() * 2); n = int(ring * SR); y = np.zeros(n, np.float32)
    for p, r, a in ((f"{AI}/jg-taiko/jg-taiko-0{1 + k}.wav", .92 / size, 1.0), (f"{AI}/re-temple-drum/re-temple-drum-0{1 + k * 2}.wav", 1.12 / size, .7), ("gs|EthnicLargeSticks_hit_f_" + str(1 + k), 1.0 / size, hard)): y += read(_drum(p), np.full(n, r)) * a
    y *= np.linspace(1, 0, n) ** .8
    if lp: y = filt(y, None, lp, 2)
    put(bus, y, t, g * .8, pan); MC.append((round(t, 3), "taiko", round(size, 2), round(g, 2)))
class SF2:   # the reeds of the sho: smallest reader, first zone of a preset
    def __init__(s, p):
        d = open(p, "rb").read(); pos, ch = 12, {}
        while pos < len(d):
            t, n = d[pos:pos + 4], struct.unpack("<I", d[pos + 4:pos + 8])[0]
            if t == b"LIST":
                q = pos + 12
                while q < pos + 8 + n: n2 = struct.unpack("<I", d[q + 4:q + 8])[0]; ch[d[q:q + 4]] = d[q + 8:q + 8 + n2]; q += 8 + n2 + (n2 & 1)
            pos += 8 + n + (n & 1)
        R = lambda k, z: [ch[k][i:i + z] for i in range(0, len(ch[k]) - z + 1, z)]
        s.x = np.frombuffer(ch[b"smpl"], "<i2").astype(np.float32) / 32768; s.ph = [struct.unpack("<20sHHH", r[:26]) for r in R(b"phdr", 38)]; s.pb = [struct.unpack("<HH", r)[0] for r in R(b"pbag", 4)]; s.pg = [(struct.unpack("<H", r[:2])[0], r[2:]) for r in R(b"pgen", 4)]
        s.ins = [struct.unpack("<20sH", r)[1] for r in R(b"inst", 22)]; s.ib = [struct.unpack("<HH", r)[0] for r in R(b"ibag", 4)]; s.ig = [(struct.unpack("<H", r[:2])[0], r[2:]) for r in R(b"igen", 4)]; s.sh = [struct.unpack("<20sIIIIIBbHH", r) for r in R(b"shdr", 46)]
    def note(s, prog, key, st):
        i = next(i for i, p in enumerate(s.ph[:-1]) if p[1] == prog and p[2] == 0); g0 = {}
        for j in range(s.ph[i][3], s.ph[i + 1][3]):
            g = dict(s.pg[s.pb[j]:s.pb[j + 1]])
            if 41 not in g: continue
            ii = struct.unpack("<H", g[41])[0]
            for m in range(s.ins[ii], s.ins[ii + 1]):
                z = dict(s.ig[s.ib[m]:s.ib[m + 1]])
                if 53 not in z: g0 = z; continue
                z = {**g0, **z}; kr = z.get(43, b"\0\x7f")
                if not kr[0] <= key <= kr[1]: continue
                h = lambda o, d: struct.unpack("<h", z[o])[0] if o in z else d
                _, a, b, l0, l1, rate, pit, cor, _, _ = s.sh[struct.unpack("<H", z[53])[0]]; root = h(58, -1); root = pit if root < 0 else root
                p = np.cumsum(st * 2 ** ((key - root + (h(51, 0) * 100 + h(52, 0) + cor) / 100) / 12) * rate / SR); p = np.where(p >= l1 - a, l0 - a + (p - (l0 - a)) % max(1, l1 - l0), p); q = p.astype(np.int64); f = p - q; x = s.x[a:b + 8]; q = np.minimum(q, len(x) - 2); return x[q] * (1 - f) + x[q + 1] * f
        return np.zeros(len(st))
_sf = [p for p in [os.environ.get("SF2", ""), os.path.dirname(PK) + "/TimGM6mb.sf2"] + glob.glob("/usr/local/lib/python3*/site-packages/pretty_midi/TimGM6mb.sf2") if p and os.path.exists(p)]; SF = SF2(_sf[0])
def sho(a, b, g=.4, att=1.0, rel=.8, notes=("A5", "B5", "D6", "E6", "F#6", "A6"), sw=(1, 1), bus="hall"):   # soft high cluster, every pipe swells on its own
    n = int((b - a + rel) * SR); tt = np.arange(n) / SR
    for i, q in enumerate(notes):
        m = nn(q); br = .62 + .38 * np.sin(2 * np.pi * (.23 + .035 * i) * tt + i * 1.9); w = 2 ** (np.sin(2 * np.pi * .37 * tt + i) * 4 / 1200)
        y = SF.note(20, m - 12, w) * .6 + SF.note(21, m - 12, w) * .4; y = y / (np.sqrt((y[:SR] ** 2).mean()) + 1e-6) * .1 * br; y *= np.clip((tt - i * .06) / att, 0, 1) ** 1.2 * np.clip((b - a + rel - tt) / rel, 0, 1) ** 1.5 * np.interp(tt, np.linspace(0, b - a, len(sw)), sw)
        put(bus, filt(y, 500, 6500, 2), a, g * .3, (-1) ** i * .15 * (i + 1) / 2)
    MC.append((round(a, 2), "sho", len(notes), round(b, 2)))
MIXED, _fl = np.zeros((2, NB), np.float32), [0]
def flush(t=None, fade=.02):   # everything written so far goes through its room into the music; with t: cut dead there, the room too
    a, b = max(0, _fl[0] - SR), NB if t is None else int((t + fade) * SR); B = {k: BUS[k][:, a:b] for k in ("near", "orch", "far", "hall")}
    def far(x): y = np.stack([filt(q, 220, 1900, 2) for q in x]); return y * .8 + room(y, 1.6, 200, 1700, .03, 5) * .7
    y = B["near"] + room(B["near"], .55, 200, 4500, .01, 2) * .16 + B["orch"] + room(B["orch"], 1.1, 120, 3500, .015, 4) * .28 + (far(B["far"]) if np.abs(B["far"]).max() else 0) + B["hall"] * .85 + room(B["hall"], 2.2, 160, 5000, .02, 6) * .42
    if t is not None: n = int(fade * SR); y[:, -n:] *= np.linspace(1, 0, n) ** 1.5
    MIXED[:, a:b] += y; _fl[0] = b
    for k in B: BUS[k][:] = 0
def stop(t, fade=.03, buses=("near", "orch", "hall", "far"), dead=False):   # a hand on the strings: what was written so far ends here (dead = its room too)
    if dead: return flush(t, fade)
    i, n = int(t * SR), int(fade * SR)
    for k in buses: BUS[k][:, i:i + n] *= np.linspace(1, 0, n) ** 1.5; BUS[k][:, i + n:] = 0

# ================================================================ THE SCORE
DK = [m for _, m, _, _ in tune(0)]
# 1-4 the porch: one held note, then single low notes of DARK far apart; low strings creep a half tone; a last step down as the ears are found
lute("D4", 0.0, .85, 4.0); lute("D3", 0.012, .7, 4.0, buzz=.7)
lute("Eb3", c("slide", 0, .55), .55, 2.6); lute("D3", VE("L02", .07), .6, 2.6); lute("A2", c("jump", 0, -.02), .75, 2.6); lute("Bb2", VE("L04", .02), .5, .6)
bow("vc", "D3", S(3, .05), S(4, .1), .5, (.25, .9), .5, .3, .2, gl=([0, .9, 2.2], [0, .1, 1.0])); bow("cb", "D2", S(3, .3), S(4), .45, (.3, .9), .5, .3, -.2)
bow("vc", "Eb3", S(4), S(5, -.12), .55, (.7, .9, 1.25), .1, .1, .2); bow("cb", "D2", S(4), S(5, -.12), .55, (.7, 1.2), .1, .1, -.2); bow("vct", "A2", S(4, .9), S(5, -.12), .30, (.2, 1.0), .5, .1, .4)
stop(S(5, -.1), .06)
# 5 the same tune, WARM, alone, dry, happy: open low strings on the off beats, small rakes into the long notes
for t, m, d, p in tune(S(5, .0), .60, True, 0, 6, until=c("luteStops") - .05):
    lute(m, t, .72, 1.6, bend=([0, .05, .2], [-60, 0, 0]) if d > .5 and p else None)
    if d >= .55: lute(m, t + .30 if d < .8 else t + .60, .4, .9)
for k in range(10):
    t = S(5) + .3 * k
    if t < c("luteStops") - .05: lute(("D3", "A2", "D3", "G2")[k // 2 % 4] if k % 2 == 0 else ("A3", "D3")[k // 2 % 2], t + .004, .42 if k % 2 == 0 else .28, .7, g=.7, pan=.06)
stop(c("luteStops"), .03)
# 7 the walk: a slow low drum on each iron step, the first four notes of the tune on a low string
STEP = [S(7, .12 + .9 * k) for k in range(4)]
for i, t in enumerate(STEP): taiko(t, .85 if i % 2 == 0 else .62, 1.25, 1.6, .25, lp=2500)
for (a, n, d) in ((.12, "D3", 1.28), (1.47, "Eb3", .40), (1.92, "D3", .86), (2.82, "A2", .75)): bow("vc", n, S(7, a), S(7, a + d), .62, (.7, 1.0, .75), .10, .22, .1, True); bow("cb", nn(n) - 12, S(7, a), S(7, a + d), .42, (.7, 1.0, .7), .12, .22, -.15)
# 8 the hall he imagines: sho, and plucked silk strings as each gold line is drawn; the tear takes it all away
T8 = c("tear"); sho(S(8, -.15), T8, .95, .7, .05, sw=(.5, 1.0, 1.15))
for k, (n, o) in enumerate((("D5", 0), ("A5", .14), ("E5", .9), ("B5", 1.04), ("A5", 1.16), ("F#5", 1.86), ("D6", 2.0), ("B5", 2.12), ("A5", 2.75), ("E6", 2.89), ("D6", 3.01), ("F#6", 3.5), ("E6", 3.62), ("D6", 3.72), ("A5", 3.82), ("F#5", 3.92))):
    if S(8, .2 + o) < T8: pluck("tranh", n, S(8, .2 + o), .30, 1.6, (-.45, .4, 0)[k % 3], "hall")
bow("va", "D4", S(8, .2), T8, .22, (.3, 1), .6, .03, -.3, bus="hall"); bow("va", "A4", S(8, .5), T8, .20, (.3, 1), .6, .03, .3, bus="hall"); stop(T8, .015, dead=True)
taiko(T8 + .03, 1.25, 1.5, 1.9, .5); 
for n, p in (("D2", -.3), ("A2", .3), ("Eb3", 0)): bow("vct", n, T8 + .03, S(9, -.35), .85, (1.2, .55, .12), .012, .3, p)
bow("cb", "D2", T8 + .03, S(9, -.25), .9, (1.1, .7, .2), .015, .3, 0, True); bow("cb", "Eb2", c("sit", 0, .3), S(9, -.2), .5, (.2, .8, .1), .3, .3, .2)
# 9 he tunes one string: it climbs into place, twice, then stands
a, b = c("tune", 0), c("tune", 1)
lute("D4", a, .55, 1.0, bend=([0, .22, .80, 1], [-230, -215, -40, -35])); lute("D4", b, .55, .9, bend=([0, .10, .50, .9], [-95, -90, 0, 0])); lute("D4", b + .80, .62, 1.2); lute("A3", b + 1.0, .5, 1.2); lute("D3", b + 1.18, .55, 1.2)
# 10 THE BATTLE SONG: the whole first half of DARK in the 2.9 s of the shot, every note struck in runs; 11 the lute alone, ended by his hand
t0 = c("battle"); bt = (S(11) - t0) / 8.0; six = bt / 4
for t, m, d, p in tune(t0, bt, False, 0, 8):
    lute(m, t, 1.0, 1.4, pan=-.1); lute(m + 12, t + .006, .8, .9, g=.55, pan=.1)
    k = 1
    while k * six < d - .02: lute(m if (k % 4) else m - 12 if m > 58 else m, t + k * six, .55 + .2 * (k % 2 == 0), .5, g=.75, pan=-.1); k += 1
    bow("vc", m, t, t + d, .75, (1.1, .8), .03, .08, .25, True); bow("vlt", m + 12, t, t + d, .50, (.8, 1.1), .03, .08, -.35); bow("cb", 38 if m > 55 else 39, t, t + d, .75, (1.1, .8), .03, .08, 0, True)
rake(t0, (38, 45, 50), 1.0); 
for i in range(16):
    v = (1.35, .45, .8, .6, 1.1, .45, .95, .75)[i % 8]
    taiko(t0 + i * bt / 2, v, 1.0 if i % 4 == 0 else .8, 1.0 if i % 4 else 1.5, .9, (-.25, .25)[i % 2] if i % 4 else 0)
    if i % 8 in (3, 7): taiko(t0 + (i + .5) * bt / 2, .6, .72, .6, 1.0, .35)
for k in range(5): taiko(S(11) - (5 - k) * six * .8, .6 + .13 * k, .8, .6, 1.0, .1 * k - .2)
stop(S(11), .03, ("orch", "hall"))
rake(S(11, .02), (50, 55), .7); lute("D4", S(11, .03), .8, 1.6)
z = W("L11", 4, .30); u = (z - S(11, .45)) / 4.0
for n, o, v in (("Eb4", 0, .6), ("G3", 1, .55), ("A3", 2, .7), ("A3", 2.9, .35), ("A3", 3.35, .28)): lute(n, S(11, .45) + o * u, v, 1.1)
stop(z, .05)
# 12 the tune slow, on one string; the low strings hold it, and lean into the wrong half tone as the dead hand lies on his sleeve
for t, m, d, p in tune(S(12, .02), BEAT, False, 0, 8, until=E(12) - .1): lute(m, t, .5, 2.6, bend=([0, .09, .5, .7, .9], [-85, 0, 0, 22, 0]) if d > .9 else None, buzz=.7)
bow("vc", "D3", S(12), S(12, 2.6), .42, (.4, .9, .8), .5, .4, .25); bow("va", "A3", S(12, .3), S(12, 2.6), .3, (.3, .8), .6, .4, -.3); bow("cb", "Bb1", S(12, 2.4), c("deadHand"), .42, (.5, .9), .3, .3); bow("vc", "F3", S(12, 2.4), c("deadHand"), .35, (.5, .9), .3, .3, .25)
bow("cb", "A1", c("deadHand"), E(12), .6, (.5, 1.0), .12, .1); bow("vc", "Eb3", c("deadHand"), E(12), .42, (.4, 1.0), .15, .1, .25, gl=([0, .6, 1.2], [0, 0, -.9])); bow("va", "Bb3", c("handCloses"), E(12), .4, (.4, 1.1), .1, .1, -.3)
stop(E(12), .05)
# 13-15 far away through the rain he plays the second half, 14 near: the last note struck faster and faster for a row of stones; the hand stops it
z15 = c("turnHeads", 0, -.6); b13 = (z15 - S(13, .06)) / 8.0; N14 = S(14)
for t, m, d, p in tune(S(13, .06), b13, False, 8, 16, until=z15):
    f = "far" if t < N14 - .05 else "near"
    if d > 1.2: faster(m, t, z15 - t, .75, 11, .84, bus=f, ring=1.2); lute(m - 12, t, .6, 2.4, bus=f)
    else: lute(m, t, .75, 1.8, bus=f)
stop(z15, .03)
TH = [c("turnHeads", 0, .04 + o) for o in (0, .50, .93, 1.28)]
for i, t in enumerate(TH): taiko(t, .75 + .14 * i, 1.35 - .05 * i, 1.4, .15, (-.3, .3, -.15, .15)[i], lp=1400); bow("cb", 38 + i, t, t + .34, .55 + .12 * i, (1, .5), .02, .2, (-.3, .3, -.15, .15)[i]); bow("vct", 50 + i, t, t + .3, .26 + .09 * i, (1, .4), .02, .15, (.3, -.3, .15, -.15)[i])
# 16 run
k, t = 0, S(16)
while t < E(16) - .04: taiko(t, (1.2, .6, .9, .6)[k % 4], .95 if k % 4 == 0 else .72, .7, .9, (-.3, .3)[k % 2]); lute(("D3", "Eb3")[k // 4 % 2], t, .8, .3, g=.8); t += .155 - .0042 * k; k += 1
for n, a, p in (("Eb3", 0, -.4), ("D3", 0, .4), ("Ab3", .45, -.2), ("A3", .8, .3)): bow("vct", n, S(16, a), E(16), .8, (.8, 1.3), .03, .05, p)
bow("vlt", "Eb5", S(16, .3), E(16), .5, (.4, 1.3), .1, .05, 0); stop(E(16, -.02), .03, dead=True)
# 17 one low string that leans on a half tone
bow("vc", "D3", F(17, "B", .25), E(17, -.1), .52, (.25, .9, .7, 1.0), .5, .1, .1, gl=([0, .8, 1.1, 1.9, 2.15, 2.6], [0, 0, 1, 1, 0, 0])); bow("cb", "D2", F(17, "B", .9), E(17, -.1), .40, (.2, .9), .5, .1, -.1); stop(E(17, -.05), .04)
# 18-21 WARM, a little dance on plucked strings; from the glove-to-come one note is flat and stays flat; it thins; the last note
D0 = S(18, .05); FL = c("cheek"); LAST = c("dusk"); Z = VE("L21")
def dance(t, m): return m - 1 if m % 12 == 11 and t >= FL - .15 else m
for t, m, d, p in tune(D0, BEAT, True, 0, 16):
    mm = dance(t, m); thin = t > S(21, .2)
    lute(mm, t, .62 if not thin else .42, 1.5, bend=([0, .11, .3, .8], [0, 0, -100, -100]) if mm != m and p == 12 else None)
    if d > .55 and not thin: lute(mm + 12, t + .31, .3, .6, g=.7, pan=.1)
    if t < S(21): pluck("tranh", mm + 12, t, .20, 1.0, .35, "near")
for k in range(int((S(21) - D0) / .31)):
    t = D0 + .31 * k; ch = (("D2", "F#4", "A4"), ("D2", "F#4", "A4"), ("G2", "G4", "B4"), ("A2", "E4", "A4"))[k // 4 % 4]
    if k % 4 == 0: pluck("vcp", ch[0], t, .50, .8, 0)
    elif k % 2 == 1:
        for n in ch[1:]: pluck("tranh", dance(t, nn(n)), t + .004, .15, .35, -.3, "near")
    if k % 4 == 2: pluck("vcp", nn(ch[0]) + 12, t, .30, .5, 0)
lute("D3", D0 + 16 * BEAT, .4, 1.6); lute("Bb3", D0 + 17.6 * BEAT, .33, 1.4); lute("A3", LAST, .4, 2.2, buzz=.5)
# 22 quick low plucks: he trots; the drop stops them; then he runs
k, t = 0, S(22, .02)
while t < c("drop") - .05: pluck("vcp", ("D2", "A2", "D3", "A2", "Eb2", "A2")[k % 6], t, .62, .32, (-.15, .15)[k % 2]); pluck("cbp", "D2", t, .35, .3) if k % 2 == 0 else 0; t += .2; k += 1
bow("vct", "Eb3", c("ownEar"), F(22, "B"), .45, (.15, 1.1), .3, .05, .2); k, t = 0, F(22, "B")
while t < E(22) - .02: pluck("vcp", ("D2", "Eb2", "D2", "Ab2", "D2", "Eb2")[k % 6], t, .9, .25, (-.2, .2)[k % 2]); pluck("cbp", "D2", t, .6, .25); t += .104; k += 1
bow("vlt", "D4", F(22, "B"), E(22), .45, (.5, 1.2), .03, .04, 0); stop(E(22, -.02), .04)
# 23-26 dread by half tones, with holes in which only the water is left; one high string until the hands close the mouth
bow("cb", "D2", c("samThere", 0, -.1), VE("L23", .25), .62, (.2, 1.0, .3), .5, .5, 0); bow("vc", "A2", c("samThere"), VE("L23", .2), .34, (.2, .9, .3), .5, .5, .3)
bow("cb", "Eb2", S(24, .0), c("waterStop", 0, .1), .72, (.5, 1.1, .8), .08, .25, -.1, True); bow("vc", "Bb2", S(24), c("waterStop", 0, .1), .46, (.4, 1.1), .1, .25, .3); bow("vct", "A2", S(24, .1), c("waterStop"), .34, (.2, 1.0), .2, .2, -.4)
taiko(S(24, .02), .9, 1.6, 2.0, .15, lp=900)
hi = c("handsOver", 1, -.06); bow("vn", "D6", c("seesIt"), hi, .34, (.12, .6, 1.25), .5, .02, -.1, gl=([0, 1.0, hi - c("seesIt")], [0, 0, 1.0])); bow("vlt", "A5", c("mouthOpens"), hi, .22, (.15, 1.2), .4, .02, .3); bow("vn", "A6", c("lipsPart"), hi, .14, (.3, 1.2), .15, .02, .2); stop(hi, .02, dead=True)
bow("cb", "E2", S(26, .05), c("headTurn", 1, -.05), .6, (.4, 1.0), .3, .15, 0); bow("vc", "B2", S(26, .3), c("headTurn", 1, -.05), .36, (.3, 1.0), .3, .15, .3)
bow("cb", "F2", c("foundEars"), c("foundEars", 0, .95), .8, (1.0, .5, .1), .03, .4, 0, True); bow("vct", "E3", c("foundEars"), c("foundEars", 0, .75), .5, (1.0, .15), .03, .3, .3); taiko(c("foundEars"), .8, 1.7, 1.8, .1, lp=700)
# 27-28 one string of his lute is wound tighter and tighter: struck again and again, each stroke climbs on from the last
def pitch(t): u = np.clip((t - S(27, .15)) / (SNAP - S(27, .15)), 0, 1); return 50 + 5 * u + 14 * u ** 3
t, d = S(27, .15), .78
while t < SNAP - .03:
    r = min(d * 1.25, SNAP - t); q = np.linspace(0, r, 12); u = (t - S(27)) / (SNAP - S(27)); lute(50, t, .42 + .45 * u, max(r, .15), bend=(list(q), [100 * (float(pitch(t + s)) - 50) for s in q]), buzz=1.2, click=.6 + .4 * u, g=.8 + .35 * u); t += d; d = max(.085, d * .84)
stop(SNAP + .02, .03, dead=True)
# silence. 33-35 out of nothing, far, then near: DARK, whole; its last D falls on the first moment of the last scene
Q0 = S(36) - 13 * BEAT; k33 = max(0, (BACK - Q0) / BEAT)
for t, m, d, p in tune(Q0, BEAT, False, 0, 13, until=S(36) - .05):
    if t < BACK - .06: continue
    n = t >= S(34) - .1; f = "near" if n else "far"; v = .55 if n else .6
    lute(m, t, v, 2.6, bus=f, bend=([0, .08, .5], [-70, 0, 0]) if d > .6 else None)
    if n: lute(m, t, .4, 2.6, bus="hall", g=.6)
    if n and d > .6: lute(m - 12, t + .31, .28, 1.6)
bow("cb", "D2", S(34, .1), S(35, .3), .38, (.2, .9, .6), .7, .5); bow("vc", "A2", S(34, .4), S(35, .5), .28, (.2, .9, .5), .7, .5, .3); bow("vc", "Bb2", c("kneel", 0, .2), S(36, -.1), .30, (.2, .8), .5, .3, .2); bow("cb", "G1", c("kneel", 0, .2), S(36, -.1), .36, (.3, .8), .5, .3)
sho(S(35, .4), S(36), .28, 1.2, .3, ("A5", "D6", "E6"))
# 36-38 the tune whole and WARM, sho, low drum, bowed strings; from 37 a second lute, his own; the last note stays open
R0 = S(36); own = S(37); LASTB = 11.0
for t, m, d, p in tune(R0, BEAT, True, 0, LASTB + .5):
    if t > END - .3: continue
    v = .74; op = p >= LASTB - 1e-6; rg = END - t + 1.0 if op else 2.6
    if d > .9: rake(t, (m - 12, m - 5), .45, .03, g=.7)
    lute(m, t, v, rg, pan=-.28, bend=([0, .08, .5], [-60, 0, 0]) if d > .6 else None); lute(m + 12, t + .008, .45, min(rg, 1.8), pan=-.2, g=.45); lute(m, t, .5, rg, bus="hall", g=.75, pan=-.1)
    if t >= own - .05:
        lo = {2: 9, 4: 7, 9: 6, 11: 7, 7: 2}[m % 12]; h = m - ((m % 12 - lo) % 12 or 12)
        lute(h, t + .03, .72, rg, pan=.38, bend=([0, .1, .5], [-90, 0, 0])); lute(h, t + .03, .4, rg, bus="hall", g=.55, pan=.3)
        if d > .55: lute(m, t + d * .5, .45, 1.4, pan=.38); lute(h + 12 if h < 57 else h, t + d * .75, .38, 1.2, pan=.38)
sho(R0, END + .5, .72, 1.4, .3, sw=(.5, .8, 1.0, 1.1))
CHORDS = [(0, 3, "D2", "A2", "F#3", "D4"), (3, 5, "G1", "B2", "G3", "D4"), (5, 8, "D2", "A2", "F#3", "D4"), (8, 10, "G1", "B2", "E3", "B3"), (10, 14, "D2", "A2", "F#3", "A3")]
for i, (a, b, *q) in enumerate(CHORDS):
    a, b = R0 + a * BEAT, min(R0 + b * BEAT, END + .3); sw = (.6, 1.0, .85)
    for k, (ins, n, g, p) in enumerate(zip(("cb", "vc", "vc", "va"), q, (.40, .36, .34, .34), (0, .3, .1, -.35))): bow(ins, n, a, b + .1, g * (1 + .08 * i), sw, .35 if i else .6, .45, p, bus="hall")
for p, g in ((0, .75), (3, .45), (5, .6), (8, .75), (10, .5)): taiko(R0 + p * BEAT, g, 1.4, 1.8, .12, bus="hall", lp=1100)
bow("cb", "D2", c("close"), END + .5, .95, (.7, 1.0, 1.0), .12, .3, 0, True); bow("vc", "D2", c("close"), END + .5, .6, (.7, 1.0), .12, .3, .1, True); taiko(c("close"), .5, 1.6, 2.0, .05, lp=700)

# ================================================================ THE SOUNDS (every visible action; level db = loudest 0.2 s, K weighted, 0 = -23 dB)
_find = {}
def path(k):
    if k not in _find:
        d, _, f = k.partition("/"); h = [p for p in (f"{REPO}/assets/sfx/{d}/{re.sub('-[0-9]+$', '', f)}/{f}{x}" for x in (".wav", ".ogg")) if os.path.exists(p)]
        if not h and os.environ.get("DRAFT"): h = [f"{AI}/iz-cloth/iz-cloth-03.wav"]
        if not h: raise SystemExit(f"no sound {k}")
        _find[k] = h[0]
    return _find[k]
def kw(x): X = np.fft.rfft(x, len(x) + 1024); f = np.fft.rfftfreq(len(x) + 1024, 1 / SR); return np.fft.irfft(X * (1 + .585 / (1 + (1700 / np.maximum(f, 1)) ** 4)) / np.sqrt(1 + (60 / np.maximum(f, 1)) ** 4), len(x) + 1024)[:len(x)]
def loud(x, w=.2):
    e = np.concatenate([[0], np.cumsum(kw(x).astype(np.float64) ** 2)]); n = min(int(w * SR), len(x)); return np.sqrt((e[n:] - e[:-n]).max() / int(w * SR)) + 1e-9
def snd(k, t, db=0.0, ev=None, rate=1.0, lp=None, hp=None, pan=0.0, rm=.12, fi=.002, fo=.03, env=None, at="on", log=None, to=None):
    """one sound at t. ev = (start, length) inside the file; at = "on": its first real moment falls on t (quiet lead-ins are skipped), "hit": its loudest, "raw"; to = it must be over by then"""
    x = dec(path(k)); x = x[int(ev[0] * SR):int((ev[0] + ev[1]) * SR)] if ev else x
    if rate != 1: x = read(x, np.full(int(len(x) / rate), rate))
    x = x.copy(); e = np.sqrt(np.convolve(x ** 2, np.ones(220) / 220, "same")); on = int(np.argmax(e > .1 * e.max())) if at != "raw" else 0
    if at == "on": x = x[max(0, on - 90):]; on = min(on, 90)
    if at == "hit": on = int(np.argmax(e))
    if to: x = x[:max(200, int((to - t) * SR) + on)]
    x = filt(x, hp or 35, lp, 2)   # generated files carry rumble below the ear that would eat the loudness
    if env: x = x * np.interp(np.arange(len(x)) / SR, *env)
    i, o = min(int(fi * SR), len(x) // 2), min(int(fo * SR), len(x) // 2); x[:i] *= np.linspace(0, 1, i); x[len(x) - o:] *= np.linspace(1, 0, o)
    x = (x * .0708 / loud(x) * dbl(db)).astype(np.float32); t1 = t - on / SR
    if isinstance(pan, tuple):   # moves from left to right
        a = (np.linspace(pan[0], pan[1], len(x)) + 1) * np.pi / 4; i0 = max(0, int(t1 * SR)); n = min(len(x), NB - i0); BUS["sfx"][0, i0:i0 + n] += (x * np.cos(a) * 1.2)[:n]; BUS["sfx"][1, i0:i0 + n] += (x * np.sin(a) * 1.2)[:n]; pan = sum(pan) / 2
    else: put("sfx", x, t1, 1.0, pan)
    if rm: put("sroom", x, t1, rm, pan)
    SC.append(dict(t=round(t, 3), id=log or k.split("/")[1], db=round(db, 1), dur=round(len(x) / SR, 2)))
def bed(k, a, b, db, fi=.15, fo=.15, lp=None, hp=None, ev=None, rate=1.0, pan=0.0, env=None, rm=0.0, wide=True):   # a place: looped with cross fades, two different stretches left and right
    x = dec(path(k)); x = x[int(ev[0] * SR):int((ev[0] + ev[1]) * SR)] if ev else x
    if rate != 1: x = read(x, np.full(int(len(x) / rate), rate))
    if lp or hp: x = filt(x, hp, lp, 2)
    n = int((b - a) * SR); X = min(int(.4 * SR), len(x) // 4); r = np.linspace(0, 1, X) ** .5
    for ch in (0, 1) if wide else (2,):
        s = np.roll(x, int(len(x) * .47)) if ch == 1 else x; y = np.zeros(n + len(s), np.float32); p = 0
        while p < n: z = s.copy(); z[:X] *= r if p else 1; z[-X:] *= r[::-1]; y[p:p + len(z)] += z; p += len(z) - X
        y = y[:n]; y = y / (np.sqrt((kw(y) ** 2).mean()) + 1e-9) * .0708 * dbl(db)
        if env: y = y * np.interp(np.arange(n) / SR, *env)
        i, o = max(1, int(fi * SR)), max(1, int(fo * SR)); y[:i] *= np.linspace(0, 1, i); y[n - o:] *= np.linspace(1, 0, o); y = y.astype(np.float32); put("sfx", y, a, .85 if ch < 2 else 1, pan if ch == 2 else (-.8, .8)[ch])
        if rm: put("sroom", y, a, rm, 0)
    SC.append(dict(t=round(a, 3), id=k.split("/")[1], db=round(db, 1), dur=round(b - a, 2), bed=1))
DRIP = [("real/drip-ceiling-01", (1.20, .25)), ("real/drip-ceiling-01", (1.76, .28)), ("real/drip-ceiling-01", (2.30, .2)), ("real/drip-ceiling-01", (2.87, .28)), ("real/drip-ceiling-01", (3.43, .28)), ("ai/vl-drip-02", None), ("real/drip-ceiling-01", (3.98, .3))]
_d = [0]
def drip(t, db=-6.0, pan=.1, lp=None, rm=.2, wood=True):   # his clock: a drop on a wooden board = the drop + the knock of the board
    k, ev = DRIP[_d[0] % len(DRIP)]; _d[0] += 1; r = .92 + .16 * rnd(); snd(k, t, db, ev, r, lp, 250, pan, rm, log="drip-on-wood")
    if wood: x = _wd[_d[0] % 2]; x = read(x, np.full(int(len(x) / 1.7), 1.7 * r)); put("sfx", x * .55 * dbl(db), t, 1, pan)
def clock(a, b, per, db=-6.0, end=None, **k):   # from period per to period end
    t = a
    while t < b - .02: drip(t, db + jit(1.5), **k); u = (t - a) / max(b - a, .1); t += (per + ((end or per) - per) * u) * (1 + jit(.13))
def armor(t, db=-8.0, k=0, pan=0.0, **q):
    n = 1 + k % NARM; snd(f"ai/ho-armor-0{n}", t, db, pan=pan, **{"lp": 6500, "rm": .15, "log": "iron-plates", **q})
def glove(t, db=-8.0, k=0, pan=0.0, **q): snd(f"ai/ho-glove-0{1 + k % NGLO}", t, db, pan=pan, **{"rm": .1, "log": "iron-glove", **q})
cnt = lambda i: len(glob.glob(f"{AI}/{i}/*.wav")); NARM, NGLO, NCRB, NSTP, NARR, NBRU = (max(1, cnt(i)) for i in ("ho-armor", "ho-glove", "ho-crab", "ho-ironstep", "ho-arrow", "ho-brush"))
LAF, BLAF = max(1, cnt("ho-laugh")), max(1, cnt("ho-boylaugh"))
heart = lambda t, db=-6.0: snd("ai/heartbeat-01", t, db, rate=.95, lp=320, rm=0, log="heart")
wetbreath = lambda t, db=-9.0, k=0, pan=0.0, **q: snd(f"ai/ho-drownbreath-0{1 + k % max(1, cnt('ho-drownbreath'))}", t, db, pan=pan, **{"fi": .15, "fo": .3, "rm": .15, "hp": 90, "log": "breath-through-water", **q})
sip = lambda t, d=.32, db=-15.0, **q: snd("real/breath-scared-02", t, db, (1.53, d), 1.15, None, 500, .05, .05, .05, .12, log="his-small-breath", **q)

# 1-4: the porch at night. No crickets when he is near; only water, iron, a held breath
bed("real/wind-grass-01", 0, S(5), -31, .02, .06, 3500, 300)
clock(.06, S(5) - .15, 1.12, -5, .82, pan=.12)
wetbreath(.0, -10, 0, -.35, to=1.9); armor(.18, -9, 0, -.3); glove(c("feel"), -4, 0, (-.6, 0))
for i, o in enumerate((.42, .74, .98, 1.2)): snd(f"ai/iz-claw-tap-0{1 + i % 3}", c("feel", 0, o), -13 - i % 2, rate=.62, pan=-.4 + .25 * i, log="iron-finger")
glove(c("slide"), -7, 1, (.6, -.5), rate=.85); snd("real/leather-rub-01", c("slide", 0, .7), -15, (1.88, .8), .8, pan=(.3, -.4), log="glove-leather"); armor(c("slide", 1, -.1), -13, 1, -.4)
sip(S(2, .25)); sip(S(2, 1.15), .28); sip(S(2, 2.0), .24); snd("ai/vl-drip-07", c("sweat", 0, .55), -20, rate=1.5, rm=0, log="sweat-drop")
for o in (.1, 1.08, 2.02): heart(S(2, o), -8)
bed("ai/underwater-amb-01", S(3), S(4), -17, .04, .04, 1400); armor(c("look"), -8, 2, .2); snd("real/house-creak-01", c("swing", 0, .02), -14, (.56, .34), .8, pan=(.4, -.4), log="board-creak"); armor(c("earsStop"), -5, 3, 0, to=c("jump")); wetbreath(c("jump"), -9, 1, 0, to=S(4, .3)); snd("real/bubbles-01", c("jump", 0, -.05), -14, (2.0, .5), 1.0, 1800, log="bubbles")
armor(c("sink"), -5, 4, (.5, 0)); snd("real/leather-rub-01", c("sink", 0, .3), -14, (1.46, .6), .7, pan=.2, log="armour-cords"); snd("ai/iz-drool-04", c("sink", 1), -7, rate=.85, pan=.15, log="water-from-mouth"); snd("real/bubbles-02", c("sink", 1, .55), -13, (.0, .8), .9, 1600, .1, log="bubbles")
snd("real/swallow-01", c("swallow"), -7, (2.80, .36), 1.0, log="swallow", rm=.05); snd("ai/s2-scared-02", S(4, .02), -15, hp=400, log="held-breath")
t, d = S(4, .1), .66
while t < S(5) - .2: heart(t, -4); t += d; d *= .90
# 5-6: three nights ago, a warm evening
bed("real/crickets-01", S(5), S(7), -28, .05, .1, None, 2000); snd("real/metal-clank-01", c("clank"), -5, (.64, .30), .72, 5000, None, .35, .25, log="iron-clank"); armor(c("clank", 0, .05), -10, 5, .35)
for t in (S(5, .85), S(5, 1.75), S(6, .75), S(6, 2.1)): drip(t, -9, .4)
snd("ai/iz-cloth-03", S(5, 1.3), -20, log="sleeve"); armor(W("L05", 8, .05), -13, 6, .35)
snd("real/hand-pat-03", c("luteStops"), -5, rate=.8, log="hand-on-strings"); snd("real/thump-wood-01", c("luteStops", 0, .004), -9, lp=900, log="lute-body")
snd("ai/iz-cloth-04", c("collar"), -9, log="collar"); snd("ai/iz-cloth-03", c("collar", 0, .34), -11, rate=1.1, log="collar"); snd("ai/iz-cloth-01", c("bow"), -11, (.2, .9), .9, fi=.1, fo=.3, log="bow-robe"); snd("real/floorboards-01", c("bow", 0, .3), -11, (.74, .3), log="board-creak"); snd("real/hand-pat-01", c("bow", 1, -.1), -12, log="hands-on-floor"); armor(S(6, 1.9), -12, 7, .6)
# 7: iron steps, bare feet, the prints fill with black water, crabs
bed("real/waves-calm-01", S(7), S(8), -31, .1, .1, 900); bed("real/wind-grass-01", S(7), S(8), -33, .1, .1, 2500, 200)
for i, t in enumerate(STEP):
    snd(f"ai/ho-ironstep-0{(1, 2, 8, 6)[i]}", t, -2, pan=-.15, rm=.25, to=t + .85, log="iron-step"); snd("real/metal-clank-01", t + .06, -12, ((.64, .2), (2.28, .24), (3.34, .24), (4.4, .24))[i], .66, 4200, None, -.2, .2, log="iron-clank"); armor(t + .42, -14, i, -.2)
    for j, o in enumerate((.2, .62)): snd(f"ai/gh-wetstep-0{1 + (2 * i + j) % 5}", t + o, -13, pan=.3, log="bare-foot-wet")
    snd("ai/lt-mud-fill-01", t + .5, -12, ((.9, .3), (1.44, .3), (2.1, .4), (2.6, .5))[i], 1.1, pan=-.1, log="footprint-fills")
    if i in (1, 3): snd(f"ai/ho-crab-0{1 + i % NCRB}", t + .28, -14, hp=200, pan=(-.7, -.2), to=t + .8, log="crab-run")
snd("ai/iz-cloth-04", S(7, .3), -16, log="sleeve")
# 8: silk, in a slow rhythm. After the tear the SAME rhythm is weed on wet stone
SILK = [.35, .80, 1.55, 2.00, 2.75, 3.20]
for i, o in enumerate(SILK): snd(f"ai/dr-hair-hiss-0{1 + i % 2}", S(8, o), -11, (.1, .5), 1.15 - .1 * (i % 2), 9000, 700, (-.6, .6, -.2, .3)[i % 4], .35, .06, .25, log="silk")
for i, o in enumerate((1.1, 2.4, 3.5)): snd("ai/iz-robe-01", S(8, o), -14, (1.9 + .5 * i, .5), pan=(.5, -.5, 0)[i], rm=.35, fi=.05, fo=.2, log="silk-robe")
for o in (.55, 1.32): snd("real/hand-pat-02", S(8, o), -16, rate=.8, rm=.4, log="foot-on-polished-floor")
snd("real/paper-rip-03", T8, 3, (.55, .70), .85, pan=(-.3, .3), rm=.1, log="gold-tears"); snd("real/paper-rip-01", T8 + .12, -4, (.1, .8), .8, pan=(.4, -.5), log="gold-tears"); snd("real/splash-small-01", T8 + .05, -5, rate=.8, log="water-behind-it")
bed("real/waves-calm-02", T8, S(10), -20, .02, .1, 5000); bed("real/waves-stones-01", T8, S(10), -27, .1, .1, 6000)
for i, o in enumerate((0, .45, 1.2, 1.65)): snd(f"ai/tk-wet-slide-0{(1, 3, 4)[i % 3]}", T8 + .22 + o, -9, (.8 + .5 * i, .55), .9, pan=(-.6, .6, -.2, .3)[i % 4], rm=.15, fi=.05, fo=.2, log="weed-on-stone")
for n, o, d, ev, p in ((3, .30, -7, None, 0), (4, .55, -9, (1.1, 1.3), -.4), (2, .80, -9, (1.3, 1.3), .4)): snd(f"ai/ho-sitgrass-0{n}", c("sit", 0, o), d, ev, hp=110, pan=p, fi=.08, fo=.35, at="hit", log="hundred-sit-down")
for i in range(9): snd(f"real/steps-mud-0{1 + i % 2}", c("sit", 0, .05 + .1 * i), -9 + jit(2), ((.0, .25), (.94, .3), (3.87, .35), (4.97, .4))[i % 4] if i % 2 == 0 else (.44, .35), .75 + .3 * rnd(), pan=jit(.9), log="body-sits-in-wet-grass"); snd("ai/iz-cloth-02", c("sit", 0, .02 + .1 * i), -15, (.25 * i, .3), .8, 3000, None, jit(.8), log="wet-cloth")
# 9: the peg, the faces closer, hair in water
snd("ai/ho-peg-01", c("tune"), -10, pan=.15, to=c("tune", 0, .85), log="peg-creak"); snd("ai/re-bamboo-creak-02", c("tune", 1, .1), -13, pan=.15, log="peg-creak"); snd("ai/iz-cloth-03", S(9, .1), -17, log="sleeve")
for i, o in enumerate((0, .62, 1.3, 1.9)): snd("ai/lt-hair-01", c("lean", 0, o), -14, ((.0, .42), (.73, .42), (1.58, .3), (.0, .42))[i], .6, 3500, None, (-.6, .6, -.3, .4)[i], .1, .05, .15, log="hair-in-water"); snd("ai/iz-cloth-01", c("lean", 0, o + .1), -16, (.4 * i, .5), .7, 2500, None, (-.6, .6, -.3, .4)[i], fi=.08, fo=.2, log="the-dead-lean-closer")
for i in range(3): snd("real/breath-slow-01", c("lean", 0, .1 + .6 * i), -17, (3.2 - i * .6, 1.6), .8 + .1 * i, 2200, None, (-.7, .7, 0)[i], .2, .3, .5, log="the-dead-breathe")
# 10-11: waves, oars, arrows; the warrior goes under
bed("real/waves-storm-01", S(10), S(11), -13, .02, .06, 7000); bed("real/waves-storm-02", S(11), S(12), -22, .05, .3, 2500)
for i, t in enumerate((S(10, .35), S(10, .8), S(10, 1.0), S(10, 1.55), S(10, 1.72), S(10, 2.2), S(10, 2.32), S(10, 2.62))): snd(f"ai/ho-arrow-0{(1, 2, 5, 6, 4)[i % 5]}", t, -4 + jit(2), hp=110, pan=(-.7, .5, -.2, .7, -.5, .1, .6, -.6)[i], log="arrow-hits-ship")
for i, o in enumerate((.1, .95, 1.8, 2.45)): snd("real/house-creak-01", S(10, o), -7, ((.56, .34), (4.17, .31), (1.14, .5), (5.41, .5))[i], .75, pan=(-.4, .4)[i % 2], log="oar-creak"); snd("real/splash-small-01", S(10, o + .25), -6, rate=.8, pan=(-.4, .4)[i % 2], log="oar-in-water")
snd("real/waves-hull-01", S(10, .02), -2, rate=.9, log="wave-on-hull"); snd("real/waves-hull-01", S(10, 1.45), -2, rate=1.05, pan=.3, log="wave-on-hull"); snd("real/cloth-flap-01", S(10, .5), -9, (.6, 1.8), hp=120, pan=-.4, log="flags")
snd("real/splash-big-01", c("sinkMan"), -1, rate=.8, log="warrior-goes-under"); snd("real/drown-struggle-01", c("sinkMan", 0, .25), -10, (.85, 1.0), .8, 1200, log="hand-in-the-wave"); snd("real/bubbles-01", c("sinkMan", 0, .5), -9, (1.9, 1.2), .8, 1500, fi=.05, fo=.5, log="last-air"); armor(c("headLow"), -7, 8, .35); drip(S(11, 1.75), -9, .3, wood=False)
# 12: row after row they bow; the dead hand
bed("real/waves-calm-02", S(12), S(13), -29, .2, .1, 2500)
for i in range(6): snd(("ai/iz-cloth-01", "ai/iz-cloth-02")[i % 2], c("bowWave", 0, .24 * i), -13, (.15 + .3 * i, .6), .72, 3200, None, -.75 + .3 * i, .15, .12, .3, log="a-row-bows"); snd("real/steps-mud-01", c("bowWave", 0, .1 + .24 * i), -18, (.94, .3), .7, 2500, None, -.75 + .3 * i, log="knees-in-wet-grass")
snd("ai/iz-cloth-04", S(12, 1.45), -15, log="lute-to-his-chest"); snd("real/thump-wood-02", S(12, 1.6), -15, lp=700, log="lute-body"); drip(S(12, 2.35), -14, 0, wood=False)
snd("ai/iz-handlaid-01", c("deadHand"), -4, (.12, .5), .8, pan=.25, log="wet-hand-on-sleeve"); snd("ai/golem-clay-squelch-01", c("deadHand", 0, .05), -14, rate=.7, lp=2500, pan=.25, log="wet-hand-on-sleeve"); snd("real/cloth-wring-01", c("handCloses"), -10, (1.6, .5), .8, 5000, None, .25, fi=.06, fo=.15, log="wet-hand-closes")
# 13-16: rain on paper, on grass, on stone; the boy; heads turn; run
RT = c("turnHeads"); hush = ([0, RT - S(13) - .25, RT - S(13) + .1, S(16) - S(13) - .05, S(16) - S(13) + .05, 99], [1, 1, .28, .28, 1, 1])
bed("ai/gh-rain-01", S(13), S(17), -26, .08, .08, env=hush); bed("real/rain-leaves-01", S(13), S(17), -31, .08, .08, 7000, env=hush); bed("real/rain-canvas-01", S(13), S(16), -30, .05, .05, None, 500, pan=0, env=hush)
RUN = [(.25, .5), (.99, .2), (1.28, .2), (1.61, .5), (2.42, .28), (2.81, .4)]
for i in range(9): snd("ai/lt-run-mud-01", S(13, .1 + .262 * i), -6 + jit(1.5), RUN[i % 6], 1.25, pan=.2 * (-1) ** i, to=S(13, .1 + .262 * i + .3), log="bare-feet-in-wet-grass")
for i, o in enumerate((.2, 1.05, 1.9, 2.6)): snd("ai/gh-paper-01" if i % 2 else "ai/gh-paper-02", S(13, o), -15, rate=1.1, pan=.35, log="lantern-paper")
for i, o in enumerate((.35, .95, 1.55, 2.1)): snd("ai/s2-scared-0" + "1455"[i], S(13, o), -17, pan=.1, log="boy-breath")
snd("real/steps-mud-01", S(14, .02), -7, (.0, .27), log="he-stops"); snd("ai/gh-paper-04", F(14, "B"), -11, (.31, .3), pan=(0, .6), log="lantern-swings"); snd("real/house-creak-01", F(14, "B", .05), -18, (4.17, .3), 1.5, pan=.3, log="lantern-handle")
snd("real/water-plop-01", c("blink"), -5, rate=.7, pan=.6, log="something-between-the-stones"); snd("real/gurgle-throat-02", c("blink", 0, .02), -11, (.7, .22), .75, pan=.6, log="something-between-the-stones"); snd("ai/s2-scared-02", c("blink", 1, .05), -13, log="boy-breath")
snd("ai/iz-cloth-03", S(15, .03), -12, log="wet-sleeve"); drip(W("L15", 0, .5), -14, 0, wood=False)
for i, t in enumerate(TH):
    for j in range(2 + i): p = (-.7, .7, -.3, .5, .1)[(i + j) % 5]; snd("real/bone-crack-01", t + .05 + .055 * j, -9 + i, (.12, .25), .55 + .08 * j, 3000, None, p, .2, log="heads-turn"); snd("ai/lt-hair-01", t + .03 * j, -13 + i, (.73, .35), .55, 4000, None, p, .15, .04, .15, log="wet-hair-turns")
k, t = 0, S(16, .02)
while t < E(16) - .1: snd("ai/lt-run-mud-01", t, -2 + jit(1.5), RUN[k % 6], 1.3, pan=.25 * (-1) ** k, to=t + .28, log="running-through-wet-grass"); t += .19; k += 1
for i, o in enumerate((.12, .4, .66, .92)): snd("real/steps-mud-02", S(16, o), -3, ((.44, .35), (1.66, .3), (4.02, .3), (.0, .26))[i], .7, pan=(-.7, .7, -.4, .5)[i], log="hand-out-of-the-grass")
snd("ai/s2-scared-05", S(16, .1), -8, log="boy-breath"); snd("ai/s2-scared-04", S(16, .62), -8, log="boy-breath"); snd("real/cloth-tear-03", S(16, .95), -7, (.25, .3), pan=.4, log="hem-grabbed"); snd("real/thump-wood-02", S(16, .5), -11, lp=900, log="lute-on-his-back")
# 17: one drop after another; the print wiped off, and back
bed("real/rain-attic-01", S(17), S(18), -33, .1, .15, 1800)
for t in (S(17, .03), S(17, 1.92), F(17, "B", .75), F(17, "B", 1.9), E(17, -.14)): drip(t, -4, -.1, rm=.3)
for i in (0, 1): snd("ai/iz-handrub-01", c("wipe", 0, .04 + .48 * i), -9, (.35 + .5 * i, .42), .72, 5000, None, .1 * (-1) ** i, .1, .05, .12, log="cloth-on-wet-skin")
snd("real/cloth-wring-01", c("wipe", 1, .05), -15, (3.2, .4), .9, log="wet-cloth"); snd("ai/iz-stickyfold-04", c("printBack"), -7, (.36, .8), .5, 2200, None, .1, .1, .15, .3, log="print-comes-up"); snd("ai/iz-drool-02", c("printBack", 0, .25), -11, (.31, .6), .7, 2500, None, .1, log="print-comes-up"); snd("ai/iz-cloth-04", c("smileGoes", 0, .4), -18, log="robe"); snd("real/swallow-01", c("smileGoes", 0, 1.25), -13, (2.8, .36), log="swallow")
# 18-21: evening, brushes in the rhythm of the dance, laughing
NC = Z; bed("real/crickets-01", S(18), NC, -27, .3, .012, None, 2000)
k, t = 0, D0 + .155
while t < c("tickle") - .3:
    if k % 8 not in (3, 7) and not S(19) - .05 < t < c("brushAt") - .1: snd(f"ai/ho-brush-0{1 + k % NBRU}", hp=250, t=t, db=(-10, -13)[k % 2] + (2 if c("chest") < t < c("chest", 1) else 0), rate=(1.0, 1.15)[k % 2], pan=(-.45, .4)[k % 2], rm=.05, to=t + (.5 if c("chest") < t < c("chest", 1) else .28), log="brush-on-skin")
    t += .31; k += 1
snd("ai/iz-cloth-03", S(18, .9), -18, pan=.4, log="sleeve"); snd("ai/vl-drip-05", F(18, "B", .1), -17, rate=1.2, pan=.4, log="ink-bowl"); snd("ai/s2-happy-05", c("chest", 1, .05), -13, pan=.4, log="boy-gapes")
snd("ai/iz-cloth-02", S(19, .35), -20, (.3, .6), lp=2500, pan=.7, rm=.4, log="priest-ties-his-bag"); snd("ai/ho-brush-01", c("tickle"), -8, hp=250, pan=.2, log="brush-on-the-ear"); snd("ai/iz-cloth-04", c("tickle", 0, .05), -11, log="he-jumps")
a19 = VE("L19", .02); snd("ai/ho-laugh-01", c("tickle", 0, .04), -3, (0, .9), .78, rm=.06, to=W("L19", 0) - .01, fo=.05, log="hoichi-laughs"); snd("ai/ho-laugh-01", a19, -3, rate=.78, rm=.06, to=W("L20", 0) - .01, fo=.05, log="hoichi-laughs"); snd("ai/ho-boylaugh-01", c("tickle", 0, .12), -6, pan=.4, rm=.06, to=W("L19", 0) + .1, fo=.1, log="boy-laughs"); snd("ai/ho-boylaugh-01", a19 + .05, -5, pan=.4, rm=.06, to=W("L20", 0) - .01, fo=.05, log="boy-laughs")
snd("ai/ho-laugh-02" if LAF > 1 else "ai/ho-laugh-01", VE("L20", .02), -6, rate=.78, rm=.06, to=S(21, .1), fo=.2, log="hoichi-laughs"); snd("ai/iz-cloth-03", c("wave"), -12, pan=.4, log="he-waves-it-off")
for i, o in enumerate((0, .3, .62, .9)): snd(f"ai/ho-brush-0{1 + i % NBRU}", c("cheek", 0, o), -8, hp=250, pan=.15, rm=.05, to=c("cheek", 0, o + .3), log="brush-on-cheek")
for i in range(4): snd("real/steps-gravel-01", S(21, .05 + .3 * i), -17, (2.6 + .5 * i, .3), lp=4500, pan=.7, rm=.35, log="man-runs-to-the-gate")
snd("ai/iz-cloth-04", c("jumpUp"), -10, pan=.1, log="boy-jumps-up"); snd("real/floorboards-02", c("jumpUp", 0, .03), -13, (1.22, .2), log="board")
for i in range(7): snd("real/barefoot-run-01", c("jumpUp", 0, .2 + .27 * i), -7 - 2.2 * i, ((.0, .14), (.62, .1), (.94, .1), (1.25, .1), (1.86, .13), (2.17, .1), (2.78, .1))[i], pan=.1 * i, rm=.1 + .06 * i, log="bare-feet-run-off")
snd("ai/wooden-gate-01", c("gateShut", 0, -.42), -10, (.3, .4), .85, pan=.35, rm=.3, log="gate-creaks"); snd("real/door-slam-real-02", c("gateShut"), -1, rate=.85, pan=.35, rm=.35, log="gate-shuts"); snd("ai/bs-latch-01", c("gateShut", 0, .16), -9, pan=.35, rm=.3, log="gate-latch")
for i, o in enumerate((.34, .60, .84)): snd("real/steps-gravel-01", c("gateShut", 0, o), -21, (.3 + .5 * i, .3), lp=2500, pan=.5, rm=.5, log="they-walk-away")
bed("real/wind-grass-01", NC, S(22), -42, .2, .1, 1200, 200)
# 22: the drop, the brush, the run
bed("real/wind-grass-01", S(22), S(23), -30, .05, .05, 3000, 300); ft = ((.0, .14), (.31, .16), (.67, .1), (.98, .2), (1.32, .1), (1.65, .14))
k, t = 0, S(22, .1)
while t < c("drop") - .05: snd("real/barefoot-run-03", t, -7, ft[k % 6], 1.1, pan=.12 * (-1) ** k, log="bare-feet-on-the-path"); snd("real/steps-gravel-01", t, -18, (2.6 + .3 * k, .15), log="path"); t += .27; k += 1
drip(c("drop"), 0, 0, rm=.05, wood=False); snd("ai/vl-drip-08", c("drop", 0, .01), -6, rate=.8, log="ink-on-his-foot"); snd("ai/iz-handrub-01", c("ownEar"), -17, (.5, .25), log="hand-to-his-ear"); snd("ai/s2-scared-03", c("ownEar", 0, .04), -10, to=W("L22", 0) - .01, log="boy-gasps")
snd("real/wood-clatter-01", c("brushFalls", 0, .06), -5, rate=1.5, log="brush-falls"); k, t = 0, F(22, "B")
while t < E(22) - .05: snd("real/barefoot-run-03", t, -2, ft[k % 6], 1.25, pan=.15 * (-1) ** k, log="he-runs-back"); snd("real/steps-gravel-01", t, -13, (3.8 + .3 * k, .14), log="path"); t += .165; k += 1
snd("ai/s2-scared-05", F(22, "B", .05), -10, log="boy-breath")
# 23-28: he is back. The water is his clock
bed("real/wind-grass-01", S(23), S(28), -35, .1, .3, 2200, 200); TD = c("snap", 0, -.12); clock(S(23, .12), TD, 1.25, -4, .62, pan=.12)
snd("ai/wooden-gate-02", S(23, .05), -17, (.3, .7), .8, 2500, None, .4, .6, log="gate-far"); snd("ai/ho-ironstep-01", c("samThere"), -12, lp=1800, pan=.3, rm=.7, log="iron-step-far"); armor(c("samThere", 0, .15), -15, 0, .3, rm=.7, lp=2200); snd("ai/s2-scared-02", S(23, .3), -13, to=S(23, .58), log="his-breath-stops"); snd("ai/torch-flame-01", S(23, .5), -20, (0, .9), fi=.1, fo=.3, pan=-.4, log="lamp-flame-bends") if os.path.exists(f"{AI}/torch-flame/torch-flame-01.wav") else 0
snd("ai/ho-ironstep-02" if NSTP > 1 else "ai/ho-ironstep-01", S(24, .04), 0, rm=.15, log="iron-step-on-the-porch"); snd("real/floorboards-02", S(24, .1), -5, (1.22, .3), .7, log="boards-under-him"); armor(S(24, .32), -6, 1, .1); snd("ai/iz-drool-04", c("waterStop", 0, -.4), -12, rate=.8, pan=.2, log="water-in-his-mouth")
n = c("waterStop") - S(24, .15); snd("real/stream-02", S(24, .15), -8, (3.0, n + .1), .85, 3500, 150, (.3, 0), .1, .25, .09, env=([0, n * .6, n], [.4, 1, 1.1]), at="raw", log="black-water-over-boards"); snd("ai/hr-drip-drain-07", c("waterStop", 0, .03), -10, rate=.8, log="water-stops")
for i, (o, d) in enumerate(((.0, .42), (.72, .30), (1.06, .16))): snd(f"ai/ho-crab-0{1 + i % NCRB}", c("crab", 0, o), -4, hp=200, pan=(-.4 + .3 * i, -.1 + .3 * i), rm=.04, to=c("crab", 0, o + d), log="crab-on-his-hand")
snd("real/flesh-squelch-02", c("crab", 0, .55), -15, rate=1.4, log="crab-opens-its-mouth"); wetbreath(F(24, "B", .1), -14, 0, 0, to=S(25))
for i, o in enumerate((.05, .27)): snd("real/barefoot-run-03", S(25, o), -7, ft[i], 1.2, rm=.2, log="the-boy-stops")
BP = [(.35, "1"), (.72, "4"), (1.12, "5")]
for o, q in BP: snd(f"ai/s2-scared-0{q}", S(25, o), -8, to=S(25, o + .36), log="boy-out-of-breath")
snd("ai/s2-scared-03", c("mouthOpens", 0, .02), -5, to=c("mouthOpens", 0, .65), log="boy-draws-breath-to-shout"); snd("ai/iz-kiss-01", c("lipsPart", 0, .05), -20, rm=0, log="his-lips-part") if os.path.exists(f"{AI}/iz-kiss/iz-kiss-01.wav") else 0
snd("ai/s2-scared-05", c("handsOver", 0, -.12), -4, to=c("handsOver", 1, -.06), fo=.01, log="breath-cut-off"); snd("real/hand-pat-03", c("handsOver", 1, -.07), -2, rate=.75, log="hands-over-his-mouth"); snd("ai/iz-cloth-03", c("handsOver"), -12, log="sleeves")
for o in (.12, .42, .7): heart(c("handsOver", 1, o - .05), -5)
armor(S(26, .08), -6, 2, (.3, 0)); snd("real/leather-rub-01", S(26, .15), -13, (1.88, .85), .65, pan=.1, log="armour-cords"); armor(c("headTurn", 0, .1), -8, 3, 0, to=c("foundEars")); snd("real/metal-clank-01", c("foundEars"), -9, (2.92, .12), .6, 3500, log="he-stops"); snd("ai/iz-drool-02", VE("L26", -.35), -6, (1.43, .47), .8, log="water-from-mouth"); snd("real/splash-small-02", VE("L26", .05), -9, rate=1.1, lp=5000, log="water-on-boards")
snd("ai/iz-handrub-01", c("handsUp"), -17, (.4, .5), .8, 5000, log="his-hands-start-up")
glove(c("earOne", 0, .05), -3, 0, .55, rate=.8, rm=.04, to=c("earOne", 1, .1)); snd("real/leather-rub-01", c("earOne", 0, .15), -12, (.37, .3), .8, pan=.55, rm=0, log="glove-closes-gently"); snd("ai/iz-stickyfold-03", c("earOneAway"), -13, rate=.6, lp=2000, pan=.6, rm=0, log="taken")
glove(c("earTwo", 0, .03), -3, 1, -.55, rate=.85, rm=.04, to=c("earTwo", 1, .12)); snd("real/leather-rub-01", c("earTwo", 0, .1), -12, (.84, .25), .8, pan=-.55, rm=0, log="glove-closes-gently"); snd("ai/iz-stickyfold-03", c("earTwoAway"), -13, rate=.62, lp=2000, pan=-.6, rm=0, log="taken")
npg = min(2, cnt("ho-peg")); PEG = [(S(27, .35), .7), (S(27, 1.2), .6), (S(27, 1.9), .55), (S(27, 2.5), .5), (S(28, -.15), .5), (S(28, .28), .27)]
for i, (t, d) in enumerate(PEG): snd(f"ai/ho-peg-0{1 + i % npg}", t, -13 + 1.6 * i, rate=.9 + .09 * i, pan=.05, rm=.05, fi=.03, to=min(t + d, SNAP - .005), log="peg-creaks-tighter")
for t in (S(28, .12), S(28, .30), S(28, .44)): snd("ai/re-bamboo-creak-04", t, -10, rate=1.3, to=SNAP - .004, log="wood-creaks")
snd("ai/ho-snap-01", SNAP, 9, rm=0, fi=.0003, to=QUIET, log="SNAP"); snd("ai/re-bamboo-snap-02", SNAP, 5, rm=0, fi=.0003, log="SNAP"); snd("real/stick-snap-02", SNAP, 4, (.2, .3), .8, rm=0, fi=.0003, log="SNAP"); snd("ai/hs-biwa-scrape-01", SNAP + .002, 5, (.0, .3), .8, rm=0, fi=.0003, log="SNAP-string-whips"); snd("real/thump-wood-02", SNAP, 5, rate=.8, rm=0, fi=.0003, log="SNAP-lute-body")
# 33-38: only what comes from there: the sea, many people breathing, the samurai
b36 = S(36); near = ([0, .8, S(34) - BACK - .12, S(34) - BACK + .06, b36 - BACK, b36 - BACK + 1.5, 99], [.05, .16, .34, 1, 1, .45, .4])
bed("real/waves-calm-03", BACK, END + .4, -19, .5, .1, 6000, env=near); bed("real/waves-calm-01", BACK, S(34, .1), -29, .5, .15, 900)
for i in range(9): t = BACK + .35 + 1.15 * i; v = -20 if t < S(34) - .2 else -11; (snd(f"real/breath-slow-0{1 + i % 2}", t, v, ((3.2, 1.7), (.06, 1.5), (6.4, 1.7))[i % 3], .78 + .12 * (i % 3), 900 if v < -15 else 3000, 150, (-.7, .6, -.2, .4, 0)[i % 5], .4, .35, .6, log="the-dead-breathe"), snd(f"real/breath-slow-0{2 - i % 2}", t + .13, v - 2, ((.06, 1.5), (3.2, 1.7))[i % 2], .7, 900 if v < -15 else 2500, 150, (.7, -.5, .2)[i % 3], .4, .35, .6, log="the-dead-breathe")) if t < b36 - 1.0 else 0
armor(c("kneel"), -5, 4, (.4, .1)); snd("real/steps-mud-01", c("kneel", 0, .28), -8, (3.87, .39), .7, pan=.15, log="he-kneels"); snd("ai/iz-drool-04", c("kneel", 1, -.05), -10, rate=.85, pan=-.2, log="water-in-his-mouth"); snd("real/bubbles-01", W("L32", 0, .52), -12, (2.1, .4), 1.1, 2500, pan=-.3, rm=0, log="bubbles"); wetbreath(VE("L32", .04), -9, 1, -.35, to=S(36, .15))
# 38 the closing glove: one string, and no iron
lute("D3", c("close", 0, .02), .5, 2.5, pan=.1, buzz=1.3)

# ================================================================ THE VOICES
ORDER = sorted(LN, key=lambda i: LN[i]["at"])
BAND = lambda x: np.stack([filt(q, 300, 4000, 6) for q in x])
box = lambda x, sec, w, lo=180, hi=2600, seed=3: x + room(x, sec, lo, hi, .004, seed) * w
OFFS = {"L23": -4.0, "L24": 1.5, "L26": -.5, "L27": -1.0, "L32": 1.0, "L22": 1.0, "L01": .5, "L35": 0, "L15": -1}
gur = np.concatenate([dec(path("real/gurgle-throat-02"))[int(.7 * SR):int(4.5 * SR)], dec(path("ai/iz-drool-04"))[int(.2 * SR):int(1.4 * SR)], dec(path("real/bubbles-02"))[int(.5 * SR):int(5 * SR)]]); gur = filt(gur, 350, 4200, 2); gur /= np.sqrt(np.convolve(gur ** 2, np.ones(4410) / 4410, "same")) + 2e-3
VOX, WETV = {}, np.zeros((2, NB), np.float32)
for i in ORDER:
    x = dec(f"{VO}/{i}.wav").copy(); x[:220] *= np.linspace(0, 1, 220); x[-220:] *= np.linspace(1, 0, 220); x = filt(x, 70, None, 2); who = LN[i]["who"]; pan = 0.0
    if i == "L23": x = filt(x, 220, 3200, 2)
    if i == "L32": x = x + .35 * filt(x, 90, 260, 2) + .35 * filt(x, 3500, 9000, 2); pan = -.32
    y = np.zeros((2, len(x) + int(.9 * SR)), np.float32); a = (pan + 1) * np.pi / 4; y[0, :len(x)] = x * np.cos(a) * 1.414; y[1, :len(x)] = x * np.sin(a) * 1.414
    if i == "L23": y = box(y * .8, .9, .75, 250, 2400)                    # over the garden
    elif i in ("L03", "L06", "L24", "L26", "L27"): y = box(y, .22, .30)   # the wood of the porch
    elif i in ("L14", "L15"): y = box(y, .30, .16, 300, 4000)             # open air, stones
    elif i in ("L16", "L19", "L20", "L21", "L22"): y = box(y, .18, .14)
    n = int((LN[i]["voEnd"] - LN[i]["at"] + .05) * SR); g = dbl(-21 + OFFS.get(i, 0)) / np.sqrt((BAND(y)[:, :n] ** 2).mean()); y = y * g; t0 = LN[i]["at"]; VOX[i] = (int(round(t0 * SR)), y, n)
    if who == "S":   # water in the throat: real gurgling that swells and falls with his words, always far under them
        e = np.sqrt(np.convolve(y.mean(0) ** 2, np.ones(1200) / 1200, "same")); e = np.maximum.accumulate(e[::-1] * 0)[::-1] + e; o = (int(i[1:]) * 7919) % (len(gur) - 8 * SR if len(gur) > 8 * SR else 1); w = np.resize(np.roll(gur, -o), len(e)); w = w * e * dbl({"L32": -15, "L23": -19}.get(i, -13)); put_i = int(round(t0 * SR)); WETV[0, put_i:put_i + len(w)] += w * np.cos(a) * 1.414; WETV[1, put_i:put_i + len(w)] += w * np.sin(a) * 1.414
        if i in ("L03", "L06", "L24", "L26"): snd("ai/iz-drool-01", VE(i, .03), -14, (.8, .5), .85, 3500, None, .05, log="water-in-his-mouth")

# ================================================================ THE MIX -> premaster.wav, stems, tables.json
flush(); mus = MIXED[:, :NS]; tm = np.arange(NS) / SR
sfx = (BUS["sfx"] + room(BUS["sroom"], .7, 200, 4500, .012, 7))[:, :NS]; vw = WETV[:, :NS]
hush = np.where((tm >= QUIET - .04) & (tm < BACK - .06), np.clip((QUIET - tm) / .04, 0, 1), 1).astype(np.float32); hush *= np.clip((END - tm) / .012, 0, 1).astype(np.float32); mus *= hush; sfx *= hush; vw = vw * hush
# music level: a curve by scene (dB), so that the tune is big where it leads and small where it waits
LV = [(0, 0), (S(5), 0), (S(5) + .01, 3), (S(7), 3), (S(7) + .01, 1), (S(8), 4), (T8, 4), (T8 + .01, 3), (S(9), 4), (S(10) - .01, 4), (S(10), 3.5), (S(11), 3.5), (S(11) + .03, 3), (S(12), 2), (S(13), 1), (S(13) + .02, 4), (z15, 3), (S(16) - .01, 2), (S(16), -4), (S(17), -4), (S(17) + .05, 2), (S(18), 1), (S(23), 1), (S(23) + .05, 3), (S(27), 3), (S(27) + .05, 1), (SNAP - .02, 0), (SNAP, 0), (BACK, 1), (S(34), 2), (S(36), 3), (END, 5)]
mus *= dbl(np.interp(tm, *zip(*LV))).astype(np.float32) * dbl(float(os.environ.get("MUS_DB", 0))); sfx = sfx * dbl(float(os.environ.get("SFX_DB", 5)))
voice = np.zeros((2, NS), np.float32)
for i in ORDER: k, y, n = VOX[i]; m = min(y.shape[1], NS - k); voice[:, k:k + m] += y[:, :m]
dead = (tm >= QUIET) & (tm < BACK - .06)
rest = mus + sfx + vw; mid = BAND(rest); out_ = rest - mid; vb = BAND(voice); MARGIN = 6.8
depth = {i: 0.0 for i in ORDER}; ms = lambda x, a, b: float((x[:, a:b] ** 2).mean()) + 1e-13
def smooth(d, w): cs = np.concatenate([[0], np.cumsum(np.pad(d, w, mode="edge").astype(np.float64))]); return (cs[2 * w:2 * w + NS] - cs[:NS]) / (2 * w)
STP = lambda x: 10 * np.log10(np.maximum(smooth((x ** 2).mean(0), int(.09 * SR)), 1e-13)); vst, rst = STP(vb), STP(mid)
LEAD = {"L08", "L10", "L13", "L30", "L31", "L33", "L34", "L35"}   # lines that ride on the tune: the music breathes less under them
def duck(sc):   # only where the rest really stands in the way of a word, and only as deep as needed there; + a little for the whole line until the rule holds
    d = np.zeros(NS)
    for i in ORDER:
        a, b = max(0, int((LN[i]["at"] - .05) * SR)), int((LN[i]["voEnd"] + .06) * SR); lv = 10 * np.log10(ms(vb, int(LN[i]["at"] * SR), int(LN[i]["voEnd"] * SR))); need = rst[a:b] - np.maximum(vst[a:b], lv - (1.5 if i in LEAD else 5)) + MARGIN + depth[i]; d[a:b] = np.maximum(d[a:b], np.maximum(need, 0))
    h = int(.06 * SR); q = d[:NS // 64 * 64].reshape(-1, 64).max(1); k = h // 64; q = np.max([np.roll(q, j) for j in range(-k, k + 1, 4)], axis=0); d = np.append(np.repeat(q, 64), np.zeros(NS - NS // 64 * 64)); return dbl(-smooth(d, int(.07 * SR)) * sc).astype(np.float32)
MR = {}
for it in range(9):   # the speech band goes down as far as the words need it, the lows and highs only a third as far: the drums and the air stay
    gm, go = duck(1.0), duck(.35); rb = BAND(mid * gm + out_ * go); bad = 0
    for i in ORDER:
        a, b = int(LN[i]["at"] * SR), int(LN[i]["voEnd"] * SR); MR[i] = 10 * np.log10(ms(vb, a, b) / ms(rb, a, b))
        if MR[i] < MARGIN - .1: depth[i] += MARGIN - MR[i] + .3; bad = 1
    if not bad: break
depth = {i: float(-20 * np.log10(gm[int(LN[i]["at"] * SR):int(LN[i]["voEnd"] * SR)].min())) for i in ORDER}
def ducked(x): m = BAND(x); return m * gm + (x - m) * go
M_, X_, W_ = ducked(mus), ducked(sfx), ducked(vw); pre = M_ + X_ + W_ + voice; pre[:, dead] = voice[:, dead]
import wave
def save(n, x): w = wave.open(f"{OUT}/{n}.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x.T, -1, 1) * 32767).astype("<i2").tobytes()); w.close()
pk = float(np.abs(pre).max()); g = min(1, .98 / pk)
for n, x in (("premaster", pre), ("music", M_), ("sfx", X_ + W_), ("voice", voice)): save(n, x * g)
json.dump(dict(gain=g, quiet=QUIET, back=BACK, snap=SNAP, margin=MR, depth=depth, dead=[float(np.abs(M_[:, dead]).max()), float(np.abs((X_ + W_)[:, dead]).max())], tune=[[t, m, "far"] for t, m, d, p in tune(Q0, BEAT, False, 0, 13)] + [[t, m, "warm"] for t, m, d, p in tune(R0, BEAT, True, 0, 11.5)] + [[t, m, "dark"] for t, m, d, p in tune(c("battle"), bt, False, 0, 8)] + [[t, m, "eve"] for t, m, d, p in tune(S(5), .60, True, 0, 6, until=c("luteStops") - .05)] + [[t, dance(t, m), "dance"] for t, m, d, p in tune(D0, BEAT, True, 0, 16)]), open(f"{OUT}/tables.json", "w"))
SC.sort(key=lambda s: s["t"]); json.dump(SC, open(f"{OUT}/sfx_cues.json", "w")); json.dump(MC, open(f"{OUT}/music_cues.json", "w")); print(f"score.py: {len(MC)} notes, {len(SC)} sound cues, premaster peak {20 * np.log10(pk):.1f} dB")
