# The Two Mouths: the dinner tune in many states + the real sounds. Writes the stems the mix reads.
#   python3 -I score.py REPO TIMING_JSON OUTDIR
#   -> OUTDIR/music.wav (koto, shamisen, flute, strings, taiko, knife), OUTDIR/sfx.wav, OUTDIR/tracks/{knife,taiko,chew,sell}.wav
# All 44.1 kHz mono float32. Everything is a real library take or a note cut from one (koto-source.wav, jg-twang = the shamisen,
# st-dawn-release = the nai flute, hs-low-strings = the cello, jg-taiko, jg-hyoshigi = knife on wood). No synth, no hum.
# The tune (TUNE) = 32 eighths, midi, None = rest. merry: yo scale (D E G A B); dark: E and B a half tone lower.
# Grid: merry beat 0.5 s (eighth 0.25) from 0.0; march step 0.6 s from 59.5. Each music state is one function: start, end, eighth,
# scale, octave, instruments. A state that ends on a cut gets `until` (ring truncated, 20 ms fade); the rest rings out.
import sys, os, json, struct, subprocess
import numpy as np

REPO, TIMING, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
SR = 44100
TJ = json.load(open(TIMING)); C = TJ["cues"]; END = TJ["end"]
HERE = os.path.dirname(os.path.abspath(__file__))
N = int((END + 3) * SR)
os.makedirs(OUT + "/tracks", exist_ok=True)

# ---------------------------------------------------------------- library
def _man(p): return json.load(open(os.path.join(REPO, p)))["sounds"]
SFXM, MUSM = _man("assets/sfx/ai/manifest.json"), _man("assets/music/ai/manifest.json")
def libpath(i, k=0):
    for man, base in ((SFXM, "assets/sfx/ai/"), (MUSM, "assets/music/ai/")):
        for s in man:
            if s["id"] == i: return os.path.join(REPO, base, s["files"][k % len(s["files"])])
    raise SystemExit("MISSING sound " + i)
def ld(p):
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(b, np.float32).astype(np.float64)
def lib(i, k=0): return ld(libpath(i, k))
def trim_on(a, pre=60, th=.08):
    on = int(np.argmax(np.abs(a) > th * np.abs(a).max())); return a[max(0, on - pre):]
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def rs(a, r):  # pitch / speed ratio r (>1 higher, shorter)
    n = max(2, int(len(a) / r)); return np.interp(np.arange(n) * r, np.arange(len(a)), a)
def fit(a, d): return rs(a, len(a) / max(2, d * SR))  # squeeze or stretch a take to exactly d seconds
def pitch(s, lo=50, hi=1200):
    s = s - s.mean(); f = np.fft.rfft(s, 1 << 18); c = np.fft.irfft(np.abs(f) ** 2); a, b = SR // hi, SR // lo
    return SR / (a + int(np.argmax(c[a:b])))
def _filt(x, H):
    n = len(x); X = np.fft.rfft(x, n); fr = np.fft.rfftfreq(n, 1 / SR); return np.fft.irfft(X * H(fr), n)
def lp(x, fc, o=2): return _filt(x, lambda f: 1 / np.sqrt(1 + (f / fc) ** (2 * o)))
def hp(x, fc, o=2): return _filt(x, lambda f: 1 / np.sqrt(1 + (fc / np.maximum(f, 1e-3)) ** (2 * o)))
def bump(x, fc, db, w=.5):  # soft peaking boost
    return _filt(x, lambda f: 1 + (10 ** (db / 20) - 1) * np.exp(-(np.log2(np.maximum(f, 1) / fc) / w) ** 2))
def env(n, att, rel, curve=1.0):
    e = np.ones(n); a, r = min(n, int(att * SR)), min(n, int(rel * SR))
    if a: e[:a] = np.linspace(0, 1, a) ** curve
    if r: e[n - r:] *= np.linspace(1, 0, r) ** curve
    return e

# ---------------------------------------------------------------- buffers
class Buf:
    def __init__(s): s.l = np.zeros(N); s.r = np.zeros(N)
    x = property(lambda s: s.l, lambda s, v: (setattr(s, "l", v), setattr(s, "r", v.copy())) and None)
    def put(s, a, t, g=1.0, until=None, fade=.02, pan=0.0):
        i = int(round(t * SR))
        if i < 0: a = a[-i:]; i = 0
        if until is not None:
            n = int(until * SR) - i
            if n <= 0: return
            if n < len(a):
                a = a[:n].copy(); f = min(len(a), int(fade * SR)); a[len(a) - f:] *= np.linspace(1, 0, f)
        a = a[:max(0, N - i)]; th = (pan + 1) * np.pi / 4; s.l[i:i + len(a)] += a * g * np.cos(th) * 1.41421356; s.r[i:i + len(a)] += a * g * np.sin(th) * 1.41421356
LOG = []   # (time, what) for the report
B = {k: Buf() for k in ("melody", "strings", "taiko", "knife", "far", "sfx", "chew", "sell", "swell", "deep")}

# ---------------------------------------------------------------- instruments (real notes)
# koto: single notes cut from koto-source.wav (as tune.py)
_kp = [p for p in (os.path.join(HERE, "koto-source.wav"), "/mnt/project-files/videos/folklore-legend/two-mouths/sound/koto-source.wav") if os.path.exists(p)][0]
_ka = ld(_kp)
def _cut(t, d):
    a = _ka[int((t - .02) * SR):int((t + d) * SR)].copy(); e = np.abs(a); on = int(np.argmax(e > .5 * e[:int(.2 * SR)].max())); a = a[max(0, on - 130):]; a[:44] *= np.linspace(0, 1, 44); return a / np.abs(a).max()
KT = [_cut(11.09, 3.0), _cut(3.73, 2.2), _cut(9.22, .9), _cut(10.17, .88)]; KF = [351.0, 352.0, 468.0, 524.0]
def koto(buf, m, t, g=.5, ring=.9, until=None):
    k = min(range(1 if m < 58 else 4), key=lambda i: abs(np.log2(hz(m) / KF[i]))); a = rs(KT[k], hz(m) / KF[k]); n = min(len(a), int(ring * SR))
    buf.put(a[:n] * np.linspace(1, 0, n) ** .6, t, g, until)
