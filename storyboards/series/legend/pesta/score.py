#!/usr/bin/env python3
"""The rake or the broom (Pesta): the score, played note by note on real recordings, on the film's 1x clock (timing.json, a time in hits.json wins). Player from tailypo/score.py.
  python3 storyboards/series/legend/pesta/score.py [out.wav]     -> out/pe/mix/score.wav (48 kHz stereo, float); pesta-mix.py calls it by itself when it is older than its inputs
Instruments: VSCO 2 Community Edition (CC0, https://github.com/sgossner/VSCO-2-CE): solo violin, violin / viola / cello sections, one double bass, old trombone, tuba, horn, flute, bass drum, giant drum, timpani, gong, scraped cymbal. Fetched once into out/pe/lib. No synth, no choir, no pad, no hum. Seeded.
THE TUNE is ours: an old slow dance in three, on D with the raised fourth (G sharp) of the Hardanger fiddle, over the open fifth D-A:
   A. B A | G#A F# | E F#E D | E F# D        F# = the warm light, F natural = the valley's
  It loses its voices with the valley: 4 = one viola, notes missing; 17 = one violin alone, broken off by "Mama?"; 20-21 = the flute, warm; cut dead by the stroke in 22; 27 = ALL its voices, the first and only time; 29 = whole, very soft, its last note goes wrong on the knot; 32 = the brass play it under the laughing.
  THE ONE STRING of shot 1 (the double bass: a bow that stops dead with the twigs) is ONE rendered buffer; 33 plays the same samples, laid so that its stop falls on stop33."""
