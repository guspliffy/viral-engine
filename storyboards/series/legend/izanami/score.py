#!/usr/bin/env python3
# Izanami, the wrong hand: the score + the sound effects, placed by cue name (timing.json) -> OUTDIR/music.wav (mono), OUTDIR/sfx.wav (stereo),
# OUTDIR/sfx_cues.json (every sound effect: t, id, file, gain), OUTDIR/music_cues.json.   python3 -I score.py REPO TIMING.json OUTDIR
# MUSIC BELIEVES WHAT HE BELIEVES, THE SOUNDS TELL THE TRUTH.
# Instruments are real samples: the koto = single plucks cut from koto-source.wav (as two-mouths tune.py), flute / shakuhachi, sho (reed organ +
# accordion), oboe (the hichiriki), strings, cello, contrabass and taiko = the GM sound font TimGM6mb.sf2 of pip pretty_midi, read by the small SF2
# reader below (no synth library needed); plus ai/jg-taiko. No oscillator carries any melody. Deterministic: no random, no clock.
# THE LOVE TUNE (beat 0.6 s, D yo scale), 16 beats: A4 1.5 B4 .5 D5 1 B4 1 A4 1 G4 .5 E4 .5 G4 2 | E4 1 G4 .5 A4 .5 B4 1 A4 1 G4 .5 E4 .5 D4 3
# SAD = E -> Eb and B -> Bb (every note from the time `flat`). Sound files: assets/sfx/ai/iz-*/ (soundgen, recipes-izanami.json).
import sys, os, json, struct, wave, glob
import numpy as np

REPO, TJF, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
TJ = json.load(open(TJF)); C = TJ["cues"]; LN = TJ["lines"]; SH = TJ["shots"]
SR = 44100; END = TJ["end"]; NS = int(round(END * SR)) + SR
os.makedirs(OUT, exist_ok=True)
_s = [20261222]
def rnd():  # seeded LCG in [0,1)
    _s[0] = (_s[0] * 1103515245 + 12345) & 0x7FFFFFFF; return _s[0] / 2147483648.0
dbl = lambda d: 10 ** (d / 20)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
NOTE = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
def nn(s): return NOTE[s[0]] + (1 if s[1] == "#" else -1 if s[1] == "b" else 0) + 12 * (int(s[-1]) + 1)

# ---------------------------------------------------------------- SF2 reader (presets -> zones -> samples; looped or not)
class SF2:
    def __init__(s, p):
        d = open(p, "rb").read(); pos = 12; self_ch = {}
        while pos < len(d):
            t, n = d[pos:pos + 4], struct.unpack("<I", d[pos + 4:pos + 8])[0]
            if t == b"LIST":
                typ = d[pos + 8:pos + 12]; q = pos + 12
                while q < pos + 8 + n:
                    t2, n2 = d[q:q + 4], struct.unpack("<I", d[q + 4:q + 8])[0]; self_ch[t2] = d[q + 8:q + 8 + n2]; q += 8 + n2 + (n2 & 1)
            pos += 8 + n + (n & 1)
        s.smpl = np.frombuffer(self_ch[b"smpl"], dtype="<i2").astype(np.float32) / 32768.0
        def recs(k, size): b = self_ch[k]; return [b[i:i + size] for i in range(0, len(b) - size + 1, size)]
        s.phdr = [(struct.unpack("<20sHHH", r[:26])) for r in recs(b"phdr", 38)]
        s.pbag = [struct.unpack("<HH", r) for r in recs(b"pbag", 4)]
        s.pgen = [(struct.unpack("<H", r[:2])[0], r[2:4]) for r in recs(b"pgen", 4)]
        s.inst = [struct.unpack("<20sH", r) for r in recs(b"inst", 22)]
        s.ibag = [struct.unpack("<HH", r) for r in recs(b"ibag", 4)]
        s.igen = [(struct.unpack("<H", r[:2])[0], r[2:4]) for r in recs(b"igen", 4)]
        s.shdr = [struct.unpack("<20sIIIIIBbHH", r) for r in recs(b"shdr", 46)]
    @staticmethod
    def _gens(lst, a, b):
        g = {}
        for op, amt in lst[a:b]:
            g[op] = (amt[0], amt[1]) if op in (43, 44) else (struct.unpack("<H", amt)[0] if op in (53, 41) else struct.unpack("<h", amt)[0])
        return g
    def zones(s, prog, key, vel=100, bank=0):
        out = []
        for i, (nm, pr, bk, bg) in enumerate(s.phdr[:-1]):
            if pr != prog or bk != bank: continue
            for j in range(bg, s.phdr[i + 1][3]):
                g = s._gens(s.pgen, s.pbag[j][0], s.pbag[j + 1][0])
                if 41 not in g: continue
                k = g.get(43, (0, 127)); v = g.get(44, (0, 127))
                if not (k[0] <= key <= k[1] and v[0] <= vel <= v[1]): continue
                ii = g[41]; glob_ = None
                for m in range(s.inst[ii][1], s.inst[ii + 1][1]):
                    z = s._gens(s.igen, s.ibag[m][0], s.ibag[m + 1][0])
                    if 53 not in z: glob_ = z; continue
                    zz = dict(glob_ or {}); zz.update(z); k2 = zz.get(43, (0, 127)); v2 = zz.get(44, (0, 127))
                    if k2[0] <= key <= k2[1] and v2[0] <= vel <= v2[1]: out.append(zz)
            break
        return out
SFP = None
for p in [os.environ.get("SF2", ""), os.path.join(OUT, "TimGM6mb.sf2")] + glob.glob("/root/.local/lib/python*/site-packages/pretty_midi/TimGM6mb.sf2") + glob.glob("/usr/lib/python3*/*-packages/pretty_midi/TimGM6mb.sf2") + glob.glob("/usr/local/lib/python3*/site-packages/pretty_midi/TimGM6mb.sf2"):
    if p and os.path.exists(p): SFP = p; break
assert SFP, "TimGM6mb.sf2 not found: pip install pretty_midi, or set SF2="
SF = SF2(SFP)
def res(a, r):  # resample by ratio r (>1 = higher, shorter)
    n = int(len(a) / r); return np.interp(np.arange(n) * r, np.arange(len(a)), a).astype(np.float32)