# shamisen: a hard plucked string (jg-twang), brighter and shorter than the koto
_tw = [trim_on(lib("tm-shamisen", k)) for k in (0, 1)]; _twf = [pitch(a[int(.05 * SR):int(.5 * SR)], 80, 700) for a in _tw]   # generated single plucks (autocorrelation: clean ~281 / 279 Hz)
def shamisen(buf, m, t, g=.4, ring=.45, until=None):
    k = int(round(t * 4)) % 2; a = rs(_tw[k][:int(1.2 * SR)], hz(m) / _twf[k]); n = min(len(a), int(ring * SR)); a = hp(a[:n], 180) * np.linspace(1, 0, n) ** 1.4
    a = a / (np.abs(a).max() + 1e-9); buf.put(a, t, g, until)
# nai flute: sustained notes cut from st-dawn-release (real, pitch measured)
_fl = lib("st-dawn-release", 0)
def _seg(a, t0, t1, lo, hi): s = a[int(t0 * SR):int(t1 * SR)].copy(); return s, pitch(s, lo, hi)
FL = [_seg(_fl, 3.0, 4.4, 300, 800), _seg(_fl, 7.5, 8.5, 300, 800)]
# cello: sustained notes from hs-low-strings (74 Hz ~ D2, 78 Hz ~ Eb2), a climb from cl-cello
_ce = lib("hs-low-strings", 0)
CE = {"D": _seg(_ce, 6.0, 8.4, 50, 120), "Eb": _seg(_ce, 3.5, 5.3, 50, 120)}
_cc = lib("cl-cello", 0)
def sustain(a, n, xf=.25):
    x = int(xf * SR); out = np.zeros(n + len(a)); step = len(a) - x; i = 0
    w = np.ones(len(a)); w[:x] = np.linspace(0, 1, x); w[-x:] = np.linspace(1, 0, x)
    while i < n: out[i:i + len(a)] += a * w; i += step
    out[:x] = a[:x] if len(a) > x else out[:x]; return out[:n]
def held(buf, src, m, t, d, g=.3, att=.3, rel=.4, trem=0, depth=.5, until=None, srcset=None, oct=0):
    seg, f0 = (srcset or CE)[src] if not isinstance(src, tuple) else src
    a = rs(seg, hz(m) / f0); n = int((d + rel) * SR); a = sustain(a, n) * env(n, att, rel)
    if trem: tt = np.arange(n) / SR; a = a * (1 - depth * (.5 + .5 * np.sin(2 * np.pi * trem * tt)))
    a = a / (np.abs(seg).max() + 1e-9); buf.put(a, t, g, until)
def flute(buf, m, t, d, g=.3, until=None, att=.04, rel=.12):
    seg, f0 = FL[0] if m >= 66 else FL[1]; a = rs(seg, hz(m) / f0); n = int((d + rel) * SR); a = sustain(a, n, .15) * env(n, att, rel)
    buf.put(a / (np.abs(seg).max() + 1e-9), t, g, until)
def bow(buf, m, t, d, g=.3, **k): held(buf, "D", m, t, d, g, **k)
# taiko and knife on wood
TK = [trim_on(lib("jg-taiko", k)) for k in (0, 1)]; KN = [trim_on(lib("jg-hyoshigi", k)) for k in (0, 1)]
for _l in (TK, KN):
    for i, a in enumerate(_l): _l[i] = a / np.abs(a).max()
def taiko(t, g=.7, low=None, rate=1.0, until=None, buf="taiko"):
    a = rs(TK[int(round(t * 10)) % 2], rate)
    if low: a = lp(a, low, 2)
    B[buf].put(a, t, g, until)
def knife(t, g=.3, rate=.62):
    n = int(.12 * SR); a = rs(KN[int(round(t * 7)) % 2], rate)[:n]; B["knife"].put(a * np.linspace(1, 0, len(a)), t, g)

# ---------------------------------------------------------------- the tune
TUNE = [69, 71, 74, 71, 69, 67, 64, None, 67, 69, 71, 69, 67, 64, 62, None, 69, 71, 74, 76, 74, 71, 69, None, 67, 64, 67, 69, 64, 64, 62, None]
ID = lambda m: m
dark = lambda m: m - 1 if m is not None and m % 12 in (4, 11) else m
def play(t0, t1, e, f=ID, oct=0, i0=0, g=.5, koto_=True, shami=0, flute_=0, bass=True, ring=.9, until=None, every=1, bg=1.0, keep=None):
    """one run of the tune from i0 on the grid t0 + i*e, notes starting before t1. shami: 0 none, 1 answers (2nd half of each group of 4),
    2 every note an octave lower. flute_: 0 none, 1 second line only, 2 all notes."""
    i = i0; n = 0
    while True:
        t = t0 + n * e
        if t >= t1 - 1e-6: break
        m = TUNE[i % 32]; j = i % 32
        if m is not None and n % every == 0:
            mm = f(m) + oct; w = 1 if j % 4 == 0 else .8
            if koto_ and (keep is None or keep(n)): koto(B["melody"], mm, t, g * w, ring, until)
            if shami == 2 or (shami == 1 and j % 4 >= 2): shamisen(B["melody"], mm - 12, t, g * .75 * w, .45, until)
            if flute_ == 2 or (flute_ == 1 and j >= 16): flute(B["melody"], mm + (12 if mm < 66 else 0), t, e * 1.6, g * .55, until)
        if bass and j % 8 == 0: koto(B["melody"], 50 + oct, t, g * .8 * bg, 1.6, until)
        if bass and j % 8 == 4: koto(B["melody"], 57 + oct, t, g * .6 * bg, 1.2, until)
        i += 1; n += 1
    return i

# ---------------------------------------------------------------- the states (start, end, eighth, scale, octave, instruments)
def merry_open():      # 0.0-3.3: koto + shamisen (+ flute on the second line), chewing is the drum (sfx); stops at the plip
    play(0.0, 3.3, .25, ID, 0, 0, .5, True, 1, 1, True, .9, until=3.3)
def one_low_string():  # 3.3-5.5: one bowed low string, alone
    bow(B["strings"], 38, 3.3, 2.2, .26, att=.5, rel=.3, until=5.5)
