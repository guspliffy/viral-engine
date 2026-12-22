#!/usr/bin/env python3
# USAGE  python3 CLIP/flute.py [--only name,name]   (CLIP = storyboards/series/legend/jiangshi)
# The Jiangshi score: bamboo-style flute + strings + low brass, ALL cut from real recordings (University of Iowa Musical
# Instrument Samples, free for any use, see assets/music/jiangshi/SOURCES.md; raw files in out/legend-jiangshi/iowa/).
# Nothing is synthesised: a note is a real recording, re-pitched (tiny slides, quarter-tone bends), looped on whole periods,
# filtered (tone) and shaped (level, tremble). The only generated material is the breath hiss that takes over when the held note
# breaks: seeded noise shaped like the flute's own noise floor (band round 2x the pitch).
# Reads timing.json (the 1x board clock) so every cue sits on its shot; writes out/legend-jiangshi/stems/<name>.wav (mono 44.1 kHz,
# starts at 0) + stems/manifest.json {name: {t0, len, what}} which jiangshi-mix.mjs places. Re-run after timing.json changes.
# Tune: key D, D E G A B, 66 beats a minute, 6 beats a bar:
#   bar1 D4 1, E4 1, G4 1, A4 3 | bar2 G4 1, E4 1, D4 4 | bar3 E4 1, G4 1, A4 1, B4 2, A4 1 | bar4 G4 1, E4 1, D4 4.
# The HELD NOTE is A4 (the girl's held breath): it starts full, loses body, trembles faster and wider, breaks into breath noise.
import json, os, re, subprocess, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../..")
RAW = ROOT + "/out/legend-jiangshi/iowa"; OUT = ROOT + "/out/legend-jiangshi/stems"; os.makedirs(OUT, exist_ok=True)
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
BEAT = 60 / 66.0
rng = np.random.default_rng(1900)   # seeded: the same noise every run

# ---------------------------------------------------------------- notes + the Iowa pools
NAMES = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
def midi(n):
    m = re.match(r"([A-G])([b#]?)(\d)$", n); return 12 * (int(m.group(3)) + 1) + NAMES[m.group(1)] + {"b": -1, "#": 1, "": 0}[m.group(2)]
def hz(m): return 440.0 * 2 ** ((m - 69) / 12)

def load(p):
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(b, np.float32).astype(np.float64)

def segments(x, n_want, pizz=False):
    """cut a chromatic run into its notes: sustained = gaps of silence, plucked = onsets."""
    h = 441; n = len(x) // h; e = np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1)); db = 20 * np.log10(e + 1e-9)
    if n_want == 1:
        on = np.where(db > db.max() - 30)[0]; return [(max(0, on[0] * h - 441), len(x))]
    if not pizz:
        for thr in (-35, -40, -30, -45, -25, -50):
            on = db > db.max() + thr; out = []; s = None
            for i, v in enumerate(on):
                if v and s is None: s = i
                if (not v) and s is not None:
                    if (i - s) >= 25: out.append((s * h, i * h))
                    s = None
            if s is not None and (n - s) >= 25: out.append((s * h, n * h))
            if len(out) == n_want: return out
        return None
    # plucked: a pluck = a jump of 10 dB in 20 ms after quiet; keep the loudest per 0.9 s
    d = db[2:] - db[:-2]; c = [i for i in range(len(d)) if d[i] > 10 and db[i + 2] > db.max() - 40]
    marks = []
    for i in c:
        if not marks or (i - marks[-1]) > 60: marks.append(i)
    if len(marks) != n_want: return None
    return [(m * h, (marks[k + 1] * h if k + 1 < len(marks) else min(len(x), m * h + 4 * SR))) for k, m in enumerate(marks)]

_pool = {}
def pool(inst, art, dyn):
    """{midi: samples} from every Iowa file of that instrument / articulation / dynamic."""
    key = (inst, art, dyn)
    if key in _pool: return _pool[key]
    res = {}
    for f in sorted(os.listdir(RAW)):
        p = f[:-5].split(".")
        if p[0] != inst or not f.endswith(".aiff"): continue
        if inst == "Flute": ok = p[1] == art and p[2] == dyn; rng_ = p[3]
        elif inst in ("Tuba", "AltoFlute"): ok = p[1] == dyn; rng_ = p[2]
        else: ok = p[1] == art and p[2] == dyn; rng_ = p[4]
        if not ok: continue
        m = re.match(r"([A-G][b#]?\d)([A-G][b#]?\d)?$", rng_); a = midi(m.group(1)); b = midi(m.group(2)) if m.group(2) else a
        x = load(RAW + "/" + f); sg = segments(x, b - a + 1, pizz=(art == "pizz"))
        if sg is None: print("  skip", f, file=sys.stderr); continue
        for k, (s0, s1) in enumerate(sg):
            res.setdefault(a + k, []).append(x[s0:s1])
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

