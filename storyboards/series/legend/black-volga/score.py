#!/usr/bin/env python3
"""What time is it? (the black car): the score, played note by note on real recordings, on the film's 1x clock (timing.json, a time in hits.json wins). Player from pesta/score.py.
  python3 storyboards/series/legend/black-volga/score.py [out.wav]     -> out/bv/mix/score.wav (48 kHz stereo, float); black-volga-mix.py calls it by itself when it is older than its inputs
Instruments: VSCO 2 Community Edition (CC0, https://github.com/sgossner/VSCO-2-CE): violin / viola / cello sections, one violin, one double bass, clarinet, bassoon, horn, trombone, tuba, bass drum, giant drum, timpani, gong, cymbal. Fetched once into out/bv/lib. No synth, no choir, no pad, no hum. Seeded.
THE QUESTION is ours: four notes on the four words "What time is it?": D F E G# (the last one hangs: a tritone over D). WARM: D F# E A = hope, home, the years. WRONG (29): D F# E G#.
  1 = plucked, on his words; 2 = the clarinet asks it back; 13 = plucked after "you already told me"; 21 = with the camera up to the church clock; 31 = low brass, on his words again."""
import json, os, subprocess, sys, time, urllib.parse, urllib.request, zlib
import numpy as np
SR = 48000; HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../.."); LIB = ROOT + "/out/bv/lib/"; URL = "https://raw.githubusercontent.com/sgossner/VSCO-2-CE/SFZ/"
T = json.load(open(HERE + "/timing.json")); C = T["cues"]; HITS_ = json.load(open(HERE + "/hits.json")) if os.path.exists(HERE + "/hits.json") else {}; C.update(HITS_); END = T["end"]; LN = T["lines"]; S = {s["shot"]: s["t0"] for s in T["shots"]}; E = {s["shot"]: s["t1"] for s in T["shots"]}; N = int(round(END * SR))
one = lambda k: C[k][0] if isinstance(C[k], list) else C[k]; last = lambda k: C[k][-1] if isinstance(C[k], list) else C[k]
ws = lambda k: LN[k]["words"]; wd = lambda k, i: ws(k)[i if i >= 0 else len(ws(k)) + i][1] if abs(i) < len(ws(k)) else LN[k]["at"]; ve = lambda k: LN[k]["voEnd"]; at = lambda k: LN[k]["at"]
wn = lambda k, s, d=None: next((w[1] for w in ws(k) if w[0].lower().startswith(s)), LN[k]["at"] if d is None else d)      # a word by its first letters
db = lambda x: 10 ** (x / 20); rng = lambda s: np.random.default_rng(zlib.crc32(s.encode())); FLAT = 0.
PC = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11); midi = lambda n: PC[n[0]] + (n[1] == "#") - (n[1] == "b") + 12 * (int(n[-1]) + 1)
# ---- the instruments: file pattern, the notes there are, semitones the names are off
I = {"fd": ("Strings/Solo Violin/Arco Vib/LLVln_ArcoVib_%s_f.wav", "G3 A3 C4 E4 G4 A4 C5 E5 G5 A5 C6 E6 A6", 0), "fdp": ("Strings/Solo Violin/Arco Vib/LLVln_ArcoVib_%s_p.wav", "G3 A3 C4 E4 G4 A4 C5 E5 G5 A5 C6 E6 A6", 0),
     "piz": ("Strings/Solo Violin/Pizz/LLVln_Pizz_%s_f_RR1.wav", "G3 A3 C4 E4 G4 A4 C5 E5 G5 A5", 0), "pizp": ("Strings/Solo Violin/Pizz/LLVln_Pizz_%s_p_RR1.wav", "G3 A3 C4 E4 G4 A4 C5 E5 G5 A5", 0), "fdt": ("Strings/Solo Violin/Trem/LLVln_trem_%s_v2_rr1.wav", "G2 A2 C3 E3 G3 A3 C4 E4 G4 A4 C5 E5", 12),
     "vns": ("Strings/Violin Section/susVib/VlnEns_susVib_%s_v2.wav", "G2 B2 D3 F#3 A3 C4 E4 G4 B4 D5", 12), "vnt": ("Strings/Violin Section/Trem/VlnEns_Trem_%s_v2.wav", "G2 B2 D3 A3 C4 E4 G4 B4 D5", 12), "vas": ("Strings/Viola Section/susvib/ViolaEns_susvib_%s_v2_1.wav", "C2 E2 G2 B2 D3 F3 A3 C4 E4", 12), "vat": ("Strings/Viola Section/trem/Violas_trem_%s_v2_rr1.wav", "C2 E2 G2 B2 D3 F3 A3 C4 E4", 12),
     "vcs": ("Strings/Cello Section/susvib/susvib_%s_v3_1.wav", "C1 E1 G1 B1 D2 F2 A2 C3 E3 G3", 12), "vcp": ("Strings/Cello Section/susvib/susvib_%s_v1_1.wav", "C1 E1 G1 B1 D2 F2 A2 C3 E3 G3", 12), "vct": ("Strings/Cello Section/trem/trem_%s_v2_1.wav", "C1 E1 G1 D2 F2 A2 C3 E3 G3", 12), "vck": ("Strings/Cello Section/spic/spic_%s_v2_RR1.wav", "C1 E1 G1 D2", 12),
     "cbs": ("Strings/Solo Contrabass/SusNV/BKCtbss_SusNV_%s_v3_rr1.wav", "E0 F#0 G0 A#0 C1 D1 E1 F#1 G#1 A1", 12), "cbt": ("Strings/Solo Contrabass/Trem/BKCtbss_Trem_%s_v2_rr1.wav", "E0 G0 C1 E1 G#1", 12), "cbz": ("Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_%s_v3_rr1.wav", "E0 G0 A#0 C1 E1", 12),
     "clr": ("Woodwinds/Clarinet/susLong/DCClar_susLong_%s_v2_rr1_sum.wav", "D2 F2 A#2 D3 F3 A#3 D4 F4 A#4 D5", 12), "bsn": ("Woodwinds/Bassoon/sus/PSBassoon_%s_v1_1.wav", "A#0 C#1 F1 A#1 C2 G2 C3 D#3 G#3 A3 C4", 12), "vcz": ("Strings/Cello Section/pizzT/pizzT_%s_v2_RR1.wav", "C1 E1 G1 B1 D2 F2 A2 C3 E3 G3", 12), "vaz": ("Strings/Viola Section/pizz/ViolaEns_pizz_%s_v2_rr1.wav", "C2 E2 G2 B2 D3 F3 A3 C4 E4", 12),
     "flt": ("Woodwinds/Flute/susNV/LDFlute_susNV_%s_v1_1.wav", "C3 E3 A3 C4 E4 A4 C5 E5", 12),
     "tbn": ("Brass/OldTrombone/Sustain/Trombone_Sustain_%s_v5_1.wav", "F1 G1 A1 A#1 C2 D2 D#2 F2 G2 A2 A#2 C3 D3", 12), "tbz": ("Brass/OldTrombone/Buzz/Trombone_Buzz_%s_v2_1.wav", "F1 G1 A1 C2 D2 F2 G2 A2", 12), "tbf": ("Brass/OldTrombone/Fall/Trombone_Fall_%s_1.wav", "G1 A1 C2 D2 E2 F2 A2", 12),
     "tub": ("Brass/Tuba/sus/Tuba3_sus_%s_v3_rr1_Mid.wav", "A#0 D#1 F1 A#1 D2", 12), "hrn": ("Brass/F Horn/sus/MOHorn_sus_%s_v3_1.wav", "A#1 C1 D#1 G1 D2 F2 A2 C3", 12)}