def wrong():           # 5.5-10.0: dark notes, koto alone, slower, louder, low strings creep in; 9.3 a held tremolo note
    play(5.5, 9.3, .3333, dark, 0, 0, .66, True, 0, 0, True, 1.1, until=9.3)
    held(B["strings"], "Eb", 39, 6.0, 3.4, .35, att=2.6, rel=.2, until=9.4)          # the creep (Eb: the wrong note itself)
    held(B["strings"], "D", 38, 7.2, 2.2, .26, att=1.8, rel=.2, until=9.4)
    held(B["strings"], "Eb", 51, 9.3, .7, .5, att=.25, rel=.1, trem=9.0, depth=.55, until=10.0)   # held tremolo note, to the fish
    held(B["strings"], "Eb", 39, 9.3, .7, .38, att=.25, rel=.1, trem=9.0, depth=.55, until=10.0)
def fish_back():       # 10.0-13.0: air, then merry again at 11.5 (the fish is pulled down)
    play(11.5, 13.0, .25, ID, 0, 0, .52, True, 1, 0, True, .9)
DEEP = [(13.0, 15.5), (15.5, 17.0), (17.0, 19.2), (19.2, 22.7), (22.7, 27.0), (27.0, 28.4), (28.4, 31.4), (31.4, 33.6), (33.6, 35.2)]
def deep_string():     # 13.0-35.2 the deep string under everything, a little louder each shot; cut at 35.2
    d = 35.2 - 13.0; n = int(d * SR); seg, f0 = CE["D"]; a = sustain(rs(seg, hz(38) / f0), n) / np.abs(seg).max()
    e = np.zeros(n)
    for k, (a0, a1) in enumerate(DEEP): e[int((a0 - 13.0) * SR):int((a1 - 13.0) * SR)] = .16 * 1.2 ** k
    e = lp(e, 4, 2); a *= e * env(n, .6, .02); B["strings"].put(a, 13.0, 1.0, 35.2)
def thin():            # 13.0-19.2 merry gone thin: koto on every second eighth; 17-19.2 a few plucks only
    play(13.0, 17.0, .25, ID, 0, 6, .36, True, 0, 0, False, .8, every=2)
    for t, m in ((17.6, 69), (18.25, 71), (18.9, 74)): koto(B["melody"], m, t, .3, 1.2)
def merriest():        # 19.5-31.4 the merriest: everything, the knife is the drum from 21.5; 31.4 one koto; 33.6 one held note; cut 35.2
    play(19.5, 31.4, .25, ID, 0, 0, .56, True, 2, 1, True, 1.0)
    play(31.5, 33.6, .25, ID, 0, int(round((31.5 - 19.5) / .25)) % 32, .44, True, 0, 0, False, 1.2, keep=lambda n: n in (0, 1, 3, 6, 10, 15))   # the koto loses notes one by one (gaps grow)
    koto(B["melody"], 62, 33.6, .5, 2.0, 35.2); koto(B["melody"], 50, 33.6, .35, 2.0, 35.2)
def knife_merry():
    for k in range(int(round((C["knife"][1] - C["knife"][0]) / .5)) + 1): knife(C["knife"][0] + k * .5, .30)
def knife_slow():      # 40.5-42.6 she begins again, very slowly (0.9 s)
    t = 40.5
    while t < 42.55: knife(t, .34); t += .9
def racing():          # 42.6-45.0 double speed (eighth 4 frames), big taiko, stops at the hiss
    e = 4 / 30; play(42.6, 45.0, e, ID, 0, 0, .58, True, 2, 0, True, .5, until=45.0, every=1)
    k = 0
    while 42.6 + k * 2 * e < 45.0 - .05:
        t = 42.6 + k * 2 * e; taiko(t, .85 if k % 2 == 0 else .55, 700, .85 if k % 2 == 0 else 1.0, 45.0)
        brass(B["strings"], 38 if k % 2 == 0 else 39, t, .22, .5 if k % 2 == 0 else .38, until=45.0); k += 1   # a brass stab on every taiko hit
def flute_phrase():    # 45.9-49.0 one warm phrase, soft strings
    for j in range(7):
        m = TUNE[j]
        if m: flute(B["melody"], m, 45.9 + j * .39, .5 if j < 6 else 1.2, .42, 49.0, att=.07, rel=.25)
    for m, g in ((50, .16), (57, .12), (62, .09)): held(B["strings"], "D", m, 45.9, 2.9, g, att=.7, rel=.3, until=49.1)
def low_string_49():   # 49.3-52.4 flute gone, low string; hard stop into the silence
    bow(B["strings"], 38, 49.3, 3.0, .3, att=.6, rel=.15, until=52.4)
def march():           # 59.5-71.5 (+ stumble) an octave lower, dark notes, low strings + big drum on each step; far from 69.3
    s, i = .6, 0; k = 0
    while True:
        t = 59.5 + k * s
        if t > 71.5 + 1e-6: break
        far = t >= 69.3; buf = B["far"] if far else B["melody"]; sbuf = B["far"] if far else B["strings"]
        m = TUNE[k % 32]
        if m is not None:
            mm = dark(m) - 12
            held(sbuf, "D", mm - 12, t, .5, .26, att=.04, rel=.12)
            koto(buf, mm - 24, t, .5, 1.3); koto(buf, mm - 12, t, .26, .8)
        else: koto(buf, 38, t, .5, 1.3)
        B["taiko"].put(lp(rs(TK[k % 2], .8), 300 if far else 520, 2), t, (.3 if k % 2 == 0 else .2) if far else (.55 if k % 2 == 0 else .38))
        k += 1
    # 66.7-68.5 one high string climbs over the march (a real cello glide: cl-cello 9-12 s, rate 1 -> 1.9)
    n = int(1.8 * SR); rate = np.linspace(1.0, 1.9, n); pos = 9.2 * SR + np.cumsum(rate); a = np.interp(pos, np.arange(len(_cc)), _cc)
    a = bump(a, 900, 4) * env(n, .5, .35); B["strings"].put(a / np.abs(a).max(), 66.7, .32)
    # the stumble: one wrong late beat, then it stops (L23 follows)
    held(B["far"], "D", 38, 72.35, .5, .3, att=.03, rel=.25); koto(B["far"], 49, 72.35, .5, 1.0); taiko(72.35, .4, 500, .9, buf="taiko")
