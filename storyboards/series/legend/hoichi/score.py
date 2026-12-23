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
GATES = []   # (stop, first moment of the next music, fade s, buses): a dead cut of everything that still rings
def stop(t, to=None, fade=.03, buses=("near", "orch", "hall", "far")): GATES.append((t, to if to else t + fade + .01, fade, buses))

# ================================================================ THE SCORE
DK = [m for _, m, _, _ in tune(0)]
# 1-4 the porch: one held note, then single low notes of DARK far apart; low strings creep a half tone; a last step down as the ears are found
lute("D4", 0.0, .85, 4.0); lute("D3", 0.012, .7, 4.0, buzz=.7)
lute("Eb3", c("slide", 0, .55), .55, 2.6); lute("D3", VE("L02", .07), .6, 2.6); lute("A2", c("jump", 0, -.02), .75, 2.6); lute("Bb2", VE("L04", .02), .5, .6)
bow("vc", "D3", S(3, .05), S(4, .1), .5, (.25, .9), .5, .3, .2, gl=([0, .9, 2.2], [0, .1, 1.0])); bow("cb", "D2", S(3, .3), S(4), .45, (.3, .9), .5, .3, -.2)
bow("vc", "Eb3", S(4), S(5, -.12), .55, (.7, .9, 1.25), .1, .1, .2); bow("cb", "D2", S(4), S(5, -.12), .55, (.7, 1.2), .1, .1, -.2); bow("vct", "A2", S(4, .9), S(5, -.12), .30, (.2, 1.0), .5, .1, .4)
stop(S(5, -.1), S(5, -.03), .06)
# 5 the same tune, WARM, alone, dry, happy: open low strings on the off beats, small rakes into the long notes
for t, m, d, p in tune(S(5, .0), .60, True, 0, 6, until=c("luteStops") - .05):
    lute(m, t, .72, 1.6, bend=([0, .05, .2], [-60, 0, 0]) if d > .5 and p else None)
    if d >= .55: lute(m, t + .30 if d < .8 else t + .60, .4, .9)