def sfnote(prog, key, dur, vel=100, att=.03, rel=.25, mod=None, rate_mult=1.0, hold=True):
    """one sampled note: mod = array of pitch ratio factors per output sample (glide, vibrato); looped samples sustain until dur+rel."""
    zs = SF.zones(prog, key, vel)
    if not zs: return np.zeros(int((dur + rel) * SR), np.float32)
    z = zs[0]; sh = SF.shdr[z[53]]; _, st, en, ls, le, rate, pit, corr, _, _ = sh
    root = z.get(58, -1); root = pit if root < 0 else root
    cents = z.get(51, 0) * 100 + z.get(52, 0) + corr
    base = 2 ** ((key - root) / 12 + cents / 1200) * rate / SR * rate_mult
    data = SF.smpl[st:en]; loop = (z.get(54, 0) & 1) and le - ls > 8
    n = int((dur + rel) * SR); r = np.full(n, base) if mod is None else base * mod[:n] if len(mod) >= n else base * np.pad(mod, (0, n - len(mod)), mode="edge")
    pos = np.cumsum(r) - r[0]
    if loop:
        l0, l1 = ls - st, le - st; pos = np.where(pos >= l1, l0 + (pos - l0) % (l1 - l0), pos)
    ok = pos < len(data) - 2; i0 = np.minimum(pos.astype(np.int64), len(data) - 2); f = (pos - i0).astype(np.float32)
    y = (data[i0] * (1 - f) + data[i0 + 1] * f) * ok
    t = np.arange(n) / SR; env = np.minimum(1, t / max(att, 1e-3)); env = np.where(t > dur, env * np.exp(-(t - dur) / (rel / 4.5)), env)
    return (y * env).astype(np.float32)

# ---------------------------------------------------------------- buffers, filters, reverb
M = np.zeros(NS, np.float32)                       # music (mono, dry layers added in place)
WET = np.zeros(NS, np.float32)                      # music layers that go through the hall
SL = np.zeros(NS, np.float32); SRr = np.zeros(NS, np.float32)   # sound effects
TR = {}                                             # tracks for the mix's onset checks
MC = []; SC = []                                    # music / sfx cue logs
def add(buf, a, t, g=1.0):
    i = int(round(t * SR))
    if i >= len(buf) or i + len(a) <= 0: return
    a0 = max(0, -i); b = min(len(a), len(buf) - i); buf[i + a0:i + b] += a[a0:b] * g
def fft_filter(x, lo=None, hi=None):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); m = np.ones(len(f))
    if lo: m *= 1 / (1 + (lo / np.maximum(f, 1e-3)) ** 4)
    if hi: m *= 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * m, len(x)).astype(np.float32)
def noise(n, seed=0):   # seeded by length + seed, never by position: the same note gives the same breath everywhere
    return (np.random.default_rng(12345 + n + 7919 * seed).random(n).astype(np.float32) - .5) * 2
def breath_noise(n, lo=1500, hi=7000, seed=0): return fft_filter(noise(n, seed), lo, hi)
def hall(x, sec=1.5, wet=1.0):
    n = int(sec * SR); rng = np.random.default_rng(42); ir = rng.standard_normal(n).astype(np.float32) * np.exp(-np.arange(n) / (sec * SR / 5.5)).astype(np.float32)
    ir = fft_filter(ir, 120, 4500); ir[:int(.012 * SR)] *= np.linspace(0, 1, int(.012 * SR)); ir /= np.sqrt(np.sum(ir ** 2))
    L = 1 << int(np.ceil(np.log2(len(x) + n))); y = np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L)[:len(x)]
    return (y * wet).astype(np.float32)

# ---------------------------------------------------------------- koto: single plucks of the real koto (koto-source.wav), as two-mouths tune.py
_kp = [p for p in (os.path.join(os.path.dirname(os.path.abspath(TJF)), "koto-source.wav"), "/mnt/project-files/videos/folklore-legend/two-mouths/sound/koto-source.wav") if os.path.exists(p)][0]
_w = wave.open(_kp); _a = np.frombuffer(_w.readframes(_w.getnframes()), np.int16).astype(np.float64) / 32768
def _cut(t, d):
    a = _a[int((t - .02) * SR):int((t + d) * SR)].copy(); e = np.abs(a); on = np.argmax(e > .5 * e[:int(.2 * SR)].max()); a = a[max(0, on - 130):]; a[:44] *= np.linspace(0, 1, 44); return (a / np.abs(a).max()).astype(np.float32)
_tw = [_cut(11.09, 3.0), _cut(3.73, 2.2), _cut(9.22, .9), _cut(10.17, .88)]; _f0 = [351.0, 352.0, 468.0, 524.0]
def koto(m, ring=1.2, tilt=0.0):
    k = min(range(1 if m < 58 else 4), key=lambda i: abs(np.log2(hz(m) / _f0[i])))
    a = res(_tw[k], hz(m) / _f0[k]); n = min(len(a), int(ring * SR)); a = a[:n] * np.linspace(1, 0, n) ** .6
    if tilt: a = fft_filter(a, None, tilt)
    return a

# ---------------------------------------------------------------- the other instruments
def flute(m, dur, g=.5, breath=.5, vib=1.0, att=.07, scoop=-35):
    n = int((dur + .3) * SR); t = np.arange(n) / SR
    mod = 2 ** ((scoop * np.exp(-t / .05) + vib * 9 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, np.maximum(0, t - .25) / .5)) / 1200)
    a = sfnote(77, m, dur, 105, att=att, rel=.3, mod=mod) * .55 + sfnote(73, m, dur, 95, att=att, rel=.3, mod=mod) * .45
    e = np.minimum(1, t / att) * np.where(t > dur, np.exp(-(t - dur) / .06), 1)
    a = a + breath_noise(n, 2200, 8000, m) * e * .035 * breath * (1 + .3 * np.sin(2 * np.pi * 3.1 * t))
    return a * g
def sho(g=1.0, dur=3.0, att=.5, rel=1.0, notes=("A5", "B5", "D6", "E6", "F#6", "A6"), flat=False, lp=7000):
    n = int((dur + rel) * SR); t = np.arange(n) / SR; out = np.zeros(n, np.float32)
    for i, s in enumerate(notes):
        m = nn(s) - (1 if flat and s[0] in "EB" else 0); ph = i * 1.7
        breathe = 1 + .35 * np.sin(2 * np.pi * (.21 + .03 * i) * t + ph)
        v = sfnote(21, m - 12, dur, 90, att=att + .08 * i, rel=rel, mod=2 ** ((np.sin(2 * np.pi * .4 * t + ph) * 4) / 1200)) * .6 + sfnote(20, m - 12, dur, 90, att=att + .1 * i, rel=rel) * .4
        out[:len(v)] += v[:n] * breathe[:len(v)] * .25
    return fft_filter(out, 500, lp) * g
def strings(prog, m, dur, g=.4, att=.5, rel=.8, glide=0.0, trem=0.0, vib=1.0, bow=0.0):
    n = int((dur + rel) * SR); t = np.arange(n) / SR
    mod = 2 ** ((glide * 100 * np.clip(t / max(dur, .1), 0, 1) ** 1.3 + vib * 6 * np.sin(2 * np.pi * 5.6 * t) * np.minimum(1, t / 1.0)) / 1200)
    a = sfnote(prog, m, dur, 100, att=att, rel=rel, mod=mod)
    if trem: a = a * (1 - trem * .5 * (1 + np.sin(2 * np.pi * 9 * t)))
    if bow: a = a + breath_noise(n, 300, 4000) * bow * np.minimum(1, t / att) * np.where(t > dur, np.exp(-(t - dur) / (rel / 4)), 1) * (np.abs(a).max() + .05)
    return (a * g).astype(np.float32)
