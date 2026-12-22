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

# ---------------------------------------------------------------- strings, brass, plucks (same real-recording engine)
CEa = lambda d="mf": pool("Cello", "arco", d); VNa = lambda d="mf": pool("Violin", "arco", d); BAa = lambda d="mf": pool("Bass", "arco", d)
CEp = lambda d="mf": pool("Cello", "pizz", d); BAp = lambda d="mf": pool("Bass", "pizz", d); VNp = lambda d="mf": pool("Violin", "pizz", d)
TUB = lambda d="ff": pool("Tuba", "", d)
def swell(a, r, pts=None):
    """level fn: rise over a seconds; optional [(t, level)] shape on top."""
    return lambda t: np.clip(t / max(a, 1e-3), 0, 1) ** 1.2 * (1 if pts is None else curve(t, pts))
def bow(tl, t, pl, m, dur, amp=1.0, a=0.35, tn=0.0, st=None, trem=None, depth=0.5, rate=9.0, pts=None, k=0, rel=0.25, wob=0.0):
    """a bowed string note. trem = bow shake: level dips `depth` at `rate` Hz (+- jitter), pitch shaking by wob semitones."""
    kw = {}
    if trem or wob:
        kw = dict(trem=lambda tt: rate + 0 * tt, trem_amp=lambda tt: (wob + 0 * tt, depth * trem + 0 * tt if trem else 0 * tt))
    tl.put(t, note(pl, m, dur, amp=amp, st=st, tn=tn, ampc=swell(a, rel, pts), k=k, rel=rel, **kw))
def hit(tl, t, pl, m, amp=1.0, dur=2.2, tn=0.0, k=0, rate_up=0.0, fade=0.4):
    """a plucked / struck note, played as recorded (attack + natural decay), re-pitched to m."""
    smp, ms = pick(pl, m, k); n = int(min(dur, len(smp) / SR) * SR); st = np.zeros(n) + (m - ms) + rate_up
    y = resamp(smp, n, st); f = int(fade * SR); y[-f:] *= np.linspace(1, 0, f); tl.put(t, tone(y, tn) * amp)
def breath_in(tl, t, dur, amp=1.0, fc=3200, seed=0, shape=(0.25, 0.9)):
    """the flute player's breath before a note: noise round the flute's own band (a rise, a stop)."""
    n = int(dur * SR); tt = np.arange(n) / SR; h = hiss(n, fc, 0.9, seed)
    env = np.minimum(np.clip(tt / (dur * shape[1]), 0, 1) ** 1.6, np.clip((dur - tt) / 0.05, 0, 1))
    tl.put(t, h / max(np.abs(h).max(), 1e-9) * env * amp)
def jit(i, spread=0.12, seed=7): return float(np.random.default_rng(seed + i).uniform(-spread, spread))

