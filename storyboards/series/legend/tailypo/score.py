#!/usr/bin/env python3
"""Tailypo: the score, played note by note on real recordings, on the film's 1x clock (timing.json). Method from selkie/score.py.
  python3 storyboards/series/legend/tailypo/score.py [out.wav]     -> out/tp/mix/score.wav (48 kHz stereo, float)
Instruments: VSCO 2 Community Edition (CC0, https://github.com/sgossner/VSCO-2-CE): one solo violin (12 s bowed notes, plucks, tremolo), cello / viola / violin sections,
one double bass, old trombone, tuba, horn, bass drum, giant drum, timpani, gong, scraped cymbal. Fetched once into out/tp/lib (LIB). No synth, no sine, no hum. Seeded: same input = same samples.
THE TUNE is the word "Tai-ly-po", twice, falling:   E5. D5 C5 | A4. G4 E4      (long-short-long, A minor pentatonic, one bow per bar, the open strings A and E drone under it)
  It is Ada's fiddle, 17 cents flat. The two bars at 0 are ONE rendered buffer, and the same buffer lies on shot 26 (96.567 = the cut). Bar 3 starts at 3.4 and stops dead on the wrong elbow; at 99.97 it breaks off under "Ada...".
  Low strings turn it upside down for the deal; the trombones roar it when Pa is dragged; in the morning it is in A major and its last note is missing; under "There's my tailypo" only E and D are left."""
