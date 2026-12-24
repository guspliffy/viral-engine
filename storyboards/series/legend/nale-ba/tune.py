#!/usr/bin/env python3
# USAGE  nice python3 CLIP/tune.py [--only name,name]   (CLIP = storyboards/series/legend/nale-ba)
# The score of "Come tomorrow": low alto flute (the mother's goodnight tune) + violin, cello, bass, tuba, ALL cut from real
# recordings (University of Iowa Musical Instrument Samples, assets/music/nale-ba/SOURCES.md; raw in out/legend-nale-ba/iowa/).
# Nothing synthesised: notes are re-pitched (small slides, quarter-tone), looped on whole periods, filtered and shaped;
# the flute's breath is a real recorded breath (shelf "breath-slow") laid under the note.
# Reads timing.json (words of the lines move the notes). Writes out/legend-nale-ba/stems/<name>.wav (mono 44.1 kHz) +
# manifest.json {name: {t0, len, what}} that nale-ba-mix.mjs places. Engine copied from ../jiangshi/flute.py.
# THE TUNE (A major pentatonic, 72/min): "Moon on the roof" E5 1 C#5 1 B4 1 A4 2 | "mouse in the hall" C#5 1 B4 1 F#4 2 |
# "I've kissed you both" A4 1 B4 1 C#5 1 E5 2 C#5 1 | "and that is all" B4 1 F#4 1 A4 3. Played an octave lower (the low flute).
import json, os, re, subprocess, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
RAW = ROOT + "/out/legend-nale-ba/iowa"; OUT = ROOT + "/out/legend-nale-ba/stems"; os.makedirs(OUT, exist_ok=True)
SR = 44100
TJ = json.load(open(HERE + "/timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; DUR = TJ["end"]
S = lambda n, s=0: SH[n]["t0"] + s
E = lambda n, s=0: SH[n]["t1"] + s
def Fr(n, k, s=0):
    for f in SH[n].get("framings", []):
        if f[0] == k: return f[1] + s
    return SH[n]["t0"] + s
def Wd(i, word, s=0, end=False):
    for w in TJ["lines"][i]["words"]:
        if w[0].lower().startswith(word.lower()): return w[2 if end else 1] + s
    raise KeyError(i + word)
BEAT = 60 / 72.0
rng = np.random.default_rng(1900)   # seeded: the same noise every run

# ---------------------------------------------------------------- notes + the Iowa pools
NAMES = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
def midi(n):
    m = re.match(r"([A-G])([b#]?)(\d)$", n); return 12 * (int(m.group(3)) + 1) + NAMES[m.group(1)] + {"b": -1, "#": 1, "": 0}[m.group(2)]
def hz(m): return 440.0 * 2 ** ((m - 69) / 12)

def load(p):
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(b, np.float32).astype(np.float64)

def regions(x, pizz):
    """candidate notes of a chromatic run: sounding stretches between silences (bowed, blown) or from pluck to pluck."""
    h = 441; n = len(x) // h; db = 20 * np.log10(np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1)) + 1e-9); out = []
    if pizz:
        d = db[2:] - db[:-2]; marks = []
        for i in np.where(d > 10)[0]:
            if db[i + 2] > db.max() - 40 and (not marks or i - marks[-1] > 60): marks.append(i)
        return [[(m * h, min(marks[k + 1] * h if k + 1 < len(marks) else len(x), m * h + 4 * SR)) for k, m in enumerate(marks)]]
    for thr in (-25, -30, -35, -40, -45, -50):
        on = db > db.max() + thr; s = None; got = []
        for i, v in enumerate(list(on) + [False]):
            if v and s is None: s = i
            if not v and s is not None:
                if i - s >= 60: got.append((s * h, i * h))
                s = None
        out.append(got)
    return out
def pitch_of(x, lo, hi):
    """which note (midi lo..hi) a recorded segment is, by autocorrelation of its middle."""
    a = int(min(0.25 * SR, len(x) // 4)); W = int(min(0.25 * SR, (len(x) - a) * 0.7)); y = x[a:a + W]; res = []
    for m in range(lo, hi + 1):
        per = SR / hz(m); best = (-1, 0)
        for lag in range(int(per * 0.972), int(per * 1.029) + 2):
            z = x[a + lag:a + lag + W]
            if len(z) == W: best = max(best, (float(np.dot(y, z) / np.sqrt(np.dot(y, y) * np.dot(z, z) + 1e-12)), lag))
        res.append((best[0], m))
    top = max(r for r, m in res); good = [(m, r) for r, m in res if r >= 0.93 * top]
    if top < 0.5: return None
    m0 = max(m for m, r in good); near = [(r, m) for m, r in good if abs(m - m0) <= 1]; return max(near)[1]     # the shortest period that fits
_pool = {}
def pool(inst, art, dyn):
    """{midi: samples} from every Iowa file of that instrument / articulation / dynamic; every note is named by its MEASURED pitch."""
    key = (inst, art, dyn)
    if key in _pool: return _pool[key]
    res = {}
    for f in sorted(os.listdir(RAW)):
        p = f[:-5].split(".")
        if p[0] != inst or not f.endswith(".aiff"): continue
        if inst in ("Tuba", "AltoFlute"): ok = p[1] == dyn; rng_ = p[2]
        else: ok = p[1] == art and p[2] == dyn; rng_ = p[4]
        if not ok: continue
        m = re.match(r"([A-G][b#]?\d)([A-G][b#]?\d)?$", rng_); a = midi(m.group(1)); b = midi(m.group(2)) if m.group(2) else a
        x = load(RAW + "/" + f); found = {}
        for segs in regions(x, art == "pizz"):
            got = {}
            for s0, s1 in segs:
                q = pitch_of(x[s0:s1], a, b)
                if q is not None and s1 - s0 > len(got.get(q, ())): got[q] = x[s0:s1]
            if len(got) > len(found): found = got
            if len(found) == b - a + 1: break
        for q, seg in found.items(): res.setdefault(q, []).append(seg)
        if len(found) < b - a + 1: print(f"  {f}: {len(found)} of {b - a + 1} notes", file=sys.stderr)
    _pool[key] = res; return res

def pick(pl, m, k=0):
    """sample for midi m: the exact note, else the nearest one re-pitched by the playback ratio."""
    best = min(pl, key=lambda q: (abs(q - m), q)); v = pl[best]; return v[k % len(v)], best

# ---------------------------------------------------------------- signal helpers
def lp(x, fc):
    X = np.fft.rfft(x, 2 * len(x)); f = np.fft.rfftfreq(2 * len(x), 1 / SR); return np.fft.irfft(X / (1 + (f / fc) ** 4))[:len(x)]
def hp(x, fc):
    X = np.fft.rfft(x, 2 * len(x)); f = np.fft.rfftfreq(2 * len(x), 1 / SR); g = (f / fc) ** 4; return np.fft.irfft(X * g / (1 + g))[:len(x)]
def band(x, fc, q=2.0):
    X = np.fft.rfft(x, 2 * len(x)); f = np.fft.rfftfreq(2 * len(x), 1 / SR); return np.fft.irfft(X / (1 + (q * (f / fc - fc / np.maximum(f, 1))) ** 2))[:len(x)]
TONES = [9000, 3600, 1500, 650, 300]
def tone(x, c):
    """c: scalar or array 0..4 (0 bright, 4 dark): blends the pre-filtered copies."""
    c = np.broadcast_to(np.asarray(c, float), x.shape).clip(0, len(TONES) - 1e-6)
    if np.all(c < 1e-6): return x
    vs = [x] + [lp(x, f) for f in TONES[1:]]; out = np.zeros_like(x); i = np.floor(c).astype(int); fr = c - i
    for k in range(len(vs)): out += vs[k] * (np.where(i == k, 1 - fr, 0) + np.where(i == k - 1, fr, 0))
    return out
def smooth(y, ms=8):
    k = max(1, int(SR * ms / 1000)); w = np.hanning(2 * k + 1); w /= w.sum(); return np.convolve(np.pad(y, k, mode="edge"), w, "valid")
def curve(t, pts):
    """piecewise-linear [(time, value)] on array t."""
    p = np.array(pts, float); return np.interp(t, p[:, 0], p[:, 1])
def stream(smp, m_src, need, a_len=0.2, loop_from=0.4):
    """a real note: its own attack (breath chiff) + the steady part looped on whole periods, long enough for `need` source samples."""
    per = SR / hz(m_src); la = int(loop_from * SR); lb = len(smp) - int(0.18 * SR)
    if lb - la < 0.5 * SR: la = int(0.25 * SR); lb = max(la + int(0.4 * SR), len(smp) - int(0.05 * SR))
    L = int(max(1, np.floor((lb - la) / per)) * per); L = min(L, len(smp) - la - 2)
    seg = smp[la:la + L].copy(); xf = int(0.006 * SR)
    seg[-xf:] = seg[-xf:] * np.linspace(1, 0, xf) + smp[la + L:la + L + xf] * np.linspace(0, 1, xf) if la + L + xf <= len(smp) else seg[-xf:]
    reps = int(np.ceil(max(0, need - la) / L)) + 2
    return np.concatenate([smp[:la], np.tile(seg, reps)])
def resamp(src, n, st):
    """play `src` for n samples with pitch curve st (semitones re the source, array of n)."""
    ratio = 2 ** (st / 12); pos = np.cumsum(ratio) - ratio[0]
    if pos[-1] + 3 >= len(src): src = np.concatenate([src, np.tile(src[-int(0.3 * SR):], int((pos[-1] + 3 - len(src)) / (0.3 * SR)) + 2)])
    i = pos.astype(int); fr = pos - i; return src[i] * (1 - fr) + src[i + 1] * fr
def hiss(n, fc, q=1.2, seed=0):
    r = np.random.default_rng(1900 + seed); return band(r.standard_normal(n), fc, q)

def note(pl, m, dur, amp=1.0, st=None, tn=0.0, ampc=None, k=0, att=True, rel=0.09, trem=None, trem_amp=None, breath=0.0, hold_src=None):
    """one sustained note of a real recording. st(t): extra pitch in semitones; tn: tone (0 bright..4 dark, scalar or fn);
    ampc(t): level fn; trem(t): tremble rate Hz fn, trem_amp(t) -> (pitch semitones, level fraction)."""
    smp, ms = pick(pl, m, k); n = int(dur * SR); t = np.arange(n) / SR
    s = np.zeros(n) + (m - ms)
    if st is not None: s = s + st(t)
    if trem is not None:
        ph = 2 * np.pi * np.cumsum(trem(t)) / SR; pd, ad = trem_amp(t); s = s + pd * np.sin(ph); lev_t = 1 - ad * (0.5 + 0.5 * np.sin(ph + 1.3))
    else: lev_t = 1.0
    src = stream(smp, ms, int(n * 2 ** (np.max(s) / 12)) + 2 * SR); y = resamp(src, n, s)
    c = tn(t) if callable(tn) else tn
    y = tone(y, c)
    env = np.ones(n) if ampc is None else ampc(t)
    f = int(rel * SR); env[-f:] *= np.linspace(1, 0, f) ** 1.5 if f < n else 1
    return y * env * lev_t * amp

class TL:
    """a timeline (stem) of length `length` seconds."""
    def __init__(self, length): self.y = np.zeros(int(length * SR)); self.len = length
    def put(self, t, x, g=1.0):
        i = int(round(t * SR)); i0 = max(0, i); x = x[i0 - i:] if i < 0 else x
        e = min(len(self.y), i0 + len(x)); self.y[i0:e] += x[:e - i0] * g
    def cut(self, t, fade=0.012):
        i = int(t * SR); f = int(fade * SR); self.y[i:i + f] *= np.linspace(1, 0, f)[:len(self.y[i:i + f])]; self.y[i + f:] = 0

def write(name, tl, t0, what):
    y = tl.y; y = np.clip(y, -1, 1); pk = np.abs(y).max()
    with wave.open(f"{OUT}/{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y / max(pk, 1e-9) * 0.89 * 32767).astype(np.int16).tobytes())
    MAN[name] = {"t0": round(t0, 4), "len": round(len(y) / SR, 3), "what": what, "peak": round(float(pk), 4)}
    print(f"  {name:14s} t0 {t0:7.2f}  len {len(y)/SR:5.2f}  {what}")
MAN = {}

# ---------------------------------------------------------------- true pitch, no vibrato
def flatten(x, m):
    """take the player's mistuning and vibrato out of a recorded note: the pitch track is measured and resampled away."""
    per = SR / hz(m); W = int(max(8 * per, 0.02 * SR)); lags = np.arange(int(per * 0.955), int(per * 1.047) + 2); ts, cs = [], []
    for i in range(int(0.06 * SR), len(x) - W - int(per * 1.2), 512):
        a = x[i:i + W]; seg = x[i + lags[0]:i + lags[-1] + W]
        if len(seg) < W + len(lags) - 1 or np.sqrt(np.mean(a * a)) < 1e-4: continue
        c = np.correlate(seg, a, "valid"); en = np.convolve(seg * seg, np.ones(W), "valid"); c = c / np.sqrt(en + 1e-12); k = int(np.argmax(c))
        if not 0 < k < len(c) - 1: continue
        y0, y1, y2 = c[k - 1:k + 2]; kk = k + 0.5 * (y0 - y2) / (y0 - 2 * y1 + y2 - 1e-12)
        ts.append(i + W / 2); cs.append(1200 * np.log2(per / (lags[0] + kk)))     # cents above the written note
    if len(ts) < 4: return x
    cs = np.array(cs); cs = np.array([np.median(cs[max(0, i - 2):i + 3]) for i in range(len(cs))]).clip(-70, 70)
    dev = np.interp(np.arange(len(x)), ts, cs); ratio = 2 ** (-dev / 1200)
    pos = [0.0]; p = 0.0; step = 256
    out_pos = []
    while p < len(x) - 2:                                                          # walk the source at the corrective ratio
        r = ratio[int(p)]; q = p + r * np.arange(step); out_pos.append(q); p = q[-1] + r
    q = np.concatenate(out_pos); q = q[q < len(x) - 1]; i = q.astype(int); fr = q - i
    return x[i] * (1 - fr) + x[i + 1] * fr
_flat = {}
_pick = pick
def pick(pl, m, k=0):
    if not pl or min(abs(q - m) for q in pl) > 3:     # a soft run that could not be cut: the mf recording of the same instrument
        for (inst, art, dyn), v in list(_pool.items()):
            if v is pl: pl = pool(inst, art, "mf")
    smp, ms = _pick(pl, m, k); key = id(smp)
    if key not in _flat: _flat[key] = flatten(smp, ms) if len(smp) > 0.7 * SR else smp
    return _flat[key], ms

# ---------------------------------------------------------------- pools, the breath, the flute
AF = lambda d="mf": pool("AltoFlute", "", d)
CEa = lambda d="mf": pool("Cello", "arco", d); VNa = lambda d="mf": pool("Violin", "arco", d); BAa = lambda d="mf": pool("Bass", "arco", d)
CEp = lambda d="mf": pool("Cello", "pizz", d); VNp = lambda d="mf": pool("Violin", "pizz", d); TUB = lambda: pool("Tuba", "", "ff")
_br = load(ROOT + "/" + json.load(open(ROOT + "/assets/sfx/horror-shelf.json"))["sounds"].__iter__().__next__()["takes"][0]["file"]) if False else None
SHELF = {s["id"]: s for s in json.load(open(ROOT + "/assets/sfx/horror-shelf.json"))["sounds"]}
BREATH = band(hp(load(ROOT + "/" + SHELF["breath-slow"]["takes"][0]["file"]), 500), 2400, 0.5)
_e = smooth(np.abs(BREATH), 120); BREATH = BREATH / np.maximum(_e, _e.max() * 0.15); BREATH /= np.abs(BREATH).max()     # an even air stream from the real breath
def air(n, off=0): return np.resize(np.roll(BREATH, -off), n)
def inhale(tl, t, dur=0.28, amp=0.05, off=0):
    n = int(dur * SR); tt = np.arange(n) / SR; tl.put(t, air(n, off) * np.minimum((tt / (dur * 0.8)) ** 1.6, np.clip((dur - tt) / 0.04, 0, 1)) * amp)
def flute(tl, notes, amp=1.0, dyn="mf", tn=0.3, breath=0.11, t0=0.0, gap=0.0, scoop=0.35, phrase_breath=True):
    """notes = [(midi, start s, length s)] on the film clock; small slide into each note, breath under it and before a phrase."""
    last, end = None, -9
    for k, (m, t, d) in enumerate(notes):
        sl = -0.45 if last is None or t - end > 0.25 else float(np.clip((last - m) * scoop, -1.3, 1.3))
        env = lambda tt, d=d: np.clip(tt / 0.07, 0, 1) ** 0.7 * (1 - 0.12 * np.clip(tt / max(d, 0.3), 0, 1))
        x = note(AF(dyn), m, d + 0.09, st=lambda tt, sl=sl: sl * np.exp(-tt / 0.075), tn=tn, ampc=env, rel=0.11)
        x = x / max(np.sqrt(np.mean(x[:int(min(len(x), 0.8 * SR))] ** 2)), 1e-6) * 0.12 * amp
        e = smooth(np.abs(x), 30); x = x + air(len(x), 7000 * k) * e / max(e.max(), 1e-9) * breath * amp
        if phrase_breath and t - end > 0.25 and t - t0 > 0.3: inhale(tl, t - t0 - 0.3, 0.26, 0.035 * amp, 3000 * k)
        tl.put(t - t0, x); last, end = m, t + d
def string(tl, t, inst, m, d, rms=0.08, a=0.4, rel=0.4, tn=0.6, st=None, shake=0.0, rate=9.0, pts=None, k=0, wob=0.0, t0=0.0):
    """one bowed note at film time t, levelled to `rms`."""
    kw = {}
    if shake or wob: kw = dict(trem=lambda tt: rate + 0 * tt, trem_amp=lambda tt: (wob + 0 * tt, shake + 0 * tt))
    x = note(inst, m, d, st=st, tn=tn, k=k, rel=rel, **kw); x = x / max(np.sqrt(np.mean(x ** 2)), 1e-6) * rms
    tt = np.arange(len(x)) / SR; env = np.clip(tt / max(a, 1e-3), 0, 1) ** 1.2
    if pts is not None: env = env * curve(tt, pts)
    tl.put(t - t0, x * env)
def pluck(tl, t, inst, m, amp=1.0, d=1.2, tn=0.3, k=0, t0=0.0):
    smp, ms = _pick(inst, m, k); n = int(min(d, len(smp) / SR) * SR); y = resamp(smp, n, np.zeros(n) + (m - ms)); y = y / max(np.abs(y).max(), 1e-6) * 0.3 * amp
    f = min(n, int(0.12 * SR)); y[-f:] *= np.linspace(1, 0, f); tl.put(t - t0, tone(y, tn))
def cue(name, a, b, what, fn):
    """render one stem that starts at film time a and is dead at b."""
    if only and name not in only: return
    tl = TL(b - a + 0.05); fn(tl, a); tl.cut(b - a, 0.02 if name not in HARD else 0.006); write(name, tl, a, what)
HARD = {"hit1", "violin4", "climb15", "drive21", "pulse7"}
only = set(sys.argv[sys.argv.index("--only") + 1].split(",")) if "--only" in sys.argv else None

# note numbers (the flute plays the tune an octave below the written one)
Fs3, A3, B3, Cs4, E4 = 54, 57, 59, 61, 64
W = lambda i, n, s=0: TJ["lines"][i]["words"][n][1] + s     # start of word n of line i

# ---- 1-2: a hit of low strings that stays as a tense bowed note; dead with the finger (2 +0.9)
def f_hit1(tl, a):
    for m, inst, lv, k in [(33, BAa("ff"), 0.13, 0), (40, CEa("ff"), 0.12, 0), (45, CEa("ff"), 0.07, 1)]:
        string(tl, 0.0, inst, m, S(2, 0.9) + 0.02, rms=lv, a=0.012, rel=0.02, tn=0.2, k=k, pts=[(0, 1.7), (0.5, 0.75), (1.5, 0.6), (S(2, 0.9), 1.15)])
    string(tl, 0.7, VNa("pp"), 70, S(2, 0.9) - 0.7, rms=0.022, a=1.4, rel=0.02, tn=0.5, shake=0.35, rate=11, pts=[(0, 0.5), (2.8, 1.3)])
cue("hit1", 0.0, S(2, 0.9), "low strings hit, held tense, stops dead with the finger", f_hit1)
# ---- 3: one soft violin, tender, over a cluster that is almost not there
def f_violin3(tl, a):
    for m, t, d in [(69, 0.25, 1.35), (73, 1.55, 0.8), (71, 2.3, 0.75), (69, 2.95, 0.95)]:
        string(tl, t, VNa("pp"), m, d + 0.15, rms=0.08, a=0.28, rel=0.3, tn=1.1, k=1)
cue("violin3", S(3), E(3), "one soft violin, tender", f_violin3)
def f_cluster3(tl, a):
    for j, m in enumerate([47, 48, 49]): string(tl, 0.1 * j, CEa("pp"), m, E(3) - S(3) - 0.1 * j, rms=0.05, a=2.0, rel=0.4, tn=1.8, k=j)
cue("cluster3", S(3), E(3), "cluster B C C# almost not there", f_cluster3)
# ---- 4: small warm violin; 5 breaks it on the head snap (+0.15)
def f_violin4(tl, a):
    for m, t, d in [(69, 0.05, 0.45), (73, 0.45, 0.45), (76, 0.85, 0.65), (78, 1.45, 0.3), (76, 1.7, 0.6)]:
        string(tl, t, VNa("mf"), m, d + 0.1, rms=0.08, a=0.09, rel=0.14, tn=1.2)
cue("violin4", S(4), S(5, 0.15), "small warm violin, broken off by the head snap", f_violin4)
# ---- 6: a string sting with each knock
def f_sting(tl, a, low):
    for j, (m, inst) in enumerate([(low, CEa("ff")), (low + 13, CEa("ff")), (80, VNa("ff")), (81, VNa("ff"))]):
        string(tl, 0.004 * j, inst, m, 0.75, rms=[0.1, 0.08, 0.04, 0.04][j], a=0.012, rel=0.45, tn=0.2, pts=[(0, 1.4), (0.12, 0.8), (0.75, 0.25)])
cue("sting6a", Wd("L06", "read"), Wd("L06", "read", 0.75), "string sting with the first knock", lambda tl, a: f_sting(tl, a, 45))
cue("sting6b", Wd("L06", "door", 0.45), Wd("L06", "door", 1.2), "string sting with the second knock", lambda tl, a: f_sting(tl, a, 44))
# ---- 7: a pulse of low strings, stops dead at their door
STOP7 = S(7, 4.55)
def f_pulse7(tl, a):
    t = 0.0; i = 0
    while t < STOP7 - a - 0.05:
        g = 0.6 + 0.4 * t / (STOP7 - a)
        pluck(tl, t, CEp("mf"), [45, 45, 46, 45][i % 4], amp=g, d=0.7, k=i)
        string(tl, t, BAa("mf"), 33 if i % 4 != 2 else 34, 0.36, rms=0.09 * g, a=0.03, rel=0.12, tn=0.5, k=i)
        t += BEAT / 2 if i % 2 == 0 else BEAT / 2; i += 1
cue("pulse7", S(7), STOP7, "low string pulse, stops dead at their door", f_pulse7)
# ---- 8: a thin high string under her line
def f_high8(tl, a):
    string(tl, 0.0, VNa("pp"), 88, E(8) - a, rms=0.08, a=0.9, rel=0.4, tn=0.0)
cue("high8", S(8, 0.55), E(8), "one thin high string", f_high8)
# ---- 10: the flute alone, warm: first half of the tune on Mom's words; ONE wrong note as the thing leans out
def f_flute10(tl, a):
    t = [W("L10", 0), W("L10", 3), W("L10", 5), W("L10", 7), W("L10", 9), W("L10", 12), W("L10", 14, 0.32)]
    n = [(E4, t[0], t[1] - t[0]), (Cs4, t[1], t[2] - t[1]), (B3, t[2], t[3] - t[2]), (A3, t[3], W("L10", 9) - 0.05 - t[3]),
         (Cs4, t[4], t[5] - t[4]), (B3, t[5], t[6] - t[5]), (53, t[6], E(10) - 0.08 - t[6])]     # F natural where F# belongs
    flute(tl, n, t0=a, amp=1.0)
cue("flute10", S(10), E(10), "flute: first half of the tune, last note wrong (F for F#)", f_flute10)
# ---- 11: the whole tune, warm, on Mom's rhyme
def rhyme_times():
    w = [W("L11", i) for i in range(len(TJ["lines"]["L11"]["words"]))]; return w
def f_flute11(tl, a):
    w = rhyme_times(); end = E(11) - 0.06
    seq = [(E4, w[0]), (Cs4, w[1]), (B3, w[2]), (A3, w[3]),                       # Moon on the roof
           (Cs4, w[4]), (B3, w[5]), (Fs3, w[7]),                                 # mouse in the hall
           (A3, w[8]), (B3, w[9]), (Cs4, w[10]), (E4, w[11]), (Cs4, w[11] + 0.21),     # I've kissed you both
           (B3, w[12]), (Fs3, w[13]), (A3, w[15])]                               # and that is all
    flute(tl, [(m, t, (seq[i + 1][1] if i + 1 < len(seq) else end) - t) for i, (m, t) in enumerate(seq)], t0=a, amp=1.0, phrase_breath=False)
    inhale(tl, w[0] - a - 0.15, 0.14, 0.03)
cue("flute11", S(11), E(11), "flute: the whole tune on the rhyme, warm", f_flute11)
def f_pad11(tl, a):
    for m, t, d, lv in [(45, 0.2, 2.2, 0.06), (52, 0.2, 2.2, 0.045), (50, 2.3, 1.0, 0.05), (45, 3.1, 1.35, 0.06), (52, 3.1, 1.35, 0.045)]:
        string(tl, t, CEa("pp"), m, d, rms=lv, a=0.6, rel=0.5, tn=1.6)
cue("pad11", S(11), E(11), "very soft cello under the rhyme", f_pad11)
# ---- 12: the tune, thin, the last three notes left out
def f_flute12(tl, a):
    w = [W("L12", i) for i in range(len(TJ["lines"]["L12"]["words"]))]; ws = [w[0], W("L12", 1), W("L12", 2), W("L12", 3), W("L12", 4)]
    seq = [(A3, ws[0]), (B3, ws[1]), (Cs4, ws[2]), (E4, ws[3]), (Cs4, ws[4] + 0.12)]
    flute(tl, [(m, t, (seq[i + 1][1] if i + 1 < len(seq) else t + 0.55) - t) for i, (m, t) in enumerate(seq)], t0=a, amp=0.8, dyn="pp", tn=0.0, breath=0.2, phrase_breath=False)
    tl.y[:] = hp(tl.y, 420)
cue("flute12", S(12), E(12), "flute, thin: the tune breaks off before its last three notes", f_flute12)
# ---- 13: the witch has the tune: very low, stops where she stops
def f_flute13(tl, a):
    w = [W("L13", i) for i in range(6)]; stop = TJ["lines"]["L13"]["voiced"][1][1]
    seq = [(E4, w[0]), (Cs4, w[1]), (B3, w[2]), (A3, w[3]), (Cs4, w[4]), (B3, w[5])]
    flute(tl, [(m, t, (seq[i + 1][1] if i + 1 < len(seq) else stop) - t) for i, (m, t) in enumerate(seq)], t0=a, amp=0.8, dyn="pp", tn=1.2, phrase_breath=False)
cue("flute13", S(13), TJ["lines"]["L13"]["voiced"][1][1], "flute very low under the witch's rhyme, stops where she stops", f_flute13)
# ---- 14: the tune finished, deep and beautiful (cello two octaves down + low flute), last note a half step wrong
def deep14():
    w = [W("L14", i) for i in range(len(TJ["lines"]["L14"]["words"]))]; end = E(14) - 0.05
    seq = [(Fs3, S(14) + 0.04), (A3, w[1]), (B3, w[2]), (Cs4, w[3]), (E4, w[4]), (Cs4, w[4] + 0.2), (B3, w[5]), (Fs3, w[6]), (A3 - 1, w[8])]     # G# for A
    return [(m, t, (seq[i + 1][1] if i + 1 < len(seq) else end) - t) for i, (m, t) in enumerate(seq)]
def f_flute14(tl, a): flute(tl, deep14(), t0=a, amp=0.9, tn=0.5, phrase_breath=False)
cue("flute14", S(14), E(14), "low flute: the tune finished, last note G# for A", f_flute14)
def f_cello14(tl, a):
    for i, (m, t, d) in enumerate(deep14()): string(tl, t, CEa("mf"), m - 12, d + 0.16, rms=0.1, a=0.1, rel=0.2, tn=0.5, t0=a, k=1, st=lambda tt, i=i: (-0.35 if i else 0) * np.exp(-tt / 0.09))
    string(tl, S(14) + 0.05, BAa("mf"), 33, 1.75, rms=0.05, a=0.5, rel=0.4, tn=1.0, t0=a)
    string(tl, W("L14", 5), BAa("mf"), 33, E(14) - W("L14", 5), rms=0.05, a=0.5, rel=0.3, tn=1.0, t0=a)
cue("cello14", S(14), E(14), "deep cello (two octaves down) with the tune", f_cello14)
# ---- 15-16: a cello climbing by half steps, cut dead by the bar
def f_climb15(tl, a):
    n = 7; step = (S(16, 0.08) - a) / n
    for i in range(n):
        g = 0.55 + 0.45 * i / (n - 1)
        string(tl, i * step, CEa("mf"), 45 + i, step + 0.1, rms=0.1 * g, a=0.07, rel=0.08, tn=0.8 - 0.1 * i, k=1, shake=0.1 * i / n, rate=8)
        if i >= 3: string(tl, i * step, VNa("mf"), 69 + i, step + 0.1, rms=0.03 * g, a=0.1, rel=0.08, tn=0.4, shake=0.5, rate=12)
cue("climb15", S(15), S(16, 0.08), "cello climbing by half steps, cut dead by the bar", f_climb15)
# ---- 17: +0.5 the biggest hit of the film; jerks with the finger; ends in nothing
T17 = S(17, 0.5); JERK = [S(17, 1.1) + u for u in (0.0, 0.15, 0.29, 0.45, 0.58, 0.74, 0.86, 1.03, 1.17, 1.33)]
def f_hit17(tl, a):
    for m, lv, k in [(33, 0.2, 0), (40, 0.16, 0), (45, 0.11, 1)]:
        x = TL(1.6); string(x, 0, TUB() if m < 45 else CEa("ff"), m, 1.6, rms=lv, a=0.012, rel=0.9, tn=0.0, pts=[(0, 1.6), (0.25, 1.0), (1.6, 0.35)], k=k); tl.put(0, x.y)
    string(tl, 0, BAa("ff"), 28, 2.2, rms=0.14, a=0.012, rel=0.8, tn=0.0, shake=0.4, rate=9)
    for j, m in enumerate([80, 81, 82, 87]):     # screeching violins, sliding up
        string(tl, 0.012 * j, VNa("ff"), m, 1.45, rms=0.07, a=0.015, rel=0.6, tn=0.0, st=lambda tt, j=j: (1.5 + 0.5 * j) * (tt / 1.45) ** 1.3, shake=0.45, rate=13 + 1.7 * j, wob=0.3, k=j)
cue("hit17", T17, T17 + 2.3, "biggest hit: tuba, bass, cellos, screeching violins", f_hit17)
def f_jerks17(tl, a):
    for i, t in enumerate(JERK):
        string(tl, t, CEa("ff"), 37 + i, 0.14, rms=0.13, a=0.008, rel=0.07, tn=0.0, t0=a, k=i % 2)
        string(tl, t, VNa("ff"), 76 + i, 0.12, rms=0.05, a=0.006, rel=0.06, tn=0.0, t0=a, st=lambda tt: 0.8 * tt / 0.12)
        string(tl, t, TUB(), 33 + (i % 3), 0.15, rms=0.1, a=0.01, rel=0.08, tn=0.3, t0=a)
    t1 = S(17, 2.55)     # she goes backwards up the wall: the strings pulled up and away, to nothing
    for j, m in enumerate([57, 63, 70]):
        string(tl, t1, CEa("ff") if m < 62 else VNa("ff"), m, E(17) - 0.12 - t1, rms=0.09, a=0.06, rel=0.5, tn=0.3, t0=a, st=lambda tt: 7.0 * (tt / 1.4) ** 1.7, shake=0.35, rate=14 + j, pts=[(0, 1.0), (0.5, 0.8), (E(17) - 0.12 - t1, 0.04)], k=j)
cue("jerks17", S(17, 1.05), E(17) - 0.1, "stabs in jerks with the finger, then pulled up into nothing", f_jerks17)
# ---- 18: a small plucked march, one step higher each quarter (0.75 s)
def f_march18(tl, a):
    for q, up in enumerate([0, 2, 4, 7]):
        t = q * 0.75
        pluck(tl, t, CEp("mf"), 45 + up, amp=1.0, d=0.7, k=q); pluck(tl, t + 0.375, CEp("mf"), 52 + up, amp=0.6, d=0.35, k=q + 1)
        for i, (m, u) in enumerate([(76, 0.0), (73, 0.1875), (71, 0.375), (69, 0.5625)]):
            pluck(tl, t + u, VNp("mf"), m + up, amp=[0.95, 0.7, 0.75, 0.85][i], d=0.4, tn=0.3, k=i)
    pluck(tl, 3.0, VNp("mf"), 81 + 7 - 12, amp=1.0, d=0.3); pluck(tl, 3.0, CEp("mf"), 52, amp=1.0, d=0.3)
cue("march18", S(18), E(18), "small plucked march, a step higher each quarter", f_march18)
# ---- 19: two notes of the tune
def f_two19(tl, a):
    end = TJ["lines"]["L18"]["voEnd"]; flute(tl, [(E4, end + 0.1, 0.34), (Cs4, end + 0.44, E(19) - 0.05 - end - 0.44)], t0=a, amp=1.0, tn=0.8)
cue("two19", S(19), E(19), "two notes of the tune", f_two19)
# ---- 20: a very low string
def f_low20(tl, a):
    string(tl, 0.0, BAa("mf"), 33, E(20) - a, rms=0.1, a=1.2, rel=0.35, tn=1.0, pts=[(0, 0.6), (E(20) - a, 1.2)])
    string(tl, 0.8, CEa("pp"), 40, E(20) - a - 0.8, rms=0.04, a=1.0, rel=0.3, tn=1.6)
cue("low20", S(20, 0.2), E(20), "a very low string", f_low20)
# ---- 21: the strings drive, cut at the shot's end
def f_drive21(tl, a):
    L = E(21) - a; t = 0.0; i = 0
    while t < L - 0.08:
        g = 0.65 + 0.35 * t / L; m = [33, 33, 34, 33, 36, 34][i % 6]
        string(tl, t, CEa("ff"), m + 12, 0.17, rms=0.11 * g, a=0.012, rel=0.06, tn=0.3, k=i % 2)
        string(tl, t, BAa("ff"), m, 0.2, rms=0.09 * g, a=0.015, rel=0.08, tn=0.4, k=i % 2)
        t += max(0.19, 0.3 - 0.1 * t / L); i += 1
    for j, m in enumerate([69, 70]): string(tl, 0.0, VNa("mf"), m, L, rms=0.035, a=L * 0.7, rel=0.02, tn=0.4, shake=0.7, rate=12 + j, st=lambda tt: 2.0 * tt / L, k=j)
cue("drive21", S(21), E(21), "low strings drive, cut at the shot's end", f_drive21)
# ---- 24: the tune alone, far away, one flute
def f_far24(tl, a):
    w = [W("L22", i) for i in range(5)]
    seq = [(E4, a + 0.05), (Cs4, w[0] + 0.02), (B3, w[2]), (A3, w[4])]
    flute(tl, [(m, t, (seq[i + 1][1] if i + 1 < len(seq) else E(24) - 0.06) - t) for i, (m, t) in enumerate(seq)], t0=a, amp=0.8, dyn="pp", tn=1.3, breath=0.08, phrase_breath=False)
cue("far24", S(24), E(24), "one flute far away: moon on the roof", f_far24)
# ---- 25: the strings rise, almost happy, warm
def f_rise25(tl, a):
    L = E(25) - a
    for j, (m, t, lv) in enumerate([(45, 0.0, 0.08), (52, 0.3, 0.06), (57, 0.9, 0.055), (61, 1.8, 0.05), (64, 2.5, 0.045), (69, 3.1, 0.035)]):
        string(tl, t, (CEa("mf") if m < 60 else VNa("mf")), m, L - t + 0.02, rms=lv, a=1.1, rel=0.05, tn=1.0, pts=[(0, 0.5), (L - t, 1.5)], k=j % 2)
    for m, t, d in [(64, 0.3, 1.0), (66, 1.3, 1.0), (68, 2.3, 0.85), (69, 3.15, 0.85)]:
        string(tl, t, VNa("mf"), m + 0, d + 0.1, rms=0.06, a=0.25, rel=0.15, tn=0.8, pts=[(0, 0.8), (d, 1.2)])
cue("rise25", S(25), E(25), "strings rise, almost happy, warm", f_rise25)
# ---- 26-27: the full warm chord and the tune; from 27 +1.0 one string slides a quarter tone out and stays
SLIDE = S(27, 1.0)
def f_chord26(tl, a):
    L = E(27) - a
    for j, (m, inst, lv) in enumerate([(33, BAa("mf"), 0.06), (45, CEa("mf"), 0.065), (52, CEa("mf"), 0.05), (57, CEa("mf"), 0.04), (64, VNa("mf"), 0.028), (69, VNa("mf"), 0.02)]):
        d = L; string(tl, 0.012 * j, inst, m, d, rms=lv, a=0.18, rel=0.25, tn=1.0, k=j % 2, pts=[(0, 1.25), (1.2, 0.95), (L, 1.0)])
cue("chord26", S(26), E(27), "full warm A chord", f_chord26)
def f_slide27(tl, a):
    L = E(27) - a; u = SLIDE - a
    string(tl, 0.05, VNa("mf"), 73, L - 0.05, rms=0.06, a=0.3, rel=0.2, tn=0.6, st=lambda tt: -0.5 * np.clip((tt + 0.05 - u) / 0.9, 0, 1), pts=[(0, 0.7), (u - 0.1, 0.7), (u + 0.9, 1.45), (L, 1.45)])
cue("slide27", S(26), E(27), "one violin C# slides a quarter tone down at 27 +1.0 and stays", f_slide27)
def tune26():
    w = W("L25", 0); t1 = S(26, 0.12); b = 0.52
    one = [(E4, t1, b), (Cs4, t1 + b, b), (B3, t1 + 2 * b, b), (A3, t1 + 3 * b, w - (t1 + 3 * b))]
    three = [(A3, w, W("L25", 1) - w), (B3, W("L25", 1), W("L25", 2) - W("L25", 1)), (Cs4, W("L25", 2), W("L25", 3) - W("L25", 2)), (E4, W("L25", 3), 1.55), (Cs4, W("L25", 3) + 1.55, E(27) - 0.05 - W("L25", 3) - 1.55)]
    ta = t1 + 3 * b + 0.14
    two = [(Cs4, ta, 0.36), (B3, ta + 0.36, 0.36), (Fs3, ta + 0.72, w - ta - 0.72)]
    return one, two, three
def f_flute26(tl, a):
    one, two, three = tune26(); flute(tl, one + three, t0=a, amp=1.0, tn=0.2)
cue("flute26", S(26), E(27), "flute: the tune, line 1 and line 3 (on her words)", f_flute26)
def f_violin26(tl, a):
    one, two, three = tune26()
    for m, t, d in one + two + three: string(tl, t, VNa("mf"), m + 12, d + 0.14, rms=0.05, a=0.12, rel=0.18, tn=1.1, t0=a, k=1)
cue("violin26", S(26), E(27), "violin an octave up, answers with line 2", f_violin26)
# ---- 28: no music until "and that is all": the tune's last three notes, the last one wrong; the latch falls on "all"
def f_last28(tl, a):
    w = [W("L26", i) for i in range(4)]
    flute(tl, [(B3, w[0], w[1] - w[0]), (Fs3, w[1], w[3] - w[1]), (A3 + 1, w[3], E(28) - 0.32 - w[3])], t0=a, amp=1.0, tn=0.4, phrase_breath=False)     # Bb for A
cue("last28", W("L26", 0, -0.02), E(28) - 0.3, "the last three notes, the last one wrong (Bb for A)", f_last28)
json.dump(MAN, open(OUT + "/manifest.json" if not only else OUT + "/manifest-part.json", "w"), indent=1)