def build(only=None):
    want = lambda n: only is None or n in only
    P = {}
    # ---- 1-3: the held A4 alone, tension strings under it. It breaks at 3 +0.5; everything dies on the BELL at 4 +0.15.
    if want("held-1-3"):
        tl = TL(S(3, 0.5) + 1.0); held_flute(tl, 0.0, S(3, 0.5) + 0.9, tb=S(3, 0.5), a0=1.0, a1=0.2, tone1=3.4); tl.cut(S(4, 0.15)); write("held-1-3", tl, 0, "held A4: full -> thin -> shakes -> breaks at 3 +0.5")
    if want("scratch-1-3"):
        t_end = S(4, 0.15); tl = TL(t_end); n = len(tl.y)
        # violins on G sharp + A (a semitone: the scratch), cello under; bow noise = shakes of 9-14 Hz that get faster and deeper; rise to the drink (3 +0.9)
        tdr = S(3, 0.9)
        for j, (m, d) in enumerate([(80, 0.0), (81, 0.3), (80, 1.7), (81, 2.4), (82, 4.4)]):
            bow(tl, d, VNa("mf"), m, t_end - d, amp=0.5 + 0.1 * j, a=1.6, tn=0.4 + 0.3 * (j % 2), trem=1.0, depth=0.8, rate=10 + 1.5 * j, wob=0.15, k=j,
                pts=[(0, 0.04), (tdr - d - 2.4, 0.2), (tdr - d, 1.0), (t_end - d, 1.0)])
        bow(tl, 0.8, CEa("mf"), 56, t_end - 0.8, amp=0.7, a=2.2, tn=1.0, trem=1.0, depth=0.6, rate=7, pts=[(0, 0.03), (tdr - 0.8, 1.0), (t_end, 1.0)], k=1)
        bow(tl, 1.5, CEa("mf"), 57, t_end - 1.5, amp=0.6, a=2.2, tn=1.0, trem=1.0, depth=0.6, rate=8, pts=[(0, 0.03), (tdr - 1.5, 1.0), (t_end, 1.0)], k=2)
        tl.cut(t_end, 0.01); write("scratch-1-3", tl, 0, "violins+cello on G# + A, rising to the drink, cut dead on the bell")
    if want("bite-3"):
        tl = TL(1.6); hit(tl, 0, CEp("mf"), 38, amp=1.0, dur=1.5); bow(tl, 0, BAa("mf"), 28, 1.2, amp=0.8, a=0.03, rel=0.6, tn=0.3, k=0); write("bite-3", tl, S(3, 0.9), "low string bite on the drink")
    # ---- 4B: the first four notes of the tune, soft
    if want("tune-4"):
        tl = TL(5.0); t0 = 0.0; pl = FL("pp"); b = BEAT
        for k, (m, bb) in enumerate(TUNE[0][:4]):
            pm = None if k == 0 else TUNE[0][k - 1][0]; sl = 0 if pm is None else float(np.clip((pm - m) * 0.35, -1.6, 1.6)); d = bb * b if k < 3 else 2.2
            tl.put(t0, note(pl, m, d + 0.05, amp=0.9, st=lambda tt, sl=sl: sl * np.exp(-tt / 0.07), tn=1.0, ampc=(lambda tt: 1 - 0.1 * tt) if k < 3 else (lambda tt: np.clip(1 - tt / 2.2, 0, 1) ** 1.5), k=k, rel=0.12)); t0 += bb * b
        write("tune-4", tl, F(4, "B", 0.1) if False else Fr(4, "B", 0.1), "first four notes of the tune, soft")
    # ---- 5-7: low plucked strings, slow, uneven; wrong high notes; the growing cluster under 7B
    if want("plucks-5-7"):
        a0 = S(5, 0.35); a1 = Wd("L06", "hunger", -0.02); tl = TL(a1 - a0 + 0.2); t = 0.0; i = 0
        seq = [38, 33, 38, 36, 33, 41, 38, 33, 36, 38, 34, 38, 33, 36, 41, 38]
        gaps = [1.05, 0.62, 1.4, 0.8, 1.7, 0.55, 1.15, 0.95, 1.5, 0.7, 1.25, 0.85, 1.6, 0.6, 1.1, 1.3]
        while t < a1 - a0 - 0.1 and i < 16:
            hit(tl, t, CEp("mf") if i % 3 else BAp("mf"), seq[i], amp=0.55 + 0.4 * ((i * 5) % 3) / 2, dur=2.5, tn=0.5 + 0.2 * (i % 2), k=i); t += gaps[i]; i += 1
        write("plucks-5-7", tl, a0, "slow uneven low plucks (cello/bass pizz)")
    if want("wrong-5"):
        tl = TL(1.6); hit(tl, 0, VNp("mf"), 82, amp=1.0, dur=1.4, tn=0.0); write("wrong-5", tl, Wd("L04", "back", -0.05), "one wrong high string note: corner lets go (5)")
    if want("wrong-6"):
        tl = TL(1.6); hit(tl, 0, VNp("mf"), 80, amp=1.0, dur=1.4, tn=0.0, k=1); write("wrong-6", tl, Wd("L05", "paper", -0.05), "one wrong high string note: corner lets go (6)")
    if want("cluster-7"):
        a0 = Fr(7, "B", 0.0); a1 = Wd("L06", "hunger", 0.0); L = a1 - a0; tl = TL(L)
        for j, m in enumerate([57, 58, 59, 70]):
            bow(tl, 0.05 * j, CEa("pp") if m < 65 else VNa("mf"), m, L - 0.05 * j, amp=0.9 if m < 65 else 0.35, a=L * 0.8, tn=0.4, trem=1.0, depth=0.5, rate=6 + j, wob=0.1, pts=[(0, 0.02), (L, 1.0)], k=j)
        tl.cut(L, 0.02); write("cluster-7", tl, a0, "slow cluster (A, Bb, B + high) growing as the hand comes near, stopped dead on her head turn")
    if want("scrape-8"):
        tl = TL(2.4); bow(tl, 0, CEa("ff"), 36, 2.0, amp=1.0, a=0.15, rel=0.7, tn=0.0, trem=1.0, depth=0.85, rate=17, wob=0.35, st=lambda tt: -0.9 * tt / 2.0, pts=[(0, 0.5), (0.4, 1), (1.4, 0.8), (2.0, 0.0)]); write("scrape-8", tl, S(8, 2.05), "one long bowed scrape (cello C2, rough bow) as the paper swings")
    # ---- 9-10: the held A4 again + a low cello that climbs by half steps; cut as the paper comes off
    cut10 = Fr(10, "B", 0.95)
    if want("held-9-10"):
        d = cut10 - S(9); tl = TL(d); held_flute(tl, 0.0, d, tb=None, a0=0.8, a1=0.45, tone0=0.8, tone1=2.4, rate=(5.0, 8.5), depth=(0.1, 0.45), lev=(0.1, 0.4), dyn="pp"); tl.cut(d, 0.02); write("held-9-10", tl, S(9), "the held A4 again, cut when the paper comes off")
    if want("climb-9-10"):
        d = cut10 - S(9, 0.1); tl = TL(d); step = 0.92; i = 0
        while i * step < d - 0.3:
            bow(tl, i * step, CEa("pp"), 36 + i, step + 0.45, amp=0.8, a=0.35, rel=0.35, tn=0.7, k=i % 2); i += 1
        tl.cut(d, 0.02); write("climb-9-10", tl, S(9, 0.1), "low cello climbing by half steps, C2 up")
    # ---- 11: real silence 0.7 s, then the flute, warm: bars 1-2; the tune stops before the last note at 14 +0.1
    stop14 = S(14, 0.1)
    if want("tune-11"):
        t0 = S(11, 0.7); tl = TL(stop14 - t0 + 0.1); end = phrase(tl, 0, TUNE[0] + TUNE[1], dyn="mf", tn=0.5, hold_last=3.7, vol=lambda t0_: (lambda tt: 1 - 0.05 * tt)); tl.cut(stop14 - t0, 0.03); write("tune-11", tl, t0, "bars 1-2, warm; cut before the last D at 14 +0.1")
    if want("warm-12-13"):
        a0 = S(12); L = stop14 - a0; tl = TL(L); ch = [(0, [50, 57, 66]), (BEAT * (S(11, 0.7) + 6 * BEAT - a0) / BEAT / 1.0 if False else (S(11, 0.7) + 6 * BEAT - a0), [43, 50, 59])]
        for tt0, ms_ in ch:
            for j, m in enumerate(ms_):
                bow(tl, max(0, tt0) , CEa("mf") if m < 60 else VNa("mf"), m, L - max(0, tt0), amp=[1.0, 0.8, 0.45][j], a=0.9, tn=1.0 + 0.3 * j, k=j) if tt0 <= 0 else bow(tl, tt0, CEa("mf") if m < 60 else VNa("mf"), m, L - tt0, amp=[1.0, 0.8, 0.45][j], a=0.9, tn=1.0 + 0.3 * j, k=j)
        # first chord must end where the second begins
        tl.cut(L, 0.03); write("warm-12-13", tl, a0, "warm strings under the tune (D, then G), cut with the flute")
    # ---- 15-16: one low string line that turns up as the paper burns
    if want("line-15-16"):
        a0 = S(15, 0.1); a1 = S(17, 0.05); L = a1 - a0; tl = TL(L); seq = [(38, 0.0, 1.6), (40, 1.5, 1.6), (43, 3.0, 1.6), (45, 4.5, 1.7), (43, 6.1, 1.3), (45, 7.3, 1.7)]
        for j, (m, tt, d) in enumerate(seq):
            if tt < L - 0.2: bow(tl, tt, CEa("mf"), m, min(d, L - tt), amp=1.0, a=0.5, rel=0.4, tn=0.9, trem=1.0, depth=0.1, rate=5.5, k=j)
        tl.y *= np.interp(np.arange(len(tl.y)) / SR, [0, S(16) - a0, S(16, 1.0) - a0, L], [0.5, 0.55, 1.0, 0.8]); tl.cut(L, 0.05)
        write("line-15-16", tl, a0, "one low cello line, up at the burning (16)")
    # ---- 17: the flute, faster, short of breath, bars run together; stops with each freeze
    if want("flute-17"):
        a0 = S(17, 0.1); L = E(17) - a0; tl = TL(L); b = 0.5; fr1 = S(17, 2.6) - a0; fr2 = S(17, 3.3) - a0
        seg = [(0.0, fr1, 0), (fr1 + 0.42, fr2, 6), (fr2 + 0.42, L, 12)]
        notes = [m for bar in TUNE for m, bb in bar for _ in [0]]; lens = [bb for bar in TUNE for m, bb in bar]; flat = list(zip(notes, lens))
        for (s0, s1, k0) in seg:
            t = s0; k = k0; first = True
            while t < s1 - 0.08 and k < len(flat):
                m, bb = flat[k]; d = min(bb * b * 0.92, s1 - t); sl = 0 if k == 0 else float(np.clip((flat[k - 1][0] - m) * 0.4, -1.7, 1.7))
                lv = 0.9 - 0.35 * (t / L); tl.put(t, note(FL("mf"), m, d + 0.05, amp=lv, st=lambda tt, sl=sl: sl * np.exp(-tt / 0.06) + 0.12 * np.sin(2 * np.pi * 7 * tt), tn=0.5 + 1.8 * t / L, k=k, rel=0.06)); t += bb * b; k += 1
            if s0 > 0.1: breath_in(tl, s0 - 0.28, 0.26, amp=0.25, seed=int(s0 * 10))      # she takes a breath before she goes on
            tl.cut(min(s1, L), 0.03) if False else None
        # a gasp of air between the bars: the flute is short of breath
        for tt, sd in [(1.55, 5), (3.0 if fr1 > 3.0 else fr1 - 0.3, 6)]:
            breath_in(tl, tt, 0.18, amp=0.18, seed=sd)
        write("flute-17", tl, a0, "flute faster, short of breath; stops with the freezes (+2.6, +3.3)")
    if want("cold-17"):
        a0 = S(17, 3.3); L = E(17) - a0 + 0.25; tl = TL(L); bow(tl, 0, VNa("mf"), 83, L, amp=1.0, a=0.9, tn=0.0, rel=0.3, k=0); bow(tl, 0.2, VNa("mf"), 82, L - 0.2, amp=0.5, a=1.1, tn=0.3, rel=0.3, k=1); write("cold-17", tl, a0, "cold high string while the grey creeps (B + Bb)")
    # ---- 18-19: the flute alone, slow; one warm chord on "Sparrow"
    if want("flute-18"):
        a0 = S(18, 0.3); tl = TL(S(20) - a0 - 0.0); b = 1.65; notes = TUNE[0][:4]; t = 0.0
        for k, (m, bb) in enumerate(notes):
            d = bb * b * (0.95 if k < 3 else 0.97); sl = 0 if k == 0 else float(np.clip((notes[k - 1][0] - m) * 0.35, -1.6, 1.6))
            tl.put(t, note(FL("mf"), m, d + 0.05, amp=0.9 - 0.08 * k, st=lambda tt, sl=sl: sl * np.exp(-tt / 0.07), tn=0.8 + 0.3 * k, ampc=lambda tt, d=d: 1 - 0.2 * tt / d, k=k, rel=0.15)); t += bb * b
        tl.cut(len(tl.y) / SR - 0.1, 0.05); write("flute-18", tl, a0, "flute alone, slow: D E G, then A held into the chord")
    if want("chord-19"):
        a0 = Wd("L18", "Sparrow", -0.05); tl = TL(2.6)
        for j, (m, p, am) in enumerate([(38, CEa("mf"), 1.0), (50, CEa("mf"), 0.9), (57, CEa("mf"), 0.8), (62, VNa("mf"), 0.55), (66, VNa("mf"), 0.4)]):
            bow(tl, 0.04 * j, p, m, 2.5, amp=am, a=0.35, rel=1.2, tn=0.8 + 0.2 * j, k=j)
        write("chord-19", tl, a0, "one warm D chord (cello D2 D3 A3, violins D4 F#4) on 'Sparrow'")
    # ---- 20-22: the tune whole, beautiful (bar 3, strings under); cracks bend it; stops mid breath; horror cluster
    if want("tune-20"):
        a0 = S(20); stop = S(22, 0.5); L = stop - a0 + 0.4; tl = TL(L); bends = [(S(21, 0.8), 0.5), (S(21, 1.0), 0.5), (S(21, 1.2), 0.5), (S(21, 1.45), 0.5)]
        bends = [(tb - a0, q) for tb, q in bends]
        phrase(tl, 0.0, TUNE[2], dyn="mf", tn=0.2, hold_last=None, bends=bends, vol=lambda t0_: (lambda tt: 1 - 0.05 * tt))
        tl.cut(stop - a0, 0.012); breath_in(tl, stop - a0 + 0.01, 0.22, amp=0.35, fc=2600, seed=9, shape=(0.1, 0.5))     # it stops in the middle of a breath
        write("tune-20", tl, a0, "tune bar 3 (E G A B), the only time beautiful; 4 cracks bend it a quarter tone each; stops mid breath at 22 +0.5")
    if want("strings-20"):
        a0 = S(20); L = S(21, 0.6) - a0; tl = TL(L); ch = [(38, CEa("mf"), 1.0), (50, CEa("mf"), 0.9), (57, CEa("mf"), 0.8), (62, VNa("mf"), 0.5), (69, VNa("mf"), 0.35)]
        for j, (m, p, am) in enumerate(ch): bow(tl, 0.03 * j, p, m, L, amp=am, a=0.6, rel=0.7, tn=0.8 + 0.2 * j, k=j)
        write("strings-20", tl, a0, "warm strings under bars 3-4 (D chord)")
    if want("horror-22"):
        a0 = S(22, 0.9); L = 0.8 + 0.02; tl = TL(L)
        for j, m in enumerate([79, 80, 81, 82]):    # violins, a rising cluster
            bow(tl, 0.03 * j, VNa("ff"), m, L, amp=0.8, a=0.5, tn=0.0, trem=1.0, depth=0.5, rate=13 + j, wob=0.25, st=lambda tt: 3.5 * (tt / 0.8) ** 1.5, k=j)
        tu = TL(L); bow(tu, 0, TUB("ff"), 31, L, amp=1.0, a=0.3, tn=0.0, st=lambda tt: 4.0 * (tt / 0.8) ** 1.4, k=0)
        sn = tu.y * (1 + 0.9 * np.sin(2 * np.pi * 52 * np.arange(len(tu.y)) / SR)); sn = np.tanh(2.4 * sn / max(np.abs(sn).max(), 1e-9))     # snarl = the real tuba, rattled by a 52 Hz bow-shake and pushed into overdrive
        tl.y += sn * 0.9; bow(tl, 0, CEa("ff"), 38, L, amp=0.7, a=0.4, tn=0.0, st=lambda tt: 2.0 * tt / 0.8, k=1)
        tl.y *= np.interp(np.arange(len(tl.y)) / SR, [0, L * 0.5, L], [0.25, 0.8, 1.0]); tl.cut(L, 0.01); write("horror-22", tl, a0, "rising cluster (violins, snarling tuba, cello) +0.9 -> peak on the jaw +1.7, cut")
    # ---- 23-24
    if want("held-23-24"):
        d = S(25) - S(23); tl = TL(d); held_flute(tl, 0.0, d - 0.05, tb=d - 0.6, a0=0.5, a1=0.14, tone0=1.6, tone1=3.6, rate=(6.0, 10.0), depth=(0.15, 0.6), lev=(0.2, 0.5), dyn="pp"); tl.cut(d, 0.02); write("held-23-24", tl, S(23), "the held A4, thinner than before")
    if want("trem-23-24"):
        d = S(25) - S(23); tl = TL(d)
        for j, m in enumerate([80, 81, 57]):
            bow(tl, 0.1 * j, VNa("mf") if m > 70 else CEa("pp"), m, d - 0.1 * j, amp=0.7 if m > 70 else 1.0, a=0.9, tn=0.6, trem=1.0, depth=0.85, rate=11 + 2 * j, wob=0.2, k=j)
        tl.cut(d, 0.04); write("trem-23-24", tl, S(23), "trembling strings (G#, A violins; cello A) under the held note")
    # ---- 25-30
    if want("hit-25"):
        tl = TL(1.6); bow(tl, 0, BAa("ff"), 31, 1.3, amp=1.0, a=0.02, rel=0.8, tn=0.4); hit(tl, 0, CEp("ff"), 38, amp=0.8, dur=1.4); write("hit-25", tl, Wd("L20", "breathing", -0.02), "low string hit on the head turn")
    if want("land-26"):
        tl = TL(3.2)
        for j, (tt, m) in enumerate([(0.0, 38), (0.65, 40), (1.3, 42)]):
            bow(tl, tt, BAa("ff"), m - 12, 1.1, amp=1.0, a=0.03, rel=0.5, tn=0.4, k=j); bow(tl, tt, CEa("ff"), m, 1.1, amp=0.8, a=0.04, rel=0.5, tn=0.2, k=j)
        tl.cut(2.2, 0.3); write("land-26", tl, S(26), "strings on each landing, one step higher each time (D, E, F#)")
    if want("climb-27"):
        a0 = S(27); a1 = S(28, 0.02) - 0.0; a1 = Wd("L21", "Dad", -0.04); L = a1 - a0; tl = TL(L)
        for j, (m, d0) in enumerate([(50, 0.0), (57, 0.1), (62, 0.2), (69, 0.3)]):
            bow(tl, d0, CEa("mf") if m < 60 else VNa("mf"), m, L - d0, amp=0.9 if m < 60 else 0.5, a=L * 0.7, tn=0.9, trem=1.0, depth=0.3, rate=8, st=lambda tt: 5.0 * (tt / L) ** 1.6, pts=[(0, 0.1), (L, 1.0)], k=j)
        tl.cut(L, 0.012); write("climb-27", tl, a0, "strings climbing with the long breath, cut dead by the shout")
    if want("broken-29"):
        a0 = S(29, 0.15); L = E(29) - a0; tl = TL(L)
        for j, (tt, m, d) in enumerate([(0.0, 38, 0.8), (0.95, 37, 0.5), (1.55, 35, 0.35)]):
            bow(tl, tt, CEa("pp"), m, d, amp=0.9, a=0.25, rel=0.18, tn=1.6 + j * 0.6, trem=1.0, depth=0.6, rate=9, wob=0.3, st=lambda tt_: -0.8 * tt_ / 0.8, k=j)
        write("broken-29", tl, a0, "low broken cello, falling")
    if want("drive-30"):
        a0 = S(30, 0.3); a1 = Wd("L22", "arms", 0.0); L = a1 - a0; tl = TL(L); t = 0.0; i = 0
        while t < L - 0.1:
            m = [38, 38, 41, 38, 43, 38][i % 6]; hit(tl, t, CEp("ff"), m, amp=0.7 + 0.3 * (t / L), dur=0.9, k=i); bow(tl, t, BAa("mf"), m - 12, 0.28, amp=0.5, a=0.02, rel=0.1, tn=0.6, k=i)
            t += max(0.2, 0.46 - 0.2 * t / L); i += 1
        bow(tl, 0, CEa("mf"), 50, L, amp=0.6, a=L * 0.6, tn=1.0, trem=1.0, depth=0.5, rate=10, st=lambda tt: 2.0 * tt / L, pts=[(0, 0.2), (L, 1.0)])
        tl.cut(L, 0.012); write("drive-30", tl, a0, "strings drive (pizz pulse + rising bowed), cut on 'arms'")
    if want("held-31"):
        d = 2.5; tl = TL(d); held_flute(tl, 0.0, d - 0.05, tb=d - 0.5, a0=0.2, a1=0.06, tone0=2.8, tone1=4.0, rate=(7.0, 11.0), depth=(0.25, 0.7), lev=(0.3, 0.6), dyn="pp", hiss_lvl=0.25); tl.cut(d - 0.02, 0.05); write("held-31", tl, S(31) - 0.0, "the held A4, almost gone")
    # ---- 32-35
    if want("hit-32"):
        tl = TL(1.6); bow(tl, 0, TUB("ff"), 24, 1.3, amp=1.0, a=0.015, rel=0.8, tn=0.0); bow(tl, 0, BAa("ff"), 28, 1.2, amp=0.9, a=0.015, rel=0.7); bow(tl, 0, CEa("ff"), 36, 1.1, amp=0.7, a=0.015, rel=0.6, tn=0.2); tl.cut(0.55, 0.15); write("hit-32", tl, S(32, 0.35), "low brass + basses + cello under the hardest hit")
    if want("broken-33"):
        a0 = S(33, 0.0) - 0.43; tl = TL(3.4); b = 1.1; t = 0.0
        for k, (m, bb, d) in enumerate([(38, 1, 0.95), (40, 1, 0.8), (43, 1, 0.55)]):
            bow(tl, t, CEa("pp"), m, d, amp=0.9, a=0.3, rel=0.2, tn=1.5 + 0.5 * k, trem=1.0, depth=0.4 + 0.2 * k, rate=7 + 2 * k, wob=0.2 + 0.2 * k, st=lambda tt, k=k: -0.3 * k * tt, k=k); t += b if k < 2 else 0
        bow(tl, 2.0, CEa("pp"), 45, 0.7, amp=0.4, a=0.4, rel=0.3, tn=2.5, trem=1.0, depth=0.8, rate=13, wob=0.5, st=lambda tt: -2.5 * tt / 0.7)
        write("broken-33", tl, a0, "first bar of the tune, broken, very low (cello D2 E2 G2 ...)")
    if want("warm-34"):
        a0 = S(34); stop = S(35, 0.5); L = stop - a0; tl = TL(L); b = BEAT; t = 0.0
        for k, (m, bb) in enumerate(TUNE[0][:4]):
            d = bb * b if k < 3 else L - t
            bow(tl, t, CEa("mf"), m - 12 + 12, d + 0.1, amp=1.0, a=0.35, rel=0.4, tn=0.8, k=k); bow(tl, t, VNa("mf"), m + 12, d + 0.1, amp=0.35, a=0.4, rel=0.4, tn=1.2, k=k); t += bb * b
        bow(tl, 0, CEa("mf"), 38, L, amp=0.6, a=0.8, tn=1.0, k=3)
        tl.cut(L, 0.015); write("warm-34", tl, a0, "warm strings play bar 1 (cello + violin), cut to nothing by the far bell")
    if want("wrong-34"):
        tl = TL(2.0); bow(tl, 0, CEa("pp"), 51, 1.7, amp=1.0, a=0.5, rel=0.8, tn=1.2, trem=1.0, depth=0.3, rate=6, wob=0.1); write("wrong-34", tl, Wd("L24", "love", 0.15), "one wrong note (D#, against E) as the second finger comes free")
    # ---- 36-37
    if want("tune-36"):
        a0 = S(36); L = DUR - a0 - 0.12; tl = TL(L); t = 0.0; pl = FL("mf"); b = BEAT
        for k, (m, bb) in enumerate(TUNE[0][:3]):
            sl = 0 if k == 0 else float(np.clip((TUNE[0][k - 1][0] - m) * 0.35, -1.6, 1.6))
            tl.put(t, note(pl, m, bb * b + 0.05, amp=0.85, st=lambda tt, sl=sl: sl * np.exp(-tt / 0.07), tn=0.6, ampc=lambda tt: 1 - 0.05 * tt, k=k, rel=0.1)); t += bb * b
        t_a = 2.73 + 0.0 * t; held_flute(tl, t_a, L - t_a, tb=None, a0=0.8, a1=0.22, tone0=0.6, tone1=2.8, rate=(4.5, 8.0), depth=(0.05, 0.4), lev=(0.05, 0.3), dyn="mf")
        tl.cut(L, 0.008); write("tune-36", tl, a0, "flute bar 1 as at 11 (D E G), the A held on into the last shot (soft, thin), cut by the bell on the last frame")
    json.dump(MAN, open(f"{OUT}/manifest.json", "w"), indent=1)

if __name__ == "__main__":
    only = None
    if "--only" in sys.argv: only = set(sys.argv[sys.argv.index("--only") + 1].split(","))
    if only and os.path.exists(f"{OUT}/manifest.json"): MAN.update(json.load(open(f"{OUT}/manifest.json")))
    build(only)
