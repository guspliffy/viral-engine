#!/usr/bin/env python3
# Nobody touches her neck: THE SCORE, two tunes of our own on recorded instruments (VSCO 2 CE + VCSL, both CC0). No synth, no
# hum, no held bed. HIS = a whistled jig-march in G (6/8, one beat = one of his steps, 0.4 s): 7, 11, 15-16, three notes in 28,
# never again. HERS = her mother's tune in D (3/4, fiddle + strumstick, the mountain dulcimer's sister): broken in 12-13, 17, 21,
# WHOLE for the first time in 25-27.
#   python3 storyboards/series/legend/greenbrier/sound/score.py out/instruments     (folder with vsco/ and vcsl/)
# Times: timing.json + hits.json (run tools/hits.mjs first). -> score.ogg, whistle.ogg (mono, the board's 1x clock), score.json
import importlib.util, json, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END = TJ["end"]; HJ = json.load(open(HERE + "/../hits.json"))
S = lambda n, s=0.0: SH[n]["t0"] + s
E = lambda n, s=0.0: SH[n]["t1"] + s
FALL = []
def H(n, name, fall=0.0):   # a picture moment by name (board seconds); while it is missing: seconds in the shot from SHOT-SPEC
    v = HJ.get(str(n), {}).get(name)
    if v is None: FALL.append(f"{n}.{name}"); return S(n, fall)
    return v
def VO(i, s=0.0): return TJ["lines"][i]["voEnd"] + s
def W(i, k, s=0.0): return next(w[1] for w in TJ["lines"][i]["words"] if w[0].lower().startswith(k.lower())) + s