def reed(m, dur, g=.5, glide=0.0, att=.05, drive=3.0):
    n = int((dur + .25) * SR); t = np.arange(n) / SR
    mod = 2 ** ((glide * 100 * np.clip(t / dur, 0, 1) + 25 * np.sin(2 * np.pi * 6.3 * t + 6 * np.sin(2 * np.pi * .9 * t))) / 1200)
    a = sfnote(68, m, dur, 127, att=att, rel=.2, mod=mod) + .5 * sfnote(69, m, dur, 127, att=att, rel=.2, mod=mod)
    a = np.tanh(a * drive) / np.tanh(drive); a = a + fft_filter(a, 1800, 3500) * 1.3     # nasal bite
    return (a * g).astype(np.float32)
_tk = []
for p in sorted(glob.glob(f"{REPO}/assets/sfx/ai/jg-taiko/*.wav")):
    w = wave.open(p); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    if w.getnchannels() == 2: x = x.reshape(-1, 2).mean(1)
    on = int(np.argmax(np.abs(x) > .08 * np.abs(x).max())); x = x[max(0, on - 120):]; _tk.append((x / np.abs(x).max(), w.getframerate()))
def taiko(t, g=.8, size=1.0, ring=1.2, kind=0, soft=0.0):
    k = _tk[kind % len(_tk)][0] if _tk else None; parts = []
    if k is not None:
        a = res(k, max(.35, 1.0 / size))[:int(ring * SR)]; a = a * np.minimum(1, np.linspace(1, 0, len(a)) * 6); parts.append(a * .8)
    parts.append(sfnote(116, 36 if size >= 1 else 43, .1, 127, att=.002, rel=ring, rate_mult=max(.5, 1.0 / size)) * .7)
    n = max(len(p) for p in parts); y = np.zeros(n, np.float32)
    for p in parts: y[:len(p)] += p
    if soft: y = fft_filter(y, None, 900) * 1.5
    y = y * g; add(M, y, t); MC.append((round(t, 3), "taiko", round(g, 2)))
    TR.setdefault("taiko", []).append(t)

# ---------------------------------------------------------------- the love tune
TUNE = [("A4", 1.5), ("B4", .5), ("D5", 1), ("B4", 1), ("A4", 1), ("G4", .5), ("E4", .5), ("G4", 2), ("E4", 1), ("G4", .5), ("A4", .5), ("B4", 1), ("A4", 1), ("G4", .5), ("E4", .5), ("D4", 3)]
CHORD = [(0, "D"), (4, "G"), (8, "D"), (12, "G"), (13, "D")]
CH = {"D": (50, 57, 62), "G": (55, 62, 67)}
BEAT = .6
def _flat(m, t, flat): return m - 1 if (flat is not None and t >= flat - 1e-6 and m % 12 in (4, 11)) else m
def love(t0, until=1e9, beat_from=0.0, beats=16, flat=None, fl=True, ko=True, ar=True, fg=.5, kg=.45, ag=.2, lag=0.0, st=0.0, tilt=None):
    """the tune from tune-beat beat_from for `beats` beats starting at t0; notes cut off at `until` (a ringing note is cut by the gate)."""
    b = 0.0; out = []
    for s, ln in TUNE:
        if b + ln > beat_from and b < beat_from + beats:
            t = t0 + (max(b, beat_from) - beat_from) * BEAT; d = (min(b + ln, beat_from + beats) - max(b, beat_from)) * BEAT; m = _flat(nn(s), t, flat)
            if t < until:
                if fl: add(WET, flute(m, d * .96 + .1, fg, breath=.5, att=.06 if t > t0 + .05 else .035), t + lag)
                if ko: add(WET, koto(m, 1.6, tilt), t, kg * .55)
                out.append((round(t, 2), m))
        b += ln
    if ar:
        for k in range(int(beat_from), int(beat_from + beats)):
            t = t0 + (k - beat_from) * BEAT
            if t >= until: break
            kk = k % 16; ch = [c for bb, c in CHORD if bb <= kk][-1]; tones = CH[ch]; m = tones[[0, 1, 2, 1][kk % 4]] - (12 if kk % 4 == 0 else 0)
            m = _flat(m, t, flat); add(WET, koto(m, 1.4, tilt), t + .02, ag * (1.0 if kk % 4 == 0 else .7))
    MC.append((round(t0, 3), "love tune", out[0][1] if out else 0, f"{beat_from}+{beats} beats until {min(until, 999)}"))
    return out

# ---------------------------------------------------------------- the sound effect loader (assets/sfx/ai/iz-*/*.wav)
_cache = {}; _ctr = {}
def lib(i):
    if i not in _cache:
        fs = sorted(glob.glob(f"{REPO}/assets/sfx/ai/{i}/*.wav")); out = []
        for p in fs:
            w = wave.open(p); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
            if w.getnchannels() == 2: x = x.reshape(-1, 2).mean(1)
            if w.getframerate() != SR: x = res(x, w.getframerate() / SR)
            e = np.abs(x); act = x[e > .02 * max(e.max(), 1e-6)]; x = x * (.05 / max(np.sqrt((act ** 2).mean()), 1e-5)) if len(act) else x; x = x * min(1.0, 1.5 / max(np.abs(x).max(), 1e-6))
            out.append((os.path.basename(p), x))
        _cache[i] = out
    return _cache[i]
MISSING = set()
HITS = {"iz-combsnap", "iz-knuckle", "iz-barestep", "iz-stonethud", "iz-strike", "iz-grapeburst", "iz-hairrip", "iz-claw-tap", "iz-woodtick"}
def pick(i, k=None):
    L = lib(i)
    if not L: MISSING.add(i); return None
    if k is None: k = _ctr.get(i, 0); _ctr[i] = k + 1
    return L[k % len(L)]
def sfx(i, t, g=1.0, k=None, pan=0.0, rate=1.0, dur=None, lp=None, hp=None, fin=.003, fout=.04, tag=None):
    """one sound, from the start of the take (soundgen cuts leading silence), placed at t (s); g linear; pan -1 left .. +1 right"""
    p = pick(i, k)
    if p is None: return
    nm, x = p
    if rate != 1.0: x = res(x, rate)
    if dur is not None: x = x[:int(dur * SR)]
    if lp or hp: x = fft_filter(x, hp, lp)
    if i in HITS:   # a sharp sound lands its first hit (25 % of the peak) on the cue, not its lead-in
        h = int(np.argmax(np.abs(x) > .25 * np.abs(x).max())); h = max(0, h - int(.002 * SR)); x = x[h:]; ln = h / SR
    x = x.copy(); n = len(x); fi = min(int(fin * SR), n); fo = min(int(fout * SR), n)
    x[:fi] *= np.linspace(0, 1, fi); x[n - fo:] *= np.linspace(1, 0, fo)
    th = (pan + 1) * np.pi / 4; add(SL, x, t, g * np.cos(th)); add(SRr, x, t, g * np.sin(th))
    SC.append({"t": round(t, 3), "id": i, "file": nm, "g": round(g, 3), "len": round(n / SR, 3), "tag": tag or i})
    TR.setdefault(i, []).append(t)