import json, os, subprocess, sys, time, urllib.parse, urllib.request, zlib
import numpy as np
SR = 48000; HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../.."); LIB = ROOT + "/out/pe/lib/"; URL = "https://raw.githubusercontent.com/sgossner/VSCO-2-CE/SFZ/"
T = json.load(open(HERE + "/timing.json")); C = T["cues"]; HITS_ = json.load(open(HERE + "/hits.json")) if os.path.exists(HERE + "/hits.json") else {}; C.update(HITS_); END = T["end"]; LN = T["lines"]; S = {s["shot"]: s["t0"] for s in T["shots"]}; E = {s["shot"]: s["t1"] for s in T["shots"]}; N = int(round(END * SR))
wd = lambda k, i: LN[k]["words"][i][1]; ve = lambda k: LN[k]["voEnd"]; at = lambda k: LN[k]["at"]
db = lambda x: 10 ** (x / 20); rng = lambda s: np.random.default_rng(zlib.crc32(s.encode())); FLAT = -.05            # the fiddle's own tuning, semitones
PC = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11); midi = lambda n: PC[n[0]] + (n[1] == "#") - (n[1] == "b") + 12 * (int(n[-1]) + 1)
# ---- the instruments: file pattern, the notes there are, semitones the names are off
I = {"fd": ("Strings/Solo Violin/Arco Vib/LLVln_ArcoVib_%s_f.wav", "G3 A3 C4 E4 G4 A4 C5 E5 G5 A5 C6 E6 A6", 0), "fdp": ("Strings/Solo Violin/Arco Vib/LLVln_ArcoVib_%s_p.wav", "G3 A3 C4 E4 G4 A4 C5 E5 G5 A5 C6 E6 A6", 0),
     "piz": ("Strings/Solo Violin/Pizz/LLVln_Pizz_%s_f_RR1.wav", "G3 A3 C4 E4 G4 A4 C5 E5 G5 A5", 0), "pizp": ("Strings/Solo Violin/Pizz/LLVln_Pizz_%s_p_RR1.wav", "G3 A3 C4 E4 G4 A4 C5 E5 G5 A5", 0), "fdt": ("Strings/Solo Violin/Trem/LLVln_trem_%s_v2_rr1.wav", "G2 A2 C3 E3 G3 A3 C4 E4 G4 A4 C5 E5", 12),
     "vns": ("Strings/Violin Section/susVib/VlnEns_susVib_%s_v2.wav", "G2 B2 D3 F#3 A3 C4 E4 G4 B4 D5", 12), "vnt": ("Strings/Violin Section/Trem/VlnEns_Trem_%s_v2.wav", "G2 B2 D3 A3 C4 E4 G4 B4 D5", 12), "vas": ("Strings/Viola Section/susvib/ViolaEns_susvib_%s_v2_1.wav", "C2 E2 G2 B2 D3 F3 A3 C4 E4", 12), "vat": ("Strings/Viola Section/trem/Violas_trem_%s_v2_rr1.wav", "C2 E2 G2 B2 D3 F3 A3 C4 E4", 12),
     "vcs": ("Strings/Cello Section/susvib/susvib_%s_v3_1.wav", "C1 E1 G1 B1 D2 F2 A2 C3 E3 G3", 12), "vcp": ("Strings/Cello Section/susvib/susvib_%s_v1_1.wav", "C1 E1 G1 B1 D2 F2 A2 C3 E3 G3", 12), "vct": ("Strings/Cello Section/trem/trem_%s_v2_1.wav", "C1 E1 G1 D2 F2 A2 C3 E3 G3", 12), "vck": ("Strings/Cello Section/spic/spic_%s_v2_RR1.wav", "C1 E1 G1 D2", 12),
     "cbs": ("Strings/Solo Contrabass/SusNV/BKCtbss_SusNV_%s_v3_rr1.wav", "E0 F#0 G0 A#0 C1 D1 E1 F#1 G#1 A1", 12), "cbt": ("Strings/Solo Contrabass/Trem/BKCtbss_Trem_%s_v2_rr1.wav", "E0 G0 C1 E1 G#1", 12), "cbz": ("Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_%s_v3_rr1.wav", "E0 G0 A#0 C1 E1", 12),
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
PLUCK = ("piz", "pizp", "cbz", "vck")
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
BIRCH = [(200, 0), (500, 1.5), (1200, 0), (2500, -4), (5000, -9), (9000, -16), (14000, -30)]            # the metal flute made older: a wooden one has a rounder top
A4, D4 = 69, 62; BIG = [(40, -8), (90, -3), (200, 0), (2000, 1), (6000, 0), (12000, -6)]
def tune(t, b, up=0, warm=True, bars=(1, 2, 3, 4)):
    """the four bars from t on, b = seconds a beat; bars picks some of them, one after the other"""
    th = 66 if warm else 65; B = {1: [(0, 69, 1.5, "bow"), (1.5, 71, .5, "slur"), (2, 69, 1, "slur")], 2: [(0, 68, .5, "bow"), (.5, 69, .5, "slur"), (1, th, 2, "slur")], 3: [(0, 64, 1, "bow"), (1, th, .5, "slur"), (1.5, 64, .5, "slur"), (2, 62, 1, "slur")], 4: [(0, 64, .5, "bow"), (.5, th, .5, "slur"), (1, 62, 2, "slur")]}
    return [(t + (3 * i + q) * b, m + up, d * b, h) for i, k in enumerate(bars) for q, m, d, h in B[k]]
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
S1 = 1.2                                           # the twigs stop
def onestring():
    """THE ONE STRING: a bow leans on the double bass, more and more, and is dead with the twigs; then one breath later the next low string, a half tone too high"""
    p = Piece("one string", -16, wet=.26, ir=HALL, stop=2.75, fade=.3)
    y = note("cbs", 38, S1, -18, fin=.02, rel=.02, curve=lambda t: -1. * np.clip(t / S1, 0, 1) ** 2, env=[(0, -4), (.3, -1), (S1, 4)]); y = press(y, .25, S1, "one", rate=23, amt=.8, bright=6); y[int((S1 - .012) * SR):] *= np.linspace(1, 0, len(y) - int((S1 - .012) * SR)); p.add(y, 0., 0)
    p.add(note("cbz", 33, 1.0, -15, rel=.3), S1 + .01, .05); p.add(note("cbs", 39, 1.25, -23, fin=.35, rel=.25, curve=lambda t: .5 * np.clip(t / 1.2, 0, 1), env=[(0, -8), (.7, 0), (1.25, -8)]), S1 + .35, .1); return p
def teeth2():
    a = S["2"]; k = C["tock"]; e = S["3"]; p = Piece("teeth2", -18.5, wet=.3, ir=HALL, stop=e - .02, fade=.05); slide(p, "vct", a + .05, k - a - .1, 50, 44, -21, -.3, ((0, -10), (1, 0)), PONT); p.add(note("vck", 38, .5, -15), k, -.1); p.add(note("cbz", 33, .9, -15, rel=.3), k)
    q = wd("L02", 4) - .05; p.add(eq(note("fdp", 80, e - q, -25, skip=.8, fin=.25, curve=lambda t: 5 * np.clip(t / (e - q), 0, 1), env=[(0, -8), (e - q, 0)]), [(400, -14), (1300, 0), (5000, -10)]), q, .3)       # some slip through: one thin string slides up between the teeth
def face3():
    """low brass: what IS that. The blow comes in the breath before the line, then the trombones stand and lean on 'Pesta'"""
    a = S["3"] + .02; e = S["4"]; d = e - a; p = Piece("face3", -12.5, wet=.3, ir=HALL, stop=e + .1, fade=.25); n = wd("L03", 5) - a; q = wd("L03", 7) - a; v = [(0, 2), (.35, -5), (n - .1, -4), (n + .1, 2), (q - .1, -4), (q + .08, 3), (d, -5)]
    for k, m, l, pan in (("tub", 34, -14, .1), ("tbn", 38, -13, .35), ("tbn", 44, -14, .45), ("tbz", 39, -17, .4), ("hrn", 50, -17, -.4), ("hrn", 51, -19, -.5), ("cbs", 34, -17, 0), ("vct", 50, -19, -.3)): p.add(note(k, m, d, l, fin=.01, rel=.2, env=v, curve=lambda t: -.5 * np.clip(t / d, 0, 1)), a, pan)
    p.add(hit("giantm", -8, 1.6, .9), a, -.1); p.add(hit("timp", -11, 1.6, .9), a, .2); p.add(hit("bdm", -9, 1.6), a + q); p.add(hit("cym", -20, 2., .8), a, .3)
def valley4():
    """the tune with most of its voices missing: one viola, and where the others sang there is a hole"""
    a = S["4"] + .08; b = (S["5"] - a) / 6; p = Piece("valley4", -17, wet=.45, ir=HALL, stop=S["5"] + .3, fade=.3); n = tune(a, b, -12, warm=False, bars=(1, 2)); lead(p, "vas", [x for i, x in enumerate(n) if i not in (1, 3)], -18, .15, [(150, -3), (900, 0), (2500, -4), (8000, -14)])
    p.add(note("cbz", 38, 1.2, -19, rel=.4), a, -.1); p.add(note("cbz", 33, 1.2, -20, rel=.4), a + 3 * b, -.1); p.add(eq(note("fdp", 93, 5.5 * b, -32, skip=1, fin=.6, rel=.3), [(500, -20), (1700, 0), (5000, -12)]), a, .5)
def fall5():
    """down with the smoke, faster and faster, through the hole"""
    a = S["5"] + .05; e = S["6"]; d = e - a; p = Piece("fall5", -15, wet=.3, ir=HALL, stop=e - .04, fade=.05); v = ((0, -14), (.5, -5), (1, 2))
    for k, m0, m1, l, pan in (("vnt", 81, 64, -21, -.5), ("vat", 69, 51, -20, .4), ("vct", 62, 39, -18, -.2), ("vct", 63, 40, -20, .3)): slide(p, k, a, d, m0, m1, l, pan, v, PONT if k != "vct" else None, pw=1.7)
    p.add(note("cbt", 40, d, -20, fin=.5, env=[(0, -12), (d, 2)], curve=lambda t: -4 * np.clip(t / d, 0, 1)), a)
def book6():
    p = Piece("book6", -18.5, wet=.26, stop=S["7"] + .2, fade=.2); a = S["6"]
    for t, m, l in ((a + .12, 50, 0), (a + .55, 53, -3), (C["lean"] + .02, 56, 1), (C["lean"] + .45, 53, -4), (C["lean"] + .85, 50, -3), (wd("L06", 7) - .02, 57, 0)): p.add(note("piz", m + 12, 1., -18 + l, rel=.3), t, .1); p.add(note("cbz", m - 24 if m > 52 else 38, 1., -20 + l, rel=.3), t, -.15)
    h = wd("L06", 7); p.add(eq(note("fdt", 74, S["7"] - h + .1, -24, fin=.3, env=[(0, -10), (.7, 0)]), PONT), h, .2); p.add(eq(note("fdt", 75, S["7"] - h - .1, -26, fin=.3, env=[(0, -12), (.5, 0)]), PONT), h + .2, -.2)      # take it
def page7():
    """a slow heart; one low pluck on each name; on 'the little one' a single high string"""
    p = Piece("page7", -17, wet=.28, ir=HALL, stop=C["hold"] + .0, fade=.04); t = S["7"] + .1
    while t < C["hold"] - .35: heart(p, t, -11); t += .93
    nm = [at("L07"), wd("L07", 1), wd("L07", 3)]
    for i, q in enumerate(nm): p.add(note("cbz", (38, 34, 33)[i], 1.4, -13, rel=.4), q - .02); d = (nm + [S["8"]])[i + 1] - q; p.add(note("vct", (50, 51, 53)[i], d, -22, fin=.25, env=[(0, -8), (d, 0)]), q, -.3); p.add(note("vct", (56, 57, 59)[i], d, -24, fin=.3, env=[(0, -8), (d, 0)]), q, .3)
    p.add(eq(note("fdp", 86, 1.1, -25, skip=.6, fin=.15, rel=.3), [(500, -14), (1300, 0), (5000, -10)]), nm[2], .3); a = S["8"]; d = C["hold"] - a; slide(p, "vnt", a, d, 74, 77, -24, .4, ((0, -12), (1, 1)), PONT); slide(p, "vat", a, d, 68, 67, -24, -.4, ((0, -12), (1, 1)), PONT); p.add(note("cbt", 38, d, -22, fin=.4, env=[(0, -8), (d, 2)]), a)      # then everything stops with the eye
def page8():
    a = C["page"]; e = S["9"]; p = Piece("page8", -23, wet=.4, ir=HALL, stop=e + .1, fade=.2); p.add(note("cbz", 33, 1., -16, rel=.3), a); p.add(note("vcp", 45, e - a, -24, skip=.2, fin=.2, env=[(0, 0), (e - a, -10)], curve=lambda t: -1. * t), a, -.2)
def theft9():
    """one bow, a half tone higher every time the broom gives a hand; dead on the twig"""
    a = S["9"] + .1; e = C["snap"]; p = Piece("theft9", -18, wet=.22, stop=e - .01, fade=.012); n = 5; st = (e - a) / n
    for i in range(n): d = st + (.02 if i < n - 1 else .05); y = note("fd", 62 + (0, 1, 3, 4, 6)[i], d, -20 + i * .9, fin=.004, rel=.05, skip=.2, curve=lambda t: -.4 * np.exp(-t / .05)); p.add(press(eq(y, PONT), .02, d, f"th{i}", rate=26 + 3 * i, amt=.7), a + i * st, .15); p.add(note("cbz", 33 + (0, 1, 0, 1, 2)[i], .5, -20 + i, rel=.15), a + i * st, -.1)
def bag11():
    """FULL ORCHESTRA: the face opens like a bag"""
    a = C["string"]; e = S["12"]; d = e - a; p = Piece("bag11", -8.5, wet=.26, ir=HALL, stop=e + .0, fade=.05); orch(p, a, d, 34, (80, 81, 86, 87), env=[(0, 4), (.15, 0), (.5, -2), (d, 3)]); p.add(hit("gong", -9, 2.6, .8), a, .1); p.add(hit("cym", -13, 2.), a, .3)
    slide(p, "tbn", a, d, 50, 40, -12, .4, ((0, 0), (1, 2)), pw=1.3, fin0=.004); slide(p, "hrn", a, d, 57, 46, -14, -.4, ((0, 0), (1, 2)), pw=1.3, fin0=.004); slide(p, "vct", a + .2, d - .2, 45, 57, -15, -.3, ((0, -8), (1, 2)), PONT)
    for i in range(5): p.add(hit("giant" if i % 2 == 0 else "giant2", -10 + i, .8), a + .5 + i * .24, (-.25, .25)[i % 2])
    q = Piece("tremble11", -26, wet=.3, ir=HALL, stop=a - .005, fade=.01); q.add(eq(note("fdt", 87, a - S["11"] - .02, -24, fin=.1, env=[(0, -10), (.3, 0)]), PONT), S["11"] + .02, .2)
def drag12():
    a = C["hook"]; e = S["13"]; d = e - a; p = Piece("drag12", -14.5, wet=.22, ir=HALL, stop=e + .05, fade=.2); st = d / 12
    for i in range(12): t = a + i * st; m = (38, 38, 39, 38, 44, 38, 39, 37)[i % 8]; p.add(note("vck", m, .3, -13 + (i % 3 == 0) * 2 - i * .3, rel=.1), t, -.25); p.add(note("cbz", m if m < 40 else m - 12, .3, -15 + (i % 3 == 0) * 2 - i * .3, rel=.1), t, .1); i % 3 == 0 and p.add(hit(("giant", "giantm")[i // 3 % 2], -7 - i * .4, .9), t, (-.25, .25)[i // 3 % 2])
    for m, l, pan in ((38, -14, .3), (44, -15, .45)): p.add(note("tbn", m, .8, l, fin=.004, rel=.2, env=[(0, 2), (.8, -8)]), a, pan)
    slide(p, "vnt", a, d, 75, 82, -22, .5, ((0, -3), (1, -6)), PONT); slide(p, "vat", a, d, 63, 69, -22, -.5, ((0, -3), (1, -6)), PONT)
def violin13():
    """one violin alone, at the bridge, hardly moving, while the teeth go by; it holds its breath with the eye (14 is empty) and comes back in 15 to stop on 'nobody'"""
    G = [(300, -12), (900, -2), (1600, 0), (3000, 3), (6000, 2), (10000, -8)]; a = S["13"] + .1; e = S["14"]; d = e - a; p = Piece("violin13", -18.5, wet=.34, ir=HALL, stop=e - .01, fade=.05); T1, T2 = at("L11") - a, wd("L11", 5) - a
    for q0, q1, m in ((0, T1, 81), (T1, T2, 82), (T2, d, 84)): y = note("fdp", m, q1 - q0 + .08, -20, skip=.8, fin=.1, rel=.08, curve=lambda t, L=q1 - q0: .35 * np.sin(t * 2.1) * np.clip(t, 0, 1) + .5 * np.clip((t - L + .3) / .3, 0, 1), env=[(0, -3), ((q1 - q0) / 2, 1), (q1 - q0, 0)]); p.add(press(eq(y, G), .15, q1 - q0, f"v{m}", rate=31, amt=.35, bright=5), a + q0, .12)
    a = S["15"] + .05; e = wd("L12", 3) - .02; d = e - a; p = Piece("violin15", -18, wet=.34, ir=HALL, stop=e, fade=.02); y = note("fd", 86, d + .1, -20, skip=.9, fin=.12, curve=lambda t: 1.6 * np.clip(t / d, 0, 1) ** 2, env=[(0, -4), (d, 3)]); p.add(press(eq(y, G), .1, d, "v15", rate=34, amt=.55, bright=6), a, .12); p.add(eq(note("fdp", 74, d + .1, -29, skip=.5, fin=.2), G), a, -.1)
def away16():
    """she goes: bass and tuba step after her on three legs, further and further off"""
    a = S["16"] + .05; p = Piece("away16", -19, wet=.45, ir=HALL, stop=at("L14") - .55, fade=.3)
    for i, (t, m) in enumerate(((0, 38), (.62, 33), (1.24, 39), (1.86, 38))): p.add(note("cbz", m, 1., -15 - 2 * i, rel=.3), a + t, .1 + .12 * i); p.add(note("tub", m, .42, -19 - 2.5 * i, fin=.01, rel=.15, env=[(0, 0), (.42, -8)]), a + t, .15 + .1 * i); p.add(note("vcp", m + 12, .5, -24 - 2 * i, skip=.1, fin=.03, rel=.2, env=[(0, 0), (.5, -8)]), a + t, -.2)
def dawn17():
    """one voice. It has sung one bar when she calls; nobody answers, and it goes on alone"""
    b = .36; a = ve("L13") + .12; e = at("L14") - .08; ns = tune(a, (e - a) / 3, warm=False, bars=(1,)); p = Piece("dawn17", -20.5, wet=.32, stop=e, fade=.12); fiddle(p, ns, inst="fdp", seed="d1"); a = ve("L14") + .3; ns = tune(a, .37, warm=False, bars=(2,)); p = Piece("dawn17b", -20, wet=.32, stop=at("L15") - .02, fade=.25); fiddle(p, ns, inst="fdp", seed="d2", last=.4)
def fire18():
    """the fire goes: one low note sinks away with it, and one high string breaks off with the last smoke"""
    a = C["out18"] - .75; e = S["19"]; d = e - a; p = Piece("fire18", -17.5, wet=.4, ir=HALL, stop=e + .1, fade=.3); v = ((0, -6), (.35, 1), (1, -14)); slide(p, "cbs", a, d, 40, 33, -17, 0, v, fin0=.2); slide(p, "vcp", a, d, 52, 45, -20, -.25, v, fin0=.3); slide(p, "vct", a, d, 58, 51, -23, .3, v, fin0=.3)
    q = C["thread"] + .38; p = Piece("thread18", -26, wet=.4, ir=HALL, stop=q, fade=.03); p.add(eq(note("fdp", 86, q - C["out18"] - .3, -26, skip=1, fin=.35, env=[(0, -6), (.8, 0)]), [(500, -20), (1300, 0), (5000, -12)]), C["out18"] + .3, .2)
def birch19():
    a = S["19"]; e = C["tock19"] - .06; p = Piece("birch19", -20, wet=.4, ir=HALL, stop=e, fade=.1)
    for i, (t, m) in enumerate(((.05, 62), (.6, 69), (1.15, 68), (1.7, 65))): p.add(note("pizp", m, .9, -19 - i % 2, rel=.3), a + t, -.1); p.add(note("cbz", 38 if i % 2 == 0 else 33, .9, -22, rel=.3), a + t, .1)
    p.add(eq(note("fdp", 88, e - a, -28, skip=1, fin=.6), [(500, -20), (1300, 0), (5000, -12)]), a, .4); p.add(eq(note("vnt", 81, e - a - .5, -30, fin=1., env=[(0, -10), (1.5, 0)]), PONT), a + .5, -.5)
def flute20():
    """the flute has it now, in the warm light, with plucked fifths; the whole tune, over two shots"""
    a = S["20"] + .12; b = (S["22"] - a - .15) / 12; p = Piece("flute20", -17, wet=.34, ir=HALL, stop=S["22"] + .3, fade=.3); n = tune(a, b); lead(p, "flt", n, -17, .1, BIRCH, fin=.03)
    for k, (m, c) in enumerate(((38, (57, 62)), (38, (57, 62)), (33, (57, 61)), (38, (57, 62)))):
        t = a + 3 * k * b; p.add(note("cbz", m, 1.2, -21, rel=.4), t, -.15); p.add(note("piz", c[0], .7, -25, rel=.3), t + b, .25); p.add(note("piz", c[1], .7, -26, rel=.3), t + 2 * b, .3)
        for m2 in c: p.add(note("vas", m2, 3 * b, -30, skip=.2, fin=.2, rel=.2), t, -.3)
def hope22():
    """she only wants out: it climbs, brighter with every step, holds its breath with the twigs, and is gone on the stroke"""
    a = S["22"] + .05; h = C["stop22"]; e = C["sweep22"]; p = Piece("hope22", -15.5, wet=.3, ir=HALL, stop=e, fade=.012); st = (h - a) / 8
    for i, m in enumerate((62, 66, 69, 71, 69, 71, 74, 76)): p.add(note("piz", m, .6, -20 + i * .5, rel=.2), a + i * st, -.2 + .06 * i)
    for k, (t, c) in enumerate(((0, (50, 57, 66)), (4 * st, (52, 59, 68)))): pads(p, "vas" if k else "vcp", a + t, 4 * st + .1, [m if k else m for m in (c if k else (50, 57, 62))], -26 + 2 * k, fin=.2, env=[(0, -4), (4 * st, 1)])
    lead(p, "flt", [(a + 2 * st, 74, 2 * st, "bow"), (a + 4 * st, 76, 2 * st, "slur"), (a + 6 * st, 78, h - a - 6 * st, "slur")], -21, .15, BIRCH); d = e - h
    for k, m, l, pan in (("vns", 80, -20, .4), ("vns", 74, -20, -.4), ("vas", 68, -21, .2), ("vas", 62, -21, -.2), ("vcs", 50, -20, -.1), ("flt", 80, -24, .1)): p.add(note(k, m, d + .1, l, skip=.1, fin=.12, env=[(0, -3), (d * .5, -5), (d, 4)]), h - .05, pan)             # G sharp over D: it wants to go home, and never does
def bury25():
    a = C["lift"] - .05; p = Piece("bury25", -18.5, wet=.3, ir=HALL, stop=S["26"] + .25, fade=.3); d = S["26"] - a
    for k, m0, m1, l, pan in (("vcs", 45, 50, -19, -.25), ("vas", 57, 62, -21, .25)): slide(p, k, a, d + .15, m0, m1, l, pan, ((0, -8), (1, 1)), pw=1.4)
def give26():
    """a warm chord, everything is good now, and one wrong note in it: the black twig that sticks out"""
    a = S["26"] + .02; e = S["27"]; d = e - a; p = Piece("give26", -16.5, wet=.34, ir=HALL, stop=e - .02, fade=.15); v = [(0, -5), (.8, 0), (d, 1)]
    for k, m, l, pan in (("cbs", 38, -21, 0), ("vcs", 50, -18, -.3), ("vcs", 57, -19, .3), ("vas", 66, -20, -.15), ("vas", 62, -20, .2), ("hrn", 57, -23, -.4)): p.add(note(k, m, d, l, skip=.15, fin=.35, rel=.1, env=v), a, pan)
    fiddle(p, [(a + .1, 69, .7, "soft"), (a + .8, 71, .4, "slur"), (a + 1.2, 69, .9, "slur")], inst="fdp", lev=-20, seed="g"); q = wd("L22", 7) - .02; d2 = e - q; y = note("fd", 63, d2 + .1, -16, skip=.4, fin=.25, env=[(0, -8), (.5, 0), (d2, 3)]); p.add(press(eq(y, PONT), .2, d2, "wrong", rate=25, amt=.5), q, .35); p.add(eq(note("vat", 68 - 12 + 7, d2, -22, fin=.3, env=[(0, -8), (d2, 2)]), PONT), q, -.4)
def all27():
    """THE TUNE WITH ALL ITS VOICES, for the first time: fiddle with its drone strings, flute above, violins and violas under, cellos the other way round, horns in open fifths, bass and soft drum. It rolls on into the full room and makes way for the mother"""
    a = S["27"] + .02; b = .355; e = a + 12 * b; p = Piece("all27", -11.5, wet=.32, ir=HALL, stop=e + .45, fade=.4); n = tune(a, b); n[-1] = (*n[-1][:2], 2.6 * b, "slur"); up = [(t, m + 12, d, h) for t, m, d, h in n]
    fiddle(p, up, lev=-15, seed="all", last=.4); fiddle(p, n, lev=-18, pan=-.12, seed="all2", last=.4); lead(p, "flt", up, -17, .3, BIRCH); lead(p, "vns", n, -17, -.45); lead(p, "vns", [(t, m + 12 if m < 66 else m, d, h) for t, m, d, h in up], -20, .5)
    for i in range(4):
        t = a + 3 * i * b; d = 3 * b * (1 if i < 3 else 1.3); L = -21 + (i == 0)
        for m in (69, 74): p.add(eq(note("fdp", m + FLAT, d, L - 5, skip=1.1, fin=.03, rel=.12), WOOD), t, .05)                                                     # the drone strings
        bass = (38, 38, 33, 38)[i]; p.add(note("cbs", bass, d, -18, skip=.1, fin=.03, rel=.12, env=[(0, 0), (d, -5)]), t); p.add(note("cbz", bass, 1., -15, rel=.3), t); p.add(hit("timp", -13, 1.4, .92), t, .15); i % 2 == 0 and p.add(hit("bdm", -13, 1.6), t)
        for k, m, l, pan in (("hrn", (57, 57, 57, 57)[i], -18, -.4), ("hrn", (50, 50, 52, 50)[i], -18, -.5), ("vas", (62, 62, 61, 62)[i], -19, .3), ("vas", (66, 69, 64, 66)[i], -20, .1), ("tbn", (50, 50, 45, 50)[i], -22, .35)): p.add(note(k, m, d, l, skip=.1, fin=.04, rel=.12, env=[(0, 0), (d, -3)]), t, pan)
        for q, m in enumerate(((50, 54, 57), (62, 57, 54), (57, 52, 49), (50, 57, 62))[i]): p.add(note("vcs", m, b, -18, skip=.1, fin=.03, rel=.1), t + q * b, -.25)
def knot29():
    """the whole tune, very soft, as you sing somebody to sleep; its last note slides wrong with the first knot"""
    a = S["29"] + .05; k = C["knot"]; b = (k - a) / 10; p = Piece("knot29", -21, wet=.36, stop=S["30"] - .01, fade=.12); n = tune(a, b); n = n[:-1]; fiddle(p, [(t, m, d, "soft" if h == "bow" else h) for t, m, d, h in n], inst="fdp", lev=-19, seed="kn")
    e = S["30"] - k; p.add(eq(note("fdp", 62, e + .05, -19, skip=.8, fin=.07, curve=lambda t: 1.05 * np.clip((t - .08) / .3, 0, 1), env=[(0, 0), (e, 2)]), WOOD), k, .06); p.add(note("vcp", 50, e + .05, -24, skip=.2, fin=.15), k, -.2); p.add(eq(note("vat", 63, e, -25, fin=.15, env=[(0, -6), (e, 3)]), PONT), k, .4)
    for i, c in enumerate(((50, 57), (50, 57), (49, 57))): pads(p, "vcp", a + 3 * i * b, 3 * b if i < 2 else 4 * b, c, -28, fin=.15, wide=.25)
def hands31():
    """under the friendly voice the low strings get up, turn with the broom and are dead with it"""
    a = S["31"] + .5; e = C["stop31"]; d = e - a; p = Piece("hands31", -16, wet=.26, ir=HALL, stop=e, fade=.012); v = ((0, -14), (.6, -5), (1, 3))
    slide(p, "cbt", a, d, 33, 38, -17, 0, v); slide(p, "vct", a, d, 45, 51, -18, -.3, v, PONT); slide(p, "vat", a + .4, d - .4, 57, 63, -20, .35, v, PONT); y = note("cbs", 38, .75, -17, fin=.05, env=[(0, -6), (.75, 4)]); p.add(press(y, .1, .75, "h31", rate=23, amt=.8, bright=6), e - .75)
def scream32():
    """the horror under the laughing: the brass play her tune, too low, too slow, a half tone apart; the drum goes with the clapping children; every scream is a stab; dead when the arms are empty"""
    a = S["32"] + .02; e = S["33"] - .03; d = e - a; p = Piece("scream32", -11, wet=.26, ir=HALL, stop=e, fade=.02); b = d / 6.3
    for t, m, dd, h in tune(a, b, -24, warm=False, bars=(1, 2)):
        for k, o, l, pan in (("tbn", 0, -14, .3), ("tbn", 1, -18, .45), ("hrn", 7, -18, -.4), ("tub", -12, -15, .1), ("vcs", 12, -18, -.25)): p.add(note(k, m + o if m + o > 31 else m, dd * .98, l, fin=.01, rel=.08, env=[(0, 1), (dd, -1)]), t, pan)
    for i, q in enumerate((C["scream1"], C["scream2"], C["scream3"])):
        for m, pan in ((86, -.5), (87, .5), (81, 0)): p.add(eq(note("vnt", m + (i == 2), .6, -18, fin=.004, rel=.2, env=[(0, 4), (.6, -10)]), PONT), q, pan)
        p.add(hit("giant", -8, .9), q, -.2); p.add(hit("bdm", -8, 1.2), q)
    v = ((0, -8), (.5, -4), (1, 3)); slide(p, "vnt", a, d, 69, 81, -22, -.5, v, PONT, pw=1.5); slide(p, "vnt", a, d, 70, 82, -22, .5, v, PONT, pw=1.5); slide(p, "vat", a, d, 63, 75, -21, .3, v, PONT, pw=1.5); slide(p, "cbt", a, d, 38, 34, -18, 0, v); st = b / 2
    for i in range(int(d / st)): p.add(hit("giantm", -15 + i * .25 + (i % 2 == 0) * 2, .7), a + i * st, (-.25, .25)[i % 2]); i % 2 == 0 and p.add(note("vck", 38 if i % 4 else 39, .3, -15 + i * .2, rel=.1), a + i * st, -.2)
def last33():
    """after the same string has stopped the same way: the old one nods, two low notes; then a bow starts, leans harder and harder, and black cuts it"""
    n = C["nod33"]; e = C["black"]; p = Piece("nod33", -17.5, wet=.4, ir=HALL, stop=e, fade=.012); p.add(note("tub", 38, .7, -17, fin=.03, rel=.3, env=[(0, 0), (.7, -9)]), n, .2); p.add(note("tbn", 44, .8, -19, fin=.03, rel=.3, env=[(0, 0), (.8, -9)]), n + .03, .3); p.add(hit("bdp", -11, 1.2), n)
    a = C["leave33"] + .2; d = e - a; y = note("cbs", 38, d + .05, -16, fin=.3, curve=lambda t: 1. * np.clip(t / d, 0, 1) ** 2, env=[(0, -12), (d * .6, -2), (d, 5)]); q = Piece("last33", -13.5, wet=.22, ir=HALL, stop=e, fade=.012); q.add(press(y, .4, d, "last", rate=25, amt=.85, bright=7), a); q.add(press(eq(note("fd", 62, d, -20, skip=.3, fin=.5, env=[(0, -14), (d, 4)], curve=lambda t: 1. * np.clip(t / d, 0, 1) ** 2), PONT), .5, d, "l2", rate=31, amt=.7), a, .2); q.add(eq(note("vat", 68, d - .3, -21, fin=.6, env=[(0, -14), (d - .3, 4)]), PONT), a + .3, -.4)
def render():
    M = np.zeros((2, N + 4 * SR)); w = onestring(); Piece.all.remove(w); a, y = w.render(); i33 = int(round((C["stop33"] - C["stop1"]) * SR)); log = []
    for f in (teeth2, face3, valley4, fall5, book6, page7, page8, theft9, bag11, drag12, violin13, away16, dawn17, fire18, birch19, flute20, hope22, bury25, give26, all27, knot29, hands31, scream32, last33): f()
    for t in (int(round((C["stop1"] - S1) * SR)), i33): c = max(0, -t); M[:, t + c:t + y.shape[1]] += y[:, c:]; print(f"one string  {t / SR:7.2f}")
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
    M = render(); out = sys.argv[1] if len(sys.argv) > 1 else ROOT + "/out/pe/mix/score.wav"; wav(out, M); s, t = drones(M); print(f"longest standing low tone (50-120 Hz): {s:.1f} s at {t:.1f} s", "ok" if s <= 1.5 else "FAIL: hum", "|", out)