import json, os, subprocess, sys, time, urllib.parse, urllib.request, zlib
import numpy as np
SR = 48000; HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../.."); LIB = ROOT + "/out/tp/lib/"; URL = "https://raw.githubusercontent.com/sgossner/VSCO-2-CE/SFZ/"
T = json.load(open(HERE + "/timing.json")); C = T["cues"]; END = T["end"]; LN = T["lines"]; S = {s["shot"]: s["t0"] for s in T["shots"]}; E = {s["shot"]: s["t1"] for s in T["shots"]}; N = int(round(END * SR))
wd = lambda k, i: LN[k]["words"][i][1]; ve = lambda k: LN[k]["voEnd"]; at = lambda k: LN[k]["at"]
db = lambda x: 10 ** (x / 20); rng = lambda s: np.random.default_rng(zlib.crc32(s.encode())); FLAT = -.17            # the fiddle's own tuning, semitones
PC = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11); midi = lambda n: PC[n[0]] + (n[1] == "#") - (n[1] == "b") + 12 * (int(n[-1]) + 1)
# ---- the instruments: file pattern, the notes there are, semitones the names are off
I = {"fd": ("Strings/Solo Violin/Arco Vib/LLVln_ArcoVib_%s_f.wav", "G3 A3 C4 E4 G4 A4 C5 E5 G5 A5 C6 E6 A6", 0), "fdp": ("Strings/Solo Violin/Arco Vib/LLVln_ArcoVib_%s_p.wav", "G3 A3 C4 E4 G4 A4 C5 E5 G5 A5 C6 E6 A6", 0),
     "piz": ("Strings/Solo Violin/Pizz/LLVln_Pizz_%s_f_RR1.wav", "G3 A3 C4 E4 G4 A4 C5 E5 G5 A5", 0), "pizp": ("Strings/Solo Violin/Pizz/LLVln_Pizz_%s_p_RR1.wav", "G3 A3 C4 E4 G4 A4 C5 E5 G5 A5", 0), "fdt": ("Strings/Solo Violin/Trem/LLVln_trem_%s_v2_rr1.wav", "G2 A2 C3 E3 G3 A3 C4 E4 G4 A4 C5 E5", 12),
     "vns": ("Strings/Violin Section/susVib/VlnEns_susVib_%s_v2.wav", "G2 B2 D3 F#3 A3 C4 E4 G4 B4 D5", 12), "vnt": ("Strings/Violin Section/Trem/VlnEns_Trem_%s_v2.wav", "G2 B2 D3 A3 C4 E4 G4 B4 D5", 12), "vas": ("Strings/Viola Section/susvib/ViolaEns_susvib_%s_v2_1.wav", "C2 E2 G2 B2 D3 F3 A3 C4 E4", 12), "vat": ("Strings/Viola Section/trem/Violas_trem_%s_v2_rr1.wav", "C2 E2 G2 B2 D3 F3 A3 C4 E4", 12),
     "vcs": ("Strings/Cello Section/susvib/susvib_%s_v3_1.wav", "C1 E1 G1 B1 D2 F2 A2 C3 E3 G3", 12), "vcp": ("Strings/Cello Section/susvib/susvib_%s_v1_1.wav", "C1 E1 G1 B1 D2 F2 A2 C3 E3 G3", 12), "vct": ("Strings/Cello Section/trem/trem_%s_v2_1.wav", "C1 E1 G1 D2 F2 A2 C3 E3 G3", 12), "vck": ("Strings/Cello Section/spic/spic_%s_v2_RR1.wav", "C1 E1 G1 D2", 12),
     "cbs": ("Strings/Solo Contrabass/SusNV/BKCtbss_SusNV_%s_v3_rr1.wav", "E0 F#0 G0 A#0 C1 D1 E1 F#1 G#1 A1", 12), "cbt": ("Strings/Solo Contrabass/Trem/BKCtbss_Trem_%s_v2_rr1.wav", "E0 G0 C1 E1 G#1", 12), "cbz": ("Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_%s_v3_rr1.wav", "E0 G0 A#0 C1 E1", 12),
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
E5, D5, C5, A4, G4, E4, A3 = 76, 74, 72, 69, 67, 64, 57; BAR = 1.7; B = BAR / 3
def tune(t, b=B, k=2, major=False):
    o = [(t, E5, 1.5 * b, "bow"), (t + 1.5 * b, D5, .5 * b, "slur"), (t + 2 * b, C5 + major, b, "slur"), (t + 3 * b, A4, 1.5 * b, "bow"), (t + 4.5 * b, G4 - major, .5 * b, "slur"), (t + 5 * b, E4, b, "slur")]; return o[:3 * k]

# ================= THE MUSIC
def twobars():
    p = Piece("twobars", -17.5, wet=.2, stop=2 * BAR + .06, fade=.05); fiddle(p, tune(0.)); Q = [(100, -6), (230, -4), (450, 0), (1500, -3), (5000, -14)]
    for t, m, d, l in ((.02, A3, BAR - .02, -32), (BAR, A3, BAR, -31), (BAR, E4, .5 * BAR, -34)): p.add(eq(note("fdp", m + FLAT - .05, d, l - 2, skip=1.2, fin=.03 if t else .012, rel=.09), Q), t, -.1)
    return p
def bar3(name, t, stop, lufs):      # the third bar begins, and the bow stops
    p = Piece(name, lufs, stop=stop, fade=.035); fiddle(p, [(t, G4, stop - t + .1, "bow")], seed=name); p.add(eq(note("fdp", A3 + FLAT - .05, stop - t + .1, -31, skip=2, fin=.02), WOOD), t, -.1)
def harmonic4():
    a = C["stops"] + .05; p = Piece("harmonic4", -28, wet=.45, ir=HALL, stop=S["4a"] - .12, fade=.1); p.add(eq(note("fdp", 93 + FLAT, S["4a"] - a, -26, skip=.9, fin=.5, env=[(0, -6), (.6, 0), (1.3, -3)]), [(500, -20), (1300, 0), (2700, -2), (5000, -14)]), a, .15)
def low4():
    a = S["4a"] + .05; d = S["5a"] - a; p = Piece("low4", -19, wet=.35, ir=HALL, stop=C["axe"] + .1, fade=.15); e = [(0, -14), (.45 * d, -4), (d, 3)]; pads(p, "cbs", a, d, (33,), -22, fin=.6, env=e); pads(p, "vcp", a, d, (45, 46), -23, fin=.8, env=e); pads(p, "vct", a + .6 * d, .4 * d, (45, 51), -24, fin=.4, env=[(0, -12), (.4 * d, 0)], tone=PONT)
def orch(p, a, d, low, high, lv=0., env=None, drums=True, trem=True):
    """everybody: bass, cellos, tuba, trombones, horns, violas, violins, on one cluster"""
    e = env or [(0, 3), (.25, 0), (d, -2)]
    for k, m, l, pan in [("cbs", low, -14, 0), ("cbs", low + 1, -17, .1), ("vcs", low + 6, -15, -.3), ("vcs", low + 12, -15, .3), ("tub", low, -15, .15), ("tbn", low + 12, -13, .35), ("tbn", low + 18, -14, .45), ("tbz", low + 13, -15, .4), ("hrn", low + 19, -17, -.45), ("hrn", low + 20, -18, -.5)]: p.add(note(k, m, d, l + lv, fin=.003, rel=.12, env=e), a, pan)
    for i, m in enumerate(high): p.add(eq(note("vnt" if trem else "vns", m, d, -18 + lv, fin=.003, rel=.12, env=e), PONT), a, -.6 + 1.2 * i / max(1, len(high) - 1)); p.add(eq(note("vat", m - 12, d, -20 + lv, fin=.003, rel=.12, env=e), PONT), a, .5 - i / max(1, len(high) - 1))
    if drums: p.add(hit("bd", -4 + lv, 2.5), a); p.add(hit("giant", -5 + lv, 2.), a, -.15); p.add(hit("timp", -8 + lv, 2.), a, .2)
def caught5():
    a = C["caught"]; p = Piece("caught5", -11.5, wet=.26, ir=HALL, stop=S["6a"] - .03, fade=.05); orch(p, a, .55, 33, (81, 82, 87, 88), env=[(0, 3), (.12, 0), (.55, -12)]); p.add(hit("gong", -14, 3., .8), a, .1)
    s = a + .6; w = wd("L04", 6) - .02; d = w - s; e = [(0, -24), (.4 * d, -13), (d, 0)]                                # then it rises: a swell into the word
    for k, m, l, pan in (("cbt", 33, -15, 0), ("vct", 45, -16, -.3), ("vct", 46, -17, .3), ("vat", 57, -18, .4), ("vat", 58, -19, -.4), ("vnt", 70, -20, .5)): p.add(note(k, m, d, l, fin=.3, rel=.05, curve=lambda t, d=d: 1.5 * (t / d) ** 2, env=e), s, pan)
    p.add(hit("timpr", -9, d, fade=.05) * np.interp(np.arange(int(min(d, len(_h["timpr"]) / SR - .02) * SR)) / SR, [0, d], [.05, 1]), s, 0)
    orch(p, w, .8, 33, (81, 82, 88), lv=-3, env=[(0, 3), (.2, -1), (.8, -9)]); p.add(note("tbf", 45, .9, -14, fin=.003, rel=.1), w + .02, .4)
def hungry6():
    """plucked, thin: the tune with holes in it; it stops on the chop"""
    p = Piece("hungry6", -21, wet=.24, stop=C["blow"] - .07, fade=.03); t = S["6a"] + .05; b = .43; L = [(0, E5, 0), (1.5, D5, -4), (2, C5, -1), (3.5, A4, -2), (5, G4, -4), (5.5, E4, -1), (6.5, 68, -1), (7, 69, -3)]
    for q, m, l in L: p.add(note("piz", m + FLAT, 1.1, -18 + l, rel=.3), t + q * b, .08)
    for q in (0, 3.5, 6.5): p.add(note("cbz", 33 if q else 40, 1.1, -21, rel=.3), t + q * b, -.15)
    p = Piece("hungry6b", -22, wet=.26, stop=E["6d"] + .02, fade=.1); t = S["6d"] + .06                              # the bowl: the same plucks, warm, one of them wrong
    for q, m, l in ((0, A4, 0), (.38, C5, -2), (.76, E5, -1), (1.14, 75, -3), (1.6, 70, -1)): p.add(note("pizp", m + FLAT, 1.2, -18 + l, rel=.4), t + q, .08)
    p.add(note("cbz", 33, 1.6, -20, rel=.4), t, -.15); p.add(note("cbz", 34, 1., -20, rel=.4), t + 1.6, -.15)
def harmonic7():
    a = S["7"] + .02; e = C["hair"] + .02; p = Piece("harmonic7", -28, wet=.45, ir=HALL, stop=e, fade=.04); Q = [(500, -24), (1300, 0), (2700, -2), (5000, -14)]; p.add(eq(note("fdp", 93 + FLAT, e - a, -26, skip=1, fin=.9, env=[(0, -8), (1.5, 0), (e - a, 0)]), Q), a, .12); p.add(eq(note("fdp", 94 + FLAT, e - S["8"], -30, skip=2, fin=1.4), Q), S["8"], -.2)
    q = Piece("pluck8", -18, wet=.3, stop=S["9a"] + .1, fade=.2); q.add(note("cbz", 33, .8, -14, rel=.3), C["hair"]); q.add(note("piz", 57 + FLAT, .8, -17, rel=.3), C["hair"] + .012, .1); q.add(note("cbz", 34, .8, -18, rel=.3), C["hair"] + .02, -.1)
def deal9():
    """the tune turned upside down, low: A B C | E F A. A stab on each thing it points at; then the cellos wait, and give up when Pa shuts his mouth"""
    p = Piece("deal9", -17, wet=.3, ir=HALL, stop=S["10a"] + .55, fade=.35); s = S["9a"] + .05; b = .62; ns = [(s, 45, 1.5 * b), (s + 1.5 * b, 47, .5 * b), (s + 2 * b, 48, C["points"][0] - s - 2 * b), (C["points"][0], 52, .8), (C["points"][1], 53, .8), (C["points"][2], 57, S["10a"] - C["points"][2] + .3)]
    for i, (t, m, d) in enumerate(ns):
        p.add(note("vcs", m, d, -17, skip=0 if i in (0, 3, 4, 5) else .5, fin=.02 if i in (0, 3, 4, 5) else .07, rel=.09, env=[(0, 0), (.1, 1), (d, -2)]), t, -.2); p.add(note("cbs", m - 12, d, -19, skip=.1, fin=.03, rel=.09), t, .1)
        if i > 2: p.add(note("cbz", (33, 34, 40)[i - 3], .7, -14, rel=.2), t); p.add(hit("bdp", -15, 1.2), t); p.add(eq(note("vat", (63, 64, 70)[i - 3], .5, -24, fin=.004, rel=.2), PONT), t, .4)
    p = Piece("wait10", -20, wet=.3, ir=HALL, stop=S["10c"] + .55, fade=.35); a = S["10a"] + .25; d = S["10b"] - a; pads(p, "vcp", a, d + .1, (45, 51), -24, fin=.6); pads(p, "vct", a, d, (57, 58), -27, fin=1.6, env=[(0, -14), (d, 1)], tone=PONT); a = S["10b"]; pads(p, "vcp", a, 1.1, (45, 52), -23, fin=.06); p.add(note("vcs", 50, 1., -22, fin=.05, env=[(0, 0), (1, -5)]), a, .2); p.add(note("vcs", 45, .6, -22, fin=.05, rel=.3, env=[(0, 0), (.6, -8)]), S["10c"], .2)
def tar11():
    a = C["pour"]; d = 1.45; p = Piece("tar11", -18, wet=.3, ir=HALL, stop=a + d + .3, fade=.4); g = lambda t: -9 * np.clip(t / d, 0, 1) ** 1.3
    for k, m, l, pan in (("vct", 57, -17, -.3), ("vct", 58, -18, .3), ("vcs", 53, -18, 0), ("cbs", 43, -18, .1)): p.add(note(k, m, d, l, skip=.2, fin=.03, rel=.3, curve=g, env=[(0, 0), (d, -7)]), a, pan)
def warm12():
    """grey morning: the tune whole, warm, one bow-length slower; the last note is sour under 'the wool'"""
    p = Piece("warm12", -19, wet=.28, stop=S["13a"] - .06, fade=.3); s = S["12a"] + .06; b = .5; ns = tune(s, b); ns[0] = (*ns[0][:3], "soft"); fiddle(p, ns + [(s + 6 * b, G4, .5 * b, "bow"), (s + 6.5 * b, A4, 44 - s - 6.5 * b, "slur")], inst="fdp", seed="w")
    for t, d, ch in ((s, 1.5, (45, 52, 57)), (s + 1.5, 1.5, (41, 53, 57)), (s + 3, 1.3, (45, 52, 60))): pads(p, "vcp", t, d, ch, -29, fin=.15, wide=.3)
    p.add(note("vcp", 46, .7, -29, fin=.3), C["wool"] - .05, .2)
def dread13():
    p = Piece("dread13", -15.5, wet=.2, stop=47.32, fade=.05); a = S["13a"]; p.add(note("cbt", 28, 1.2, -20, fin=.3, env=[(0, -8), (1.2, 0)]), a); el = [C["elbows"] + .3 * i for i in range(4)]
    for i, t in enumerate(el):                                                                                         # one scraped step up per elbow
        d = .32 if i < 3 else 47.32 - t; m = (45, 46, 48, 49)[i]; p.add(press(eq(note("fd", m + 12, d, -18 + i, fin=.003, rel=.05, curve=lambda tt: -.6 * np.exp(-tt / .05)), PONT), 0, d, f"el{i}", rate=24 + 4 * i), t, .15); p.add(press(note("vcs", m, d, -17 + i, fin=.004, rel=.05), 0, d, f"vc{i}", rate=21), t, -.2); p.add(note("vck", m, .5, -14 + i), t, -.2)
    pads(p, "vnt", el[3], 47.32 - el[3], (81, 82), -25, fin=.25, env=[(0, -10), (1.2, 0)], tone=PONT)
    q = Piece("lick14", -20, wet=.3, ir=HALL, stop=S["14b"] - .03, fade=.05); a = 48.05; d = S["14b"] - a; pads(q, "cbs", a, d, (33, 34), -22, fin=.4, env=[(0, -8), (d, 0)]); pads(q, "vct", a + 1, d - 1, (51, 57), -25, fin=.8, env=[(0, -10), (d - 1, 1)], tone=PONT)
def plucks15():
    p = Piece("plucks15", -21, wet=.28, stop=S["16a"] - .1, fade=.1); c = C["who"] + .5
    for t, m, l in ((c, 52, -2), (C["collar"] + .1, E4, 0), (53.95, 62, -3), (54.35, 60, -1), (54.95, 57, 0), (56.07, 58, 1), (56.45, 57, -1), (56.75, 56, -2), (57.6, E4, -3), (58.05, 62, -4), (58.45, 60, -3), (59.0, 58, 0)): p.add(note("piz", m + FLAT, .9, -18 + l, rel=.3), t, .08)
    for t in (54.95, 56.07, 59.0): p.add(note("cbz", 33 if t < 55 else 34, .9, -19, rel=.3), t, -.15)
def sad16():
    """cello and fiddle: it rises while Ada begs and is cut off by the door"""
    q = Piece("door16", -23, wet=.3, ir=HALL, stop=S["17"] + .05, fade=.2); pads(q, "cbt", S["16a"] + .1, 3.1, (33,), -21, fin=1.2); pads(q, "vcp", 61.35, 1.1, (45, 48), -24, fin=.3)
    p = Piece("sad17", -16, wet=.3, stop=S["18b"] + 1.82, fade=.03); s = S["17"] + .03; b = .575; vc = [(0, 57, 1.5), (1.5, 55, .5), (2, 53, 2), (4, 52, 1.5), (5.5, 55, .5), (6, 57, 1), (7, 60, 1), (8, 59, 1.2), (9.2, 57, 1.8)]; hi = [(1, 72, 1), (2, 74, 1), (3, 76, 1), (4, 77, 1.5), (5.5, 76, .5), (6, 79, 1), (7, 81, 1.4), (8.4, 80, 1.0), (9.4, 76, 1.8)]
    for i, (t, m, d) in enumerate(vc): p.add(note("vcs", m, d * b, -19 + min(i, 6) * .6, skip=0 if i in (0, 3, 6) else .5, fin=.03 if i in (0, 3, 6) else .08, rel=.09), s + t * b, -.25); p.add(note("cbs", m - 24 if m > 55 else m - 12, d * b, -25, skip=.1, fin=.06, rel=.09), s + t * b, .1)
    fiddle(p, [(s + t * b, m, d * b, "bow" if i in (0, 3, 6, 8) else "slur") for i, (t, m, d) in enumerate(hi)], lev=-17, seed="sad"); pads(p, "vas", s + 4 * b, 5 * b, (64, 69), -27, fin=.6)
def climb19():
    """one low note that gets up as it gets up: from the double bass to the violins, 6 s"""
    a = C["rise"] - .1; e = S["21a"]; d = e - a; p = Piece("climb19", -15.5, wet=.3, ir=HALL, stop=e + .02, fade=.03); up = lambda t: 13 * (t / d) ** 1.4; v = [(0, -16), (.3 * d, -9), (.7 * d, -4), (d, 2)]
    for k, m0, l, pan, w in (("cbs", 28, -16, 0, 0), ("vct", 40, -18, -.3, .15), ("vcs", 40.5, -19, .3, .3), ("vat", 52, -21, .45, .45), ("vnt", 64, -23, -.45, .6)):
        n = I[k][1].split(); b0 = a + w * d; dd = e - b0; seg = [(q, min(q + 1.25, dd)) for q in np.arange(0, dd - .2, 1.1)]
        for q0, q1 in seg:                                              # each recorded pitch is only bent a little, then the next one takes over
            m = m0 + up(b0 - a + (q0 + q1) / 2); nm = near(k, m); L = q1 - q0; p.add(note(k, m, L, l, n=nm, skip=.2, fin=.14, rel=.14, curve=lambda t, m=m, q0=q0, b0=b0: m0 + up(np.minimum(b0 - a + q0 + t, d)) - m, env=[(0, np.interp(b0 - a + q0, *zip(*v))), (L, np.interp(b0 - a + q1, *zip(*v)))]), b0 + q0, pan)
    for i, t in enumerate(np.linspace(S["20b"], e - .16, 7)): p.add(hit("bdp", -16 + i, .9, .9), t)
def drag21():
    """the most horrific music of the film: running low strings, drums, the trombones roar the tune, everything screams upward; it dies on 'me'"""
    a = S["21a"]; e = C["me"]; d = e - a; p = Piece("drag21", -10.5, wet=.22, ir=HALL, stop=e, fade=.012); orch(p, a, .5, 33, (81, 82, 87), env=[(0, 3), (.1, 0), (.5, -10)]); st = d / 26
    for i in range(26): t = a + i * st; m = (33, 33, 34, 33, 39, 33, 34, 32)[i % 8]; p.add(note("vck", m + 12, .3, -13 + i * .12 + (i % 4 == 0) * 2, rel=.1), t, -.25); p.add(note("cbz", m if m > 27 else 28, .3, -15 + (i % 4 == 0) * 2, rel=.1), t, .1)
    for i in range(13): t = a + 2 * i * st; p.add(hit(("giant", "giantm", "giant2", "giantm")[i % 4], -5 - 3 * (i % 2) + i * .15, .9, 1.), t, (-.25, .25)[i % 2]); i % 4 == 0 and p.add(hit("bd", -5, 1.6), t)
    b = 4 * st; roar = [(0, 52, 1.5), (1.5, 50, .5), (2, 48, 1), (3, 45, 1.5), (4.5, 43, .5), (5, 40, 1.5)]
    for t, m, dd in roar:
        for k, o, l, pan in (("tbn", 0, -12, .3), ("tbz", 0, -14, .4), ("tbn", 1, -16, .45), ("hrn", 7, -17, -.4), ("tub", -12, -14, .1)): p.add(note(k, m + o if m + o > 30 else m, dd * b * .97, l, fin=.003, rel=.06), a + t * b, pan)
    g = lambda t: 11 * (t / d) ** 1.6; v = [(0, -8), (.5 * d, -3), (d, 3)]
    for k, m, l, pan in (("vnt", 76, -19, -.5), ("vnt", 77, -19, .5), ("vat", 64, -20, .3), ("vat", 65, -20, -.3)):
        for j in range(4): q0 = j * d / 4; L = d / 4 + .1 * (j < 3); mm = m + g(q0 + L / 2); p.add(eq(note(k, mm, L, l, skip=.2, fin=.09 if j else .005, rel=.09, curve=lambda t, q0=q0, m=m, mm=mm: m + g(np.minimum(q0 + t, d)) - mm, env=[(0, np.interp(q0, *zip(*v))), (L, np.interp(q0 + L, *zip(*v)))]), PONT), a + q0, pan)
    p.add(hit("cymr", -12, d, fade=.02), a, -.2)
def jump22():
    """its scream in the orchestra: every string as high as it goes, brass falling; a wall under Pa's shout; dead at the thumps"""
    a = C["jump"]; e = C["stump"] - .02; d = e - a; p = Piece("jump22", -8.5, wet=.24, ir=HALL, stop=e, fade=.03); v = [(0, 4), (.2, 1), (S["22b"] - a, 0), (S["22b"] - a + .1, -6), (d, -2)]; orch(p, a, d, 33, (82, 83, 88, 89), env=v)
    for m, pan in ((93, -.5), (94, .5), (96, 0)): p.add(press(eq(note("fd", m, d, -16, fin=.002, rel=.03, curve=lambda t: 1.2 * np.sin(2 * np.pi * 7 * t) * np.exp(-t / .5), env=v), PONT), .02, d, f"j{m}", rate=33), a, pan)
    for m, t, pan in ((52, .02, .4), (50, .08, .5)): p.add(note("tbf", m, 1.1, -12, fin=.002), a + t, pan)
    p.add(hit("gong", -9, 2.2, .9), a); p.add(hit("cym", -10, 1.4), a, .3); t = S["22b"]; p.add(hit("bd", -5, 1.5), t); p.add(hit("giant", -6, 1.4), t, -.2)
    for i in range(5): p.add(hit("giantm", -13 + i, .7), t + .28 + i * .26, (-.2, .2)[i % 2])
def smile23():
    a = C["smile"] - .02; e = S["24a"] + .05; d = e - a; p = Piece("smile23", -19, wet=.3, stop=e, fade=.05); y = note("fdp", 81, d, -18, skip=1., fin=.1, rel=.05, curve=lambda t: -3.5 + 7 * np.clip(t / d, 0, 1) ** 1.5, env=[(0, -10), (d, 2)]); p.add(press(eq(y, PONT), .05, d, "smile", rate=36, amt=.6), a, .1)
    p = Piece("sink24", -21, wet=.35, ir=HALL, stop=S["25a"] - .05, fade=.5); a = S["24a"]; d = 2.4
    for k, m, l, pan in (("cbs", 33, -18, 0), ("vcp", 45, -20, -.2), ("vct", 46, -25, .3)): p.add(note(k, m, d, l, skip=.2, fin=.08, rel=.4, curve=lambda t: -5 * np.clip(t / d, 0, 1), env=[(0, 0), (d, -14)]), a, pan)
def morning25():
    """the tune in A major, and at the sill the note that would bring it home is missing"""
    s = S["25a"] + .02; b = (C["sill"] - s) / 6; p = Piece("morning25", -17, wet=.26, stop=C["sill"] + .02, fade=.12); fiddle(p, tune(s, b, major=True), seed="m")
    for q, ch, m in ((0, (57, 61, 64), 45), (3, (57, 62, 66), 50), (5, (56, 59, 64), 40)): dd = (3 if q == 0 else 2 if q == 3 else 1) * b; pads(p, "vas", s + q * b, dd, ch, -27, fin=.06, wide=.35); p.add(note("vcs", m, dd, -25, skip=.1, fin=.04), s + q * b, -.2); p.add(note("cbz", m - 12 if m > 41 else m, 1., -19, rel=.3), s + q * b, .1); [p.add(note("pizp", x + 12 + FLAT, .6, -24, rel=.2), s + (q + k + .02) * b, .3) for k, x in enumerate(ch) if q + k < 6]
def watch25():
    """version 2: it comes up in the golden picture; the low notes of the last shot lie under the happy tune"""
    a = S["25a"] + .87; e = C["sill"] + .1; d = e - a; p = Piece("watch25", -19, wet=.3, stop=e - .15, fade=.15); p.add(note("cbs", 33, d, -16, skip=.1, fin=.25, env=[(0, -8), (.7, 0), (d, 1)]), a); p.add(note("vct", 46, d - .5, -24, skip=.2, fin=.5), a + .5, .25); p.add(note("vcp", 45, d, -24, skip=.2, fin=.3), a, -.2)
def under29():
    a = C["under"] + .05; e = C["end"]; d = e - a; p = Piece("under29", -20, wet=.3, stop=e - .45, fade=.45); p.add(note("cbs", 33, d, -19, skip=.1, fin=.5, env=[(0, -8), (1, 0), (d, 1)]), a); p.add(note("vcp", 46, d - 1.2, -26, skip=.2, fin=1.2), a + 1.2, .25)
    q = Piece("last29", -20.5, wet=.3, stop=e - .45, fade=.45); s = at("L28"); fiddle(q, [(s, E5, wd("L28", 2) + .2 - s, "bow"), (wd("L28", 2) + .2, D5, e - wd("L28", 2) - .2, "slur")], flat=-.42, seed="l", inst="fdp")            # its tune now, and sour
def render():
    M = np.zeros((2, N + 4 * SR)); w = twobars(); Piece.all.remove(w); a, y = w.render(); t3 = 2 * BAR; bar3("bar3", t3, C["stops"], -19); bar3("bar3-ada", S["26"] + t3, wd("L26", 0) + .22, -19)
    for f in (harmonic4, low4, caught5, hungry6, harmonic7, deal9, tar11, warm12, dread13, plucks15, sad16, climb19, drag21, jump22, smile23, morning25, watch25, under29): f()
    log = []
    for t in (0., S["26"]): i = int(round(t * SR)); M[:, i:i + y.shape[1]] += y; log.append(("twobars", t, w.lufs))
    for p in Piece.all: a, z = p.render(); n = min(z.shape[1], M.shape[1] - a); M[:, a:a + n] += z[:, :n]; log.append((p.name, a / SR, p.lufs)); print(f"{p.name:10s} {a / SR:7.2f} - {(a + z.shape[1]) / SR:7.2f}  loudest 0.4 s {p.lufs:6.1f} LUFS  peak {20 * np.log10(abs(z).max()):5.1f} dB", flush=True)
    return M[:, :N]
def wav(path, y): os.makedirs(os.path.dirname(path) or ".", exist_ok=True); subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_f32le", "-bitexact", path], input=y.T.astype(np.float32).tobytes(), check=True)
if __name__ == "__main__":
    M = render(); out = sys.argv[1] if len(sys.argv) > 1 else ROOT + "/out/tp/mix/score.wav"; wav(out, M); k = int(2 * BAR * SR); i = int(round(S["26"] * SR)); print("bars at 0 and at shot 26: largest difference", float(abs(M[:, :k] - M[:, i:i + k]).max()), "|", out)