def bed(i, a, b, g=1.0, pan=0.0, swell=None, fade=.2, rate=1.0, ks=None, lp=None, hp=None, tag=None, pitch=None):
    """a bed from a to b: takes joined with cross-fades; swell(t)->gain factor; pitch(t)->rate factor (the grinding falls as the rock closes)"""
    L = lib(i)
    if not L: MISSING.add(i); return
    n = int((b - a) * SR); y = np.zeros(n, np.float32); pos = 0; k = 0 if ks is None else ks[0]; fd = int(fade * SR); used = []
    while pos < n:
        nm, x = L[k % len(L)]; used.append(nm); x = x.copy()
        if rate != 1.0: x = res(x, rate)
        m = len(x)
        if m < 2 * fd + 10: k += 1; continue
        x[:fd] *= np.linspace(0, 1, fd) if pos else 1; x[m - fd:] *= np.linspace(1, 0, fd)
        e = min(n - pos, m); y[pos:pos + e] += x[:e]; pos += m - fd; k += 1 if ks is None else 1
        if k > 400: break
    if pitch is not None:
        r = np.array([pitch(a + j / SR) for j in range(0, n, 441)], np.float64); r = np.interp(np.arange(n), np.arange(0, n, 441)[:len(r)], r)
        ph = np.cumsum(r); y = np.interp(ph, np.arange(n), y).astype(np.float32)
    if lp or hp: y = fft_filter(y, hp, lp)
    tt = a + np.arange(n) / SR; env = np.minimum(1, np.minimum((tt - a) / .06, (b - tt) / .06))
    if swell is not None: env = env * np.array([swell(x) for x in tt[::441]]).repeat(441)[:n].astype(np.float32) if n > 441 else env
    y = y * env; th = (pan + 1) * np.pi / 4; add(SL, y, a, g * np.cos(th)); add(SRr, y, a, g * np.sin(th))
    SC.append({"t": round(a, 3), "id": i, "file": "+".join(sorted(set(used))), "g": round(g, 3), "len": round(b - a, 3), "tag": tag or i + " bed"})
def jerks(i, a, b, g, gap=(.9, 1.7), pan=0.0, dur=None, **kw):
    t = a
    while t < b - .2:
        sfx(i, t, g * (.75 + .5 * rnd()), pan=pan, dur=dur, **kw); t += gap[0] + (gap[1] - gap[0]) * rnd()

def gate(x, closed, fade=.012):
    """music bus: zero inside the closed windows (hard cuts, 12 ms)"""
    g = np.ones(len(x), np.float32)
    for a, b in closed:
        i, j = int(round(a * SR)), min(len(x), int(round(b * SR))); f = int(fade * SR)
        g[max(0, i - f):i] *= np.linspace(1, 0, min(f, i)) if i >= f else 0; g[i:j] = 0
    return x * g

# ================================================================ THE SCORE (cue names from timing.json)
SHOT = {s["shot"]: s for s in SH}
t_sad = SHOT[4]["t0"]; t_cut1 = C["musicCut1"]; t_flame = C["flameOn"]; t_hall = SHOT[13]["t0"]; t_hands = SHOT[14]["t0"]; t_lips = SHOT[15]["t0"]
t_out = C["snakeEye"]; t_black = C["black"]; t_hunt = C["flameDies"]; t_shut = C["shut"]; t_hush = C["houseStop"]; t_cut2 = LN["L20"]["at"]
t_kiss1 = C["flame2"] + .5                                       # 92.7: tune again
CLOSED = [(t_cut1, C["snap"] + .6), (C["hagJaw"][1], t_flame - .02), (t_out, C["step"] + .85), (C["smileOut"] + .12, C["stand"][0]),
          (SHOT[23]["t0"], SHOT[26]["t0"]), (t_cut2, t_shut - .05), (t_hush, t_hush + .45), (t_black, END + 2)]
# --- 0.0: the love tune, sweet, first note at once. Flute + koto; 6.73 on it turns SAD (E -> Eb, B -> Bb); runs on (one tune, 1 s of the second pass is before the thinning)
love(0.0, 13.7, 0, 32, flat=t_sad)
# --- 13.7: thinned to one koto string, slower notes; cut dead in the middle of a note at 17.3
for t, m, g in ((13.72, "G4", .5), (14.5, "Eb4", .5), (15.4, "G4", .45), (16.35, "A4", .45), (17.0, "Bb4", .55)): add(WET, koto(nn(m), 2.2), t, g)
MC.append((13.72, "one koto string, slower, cut dead at", t_cut1))
# --- 17.3-29.9 no music. 24.95-28.4: one thin scraped string creeping up under her cry
a0, a1 = C["snap"] + .6, C["hagJaw"][1]; n = int((a1 - a0 + .3) * SR); tt = np.arange(n) / SR
creep = 2 ** ((0 + 450 * (tt / (a1 - a0)) ** 1.2 + 14 * np.sin(2 * np.pi * 7.1 * tt)) / 1200)
v = sfnote(40, nn("D5"), a1 - a0, 110, att=1.2, rel=.2, mod=creep); v = fft_filter(v, 700, 6500) + breath_noise(len(v), 1500, 6500) * np.minimum(1, tt[:len(v)] / 1.5) * .08
add(M, v * .55 * np.minimum(1, tt[:len(v)] / 1.4) ** 1.5, a0); MC.append((a0, "scraped string creeps up, stops", a1))
# --- 29.93: the sho blooms with the flame (it lives while the flame lives)
add(M, sho(.55, .5, att=.35, rel=.5), t_flame); MC.append((t_flame, "sho blooms", ""))
# --- 30.15: HORROR: a violent string shock, the reed screams on hers; one low taiko per pair of eyes; then racing taiko and scraped low strings
sc0 = C["scream"][0]
for m in (38, 45, 51, 57, 63, 69): add(M, strings(48, m, 1.6, .55, att=.012, rel=.5, vib=0, bow=.3), sc0)
for m in (62, 74, 86): add(M, strings(44, m, 1.4, .35, att=.012, rel=.6, vib=0, trem=.7), sc0)
add(M, reed(nn("A5"), 1.25, .75, glide=5.0, att=.015), sc0); add(M, reed(nn("Bb5"), 1.2, .45, glide=7.0, att=.04), sc0 + .06)
add(M, strings(43, 26, C["scream"][1] - sc0 + 1.0, .55, att=.05, rel=.5, vib=0, bow=.4), sc0)
for k, t in enumerate(C["eyesOpen"]): taiko(t, .55 + .07 * k, 1.0 + .05 * (k % 2), 1.4, k)
sq0, sq1 = C["squeeze"]; t = sq0
while t < t_hall - .08: taiko(t, .8, .95, .5, int(t * 10)); t += max(.1, .34 - .21 * (t - sq0) / (t_hall - sq0))
for k, (m, ta, d) in enumerate(((31, sq0, 1.0), (34, sq0 + .55, 0.9), (33, sq0 + 1.1, .9))):
    add(M, strings(42, m, d, .6, att=.05, rel=.2, glide=(-3 if k else 3), vib=0, bow=.7), ta)