HITS = {"bd": "VSCO 1 Percussion/drums/bass/bdrum_fff_1.wav", "bdm": "VSCO 1 Percussion/drums/bass/bdrum_ff_1.wav", "bdp": "VSCO 1 Percussion/drums/bass/bdrum_mp_1.wav", "giant": "VSCO 1 Percussion/drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_ff_1.wav", "giant2": "VSCO 1 Percussion/drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_ff_2.wav", "giantm": "VSCO 1 Percussion/drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_mf_1.wav",
        "timp": "Percussion/Timpani/Timpani1_Hit_v3_rr1_Sum.wav", "timpr": "Percussion/Timpani/Rolls/Timpani2_Roll_v5_rr1_Sum.wav", "gong": "VSCO 1 Percussion/varMetal/Gong/gong_hit_f.wav", "gongs": "VSCO 1 Percussion/varMetal/Gong/gong_scrape_2.wav", "cym": "VSCO 1 Percussion/varMetal/Cymbals/susp/susp_FX_scrape_1.wav", "cymr": "VSCO 1 Percussion/varMetal/Cymbals/susp/susp_hit_softmall_roll2_cresc.wav"}
def rd(p):
    f = LIB + p.replace("/", "__"); os.makedirs(LIB, exist_ok=True)
    for k in range(4):
        if os.path.exists(f): break
        try: b = urllib.request.urlopen(URL + urllib.parse.quote(p), timeout=60).read(); open(f + ".part", "wb").write(b); os.replace(f + ".part", f)
        except OSError as e:
            if k == 3: raise SystemExit(f"can't fetch {p}: {e}")
            time.sleep(2)
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
def pitch(x, f):
    W = max(2400, int(5 * SR / f)); r = []
    for q in range(0, len(x) - W, 2400):
        y = x[q:q+W] - x[q:q+W].mean(); n = 1 << int(np.ceil(np.log2(2 * W))); ac = np.fft.irfft(abs(np.fft.rfft(y, n)) ** 2)[:W]; c = np.r_[0, np.cumsum(y * y)]; k = np.arange(W); nac = ac / np.sqrt(c[W - k] * (c[W] - c[k]) + 1e-18)
        a, b = int(SR / f / 1.06), int(SR / f * 1.06) + 2; i = a + int(np.argmax(nac[a:b]))
        if a < i < b - 1 and nac[i] > .5: y0, y1, y2 = nac[i-1:i+2]; r.append(1200 * np.log2(SR / (i + .5 * (y0 - y2) / (y0 - 2 * y1 + y2)) / f))
    return float(np.median(r)) if len(r) > 2 else 0.
_s = {}
def smp(k, n):
    """one recorded note: samples from its attack on, the seconds that sing (body), RMS of the body in dB, cents off"""
    if (k, n) not in _s:
        x = rd(I[k][0] % n); m = midi(n) + I[k][2]; f = 440 * 2 ** ((m - 69) / 12); q = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR); x = np.fft.irfft(q / np.sqrt(1 + (max(28, f * .6) / np.maximum(fr, 1e-3)) ** 8), len(x))
        e = 20 * np.log10(np.sqrt((x[:len(x) // 480 * 480].reshape(-1, 480) ** 2).mean(1)) + 1e-9); pk = np.percentile(e, 95); on = max(0, int(np.argmax(e > pk - 24)) - 1); off = len(e) - int(np.argmax(e[::-1] > pk - 9)); x = x[on * 480:]; body = max(.2, (off - on) / 100)
        b = x[int(.25 * SR):int(min(body, 4) * SR)]; _s[k, n] = (x, m, body, 20 * np.log10(np.sqrt((b ** 2).mean()) + 1e-9) if len(b) else pk, 0. if k in ("fdt", "vnt", "vat", "vct", "cbt", "vck", "tbf") or k in PLUCK else pitch(x[int(.3 * SR):int(min(body, 3) * SR)], f))
    return _s[k, n]
HAIRY, HAIR = ("cbs", "vcs", "vcp"), [(40, -5), (130, -4), (300, 0), (900, 3), (2500, 6), (6000, 5), (11000, 0)]       # low bows: less of the round bottom (it would hum), more of the horsehair
PLUCK = ("piz", "pizp", "cbz", "vck", "vcz", "vaz")
def near(k, m): return min(I[k][1].split(), key=lambda n: (abs(midi(n) + I[k][2] - m), n))
def fast(n):
    """the next length an FFT is quick at"""
    return min(m * 2 ** int(np.ceil(np.log2(max(1, n / m)))) for m in (1, 3, 5, 9, 15))
def eq(x, pts):
    n = fast(len(x) + 4096); f = np.fft.rfftfreq(n, 1 / SR); return np.fft.irfft(np.fft.rfft(x, n) * db(np.interp(np.log(np.maximum(f, 10)), np.log([p for p, _ in pts]), [v for _, v in pts])), n)[:len(x)]
def note(k, m, dur, lev, skip=0., fin=.004, rel=.08, curve=None, env=None, n=None):
    """m = midi (float), lev = dB RMS, skip = s of the bow already gone (a slur), rel = s of release after dur, curve = f(t) semitones on top, env = [(t, dB)]"""
    nm = n or near(k, m); x, base, body, lvl, ct = smp(k, nm); L = int((dur + rel) * SR); t = np.arange(L) / SR; st = m - base - ct / 100 + (curve(t) if curve else 0.) * np.ones(L)
    assert np.median(abs(st)) < 3.6 or curve, f"{k} {nm} bent too far: {m}"; pos = skip * SR + np.r_[0, np.cumsum(2 ** (st / 12))[:-1]]
    if k not in PLUCK and pos[-1] > body * SR - 64:                 # a longer bow: to and fro over the held middle (the violin notes last 12 s, this is for the sections)
        lo, hi = min(.5, body * .3) * SR, (body - .12) * SR; o = pos > hi; z = (pos[o] - hi) % (2 * (hi - lo)); pos = pos.copy(); pos[o] = np.where(z < hi - lo, hi - z, 2 * lo - hi + z)
    x = np.r_[x, np.zeros(8 + max(0, int(pos.max()) + 8 - len(x)))]; pos = np.clip(pos, 1, len(x) - 4); i = pos.astype(int); u = pos - i; a, b, c, d = x[i-1], x[i], x[i+1], x[i+2]
    y = (b + .5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)))) * db(lev - lvl); q = max(8, int(fin * SR)); y[:q] *= .5 - .5 * np.cos(np.pi * np.arange(q) / q); q = max(8, int(rel * SR)); y[-q:] *= .5 + .5 * np.cos(np.pi * np.arange(q) / q)
    if k in HAIRY: y = eq(y, HAIR)
    return y * db(np.interp(t, [p for p, _ in env], [v for _, v in env])) if env else y
_h = {}
def hit(k, lev, dur=3., rate=1., fade=.5):
    if k not in _h: x = rd(HITS[k]); e = abs(x); _h[k] = x[max(0, int(np.argmax(e > .08 * e.max())) - 60):]
    x = _h[k]; L = int(min(dur, len(x) / SR / rate - .02) * SR); pos = np.arange(L) * rate; y = np.interp(pos, np.arange(len(x)), x) * db(lev) / abs(x).max(); y[:48] *= np.linspace(0, 1, 48); q = int(min(fade, L / SR * .8) * SR); y[-q:] *= .5 + .5 * np.cos(np.pi * np.arange(q) / q); return y
PONT = [(60, -7), (150, -7), (400, -3), (1200, 3), (2500, 8), (5000, 8), (9000, 2), (14000, -8)]      # bow at the bridge: thin and glassy
WOOD = [(100, -3), (300, 1), (900, 2), (2600, .5), (5000, -3), (9000, -9), (14000, -20)]            # a small wooden fiddle in a small room
def press(x, t0, t1, seed, rate=27., amt=.85, bright=8):
    """too much bow: the string catches and lets go in uneven jerks (selkie/score.py)"""
    r = rng(seed); g = np.ones(len(x)); t = t0
    while t < t1:
        d = (1 / rate) * r.uniform(.6, 1.6); a, b = int(t * SR), int(min(t + d, t1 + .05) * SR); w = np.arange(b - a) / max(1, b - a); u = np.clip((t - t0) / max(.05, .4 * (t1 - t0)), 0, 1) * amt * r.uniform(.6, 1)
        if a < len(g): z = (1 - u) + u * np.minimum(1, w * 14) * np.exp(-w * 2.6) * 1.7; g[a:b] = z[:len(g[a:b])]
        t += d
    k = int(.0012 * SR); g = np.convolve(g, np.ones(k) / k, "same"); h = eq(x, [(60, -5), (300, -2), (1000, 3), (2500, bright), (6000, bright), (12000, 0)]) * g; m = np.interp(np.arange(len(x)) / SR, [t0 - .03, t0 + .08, t1, t1 + .05], [0, 1, 1, 0]); return x * (1 - m) + h * m
def room(rt, dark, seed, pre=.012, early=1.):
    r = rng(seed); n = int(min(2.6, rt * 1.7) * SR); t = np.arange(n) / SR; o = []
    for c in range(2):
        h = r.standard_normal(n) * 10 ** (-3 * t / rt) * np.clip((t - pre) / .03, 0, 1) * .05
        for d in (7.3, 11.1, 13.9, 19.2, 24.7, 31.3): h[int((d + r.uniform(-.8, .8)) * SR / 1000)] += r.choice([-1, 1]) * .32 * early * np.exp(-d / 22)
        o.append(eq(h, [(40, -14), (110, -3), (250, 1), (700, 0), (dark, -5), (dark * 2.4, -16), (14000, -30)]))
    o = np.array(o); return o / np.sqrt((o ** 2).sum(1).mean())
CABIN, HALL = room(.55, 2600, "cabin"), room(1.5, 2400, "hall", .022, .5)
def conv(x, h): n = fast(len(x) + len(h)); return np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(h, n), n)[:len(x) + len(h)]
def kw(y):      # K-weighting, near enough for levels
    n = fast(y.shape[-1]); f = np.fft.rfftfreq(n, 1 / SR); g = 1 / np.sqrt(1 + (38 / np.maximum(f, 1e-3)) ** 4) * db(4 / (1 + (1500 / np.maximum(f, 1)) ** 3)); return np.fft.irfft(np.fft.rfft(y, n) * g, n)[..., :y.shape[-1]]