V2 = "../vcsl/"
hc.INST.update({
    "vli": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(f|p)\.", "p", "f", 0),
    "vlas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v3", 12),
    "vlap": ("Strings/Viola Section/pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12),
    "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12),
    "tbn": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "tuba": ("Brass/Tuba/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "oca": (V2 + "Aerophones/Edge-blown Aerophones/Ocarina, Small/Sustain", r"_([A-G]#?\d)_()", "", "", 12)})
hc.PLUCK |= {"cbp", "vlap"}
hc.INST = {k: hc.INST[k] for k in ["vli", "vlas", "vlap", "cbp", "tbn", "tuba", "oca", "ban", "harp", "psb", "vcs", "cbs", "vc", "vla", "vln", "spc"]}
bank = hc.Bank(sys.argv[1] + "/vsco")

seed = [41]
def rnd():
    seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
N0 = int((END + 4) * SR); OUT = np.zeros(N0); WH = np.zeros(N0); ROWS = []

class Seg:
    """one passage: t0 on the board; stop = damped there (dead); db = level of its loudest 400 ms"""
    def __init__(s, name, t0, length, db, stop=None, damp=0.05, out=None):
        s.name, s.t0, s.db, s.stop, s.damp, s.out = name, t0, db, stop, damp, OUT if out is None else out
        s.c = hc.Cue(bank, (stop - t0) if stop else length)
    def note(s, inst, n, t, dur, g=.5, hum=True, **k):
        u = t - s.t0 + (.012 * rnd() if hum else 0); s.c.note(inst, n, max(0, u), dur, g=g * (1 + .1 * rnd() if hum else 1), **k)
    def chord(s, inst, ns, t, dur, **k):
        for n in ns: s.note(inst, n, t, dur, hum=False, **k)
    def drum(s, p, t, g=.8, **k): s.c.drum(p, max(0, t - s.t0), g, **k)
    def tone(s, inst, t, dur, pitch, amp, g=.6, loud=False, base=None):
        """one bow / one breath: pitch = [(second, midi)...], amp = [(second, 0..1)...], both inside the note"""
        q, l = hc.INST[inst][2:4]; mid = base or float(np.median([p for _, p in pitch])); c = [z for z in bank.notes[inst] if z[1] == (l if loud else q)] or bank.notes[inst]
        k = min(c, key=lambda z: abs(z[0] - mid)); r, a = bank.load(k[2], True); N = int(dur * SR); u = np.arange(N) / SR
        p = np.interp(u, [x for x, _ in pitch], [y for _, y in pitch]); w = np.hanning(int(.03 * SR)); w /= w.sum(); p = np.convolve(np.pad(p, len(w) // 2, "edge"), w, "same")[len(w) // 2:][:N]
        pos = np.cumsum(2 ** ((p - k[0]) / 12) * r / SR); L = len(a) - 2; hi = L - int(.3 * r); lo = min(int(.6 * r), L // 3); o = pos > hi; z = (pos[o] - hi) % (2 * (hi - lo)); pos[o] = np.where(z < hi - lo, hi - z, 2 * lo - hi + z)
        i = np.minimum(pos.astype(int), L); f = (pos - i)[:, None]; y = a[i] * (1 - f) + a[i + 1] * f
        e = np.interp(u, [x for x, _ in amp], [v for _, v in amp]); e = np.convolve(np.pad(e, 220, "edge"), np.ones(441) / 441, "same")[220:][:N]; k0 = int(.006 * SR); e[-k0:] *= np.linspace(1, 0, k0)
        s.c.put(y * e[:, None], t - s.t0, g)
    def end(s):
        x = s.c.done(bool(s.stop)).mean(1)
        if s.stop:
            x = x[:int((s.stop - s.t0) * SR)]; k = min(len(x), int(s.damp * SR)); x[-k:] *= np.linspace(1, 0, k) ** 2
        w = int(.4 * SR); e = np.convolve(x * x, np.ones(w) / w, "same"); x = x * 10 ** (s.db / 20) / (np.sqrt(e.max()) + 1e-12)
        i = int(round(s.t0 * SR)); n = min(len(x), len(s.out) - i); s.out[i:i + n] += x[:n]
        ROWS.append((s.name, s.t0, s.stop or s.t0 + len(x) / SR, s.db))

# ================================================================ HIS TUNE: 8 bars of 6/8 in G; (note, eighths), 3 eighths = one beat
BEAT = 0.4
HIS = [("G5", 2), ("B5", 1), ("D6", 3),   ("B5", 2), ("D6", 1), ("G6", 3),   ("E6", 2), ("C6", 1), ("A5", 2), ("C6", 1),   ("B5", 2), ("G5", 1), ("A5", 3),
       ("G5", 2), ("B5", 1), ("D6", 3),   ("E6", 2), ("E6", 1), ("G6", 2), ("E6", 1),   ("D6", 2), ("B5", 1), ("A5", 2), ("F#5", 1),   ("G5", 3), (None, 3)]
HISB = [("G2", "G3 B3 D4"), ("G2", "G3 B3 D4"), ("C3", "G3 C4 E4"), ("D3", "F#3 A3 D4"), ("G2", "G3 B3 D4"), ("C3", "G3 C4 E4"), ("D3", "F#3 A3 C4"), ("G2", "G3 B3 D4")]
BREATH = None
def breath_noise(n, off):   # the air of the whistle: a real breath, band-passed
    global BREATH
    if BREATH is None:
        b = subprocess.run(["ffmpeg", "-v", "error", "-i", ROOT + "/assets/sfx/ai/iz-breath-out/" + sorted(os.listdir(ROOT + "/assets/sfx/ai/iz-breath-out"))[0], "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
        x = np.frombuffer(b, np.float32).astype(float); x = sosfilt(butter(2, [900, 5200], "band", fs=SR, output="sos"), x)
        w = int(.02 * SR); e = np.sqrt(np.convolve(x * x, np.ones(w) / w, "same")); k = int(np.argmax(np.convolve(e, np.ones(SR // 2), "valid"))); BREATH = x[k:k + SR // 2] / (e[k:k + SR // 2] + .15 * e.max())
    i = (np.arange(n) + off) % (2 * len(BREATH) - 2); return BREATH[np.where(i < len(BREATH), i, 2 * len(BREATH) - 2 - i)]
def whistle(name, t0, b0, stop, db, droop=0.0, k0=0):
    """HIS TUNE from beat b0 of the tune at t0 until `stop`; droop = the last note sinks by so many semitones and dies"""
    L, pos = [], 0
    for rep in range(4):
        for n, d in HIS: L.append((n, pos / 3, d / 3)); pos += d
    s = Seg(name, t0, 0, db, stop=stop, damp=.03, out=WH); pit, amp, dur = [], [], stop - t0
    runs, cur = [], []
    for n, b, d in L:
        t = (b - b0) * BEAT
        if t < -.01: continue
        if t >= dur - .03: break
        if n is None:
            if cur: runs.append(cur); cur = []
            continue
        cur.append((midi(n), max(0, t + (.010 * rnd() if t > .02 else 0)), min(d * BEAT, dur - t)))
        if d == 3 and len(cur) > 6: runs.append(cur); cur = []       # he breathes
    if cur: runs.append(cur)
    rs = np.random.RandomState(7 + k0)
    for run in runs:
        a = run[0][1]; z = run[-1][1] + run[-1][2] * .92; pit, amp = [], []
        for j, (m, t, d) in enumerate(run):
            u = t - a; prev = run[j - 1][0] if j else m - 1.6; long = d > .3; jump = abs(m - prev)
            slide = .035 + .004 * jump; pit += [(max(0, u - slide * .5) + (1e-4 if u == 0 else 0), prev), (u + slide * .5, m + .12)]
            v = 1 + .08 * rnd(); amp += [(max(0, u - .02), .45 if j else 0), (u + .03, v)]
            q = u + slide * .5 + .03
            while q < u + d * .88 - .02:                               # vibrato: grows on long notes; a human wobble on short ones
                dep = (.32 if long else .10) * min(1, (q - u) / .22); pit.append((q, m + dep * np.sin(2 * np.pi * 5.7 * (q - u)) + .05 * rs.randn())); q += .021
            pit.append((u + d * .9, m)); amp.append((u + d * .82, v * (.8 if long else .75)))
            if j == len(run) - 1:
                if droop: pit.append((u + d, m - droop)); amp.append((u + d * .9, .5))
                amp.append((u + d * .92, 0))
        pit = sorted(pit); amp = sorted(amp); D = z - a
        c0 = s.c.x.copy(); s.tone("oca", t0 + a, D, pit, amp, g=.7, base=midi("C6")); y = s.c.x - c0
        y = sosfilt(butter(2, 2300, "low", fs=SR, output="sos"), y, axis=0); e = np.sqrt(np.convolve((y ** 2).mean(1), np.ones(900) / 900, "same"))
        s.c.x = c0 + y + (breath_noise(len(e), int(a * 7000)) * e * .11)[:, None]
    s.end()
def oompah(s, t0, b0, stop, g=1.0):
    k = 0
    while t0 + k * BEAT < stop - .05:
        t, b = t0 + k * BEAT, (b0 + k) % 16; ba, ch = HISB[b // 2]
        s.note("cbp", midi(ba) if b % 2 == 0 else midi(ba) + (7 if midi(ba) < 45 else -5), t, .5, g=.8 * g, att=.002, rel=.12, loud=True)
        for q, c in enumerate(ch.split()):
            s.note("vlap", c, t + BEAT * 2 / 3 + .004 * q, .2, g=.26 * g, att=.002, rel=.06); s.note("ban", midi(c) + 12, t + BEAT * 2 / 3 + .006 * q, .22, g=.16 * g, att=.002, rel=.08)
        k += 1

# ================================================================ HER TUNE: 8 bars of 3/4 in D; (note, quarters)
HERS = [("A4", 2), ("D5", 1),   ("F#5", 2), ("E5", 1),   ("D5", 2), ("B4", 1),   ("A4", 3),   ("B4", 2), ("D5", 1),   ("A5", 2), ("F#5", 1),   ("E5", 2), ("C#5", 1),   ("D5", 3)]
HERB = [("D3", "A3 D4"), ("D3", "A3 F#4"), ("G2", "B3 D4"), ("A2", "A3 E4"), ("G2", "B3 D4"), ("D3", "A3 F#4"), ("A2", "G3 E4"), ("D3", "A3 D4")]
def bow(s, n, t, d, g=.6, scoop=.5, frm=None, tail=1.0, loud=False, tremble=0.0):
    """one fiddle note: slides in from below (or from the note before), swells, lets go"""
    m = midi(n) if isinstance(n, str) else n; t += .012 * rnd(); g *= 1 + .1 * rnd(); sl = .07 if frm is None else .05 + .006 * abs(m - frm)
    pit = [(0, m - scoop if frm is None else frm), (sl, m)]
    amp = [(0, 0), (.055, .7), (d * .45, 1.0), (d * .85, .8 * tail), (d + .05, 0)]
    if tremble: amp = [(0, 0), (.3, .5)] + [(.3 + .07 * k, (.72 + .28 * (k % 2)) * (.6 + .4 * np.sin(np.pi * min(1, (.3 + .07 * k) / d)))) for k in range(1, int((d - .35) / .07))] + [(d + .05, 0)]
    s.tone("vli", max(s.t0, t), d + .05, pit, amp, g=g, loud=loud, base=m)
def pluck(s, n, t, d=1.2, g=.6): s.note("ban", n, t, d, g=g, att=.002, rel=.12)
def strum(s, bar, t, d, g=.3):
    b, ch = HERB[bar % 8]; pluck(s, b, t, d, g * 1.2)
    for q, c in enumerate(ch.split()): pluck(s, c, t + .022 * (q + 1), d, g * .8)
def her(s, t0, bar, until, fiddle=.6, dul=.0, drone=.0, b0=0, bars=8, rit=0.0):
    t, k = t0, 0; q = bar / 3; prev = None; cnt = 0
    for n, d in HERS:
        b = cnt // 3; cnt += d
        if b < b0: continue
        if b >= b0 + bars or t >= until - .05: break
        step = q * (1 + rit * max(0, b - 5)); D = min(d * step, until - t)
        if fiddle: bow(s, n, t, D * (.97 if cnt % 6 else .9), g=fiddle, frm=prev if (prev is not None and abs(midi(n) - prev) < 4) else None)
        if dul: pluck(s, midi(n) - (12 if fiddle else 0), t + .008, d * step + .9, dul)
        if drone and (cnt - d) % 3 == 0: strum(s, b, t, 3 * step + .4, drone)
        prev = midi(n); t += d * step
    return t

# ---------------------------------------------------------------- horror strings
def pulls(s, t1, t2):   # the two pulls of the bow: the same two dark strokes in 2 and 15
    for t, up, g in [(t1, 0, .8), (t2, 1, 1.0)]:
        for n in ("C2", "Db2", "G2"): s.note("vc", midi(n) + up, t, .42, g=g, swell=(1.3, .2), att=.004, rel=.08, loud=True, hum=False)
        s.note("vcs", midi("C3") + up, t, .4, g=.5 * g, swell=(1.2, .3), glide=1.0, att=.01, rel=.08, loud=True, hum=False); s.drum(hc.BD % "mp_1", t, .3 * g, dur=.6)
def cello_slide(name, t, a, b, end, db, stop=None):   # THE LOW STROKE of frame 0: slides up a half tone while the head rolls
    s = Seg(name, t, end - t + .3, db, stop=stop, damp=.03); D = end - t
    am = [(0, .35), (.05, .95), (max(.1, a - t), .6), (b - t, 1.1), (D - .1, .25), (D, 0)] if not stop else [(0, .1), (.2, .55), (b - t, 1.1), (D, 1.1)]
    for n, g in (("D2", .8), ("D3", .45), ("A2", .3)):
        m = midi(n); s.tone("vcs", t, D, [(0, m), (a - t, m), (b - t, m + 1), (D, m + 1)], am, g=g, loud=True, base=m)
    return s

# ---- 1: from the first sample; the head lands: a short dark swell under it
roll, land = H(1, "roll", .6), H(1, "land", 1.7)
s = cello_slide("1 cello slides up", 0.0, roll, land, 2.55, -16)
for n in ("D2", "Eb2", "Ab2", "D4", "Eb4"): s.note("vc" if n[-1] == "2" else "vla", n, land, .75, g=.5, swell=(1.2, .1), att=.006, rel=.25, loud=True, hum=False)
s.drum(hc.BD % "mp_2", land, .55, dur=1.2); s.end()
# ---- 2: two pulls; then thin strings push toward the catch and stop dead on it
s = Seg("2 two pulls", H(2, "pull1", .95) - .02, 1.4, -15); pulls(s, H(2, "pull1", .95), H(2, "pull2", 1.5)); s.end()
c3, a = H(3, "catch", .45), H(2, "smile", 2.05)
s = Seg("2-3 push, dead on the catch", a, 0, -17, stop=c3, damp=.008)
for j, (i, n) in enumerate([("vla", "D4"), ("vla", "Eb4"), ("vln", "A4"), ("vln", "Bb4")]): s.note(i, n, a + .22 * j, c3 - a - .22 * j, g=.5, swell=(.05, 1.4), glide=2.5, att=.15, rel=.004, loud=j > 1, hum=False)
for t in np.arange(H(3, "reach", 0), c3 - .05, .11): s.note("spc", "D3", t, .2, g=.5, att=.002, rel=.03, loud=True)
s.end()
# ---- 4: one viola note that sours
s = Seg("4 viola", H(4, "soft", .1), 2.5, -24, stop=S(5), damp=.15); t = H(4, "soft", .1)
s.tone("vlas", t, S(5) - t, [(0, midi("F4")), (.9, midi("F4")), (1.6, midi("E4")), (2.4, midi("E4") - .3)], [(0, 0), (.35, .8), (1.2, 1), (1.9, .7), (2.35, .3)], g=.7); s.end()
# ---- 5: four steps up to the straight look
s = Seg("5 climb in 4 steps", S(5, .05), 0, -16, stop=S(6), damp=.02)
T5 = [S(5, .1), H(5, "thumb", .6), H(5, "bow", 1.25), H(5, "us", 1.95)]; CH = [("D3", "Ab3", "D4"), ("Eb3", "A3", "Eb4"), ("F3", "B3", "F4"), ("F#3", "C4", "F#4", "G4", "C5", "C#5")]
for k, t in enumerate(T5):
    e = T5[k + 1] if k < 3 else S(6)
    for n in CH[k]: s.note("vcs" if n[-1] == "3" else "vlas" if n[-1] == "4" and k < 3 else "vln", n, t, e - t + (.06 if k < 3 else 0), g=.28 + .14 * k, swell=(.55, 1.15), glide=.35 if k < 3 else .8, att=.05, rel=.05 if k < 3 else .004, loud=k > 1)
s.drum(hc.BD % "mp_1", T5[3], .5); s.end()
# ---- 6: slow low plucks; three nails = three deep hits; nothing
n1, n2, n3 = H(6, "nail1", 2.85), H(6, "nail2", 3.25), H(6, "nail3", 3.6)
s = Seg("6 low plucks", S(6, .15), 0, -21, stop=n1, damp=.02)
for k, n in enumerate(["D2", "C#2", "C2", "B1"]):
    t = S(6, .2) + .72 * k
    if t < n1 - .2: s.note("cbp", n, t, 1.0, g=.9, att=.002, rel=.3, loud=True); s.note("cbp", midi(n) + 12, t, .8, g=.3, att=.002, rel=.3)
s.end()
s = Seg("6 three nails", n1 - .02, 0, -18, stop=S(7, -.2), damp=.03)
for k, t in enumerate([n1, n2, n3]):
    s.drum(hc.GIANT % ("f_1" if k < 2 else "ff_1"), t, .6 + .2 * k, dur=.6); s.drum(hc.BD % "fff_1", t, .5 + .2 * k, dur=.6)
    for n in ("C2", "Db2", "F#2"): s.note("vc", midi(n) - 0, t, .3, g=.45 + .15 * k, swell=(1.3, .1), att=.003, rel=.06, loud=True, hum=False)
s.end()
# ---- 7: HIS WHISTLE, on his steps
t7 = H(7, "step1", .42) - BEAT
whistle("7 HIS whistle", t7, 0, S(8), -17); s = Seg("7 plucked strings", t7 - .02, 0, -24, stop=S(8), damp=.03); oompah(s, t7, 0, S(8)); s.end()
# ---- 8: one very high bowed note; one short low stroke when the head sinks
b8, sk = SH[8]["framings"][1][1], H(8, "sink", 1.4)
s = Seg("8 high bowed note", b8 + .12, 0, -28, stop=E(8), damp=.4)
s.tone("vli", b8 + .15, 2.9, [(0, 100), (.9, 100), (2.0, 99.1), (2.9, 98.4)], [(0, 0), (.7, .8), (1.5, .5), (2.1, 1), (2.9, 0)], g=.6); s.tone("vli", b8 + .8, 2.2, [(0, 101), (1.2, 100.6), (2.2, 99.6)], [(0, 0), (.8, .5), (1.6, .8), (2.2, 0)], g=.4); s.end()
s = Seg("8 low stroke", sk - .05, 1.5, -18)
for n, g in (("D2", .9), ("D3", .5), ("Ab2", .5)): s.tone("vcs", sk, 1.1, [(0, midi(n)), (.35, midi(n)), (1.1, midi(n) - 1.5)], [(0, 0), (.04, 1), (.4, .8), (1.1, 0)], g=g, loud=True, base=midi(n))
s.end()
# ---- 9: each step a hit, growing; between them low bows creep; stop on the rail
st, ld, rail = [H(9, "step1", .5), H(9, "step2", 1.42)], [H(9, "land1", .86), H(9, "land2", 2.12)], H(9, "rail", 2.2)
s = Seg("9 backwards", S(9, .1), 0, -18, stop=rail + .12, damp=.05)
for k in range(2):
    for n in (("D2", "Eb2") if k == 0 else ("D2", "Eb2", "A2", "Bb2")): s.note("vc", n, st[k], ld[k] - st[k] + .02, g=.4 + .3 * k, swell=(.12, .9), glide=1.0, att=.08, rel=.02, loud=k > 0, hum=False)
    for n in (("C2", "Db2", "G2") if k == 0 else ("C2", "Db2", "F#2", "D4", "Eb4", "Ab4", "A4")): s.note("vc" if n[-1] == "2" else "vla", n, ld[k], .5 if k == 0 else .3, g=.4 + .35 * k, swell=(1.35, .15), att=.004, rel=.08, loud=True, hum=False)
    s.drum(hc.BD % ("f_1" if k == 0 else "fff_1"), ld[k], .45 + .4 * k, dur=.8); s.drum(hc.GIANT % "mf_1", ld[k], .3 + .3 * k, dur=.6)
s.end()
# ---- 10: the mattress sinks: low strings go down with it, deep hit
a, b = H(10, "sink", .92), H(10, "down", 1.42)
s = Seg("10 it sits down", a - .02, 0, -17, stop=S(11), damp=.12)
for n, g in (("A2", .9), ("E3", .4)): s.tone("vcs", a, b - a + .3, [(0, midi(n)), (b - a, midi(n) - 7), (b - a + .3, midi(n) - 7)], [(0, .1), (b - a - .03, 1), (b - a + .3, 0)], g=g, loud=True, base=midi(n) - 3)
s.drum(hc.GIANT % "ff_1", b, 1.0, rate=.85); s.drum(hc.BD % "fff_2", b, .8)
for n in ("C2", "Db2", "F#2"): s.note("vc", n, b, .9, g=.6, swell=(1.3, .06), att=.005, rel=.3, loud=True, hum=False)
s.end()
# ---- 11: HIS WHISTLE through the shop window, two bars, merry (the mix opens it when the window comes into view)
t11 = S(12) - 5 * BEAT
whistle("11 HIS whistle (glass)", t11, 0, S(12), -21, k0=1); s = Seg("11 plucked", t11 - .02, 0, -30, stop=S(12), damp=.02); oompah(s, t11, 0, S(12), .8); s.end()
# ---- 12-13: one warm note, three notes of HER tune, two bars more; the slip breaks it off
m, slip = H(12, "mama", 1.1), H(13, "slip", 1.03); bar = (slip + .08 - (m + .62)) / 2.72
s = Seg("12-13 HER tune, broken off", m, 0, -20, stop=slip + .02, damp=.012)
s.tone("vli", m + .04, .66, [(0, midi("D4") - .4), (.09, midi("D4")), (.66, midi("D4"))], [(0, 0), (.12, .8), (.4, 1), (.66, 0)], g=1.0); strum(s, 0, m + .06, 1.2, .18)
her(s, m + .62, bar, slip + .02, fiddle=1.1, dul=.16, drone=.12); s.end()
# ---- 14: one fiddle note that bends and trembles; two dulcimer notes on "forget"
t, fg = S(14, .1), H(14, "forget", 2.75)
s = Seg("14 one bent note", t, 0, -26, stop=E(14), damp=.1); D = E(14) - t; tr = [(.4 + .075 * k, (.75 + .25 * (k % 2)) * (.75 + .25 * np.sin(k * .23))) for k in range(int((D - .6) / .075))]
s.tone("vli", t, D, [(0, 77.4), (.15, 78), (1.1, 78), (1.8, 76.6), (fg - t, 76), (fg - t + .5, 77), (D, 76.7)], [(0, 0), (.35, .8)] + tr + [(D, .15)], g=.6); s.end()
s = Seg("14 dulcimer, two notes", fg - .02, 0, -22, stop=E(14), damp=.1); pluck(s, "A4", fg, 1.2, .7); pluck(s, "D4", fg, 1.2, .3); pluck(s, "F4", fg + .5, .9, .7); s.end()
# ---- 15-16: HIS WHISTLE close; he can't whistle while he talks, and stops when he looks up; the same two pulls; low strings rise
g0, look = S(15, .05), H(16, "look", 2.4); talk = W("L13", "it'll")
s = Seg("15-16 plucked", g0 - .02, 0, -25, stop=look, damp=.03); oompah(s, g0, 0, look); s.end()
whistle("15 HIS whistle, close", g0, 0, talk - .06, -17, k0=2)
n = int(np.ceil((VO("L13") + .04 - g0) / BEAT)); whistle("15-16 HIS whistle goes on", g0 + n * BEAT, 8, look, -17, k0=3)
s = Seg("15 two pulls", H(15, "pull1", .92) - .02, 1.4, -17); pulls(s, H(15, "pull1", .92), H(15, "pull2", 1.47)); s.end()
a = W("L14", "wanted") - .1
s = Seg("16 low strings rise", a, 0, -15, stop=E(16), damp=.006); D = E(16) - a
for j, (i, n) in enumerate([("vcs", "D2"), ("vcs", "D3"), ("vc", "Eb3"), ("vla", "A3"), ("vla", "Bb3")]): s.note(i, n, a + .15 * j, D - .15 * j, g=.6, swell=(.06, 1.4), glide=5, att=.15, rel=.004, loud=True, hum=False)
s.end()
# ---- 17-18: HER tune on the dulcimer alone, every brush stroke stops the string; the knot stops it for good
ST = [H(17, "stroke1", .12), H(17, "stroke2", .92), H(17, "stroke3", 1.72), H(17, "stroke4", 2.46)]; knot = H(18, "stick", .14)
s = Seg("17 HER tune, dulcimer, broken by the brush", S(17), 0, -21, stop=knot + .04, damp=.02); k = 0; u = .27
for j, a in enumerate(ST):
    t = a + (.24 if j < 3 else .3); e = ST[j + 1] if j < 3 else knot + .04
    while t < e - .1 and k < len(HERS):
        n, d = HERS[k]; L = min(d * u, e - t); pluck(s, n, t, max(.09, min(L + .5, e - t)), .62); 
        if d > 1: pluck(s, HERB[k // 2 if k < 6 else 3][0], t + .01, max(.09, min(L + .5, e - t)), .3)
        t += d * u; k += 1
s.end()
c = H(18, "catch", .86)
s = Seg("18 low stroke on the catch", H(18, "pull", .36), 1.7, -20); t = H(18, "pull", .36)
s.tone("vli", t, c - t, [(0, 81), (c - t, 87)], [(0, .1), (c - t - .02, 1), (c - t, 0)], g=.35, loud=True); s.tone("vcs", c, 1.0, [(0, midi("D2")), (.9, midi("C#2"))], [(0, 0), (.03, 1), (.4, .5), (1.0, 0)], g=.9, loud=True, base=midi("D2")); s.tone("vcs", c, .9, [(0, midi("Eb3")), (.9, midi("D3"))], [(0, 0), (.03, .8), (.9, 0)], g=.5, loud=True); s.end()
# ---- 19: nothing.  20: low plucks grow when the scarf stands in the glass
see = H(20, "see", 1.47)
s = Seg("20 low plucks grow", S(20, .3), 0, -18, stop=E(20), damp=.02); t, k = S(20, .4), 0
while t < E(20) - .1:
    u = max(0, (t - see) / (E(20) - see)); n = ["D2", "C#2", "D2", "Eb2"][k % 4]; s.note("cbp", n, t, .6, g=.25 + .9 * u, att=.002, rel=.1, loud=True)
    if t >= see - .1: s.note("spc", midi(n) + 12, t, .3, g=.15 + .5 * u, att=.002, loud=u > .5)
    t += .62 if t < see - .3 else max(.24, .5 - .28 * u); k += 1
for n, g in (("D2", .5), ("Ab2", .35)): s.tone("vcs", see, E(20) - see, [(0, midi(n) - 1), (.5, midi(n)), (E(20) - see, midi(n) + 1)], [(0, .05), (.25, .5), (1.2, .4), (E(20) - see, 1)], g=g, loud=True, base=midi(n))
s.end()
# ---- 21: the fiddle alone, four bars, no end
a = H(21, "candle", .3) + .2; s = Seg("21 HER tune, fiddle alone, unfinished", a, 0, -23, stop=S(22, .3), damp=.25); her(s, a + .02, (S(22) - a) / 4, S(22, .25), fiddle=.65, bars=4); s.end()
# ---- 22: one low drum where the fingers find the bow
a = H(22, "find", 2.06); s = Seg("22 one low drum", a - .01, 2.0, -17); s.drum(hc.GIANT % "mf_1", a, .9, rate=.8); s.drum(hc.BD % "mp_1", a, .7); s.end()
# ---- 23: a rising line that never arrives
s = Seg("23 the line that never arrives", S(23, .1), 0, -16, stop=E(23), damp=.006); L23 = [("vcs", "D3"), ("vcs", "Eb3"), ("vcs", "F3"), ("vlas", "F#3"), ("vlas", "G#3"), ("vlas", "A3"), ("vlas", "B3"), ("vla", "C4"), ("vla", "D4"), ("vla", "Eb4"), ("vln", "F4"), ("vln", "F#4"), ("vln", "G#4"), ("vln", "A4"), ("vln", "Bb4"), ("vln", "B4"), ("vln", "C5"), ("vln", "C#5")]
w = np.array([1.35 * .94 ** k for k in range(len(L23))]); w = w / w.sum() * (E(23) - S(23, .1)); t = S(23, .1)
for k, (i, n) in enumerate(L23):
    last = k == len(L23) - 1; g = (.55 + .035 * k) * (.42 if i in ('vla', 'vln') else 1); s.note(i, n, t, w[k] + (0 if last else .1), g=g, swell=(.7, 1.1), att=.05, rel=.004 if last else .06, loud=k > 8, hum=not last)
    if k > 5: s.note("vcs", midi(n) - 24, t, w[k] + (0 if last else .08), g=g * .7, swell=(.8, 1.1), att=.04, rel=.004 if last else .05, loud=k > 8)
    t += w[k]
s.end()
# ---- 24: only one low stroke under each step, each stronger
s = Seg("24 five low strokes", H(24, "turn1", .5) - .01, 0, -17, stop=H(24, "sink", 2.96) - .06, damp=.06)
for k in range(5):
    a = H(24, f"turn{k + 1}", .5 + .5 * k); d = H(24, f"stop{k + 1}", .78 + .5 * k) - a + .1; g = .45 + .14 * k
    for n in ("D2", "D3") if k < 2 else ("D2", "D3", "Ab2", "Eb3"): s.tone("vcs", a, d, [(0, midi(n) + k), (d, midi(n) + k + .5)], [(0, 0), (.03, 1), (d - .08, .8), (d, 0)], g=g * (1 if n == "D2" else .5), loud=True, base=midi(n) + k)
    if k > 1: s.drum(hc.BD % "mp_1", a, .2 * k, dur=.45, fade=.15)
s.end()
# ---- 25-27: HER TUNE WHOLE, for the first and only time: fiddle, dulcimer, low strings; it ends just before the old hand grabs
a, grab = VO("L21", .1), H(27, "grab", 2.6); bar = (grab - .12 - a) / 8.35
s = Seg("25-27 HER TUNE WHOLE", a, 0, -18, stop=grab, damp=.06); t = a + .02
her(s, t, bar, grab - .03, fiddle=1.25, dul=.2, drone=.17, rit=.08)
LOW = [("D2", "F#3", "A3"), ("D2", "D3", "A3"), ("G2", "D3", "B3"), ("A2", "C#3", "E3"), ("G2", "D3", "B3"), ("F#2", "D3", "A3"), ("A2", "G3", "C#4"), ("D2", "F#3", "D4")]; bt = t
for b, ch in enumerate(LOW):
    L = bar * (1 + .08 * max(0, b - 5)); L = min(L, grab - .03 - bt)
    for j, n in enumerate(ch): s.note("cbs" if j == 0 and b % 2 == 0 else "vcs" if midi(n) < 57 else "vlas", n, bt, L + .1, g=(.13 + .025 * min(b, 5)) * (1.1 if j == 0 else .8), swell=(.6, 1) if b % 2 == 0 else (1, .6), att=.14, rel=.14)
    bt += L
s.end()
# ---- 27-28: the strings run from the grab and are cut in the middle of a stroke when the first heads turn
heads = H(28, "heads", 1.5); s = Seg("27-28 run", grab, 0, -14, stop=heads, damp=.004); q = .135; k = 0; t = grab; pat = ["D2", "D2", "F2", "D2", "A2", "D2", "Ab2", "F2"]
while t < heads:
    u = (t - grab) / (heads - grab); up = int(u * 4); n = midi(pat[k % 8]) + up
    s.note("spc", n, t, .25, g=(.95 if k % 4 == 0 else .6) * (.7 + .4 * u), att=.002, loud=True); s.note("spc", n + 12, t + .003, .22, g=.4, att=.002, loud=True)
    if k % 4 == 0: s.drum(hc.GIANT % "f_1", t, .4 + .4 * u, dur=.6, fade=.2)
    if k % 8 == 6: s.drum(hc.BD % "f_1", t, .4 + .3 * u, dur=.5, fade=.2)
    t += q; k += 1
for j, (i, n) in enumerate([("vla", "D4"), ("vla", "Eb4"), ("vln", "Ab4"), ("vln", "A4")]): t0 = grab + .4 + .25 * j; s.note(i, n, t0, heads - t0, g=.5, swell=(.06, 1.3), glide=3, att=.2, rel=.004, loud=True, hum=False)
s.end()
# 28: three notes of HIS WHISTLE, the third one sinks and dies. It never comes back
a = VO("L23", .03); BEAT0, BEAT = BEAT, .3; whistle("28 HIS whistle breaks off (last time)", a, 0, min(E(28) + .02, a + .47), -19, droop=3.0, k0=5); BEAT = BEAT0
# ---- 29: a low pulse
s = Seg("29 low pulse", S(29, .1), 0, -23, stop=S(30), damp=.05); t, k = S(29, .12), 0
while t < S(30) - .15:
    n = midi("D2") + [0, 0, 1, 0, 0, 3][k % 6]; s.note("spc", n, t, .3, g=.5 + .05 * k, att=.002, loud=True); s.note("cbp", n - 12 if n > 40 else n, t, .4, g=.5 + .05 * k, att=.002, loud=True); t += .42; k += 1
s.end()
# ---- 30: brass and low strings swell under the turning faces; the bow falls into nothing
a, b = H(30, "turn1", 2.55), H(30, "bow", 3.98); s = Seg("30 the faces turn", a - .5, 0, -13, stop=b + .32, damp=.3)
for j, (i, n) in enumerate([("tuba", "D2"), ("cbs", "D2"), ("tbn", "A2"), ("vcs", "Eb3"), ("tbn", "D3"), ("vcs", "Ab3"), ("vla", "D4"), ("vla", "Eb4")]): t0 = a - .5 + .16 * j; s.note(i, n, t0, b + .06 - t0, g=.5, swell=(.06, 1.25), glide=1.0, att=.25, rel=.05, loud=j > 1, hum=False)
for k in range(3): s.drum(hc.GIANT % "f_1", H(30, f"turn{k + 1}", 2.5 + .6 * k), .4 + .25 * k, dur=1.0)
s.drum(hc.BD % "fff_1", b, .8, dur=1.0); s.end()
# ---- 31: the low stroke of frame 0
a = H(31, "head", 1.2); b = H(31, "creak", 1.6); s = cello_slide("31 the low stroke again", a, b, b + .8, E(31) + .05, -21); s.end()
# ---- 32: up to the grab, hit, dead before he speaks
a, b = H(32, "turn1", .14), H(32, "catch", .85); s = Seg("32 grab", a, 0, -14, stop=b + .3, damp=.22)
for i, n, g in (("vc", "D2", .7), ("vc", "Eb2", .6), ("vla", "D4", .5), ("vln", "Ab4", .5), ("vln", "A4", .5)): s.note(i, n, a + .05, b - a - .06, g=g, swell=(.05, 1.0), glide=3, att=.1, rel=.01, loud=True, hum=False)
for n in ("C2", "Db2", "G2", "D4", "Eb4", "Ab4", "A4"): s.note("vc" if n[-1] == "2" else "vla", n, b, .3, g=.8, swell=(1.4, .05), att=.003, rel=.08, loud=True, hum=False)
s.drum(hc.BD % "fff_1", b, 1.0, dur=.5); s.drum(hc.GIANT % "ff_1", b, .6, dur=.4); s.end()
# ---- 33: the slide of frame 0 once more, slower; it stops when his hands come off. 34: no music, only the wood
a, b = S(33, .1), H(34, "off", .04); s = cello_slide("33 the slide, slower", a, H(33, "slip1", .55), b, b + .02, -18.5, stop=b + .02); s.end()

for x, name in ((OUT, "score"), (WH, "whistle")):
    y = x[:int(END * SR)]; peak = np.abs(y).max(); sc = min(1.0, .89 / peak); tmp = f"/tmp/gb-{name}.wav"; wavfile.write(tmp, SR, (y * sc).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "5", f"{HERE}/{name}.ogg"], check=True); globals()["SC_" + name] = round(float(sc), 4)
json.dump({"scale": SC_score, "whistleScale": SC_whistle, "fallback": sorted(set(FALL)), "segments": [[n, round(float(a), 3), round(float(b), 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in ROWS: print(f"{r[0]:46s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]} dB")
print("scales", SC_score, SC_whistle, "| fallback:", " ".join(sorted(set(FALL))) or "none")