# ---------------------------------------------------------------- the flute
FL = lambda dyn="mf": pool("Flute", "nonvib", dyn)
D4, E4, G4, A4, B4 = 62, 64, 67, 69, 71
TUNE = [[(D4, 1), (E4, 1), (G4, 1), (A4, 3)], [(G4, 1), (E4, 1), (D4, 4)], [(E4, 1), (G4, 1), (A4, 1), (B4, 2), (A4, 1)], [(G4, 1), (E4, 1), (D4, 4)]]

def phrase(tl, t0, notes, beat=BEAT, amp=1.0, dyn="mf", tn=0.0, scoop=0.35, gap=0.0, prev=None, vol=None, bends=None, hold_last=None):
    """play (midi, beats) notes from t0; slides = a small scoop into each note from the one before (bamboo, no vibrato).
    bends [(time, semitones)] = cumulative pitch steps (the cracks); returns end time."""
    t = t0; pl = FL(dyn)
    for k, (m, b) in enumerate(notes):
        d = b * beat * (1 - gap) if k < len(notes) - 1 else (hold_last or b * beat)
        pm = prev if k == 0 else notes[k - 1][0]
        sl = 0.0 if pm is None else float(np.clip((pm - m) * scoop, -1.6, 1.6))
        def stf(tt, sl=sl, t=t):
            y = sl * np.exp(-tt / 0.07)
            if bends: y = y + sum(-q * (1 / (1 + np.exp(-(tt + t - tb) / 0.012))) for tb, q in bends)
            return y
        env = (lambda tt, d=d: 1 - 0.06 * tt / max(d, 0.3)) if vol is None else vol(t)
        tl.put(t, note(pl, m, d + 0.04, amp=amp, st=stf, tn=tn, ampc=env, k=k, rel=0.1))
        t += b * beat
    return t

def held_flute(tl, t0, dur, tb=None, a0=1.0, a1=0.15, tone0=0.0, tone1=3.2, rate=(4.8, 9.5), depth=(0.04, 0.55), lev=(0.0, 0.45), dyn="mf", hiss_lvl=0.5, hiss_from=None, offset=0.0, floor=0.0):
    """THE HELD A4: full -> loses body (tone darkens, level falls) -> trembles faster and wider -> breaks into breath noise at tb."""
    n = int(dur * SR); t = np.arange(n) / SR; p = t / dur; tbk = (tb if tb is not None else dur)
    q = np.clip(t / tbk, 0, 1) ** 1.3
    amp = lambda tt: np.interp(tt, [0, tbk], [a0, a1]); tnf = lambda tt: tone0 + (tone1 - tone0) * np.clip(tt / tbk, 0, 1) ** 1.2
    rt = lambda tt: rate[0] + (rate[1] - rate[0]) * np.clip(tt / tbk, 0, 1) ** 1.5
    ta = lambda tt: (depth[0] + (depth[1] - depth[0]) * np.clip(tt / tbk, 0, 1) ** 1.6, lev[0] + (lev[1] - lev[0]) * np.clip(tt / tbk, 0, 1) ** 1.6)
    tb_i = int(tbk * SR) if tb is not None else n
    y = note(FL(dyn), A4, dur, ampc=lambda tt: np.where(tt < tbk, amp(tt), amp(tbk) * np.clip(1 - (tt - tbk) / 0.35, 0, 1)),
             tn=tnf, trem=rt, trem_amp=ta, rel=0.05, st=lambda tt: offset + 0 * tt)
    if tb is not None:   # the note breaks: it falls into air, the tube still hisses at 2x the pitch
        h = hiss(n, 2 * hz(A4) * 1.5, 1.0, 1)
        he = np.interp(t, [tbk - 0.15, tbk + 0.05, tbk + 0.5, dur], [0, 1, 0.65, 0.0]) if hiss_from is None else np.interp(t, hiss_from[0], hiss_from[1])
        y = y + h * he * hiss_lvl * np.abs(y).max() * 0.55 / max(np.abs(h).max(), 1e-9) * 3
    tl.put(t0, y * (1 - floor) + 0 * y)