def loud(y): z = (kw(y) ** 2).sum(0); k = int(.4 * SR); c = np.r_[0, np.cumsum(z)]; return -.69 + 10 * np.log10(max((c[k:] - c[:-k]).max() / k if len(z) > k else z.mean(), 1e-12))
class Piece:
    all = []
    def __init__(s, name, lufs, wet=.2, ir=None, stop=None, fade=.02): s.name, s.lufs, s.wet, s.ir, s.stop, s.fade, s.n = name, lufs, wet, CABIN if ir is None else ir, stop, fade, []; Piece.all.append(s)
    def add(s, x, t, pan=0.): s.n.append((x, t, pan))
    def render(s):
        """-> (start sample, stereo): the notes, the room, the dead stop, then the loudest 0.4 s set to s.lufs"""
        a = min(int(round(t * SR)) for _, t, _ in s.n); L = max(int(round(t * SR)) + len(x) for x, t, _ in s.n) - a + int(1.2 * SR); y = np.zeros((2, L))
        for x, t, p in s.n: i = int(round(t * SR)) - a; th = (p + 1) * np.pi / 4; y[0, i:i+len(x)] += np.cos(th) * 1.414 * x; y[1, i:i+len(x)] += np.sin(th) * 1.414 * x
        m = y.mean(0); w = np.array([conv(.6 * y[c] + .4 * m, s.ir[c]) for c in (0, 1)]); y = np.pad(y, ((0, 0), (0, w.shape[1] - L))) * (1 - s.wet * .5) + w * s.wet * 1.5
        if s.stop is not None: tt = np.arange(y.shape[1]) / SR + a / SR; y *= .5 + .5 * np.cos(np.pi * np.clip((tt - s.stop) / s.fade, 0, 1))
        y *= db(s.lufs - loud(y)); k = np.nonzero(abs(y).max(0) > 1e-5)[0]; y = y[:, :k[-1] + 1]; q = min(960, y.shape[1]); y[:, -q:] *= np.linspace(1, 0, q); return a, y
def fiddle(p, ns, lev=-20, inst="fd", pan=.06, flat=FLAT, tone=WOOD, human=.011, seed="", last=.12):
    """ns = [(t, midi, s, how)]: bow = a new stroke with its real bite, slur = the finger falls while the bow goes on, soft = a stroke without bite. Slurs overlap 80 ms; seeded unevenness in time, weight and pitch (+-4 cents)"""
    r = rng(p.name + seed)
    for k, (t, m, d, how) in enumerate(ns):
        tj = t + (r.uniform(-human, human) if k else 0); nxt = k + 1 < len(ns) and ns[k + 1][0] - (t + d) < .05; slur = how == "slur"; prev = ns[k - 1][1] if k else m; e = [(0, 0 if slur else 1.5), (.12, .8), (d * .5, 0 if d < .5 else 1.2), (d, -2), (d + 1, -6)]
        if how == "soft": e = [(0, -14), (.18, -2), (d * .5, 1), (d, -4), (d + 1, -9)]
        g = (lambda tt, q=np.sign(prev - m) * .7: q * (.5 + .5 * np.cos(np.pi * np.clip(tt / .055, 0, 1)))) if slur else (lambda tt: -.35 * np.exp(-tt / .035)) if how == "bow" and d > .4 else None
        y = note(inst, m + flat + r.uniform(-.04, .04), d, lev + r.uniform(-.9, .9), skip=r.uniform(.7, 1.6) if slur or how == "soft" else 0., fin=.07 if slur else .012 if how == "soft" else .004, rel=.08 if nxt else last, curve=g, env=e); p.add(eq(y, tone), tj, pan)