add(M, reed(nn("F#5"), 1.0, .4, glide=-4.0, att=.03), sq0 + .3)
# --- 34.4: the love tune, warm and complete for the first time: flute, koto, sho, soft strings under it; 38.6 the breathing mouths (sfx); lands on D
love(t_hall, t_hands + 3.0, 0, 8, flat=None, fg=.55, kg=.5, ag=.24)
add(WET, flute(nn("D4"), t_lips - (t_hall + 4.8) + .2, .5, att=.08), t_hall + 4.8); add(WET, koto(nn("D4"), 2.5), t_hall + 4.8, .5); add(WET, koto(nn("D3"), 2.5), t_hall + 4.8, .45)
add(WET, sho(.7, t_lips - t_hall + .2, att=.6, rel=.6), t_hall)
for m, ln in ((38, 3.3), (45, 3.3), (50, 3.3), (57, 3.3)): add(WET, strings(48, m, t_hall + 4.8 - t_hall + .0, .26, att=.9, rel=.5, vib=.5), t_hall)
for m in (38, 45, 50, 57, 62): add(WET, strings(48, m, t_lips - (t_hall + 4.8) + .2, .27, att=.4, rel=.6, vib=.6), t_hall + 4.8)
MC.append((t_hall, "love tune warm: flute koto sho strings, lands on D", t_lips))
# --- 40.3-46.4: one held string note; a second one a half tone beside it from 42.4; both climb; 45.0 the sho flickers; music out at 46.4
h0, h1 = t_lips, t_out; d1 = h1 - h0
add(M, strings(48, nn("A3"), d1, .5, att=1.5, rel=.1, glide=4.0, vib=.4, bow=.1), h0)
add(M, strings(48, nn("Bb3"), h1 - C["roundHer"][0], .5, att=1.2, rel=.1, glide=4.0, vib=.4, bow=.1), C["roundHer"][0])
fl = sho(.5, 1.4, att=.3, rel=.25) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 5.0 * np.arange(int(1.65 * SR)) / SR) * np.exp(-np.arange(int(1.65 * SR)) / (.9 * SR)) + .25))
add(M, fl, C["shellIn"][0]); MC.append((C["shellIn"][0], "sho flickers", ""))
# --- 48.6-50.6: the tune on ONE koto string, very slow, breaks off before its last note at 50.6
for t, m in ((C["eyesDown"] - .08, "A4"), (C["eyesDown"] + .4, "B4"), (C["eyesDown"] + .85, "D5"), (C["eyesDown"] + 1.45, "B4")): add(WET, koto(nn(m), 1.0, 2500), t, .55)
MC.append((C["eyesDown"], "tune on one koto string, breaks off", C["smileOut"]))
# --- 51.3-53.6: near thunder (sfx); a low string mass rising; a big drum on each lightning head
s0, s1 = C["stand"][0], t_hunt
for m, d in ((26, 2), (33, 3), (38, 5), (45, 7)): add(M, strings(43 if m < 40 else 42, m, s1 - s0, .5, att=1.6, rel=.1, glide=d, vib=.3, bow=.35), s0)
add(M, strings(48, nn("D3"), s1 - s0, .3, att=1.8, rel=.1, glide=7, vib=.4, trem=.4), s0 + .2)
r0, r1 = C["snakesRise"]
for k in range(8): taiko(r0 + (r1 - r0) * k / 7.0, .65 + .05 * k, 1.1, 1.8, k)
# --- 53.65-61.1 HORROR HUNT: big taiko in a broken 7-beat (3+2+2), scraped cellos, reed screams; 57.3 hit + 0.3 s silence; from 58.3 a low pulse
U = (C["hairGrab"] - t_hunt) / 14.0; ACC = {0: 1.0, 3: .85, 5: .85, 1: .35, 2: .3, 4: .35, 6: .35}
def bar(t, u, n):
    for k in range(n):
        j = k % 7; tt = t + k * u
        if tt >= SHOT[22]["t0"]: break
        if j in (0, 3, 5): taiko(tt, .85 * ACC[j], 1.25 if j == 0 else 1.0, 1.1, k)
        elif k % 2: taiko(tt, .45, .8, .4, k, soft=1)
bar(t_hunt, U, 14)
taiko(C["hairGrab"], 1.0, 1.4, 1.2, 1)
t_res = C["hairGrab"] + .3; bar(t_res, U, 3)
taiko_low = SHOT[22]["t0"]; t = taiko_low
while t < SHOT[23]["t0"] - .1: taiko(t, .5, 1.4, 1.0, int(t), soft=1); t += .78
for k, (m, ta, d, gl) in enumerate(((31, t_hunt, 2.4, -4), (36, t_hunt + 1.6, 2.2, 5), (29, t_hunt + 3.3, 2.0, -5), (33, t_res + .3, 1.5, 3))):
    add(M, strings(42, m, d, .65, att=.08, rel=.2, glide=gl, vib=0, bow=.8), ta)
for ta, m, gl in ((C["pour"] + 1.0, "G#5", 6.0), (C["pour"] + 2.6, "A5", -5.0), (C["hairGrab"] + .05, "Bb5", 4.0)): add(M, reed(nn(m), 1.0, .5, glide=gl, att=.03), ta)
add(M, strings(43, 26, SHOT[23]["t0"] - t_hunt - .2, .35, att=.4, rel=.1, vib=.2, bow=.3, glide=-1), t_hunt)
# --- 67.7-72.95: the tune, flute alone with a little koto, over the grinding; stops on "You would leave me here?" and never finishes
love(SHOT[26]["t0"], t_cut2, 0, 16, flat=None, fl=True, ko=True, ar=False, fg=.5, kg=.22)
# --- 78.05: one deep drum; 79.8-86.3 low strings, slow; 83.25 a warm string chord opens; 84.6 the dark rolls over it; hard silence 86.3
taiko(t_shut, 1.1, 1.5, 2.2, 0)
for k, (ta, m, d) in enumerate(((SHOT[30]["t0"], 26, 1.9), (SHOT[30]["t0"] + 1.5, 33, 1.8), (SHOT[30]["t0"] + 2.9, 38, 1.7), (SHOT[30]["t0"] + 3.4, 26, 1.0))):
    add(M, strings(42 if m > 30 else 43, m, d + .6, .55, att=.7, rel=.7, vib=.4, bow=.12), ta)
nl = C["newLights"][0]
for m in (50, 57, 62, 66, 69, 74): add(M, strings(48, m, C["roll"][0] - nl + .2, .34, att=.45, rel=.4, vib=.5), nl)
add(M, strings(44, nn("A4"), C["roll"][0] - nl + .2, .18, att=.8, rel=.4, trem=.5, vib=0), nl)
rl = C["roll"][0]
for m, gl in ((24, 0), (25, 0), (36, 1), (31, 2)): add(M, strings(43 if m < 33 else 42, m, t_hush - rl, .75, att=.9, rel=.1, glide=gl, vib=.2, bow=.2), rl)
for m in (51, 58, 63, 70): add(M, strings(48, m, t_hush - rl, .33, att=.5, rel=.1, glide=-.8, vib=1.2, trem=.4), rl + .3)    # the warm chord sours: a half tone below
# --- 86.75-92.2 night room: koto single notes far apart; 92.2 sho blooms, small; 92.7 the tune exactly as at 0.0, cut in the middle of a note at 98.2
for t, m in ((SHOT[33]["t0"] + 1.0, "D4"), (SHOT[33]["t0"] + 2.7, "A3"), (C["breath2"][0] - .1, "E4")): add(WET, koto(nn(m), 2.2, 3000), t, .5)
add(M, sho(.28, .6, att=.4, rel=.5), C["flame2"]); MC.append((C["flame2"], "sho blooms, small", ""))
love(t_kiss1, t_black, 0, 16, flat=None)       # exactly the same call as at 0.0 (until/flat differ only where the notes are the same)