def march_double():    # 74.5-77.0 march at double speed (step 0.3), stops dead at 77.0
    k = 0
    while 74.5 + k * .3 < 77.0 - 1e-6:
        t = 74.5 + k * .3; mm = dark(TUNE[k % 32] or 62) - 12
        held(B["strings"], "D", mm - 12, t, .25, .3, att=.02, rel=.08, until=77.0); koto(B["melody"], mm - 24, t, .55, .6, 77.0)
        taiko(t, .6 if k % 2 == 0 else .4, 520, .8, 77.0); k += 1
def far_tune():        # 79.2-81.2 the merry tune far away, one bar, music-box small (koto two octaves up)
    play(79.2, 81.2, .25, ID, 24, 0, .22, True, 0, 0, False, .7, bg=0)
def home():            # 81.2-88.7 (2 Jan 2027: no homecoming any more, she lies on the roof): the merry tune, bare and too happy, over a deep string that grows; on "One is enough" the tune turns dark
    play(81.2, 85.7, .25, ID, 0, 0, .46, True, 1, 1, False, .8)
    play(86.0, 88.6, .25, dark, 0, 16, .4, True, 0, 0, False, 1.1, until=88.7, every=2)
    bow(B["strings"], 38, 81.2, 7.5, .34, att=.5, rel=.1, until=88.72); bow(B["strings"], 26, 81.2, 7.5, .3, att=.8, rel=.1, until=88.72)
    bow(B["strings"], 39, 83.6, 5.1, .22, att=1.2, rel=.1, until=88.72); held(B["strings"], "Eb", 51, 87.2, 1.5, .34, att=.9, rel=.05, trem=9.0, depth=.5, until=88.72)
def opening_again():   # 92.5-96.0 exactly the opening bars (idx 0-13); the last note (idx 14, 96.0) never plays, the strings of the koto ring out under the last picture
    play(92.5, 96.0, .25, ID, 0, 0, .5, True, 1, 1, True, 1.3)


# ---------------------------------------------------------------- horror under and against the tune (orchestra, real notes)
_fid = lib("cg-m02-fiddle", 0); VI = _seg(_fid, 5.0, 8.0, 300, 800)                     # a real fiddle on D5 (588 Hz): the violin
_wl = lib("wl-note", 0); CB = _seg(_wl, 8.6, 9.8, 40, 130)                              # one low orchestral note (~62 Hz): the contrabass
_sb = lib("sd-brass", 0); BR = _seg(_sb, 6.7, 7.9, 40, 150)                              # low brass (trombone / tuba)
CE2 = _seg(lib("cg-m01-low", 0), 2.0, 5.0, 50, 120)                                       # a second, steadier low cello (D2)
def glide(buf, src, mfun, t, d, g0=.3, g1=None, att=.1, rel=.2, trem=0, depth=.5, until=None, post=None, pan=0.0):
    """a sustained real note whose pitch follows mfun(seconds since t) (midi) and whose level goes g0 -> g1"""
    seg, f0 = src; n = int((d + rel) * SR); tt = np.arange(n) / SR; rate = hz(mfun(tt)) / f0
    base = sustain(seg, int(n * rate.max()) + SR); a = np.interp(np.cumsum(rate), np.arange(len(base)), base)
    a = a / (np.abs(seg).max() + 1e-9) * np.linspace(g0, g1 if g1 is not None else g0, n) * env(n, att, rel)
    if trem: a = a * (1 - depth * (.5 + .5 * np.sin(2 * np.pi * trem * tt)))
    if post: a = post(a)
    if buf is None: return a
    buf.put(a, t, 1.0, until, pan=pan)
def steps_fn(m0, edges, ramp=.35):  # semitone steps at the given seconds (after t), each a smooth ramp
    return lambda tt: m0 + sum(np.clip((tt - e) / ramp, 0, 1) for e in edges)
def brass(buf, m, t, d, g, until=None):  # a short low brass stab / note
    seg, f0 = BR; a = rs(seg, hz(m) / f0); n = int((d + .06) * SR); a = sustain(a, n) * env(n, .015, .06); buf.put(a / (np.abs(seg).max() + 1e-9), t, g, until)
def violin_stab(buf, m, t, d, g, up=0.0, trem=0, until=None, att=.012, rel=.05):
    glide(buf, VI, lambda tt: m + up * np.clip(tt / max(d, 1e-3), 0, 1), t, d, g, att=att, rel=rel, trem=trem, until=until)
def scrape(t, d=.55, g=.3, pan=0.0):   # a scratchy bowed scrape: a bowed cello pressed hard, filtered and driven
    def post(a): a = np.tanh(hp(a, 450) * 7) * .5; return a
    glide(B["strings"], CE2, lambda tt: 52 - 5 * np.clip(tt / d, 0, 1), t, d, g, att=.02, rel=.2, post=post, pan=pan)