def pads(p, k, t, d, ms, lev, fin=.2, rel=.2, env=None, tone=None, wide=.5):
    for i, m in enumerate(ms): y = note(k, m, d, lev, skip=.15 + .11 * i, fin=fin, rel=rel, env=env); p.add(eq(y, tone) if tone else y, t, -wide + 2 * wide * i / max(1, len(ms) - 1) if len(ms) > 1 else 0)
def lead(p, inst, ns, lev, pan=0., tone=None, flat=0., fin=.02):
    """a voice that is not the fiddle: every bow or breath of the tune, slurs overlap"""
    r = rng(p.name + inst)
    for i, (t, m, d, how) in enumerate(ns): y = note(inst, m + flat, d + (.05 if how == "slur" else 0), lev + r.uniform(-.8, .8), skip=.6 if how == "slur" else 0, fin=.07 if how == "slur" else fin, rel=.11, env=[(0, -1), (d * .4, .6), (d, -1.5)]); p.add(eq(y, tone) if tone else y, t + (r.uniform(-.01, .01) if i else 0), pan)
def slide(p, k, a, d, m0, m1, lev, pan=0., v=((0, 0), (1, 0)), tone=None, pw=1., step=1.1, fin0=.05):
    """one line that climbs or falls the whole time: each recorded pitch is bent only a little, then the next takes over. v = (part of the way 0..1, dB)"""
    f = lambda q: m0 + (m1 - m0) * np.clip(q / d, 0, 1) ** pw; n = max(1, int(np.ceil(max(d / step, abs(m1 - m0) / 5.)))); L = d / n
    for i in range(n):
        q0 = i * L; m = f(q0 + L / 2); dd = L + (.12 if i < n - 1 else 0); y = note(k, m, dd, lev, skip=.2, fin=.12 if i else fin0, rel=.12, curve=lambda t, q0=q0, m=m: f(q0 + t) - m, env=[(0, np.interp(q0 / d, *zip(*v))), (dd, np.interp((q0 + L) / d, *zip(*v)))]); p.add(eq(y, tone) if tone else y, a + q0, pan)
def orch(p, a, d, low, high, lv=0., env=None, drums=True):
    """everybody on one cluster: bass, cellos, tuba, trombones, horns, violas, violins at the bridge"""
    e = env or [(0, 3), (.25, 0), (d, -2)]
    for k, m, l, pan in [("cbs", low, -14, 0), ("cbs", low + 1, -17, .1), ("vcs", low + 6, -15, -.3), ("vcs", low + 12, -15, .3), ("tub", low, -14, .15), ("tbn", low + 12, -12, .35), ("tbn", low + 18, -13, .45), ("tbz", low + 13, -14, .4), ("hrn", low + 19, -16, -.45), ("hrn", low + 20, -17, -.5)]: p.add(note(k, m, d, l + lv, fin=.003, rel=.12, env=e), a, pan)
    for i, m in enumerate(high): p.add(eq(note("vnt", m, d, -18 + lv, fin=.003, rel=.12, env=e), PONT), a, -.6 + 1.2 * i / max(1, len(high) - 1)); p.add(eq(note("vat", m - 12, d, -20 + lv, fin=.003, rel=.12, env=e), PONT), a, .5 - i / max(1, len(high) - 1))
    if drums: p.add(hit("bd", -4 + lv, 2.5), a); p.add(hit("giant", -5 + lv, 2.), a, -.15); p.add(hit("timp", -8 + lv, 2.), a, .2)
def heart(p, t, lev): p.add(hit("bdp", lev, .7, .82), t); p.add(hit("bdp", lev - 5, .6, .76), t + .27)

# ================= THE MUSIC, shot by shot
Q, W, X = (62, 65, 64, 68), (62, 66, 64, 69), (62, 66, 64, 68)           # the question, warm, warm with one wrong note
REED = [(100, -6), (300, 0), (1500, 0), (4000, -4), (9000, -12), (14000, -24)]
SOFTV = [(150, -4), (900, 0), (2500, -4), (8000, -14)]
P = lambda name, a_lufs, wet=.3, stop=None, fade=.05, ir=None: Piece(name, a_lufs, wet=wet, ir=HALL if ir is None else ir, stop=stop, fade=fade)
def four(t, b, m=Q, up=0, hold=2., slur=True):
    """the question from t on: long, short, short, hanging"""
    q = (0, 1.5, 2.25, 3.); d = (1.5, .75, .75, hold); return [(t + q[i] * b, m[i] + up, d[i] * b, "slur" if slur and i else "bow") for i in range(4)]
def pluck(p, t, m, lev, pan=-.1, low=True, d=.9): p.add(note("vcz", m, d, lev, rel=.3), t, pan); low and 28 <= m - 12 <= 43 and p.add(note("cbz", m - 12, d, lev - 2, rel=.3), t, pan + .15)
def clock(p, a, e, step, ms, lev, pan=-.1, low=True):
    """low plucked strings like a slow clock, on their own beat: never the beat of the watches"""
    i = 0
    while a + i * step < e - .12: pluck(p, a + i * step, ms[i % len(ms)], lev - (i % 2) * 2, pan, low, min(.9, step)); i += 1
def ask1():
    """frame 0 is already in it: one low pluck, the low strings lean in; the four notes fall on his four words"""
    a = 0.; e = S["2"]; p = P("ask1", -18.5, .3, e + .35, .4); pluck(p, .0, 38, -14); w = [wd("L01", i) for i in range(4)]
    for t, m in zip(w, Q): p.add(note("vcz", m - 12, .7, -15, rel=.25), t - .01, .1)
    p.add(note("vcp", 45, e + .3, -21, skip=.2, fin=.03, rel=.1, env=[(0, -2), (.9, 2), (e + .3, -4)]), 0., -.3); p.add(note("cbs", 38, e, -22, skip=.2, fin=.05, rel=.3, env=[(0, -4), (1.2, 1), (e, -3)]), 0., 0); p.add(note("vat", 56, .8, -26, fin=.2, env=[(0, -8), (.8, 0)]), w[3], .4)
def echo2():
    """the clarinet asks it back over a slow clock; the ice: one thin glassy string"""
    a = C["lay"] + .02; e = at("L03"); b = (e + .1 - a) / 4.2; p = P("echo2", -20, .4, S["3b"] - .1, .5); lead(p, "clr", four(a, b, hold=1.2 + .7 / b), -18, .15, REED); clock(p, S["2"] + .1, e, .83, (38, 45, 38, 44), -19)
    q = P("ice2", -27, .4, e + .3, .3); q.add(eq(note("fdp", 88, e - C["lay"], -26, skip=.8, fin=.3, env=[(0, -8), (e - C["lay"], 0)], curve=lambda t: .4 * np.clip(t, 0, 1)), PONT), C["lay"], .4)