for k in range(10):
    t = S(5) + .3 * k
    if t < c("luteStops") - .05: lute(("D3", "A2", "D3", "G2")[k // 2 % 4] if k % 2 == 0 else ("A3", "D3")[k // 2 % 2], t + .004, .42 if k % 2 == 0 else .28, .7, g=.7, pan=.06)
stop(c("luteStops"), c("luteStops", 0, .08), .022)
# 7 the walk: a slow low drum on each iron step, the first four notes of the tune on a low string
STEP = [S(7, .12 + .9 * k) for k in range(4)]
for i, t in enumerate(STEP): taiko(t, .85 if i % 2 == 0 else .62, 1.25, 1.6, .25, lp=2500)
for (a, n, d) in ((.12, "D3", 1.28), (1.47, "Eb3", .40), (1.92, "D3", .86), (2.82, "A2", .75)): bow("vc", n, S(7, a), S(7, a + d), .62, (.7, 1.0, .75), .10, .22, .1, True); bow("cb", nn(n) - 12, S(7, a), S(7, a + d), .42, (.7, 1.0, .7), .12, .22, -.15)
# 8 the hall he imagines: sho, and plucked silk strings as each gold line is drawn; the tear takes it all away
T8 = c("tear"); sho(S(8, -.15), T8, .95, .7, .05, sw=(.5, 1.0, 1.15))
for k, (n, o) in enumerate((("D5", 0), ("A5", .14), ("E5", .9), ("B5", 1.04), ("A5", 1.16), ("F#5", 1.86), ("D6", 2.0), ("B5", 2.12), ("A5", 2.75), ("E6", 2.89), ("D6", 3.01), ("F#6", 3.5), ("E6", 3.62), ("D6", 3.72), ("A5", 3.82), ("F#5", 3.92))):
    if S(8, .2 + o) < T8: pluck("tranh", n, S(8, .2 + o), .30, 1.6, (-.45, .4, 0)[k % 3], "hall")
bow("va", "D4", S(8, .2), T8, .22, (.3, 1), .6, .03, -.3, bus="hall"); bow("va", "A4", S(8, .5), T8, .20, (.3, 1), .6, .03, .3, bus="hall"); stop(T8, T8 + .02, .012, ("near", "orch", "hall", "far"))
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
stop(S(11), S(11, .03), .03, ("orch", "hall"))
rake(S(11, .02), (50, 55), .7); lute("D4", S(11, .03), .8, 1.6)
z = W("L11", 4, .30); u = (z - S(11, .45)) / 4.0
for n, o, v in (("Eb4", 0, .6), ("G3", 1, .55), ("A3", 2, .7), ("A3", 2.9, .35), ("A3", 3.35, .28)): lute(n, S(11, .45) + o * u, v, 1.1)
stop(z, S(12, -.005), .05)
# 12 the tune slow, on one string; the low strings hold it, and lean into the wrong half tone as the dead hand lies on his sleeve
for t, m, d, p in tune(S(12, .02), BEAT, False, 0, 8, until=E(12) - .1): lute(m, t, .5, 2.6, bend=([0, .09, .5, .7, .9], [-85, 0, 0, 22, 0]) if d > .9 else None, buzz=.7)
bow("vc", "D3", S(12), S(12, 2.6), .42, (.4, .9, .8), .5, .4, .25); bow("va", "A3", S(12, .3), S(12, 2.6), .3, (.3, .8), .6, .4, -.3); bow("cb", "Bb1", S(12, 2.4), c("deadHand"), .42, (.5, .9), .3, .3); bow("vc", "F3", S(12, 2.4), c("deadHand"), .35, (.5, .9), .3, .3, .25)
bow("cb", "A1", c("deadHand"), E(12), .6, (.5, 1.0), .12, .1); bow("vc", "Eb3", c("deadHand"), E(12), .42, (.4, 1.0), .15, .1, .25, gl=([0, .6, 1.2], [0, 0, -.9])); bow("va", "Bb3", c("handCloses"), E(12), .4, (.4, 1.1), .1, .1, -.3)
stop(E(12), S(13, .01), .05, ("near", "orch"))
# 13-15 far away through the rain he plays the second half, 14 near: the last note struck faster and faster for a row of stones; the hand stops it
z15 = c("turnHeads", 0, -.6); b13 = (z15 - S(13, .06)) / 8.0; N14 = S(14)
for t, m, d, p in tune(S(13, .06), b13, False, 8, 16, until=z15):
    f = "far" if t < N14 - .05 else "near"
    if d > 1.2: faster(m, t, z15 - t, .75, 11, .84, bus=f, ring=1.2); lute(m - 12, t, .6, 2.4, bus=f)
    else: lute(m, t, .75, 1.8, bus=f)
stop(z15, z15 + .06, .03)
TH = [c("turnHeads", 0, .04 + o) for o in (0, .50, .93, 1.28)]
for i, t in enumerate(TH): taiko(t, .75 + .14 * i, 1.35 - .05 * i, 1.4, .15, (-.3, .3, -.15, .15)[i], lp=1400); bow("cb", 38 + i, t, t + .34, .55 + .12 * i, (1, .5), .02, .2, (-.3, .3, -.15, .15)[i]); bow("vct", 50 + i, t, t + .3, .26 + .09 * i, (1, .4), .02, .15, (.3, -.3, .15, -.15)[i])
# 16 run
k, t = 0, S(16)
while t < E(16) - .04: taiko(t, (1.2, .6, .9, .6)[k % 4], .95 if k % 4 == 0 else .72, .7, .9, (-.3, .3)[k % 2]); lute(("D3", "Eb3")[k // 4 % 2], t, .8, .3, g=.8); t += .155 - .0042 * k; k += 1
for n, a, p in (("Eb3", 0, -.4), ("D3", 0, .4), ("Ab3", .45, -.2), ("A3", .8, .3)): bow("vct", n, S(16, a), E(16), .8, (.8, 1.3), .03, .05, p)
bow("vlt", "Eb5", S(16, .3), E(16), .5, (.4, 1.3), .1, .05, 0); stop(E(16, -.02), E(16, .02), .03)
# 17 one low string that leans on a half tone
bow("vc", "D3", F(17, "B", .25), E(17, -.1), .52, (.25, .9, .7, 1.0), .5, .1, .1, gl=([0, .8, 1.1, 1.9, 2.15, 2.6], [0, 0, 1, 1, 0, 0])); bow("cb", "D2", F(17, "B", .9), E(17, -.1), .40, (.2, .9), .5, .1, -.1); stop(E(17, -.05), S(18, -.02), .04)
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
bow("vlt", "D4", F(22, "B"), E(22), .45, (.5, 1.2), .03, .04, 0); stop(E(22), E(22, .06), .04)
# 23-26 dread by half tones, with holes in which only the water is left; one high string until the hands close the mouth
bow("cb", "D2", c("samThere", 0, -.1), VE("L23", .25), .62, (.2, 1.0, .3), .5, .5, 0); bow("vc", "A2", c("samThere"), VE("L23", .2), .34, (.2, .9, .3), .5, .5, .3)
bow("cb", "Eb2", S(24, .0), c("waterStop", 0, .1), .72, (.5, 1.1, .8), .08, .25, -.1, True); bow("vc", "Bb2", S(24), c("waterStop", 0, .1), .46, (.4, 1.1), .1, .25, .3); bow("vct", "A2", S(24, .1), c("waterStop"), .34, (.2, 1.0), .2, .2, -.4)
taiko(S(24, .02), .9, 1.6, 2.0, .15, lp=900)
hi = c("handsOver", 1, -.06); bow("vn", "D6", c("seesIt"), hi, .34, (.12, .6, 1.25), .5, .02, -.1, gl=([0, 1.0, hi - c("seesIt")], [0, 0, 1.0])); bow("vlt", "A5", c("mouthOpens"), hi, .22, (.15, 1.2), .4, .02, .3); bow("vn", "A6", c("lipsPart"), hi, .14, (.3, 1.2), .15, .02, .2); stop(hi, hi + .05, .02)
bow("cb", "E2", S(26, .05), c("headTurn", 1, -.05), .6, (.4, 1.0), .3, .15, 0); bow("vc", "B2", S(26, .3), c("headTurn", 1, -.05), .36, (.3, 1.0), .3, .15, .3)
bow("cb", "F2", c("foundEars"), c("foundEars", 0, .95), .8, (1.0, .5, .1), .03, .4, 0, True); bow("vct", "E3", c("foundEars"), c("foundEars", 0, .75), .5, (1.0, .15), .03, .3, .3); taiko(c("foundEars"), .8, 1.7, 1.8, .1, lp=700)
# 27-28 one string of his lute is wound tighter and tighter: struck again and again, each stroke climbs on from the last
def pitch(t): u = np.clip((t - S(27, .15)) / (SNAP - S(27, .15)), 0, 1); return 50 + 5 * u + 14 * u ** 3
t, d = S(27, .15), .78
while t < SNAP - .03:
    r = min(d * 1.25, SNAP - t); q = np.linspace(0, r, 12); u = (t - S(27)) / (SNAP - S(27)); lute(50, t, .42 + .45 * u, max(r, .15), bend=(list(q), [100 * (float(pitch(t + s)) - 50) for s in q]), buzz=1.2, click=.6 + .4 * u, g=.8 + .35 * u); t += d; d = max(.085, d * .84)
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