def horror():
    S_ = B["strings"]
    for t, w in ((5.5, "music: low cello cluster creeps up (to 9.4)"), (9.3, "music: violin tremolo cluster, crescendo (to 10.0)"), (14.2, "music: 4 strand entries stack a low cluster"),
                 (25.0, "music: deep string 2nd note (dissonance)"), (25.2, "music: bowed scrape"), (26.3, "music: bowed scrape"), (29.9, "music: deep string 3rd note"),
                 (31.5, "music: koto loses notes one by one"), (36.9, "music: contrabass swell (-33 dBFS at 38.9)"), (41.1, "music: rising cello cluster for the fan"),
                 (42.6, "music: brass stab on each taiko hit (race)"), (57.3, "music: high violin tremolo rising (cut 58.6)"), (59.5, "music: march + low brass + deep 2nd drum"),
                 (60.65, "music: wordless string answer 1"), (62.62, "music: string answer 2"), (62.98, "music: string answer 3"), (70.2, "music: far string answer"),
                 (74.5, "music: violin shrieks upward x8 (to 77.0)"), (93.8, "music: wrong bass cluster fades in (cut 96.0)")): LOG.append((t, w))
    # 5.5-10.0 under the wrong koto: close half-tone cluster of low cellos creeps up one semitone per shot half; col legno taps; a violin tremolo to the fish
    stair = steps_fn(38, (6.65 - 5.5, 7.8 - 5.5, 8.9 - 5.5))
    for off, g in ((0, .24), (1, .22), (2, .2)): glide(S_, CE2, lambda tt, o=off: stair(tt) + o, 5.5, 3.9, g * .3, g, att=1.6, rel=.2, until=9.4)
    for t in (5.9, 6.4): S("tk-tik", t, .5, 0, rate=.85, buf="melody")
    for m in (74, 75): glide(S_, VI, lambda tt, m=m: m + 0 * tt, 9.3, .75, .04, .5, att=.1, rel=.05, trem=10.5, depth=.6, until=10.0)
    # 14.2 each of the four strands turning enters on its own low string, stacking into a cluster
    for k, t in enumerate((14.2, 14.33, 14.46, 14.6)): bow(S_, 38 + k, t, 1.2, .26, att=.08, rel=.5, until=16.4)
    # 19.2-35.2: the deep string becomes a two-note dissonance at 25.0 and a third at 29.9; scratchy scrapes on the creeps
    bow(S_, 39, 25.0, 10.2, .2, att=.8, rel=.02, until=35.2); bow(S_, 40, 29.9, 5.3, .22, att=.8, rel=.02, until=35.2)
    scrape(25.2, .5, .3); scrape(26.3, .55, .3)
    # 41.1-45.0 rising string cluster for the hair fan, held through the race
    for off, g in ((0, .26), (1, .24), (2, .22)): glide(S_, CE2, lambda tt, o=off: 50 + o + 7 * np.clip(tt / 1.5, 0, 1), 41.1, 3.9, g * .5, g, att=.4, rel=.2, until=45.0)
    # 57.3-58.6 high violins rising behind him, cut at 58.6 (then the first deep drum)
    for m in (76, 77): glide(S_, VI, lambda tt, m=m: m + 7 * np.clip(tt / 1.3, 0, 1), 57.3, 1.3, .05, .5, att=.1, rel=.02, trem=11, depth=.6, until=58.6)
    # march: low brass on every second step, a deep second drum between the steps, a wordless dissonant string answer after each "Dinner."
    for k in range(0, 20, 2):
        t = 59.5 + k * .6
        if t < 69.3: brass(S_, dark(TUNE[k % 32] or 62) - 24, t, .9, .3, until=71.5)
    for k in range(20):
        t = 59.5 + k * .6 + .3; far = t >= 69.3
        B["deep"].put(lp(rs(TK[(k + 1) % 2], .5), 220, 2), t, .22 if far else .42)
    for t, d, g in ((60.65, .95, .3), (62.62, .22, .25), (62.98, 1.0, .3), (70.2, .8, .1)):
        for m in (75, 81): violin_stab(S_, m, t, d, g * (.35 if t > 70 else 1), up=-1.5, att=.08, rel=.4)
        bow(S_, 44, t, d, g * .8, att=.08, rel=.4)
    # 74.5-77.0 violins shriek upward in short bowed stabs while she turns and chases
    for k in range(8): violin_stab(S_, 74 + k * 1.3, 74.5 + k * .3, .24, .4, up=3.0, until=77.0)
    # 93.8-96.0 the wrong bass cluster fades in under the opening tune (cut before the last note)
    for m in (38, 39, 40): glide(S_, CE2, lambda tt, m=m: m + 0 * tt, 93.8, 2.2, 0.01, .34, att=.1, rel=.02, until=96.0)
    # the one very low contrabass note that swells from nothing under "So it wasn't the fish." (own stem: the mix sets its level)
    n = int(2.5 * SR); tt = np.arange(n) / SR; e = np.where(tt < 2.0, (tt / 2.0) ** 2, 1 + 1.24 * (tt - 2.0) / .4)
    cb = sustain(rs(CB[0], 41.2 / CB[1]), n) / np.abs(CB[0]).max(); B["swell"].put(cb * e, 36.9, 1.0, 39.4, fade=.05)