def die3():
    """from below: the low strings rise a step on every part of the sentence; brass under 'you die'; it lets go with his hand"""
    a = S["3a"] + .05; g = [a, wd("L03", 1), wd("L03", 3), wd("L03", 7) - .05, C["letgo"] + .05]; e = g[-1]; p = P("die3", -16.5, .3, e + .5, .5)
    for i, (lo, up1, up2) in enumerate(((38, 45, 50), (39, 46, 51), (41, 47, 53), (38, 44, 51))):
        d = g[i + 1] - g[i]; v = [(0, -3 + i), (d * .6, i), (d, -2 + i)]
        p.add(note("cbs", lo, d, -17, skip=.1, fin=.05, rel=.12, env=v), g[i], 0); p.add(note("vct", up1, d, -20, fin=.06, rel=.12, env=v), g[i], -.35); p.add(note("vct", up2, d, -21, fin=.06, rel=.12, env=v), g[i], .35)
    d = e - g[3]
    for k, m, l, pan in (("tub", 38, -17, .1), ("tbn", 44, -18, .35), ("hrn", 51, -20, -.4)): p.add(note(k, m, d, l, fin=.05, rel=.3, env=[(0, -6), (d * .5, 2), (d, -8)]), g[3], pan)
    p.add(hit("bdm", -12, 1.6), g[3]); p.add(eq(note("vat", 68, d, -22, fin=.1, env=[(0, -4), (d, 2)]), PONT), g[3], .4)
def pass4():
    """he drives off: the question low in the cellos, from the right to the left, further and further away"""
    a = S["4"] + .05; e = S["5a"]; b = (e - a) / 5.; p = P("pass4", -19, .4, e + .25, .3)
    for i, (t, m, d, h) in enumerate(four(a, b, hold=2.)): y = note("vcp", m - 12, d + .06, -18 - i, skip=.3 if i else .05, fin=.06, rel=.15, env=[(0, -1), (d / 2, 1), (d, -2)]); p.add(y, t, .55 - .33 * i)
    clock(p, a, e, .86, (38, 33), -20)
def wait5():
    """morning: a polite little clock of plucked strings, and a clarinet that keeps coming back to the same half tone"""
    a = S["5a"] + .02; e = S["6"]; p = P("wait5", -20.5, .3, e + .02, .06); clock(p, a, e, .54, (50, 57, 53, 57, 50, 56, 53, 56), -18); r = [(a + .3, 69, .8, "bow"), (a + 1.1, 68, .7, "slur"), (S["5b"] + .05, 69, .5, "bow"), (S["5b"] + .55, 70, e - S["5b"] - .55, "slur")]; lead(p, "clr", r, -21, .25, REED)
    h = one("turnHead"); p.add(eq(note("vnt", 81, e - h, -27, fin=.4, env=[(0, -12), (e - h, 0)]), PONT), h, .4)