# --- mix the hall under the wet layers, gate, write
M = M + WET + hall(WET, 1.5, .55)
M = (np.tanh(M / 1.3) * 1.3).astype(np.float32)     # a soft ceiling: the horror is loud, never clipped
M = gate(M, CLOSED)
def wav(p, *ch):
    d = np.stack([c[:NS] for c in ch], 1) if len(ch) > 1 else ch[0][:NS]; d = d.astype(np.float32)
    n = d.size * 4; h = struct.pack("<4sI4s4sIHHIIHH4sI", b"RIFF", 36 + n, b"WAVE", b"fmt ", 16, 3, len(ch), SR, SR * 4 * len(ch), 4 * len(ch), 32, b"data", n)
    open(p, "wb").write(h + d.tobytes())
os.makedirs(OUT + "/tracks", exist_ok=True)
wav(OUT + "/music.wav", M)

# ================================================================ THE SOUNDS (real, close, dry, a little too near; every visible action is heard)

# ================================================================ THE SOUNDS (real, close, dry, a little too near; every visible action is heard)
HIM, HAG, HER = -.3, .35, .0
# 0-13 the hag's held wet breath in jerks, beside him (right), under everything
sfx("iz-kiss", .02, 1.0, pan=-.1, tag="the kiss")
jerks("iz-wetbreath", .4, C["sniff"][0] - .2, .85, (1.0, 1.9), pan=HAG, dur=1.6, tag="held wet breath")
sfx("iz-nailskin", C["nailLift"], 1.0, pan=.1, tag="nail lifts")
bed("iz-nailskin", C["nailStroke"][0] + .5, C["nailStroke"][1], .8, pan=.1, tag="nail stroking skin")
sfx("iz-clawclose", C["nailsClose"][0], 1.0, pan=.15, dur=C["nailsClose"][1] - C["nailsClose"][0], tag="claws close on his ear")
sfx("iz-claw-tap", C["nailsClose"][0] + .9, .9, pan=.2, tag="nail tick at the ear"); sfx("iz-claw-tap", C["nailsClose"][0] + 1.5, .8, pan=.2, tag="nail tick at the ear")
sfx("iz-cloth", C["wave"][0], .6, pan=.3, tag="her arm waves")
sfx("iz-noselaugh", C["wave"][0] + .15, 1.0, pan=HAG, dur=C["wave"][1] - C["wave"][0] + .3, tag="laughter pressed through the nose")
# 6.8-8.8 sniffing up his arm, seven short sniffs
for k in range(7): sfx("iz-sniff", C["sniff"][0] + k * (C["sniff"][1] - C["sniff"][0] - .25) / 6 + .04 * rnd(), .9, pan=HAG - .1 + k * .03, dur=.45, tag="sniff %d/7" % (k + 1))
bed("iz-sleepbreath", SHOT[4]["t0"] + .1, C["riceLaid"] + .3, .5, pan=-.6, fade=.4, tag="sleepers breathing")
jerks("iz-wetbreath", C["sniff"][1] + .1, C["crawl"][0] + 1.5, .7, (1.2, 2.0), pan=HAG, dur=1.4, tag="held wet breath")
# 10.9-13.7 rubbing hands, rice laid in his palm, sticky folding
sfx("iz-handrub", 10.85, .8, pan=.2, dur=.9, tag="rubbing hands"); sfx("iz-ricepalm", C["riceLaid"], 1.0, pan=0, tag="rice laid in a palm")
bed("iz-stickyfold", C["fold"][0], C["fold"][1], 1.0, pan=0, fade=.1, tag="sticky folding"); sfx("iz-cloth", C["fold"][0] - .1, .5, pan=-.2, tag="his sleeve")
# 13.7-19 tiny dry crawling, goes on alone after the cut
bed("iz-crawl", C["crawl"][0], C["crawl"][1] + 1.8, 1.0, pan=0, swell=lambda t: .55 + .45 * min(1, (t - C["crawl"][0]) / 3.5), fade=.3, tag="tiny dry crawling")
sfx("iz-grainfall", C["crawl"][0] + 2.6, .6, pan=-.1, tag="a grain drops"); sfx("iz-jawclick", SHOT[6]["framings"][1][1] - .2, .6, pan=-.3, tag="his lips part")
# 17.3-24: her voice alone (hall echo in the mix); the hag breathes; he stops the finger
sfx("iz-wetbreath", C["musicCut1"] + 1.3, .5, pan=HAG, dur=1.8, tag="held wet breath"); [sfx("iz-wetbreath", q, g, k=i, pan=HAG, dur=1.3, tag="held wet breath, no music") for i, (q, g) in enumerate([(20.75, .6), (22.95, 1.0), (24.0, .8)])]; sfx("iz-hairfinger", SHOT[8]["t0"] + .15, .6, pan=HAG, tag="her nails slide off")
sfx("iz-grainfall", C["riceFall"], 1.0, pan=-.2, tag="rice falls on stone"); sfx("iz-cloth", C["pull"], .8, pan=-.2, tag="sleeve, he pulls")
for k, t in enumerate(C["knuckles"]): sfx("iz-knuckle", t, 1.0, pan=HAG, tag="knuckle %d/3" % (k + 1))
sfx("iz-hairfinger", C["comb"], 1.0, pan=HIM, dur=.9, tag="fingers in hair"); sfx("iz-combsnap", C["snap"], 1.2, k=0, pan=HIM, tag="comb tooth SNAP")
sfx("iz-gasp", C["snap"] + .75, .5, pan=HIM, tag="his breath stops")
sfx("iz-jawclick", C["hagJaw"][0], 1.0, pan=HAG, tag="the jaw opens"); sfx("iz-drool", C["hagJaw"][0] + .5, 1.0, pan=HAG, tag="drool"); sfx("iz-drool", C["hagJaw"][1] - .6, .8, pan=HAG, tag="drool")
bed("iz-wetbreath", C["hagJaw"][0] + .2, C["hagJaw"][1] - .2, .55, pan=HAG, fade=.3, tag="hag breath, mouth open")
sfx("iz-breath-out", C["breath1"][0], 1.0, pan=HIM, dur=C["breath1"][1] - C["breath1"][0] + .2, tag="breath on the glow, swells")
sfx("iz-flame", C["flameOn"], 1.0, pan=HIM, tag="the little flame catches")
# 30.15 THE SCREAM: woman + animal + metal scrape, layered, 1.2 s; the hall wakes
for k, (dt, g, r) in enumerate(((0, 1.0, 1.0), (.03, .8, .84), (.05, .55, 1.25))): sfx("iz-scream", C["scream"][0] + dt, g, k=k, rate=r, pan=HAG + (k - 1) * .25, dur=C["scream"][1] - C["scream"][0] + .1, tag="THE SCREAM layer %d" % (k + 1))
sfx("iz-claw-stone", C["scream"][0] + .3, .7, pan=.4, dur=1.0, tag="claws on stone, her let go")
for k, t in enumerate(C["eyesOpen"]): sfx("iz-sleepbreath", t - .04, .25, k=k, pan=-.8 + k * .27, dur=.5, tag="eyes open %d/7" % (k + 1))
bed("iz-cloth", C["squeeze"][0], C["squeeze"][1], .9, pan=-.1, tag="cloth squeezes through the gap"); sfx("iz-dust", C["squeeze"][0] + .1, 1.0, pan=.1, tag="dust falls from the gap")
sfx("iz-claw-stone", C["fingersEdge"], 1.0, pan=.5, dur=1.0, tag="grey fingers round the edge of the door"); sfx("iz-claw-tap", C["fingersEdge"] + .3, .9, pan=.5, tag="nails on the stone")
# 34.4-40.3 the hall: robe, breath held, the mouths breathe (38.6)
sfx("iz-robe", C["nod"] - .3, .5, pan=-.1, dur=1.2, tag="robe, the veiled shapes nod"); sfx("iz-dust", C["nod"] + .6, .5, pan=.3, tag="dust")
sfx("iz-robe", C["rise"], .9, pan=0, dur=1.5, tag="robe, she gets up"); sfx("iz-handlaid", C["handsMeet"], 1.0, pan=0, tag="hands meet")
sfx("iz-gasp", C["handsMeet"] + .2, .55, pan=HIM, tag="breath held")
bed("iz-sleepbreath", SHOT[14]["framings"][1][1], t_lips + .4, .7, pan=-.5, fade=.3, swell=lambda t: min(1, .3 + (t - SHOT[14]["framings"][1][1]) / 1.0), tag="the breathing of many mouths")
bed("iz-sleepbreath", SHOT[14]["framings"][1][1] + .1, t_lips + .4, .6, pan=.6, fade=.3, ks=[1], tag="the breathing of many mouths, right")
# 40.3-46.4 flame lifted, he walks round her, the shell, lightning asleep, waking
sfx("iz-breath-out", C["flameUp"][0] + .3, .6, pan=HIM, dur=.9, tag="breath nearly blowing"); sfx("iz-flame", C["flameUp"][1], .5, pan=HIM, tag="the flame flickers")
sfx("iz-robe", C["roundHer"][0], .6, pan=0, dur=1.2, tag="robe, he walks round her"); sfx("iz-barestep", C["roundHer"][0] + .4, .6, k=1, pan=-.1, tag="his step"); sfx("iz-barestep", C["roundHer"][0] + 1.1, .6, k=2, pan=-.1, tag="his step")
sfx("iz-cloth", C["shake"][0], .6, pan=.1, tag="she shakes her head")
bed("iz-arcs", C["shellIn"][0], t_out, .6, pan=.0, swell=lambda t: .3 + .7 * (t - C["shellIn"][0]) / (t_out - C["shellIn"][0]), fade=.2, tag="lightning asleep, a quiet electric purr")
sfx("iz-arcs", C["snakeEye"], 1.0, pan=.1, dur=1.2, tag="it wakes: arcs"); sfx("iz-thunder-far", C["snakeEye"], .9, pan=0, tag="far thunder")
sfx("iz-barestep", C["step"], 1.3, pan=-.3, tag="one bare step back on stone")
# 48.6-51.3: nothing but the string; the step is heard; her eyes; thunder comes near
sfx("iz-breath-out", C["smileOut"] - .1, .4, pan=0, dur=.8, tag="her smile goes out (breath)")
sfx("iz-thunder-near", C["stand"][0] - .1, .9, pan=0, tag="near thunder"); sfx("iz-robe", C["stand"][0], .8, pan=0, dur=1.1, tag="she rises: robe")
bed("iz-arcs", C["snakesRise"][0], t_hunt, 1.0, pan=0, swell=lambda t: .6 + .4 * (t - C["snakesRise"][0]) / 1.7, fade=.2, tag="eight lightnings rise: electric crackle")
sfx("iz-thunder-near", C["snakesRise"][0] + .9, 1.0, k=1, pan=0, tag="near thunder"); sfx("iz-strike", C["snakesRise"][1] - .1, .7, pan=.1, tag="a lightning crack")
# 53.65-61.1 the hunt: the flame dies, hundreds of hands and feet, his breath in front of it all
sfx("iz-flamehiss", C["flameDies"], 1.0, pan=HIM, tag="the flame dies: hiss")
bed("iz-handsfeet", C["pour"], SHOT[23]["t0"], 1.0, pan=0, swell=lambda t: 1.0 if t < C["hairGrab"] else .6, fade=.3, tag="hundreds of hands and feet on rock")
bed("iz-wetbreath", C["pour"], C["hairGrab"] - .2, .9, pan=-.2, fade=.3, tag="his breath, running")
sfx("iz-gasp", C["hairGrab"] - .5, .6, pan=-.2, tag="he gasps"); sfx("iz-hairrip", C["hairGrab"], 1.0, pan=0, tag="hair gripped")
sfx("iz-hairrip", C["vineTear"], 1.2, k=1, pan=0, tag="the vine ripped off")
bed("iz-vine", C["swell"][0], C["swell"][1] + .4, 1.0, pan=.1, fade=.1, tag="the vine swells: creak, wet")
for k, t in enumerate((C["swell"][1] + .1, C["swell"][1] + .5, C["swell"][1] + .85, C["bite"] - .3)): sfx("iz-grapeburst", t, .7 + .1 * k, pan=-.2 + .15 * k, tag="grape bursts")
sfx("iz-grapeburst", C["bite"], 1.2, pan=.1, tag="she bites"); sfx("iz-thunder-near", C["bite"] + .1, .6, pan=.2, k=0, tag="thunder")
bed("iz-smackslurp", C["bite"] + .1, SHOT[23]["t0"] - .1, 1.0, pan=.1, fade=.2, tag="smacking and slurping"); sfx("iz-arcs", C["pile"], .8, pan=.3, dur=.8, tag="lightning crawling over their backs")
# 61.1-63.2 out in the day: the fall, the strike, birds, no wind
sfx("iz-bodyfall", C["fallOut"], 1.2, pan=-.2, tag="he falls out into the grass"); sfx("iz-gasp", C["fallOut"] + .4, .6, pan=-.2, tag="his breath")
sfx("iz-strike", C["strike"], 1.0, pan=.2, tag="the lightning stops at the edge of the light: crack")
bed("iz-birds", C["birds"], SHOT[24]["t0"] - .02, .9, pan=0, fade=.2, tag="birds")
# 63.2-67.7 nothing but her bare feet on stone; the robe trails; the hags bow
for k, t in enumerate(C["stepsHer"]): sfx("iz-barestep", t, 1.0, k=k, pan=.1, tag="her bare step %d/4" % (k + 1))
bed("iz-robe", C["stepsHer"][0], SHOT[25]["t0"] + .3, .7, pan=.1, fade=.3, tag="her robe trailing"); sfx("iz-cloth", C["stepsHer"][2] + .15, .5, pan=-.5, tag="the hags bow"); sfx("iz-cloth", C["stepsHer"][2] + .35, .5, pan=.6, k=1, tag="the hags bow")
sfx("iz-stonethud", C["kick"] - .05, .6, pan=-.2, dur=.4, tag="the wedge is kicked out"); sfx("iz-dust", C["kick"] + .15, .8, pan=0, tag="dust falls from the rock")
# 66.4-78.05 the rock grinds shut (11.65 s): never the same second twice, the pitch falls as it closes
g0, g1 = C["grind"]
bed("iz-rockgrind", g0, g1, 1.0, pan=0, ks=[0], fade=.6, pitch=lambda t: 1.0 - .32 * ((t - g0) / (g1 - g0)) ** 1.3, swell=lambda t: .6 + .4 * ((t - g0) / (g1 - g0)), tag="rock grinding A")
bed("iz-rockgrind", g0 + .3, g1, .6, pan=-.3, ks=[1], fade=.6, pitch=lambda t: .85 - .3 * ((t - g0) / (g1 - g0)) ** 1.2, lp=2500, tag="rock grinding B, lower")
bed("iz-stonecrack", g0 + 1.0, g1 - .3, .35, pan=.3, fade=.2, tag="grit and cracks in the grinding")
sfx("iz-wetbreath", C["lookDown"], .4, pan=-.2, dur=1.5, tag="his breath, he looks down"); sfx("iz-cloth", C["shoulder"], .8, pan=-.2, tag="his shoulder to the rock"); sfx("iz-cloth", C["handBack"][0], .6, pan=.3, tag="her hand draws back in")
sfx("iz-thunder-near", LN["L21"]["at"] - .25, .8, pan=0, k=0, lp=1500, tag="thunder low under her voice")
sfx("iz-stonethud", t_shut, 1.4, pan=0, tag="the last stone thud"); sfx("iz-dust", t_shut + .1, 1.0, pan=0, tag="dust")
bed("iz-stonecrack", C["blueRun"][0], C["blueRun"][1], 1.0, pan=0, fade=.1, tag="cracks run through the rock"); bed("iz-arcs", C["blueRun"][0], C["blueRun"][1] + .3, .7, pan=0, fade=.1, tag="blue light in the cracks")
# 79.8-86.3 the valley: each light a soft breath out, a newborn's cry, then many; the wind of the dark rolls on
w0, w1 = C["wave1"]
for k in range(9): sfx("iz-breath-out", w0 + k * (w1 - w0) / 8.0 + .05 * rnd(), .5 + .25 * (k % 3), k=k, pan=-.7 + k * .17, rate=.9 + .05 * (k % 4), dur=.8, tag="a light breathes out %d/9" % (k + 1))
n0, n1 = C["newLights"]
sfx("iz-newborn", n0, 1.0, k=0, pan=0, dur=1.3, tag="a newborn's cry")
for k, dt in enumerate((.35, .6, .85, 1.0, 1.15)): sfx("iz-newborn", n0 + dt, .55, k=k + 1, pan=-.8 + .4 * k, rate=.9 + .07 * k, dur=1.0, tag="more cries %d/5" % (k + 1))
bed("iz-nightwind", C["roll"][0], t_hush, 1.0, pan=0, swell=lambda t: .3 + .7 * ((t - C["roll"][0]) / (t_hush - C["roll"][0])), fade=.3, tag="the wind of the dark rolls over")
# 86.75-92.2 the night room: wood ticks, one cricket that stops at 91.4, the second snap, two breaths
wt = SHOT[33]["t0"]
for k, t in enumerate((wt + .6, wt + 1.5, wt + 2.35, wt + 3.6, wt + 4.3)): sfx("iz-woodtick", t, .8, k=k, pan=-.5 + .25 * k, tag="a wood tick")
bed("iz-cricket", wt + .2, C["breath2"][0] + .65, .7, pan=.6, fade=.1, tag="one cricket, stops at 91.4")
sfx("iz-cloth", C["snap2"] - .5, .4, pan=HIM, tag="his hand finds the comb")
sfx("iz-combsnap", C["snap2"], .75, k=1, lp=5000, pan=HIM, tag="second snap, softer, older")
sfx("iz-wetbreath", C["breath2"][0], .55, pan=HIM, dur=.8, tag="his breath"); sfx("iz-wetbreath", C["breathBehind"], .8, k=1, pan=.7, dur=1.2, tag="the second breath, behind him")
# 92.2-98.2 the flame, the hand laid in hand, the pinch, the kiss, the nose laugh as the last sound before black
sfx("iz-flame", C["flame2"], .6, pan=HIM, tag="the small flame"); sfx("iz-cloth", C["holdOut"][0], .5, pan=-.3, tag="his hand held out")
sfx("iz-gasp", C["handComes"][0] + .1, .5, pan=HIM, tag="the held breath"); sfx("iz-cloth", C["handComes"][0] + .6, .45, pan=.4, tag="a hand comes into the light")
sfx("iz-handlaid", C["handLaid"], 1.1, pan=0, tag="hand laid in hand"); sfx("iz-flamehiss", C["pinch"], 1.1, pan=0, tag="two nails pinch the flame: hiss")
sfx("iz-kiss", C["lift"][0] + .4, 1.0, k=1, pan=-.1, tag="he kisses the hand"); sfx("iz-robe", C["leanIn"][0], .6, pan=.4, dur=.9, tag="she leans in")
sfx("iz-wetbreath", C["leanIn"][0] + .3, .6, k=2, pan=HAG, dur=1.0, tag="held wet breath"); sfx("iz-noselaugh", LN["L26"]["voEnd"] + .08, .9, k=1, pan=HAG, dur=t_black - LN["L26"]["voEnd"] - .12, tag="nose laugh, the last sound before black")
for ch in ("L", "R"): pass
SLm = gate(SL, [(t_black, END + 2)], .004); SRm = gate(SRr, [(t_black, END + 2), (t_hush, t_hush + .45)], .004); SLm = gate(SLm, [(t_hush, t_hush + .45)], .004)
wav(OUT + "/sfx.wav", SLm, SRm)
json.dump(SC, open(OUT + "/sfx_cues.json", "w"), indent=0); json.dump(MC, open(OUT + "/music_cues.json", "w"))
for k, v in TR.items(): wav(OUT + "/tracks/%s.wav" % k, np.pad(np.zeros(1, np.float32), (0, 0))) if False else None
print(f"score: {len(SC)} sound cues, {len(MC)} music cues; missing sound files: {sorted(MISSING) or 'none'}")