# ---------------------------------------------------------------- the real sounds (sfx)
def S(i, t, g=.5, k=0, d=None, rate=1.0, start=0.0, lo=None, hi=None, buf="sfx", until=None, boost=None, tail=.03, pan=0.0):
    LOG.append((t, "sfx " + i + ("" if not pan else " pan %+.1f" % pan)))
    a = lib(i, k); a = a[int(start * SR):]
    if d: a = a[:int(d * SR * rate)]
    if hi: a = hp(a, hi)
    if lo: a = lp(a, lo)
    if boost: a = bump(a, *boost)
    a = rs(a, rate) if rate != 1.0 else a
    n = len(a); f = min(n // 2, int(tail * SR)); a = a.copy(); a[n - f:] *= np.linspace(1, 0, f); a[:min(64, n)] *= np.linspace(0, 1, min(64, n))
    B[buf].put(a, t, g, until, pan=pan)
def SF(i, t0, t1, g=.4, k=0, start=0.0, **kw):  # a take squeezed or stretched to fill the cue window t0..t1
    LOG.append((t0, "sfx " + i + " -> %.1f" % t1 + ("" if not kw.get("pan") else " pan %+.1f" % kw["pan"])))
    a = lib(i, k)[int(start * SR):]; a = fit(a, t1 - t0)
    if kw.get("hi"): a = hp(a, kw["hi"])
    if kw.get("lo"): a = lp(a, kw["lo"])
    f = min(len(a) // 3, int(.06 * SR)); a = a.copy(); a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f); B[kw.get("buf", "sfx")].put(a, t0, g, pan=kw.get("pan", 0.0))
def bed(i, t0, t1, g, k=0, start=0.0, fi=.5, fo=.5, lo=None, hi=None, pan=0.0):
    LOG.append((t0, "bed " + i + " -> %.1f" % t1))
    a = lib(i, k)[int(start * SR):]; n = int((t1 - t0) * SR); a = sustain(a, n, .4) if len(a) < n + 10 else a[:n]
    if hi: a = hp(a, hi)
    if lo: a = lp(a, lo)
    B["sfx"].put(a * env(n, fi, fo), t0, g, pan=pan)
# the generated mouth sounds (tm-*): a real wet human chew of sticky rice, lick, smack, burp
def chew(t, g=1.0):
    LOG.append((t, "sfx tm-chew"))
    a = lib("tm-chew", int(round(t * 2)) % 8); w_ = int(.005 * SR); e_ = np.sqrt(np.convolve(a ** 2, np.ones(w_) / w_, "same")); j = int(np.argmax(e_ > .25 * e_.max())); a = a[max(0, j - int(.012 * SR)):]   # start on the bite itself
    a = bump(rs(a, .95), 220, 4, .8); a = a * min(.2 / (np.sqrt((a[:int(.12 * SR)] ** 2).mean()) + 1e-9), 2.0 / np.abs(a).max()); B["chew"].put(a, t, g, pan=0.0)   # every bite the same loudness
def lick(t0, t1, g=.6):
    LOG.append((t0, "sfx tm-lick"))
    a = lib("tm-lick", int(round(t0)) % 4); a = bump(a, 300, 3); f = int(.04 * SR); a = a.copy(); a[-f:] *= np.linspace(1, 0, f); B["sfx"].put(a / np.abs(a).max(), t0, g)
def smack(t, g=.5, k=0): LOG.append((t, "sfx tm-smack")); a = lib("tm-smack", k); B["sfx"].put(a / np.abs(a).max(), t, g)
def burp(t, g=1.0):
    LOG.append((t, "sfx tm-burp"))
    a = lib("tm-burp", 0)[:int(.9 * SR)]; a = lp(a, 1500); f = int(.12 * SR); a = a.copy(); a[-f:] *= np.linspace(1, 0, f); B["sfx"].put(a / np.abs(a).max(), t, g)
def H(t, d, k, g, pan, start=0.0, hi=250, rate=1.0):   # a strand moving: its own take, its own place in the picture
    S("tm-hairwood", t, g, k % 4, d=d, rate=rate, start=start, hi=hi, pan=pan)
def plip(t, g=.5, coin=False):
    LOG.append((t, "sfx vl-drip plip" + (" + coin" if coin else "")))
    a = lib("vl-drip", 0)[:int(.22 * SR)]; a = a * np.linspace(1, 0, len(a)) ** .5; B["sfx"].put(a / np.abs(a).max(), t, g)
    if coin: S("coin-jar", t + .02, g * .4, 1, d=.3, rate=.9)

def creak(t, g=.13, k=0, pan=0.0): S("wood-door-creak", t, g, 0, start=.4 + .3 * (k % 4), d=.6, rate=1.5 + .1 * (k % 3), lo=1200, pan=pan)
def sounds():
    for t in C["chew"]: chew(t, 1.4)
    for t in (95.3, 95.8): chew(t, 1.4)
    plip(C["dropLand"], .55)
    for a0, a1 in C["lick"]: lick(a0, a1)
    # rice grains falling from the crown mouth, bowl on wood
    for t in (.9, 1.9): S("hs-salt-grains", t, .12, 0, d=.6, pan=-.1)
    S("tk-tik", 24.1, .1, 1, rate=1.5, pan=.1)
    S("bowl-scrape", 20.3, .22, 0, start=.2, d=.5, rate=1.2, pan=.2); S("golem-attic-thud", 20.32, .14, 0, d=.25, lo=900, pan=.2)
    # 5.5-10 hair on the post and beam (one take per strand), wood pats, his held breath, the tip on the box and its coins, the beam under him
    H(5.7, 2.0, 0, .5, -.5, .3); S("bone-clack-earth", 5.9, .22, 0, d=.2, rate=1.2, pan=-.4); S("bone-clack-earth", 6.4, .2, 1, d=.2, rate=1.2, pan=-.4)
    S("dr-brush-scrape", 6.9, .25, 0, d=1.4, pan=-.2); H(8.3, 1.9, 1, .42, .3, .4)
    S("dr-breath", 7.7, .12, 0, d=.9, rate=1.1, pan=.1)
    S("tk-tik", 8.3, .45, 0, pan=.3); S("tk-tik", 8.45, .35, 1, pan=.3); S("coin-jar", 8.33, .12, 1, d=.25, pan=.3); S("pearls-rattle", 8.4, .08, 1, d=.3, pan=.3)
    for t, k, p in ((9.0, 0, 0), (9.7, 1, .1), (10.55, 2, -.1), (15.7, 3, 0), (16.4, 4, .1), (56.2, 5, 0)): creak(t, .14, k, p)   # six places the beam talks under him
    # the fish: push, grip, the string snaps at 11.4, he breathes out
    SF("dr-cloth-rasp", *C["fishPush"], .25, 0, pan=-.1); S("tk-tik", C["fishGrip"], .3, 0, pan=-.1); SF("dr-hair-hiss", C["fishGrip"] + .05, C["fishPull"] + .25, .4, 1, hi=300, pan=-.2)
    S("branch-snap", 11.4, .3, 1, d=.2, rate=1.8, hi=800, pan=-.1); S("tk-tik", 11.4, .3, 0, pan=-.1)
    S("low-breath", C["breathOut"], .5, 1, d=1.0, rate=1.25)
    # 13-19: barrel scrape, four strands turn, barrel turning, straw, the strand over the box, burning
    SF("hk-hatch", *C["scrape"], .5, 0, start=.5, pan=-.3); S("wood-door-creak", 14.2, .2, 0, start=.6, d=.9, rate=1.1, lo=900, pan=.3)
    for k, p in enumerate((-.8, -.3, .3, .8)): H(C["turn"] + .02 * k, 1.1, k, .3, p, .2 * k, 300)
    SF("jg-tatami", 15.6, 17.0, .28, 0, start=.5, pan=.2); S("broom-sweep", C["pull1"], .28, 0, d=.8, pan=.2)
    H(15.9, 1.0, 2, .34, .2, .1); S("coin-jar", 16.2, .16, 0, d=.3, pan=.25); S("pearls-rattle", 16.25, .13, 0, d=.5, pan=.25)
    S("sack-thump", C["land"], .6, 0, d=.5, lo=1200); SF("cg-iron-hiss", C["burnDoor"], C["burnDoor"] + .9, .36, 0, pan=-.3)
    S("campfire-crackle", C["burnDoor"], .14, 0, start=1.0, d=.5, hi=2000, pan=-.4)
    bed("hs-crickets", 17.0, 19.4, .14, 0, fi=.6, fo=.3)
    # the door: bar lifts, paper rattles, slides
    S("ax-bolt", 18.95, .3, 0, start=.2, d=.8, pan=.1); for_ = (19.08, 19.15, 19.24)
    for t in for_: S("hs-paper-tap", t, .2, 0, d=.25, pan=.15)
    SF("hs-shoji-slide", *C["doorOpen"], .5, 0, start=.3, pan=.15)
    # dinner: the creeping strand behind her, the burp, her arm, the sleeve, the wet lip, the lick
    H(25.2, 1.0, 3, .4, -.6, 0); H(26.3, .9, 1, .36, -.5, .3)
    burp(C["burp"], 1.0)
    H(C["armFeel"][0], 1.2, 2, .3, .5, .2); SF("dr-cloth-rasp", *C["armFeel"], .18, 1, pan=.3)
    SF("dr-cloth-rasp", *C["wipe"], .24, 0, pan=-.2); SF("dr-cloth-rasp", 32.3, 33.1, .16, 1, lo=3500, pan=-.2)
    smack(33.9, .45, 0)
    S("campfire-crackle", 38.0 - 1.1, .5, 0, d=1.5, lo=6000, until=39.4)
    # the walk backwards on the boards, the bow, the fan of hair, the door bar, the run on bare earth
    S("dr-cloth-rasp", C["bow"], .18, 1, d=.6, rate=1.3)
    for k, t in enumerate((39.75, 40.15, 40.55, 40.95)): S("cl-tatami", t, .3, k % 2, d=.4, lo=1800, pan=-.1 + .06 * k)
    SF("dr-hair-hiss", *C["fan"], .45, 1, hi=300); H(41.1, .8, 0, .3, -.8, .1); H(41.2, .8, 2, .3, .8, .0); H(41.3, .7, 1, .26, 0, .2)
    S("ax-bolt", 41.45, .28, 0, start=.3, d=.8, pan=.3); SF("hs-shoji-slide", *C["doorSlide"], .45, 1, start=.2, pan=.3)
    H(42.7, 1.8, 1, .34, -.5, .1, 400)
    t, i = C["run"][0], 0
    while t < C["run"][1] - .1: S("step-grass", t, .3, i % 2, d=.3, lo=1800, pan=-.15 + .3 * (i % 2)); t += .26 + (i % 3) * .02; i += 1
    SF("cg-iron-hiss", *C["burnHouse"], .42, 1); S("campfire-crackle", 45.0, .2, 1, start=1.1, d=.8, hi=1500, pan=.2)
    # 49-58: the sprig is torn, the empty house: bare feet, his breath, boards, embers; the sprig in the tub; hair behind and round the cloth
    S("gh-paper", C["sprigTear"] - .05, .22, 0, d=.7, rate=.75, lo=4000, pan=-.1); S("branch-snap", C["sprigTear"] + .1, .24, 0, pan=-.1)
    t = 52.9; i = 0
    while t < 58.2: S("step-wood", t, .2, i % 2, d=.35, lo=1500, pan=-.1 + .2 * (i % 2)); t += .85 + (i % 2) * .05; i += 1
    S("dr-breath", 53.3, .1, 0, d=1.2, rate=.95); S("dr-breath", 56.4, .1, 1, d=1.0, rate=.95)
    S("cl-tatami", 53.6, .18, 0, d=.4, lo=1500); S("cl-tatami", 55.2, .16, 1, d=.4, lo=1500)
    bed("bs-fire", 52.4, 58.8, .07, 0, fi=.3, fo=.1, lo=3000)
    SF("dr-cloth-rasp", C["irisSlip"], C["irisSlip"] + .5, .15, 0); S("hs-paper-tap", C["irisLand"], .3, 0, pan=.3)
    S("golem-attic-thud", C["irisLand"] + .02, .16, 1, d=.25, lo=700, pan=.3); S("hs-paper-tap", C["irisLand"] + .22, .15, 1, pan=.3)       # the sprig bounces in the tub
    H(C["hairBehind"], 1.2, 0, .34, -.3, .1, 250); H(C["hairBehind"] + .25, 1.0, 2, .3, .6, 0, 250); SF("pearls-rattle", *C["rattle"], .5, 0)
    H(C["grab"], .6, 1, .5, 0, 0, 250); S("dr-cloth-rasp", C["grab"], .3, 1, d=.5, rate=.9)
    S("golem-attic-thud", C["tubBoom"], .8, 0, lo=450); taiko(C["tubBoom"], .75, 260, .7, buf="sfx")
    # the march: coins in time, straps of hair creaking under the tub on every step, the branch
    for k in range(11):
        t = 63.1 + k * .6
        if t < 69.2: S("coin-jar" if k % 2 == 0 else "pearls-rattle", t, .28 if k % 2 == 0 else .2, k % 2, d=.35)
    for k in range(20): creak(59.5 + k * .6 + .05, .1 if 59.5 + k * .6 < 69.3 else .05, k, (k % 3 - 1) * .4)
    S("wood-door-creak", C["branchHand"], .35, 0, start=.5, d=1.2, rate=1.15, pan=.5); SF("pearls-rattle", C["boxSlip"], C["boxSlip"] + .5, .4, 1)
    for t, k in ((68.3, 1), (69.4, 2), (70.3, 3)): S("wood-door-creak", t, .22, 0, start=.5 + .3 * k, d=.9, rate=1.1 + .05 * k, lo=1500, pan=.5)
    SF("dr-hair-hiss", *C["boxUp"], .35, 0, hi=300)
    S("tm-crunch", C["bite"], 1.0, 0); S("tm-crunch", C["bite"] + .12, .5, 2, rate=.9); SF("pearls-rattle", C["bite"] + .08, C["bite"] + .9, .6, 0)
    # the chase, the iris, burning hair, water, leaves, night insects
    SF("dr-cloth-rasp", *C["faceTurn"], .2, 1)
    t, i = 75.0, 0
    while t < 76.6: S("step-grass", t, .22, i % 2, d=.3, lo=2000, pan=-.2 + .4 * (i % 2)); t += .25; i += 1
    S("broom-sweep", 75.1, .18, 0, d=1.5, lo=3000, pan=.3)
    S("jg-tatami", C["dive"] - .1, .35, 0, d=.6, start=.8); S("sack-thump", C["dive"] + .05, .3, 1, d=.4, lo=1500); S("jg-tatami", C["dive"] + .1, .22, 1, start=1.0, d=1.2, hi=800, pan=-.3)
    SF("cg-iron-hiss", 77.3, 77.9, .5, 0, pan=-.3); SF("cg-iron-hiss", 77.9, 78.9, .45, 1, pan=.3); SF("dr-hair-hiss", 77.3, 78.9, .3, 1, hi=1500)
    S("campfire-crackle", 77.4, .16, 1, start=1.0, d=.7, hi=2000, pan=-.4); S("campfire-crackle", 78.1, .14, 0, start=2.0, d=.6, hi=2000, pan=.4)
    bed("car-waves", 77.0, 79.2, .09, 0, fi=.3, fo=.4, lo=1100, hi=120); bed("night-insects", 77.0, 79.4, .22, 0, fi=.4, fo=.4); bed("broom-sweep", 77.2, 79.0, .05, 0, fi=.4, fo=.4, lo=2500, pan=-.3)
    for k, t in enumerate(C["sell"]):
        S("coin-jar", t, .45, k % 2, d=.4, buf="sell"); S("dr-cloth-rasp", t, .22, k % 2, d=.5, rate=1.2, buf="sell")   # coin + a bunch of iris
        S("sack-thump", t + .12, .1, k % 2, d=.15, lo=900, pan=.2)                                                     # into the pouch
    # she climbs on the thatch: dry straw under her, hair sliding on wood, the wet mouth; the one leaf burns her and she draws back
    for k, t in enumerate((81.25, 82.05, 83.05, 84.05, 85.05)): S("sack-thump", t, .2, k % 2, d=.3, lo=900, pan=-.3); S("broom-sweep", t, .2, 0, start=.3 * k, d=.55, lo=3500, pan=-.3); creak(t + .1, .12, k, -.3)
    for k, t in enumerate((81.7, 82.7, 83.7)): H(t, .55, k % 3, .34, -.3, .1)
    lick(84.95, 85.5); chew(86.35, .8); H(87.15, .65, 1, .4, -.35, .1); SF("cg-iron-hiss", 87.8, 88.35, .42, 0, pan=-.3); H(87.9, .6, 2, .36, -.4, .1); smack(88.2, .4, 0)
    H(89.5, 1.0, 0, .42, 0, .1)
    bed("night-insects", 88.7, 89.65, .22, 0, fi=.1, fo=.05)
    S("wa-paper", 88.9, .12, 0, start=.2, d=.5, rate=1.4, hi=2500, pan=.1); S("hs-paper-tap", 90.0, .07, 1, d=.15, pan=.1)       # the leaf curls, then lands
    plip(C["dropLast"], .5, coin=True)
    S("low-breath", 95.95, .5, 0, d=.9, rate=.9, lo=3000); smack(96.05, .45, 1)                                              # last sound: the mouth opens wide
    smack(94.05, .35, 1); S("low-breath", 94.0, .28, 0, d=.8, rate=1.1, lo=2500)                                            # the mouth's wet breath before "Dinner is ready."
    # the house fire, quiet, through every house shot
    bed("bs-fire", 0.0, 17.0, .045, 0, fi=.3, fo=.3, lo=5000); bed("bs-fire", 19.2, 35.2, .06, 1, fi=.3, fo=.05, lo=5000); bed("bs-fire", 39.2, 42.6, .05, 1, fi=.3, fo=.2, lo=5000)

def drums_tracks():
    knife_merry(); knife_slow()
    for t in C["ton"]: knife(t, .5)
    taiko(58.7, .9, 330, .7)       # the first deep drum (grab)

# ---------------------------------------------------------------- build
merry_open(); one_low_string(); wrong(); fish_back(); thin(); deep_string(); merriest()
racing(); flute_phrase(); low_string_49(); march(); march_double(); far_tune(); home(); opening_again()
horror(); drums_tracks(); sounds()

# "further away" march from 69.3 (own buffer): dull, quieter, a short far echo
far = lp(B["far"].x, 800); far = far * .55
for ms, g in ((140, .3), (290, .16)): k = int(ms * SR / 1000); far[k:] += far[:-k] * g
B["far"].x = far
music = B["melody"].x + B["strings"].x + B["taiko"].x + B["knife"].x + B["far"].x + B["deep"].x
d = np.zeros_like(music)                                         # a small wooden room
for ms, g in ((23, .22), (37, .17), (59, .12), (83, .08)): k = int(ms * SR / 1000); d[k:] += music[:-k] * g
music = music + d
def gate(x, a, b, ed=.01):  # true silence a..b (the two real silences + no music 77-79.2)
    i, j, e = int(a * SR), int(b * SR), int(ed * SR); m = np.ones(len(x)); m[i:j] = 0; m[i - e:i] = np.linspace(1, 0, e); m[j:j + e] = np.linspace(0, 1, e); return x * m
for a, b in ((35.2, 40.42), (52.4, 57.25), (77.0, 79.2)): music = gate(music, a, b)
music = np.tanh(music * 1.1) / 1.1
music *= .9 / np.abs(music).max()
sl = np.tanh((B["sfx"].l + B["chew"].l + B["sell"].l) * .9) / .9; sr_ = np.tanh((B["sfx"].r + B["chew"].r + B["sell"].r) * .9) / .9
def wav(p, x):   # float32 wav, mono (1-D) or stereo (2 x N)
    x = np.atleast_2d(np.asarray(x, np.float32))[:, :int(END * SR)]; ch = x.shape[0]; d = np.ascontiguousarray(x.T).tobytes(); n = len(d)
    with open(p, "wb") as f:
        f.write(b"RIFF" + struct.pack("<I", 36 + n) + b"WAVEfmt " + struct.pack("<IHHIIHH", 16, 3, ch, SR, SR * 4 * ch, 4 * ch, 32) + b"data" + struct.pack("<I", n) + d)
wav(OUT + "/music.wav", music); wav(OUT + "/sfx.wav", np.stack([sl, sr_])); wav(OUT + "/swell.wav", B["swell"].x)
wav(OUT + "/tracks/knife.wav", B["knife"].x); wav(OUT + "/tracks/taiko.wav", B["taiko"].x)
wav(OUT + "/tracks/chew.wav", B["chew"].x); wav(OUT + "/tracks/sell.wav", B["sell"].x)
for t, w in sorted(LOG): print("LOG %.2f %s" % (t, w))
print("score ok: music peak %.2f sfx peak %.2f" % (np.abs(music).max(), max(np.abs(sl).max(), np.abs(sr_).max())))