def arm6():
    """it does not stop coming: the four notes run in the cellos, every time a half tone higher and more people in it; full on the hundred watches, cut dead"""
    a = S["6"]; e = S["8a"]; top = ve("L07"); p = P("arm6", -15., .26, e, .03); st = .165; n = int((e - a) / st); d = e - a
    for i in range(n):
        u = i / n; k = min(5, int(u * 6)); m = Q[i % 4] - 24 + k + (12 if i % 8 > 3 and k > 1 else 0); m = max(36, m); p.add(note("vck" if m <= 52 else "vct", m, .15, -19 + 6 * u + 2 * (i % 4 == 0), rel=.06), a + i * st, -.3)
        if i % 4 == 0: p.add(note("cbz", 33 + k, .4, -17 + 5 * u, rel=.12), a + i * st, .1); u > .35 and p.add(hit("giantm", -20 + 9 * u, .6), a + i * st, (-.3, .3)[i // 4 % 2])
    slide(p, "vat", a + .3, d - .3, 56, 68, -21, .4, ((0, -14), (.6, -5), (1, 3)), PONT); slide(p, "vnt", a + 1.2, d - 1.2, 68, 80, -22, -.45, ((0, -14), (.6, -5), (1, 3)), PONT); slide(p, "cbt", a, d, 33, 39, -18, 0, ((0, -8), (1, 2)))
    for k, m, l, pan in (("tub", 38, -14, .1), ("tbn", 44, -14, .35), ("tbn", 50, -15, .45), ("hrn", 51, -16, -.4), ("hrn", 56, -16, -.5)): p.add(note(k, m, e - top + .03, l, fin=.03, rel=.03, env=[(0, -2), (e - top, 4)]), top - .03, pan)
def run8():
    a = S["8a"] + .02; e = one("stop"); p = P("run8", -16, .22, e, .02); n = 6
    for i in range(n): t = a + i * (e - a) / n; p.add(note("vck", (38, 41, 40, 44, 45, 47)[i], .13, -14 + i * .6, rel=.05), t, -.2); p.add(note("cbz", (33, 33, 35, 35, 37, 38)[i], .2, -17 + i * .6, rel=.08), t, .1)
    b = S["8b"] - .1; g = one("grip"); d = g - b; q = P("squeeze8", -20, .35, g + .02, .05); y = note("fdp", 74, d, -20, skip=.8, fin=.25, env=[(0, -8), (d, 2)], curve=lambda t: 2 * np.clip(t / d, 0, 1) ** 1.5 + .1 * np.sin(t * 9)); q.add(eq(y, PONT), b, .15); slide(q, "vct", b, d, 50, 53, -23, -.3, ((0, -8), (1, 1))); clock(q, b + .1, g - .2, .47, (38, 39), -20)
def sleeve9():
    """he reads her watch, and everybody holds their breath: nothing under it; after his two words two low plucks"""
    a = one("grip") + .02; e = one("sleeveUp") + .35; p = P("sleeve9", -22, .4, e, .3); p.add(eq(note("vat", 63, e - a, -22, fin=.03, env=[(0, 2), (e - a, -8)]), PONT), a, .3); pluck(p, a, 38, -17)
    t = ve("L09") + .12; q = P("notyet9", -19, .4, S["10"] + .1, .2); pluck(q, t, 45, -16); pluck(q, one("release"), 44, -15); q.add(note("vcp", 44, S["10"] - t, -24, skip=.3, fin=.2, env=[(0, -8), (S["10"] - t, 1)]), t, -.25)
def kitchen10():
    a = S["10"] + .02; e = S["11"]; p = P("kitchen10", -21.5, .28, e + .3, .3); d = e - a; lead(p, "clr", [(a + .05, 69, .5, "bow"), (a + .55, 66, .4, "slur"), (a + 1.0, 65, d - 1.0, "slur")], -20, .2, REED); pads(p, "vcp", a, d * .5, (50, 57), -22, fin=.05); pads(p, "vcp", a + d * .5, d * .5 + .1, (49, 56), -22, fin=.12, env=[(0, 0), (d * .5, 2)])
def tell11():
    """grandpa knows a word: warm for one breath on 'God's time'; behind them the hand opens, and the low strings climb with it"""
    a = S["11"] + .05; h = one("shadowOpens"); g = wn("L11", "god", h + .3); t2 = wn("L11", "then", g + 1.4) - .1; e = one("tear"); p = P("tell11", -18.5, .3, e, .05); clock(p, a, h, .62, (38, 45, 39, 45), -17)
    slide(p, "vct", h, e - h, 45, 53, -20, -.35, ((0, -12), (.5, -4), (1, 3)), PONT); slide(p, "cbt", h, e - h, 33, 40, -19, .1, ((0, -10), (1, 2))); slide(p, "vat", t2, e - t2, 57, 65, -21, .4, ((0, -10), (1, 3)), PONT)
    d = t2 - g + .2; q = P("godstime11", -20, .4, t2 + .5, .3)
    for k, m, l, pan in (("vas", 62, -20, .2), ("vas", 66, -20, -.2), ("vns", 69, -21, .4), ("vcp", 50, -20, -.3)): q.add(note(k, m, d, l, skip=.1, fin=.2, rel=.4, env=[(0, -4), (d * .5, 1), (d, -5)]), g, pan)
def hope12():
    """FULL STRINGS, the warm question answered at last: up, up, and the last step never comes: dead on the silence"""
    a = one("tear") - .02; e = one("silence"); d = e - a; b = d / 6.; p = P("hope12", -11.5, .3, e, .02); top = [(a, 62, 1.), (a + b, 66, .5), (a + 1.5 * b, 64, .5), (a + 2 * b, 69, 1.5), (a + 3.5 * b, 71, .5), (a + 4 * b, 73, 2.02)]
    for i, (t, m, n) in enumerate(top):
        q = n * b; v = [(0, 0), (q * .5, 1.5), (q, 0 if i < 5 else 4)]
        for k, o, l, pan in (("vns", 12, -15, -.4), ("vns", 0, -17, -.2), ("vas", 0, -17, .3), ("hrn", -12, -18, -.45), ("vcs", -12, -17, .15)): p.add(note(k, m + o if m + o <= 86 else m, q + (.06 if i < 5 else 0), l, skip=.15 if i else 0, fin=.05 if i else .01, rel=.09, env=v), t, pan)
    for t, n, c in ((a, 2, (38, 50, 57, 66)), (a + 2 * b, 2, (43, 55, 59, 67)), (a + 4 * b, 2.02, (45, 52, 57, 67))):
        q = n * b; p.add(note("cbs", c[0], q, -15, fin=.02, rel=.1), t, 0); p.add(note("tub", c[0], q, -19, fin=.03, rel=.1), t, .1); p.add(hit("timp", -12, 1.6), t, .2)
        for m, k, pan in ((c[1], "vcs", -.3), (c[2], "vcs", .3), (c[3], "vas", .1)): p.add(note(k, m, q + .05, -18, skip=.1, fin=.04, rel=.1), t, pan)
    p.add(hit("cymr", -19, d), a, .3); n = int(d / (b / 2))
    for i in range(n): p.add(note("vat" if i % 2 else "vck", (62, 50)[i % 2 == 0], b * .4, -21, rel=.06), a + i * b / 2, .35)
def told13():
    """he has the answer already: the question, plucked, alone, in the silence after his words"""
    a = ve("L13") + .06; e = S["14"]; st = min(.24, (e - a) / 3.6); p = P("told13", -19, .4, e + .5, .4)
    for i, m in enumerate(Q): p.add(note("vcz", m - 24 if m - 24 >= 36 else m - 12, .8, -15 + i * .5, rel=.3), a + i * st, -.15 + .1 * i)
def stairs14():
    """step by step: every step the strings go up a half tone and one more voice gets up. At the door they stand; the minute pulls them thin; gone on the jump"""
    a = S["14"] + .02; e = S["16"]; n = 8; st = (e - a) / n; p = P("stairs14", -15.5, .3, e + .02, .06)
    for i in range(n):
        t = a + i * st; v = [(0, 1), (.18, -1), (st, -3)]; l = -24 + i * 1.3; p.add(note("vcs", 38 + i, st + .05, l + 3, skip=.02, fin=.012, rel=.09, env=v), t, -.3); p.add(note("cbz", 28 + i, .7, l + 5, rel=.2), t, .1); p.add(note("vcz", 38 + i, .7, l + 5, rel=.2), t, -.1)
        i >= 2 and p.add(note("vas", 50 + i + 3, st + .05, l + 1, skip=.02, fin=.015, rel=.09, env=v), t, .3); i >= 4 and p.add(eq(note("vnt", 62 + i + 6, st + .05, l, fin=.02, rel=.09), PONT), t, -.5); i >= 5 and p.add(note("bsn", 38 + i, st, l + 2, fin=.02, rel=.09, env=v), t, .4); i >= 6 and p.add(note("hrn", 44 + i, st, l, fin=.03, rel=.09), t, -.45)
    q = P("shoes16", -16.5, .35, S["17"] + .1, .2)
    for i, k in enumerate(("shoe1", "shoe2")):
        t = one(k)
        for ins, m, l, pan in (("tub", 34 + i, -15, .15), ("cbs", 34 + i, -15, 0), ("vct", 46 + i, -17, -.3), ("tbn", 40 + i, -17, .4)): q.add(note(ins, m, .55, l, fin=.008, rel=.3, env=[(0, 3), (.55, -9)]), t, pan)
        q.add(hit("bdm", -9, 1.2), t)
    b = one("shoe2") + .3; j = one("jump"); d = j - b; r = P("minute17", -18, .35, j - .02, .02); slide(r, "vnt", b, d, 74, 82, -21, -.4, ((0, -14), (.5, -6), (1, 3)), PONT); slide(r, "vnt", b, d, 75, 83, -22, .4, ((0, -14), (.5, -6), (1, 3)), PONT); slide(r, "vat", b, d, 62, 68, -21, .2, ((0, -12), (1, 2)), PONT); t = b + .1; i = 0
    while t < j - .15: r.add(hit("bdp", -14 + i * .7, .5, .82), t); t += .62 - i * .03; i += 1
def nothing18():
    """nothing happened: the first warm chord of the film, the question answered. One low note that does not belong to it comes in with the shoes; the chord breaks off on 'slow'"""
    a = S["18"] + .03; k = last("pullBack") if isinstance(C["pullBack"], list) else one("pullBack"); e = one("smileGoes"); p = P("warm18", -17.5, .36, e, .03); b = (S["19"] - a) / 5.4
    for t, d, c in ((a, 2 * b, (50, 57, 62, 66)), (a + 2 * b, 2 * b, (43, 55, 62, 67)), (a + 4 * b, e - a - 4 * b, (50, 57, 62, 66))):
        for i, m in enumerate(c): p.add(note("vcp" if m < 60 else "vas", m, d + .1, -20, skip=.1, fin=.12, rel=.15, env=[(0, -2), (d * .4, 1), (d * .8, -1), (d, 0)]), t, (-.4, .3, -.15, .4)[i])
    lead(p, "clr", four(a + .1, b, W, hold=2.2), -19, .1, REED); pluck(p, a, 38, -20)
    s0 = one("pullBack") + .7 * (k - one("pullBack")); d = e - s0; q = P("shoes18", -17.5, .3, e, .03)
    for ins, m, l, pan in (("cbt", 32, -17, 0), ("vct", 44, -19, -.3), ("vct", 51, -21, .35)): q.add(note(ins, m, d, l, fin=.4, env=[(0, -12), (min(.9, d * .4), 2), (d * .7, -5), (d, 1)], curve=lambda t: -.6 * np.clip(t / d, 0, 1)), s0, pan)
def there21():
    """it was there: the camera climbs past her, the question climbs with it, and stands under the bell"""
    a = S["21"] + .03; b2 = one("bell2"); e = S["22"]; b = (b2 - a) / 3.; p = P("there21", -16, .36, e, .04)
    for (t, m, d, h) in four(a, b, hold=(e - b2) / b): p.add(note("vcs", m - 12, d + .06, -17, skip=.2, fin=.05, rel=.12), t, -.25); p.add(note("bsn", m - 24 + 12, d, -21, fin=.04, rel=.1), t, .35); p.add(note("vas", m, d + .06, -20, skip=.2, fin=.05, rel=.12), t, .25)
    slide(p, "vat", a, b2 - a, 56, 67, -22, .45, ((0, -10), (1, 1)), PONT); slide(p, "cbt", a, b2 - a, 33, 38, -19, 0, ((0, -8), (1, 0))); d = e - b2
    for ins, m, l, pan in (("tub", 32, -15, .1), ("hrn", 50, -17, -.4), ("tbn", 44, -17, .4)): p.add(note(ins, m, d, l, fin=.02, rel=.05, env=[(0, 1), (d * .4, -4), (d, 3)]), b2, pan)
    p.add(hit("gong", -20, d, .8), b2, .1)
def door22():
    """THE ORCHESTRA: the cupboard moves by itself. Low brass push with it, every finger a stroke; cut dead"""
    a = S["22"]; sl = one("slide"); f = one("fingers"); e = S["23"]; p = P("door22", -9, .25, e, .015); d = f - sl
    orch(p, sl, d, 34, (75, 76, 81), lv=-2, env=[(0, 3), (.2, -2), (d, 1)]); slide(p, "tbn", sl, d, 38, 44, -13, .4, ((0, 0), (1, 3)), fin0=.01); slide(p, "vct", sl, d, 45, 56, -15, -.3, ((0, -6), (1, 3)), PONT)
    for i in range(int((e - a) / .19)): t = a + i * .19; p.add(note("vck", (38, 39, 38, 44)[i % 4], .15, -13 + i * .3, rel=.05), t, -.25); i % 2 == 0 and p.add(hit(("giant", "giant2")[i // 2 % 2], -13 + i * .4, .7), t, (-.3, .3)[i // 2 % 2])
    orch(p, f, e - f, 38, (80, 81, 86, 87), env=[(0, 4), (.15, 0), ((e - f) * .5, -1), (e - f, 4)]); p.add(hit("gong", -10, 1.4, .8), f, .1)
    for i in range(4): p.add(eq(note("vnt", 81 + i, .22, -17, fin=.003, rel=.08, env=[(0, 4), (.22, -6)]), PONT), f + .12 * (i + 1), .6 - .4 * i)
def hit24():
    """HIT: everybody once, on the little wheel, and dead"""
    t = one("wheel"); p = P("hit24", -9.5, .12, t + .17, .05, CABIN); orch(p, t, .2, 34, (81, 86, 87), env=[(0, 4), (.2, -2)]); p.n = [(eq(x, [(700, 0), (1000, -10), (3600, -10), (4600, 0)]), u, v) for x, u, v in p.n]      # a hole in the middle for the word it falls on
def tin26():
    """thin and warm: he can't come any more"""
    a = S["26"] + .05; e = S["27a"]; d = e - a; p = P("tin26", -21.5, .4, e + .4, .5); b = d / 2
    for t, c in ((a, (50, 57, 66)), (a + b, (43, 59, 67))):
        for i, m in enumerate(c): p.add(note("vcp" if m < 60 else "vas", m, b + .12, -21, skip=.15, fin=.2, rel=.25, env=[(0, -4), (b / 2, 1), (b, -2)]), t, (-.35, .3, 0)[i])
    lead(p, "clr", [(a + .2, 74, b * .8, "bow"), (a + b, 71, b * .5, "slur"), (a + b * 1.5, 69, b * .5, "slur")], -22, .15, REED)
def years27():
    """a whole life in four notes, slow, on the clarinet; the violins go with her up to the window; at the mitten a cold note from below"""
    a = S["27a"] + .05; m0 = S["27b"]; e = S["28"]; b = (e - a) / 5.4; p = P("years27", -20.5, .4, e + .15, .2); lead(p, "clr", four(a, b, W, hold=2.3), -19, .1, REED)
    for t, d, c in ((a, 2 * b, (50, 57, 66)), (a + 2 * b, 3.4 * b, (47, 54, 62))):
        for i, m in enumerate(c): p.add(note("vcp" if m < 60 else "vas", m, d + .1, -23, skip=.1, fin=.15, rel=.2, env=[(0, -3), (d / 2, 1), (d, -3)]), t, (-.35, .3, 0)[i])
    d = e - m0; q = P("mitten27", -21, .35, e - .02, .05); slide(q, "cbt", m0 + .3, d - .3, 33, 32, -18, 0, ((0, -12), (.8, 1), (1, 2)), fin0=.3); slide(q, "vct", m0 + .3, d - .3, 44, 45, -21, -.3, ((0, -12), (1, 1)), PONT, fin0=.3); q.add(eq(note("fdp", 80, d - .5, -26, skip=.8, fin=.5, env=[(0, -8), (d - .5, 0)]), PONT), m0 + .5, .4)
def fixed28():
    """he is so proud: the warm question, plucked and quick; then one string holds its breath until the watch goes"""
    a = S["28"] + .05; e = S["28b"]; b = (e - a) / 6.; p = P("fixed28", -19, .3, e + .1, .1)
    for i, m in enumerate((62, 66, 69, 66, 64, 69, 73, 69, 74, 69, 66, 69)): p.add(note("piz", m, .5, -20 + (i % 4 == 0) * 2, rel=.2), a + i * b / 2, .15); i % 4 == 0 and pluck(p, a + i * b / 2, (50, 45, 50)[i // 4], -19)
    pads(p, "vas", a, e - a, (57, 62), -26, fin=.2, env=[(0, -3), (1, 0), (e - a, -2)]); t = one("tick"); d = t - e; q = P("breath28", -22, .4, t - .015, .015); q.add(eq(note("fdp", 81, d + .02, -22, skip=.8, fin=.1, env=[(0, -6), (d, 3)]), PONT), e, .1); q.add(note("vat", 68, d + .02, -26, fin=.15, env=[(0, -8), (d, 2)]), e, -.3)
def old29():
    """warm, because she smiles for him, and one wrong note in it, from the moment the fingers come round the door"""
    a = S["29"] + .05; f = one("fingersDoor"); e = S["30"]; b = (f - a) / 3.; p = P("old29", -19.5, .38, e + .1, .15); lead(p, "vns", [(t, m + 12 if m < 67 else m, d, h) for t, m, d, h in four(a, b, W[:3] + (68,), 0, hold=(e - f) / b)], -20, -.1, SOFTV)
    for t, d, c in ((a, f - a, (50, 57, 66)), (f, (e - f) * .5, (50, 57, 62)), (f + (e - f) * .5, (e - f) * .5, (49, 56, 62))):
        for i, m in enumerate(c): p.add(note("vcp" if m < 60 else "vas", m, d + .1, -21, skip=.1, fin=.15, rel=.15, env=[(0, -2), (d / 2, 1), (d, -2)]), t, (-.35, .3, .1)[i])
    q = P("wrong29", -20, .35, e, .1); d = e - f
    for i in range(4): t = f + i * .3; q.add(eq(note("vat", 68 + (i % 2), d - i * .3, -23, fin=.06, env=[(0, 2), (.2, -4), (d, 2)]), PONT), t, .6 - .25 * i)
    slide(q, "vct", f + .2, d - .2, 44, 50, -20, -.3, ((0, -12), (1, 2)), PONT)
def dusk30():
    a = S["30"] + .02; k = one("kitchenOut"); e = S["31"]; p = P("dusk30", -19, .32, e, .06); clock(p, a, k, .39, (50, 57, 53, 57), -18); d = e - k
    pluck(p, k, 38, -13); slide(p, "vct", k, d, 45, 51, -19, -.3, ((0, -8), (1, 2)), PONT); slide(p, "cbt", k, d, 33, 37, -18, .05, ((0, -6), (1, 2))); lead(p, "clr", [(a + .35, 69, .5, "bow"), (a + .85, 68, max(.2, k - a - .85), "slur")], -21, .25, REED)
def face31():
    """the window goes down in steps: every step the orchestra opens further, down and up at once; then he asks, the question in the low brass on his words; then everything, up to the cut"""
    a = S["31"]; d0, d1 = C["down"][0], C["down"][-1]; b = C["black"] if not isinstance(C["black"], list) else C["black"][0]; n = max(4, len(C["down"])) if len(C["down"]) > 2 else 6; st = [d0 + i * (d1 - d0) / n for i in range(n)] if len(C["down"]) <= 2 else list(C["down"])[::max(1, round(len(C["down"]) / 6))]; p = P("face31", -10.5, .28, b, .012); q1 = at("L26") - .06
    p.add(note("vct", 50, d0 - a, -22, fin=.1, env=[(0, -4), (d0 - a, 2)]), a, -.3)
    for i, t in enumerate(st):
        d = (st + [q1])[i + 1] - t; v = [(0, 3), (min(.12, d * .4), 0), (d, 1)]; l = -21 + i * 1.6
        for ins, m, pan in (("cbs", 38 - i, 0), ("vcs", 45 - i, -.3), ("tub", 38 - i, .1), ("tbn", 50 - i, .4), ("hrn", 51 + i // 2, -.45)): p.add(note(ins, m, d, l + 3, skip=0, fin=.006, rel=.08, env=v), t, pan)
        p.add(eq(note("vnt", 74 + 2 * i, d, l, fin=.01, rel=.08, env=v), PONT), t, -.5); p.add(eq(note("vat", 63 + 2 * i, d, l + 1, fin=.01, rel=.08, env=v), PONT), t, .5); p.add(hit("giant" if i % 2 else "bdm", -17 + i * 1.5, .9), t, (-.2, .2)[i % 2])
    w = [wd("L26", i) for i in range(4)]; end = ve("L26") + .05; w.append(end)
    for i, m in enumerate(Q): d = w[i + 1] - w[i]; [p.add(note(ins, m + o, max(.12, d), l, fin=.01, rel=.09, env=[(0, 1), (d, -2)]), w[i], pan) for ins, o, l, pan in (("tbn", -12, -17, .3), ("tub", -24, -16, .1), ("vcs", -12, -18, -.3))]; p.add(note("vcz", m - 12, .4, -15, rel=.15), w[i], -.1)
    d = b - end; e2 = [(0, -8), (d * .5, -1), (d, 6)]; orch(p, end, d + .05, 32, (80, 81, 86, 87), lv=-1, env=e2, drums=False); k = 0; t = end
    slide(p, "vnt", end, d, 74, 84, -17, -.6, ((0, -8), (1, 4)), PONT); slide(p, "vnt", end, d, 75, 85, -17, .6, ((0, -8), (1, 4)), PONT); slide(p, "tbn", end, d, 44, 51, -14, .4, ((0, -8), (1, 4))); p.add(hit("timpr", -12, d), end, .2); p.add(hit("cymr", -13, d), end, .3)
    while t < b - .05: p.add(hit(("giant", "bdm")[k % 2], -16 + 8 * (t - end) / d, .6), t, (-.25, .25)[k % 2]); t += .27 - .008 * k; k += 1
ALL = (ask1, echo2, die3, pass4, wait5, arm6, run8, sleeve9, kitchen10, tell11, hope12, told13, stairs14, nothing18, there21, door22, hit24, tin26, years27, fixed28, old29, dusk30, face31)
def render():
    M = np.zeros((2, N + 4 * SR))
    for f in ALL: f()
    for p in Piece.all: a, z = p.render(); a0 = max(0, -a); a = max(0, a); z = z[:, a0:]; n = min(z.shape[1], M.shape[1] - a); M[:, a:a + n] += z[:, :n]; print(f"{p.name:10s} {a / SR:7.2f} - {(a + z.shape[1]) / SR:7.2f}  loudest 0.4 s {p.lufs:6.1f} LUFS  peak {20 * np.log10(abs(z).max()):5.1f} dB", flush=True)
    return M[:, :N]
def wav(path, y): os.makedirs(os.path.dirname(path) or ".", exist_ok=True); subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_f32le", "-bitexact", path], input=y.T.astype(np.float32).tobytes(), check=True)
def drones(M):
    """RULE no hum: 50-120 Hz must never stand longer than 1.5 s without moving (level within 2 dB, pitch within 25 cents, and not under 12 dB below the rest of the music)"""
    x = M.mean(0); w = 1 << 15; h = SR // 10; f = np.fft.rfftfreq(w, 1 / SR); lo = (f >= 50) & (f <= 120); win = np.hanning(w); run = 0; f0 = lp = 0.; worst = (0, 0.)
    for i in range(0, len(x) - w, h):
        P = abs(np.fft.rfft(x[i:i + w] * win)) ** 2; k = int(np.argmax(P * lo)); L = 10 * np.log10(P[k] + 1e-9); there = L > 10 * np.log10(P[f > 120].sum() + 1e-9) - 12 and L > 20; same = there and run and abs(1200 * np.log2(f[k] / f0)) < 60 and abs(L - lp) < 2.
        run = run + 1 if same else int(there); f0 = f0 if same else f[k]; lp = L
        if run > worst[0]: worst = (run, i / SR)
    return worst[0] * .1, worst[1]
if __name__ == "__main__":
    M = render(); out = sys.argv[1] if len(sys.argv) > 1 else ROOT + "/out/bv/mix/score.wav"; wav(out, M); s, t = drones(M); print(f"longest standing low tone (50-120 Hz): {s:.1f} s at {t:.1f} s", "ok" if s <= 1.5 else "FAIL: hum", "|", out)
